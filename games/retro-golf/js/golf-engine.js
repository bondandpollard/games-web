/* Retro Golf — independent implementation, Bond & Pollard Ltd, 2026. */
(function (root, factory) {
    const engine = factory();
    if (typeof module === 'object' && module.exports) module.exports = engine;
    else root.GolfEngine = engine;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const WIDTH = 320, HEIGHT = 136, TOP = 992, BOTTOM = 448;
    const T = Object.freeze({rough:0, fairway:1, tree:2, bunker:3, lake:4, cup:5});
    const NAMES = ['rough','fairway','tree','bunker','lake','cup'];
    const DIRECTIONS = [[-1,1],[0,1],[1,1],[-1,0],[1,0],[-1,-1],[0,-1],[1,-1]];
    const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
    function randomInt(rng, min, max) { return min + Math.floor(rng() * (max-min+1)); }
    function seeded(seed) {
        let s = seed >>> 0;
        return () => { s = (Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; };
    }
    function pixel(x,y) { return [Math.floor(x/4), Math.floor((TOP-1-y)/4)]; }
    function terrain(course,x,y) {
        if (!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=1280||y<BOTTOM||y>=TOP) return 'out';
        const [px,py] = pixel(x,y);
        return NAMES[course.tiles[py*WIDTH+px]];
    }
    function generateCourse(rng = Math.random) {
        const tiles = new Uint8Array(WIDTH*HEIGHT), top = [832];
        for(let i=1;i<=20;i++) top.push(clamp(top[i-1]+randomInt(rng,-30,30),640,920));
        const centre = x => { const p=x/64, i=Math.min(19,Math.floor(p)); return top[i]+(top[i+1]-top[i])*(p-i)-80; };
        const cup = {x:1120,y:Math.round(centre(1120)/2)*2};
        for(let py=0;py<HEIGHT;py++) for(let px=0;px<WIDTH;px++) {
            const x=px*4+2,y=TOP-py*4-2;
            if(Math.abs(y-centre(x))<=80) tiles[py*WIDTH+px]=T.fairway;
        }
        function ellipse(x,y,rx,ry,type) {
            for(let py=0;py<HEIGHT;py++) for(let px=0;px<WIDTH;px++) {
                const dx=px*4+2-x,dy=TOP-py*4-2-y;
                if((dx/rx)**2+(dy/ry)**2<=1) tiles[py*WIDTH+px]=type;
            }
        }
        // Trees in the rough, then bunkers and optional water. Each hole shares
        // the same terrain for all players; tee and cup are always accessible.
        for(let i=0;i<25;i++) {
            const x=randomInt(rng,72,1200),y=randomInt(rng,470,970);
            if(Math.abs(y-centre(x))>95) ellipse(x,y,10,18,T.tree);
            else ellipse(x,clamp(centre(x)+(y>centre(x)?120:-120),470,970),10,18,T.tree);
        }
        for(let i=0;i<5;i++) { const x=randomInt(rng,200,1000); ellipse(x,clamp(centre(x)+randomInt(rng,-85,85),480,960),randomInt(rng,24,48),randomInt(rng,14,30),T.bunker); }
        const lake = rng()<0.5;
        if(lake) { const x=randomInt(rng,260,960); ellipse(x,clamp(centre(x)+randomInt(rng,-75,75),510,930),randomInt(rng,65,100),randomInt(rng,30,48),T.lake); }
        for(let i=0;i<5;i++) ellipse(32,800-i*32,20,18,T.fairway);
        ellipse(cup.x,cup.y,38,30,T.fairway);
        ellipse(cup.x,cup.y,12,12,T.cup);
        return {tiles,cup,lake};
    }
    function destination(position,direction,distance) {
        if(!Number.isInteger(direction)||direction<1||direction>8||!Number.isInteger(distance)||distance<1||distance>2000) throw new RangeError('Invalid shot');
        const [dx,dy]=DIRECTIONS[direction-1];
        const d=dx&&dy?Math.floor(2*distance/3):distance;
        return {x:position.x+dx*d,y:position.y+dy*d};
    }
    function startHole(state) {
        state.course=state.courses[state.hole-1]; state.turn=0; state.mode='play';
        state.players.forEach((p,i)=>Object.assign(p,{x:32,y:800-i*32,holed:false,hazard:false,strokes:0}));
        return state;
    }
    function newRound(count=1,rng=Math.random,holes=18) {
        if(!Number.isInteger(count)||count<1||count>5||!Number.isInteger(holes)||holes<1||holes>18) throw new RangeError('Invalid round');
        const state={hole:1,holes,turn:0,mode:'play',courses:Array.from({length:holes},()=>generateCourse(rng)),players:Array.from({length:count},(_,i)=>({id:i+1,total:0,card:[]}))};
        return startHole(state);
    }
    function shoot(state,direction,distance,rng=Math.random) {
        if(state.mode!=='play') throw new Error('Round is not awaiting a shot');
        if(!Number.isInteger(distance)||distance<1||distance>1000||!Number.isInteger(direction)||direction<1||direction>8) throw new RangeError('Choose direction 1–8 and distance 1–1000');
        const p=state.players[state.turn], from={x:p.x,y:p.y};
        const actual=p.hazard?randomInt(rng,1,2*distance):2*distance;
        const target=destination(p,direction,actual), land=terrain(state.course,target.x,target.y);
        p.strokes++;p.total++;
        if(!['out','lake','tree'].includes(land)) { p.x=target.x;p.y=target.y;p.hazard=land==='rough'||land==='bunker';p.holed=land==='cup'; }
        // A lost ball returns to the original lie, including any hazard penalty.
        if(p.holed) p.card[state.hole-1]=p.strokes;
        if(state.players.every(q=>q.holed)) state.mode=state.hole===state.holes?'complete':'hole-complete';
        else { do {state.turn=(state.turn+1)%state.players.length;} while(state.players[state.turn].holed); }
        return {player:p.id,from,target,land,actual,holed:p.holed,strokes:p.strokes};
    }
    function nextHole(state) { if(state.mode!=='hole-complete') throw new Error('Finish the hole first'); state.hole++;return startHole(state); }
    return {WIDTH,HEIGHT,TOP,BOTTOM,T,NAMES,DIRECTIONS,seeded,terrain,generateCourse,destination,newRound,shoot,nextHole};
});

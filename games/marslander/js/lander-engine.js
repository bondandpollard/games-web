/* Marslander: original arcade physics and rules, independent of the renderer. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.MarslanderEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const W = 960, H = 540, G = 28, THRUST = 108, FUEL_RATE = 8;
    const FOOT = 12, DEPTH = 15, LIMIT = 44;
    const wrap = x => ((x % W) + W) % W;
    const distance = (x, y) => Math.min(Math.abs(wrap(x) - wrap(y)), W - Math.abs(wrap(x) - wrap(y)));
    function rng(seed) {
        let n = seed >>> 0;
        return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
    }
    function landscape(seed) {
        const rand = rng(seed), points = [{x:0, y:434}], pads = [];
        // Three generous flat landing areas, with irregular ridges between them.
        for (const [id, left, right] of [['A',65,205], ['B',390,535], ['C',710,850]]) {
            const y = 386 + Math.round(rand() * 83);
            const last = points.at(-1).x;
            points.push({x:Math.round((last+left)/2), y:315 + Math.round(rand()*85)});
            points.push({x:left,y},{x:right,y});
            pads.push({id,left,right,y,x:(left+right)/2});
        }
        points.push({x:905,y:335+Math.round(rand()*60)},{x:W,y:434});
        return {points,pads};
    }
    function groundAt(points,x) {
        x=wrap(x);
        for(let i=1;i<points.length;i++) {
            const a=points[i-1], b=points[i];
            if(x<=b.x) return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
        }
        return points[0].y;
    }
    function create(seed = Date.now()) {
        const terrain = landscape(seed), target = terrain.pads[0];
        return {terrain, x:target.x+30, y:100, vx:-12, vy:12, direction:0,
            fuel:100, score:0, landings:0, target:0, lastPad:null, status:'ready',
            message:'Land on pad A to begin your expedition.', thrusting:false, impact:0};
    }
    function start(s) { if(s.status==='ready') {s.status='flying'; s.message='Reach the illuminated landing pad.';} }
    function rotate(s,turn) { if(s.status==='flying' && (turn===-1||turn===1)) s.direction=(s.direction+turn+4)%4; }
    function launch(s) {
        if(s.status!=='landed'||s.fuel<2) return false;
        s.status='flying'; s.direction=0; s.y-=1; s.vx=0; s.vy=-22; s.fuel-=2;
        s.message='Fly to the illuminated landing pad.'; return true;
    }
    function touchdown(s) {
        const p=s.terrain.pads.find(p=>s.x-FOOT>=p.left && s.x+FOOT<=p.right && s.y+DEPTH>=p.y);
        s.impact=Math.hypot(s.vx,s.vy); s.thrusting=false;
        if(!p||s.direction!==0||s.impact>LIMIT) {
            s.status='crashed'; s.message=!p?'Rough terrain — landing failed.':s.direction!==0?'Craft not upright — landing failed.':'Touchdown too fast — landing failed.'; return;
        }
        s.y=p.y-DEPTH; s.vx=0; s.vy=0; s.status='landed'; s.lastPad=p.id;
        if(p===s.terrain.pads[s.target]) {
            s.landings++; const bonus=s.impact<=15?250:s.impact<=28?150:75;
            s.score+=bonus; s.fuel=Math.min(100,s.fuel+35);
            s.target=(s.target+1)%s.terrain.pads.length;
            s.message=`${s.impact<=15?'Excellent':s.impact<=28?'Smooth':'Firm'} touchdown! +${bonus} points. Next: pad ${s.terrain.pads[s.target].id}.`;
        } else { s.message=`Safe touchdown. No resupply here; continue to pad ${s.terrain.pads[s.target].id}.`; }
        if(s.fuel<2) {s.status='stranded'; s.message='Safe on the surface, but insufficient fuel to continue.';}
    }
    function step(s,dt,thrust=false) {
        if(s.status!=='flying'||!Number.isFinite(dt)||dt<=0) return;
        // Fixed small substeps prevent tunnelling through the surface.
        const elapsed=Math.min(dt,.25), count=Math.ceil(elapsed/(1/120)), h=elapsed/count;
        for(let i=0;i<count&&s.status==='flying';i++) {
            const burn=thrust?Math.min(s.fuel,FUEL_RATE*h):0;
            const power=burn/(FUEL_RATE*h); s.fuel=Math.max(0,s.fuel-burn); s.thrusting=burn>0;
            const ax=[0,THRUST,0,-THRUST][s.direction]*power;
            const ay=G+[-THRUST,0,THRUST,0][s.direction]*power;
            s.vx+=ax*h; s.vy+=ay*h; s.x=wrap(s.x+s.vx*h); s.y+=s.vy*h;
            if(s.y<20){s.y=20;s.vy=Math.max(0,s.vy);}
            const surface=Math.min(groundAt(s.terrain.points,s.x-FOOT),groundAt(s.terrain.points,s.x+FOOT),groundAt(s.terrain.points,s.x));
            if(s.y+DEPTH>=surface) touchdown(s);
        }
    }
    return {W,H,G,THRUST,FUEL_RATE,FOOT,DEPTH,LIMIT,wrap,distance,landscape,groundAt,create,start,rotate,launch,step};
});

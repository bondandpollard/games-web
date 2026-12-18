/* River Rush – original, deterministic grid-hopping arcade simulation. */
(function(root,factory){
    const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RiverRush=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const TILE=48,COLS=17,ROWS=13,WIDTH=COLS*TILE,HEIGHT=ROWS*TILE,START_ROW=12,
        FROG_RADIUS=13,HOP_TIME=.155,STEP=1/120;
    const DIR={up:{dx:0,dy:-1},down:{dx:0,dy:1},left:{dx:-1,dy:0},right:{dx:1,dy:0}};
    const CHECKPOINTS=new Set([3,6]);
    const LEVEL_NAMES=['Willow Brook','Dragonfly Ford','Fernwater Bend','Moonlit Marsh'];
    const mod=(n,m)=>((n%m)+m)%m;
    const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
    function seedRandom(seed=1){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
    function lanePlan(level,pace,random){
        // Broad platform rows alternate with sheltered reed banks.
        const scale=(pace==='gentle'?.74:1)*Math.min(1.75,1+(level-1)*.085);
        // Lanes are original geometry, not an imported level map.
        const layout=[
            ['home',0,0,0,''],
            ['water',-59,150,245,'leaf'],
            ['water',74,172,259,'log'],
            ['bank',0,0,0,''],
            ['water',-82,140,225,'log'],
            ['water',56,146,236,'leaf'],
            ['bank',0,0,0,''],
            ['road',125,85,244,'van'],
            ['road',-100,113,290,'bus'],
            ['road',153,73,250,'car'],
            ['bank',0,0,0,''],
            ['road',-112,83,267,'car'],
            ['start',0,0,0,'']
        ];
        return layout.map(([kind,v,length,spacing,style],row)=>{
            // Alternate the traffic and current directions in subsequent crossings.
            const speed=v*scale*(level%2===0?-1:1);
            return {row,kind,speed,length,spacing,style,phase:spacing?random()*spacing:0};
        });
    }
    function makeFrog(x=WIDTH/2,row=START_ROW){return {x,row,fromX:x,fromRow:row,age:HOP_TIME,dir:'up'};}
    function createGame(seed=(Date.now()>>>0),pace='arcade'){
        const g={seed:seed>>>0,random:seedRandom(seed),pace:pace==='gentle'?'gentle':'arcade',
            mode:'ready',level:1,score:0,lives:pace==='gentle'?4:3,lanes:[],
            frog:makeFrog(),checkpoint:{row:START_ROW,x:WIDTH/2},bestRow:START_ROW,
            homeX:WIDTH/2,flies:[],events:[],elapsed:0,bonus:0,wait:0,name:''};
        prepare(g,1);return g;
    }
    function prepare(g,level){
        g.level=level;g.name=LEVEL_NAMES[(level-1)%LEVEL_NAMES.length];
        g.lanes=lanePlan(level,g.pace,g.random);
        g.homeX=(2+Math.floor(g.random()*13)+.5)*TILE;
        g.flies=[3,6].map(row=>({row,x:(2+Math.floor(g.random()*13)+.5)*TILE,collected:false}));
        g.frog=makeFrog();g.checkpoint={row:START_ROW,x:WIDTH/2};g.bestRow=START_ROW;g.elapsed=0;g.bonus=0;g.wait=0;
    }
    function start(g){
        if(g.mode==='ready'){g.mode='playing';g.events.push('start');return true;}
        if(g.mode==='cleared'){prepare(g,g.level+1);g.mode='playing';g.events.push('start');return true;}
        return false;
    }
    function objects(lane){
        if(!lane.spacing)return [];
        const list=[];
        for(let x=mod(lane.phase,lane.spacing)-lane.spacing;x<WIDTH;x+=lane.spacing){
            if(x+lane.length>0)list.push({x,length:lane.length,style:lane.style,speed:lane.speed});
        }
        return list;
    }
    function supports(lane,x){
        return objects(lane).some(o=>x>=o.x+7&&x<=o.x+o.length-7);
    }
    function collides(lane,x){
        return objects(lane).some(o=>x+FROG_RADIUS>o.x+4&&x-FROG_RADIUS<o.x+o.length-4);
    }
    function lose(g,reason){
        g.lives--;g.events.push(reason);
        if(g.lives<=0){g.mode='over';g.events.push('over');return;}
        g.frog=makeFrog(g.checkpoint.x,g.checkpoint.row);g.wait=.5;g.events.push('respawn');
    }
    function check(g){
        const f=g.frog,l=g.lanes[f.row];
        if(l.kind==='road'&&collides(l,f.x)){lose(g,'traffic');return false;}
        if(l.kind==='water'&&(!supports(l,f.x)||f.x<FROG_RADIUS||f.x>WIDTH-FROG_RADIUS)){
            lose(g,'splash');return false;
        }
        return true;
    }
    function visit(g){
        const f=g.frog;
        if(f.row<g.bestRow){g.score+=(g.bestRow-f.row)*12;g.bestRow=f.row;}
        const fly=g.flies.find(a=>!a.collected&&a.row===f.row&&Math.abs(a.x-f.x)<=TILE*.43);
        if(fly){fly.collected=true;g.score+=40;g.events.push('fly');}
        if(CHECKPOINTS.has(f.row)&&f.row<g.checkpoint.row){
            g.checkpoint={x:clamp(f.x,TILE/2,WIDTH-TILE/2),row:f.row};g.events.push('checkpoint');
        }
        if(f.row===0&&Math.abs(f.x-g.homeX)<=TILE*.78){
            g.bonus=200+Math.max(0,120-Math.floor(g.elapsed*2))+g.flies.filter(a=>a.collected).length*50;
            g.score+=g.bonus;g.mode='cleared';g.events.push('clear');
        }
    }
    function hop(g,dir){
        if(g.mode!=='playing'||g.wait>1e-8||!Object.hasOwn(DIR,dir)||g.frog.age+1e-8<HOP_TIME)return false;
        const d=DIR[dir],f=g.frog,x=f.x+d.dx*TILE,row=f.row+d.dy;
        if(row<0||row>=ROWS||x<FROG_RADIUS||x>WIDTH-FROG_RADIUS)return false;
        f.fromX=f.x;f.fromRow=f.row;f.x=x;f.row=row;f.age=0;f.dir=dir;g.events.push('hop');
        if(check(g))visit(g);
        return true;
    }
    function tick(g,dt){
        g.elapsed+=dt;g.wait=Math.max(0,g.wait-dt);
        for(const l of g.lanes){if(l.spacing)l.phase=mod(l.phase+l.speed*dt,l.spacing);}
        const f=g.frog,l=g.lanes[f.row];f.age=Math.min(HOP_TIME,f.age+dt);
        if(l.kind==='water'){
            const dx=l.speed*dt;f.x+=dx;f.fromX+=dx;
        }
        check(g);
    }
    function advance(g,seconds){
        if(g.mode!=='playing'||!Number.isFinite(seconds)||seconds<=0)return;
        let left=Math.min(seconds,20);
        while(left>1e-9&&g.mode==='playing'){const dt=Math.min(left,STEP);tick(g,dt);left-=dt;}
    }
    function pause(g){
        if(g.mode==='playing'){g.mode='paused';return true;}
        if(g.mode==='paused'){g.mode='playing';return true;}
        return false;
    }
    function position(f){
        const t=clamp(f.age/HOP_TIME,0,1),ease=t*t*(3-2*t);
        return {x:f.fromX+(f.x-f.fromX)*ease,y:(f.fromRow+(f.row-f.fromRow)*ease+.5)*TILE,
            lift:Math.sin(t*Math.PI)*6};
    }
    function drainEvents(g){return g.events.splice(0);}
    return {TILE,COLS,ROWS,WIDTH,HEIGHT,START_ROW,FROG_RADIUS,HOP_TIME,DIR,CHECKPOINTS,LEVEL_NAMES,
        seedRandom,lanePlan,makeFrog,createGame,start,objects,supports,collides,hop,advance,pause,position,drainEvents};
});

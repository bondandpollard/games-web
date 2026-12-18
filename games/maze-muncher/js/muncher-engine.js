/* Original garden maze game: seeded mazes and deterministic simulation. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.MazeMuncher = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const COLS=21, ROWS=15, START={x:1,y:1};
    const DIRECTIONS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    const KEYS=Object.keys(DIRECTIONS);
    const GARDENS=['Sunberry Garden','Twilight Maze','Honeydew Hollow','Coral Grove'];
    const PLAYER_INTERVAL=.135, BOOST_INTERVAL=.102, FREEZE_TIME=6, BOOST_TIME=5, GRACE_TIME=2.4;
    const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
    const key=(x,y)=>y*COLS+x;
    const pos=k=>({x:k%COLS,y:Math.floor(k/COLS)});
    function randomSeed(seed=1) {
        let n=seed>>>0;
        return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    }
    function shuffle(list,random) {
        for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
        return list;
    }
    function open(grid,x,y) {
        return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<COLS&&y>=0&&y<ROWS&&grid[y][x]===0;
    }
    function neighbours(grid,p) {
        return KEYS.map(dir=>({dir,x:p.x+DIRECTIONS[dir].x,y:p.y+DIRECTIONS[dir].y}))
            .filter(n=>open(grid,n.x,n.y));
    }
    function distances(grid,from) {
        const dist=Array(COLS*ROWS).fill(-1);
        if(!open(grid,from.x,from.y))return dist;
        const q=[from];dist[key(from.x,from.y)]=0;
        for(let i=0;i<q.length;i++){
            const p=q[i];
            for(const n of neighbours(grid,p)){
                const k=key(n.x,n.y);
                if(dist[k]<0){dist[k]=dist[key(p.x,p.y)]+1;q.push(n);}
            }
        }
        return dist;
    }
    function createMaze(random,level=1) {
        // Carve all odd-coordinate rooms, then braid the corridors into loops.
        const grid=Array.from({length:ROWS},()=>Array(COLS).fill(1));
        const stack=[{...START}];grid[START.y][START.x]=0;
        while(stack.length){
            const p=stack[stack.length-1];
            const choices=KEYS.map(dir=>({x:p.x+2*DIRECTIONS[dir].x,y:p.y+2*DIRECTIONS[dir].y}))
                .filter(n=>n.x>0&&n.y>0&&n.x<COLS-1&&n.y<ROWS-1&&grid[n.y][n.x]===1);
            if(!choices.length){stack.pop();continue;}
            const n=choices[Math.floor(random()*choices.length)];
            grid[(p.y+n.y)/2][(p.x+n.x)/2]=0;grid[n.y][n.x]=0;stack.push(n);
        }
        // More loops make pursuit a routing puzzle rather than a dead-end trap.
        const bridges=[];
        for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++){
            if(grid[y][x]===0)continue;
            if((x%2===0&&y%2===1&&open(grid,x-1,y)&&open(grid,x+1,y))||
                (x%2===1&&y%2===0&&open(grid,x,y-1)&&open(grid,x,y+1)))bridges.push({x,y});
        }
        shuffle(bridges,random).slice(0,Math.min(30,19+Math.floor(level/2))).forEach(p=>grid[p.y][p.x]=0);
        return grid;
    }
    function actor(p,interval) {
        return {x:p.x,y:p.y,fromX:p.x,fromY:p.y,age:interval,interval,dir:null};
    }
    function place(grid,random,level,variant='garden') {
        const ds=distances(grid,START);
        const cells=[];
        for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(open(grid,x,y))cells.push({x,y,d:ds[key(x,y)]});
        const far=[...cells].sort((a,b)=>b.d-a.d);
        const exit={x:far[0].x,y:far[0].y};
        const used=new Set([key(START.x,START.y),key(exit.x,exit.y)]);
        const choose=p=>{used.add(key(p.x,p.y));return {x:p.x,y:p.y};};
        const spawns=[];
        const count=Math.min(4,2+Math.floor((level-1)/2));
        for(let i=0;i<count;i++){
            // Spread beetles around distant parts of the garden.
            const candidates=far.filter(p=>p.d>=13&&!used.has(key(p.x,p.y)));
            const ranked=candidates.map(p=>({p,rank:p.d*.6+spawns.reduce((s,a)=>s+Math.hypot(p.x-a.x,p.y-a.y),0)}))
                .sort((a,b)=>b.rank-a.rank);
            spawns.push(choose(ranked[0].p));
        }
        function pick(predicate) {
            const free=cells.filter(p=>!used.has(key(p.x,p.y)));
            const good=free.filter(predicate);
            const pool=good.length?good:free;
            return choose(pool[Math.floor(random()*pool.length)]);
        }
        const items=new Map();
        const add=(p,type)=>items.set(key(p.x,p.y),type);
        add(pick(p=>p.d>=5&&p.d<=12),'mint');
        add(pick(p=>p.d>=12),'mint');
        add(pick(p=>p.d>=8),'spark');
        add(pick(p=>p.d>=8),'spark');
        if(variant==='arcade'){
            // Denser original trail layout; connectors get priority, then rooms.
            const count=Math.min(100,70+level*2,cells.length-used.size);
            for(let i=0;i<count;i++){
                const preferConnector=i<Math.floor(count*.7);
                add(pick(p=>p.d>=2&&(!preferConnector||(p.x%2!==p.y%2))),'berry');
            }
        }else{
            for(let i=0;i<Math.min(40,22+level*2);i++)add(pick(p=>p.d>=2),'berry');
        }
        return {exit,spawns,items};
    }
    function createGame(seed=(Date.now()>>>0),options={}) {
        const random=randomSeed(seed);
        const variant=options.variant==='arcade'?'arcade':'garden';
        const pace=options.pace==='gentle'?'gentle':'normal';
        const scale=(variant==='arcade'?1.15:1)*(pace==='gentle'?1.4:1);
        const g={seed:seed>>>0,random,variant,pace,playerInterval:PLAYER_INTERVAL*scale,
            boostInterval:BOOST_INTERVAL*scale,enemyScale:scale*(pace==='gentle'?1.13:1),
            berryPoints:variant==='arcade'?10:20,mode:'ready',level:0,score:0,lives:3,grid:null,
            player:null,enemies:[],items:new Map(),exit:null,berries:0,totalBerries:0,
            freeze:0,boost:0,grace:0,queued:null,events:[],elapsed:0,bonus:0,garden:GARDENS[0]};
        setup(g,1);return g;
    }
    function setup(g,level) {
        g.level=level;g.garden=GARDENS[(level-1)%GARDENS.length];
        g.grid=createMaze(g.random,level);
        const p=place(g.grid,g.random,level,g.variant);
        g.exit=p.exit;g.items=p.items;g.spawns=p.spawns;
        g.totalBerries=[...p.items.values()].filter(t=>t==='berry').length;g.berries=g.totalBerries;
        g.freeze=0;g.boost=0;g.grace=0;g.queued=null;g.bonus=0;g.elapsed=0;
        resetActors(g);
    }
    function resetActors(g) {
        g.player=actor(START,g.playerInterval);
        const kinds=['Scout','Trickster','Tracker','Rover'];
        g.enemies=g.spawns.map((p,i)=>{
            const interval=Math.max(.178,.275-(g.level-1)*.009+i*.014)*g.enemyScale;
            return {...actor(p,interval),kind:kinds[i],index:i,steps:0};
        });
        g.queued=null;
    }
    function start(g) {
        if(g.mode==='ready'){g.mode='playing';g.events.push('start');return true;}
        if(g.mode==='cleared'){setup(g,g.level+1);g.mode='playing';g.events.push('start');return true;}
        return false;
    }
    function setDirection(g,dir) {
        if(g.mode==='playing'&&Object.hasOwn(DIRECTIONS,dir)){g.queued=dir;return true;}
        return false;
    }
    function canMove(g,a,dir) {
        const d=DIRECTIONS[dir];return !!d&&open(g.grid,a.x+d.x,a.y+d.y);
    }
    function move(g,a,dir) {
        if(!canMove(g,a,dir)){a.fromX=a.x;a.fromY=a.y;return false;}
        const d=DIRECTIONS[dir];
        a.fromX=a.x;a.fromY=a.y;a.x+=d.x;a.y+=d.y;a.dir=dir;return true;
    }
    function collect(g) {
        const k=key(g.player.x,g.player.y);
        const item=g.items.get(k);
        if(!item)return;
        g.items.delete(k);
        if(item==='berry'){g.berries--;g.score+=g.berryPoints;g.events.push('berry');if(!g.berries)g.events.push('exit');}
        else if(item==='mint'){g.freeze=FREEZE_TIME;g.score+=50;g.events.push('mint');}
        else if(item==='spark'){g.boost=BOOST_TIME;g.score+=40;g.events.push('spark');}
    }
    function collision(g) {
        if(g.grace>0||g.freeze>0)return false;
        if(!g.enemies.some(e=>same(e,g.player)))return false;
        g.lives--;g.events.push('hit');
        if(g.lives<=0){g.mode='over';g.events.push('over');}
        else{g.boost=0;g.freeze=0;resetActors(g);g.grace=GRACE_TIME;}
        return true;
    }
    function complete(g) {
        if(g.berries===0&&same(g.player,g.exit)){
            g.bonus=100*g.lives+50*g.level;g.score+=g.bonus;g.mode='cleared';g.events.push('clear');return true;
        }
        return false;
    }
    function chooseEnemyDirection(g,e) {
        const options=neighbours(g.grid,e);if(!options.length)return null;
        const nonReverse=options.filter(n=>!(n.x===e.fromX&&n.y===e.fromY));
        // In a cul-de-sac reversal is always possible.
        const candidates=nonReverse.length?nonReverse:options;
        let target=g.player;
        if(e.index===1){
            const d=DIRECTIONS[g.queued||g.player.dir];
            if(d){let p={x:g.player.x,y:g.player.y};for(let i=0;i<2;i++){if(!open(g.grid,p.x+d.x,p.y+d.y))break;p={x:p.x+d.x,y:p.y+d.y};}target=p;}
        }
        // Scout follows the trail; Trickster predicts turns; Tracker and Rover vary their pursuit.
        const roam=[.26,.38,.17,.5][e.index];
        if(g.random()<roam)return candidates[Math.floor(g.random()*candidates.length)].dir;
        const ds=distances(g.grid,target);
        const ranked=[...candidates].sort((a,b)=>ds[key(a.x,a.y)]-ds[key(b.x,b.y)]);
        return ranked[0].dir;
    }
    function tick(g,dt) {
        g.elapsed+=dt;g.freeze=Math.max(0,g.freeze-dt);g.boost=Math.max(0,g.boost-dt);g.grace=Math.max(0,g.grace-dt);
        const p=g.player;p.interval=g.boost>0?g.boostInterval:g.playerInterval;
        p.age+=dt;
        if(p.age>=p.interval){
            p.age=0;
            let dir=canMove(g,p,g.queued)?g.queued:p.dir;
            if(dir&&move(g,p,dir)){
                collect(g);
                if(collision(g)||complete(g))return;
            }else{p.fromX=p.x;p.fromY=p.y;}
        }
        if(g.freeze<=0){
            for(const e of g.enemies){
                e.age+=dt;
                if(e.age>=e.interval){
                    e.age=0;const dir=chooseEnemyDirection(g,e);
                    if(dir){move(g,e,dir);e.steps++;}
                    if(collision(g))return;
                }
            }
        }
        collision(g);
    }
    function advance(g,seconds) {
        if(g.mode!=='playing'||!Number.isFinite(seconds)||seconds<=0)return;
        let left=Math.min(seconds,20);
        while(left>1e-9&&g.mode==='playing'){const dt=Math.min(1/120,left);tick(g,dt);left-=dt;}
    }
    function pause(g) {
        if(g.mode==='playing'){g.mode='paused';return true;}
        if(g.mode==='paused'){g.mode='playing';return true;}
        return false;
    }
    function drainEvents(g){return g.events.splice(0);}
    function position(a){const t=Math.max(0,Math.min(1,a.age/a.interval));return{x:a.fromX+(a.x-a.fromX)*t,y:a.fromY+(a.y-a.fromY)*t};}
    return {COLS,ROWS,START,DIRECTIONS,KEYS,GARDENS,PLAYER_INTERVAL,BOOST_INTERVAL,FREEZE_TIME,BOOST_TIME,GRACE_TIME,
        key,pos,open,neighbours,distances,randomSeed,createMaze,place,createGame,start,setDirection,canMove,chooseEnemyDirection,
        pause,advance,drainEvents,position};
});

'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../games/maze-muncher/js/muncher-engine.js');
function game(seed=42){const g=E.createGame(seed);E.start(g);return g;}
function sandbox(){const g=game();g.enemies=[];return g;}
function from(g,p){Object.assign(g.player,{x:p.x,y:p.y,fromX:p.x,fromY:p.y,dir:null,age:E.PLAYER_INTERVAL});g.queued=null;}
function next(g){return E.neighbours(g.grid,g.player)[0];}
function moveTo(g,n){E.setDirection(g,n.dir);E.advance(g,.012);}
test('maze generation has sealed edges and connected walkable tiles across seeds',()=>{
    for(let seed=1;seed<=25;seed++){
        const grid=E.createMaze(E.randomSeed(seed),seed%9+1),ds=E.distances(grid,E.START);
        assert.equal(grid.length,E.ROWS);assert.ok(grid.every(r=>r.length===E.COLS));
        assert.ok(grid[0].every(v=>v===1)&&grid[E.ROWS-1].every(v=>v===1));
        assert.ok(grid.every(r=>r[0]===1&&r[E.COLS-1]===1));
        let vertices=0,edges=0;
        grid.forEach((row,y)=>row.forEach((v,x)=>{if(!v){vertices++;assert.ok(ds[E.key(x,y)]>=0);edges+=E.neighbours(grid,{x,y}).length;}}));
        assert.ok(edges/2>=vertices, 'maze has loops');
    }
});
test('same seed produces same maze and pickup locations',()=>{
    const a=E.createGame(712),b=E.createGame(712);
    assert.deepEqual(a.grid,b.grid);assert.deepEqual(a.items,b.items);
    assert.deepEqual(a.spawns,b.spawns);
});
test('different seeds produce different mazes',()=>assert.notDeepEqual(E.createGame(1).grid,E.createGame(2).grid));
test('all items, gate and beetle spawns are distinct, reachable and not at the start',()=>{
    for(let level of [1,2,5,10,40])for(let seed of [2,19,97,500]){
        const random=E.randomSeed(seed),grid=E.createMaze(random,level),p=E.place(grid,random,level);
        const ds=E.distances(grid,E.START),ks=[...p.items.keys(),E.key(p.exit.x,p.exit.y),...p.spawns.map(a=>E.key(a.x,a.y))];
        assert.equal(new Set(ks).size,ks.length);assert.ok(!ks.includes(E.key(1,1)));
        assert.ok(ks.every(k=>ds[k]>=0));assert.ok(p.spawns.every(a=>ds[E.key(a.x,a.y)]>=13));
        assert.equal([...p.items.values()].filter(v=>v==='mint').length,2);
        assert.equal([...p.items.values()].filter(v=>v==='spark').length,2);
    }
});
test('ready state starts with three hearts, level 1 and 24 berries',()=>{
    const g=E.createGame(9);assert.equal(g.mode,'ready');assert.equal(g.level,1);
    assert.equal(g.lives,3);assert.equal(g.totalBerries,24);assert.equal(g.berries,24);assert.equal(g.enemies.length,2);
    assert.equal(E.setDirection(g,'right'),false);assert.equal(E.start(g),true);assert.equal(E.start(g),false);
});
test('wall cannot be traversed; invalid directions rejected',()=>{
    const g=sandbox();assert.equal(E.setDirection(g,'nonsense'),false);
    E.setDirection(g,'left');E.advance(g,.2);assert.deepEqual({x:g.player.x,y:g.player.y},E.START);
});
test('valid direction moves one tile and animation stays between cells',()=>{
    const g=sandbox(),n=next(g);moveTo(g,n);assert.equal(g.player.x,n.x);assert.equal(g.player.y,n.y);
    let p=E.position(g.player);assert.ok(Math.hypot(p.x-1,p.y-1)<1);
    E.advance(g,.08);p=E.position(g.player);assert.ok(Math.hypot(p.x-1,p.y-1)>0);
});
test('queued direction turns at next junction and never crosses walls',()=>{
    const g=sandbox();let pair=null;
    for(let y=1;y<E.ROWS-1;y++)for(let x=1;x<E.COLS-1;x++){
        if(!E.open(g.grid,x,y))continue;
        for(const n of E.neighbours(g.grid,{x,y})){
            const exit=E.neighbours(g.grid,n).find(a=>a.dir!==n.dir&&a.x!==x&&a.y!==y);
            if(exit){pair={p:{x,y},n,exit};break;}
        }
        if(pair)break;
    }
    assert.ok(pair);from(g,pair.p);moveTo(g,pair.n);E.setDirection(g,pair.exit.dir);
    E.advance(g,.14);assert.equal(g.player.x,pair.exit.x);assert.equal(g.player.y,pair.exit.y);
    assert.ok(E.open(g.grid,g.player.x,g.player.y));
});
test('berries increment score and are collected once',()=>{
    const g=sandbox(),n=next(g);g.items.set(E.key(n.x,n.y),'berry');const before=g.berries;moveTo(g,n);
    assert.equal(g.score,20);assert.equal(g.berries,before-1);assert.equal(g.items.has(E.key(n.x,n.y)),false);
});
test('mint freezes beetles and protects from contact until it expires',()=>{
    const g=game(),n=next(g);g.items.set(E.key(n.x,n.y),'mint');
    Object.assign(g.enemies[0],{x:n.x,y:n.y,fromX:n.x,fromY:n.y});moveTo(g,n);
    assert.equal(g.lives,3);assert.ok(g.freeze>5.9);assert.equal(g.score,50);
    const old=g.enemies.map(e=>({x:e.x,y:e.y}));E.advance(g,1);assert.deepEqual(g.enemies.map(e=>({x:e.x,y:e.y})),old);
});
test('spark provides a temporary movement boost',()=>{
    const g=sandbox(),n=next(g);g.items.set(E.key(n.x,n.y),'spark');moveTo(g,n);
    assert.ok(g.boost>4.9);assert.equal(g.score,40);E.advance(g,.05);assert.equal(g.player.interval,E.BOOST_INTERVAL);
    E.advance(g,5);assert.equal(g.boost,0);E.advance(g,.02);assert.equal(g.player.interval,E.PLAYER_INTERVAL);
});
test('gate remains locked while berries remain',()=>{
    const g=sandbox(),n=next(g);g.exit={x:n.x,y:n.y};g.items.delete(E.key(n.x,n.y));moveTo(g,n);
    assert.equal(g.mode,'playing');assert.ok(g.berries>0);
});
test('last berry unlocks gate and earns exit bonus only when visited',()=>{
    const g=sandbox(),n=next(g);g.berries=1;g.items.clear();g.items.set(E.key(n.x,n.y),'berry');
    moveTo(g,n);assert.equal(g.berries,0);assert.equal(g.mode,'playing');assert.ok(g.events.includes('exit'));
    const neighbour=E.neighbours(g.grid,g.exit)[0];from(g,neighbour);
    const dir=E.neighbours(g.grid,neighbour).find(t=>t.x===g.exit.x&&t.y===g.exit.y);moveTo(g,dir);
    assert.equal(g.mode,'cleared');assert.equal(g.bonus,350);assert.equal(g.score,370);
    const old=g.grid;assert.equal(E.start(g),true);assert.equal(g.level,2);assert.equal(g.totalBerries,26);
    assert.notDeepEqual(g.grid,old);assert.equal(g.score,370);
});
test('beetle collision loses one heart but retains collected berries and score',()=>{
    const g=game(),n=next(g);g.items.delete(E.key(n.x,n.y));g.score=120;g.berries=18;
    Object.assign(g.enemies[0],{x:n.x,y:n.y,fromX:n.x,fromY:n.y});moveTo(g,n);
    assert.equal(g.lives,2);assert.equal(g.score,120);assert.equal(g.berries,18);
    assert.deepEqual({x:g.player.x,y:g.player.y},E.START);assert.ok(g.grace>0);
});
test('grace after respawn suppresses immediate repeated collisions',()=>{
    const g=game(),n=next(g);g.grace=2;g.items.delete(E.key(n.x,n.y));
    Object.assign(g.enemies[0],{x:n.x,y:n.y,fromX:n.x,fromY:n.y});moveTo(g,n);
    assert.equal(g.lives,3);
});
test('last heart loss ends the game and prevents movement',()=>{
    const g=game(),n=next(g);g.lives=1;g.items.delete(E.key(n.x,n.y));
    Object.assign(g.enemies[0],{x:n.x,y:n.y,fromX:n.x,fromY:n.y});moveTo(g,n);
    assert.equal(g.lives,0);assert.equal(g.mode,'over');const t=g.elapsed;
    E.advance(g,2);assert.equal(g.elapsed,t);assert.equal(E.start(g),false);
});
test('beetle AI selects only walkable neighbouring tiles and can reverse',()=>{
    const g=game();for(const e of g.enemies){
        for(let i=0;i<20;i++){const d=E.chooseEnemyDirection(g,e);assert.ok(E.canMove(g,e,d));}
    }
    const dead=g.grid.flatMap((r,y)=>r.map((v,x)=>!v?{x,y}:null)).filter(Boolean).find(p=>E.neighbours(g.grid,p).length===1);
    if(dead){const n=E.neighbours(g.grid,dead)[0],e={...dead,fromX:n.x,fromY:n.y,index:0};assert.equal(E.chooseEnemyDirection(g,e),n.dir);}
});
test('pause freezes game including power timers and resumes',()=>{
    const g=game();g.freeze=4;g.boost=2;assert.equal(E.pause(g),true);
    const t=g.elapsed;E.advance(g,1);assert.equal(g.elapsed,t);assert.equal(g.freeze,4);
    assert.equal(E.setDirection(g,'right'),false);assert.equal(E.pause(g),true);E.advance(g,.1);assert.ok(g.freeze<4);
});
test('same seed and inputs give deterministic enemy movement',()=>{
    const a=game(133),b=game(133);E.setDirection(a,'right');E.setDirection(b,'right');E.advance(a,4);E.advance(b,4);
    assert.deepEqual(a.player,b.player);assert.deepEqual(a.enemies,b.enemies);assert.equal(a.score,b.score);
});
test('later gardens add beetles up to four and preserve score and hearts',()=>{
    const g=E.createGame(14);g.mode='cleared';g.level=6;g.score=1720;g.lives=2;E.start(g);
    assert.equal(g.level,7);assert.equal(g.enemies.length,4);assert.equal(g.score,1720);assert.equal(g.lives,2);
});
test('event queue is consumable without changing score',()=>{
    const g=game();assert.deepEqual(E.drainEvents(g),['start']);assert.deepEqual(E.drainEvents(g),[]);assert.equal(g.score,0);
});

test('8-bit Arcade mode adds dense original berry trails without changing maze connectivity',()=>{
    for(let seed=1;seed<=20;seed++){
        const g=E.createGame(seed,{variant:'arcade',pace:'normal'});
        assert.equal(g.variant,'arcade');assert.equal(g.berries,72);assert.equal(g.totalBerries,72);
        const ds=E.distances(g.grid,E.START);
        assert.ok([...g.items.keys()].every(k=>ds[k]>0));
        const reserved=[E.key(g.exit.x,g.exit.y),...g.spawns.map(s=>E.key(s.x,s.y)),E.key(1,1)];
        assert.ok(reserved.every(k=>!g.items.has(k)));
        assert.equal([...g.items.values()].filter(t=>t==='mint').length,2);
        assert.equal([...g.items.values()].filter(t=>t==='spark').length,2);
    }
});
test('Garden mode retains the exact original sparse berry and timing behaviour',()=>{
    const a=E.createGame(42),b=E.createGame(42,{variant:'garden',pace:'normal'});
    assert.deepEqual(a.grid,b.grid);assert.deepEqual(a.items,b.items);assert.equal(b.berries,24);
    assert.equal(b.playerInterval,E.PLAYER_INTERVAL);assert.equal(b.berryPoints,20);
});
test('gentle pace lengthens player, boost and enemy intervals in both styles',()=>{
    for(const variant of ['arcade','garden']){
        const a=E.createGame(42,{variant,pace:'normal'}),b=E.createGame(42,{variant,pace:'gentle'});
        assert.equal(b.pace,'gentle');assert.ok(b.playerInterval>a.playerInterval);
        assert.ok(b.boostInterval>a.boostInterval);assert.ok(b.enemies.every((e,i)=>e.interval>a.enemies[i].interval));
        assert.deepEqual(a.items,b.items);
        E.start(b);E.advance(b,.05);assert.equal(b.player.interval,b.playerInterval);
    }
});
test('Arcade berries use ten points and cannot be collected twice',()=>{
    const g=E.createGame(12,{variant:'arcade'});E.start(g);g.enemies=[];
    const n=E.neighbours(g.grid,g.player)[0];g.items.set(E.key(n.x,n.y),'berry');
    E.setDirection(g,n.dir);E.advance(g,.02);assert.equal(g.score,10);assert.equal(g.berries,71);
    assert.equal(g.items.has(E.key(n.x,n.y)),false);
});
test('selected pace and variant persist across new gardens',()=>{
    const g=E.createGame(33,{variant:'arcade',pace:'gentle'});g.mode='cleared';g.score=500;g.lives=2;
    E.start(g);assert.equal(g.level,2);assert.equal(g.variant,'arcade');assert.equal(g.pace,'gentle');
    assert.equal(g.berries,74);assert.equal(g.score,500);assert.equal(g.lives,2);
});
test('Arcade dense placements remain bounded and distinct at later levels',()=>{
    for(const level of [10,50,200]){
        const random=E.randomSeed(71),grid=E.createMaze(random,level),p=E.place(grid,random,level,'arcade');
        assert.ok([...p.items.values()].filter(v=>v==='berry').length<=100);
        const ks=[...p.items.keys(),...p.spawns.map(s=>E.key(s.x,s.y)),E.key(p.exit.x,p.exit.y),E.key(1,1)];
        assert.equal(new Set(ks).size,ks.length);
    }
});

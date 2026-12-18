'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../games/crystal-caverns/js/cavern-engine.js');
function game(pace='normal'){const g=E.createGame(pace);E.start(g);return g;}
function isolated(){const g=game();g.enemies=[];return g;}
function go(g,key,time){E.control(g,key,true);E.advance(g,time);E.control(g,key,false);}
function place(g,id,x){const p=E.getPlatform(g,id);Object.assign(g.player,{x,y:p.y,ground:id,climbing:false,ladder:null,vy:0,vx:0,coyote:.08});}
function moveX(g,x){
    const dx=x-g.player.x;
    if(Math.abs(dx)>.001)go(g,dx>0?'right':'left',Math.abs(dx)/E.SPEED);
    assert.ok(Math.abs(g.player.x-x)<(g.mode==='cleared'?23:1.6), 'horizontal movement reaches intended tile');
}
function findRoute(g,from,to){
    const platforms=g.platforms.filter(p=>!p.moving),adj=new Map(platforms.map(p=>[p.id,[]]));
    const endpoint=(l,y)=>platforms.find(p=>p.y===y&&l.x>p.x+13&&l.x<p.x+p.w-13);
    for(const l of g.ladders){
        const top=endpoint(l,l.top),bottom=endpoint(l,l.bottom);
        assert.ok(top&&bottom,'ladder endpoints on safe ledges: '+g.name+' '+l.x);
        adj.get(top.id).push({to:bottom.id,l,dir:'down'});
        adj.get(bottom.id).push({to:top.id,l,dir:'up'});
    }
    const q=[{id:from,route:[]}],seen=new Set([from]);
    for(let i=0;i<q.length;i++){
        if(q[i].id===to)return q[i].route;
        for(const e of adj.get(q[i].id)){if(!seen.has(e.to)){seen.add(e.to);q.push({id:e.to,route:[...q[i].route,e]});}}
    }
    throw new Error('unreachable static platform '+to);
}
function travel(g,id,x){
    const route=findRoute(g,g.player.ground,id);
    for(const e of route){
        moveX(g,e.l.x);go(g,e.dir,(e.l.bottom-e.l.top)/E.CLIMB+.0084);
        assert.equal(g.player.ground,e.to,'ladder reaches platform '+e.to);
    }
    moveX(g,x);
}

test('initial state: four layouts, three hearts, nine required crystals',()=>{
    const g=E.createGame();assert.equal(E.LEVELS.length,4);assert.equal(g.mode,'ready');
    assert.equal(g.lives,3);assert.equal(g.remaining,9);assert.equal(g.total,9);assert.equal(g.player.ground,'ground');
    assert.equal(E.control(g,'jump',true),false);assert.equal(E.start(g),true);assert.equal(E.start(g),false);
});
test('gentle mode starts with four hearts and slows simulation',()=>{
    const a=game(),b=game('gentle');assert.equal(b.lives,4);
    go(a,'right',.5);go(b,'right',.5);assert.ok(b.player.x<a.player.x);assert.ok(b.time<a.time);
});
test('horizontal movement stops at the boundary',()=>{
    const g=isolated();go(g,'left',3);assert.equal(g.player.x,E.HALF);assert.ok(g.player.y<=E.HEIGHT+50);
});
test('jump leaves the ledge and lands back on it',()=>{
    const g=isolated();place(g,'ground',500);const y=g.player.y;E.control(g,'jump',true);E.advance(g,.23);
    assert.ok(g.player.y<y-45);assert.equal(g.player.ground,null);
    E.control(g,'jump',false);E.advance(g,.9);assert.equal(g.player.y,y);assert.equal(g.player.ground,'ground');
});
test('holding jump does not repeatedly leap',()=>{
    const g=isolated();place(g,'ground',500);E.control(g,'jump',true);E.advance(g,1.5);
    assert.equal(g.events.filter(e=>e==='jump').length,1);assert.equal(g.player.ground,'ground');
});
test('moving and jumping simultaneously works',()=>{
    const g=isolated(),x=g.player.x,y=g.player.y;E.control(g,'right',true);E.control(g,'jump',true);E.advance(g,.25);
    assert.ok(g.player.x>x+30);assert.ok(g.player.y<y);E.clearInput(g);assert.equal(g.input.right,false);
});
test('one-way platform allows upward passage and catches descent',()=>{
    const g=isolated();place(g,'ground',150);E.control(g,'jump',true);E.advance(g,.45);
    E.control(g,'jump',false);E.advance(g,.45);assert.equal(g.player.ground,'left');assert.equal(g.player.y,510);
});
test('ladder climbs from lower to upper platform',()=>{
    const g=isolated();moveX(g,120);go(g,'up',88/E.CLIMB+.01);
    assert.equal(g.player.ground,'left');assert.equal(g.player.x,120);assert.equal(g.player.y,510);
});
test('ladder descends through the ledge to the floor',()=>{
    const g=isolated();place(g,'left',120);go(g,'down',88/E.CLIMB+.01);
    assert.equal(g.player.ground,'ground');assert.equal(g.player.y,598);
});
test('near stacked ladders choose one that continues in the intended direction',()=>{
    const g=isolated();place(g,'upperL',300);go(g,'up',90/E.CLIMB+.0084);
    assert.equal(g.player.ground,'high');assert.equal(g.player.y,240);
});
test('letting go midway on a ladder holds position',()=>{
    const g=isolated();place(g,'ground',120);go(g,'up',.2);assert.equal(g.player.climbing,true);
    const y=g.player.y;E.advance(g,.5);assert.equal(g.player.y,y);
});
test('jump from ladder detaches with upward velocity',()=>{
    const g=isolated();place(g,'ground',120);go(g,'up',.2);E.control(g,'jump',true);E.advance(g,.02);
    assert.equal(g.player.climbing,false);assert.ok(g.player.vy<0);
});
test('walking off a ledge falls naturally',()=>{
    const g=isolated();place(g,'left',335);go(g,'right',.5);assert.ok(g.player.y>510);
});
test('moving platforms carry a grounded explorer horizontally',()=>{
    const g=isolated(),l=E.getPlatform(g,'lift');place(g,'lift',l.x+l.w/2);const relative=g.player.x-l.x;
    E.advance(g,.7);assert.equal(g.player.ground,'lift');assert.ok(Math.abs(g.player.x-l.x-relative)<1e-6);
});
test('vertical elevator carries a grounded explorer',()=>{
    const g=isolated();g.mode='cleared';E.start(g);g.enemies=[];
    const l=E.getPlatform(g,'elevator');place(g,'elevator',l.x+l.w/2);E.advance(g,.75);
    assert.equal(g.player.ground,'elevator');assert.ok(Math.abs(g.player.y-l.y)<1e-6);
});
test('required crystal earns 25 points and is removed once',()=>{
    const g=isolated(),gem=g.gems.find(x=>!x.bonus),pos=E.gemPosition(g,gem);
    place(g,gem.platform,pos.x);E.advance(g,.02);assert.equal(gem.collected,true);assert.equal(g.remaining,8);assert.equal(g.score,25);
    E.advance(g,.2);assert.equal(g.score,25);
});
test('golden lift crystal is optional and awards 100 points',()=>{
    const g=isolated(),gem=g.gems.find(x=>x.bonus),pos=E.gemPosition(g,gem);
    place(g,gem.platform,pos.x);E.advance(g,.02);assert.equal(g.remaining,9);assert.equal(g.score,100);assert.equal(g.bonusCount,1);
});
test('locked exit does not end the level until all required gems are collected',()=>{
    const g=isolated();place(g,g.exit.id,g.exit.x);E.advance(g,.03);assert.equal(g.mode,'playing');
    g.remaining=0;E.advance(g,.02);assert.equal(g.mode,'cleared');assert.ok(g.bonus>0);
});
test('creature contact loses a heart and preserves crystals',()=>{
    const g=game(),e=g.enemies[0];g.remaining=7;g.score=100;place(g,e.platform,e.x);E.advance(g,.02);
    assert.equal(g.lives,2);assert.equal(g.remaining,7);assert.equal(g.score,100);assert.equal(g.player.ground,'ground');assert.ok(g.grace>0);
});
test('respawn grace prevents another immediate loss',()=>{
    const g=game(),e=g.enemies[0];g.grace=1;place(g,e.platform,e.x);E.advance(g,.02);assert.equal(g.lives,3);
});
test('pit fall costs a heart, then respawns',()=>{
    const g=isolated();g.player.ground=null;g.player.y=E.HEIGHT+60;g.player.vy=50;E.advance(g,.02);
    assert.equal(g.lives,2);assert.ok(g.events.includes('fall'));assert.equal(g.player.ground,'ground');
});
test('last lost heart ends game and freezes time',()=>{
    const g=game(),e=g.enemies[0];g.lives=1;place(g,e.platform,e.x);E.advance(g,.02);assert.equal(g.mode,'over');assert.equal(g.lives,0);
    const time=g.time;E.advance(g,10);assert.equal(g.time,time);assert.equal(E.start(g),false);
});
test('pause freezes player, enemies, platforms and time',()=>{
    const g=game();E.control(g,'right',true);E.advance(g,.2);E.pause(g);
    const time=g.time,x=g.player.x,l=E.getPlatform(g,'lift').x;E.advance(g,1);
    assert.equal(g.time,time);assert.equal(g.player.x,x);assert.equal(E.getPlatform(g,'lift').x,l);assert.equal(g.input.right,false);
    E.pause(g);E.advance(g,.1);assert.ok(g.time>time);
});
test('all four original levels are fully traversable by their ladder routes',()=>{
    const g=isolated();
    for(let level=1;level<=4;level++){
        g.enemies=[];
        for(const gem of g.gems.filter(a=>!a.bonus)){
            if(gem.collected)continue;
            const pos=E.gemPosition(g,gem);travel(g,gem.platform,pos.x);E.advance(g,.02);
            assert.equal(gem.collected,true,'reach required crystal '+gem.id+' in '+g.name);
        }
        assert.equal(g.remaining,0);travel(g,g.exit.id,g.exit.x);E.advance(g,.02);
        assert.equal(g.mode,'cleared','reach exit in '+g.name);const score=g.score;
        E.start(g);assert.equal(g.level,level+1);assert.equal(g.score,score);assert.equal(g.lives,3);
    }
});
test('later cycles retain correct configuration and increase enemy speed',()=>{
    const g=game('gentle'),speed=Math.abs(g.enemies[0].vx);g.mode='cleared';g.level=4;g.score=850;g.lives=2;E.start(g);
    assert.equal(g.level,5);assert.equal(g.name,'Amethyst Hollow');assert.equal(g.pace,'gentle');assert.equal(g.score,850);assert.equal(g.lives,2);assert.ok(Math.abs(g.enemies[0].vx)>speed);
});
test('event queue drains without affecting game state',()=>{
    const g=game();assert.deepEqual(E.drainEvents(g),['start']);assert.deepEqual(E.drainEvents(g),[]);assert.equal(g.score,0);
});

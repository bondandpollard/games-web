const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../games/onion-escape/js/onion-engine.js');
function playing(){const s=E.createGame();E.start(s);return s;}
test('new game begins in the onion patch with three lives and no seeds',()=>{
    const s=playing();
    assert.deepEqual([s.col,s.row,s.lives,s.score,s.level,E.countSeeds(s),s.mode],[6,9,3,0,1,0,'playing']);
});
test('movement is restricted to cardinal hops and garden boundaries',()=>{
    const s=playing();
    assert.equal(E.move(s,1,1),false);
    assert.equal(E.move(s,0,1),false);
    for(let i=0;i<6;i++)assert.equal(E.move(s,-1,0),true);
    assert.equal(s.col,0);assert.equal(E.move(s,-1,0),false);
});
test('ready, paused and completed states ignore movement and simulation',()=>{
    const s=E.createGame();
    assert.equal(E.move(s,0,-1),false);E.start(s);E.togglePause(s);
    const t=s.time;E.step(s,.2);
    assert.equal(s.time,t);assert.equal(E.move(s,0,-1),false);
    E.togglePause(s);assert.equal(s.mode,'playing');E.step(s,.1);assert.ok(s.time>t);
    s.mode='cleared';assert.equal(E.move(s,-1,0),false);
});
test('a seed is collected once and awards 100 points',()=>{
    const s=playing(),p=s.seeds[0];
    s.row=p.row;s.col=p.col-1;E.move(s,1,0);
    assert.equal(E.countSeeds(s),1);assert.equal(s.score,100);
    E.move(s,-1,0);E.move(s,1,0);assert.equal(s.score,100);
});
test('each of the three seeds is collected and the unlocked gate awards a bonus',()=>{
    const s=playing();
    for(const p of s.seeds){s.row=p.row;s.col=p.col-1;E.move(s,1,0);}
    assert.equal(E.countSeeds(s),3);assert.equal(s.score,300);
    s.row=1;s.col=E.GATE;assert.equal(E.move(s,0,-1),true);
    assert.equal(s.mode,'cleared');assert.equal(s.score,800);
});
test('gate cannot be entered without all seeds or through the hedge',()=>{
    const s=playing();s.row=1;s.col=E.GATE;
    assert.equal(E.move(s,0,-1),false);assert.equal(s.row,1);
    s.seeds.forEach(p=>p.collected=true);s.col=E.GATE-1;
    assert.equal(E.move(s,0,-1),false);
});
test('next garden requires a clear, retains score/lives, changes seeds and accelerates hazards',()=>{
    const s=playing(),initial=s.seeds.map(p=>p.col);
    assert.equal(E.nextLevel(s),false);
    s.time=1;const x=E.hazards(s)[0].x;s.score=800;s.lives=2;s.mode='cleared';
    assert.equal(E.nextLevel(s),true);
    assert.deepEqual([s.mode,s.level,s.score,s.lives,E.countSeeds(s)],['playing',2,800,2,0]);
    assert.notDeepEqual(s.seeds.map(p=>p.col),initial);
    s.time=1;assert.ok(E.hazards(s)[0].x>x);
});
test('moving onto a cart costs one life and preserves seeds',()=>{
    const s=playing();s.seeds[0].collected=true;s.score=100;s.col=1;
    assert.equal(E.move(s,0,-1),true);
    assert.deepEqual([s.lives,s.row,s.col,s.score,E.countSeeds(s)],[2,9,6,100,1]);
    assert.ok(s.protection>0);
});
test('hazards can collide with a stationary onion',()=>{
    const s=playing();s.row=8;s.col=3;
    assert.equal(E.collision(s),null);
    for(let i=0;i<120&&s.lives===3;i++)E.step(s,1/60);
    assert.equal(s.lives,2);
});
test('wraparound contact detects a hazard straddling the garden boundary',()=>{
    const s=playing();s.row=8;s.col=12;s.time=(13-1)/1.65;
    assert.equal(E.collision(s),'cart');
});
test('sprinklers warn before causing collisions and leave safe crossing tiles',()=>{
    const s=playing();s.row=4;s.col=1;
    assert.equal(E.sprinklers(s)[0].state,'off');
    s.time=2.4;assert.equal(E.sprinklers(s)[0].state,'warning');assert.equal(E.collision(s),null);
    s.time=3.2;assert.equal(E.sprinklers(s)[0].state,'active');assert.equal(E.collision(s),'sprinkler');
    s.col=2;assert.equal(E.collision(s),null);
});
test('three collisions end the game and restart clears all progress',()=>{
    const s=playing();s.score=100;s.seeds[0].collected=true;
    for(let i=0;i<3;i++){s.col=1;s.row=8;s.time=0;s.protection=0;E.step(s,1/60);}
    assert.equal(s.lives,0);assert.equal(s.mode,'gameover');E.start(s);
    assert.deepEqual([s.lives,s.mode,s.score,E.countSeeds(s)],[3,'playing',0,0]);
});
test('invalid or zero simulation intervals have no effect',()=>{
    const s=playing();for(const dt of [0,-1,NaN,Infinity])E.step(s,dt);assert.equal(s.time,0);
});
test('all seed positions remain within safe garden rows on successive levels',()=>{
    const s=playing();
    for(let i=0;i<100;i++){
        for(const p of s.seeds){assert.ok([3,5,7].includes(p.row));assert.ok(p.col>0&&p.col<E.COLS-1);}
        s.mode='cleared';E.nextLevel(s);
    }
});

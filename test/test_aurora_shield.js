'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const E = require('../games/aurora-shield/js/shield-engine.js');
const make = () => { const g=E.createGame(E.seededRandom(42)); E.startWave(g);return g; };
function isolated() {
    const g=make();g.remaining=1;g.spawnTimer=1000;g.meteors=[];return g;
}
function meteor(g, overrides={}) {
    const m={id:g.nextId++,x:480,y:240,sx:480,sy:240,vx:0,vy:0,target:132,kind:'comet',health:1,radius:8,...overrides};
    g.meteors.push(m);return m;
}
function fire(g,x=480,y=240){E.setAim(g,x,y);assert.equal(E.pulse(g),true);}

test('initial state and 4 two-point stations',()=>{
    const g=E.createGame();assert.equal(g.mode,'ready');assert.equal(g.score,0);assert.equal(g.wave,0);
    assert.equal(g.energy,100);assert.deepEqual(g.stations.map(s=>s.integrity),[2,2,2,2]);
    assert.equal(E.pulse(g),false);
});
test('first wave sets initial spawn budget and cannot be restarted in play',()=>{
    const g=make();assert.equal(g.mode,'playing');assert.equal(g.wave,1);assert.equal(g.remaining,10);
    assert.equal(E.startWave(g),false);
});
test('aim is clamped to the playfield and invalid coordinates ignored',()=>{
    const g=make();E.setAim(g,-40,2000);assert.deepEqual(g.aim,{x:16,y:E.GROUND-20});
    E.setAim(g,NaN,15);assert.deepEqual(g.aim,{x:16,y:E.GROUND-20});
});
test('pulse consumes energy, respects cooldown and stays at original point',()=>{
    const g=isolated();fire(g,100,100);assert.equal(g.energy,72);assert.equal(E.pulse(g),false);
    E.setAim(g,400,250);assert.equal(g.pulses[0].x,100);
    E.advance(g,.2);assert.equal(E.pulse(g),true);assert.ok(g.energy<50);
});
test('insufficient energy refuses a pulse; energy recharges and caps',()=>{
    const g=isolated();g.energy=E.COST-1;assert.equal(E.pulse(g),false);
    E.advance(g,10);assert.equal(g.energy,100);
});
test('pulse radius grows smoothly and pulse expires',()=>{
    const g=isolated();fire(g);const p=g.pulses[0];assert.equal(E.pulseRadius(p),8);
    E.advance(g,.3);assert.ok(E.pulseRadius(p)>50);E.advance(g,.4);assert.equal(E.pulseRadius(p),E.PULSE_RADIUS);
    E.advance(g,.3);assert.equal(g.pulses.length,0);
});
test('catching a fragment increments score and removes it',()=>{
    const g=isolated();meteor(g);fire(g);E.advance(g,.1);
    assert.equal(g.meteors.length,0);assert.equal(g.caught,1);assert.equal(g.score,100);
});
test('one pulse can collect multiple fragments and awards combo points',()=>{
    const g=isolated();meteor(g);meteor(g,{x:490});fire(g);E.advance(g,.2);
    assert.equal(g.caught,2);assert.equal(g.score,235);assert.equal(g.bestCombo,2);
});
test('crystal requires distinct pulses, never repeated damage by the same pulse',()=>{
    const g=isolated();meteor(g,{kind:'crystal',health:2,radius:12});fire(g);E.advance(g,.6);
    assert.equal(g.meteors[0].health,1);assert.equal(g.score,0);fire(g);E.advance(g,.06);
    assert.equal(g.meteors.length,0);assert.equal(g.score,180);
});
test('unrelated distant fragment remains unaffected',()=>{
    const g=isolated();meteor(g,{x:800,y:100});fire(g);E.advance(g,1);assert.equal(g.meteors.length,1);
});
test('a meteor crossing ground damages its station once',()=>{
    const g=isolated();meteor(g,{x:132,y:E.GROUND-.1,vy:100});
    E.advance(g,.1);assert.equal(g.stations[0].integrity,1);assert.equal(g.lostThisWave,1);
    E.advance(g,.5);assert.equal(g.stations[0].integrity,1);
});
test('offline stations cannot go negative',()=>{
    const g=isolated();g.stations[0].integrity=0;meteor(g,{x:132,y:E.GROUND,vy:100});
    E.advance(g,.02);assert.equal(g.stations[0].integrity,0);assert.equal(g.lostThisWave,0);
});
test('last station loss ends game and freezes simulation',()=>{
    const g=isolated();g.stations.forEach(s=>s.integrity=0);g.stations[0].integrity=1;
    meteor(g,{x:132,y:E.GROUND,vy:100});E.advance(g,.02);assert.equal(g.mode,'over');
    const t=g.elapsed;E.advance(g,1);assert.equal(g.elapsed,t);assert.equal(E.pulse(g),false);
});
test('wave complete awards integrity and energy bonus and repairs one survivor',()=>{
    const g=isolated();g.remaining=0;g.stations[0].integrity=1;g.stations[1].integrity=1;
    g.lostThisWave=2;E.advance(g,.02);assert.equal(g.mode,'intermission');assert.equal(g.bonus,460);
    assert.equal(g.score,460);assert.equal(g.repaired,true);assert.deepEqual(g.stations.map(s=>s.integrity),[2,1,2,2]);
    assert.ok(E.startWave(g));assert.equal(g.wave,2);assert.equal(g.remaining,13);assert.equal(g.energy,100);
});
test('flawless wave awards additional bonus',()=>{
    const g=isolated();g.remaining=0;E.advance(g,.02);assert.equal(g.bonus,730);
    const score=g.score;E.advance(g,5);assert.equal(g.score,score);
});
test('pause freezes all state, disables pulses and resumes',()=>{
    const g=make();E.advance(g,.5);assert.ok(E.pause(g));const snapshot=JSON.stringify(g);
    E.advance(g,5);assert.equal(E.pulse(g),false);assert.equal(JSON.stringify(g),snapshot);
    assert.ok(E.pause(g));assert.equal(g.mode,'playing');E.advance(g,.2);assert.ok(g.elapsed>.5);
});
test('seeded runs produce identical fragment trajectories',()=>{
    const a=make(),b=make();E.advance(a,4);E.advance(b,4);
    assert.deepEqual(a.meteors,b.meteors);assert.ok(a.meteors.length>0);
});
test('spawn only selects intact stations',()=>{
    const g=make();g.stations[0].integrity=0;g.stations[1].integrity=0;
    E.advance(g,4);assert.ok(g.meteors.length>0);assert.ok(g.meteors.every(m=>m.target===596||m.target===828));
});
test('later waves contain a greater budget and new fragment types',()=>{
    const g=E.createGame(E.seededRandom(98));g.wave=3;E.startWave(g);assert.equal(g.wave,4);assert.equal(g.remaining,19);
    E.advance(g,6);assert.ok(g.meteors.some(m=>m.kind!=='comet'));
});
test('event queue can be drained without affecting the game',()=>{
    const g=make();assert.deepEqual(E.drainEvents(g),['wave']);assert.deepEqual(E.drainEvents(g),[]);
    fire(g);assert.deepEqual(E.drainEvents(g),['pulse']);assert.equal(g.mode,'playing');
});

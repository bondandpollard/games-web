const {test}=require('node:test');const assert=require('node:assert/strict');const E=require('../games/marslander/js/lander-engine.js');
const close=(a,b,t=.000001)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
function flying(){const s=E.create(5);E.start(s);return s;}
function approach(pad=0,vx=0,vy=10,dir=0){const s=flying(),p=s.terrain.pads[pad];Object.assign(s,{x:p.x,y:p.y-E.DEPTH-.01,vx,vy,direction:dir,fuel:40});E.step(s,.01);return s;}
test('deterministic terrain, three flat pads and continuous seam',()=>{const a=E.landscape(5);assert.deepEqual(a,E.landscape(5));assert.equal(a.pads.length,3);for(const p of a.pads)close(E.groundAt(a.points,p.x),p.y);close(E.groundAt(a.points,0),E.groundAt(a.points,960));});
test('ready state does not advance',()=>{const s=E.create(5),before={...s};E.step(s,.1,true);assert.deepEqual(s,before);});
test('gravity increases descent speed',()=>{const s=flying(),v=s.vy;E.step(s,.1);close(s.vy,v+E.G*.1);});
test('upright thrust reduces descent and consumes fuel',()=>{const s=flying(),v=s.vy;E.step(s,.1,true);close(s.vy,v+(E.G-E.THRUST)*.1);close(s.fuel,100-E.FUEL_RATE*.1);});
test('quarter-turns cycle and thrust can accelerate horizontally',()=>{const s=flying();E.rotate(s,-1);assert.equal(s.direction,3);E.rotate(s,1);E.rotate(s,1);assert.equal(s.direction,1);const v=s.vx;E.step(s,.1,true);close(s.vx,v+E.THRUST*.1);});
test('empty fuel produces no thrust and never goes negative',()=>{const s=flying();s.fuel=.01;E.step(s,.1,true);assert.equal(s.fuel,0);const v=s.vy;E.step(s,.1,true);close(s.vy,v+E.G*.1);});
test('horizontal coordinates wrap',()=>{const s=flying();s.x=959;s.vx=100;E.step(s,.1);assert.ok(s.x<20);close(E.distance(959,1),2);});
test('target landing rewards points and fuel, advances target',()=>{const s=approach();assert.equal(s.status,'landed');assert.equal(s.score,250);assert.equal(s.fuel,75);assert.equal(s.target,1);assert.equal(s.landings,1);assert.equal(s.vy,0);});
test('landing on non-target pad is safe but unrewarded',()=>{const s=approach(1);assert.equal(s.status,'landed');assert.equal(s.score,0);assert.equal(s.fuel,40);assert.equal(s.target,0);});
test('high-speed and sideways touchdown crash',()=>{assert.equal(approach(0,0,60).status,'crashed');assert.equal(approach(0,0,10,1).status,'crashed');});
test('horizontal velocity counts towards touchdown speed',()=>{assert.equal(approach(0,45,10).status,'crashed');});
test('rough surface landing fails',()=>{const s=flying();s.x=310;s.y=E.groundAt(s.terrain.points,310)-E.DEPTH;s.vy=10;E.step(s,.02);assert.equal(s.status,'crashed');});
test('lift-off consumes fuel and clears the pad',()=>{const s=approach(),y=s.y;assert.ok(E.launch(s));assert.equal(s.status,'flying');assert.equal(s.fuel,73);E.step(s,.1,true);assert.ok(s.y<y);});
test('fuel reward capped at 100',()=>{const s=flying(),p=s.terrain.pads[0];Object.assign(s,{x:p.x,y:p.y-E.DEPTH-.01,vx:0,vy:10,fuel:90});E.step(s,.01);assert.equal(s.fuel,100);});
test('unrewarded landing without launch fuel strands craft',()=>{const s=flying(),p=s.terrain.pads[1];Object.assign(s,{x:p.x,y:p.y-E.DEPTH-.01,vx:0,vy:10,fuel:1});E.step(s,.01);assert.equal(s.status,'stranded');assert.equal(E.launch(s),false);});

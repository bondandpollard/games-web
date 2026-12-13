const test=require('node:test');const assert=require('node:assert/strict');const E=require('../games/turbo-circuit/js/race-engine.js');
function running(){return E.start(E.createRace());}function advance(s,input,seconds){for(let i=0;i<Math.round(seconds*60);i++)E.step(s,input);return s;}
test('initial stage, traffic and ranking',()=>{const s=E.createRace();assert.equal(s.status,'ready');assert.equal(s.cars.length,19);assert.equal(E.rank(s),20);assert.equal(s.time,60);});
test('ready state does not advance',()=>{const s=E.createRace();E.step(s,{accelerate:true});assert.equal(s.speed,0);assert.equal(s.time,60);});
test('accelerating respects maximum speed',()=>{const s=running();s.cars=[];advance(s,{accelerate:true},5);assert.equal(s.speed,210);assert.ok(s.distance>100);});
test('braking and coasting reduce speed',()=>{const s=running();s.cars=[];s.speed=100;advance(s,{},1);assert.ok(Math.abs(s.speed-82)<1e-6);advance(s,{brake:true,accelerate:true},2);assert.equal(s.speed,0);});
test('steering is bounded',()=>{const s=running();s.cars=[];advance(s,{right:true},3);assert.equal(s.x,1.14);advance(s,{left:true},5);assert.equal(s.x,-1.14);});
test('verge reduces speed',()=>{const s=running();s.cars=[];s.speed=180;s.x=1.1;advance(s,{accelerate:true},1);assert.ok(s.speed<180);assert.equal(s.offroad,true);});
test('collision slows player and initiates cooldown',()=>{const s=running();s.speed=180;s.cars=[{x:0,distance:8,speed:0,passed:false,finished:false}];E.step(s);assert.ok(s.speed<90);assert.ok(s.collision>0);});
test('nearby car in another lane does not collide',()=>{const s=running();s.speed=180;s.cars=[{x:.68,distance:8,speed:0,passed:false,finished:false}];E.step(s);assert.ok(s.speed>170);assert.equal(s.collision,0);});
test('passing grants points once',()=>{const s=running();s.speed=180;s.cars=[{x:.68,distance:1,speed:0,passed:false,finished:false}];advance(s,{accelerate:true},1);assert.equal(s.score,100);assert.equal(s.passed,1);assert.equal(s.rank,1);});
test('finished opponents count towards rank',()=>{const s=running();s.distance=E.FINISH;s.cars=[{distance:E.FINISH,finished:true},{distance:100,finished:false}];assert.equal(E.rank(s),2);});
test('time expiry fails a stage',()=>{const s=running();s.time=.01;E.step(s);assert.equal(s.status,'failed');assert.equal(s.time,0);});
test('qualifying finish earns a bonus',()=>{const s=running();s.cars=[];s.distance=E.FINISH-1;s.speed=210;advance(s,{accelerate:true},.1);assert.equal(s.status,'qualified');assert.ok(s.bonus>0);assert.equal(s.score,s.bonus);});
test('finish outside top twelve fails',()=>{const s=running();s.cars.forEach(c=>{c.finished=true;c.distance=E.FINISH;});s.distance=E.FINISH-1;s.speed=210;advance(s,{accelerate:true},.1);assert.equal(s.status,'failed');assert.equal(s.rank,20);});
test('stage progression preserves total score and increases circuit difficulty',()=>{const s=E.createRace(4,0,4000);s.status='qualified';const n=E.next(s);assert.equal(n.stage,0);assert.equal(n.lap,1);assert.equal(n.score,4000);assert.ok(n.cars[0].speed>E.createRace().cars[0].speed);});
test('failed race does not progress',()=>{const s=E.createRace();s.status='failed';assert.equal(E.next(s),s);});
test('five high scores sorted descending',()=>{assert.deepEqual(E.recordScore([200,700,300,500,400],600),[700,600,500,400,300]);});
test('an uninterrupted race can qualify in every environment',()=>{for(let stage=0;stage<5;stage++){const s=E.start(E.createRace(stage));s.x=.34;advance(s,{accelerate:true},60);assert.equal(s.status,'qualified',`stage ${stage+1}: ${s.rank}`);assert.ok(s.rank<=12);}});

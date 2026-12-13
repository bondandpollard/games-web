const test=require('node:test'),assert=require('node:assert/strict'),P=require('../games/photon-patrol/js/patrol-engine.js');
function game(stage=0){const s=P.create(42);P.start(s);s.stage=stage;P.setup(s);return s;}
function step(s,n,input={}){for(let i=0;i<n;i++)P.update(s,input);}
test('initial state and formation',()=>{const s=game();assert.equal(s.lives,3);assert.equal(s.enemies.length,24);assert.equal(s.mode,'playing');});
test('move left and right and clamp',()=>{const s=game();step(s,60,{left:true});assert.ok(s.x<160);step(s,240,{left:true});assert.equal(s.x,9);step(s,240,{right:true});assert.equal(s.x,311);});
test('opposite directions cancel',()=>{const s=game();step(s,20,{left:true,right:true});assert.equal(s.x,160);});
test('fire cooldown limits shots',()=>{const s=game();P.update(s,{fire:true});assert.equal(s.shots.length,1);step(s,3,{fire:true});assert.equal(s.shots.length,1);step(s,12,{fire:true});assert.ok(s.shots.length>=2);});
test('shot destroys alien and scores',()=>{const s=game();const e=s.enemies[0];s.shots=[{x:e.x,y:e.y+1,w:2,h:7,vy:0}];P.update(s);assert.equal(s.enemies.length,23);assert.equal(s.score,100);});
test('one shot cannot hit twice',()=>{const s=game();const e=s.enemies[0];s.enemies[1].bx=e.bx;s.enemies[1].by=e.by;s.shots=[{x:e.x,y:e.y,w:3,h:7,vy:0}];P.update(s);assert.equal(s.enemies.length,23);});
test('formation reverses and descends',()=>{const s=game();step(s,180);assert.ok(s.drop>0);});
test('each non-boss stage stays within playfield',()=>{for(let i=0;i<7;i++){const s=game(i);s.shield=100;step(s,600);assert.ok(s.enemies.every(e=>e.x>=9&&e.x<=311&&e.y<=210));}});
test('enemy fire is generated',()=>{const s=game();step(s,90);assert.ok(s.enemyShots.length>0);});
test('invulnerability prevents damage',()=>{const s=game();s.enemyShots=[{x:s.x,y:P.PLAYER_Y,w:3,h:5,vx:0,vy:0}];P.update(s);assert.equal(s.lives,3);});
test('enemy hit loses life and resets position',()=>{const s=game();s.shield=0;s.x=90;s.enemyShots=[{x:90,y:P.PLAYER_Y,w:3,h:5,vx:0,vy:0}];P.update(s);assert.equal(s.lives,2);assert.equal(s.x,160);assert.ok(s.shield>0);});
test('last life ends game',()=>{const s=game();s.lives=1;s.shield=0;s.enemyShots=[{x:s.x,y:P.PLAYER_Y,w:3,h:5,vx:0,vy:0}];P.update(s);assert.equal(s.mode,'over');assert.equal(s.lives,0);});
test('bonus lives awarded at every threshold',()=>{const s=game();P.addScore(s,250000);assert.equal(s.lives,5);assert.equal(s.nextLife,300000);});
test('clear formation advances stage',()=>{const s=game();s.enemies=[s.enemies[0]];const e=s.enemies[0];s.shots=[{x:e.x,y:e.y,w:2,h:7,vy:0}];P.update(s);assert.equal(s.mode,'between');step(s,110);assert.equal(s.stage,1);assert.equal(s.mode,'playing');});
test('boss requires multiple hits and rolls into next wave',()=>{const s=game(7);let e=s.enemies[0];const hp=e.hp;s.shots=[{x:e.x,y:e.y,w:2,h:7,vy:0}];P.update(s);assert.equal(e.hp,hp-1);e.hp=1;s.shots=[{x:e.x,y:e.y,w:2,h:7,vy:0}];P.update(s);assert.equal(s.mode,'between');step(s,110);assert.equal(s.wave,2);assert.equal(s.stage,0);});
test('high scores sorted and capped at eight',()=>{const old=Array.from({length:10},(_,i)=>({name:'P'+i,score:i*10}));const scores=P.scores(old,{name:'Ace',score:1000});assert.equal(scores.length,8);assert.deepEqual(scores[0],{name:'Ace',score:1000});});
test('seeded engine repeatable',()=>{const a=game(),b=game();step(a,100,{fire:true,right:true});step(b,100,{fire:true,right:true});assert.deepEqual(a,b);});
test('restart resets score and wave',()=>{const s=game(7);s.wave=4;s.score=200000;s.lives=1;P.start(s);assert.equal(s.wave,1);assert.equal(s.score,0);assert.equal(s.lives,3);assert.equal(s.stage,0);});

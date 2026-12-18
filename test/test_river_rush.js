'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../games/river-rush/js/rush-engine.js');
const make=(seed=42,pace='arcade')=>{const g=E.createGame(seed,pace);E.start(g);return g;};
function place(g,x,row){g.frog=E.makeFrog(x,row);g.wait=0;}
function clearLane(g,row){g.lanes[row].kind='bank';g.lanes[row].spacing=0;g.lanes[row].speed=0;}
function platform(g,row){const l=g.lanes[row],o=E.objects(l).find(a=>a.x>=0&&a.x+a.length<=E.WIDTH);assert.ok(o);return o.x+o.length/2;}
function gap(g,row){const l=g.lanes[row];for(let x=E.TILE/2;x<E.WIDTH-20;x+=4)if(l.kind==='road'?!E.collides(l,x):!E.supports(l,x))return x;throw new Error('no gap');}
test('ready game starts with three hearts, 13 lanes and 2 fireflies',()=>{
 const g=E.createGame(4);assert.equal(g.mode,'ready');assert.equal(g.lives,3);assert.equal(g.lanes.length,E.ROWS);
 assert.equal(g.frog.row,E.START_ROW);assert.equal(g.flies.length,2);assert.equal(E.hop(g,'up'),false);
 assert.equal(E.start(g),true);assert.equal(E.start(g),false);
});
test('gentle pace has four hearts and slower moving obstacles',()=>{
 const a=make(4),b=make(4,'gentle');assert.equal(b.lives,4);
 a.lanes.forEach((l,i)=>assert.ok(Math.abs(b.lanes[i].speed)<=Math.abs(l.speed)));
 assert.ok(Math.abs(b.lanes[1].speed)<Math.abs(a.lanes[1].speed));
});
test('same seed produces identical layouts, home and firefly coordinates',()=>{
 const a=make(42),b=make(42);assert.deepEqual(a.lanes,b.lanes);assert.deepEqual(a.flies,b.flies);assert.equal(a.homeX,b.homeX);
});
test('road and water objects repeat with gaps and visible clipping',()=>{
 const g=make();for(const l of g.lanes){if(!l.spacing)continue;
 const os=E.objects(l);assert.ok(os.length>=2);assert.ok(os.every(o=>o.x+o.length>0&&o.x<E.WIDTH));
 for(let i=1;i<os.length;i++)assert.ok(Math.abs(os[i].x-os[i-1].x-l.spacing)<1e-6);
 assert.ok(l.spacing>l.length);
 }
});
test('safe hop moves by one cell and respects cooldown',()=>{
 const g=make();assert.equal(E.hop(g,'left'),true);assert.equal(g.frog.x,E.WIDTH/2-E.TILE);
 assert.equal(E.hop(g,'left'),false);E.advance(g,.16);assert.equal(E.hop(g,'left'),true);
 assert.equal(g.frog.x,E.WIDTH/2-2*E.TILE);
});
test('invalid directions and out-of-bounds hops rejected',()=>{
 const g=make();place(g,E.TILE/2,E.START_ROW);
 assert.equal(E.hop(g,'left'),false);assert.equal(E.hop(g,'down'),false);assert.equal(E.hop(g,'bad'),false);
});
test('landing on traffic-free lane earns progress only once',()=>{
 const g=make(),x=gap(g,11);place(g,x,12);assert.equal(E.hop(g,'up'),true);assert.equal(g.frog.row,11);assert.equal(g.score,12);
 clearLane(g,11);E.advance(g,.16);E.hop(g,'down');E.advance(g,.16);E.hop(g,'up');assert.equal(g.score,12);
});
test('traffic collision costs a heart and returns to safe start',()=>{
 const g=make(),o=E.objects(g.lanes[11]).find(o=>o.x>20);place(g,o.x+o.length/2,12);
 E.hop(g,'up');assert.equal(g.lives,2);assert.equal(g.frog.row,12);assert.equal(g.score,0);assert.ok(g.events.includes('traffic'));
});
test('traffic can catch a waiting frog',()=>{
 const g=make();const l=g.lanes[11];l.phase=60;l.speed=100;place(g,60+l.length+E.FROG_RADIUS+6,11);
 E.advance(g,.3);assert.equal(g.lives,2);assert.ok(g.events.includes('traffic'));
});
test('landing on a log is safe and current carries the frog',()=>{
 const g=make(),row=4,x=platform(g,row);place(g,x,5);
 E.hop(g,'up');assert.equal(g.frog.row,row);assert.equal(g.lives,3);
 const old=g.frog.x,speed=g.lanes[row].speed;E.advance(g,.3);
 assert.ok(Math.abs(g.frog.x-old-speed*.3)<1e-6);assert.equal(g.lives,3);
});
test('landing on a floating leaf works like a platform',()=>{
 const g=make(),row=5,x=platform(g,row);place(g,x,6);E.hop(g,'up');assert.equal(g.frog.row,row);assert.equal(g.lives,3);
});
test('landing in a river gap splashes and costs a heart',()=>{
 const g=make(),row=5,x=gap(g,row);place(g,x,6);E.hop(g,'up');assert.equal(g.lives,2);assert.ok(g.events.includes('splash'));
});
test('drifting beyond the screen edge loses a heart',()=>{
 const g=make(),l=g.lanes[5];l.speed=70;l.phase=E.WIDTH-85; // choose a period so the rightmost platform crosses the edge
 l.phase=(E.WIDTH-85)%l.spacing;place(g,E.WIDTH-15,5);assert.ok(E.supports(l,g.frog.x));
 E.advance(g,.2);assert.equal(g.lives,2);assert.ok(g.events.includes('splash'));
});
test('safe bank saves checkpoint, later loss respawns there',()=>{
 const g=make();place(g,E.WIDTH/2,7);E.hop(g,'up');assert.equal(g.checkpoint.row,6);assert.ok(g.events.includes('checkpoint'));
 const x=gap(g,5);place(g,x,6);E.hop(g,'up');assert.equal(g.lives,2);assert.equal(g.frog.row,6);assert.equal(g.frog.x,E.WIDTH/2);
});
test('earlier checkpoints do not replace later saved bank',()=>{
 const g=make();g.checkpoint={row:3,x:200};place(g,300,7);E.hop(g,'up');assert.equal(g.checkpoint.row,3);assert.equal(g.checkpoint.x,200);
});
test('firefly awards bonus exactly once and is optional',()=>{
 const g=make(),f=g.flies.find(a=>a.row===6);place(g,f.x,7);g.bestRow=6;E.hop(g,'up');
 assert.equal(f.collected,true);assert.equal(g.score,40);
 clearLane(g,7);E.advance(g,.16);E.hop(g,'down');E.advance(g,.16);E.hop(g,'up');assert.equal(g.score,40);
});
test('top bank requires reaching the glowing home lily',()=>{
 const g=make();g.bestRow=0;place(g,g.homeX-E.TILE*2,1);E.hop(g,'up');assert.equal(g.mode,'playing');
 E.advance(g,.16);E.hop(g,'right');E.advance(g,.16);E.hop(g,'right');assert.equal(g.mode,'cleared');
});
test('home awards crossing bonus and next level retains score and hearts',()=>{
 const g=make();g.bestRow=0;g.elapsed=10;g.flies[0].collected=true;place(g,g.homeX,1);E.hop(g,'up');
 assert.equal(g.mode,'cleared');assert.equal(g.bonus,350);assert.equal(g.score,350);
 const speed=g.lanes[1].speed;g.lives=2;assert.equal(E.start(g),true);assert.equal(g.level,2);assert.equal(g.lives,2);assert.equal(g.score,350);
 assert.ok(Math.sign(g.lanes[1].speed)!==Math.sign(speed)&&Math.abs(g.lanes[1].speed)>Math.abs(speed));
 assert.equal(g.checkpoint.row,12);
});
test('last heart ends game and freezes simulation',()=>{
 const g=make();g.lives=1;place(g,gap(g,5),6);E.hop(g,'up');assert.equal(g.mode,'over');assert.equal(g.lives,0);
 const t=g.elapsed;E.advance(g,2);assert.equal(g.elapsed,t);assert.equal(E.start(g),false);
});
test('pause freezes traffic, river, timer and frog',()=>{
 const g=make();E.advance(g,.2);E.pause(g);const phase=g.lanes[1].phase,t=g.elapsed;
 E.advance(g,2);assert.equal(g.elapsed,t);assert.equal(g.lanes[1].phase,phase);assert.equal(E.hop(g,'up'),false);
 E.pause(g);E.advance(g,.1);assert.ok(g.elapsed>t);
});
test('hop interpolation begins at previous square and finishes at destination',()=>{
 const g=make();const old=g.frog.x;E.hop(g,'right');assert.equal(E.position(g.frog).x,old);
 E.advance(g,E.HOP_TIME/2);assert.ok(E.position(g.frog).x>old&&E.position(g.frog).x<g.frog.x);
 E.advance(g,E.HOP_TIME/2);assert.ok(Math.abs(E.position(g.frog).x-g.frog.x)<1e-6);
});
test('respawn delay prevents immediately spending multiple hearts',()=>{
 const g=make();place(g,gap(g,5),6);E.hop(g,'up');assert.ok(g.wait>0);assert.equal(E.hop(g,'up'),false);
 E.advance(g,.52);assert.equal(g.wait,0);assert.equal(g.lives,2);
});
test('event queue drains without changing state',()=>{
 const g=make();assert.deepEqual(E.drainEvents(g),['start']);assert.deepEqual(E.drainEvents(g),[]);
 E.hop(g,'left');assert.ok(E.drainEvents(g).includes('hop'));assert.equal(g.score,0);
});

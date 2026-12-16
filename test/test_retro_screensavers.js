'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../games/retro-screensavers/js/screensaver-engine.js');
test('seeded randomness repeats',()=>{const a=E.random(42),b=E.random(42);assert.deepEqual(Array.from({length:50},a),Array.from({length:50},b));});
test('different seeds vary',()=>assert.notEqual(E.random(1)(),E.random(2)()));
test('star count and initial depth range',()=>{const f=E.create(320);assert.equal(f.stars.length,320);assert.ok(f.stars.every(s=>s.z>=E.NEAR&&s.z<=E.FAR));});
test('invalid star counts rejected',()=>{for(const n of [0,1.1,2001,NaN])assert.throws(()=>E.create(n));});
test('camera axis projects to centre',()=>assert.deepEqual(E.project({x:0,y:0,z:.5},800,400),{x:400,y:200}));
test('nearer star projects farther from centre',()=>{const a=E.project({x:.1,y:0,z:1},800,400),b=E.project({x:.1,y:0,z:.5},800,400);assert.equal(b.x-400,2*(a.x-400));});
test('positive advance reduces depth',()=>{const f=E.create(1);f.stars[0]={x:0,y:0,z:.9};E.advance(f,.5,1,800,400);assert.ok(Math.abs(f.stars[0].z-.79)<1e-9);});
test('zero speed preserves visible star',()=>{const f=E.create(1);f.stars[0]={x:0,y:0,z:.9};E.advance(f,.5,0,800,400);assert.equal(f.stars[0].z,.9);});
test('near plane respawns at far plane',()=>{const f=E.create(1);f.stars[0]={x:0,y:0,z:.13};E.advance(f,.5,1,800,400);assert.equal(f.stars[0].z,E.FAR);});
test('off-screen star respawns',()=>{const f=E.create(1);f.stars[0]={x:9,y:0,z:.5};E.advance(f,.1,1,800,400);assert.equal(f.stars[0].z,E.FAR);});
test('visible trajectory moves radially outwards',()=>{const f=E.create(1);f.stars[0]={x:.1,y:0,z:.8};const [s]=E.advance(f,.1,1,800,400);assert.ok(s.to.x>s.from.x);assert.equal(s.to.y,s.from.y);});
test('invalid time and speed rejected',()=>{const f=E.create(1);for(const args of [[-1,1],[1,-1],[NaN,1]])assert.throws(()=>E.advance(f,...args,800,400));});
test('pose stays within drift and scale bounds',()=>{for(let i=0;i<1000;i++){const p=E.pose(i*.1);assert.ok(Math.abs(p.x)<=.18&&Math.abs(p.y)<=.18&&p.scale>=.72-1e-9&&p.scale<=1);}});
test('rotation completes a full revolution in eight seconds',()=>assert.equal(E.pose(8).ry,0));
test('rotation speed scales time',()=>assert.deepEqual(E.pose(2,2),E.pose(4))); 
test('message length bounded and blank message uses fallback',()=>{assert.equal(E.normaliseText('  '),'RETRO ARCADE');assert.equal(E.normaliseText('A'.repeat(50)).length,32);assert.equal(E.normaliseText('A\nB'),'A B');});

test('surprise is hidden initially with a bounded random wait',()=>{for(let seed=0;seed<100;seed++){const s=E.createInvader(seed);assert.equal(E.invaderPose(s),null);assert.ok(s.wait>=25&&s.wait<70);}});
test('surprise appears exactly at wait threshold',()=>{const s=E.createInvader(42),wait=s.wait;assert.equal(E.advanceInvader(s,wait-1),null);const p=E.advanceInvader(s,1);assert.ok(p);assert.ok(p.x<0||p.x>1);});
test('flight crosses the screen and stays vertically bounded',()=>{const s=E.createInvader(42);const a=E.advanceInvader(s,s.wait);assert.ok(s.flight.duration>=8&&s.flight.duration<12);const b=E.advanceInvader(s,s.flight.duration/2);assert.ok(Math.abs(b.x-.5)<1e-9);assert.ok(b.y>=.2&&b.y<=.8);assert.notEqual(a.x,b.x);});
test('flight ends and starts a fresh bounded wait',()=>{const s=E.createInvader(42);E.advanceInvader(s,s.wait);assert.equal(E.advanceInvader(s,s.flight.duration),null);assert.ok(s.wait>=25&&s.wait<70);});
test('surprise timing is independent of timestep partition',()=>{const a=E.createInvader(42),b=E.createInvader(42);E.advanceInvader(a,300);for(let i=0;i<1200;i++)E.advanceInvader(b,.25);assert.equal(!!a.flight,!!b.flight);assert.ok(Math.abs(a.wait-b.wait)<1e-8);if(a.flight){assert.equal(a.flight.direction,b.flight.direction);assert.ok(Math.abs(a.flight.elapsed-b.flight.elapsed)<1e-8);}});
test('zero elapsed time freezes surprise',()=>{const s=E.createInvader(42);E.advanceInvader(s,s.wait+2);const p=E.invaderPose(s);assert.deepEqual(E.advanceInvader(s,0),p);});
test('surprise invalid time rejected',()=>{for(const t of [-1,Infinity,NaN])assert.throws(()=>E.advanceInvader(E.createInvader(),t));});
test('both alien poses are distinct valid pixel-art frames',()=>{assert.equal(E.INVADER_FRAMES.length,2);for(const f of E.INVADER_FRAMES){assert.equal(f.length,8);assert.ok(f.every(row=>/^[.#]{11}$/.test(row)));}assert.notDeepEqual(...E.INVADER_FRAMES);});


test('mixed mode contains exactly five original sprite types',()=>assert.deepEqual(E.SURPRISE_TYPES,['invader','ufo','asteroid','shuttle','satellite']));
test('all sprite frames have consistent rectangular geometry and defined colours',()=>{for(const s of Object.values(E.SPRITES)){assert.ok(s.frames.length>0&&s.fps>0);const h=s.frames[0].length,w=s.frames[0][0].length;for(const f of s.frames){assert.equal(f.length,h);for(const row of f){assert.equal(row.length,w);for(const c of row)assert.ok(c==='.'||Object.hasOwn(s.palette,c));}}for(const ink of Object.values(s.palette))assert.match(ink,/^#[0-9a-f]{6}$/i);}});
test('mixed mode visits every type over a reproducible sequence',()=>{const s=E.createSurprise(42),seen=new Set();for(let i=0;i<100;i++){const p=E.advanceSurprise(s,s.wait);seen.add(p.kind);assert.equal(E.advanceSurprise(s,s.flight.duration),null);}assert.deepEqual([...seen].sort(),[...E.SURPRISE_TYPES].sort());});
test('invader-only mode never selects another type',()=>{const s=E.createSurprise(42,'invader');for(let i=0;i<50;i++){assert.equal(E.advanceSurprise(s,s.wait).kind,'invader');E.advanceSurprise(s,s.flight.duration);}});
test('off mode never advances or displays a visitor',()=>{const s=E.createSurprise(42,'off'),wait=s.wait;assert.equal(E.advanceSurprise(s,3600),null);assert.equal(s.wait,wait);assert.equal(s.flight,null);});
test('mixed mode reproduces the same visitors with a fixed seed',()=>{const a=E.createSurprise(2026),b=E.createSurprise(2026);for(let i=0;i<1000;i++)assert.deepEqual(E.advanceSurprise(a,.5),E.advanceSurprise(b,.5));});
test('mixed mode timing is independent of timestep partition',()=>{const a=E.createSurprise(987),b=E.createSurprise(987);E.advanceSurprise(a,800);for(let i=0;i<3200;i++)E.advanceSurprise(b,.25);assert.equal(a.flight?.kind,b.flight?.kind);assert.ok(Math.abs(a.wait-b.wait)<1e-8);if(a.flight)assert.ok(Math.abs(a.flight.elapsed-b.flight.elapsed)<1e-8);});
test('each object travels across the centre and stays in vertical bounds with valid frames',()=>{const s=E.createSurprise(42);for(let i=0;i<100;i++){const start=E.advanceSurprise(s,s.wait),duration=s.flight.duration,p=E.advanceSurprise(s,duration/2);assert.ok(start.x<0||start.x>1);assert.ok(Math.abs(p.x-.5)<1e-9);assert.ok(p.y>=.2&&p.y<=.8);assert.ok(p.frame>=0&&p.frame<E.SPRITES[p.kind].frames.length);assert.equal(p.direction,start.direction);E.advanceSurprise(s,duration/2);assert.equal(s.flight,null);}});
test('asteroid tumbles through four distinct rotations and UFO has blinking lights',()=>{assert.equal(new Set(E.SPRITES.asteroid.frames.map(f=>f.join('\n'))).size,4);assert.equal(E.SPRITES.ufo.frames.length,2);assert.notDeepEqual(...E.SPRITES.ufo.frames);});
test('invalid surprise modes rejected',()=>assert.throws(()=>E.createSurprise(42,'bogus')));

test('shuttle detailed sprite preserves nominal display width and faces its direction',()=>{const s=E.SPRITES.shuttle;assert.equal(s.frames[0].length,18);assert.ok(s.frames[0].every(row=>row.length===40));assert.equal(s.displayWidth,19);assert.equal(s.facesRight,true);});
test('shuttle features use distinct cockpit, tile, engine and fuselage colours',()=>{const s=E.SPRITES.shuttle,f=s.frames[0];for(const ink of ['#','+','o','t','e','s'])assert.ok(f.join('').includes(ink));assert.ok(f.slice(0,6).every(row=>row.slice(20).split('').every(c=>c==='.')));assert.ok(f.slice(6,12).some(row=>row.slice(29).includes('t')));assert.ok(f.slice(7,14).some(row=>row.slice(0,6).includes('e')));});

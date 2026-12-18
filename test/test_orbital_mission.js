'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../games/orbital-descent/js/mission-engine.js');
function fly(auto=true){const s=E.create(auto);E.start(s);return s;}
function nearGround(options={}){const s=fly(false);Object.assign(s,{altitude:2,down:2,x:0,z:0,vx:0,vz:0,pitch:0,roll:0,yaw:0,throttle:E.GRAVITY/E.MAX_THRUST,...options});return s;}
function finish(s,limit=430){for(let i=0;i<limit&&s.mode==='flying';i++)E.advance(s,1);return s;}
test('initial state is ready, stable and uses autopilot by default',()=>{const s=E.create();assert.equal(s.mode,'ready');assert.equal(s.autopilot,true);assert.equal(s.altitude,E.START_ALT);assert.equal(s.fuel,100);assert.equal(s.heat,0);});
test('initial manual mode and start are supported',()=>{const s=E.create(false);assert.equal(s.autopilot,false);assert.equal(E.start(s),true);assert.equal(s.mode,'flying');assert.equal(E.start(s),false);});
test('planet apparent radius increases as altitude decreases',()=>{let old=0;for(let i=E.START_ALT;i>=0;i-=100){const r=E.planetRadius(i);assert.ok(r>old);old=r;}});
test('correct phase thresholds',()=>{const s=fly();assert.equal(E.phase(s),'ORBITAL APPROACH');s.altitude=7000;assert.equal(E.phase(s),'ATMOSPHERIC ENTRY');s.altitude=2000;assert.equal(E.phase(s),'SURFACE APPROACH');s.altitude=200;assert.equal(E.phase(s),'FINAL DESCENT');});
test('automatic mission progresses through all phases and lands within limits',()=>{const s=fly(),phases=new Set();for(let i=0;i<160&&s.mode==='flying';i++){phases.add(E.phase(s));E.advance(s,1);}assert.deepEqual([...phases],['ORBITAL APPROACH','ATMOSPHERIC ENTRY','SURFACE APPROACH','FINAL DESCENT']);assert.equal(s.mode,'landed');assert.equal(s.result.success,true);assert.ok(s.result.offset<=E.PAD_RADIUS);assert.ok(s.result.touchdownSpeed<=5.5);assert.ok(s.result.horizontal<=4);assert.ok(s.result.tilt<=12);assert.ok(s.result.peakHeat>10&&s.result.peakHeat<100);assert.ok(s.fuel>30&&s.fuel<100);assert.ok(s.result.score>0);});
test('fixed simulation step is independent of render intervals',()=>{const a=fly(),b=fly();E.advance(a,12);for(let i=0;i<480;i++)E.advance(b,.025);for(const x of ['altitude','down','x','z','pitch','roll','yaw','pitchRate','rollRate','yawRate','fuel','heat','time'])assert.ok(Math.abs(a[x]-b[x])<1e-7,x);});
test('manual control disengages autopilot',()=>{const s=fly();E.axis(s,'pitch',1);assert.equal(s.autopilot,false);E.advance(s,.5);assert.ok(s.pitch>10);E.axis(s,'pitch',0);const a=s.pitch,rate=s.pitchRate;E.advance(s,.5);assert.ok(s.pitch>a);assert.ok(s.pitchRate>0&&s.pitchRate<rate);});
test('pitch roll and yaw are independently controllable',()=>{const s=fly(false);E.axis(s,'pitch',1);E.axis(s,'roll',-1);E.axis(s,'yaw',1);E.advance(s,1);assert.ok(s.pitch>0&&s.roll<0&&s.yaw>0);});
test('manual pitch and roll change physical horizontal velocity',()=>{const s=fly(false);E.throttle(s,.75);E.axis(s,'pitch',1);E.axis(s,'roll',1);E.advance(s,1);assert.ok(s.vx>0&&s.vz>0);});
test('yaw rotates horizontal thrust in world coordinates',()=>{const a=fly(false),b=fly(false);for(const s of [a,b]){s.pitch=20;E.throttle(s,.7);}b.yaw=90;E.advance(a,1);E.advance(b,1);assert.ok(a.vz>2&&Math.abs(a.vx)<1e-6);assert.ok(b.vx>2&&Math.abs(b.vz)<1e-6);});
test('thrust reduces descent speed and consumes fuel',()=>{const a=fly(false),b=fly(false);E.throttle(a,0);E.throttle(b,1);E.advance(a,2);E.advance(b,2);assert.ok(a.down>b.down);assert.equal(a.fuel,100);assert.ok(b.fuel<100);});
test('zero fuel prevents thrust from changing motion',()=>{const a=fly(false),b=fly(false);a.fuel=b.fuel=0;E.throttle(a,0);E.throttle(b,1);E.advance(a,2);E.advance(b,2);assert.equal(a.down,b.down);assert.equal(b.fuel,0);});
test('attitudes and throttle remain bounded under sustained input',()=>{const s=fly(false);for(const k of ['pitch','roll','yaw','thrust'])E.axis(s,k,5);E.advance(s,15);assert.ok(s.pitch<=48&&s.roll<=62&&s.yaw>=-180&&s.yaw<180);assert.equal(s.throttle,1);});
test('level sets pitch and roll to zero and disengages autopilot',()=>{const s=fly();s.pitch=20;s.roll=-15;s.yaw=30;E.level(s);assert.deepEqual([s.pitch,s.roll,s.yaw],[0,0,30]);assert.equal(s.autopilot,false);});
test('autopilot can safely resume after a brief manual flight',()=>{const s=fly();E.advance(s,12);E.axis(s,'roll',1);E.advance(s,.45);E.axis(s,'roll',0);assert.equal(s.autopilot,false);E.auto(s,true);finish(s);assert.equal(s.mode,'landed');});
test('pause freezes craft state and clears input',()=>{const s=fly(false);E.axis(s,'roll',1);E.advance(s,.25);E.pause(s);const a={...s,input:{...s.input}};E.advance(s,10);assert.deepEqual(s,a);assert.equal(s.input.roll,0);E.pause(s);E.advance(s,.25);assert.ok(s.time>a.time);});
test('successful manually piloted final touchdown',()=>{const s=nearGround();finish(s,3);assert.equal(s.mode,'landed');assert.ok(s.result.success);});
test('excess touchdown speed is a hard landing',()=>{const s=nearGround({down:40});finish(s,2);assert.equal(s.mode,'failed');assert.equal(s.result.reason,'HARD LANDING');});
test('touchdown outside the designated area fails',()=>{const s=nearGround({x:85});finish(s,3);assert.equal(s.mode,'failed');assert.equal(s.result.reason,'MISSED LANDING ZONE');});
test('excess lateral speed fails',()=>{const s=nearGround({vx:12});finish(s,3);assert.equal(s.result.reason,'EXCESS LATERAL SPEED');});
test('excess tilt fails',()=>{const s=nearGround({pitch:22,roll:15});finish(s,3);assert.equal(s.result.reason,'EXCESS TILT');});
test('thermal limit is enforced',()=>{const s=fly(false);Object.assign(s,{altitude:4000,down:510,heat:99,throttle:0});E.advance(s,.15);assert.equal(s.mode,'failed');assert.equal(s.result.reason,'THERMAL LIMIT EXCEEDED');});
test('terrain is deterministic, flat within pad, and rugged outside',()=>{assert.equal(E.terrain(0,0),0);assert.equal(E.terrain(40,45),0);assert.equal(E.terrain(800,800),E.terrain(800,800));assert.ok(E.terrain(1600,900)>0);});
test('telemetry progress is bounded and altitude is above ground',()=>{const s=fly();assert.ok(E.telemetry(s).altitude<E.START_ALT);finish(s);const t=E.telemetry(s);assert.equal(t.altitude,0);assert.equal(t.progress,1);});
test('completed mission is immutable under further steps or inputs',()=>{const s=finish(nearGround());const a=JSON.stringify(s);E.advance(s,20);E.axis(s,'yaw',1);E.throttle(s,1);E.auto(s,true);E.level(s);assert.equal(JSON.stringify(s),a);});
test('invalid time and control values are ignored',()=>{const s=fly(),a=JSON.stringify(s);for(const v of [NaN,Infinity,-1])E.advance(s,v);assert.equal(E.axis(s,'pitch',NaN),false);assert.equal(E.axis(s,'bad',1),false);assert.equal(E.throttle(s,NaN),false);assert.equal(JSON.stringify(s),a);});

test('each rotational axis accelerates smoothly then coasts after release',()=>{
    for(const axis of ['pitch','roll','yaw']){
        const s=fly(false),key=axis+'Rate';
        E.axis(s,axis,1);E.advance(s,.05);const early=s[key];E.advance(s,.3);
        assert.ok(early>0&&s[key]>early,axis);
        const rate=s[key],angle=s[axis];E.axis(s,axis,0);E.advance(s,.2);
        assert.ok(s[axis]>angle&&s[key]>0&&s[key]<rate,axis);
        E.advance(s,2.4);assert.ok(Math.abs(s[key])<.04,axis);
    }
});
test('rotational damping reduces free angular speed exponentially at the expected time scale',()=>{
    const s=fly(false);E.axis(s,'yaw',1);E.advance(s,.5);const v=s.yawRate;
    E.axis(s,'yaw',0);E.advance(s,.35);assert.ok(Math.abs(s.yawRate/v-Math.exp(-1))<1e-6);
});
test('opposite input brakes before reversing angular direction',()=>{
    const s=fly(false);E.axis(s,'roll',1);E.advance(s,.45);
    const v=s.rollRate;E.axis(s,'roll',-1);E.advance(s,.04);
    assert.ok(s.rollRate>0&&s.rollRate<v);
    E.advance(s,.4);assert.ok(s.rollRate<0);
});
test('pitch and roll stops discard outward rotational velocity',()=>{
    const s=fly(false);for(const axis of ['pitch','roll'])E.axis(s,axis,1);E.advance(s,4);
    assert.equal(s.pitch,48);assert.equal(s.roll,62);assert.equal(s.pitchRate,0);assert.equal(s.rollRate,0);
    E.axis(s,'pitch',-1);E.axis(s,'roll',-1);E.advance(s,.1);
    assert.ok(s.pitch<48&&s.roll<62);
});
test('yaw wraps continuously without losing angular velocity',()=>{
    const s=fly(false);s.yaw=179;s.yawRate=40;E.axis(s,'yaw',1);E.advance(s,.1);
    assert.ok(s.yaw< -175&&s.yaw> -180);assert.ok(s.yawRate>40);
});
test('level assist stops residual pitch and roll rotation but leaves yaw alone',()=>{
    const s=fly(false);for(const axis of ['pitch','roll','yaw'])E.axis(s,axis,1);E.advance(s,.35);
    const yaw=s.yaw,rate=s.yawRate;E.level(s);
    assert.equal(s.pitch,0);assert.equal(s.roll,0);assert.equal(s.pitchRate,0);assert.equal(s.rollRate,0);assert.equal(s.yaw,yaw);assert.equal(s.yawRate,rate);
});
test('autopilot takeover preserves instantaneous angular velocity',()=>{
    const s=fly(false);E.axis(s,'yaw',1);E.advance(s,.4);const v=s.yawRate;
    E.auto(s,true);assert.equal(s.yawRate,v);E.advance(s,E.STEP);assert.ok(s.yawRate<v&&s.yawRate>0);
    finish(s);assert.equal(s.mode,'landed');
});
test('free rotation is deterministic across frame partitions',()=>{
    const a=fly(false),b=fly(false);
    for(const s of [a,b]){E.axis(s,'yaw',1);E.advance(s,.5);E.axis(s,'yaw',0);}
    E.advance(a,1);for(let i=0;i<100;i++)E.advance(b,.01);
    assert.ok(Math.abs(a.yaw-b.yaw)<1e-8);assert.ok(Math.abs(a.yawRate-b.yawRate)<1e-8);
});

test('full manual thrust cannot reverse the initial approach',()=>{
    const s=fly(false);E.throttle(s,1);let old=s.altitude;
    for(let i=0;i<60;i++){E.advance(s,.5);assert.ok(s.down>0);assert.ok(s.altitude<old);old=s.altitude;}
    assert.ok(s.approachLimited);assert.ok(s.effectiveThrottle<s.throttle);assert.equal(s.throttle,1);
});
test('approach assist regulates applied thrust smoothly and consumes fuel only for applied thrust',()=>{
    const s=fly(false);s.down=E.minimumApproachSpeed(s.altitude);E.throttle(s,1);
    const fuel=s.fuel;E.advance(s,1);assert.ok(s.approachLimited);
    assert.ok(s.down>=E.minimumApproachSpeed(s.altitude)-1e-8);
    assert.ok(s.effectiveThrottle>0&&s.effectiveThrottle<.5);assert.ok(fuel-s.fuel<.5);
});
test('approach assist is not engaged at ordinary low manual thrust',()=>{
    const s=fly(false);E.throttle(s,.15);E.advance(s,1);assert.equal(s.approachLimited,false);assert.equal(s.effectiveThrottle,.15);
});
test('the limiter releases during final descent, allowing a climb',()=>{
    const s=nearGround({altitude:200,down:5,throttle:1});
    const before=s.altitude;E.advance(s,1);assert.equal(s.approachLimited,false);
    assert.equal(s.effectiveThrottle,1);assert.ok(s.down<0);assert.ok(s.altitude>before);
});
test('approach assist keeps positive closing speed during surface approach',()=>{
    const s=nearGround({altitude:900,down:20,throttle:1});
    let before=s.altitude;for(let i=0;i<10;i++){E.advance(s,1);assert.ok(s.altitude<before);assert.ok(s.down>0);before=s.altitude;}
    assert.ok(s.altitude>E.FINAL_ALT);assert.ok(s.approachLimited);
});

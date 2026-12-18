const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../games/turbo-circuit/js/race-audio.js');
const E = require('../games/turbo-circuit/js/race-engine.js');
test('engine fundamental remains a low growl and increases monotonically with road speed',()=>{
    const pitches=[0,50,100,150,200,250,300].map(v=>A.engineProfile(v,E.MAX_SPEED,{accelerate:true}).frequency);
    assert.ok(pitches[0]>=30&&pitches[0]<50);assert.ok(pitches.at(-1)<155);
    for(let i=1;i<pitches.length;i++)assert.ok(pitches[i]>pitches[i-1]);
});
test('accelerating gives the engine a richer timbre than coasting or braking',()=>{
    const accel=A.engineProfile(160,300,{accelerate:true});
    const coast=A.engineProfile(160,300,{});
    const brake=A.engineProfile(160,300,{accelerate:true,brake:true});
    assert.ok(accel.cutoff>coast.cutoff&&coast.cutoff>brake.cutoff);
    assert.ok(accel.bodyGain>coast.bodyGain&&coast.bodyGain>brake.bodyGain);
    assert.ok(accel.masterGain>coast.masterGain);
});
test('higher speed and rough surfaces introduce more road noise',()=>{
    const idle=A.engineProfile(0,300,{}),fast=A.engineProfile(300,300,{});
    assert.ok(fast.noiseGain>idle.noiseGain);
    const rough=A.engineProfile(300,300,{offroad:true});
    const impact=A.engineProfile(300,300,{collision:true});
    assert.ok(rough.noiseGain>fast.noiseGain&&impact.noiseGain>fast.noiseGain);
});
test('engine tone parameters remain finite and bounded for invalid inputs',()=>{
    for(const speed of [-1,0,300,Infinity,NaN,5000]){
        const p=A.engineProfile(speed,0,{accelerate:true,offroad:true});
        for(const v of Object.values(p))assert.ok(Number.isFinite(v)&&v>=0);
        assert.ok(p.frequency<=147&&p.masterGain<=.22);
    }
});
function fakeContext(withHold=true){
    const nodes=[], waves=[];
    function param(value=0){
        return {value,targets:[],...(withHold?{cancelAndHoldAtTime(){}}:{}),cancelScheduledValues(){},
            setTargetAtTime(v,t,s){assert.ok(Number.isFinite(v)&&s>0);this.targets.push(v);this.value=v;}};
    }
    function node(kind){
        const n={kind,connections:[],started:0,connect(other){this.connections.push(other);},start(){this.started++;}};
        nodes.push(n);
        if(kind==='oscillator'){n.frequency=param();n.setPeriodicWave=w=>n.wave=w;}
        if(kind==='gain')n.gain=param();
        if(kind==='filter'){n.frequency=param();n.Q=param();}
        return n;
    }
    const context={sampleRate:8000,currentTime:1,destination:{},
        createGain:()=>node('gain'),createOscillator:()=>node('oscillator'),
        createBiquadFilter:()=>node('filter'),createBufferSource:()=>node('noise'),
        createPeriodicWave(real,imag){const w={real,imag};waves.push(w);return w;},
        createBuffer(ch,length,rate){assert.equal(ch,1);assert.equal(rate,8000);
            const samples=new Float32Array(length);return {getChannelData:()=>samples};}};
    return {context,nodes,waves};
}
test('audio creates two engine voices, harmonics, filters and one looping noise source',()=>{
    const {context,nodes,waves}=fakeContext();
    A.createEngineAudio(context);
    const oscillators=nodes.filter(n=>n.kind==='oscillator');
    assert.equal(oscillators.length,2);assert.equal(oscillators[0].started,1);
    assert.equal(oscillators[1].started,1);assert.equal(oscillators[0].wave,waves[0]);
    assert.ok(waves[0].imag.slice(1).filter(x=>x>0).length>=7);
    assert.equal(nodes.filter(n=>n.kind==='filter').length,2);
    const noise=nodes.find(n=>n.kind==='noise');assert.equal(noise.loop,true);assert.equal(noise.started,1);
    const samples=noise.buffer.getChannelData(0);assert.ok(samples.some(x=>x>0)&&samples.some(x=>x<0));
    assert.equal(nodes[0].gain.value,0);
});
test('audio smoothly increases pitch, follows engine load, and mutes immediately on pause or disable',()=>{
    for(const hold of [true,false]){
        const {context,nodes}=fakeContext(hold),audio=A.createEngineAudio(context);
        const osc=nodes.filter(n=>n.kind==='oscillator'),master=nodes[0];
        audio.update(0,300,{accelerate:true},true);
        const low=osc[0].frequency.value;
        audio.update(300,300,{accelerate:true},true);
        assert.ok(osc[0].frequency.value>low);assert.equal(osc[1].frequency.value,osc[0].frequency.value/2);
        assert.ok(master.gain.value>0);
        audio.update(300,300,{},false);assert.equal(master.gain.value,0);
        audio.update(150,300,{accelerate:true},true);assert.ok(master.gain.value>0);
        audio.silence();assert.equal(master.gain.value,0);
        assert.equal(osc[0].started,1);
    }
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const E=require('../games/orbital-descent/js/mission-engine.js');
const controller=fs.readFileSync(path.join(__dirname,'../games/orbital-descent/js/mission.js'),'utf8');
function setup(){
    const elements=new Map(),events=new Map();let state;
    const engine={...E,create(...args){state=E.create(...args);return state;}};
    const doc={activeElement:null,hidden:false,addEventListener(){},querySelectorAll(){return [];},getElementById(id){
        if(!elements.has(id)){
            const item={id,tagName:id==='view'?'CANVAS':'DIV',checked:true,hidden:false,value:id==='speed'?'1':'0',
                classList:{toggle(){},contains(){return false;}},setAttribute(){},getContext(){return {};},listeners:{},addEventListener(t,f){this.listeners[t]=f;},focus(){doc.activeElement=this;}};
            elements.set(id,item);
        }
        return elements.get(id);
    }};
    vm.runInNewContext(controller,{window:{DescentMission:engine,MissionRenderer:{render(){}},addEventListener(k,f){events.set(k,f);}},document:doc,requestAnimationFrame(){return 1;},cancelAnimationFrame(){}});
    elements.get('start').listeners.click();
    function event(type,code){let prevented=false;events.get(type)({code,target:elements.get('view'),repeat:false,preventDefault(){prevented=true;}});return prevented;}
    return {s:state,down:code=>event('keydown',code),up:code=>event('keyup',code),el:elements};
}
test('X pitches up and S pitches down',()=>{const {s,down,up}=setup();assert.ok(down('KeyX'));assert.equal(s.input.pitch,1);E.advance(s,.2);assert.ok(s.pitch>0);up('KeyX');assert.equal(s.input.pitch,0);down('KeyS');assert.equal(s.input.pitch,-1);});
test('comma and period control left and right roll',()=>{const {s,down,up}=setup();down('Comma');assert.equal(s.input.roll,-1);up('Comma');assert.equal(s.input.roll,0);down('Period');assert.equal(s.input.roll,1);});
test('A and D control yaw, not roll',()=>{const {s,down,up}=setup();down('KeyA');assert.equal(s.input.yaw,-1);assert.equal(s.input.roll,0);up('KeyA');down('KeyD');assert.equal(s.input.yaw,1);assert.equal(s.input.roll,0);});
test('arrow keys duplicate pitch and roll controls',()=>{const {s,down,up}=setup();for(const [code,axis,v] of [['ArrowUp','pitch',1],['ArrowDown','pitch',-1],['ArrowLeft','roll',-1],['ArrowRight','roll',1]]){assert.ok(down(code));assert.equal(s.input[axis],v);up(code);assert.equal(s.input[axis],0);}});
test('axes can be controlled simultaneously and independently released',()=>{const {s,down,up}=setup();down('KeyX');down('Comma');down('KeyD');assert.deepEqual([s.input.pitch,s.input.roll,s.input.yaw],[1,-1,1]);up('Comma');assert.deepEqual([s.input.pitch,s.input.roll,s.input.yaw],[1,0,1]);});
test('manual input disengages autopilot and P re-engages and toggles it',()=>{const {s,down,up,el}=setup();assert.ok(s.autopilot);down('KeyX');assert.equal(s.autopilot,false);up('KeyX');down('KeyP');assert.equal(s.autopilot,true);assert.match(el.get('autopilot').textContent,/on \(P\)/);down('KeyP');assert.equal(s.autopilot,false);});
test('old W Q E O shortcuts do not change flight state',()=>{const {s,down}=setup();for(const key of ['KeyW','KeyQ','KeyE','KeyO'])assert.equal(down(key),false);assert.equal(s.autopilot,true);assert.deepEqual(s.input,{pitch:0,roll:0,yaw:0,thrust:0});});
test('space pauses and resumes, clearing held axes',()=>{const {s,down}=setup();down('KeyX');down('Space');assert.equal(s.mode,'paused');assert.equal(s.input.pitch,0);down('Space');assert.equal(s.mode,'flying');});
test('approach limiter shows requested and applied thrust and an active message',()=>{
    const {s,el}=setup();E.throttle(s,1);s.down=E.minimumApproachSpeed(s.altitude);E.advance(s,.25);
    el.get('guidance').listeners.change();assert.ok(s.approachLimited);
    assert.match(el.get('thrust-value').textContent,/100% → \d+%/);assert.match(el.get('status').textContent,/Approach assist/);
});

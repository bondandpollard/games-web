/* Browser flight controls and telemetry. */
(()=> {
    'use strict';
    const E=window.DescentMission,R=window.MissionRenderer,$=id=>document.getElementById(id);
    const consoleEl=$('flight-console'),canvas=$('view'),ctx=canvas.getContext('2d');
    const buttons=[...document.querySelectorAll('[data-axis]')];
    let s=E.create(),last=null,frame=0,shownStatus='';
    const held=new Map(),pointers=new Map(),keys={
        KeyX:['pitch',1],KeyS:['pitch',-1],ArrowUp:['pitch',1],ArrowDown:['pitch',-1],
        Comma:['roll',-1],Period:['roll',1],ArrowLeft:['roll',-1],ArrowRight:['roll',1],
        KeyA:['yaw',-1],KeyD:['yaw',1],Equal:['thrust',1],NumpadAdd:['thrust',1],
        Minus:['thrust',-1],NumpadSubtract:['thrust',-1]
    };
    const fixed=(v,n=0)=>Number(v).toFixed(n);
    const set=(id,v)=>{$(id).textContent=v;};
    function sync(){
        for(const k of ['pitch','roll','yaw','thrust']){
            let axis=0;for(const [a,d] of [...held.values(),...pointers.values()])if(a===k)axis+=d;
            E.axis(s,k,Math.sign(axis));
        }
        for(const b of buttons){const value=s.input[b.dataset.axis];b.classList.toggle('pressed',value===Number(b.dataset.direction));}
    }
    function clear(){held.clear();pointers.clear();sync();}
    function status(message){if(message!==shownStatus){shownStatus=message;set('status',message);}}
    function update(){
        const t=E.telemetry(s),running=s.mode==='flying',paused=s.mode==='paused',finished=!!s.result,ready=s.mode==='ready';
        set('phase',t.phase);const sec=Math.floor(s.time);set('timer','T+ '+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'));
        set('guidance-mode',s.autopilot?'AUTOPILOT':'MANUAL');set('altitude',fixed(t.altitude)+' m');
        set('vertical',(s.down<0?'↑ ':'')+fixed(Math.abs(s.down),1)+' m/s');
        set('target-speed','Target ↓ '+fixed(E.targetSpeed(s.altitude),1)+' m/s');
        set('horizontal',fixed(t.horizontal,1)+' m/s');set('offset',fixed(t.offset)+' m');
        set('offset-detail','X '+fixed(s.x)+' / Z '+fixed(s.z)+' m');
        set('attitude',[s.pitch,s.roll,s.yaw].map(x=>fixed(x)+'°').join(' / '));
        set('fuel',fixed(s.fuel,1)+'%');$('fuel-bar').value=s.fuel;
        set('heat',fixed(s.heat,1)+'%');$('heat-bar').value=s.heat;$('heat-bar').classList.toggle('hot',s.heat>80);
        $('progress').value=t.progress*100;set('progress-text','APPROACH '+fixed(t.progress*100)+'%');
        if(document.activeElement!==$('throttle'))$('throttle').value=fixed(s.throttle*100);
        set('thrust-value',s.approachLimited?fixed(s.throttle*100)+'% → '+fixed(s.effectiveThrottle*100)+'%':fixed(s.throttle*100)+'%');$('throttle').disabled=finished;
        $('thrust-value').title=s.approachLimited?'Requested → applied thrust (approach assist active)':'Requested thrust';
        set('autopilot',s.autopilot?'Autopilot on (P)':'Autopilot off (P)');$('autopilot').setAttribute('aria-pressed',String(s.autopilot));$('autopilot').disabled=finished;
        $('start').disabled=!ready&&!finished;set('start',finished?'Fly again':'Start descent');
        $('pause').disabled=!running&&!paused;set('pause',paused?'Resume':'Pause');
        $('level').disabled=!running;for(const b of buttons)b.disabled=!running;
        $('result').hidden=!finished;
        if(finished){
            const r=s.result;$('result').classList.toggle('failed',!r.success);
            set('result-title',r.success?'Mission accomplished — score '+r.score:r.reason);
            set('result-details','Vertical '+fixed(r.touchdownSpeed,1)+' m/s · lateral '+fixed(r.horizontal,1)+' m/s · offset '+fixed(r.offset,1)+' m · tilt '+fixed(r.tilt,1)+'° · fuel '+fixed(r.fuel,1)+'% · peak heat '+fixed(r.peakHeat,1)+'%.');
            status(r.success?'Touchdown confirmed. Welcome to Aurelia.':r.reason+'. Reset or fly again.');
        }else if(ready)status(s.autopilot?'Ready to descend. Autopilot is engaged.':'Ready for manual descent.');
        else if(paused)status('Flight paused.');
        else if(s.heat>=82)status('Warning: heat load approaching limit.');
        else if(s.fuel<=10)status('Warning: low fuel.');
        else if(s.approachLimited)status('Approach assist · thrust limited to maintain descent.');
        else if(t.phase==='FINAL DESCENT'&&s.down>E.targetSpeed(s.altitude)+9)status('Warning: descent too fast. Increase thrust.');
        else status(s.autopilot?t.phase+' · automatic guidance':t.phase+' · manual guidance');
        R.render(ctx,s,{guidance:$('guidance').checked,scanlines:$('scanlines').checked});
    }
    function schedule(){if(!frame&&s.mode==='flying'&&!document.hidden)frame=requestAnimationFrame(tick);}
    function tick(now){
        frame=0;
        if(s.mode!=='flying'||document.hidden){last=null;return;}
        const dt=last===null?0:Math.min(.1,(now-last)/1000);last=now;
        E.advance(s,dt*Number($('speed').value));update();schedule();
    }
    function focusView(){canvas.focus({preventScroll:true});}
    function begin(){
        if(s.result)s=E.create(true);
        if(E.start(s)){clear();last=null;focusView();update();schedule();}
    }
    function reset(){clear();if(frame)cancelAnimationFrame(frame);frame=0;last=null;s=E.create(s.autopilot);update();}
    function pause(){
        if(E.pause(s)){
            clear();last=null;if(frame){cancelAnimationFrame(frame);frame=0;}
            if(s.mode==='flying')focusView();update();schedule();
        }
    }
    function toggleAuto(){clear();E.auto(s,!s.autopilot);focusView();update();}
    function level(){clear();E.level(s);focusView();update();}
    $('start').addEventListener('click',begin);$('pause').addEventListener('click',pause);$('reset').addEventListener('click',reset);
    $('autopilot').addEventListener('click',toggleAuto);$('level').addEventListener('click',level);
    $('throttle').addEventListener('input',e=>{clear();E.throttle(s,Number(e.target.value)/100);update();});
    for(const id of ['guidance','scanlines'])$(id).addEventListener('change',update);
    function release(e){if(pointers.delete(e.pointerId))sync();}
    for(const b of buttons){
        b.addEventListener('pointerdown',e=>{
            if(s.mode!=='flying'||e.button!==0)return;
            e.preventDefault();pointers.set(e.pointerId,[b.dataset.axis,Number(b.dataset.direction)]);
            try{b.setPointerCapture(e.pointerId);}catch(_){}sync();update();
        });
        for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);
        b.addEventListener('keydown',e=>{
            if(s.mode!=='flying'||!['Enter','Space'].includes(e.code))return;
            e.preventDefault();if(!e.repeat){held.set('button-'+b.dataset.axis+b.dataset.direction,[b.dataset.axis,Number(b.dataset.direction)]);sync();update();}
        });
        const releaseKey=()=>{if(held.delete('button-'+b.dataset.axis+b.dataset.direction))sync();};
        b.addEventListener('keyup',releaseKey);b.addEventListener('blur',releaseKey);
    }
    function fullState(){const isFull=document.fullscreenElement===consoleEl||consoleEl.classList.contains('expanded');set('fullscreen',isFull?'Exit full screen':'Full screen');}
    async function fullscreen(){
        if(document.fullscreenElement===consoleEl){await document.exitFullscreen();return;}
        if(consoleEl.classList.contains('expanded')){consoleEl.classList.remove('expanded');fullState();return;}
        try{if(!consoleEl.requestFullscreen)throw new Error('Unsupported');await consoleEl.requestFullscreen();}
        catch(_){consoleEl.classList.add('expanded');fullState();}
    }
    $('fullscreen').addEventListener('click',fullscreen);document.addEventListener('fullscreenchange',fullState);
    window.addEventListener('keydown',e=>{
        if(e.code==='Escape'&&consoleEl.classList.contains('expanded')){consoleEl.classList.remove('expanded');fullState();return;}
        if(e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(e.target?.tagName))return;
        const k=keys[e.code];
        if(k&&s.mode==='flying'){e.preventDefault();if(!e.repeat){held.set(e.code,k);sync();update();}return;}
        if(e.repeat)return;
        if(e.code==='Space'){e.preventDefault();if(s.mode==='ready'||s.result)begin();else pause();}
        else if(e.code==='KeyP')toggleAuto();else if(e.code==='KeyZ')level();else if(e.code==='KeyF')fullscreen();
    });
    window.addEventListener('keyup',e=>{if(held.delete(e.code))sync();});
    function autoPause(){clear();if(s.mode==='flying')pause();}
    window.addEventListener('blur',autoPause);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();else schedule();});
    update();
})();

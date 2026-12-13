/* Browser controller, canvas renderer and synthesised sound for Marslander. */
(() => {
    'use strict';
    const E = MarslanderEngine, $ = id => document.getElementById(id);
    const ctx = $('view').getContext('2d');
    let state = E.create(), paused = false, last = 0, sound = false, audio, oscillator, gain;
    const held = new Set();
    const stars = Array.from({length:85}, (_,i) => ({x:(i*173+43)%960,y:(i*83+17)%300,r:i%9===0?1.6:.7}));
    const clearInput = () => {held.clear(); $('thrust').classList.remove('active');};
    const thrust = () => held.size > 0;
    function audioUpdate() {
        if (!audio || !gain) return;
        gain.gain.setTargetAtTime(sound && !paused && state.thrusting && state.status==='flying' ? .055 : 0, audio.currentTime,.035);
    }
    function setSound() {
        sound=!sound;
        if(sound&&!audio){try{const AC=window.AudioContext||window.webkitAudioContext; audio=new AC(); oscillator=audio.createOscillator(); gain=audio.createGain(); oscillator.type='triangle'; oscillator.frequency.value=53;gain.gain.value=0;oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();}catch{sound=false;}}
        if(sound&&audio) audio.resume().catch(()=>{});
        $('sound').textContent=`Sound: ${sound?'On':'Off'}`;$('sound').setAttribute('aria-pressed',String(sound));audioUpdate();
    }
    function newGame(){clearInput();paused=false;state=E.create();last=0;refresh();}
    function action(){clearInput();if(paused){paused=false;}else if(state.status==='ready'){E.start(state);}else if(state.status==='landed'){E.launch(state);}else if(state.status==='crashed'||state.status==='stranded'){newGame();E.start(state);}last=0;refresh();}
    function pause(){if(state.status!=='flying')return;paused=!paused;clearInput();last=0;refresh();}
    function pressThrust(id){if(paused||state.status!=='flying')return;held.add(id);$('thrust').classList.add('active');}
    function releaseThrust(id){held.delete(id);if(!thrust())$('thrust').classList.remove('active');}
    function turn(dir){if(!paused)E.rotate(state,dir);}
    function refresh(){
        $('fuel').textContent=`${Math.ceil(state.fuel)}%`;$('fuel-bar').style.width=`${state.fuel}%`;$('fuel-bar').style.background=state.fuel<25?'#ff7777':'';
        $('speed').textContent=`${Math.round(Math.hypot(state.vx,state.vy))} m/s`;$('vertical').textContent=`${Math.round(state.vy)} m/s`;
        $('target').textContent=`PAD ${state.terrain.pads[state.target].id}`;$('score').textContent=String(state.score).padStart(4,'0');
        const message=paused?'Flight paused.':state.message;if($('status').textContent!==message)$('status').textContent=message;
        $('pause').disabled=state.status!=='flying';$('pause').textContent=paused?'Resume (P)':'Pause (P)';
        for(const id of ['left','right','thrust'])$(id).disabled=paused||state.status!=='flying';
        $('overlay').hidden=!paused&&state.status==='flying';
        if(!$('overlay').hidden){let title,body,button;
            if(paused){title='Flight paused';body='Your spacecraft and fuel are safe while paused.';button='Resume flight';}
            else if(state.status==='ready'){title='Ready for descent?';body='Land upright on the illuminated pad at 44 m/s or less. Visit each pad to refuel and score.';button='Start mission';}
            else if(state.status==='landed'){title='Touchdown confirmed';body=state.message;button='Lift off';}
            else {title=state.status==='stranded'?'Expedition ended':'Mission lost';body=`${state.message} Score: ${state.score}.`;button='Try again';}
            $('overlay-title').textContent=title;$('overlay-text').textContent=body;$('action').textContent=button;
        }
        audioUpdate();
    }
    function draw(){
        const sky=ctx.createLinearGradient(0,0,0,E.H);sky.addColorStop(0,'#100d23');sky.addColorStop(.72,'#45223a');sky.addColorStop(1,'#ac5543');ctx.fillStyle=sky;ctx.fillRect(0,0,E.W,E.H);
        ctx.fillStyle='#e9d6ce';for(const star of stars){ctx.globalAlpha=.65;ctx.fillRect(star.x,star.y,star.r,star.r);}ctx.globalAlpha=1;
        ctx.fillStyle='#eab79b';ctx.beginPath();ctx.arc(795,80,22,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#512e43';ctx.beginPath();ctx.moveTo(0,E.H);for(let i=0;i<=12;i++)ctx.lineTo(i*80,305+Math.sin(i*1.8)*36+Math.cos(i*.9)*35);ctx.lineTo(E.W,E.H);ctx.fill();
        ctx.beginPath();ctx.moveTo(0,E.H);for(const p of state.terrain.points)ctx.lineTo(p.x,p.y);ctx.lineTo(E.W,E.H);ctx.closePath();const soil=ctx.createLinearGradient(0,330,0,540);soil.addColorStop(0,'#c16b50');soil.addColorStop(1,'#45202d');ctx.fillStyle=soil;ctx.fill();
        ctx.beginPath();state.terrain.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='#f4a17c';ctx.lineWidth=2;ctx.stroke();
        for(const [i,p] of state.terrain.pads.entries()){const active=i===state.target;ctx.strokeStyle=active?'#a3ffbd':'#c69986';ctx.lineWidth=active?5:2;ctx.beginPath();ctx.moveTo(p.left,p.y);ctx.lineTo(p.right,p.y);ctx.stroke();ctx.fillStyle=active?'#a3ffbd':'#e5bca8';ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillText(`PAD ${p.id}${active?' • TARGET':''}`,p.x,p.y+24);if(active){for(const x of [p.left+5,p.right-5]){ctx.beginPath();ctx.moveTo(x,p.y-4);ctx.lineTo(x,p.y-15);ctx.stroke();}}}
        ctx.save();ctx.translate(state.x,state.y);ctx.rotate(state.direction*Math.PI/2);
        if(state.status==='crashed'){ctx.strokeStyle='#ff9670';ctx.lineWidth=3;for(let i=0;i<10;i++){const a=i*Math.PI/5;ctx.beginPath();ctx.moveTo(Math.cos(a)*5,Math.sin(a)*5);ctx.lineTo(Math.cos(a)*24,Math.sin(a)*24);ctx.stroke();}}
        else{if(state.thrusting&&state.status==='flying'&&!paused){ctx.fillStyle='#ff9e54';ctx.beginPath();ctx.moveTo(-5,9);ctx.lineTo(0,28+Math.sin(performance.now()/45)*5);ctx.lineTo(5,9);ctx.fill();ctx.fillStyle='#fff2b6';ctx.beginPath();ctx.moveTo(-3,9);ctx.lineTo(0,19);ctx.lineTo(3,9);ctx.fill();}ctx.fillStyle='#f5e2cd';ctx.strokeStyle='#a4c9d6';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(9,-3);ctx.lineTo(8,9);ctx.lineTo(-8,9);ctx.lineTo(-9,-3);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#5ab9cb';ctx.fillRect(-4,-5,8,6);ctx.strokeStyle='#f5e2cd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,6);ctx.lineTo(-12,15);ctx.lineTo(-15,15);ctx.moveTo(7,6);ctx.lineTo(12,15);ctx.lineTo(15,15);ctx.stroke();}ctx.restore();
        ctx.textAlign='left';ctx.fillStyle='#ead0c3';ctx.font='13px monospace';ctx.fillText('MARS / SURFACE EXPEDITION',16,23);ctx.fillText(`LANDINGS ${state.landings}`,16,42);
    }
    function tick(time){const dt=last?Math.min((time-last)/1000,.1):0;last=time;if(!paused)E.step(state,dt,thrust());if(state.status!=='flying'&&held.size)clearInput();draw();refresh();requestAnimationFrame(tick);}
    $('action').addEventListener('click',action);$('pause').addEventListener('click',pause);$('restart').addEventListener('click',newGame);$('sound').addEventListener('click',setSound);
    $('left').addEventListener('click',()=>turn(-1));$('right').addEventListener('click',()=>turn(1));
    const button=$('thrust');button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);pressThrust(`p${e.pointerId}`);});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>releaseThrust(`p${e.pointerId}`));
    window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const k=e.code;if(!['KeyZ','KeyX','ArrowLeft','ArrowRight','Space','KeyP'].includes(k))return;if(k==='Space'&&['BUTTON','SUMMARY','A'].includes(e.target.tagName)&&state.status!=='flying')return;e.preventDefault();if(k==='Space'){if(state.status==='flying'&&!paused)pressThrust('keyboard');else if(!e.repeat)action();}else if(!e.repeat){if(k==='KeyP')pause();else turn(k==='KeyZ'||k==='ArrowLeft'?-1:1);}});
    window.addEventListener('keyup',e=>{if(e.code==='Space')releaseThrust('keyboard');});
    function suspend(){clearInput();if(state.status==='flying'&&!paused){paused=true;last=0;refresh();}}
    window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
    refresh();requestAnimationFrame(tick);
})();

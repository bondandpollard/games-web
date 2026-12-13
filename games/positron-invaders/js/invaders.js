(function () {
    'use strict';
    const E = window.InvadersEngine, canvas = document.getElementById('screen'), ctx = canvas.getContext('2d');
    const intro = document.getElementById('intro'), status = document.getElementById('status');
    const pauseButton = document.getElementById('pause'), soundButton = document.getElementById('sound');
    const palette = {yellow:'#ffff00',red:'#ff0000',blue:'#0000ff',green:'#008c00'};
    // Fresh 8x8 pixel artwork with the period's two-pixel-wide MODE 5 appearance.
    const sprites = {
        red:[0x24,0x18,0x7e,0xdb,0xff,0x7e,0x42,0xa5],
        blue:[0x18,0x3c,0x7e,0xbd,0xff,0x5a,0x24,0x42],
        ship:[0x18,0x18,0x3c,0x3c,0x7e,0x7e,0xff,0xdb],
        burst:[0x81,0x24,0x5a,0x18,0x18,0x5a,0x24,0x81]
    };
    const keyboard = new Set(), pointers = new Map();
    let state = E.create(), previous = performance.now(), audio = null, sound = true;
    function sprite(shape,col,row,colour) {
        ctx.fillStyle = colour;
        shape.forEach((bits,y)=>{for(let x=0;x<8;x++) if(bits & (128>>x)) ctx.fillRect(col*16+x*2,row*8+y,2,1);});
    }
    function text(value,x,y,colour=palette.green,size=9) {
        ctx.fillStyle=colour;ctx.font=`bold ${size}px monospace`;ctx.textBaseline='top';ctx.fillText(value,x,y);
    }
    function draw() {
        ctx.fillStyle=palette.yellow;ctx.fillRect(0,0,320,256);
        text('X',0,14*8,palette.green,9);
        state.rows.forEach((row,r)=>row.forEach((alive,c)=>{if(alive)sprite(r%2?sprites.blue:sprites.red,c+1,state.base+r*2,r%2?palette.blue:palette.red);}));
        sprite(sprites.ship,state.ship,E.SHIP_ROW,palette.green);
        if(state.shot) {
            const f=1-state.shot.age/0.16, y=(E.SHIP_ROW*8-2)+(state.shot.end*8-E.SHIP_ROW*8+2)*Math.min(1,f*2);
            ctx.fillStyle=palette.green;ctx.fillRect(state.shot.column*16+7,y,2,Math.min(7,Math.max(1,E.SHIP_ROW*8-y)));
        }
        if(state.hit)sprite(sprites.burst,state.hit.column,state.hit.row,palette.green);
        text('SCORE '+state.score,96,240,palette.green,11);
        if(state.phase==='won'||state.phase==='lost'||state.phase==='paused'){
            ctx.fillStyle=palette.yellow;ctx.fillRect(8,184,304,44);
            const message=state.phase==='won'?'WELL DONE!':state.phase==='lost'?'THEY GOT YOU!!':'PAUSED';
            text(message,16,187,palette.green,12);
            text(state.phase==='won'?'YOU SAVED THE WORLD!':state.phase==='lost'?'PLAY AGAIN?':'PRESS P TO RESUME',16,203,palette.green,10);
        }
    }
    function beep(event) {
        if(!sound || !audio || audio.state!=='running' || !event)return;
        const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
        const duration=event==='march'?0.045:event==='lost'?0.27:0.09;
        osc.type='square';osc.frequency.setValueAtTime(event==='march'?Math.max(60,300-state.base*12):event==='hit'?140:event==='lost'?70:event==='won'?660:480,now);
        gain.gain.setValueAtTime(0.035,now);gain.gain.exponentialRampToValueAtTime(0.001,now+duration);
        osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+duration);
    }
    function enableAudio(){if(!sound)return;try{if(!audio){const C=window.AudioContext||window.webkitAudioContext;if(C)audio=new C();}if(audio)audio.resume().catch(()=>{});}catch(_) {}}
    function refresh(){
        const phase=state.phase;intro.hidden=phase!=='ready';
        pauseButton.disabled=phase!=='playing'&&phase!=='paused';pauseButton.textContent=phase==='paused'?'Resume':'Pause';
        const message=phase==='ready'?'Ready to play':phase==='paused'?'Paused':phase==='won'?'You saved the world! Score: '+state.score:phase==='lost'?'Game over. Score: '+state.score:`Score: ${state.score} · Invaders remaining: ${E.remaining(state)}`;
        if(status.textContent!==message)status.textContent=message;
    }
    function clearInputs(){keyboard.clear();pointers.clear();document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('active'));}
    function start(){clearInputs();enableAudio();state=E.start(E.create());refresh();draw();}
    function togglePause(){if(state.phase==='playing'){E.pause(state);clearInputs();}else if(state.phase==='paused'){E.resume(state);enableAudio();}refresh();}
    const keys={z:'left',arrowleft:'left',x:'right',arrowright:'right',shift:'fire',' ':'fire'};
    document.addEventListener('keydown',e=>{
        const k=e.key.toLowerCase();
        if(k==='p'&&!e.repeat){e.preventDefault();togglePause();return;}
        if(!keys[k]||e.altKey||e.ctrlKey||e.metaKey)return;
        if(e.target instanceof HTMLButtonElement && k===' ')return;
        e.preventDefault();
        if(k===' '&&state.phase==='ready'){start();return;}
        if(k===' '&&(state.phase==='won'||state.phase==='lost')){start();return;}
        if(state.phase==='playing'){keyboard.add(k);enableAudio();}
    });
    document.addEventListener('keyup',e=>keyboard.delete(e.key.toLowerCase()));
    document.querySelectorAll('[data-control]').forEach(b=>{
        b.addEventListener('pointerdown',e=>{e.preventDefault();if(state.phase!=='playing')return;enableAudio();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.control);b.classList.add('active');});
        function release(e){pointers.delete(e.pointerId);if(![...pointers.values()].includes(b.dataset.control))b.classList.remove('active');}
        for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,release);
        // Keyboard activation of focused on-screen controls.
        b.addEventListener('click',e=>{if(e.detail===0&&state.phase==='playing'){if(b.dataset.control==='fire')E.fire(state);else E.move(state,b.dataset.control==='left'?-1:1);}});
    });
    document.getElementById('start').addEventListener('click',start);
    document.getElementById('restart').addEventListener('click',start);
    pauseButton.addEventListener('click',togglePause);
    soundButton.addEventListener('click',()=>{sound=!sound;soundButton.textContent='Sound: '+(sound?'on':'off');soundButton.setAttribute('aria-pressed',String(sound));if(sound)enableAudio();});
    window.addEventListener('blur',()=>{clearInputs();if(state.phase==='playing')E.pause(state);refresh();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInputs();E.pause(state);refresh();}});
    function frame(now){
        const input={};for(const k of keyboard)input[keys[k]]=true;for(const k of pointers.values())input[k]=true;
        E.update(state,(now-previous)/1000,input);previous=now;
        if(state.event){beep(state.event);state.event=null;}
        draw();refresh();requestAnimationFrame(frame);
    }
    draw();refresh();requestAnimationFrame(frame);
})();

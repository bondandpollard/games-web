(() => {
    'use strict';
    const E=window.PaddleBattle,$=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d');
    const W=E.WIDTH,H=E.HEIGHT;
    let game=E.createGame(),last=0,modeShown='',lastStatus='',audio=null;
    const held=new Map(),pointers=new Map();
    const digits=[
        ['01110','11011','11011','11011','11011','11011','01110'],
        ['00100','01100','00100','00100','00100','00100','01110'],
        ['01110','11011','00011','00110','01100','11000','11111'],
        ['11110','00011','00011','01110','00011','00011','11110'],
        ['00110','01110','11010','11010','11111','00010','00010'],
        ['11111','11000','11000','11110','00011','00011','11110'],
        ['01110','11000','11000','11110','11011','11011','01110'],
        ['11111','00011','00110','00110','01100','01100','01100'],
        ['01110','11011','11011','01110','11011','11011','01110'],
        ['01110','11011','11011','01111','00011','00011','01110']
    ];
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    function number(value,x,y,scale=6){
        const str=String(value).padStart(2,'0'),width=(str.length*6-1)*scale,left=Math.round(x-width/2);
        for(let i=0;i<str.length;i++)digits[Number(str[i])].forEach((r,j)=>[...r].forEach((v,k)=>{
            if(v==='1')rect(left+(i*6+k)*scale,y+j*scale,scale,scale,'#e7e8de');
        }));
    }
    function render(){
        rect(0,0,W,H,'#10120f');
        // A monochrome raster, with unbranded block graphics drawn from scratch.
        rect(17,E.TOP-2,W-34,2,'#777b72');
        rect(17,E.BOTTOM,W-34,2,'#c2c6bb');
        for(let y=E.TOP+9;y<E.BOTTOM-8;y+=32)rect(W/2-3,y,6,17,'#8d9085');
        number(game.score[0],W*.25,10);number(game.score[1],W*.75,10);
        for(const p of [game.left,game.right])rect(p.x,p.y-p.h/2,p.w,p.h,'#eeefe5');
        // A visible square ball, including during the automatic serve countdown.
        const b=game.ball;
        if(game.mode!=='over')rect(b.x-b.r,b.y-b.r,b.r*2,b.r*2,'#f5f6ea');
    }
    function chosen(){return{players:$('players').value,difficulty:$('difficulty').value,rule:$('rule').value,target:Number($('target').value)};}
    function name(side){return side==='left'?'Player 1':game.players==='one'?'Computer':'Player 2';}
    function status(t){if(t!==lastStatus){lastStatus=t;$('status').textContent=t;}}
    function clear(){held.clear();pointers.clear();E.clearInput(game);}
    function dialValue(p){return Math.round((p.y-(E.TOP+p.h/2))/(E.BOTTOM-E.TOP-p.h)*100);}
    function dialPosition(p,value){return E.TOP+p.h/2+(E.BOTTOM-E.TOP-p.h)*value/100;}
    function hud(){
        $('rally').textContent='RALLY '+String(game.rally).padStart(2,'0');
        $('right-label').textContent=game.players==='one'?'COMPUTER':'PLAYER 2';
        $('right-dial-label').textContent=game.players==='one'?'Computer':'Player 2 ↑ / ↓';
        if(document.activeElement!==$('left-dial'))$('left-dial').value=String(dialValue(game.left));
        if(document.activeElement!==$('right-dial'))$('right-dial').value=String(dialValue(game.right));
        $('left-dial').disabled=game.mode!=='playing';$('right-dial').disabled=game.mode!=='playing'||game.players==='one';
        if(modeShown!==game.mode){
            modeShown=game.mode;const playing=game.mode==='playing',paused=game.mode==='paused';
            for(const id of ['players','rule','target','difficulty'])$(id).disabled=playing||paused;
            $('pause').disabled=!playing&&!paused;$('pause').textContent=paused?'Resume':'Pause';
            $('primary').disabled=playing||paused;$('primary').textContent=game.mode==='over'?'Play again':'Start match';
            $('restart').disabled=game.mode==='ready';
            if(game.mode==='ready')status('Ready — choose players and start.');
            else if(playing)status('First to '+game.target+' · '+(game.serveTimer>0?'Get ready to serve.':'Play!'));
            else if(paused)status('Paused · press P or Resume.');
            else status(name(game.winner)+' wins '+Math.max(...game.score)+'–'+Math.min(...game.score)+'! Longest rally: '+game.bestRally+' returns.');
        }
    }
    function newGame(config){clear();game=E.createGame(config);E.start(game);canvas.focus({preventScroll:true});hud();}
    function primary(){wakeAudio();if(game.mode==='ready'||game.mode==='over')newGame(chosen());}
    function pause(){clear();if(E.pause(game)){hud();if(game.mode==='playing')canvas.focus({preventScroll:true});}}
    function syncKeyboard(){
        for(const side of ['left','right']){
            let axis=0;for(const v of held.values())if(v.side===side)axis+=v.axis;
            E.move(game,side,Math.sign(axis));
        }
    }
    function getKey(code){
        if(['KeyW','KeyS','KeyA','KeyZ'].includes(code))return {side:'left',axis:code==='KeyW'||code==='KeyA'?-1:1};
        if(['ArrowUp','ArrowDown'].includes(code))return{side:game.players==='one'?'left':'right',axis:code==='ArrowUp'?-1:1};
        return null;
    }
    window.addEventListener('keydown',ev=>{
        if(ev.ctrlKey||ev.altKey||ev.metaKey||['SELECT','INPUT'].includes(ev.target.tagName))return;
        const k=getKey(ev.code);
        if(k&&game.mode==='playing'){ev.preventDefault();if(!ev.repeat){held.set(ev.code,k);wakeAudio();syncKeyboard();}}
        else if(!ev.repeat&&(ev.code==='KeyP'||ev.code==='Escape')){ev.preventDefault();pause();}
        else if(!ev.repeat&&(ev.code==='Enter'||ev.code==='Space')&&(game.mode==='ready'||game.mode==='over')&&ev.target.tagName!=='BUTTON'&&ev.target.tagName!=='A'){ev.preventDefault();primary();}
    });
    window.addEventListener('keyup',ev=>{if(held.delete(ev.code))syncKeyboard();});
    function coords(ev){
        const r=canvas.getBoundingClientRect();return{x:(ev.clientX-r.left)*W/r.width,y:(ev.clientY-r.top)*H/r.height};
    }
    canvas.addEventListener('pointerdown',ev=>{
        if(game.mode!=='playing'||ev.button!==0)return;ev.preventDefault();wakeAudio();
        const p=coords(ev),side=game.players==='one'||p.x<W/2?'left':'right';pointers.set(ev.pointerId,side);
        try{canvas.setPointerCapture(ev.pointerId);}catch(_){}E.aim(game,side,p.y);canvas.focus({preventScroll:true});
    });
    canvas.addEventListener('pointermove',ev=>{
        if(game.mode!=='playing')return;
        const p=coords(ev),side=pointers.get(ev.pointerId);
        if(side)E.aim(game,side,p.y);
        else if(game.players==='one'&&ev.pointerType==='mouse')E.aim(game,'left',p.y);
    });
    function release(ev){pointers.delete(ev.pointerId);}
    canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
    for(const side of ['left','right'])$((side+'-dial')).addEventListener('input',ev=>{
        if(game.mode==='playing'){wakeAudio();E.aim(game,side,dialPosition(game[side],Number(ev.target.value)));}
    });
    for(const id of ['players','rule','target','difficulty'])$(id).addEventListener('change',()=>{
        if(game.mode==='ready'){game=E.createGame(chosen(),game.seed);hud();render();}
    });
    $('primary').addEventListener('click',primary);$('pause').addEventListener('click',pause);
    $('restart').addEventListener('click',()=>{if(game.mode!=='playing'||window.confirm('Reset the match?'))newGame(chosen());});
    function autoPause(){clear();if(game.mode==='playing')pause();}
    window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
    function wakeAudio(){if(!$('sound').checked)return;try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){}}
    function beep(event){
        if(!$('sound').checked)return;
        const tones={paddle:[430,.055],wall:[255,.035],serve:[170,.065],point:[125,.14],win:[620,.2],start:[310,.08]};
        const t=tones[event];if(!t)return;
        try{if(!audio)wakeAudio();if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
            o.type='square';o.frequency.setValueAtTime(t[0],now);
            g.gain.setValueAtTime(.025,now);g.gain.exponentialRampToValueAtTime(.001,now+t[1]);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+t[1]+.01);
        }catch(_){}
    }
    $('sound').addEventListener('change',()=>{wakeAudio();beep('start');});
    $('crt').addEventListener('change',()=>{$('scanlines').hidden=!$('crt').checked;});
    const tv=$('television'),full=$('fullscreen');if(!tv.requestFullscreen)full.hidden=true;
    full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await tv.requestFullscreen();}catch(_){status('Full screen is not available in this browser.');}});
    document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
    function frame(now){
        const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
        E.advance(game,dt);
        const events=E.drainEvents(game);for(const e of new Set(events))beep(e);
        if(events.includes('point')&&game.mode==='playing')status(game.score[0]+' – '+game.score[1]+' · Next serve.');
        else if(events.includes('serve')&&game.mode==='playing')status('First to '+game.target+' · Play!');
        hud();render();requestAnimationFrame(frame);
    }
    hud();render();requestAnimationFrame(frame);
})();

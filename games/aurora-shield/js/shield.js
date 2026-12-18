(() => {
    'use strict';
    const E = window.AuroraShield;
    const $ = id => document.getElementById(id);
    const canvas = $('field'), ctx = canvas.getContext('2d');
    const W = E.WIDTH, H = E.HEIGHT, G = E.GROUND;
    let game = E.createGame(), pressed = new Set(), sound = false, audio = null;
    let best = 0, last = 0, modeShown = '', lastStatus = '', touchAim = false;
    const storageKey = 'aurora-shield-best-v1';
    try { best = Math.max(0, Number(localStorage.getItem(storageKey)) || 0); } catch (_) {}
    const fmt = n => String(Math.max(0, Math.floor(n))).padStart(6, '0');
    const rng = E.seededRandom(42418);
    const stars = Array.from({length: 115}, () => ({x: rng() * W, y: rng() * 360, s: rng() < .12 ? 2 : 1, a: .25 + rng() * .56}));
    const terrain = Array.from({length: 19}, (_, i) => ({x: i * 60 - 60, y: 422 + rng() * 35}));
    const distant = Array.from({length: 12}, (_, i) => ({x: i * 100 - 60, y: 305 + rng() * 104}));
    const scene = document.createElement('canvas');
    scene.width = W; scene.height = H;
    drawBackground(scene.getContext('2d'));

    function polygon(c, points, fill, stroke, width = 1) {
        c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
        c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
        if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
    }
    function drawBackground(c) {
        let sky = c.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#050f22'); sky.addColorStop(.53, '#10324a'); sky.addColorStop(1, '#173e4f');
        c.fillStyle = sky; c.fillRect(0, 0, W, H);
        for (const s of stars) {
            c.globalAlpha = s.a; c.fillStyle = '#dbf6fc'; c.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
        }
        c.globalAlpha = 1;
        // An original, stylised aurora curtain made from translucent ribbons.
        for (let band = 0; band < 4; band++) {
            c.beginPath();
            for (let x = 0; x <= W; x += 12) {
                const y = 95 + band * 15 + 35 * Math.sin(x / 134 + band * .36) + 21 * Math.sin(x / 320 + 1.2);
                if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
            }
            for (let x = W; x >= 0; x -= 12) {
                const y = 195 + band * 12 + 25 * Math.sin(x / 134 + band * .36) + 10 * Math.sin(x / 260);
                c.lineTo(x, y);
            }
            c.closePath();
            let ribbon = c.createLinearGradient(0, 55, 0, 245);
            ribbon.addColorStop(0, 'rgba(104,193,240,0)');
            ribbon.addColorStop(.45, band % 2 ? 'rgba(104,193,240,.07)' : 'rgba(92,252,194,.095)');
            ribbon.addColorStop(.8, 'rgba(70,235,174,.025)');
            ribbon.addColorStop(1, 'rgba(70,235,174,0)');
            c.fillStyle = ribbon; c.fill();
        }
        // Moon and far mountains.
        c.fillStyle = '#b6d8e2'; c.beginPath(); c.moveTo(811,69);
        c.quadraticCurveTo(755,78,761,119); c.quadraticCurveTo(773,150,810,134);
        c.quadraticCurveTo(782,119,790,90); c.quadraticCurveTo(797,76,811,69); c.closePath(); c.fill();
        polygon(c, [[0, G], ...distant.map(p => [p.x, p.y]), [W, G]], '#102a3e', '#21485a');
        polygon(c, [[0, H], ...terrain.map(p => [p.x, p.y]), [W, H]], '#152f43', '#295265');
        c.fillStyle = '#17374a'; c.fillRect(0, G, W, H - G);
        c.fillStyle = '#8cbcc7'; c.fillRect(0, G, W, 2);
        c.fillStyle = '#326271'; c.fillRect(0, G + 4, W, 3);
        for (let y = G + 18; y < H; y += 15) {
            c.strokeStyle = '#214858'; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
        }
        for (let x = -450; x < 1500; x += 100) {
            c.strokeStyle = '#214858'; c.beginPath(); c.moveTo(W/2 + (x-W/2)*.4, G); c.lineTo(x, H); c.stroke();
        }
    }
    function station(s, i) {
        const x = s.x, y = G;
        const live = s.integrity > 0;
        ctx.save();
        ctx.translate(x, y);
        if (live) {
            let glow = ctx.createRadialGradient(0, -24, 2, 0, -24, 61);
            glow.addColorStop(0, s.integrity === 2 ? '#5bf5db38' : '#ffb56e33');
            glow.addColorStop(1, '#0000');
            ctx.fillStyle = glow; ctx.fillRect(-64, -84, 128, 100);
        }
        const rim = live ? s.integrity === 2 ? '#76efd9' : '#ffb76f' : '#576c79';
        const lit = live ? s.integrity === 2 ? '#92fbe5' : '#ffc17b' : '#364756';
        polygon(ctx, [[-46,0],[-37,-12],[37,-12],[46,0]], '#1c2e3b', '#567482', 2);
        polygon(ctx, [[-31,-13],[-28,-34],[-17,-47],[17,-47],[28,-34],[31,-13]], '#193549', rim, 2);
        polygon(ctx, [[-19,-33],[-11,-43],[11,-43],[19,-33],[15,-18],[-15,-18]], live ? '#244b59' : '#162c38', rim);
        ctx.fillStyle = lit; ctx.fillRect(-8, -35, 16, 12);
        for (let j = 0; j < 2; j++) {
            ctx.fillStyle = j < s.integrity ? lit : '#314756'; ctx.fillRect(-21 + j * 23, 10, 19, 4);
        }
        ctx.font = '12px ui-monospace, monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = live ? '#b6d2da' : '#758b98'; ctx.fillText(['ALPHA','BETA','GAMMA','DELTA'][i], 0, 34);
        if (!live) { ctx.strokeStyle = '#758b98'; ctx.beginPath(); ctx.moveTo(-10,-30); ctx.lineTo(10,-19); ctx.moveTo(10,-30); ctx.lineTo(-10,-19); ctx.stroke(); }
        ctx.restore();
    }
    function meteor(m) {
        const colour = m.kind === 'crystal' ? '#c29aff' : m.kind === 'spark' ? '#ffee80' : '#ffa76b';
        const d = Math.hypot(m.vx, m.vy), ux = m.vx/d, uy = m.vy/d;
        const tx = m.x - ux * 55, ty = m.y - uy * 55;
        const grad = ctx.createLinearGradient(tx, ty, m.x, m.y);
        grad.addColorStop(0, '#0000'); grad.addColorStop(1, colour);
        ctx.strokeStyle = grad; ctx.lineWidth = m.kind === 'crystal' ? 4 : 3;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(m.x, m.y); ctx.stroke();
        ctx.save();ctx.translate(m.x,m.y);ctx.rotate(Math.atan2(m.vy,m.vx)+Math.PI/2);
        const r = m.radius;
        polygon(ctx,[[-r*.65,-r*.7],[0,-r],[r*.8,-r*.3],[r*.75,r*.55],[0,r],[-r*.8,r*.45]],colour,'#f9fbff',1.2);
        if(m.kind==='crystal'){polygon(ctx,[[0,-r*.7],[r*.45,0],[0,r*.68],[-r*.45,0]],m.health===2?'#704ba5':'#f2d9ff','#f5eaff');}
        else{ctx.fillStyle='#fff2b6';ctx.fillRect(-2,-2,4,4);}
        ctx.restore();
    }
    function drawPulse(p) {
        const r = E.pulseRadius(p);
        const alpha = Math.min(1,(E.PULSE_LIFE-p.age)/.31);
        ctx.save();ctx.globalAlpha=Math.max(0,alpha);
        const g = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
        g.addColorStop(0,'#63e8d614');g.addColorStop(.82,'#63e8d62b');g.addColorStop(1,'#7dffea70');
        ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
        ctx.strokeStyle='#86ffe6';ctx.lineWidth=2.5;ctx.stroke();
        ctx.strokeStyle='#53b9c1';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r-7),0,Math.PI*2);ctx.stroke();
        ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r*.47),p.age*4,p.age*4+Math.PI*.65);ctx.stroke();
        if(p.hits>1){ctx.fillStyle='#e7fff9';ctx.font='bold 15px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('×'+p.hits,p.x,p.y-9);}
        ctx.restore();
    }
    function effect(e) {
        const t = Math.min(1,e.age/.55), c = e.kind==='impact'?'#ff995e':e.kind==='crack'?'#d7b4ff':'#a2ffea';
        ctx.save();ctx.globalAlpha=1-t;ctx.fillStyle=c;
        for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const r=9+t*(e.kind==='impact'?44:29);ctx.fillRect(e.x+Math.cos(a)*r-2,e.y+Math.sin(a)*r-2,4,4);}
        ctx.restore();
    }
    function crosshair() {
        const {x,y}=game.aim;
        const ready=game.energy>=E.COST&&game.cooldown<=.001;
        ctx.strokeStyle=ready?'#bcfff0':'#f3af77';ctx.lineWidth=1.7;
        ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.moveTo(x-23,y);ctx.lineTo(x-9,y);ctx.moveTo(x+9,y);ctx.lineTo(x+23,y);
        ctx.moveTo(x,y-23);ctx.lineTo(x,y-9);ctx.moveTo(x,y+9);ctx.lineTo(x,y+23);ctx.stroke();
        ctx.fillStyle=ready?'#bcfff0':'#f3af77';ctx.fillRect(x-1,y-1,2,2);
    }
    function render() {
        ctx.drawImage(scene,0,0);
        game.stations.forEach(station);
        game.pulses.forEach(drawPulse);
        game.meteors.forEach(meteor);game.effects.forEach(effect);
        if(game.mode==='playing'||game.mode==='paused')crosshair();
        ctx.font='12px ui-monospace, monospace';ctx.textAlign='left';ctx.fillStyle='#8bc1ca';
        if(game.mode==='playing'||game.mode==='paused')ctx.fillText('FRAGMENTS REMAINING  '+(game.remaining+game.meteors.length),18,24);
        ctx.textAlign='right';ctx.fillText('AURORA NETWORK',W-18,24);
    }
    function persistBest() {
        if(game.score<=best)return;
        best=game.score;
        try{localStorage.setItem(storageKey,String(best));}catch(_){}
    }
    function status(text) {
        if(text!==lastStatus){$('status').textContent=text;lastStatus=text;}
    }
    function hud() {
        persistBest();
        $('score').textContent=fmt(game.score);$('best').textContent=fmt(best);
        $('wave').textContent=game.wave||'—';
        const energy=Math.floor(game.energy+1e-6);
        $('energy-value').textContent=energy+'%';$('energy-meter').setAttribute('aria-valuenow',energy);
        $('energy-bar').style.width=energy+'%';$('energy-meter').classList.toggle('low',energy<E.COST);
        $('stations').textContent=game.stations.filter(s=>s.integrity>0).length+' / 4';
        if(modeShown!==game.mode){
            modeShown=game.mode;const paused=game.mode==='paused',playing=game.mode==='playing';
            $('pause').disabled=!playing&&!paused;$('pause').textContent=paused?'Resume':'Pause';
            $('restart').disabled=game.mode==='ready';$('overlay').hidden=playing;
            if(game.mode==='ready'){
                overlay('POLAR STATION NETWORK','AURORA SHIELD','Four stations. One shield network. Keep the lights on through the comet storm.','Start game');
                status('Ready — press Start game or Enter.');
            }else if(playing){
                status('Wave '+game.wave+' — place shields to catch the falling fragments.');
            }else if(paused){
                overlay('GAME PAUSED','STORM SUSPENDED','Take a moment. Your stations are safe until you resume.','Resume');
                status('Paused. Press P or Resume to continue.');
            }else if(game.mode==='intermission'){
                overlay('WAVE '+game.wave+' COMPLETE','ALL CLEAR','Bonus: +'+game.bonus+' points · '+game.waveCaught+' fragments caught.'+(game.repaired?' One station repaired.':'')+' Energy refilled next wave.','Next wave');
                status('Wave '+game.wave+' complete. Press Enter or Next wave to continue.');
            }else{
                overlay('NETWORK OFFLINE','GAME OVER','Score: '+game.score.toLocaleString('en-GB')+' · Wave '+game.wave+' · Best combo ×'+game.bestCombo,'Play again');
                status('Game over. Press Enter or Play again.');
            }
        }
    }
    function overlay(tag,title,body,button){$('message-tag').textContent=tag;$('message-title').textContent=title;$('message-text').textContent=body;$('primary').textContent=button;}
    function beep(type) {
        if(!sound)return;
        try{
            if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
            if(audio.state!=='running')return;
            const f={pulse:[360,670,.09],caught:[520,920,.08],crack:[430,260,.09],impact:[125,53,.15],wave:[330,660,.15],clear:[440,880,.22],over:[270,100,.25]}[type];
            if(!f)return;const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
            o.type=type==='impact'?'triangle':'sine';o.frequency.setValueAtTime(f[0],now);o.frequency.exponentialRampToValueAtTime(f[1],now+f[2]);
            g.gain.setValueAtTime(.06,now);g.gain.exponentialRampToValueAtTime(.001,now+f[2]);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+f[2]+.02);
        }catch(_){}
    }
    function wakeAudio(){if(!sound)return;try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){}}
    function restart(){game=E.createGame();pressed.clear();E.startWave(game);canvas.focus({preventScroll:true});hud();}
    function primary(){
        wakeAudio();pressed.clear();
        if(game.mode==='over')restart();
        else if(game.mode==='paused')E.pause(game);
        else E.startWave(game);
        canvas.focus({preventScroll:true});hud();
    }
    function doPause(){if(E.pause(game)){pressed.clear();hud();if(game.mode==='playing')canvas.focus({preventScroll:true});}}
    function point(ev){const r=canvas.getBoundingClientRect();E.setAim(game,(ev.clientX-r.left)*W/r.width,(ev.clientY-r.top)*H/r.height);}
    canvas.addEventListener('pointermove',ev=>{if(game.mode==='playing'&&(ev.pointerType==='mouse'||ev.buttons||touchAim))point(ev);});
    canvas.addEventListener('pointerdown',ev=>{if(game.mode!=='playing'||ev.button!==0)return;ev.preventDefault();wakeAudio();touchAim=ev.pointerType!=='mouse';point(ev);E.pulse(game);canvas.focus({preventScroll:true});});
    window.addEventListener('pointerup',()=>{touchAim=false;});window.addEventListener('pointercancel',()=>{touchAim=false;});
    const directions=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS']);
    window.addEventListener('keydown',ev=>{
        if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
        if((ev.target.tagName==='BUTTON'||ev.target.tagName==='A')&&['Space','Enter'].includes(ev.code))return;
        if(!directions.has(ev.code)&&!['Space','Enter','KeyP','Escape'].includes(ev.code))return;
        if(game.mode==='playing'||['Enter','Space','KeyP','Escape'].includes(ev.code))ev.preventDefault();
        if(directions.has(ev.code)||ev.code==='Space'){
            if(game.mode==='playing'){wakeAudio();pressed.add(ev.code);if(ev.code==='Space'&&!ev.repeat)E.pulse(game);}
            else if(ev.code==='Space'&&!ev.repeat&&game.mode!=='paused')primary();
        }else if(!ev.repeat&&ev.code==='Enter'&&game.mode!=='playing'){primary();}
        else if(!ev.repeat&&(ev.code==='KeyP'||ev.code==='Escape'))doPause();
    });
    window.addEventListener('keyup',ev=>pressed.delete(ev.code));
    function autoPause(){pressed.clear();touchAim=false;if(game.mode==='playing')doPause();}
    window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
    $('primary').addEventListener('click',primary);
    $('pause').addEventListener('click',doPause);
    $('restart').addEventListener('click',()=>{if(game.mode==='over'||game.mode==='intermission'||game.mode==='paused'||window.confirm('Restart this game?'))restart();});
    $('sound').addEventListener('click',()=>{sound=!sound;$('sound').textContent='Sound: '+(sound?'on':'off');$('sound').setAttribute('aria-pressed',String(sound));wakeAudio();if(sound)beep('wave');});
    const cabinet=$('cabinet'), full=$('fullscreen');
    if(!cabinet.requestFullscreen)full.hidden=true;
    full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await cabinet.requestFullscreen();}catch(_){status('Full screen is unavailable in this browser.');}});
    document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
    // Returning from full-screen exit still supports keyboard controls via the page.
    function frame(now){
        const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
        if(game.mode==='playing'){
            const dx=Number(pressed.has('ArrowRight')||pressed.has('KeyD'))-Number(pressed.has('ArrowLeft')||pressed.has('KeyA'));
            const dy=Number(pressed.has('ArrowDown')||pressed.has('KeyS'))-Number(pressed.has('ArrowUp')||pressed.has('KeyW'));
            if(dx||dy){const norm=Math.hypot(dx,dy);E.setAim(game,game.aim.x+dx/norm*335*dt,game.aim.y+dy/norm*335*dt);}
            if(pressed.has('Space'))E.pulse(game);
            E.advance(game,dt);
        }
        const events=E.drainEvents(game);
        for(const type of new Set(events))beep(type);
        hud();render();requestAnimationFrame(frame);
    }
    hud();render();requestAnimationFrame(frame);
})();

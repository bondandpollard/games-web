(() => {
    'use strict';
    const E=window.RiverRush,$=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d');
    const W=E.WIDTH,H=E.HEIGHT,S=E.TILE;
    let game=E.createGame(),modeShown='',statusShown='',best=0,last=0,sound=false,audio=null,queued=null,touchStart=null;
    let held=new Map(),backdrop=null,boardLanes=null;
    const storageKey=()=> 'river-rush-best-v1-'+game.pace;
    function readBest(){try{best=Math.max(0,Number(localStorage.getItem(storageKey()))||0);}catch(_){best=0;}}
    readBest();
    const fmt=n=>String(Math.max(0,Math.floor(n))).padStart(6,'0');
    const palettes=[
        {water:'#114b8c',waves:'#2571aa',deep:'#093d79',grass:'#357044',light:'#5eaa4e',dark:'#19472d',road:'#292e42',mark:'#788197'},
        {water:'#1c526c',waves:'#33879a',deep:'#153950',grass:'#527943',light:'#8ba64e',dark:'#354f32',road:'#34343e',mark:'#7e8292'},
        {water:'#22508c',waves:'#416ca9',deep:'#16386c',grass:'#3b7155',light:'#6fa65f',dark:'#2a503a',road:'#313142',mark:'#7c8091'},
        {water:'#20355f',waves:'#485990',deep:'#142b4e',grass:'#3d5e54',light:'#699776',dark:'#29483e',road:'#29283d',mark:'#74758e'}
    ];
    function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
    function poly(c,p,fill){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();}
    function star(c,x,y,r,fill){
        const p=Array.from({length:8},(_,i)=>{const a=-Math.PI/2+i*Math.PI/4,rad=i%2?r*.3:r;return[x+Math.cos(a)*rad,y+Math.sin(a)*rad];});poly(c,p,fill);
    }
    function makeBackdrop(){
        boardLanes=game.lanes;backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;
        const c=backdrop.getContext('2d'),p=palettes[(game.level-1)%palettes.length],random=E.seedRandom(game.seed+game.level*91);
        for(const lane of game.lanes){
            const y=lane.row*S;
            if(lane.kind==='water'){
                rect(c,0,y,W,S,p.water);rect(c,0,y,W,2,p.deep);
                for(let x=0;x<W;x+=54){
                    const xx=x+Math.floor(random()*24),yy=y+9+Math.floor(random()*29);
                    rect(c,xx,yy,15,2,p.waves);rect(c,xx+4,yy-2,8,2,p.waves);
                    rect(c,(xx+27)%W,yy+7,8,2,p.deep);
                }
            }else if(lane.kind==='road'){
                rect(c,0,y,W,S,p.road);rect(c,0,y,W,2,'#151c31');
                for(let x=10;x<W;x+=48)rect(c,x,y+S-3,25,2,p.mark);
                if(game.lanes[lane.row-1]?.kind!=='road'){rect(c,0,y,W,3,'#f2c576');rect(c,0,y+3,W,2,'#5b5b57');}
                if(game.lanes[lane.row+1]?.kind!=='road')rect(c,0,y+S-4,W,3,'#f2c576');
            }else{
                rect(c,0,y,W,S,p.grass);rect(c,0,y,W,3,p.dark);rect(c,0,y+3,W,2,p.light);
                for(let x=4;x<W;x+=23){
                    const xx=x+Math.floor(random()*10),yy=y+9+Math.floor(random()*28);
                    rect(c,xx,yy,2,7,p.light);rect(c,xx-3,yy+3,3,2,p.light);rect(c,xx+2,yy+2,3,2,p.light);
                    if(random()>.88){rect(c,xx-1,yy-3,4,4,'#eadc82');rect(c,xx,yy-2,2,2,'#e6a463');}
                }
                if(E.CHECKPOINTS.has(lane.row)){
                    rect(c,0,y+S-5,W,3,p.dark);
                    for(let x=0;x<W;x+=96){rect(c,x+10,y+6,3,12,p.dark);rect(c,x+13,y+8,5,4,p.light);}
                }
            }
        }
    }
    function car(o,y,index){
        const x=Math.round(o.x),w=o.length,h=31,Y=y+8;
        const colours=['#e66b5b','#f2c558','#75c1e3','#bfa3e7','#ef9a62','#de86a7'];
        const fill=colours[(index+Math.floor(y/S)*2+game.level)%colours.length];
        ctx.save();ctx.translate(x+(o.speed<0?w:0),Y);if(o.speed<0)ctx.scale(-1,1);
        rect(ctx,3,4,w-5,h,'#111a2b');
        rect(ctx,12,0,16,5,'#111625');rect(ctx,12,h-4,16,5,'#111625');
        rect(ctx,w-27,0,16,5,'#111625');rect(ctx,w-27,h-4,16,5,'#111625');
        // Pixel-art body with rounded-off corners.
        poly(ctx,[[0,7],[6,2],[w-10,2],[w,8],[w,h-8],[w-10,h-2],[6,h-2],[0,h-7]],fill);
        rect(ctx,7,4,w-20,3,'#ffffff48');rect(ctx,7,h-6,w-20,3,'#1a21364d');
        if(o.style==='bus'){
            rect(ctx,10,7,w-29,h-14,'#24374c');
            for(let j=13;j<w-24;j+=15)rect(ctx,j,9,10,h-18,'#a3d4e4');
            rect(ctx,w-22,7,12,h-14,'#52768d');
        }else if(o.style==='van'){
            rect(ctx,8,7,w-32,h-14,'#ffffff31');rect(ctx,w-28,7,11,h-14,'#22374b');
            rect(ctx,w-26,9,7,h-18,'#94c2da');
        }else{
            rect(ctx,w*.35,6,w*.34,h-12,'#1c3147');
            rect(ctx,w*.38,8,w*.14,h-16,'#80b8d3');rect(ctx,w*.56,8,w*.10,h-16,'#b0dded');
        }
        rect(ctx,w-5,7,4,5,'#fff2b0');rect(ctx,w-5,h-12,4,5,'#fff2b0');
        rect(ctx,0,8,4,5,'#d9474c');rect(ctx,0,h-13,4,5,'#d9474c');ctx.restore();
    }
    function log(o,y){
        const x=o.x,w=o.length,Y=y+7;
        rect(ctx,x+4,Y+5,w-2,32,'#083467');
        poly(ctx,[[x,Y+5],[x+7,Y],[x+w-8,Y],[x+w,Y+5],[x+w,Y+29],[x+w-8,Y+34],[x+7,Y+34],[x,Y+29]],'#aa6a3d');
        rect(ctx,x+8,Y+3,w-20,4,'#db9d5e');
        rect(ctx,x+13,Y+12,w-28,3,'#85502f');rect(ctx,x+20,Y+24,w-32,3,'#85502f');
        rect(ctx,x+w-15,Y+3,13,28,'#d4a065');rect(ctx,x+w-12,Y+8,7,18,'#aa6a3d');rect(ctx,x+w-10,Y+12,3,10,'#e8b775');
        for(let i=0;i<w-34;i+=48)rect(ctx,x+i+13,Y+19,9,2,'#76492b');
    }
    function leaf(o,y){
        const x=o.x,w=o.length,Y=y+5,count=Math.max(2,Math.round(w/49)),step=w/count;
        rect(ctx,x+3,Y+11,w-5,24,'#09356a');
        for(let i=0;i<count;i++){
            const X=x+i*step,L=step;
            poly(ctx,[[X+2,Y+9],[X+9,Y+2],[X+L-9,Y+2],[X+L,Y+11],[X+L-1,Y+25],[X+L-9,Y+35],[X+8,Y+35],[X+1,Y+28]],'#5daf58');
            rect(ctx,X+10,Y+4,L-18,3,'#b4e37b');rect(ctx,X+L*.52,Y+11,2,20,'#347d4a');rect(ctx,X+L*.52,Y+17,L*.3,2,'#347d4a');
            poly(ctx,[[X+L-2,Y+9],[X+L*.62,Y+17],[X+L-1,Y+17]],'#114b8c');
        }
    }
    function home(){
        const x=game.homeX,y=24;
        ctx.save();ctx.translate(x,y);poly(ctx,[[-33,-10],[-25,-18],[24,-18],[33,-10],[33,10],[24,18],[-24,18],[-33,10]],'#183e2a');
        poly(ctx,[[-29,-8],[-21,-15],[21,-15],[29,-8],[29,8],[21,15],[-21,15],[-29,8]],'#91d26b');
        rect(ctx,-22,-12,44,3,'#def6a0');
        star(ctx,0,-2,12+Math.sin(game.elapsed*5)*2,'#ffdf6b');rect(ctx,-2,-4,4,4,'#fff9d5');
        ctx.fillStyle='#f3ffb4';ctx.font='bold 9px ui-monospace, monospace';ctx.textAlign='center';ctx.fillText('HOME',0,11);ctx.restore();
    }
    function firefly(a){
        const y=(a.row+.5)*S,x=a.x;
        ctx.save();ctx.translate(x,y);
        if(a.collected){rect(ctx,-4,10,8,2,'#d6eab273');ctx.restore();return;}
        const r=12+Math.sin(game.elapsed*6+a.row)*2;
        ctx.fillStyle='#ffdf6440';ctx.fillRect(-r,-r,r*2,r*2);
        poly(ctx,[[-4,-1],[-13,-8],[-11,-12],[-4,-9]],'#e9f8ca');poly(ctx,[[4,-1],[13,-8],[11,-12],[4,-9]],'#e9f8ca');
        star(ctx,0,0,10,'#ffd85b');rect(ctx,-2,-2,4,4,'#fffce0');ctx.restore();
    }
    // Original, symmetric pixel frog with webbed feet and large bright eyes.
    const frog=[
        '...lll..lll...',
        '..lwwg..gwwl..',
        '..lwbggggbwl..',
        '...gggggggg...',
        '.gggggggggggg.',
        'gg.gggggggg.gg',
        'gg.ggbbbggg.gg',
        '.g.ggyyyggg.g.',
        '..ggyyyyyygg..',
        '..gggggggggg..',
        '.ggg......ggg.',
        'gggg......gggg'
    ];
    const frogColours={l:'#b8ff9c',w:'#ffffe8',g:'#66dc62',b:'#1f442c',y:'#e5f38d'};
    function drawFrog(){
        const f=game.frog,p=E.position(f),ang={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[f.dir]||0;
        ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));
        rect(ctx,-13,10,26,6,'#071e3866');ctx.translate(0,-p.lift);ctx.rotate(ang);
        if(game.wait>0&&Math.floor(game.wait*13)%2===0)ctx.globalAlpha=.55;
        const px=2.5,offX=-frog[0].length*px/2,offY=-frog.length*px/2;
        frog.forEach((row,i)=>[...row].forEach((v,j)=>{if(frogColours[v])rect(ctx,offX+j*px,offY+i*px,px,px,frogColours[v]);}));
        ctx.restore();
    }
    function render(){
        if(boardLanes!==game.lanes)makeBackdrop();
        ctx.drawImage(backdrop,0,0);
        for(const l of game.lanes){
            const y=l.row*S;
            E.objects(l).forEach((o,i)=>{if(l.kind==='road')car(o,y,i);else if(o.style==='log')log(o,y);else leaf(o,y);});
        }
        home();game.flies.forEach(firefly);drawFrog();
        // Waypoint markers in a corner of each safe checkpoint bank.
        for(const row of E.CHECKPOINTS){
            const y=row*S;
            rect(ctx,7,y+10,22,28,game.checkpoint.row<=row?'#b7e67e':'#285135');
            rect(ctx,10,y+13,16,22,'#234132');rect(ctx,14,y+18,8,12,game.checkpoint.row<=row?'#c6ff91':'#71975b');
        }
    }
    function status(t){if(t!==statusShown){statusShown=t;$('status').textContent=t;}}
    function overlay(title,text,button,pace=false){$('message-title').textContent=title;$('message-text').textContent=text;$('primary').textContent=button;$('pace-row').hidden=!pace;}
    function hud(){
        if(game.score>best){best=game.score;try{localStorage.setItem(storageKey(),String(best));}catch(_){}}
        $('score').textContent=fmt(game.score);$('best').textContent=fmt(best);$('level').textContent=game.level;
        $('flies').textContent=game.flies.filter(f=>f.collected).length+' / 2';const n=game.pace==='gentle'?4:3;
        $('lives').textContent='♥'.repeat(game.lives)+'♡'.repeat(Math.max(0,n-game.lives));$('lives').setAttribute('aria-label',game.lives+' hearts');
        $('name').textContent=game.name;$('checkpoint').textContent='Checkpoint: '+(game.checkpoint.row===E.START_ROW?'Start':game.checkpoint.row===6?'Lower bank':'Upper bank');
        $('time').textContent='Time: '+Math.floor(game.elapsed)+'s';
        if(modeShown!==game.mode){
            modeShown=game.mode;const playing=game.mode==='playing',paused=game.mode==='paused';
            $('pause').textContent=paused?'Resume':'Pause';$('pause').disabled=!playing&&!paused;$('restart').disabled=game.mode==='ready';$('overlay').hidden=playing;
            if(game.mode==='ready'){overlay('RIVER RUSH','Get the little frog safely across the road and river. Follow the golden glow of his home lily.','Start game',true);status('Ready — choose your speed and start.');}
            else if(playing){status(game.name+' · Hop to the golden home lily.');}
            else if(paused){overlay('GAME PAUSED','Take a breather on the riverbank.','Resume');status('Paused — press P or Resume.');}
            else if(game.mode==='cleared'){overlay('SAFE AT HOME!','Crossing '+game.level+' complete. Bonus: '+game.bonus+' points.','Next crossing');status('Crossing completed.');}
            else{overlay('GAME OVER','Score: '+game.score.toLocaleString('en-GB')+' · Crossing '+game.level,'Play again',true);status('Game over — press Enter or Play again.');}
        }
    }
    function wakeAudio(){if(!sound)return;try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){}}
    function beep(e){
        if(!sound)return;const f={hop:[280,500,.07],fly:[600,1040,.13],checkpoint:[440,780,.15],traffic:[150,72,.19],splash:[420,90,.2],clear:[530,1060,.24],start:[360,690,.15],over:[240,90,.27]}[e];
        if(!f)return;try{if(!audio)wakeAudio();if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
            o.type=e==='hop'?'square':'triangle';o.frequency.setValueAtTime(f[0],t);o.frequency.exponentialRampToValueAtTime(f[1],t+f[2]);
            g.gain.setValueAtTime(e==='hop'?.026:.065,t);g.gain.exponentialRampToValueAtTime(.001,t+f[2]);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+f[2]+.02);
        }catch(_){}
    }
    function clearInput(){held.clear();queued=null;touchStart=null;for(const b of document.querySelectorAll('[data-dir]'))b.classList.remove('active');}
    function newGame(pace){clearInput();game=E.createGame(undefined,pace);readBest();E.start(game);canvas.focus({preventScroll:true});hud();}
    function primary(){wakeAudio();clearInput();if(game.mode==='ready'||game.mode==='over')newGame($('pace').value);else if(game.mode==='paused')E.pause(game);else E.start(game);canvas.focus({preventScroll:true});hud();}
    function pause(){clearInput();if(E.pause(game)){hud();if(game.mode==='playing')canvas.focus({preventScroll:true});}}
    function direct(dir){if(game.mode!=='playing')return;wakeAudio();queued=E.hop(game,dir)?null:dir;}
    const keymap={ArrowUp:'up',KeyA:'up',KeyW:'up',ArrowDown:'down',KeyZ:'down',KeyS:'down',ArrowLeft:'left',KeyN:'left',ArrowRight:'right',KeyM:'right',KeyD:'right'};
    window.addEventListener('keydown',ev=>{
        if(ev.ctrlKey||ev.altKey||ev.metaKey||ev.target.tagName==='SELECT')return;
        if(keymap[ev.code]&&game.mode==='playing'){
            ev.preventDefault();if(!ev.repeat){held.delete(ev.code);held.set(ev.code,keymap[ev.code]);direct(keymap[ev.code]);}
        }else if(!ev.repeat&&(ev.code==='KeyP'||ev.code==='Escape')){ev.preventDefault();pause();}
        else if(!ev.repeat&&(ev.code==='Enter'||ev.code==='Space')&&game.mode!=='playing'&&ev.target.tagName!=='BUTTON'&&ev.target.tagName!=='A'){ev.preventDefault();primary();}
    });
    window.addEventListener('keyup',ev=>held.delete(ev.code));
    for(const b of document.querySelectorAll('[data-dir]')){
        b.addEventListener('pointerdown',ev=>{if(game.mode!=='playing')return;ev.preventDefault();try{b.setPointerCapture(ev.pointerId);}catch(_){}held.set('pad',b.dataset.dir);b.classList.add('active');direct(b.dataset.dir);});
        const release=()=>{held.delete('pad');b.classList.remove('active');};
        b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
        b.addEventListener('click',ev=>{if(ev.detail===0)direct(b.dataset.dir);});
    }
    canvas.addEventListener('pointerdown',ev=>{if(game.mode!=='playing'||ev.button!==0)return;ev.preventDefault();touchStart={x:ev.clientX,y:ev.clientY,id:ev.pointerId};try{canvas.setPointerCapture(ev.pointerId);}catch(_){}});
    canvas.addEventListener('pointermove',ev=>{if(!touchStart||ev.pointerId!==touchStart.id)return;const dx=ev.clientX-touchStart.x,dy=ev.clientY-touchStart.y;if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;
        direct(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');touchStart={x:ev.clientX,y:ev.clientY,id:ev.pointerId};});
    canvas.addEventListener('pointerup',()=>{touchStart=null;});canvas.addEventListener('pointercancel',()=>{touchStart=null;});
    function autoPause(){clearInput();if(game.mode==='playing')pause();}
    window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
    $('primary').addEventListener('click',primary);$('pause').addEventListener('click',pause);
    $('restart').addEventListener('click',()=>{if(game.mode!=='playing'||window.confirm('Restart this river game?'))newGame(game.pace);});
    $('pace').addEventListener('change',()=>{if(game.mode==='ready'){game=E.createGame(game.seed,$('pace').value);readBest();hud();}});
    $('sound').addEventListener('click',()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent='Sound: '+(sound?'on':'off');wakeAudio();if(sound)beep('start');});
    const full=$('fullscreen'),cabinet=$('cabinet');
    if(!cabinet.requestFullscreen)full.hidden=true;
    full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await cabinet.requestFullscreen();}catch(_){status('Full screen is unavailable in this browser.');}});
    document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
    function frame(now){
        const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
        if(game.mode==='playing'){
            E.advance(game,dt);
            if(game.mode==='playing'){
                const direction=queued||[...held.values()].at(-1);
                if(direction&&E.hop(game,direction))queued=null;
            }
        }
        const events=E.drainEvents(game);for(const type of new Set(events))beep(type);
        if(events.includes('traffic')||events.includes('splash')){clearInput();if(game.mode==='playing')status((events.includes('traffic')?'Watch the traffic!':'Splash!')+' Returned to the checkpoint. '+game.lives+' hearts left.');}
        else if(events.includes('checkpoint'))status('Checkpoint saved — the reed bank is safe.');
        else if(events.includes('fly'))status('Firefly collected! +40 points.');
        hud();render();requestAnimationFrame(frame);
    }
    hud();render();requestAnimationFrame(frame);
})();

(() => {
    'use strict';
    const E=window.CrystalCaverns,$=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d');
    const W=E.WIDTH,H=E.HEIGHT;
    let game=E.createGame(),modeShown='',lastStatus='',best=0,last=0,sound=false,audio=null;
    let backdrop=null,boardPlatforms=null;
    const held=new Map();
    const palettes=[
        {bg:'#090b22',deep:'#14122c',wall:'#25204b',edge:'#b18ef5',brick:'#60428f',shade:'#422f6c',gem:'#84eaff'},
        {bg:'#180c19',deep:'#2d1624',wall:'#402635',edge:'#ffb36b',brick:'#995b49',shade:'#69403e',gem:'#b5f6c7'},
        {bg:'#07162d',deep:'#132b45',wall:'#1b4260',edge:'#9adaff',brick:'#3975a0',shade:'#244b73',gem:'#fac0f4'},
        {bg:'#091c1b',deep:'#153028',wall:'#244538',edge:'#a9ec93',brick:'#4b8a5a',shade:'#326144',gem:'#ebc5ff'}
    ];
    const fmt=n=>String(Math.max(0,Math.floor(n))).padStart(6,'0');
    const storageKey=()=> 'crystal-caverns-best-v1-'+game.pace;
    function readBest(){try{best=Math.max(0,Number(localStorage.getItem(storageKey()))||0);}catch(_){best=0;}}readBest();
    function rng(seed){let x=seed>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
    function rect(c,x,y,w,h,colour){c.fillStyle=colour;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
    function poly(c,points,colour,stroke=null){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=colour;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
    function pixels(rows,colours,x,y,scale=2,flip=false){
        const left=Math.round(x-rows[0].length*scale/2),top=Math.round(y-rows.length*scale);
        rows.forEach((row,i)=>[...row].forEach((ch,j)=>{
            if(colours[ch])rect(ctx,left+(flip?rows[0].length-j-1:j)*scale,top+i*scale,scale,scale,colours[ch]);
        }));
    }
    function makeBackdrop(){
        boardPlatforms=game.platforms;backdrop=document.createElement('canvas');backdrop.width=W;backdrop.height=H;
        const c=backdrop.getContext('2d'),p=palettes[game.palette],rand=rng(902+game.level*134);
        rect(c,0,0,W,H,p.bg);
        // Angular cavern silhouette surrounds an otherwise uncluttered playfield.
        for(let x=0;x<W;x+=40){
            const h=20+Math.floor(rand()*62);
            poly(c,[[x,0],[x+40,0],[x+29,h*.5],[x+22,h],[x+9,h*.3]],p.deep);
        }
        for(let y=85;y<H-40;y+=82){
            for(let i=0;i<6;i++){
                const x=Math.floor(rand()*W),h=15+Math.floor(rand()*30);
                poly(c,[[x,y],[x+17,y-8],[x+29,y+2],[x+24,y+h],[x+6,y+h*.75]],p.deep);
                rect(c,x+4,y+3,9,2,p.wall);
            }
        }
        for(let i=0;i<94;i++){const x=10+rand()*(W-20),y=35+rand()*(H-70);rect(c,x,y,2,2,i%6===0?p.wall:p.deep);}
        rect(c,0,H-12,W,12,p.deep);
    }
    function ladder(l){
        const x=l.x,top=l.top,bottom=l.bottom;
        rect(ctx,x-13,top-2,4,bottom-top+3,'#8e633f');
        rect(ctx,x+9,top-2,4,bottom-top+3,'#8e633f');
        rect(ctx,x-12,top,2,bottom-top,'#ebc17b');
        rect(ctx,x+10,top,2,bottom-top,'#ebc17b');
        for(let y=top+9;y<bottom;y+=17){rect(ctx,x-9,y,18,4,'#bd925d');rect(ctx,x-8,y,16,1,'#fbe0a2');}
    }
    function platform(p){
        const pal=palettes[game.palette],{x,y,w,h}=p;
        if(p.moving){
            rect(ctx,x,y,w,h,'#2b5c74');rect(ctx,x,y,w,4,'#adf6de');
            rect(ctx,x+3,y+8,w-6,4,'#e6b65e');
            for(let xx=x+10;xx<x+w-8;xx+=19)rect(ctx,xx,y+7,6,6,'#23394b');
            return;
        }
        const depth=p.y>=598?H-p.y:18;
        rect(ctx,x,y,w,depth,pal.brick);
        rect(ctx,x,y,w,4,pal.edge);rect(ctx,x,y+4,w,2,pal.shade);
        for(let xx=x+4;xx<x+w-4;xx+=28){
            rect(ctx,xx,y+8,Math.min(23,x+w-xx-1),5,pal.shade);
            if(depth>18){rect(ctx,xx+7,y+21,Math.min(17,x+w-xx-1),8,pal.shade);}
        }
        rect(ctx,x,y+depth-3,w,3,pal.wall);
    }
    function diamond(x,y,bonus){
        const p=palettes[game.palette],r=bonus?12:10,shine=bonus?'#fff2b3':'#f5ffff',colour=bonus?'#ffd66d':p.gem;
        const X=Math.round(x),Y=Math.round(y);
        poly(ctx,[[X-r,Y-3],[X-5,Y-r],[X+5,Y-r],[X+r,Y-3],[X,Y+r]],colour);
        poly(ctx,[[X-r,Y-3],[X,Y+r],[X,Y-2],[X-5,Y-r]],bonus?'#da9743':'#4d9fb7');
        rect(ctx,X-4,Y-r+2,6,3,shine);rect(ctx,X-3,Y-3,4,3,shine);
        if(bonus&&Math.floor(game.time*4)%2===0){rect(ctx,X+r+3,Y-5,6,2,'#ffe69c');rect(ctx,X+r+5,Y-7,2,6,'#ffe69c');}
    }
    function gate(){
        const x=game.exit.x,y=game.exit.y,open=game.remaining===0;
        rect(ctx,x-20,y-49,40,45,'#18172a');
        rect(ctx,x-16,y-56,32,9,open?'#9df0aa':'#dfb366');
        rect(ctx,x-23,y-47,6,47,open?'#9df0aa':'#98734f');rect(ctx,x+17,y-47,6,47,open?'#9df0aa':'#98734f');
        rect(ctx,x-17,y-5,34,5,open?'#65aa82':'#785b45');
        if(open){
            rect(ctx,x-14,y-45,28,39,'#274d4c');rect(ctx,x-10,y-42,20,33,'#4a9b88');
            rect(ctx,x-3,y-34,6,18,'#c9ffd9');rect(ctx,x-9,y-28,18,6,'#c9ffd9');
        }else{
            for(let a=-12;a<=12;a+=8)rect(ctx,x+a,y-45,3,40,'#b1966b');
            rect(ctx,x-14,y-27,28,4,'#b1966b');rect(ctx,x-5,y-31,10,13,'#e9b968');rect(ctx,x-1,y-27,3,5,'#62442e');
        }
        ctx.textAlign='center';ctx.fillStyle=open?'#d2ffd8':'#ffe6a7';ctx.font='bold 11px ui-monospace,monospace';ctx.fillText(open?'EXIT':'LOCKED',x,y-61);
    }
    const explorer=[
        '....hhhh....','...hhhhhh...','..hhhhhhhh..','.hhhhhhhhhh.',
        '.dddddddddd.','..ssssss....','..sswsws....','..ssssss....',
        '...bbbb.....','..bbbbbo....','..bbgggo....','..bbgggo....',
        '...gggg.....','...gggg.....','...r..r.....','..rr..rr....'
    ];
    const caveCritter=[
        '..aa....aa..','...aaaaaa...','..aaaaaaaa..','.aaaaaaaaaa.',
        '.awwawwaa...','.awbawbaa...','aaaaaaaaaaaa','aaddddddddaa',
        '.aaaaaaaaaa.','..ad....da..','..aa....aa..'
    ];
    function player(){
        const p=game.player,move=Math.abs(p.vx)>1||p.climbing,step=move&&Math.floor(game.time*12)%2===0;
        ctx.save();
        if(game.grace>0&&Math.floor(game.grace*10)%2===0)ctx.globalAlpha=.48;
        let rows=explorer;
        if(step)rows=[...explorer.slice(0,14),'..r....r....','.rr....rr...'];
        pixels(rows,{h:'#ffe27c',d:'#cd8b4b',s:'#ffe2ae',w:'#233143',b:'#67c4ee',g:'#75d99d',o:'#dbac80',r:'#af765e'},
            p.x,p.y,2,p.facing<0);
        ctx.restore();
    }
    function creature(e){
        const a=['#ff8ba5','#d0a3f3','#ffbc68','#6edbcc'][e.id%4],rows=Math.floor(game.time*9+e.id)%2===0?caveCritter:[...caveCritter.slice(0,9),'.ad......da.','.aa......aa.'];
        pixels(rows,{a,d:'#633b61',w:'#fff6df',b:'#253147'},e.x,e.y,2,e.vx<0);
    }
    function render(){
        if(boardPlatforms!==game.platforms)makeBackdrop();
        ctx.drawImage(backdrop,0,0);
        for(const l of game.ladders)ladder(l);
        for(const p of game.platforms)platform(p);
        gate();
        for(const g of game.gems){if(!g.collected){const p=E.gemPosition(game,g);diamond(p.x,p.y,g.bonus);}}
        game.enemies.forEach(creature);player();
    }
    function status(t){if(t!==lastStatus){lastStatus=t;$('status').textContent=t;}}
    function overlay(title,text,button,pace=false){$('message-title').textContent=title;$('message-text').textContent=text;$('primary').textContent=button;$('pace-row').hidden=!pace;}
    function hud(){
        if(game.score>best){best=game.score;try{localStorage.setItem(storageKey(),String(best));}catch(_){}}
        $('score').textContent=fmt(game.score);$('best').textContent=fmt(best);$('level').textContent=game.level;
        $('crystals').textContent=(game.total-game.remaining)+' / '+game.total;
        const n=game.pace==='gentle'?4:3;$('lives').textContent='♥'.repeat(game.lives)+'♡'.repeat(Math.max(0,n-game.lives));$('lives').setAttribute('aria-label',game.lives+' hearts');
        $('name').textContent=game.name;$('gate-status').textContent=game.remaining?'Exit locked':'Exit open!';
        $('time').textContent='Time: '+Math.floor(game.time)+'s';
        if(modeShown!==game.mode){
            modeShown=game.mode;const playing=game.mode==='playing',paused=game.mode==='paused';
            $('pause').disabled=!playing&&!paused;$('pause').textContent=paused?'Resume':'Pause';$('restart').disabled=game.mode==='ready';$('overlay').hidden=playing;
            $('pace-row').hidden=game.mode!=='ready'&&game.mode!=='over';
            if(game.mode==='ready'){overlay('CRYSTAL CAVERNS','Explore the colourful caves, collect their crystals and reach the exit. Watch out for the cave critters!','Start game',true);status('Ready — choose your pace and start.');}
            else if(playing){status(game.name+' · '+(game.remaining?'Collect every crystal.':'The exit is open!'));}
            else if(paused){overlay('GAME PAUSED','Your explorer is taking a little break.','Resume');status('Paused — press P or Resume.');}
            else if(game.mode==='cleared'){overlay('CAVERN COMPLETE!','Bonus: '+game.bonus+' points. '+(game.bonusCount?'Golden crystals found: '+game.bonusCount+'. ':'')+'A new cavern awaits.','Next cavern');status('Cavern '+game.level+' completed.');}
            else{overlay('GAME OVER','Score: '+game.score.toLocaleString('en-GB')+' · Cavern '+game.level,'Play again',true);status('Game over — press Enter or Play again.');}
        }
    }
    function wakeAudio(){if(!sound)return;try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){}}
    function beep(e){
        if(!sound)return;const f={jump:[240,550,.09],gem:[530,810,.075],bonus:[660,1200,.12],exit:[480,960,.18],bump:[180,80,.18],fall:[330,70,.2],start:[320,640,.13],clear:[540,1080,.2],over:[230,90,.25]}[e];
        if(!f)return;
        try{if(!audio)wakeAudio();if(!audio||audio.state!=='running')return;
            const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
            o.type='square';o.frequency.setValueAtTime(f[0],n);o.frequency.exponentialRampToValueAtTime(f[1],n+f[2]);
            g.gain.setValueAtTime(.028,n);g.gain.exponentialRampToValueAtTime(.001,n+f[2]);o.connect(g).connect(audio.destination);o.start(n);o.stop(n+f[2]+.02);
        }catch(_){}
    }
    function sync(){
        const values=[...held.values()];
        for(const key of ['left','right','up','down','jump'])E.control(game,key,values.includes(key));
    }
    function clear(){held.clear();E.clearInput(game);for(const b of document.querySelectorAll('[data-control]'))b.classList.remove('active');}
    function newGame(pace){clear();game=E.createGame(pace);readBest();E.start(game);canvas.focus({preventScroll:true});hud();}
    function primary(){wakeAudio();clear();if(game.mode==='ready'||game.mode==='over')newGame($('pace').value);
        else if(game.mode==='paused')E.pause(game);else E.start(game);canvas.focus({preventScroll:true});hud();}
    function pause(){clear();if(E.pause(game)){hud();if(game.mode==='playing')canvas.focus({preventScroll:true});}}
    function press(source,key){if(game.mode!=='playing')return;wakeAudio();held.set(source,key);sync();}
    function release(source){held.delete(source);sync();}
    const keymap={ArrowLeft:'left',KeyA:'left',KeyZ:'left',ArrowRight:'right',KeyD:'right',KeyX:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump'};
    window.addEventListener('keydown',ev=>{
        if(ev.ctrlKey||ev.altKey||ev.metaKey||ev.target.tagName==='SELECT')return;
        if(game.mode==='playing'&&keymap[ev.code]){ev.preventDefault();if(!ev.repeat)press('key-'+ev.code,keymap[ev.code]);}
        else if(!ev.repeat&&(ev.code==='KeyP'||ev.code==='Escape')){ev.preventDefault();pause();}
        else if(!ev.repeat&&(ev.code==='Enter'||ev.code==='Space')&&game.mode!=='playing'&&ev.target.tagName!=='BUTTON'&&ev.target.tagName!=='A'){ev.preventDefault();primary();}
    });
    window.addEventListener('keyup',ev=>release('key-'+ev.code));
    for(const b of document.querySelectorAll('[data-control]')){
        b.addEventListener('pointerdown',ev=>{if(game.mode!=='playing')return;ev.preventDefault();try{b.setPointerCapture(ev.pointerId);}catch(_){}press('pointer-'+ev.pointerId,b.dataset.control);b.classList.add('active');});
        const end=ev=>{release('pointer-'+ev.pointerId);b.classList.remove('active');};
        b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end);
        b.addEventListener('click',ev=>{if(ev.detail===0&&game.mode==='playing'){press('button',b.dataset.control);if(b.dataset.control!=='jump')setTimeout(()=>release('button'),170);else release('button');}});
    }
    function autoPause(){clear();if(game.mode==='playing')pause();}
    window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
    $('primary').addEventListener('click',primary);$('pause').addEventListener('click',pause);
    $('restart').addEventListener('click',()=>{if(game.mode!=='playing'||window.confirm('Restart your cavern adventure?'))newGame(game.pace);});
    $('pace').addEventListener('change',()=>{if(game.mode==='ready'){game=E.createGame($('pace').value);readBest();hud();}});
    $('sound').addEventListener('click',()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent='Sound: '+(sound?'on':'off');wakeAudio();if(sound)beep('start');});
    const full=$('fullscreen'),cabinet=$('cabinet');if(!cabinet.requestFullscreen)full.hidden=true;
    full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await cabinet.requestFullscreen();}catch(_){status('Full screen is not available in this browser.');}});
    document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
    function frame(now){
        const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
        E.advance(game,dt);
        const events=E.drainEvents(game);for(const e of new Set(events))beep(e);
        if(events.includes('respawn')){clear();status('Back at the entrance. '+game.lives+' hearts left — your crystals are safe.');}
        else if(events.includes('exit'))status('All crystals found! The exit is open.');
        else if(events.includes('bonus'))status('Golden lift crystal! +100 points.');
        else if(events.includes('gem'))status(game.name+' · '+game.remaining+' crystals left.');
        hud();render();requestAnimationFrame(frame);
    }
    hud();render();requestAnimationFrame(frame);
})();

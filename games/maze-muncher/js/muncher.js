(() => {
    'use strict';
    const E=window.MazeMuncher,$=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d');
    const S=40,W=E.COLS*S,H=E.ROWS*S;
    let game=E.createGame(undefined,{variant:'arcade',pace:'normal'}), modeShown='', statusShown='', best=0, last=0, sound=false,audio=null,touchStart=null;
    // Preserve the existing Garden/Normal high score; keep other modes separate.
    const storageKey=()=>game.variant==='garden'&&game.pace==='normal'
        ?'maze-muncher-best-v1':'maze-muncher-best-v2-'+game.variant+'-'+game.pace;
    function readBest(){try{best=Math.max(0,Number(localStorage.getItem(storageKey()))||0);}catch(_){best=0;}}
    readBest();
    const palettes=[
        {path:'#18372b',floor:'#224335',wall:'#32604a',highlight:'#59906a',shadow:'#204434',dot:'#91bb74'},
        {path:'#222a46',floor:'#303753',wall:'#424b78',highlight:'#6c79b1',shadow:'#303859',dot:'#b1b4e4'},
        {path:'#363124',floor:'#423c2c',wall:'#695a3a',highlight:'#a6935f',shadow:'#514833',dot:'#d6be72'},
        {path:'#342e41',floor:'#40354a',wall:'#67485f',highlight:'#a86d88',shadow:'#51384a',dot:'#d99cb1'}
    ];
    const arcadePalettes=[
        {path:'#070a15',wall:'#211b42',edge:'#a290fc',shadow:'#4d3d84'},
        {path:'#061416',wall:'#123a3c',edge:'#6ee6ce',shadow:'#266567'},
        {path:'#150b16',wall:'#44223a',edge:'#ff95af',shadow:'#873959'},
        {path:'#101508',wall:'#303b19',edge:'#c7ef77',shadow:'#586c32'}
    ];
    let boardCache=null,boardGrid=null;
    const fmt=n=>String(Math.max(0,Math.floor(n))).padStart(6,'0');
    function circle(c,x,y,r,fill,stroke,lineWidth=1){
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke();}
    }
    function ellipse(c,x,y,rx,ry,fill,stroke,lineWidth=1){
        c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke();}
    }
    function round(c,x,y,w,h,r,fill,stroke,lineWidth=1){
        c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke();}
    }
    function poly(c,points,fill,stroke,lineWidth=1){
        c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
        if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke();}
    }
    function star(c,x,y,r,inner,fill,stroke){
        const points=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,rad=i%2?inner:r;return[x+Math.cos(a)*rad,y+Math.sin(a)*rad]});
        poly(c,points,fill,stroke,1.4);
    }
    function leaf(c,x,y,size,rot,colour){
        c.save();c.translate(x,y);c.rotate(rot);ellipse(c,0,-size*.35,size*.35,size*.65,colour);c.restore();
    }
    function makeArcadeBoard(c){
        const pal=arcadePalettes[(game.level-1)%arcadePalettes.length];
        c.fillStyle=pal.path;c.fillRect(0,0,W,H);
        function r(x,y,w,h,colour){c.fillStyle=colour;c.fillRect(x,y,w,h);}
        for(let y=0;y<E.ROWS;y++)for(let x=0;x<E.COLS;x++){
            if(game.grid[y][x]===0)continue;
            const X=x*S,Y=y*S;r(X,Y,S,S,pal.wall);
            // Draw the maze's actual contours, not a copied tile or map.
            if(E.open(game.grid,x-1,y)){r(X,Y,3,S,pal.edge);r(X+3,Y,2,S,pal.shadow);}
            if(E.open(game.grid,x+1,y)){r(X+S-3,Y,3,S,pal.edge);r(X+S-5,Y,2,S,pal.shadow);}
            if(E.open(game.grid,x,y-1)){r(X,Y,S,3,pal.edge);r(X,Y+3,S,2,pal.shadow);}
            if(E.open(game.grid,x,y+1)){r(X,Y+S-3,S,3,pal.edge);r(X,Y+S-5,S,2,pal.shadow);}
        }
        c.strokeStyle=pal.edge;c.lineWidth=3;c.strokeRect(3,3,W-6,H-6);
    }
    // Hand-authored pixel sprites. Muncher has mint-coloured ears, cheeks and shoes.
    const pixelMuncher=[
        '..gg....gg..',
        '.glg....glg.',
        '..gggggggg..',
        '.gwwggwwggg.',
        '.gwbggwbggg.',
        'gggggggggggg',
        'ggpgyygypggg',
        '.ggyyyyyygg.',
        '.gggyyygggg.',
        '..gggggggg..',
        '.oo......oo.',
        '.oo......oo.'
    ];
    const pixelBeetle=[
        '.....a......',
        '.....a......',
        '...aaaaaa...',
        '..ahhhhhha..',
        '.ahwhwhwhha.',
        'aalhlhlhlaaa',
        '..aaaaaaad..',
        'a.aaaddaad.a',
        '.aaadddaaaa.',
        'a..aaaaaa..a',
        '..aa....aa..',
        '.aa......aa.'
    ];
    function pixels(rows,palette,x,y,scale=3){
        const X=Math.round(x-rows[0].length*scale/2),Y=Math.round(y-rows.length*scale/2);
        rows.forEach((row,i)=>[...row].forEach((ch,j)=>{
            if(palette[ch]){ctx.fillStyle=palette[ch];ctx.fillRect(X+j*scale,Y+i*scale,scale,scale);}
        }));
    }
    function arcadeBerry(x,y){
        pixels(['..gg.','...g.','.oooo','oyooo','.ooo.','..o..'],
            {g:'#acec9d',o:'#ffbc69',y:'#fff1b9'},x,y,2);
    }
    function arcadeMint(x,y){
        pixels(['...m...','..mmm..','.mwmwm.','mmwwwmm','.mwmwm.','..mmm..','...m...'],
            {m:'#79e9ef',w:'#e8fffd'},x,y,3);
    }
    function arcadeSpark(x,y){
        pixels(['...y...','...y...','..yyy..','yywywyy','..yyy..','..y.y..','.y...y.'],
            {y:'#ffd65f',w:'#fff7ce'},x,y,3);
    }
    function arcadeMuncher(){
        const p=E.position(game.player),x=(p.x+.5)*S,y=(p.y+.5)*S;
        ctx.save();
        if(game.grace>0&&Math.floor(game.grace*9)%2===0)ctx.globalAlpha=.45;
        if(game.boost>0){ctx.strokeStyle='#ffe293';ctx.lineWidth=2;ctx.strokeRect(Math.round(x-18),Math.round(y-18),36,36);}
        pixels(pixelMuncher,{g:'#65e8ad',l:'#bbffe0',w:'#fffbe9',b:'#172a33',p:'#ff9fbe',y:'#b3f4b4',o:'#ffb56c'},x,y);
        ctx.restore();
    }
    function arcadeBeetle(e){
        const p=E.position(e),x=(p.x+.5)*S,y=(p.y+.5)*S;
        const colour=game.freeze>0?'#73d9ef':['#ff787f','#c5a4ff','#ffd06d','#67cdeb'][e.index];
        const shade=game.freeze>0?'#36799c':['#8c365a','#6e50a7','#9c653e','#275a99'][e.index];
        if(game.freeze>0){ctx.strokeStyle='#8af4fc';ctx.lineWidth=1;ctx.strokeRect(Math.round(x-19),Math.round(y-19),38,38);}
        pixels(pixelBeetle,{a:colour,d:shade,h:'#263047',w:'#faffec',l:'#7e8d99'},x,y);
    }
    function makeBoard(){
        boardGrid=game.grid;boardCache=document.createElement('canvas');boardCache.width=W;boardCache.height=H;
        const c=boardCache.getContext('2d');
        if(game.variant==='arcade'){makeArcadeBoard(c);return;}
        const pal=palettes[(game.level-1)%palettes.length];
        c.fillStyle=pal.path;c.fillRect(0,0,W,H);
        const rand=E.randomSeed(game.seed+game.level*491);
        for(let y=0;y<E.ROWS;y++)for(let x=0;x<E.COLS;x++){
            const X=x*S,Y=y*S;
            if(game.grid[y][x]===0){
                // Slightly patterned garden soil. No confusing pickup-like dots.
                c.fillStyle=(x+y)%2===0?pal.floor:pal.path;c.fillRect(X,Y,S,S);
                c.fillStyle='#ffffff07';c.fillRect(X+5,Y+5,8,2);c.fillRect(X+24,Y+27,7,2);
                continue;
            }
            // Raised, bevelled garden hedges connected to their neighbours.
            c.fillStyle=pal.shadow;c.fillRect(X,Y,S,S);
            round(c,X+2,Y+2,S-4,S-4,6,pal.wall);
            c.fillStyle=pal.highlight;c.globalAlpha=.6;
            c.fillRect(X+6,Y+5,S-12,2);c.fillRect(X+5,Y+6,2,S-12);
            c.globalAlpha=1;c.fillStyle='#00000018';c.fillRect(X+6,Y+S-6,S-12,2);
            if(rand()>.53){
                const lx=X+13+rand()*14,ly=Y+15+rand()*11;
                leaf(c,lx,ly,6,-.75,pal.highlight);leaf(c,lx+5,ly+1,5,.75,pal.dot);
            }
        }
    }
    function berry(x,y){
        ctx.save();ctx.translate(x,y);
        ellipse(ctx,0,7,10,4,'#0004');
        circle(ctx,-4,1,6.6,'#f7a45b','#ffe0a1',1);
        circle(ctx,4,1,6.6,'#ee7d57','#ffe0a1',1);
        circle(ctx,0,6,6.5,'#f3975c','#ffe0a1',.9);
        leaf(ctx,0,-7,7,-.65,'#91e88b');leaf(ctx,0,-7,6,.8,'#d0f69d');
        circle(ctx,-6,-1,1.6,'#fff6cc');ctx.restore();
    }
    function mint(x,y){
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
        round(ctx,-9,-9,18,18,4,'#75e5e3','#d7fff7',1.5);
        ctx.rotate(-Math.PI/4);ctx.strokeStyle='#245e65';ctx.lineWidth=2;
        for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(7,0);ctx.stroke();ctx.rotate(Math.PI/3);}
        ctx.restore();
    }
    function spark(x,y){circle(ctx,x,y,13,'#ffdc6c20');star(ctx,x,y,12,5,'#ffdf78','#fff6c9');}
    function gate(){
        const X=(game.exit.x+.5)*S,Y=(game.exit.y+.5)*S,open=game.berries===0;
        ctx.save();ctx.translate(X,Y);
        if(open)circle(ctx,0,0,20,'#a5ffac24');
        round(ctx,-13,-15,26,29,5,open?'#365e40':'#4a412d',open?'#b5f89d':'#d0b278',2);
        ctx.fillStyle=open?'#aafc9f':'#bb9a65';
        ctx.beginPath();ctx.moveTo(-8,12);ctx.lineTo(-8,-4);ctx.quadraticCurveTo(0,-14,8,-4);ctx.lineTo(8,12);ctx.closePath();ctx.fill();
        if(open){poly(ctx,[[-4,0],[4,0],[4,-4],[9,1],[4,6],[4,2],[-4,2]],'#285839');}
        else{round(ctx,-4,-1,8,8,1,'#554733','#e2c78f');ctx.strokeStyle='#564835';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,-1,3,Math.PI,0);ctx.stroke();}
        ctx.restore();
    }
    function muncher(){
        const p=E.position(game.player),x=(p.x+.5)*S,y=(p.y+.5)*S;
        ctx.save();ctx.translate(x,y);
        if(game.grace>0&&Math.floor(game.grace*9)%2===0)ctx.globalAlpha=.45;
        if(game.boost>0){
            ctx.strokeStyle='#fce183';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.stroke();
        }
        const dir=E.DIRECTIONS[game.player.dir]||{x:0,y:0};
        ellipse(ctx,0,13,13,4,'#0005');
        // Two tiny shoes and ears give Muncher a distinct creature silhouette.
        ellipse(ctx,-7,11,5.5,4,'#ffcb79','#654d37',1);
        ellipse(ctx,7,11,5.5,4,'#ffcb79','#654d37',1);
        ellipse(ctx,-10,-10,5,7,'#46c798','#c1ffe1',1.5);
        ellipse(ctx,10,-10,5,7,'#46c798','#c1ffe1',1.5);
        round(ctx,-13,-12,26,25,11,'#56d2a3','#c9fbea',1.5);
        ellipse(ctx,0,5,10,7,'#9aedd0');
        const ex=dir.x*2,ey=dir.y*1.7;
        ellipse(ctx,-4.5+ex,-3+ey,4,5.2,'#fafbeb');
        ellipse(ctx,4.5+ex,-3+ey,4,5.2,'#fafbeb');
        circle(ctx,-4+ex+dir.x,-2.7+ey+dir.y,2,'#1a3935');
        circle(ctx,4.5+ex+dir.x,-2.7+ey+dir.y,2,'#1a3935');
        circle(ctx,-9,3,2.2,'#ffa9a9');circle(ctx,9,3,2.2,'#ffa9a9');
        ctx.strokeStyle='#28715e';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(0,3,4,.1,Math.PI-.1);ctx.stroke();
        ctx.restore();
    }
    function beetle(e){
        const p=E.position(e),x=(p.x+.5)*S,y=(p.y+.5)*S;
        const colour=['#ea907d','#a6a4ec','#f3c06e','#70bddd'][e.index],rim=['#ffccc0','#e8d8ff','#ffe7b5','#cbf5ff'][e.index];
        ctx.save();ctx.translate(x,y);
        if(game.freeze>0)circle(ctx,0,0,17,'#89eaff28','#8beaff',1.4);
        // Six little articulated legs, rounded shell and winding-key antenna.
        ctx.strokeStyle='#1c2833';ctx.lineWidth=3;ctx.lineCap='round';
        for(let i=-1;i<=1;i++){
            const yy=i*6,k=(Math.floor(game.elapsed*12)+i)%2===0?2:-2;
            ctx.beginPath();ctx.moveTo(-8,yy);ctx.lineTo(-14,yy+k);ctx.lineTo(-16,yy+3+k);ctx.stroke();
            ctx.beginPath();ctx.moveTo(8,yy);ctx.lineTo(14,yy-k);ctx.lineTo(16,yy+3-k);ctx.stroke();
        }
        ellipse(ctx,0,0,11.5,13,game.freeze>0?'#7ac9e8':colour,game.freeze>0?'#e5ffff':rim,1.6);
        ctx.strokeStyle='#374251';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(0,11);ctx.stroke();
        circle(ctx,-4.8,5,2.5,'#374251');circle(ctx,4.8,5,2.5,'#374251');
        round(ctx,-8.5,-10,17,10,4,'#273a42','#fff3da',.8);
        const d=E.DIRECTIONS[e.dir]||{x:0,y:0};
        circle(ctx,-4+d.x,-5+d.y,2,game.freeze>0?'#c6f9ff':'#fff2bf');
        circle(ctx,4+d.x,-5+d.y,2,game.freeze>0?'#c6f9ff':'#fff2bf');
        ctx.strokeStyle='#283941';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(0,-16);ctx.stroke();
        circle(ctx,0,-16,2.5,rim);ctx.restore();
    }
    function render(){
        if(boardGrid!==game.grid)makeBoard();
        ctx.drawImage(boardCache,0,0);
        gate();
        const classic=game.variant==='arcade';
        for(const [k,type] of game.items){
            const p=E.pos(k),x=(p.x+.5)*S,y=(p.y+.5)*S;
            if(type==='berry')(classic?arcadeBerry:berry)(x,y);else if(type==='mint')(classic?arcadeMint:mint)(x,y);else (classic?arcadeSpark:spark)(x,y);
        }
        game.enemies.forEach(classic?arcadeBeetle:beetle);(classic?arcadeMuncher:muncher)();
    }
    function status(t){if(t!==statusShown){statusShown=t;$('status').textContent=t;}}
    function overlay(title,text,button,options=false){$('message-title').textContent=title;$('message-text').textContent=text;$('primary').textContent=button;$('options').hidden=!options;}
    function updateHud(){
        if(game.score>best){best=game.score;try{localStorage.setItem(storageKey(),String(best));}catch(_){}}
        $('cabinet').classList.toggle('arcade',game.variant==='arcade');
        $('berry-points').textContent=game.berryPoints;
        $('score').textContent=fmt(game.score);$('best').textContent=fmt(best);$('level').textContent=game.level;
        $('berries').textContent=game.berries+' / '+game.totalBerries;
        $('lives').textContent='♥'.repeat(game.lives)+'♡'.repeat(3-game.lives);$('lives').setAttribute('aria-label',game.lives+' hearts');
        $('freeze-value').textContent=Math.ceil(game.freeze)+'s';$('boost-value').textContent=Math.ceil(game.boost)+'s';
        $('freeze-bar').style.width=(game.freeze/E.FREEZE_TIME*100)+'%';$('boost-bar').style.width=(game.boost/E.BOOST_TIME*100)+'%';
        if(modeShown!==game.mode){
            modeShown=game.mode;const playing=game.mode==='playing',paused=game.mode==='paused';
            $('pause').textContent=paused?'Resume':'Pause';$('pause').disabled=!playing&&!paused;$('restart').disabled=game.mode==='ready';
            $('overlay').hidden=playing;
            $('options').hidden=game.mode!=='ready'&&game.mode!=='over';
            if(game.mode==='ready'){overlay('MAZE MUNCHER','Follow the trails of berries, dodge the beetle bots and unlock the gate.','Start game',true);status('Ready — choose the game style and pace.');}
            else if(playing){status(game.garden+' · '+(game.berries?'Collect every berry.':'The gate is open!'));}
            else if(paused){overlay('GAME PAUSED','Muncher is taking a little break.','Resume');status('Paused — press P or Resume.');}
            else if(game.mode==='cleared'){overlay('GARDEN COMPLETE!','All berries found! Bonus: '+game.bonus+' points. A new garden awaits.','Next garden');status('Garden '+game.level+' completed.');}
            else if(game.mode==='over'){overlay('GAME OVER','Score: '+game.score.toLocaleString('en-GB')+' · Garden '+game.level,'Play again',true);status('Game over — press Enter or Play again.');}
        }
    }
    function wakeAudio(){if(!sound)return;try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){}}
    function beep(type){
        if(!sound)return;
        const f={berry:[480,720,.065],mint:[680,1040,.14],spark:[420,880,.17],exit:[520,960,.19],hit:[180,80,.24],start:[300,570,.12],clear:[540,1080,.23],over:[230,90,.3]}[type];
        if(!f)return;try{if(!audio)wakeAudio();if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
            o.type=game.variant==='arcade'?'square':type==='hit'?'triangle':'sine';o.frequency.setValueAtTime(f[0],now);o.frequency.exponentialRampToValueAtTime(f[1],now+f[2]);
            g.gain.setValueAtTime(game.variant==='arcade'?.025:.07,now);g.gain.exponentialRampToValueAtTime(.001,now+f[2]);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+f[2]+.02);
        }catch(_){}
    }
    function chosen(){return{variant:$('variant').value,pace:$('pace').value};}
    function restart(options={variant:game.variant,pace:game.pace}){game=E.createGame(undefined,options);readBest();E.start(game);canvas.focus({preventScroll:true});updateHud();}
    function primary(){wakeAudio();if(game.mode==='ready'||game.mode==='over')restart(chosen());else if(game.mode==='paused')E.pause(game);else E.start(game);canvas.focus({preventScroll:true});updateHud();}
    function pause(){if(E.pause(game)){updateHud();if(game.mode==='playing')canvas.focus({preventScroll:true});}}
    const keymap={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyZ:'left',KeyX:'right'};
    function direct(dir){wakeAudio();E.setDirection(game,dir);}
    window.addEventListener('keydown',ev=>{
        if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.tagName==='SELECT')return;
        if(keymap[ev.code]&&game.mode==='playing'){ev.preventDefault();direct(keymap[ev.code]);}
        else if(!ev.repeat&&(ev.code==='KeyP'||ev.code==='Escape')){ev.preventDefault();pause();}
        else if(!ev.repeat&&(ev.code==='Enter'||ev.code==='Space')&&game.mode!=='playing'&&ev.target.tagName!=='BUTTON'&&ev.target.tagName!=='A'){ev.preventDefault();primary();}
    });
    for(const b of document.querySelectorAll('[data-dir]')){
        b.addEventListener('pointerdown',ev=>{ev.preventDefault();direct(b.dataset.dir);b.classList.add('active');});
        b.addEventListener('pointerup',()=>b.classList.remove('active'));
        b.addEventListener('pointerleave',()=>b.classList.remove('active'));
        b.addEventListener('pointercancel',()=>b.classList.remove('active'));
        b.addEventListener('click',()=>direct(b.dataset.dir));
    }
    canvas.addEventListener('pointerdown',ev=>{if(game.mode!=='playing'||ev.button!==0)return;ev.preventDefault();touchStart={x:ev.clientX,y:ev.clientY,id:ev.pointerId};try{canvas.setPointerCapture(ev.pointerId);}catch(_){}});
    canvas.addEventListener('pointermove',ev=>{
        if(!touchStart||ev.pointerId!==touchStart.id)return;
        const dx=ev.clientX-touchStart.x,dy=ev.clientY-touchStart.y;
        if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;
        direct(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');touchStart={x:ev.clientX,y:ev.clientY,id:ev.pointerId};
    });
    canvas.addEventListener('pointerup',()=>{touchStart=null;});
    canvas.addEventListener('pointercancel',()=>{touchStart=null;});
    function autoPause(){touchStart=null;if(game.mode==='playing')pause();}
    window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
    $('primary').addEventListener('click',primary);$('pause').addEventListener('click',pause);
    for(const id of ['variant','pace'])$(id).addEventListener('change',()=>{if(game.mode==='ready'){game=E.createGame(game.seed,chosen());readBest();updateHud();}});
    $('restart').addEventListener('click',()=>{if(game.mode!=='playing'||window.confirm('Start a new garden game?'))restart();});
    $('sound').addEventListener('click',()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent='Sound: '+(sound?'on':'off');wakeAudio();if(sound)beep('start');});
    const full=$('fullscreen'),cabinet=$('cabinet');
    if(!cabinet.requestFullscreen)full.hidden=true;
    full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await cabinet.requestFullscreen();}catch(_){status('Full screen is not available in this browser.');}});
    document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
    function frame(now){
        const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
        E.advance(game,dt);
        const events=E.drainEvents(game);
        for(const type of new Set(events))beep(type);
        if(game.mode==='playing'){
            if(events.includes('hit'))status('A beetle caught Muncher! '+game.lives+' hearts left.');
            else if(events.includes('exit'))status('The gate is open — find the green gate!');
            else if(events.includes('mint'))status('Mint power! Beetles are frozen for six seconds.');
            else if(events.includes('spark'))status('Spark power! Muncher is faster for five seconds.');
            else if(events.includes('berry'))status(game.berries?game.garden+' · '+game.berries+' berries left.':'The gate is open — find the green gate!');
        }
        updateHud();render();requestAnimationFrame(frame);
    }
    updateHud();render();requestAnimationFrame(frame);
})();

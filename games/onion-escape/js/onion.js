/* Original 8-bit garden sprites, renderer, audio and browser controls. */
(function () {
    'use strict';
    const E = window.OnionEscape, s = E.createGame();
    const $ = id => document.getElementById(id);
    const canvas = $('field'), ctx = canvas.getContext('2d');
    const T = 40, W = canvas.width;
    const sprites = {
        onion: [
            '.......gg.......',
            '......ggg.......',
            '.......gl..g....',
            '.....ggglgg.....',
            '......glg.......',
            '.....ssssss.....',
            '...ssooooyys....',
            '..soooyyyooys...',
            '.sooyywwyyyoys..',
            '.soyowwwyoyoys..',
            '.soyokywkoyoys..',
            '.soyoyyyyoyoys..',
            '..sooykkyoyys...',
            '...ssoooooys....',
            '.....ssssss.....',
            '.....s...s......'
        ],
        rabbit: [
            '....ww...ww.....',
            '....wp...pw.....',
            '....wp...pw.....',
            '....ww...ww.....',
            '.....wwwww......',
            '....wwkwkw......',
            '....wwwwpww.....',
            '..wwwwwwwwww....',
            '.wwwwwwwwwww....',
            '.wwwwwwwwww.....',
            '..wwwwwwwww.....',
            '...ww...ww......'
        ],
        snail: [
            '................',
            '................',
            '......bbb.......',
            '....bbpppbb.....',
            '...bppbbppb.....',
            '...bpbppbpb..g.g',
            '...bpbppbpb..gkg',
            '...bppbbppb.gggg',
            '..ggbbppbbgggggg',
            '.gggggggggggggg.',
            '..gggggggggggg..',
            '................'
        ],
        cart: [
            '................',
            '................',
            '.bbbbbbbbbbb....',
            '.bybybybybyb....',
            '.bybybybybybgggg',
            '.bybybybybybg..g',
            '.bbbbbbbbbbb....',
            '...kkkk..kkkk...',
            '...kwwk..kwwk...',
            '...kkkk..kkkk...',
            '................'
        ],
        cat: [
            '..........o..o..',
            '.oo.......oyyo..',
            '.ob.......oyyo..',
            '.ob......oyyyyo.',
            '.oo.....oykykyo.',
            '..oo..ooyyyyyyo.',
            '...ooooyoyypyo..',
            '...ooyyyyyyyoo..',
            '...oysyoyyoyo...',
            '....oooooooo....',
            '....oo..oo......',
            '....ss..ss......'
        ],
        farmer: [
            '.....yyyyy......',
            '....yyyyyyy.....',
            '..sssssssssss...',
            '...yyyyyyyyy....',
            '....yfkykf......',
            '....fffffff.....',
            '....ffsssff.....',
            '...aafffffaa....',
            '..faaadddaaaf...',
            '..faadddddaaf...',
            '..faadddddaaf...',
            '....ddyddd......',
            '....dddddd......',
            '....dd..dd......',
            '....dd..dd......',
            '...kkk..kkk.....'
        ],
        chicken: [
            '..........rr....',
            '.........rww....',
            '.........wwkwy..',
            '........wwwwyr..',
            '..ww...wwwww....',
            '..www.wwwwww....',
            '...wwwwcwccc....',
            '...wwwccccww....',
            '....wwwwwww.....',
            '.....wwwww......',
            '.....y..y.......',
            '....yy.yy.......'
        ],
        seed: [
            '......kk....',
            '.....kyk....',
            '....kyyk....',
            '...kyyykk...',
            '..kywyyyk...',
            '..kywyyyyk..',
            '.kyyyyyyyk..',
            '.kyyyyoyyk..',
            '.kyyyyoyyk..',
            '..kyyyyok...',
            '...kkkkk....',
            '............'
        ]
    };
    const palette = { g:'#478c43',l:'#93d35a',s:'#a5673d',o:'#df9950',y:'#ffda69',
        w:'#fff6d8',k:'#27231f',p:'#d48aab',b:'#8b5539',f:'#ffc38f',
        a:'#b86a3e',d:'#5796cf',r:'#e76b50',c:'#d9cdbc' };
    const THEMES = {
        vegetable: { grass:['#315638','#365d3c'], fleck:'#527d46', leaf:'#729a51',
            hedge:'#244829', hedgeTop:'#38643c', hedgeLeaf:'#51894a', soil:'#704d39',
            animal:'#59743e', wet:'#715139', track:'#765843', speck:'#987154',
            edge:'#252f24', flower:'#e8bc62', blossom:'#d9a2c3', spawn:'#466e40' },
        cottage: { grass:['#234f58','#295e60'], fleck:'#498779', leaf:'#79a7a1',
            hedge:'#203f4e', hedgeTop:'#305d68', hedgeLeaf:'#74ac9e', soil:'#615c72',
            animal:'#4c6d69', wet:'#545271', track:'#625b72', speck:'#87899c',
            edge:'#243940', flower:'#f2b4e9', blossom:'#e49dca', spawn:'#397d80' },
        farm: { grass:['#786538','#806e39'], fleck:'#ad9a50', leaf:'#b7a654',
            hedge:'#504628', hedgeTop:'#7b6738', hedgeLeaf:'#a08c4a', soil:'#80503e',
            animal:'#786d41', wet:'#765143', track:'#825e49', speck:'#b18b61',
            edge:'#483d28', flower:'#ffa86d', blossom:'#fff0aa', spawn:'#948344' },
        moonlight: { grass:['#273b62','#304569'], fleck:'#56678a', leaf:'#8591be',
            hedge:'#202d51', hedgeTop:'#35466d', hedgeLeaf:'#697ba4', soil:'#4d4566',
            animal:'#474a68', wet:'#3b5073', track:'#574663', speck:'#7d7394',
            edge:'#242b47', flower:'#c6c8ff', blossom:'#a9d5f6', spawn:'#4c6095' }
    };
    function rect(x,y,w,h,c,context=ctx) {
        context.fillStyle=c;
        context.fillRect(Math.round(x),Math.round(y),Math.round(x+w)-Math.round(x),Math.round(y+h)-Math.round(y));
    }
    function spriteWidth(name) { return Math.max(...sprites[name].map(row=>row.length)); }
    function sprite(name,x,y,scale=2,flip=false,context=ctx) {
        const rows=sprites[name], width=spriteWidth(name);
        rows.forEach((row,j)=>[...row].forEach((c,i)=>{
            if(c!=='.')rect(x+(flip?width-1-i:i)*scale,y+j*scale,scale,scale,palette[c],context);
        }));
    }
    function label(str,x,y,color='#e8dfac',size=10,align='center') {
        ctx.fillStyle=color;ctx.font='bold '+size+'px monospace';ctx.textAlign=align;
        ctx.textBaseline='middle';ctx.fillText(str,x,y);
    }
    function leaf(x,y,c) {
        rect(x+3,y,3,5,c);rect(x,y+3,9,4,c);rect(x+3,y+5,3,4,c);
    }
    function flower(x,y,color) {
        rect(x+3,y+5,2,6,'#8ecb63');rect(x+1,y+1,6,6,color);
        rect(x+3,y+3,2,2,'#ffdf79');
    }
    function garden() {
        const layout=E.gardenFor(s.level), theme=THEMES[layout.theme];
        for(let row=0;row<E.ROWS;row++) {
            const y=row*T, lane=layout.lanes.find(l=>l.row===row);
            const base=row===0?theme.hedge:row===layout.sprinkler.row?theme.wet:
                lane?.type==='cart'||lane?.type==='farmer'?theme.soil:
                lane?.type==='snail'?theme.track:lane?theme.animal:theme.grass[0];
            rect(0,y,W,T,base);
            if(row===0){
                for(let col=0;col<E.COLS;col++){
                    if(col===s.gate)continue;
                    const x=col*T;
                    rect(x,y+4,T,30,theme.hedge);rect(x+2,y+6,T-4,22,theme.hedgeTop);
                    for(let j=0;j<4;j++)leaf(x+3+j*9,y+9+(j%2)*6,theme.hedgeLeaf);
                }
                const x=s.gate*T, open=E.countSeeds(s)===3;
                rect(x,y,T,T,open?'#466c42':'#594633');
                rect(x+2,y+3,4,34,open?'#c1fa93':'#e1bc69');
                rect(x+34,y+3,4,34,open?'#c1fa93':'#e1bc69');
                if(!open){
                    for(let j=0;j<4;j++)rect(x+6+j*8,y+8,4,25,'#b48a4d');
                    rect(x+6,y+14,28,4,'#f0c96b');
                    // A visible padlock, not just a colour change.
                    rect(x+15,y+19,10,9,'#fff0a0');rect(x+17,y+15,6,5,'#fff0a0');
                    rect(x+19,y+17,2,3,'#483824');rect(x+19,y+22,2,4,'#483824');
                }else{
                    rect(x+17,y+13,6,20,'#d6ff9d');rect(x+12,y+13,16,5,'#d6ff9d');
                    rect(x+15,y+9,10,4,'#d6ff9d');rect(x+18,y+5,4,4,'#d6ff9d');
                }
                continue;
            }
            for(let col=0;col<E.COLS;col++){
                const x=col*T;
                if(row%2===1){
                    rect(x,y,T,T,theme.grass[(col+row)%2]);
                    for(let j=0;j<3;j++){
                        const dx=(col*17+j*13+row*7+s.level*3)%34,dy=3+(col*11+j*7)%27;
                        rect(x+dx,y+dy,3,2,theme.fleck);
                    }
                    if((col+row)%4===0)flower(x+8,y+9,row===9?theme.blossom:theme.flower);
                    if((col*3+row)%5===0)leaf(x+25,y+22,theme.leaf);
                    // Moonlight glints, flower beds and warm crop furrows give each scene character.
                    if(layout.theme==='moonlight'&&(col+2*row)%5===0)rect(x+26,y+8,2,2,'#deefff');
                    if(layout.theme==='farm'&&row!==9&&(col+row)%3===0){
                        rect(x+2,y+31,14,2,'#c2a459');rect(x+5,y+34,16,1,'#b49455');
                    }
                    if(layout.theme==='cottage'&&(col+row)%3===1){
                        rect(x+5,y+25,5,4,'#ba9ecf');rect(x+11,y+27,3,3,'#c8aed6');
                    }
                }else{
                    rect(x+5,y+6,8,2,theme.speck);rect(x+25,y+25,8,2,theme.speck);
                    rect(x+16,y+14,3,2,theme.edge);
                    if(lane?.type==='cart'||lane?.type==='farmer')rect(x+1,y+34,38,1,theme.edge);
                }
            }
            if(row%2===0){rect(0,y,W,2,theme.edge);rect(0,y+T-2,W,2,theme.edge);}
        }
        const gateX=s.gate*T+20, open=E.countSeeds(s)===3;
        rect(gateX-24,43,48,13,theme.hedge);
        label(open?'OPEN!':'LOCKED',gateX,50,open?'#d6ff9d':'#ffe3a0',9);
        const spawn=E.SPAWN*T;
        rect(spawn+3,363,34,34,theme.leaf);
        rect(spawn+5,365,30,30,theme.spawn);
    }
    function seed(p) {
        if(p.collected)return;
        const x=p.col*T+20,y=p.row*T+20, pulse=Math.floor(s.time*4+p.col)%2;
        // Dark medallion, contrasting golden outline, full-sized seed and sparkles.
        rect(x-15,y-12,30,24,'#493c22');rect(x-12,y-15,24,30,'#493c22');
        rect(x-13,y-10,26,20,'#c58f3d');rect(x-10,y-13,20,26,'#c58f3d');
        rect(x-10,y-10,20,20,'#745123');
        sprite('seed',x-15,y-15,2.5);
        const c=pulse?'#fff6bd':'#ffe179';
        rect(x+12,y-15,3,8,c);rect(x+10,y-12,7,3,c);
        rect(x-16,y+11,5,2,c);rect(x-14,y+9,2,6,c);
    }
    function sprinkler(p) {
        const x=p.col*T+20,y=p.row*T+20;
        if(p.state==='warning'){
            rect(x-18,y-17,36,34,'#9d813b');
            rect(x-18,y-17,36,2,'#eec861');rect(x-18,y+15,36,2,'#eec861');
        }
        if(p.state==='active'){
            rect(x-18,y-18,36,36,'#426d70');
            const phase=Math.floor(s.time*10);
            for(let j=0;j<9;j++){
                let a=(phase+j*3)%17,b=(j*7+phase*3)%31;
                rect(x-15+b,y-16+a*2,2,4,'#93d9e4');
            }
        }
        rect(x-5,y-4,10,8,'#382e27');rect(x-3,y-7,6,8,p.state==='warning'?'#fbe17f':'#b5b7a8');
        if(p.state==='active'){
            rect(x-12,y-12,4,4,'#b0eef0');rect(x+9,y-13,4,4,'#b0eef0');
            rect(x-15,y+9,4,4,'#b0eef0');rect(x+12,y+10,4,4,'#b0eef0');
        }
    }
    function draw() {
        garden();
        s.seeds.forEach(seed); E.sprinklers(s).forEach(sprinkler);
        for(const h of E.hazards(s)) {
            // Draw an extra copy on each edge so wrapped hazards never pop in.
            const scale=Math.min(h.width*T/spriteWidth(h.type),36/sprites[h.type].length);
            const width=spriteWidth(h.type)*scale;
            for(const shift of [-W,0,W]){
                const x=h.x*T-width/2+shift, y=h.row*T+(T-sprites[h.type].length*scale)/2;
                sprite(h.type,x,y,scale,h.direction<0);
            }
        }
        if(s.protection<=0 || Math.floor(s.time*15)%2===0){
            const x=s.col*T+4,y=s.row*T+3;
            rect(x+4,y+29,25,4,'#263e28');sprite('onion',x,y,2);
        }
    }

    let best=0, sound=true, audio=null;
    try{best=Math.max(0,Number(localStorage.getItem('onion-escape-best'))||0);}catch(_){}
    function beep(event){
        if(!sound)return;
        const tones={hop:[380,.045],seed:[850,.14],hit:[120,.22],win:[1100,.25],start:[530,.10]};
        if(!tones[event])return;
        try{
            const AC=window.AudioContext||window.webkitAudioContext;
            if(!AC)return;
            if(!audio)audio=new AC();
            if(audio.state==='suspended')audio.resume().catch(()=>{});
            const [freq,length]=tones[event],osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
            osc.type='square';osc.frequency.setValueAtTime(freq,t);
            osc.frequency.exponentialRampToValueAtTime(event==='hit'?65:freq*1.25,t+length);
            gain.gain.setValueAtTime(.04,t);gain.gain.exponentialRampToValueAtTime(.001,t+length);
            osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+length);
        }catch(_){}
    }
    function show(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=value;}
    function sync(){
        if(s.event){beep(s.event);s.event=null;}
        if(s.score>best){best=s.score;try{localStorage.setItem('onion-escape-best',best);}catch(_){}}
        show('score',String(s.score).padStart(5,'0'));show('best',String(best).padStart(5,'0'));
        show('lives',s.lives);show('seeds',E.countSeeds(s)+' / 3');
        show('level',String(s.level).padStart(2,'0'));show('status',s.message);
        show('garden-name',E.gardenFor(s.level).name);
        const remaining=3-E.countSeeds(s);
        show('objective',remaining===0?'Gate open! Head to the top':
            'Collect '+remaining+' golden seed'+(remaining===1?'':'s'));
        const objective=$('objective').parentElement;
        if(objective)objective.setAttribute('data-open',String(remaining===0));
        $('overlay').hidden=s.mode==='playing';
        $('pause').disabled=!['playing','paused'].includes(s.mode);
        show('pause',s.mode==='paused'?'Resume':'Pause');
        const options={
            ready:['GET READY','Escape the garden!','Collect the three glowing golden seeds to open the gate. Each garden has different cheeky obstacles!','Start game'],
            paused:['TAKE A BREAK','Paused','Your little onion is safe.','Resume'],
            cleared:['GARDEN COMPLETE','You escaped!','Brilliant! You earned 500 bonus points. Next: '+E.gardenFor(s.level+1).name+'.','Next garden'],
            gameover:['GAME OVER','Oh, little onion!','You scored '+s.score+' points. Try again and beat your best!','Play again']
        };
        if(options[s.mode]){
            const [label,title,detail,button]=options[s.mode];
            show('overlay-label',label);show('overlay-title',title);show('overlay-text',detail);show('primary',button);
        }
    }
    function primary(){
        if(s.mode==='cleared')E.nextLevel(s);
        else if(s.mode==='paused')E.togglePause(s);
        else if(s.mode==='ready'||s.mode==='gameover')E.start(s);
        sync();draw();
    }
    function pause(){E.togglePause(s);sync();}
    function move(dx,dy){E.move(s,dx,dy);sync();draw();}
    $('primary').addEventListener('click',primary);
    $('pause').addEventListener('click',pause);
    $('restart').addEventListener('click',()=>{E.start(s);sync();draw();});
    $('sound').addEventListener('click',()=>{
        sound=!sound;show('sound',sound?'Sound on':'Sound off');$('sound').setAttribute('aria-pressed',String(sound));
    });
    const keys={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
        ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
    window.addEventListener('keydown',event=>{
        if(event.altKey||event.ctrlKey||event.metaKey)return;
        if(keys[event.code]){event.preventDefault();if(!event.repeat)move(...keys[event.code]);}
        else if(event.code==='KeyP'){event.preventDefault();if(!event.repeat)pause();}
    });
    const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
    for(const [id,d] of Object.entries(dirs)) {
        // Standard buttons activate on mouse, touch, Enter or Space.
        $(id).addEventListener('click',()=>move(...d));
    }
    window.addEventListener('blur',()=>{if(s.mode==='playing')pause();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.mode==='playing')pause();});
    let last=null;
    function frame(now){
        if(last!==null)E.step(s,Math.min(.12,(now-last)/1000));
        last=now;sync();draw();requestAnimationFrame(frame);
    }
    // No sound until the first user interaction.
    const icon=$('seed-icon'), iconCtx=icon.getContext('2d');
    sprite('seed',0,0,2,false,iconCtx);
    s.event=null;sync();draw();requestAnimationFrame(frame);
})();

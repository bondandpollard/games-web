/* Original 8-bit garden sprites, renderer, audio and browser controls. */
(function () {
    'use strict';
    const E = window.OnionEscape, s = E.createGame();
    const $ = id => document.getElementById(id);
    const canvas = $('field'), ctx = canvas.getContext('2d');
    const T = 40, W = canvas.width, H = canvas.height;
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
        ]
    };
    const palette = { g:'#478c43',l:'#93d35a',s:'#a5673d',o:'#df9950',y:'#ffda87',
        w:'#fff6d8',k:'#202921',p:'#d48aab',b:'#8b5539' };
    function rect(x,y,w,h,c) {
        ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    }
    function sprite(name,x,y,scale=2,flip=false) {
        const rows=sprites[name];
        const width=rows[0].length;
        rows.forEach((row,j)=>[...row].forEach((c,i)=>{
            if(c!=='.')rect(x+(flip?width-1-i:i)*scale,y+j*scale,scale,scale,palette[c]);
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
        for(let row=0;row<E.ROWS;row++) {
            const y=row*T;
            let base=row===0?'#263c25':row===8?'#704d39':row===6?'#59743e':
                row===4?'#715139':row===2?'#765843':'#315638';
            rect(0,y,W,T,base);
            if(row===0){
                for(let col=0;col<E.COLS;col++){
                    if(col===E.GATE)continue;
                    let x=col*T;rect(x,y+4,T,30,'#244829');rect(x+2,y+6,T-4,22,'#38643c');
                    for(let j=0;j<4;j++)leaf(x+3+j*9,y+9+(j%2)*6,'#51894a');
                }
                const x=E.GATE*T, open=E.countSeeds(s)===3;
                rect(x,y,T,T,open?'#bca470':'#70523c');
                rect(x+2,y+3,4,34,'#e1bc69');rect(x+34,y+3,4,34,'#e1bc69');
                if(!open){for(let j=0;j<4;j++)rect(x+6+j*8,y+8,4,25,'#b48a4d');
                    rect(x+6,y+14,28,4,'#f0c96b');rect(x+17,y+19,7,8,'#f7d677');
                    rect(x+19,y+22,3,4,'#403427');
                }else{rect(x+12,y+15,16,4,'#fff0b0');rect(x+18,y+9,4,16,'#fff0b0');}
                continue;
            }
            for(let col=0;col<E.COLS;col++){
                const x=col*T;
                if(row%2===1){
                    rect(x,y,T,T,(col+row)%2?'#365d3c':'#315638');
                    for(let j=0;j<3;j++){
                        const dx=(col*17+j*13+row*7)%34,dy=3+(col*11+j*7)%27;
                        rect(x+dx,y+dy,3,2,'#527d46');
                    }
                    if((col+row)%4===0)flower(x+8,y+9,row===9?'#d9a2c3':'#e8bc62');
                    if((col*3+row)%5===0)leaf(x+25,y+22,'#729a51');
                }else{
                    rect(x+5,y+6,8,2,row===6?'#809b58':'#987154');
                    rect(x+25,y+25,8,2,row===6?'#809b58':'#987154');
                    rect(x+16,y+14,3,2,row===6?'#4c6438':'#513e30');
                }
            }
            if(row%2===0){rect(0,y,W,2,'#252f24');rect(0,y+T-2,W,2,'#252f24');}
        }
        // Garden labels mark safe and hazardous strips without covering the play field.
        label('ESCAPE',E.GATE*T+20,51,'#f4df9a',10);
        const spawn=E.GATE*T;
        rect(spawn+3,363,34,34,'#72974e');
        rect(spawn+5,365,30,30,'#466e40');
    }
    function seed(p) {
        if(p.collected)return;
        const x=p.col*T+20,y=p.row*T+20;
        rect(x-10,y-2,20,4,'#bc823c');rect(x-7,y-6,14,12,'#e8b44a');
        rect(x-3,y-10,6,20,'#e8b44a');rect(x-5,y-5,10,10,'#ffdc79');
        rect(x-3,y-2,6,4,'#fff2b1');
        const flicker=Math.floor(s.time*4+p.col)%2;
        if(flicker){rect(x+10,y-11,3,3,'#fff2b1');rect(x-12,y+8,2,2,'#fff2b1');}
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
            const scale=h.type==='cart'?3.5:h.type==='snail'?2.5:2;
            const width=sprites[h.type][0].length*scale;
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
        $('overlay').hidden=s.mode==='playing';
        $('pause').disabled=!['playing','paused'].includes(s.mode);
        show('pause',s.mode==='paused'?'Resume':'Pause');
        const options={
            ready:['GET READY','Escape the garden!','Collect three golden seeds and make it to the garden gate. Watch out for carts, rabbits, sprinklers and snails!','Start game'],
            paused:['TAKE A BREAK','Paused','Your little onion is safe.','Resume'],
            cleared:['GARDEN COMPLETE','You escaped!','Brilliant! You earned 500 bonus points. The next garden is a little faster.','Next garden'],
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
    s.event=null;sync();draw();requestAnimationFrame(frame);
})();

/* Original pixel renderer, input and browser integration. MIT licence. */
'use strict';
(()=>{
const E=TurboCircuit, canvas=document.getElementById('race'), g=canvas.getContext('2d');
const $=id=>document.getElementById(id), overlay=$('overlay'), action=$('action');
const W=320,H=256,horizon=106,base=246;
const themes=[
 {sky:'#00c8dc',grass:['#00a400','#00c800'],mount:'#006d2c',mount2:'#004c18',sun:'#ffff00',road:'#161616',edge:['#ff3030','#ffffff']},
 {sky:'#080c36',grass:['#101c32','#172548'],mount:'#171939',mount2:'#282b55',sun:'#f4e9a0',road:'#14131c',edge:['#8080ff','#ffffff']},
 {sky:'#42bddd',grass:['#cbd9e3','#ffffff'],mount:'#596a85',mount2:'#f8fcff',sun:'#ffff80',road:'#303744',edge:['#fc4b43','#fff']},
 {sky:'#00c8dc',grass:['#bc8314','#e4b32a'],mount:'#a26510',mount2:'#f7d656',sun:'#ffff00',road:'#201c16',edge:['#fff','#ff5330']},
 {sky:'#00b8dc',grass:['#00a0e8','#0066bb'],mount:'#087b50',mount2:'#05633d',sun:'#ffff00',road:'#161a20',edge:['#fff','#ff4040']}
];
let s=E.createRace(), paused=false, keys=new Set(), pointers=new Map(), sound=false, audio=null, engineAudio=null, last=0, accumulator=0, lastStatus='', high=[];
try{high=JSON.parse(localStorage.getItem('turbo-circuit-scores')||'[]');if(!Array.isArray(high))high=[];}catch{high=[];}
function scores(){ $('scores').replaceChildren(...Array.from({length:5},(_,i)=>{let li=document.createElement('li');li.textContent=String(high[i]||0).padStart(6,'0');return li;})); }
function save(){high=E.recordScore(high,s.score);try{localStorage.setItem('turbo-circuit-scores',JSON.stringify(high));}catch{}scores();}
function rectangle(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();}
function text(t,x,y,c='#fff',size=9,align='left'){g.font=`bold ${size}px monospace`;g.textAlign=align;g.textBaseline='top';g.fillStyle=c;g.fillText(t,Math.round(x),Math.round(y));}
function scenery(t){
 rectangle(0,0,W,H,t.sky);g.fillStyle=t.sun;g.beginPath();g.arc(29,66,s.stage===3?17:12,0,Math.PI*2);g.fill();
 if(s.stage===1){for(let i=0;i<65;i++)rectangle((i*73+19)%W,40+(i*31)%60,1,1,i%3?'#e7eeff':'#90a6d1');}
 else if(s.stage===3){for(let i=0;i<4;i++){const x=65+i*75, h=19+(i*17)%27;poly([[x-h,106],[x,106-h],[x+h,106]],t.mount2);poly([[x,106-h],[x+h,106],[x,106]],t.mount);}}
 else {for(let i=0;i<8;i++){const x=i*46-15,h=12+(i*19)%27;poly([[x-23,106],[x,106-h],[x+42,106]],t.mount);poly([[x,106-h],[x+42,106],[x+9,106]],t.mount2);if(s.stage===2)poly([[x-8,106-h+10],[x,106-h],[x+15,106-h+10],[x+4,106-h+6]],'#fff');}
 for(let i=0;i<3;i++){const x=75+i*90,y=56+(i%2)*15;rectangle(x,y,32,4,'#f3fcff');rectangle(x+8,y-4,13,4,'#f3fcff');}}
}
// Each scanline is projected onto the road independently. World-space bands
// move towards the player; traffic uses exactly the same projection.
function roadCentre(p){return 160-s.x*34*p;}
function halfWidth(p){return 3+144*p;}
function project(d){return 1/(1+Math.max(-14,d)/45);}
function road(t){for(let y=horizon;y<H;y++){let p=(y-horizon)/(base-horizon);p=Math.max(.008,p);const d=45*(1/p-1),stripe=Math.floor((s.distance+d)/13),c=roadCentre(p),w=halfWidth(p);rectangle(0,y,W,1,t.grass[(stripe%2+2)%2]);if(s.stage===4){rectangle(0,y,Math.max(1,c-w-12*p),1,stripe%2?'#0066bb':'#0099e7');rectangle(c+w,y,W-c-w,1,stripe%2?'#007d20':'#00b52a');}rectangle(c-w-5*p,y,2*w+10*p,1,t.edge[(stripe%2+2)%2]);rectangle(c-w,y,2*w,1,t.road);if((stripe%3+3)%3===0){for(const lane of [-1/3,1/3])rectangle(c+lane*w-p*1.6,y,3.2*p,1,'#fff');}}}
const colours=['#ffde18','#13e4ff','#ff4141','#e9e9ff','#e67cff','#38f768'];
function car(x,y,scale,colour,player=false){const w=18*scale,h=15*scale;rectangle(x-w*.58,y-h*.4,w*.22,h*.43,'#06080e');rectangle(x+w*.36,y-h*.4,w*.22,h*.43,'#06080e');poly([[x-w*.5,y],[x-w*.52,y-h*.45],[x-w*.32,y-h*.92],[x+w*.32,y-h*.92],[x+w*.52,y-h*.45],[x+w*.5,y]],colour);rectangle(x-w*.26,y-h*.82,w*.52,h*.25,'#183050');rectangle(x-w*.45,y-h*.31,w*.19,h*.13,'#fff6aa');rectangle(x+w*.26,y-h*.31,w*.19,h*.13,'#fff6aa');rectangle(x-w*.35,y-h*.06,w*.7,h*.08,'#111');if(player)rectangle(x-2*scale,y-h*.9,4*scale,h*.42,'#fff');}
function draw(){
 const t=themes[s.stage];scenery(t);road(t);
 const traffic=E.relativeTraffic(s);
 const visible=traffic.filter(v=>v.gap>=-14&&v.gap<900).sort((a,b)=>b.gap-a.gap);
 function drawRival(v){
   const p=project(v.gap),c=v.car;
   car(roadCentre(p)+c.x*halfWidth(p),horizon+p*(base-horizon)-5*p,Math.max(.13,p*2.3),colours[c.colour]);
 }
 // Traffic behind the player grows into view from the bottom of the screen.
 visible.filter(v=>!v.rear).forEach(drawRival);
 if(!s.collision||Math.floor(s.collision*15)%2===0)car(roadCentre(1)+s.x*halfWidth(1),base-4,2.2,'#ff3030',true);
 visible.filter(v=>v.rear).forEach(drawRival);
 const rear=traffic.filter(v=>v.approachingFromBehind);
 // A small lane-specific amber marker gives the player notice of a closing car
 // before its body enters the bottom edge of the playfield.
 for(const v of rear){
   const x=roadCentre(1)+v.car.x*halfWidth(1);
   rectangle(x-4,H-5,8,3,'#ffb334');rectangle(x-2,H-8,4,3,'#fff0a0');
 }
 rectangle(0,0,W,39,'#080b16');
 const vals=[['SCORE',String(s.score).padStart(6,'0')],['TIME',String(Math.ceil(s.time)).padStart(2,'0')],['KM/H',String(Math.round(s.speed)).padStart(3,'0')],['PLACE',String(s.rank).padStart(2,'0')+'/20']];
 vals.forEach(([label,val],i)=>{const x=40+i*80;text(label,x,3,'#ffdc55',8,'center');text(val,x,14,'#fff',12,'center');});
 rectangle(8,30,304,3,'#333c50');rectangle(8,30,304*s.distance/E.FINISH,3,'#71ffa8');
 text(`${s.stage+1} ${E.STAGES[s.stage].toUpperCase()}  /  CIRCUIT ${s.lap+1}`,160,41,s.stage===1?'#fff':'#000',9,'center');
 if(s.collision)text(s.impact==='rear'?'HIT FROM BEHIND!':'COLLISION!',160,83,'#ffde18',12,'center');
 else if(s.offroad)text('KEEP ON THE ROAD!',160,83,'#ffde18',10,'center');
 else if(rear.some(v=>v.sameLane))text('CAR BEHIND!',160,83,'#ffde18',10,'center');
}
function clearInput(){keys.clear();pointers.clear();document.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('active'));}
function sync(){const state=paused?'paused':s.status;overlay.hidden=state==='running';$('pause').textContent=paused?'Resume':'Pause';$('pause').disabled=s.status!=='running';if(state==='ready'){$('message').textContent=`STAGE ${s.stage+1} · ${E.STAGES[s.stage].toUpperCase()}`;$('detail').textContent='Qualify in the top 12 before time runs out.';action.textContent='Start race';}if(state==='paused'){$('message').textContent='PAUSED';$('detail').textContent='Ready when you are.';action.textContent='Resume';}if(state==='qualified'){$('message').textContent='STAGE COMPLETE';$('detail').textContent=`Place ${s.rank} · Bonus ${s.bonus} · Score ${s.score}`;action.textContent='Next stage';}if(state==='failed'){$('message').textContent='GAME OVER';$('detail').textContent=`${s.distance>=E.FINISH?'Qualification missed':'Time expired'} · Score ${s.score}`;action.textContent='Race again';}const msg=`Stage ${s.stage+1} · ${E.STAGES[s.stage]} · ${state}`;if(msg!==lastStatus){$('status').textContent=msg;lastStatus=msg;}}
function act(){clearInput();if(paused)paused=false;else if(s.status==='ready')E.start(s);else if(s.status==='qualified'){s=E.next(s);E.start(s);}else if(s.status==='failed'){s=E.createRace();E.start(s);}sync();}
function pause(){if(s.status!=='running')return;paused=!paused;clearInput();sync();audioFrame();}
function reset(){if(s.status==='running'&&s.score>0)save();s=E.createRace();paused=false;clearInput();sync();audioFrame();}
function setSound(){
    sound=!sound;
    if(sound){
        try{
            audio=audio||new (window.AudioContext||window.webkitAudioContext)();
            if(!engineAudio)engineAudio=TurboCircuitAudio.createEngineAudio(audio);
            audio.resume().catch(()=>{
                sound=false;engineAudio?.silence();
                $('sound').textContent='Sound: off';$('sound').setAttribute('aria-pressed','false');
            });
        }catch{sound=false;}
    }
    if(!sound)engineAudio?.silence();
    $('sound').textContent=`Sound: ${sound?'on':'off'}`;
    $('sound').setAttribute('aria-pressed',String(sound));
    audioFrame();
}
function audioFrame(){
    if(!engineAudio)return;
    if(!sound||paused||s.status!=='running'){
        engineAudio.silence();
        return;
    }
    const active=new Set([...keys,...pointers.values()]);
    engineAudio.update(s.speed,E.MAX_SPEED,{
        accelerate:active.has('accelerate'),brake:active.has('brake'),
        offroad:s.offroad,collision:s.collision>0
    },true);
}
const mapping={z:'left',x:'right',ArrowLeft:'left',ArrowRight:'right','*':'accelerate','?':'brake',ArrowUp:'accelerate',ArrowDown:'brake'};function keyName(e){return mapping[e.key]||mapping[e.key.toLowerCase()]||(e.code==='NumpadMultiply'?'accelerate':null);}
window.addEventListener('keydown',e=>{const k=keyName(e);if(k){e.preventDefault();keys.add(k);}else if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat&& (paused||s.status!=='running'))act();}else if(e.key.toLowerCase()==='p'&&!e.repeat){e.preventDefault();pause();}});
window.addEventListener('keyup',e=>{const k=keyName(e);if(k){e.preventDefault();keys.delete(k);}else if(e.code==='Digit8')keys.delete('accelerate');else if(e.code==='Slash')keys.delete('brake');});
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,k);b.classList.add('active');});const release=e=>{pointers.delete(e.pointerId);if(![...pointers.values()].includes(k))b.classList.remove('active');};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);b.addEventListener('contextmenu',e=>e.preventDefault());}
window.addEventListener('blur',()=>{clearInput();if(s.status==='running'&&!paused)pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.status==='running'&&!paused)pause();});
action.addEventListener('click',act);$('pause').addEventListener('click',pause);$('restart').addEventListener('click',reset);$('sound').addEventListener('click',setSound);
function frame(now){const dt=last?Math.min(.12,(now-last)/1000):0;last=now;if(!paused&&s.status==='running'){accumulator+=dt;const active=new Set([...keys,...pointers.values()]);while(accumulator>=1/60&&s.status==='running'){E.step(s,Object.fromEntries([...active].map(k=>[k,true])));accumulator-=1/60;}if(s.status==='failed')save();}else accumulator=0;draw();sync();audioFrame();requestAnimationFrame(frame);}
scores();draw();sync();requestAnimationFrame(frame);
})();

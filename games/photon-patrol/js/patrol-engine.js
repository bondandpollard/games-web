/* Photon Patrol — original arcade engine, MIT, Bond & Pollard Ltd 2026. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Patrol=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=320,H=240, PLAYER_Y=217, STEP=1/60;
const stages=[
 {name:'Sentinels',colour:'#62e6f4',pattern:'march',rows:3,cols:8,speed:30,shot:1.15,value:100},
 {name:'Skimmers',colour:'#ed64ce',pattern:'sine',rows:3,cols:7,speed:39,shot:1.05,value:200},
 {name:'Vortex',colour:'#ffe46b',pattern:'drift',rows:3,cols:8,speed:46,shot:.95,value:300},
 {name:'Comets',colour:'#64f091',pattern:'dive',rows:3,cols:7,speed:47,shot:.85,value:400},
 {name:'Mirrors',colour:'#fc8365',pattern:'mirror',rows:4,cols:7,speed:52,shot:.75,value:500},
 {name:'Pulse',colour:'#a79aff',pattern:'pulse',rows:4,cols:8,speed:57,shot:.7,value:600},
 {name:'Spectres',colour:'#f0f3ff',pattern:'dive',rows:4,cols:8,speed:64,shot:.6,value:700},
 {name:'Command ship',colour:'#ffbc45',pattern:'boss',rows:1,cols:1,speed:75,shot:.45,value:10000}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function create(seed=123456789){return {seed:seed>>>0||1,mode:'ready',wave:1,stage:0,score:0,lives:3,nextLife:100000,x:W/2,shots:[],enemyShots:[],enemies:[],offset:0,dir:1,drop:0,t:0,shotClock:0,cooldown:0,shield:0,delay:0,events:[]};}
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function setup(s){const p=stages[s.stage];s.enemies=[];s.shots=[];s.enemyShots=[];s.offset=0;s.dir=1;s.drop=0;s.t=0;s.shotClock=p.shot;s.cooldown=0;s.shield=1.4;s.mode='playing';s.events=[];if(p.pattern==='boss'){s.enemies.push({x:160,y:49,bx:160,by:49,hp:18+4*(s.wave-1),w:42,h:18,i:0});return;}for(let r=0;r<p.rows;r++)for(let c=0;c<p.cols;c++){const x=160+(c-(p.cols-1)/2)*25,y=42+r*23;s.enemies.push({x,y,bx:x,by:y,hp:1,w:13,h:10,i:r*p.cols+c});}}
function start(s){Object.assign(s,create(s.seed));setup(s);return s;}
function addScore(s,n){s.score+=n;while(s.score>=s.nextLife){s.lives++;s.nextLife+=100000;s.events.push('bonus');}}
function hit(a,b){return Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;}
function lose(s){if(s.shield>0)return false;s.lives--;s.events.push('lost');s.enemyShots=[];s.shots=[];s.x=W/2;s.shield=2;if(s.lives<=0){s.mode='over';return true;}return false;}
function next(s){s.stage++;if(s.stage>=stages.length){s.stage=0;s.wave++;}setup(s);}
function update(s,input={},dt=STEP){s.events=[];if(s.mode==='between'){s.delay-=dt;if(s.delay<=0)next(s);return;}if(s.mode!=='playing')return;dt=clamp(dt,0,.05);const p=stages[s.stage],factor=1+Math.min(1.5,(s.wave-1)*.16);s.t+=dt;s.shield=Math.max(0,s.shield-dt);s.cooldown=Math.max(0,s.cooldown-dt);s.x=clamp(s.x+((input.right?1:0)-(input.left?1:0))*132*dt,9,W-9);
 if(input.fire&&s.cooldown<=0){s.shots.push({x:s.x,y:PLAYER_Y-10,w:2,h:7,vy:-205});s.cooldown=.19;s.events.push('fire');}
 if(p.pattern==='boss'){const e=s.enemies[0];e.x=160+105*Math.sin(s.t*.85*factor);e.y=48+12*Math.sin(s.t*.7);}
 else if(p.pattern==='march'){s.offset+=s.dir*p.speed*factor*dt;const a=Math.min(...s.enemies.map(e=>e.bx)),b=Math.max(...s.enemies.map(e=>e.bx));if(a+s.offset<12||b+s.offset>W-12){s.offset=clamp(s.offset,12-a,W-12-b);s.dir*=-1;s.drop+=8;}for(const e of s.enemies){e.x=e.bx+s.offset;e.y=e.by+s.drop;}}
 else {for(const e of s.enemies){const q=s.t*factor,k=e.i;let x=e.bx,y=e.by;switch(p.pattern){case 'sine':x+=34*Math.sin(q*1.5+k*.13);y+=14*Math.sin(q*1.8+k*.3);break;case 'drift':x+=38*Math.sin(q*1.8+Math.floor(k/p.cols));y+=20*Math.sin(q*.8+k*.24);break;case 'dive':{const phase=(q*.30+k*.075)%1;y+=Math.max(0,Math.sin(phase*Math.PI*2))*(s.stage===6?102:82);x+=25*Math.sin(q*2+k);break;}case 'mirror':x+=35*Math.sin(q*1.7)*(k%2?1:-1);y+=12*Math.cos(q*2+k*.4);break;case 'pulse':x=160+(e.bx-160)*(1+.22*Math.sin(q*2));y+=22*Math.sin(q*1.6+k*.2);break;}e.x=clamp(x,9,W-9);e.y=clamp(y,23,199);}}
 s.shotClock-=dt;if(s.shotClock<=0&&s.enemies.length){const e=s.enemies[Math.floor(random(s)*s.enemies.length)];const vy=77+Math.min(85,s.stage*8+(s.wave-1)*9);s.enemyShots.push({x:e.x,y:e.y+e.h/2,w:3,h:5,vy,vx:p.pattern==='boss'?clamp((s.x-e.x)*.27,-40,40):0});s.shotClock=p.shot/factor*(.8+.4*random(s));}
 for(const b of s.shots)b.y+=b.vy*dt;for(const b of s.enemyShots){b.y+=b.vy*dt;b.x+=b.vx*dt;}
 for(const b of s.shots){if(b.dead)continue;const e=s.enemies.find(e=>e.hp>0&&hit(b,e));if(e){b.dead=true;e.hp--;s.events.push('hit');if(e.hp===0){addScore(s,p.value);s.events.push('destroy');}}}
 s.enemies=s.enemies.filter(e=>e.hp>0);s.shots=s.shots.filter(b=>!b.dead&&b.y>16);s.enemyShots=s.enemyShots.filter(b=>b.y<H&&b.x>=0&&b.x<=W);
 if(!s.enemies.length){s.mode='between';s.delay=1.65;s.enemyShots=[];s.shots=[];s.events.push('clear');return;}
 const player={x:s.x,y:PLAYER_Y,w:15,h:10};if(s.shield<=0&&(s.enemyShots.some(b=>hit(b,player))||s.enemies.some(e=>hit(e,player)))){if(lose(s))return;}
 if(s.enemies.some(e=>e.y+e.h/2>=PLAYER_Y-8)){if(s.shield<=0){if(lose(s))return;s.drop=0;for(const e of s.enemies)e.y=e.by;}}
}
function scores(old,entry){return [...old.filter(x=>x&&typeof x.name==='string'&&Number.isFinite(x.score)&&x.score>=0),{name:String(entry.name||'Pilot').trim().slice(0,16)||'Pilot',score:Math.max(0,Math.floor(entry.score))}].sort((a,b)=>b.score-a.score).slice(0,8);}
return {W,H,PLAYER_Y,STEP,stages,create,start,setup,update,addScore,scores};
});

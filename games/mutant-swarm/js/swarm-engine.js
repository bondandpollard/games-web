/* Mutant Swarm — original arcade engine, MIT, Bond & Pollard Ltd 2026. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Swarm=api;})(globalThis,function(){
 'use strict';
 const W=20, TOP=4, FLOOR=31, MIN=1, MAX=18;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const rand=(rng,n)=>Math.min(n-1,Math.floor(rng()*n));
 function wrap(x){return x<MIN?MAX:x>MAX?MIN:x;}
 function count(score){return Math.min(8,5+Math.floor(score/1000));}
 function surge(score){return score%1000>=500;}
 function alien(i,rng){return {x:1+rand(rng,18),y:TOP+i%3,phase:0};}
 function wave(s,rng){s.aliens=Array.from({length:count(s.score)},(_,i)=>alien(i,rng));s.hazards=[];s.ship=10;s.beam=null;s.bonus=null;s.invulnerable=20;s.moveTick=0;}
 function create(rng=Math.random,best=0){const s={score:0,best:Math.max(0,Number(best)||0),lives:4,mode:'ready',tick:0,moveTick:0,fireTick:0,ship:10,beam:null,bonus:null,aliens:[],hazards:[],invulnerable:0,warpLock:0,events:[]};wave(s,rng);return s;}
 function award(s,rng){s.score+=10;s.best=Math.max(s.best,s.score);if(s.score%1000===0){s.lives++;if(s.aliens.length<count(s.score))s.aliens.push(alien(s.aliens.length,rng));s.events.push('extra');}}
 function isMutant(s,i){return surge(s.score)||i<s.aliens.length-4;}
 function vulnerable(s,i){return !isMutant(s,i)|| (surge(s.score)&&i===s.aliens.length-1);}
 function lose(s,rng){s.lives--;s.events.push('crash');if(s.lives<=0){s.mode='over';s.beam=null;}else wave(s,rng);}
 function advanceAlien(s,rng){const i=rand(rng,s.aliens.length),a=s.aliens[i];a.x=wrap(a.x+rand(rng,3)-1);if(Math.abs(a.x-s.ship)<=2)a.x=s.ship;a.y++;a.phase=(a.phase+1)%9;
  if(a.y>=FLOOR){const x=a.x,mut=isMutant(s,i);if(x===s.ship&&!s.invulnerable){lose(s,rng);return;}if(mut&&s.score>=100&&!s.hazards.includes(x))s.hazards.push(x);else if(!mut)s.hazards=s.hazards.filter(h=>h!==x);s.aliens[i]=alien(i,rng);}}
 function beamStep(s,rng){if(!s.beam)return;const b=s.beam;b.y--;if(b.y<=2){if(s.bonus&&Math.round(s.bonus.x)===b.x){s.bonus=null;s.lives++;s.events.push('extra');}s.beam=null;return;}
  const i=s.aliens.findIndex(a=>a.x===b.x&&a.y===b.y&&a.phase!==8);if(i!==-1){s.beam=null;if(vulnerable(s,i)){award(s,rng);s.aliens[i]=alien(i,rng);s.events.push('hit');}else s.events.push('shield');}}
 function step(s,input={},rng=Math.random){s.events=[];if(s.mode!=='playing')return s;s.tick++;s.invulnerable=Math.max(0,s.invulnerable-1);s.warpLock=Math.max(0,s.warpLock-1);
  // The original stopped player movement during a shot; keep the arcade constraint.
  if(!s.beam){if(input.warp&&s.warpLock===0){s.ship=1+rand(rng,18);s.warpLock=20;s.events.push('warp');}else if(s.tick%2===0){s.ship=clamp(s.ship+(input.right?1:0)-(input.left?1:0),MIN,MAX);}if(input.fire){s.beam={x:s.ship,y:FLOOR};s.events.push('fire');}}
  if(!s.invulnerable&&s.hazards.includes(s.ship)){lose(s,rng);return s;}
  if(++s.moveTick>=3){s.moveTick=0;advanceAlien(s,rng);if(s.mode!=='playing'||s.events.includes('crash'))return s;}
  if(s.bonus){s.bonus.x+=0.14;if(s.bonus.x>MAX+0.5)s.bonus=null;}else if(rand(rng,300)===0)s.bonus={x:MIN};
  beamStep(s,rng);return s;}
 return {W,TOP,FLOOR,MIN,MAX,create,wave,step,wrap,count,surge,isMutant,vulnerable,award,advanceAlien,beamStep,lose};
});

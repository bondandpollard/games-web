/* Independent retro screensaver animation engine. MIT. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroScreensavers=api;})(globalThis,function(){
'use strict';
const NEAR=.12,FAR=1,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function random(seed=1985){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
function star(rng,initial=false){return {x:(rng()*2-1)*1.25,y:(rng()*2-1)*1.25,z:initial?NEAR+rng()*(FAR-NEAR):FAR};}
function create(count=320,seed=1985){if(!Number.isInteger(count)||count<1||count>2000)throw new RangeError('Invalid star count');const rng=random(seed);return {rng,stars:Array.from({length:count},()=>star(rng,true))};}
function project(s,w,h){const f=Math.min(w,h)*.5;return {x:w/2+s.x*f/s.z,y:h/2+s.y*f/s.z};}
function visible(p,w,h){return p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h;}
function advance(state,dt,speed,w,h){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(speed)||speed<0||w<=0||h<=0)throw new RangeError('Invalid animation settings');const segments=[];for(let i=0;i<state.stars.length;i++){let s=state.stars[i],before=project(s,w,h);s.z-=dt*speed*.22;if(s.z<=NEAR){state.stars[i]=star(state.rng);continue;}let after=project(s,w,h);if(!visible(after,w,h)){state.stars[i]=star(state.rng);continue;}if(visible(before,w,h))segments.push({from:before,to:after,depth:clamp(1-s.z,0,1)});}return segments;}
function pose(time,speed=1){if(!Number.isFinite(time)||time<0||!Number.isFinite(speed)||speed<0)throw new RangeError('Invalid animation time');const t=time*speed;return {x:.18*Math.sin(t*.71),y:.18*Math.sin(t*.91+.8),rx:25*Math.sin(t*.72),ry:(t*45)%360,rz:16*Math.sin(t*.43),scale:.86+.14*Math.cos(t*.57)};}
function normaliseText(value){return Array.from(String(value??'').replace(/[\r\n\t]/g,' ').trim()).slice(0,32).join('')||'RETRO ARCADE';}
return {NEAR,FAR,random,star,create,project,visible,advance,pose,normaliseText};
});

/* Orbital Descent — original illustrative guidance simulation. MIT, 2026. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OrbitalDescent=api;})(globalThis,function(){
'use strict';
const DURATION=64, APPROACH=60, DISTANCE=8400, SPACING=180, NEAR=120, FAR=2600;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mod=(n,d)=>((n%d)+d)%d;
function create(){return {time:0};}
function advance(state,dt,speed=1){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(speed)||speed<0)throw new RangeError('Invalid time or speed');state.time=mod(state.time+dt*speed,DURATION);return state;}
function sample(time){
 if(!Number.isFinite(time))throw new RangeError('Invalid time');
 const t=mod(time,DURATION),u=clamp(t/APPROACH,0,1),remaining=1-u;
 // Constant deceleration along an invented path; not orbital mechanics.
 const range=DISTANCE*remaining*remaining,travel=DISTANCE-range,closure=2*DISTANCE/APPROACH*remaining;
 const altitude=1600*remaining**2,verticalSpeed=3200/APPROACH*remaining;
 const roll=(.32*Math.sin(u*Math.PI*3+.4)+.09*Math.sin(u*16))*remaining;
 const heading=mod(124+19*Math.sin(u*5)*remaining,360);
 const phase=u===1?'APPROACH COMPLETE':u<.15?'ORBIT ACQUISITION':u<.7?'POWERED DESCENT':'FINAL APPROACH';
 return {t,u,range,travel,closure,altitude,verticalSpeed,roll,heading,phase,rotation:t*.10};
}
function path(s){return {x:245*Math.sin(s/1050)+85*Math.sin(s/460),y:120*Math.cos(s/1450)+65*Math.sin(s/740)};}
function project(x,y,z,roll=0,w=1000,h=720){if(![x,y,z,roll,w,h].every(Number.isFinite)||z<NEAR||w<=0||h<=0)return null;const k=w*.59/z,c=Math.cos(roll),s=Math.sin(roll);return {x:w*.43+(x*c-y*s)*k,y:h*.51+(x*s+y*c)*k};}
function gates(scene,w=1000,h=720){
 const result=[],origin=path(scene.travel),first=Math.floor((scene.travel+NEAR)/SPACING)+1;
 for(let i=first;i*SPACING<=DISTANCE&&i*SPACING-scene.travel<=FAR;i++){
  const absolute=i*SPACING,z=absolute-scene.travel,target=path(absolute),x=target.x-origin.x+z*.095,y=target.y-origin.y-z*.055;
  const taper=.72+.28*clamp((DISTANCE-absolute)/1800,0,1),hw=245*taper,hh=160*taper;
  const corners=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([a,b])=>project(x+a,y+b,z,scene.roll,w,h));
  result.push({id:i,z,corners,centre:project(x,y,z,scene.roll,w,h),opacity:clamp((z-NEAR)/140,0,1)*clamp((FAR-z)/360,0,1)});
 }
 return result.reverse();
}
function sphere(lat,lon,rotation,tilt=.38){const a=lon+rotation,x=Math.cos(lat)*Math.sin(a),y=Math.sin(lat),z=Math.cos(lat)*Math.cos(a);return {x,y:y*Math.cos(tilt)-z*Math.sin(tilt),z:y*Math.sin(tilt)+z*Math.cos(tilt)};}
function stars(count=145,seed=1979){let v=seed>>>0;const random=()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};return Array.from({length:count},()=>({x:random(),y:random(),size:.5+random()*1.3,alpha:.15+random()*.6}));}
return {DURATION,APPROACH,DISTANCE,SPACING,NEAR,FAR,create,advance,sample,path,project,gates,sphere,stars};
});

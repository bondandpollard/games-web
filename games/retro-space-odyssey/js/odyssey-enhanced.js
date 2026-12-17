/* Retro Space Odyssey — original software-rendered, textured 3D globes. */
'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OdysseyEnhanced=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const WIDTH=800,HEIGHT=640,TAU=2*Math.PI,TW=512,TH=256;
 const wrap=(v,n)=>((v%n)+n)%n;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const worlds=[
  {x:101,y:104,r:54,tilt:-.35,roll:.27,spin:.27,phase:.1,kind:'ice',seed:81,air:'#76c9ff'},
  {x:698,y:87,r:69,tilt:.48,roll:-.36,spin:-.18,phase:.6,kind:'gas',seed:52,air:'#a1b3ff'},
  {x:383,y:306,r:180,tilt:-.30,roll:.28,spin:.13,phase:.22,kind:'ocean',seed:1983,air:'#49caff'},
  {x:690,y:641,r:265,tilt:.21,roll:-.3,spin:.075,phase:.43,kind:'gas',seed:144,air:'#829bff'}
 ];
 function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
 function noise(seed,nx,ny){const rand=rng(seed),v=Float32Array.from({length:nx*(ny+1)},rand);return (u,w)=>{const x=wrap(u,1)*nx,y=clamp(w,0,1)*ny,ix=Math.floor(x),iy=Math.min(ny-1,Math.floor(y)),fx=x-ix,fy=y-iy,s=fx*fx*(3-2*fx),t=fy*fy*(3-2*fy),j=(ix+1)%nx;const a=v[iy*nx+ix]*(1-s)+v[iy*nx+j]*s,b=v[(iy+1)*nx+ix]*(1-s)+v[(iy+1)*nx+j]*s;return a*(1-t)+b*t;};}
 function texture(world){const n1=noise(world.seed,8,5),n2=noise(world.seed+9,24,13),n3=noise(world.seed+45,64,32),n4=noise(world.seed+1,16,8),out=new Uint8ClampedArray(TW*TH*3);for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){
  const u=x/TW,v=y/(TH-1),lat=Math.abs(v-.5)*2,n=n1(u,v)*.58+n2(u,v)*.29+n3(u,v)*.13;let c;
  if(world.kind==='gas'){const band=.5+.5*Math.sin(v*TAU*11+2.8*(n1(u,v)-.5)+.9*(n2(u,v)-.5)),b=band*.55+n*.45;c=[22+57*b,44+103*b,92+142*b];}
  else if(world.kind==='ice'){const ice=clamp((n-.32)*1.7+lat*.38,0,1);c=[28+146*ice,65+137*ice,107+134*ice];}
  else{if(n>.53){const e=clamp((n-.53)*5,0,1);c=[22+112*e,92+47*e,93-42*e];}else{c=[8+18*n,39+50*n,95+102*n];}const cloud=clamp((n4(u,v)*.75+n3(u,v)*.25-.59)*2.9,0,.68);const polar=clamp((lat-.84)*4,0,.72),a=Math.max(cloud,polar);c=c.map((z,i)=>z*(1-a)+[199,223,239][i]*a);}
  out.set(c,(y*TW+x)*3);
 }return out;}
 // A sphere is projected orthographically. Surface coordinates and lighting
 // are precomputed; only the sampled longitude changes as it rotates.
 function mesh(world){const size=world.r*2+1,r=world.r,indices=[],us=[],vs=[],lights=[],rims=[],alphas=[];const ca=Math.cos(world.roll),sa=Math.sin(world.roll),ct=Math.cos(world.tilt),st=Math.sin(world.tilt);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const a=(x-r)/r,b=(y-r)/r,q=a*a+b*b;if(q>1)continue;const z=Math.sqrt(1-q),xx=a*ca+b*sa,yy=-a*sa+b*ca,lat=Math.asin(clamp(yy*ct+z*st,-1,1)),lon=Math.atan2(xx,z*ct-yy*st);indices.push((y*size+x)*4);us.push(lon/TAU+.5);vs.push(lat/Math.PI+.5);lights.push(.14+.86*Math.max(0,-.54*a-.45*b+.71*z));rims.push(Math.pow(1-z,3)*(.28+.72*Math.max(0,-.45*a-.38*b+.75*z)));alphas.push(Math.round(255*clamp((1-Math.sqrt(q))*r+.35,0,1)));}
  return {size,indices:Uint32Array.from(indices),us:Float32Array.from(us),vs:Float32Array.from(vs),lights:Float32Array.from(lights),rims:Float32Array.from(rims),alphas:Uint8Array.from(alphas)};}
 function paint(mesh,tex,rotation,grid=false,out=new Uint8ClampedArray(mesh.size*mesh.size*4)){const {indices,us,vs,lights,rims,alphas}=mesh;const phase=wrap(rotation,1);for(let i=0;i<indices.length;i++){
  const u=wrap(us[i]+phase,1),v=vs[i],tx=Math.floor(u*TW),ty=Math.min(TH-1,Math.floor(v*TH)),t=(ty*TW+tx)*3,j=indices[i],l=lights[i],rim=rims[i];
  const g=grid&&(Math.abs(u*12-Math.round(u*12))<.013||Math.abs(v*6-Math.round(v*6))<.012)? .40:0;
  out[j]=tex[t]*l*(1-g)+72*g+43*rim;out[j+1]=tex[t+1]*l*(1-g)+201*g+115*rim;out[j+2]=tex[t+2]*l*(1-g)+240*g+184*rim;out[j+3]=alphas[i];
 }return out;}
 function createStars(seed=1983){const random=rng(seed);return Array.from({length:260},(_,i)=>({x:random()*WIDTH,y:random()*HEIGHT,layer:i%3,size:[.55,.85,1.35][i%3],brightness:.25+random()*.7,tint:random()}));}
 function starPosition(s,time){return {x:wrap(s.x-time*[.9,2.2,5.5][s.layer],WIDTH),y:wrap(s.y+time*[.15,.35,.8][s.layer],HEIGHT)};}
 const orbits=[{world:2,rx:240,ry:87,angle:-.43,rate:.27,phase:.5,scale:1},{world:2,rx:258,ry:105,angle:-.43,rate:.20,phase:3.4,scale:.76},{world:3,rx:307,ry:128,angle:-.38,rate:-.23,phase:3.2,scale:1.05},{world:1,rx:94,ry:39,angle:.38,rate:.40,phase:.4,scale:.52}];
 function shipPosition(o,time){const p=worlds[o.world],a=o.phase+time*o.rate,x=o.rx*Math.cos(a),y=o.ry*Math.sin(a),ca=Math.cos(o.angle),sa=Math.sin(o.angle),dx=-o.rx*Math.sin(a)*o.rate,dy=o.ry*Math.cos(a)*o.rate;return {x:p.x+x*ca-y*sa,y:p.y+x*sa+y*ca,depth:Math.sin(a),heading:Math.atan2(dx*sa+dy*ca,dx*ca-dy*sa),scale:o.scale*(1+.18*Math.sin(a))};}
 function create(){return {time:0};}
 function advance(s,dt,speed=1){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(speed)||speed<0||!Number.isFinite(s.time+dt*speed))throw new RangeError('Invalid timing');s.time+=dt*speed;return s.time;}
 return {WIDTH,HEIGHT,TW,TH,worlds,orbits,texture,mesh,paint,createStars,starPosition,shipPosition,create,advance};
});

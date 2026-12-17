/* Retro Space Odyssey — independently authored indexed-colour animation. */
'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroSpaceOdyssey=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const WIDTH=160, HEIGHT=256, PHASES=6, STEP=.08;
 const BLACK=0,CYAN=1,BLUE=2,YELLOW=15;
 const colours={black:[0,0,0],cyan:[0,255,255],blue:[0,0,255],yellow:[255,255,0]};
 const planets=[{x:47,y:45,r:38,tilt:-.43,angle:.34},{x:568,y:63,r:50,tilt:.48,angle:-.27},{x:333,y:251,r:202,tilt:-.54,angle:.28},{x:565,y:629,r:430,tilt:.25,angle:-.33}];
 const mod=(n,m)=>((n%m)+m)%m;
 function createScene(seed=1983){
  const pixels=new Uint8Array(WIDTH*HEIGHT);let rng=seed>>>0;
  function random(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;}
  const put=(x,y,c)=>{if(x>=0&&x<WIDTH&&y>=0&&y<HEIGHT)pixels[y*WIDTH+x]=c;};
  for(let n=0;n<290;n++){const x=Math.floor(random()*WIDTH),y=Math.floor(random()*HEIGHT);put(x,y,YELLOW);if(n%13===0)put(x+1,y,YELLOW);}
  // Project a spherical latitude/longitude grid onto each disc. Screen pixels
  // are twice as wide as they are tall; perform geometry in display space.
  for(const p of planets){
   const ca=Math.cos(p.angle),sa=Math.sin(p.angle),ct=Math.cos(p.tilt),st=Math.sin(p.tilt);
   for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
    const u=(4*x+2-p.x)/p.r,v=(2*y+1-p.y)/p.r;
    if(u*u+v*v>1)continue;
    const z=Math.sqrt(Math.max(0,1-u*u-v*v));
    const a=u*ca+v*sa,b=-u*sa+v*ca;
    const yy=b*ct+z*st,zz=-b*st+z*ct;
    const lat=Math.asin(Math.max(-1,Math.min(1,yy))),lon=Math.atan2(a,zz);
    // A fixed latitude grid and six interleaved meridian masks.
    const latUnit=Math.PI/5, latDistance=Math.abs(lat-Math.round(lat/latUnit)*latUnit);
    const meridianUnit=Math.PI/4,sub=meridianUnit/PHASES;
    const near=Math.round(lon/sub),lonDistance=Math.abs(lon-near*sub);
    const latWidth=Math.min(.10,1.9/p.r/Math.max(.28,z));
    const lonWidth=Math.min(sub*.48,1.9/p.r/Math.max(.30,z*Math.cos(lat)));
    let c=BLUE;
    if(latDistance<latWidth)c=CYAN;
    else if(lonDistance<lonWidth)c=3+mod(near,PHASES);
    put(x,y,c);
   }
  }
  // Six disjoint silhouettes for each spacecraft, placed in open space.
  // Inactive silhouettes map to black; only one position is yellow at a time.
  const tracks=[[[24,45],[30,43],[36,41],[42,39],[48,37],[54,35]],[[12,202],[16,195],[20,188],[24,181],[28,174],[32,167]],[[140,79],[145,82],[150,85],[155,88],[150,94],[145,97]]];
  const shape=['..#..','.###.','#####','.#.#.'];
  for(const track of tracks)track.forEach(([cx,cy],phase)=>{
    // Reject any silhouette that would black out a planet or overlap another.
    const points=[];shape.forEach((row,dy)=>[...row].forEach((v,dx)=>{if(v==='#')points.push([cx+dx-2,cy+dy-1]);}));
    if(points.every(([x,y])=>x>=0&&x<WIDTH&&y>=0&&y<HEIGHT&&[BLACK,YELLOW].includes(pixels[y*WIDTH+x])))points.forEach(([x,y])=>put(x,y,9+phase));
  });
  return pixels;
 }
 function palette(phase=0,ships=true){const p=mod(Math.trunc(phase),PHASES);return Array.from({length:16},(_,i)=>i===CYAN||i===3+p?'cyan':i===BLUE||(i>=3&&i<=8)?'blue':i===YELLOW||(ships&&i===9+p)?'yellow':'black');}
 function rgba(pixels,pal){if(pixels.length!==WIDTH*HEIGHT||pal.length!==16)throw new RangeError('Invalid screen or palette');const out=new Uint8ClampedArray(pixels.length*4);for(let i=0;i<pixels.length;i++){const c=colours[pal[pixels[i]]];out.set(c,i*4);out[i*4+3]=255;}return out;}
 function create(){return {phase:0,elapsed:0};}
 function advance(s,dt,speed=1){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(speed)||speed<0)throw new RangeError('Invalid timing');const total=s.elapsed+dt*speed;const steps=Math.floor((total+1e-10)/STEP);s.phase=mod(s.phase+steps,PHASES);s.elapsed=Math.max(0,total-steps*STEP);return steps;}
 function step(s){s.phase=mod(s.phase+1,PHASES);s.elapsed=0;return s.phase;}
 return {WIDTH,HEIGHT,PHASES,STEP,createScene,palette,rgba,create,advance,step};
});

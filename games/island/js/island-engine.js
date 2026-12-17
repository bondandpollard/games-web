/* Retro Island — original artwork and palette animation, inspired by the Electron demonstration. MIT. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroIsland=api;})(globalThis,function(){
'use strict';
const WIDTH=160,HEIGHT=256,STEP=.12,PERIOD=100;
const COLOURS=['#000000','#ff0000','#00ff00','#ffff00','#0000ff','#ff00ff','#00ffff','#ffffff'];
const MODES=['auto','calm','rough'];
// Design in a 400 x 320 display coordinate system, sampling at MODE 2 resolution.
function createScene(){
 const pixels=new Uint8Array(WIDTH*HEIGHT);
 function point(x,y){return [x*2.5+1.25,y*1.25+.625];}
 function paint(fn){for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){const [px,py]=point(x,y),c=fn(px,py,x,y);if(c>=0)pixels[y*WIDTH+x]=c;}}
 function polygon(points,colour){paint((x,y)=>{let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside?colour:-1;});}
 // Stationary wave mask. Eight successive logical colours carry the moving highlight.
 paint((x,y,ix,iy)=>{
  const horizon=112+2.4*Math.sin(x*.099)+1.1*Math.sin(x*.195+1);
  if(y<horizon)return 6;
  const row=Math.floor((y-108)/16),phase=row*.79;
  const t=y-108+3.7*Math.sin(x*.108+phase)+1.4*Math.sin(x*.215-phase*.5);
  const ridge=((t%16)+16)%16,band=Math.floor(t/16);
  if(y<horizon+1.3)return 4;
  if(ridge<1.55||ridge>=5.1&&ridge<6.4||ridge>=10.1&&ridge<11.4){
   const p=(Math.floor(ix/4)+band*2+Math.floor(ridge/5)*2)%8;
   return 8+((p+8)%8);
  }
  if(ridge>=2.1&&ridge<3.4||ridge>=7.1&&ridge<8.4||ridge>=12.2&&ridge<13.5)return 4;
  return 0;
 });
 // Independently drawn island: curved banks and concentric dithered contours.
 paint((x,y,ix,iy)=>{
  const u=(x-217)/76,v=(y-210)/32,q=u*u+v*v;
  if(q>1)return -1;
  if(q>.89)return 2;
  if(v>.57&&((ix+iy)%3===0))return 2;
  const ring=Math.floor(Math.sqrt(q)*26+Math.sin(u*8)*.7);
  return (ring%3===0||((ix+iy)%4===0))?2:3;
 });
 function palm(bx,by,tx,ty,width,fronds){
  // Curved segmented trunk; slight taper, independent geometry.
  const trunk=(t)=>[bx+(tx-bx)*t*t,by+(ty-by)*t];
  const l=[],r=[];for(let i=0;i<=20;i++){const t=i/20,[x,y]=trunk(t),half=width*(1-.51*t)/2;l.push([x-half,y]);r.push([x+half,y]);}
  polygon(l.concat(r.reverse()),1);
  for(let i=1;i<9;i++){const t=i/9,[x,y]=trunk(t),half=width*(1-.51*t)/2;polygon([[x-half,y-1],[x+half,y-2],[x+half,y-.5],[x-half,y+.5]],3);}
  // Fronds are curved tapered polygons, with dark underside and leaflets.
  for(const [dx,dy,bend,thick] of fronds){
   const center=t=>[tx+dx*t,ty+dy*t+bend*4*t*(1-t)];
   const len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
   const a=[],b=[];for(let i=0;i<=14;i++){const t=i/14,[x,y]=center(t),w=thick*Math.sin(Math.PI*t)*(.92-.23*t);a.push([x+nx*w,y+ny*w]);b.push([x-nx*w,y-ny*w]);}
   polygon(a.concat(b.reverse()),2);
   for(let i=3;i<=11;i+=2){const t=i/14,[x,y]=center(t),w=thick*Math.sin(Math.PI*t);polygon([[x,y],[x-nx*w*1.1+dx*.09,y-ny*w*1.1+dy*.09],[x-nx*w*.6+dx*.19,y-ny*w*.6+dy*.19]],0);}
  }
  polygon([[tx-3,ty-2],[tx+5,ty-3],[tx+3,ty+4],[tx-4,ty+3]],3);
 }
 palm(211,190,161,86,11,[[-41,-22,-8,8],[-49,4,-10,8],[-33,30,-8,8],[-9,-39,-4,7],[26,-25,-8,8],[39,1,-9,9],[22,29,-11,8]]);
 palm(248,201,197,112,13,[[-51,-13,-10,10],[-38,26,-8,9],[-7,37,-12,8],[-10,-35,-8,8],[30,-29,-8,9],[49,2,-11,9],[35,27,-9,8]]);
 return pixels;
}
function random(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function create(seed=1983){return {ticks:0,fraction:0,offset:3,rng:random(seed),mode:'auto'};}
function setMode(state,mode){if(!MODES.includes(mode))throw new RangeError('Invalid sea mode');state.mode=mode;}
function advance(state,seconds,speed=1){if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(speed)||speed<0)throw new RangeError('Invalid animation time');const total=state.fraction+seconds*speed/STEP;const n=Math.floor(total+1e-9);state.fraction=Math.max(0,total-n);for(let i=0;i<n;i++){state.ticks++;if(state.ticks%21===0)state.offset=2+Math.floor(state.rng()*5);}return state;}
function sea(state){return state.mode==='auto'?(Math.floor(state.ticks/PERIOD)%2?'rough':'calm'):state.mode;}
function palette(state){const p=COLOURS.concat(Array(8).fill(COLOURS[4]));const phase=state.ticks%8;p[8+phase]=COLOURS[7];if(sea(state)==='rough'){p[8+(phase+state.offset)%8]=COLOURS[7];p[8+(phase+state.offset+2)%8]=COLOURS[7];}return p;}
function rgba(pixels,colours){if(pixels.length!==WIDTH*HEIGHT||colours.length!==16)throw new RangeError('Invalid scene');const rgb=colours.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),out=new Uint8ClampedArray(pixels.length*4);for(let i=0;i<pixels.length;i++){const c=rgb[pixels[i]];out.set(c,i*4);out[i*4+3]=255;}return out;}
return {WIDTH,HEIGHT,STEP,PERIOD,COLOURS,MODES,createScene,create,setMode,advance,sea,palette,rgba};
});

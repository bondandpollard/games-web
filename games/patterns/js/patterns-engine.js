/* Independent implementation of the geometric idea in PATTERNS (T.D.). */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroPatterns=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const WIDTH=160, HEIGHT=256;
  const COLOURS=['#000000','#ff0000','#00ff00','#ffff00','#0000ff','#ff00ff','#00ffff','#ffffff'];
  const ACTIONS=[0,1,3,4];
  const ACTION_NAMES={0:'Replace',1:'OR',3:'XOR',4:'Invert'};
  function spacing(d){if(!Number.isInteger(d)||d<0||d>9)throw new RangeError('Digit must be 0–9');return d||10;}
  function palette(start){if(!Number.isInteger(start)||start<1||start>6)throw new RangeError('Palette must start at 1–6');return Array.from({length:4},(_,i)=>COLOURS[1+(start-1+i)%6]);}
  function randomInt(rng,n){return Math.min(n-1,Math.max(0,Math.floor(rng()*n)));}
  function randomSettings(rng=Math.random){return {start:1+randomInt(rng,6),action:ACTIONS[randomInt(rng,4)]};}
  function logicalPixel(old,colour,action){const c=colour&3;switch(action){case 0:return c;case 1:return (old|c)&3;case 3:return (old^c)&3;case 4:return old^3;default:throw new RangeError('Unsupported drawing action');}}
  function pixelPoint(x,y){return [Math.floor(x/8),HEIGHT-1-Math.floor(y/4)];}
  function line(buffer,x0,y0,x1,y1,colour,action){[x0,y0]=pixelPoint(x0,y0);[x1,y1]=pixelPoint(x1,y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx+dy;while(true){if(x0>=0&&x0<WIDTH&&y0>=0&&y0<HEIGHT){const i=y0*WIDTH+x0;buffer[i]=logicalPixel(buffer[i],colour,action);}if(x0===x1&&y0===y1)break;const e=2*err;if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}}}
  function segments(first,second){const s1=spacing(first),s2=spacing(second),out=[];let c=1;for(let y=0;y<=1023;y+=4*s1){c=c%7+1;out.push([0,0,1278,y,c],[1278,0,0,y,c]);}for(let x=0;x<=642;x+=8*s2){out.push([0,0,1278-x,1020,c],[1278,0,x,1020,c]);}return out;}
  function generate(first,second,start,action){const colours=palette(start);if(!ACTIONS.includes(action))throw new RangeError('Unsupported drawing action');const lines=segments(first,second),pixels=new Uint8Array(WIDTH*HEIGHT);for(const l of lines)line(pixels,...l,action);return {pixels,colours,lines,first,second,start,action};}
  return {WIDTH,HEIGHT,COLOURS,ACTIONS,ACTION_NAMES,spacing,palette,randomSettings,logicalPixel,pixelPoint,line,segments,generate};
});

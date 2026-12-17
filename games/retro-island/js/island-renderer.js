/* Original procedural illustration and animation. No external imagery. MIT. */
'use strict';
(function(root){
const E=root.IslandEnhanced,W=E.WIDTH,H=E.HEIGHT,Y=E.HORIZON;
const rng=E.random(1983),stars=Array.from({length:122},()=>[rng()*W,12+rng()*220,.5+rng()*1.15,rng()*6.28]),grains=Array.from({length:900},()=>[rng()*2-1,rng()*2-1,rng(),rng()]),clouds=[[80,85,.85,3.3],[330,135,.66,5.2],[570,64,1.02,2.3],[775,174,.52,6.1]];
const col=(rgb,a=1)=>`rgba(${rgb.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join(',')},${Math.max(0,Math.min(1,a))})`;
const mul=(rgb,f)=>rgb.map(v=>v*f),add=(rgb,n)=>rgb.map(v=>v+n);
function grad(c,x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);for(const [t,s] of stops)g.addColorStop(t,s);return g;}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function line(c,pts,stroke,width=1){c.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=pts[i];if(i===0)c.moveTo(x,y);else c.lineTo(x,y);}c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
function glow(c,x,y,r,rgb,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col(rgb,a));g.addColorStop(1,col(rgb,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function cloud(c,x,y,k,l,t){c.save();c.translate(x,y);c.scale(k,k);const shapes=[[-65,9,51,13],[-24,0,44,22],[18,-12,39,28],[54,5,44,18],[91,13,24,9]];for(const [cx,cy,rx,ry] of shapes){const g=c.createRadialGradient(cx,cy-ry*.2,0,cx,cy,rx);g.addColorStop(0,col(l.cloud,.55));g.addColorStop(.55,col(l.cloud,.26));g.addColorStop(1,col(l.cloud,0));ellipse(c,cx,cy,rx,ry,g);}c.restore();}
function sky(c,l,t,rough){c.fillStyle=grad(c,0,0,0,Y,[[0,col(l.skyTop)],[.72,col(l.skyBottom)],[1,col(add(l.skyBottom,8))]]);c.fillRect(0,0,W,Y+1);c.save();c.beginPath();c.rect(0,0,W,Y);c.clip();for(const [x,y,r,p] of stars){if(l.stars>0)ellipse(c,x,y,r,r,col([226,241,255],l.stars*(.4+.3*Math.sin(t*.8+p))));}if(l.sun>.005){glow(c,l.sunX,l.sunY,113,l.light,.5*l.sun);ellipse(c,l.sunX,l.sunY,27,27,col([255,243,199],l.sun));}if(l.moon>.005){glow(c,l.moonX,l.moonY,58,[161,207,247],.26*l.moon);ellipse(c,l.moonX,l.moonY,18,18,col([221,236,246],l.moon));ellipse(c,l.moonX-5,l.moonY-4,3,3,col([163,193,214],.5*l.moon));ellipse(c,l.moonX+6,l.moonY+6,4,3,col([163,193,214],.4*l.moon));}for(const [x,y,k,speed] of clouds)cloud(c,E.cloudX(x,t,speed*(1+rough*.5)),y,k,l,t);c.restore();}
function sea(c,l,t,rough){c.fillStyle=grad(c,0,Y,0,H,[[0,col(l.seaTop)],[.45,col(l.seaTop.map((v,i)=>v*.65+l.seaBottom[i]*.35))],[1,col(l.seaBottom)]]);c.fillRect(0,Y,W,H-Y);line(c,[[0,Y+.5],[W,Y+.5]],col(l.light,.22),1);
 // Perspective-spaced, continuously animated wave ribbons. Foreground wavelengths and heights increase with depth.
 for(let i=0;i<39;i++){const d=i/38,base=Y+4+Math.pow(d,1.95)*(H-Y+18),a=.25+d*2.5;const pts=[];for(let x=-10;x<=W+12;x+=8)pts.push([x,base+E.wave(x/(.58+d*.9),i,t,rough)*a]);const lower=pts.map(([x,y])=>[x,y+1.2+d*(3+rough*2)]).reverse();c.beginPath();pts.concat(lower).forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col(mul(l.seaBottom,.75),.09+d*.12);c.fill();line(c,pts,col(l.light,.055+d*.13+rough*.065),.5+d*1.35);
 // Broken moving glints, concentrated towards the light source.
 for(let j=0;j<8;j++){const x=((j*137.3+i*59.7+t*(12+9*d))%(W+80))-40,spread=35+180*d;const bright=Math.max(l.sun*Math.exp(-Math.pow((x-l.sunX)/spread,2)),l.moon*Math.exp(-Math.pow((x-l.moonX)/spread,2)));const len=7+d*(19+18*bright),yy=base+E.wave(x/(.58+d*.9),i,t,rough)*a;line(c,[[x,yy],[x+len*.5,yy+.5],[x+len,yy-.3]],col(l.light,.09+bright*.25+rough*.07),.7+d*.7);}}
}
function shore(c,l,t,rough){const cx=426,cy=445,rx=175,ry=68;c.save();c.translate(cx,cy);c.scale(1,.48);const water=c.createRadialGradient(0,0,35,0,0,229);water.addColorStop(0,col(add(l.seaTop,55),.6));water.addColorStop(.72,col(add(l.seaTop,39),.48));water.addColorStop(1,col(l.seaTop,0));ellipse(c,0,0,229,229,water);c.restore();
 // Each foam contour is an evolving, irregular ellipse, not a moving copy of the island.
 for(let j=0;j<3;j++){const pts=[];const pulse=(Math.sin(t*1.9-j*1.7)+1)*.5;for(let i=0;i<=100;i++){const a=i/100*Math.PI*2,pert=Math.sin(a*6+t*1.4+j)*(.7+rough*1.8)+Math.cos(a*11-t*1.7)*(.5+rough);pts.push([cx+Math.cos(a)*(rx+6+j*6+pulse*3+pert),cy+Math.sin(a)*(ry+3+j*3+pulse*2+pert*.4)]);}line(c,pts,col(l.light,(.42-j*.1)*(1-.3*pulse)),1.8-j*.3);}
 const sand=grad(c,cx,cy-ry,cx,cy+ry,[[0,col(add(l.sand,13))],[.47,col(l.sand)],[.8,col(mul(l.sand,.89))],[1,col(mul(l.sand,.65))]]);ellipse(c,cx,cy,rx,ry,sand);ellipse(c,cx-10,cy-19,rx*.84,ry*.63,col(add(l.sand,9),.40));
 for(const [u,v,r,a] of grains){if(u*u+v*v>.98)continue;const x=cx+u*rx,y=cy+v*ry;ellipse(c,x,y,.5+r*1.6,.3+r*.45,col(a>.55?add(l.sand,38):mul(l.sand,.58),.10+r*.22));}
 // Low grassy dune and scattered coastal grasses.
 const g=grad(c,0,cy-51,0,cy-3,[[0,col(add(l.foliage,25))],[1,col(mul(l.foliage,.75),.8)]]);c.beginPath();c.moveTo(cx-106,cy-20);c.bezierCurveTo(cx-105,cy-45,cx-50,cy-62,cx+5,cy-53);c.bezierCurveTo(cx+75,cy-57,cx+111,cy-42,cx+126,cy-18);c.bezierCurveTo(cx+68,cy-6,cx-55,cy+4,cx-106,cy-20);c.fillStyle=g;c.fill();
 for(const [u,v,r] of grains.slice(0,180)){if(u*u+v*v>1)continue;const x=cx+u*100,y=cy-28+v*18;line(c,[[x,y],[x+u*2,y-2-r*4]],col(add(l.foliage,30),.35),.8);}
}
function palm(c,bx,by,tx,ty,width,scale,phase,l,t,rough){const sw=E.palmSway(t,rough,phase);tx+=sw*.65;ty+=Math.sin(t+phase)*.7;const trunk=u=>[bx+(tx-bx)*u*u,by+(ty-by)*u];
 c.save();c.translate(bx,by);c.transform(1,0,-.42,1,0,0);ellipse(c,36,4,63*scale,9*scale,col(mul(l.seaBottom,.42),.22));c.restore();
 const edges=[[],[]];for(let i=0;i<=36;i++){const u=i/36,[x,y]=trunk(u),w=width*(1-.60*u)/2;edges[0].push([x-w,y]);edges[1].push([x+w,y]);}c.beginPath();edges[0].concat(edges[1].reverse()).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();const bark=l.sand.map((v,i)=>v*[.57,.42,.34][i]);c.fillStyle=grad(c,tx-width,ty,tx+width,ty,[[0,col(mul(bark,.62))],[.45,col(add(bark,35))],[1,col(bark)]]);c.fill();for(let i=1;i<19;i++){const u=i/19,[x,y]=trunk(u),w=width*(1-.60*u)/2;line(c,[[x-w+.5,y],[x,y+1.6],[x+w-.5,y-1]],col(mul(bark,.55),.55),1.35);}
 const fronds=[[-100,-15,-32],[-94,23,-35],[-60,57,-22],[-41,-63,-19],[6,-73,-7],[63,-53,-29],[105,-7,-34],[83,42,-26],[24,64,-22]];
 for(let f=0;f<fronds.length;f++){const [dx,dy,bend]=fronds[f].map(v=>v*scale),tipX=dx+sw*(.65+f*.04),tipY=dy+Math.sin(t*1.6+f*.7+phase)*(1.4+rough*2.4)*scale;const center=u=>[tx+tipX*u,ty+tipY*u+bend*4*u*(1-u)];const base=mul(l.foliage,.62+f%3*.15);const bright=add(l.foliage,33-f%3*9);const spine=[];for(let i=0;i<=25;i++)spine.push(center(i/25));line(c,spine,col(add(base,22)),1.9*scale);
 // Tapering paired leaflets with a curved, swept silhouette.
 for(let j=2;j<=23;j++){const u=j/25,[x,y]=center(u),[nx,ny]=center(Math.min(1,u+.035)),vx=nx-x,vy=ny-y,len=Math.hypot(vx,vy)||1,px=-vy/len,py=vx/len,w=(8+19*Math.sin(Math.PI*u))*scale*(1-u*.65);for(const sign of [-1,1]){const ex=x+px*sign*w+vx*3.3,ey=y+py*sign*w+vy*3.3+3*scale;const ex2=x+vx*1.25,ey2=y+vy*1.25;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+px*sign*w*.82,y+py*sign*w*.36,ex,ey);c.quadraticCurveTo(x+px*sign*w*.51+vx*1.6,y+py*sign*w*.65+vy*1.6,ex2,ey2);c.closePath();c.fillStyle=col(sign===1?base:bright,.97);c.fill();}}}
 for(let i=0;i<3;i++)ellipse(c,tx+(i-1)*5*scale,ty+6*scale+(i%2)*5,5*scale,7*scale,col(mul(bark,.64)));
}
function draw(c,state,options={}){const l=E.lighting(state),rough=E.swell(state),t=state.time;c.save();c.setTransform(1,0,0,1,0,0);sky(c,l,t,rough);sea(c,l,t,rough);shore(c,l,t,rough);palm(c,385,427,324,193,24,1.05,.3,l,t,rough);palm(c,469,451,427,248,26,.93,1.5,l,t,rough);if(options.vignette!==false){const g=c.createRadialGradient(400,290,240,400,320,510);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(5,12,35,.22)');c.fillStyle=g;c.fillRect(0,0,W,H);}c.restore();}
root.IslandRenderer={draw};
})(globalThis);

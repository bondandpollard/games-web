/* Independent implementation inspired by DODGEMS, J.G. and T.D. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Dodgems=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const LANES=5, SIDES=4, DOTS=8, TOTAL=LANES*SIDES*DOTS, STEP=1/120;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rect=l=>({left:44+l*48,right:596-l*48,top:54+l*40,bottom:458-l*40});
function point(l,s,t){const r=rect(l);return [{x:r.right-(r.right-r.left)*t,y:r.bottom},{x:r.left,y:r.bottom-(r.bottom-r.top)*t},{x:r.left+(r.right-r.left)*t,y:r.top},{x:r.right,y:r.top+(r.bottom-r.top)*t}][s];}
function length(l,s){const r=rect(l);return s%2?r.bottom-r.top:r.right-r.left;}
function dotIndex(l,s,i){return (l*SIDES+s)*DOTS+i;}
function newRound(level=1,score=0,best=0){return {level,score,best,status:'ready',player:{lane:0,side:0,t:.54,gate:0},enemy:{lane:0,side:0,t:.43,gate:0},dots:Array(TOTAL).fill(true),remaining:TOTAL,elapsed:0};}
function start(g){if(g.status==='ready')g.status='running';return g;}
function next(g){if(g.status==='cleared')return newRound(g.level+1,g.score,g.best);if(g.status==='crashed')return newRound(1,0,g.best);return g;}
function laneDelta(side,dir){return ({down:[-1,0,1,0],up:[1,0,-1,0],left:[0,-1,0,1],right:[0,1,0,-1]}[dir]||[0,0,0,0])[side];}
function collect(g,car,from,to){for(let i=0;i<DOTS;i++){const t=(i+.5)/DOTS,k=dotIndex(car.lane,car.side,i);if(g.dots[k]&&t>=from-1e-9&&t<=to+1e-9){g.dots[k]=false;g.remaining--;g.score++;g.best=Math.max(g.best,g.score);}}}
function move(g,car,distance,sign,dir,fast){
 // Split travel at junctions and corners. Lane switches only occur at the centre cross-roads.
 while(distance>1e-8){const s=car.side,t=car.t,ls=length(car.lane,s);let target=sign>0?1:0,gate=false;
 if(sign>0){for(const v of [.47,.53])if(t<v-1e-9){target=v;gate=true;break;}}
 else if(t>.5+1e-9){target=.5;gate=true;}
 const need=Math.abs(target-t)*ls,used=Math.min(distance,need);car.t=clamp(t+sign*used/ls,0,1);
 if(sign>0)collect(g,car,t,car.t);distance-=used;
 if(used+1e-8<need)break;
 if(gate){if(sign>0){const d=laneDelta(s,dir);if(d&&car.gate<(fast?1:2)){const old=car.lane;car.lane=clamp(old+d,0,LANES-1);if(old!==car.lane)car.gate++;}}
 else car.lane+=Math.sign(g.player.lane-car.lane);
 }else{car.side=(s+sign+SIDES)%SIDES;car.t=sign>0?0:1;car.gate=0;}
 }
}
function collide(g){const a=point(g.player.lane,g.player.side,g.player.t),b=point(g.enemy.lane,g.enemy.side,g.enemy.t);return Math.hypot(a.x-b.x,a.y-b.y)<23;}
function tick(g,input={},dt=STEP){if(g.status!=='running')return g;if(!Number.isFinite(dt)||dt<0)throw RangeError('Invalid time step');let left=Math.min(dt,.25);while(left>1e-9&&g.status==='running'){const d=Math.min(STEP,left);left-=d;g.elapsed+=d;move(g,g.player,(input.fast?300:150)*d,1,input.direction,!!input.fast);move(g,g.enemy,(120+Math.min(160,(g.level-1)*16))*d,-1);if(collide(g)){g.status='crashed';break;}if(g.remaining===0)g.status='cleared';}return g;}
function roadsRemaining(g){let n=0;for(let i=0;i<TOTAL;i+=DOTS)if(g.dots.slice(i,i+DOTS).some(Boolean))n++;return n;}
return {LANES,SIDES,DOTS,TOTAL,STEP,rect,point,length,dotIndex,newRound,start,next,laneDelta,collect,move,collide,tick,roadsRemaining};
});

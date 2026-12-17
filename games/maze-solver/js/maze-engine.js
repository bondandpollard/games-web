/* Independent maze generator and wall-following demonstration. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MazeEngine=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const W=30,H=20,DIR=[[0,1],[1,0],[0,-1],[-1,0]]; // Cartesian coordinates, north first
const NAMES=['First steps','Winding paths','The long way','Crossroads','Twists and turns','The labyrinth','Final challenge'];
const idx=(x,y)=>(y-1)*W+x-1;
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=1&&x<=W&&y>=1&&y<=H;
const mod=d=>(d+4)%4;
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function maze(level){
 if(!Number.isInteger(level)||level<1||level>7)throw new RangeError('Choose maze 1–7');
 const cells=new Uint8Array(W*H).fill(1),start={x:1,y:1},finish={x:29,y:19};
 const clear=(x,y)=>{cells[idx(x,y)]=0;};
 if(level===1){ // a simple open demonstration with a wall attached to the east boundary
  cells.fill(0);for(let x=7;x<=W;x++)cells[idx(x,10)]=1;
  finish.x=29;finish.y=20;
 }else{
  const random=rng([0,0,42,917,2107,731,19282,62026][level]);
  const stack=[start];clear(start.x,start.y);
  while(stack.length){const p=stack[stack.length-1];const next=DIR.map(([dx,dy])=>({x:p.x+dx*2,y:p.y+dy*2})).filter(q=>inside(q.x,q.y)&&q.x<=29&&q.y<=19&&cells[idx(q.x,q.y)]===1);if(!next.length){stack.pop();continue;}const q=next[Math.floor(random()*next.length)];clear((p.x+q.x)/2,(p.y+q.y)/2);clear(q.x,q.y);stack.push(q);}
  // Put the exit on the outer edge of the grid, a leaf of the generated tree.
  finish.x=30;clear(30,19);
 }
 return {level,name:NAMES[level-1],width:W,height:H,cells,start,finish};
}
function wall(m,x,y){return !inside(x,y)||m.cells[idx(x,y)]===1;}
function createRun(m,side){if(side!=='left'&&side!=='right')throw new RangeError('Unknown wall-following rule');if(wall(m,m.start.x,m.start.y)||wall(m,m.finish.x,m.finish.y))throw new Error('Blocked start or finish');const {x,y}=m.start;return {x,y,heading:0,side,steps:0,turns:0,status:x===m.finish.x&&y===m.finish.y?'solved':'ready',path:[{x,y}],seen:new Set([`${x},${y},0`]),decision:'Ready, facing north'};}
function step(m,r){
 if(!['ready','running'].includes(r.status))return r;
 const sign=r.side==='left'?-1:1;
 const choices=[{turn:sign,label:`Turn ${r.side}`},{turn:0,label:'Go forward'},{turn:-sign,label:`Turn ${r.side==='left'?'right':'left'}`},{turn:2,label:'Turn back'}];
 let chosen=null;
 for(const c of choices){const h=mod(r.heading+c.turn),[dx,dy]=DIR[h];if(!wall(m,r.x+dx,r.y+dy)){chosen={...c,h,x:r.x+dx,y:r.y+dy};break;}}
 if(!chosen){r.status='blocked';r.decision='No open neighbouring cell';return r;}
 r.x=chosen.x;r.y=chosen.y;r.heading=chosen.h;r.steps++;r.turns+=Math.abs(chosen.turn);r.path.push({x:r.x,y:r.y});r.decision=chosen.label;r.status='running';
 const key=`${r.x},${r.y},${r.heading}`;
 if(r.x===m.finish.x&&r.y===m.finish.y){r.status='solved';r.decision='Finish reached';}
 else if(r.seen.has(key)){r.status='loop';r.decision='Repeated position and heading — stopped';}
 else r.seen.add(key);
 return r;
}
function solve(m,side){const r=createRun(m,side);while(['ready','running'].includes(r.status))step(m,r);return r;}
return {W,H,DIR,NAMES,idx,inside,maze,wall,createRun,step,solve};
});

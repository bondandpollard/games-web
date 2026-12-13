/* Turbo Circuit — independent retro racing engine. MIT licence. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TurboCircuit=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const STAGES=['Countryside','Night drive','Alpine snow','Desert','Riverside'];
const LIMIT=60, FINISH=2100, MAX_SPEED=210, QUALIFY=12;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function createRace(stage=0,lap=0,score=0){
  if(!Number.isInteger(stage)||stage<0||stage>=STAGES.length||!Number.isInteger(lap)||lap<0)throw new RangeError('Invalid stage');
  const cars=Array.from({length:19},(_,i)=>({id:i,x:[-.68,0,.68][(i+stage)%3],distance:38+i*28,speed:88+((i*17+stage*11)%68)+Math.min(lap*6,24),colour:i%6,passed:false,finished:false}));
  return {stage,lap,score,speed:0,x:0,distance:0,time:LIMIT,cars,status:'ready',rank:20,passed:0,collision:0,bonus:0,offroad:false,elapsed:0};
}
function rank(s){return 1+s.cars.filter(c=>c.distance>s.distance||c.finished).length;}
function start(s){if(s.status==='ready')s.status='running';return s;}
function next(s){if(s.status!=='qualified')return s;const stage=(s.stage+1)%STAGES.length;return createRace(stage,s.lap+(stage===0?1:0),s.score);}
function step(s,input={},dt=1/60){
  if(s.status!=='running'||!Number.isFinite(dt)||dt<=0)return s;
  // Break larger intervals into small collision-safe integration steps.
  if(dt>0.05){let remain=Math.min(dt,0.25);while(remain>1e-8&&s.status==='running'){const d=Math.min(0.025,remain);step(s,input,d);remain-=d;}return s;}
  dt=Math.min(dt,s.time);s.time=Math.max(0,s.time-dt);s.elapsed+=dt;
  s.collision=Math.max(0,s.collision-dt);
  const throttle=!!input.accelerate, brake=!!input.brake;
  s.speed=clamp(s.speed+(brake?-100:throttle?65:-18)*dt,0,MAX_SPEED);
  const steer=Number(!!input.right)-Number(!!input.left);
  s.x=clamp(s.x+steer*(.7+1.05*s.speed/MAX_SPEED)*dt,-1.14,1.14);
  s.offroad=Math.abs(s.x)>.92;
  if(s.offroad)s.speed=Math.max(0,s.speed-85*dt);
  const old=s.distance;
  s.distance=Math.min(FINISH,s.distance+s.speed/3.6*dt);
  for(const car of s.cars){
    const oldGap=car.distance-old;
    if(!car.finished){car.distance+=car.speed/3.6*dt;if(car.distance>=FINISH){car.distance=FINISH;car.finished=true;}}
    const gap=car.distance-s.distance;
    if(!car.finished&&s.collision===0&&Math.abs(car.x-s.x)<.25&&Math.min(oldGap,gap)<=8&&Math.max(oldGap,gap)>=-7){
      s.speed*=.43;s.collision=1.25;s.x=clamp(s.x+(s.x>=car.x?.16:-.16),-1.14,1.14);
    }
    if(!car.passed&&oldGap>0&&gap<=0&&!car.finished){car.passed=true;s.passed++;s.score+=100;}
  }
  s.rank=rank(s);
  if(s.distance>=FINISH){
    s.status=s.rank<=QUALIFY?'qualified':'failed';
    if(s.status==='qualified'){s.bonus=Math.ceil(s.time)*20+(21-s.rank)*100;s.score+=s.bonus;}
  }else if(s.time<=0)s.status='failed';
  return s;
}
function recordScore(scores,value){return [...scores.filter(x=>Number.isFinite(x)&&x>=0),Math.max(0,Math.floor(value))].sort((a,b)=>b-a).slice(0,5);}
return {STAGES,LIMIT,FINISH,MAX_SPEED,QUALIFY,createRace,rank,start,next,step,recordScore};
});

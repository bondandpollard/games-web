/* Independent browser implementation inspired by BUGZAP (J.M. and B.B.). */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BugZap=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const COLS=39, ROWS=32, GROUND=31, START_DELAY=120, MIN_DELAY=45, BOMB_TICK=80;
  const randomInt=(rng,n)=>Math.min(n-1,Math.max(0,Math.floor(rng()*n)));
  function create(rng=Math.random,best=0){const s={rng,best:Math.max(0,best),score:0,laserX:0,bugX:0,bugY:2,bomb:null,delay:START_DELAY,moveMs:0,bombMs:0,phase:'ready',reason:'',hits:0,beam:null};spawn(s);s.bugY=2;return s;}
  function spawn(s){s.bugX=1+randomInt(s.rng,38);s.bugY=1;s.bomb=null;s.moveMs=0;}
  function start(s){if(s.phase==='ready')s.phase='playing';return s;}
  function move(s,dir){if(s.phase==='playing')s.laserX=Math.max(0,Math.min(COLS-1,s.laserX+Math.sign(dir)));return s;}
  function finish(s,reason){s.phase='over';s.reason=reason;s.best=Math.max(s.best,s.score);}
  function check(s){if(s.bugY>=GROUND)finish(s,'landed');else if(s.bomb&&s.bomb.y>=GROUND&&s.bomb.x===s.laserX)finish(s,'bomb');}
  function fire(s){if(s.phase!=='playing')return null;s.bugY++;const beam={x:s.laserX,y:s.bugY,hit:false,bomb:false};if(s.bomb&&s.bomb.x===s.laserX){s.bomb=null;beam.bomb=true;}if(s.laserX===s.bugX){beam.hit=true;s.score+=10*Math.trunc(s.bugY*100/s.delay);s.hits++;s.delay=Math.max(MIN_DELAY,s.delay-5);spawn(s);}s.beam=beam;check(s);return beam;}
  function tickBomb(s){if(s.bomb){if(s.bomb.y>=GROUND)s.bomb=null;else s.bomb.y++;}else if(randomInt(s.rng,s.delay)<2){s.bomb={x:s.bugX,y:s.bugY+1};}check(s);}
  function advance(s,ms){if(s.phase!=='playing'||!Number.isFinite(ms)||ms<=0)return s;let left=ms;while(left>0&&s.phase==='playing'){const next=Math.min(left,s.delay*10-s.moveMs,BOMB_TICK-s.bombMs);s.moveMs+=next;s.bombMs+=next;left-=next;if(s.bombMs>=BOMB_TICK){s.bombMs=0;tickBomb(s);}if(s.phase==='playing'&&s.moveMs>=s.delay*10){s.moveMs=0;s.bugX=randomInt(s.rng,COLS);}}return s;}
  function pause(s){if(s.phase==='playing')s.phase='paused';else if(s.phase==='paused')s.phase='playing';return s;}
  return {COLS,ROWS,GROUND,START_DELAY,MIN_DELAY,BOMB_TICK,create,start,move,fire,advance,pause};
});

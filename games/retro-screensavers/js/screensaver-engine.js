/* Independent retro screensaver animation engine. MIT. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroScreensavers=api;})(globalThis,function(){
'use strict';
const NEAR=.12,FAR=1,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function random(seed=1985){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
function star(rng,initial=false){return {x:(rng()*2-1)*1.25,y:(rng()*2-1)*1.25,z:initial?NEAR+rng()*(FAR-NEAR):FAR};}
function create(count=320,seed=1985){if(!Number.isInteger(count)||count<1||count>2000)throw new RangeError('Invalid star count');const rng=random(seed);return {rng,stars:Array.from({length:count},()=>star(rng,true))};}
function project(s,w,h){const f=Math.min(w,h)*.5;return {x:w/2+s.x*f/s.z,y:h/2+s.y*f/s.z};}
function visible(p,w,h){return p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h;}
function advance(state,dt,speed,w,h){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(speed)||speed<0||w<=0||h<=0)throw new RangeError('Invalid animation settings');const segments=[];for(let i=0;i<state.stars.length;i++){let s=state.stars[i],before=project(s,w,h);s.z-=dt*speed*.22;if(s.z<=NEAR){state.stars[i]=star(state.rng);continue;}let after=project(s,w,h);if(!visible(after,w,h)){state.stars[i]=star(state.rng);continue;}if(visible(before,w,h))segments.push({from:before,to:after,depth:clamp(1-s.z,0,1)});}return segments;}
function pose(time,speed=1){if(!Number.isFinite(time)||time<0||!Number.isFinite(speed)||speed<0)throw new RangeError('Invalid animation time');const t=time*speed;return {x:.18*Math.sin(t*.71),y:.18*Math.sin(t*.91+.8),rx:25*Math.sin(t*.72),ry:(t*45)%360,rz:16*Math.sin(t*.43),scale:.86+.14*Math.cos(t*.57)};}
function normaliseText(value){return Array.from(String(value??'').replace(/[\r\n\t]/g,' ').trim()).slice(0,32).join('')||'RETRO ARCADE';}
// Independent surprise clock: active Starfield seconds, not star speed.
const INVADER_FRAMES=[
 ['..#.....#..','...#...#...','..#######..','.##.###.##.','###########','#.#######.#','#.#.....#.#','...##.##...'],
 ['..#.....#..','#..#...#..#','#.#######.#','###.###.###','###########','.#########.','..#.....#..','.#.......#.']
];
// Original pixel artwork. A different palette for each object keeps it recognisable.
function rotateSprite(rows){return Array.from({length:rows[0].length},(_,x)=>rows.map(row=>row[x]).reverse().join(''));}
const ROCK=[
 '....###....','..##+++##..','.##++#++##.','##+++##++#.',
 '#++oo+++###','##+oo+##++#','#++++##+++#','##+++o++##.',
 '.#+++++##..','..##++##...','....###....'
];
const rockFrames=[ROCK];for(let i=1;i<4;i++)rockFrames.push(rotateSprite(rockFrames[i-1]));
const SPRITES={
 invader:{frames:INVADER_FRAMES,palette:{'#':'#a5ed70'},fps:2,bob:.035},
 ufo:{frames:[
  ['.......###.......','.....##+++##.....','....#+++++++#....','..#############..','.##o##o###o##o##.','#################','..#############..','.....#####.......'],
  ['.......###.......','.....##+++##.....','....#+++++++#....','..#############..','.##*##*###*##*##.','#################','..#############..','.....#####.......']
 ],palette:{'#':'#a5b9c4','+':'#78e9fa','o':'#526779','*':'#ffe47c'},fps:2,bob:.025},
 asteroid:{frames:rockFrames,palette:{'#':'#98816d','+':'#b9a591','o':'#55483f'},fps:1.5,bob:.018},
 shuttle:{frames:[[
  '.....o###...............................',
  '.....o##+#..............................',
  '......o##+#.............................',
  '......o##+##............................',
  '......o###+##...........................',
  '......o####+##..........................',
  '.......o#######++.............####......',
  '.tteeeee##+++###+++..........##tot##....',
  '.tteeee#+++###################tttot##...',
  '.tteee#####ssssssssssssssssss###tttt##..',
  'tteeee##########ooo###oooott##o#######ot',
  'tteeee#########o+++++++ttt############tt',
  'tteeeett####o++++++#+tt##############tt.',
  'tteeeeeeto+++++++##ttttttttttttttttttt..',
  '....eeeee++++++##+ttttttttttttttt.......',
  '........o######+ot......................',
  '........+++++++tt.......................',
  '.......tttttttt.........................'
 ]],palette:{'#':'#f0f2f4','+':'#b3c1cc','o':'#657783','t':'#303944','e':'#8d969f','s':'#ffffff'},fps:1,bob:.008,facesRight:true,displayWidth:19},
 satellite:{frames:[
  ['.....................','..........#..........','..........#..........','.........###.........','#######.#####.#######','#o+o+o###***###o+o+o#','#o+o+o###***###o+o+o#','#######.#####.#######','.........###.........','..........#..........','.....................']
 ],palette:{'#':'#c5d1dd','+':'#638bdf','o':'#234984','*':'#e6bb65'},fps:1,bob:0}
};
// Pad shorter rows to the sprite width; all frames share a common rectangular grid.
for(const sprite of Object.values(SPRITES)){
 const width=Math.max(...sprite.frames.flat().map(row=>row.length));
 sprite.frames=sprite.frames.map(rows=>rows.map(row=>row.padEnd(width,'.')));
}
const SURPRISE_TYPES=Object.freeze(Object.keys(SPRITES));
function invaderWait(rng){return 25+45*rng();}
function createSurprise(seed=1985,mode='mixed'){
 if(!['off','invader','mixed'].includes(mode))throw new RangeError('Invalid surprise mode');
 const rng=random(seed);return {rng,mode,wait:invaderWait(rng),flight:null};
}
// Keep the original invader-only engine entry points for existing tests and callers.
function createInvader(seed=1985){return createSurprise(seed,'invader');}
function advanceSurprise(state,dt){
 if(!Number.isFinite(dt)||dt<0)throw new RangeError('Invalid surprise time');
 if(state.mode==='off')return null;
 while(dt>0){
  if(!state.flight){
   if(dt<state.wait){state.wait-=dt;break;}
   dt-=state.wait;state.wait=0;
   const kind=state.mode==='mixed'?SURPRISE_TYPES[Math.floor(state.rng()*SURPRISE_TYPES.length)]:'invader';
   state.flight={kind,elapsed:0,duration:8+4*state.rng(),direction:state.rng()<.5?1:-1,y:.24+.52*state.rng(),phase:state.rng()*Math.PI*2};
  }else{
   const remaining=state.flight.duration-state.flight.elapsed;
   if(dt<remaining){state.flight.elapsed+=dt;break;}
   dt-=remaining;state.flight=null;state.wait=invaderWait(state.rng);
  }
 }
 return surprisePose(state);
}
function surprisePose(state){
 const f=state.flight;if(!f||state.mode==='off')return null;
 const sprite=SPRITES[f.kind],p=clamp(f.elapsed/f.duration,0,1),x=-.12+1.24*p;
 return {kind:f.kind,direction:f.direction,x:f.direction===1?x:1-x,y:f.y+sprite.bob*Math.sin(p*Math.PI*2+f.phase),frame:Math.floor(f.elapsed*sprite.fps)%sprite.frames.length};
}
const advanceInvader=advanceSurprise,invaderPose=surprisePose;
return {NEAR,FAR,random,star,create,project,visible,advance,pose,normaliseText,INVADER_FRAMES,SPRITES,SURPRISE_TYPES,createSurprise,advanceSurprise,surprisePose,createInvader,advanceInvader,invaderPose};
});

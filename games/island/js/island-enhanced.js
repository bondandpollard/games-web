/* Retro Island — deterministic enhanced animation model. MIT. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IslandEnhanced=api;})(globalThis,function(){
'use strict';
const WIDTH=800,HEIGHT=640,HORIZON=238,PERIOD=12,DAY_LENGTH=96;
const TIMES=['day','sunset','night','cycle'],MODES=['auto','calm','rough'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const LIGHTS={day:{skyTop:[30,133,192],skyBottom:[185,240,226],seaTop:[15,121,150],seaBottom:[5,68,106],sand:[243,211,140],foliage:[45,130,70],light:[255,244,202],cloud:[251,253,239],stars:0},sunset:{skyTop:[79,63,126],skyBottom:[255,172,112],seaTop:[132,99,133],seaBottom:[36,48,86],sand:[209,152,103],foliage:[56,86,64],light:[255,178,104],cloud:[251,177,150],stars:.18},night:{skyTop:[8,16,45],skyBottom:[44,78,107],seaTop:[28,67,91],seaBottom:[8,22,49],sand:[108,123,133],foliage:[24,60,61],light:[162,210,240],cloud:[87,110,140],stars:1}};
function blend(a,b,t){const out={};for(const k of Object.keys(a))out[k]=Array.isArray(a[k])?a[k].map((x,i)=>mix(x,b[k][i],t)):mix(a[k],b[k],t);return out;}
function create(){return {time:0,mode:'auto',day:'day'};}
function advance(s,seconds,speed=1){if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(speed)||speed<0||!Number.isFinite(seconds*speed)||!Number.isFinite(s.time+seconds*speed))throw new RangeError('Invalid animation time');s.time+=seconds*speed;return s;}
function setMode(s,mode){if(!MODES.includes(mode))throw new RangeError('Invalid sea mode');s.mode=mode;}
function setDay(s,day){if(!TIMES.includes(day))throw new RangeError('Invalid time of day');s.day=day;}
function sea(s){return s.mode==='auto'?(Math.floor(s.time/PERIOD)%2?'rough':'calm'):s.mode;}
function swell(s){if(s.mode==='calm')return 0;if(s.mode==='rough')return 1;const p=s.time%(PERIOD*2);return p<PERIOD?smooth((p-PERIOD+2)/2):1-smooth((p-PERIOD*2+2)/2);}
// Illustrative east (left) to west (right) sky paths. The Moon rises a
// little later and at different horizon bearings; this is not an ephemeris.
function celestial(time){
 const angle=(time%DAY_LENGTH)/DAY_LENGTH*Math.PI*2;
 const lunarAngle=angle-Math.PI-.20;
 const sunX=400+300*Math.sin(angle),sunY=HORIZON-160*Math.cos(angle);
 const moonX=467.5+287.5*Math.sin(lunarAngle),moonY=HORIZON-165*Math.cos(lunarAngle);
 // Disc is clipped by the horizon; ease glow/reflection as it disappears.
 const visibility=(y,r)=>smooth((HORIZON+r-y)/r);
 return {sunX,sunY,moonX,moonY,sun:visibility(sunY,27),moon:visibility(moonY,18)};
}
function lighting(s){
 if(s.day!=='cycle'){
  const time={day:0,sunset:22,night:48}[s.day];
  return Object.assign(blend(LIGHTS[s.day],LIGHTS[s.day],0),celestial(time));
 }
 const p=(s.time%DAY_LENGTH)/DAY_LENGTH*4;
 const sequence=['day','sunset','night','sunset','day'];const i=Math.floor(p);
 return Object.assign(blend(LIGHTS[sequence[i]],LIGHTS[sequence[i+1]],smooth(p-i)),celestial(s.time));
}
function wave(x,depth,time,rough){const a=1+rough*2.4;return a*(Math.sin(x*.032+depth*.48-time*2.05)+.36*Math.sin(x*.068-depth*.28+time*1.55));}
function palmSway(time,rough,phase=0){return (2.1+rough*5.8)*Math.sin(time*1.45+phase)+(.8+rough*1.1)*Math.sin(time*2.7+phase*.7);}
function cloudX(initial,time,speed){const span=WIDTH+340;return ((initial+170+time*speed)%span+span)%span-170;}
function random(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
return {WIDTH,HEIGHT,HORIZON,PERIOD,DAY_LENGTH,TIMES,MODES,create,advance,setMode,setDay,sea,swell,celestial,lighting,wave,palmSway,cloudX,random};
});

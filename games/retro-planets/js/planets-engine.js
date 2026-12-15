(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Planets=api;})(typeof globalThis==='undefined'?this:globalThis,function(){'use strict';
const TAU=2*Math.PI;
// Rounded orbital elements from NASA NSSDC Planetary Fact Sheet. Phases are illustrative.
const planets=[
 ['Mercury',57.9,88,.206,'#c5b6a2'],['Venus',108.2,224.7,.007,'#f3cf78'],['Earth',149.6,365.2,.017,'#64cfff'],['Mars',228,687,.094,'#ff795c'],['Jupiter',778.5,4331,.049,'#e9ac79'],['Saturn',1432,10747,.052,'#efdd9b'],['Uranus',2867,30589,.047,'#87e5dd'],['Neptune',4515,59800,.010,'#8a9bff'],['Pluto',5906.4,90560,.244,'#d4c6bd']
].map(([name,distance,period,e,colour],i)=>Object.freeze({name,a:distance/149.6,period,e,colour,phase:(i*2.399963229728653)%TAU,orientation:i*.43,dwarf:i===8}));Object.freeze(planets);
function wrap(a){return ((a%TAU)+TAU)%TAU;}
function eccentricAnomaly(M,e){if(!Number.isFinite(M)||!Number.isFinite(e)||e<0||e>=1)throw new RangeError('Invalid orbit');M=wrap(M);let E=M;for(let i=0;i<32;i++){const delta=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=delta;if(Math.abs(delta)<1e-12)return E;} // Guaranteed fallback for eccentricities near one.
let lo=0,hi=TAU;for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(mid-e*Math.sin(mid)<M)lo=mid;else hi=mid;}return (lo+hi)/2;}
function point(p,E,mode='kepler'){const e=mode==='circle'?0:p.e;const x=p.a*(Math.cos(E)-e),y=p.a*Math.sqrt(1-e*e)*Math.sin(E);const c=Math.cos(p.orientation),s=Math.sin(p.orientation);return {x:x*c-y*s,y:x*s+y*c,r:Math.hypot(x,y)};}
function position(p,days,mode='kepler'){const M=wrap(p.phase+TAU*(days%p.period)/p.period);return point(p,eccentricAnomaly(M,mode==='circle'?0:p.e),mode);}
function scale(p,view){return view==='compressed'?1/Math.sqrt(p.a):1;}
function orbit(p,mode,steps=180){return Array.from({length:steps+1},(_,i)=>point(p,TAU*i/steps,mode));}
function visible(view,pluto){return planets.filter(p=>(pluto||!p.dwarf)&&(view!=='inner'||p.a<2));}
function extent(view,pluto){return Math.max(...visible(view,pluto).map(p=>p.a*(1+p.e)*scale(p,view)));}
return {TAU,planets,wrap,eccentricAnomaly,point,position,scale,orbit,visible,extent};});

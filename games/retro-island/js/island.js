/* Browser controller — local animation only. */
'use strict';
(()=>{
 const E=RetroIsland,$=id=>document.getElementById(id),stage=$('stage'),ctx=$('island').getContext('2d'),pixels=E.createScene();
 let state=E.create(),paused=matchMedia('(prefers-reduced-motion: reduce)').matches,last=null,frame=0,previous='';
 function draw(){const p=E.palette(state),key=p.join();if(key!==previous){ctx.putImageData(new ImageData(E.rgba(pixels,p),E.WIDTH,E.HEIGHT),0,0);previous=key;}$('sea-status').textContent=E.sea(state)==='calm'?'Calm sea':'Turbulent sea';}
 function refresh(){$('pause').textContent=paused?'Resume':'Pause';$('pause').setAttribute('aria-pressed',String(paused));$('status').textContent=paused?'Animation paused.':'Animation running.';}
 function start(){if(!frame&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);}
 function tick(now){frame=0;if(paused||document.hidden){last=null;return;}const dt=last===null?0:Math.min(.1,(now-last)/1000);last=now;E.advance(state,dt,Number($('speed').value));draw();start();}
 function toggle(){paused=!paused;last=null;if(paused&&frame){cancelAnimationFrame(frame);frame=0;}refresh();start();}
 function fullState(){const full=document.fullscreenElement===stage||stage.classList.contains('expanded');$('exit').hidden=!full;$('fullscreen').textContent=full?'Exit full screen':'Full screen';}
 async function fullscreen(){if(document.fullscreenElement===stage){await document.exitFullscreen();return;}if(stage.classList.contains('expanded')){stage.classList.remove('expanded');fullState();return;}try{if(!stage.requestFullscreen)throw Error('Unsupported');await stage.requestFullscreen();}catch{stage.classList.add('expanded');fullState();}}
 $('sea').addEventListener('change',()=>{E.setMode(state,$('sea').value);draw();});$('speed').addEventListener('input',()=>{$('speed-value').value=$('speed').value+'×';});$('pause').addEventListener('click',toggle);$('fullscreen').addEventListener('click',fullscreen);$('exit').addEventListener('click',fullscreen);document.addEventListener('fullscreenchange',fullState);
 $('reset').addEventListener('click',()=>{state=E.create();$('sea').value='auto';$('speed').value='1';$('speed-value').value='1×';last=null;draw();});document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}start();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('expanded')){stage.classList.remove('expanded');fullState();return;}if(e.target.matches('button,input,select,a,textarea,summary')||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if(e.code==='Space'){e.preventDefault();toggle();}else if(e.key.toLowerCase()==='f'){e.preventDefault();fullscreen();}});
 draw();refresh();start();
})();

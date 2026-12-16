/* Browser controller; the indexed framebuffer is generated only once. */
'use strict';
(()=>{
 const E=RetroSpaceOdyssey,$=id=>document.getElementById(id),stage=$('stage'),ctx=$('scene').getContext('2d'),pixels=E.createScene();
 let state=E.create(),paused=matchMedia('(prefers-reduced-motion: reduce)').matches,last=null,frame=0,previous='';
 const swatches=Array.from({length:16},(_,i)=>{const el=document.createElement('div');el.className='swatch';const chip=document.createElement('i');el.append(chip,String(i));$('palette').append(el);return {el,chip};});
 function draw(){const p=E.palette(state.phase,$('ships').checked),key=p.join();if(key===previous)return;ctx.putImageData(new ImageData(E.rgba(pixels,p),E.WIDTH,E.HEIGHT),0,0);previous=key;$('phase').textContent=`Palette phase ${state.phase+1} / ${E.PHASES}`;swatches.forEach(({el,chip},i)=>{chip.style.backgroundColor=p[i];el.title=`Logical ${i}: ${p[i]}`;el.setAttribute('aria-label',el.title);});}
 function refresh(){$('pause').textContent=paused?'Resume':'Pause';$('pause').setAttribute('aria-pressed',String(paused));$('status').textContent=paused?'Animation paused.':'Animation running.';}
 function start(){if(!frame&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);}
 function tick(now){frame=0;if(paused||document.hidden){last=null;return;}const dt=last===null?0:Math.min(.1,(now-last)/1000);last=now;E.advance(state,dt,Number($('speed').value));draw();start();}
 function setPaused(value){paused=value;last=null;if(paused&&frame){cancelAnimationFrame(frame);frame=0;}refresh();start();}
 function fullState(){const full=document.fullscreenElement===stage||stage.classList.contains('expanded');$('exit').hidden=!full;$('fullscreen').textContent=full?'Exit full screen':'Full screen';}
 async function fullscreen(){if(document.fullscreenElement===stage){await document.exitFullscreen();return;}if(stage.classList.contains('expanded')){stage.classList.remove('expanded');fullState();return;}try{if(!stage.requestFullscreen)throw Error('Unsupported');await stage.requestFullscreen();}catch{stage.classList.add('expanded');fullState();}}
 $('ships').addEventListener('change',draw);$('speed').addEventListener('input',()=>{$('speed-value').value=$('speed').value+'×';});$('pause').addEventListener('click',()=>setPaused(!paused));$('step').addEventListener('click',()=>{setPaused(true);E.step(state);draw();});$('fullscreen').addEventListener('click',fullscreen);$('exit').addEventListener('click',fullscreen);document.addEventListener('fullscreenchange',fullState);
 $('reset').addEventListener('click',()=>{state=E.create();$('ships').checked=true;$('speed').value='1';$('speed-value').value='1×';last=null;draw();});document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}start();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('expanded')){stage.classList.remove('expanded');fullState();return;}if(e.target.matches('button,input,select,a,textarea,summary')||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if(e.code==='Space'){e.preventDefault();setPaused(!paused);}else if(e.key.toLowerCase()==='f'){e.preventDefault();fullscreen();}});
 draw();refresh();start();
})();

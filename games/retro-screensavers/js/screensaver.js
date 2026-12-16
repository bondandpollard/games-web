/* Browser animation and full-screen controller. */
'use strict';
(()=>{
 const E=RetroScreensavers,$=id=>document.getElementById(id),stage=$('stage'),canvas=$('stars'),ctx=canvas.getContext('2d'),model=$('text-model'),motion=$('text-motion');
 const defaults={mode:'stars',message:'RETRO ARCADE','text-colour':'#66e0ef',motion:'tumble',density:'320','star-colour':'white',trails:true,surprise:'mixed',speed:'1'};
 let field=E.create(320),time=0,last=null,frame=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,w=1,h=1,segments=[];
 const newSurprise=()=>E.createSurprise(Math.floor(Math.random()*4294967296),$('surprise').value);
 let surprise=newSurprise();
 function drawSurprise(){
  if($('surprise').value==='off')return;
  const p=E.surprisePose(surprise);if(!p)return;
  const sprite=E.SPRITES[p.kind],rows=sprite.frames[p.frame],width=rows[0].length,height=rows.length;
  // Detailed sprites retain their original apparent size, not their new pixel count.
  const logicalWidth=sprite.displayWidth||width;
  const baseUnit=Math.max(1,Math.min(5,Math.floor(Math.min(w,h)/100),Math.floor(w*.22/logicalWidth)));
  const unit=baseUnit*logicalWidth/width;
  const left=Math.round(p.x*w-width*unit/2),top=Math.round(p.y*h-height*unit/2),flip=sprite.facesRight&&p.direction<0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const ink=sprite.palette[rows[y][flip?width-1-x:x]];
   if(ink){ctx.fillStyle=ink;const x0=Math.round(x*unit),x1=Math.round((x+1)*unit),y0=Math.round(y*unit),y1=Math.round((y+1)*unit);ctx.fillRect(left+x0,top+y0,x1-x0,y1-y0);}
  }
 }
 function colour(i,depth){const v=Math.round(90+165*depth);switch($('star-colour').value){case 'blue':return `rgb(${Math.round(v*.55)},${Math.round(v*.82)},${v})`;case 'amber':return `rgb(${v},${Math.round(v*.72)},${Math.round(v*.28)})`;case 'rainbow':return `hsl(${i*137.5%360} 75% ${35+40*depth}%)`;default:return `rgb(${v},${v},${v})`;}}
 function drawStars(){ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);if($('trails').checked){for(let i=0;i<segments.length;i++){const s=segments[i];ctx.strokeStyle=colour(i,s.depth);ctx.lineWidth=.6+s.depth*2;ctx.beginPath();ctx.moveTo(s.from.x,s.from.y);ctx.lineTo(s.to.x,s.to.y);ctx.stroke();}}for(let i=0;i<field.stars.length;i++){const s=field.stars[i],p=E.project(s,w,h),d=1-s.z;if(!E.visible(p,w,h))continue;ctx.fillStyle=colour(i,d);ctx.beginPath();ctx.arc(p.x,p.y,.45+d*1.8,0,Math.PI*2);ctx.fill();}drawSurprise();}
 function rebuildText(){const text=E.normaliseText($('message').value),color=$('text-colour').value;model.replaceChildren();let size=Math.min(h*.25,w*.2,170);ctx.font=`900 ${size}px Arial`;const measured=ctx.measureText(text).width;if(measured>w*.63)size*=w*.63/measured;model.style.fontSize=`${Math.max(8,size)}px`;const depth=Math.max(4,Math.min(24,size*.22));for(let i=0;i<=12;i++){const layer=document.createElement('span');layer.className=i===12?'layer face':'layer';layer.textContent=text;layer.style.color=color;layer.style.filter=i===12?'brightness(1.12)':`brightness(${.32+.035*i})`;layer.style.transform=`translate(-50%,-50%) translateZ(${(i/12-.5)*depth}px)`;model.append(layer);}const back=document.createElement('span');back.className='layer face';back.textContent=text;back.style.color=color;back.style.transform=`translate(-50%,-50%) translateZ(${-depth/2-.1}px) rotateY(180deg)`;model.append(back);}
 function drawText(){const p=E.pose(time),spin=$('motion').value==='spin';motion.style.transform=`translate3d(${spin?0:p.x*w}px,${spin?0:p.y*h}px,0) rotateX(${spin?0:p.rx}deg) rotateY(${p.ry}deg) rotateZ(${spin?0:p.rz}deg) scale(${p.scale})`;}
 function draw(){if($('mode').value==='stars')drawStars();else drawText();}
 function resize(){const r=stage.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);segments=[];rebuildText();draw();}
 function tick(now){frame=0;if(paused||document.hidden){last=null;return;}const dt=last===null?0:Math.min(.1,(now-last)/1000);last=now;const speed=Number($('speed').value);time+=dt*speed;if($('mode').value==='stars'){segments=E.advance(field,dt,speed,w,h);E.advanceSurprise(surprise,dt);}draw();start();}
 function start(){if(!frame&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);}
 function refreshStatus(){const mode=$('mode').value==='stars'?'Starfield':'3D text';$('status').textContent=`${mode} ${paused?'paused':'running'}.`;for(const id of ['pause','stage-pause']){$(id).textContent=paused?'Resume':'Pause';$(id).setAttribute('aria-label',paused?'Resume animation':'Pause animation');}}
 function toggle(){paused=!paused;last=null;if(paused&&frame){cancelAnimationFrame(frame);frame=0;}refreshStatus();start();}
 function mode(){const text=$('mode').value==='text';canvas.hidden=text;$('text-scene').hidden=!text;$('text-settings').hidden=!text;$('star-settings').hidden=text;refreshStatus();draw();}
 function fullState(){const full=document.fullscreenElement===stage||stage.classList.contains('expanded');$('exit').hidden=!full;$('fullscreen').textContent=full?'Exit full screen':'Full screen';resize();}
 async function fullscreen(){if(document.fullscreenElement===stage){await document.exitFullscreen();return;}if(stage.classList.contains('expanded')){stage.classList.remove('expanded');fullState();return;}try{if(!stage.requestFullscreen)throw Error('Unsupported');await stage.requestFullscreen();}catch{stage.classList.add('expanded');fullState();}}
 $('surprise').addEventListener('change',()=>{surprise=newSurprise();draw();});
 $('mode').addEventListener('change',mode);$('density').addEventListener('input',()=>{const n=Number($('density').value);$('density-value').value=n;field=E.create(n);segments=[];draw();});$('speed').addEventListener('input',()=>{$('speed-value').value=Number($('speed').value).toFixed(2).replace(/0$/,'');});for(const id of ['star-colour','trails','motion'])$(id).addEventListener('input',draw);for(const id of ['message','text-colour'])$(id).addEventListener('input',()=>{rebuildText();draw();});for(const id of ['pause','stage-pause'])$(id).addEventListener('click',toggle);for(const id of ['fullscreen','exit'])$(id).addEventListener('click',fullscreen);document.addEventListener('fullscreenchange',fullState);document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}start();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('expanded')){stage.classList.remove('expanded');fullState();return;}if(e.target.matches('input,select,textarea,button,a')||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if(e.code==='Space'){e.preventDefault();toggle();}else if(e.key.toLowerCase()==='f'){e.preventDefault();fullscreen();}});
 $('reset').addEventListener('click',()=>{for(const [id,value] of Object.entries(defaults)){if($(id).type==='checkbox')$(id).checked=value;else $(id).value=value;}field=E.create(320);surprise=newSurprise();segments=[];time=0;last=null;$('density-value').value=320;$('speed-value').value='1.0';rebuildText();mode();});
 new ResizeObserver(resize).observe(stage);resize();mode();start();
})();

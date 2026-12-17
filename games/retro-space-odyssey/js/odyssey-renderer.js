/* Canvas presentation of the enhanced scene. */
'use strict';
window.OdysseyRenderer=(()=>{
 const E=OdysseyEnhanced;
 function create(ctx){
  const stars=E.createStars(),globes=E.worlds.map(p=>{const mesh=E.mesh(p),tex=E.texture(p),canvas=document.createElement('canvas');canvas.width=canvas.height=mesh.size;const c=canvas.getContext('2d');return {p,mesh,tex,canvas,c,image:c.createImageData(mesh.size,mesh.size)};});
  const background=document.createElement('canvas');background.width=E.WIDTH;background.height=E.HEIGHT;const bg=background.getContext('2d');bg.fillStyle='#02040e';bg.fillRect(0,0,E.WIDTH,E.HEIGHT);
  for(const [x,y,r,color] of [[180,440,350,'rgba(22,44,103,.34)'],[675,160,330,'rgba(67,35,105,.22)'],[380,270,270,'rgba(15,58,98,.22)']]){const g=bg.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');bg.fillStyle=g;bg.fillRect(0,0,E.WIDTH,E.HEIGHT);}
  function ship(pos){ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(pos.heading);ctx.scale(pos.scale,pos.scale);ctx.shadowBlur=8;ctx.shadowColor='#ffba57';ctx.fillStyle='#ffb44e';ctx.beginPath();ctx.moveTo(-8,-2);ctx.lineTo(-21,0);ctx.lineTo(-8,2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#e0edf7';ctx.strokeStyle='#879bbd';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-6,-8);ctx.lineTo(-3,-3);ctx.lineTo(-12,-3);ctx.lineTo(-12,3);ctx.lineTo(-3,3);ctx.lineTo(-6,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#60dbf8';ctx.beginPath();ctx.ellipse(5,0,4,1.8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd978';ctx.fillRect(-11,-2,3,4);ctx.restore();}
  function orbit(o){const p=E.worlds[o.world];ctx.save();ctx.translate(p.x,p.y);ctx.rotate(o.angle);ctx.strokeStyle='rgba(128,206,247,.20)';ctx.setLineDash([2,5]);ctx.beginPath();ctx.ellipse(0,0,o.rx,o.ry,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  function draw(time,options){ctx.drawImage(background,0,0);for(const s of stars){const p=E.starPosition(s,time);ctx.fillStyle=s.tint<.2?`rgba(174,208,255,${s.brightness})`:s.tint>.86?`rgba(255,218,160,${s.brightness})`:`rgba(235,244,255,${s.brightness})`;ctx.beginPath();ctx.arc(p.x,p.y,s.size,0,Math.PI*2);ctx.fill();if(s.size>1&&s.brightness>.87){ctx.fillRect(p.x-3,p.y-.35,6,.7);ctx.fillRect(p.x-.35,p.y-3,.7,6);}}
   const positions=E.orbits.map(o=>({o,pos:E.shipPosition(o,time)}));
   globes.forEach(({p,mesh,tex,canvas,c,image},i)=>{const ships=positions.filter(s=>s.o.world===i);if(options.ships&&options.orbits)ships.forEach(s=>orbit(s.o));if(options.ships)ships.filter(s=>s.pos.depth<0).forEach(s=>ship(s.pos));
    const halo=ctx.createRadialGradient(p.x,p.y,p.r*.94,p.x,p.y,p.r*1.075);halo.addColorStop(0,p.air+'00');halo.addColorStop(.40,p.air+'37');halo.addColorStop(1,p.air+'00');ctx.fillStyle=halo;ctx.fillRect(p.x-p.r*1.08,p.y-p.r*1.08,p.r*2.16,p.r*2.16);
    E.paint(mesh,tex,p.phase+time*p.spin/(Math.PI*2),options.grid,image.data);c.putImageData(image,0,0);ctx.drawImage(canvas,p.x-p.r,p.y-p.r);if(options.ships)ships.filter(s=>s.pos.depth>=0).forEach(s=>ship(s.pos));
   });
  }
  return {draw};
 }
 return {create};
})();

/* Original vector-display rendering. No film assets or external dependencies. */
(function(root){'use strict';const E=root.OrbitalDescent,TAU=Math.PI*2,stars=E.stars();
function line(c,pts,close=false){if(!pts.length)return;c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);if(close)c.closePath();c.stroke();}
function text(c,s,x,y,size=14,colour='#87b6d5',align='left'){c.font=`${size}px ui-monospace, Consolas, monospace`;c.fillStyle=colour;c.textAlign=align;c.fillText(s,x,y);}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();}
function globe(c,s,cx,cy,r){
 c.save();c.translate(cx,cy);c.fillStyle='#06131d';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.lineWidth=1;
 const points=(coords,colour)=>{c.strokeStyle=colour;let segment=[];for(const [lat,lon] of coords){const p=E.sphere(lat,lon,s.rotation);if(p.z>=0){segment.push({x:p.x*r,y:-p.y*r});}else{line(c,segment);segment=[];}}line(c,segment);};
 for(let lat=-60;lat<=60;lat+=15)points(Array.from({length:145},(_,i)=>[lat*Math.PI/180,i*TAU/144]),'#28637e');
 for(let lon=0;lon<360;lon+=15)points(Array.from({length:91},(_,i)=>[-Math.PI/2+i*Math.PI/90,lon*Math.PI/180]),'#3482a0');
 // Procedural land outlines: fictional geography, defined as closed spherical curves.
 for(const [lat,lon,a,b,seed] of [[.35,.2,.43,.54,1],[-.3,1.8,.38,.47,2],[.25,3.5,.63,.52,3],[-.48,4.7,.3,.55,4],[.65,5.8,.23,.34,5]]){
  const coords=Array.from({length:181},(_,i)=>{const t=i*TAU/180,j=1+.19*Math.sin(5*t+seed)+.13*Math.cos(9*t-seed);return [lat+a*Math.sin(t)*j,lon+b*Math.cos(t)*j];});points(coords,'#c17c52');
 }
 c.strokeStyle='#66c8ed';c.lineWidth=1.8;circle(c,0,0,r);c.restore();
}
function render(c,s,options={}){
 const w=c.canvas.width,h=c.canvas.height,scale=w/1000;c.save();c.scale(scale,scale);const W=1000,H=h/scale;
 c.fillStyle='#030811';c.fillRect(0,0,W,H);
 for(const p of stars){c.globalAlpha=p.alpha;c.fillStyle='#b3cde2';c.fillRect(p.x*W,p.y*H,p.size,p.size);}c.globalAlpha=1;
 // Fine reference grid and instrument borders remain stationary.
 c.strokeStyle='#102b40';c.lineWidth=1;for(let x=50;x<W;x+=50)line(c,[{x,y:0},{x,y:H}]);for(let y=50;y<H;y+=50)line(c,[{x:0,y},{x:W,y}]);
 const cx=725-70*s.u,cy=346+105*s.u,r=166+128*s.u;
 globe(c,s,cx,cy,r);
 c.save();c.translate(cx,cy);c.rotate(-.42+s.roll*.45);c.strokeStyle='#a26743';c.setLineDash([7,8]);c.beginPath();c.ellipse(0,0,r*1.48,r*.36,0,0,TAU);c.stroke();c.setLineDash([]);c.restore();
 text(c,'TARGET / AURELIA',cx,cy-r-13,12,'#78a4ba','center');
 // Perspective guidance gates. Rail connections join corresponding world-space corners.
 const gs=E.gates(s,W,H);c.save();c.beginPath();c.rect(12,12,W-24,H-24);c.clip();
 if(options.rails!==false){for(let j=0;j<4;j++){c.strokeStyle='#397d74';c.lineWidth=1;line(c,gs.map(g=>g.corners[j]));}}
 for(let i=0;i<gs.length;i++){const g=gs[i],near=1-Math.min(1,g.z/E.FAR);c.globalAlpha=g.opacity*(.32+.68*near);c.lineWidth=1+near*1.4;c.strokeStyle=i===gs.length-1?'#d4fbb5':'#8ed9ae';if(options.glow!==false){c.shadowColor='#79efb1';c.shadowBlur=6;}line(c,g.corners,true);c.shadowBlur=0;const a=g.corners[0];if(a.x>25&&a.x<W-95&&a.y>55&&a.y<H-22)text(c,'G'+String(g.id).padStart(2,'0'),a.x+5,a.y-5,11,'#a5e8b8');}
 c.globalAlpha=1;c.restore();
 // Screen-centred reticle and roll scale are deliberately independent of tunnel geometry.
 const rx=W*.43,ry=H*.51;c.strokeStyle='#73d8ff';c.lineWidth=1.5;for(const sign of [-1,1]){line(c,[{x:rx+sign*17,y:ry},{x:rx+sign*43,y:ry},{x:rx+sign*43,y:ry+9}]);line(c,[{x:rx,y:ry+sign*15},{x:rx,y:ry+sign*28}]);}circle(c,rx,ry,6);
 c.strokeStyle='#416d8e';c.lineWidth=1;for(let i=-5;i<=5;i++){const x=rx+i*28;line(c,[{x,y:42},{x,y:42+(i%5===0?13:6)}]);}text(c,'HDG '+s.heading.toFixed(1).padStart(5,'0'),rx,26,14,'#89d9f8','center');
 const margin=18; c.strokeStyle='#4086b5';c.lineWidth=2;for(const [x,y,dx,dy] of [[margin,margin,1,1],[W-margin,margin,-1,1],[margin,H-margin,1,-1],[W-margin,H-margin,-1,-1]])line(c,[{x:x+dx*40,y},{x,y},{x,y:y+dy*40}]);
 text(c,'GUIDANCE / FORWARD VECTOR',30,32,13,'#83c4ed');text(c,'SIMULATED APPROACH',30,H-32,13,'#83c4ed');text(c,'GATES IN VIEW '+String(gs.length).padStart(2,'0'),W-30,H-32,13,'#91dfad','right');
 if(s.u===1){c.fillStyle='#071824e8';c.fillRect(226,H*.40,548,116);c.strokeStyle='#91dfad';c.strokeRect(226,H*.40,548,116);text(c,'APPROACH COMPLETE',500,H*.40+49,27,'#b6f5be','center');text(c,'DEMO RESTARTING / '+Math.ceil(E.DURATION-s.t)+' SEC',500,H*.40+79,15,'#83c4ed','center');}
 if(options.scanlines!==false){c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);}
 c.restore();
}
root.DescentRenderer={render};})(globalThis);

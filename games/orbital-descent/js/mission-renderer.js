/* Orbital Descent — original procedural vector and terrain renderer. */
(function(root){
    'use strict';
    const E=root.DescentMission,D=root.OrbitalDescent,TAU=Math.PI*2,W=1000,H=720;
    const stars=D.stars(230,1979);
    const rgb=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
    const line=(c,pts,close=false)=>{if(pts.length<2)return;c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);if(close)c.closePath();c.stroke();};
    const segment=(c,x1,y1,x2,y2)=>line(c,[{x:x1,y:y1},{x:x2,y:y2}]);
    function text(c,t,x,y,size=15,colour='#a5dcef',align='left',weight='500'){
        c.font=weight+' '+size+'px ui-monospace, Consolas, monospace';c.fillStyle=colour;c.textAlign=align;c.fillText(t,x,y);
    }
    function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();}
    function poly(c,points,colour,stroke){
        if(points.length<3)return;c.beginPath();c.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
        c.closePath();c.fillStyle=colour;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}
    }
    function globe(c,s,x,y,r){
        c.save();c.translate(x,y);
        // Lit limb and a restrained wireframe overlay.
        const g=c.createRadialGradient(-r*.33,-r*.36,r*.04,0,0,r);
        g.addColorStop(0,'#304654');g.addColorStop(.58,'#172d3b');g.addColorStop(.83,'#102335');g.addColorStop(1,'#04101c');
        c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.clip();
        const rot=s.time*.056+s.yaw*E.DEG*.3;
        const curve=(coords,colour)=>{
            c.strokeStyle=colour;c.lineWidth=1.25;let points=[];
            for(const [lat,lon] of coords){const p=D.sphere(lat,lon,rot);
                if(p.z>=0)points.push({x:p.x*r,y:-p.y*r});else{line(c,points);points=[];}}
            line(c,points);
        };
        for(let lat=-75;lat<=75;lat+=15)curve(Array.from({length:145},(_,i)=>[lat*E.DEG,i*TAU/144]),'#365d70');
        for(let lon=0;lon<360;lon+=15)curve(Array.from({length:91},(_,i)=>[-Math.PI/2+i*Math.PI/90,lon*E.DEG]),'#365d70');
        for(const [lat,lon,a,b,k] of [[.35,.2,.43,.54,1],[-.3,1.8,.38,.47,2],[.25,3.5,.63,.52,3],[-.48,4.7,.3,.55,4],[.65,5.8,.23,.34,5]]){
            curve(Array.from({length:161},(_,i)=>{const t=i*TAU/160,j=1+.19*Math.sin(5*t+k)+.13*Math.cos(9*t-k);return [lat+a*Math.sin(t)*j,lon+b*Math.cos(t)*j];}),'#d09a6e');
        }
        c.restore();c.strokeStyle='#83d3ed';c.lineWidth=2;circle(c,x,y,r);
        c.strokeStyle='#76a9bc55';c.lineWidth=1;circle(c,x,y,r+7);
    }
    function starfield(c,s){
        c.fillStyle='#030912';c.fillRect(0,0,W,H);
        for(const p of stars){
            const x=((p.x*W-s.yaw*2.1)%W+W)%W,y=((p.y*H+s.pitch*2)%H+H)%H;
            c.globalAlpha=p.alpha;c.fillStyle='#dcf0ff';c.fillRect(x,y,p.size,p.size);
        }c.globalAlpha=1;
    }
    function orbit(c,s,options){
        starfield(c,s);
        c.save();c.translate(W*.5,H*.5);c.rotate(-s.roll*E.DEG*.66);c.translate(-W*.5,-H*.5);
        const r=E.planetRadius(s.altitude),x=585-s.yaw*3.0,y=365+s.pitch*3.2+r*.12;
        globe(c,s,x,y,r);
        c.strokeStyle='#aa835d80';c.setLineDash([8,9]);c.beginPath();c.ellipse(x,y,r*1.52,r*.32,-.3,0,TAU);c.stroke();c.setLineDash([]);
        c.restore();
        // Guidance gates share a single moving reference, shifted by actual craft attitude and ground offset.
        if(options.guidance!==false){
            const progress=E.telemetry(s).progress,travel=progress*8400;
            const gs=D.gates({travel,roll:-s.roll*E.DEG},W,H);
            const shiftX=-s.yaw*3-s.x*.055,shiftY=s.pitch*3+s.z*.045;
            const offset=p=>({x:p.x+shiftX,y:p.y+shiftY});
            c.save();c.beginPath();c.rect(16,16,W-32,H-32);c.clip();
            for(let j=0;j<4;j++){c.strokeStyle='#5b9f9366';c.lineWidth=1;line(c,gs.map(g=>offset(g.corners[j])));}
            for(const g of gs){c.globalAlpha=g.opacity*.86;c.strokeStyle='#8ae5bd';c.lineWidth=1.6;line(c,g.corners.map(offset),true);}
            c.restore();
        }
        text(c,'AURELIA  /  PLANETARY APPROACH',30,H-96,16,'#b4d8e3');
    }
    // A world-space, yaw-aware perspective mesh. Look gradually changes to nadir near the pad.
    function camera(s){
        const a=E.clamp(s.altitude,0,E.SURFACE_ALT),look=s.mode==='landed'?.035:E.lerp(1.50,.20,E.smooth(a/E.SURFACE_ALT))-s.pitch*E.DEG*.42;
        const heading=s.yaw*E.DEG,bank=-s.roll*E.DEG,co=Math.cos(heading),si=Math.sin(heading),cl=Math.cos(look),sl=Math.sin(look);
        const cr=Math.cos(bank),sr=Math.sin(bank),camHeight=Math.max(11,s.altitude+11),f=560;
        function project(x,z,h=E.terrain(x,z)){
            const rx=x-s.x,rz=z-s.z,down=camHeight-h;
            const side=rx*co-rz*si,forward=rx*si+rz*co;
            const depth=forward*cl+down*sl,vertical=down*cl-forward*sl;
            if(depth<2)return null;
            const px=side*f/depth,py=vertical*f/depth;
            return {x:W/2+px*cr-py*sr,y:H*.49+px*sr+py*cr,depth};
        }
        return {project,look,co,si,camHeight};
    }
    function surface(c,s,options){
        const cam=camera(s),a=s.altitude,fade=E.smooth(a/E.SURFACE_ALT);
        const sky=c.createLinearGradient(0,0,0,H);
        sky.addColorStop(0,'#101b2c');sky.addColorStop(.40,'#40515a');sky.addColorStop(.65,'#ac856d');sky.addColorStop(1,'#382c29');
        c.fillStyle=sky;c.fillRect(0,0,W,H);
        // Layered, angular horizon silhouettes become the foreground terrain during approach.
        c.save();c.translate(W/2,H/2);c.rotate(-s.roll*E.DEG);c.translate(-W/2,-H/2);
        const horizon=E.clamp(H*.49-Math.tan(cam.look)*560,-H*.74,H*.75);
        for(let j=0;j<3;j++){
            const pts=[{x:-W,y:H*2}];
            for(let x=-W;x<=W*2;x+=24){
                const wiggle=-Math.abs(Math.sin((x+s.yaw*6)*(.008+j*.001)+j*2))*66+Math.cos(x*.026+j*4)*24+Math.sin(x*.048+j)*12;
                pts.push({x,y:horizon+j*26+wiggle*(1+j*.14)});
            }
            pts.push({x:W*2,y:H*2});poly(c,pts,['#514b51','#51403c','#3b302e'][j]);
        }
        c.restore();
        // World-space triangulated rocks and valleys. Near touchdown the mesh tightens,
        // preserving apparent movement under the ship, not a static background picture.
        const step=10*Math.pow(2,Math.round(Math.log2(E.clamp(cam.camHeight*.19,10,320)/10)));
        const radius=15,originX=Math.round(s.x/step)*step,originZ=Math.round(s.z/step)*step,tiles=[];
        for(let i=-radius;i<radius;i++)for(let j=-radius;j<radius;j++){
            const x=originX+i*step,z=originZ+j*step;
            const coords=[[x,z],[x+step,z],[x+step,z+step],[x,z+step]];
            const heights=coords.map(p=>E.terrain(...p)),p=coords.map((u,k)=>cam.project(u[0],u[1],heights[k]));
            if(p.some(v=>!v))continue;
            if(p.every(q=>q.x<-100)||p.every(q=>q.x>W+100)||p.every(q=>q.y<-100)||p.every(q=>q.y>H+100))continue;
            const depth=p.reduce((a,b)=>a+b.depth,0)/4;
            const light=E.clamp(heights[0]-heights[2],-35,35),noise=6*Math.sin(x*.057+z*.043);
            tiles.push({p,depth,light,noise,x,z});
        }
        tiles.sort((a,b)=>b.depth-a.depth);
        for(const t of tiles){
            const fog=E.clamp(t.depth/7000,0,.75),v=t.light*.50+t.noise;
            const col=rgb(E.lerp(112+v,92,fog),E.lerp(83+v,90,fog),E.lerp(67+v,98,fog));
            const col2=rgb(E.lerp(106+v,92,fog),E.lerp(78+v,90,fog),E.lerp(63+v,98,fog));
            poly(c,[t.p[0],t.p[1],t.p[2]],col);poly(c,[t.p[0],t.p[2],t.p[3]],col2);
            if(options.guidance!==false){c.lineWidth=.45;c.strokeStyle='rgba(218,183,139,.07)';line(c,[t.p[0],t.p[1],t.p[2],t.p[3]],true);}
            // Deterministic rock/gravel details tied to ground coordinates.
            if(t.depth<2500){
                const hash=n=>{const v=Math.sin(t.x*.173+t.z*.291+n*13.17)*43758.5453;return v-Math.floor(v);};
                for(let i=0;i<2;i++){
                    if(hash(i*4+3)<.3)continue;
                    const x=t.x+step*(.1+.8*hash(i*4)),z=t.z+step*(.1+.8*hash(i*4+1));
                    const point=cam.project(x,z);
                    if(!point||point.x<-20||point.x>W+20||point.y<-20||point.y>H+20)continue;
                    const inZone=Math.hypot(x,z)<E.PAD_RADIUS+10;
                    const size=E.clamp((inZone?.13:.5+hash(i*4+2)*1.8)*560/point.depth,.55,15);
                    c.fillStyle='rgba(43,31,29,.42)';c.beginPath();c.ellipse(point.x+size*.2,point.y+size*.2,size*1.5,size*.48,0,0,TAU);c.fill();
                    poly(c,[{x:point.x-size,y:point.y},{x:point.x-size*.4,y:point.y-size*.53},{x:point.x+size*.35,y:point.y-size*.7},{x:point.x+size,y:point.y}],inZone?'#9a8069':'#9d8874');
                }
            }
        }
        // Landing zone is a survey marker on the natural flat rock, not a building.
        const pad=[];for(let i=0;i<=64;i++){const t=i/64*TAU;pad.push(cam.project(E.PAD_RADIUS*Math.cos(t),E.PAD_RADIUS*Math.sin(t),.4));}
        if(pad.every(Boolean)){
            c.save();c.strokeStyle='#9df9d1';c.lineWidth=2.4;line(c,pad,true);
            const a=cam.project(-E.PAD_RADIUS,0,.6),b=cam.project(E.PAD_RADIUS,0,.6),d=cam.project(0,-E.PAD_RADIUS,.6),e=cam.project(0,E.PAD_RADIUS,.6);
            if([a,b,d,e].every(Boolean)){line(c,[a,b]);line(c,[d,e]);}
            c.restore();
        }
        const target=cam.project(0,0,.5);
        if(options.guidance!==false&&s.mode!=='landed'){
            const tx=E.clamp(target?target.x:W*.5+(s.x>0?-400:400),100,W-100);
            const ty=E.clamp(target?target.y:H*.85,115,H-140);
            c.strokeStyle='#b8ffce';c.lineWidth=2.4;line(c,[{x:tx,y:ty-16},{x:tx+16,y:ty},{x:tx,y:ty+16},{x:tx-16,y:ty}],true);
            text(c,'LZ-01',tx,ty-25,14,'#dbffdf','center','700');
            text(c,Math.round(Math.hypot(s.x,s.z))+' m OFFSET',tx,ty+33,13,'#dcffea','center');
        }
        text(c,'AURELIA  /  ROCKY HIGHLANDS',30,H-96,16,'#e2d7bf');
    }
    function heat(c,s){
        if(s.heat<8||s.altitude>E.ENTRY_ALT)return;
        const q=E.clamp(s.heat/100,0,1),g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.68);
        g.addColorStop(0,'rgba(255,130,38,0)');g.addColorStop(.7,'rgba(255,128,30,'+(q*.07)+')');g.addColorStop(1,'rgba(255,79,23,'+(q*.65)+')');
        c.fillStyle=g;c.fillRect(0,0,W,H);
        if(s.heat>25&&s.down>70){
            c.strokeStyle='rgba(255,171,86,'+(q*.52)+')';c.lineWidth=1.6;
            for(let i=0;i<20;i++){
                const x=((i*173+s.time*320)%W+W)%W,y=((i*97+s.time*125)%H+H)%H;
                if(x<W*.16||x>W*.84||y<H*.11)segment(c,x,y,x+(x-W/2)*.13,y+(y-H/2)*.13+24);
            }
        }
    }
    function hud(c,s,options){
        const t=E.telemetry(s);
        // Stationary reticle and instrument frame stay legible in either visual mode.
        c.strokeStyle='#8ee6ff';c.lineWidth=1.7;
        for(const [x,y,dx,dy] of [[18,18,1,1],[W-18,18,-1,1],[18,H-18,1,-1],[W-18,H-18,-1,-1]])line(c,[{x:x+dx*45,y},{x,y},{x,y:y+dy*45}]);
        c.fillStyle='#07121de8';c.fillRect(24,24,W-48,63);c.strokeStyle='#4b859b';c.strokeRect(24,24,W-48,63);
        text(c,'OD-01   /   '+t.phase,39,47,15,'#b3eafa','left','700');
        text(c,s.autopilot?'A/P ENGAGED':'MANUAL CONTROL',39,72,15,s.autopilot?'#a9f1ba':'#ffe2a3');
        text(c,'ALT '+Math.max(0,t.altitude).toFixed(0)+' m',W-39,47,17,'#e1f4fa','right','700');
        text(c,(s.mode==='landed'?'TOUCHDOWN ':'V/S ')+(s.down>=0?'↓ ':'↑ ')+Math.abs(s.down).toFixed(1)+' m/s',W-39,72,15,'#e1f4fa','right');
        const x=W/2,y=H*.49;
        c.strokeStyle='#b6f1fc';c.lineWidth=2;
        segment(c,x-52,y,x-14,y);segment(c,x+14,y,x+52,y);segment(c,x,y-22,x,y-10);segment(c,x,y+10,x,y+22);circle(c,x,y,6);
        // Attitude reference, separate from the scene motion.
        c.save();c.translate(x,y);c.rotate(-s.roll*E.DEG);c.strokeStyle='#c5e9ef99';c.lineWidth=1;
        const py=s.pitch*2.6;segment(c,-118,py,-69,py);segment(c,69,py,118,py);
        for(let i=-2;i<=2;i++)if(i){segment(c,-24,py+i*31,24,py+i*31);}
        c.restore();
        c.fillStyle='#07121de0';c.fillRect(24,H-76,W-48,52);c.strokeStyle='#385968';c.strokeRect(24,H-76,W-48,52);
        text(c,'PITCH '+s.pitch.toFixed(0)+'°   ROLL '+s.roll.toFixed(0)+'°   YAW '+s.yaw.toFixed(0)+'°',40,H-45,14,'#bae8f0');
        text(c,'FUEL '+s.fuel.toFixed(0)+'%  |  HEAT '+s.heat.toFixed(0)+'%',W-40,H-45,14,s.heat>80?'#ff9e75':'#c9e6d8','right');
        if(s.mode==='ready'||s.mode==='paused'||s.result){
            const title=s.result?(s.result.success?'LANDED SAFELY':'MISSION FAILED'):s.mode==='ready'?'AURELIA DESCENT':'FLIGHT PAUSED';
            const subtitle=s.result?(s.result.reason+(s.result.success?'   /   SCORE '+s.result.score:'')):s.mode==='ready'?'START DESCENT  /  MANUAL OR AUTOMATIC':'RESUME TO CONTINUE';
            c.fillStyle='#061421eF';c.fillRect(200,H*.54,600,94);c.strokeStyle=s.result&&!s.result.success?'#ff9e75':'#92dfcf';c.lineWidth=2;c.strokeRect(200,H*.54,600,94);
            text(c,title,W/2,H*.54+37,27,s.result&&!s.result.success?'#ffb599':'#d3ffdf','center','700');
            text(c,subtitle,W/2,H*.54+69,15,'#b5dfea','center');
        }
        if(options.scanlines!==false){c.fillStyle='rgba(0,0,0,.10)';for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);}
    }
    function render(c,s,options={}){
        c.save();c.scale(c.canvas.width/W,c.canvas.height/H);
        // Blend orbit into terrain over an intermediate altitude band without cutting to a new scene.
        const blend=E.smooth((3900-s.altitude)/1600);
        if(blend<1)orbit(c,s,options);
        if(blend>0){c.globalAlpha=blend;surface(c,s,options);c.globalAlpha=1;}
        heat(c,s);hud(c,s,options);c.restore();
    }
    root.MissionRenderer={render,camera};
})(globalThis);

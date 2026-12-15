(function(){
    'use strict';
    const E=SketchEngine,s=E.create(),canvas=document.querySelector('#drawing'),ctx=canvas.getContext('2d'),cursor=document.querySelector('#cursor'),status=document.querySelector('#status');
    const img=ctx.createImageData(E.WIDTH,E.HEIGHT), rgb=E.PALETTE.map(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]);
    const history=[],held=new Set();let pointer=null,touchDir=null;
    const names=['Erase','Red','Green','Yellow','Blue','Magenta','Cyan','White','Move'];
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    function remember(){history.push(E.snapshot(s));if(history.length>64)history.shift();document.querySelector('#undo').disabled=false;}
    function render(){
        for(let i=0;i<s.pixels.length;i++){const c=rgb[s.pixels[i]],j=i*4;img.data[j]=c[0];img.data[j+1]=c[1];img.data[j+2]=c[2];img.data[j+3]=255;}
        ctx.putImageData(img,0,0);
        cursor.style.left=(100*(s.x+.5)/E.WIDTH)+'%';cursor.style.top=(100*(s.y+.5)/E.HEIGHT)+'%';
        status.textContent=`${names[s.colour].toUpperCase()} · X ${s.x} Y ${E.HEIGHT-1-s.y}`;
        document.querySelector('#draw').setAttribute('aria-pressed',s.mode==='draw');document.querySelector('#fill').setAttribute('aria-pressed',s.mode==='fill');
        document.querySelectorAll('[data-colour]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.colour)===s.colour));
    }
    function select(n){E.select(s,n);render();}
    function mode(m){E.mode(s,m);render();}
    const palette=document.querySelector('#palette');
    names.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.dataset.colour=i;b.title=`${i} — ${name}`;b.setAttribute('aria-label',`${i} ${name}`);const sw=document.createElement('span');sw.className='swatch';sw.style.background=i===8?'repeating-linear-gradient(135deg,#334155 0 4px,#cbd5e1 4px 8px)':E.PALETTE[i];b.append(sw,document.createTextNode(i===0?'0':i===8?'8':String(i)));b.onclick=()=>select(i);palette.append(b);});
    function clear(){remember();E.clear(s);render();}
    function plot(){remember();E.travel(s,s.x,s.y);render();}
    function undo(){if(!history.length)return;E.restore(s,history.pop());document.querySelector('#undo').disabled=!history.length;render();}
    document.querySelector('#draw').onclick=()=>mode('draw');document.querySelector('#fill').onclick=()=>mode('fill');document.querySelector('#clear').onclick=clear;document.querySelector('#apply').onclick=plot;document.querySelector('#undo').onclick=undo;
    document.querySelector('#save').onclick=()=>{const out=document.createElement('canvas');out.width=E.WIDTH*4;out.height=E.HEIGHT*2;const c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0,out.width,out.height);out.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='retro-sketch.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');};
    function move(){let dx=0,dy=0;for(const key of held){dx+=directions[key][0];dy+=directions[key][1];}if(touchDir){dx+=touchDir[0];dy+=touchDir[1];}if(dx||dy){E.step(s,dx,dy);render();}}
    document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key in directions){e.preventDefault();if(!held.has(e.key)){if(!held.size)remember();held.add(e.key);move();}return;}if(e.repeat)return;const k=e.key.toLowerCase();if(/^[0-8]$/.test(k))select(Number(k));else if(k==='d')mode('draw');else if(k==='f')mode('fill');else if(k==='c')clear();else if(k==='u')undo();else return;e.preventDefault();});
    document.addEventListener('keyup',e=>held.delete(e.key));window.addEventListener('blur',()=>{held.clear();touchDir=null;pointer=null;});document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();touchDir=null;pointer=null;}});setInterval(move,32);
    function coords(e){const r=canvas.getBoundingClientRect();return [Math.floor((e.clientX-r.left)*E.WIDTH/r.width),Math.floor((e.clientY-r.top)*E.HEIGHT/r.height)];}
    canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);remember();const [x,y]=coords(e);E.position(s,x,y);E.travel(s,s.x,s.y);render();});
    canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const [x,y]=coords(e);E.travel(s,x,y);render();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(e.pointerId===pointer)pointer=null;});
    document.querySelectorAll('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);remember();touchDir=b.dataset.dir.split(',').map(Number);move();});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>{touchDir=null;});b.addEventListener('click',e=>{if(e.detail===0){remember();E.step(s,...b.dataset.dir.split(',').map(Number));render();}});});
    render();
}());

/* Browser controller and printer simulation. No network services. */
'use strict';
(()=>{
 const E=PrintStudio,$=id=>document.getElementById(id),preview=$('preview'),source=$('source');
 const presets={...E.PRESETS,...E.LINE_PRESETS};
 const controls=['style','charset','columns','brightness','contrast','dither','invert','paper','ink','size','caption','subtitle','caption-position','caption-font','form-feed'];
 const defaults={style:'dots',charset:'classic',columns:'100',brightness:'0',contrast:'120',dither:true,invert:false,paper:'fanfold',ink:'#1b2021',size:'a4p',caption:'',subtitle:'','caption-position':'bottom','caption-font':'bitmap','form-feed':false};
 let photo=null,lines=[],dimensions=null,objectURL=null,request=0,pending=0,exporting=false,printURL=null,printFile=null;
 function options(){return Object.fromEntries(controls.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]));}
 function status(s){$('status').textContent=s;}
 function downloads(enabled){$('save-png').disabled=!enabled||exporting;$('save-text').disabled=!enabled;}
 function load(url,credit,owned=false){const token=++request,img=new Image();status('Loading image…');downloads(false);img.onload=()=>{if(token!==request){if(owned)URL.revokeObjectURL(url);return;}if(objectURL)URL.revokeObjectURL(objectURL);objectURL=owned?url:null;photo=img;source.src=url;$('credit').textContent=credit;update();};img.onerror=()=>{if(owned)URL.revokeObjectURL(url);if(token===request){status('Unable to open that image. Try JPEG or PNG.');downloads(!!photo);}};img.src=url;}
 function tile(c,opts,cache){if(cache.has(c))return cache.get(c);const canvas=document.createElement('canvas'),unit=8;canvas.width=E.CELL_W*unit;canvas.height=E.CELL_H*unit;const ctx=canvas.getContext('2d');ctx.fillStyle=opts.ink;for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(E.glyphs[c][y]&(1<<(4-x))){if(opts.style==='dots'){ctx.beginPath();ctx.arc((x+.5)*unit,(y+1.5)*unit,.42*unit,0,2*Math.PI);ctx.fill();}else ctx.fillRect(x*unit,(y+1)*unit,unit,unit);}cache.set(c,canvas);return canvas;}
 function render(canvas,opts,full=false){const L=E.layout(dimensions.cols,dimensions.rows,opts),factor=full?1:Math.min(1,920/Math.max(L.width,L.height));canvas.width=Math.round(L.width*factor);canvas.height=Math.round(L.height*factor);const ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/L.width,0,0,canvas.height/L.height,0,0);const {width,height,x,y,w,h,scale,side,caption,subtitle,cap,capY}=L;ctx.fillStyle=opts.paper==='white'?'#fff':opts.paper==='cream'?'#f4ecd8':'#f9faf1';ctx.fillRect(0,0,width,height);
  if(opts.paper==='fanfold'){const stripe=(L.cellH||E.CELL_H*scale)*3;ctx.fillStyle='#e5eddb';for(let pos=y;pos<y+h;pos+=stripe*2)ctx.fillRect(side,pos,width-2*side,Math.min(stripe,y+h-pos));ctx.strokeStyle='#b6bfb0';ctx.lineWidth=Math.max(1,width/1500);ctx.setLineDash([width*.004,width*.006]);for(const px of [side,width-side]){ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,height);ctx.stroke();}ctx.setLineDash([]);ctx.fillStyle='#c6ccbe';const pitch=L.fixed?150:width*.048,r=L.fixed?24:width*.012;for(let py=pitch/2;py<height;py+=pitch)for(const px of [side/2,width-side/2]){ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();}}
  const cache=new Map(),cw=L.cellW||E.CELL_W*scale,ch=L.cellH||E.CELL_H*scale;ctx.imageSmoothingEnabled=true;for(let row=0;row<lines.length;row++)for(let col=0;col<dimensions.cols;col++){const c=lines[row][col];if(c!==' ')ctx.drawImage(tile(c,opts,cache),x+col*cw,y+row*ch,cw,ch);}
  if(caption||subtitle){
   const maxWidth=width-2*(L.margin+side),both=!!(caption&&subtitle);
   const drawText=(value,cy,maxHeight)=>{
    if(!value)return;ctx.fillStyle=opts.ink;
    if(opts['caption-font']==='mono'){
     let fs=maxHeight;ctx.font=`bold ${fs}px monospace`;const measured=ctx.measureText(value).width;
     if(measured>maxWidth){fs*=maxWidth/measured;ctx.font=`bold ${fs}px monospace`;}
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,width/2,cy);return;
    }
    const text=E.bitmapText(value);if(!text)return;
    const unit=Math.max(.1,Math.min(maxHeight/7,maxWidth/(text.length*6-1))),left=(width-(text.length*6-1)*unit)/2,top=cy-3.5*unit;
    for(let i=0;i<text.length;i++)for(let gy=0;gy<7;gy++)for(let gx=0;gx<5;gx++)if(E.glyphs[text[i]][gy]&(1<<(4-gx)))ctx.fillRect(left+(i*6+gx)*unit,top+gy*unit,unit,unit);
   };
   if(both){drawText(caption,capY+cap*.32,cap*.43);drawText(subtitle,capY+cap*.76,cap*.24);}
   else drawText(caption||subtitle,capY+cap/2,cap*.55);
  }
 }
 function update(){
  const opts=options(),fixed=E.lineFormat(opts.size);
  $('columns').disabled=!!fixed;$('caption-font').disabled=!!fixed;$('fixed-grid-note').hidden=!fixed;$('form-feed-label').hidden=!fixed;
  $('columns-value').value=fixed?fixed.cols:opts.columns;
  for(const id of ['brightness','contrast'])$(id+'-value').value=opts[id];
  if(!photo)return;
  const fit=fixed?E.fitLinePage(photo.naturalWidth,photo.naturalHeight,opts):E.grid(photo.naturalWidth,photo.naturalHeight,opts.columns);
  const {cols,rows}=fit,c=document.createElement('canvas');c.width=cols;c.height=rows;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='white';ctx.fillRect(0,0,cols,rows);ctx.imageSmoothingQuality='high';ctx.drawImage(photo,0,0,cols,rows);
  const art=E.convert(ctx.getImageData(0,0,cols,rows).data,cols,rows,opts);
  dimensions=fixed?{cols:fixed.cols,rows:fixed.rows}:{cols,rows};
  lines=fixed?E.composeLinePage(art,fit,opts.size):art;
  $('text-art').textContent=lines.join('\n');render(preview,opts);const size=E.printSize(opts.size);
  $('info').textContent=`${dimensions.cols} × ${dimensions.rows} characters · ${size[0]} × ${size[1]} print pixels`;
  status('Ready to print. Adjust settings to refine your artwork.');downloads(true);
 }
 function schedule(){cancelAnimationFrame(pending);pending=requestAnimationFrame(update);}
 function save(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 function exportStatus(message){$('export-result').hidden=false;$('export-status').textContent=message;}
 function canSharePrint(){try{return !!(printFile&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[printFile]}));}catch{return false;}}
 function preparePrint(blob){
  const previous=printURL;printURL=URL.createObjectURL(blob);
  printFile=typeof File==='function'?new File([blob],'retro-print-art.png',{type:'image/png'}):null;
  $('download-print').href=printURL;$('open-print').href=printURL;
  $('export-actions').hidden=false;$('export-help').hidden=false;$('share-print').hidden=!canSharePrint();
  // Keep the current URL alive for real user clicks, including slow mobile downloads.
  if(previous)setTimeout(()=>URL.revokeObjectURL(previous),60000);
 }
 $('download-print').addEventListener('click',()=>exportStatus('Download requested. Check your browser downloads or device Files app.'));
 $('share-print').addEventListener('click',async()=>{
  if(!canSharePrint()){exportStatus('File sharing is unavailable. Use Download PNG or Open PNG.');return;}
  try{await navigator.share({files:[printFile]});exportStatus('PNG handed to your share target.');}
  catch(e){exportStatus(e.name==='AbortError'?'Sharing cancelled. Your PNG is still available.':'Sharing unavailable. Use Download PNG or Open PNG.');}
 });
 $('photo').addEventListener('change',()=>{const f=$('photo').files[0];if(f){if(f.size>30*1024*1024){status('Choose an image smaller than 30 MB.');return;}load(URL.createObjectURL(f),f.name,true);}});
 $('example').addEventListener('click',()=>{$('photo').value='';load(PRINT_SAMPLE,'Example: NASA portrait of Eileen Collins.');});
 controls.forEach(id=>$(id).addEventListener('input',()=>{if(Object.hasOwn(E.PRESETS.fanfold,id)||id==='size')$('preset').value='custom';schedule();}));
 $('preset').addEventListener('change',()=>{const preset=presets[$('preset').value];if(!preset)return;for(const [id,value] of Object.entries(preset)){if($(id).type==='checkbox')$(id).checked=value;else $(id).value=value;}schedule();});
 $('reset').addEventListener('click',()=>{for(const [id,value] of Object.entries(defaults)){if($(id).type==='checkbox')$(id).checked=value;else $(id).value=value;}$('preset').value='custom';update();});
 $('save-text').addEventListener('click',()=>{if(photo){update();save(new Blob([E.textExport(lines,options())],{type:'text/plain;charset=utf-8'}),'retro-print-art.txt');}});
 $('save-png').addEventListener('click',async()=>{
  if(!photo||exporting)return;exporting=true;downloads(false);
  $('export-actions').hidden=true;$('export-help').hidden=true;
  exportStatus('Rendering high-resolution print…');
  let c;
  try{
   update();status('Rendering high-resolution print…');c=document.createElement('canvas');render(c,options(),true);
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw new Error('PNG export failed');
   const bytes=E.withDpi(new Uint8Array(await blob.arrayBuffer()));preparePrint(new Blob([bytes],{type:'image/png'}));
   status('300-dpi PNG prepared.');exportStatus('300-dpi PNG ready. Tap Download PNG or Share PNG if needed.');
   // Preserve the original one-click download on browsers that accept it.
   // A persistent, genuine link remains available if the automatic click is blocked.
   $('download-print').click();
  }catch(e){status('Export failed: '+e.message);exportStatus('Export failed: '+e.message);if(printURL){$('export-actions').hidden=false;$('export-help').hidden=false;exportStatus('Export failed: '+e.message+'. The previous PNG is still available.');}}
  finally{if(c){c.width=0;c.height=0;}exporting=false;downloads(!!photo);}
 });
 downloads(false);load(PRINT_SAMPLE,'Example: NASA portrait of Eileen Collins.');
})();

/* Retro Print Studio: deterministic raster-to-character conversion. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PrintStudio=api;})(globalThis,function(){
'use strict';
const DPI=300, SIZES={a4p:[2480,3508],a4l:[3508,2480],a3p:[3508,4961],a3l:[4961,3508],square:[3543,3543]};
const CELL_W=6,CELL_H=9;
// Representative 11-inch continuous stationery, at 10 CPI and 6 LPI.
const LINE_FORMATS={line80:{cols:80,rows:66,width:2850,height:3300},line132:{cols:132,rows:66,width:4463,height:3300}};
const LINE_CELL_W=DPI/10,LINE_CELL_H=DPI/6;
function lineFormat(size){return Object.hasOwn(LINE_FORMATS,size)?LINE_FORMATS[size]:null;}
function printSize(size){const f=lineFormat(size);return f?[f.width,f.height]:SIZES[size]||SIZES.a4p;}
function lineCaptions(opts,cols){return [opts.caption,opts.subtitle].map(v=>bitmapText(v).replace(/[^\x20-\x7e]/g,'?').slice(0,cols)).filter(Boolean);}
// Reserve caption rows within the 66-line page, not outside it.
function fitLinePage(width,height,opts={}){
 const f=lineFormat(opts.size);if(!f)throw new RangeError('Invalid line printer format');
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw new RangeError('Invalid image dimensions');
 const captions=lineCaptions(opts,f.cols),reserved=captions.length?captions.length+1:0,available=f.rows-reserved;
 const aspect=width/height*LINE_CELL_H/LINE_CELL_W;
 const cols=Math.max(1,Math.min(f.cols,Math.round(available*aspect))),rows=Math.max(1,Math.min(available,Math.round(cols/aspect)));
 const top=opts['caption-position']==='top';
 return {cols,rows,left:Math.floor((f.cols-cols)/2),top:(top?reserved:0)+Math.floor((available-rows)/2),captions,captionStart:top?0:f.rows-captions.length};
}
function composeLinePage(art,fit,size){
 const f=lineFormat(size);if(!f||art.length!==fit.rows||art.some(line=>line.length!==fit.cols))throw new RangeError('Invalid line printer artwork');
 const page=Array(f.rows).fill(' '.repeat(f.cols));
 art.forEach((line,i)=>{page[fit.top+i]=' '.repeat(fit.left)+line+' '.repeat(f.cols-fit.left-fit.cols);});
 fit.captions.forEach((line,i)=>{const left=Math.floor((f.cols-line.length)/2);page[fit.captionStart+i]=' '.repeat(left)+line.padEnd(f.cols-left);});
 return page;
}
function textExport(lines,opts={}){return lineFormat(opts.size)?lines.join('\r\n')+(opts['form-feed']?'\f':''):lines.join('\n')+'\n';}
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],' ':[0,0,0,0,0,0,0],'-':[0,0,0,31,0,0,0],'.':[0,0,0,0,0,12,12],':':[0,12,12,0,12,12,0],'/':[1,2,2,4,8,8,16],'&':[12,18,20,8,21,18,13],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],"'":[4,4,8,0,0,0,0],',':[0,0,0,0,0,4,8],'(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'+':[0,4,4,31,4,4,0],'=':[0,0,31,0,31,0,0],'#':[10,10,31,10,31,10,10]};

Object.assign(glyphs,{'@':[14,17,23,21,23,16,14],'%':[25,25,2,4,8,19,19],'*':[0,21,14,31,14,21,0],';':[0,12,12,0,12,4,8],'_':[0,0,0,0,0,0,31],'$':[4,15,20,14,5,30,4],'|':[4,4,4,4,4,4,4],'█':[31,31,31,31,31,31,31]});
const SETS={classic:' .,:;-+*=#%@ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',letters:' .-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',symbols:' .,:;-+*=#%@',blocks:' .:*#█'};
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
function density(c){return glyphs[c].reduce((n,row)=>n+Array.from({length:5},(_,i)=>(row>>i)&1).reduce((a,b)=>a+b,0),0);}
function ramp(set='classic'){return Array.from(new Set(SETS[set]||SETS.classic)).map(c=>({c,d:density(c)})).sort((a,b)=>a.d-b.d);}
function grid(width,height,columns=100){if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw new RangeError('Invalid image dimensions');const cols=clamp(Math.round(Number(columns)||100),20,200);return {cols,rows:clamp(Math.round(height/width*cols*CELL_W/CELL_H),1,400)};}
function luminance(r,g,b,a=255){const t=a/255;return (0.2126*r+0.7152*g+0.0722*b)*t+255*(1-t);}
function convert(rgba,cols,rows,opts={}){
 if(!Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||cols>200||rows<1||rows>400||rgba.length!==cols*rows*4)throw new RangeError('Invalid sample grid');
 const r=ramp(opts.charset),max=r.at(-1).d,values=new Float64Array(cols*rows),out=[];
 const contrast=clamp(Number(opts.contrast??100),0,250)/100,bright=clamp(Number(opts.brightness??0),-100,100)*2.55;
 for(let i=0;i<values.length;i++){let light=clamp((luminance(...rgba.subarray(i*4,i*4+4))-127.5)*contrast+127.5+bright,0,255);values[i]=(opts.invert?light:255-light)/255*max;}
 for(let y=0;y<rows;y++){let line='';for(let x=0;x<cols;x++){const i=y*cols+x,v=clamp(values[i],0,max);let best=r[0];for(const g of r)if(Math.abs(g.d-v)<Math.abs(best.d-v))best=g;line+=best.c;
 if(opts.dither){const e=v-best.d; if(x+1<cols)values[i+1]+=e*7/16;if(y+1<rows){if(x>0)values[i+cols-1]+=e*3/16;values[i+cols]+=e*5/16;if(x+1<cols)values[i+cols+1]+=e/16;}}}out.push(line);}return out;
}
// Standard presets never replace a source photo, print size or caption.
const PRESETS={
 fanfold:{style:'dots',charset:'classic',columns:'100',brightness:'0',contrast:'120',dither:true,invert:false,paper:'fanfold',ink:'#1b2021'},
 portrait:{style:'solid',charset:'letters',columns:'160',brightness:'0',contrast:'125',dither:true,invert:false,paper:'white',ink:'#1b2021'},
 gallery:{style:'solid',charset:'classic',columns:'120',brightness:'0',contrast:'145',dither:true,invert:false,paper:'cream',ink:'#1b2021'},
 blue:{style:'dots',charset:'classic',columns:'100',brightness:'0',contrast:'120',dither:true,invert:false,paper:'fanfold',ink:'#203a76'}
};
// Dedicated line-printer presets also select the physical paper format.
const LINE_PRESETS={line80:{...PRESETS.fanfold,size:'line80'},line132:{...PRESETS.fanfold,size:'line132'}};
function captionText(value){return String(value||'').trim().slice(0,100);}
function bitmapText(value){return Array.from(captionText(value).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),c=>Object.hasOwn(glyphs,c)?c:'?').join('');}
// Preserve the existing fanfold key for presets; it now selects single-line ruling.
function fanfoldRows(paper){return paper==='fanfold'?1:paper==='fanfold3'?3:0;}
// Align bands to character rows. Fixed pages use 50 px per row at 300 dpi.
function fanfoldBands(L,paper){
 const stripe=(L.cellH||CELL_H*L.scale)*fanfoldRows(paper),bands=[];
 if(!Number.isFinite(stripe)||stripe<=0||!Number.isFinite(L.h)||L.h<=0)return bands;
 for(let offset=0;offset<L.h;offset+=stripe*2)bands.push({y:L.y+offset,height:Math.min(stripe,L.h-offset)});
 return bands;
}
function layout(cols,rows,opts={}){
 const f=lineFormat(opts.size);
 if(f){
  const w=f.cols*LINE_CELL_W,h=f.rows*LINE_CELL_H;
  return {width:f.width,height:f.height,x:(f.width-w)/2,y:0,w,h,scale:LINE_CELL_W/CELL_W,cellW:LINE_CELL_W,cellH:LINE_CELL_H,caption:'',subtitle:'',cap:0,capY:0,side:Math.round((f.width-w)/2),margin:0,fixed:true};
 }
 const [width,height]=SIZES[opts.size]||SIZES.a4p,margin=Math.round(Math.min(width,height)*.075),caption=captionText(opts.caption),subtitle=captionText(opts.subtitle),top=opts['caption-position']==='top';
 const side=fanfoldRows(opts.paper)?Math.round(width*.07):0,cap=caption||subtitle?Math.round(Math.min(width,height)*(caption && subtitle ? .12 : .075)):0;
 const scale=Math.min((width-2*margin-2*side)/(cols*CELL_W),(height-2*margin-cap)/(rows*CELL_H)),w=cols*CELL_W*scale,h=rows*CELL_H*scale;
 const y=(height-cap-h)/2+(top?cap:0),capY=top?margin:height-margin-cap;
 return {width,height,x:(width-w)/2,y,w,h,scale,caption,subtitle,cap,capY,side,margin};
}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
// PNG pHYs: pixels per metre, with metre unit flag. Replace any browser-supplied pHYs.
function withDpi(bytes,dpi=DPI){const sig=[137,80,78,71,13,10,26,10];if(bytes.length<33||sig.some((b,i)=>bytes[i]!==b))throw new Error('Invalid PNG');if(!Number.isFinite(dpi)||dpi<=0||dpi>100000)throw new RangeError('Invalid DPI');const chunk=new Uint8Array(21),v=new DataView(chunk.buffer);v.setUint32(0,9);chunk.set([112,72,89,115],4);const ppm=Math.round(dpi/0.0254);v.setUint32(8,ppm);v.setUint32(12,ppm);chunk[16]=1;v.setUint32(17,crc32(chunk.subarray(4,17)));const parts=[bytes.subarray(0,8)],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let p=8,ended=false;while(p+12<=bytes.length){const len=view.getUint32(p),end=p+12+len;if(end>bytes.length)throw new Error('Invalid PNG chunk');const type=String.fromCharCode(...bytes.subarray(p+4,p+8));if(p===8&&(type!=='IHDR'||len!==13))throw new Error('Invalid PNG header');if(type!=='pHYs')parts.push(bytes.subarray(p,end));if(type==='IHDR')parts.push(chunk);p=end;if(type==='IEND'){ended=true;break;}}if(!ended||p!==bytes.length)throw new Error('Invalid PNG end');const result=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));let off=0;for(const a of parts){result.set(a,off);off+=a.length;}return result;}
return {DPI,SIZES,CELL_W,CELL_H,glyphs,SETS,density,ramp,grid,luminance,convert,layout,withDpi,PRESETS,bitmapText,LINE_FORMATS,LINE_PRESETS,lineFormat,printSize,fitLinePage,composeLinePage,textExport,fanfoldRows,fanfoldBands};
});

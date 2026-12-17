/* Original bitmap lettering and print layout for Retro Patterns. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroPoster=api;})(globalThis,function(){
'use strict';
const DPI=300, SIZES={a4p:[2480,3508],a4l:[3508,2480],a3p:[3508,4961],a3l:[4961,3508],square:[3543,3543]};
const THEMES={white:['#ffffff','#141414'],black:['#111111','#ffffff'],cream:['#f5efdf','#242019']};
// 5 x 7 letterforms; rows encoded in five bits, with one blank column between glyphs.
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],' ':[0,0,0,0,0,0,0],'-':[0,0,0,31,0,0,0],'.':[0,0,0,0,0,12,12],':':[0,12,12,0,12,12,0],'/':[1,2,2,4,8,8,16],'&':[12,18,20,8,21,18,13],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],"'":[4,4,8,0,0,0,0],',':[0,0,0,0,0,4,8],'(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'+':[0,4,4,31,4,4,0],'=':[0,0,31,0,31,0,0],'#':[10,10,31,10,31,10,10]};
function clean(s){return Array.from(String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[–—]/g,'-').replace(/·/g,'.')).map(c=>Object.hasOwn(glyphs,c)?c:'?').join('').trim().slice(0,100);}
function textWidth(s){return s.length?6*s.length-1:0;}
function layout(options={}){
 const [width,height]=SIZES[options.size]||SIZES.a4p, small=Math.min(width,height), margin=Math.round(small*({none:0,thin:.045,wide:.085}[options.margin]??.085));
 const [bg,ink]=THEMES[options.theme]||THEMES.white;
 const entries=[['title',options.title,.024],['subtitle',options.subtitle,.009],['footer',options.footer,.006],['parameters',options.parameters,.006]];
 const textMargin=Math.max(margin,Math.round(small*.04)), available=width-2*textMargin;
 const text=entries.map(([kind,value,f])=>{const value2=clean(value);if(!value2)return null;const scale=Math.max(1,Math.min(Math.floor(small*f),Math.floor(available/textWidth(value2))));return {kind,value:value2,scale,w:textWidth(value2)*scale,h:7*scale};}).filter(Boolean);
 const gap=Math.round(small*.018), frame=options.frame?Math.max(2,Math.round(small*.003)):0;
 const textHeight=text.reduce((a,t)=>a+t.h+gap,0), reserved=text.length?textHeight+textMargin:margin;
 const maxW=width-2*margin-2*frame,maxH=height-margin-reserved-2*frame;
 const unit=Math.max(1,Math.floor(Math.min(maxW/4,maxH/3)));
 const w=unit*4,h=unit*3,x=Math.floor((width-w)/2),groupHeight=h+2*frame+textHeight,y=Math.max(margin+frame,Math.floor((height-groupHeight)/2)+frame);
 let ty=y+h+frame+gap;
 for(const t of text){t.x=Math.floor((width-t.w)/2);t.y=ty;ty+=t.h+gap;}
 return {width,height,bg,ink,frame,art:{x,y,w,h},text};
}
function drawText(ctx,t){for(let i=0;i<t.value.length;i++)for(let y=0;y<7;y++){const row=glyphs[t.value[i]][y];for(let x=0;x<5;x++)if(row&(1<<(4-x)))ctx.fillRect(t.x+(i*6+x)*t.scale,t.y+y*t.scale,t.scale,t.scale);}}
function render(ctx,source,L){ctx.imageSmoothingEnabled=false;ctx.fillStyle=L.bg;ctx.fillRect(0,0,L.width,L.height);const {x,y,w,h}=L.art;ctx.fillStyle=L.ink;if(L.frame)ctx.fillRect(x-L.frame,y-L.frame,w+2*L.frame,h+2*L.frame);ctx.drawImage(source,x,y,w,h);for(const t of L.text)drawText(ctx,t);}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
// PNG pHYs: pixels per metre, with metre unit flag. Replace any browser-supplied pHYs.
function withDpi(bytes,dpi=DPI){const sig=[137,80,78,71,13,10,26,10];if(bytes.length<33||sig.some((b,i)=>bytes[i]!==b))throw new Error('Invalid PNG');if(!Number.isFinite(dpi)||dpi<=0||dpi>100000)throw new RangeError('Invalid DPI');const chunk=new Uint8Array(21),v=new DataView(chunk.buffer);v.setUint32(0,9);chunk.set([112,72,89,115],4);const ppm=Math.round(dpi/0.0254);v.setUint32(8,ppm);v.setUint32(12,ppm);chunk[16]=1;v.setUint32(17,crc32(chunk.subarray(4,17)));const parts=[bytes.subarray(0,8)],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let p=8,ended=false;while(p+12<=bytes.length){const len=view.getUint32(p),end=p+12+len;if(end>bytes.length)throw new Error('Invalid PNG chunk');const type=String.fromCharCode(...bytes.subarray(p+4,p+8));if(p===8&&(type!=='IHDR'||len!==13))throw new Error('Invalid PNG header');if(type!=='pHYs')parts.push(bytes.subarray(p,end));if(type==='IHDR')parts.push(chunk);p=end;if(type==='IEND'){ended=true;break;}}if(!ended||p!==bytes.length)throw new Error('Invalid PNG end');const result=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));let off=0;for(const a of parts){result.set(a,off);off+=a.length;}return result;}
return {DPI,SIZES,THEMES,clean,textWidth,layout,render,crc32,withDpi};
});

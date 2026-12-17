/* Original Retro Stereogram Studio. Deterministic single-image stereograms. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StereoStudio=api;})(globalThis,function(){
'use strict';
const DPI=300, WIDTH=960, HEIGHT=600;
const SIZES={a4p:[2480,3508],a4l:[3508,2480],a3p:[3508,4961],a3l:[4961,3508],square:[3543,3543]};
const PALETTES={mono:['#16191c','#747b80','#dce0e0','#ffffff'],retro:['#171f37','#e96449','#f2cb67','#8dd8b7','#e8e5d1'],ocean:['#10253d','#156a87','#5bc9d5','#c5f3e5','#eef9fc'],jewel:['#21152f','#683c92','#d15a87','#edb75c','#a6e3d3']};
const SHAPES=['disc','sphere','cube','pyramid','cylinder','text','flat'];
const PATTERNS=['dots','stripes','geometric'];
const CARRIERS=['none','lozenge'];
const RELIEFS=['raised','recessed'];
const DEFAULTS={shape:'sphere',text:'RETRO',carrier:'none',relief:'raised',size:65,x:0,y:0,spacing:110,depth:24,grain:2,pattern:'dots',palette:'retro',seed:1983,guides:true,format:'a4l',paper:'cream',title:'',subtitle:''};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function number(value,fallback,min,max){const n=Number(value);return Number.isFinite(n)?clamp(Math.round(n),min,max):fallback;}
function cleanText(v,max=80){return String(v??'').trim().slice(0,max);}
function settings(o={}){return {...DEFAULTS,...o,shape:SHAPES.includes(o.shape)?o.shape:DEFAULTS.shape,pattern:PATTERNS.includes(o.pattern)?o.pattern:DEFAULTS.pattern,palette:Object.hasOwn(PALETTES,o.palette)?o.palette:DEFAULTS.palette,carrier:CARRIERS.includes(o.carrier)?o.carrier:DEFAULTS.carrier,relief:RELIEFS.includes(o.relief)?o.relief:DEFAULTS.relief,size:number(o.size,65,25,85),x:number(o.x,0,-20,20),y:number(o.y,0,-20,20),spacing:number(o.spacing,110,70,150),depth:number(o.depth,24,0,40),grain:number(o.grain,2,1,5),seed:number(o.seed,1983,0,4294967295),text:cleanText(o.text??'RETRO',14),title:cleanText(o.title),subtitle:cleanText(o.subtitle),format:Object.hasOwn(SIZES,o.format)?o.format:'a4l',paper:['white','cream','dark'].includes(o.paper)?o.paper:'cream',guides:o.guides!==false};}
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],' ':[0,0,0,0,0,0,0],'-':[0,0,0,31,0,0,0],'.':[0,0,0,0,0,12,12],':':[0,12,12,0,12,12,0],'/':[1,2,2,4,8,8,16],'&':[12,18,20,8,21,18,13],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],"'":[4,4,8,0,0,0,0],',':[0,0,0,0,0,4,8],'(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'+':[0,4,4,31,4,4,0],'=':[0,0,31,0,31,0,0],'#':[10,10,31,10,31,10,10]};
Object.assign(glyphs,{'@':[14,17,23,21,23,16,14],'%':[25,25,2,4,8,19,19],'*':[0,21,14,31,14,21,0],';':[0,12,12,0,12,4,8],'_':[0,0,0,0,0,0,31],'$':[4,15,20,14,5,30,4],'|':[4,4,4,4,4,4,4],'█':[31,31,31,31,31,31,31]});
function dimensions(w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>4096||h>4096||w*h>16000000)throw new RangeError('Invalid dimensions');}
function triangle(x,y,a,b,c){const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d,t=1-u-v;return u>=0&&v>=0&&t>=0?u*a[2]+v*b[2]+t*c[2]:0;}
function quad(x,y,a,b,c,d){return Math.max(triangle(x,y,a,b,c),triangle(x,y,a,c,d));}
function textGlyphs(value){return Array.from(cleanText(value,14).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),c=>Object.hasOwn(glyphs,c)?c:'?').join('');}
// Reserve a border for background correspondences and fit the whole capsule.
// The flat face gives the letters a consistent, distinct disparity level.
function lozengeLayout(w,h,o,cx,cy,units,bold){
 const ratio=o.size/85;
 const marginX=Math.min(w*.13,Math.max(w*.045,o.spacing*.6));
 const marginY=h*.035;
 const halfWidth=Math.max(.1,Math.min(w*.45*ratio,cx-marginX,w-cx-marginX));
 const halfHeight=Math.max(.1,Math.min(h*.45*ratio,cy-marginY,h-cy-marginY,halfWidth));
 const halfBody=halfWidth-halfHeight;
 // Fit the entire bold text rectangle inside the curved ends, not just its centre.
 const innerH=halfHeight*.80, innerW=(halfBody+Math.sqrt(halfHeight*halfHeight-innerH*innerH))*.96;
 const uy=Math.min(2*innerH/(7+2*bold),2*innerW/(units+2*bold)*1.6);
 const ux=Math.min(uy,2*innerW/(units+2*bold));
 return {halfWidth,halfHeight,halfBody,ux,uy};
}
function depthMap(w,h,options={}){
 dimensions(w,h);const o=settings(options),data=new Float32Array(w*h),cx=w*(.5+o.x/100),cy=h*(.5+o.y/100),r=Math.min(w,h)*o.size/200;
 if(o.shape==='flat')return data;
 if(o.shape==='text'){
  const word=textGlyphs(o.text);if(!word.length)return data;
  const bold=.25,advance=7,units=word.length*advance-2;
  const unit=Math.min(r*2/(7+2*bold),w*Math.min(.86,.84*o.size/65)/(units+2*bold));
  const carrier=o.carrier==='lozenge';
  const L=carrier?lozengeLayout(w,h,o,cx,cy,units,bold):null;
  const ux=carrier?L.ux:unit,uy=carrier?L.uy:unit;
  const x0=cx-units*ux/2,y0=cy-3.5*uy;
  if(carrier){
   const left=Math.max(0,Math.floor(cx-L.halfWidth)),right=Math.min(w,Math.ceil(cx+L.halfWidth));
   const top=Math.max(0,Math.floor(cy-L.halfHeight)),bottom=Math.min(h,Math.ceil(cy+L.halfHeight));
   // A flat raised plaque with semicircular ends; no varying surface depth
   // competing with the letters. Recessed text uses a higher carrier plane.
   const plane=o.relief==='recessed'?.78:.46;
   for(let py=top;py<bottom;py++)for(let px=left;px<right;px++){
    const dx=Math.max(0,Math.abs(px+.5-cx)-L.halfBody),dy=py+.5-cy;
    if(dx*dx+dy*dy<=L.halfHeight*L.halfHeight)data[py*w+px]=plane;
   }
  }
  const letterDepth=carrier?(o.relief==='recessed'?.16:1):.9;
  for(let i=0;i<word.length;i++)for(let gy=0;gy<7;gy++)for(let gx=0;gx<5;gx++)if(glyphs[word[i]][gy]&(1<<(4-gx))){
   const left=Math.max(0,Math.ceil(x0+(i*advance+gx-bold)*ux-.5));
   const right=Math.min(w,Math.ceil(x0+(i*advance+gx+1+bold)*ux-.5));
   const top=Math.max(0,Math.ceil(y0+(gy-bold)*uy-.5));
   const bottom=Math.min(h,Math.ceil(y0+(gy+1+bold)*uy-.5));
   if(right>left)for(let py=top;py<bottom;py++){
    if(carrier){for(let px=left;px<right;px++)if(data[py*w+px]>0)data[py*w+px]=letterDepth;}
    else data.fill(letterDepth,py*w+left,py*w+right);
   }
  }
  return data;
 }
 const top=[0,-.98,.45],left=[-.9,-.46,.55],front=[0,.08,1],right=[.9,-.46,.3],lb=[-.9,.55,.55],fb=[0,1,1],rb=[.9,.55,.3];
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){
  const x=(px+.5-cx)/r,y=(py+.5-cy)/r,q=x*x+y*y;let z=0;
  switch(o.shape){
   case 'disc':if(q<=1)z=.85;break;
   case 'sphere':if(q<=1)z=.18+.82*Math.sqrt(1-q);break;
   case 'cube':z=Math.max(quad(x,y,top,left,front,right),quad(x,y,left,lb,fb,front),quad(x,y,front,fb,rb,right));break;
   case 'pyramid':{const a=[0,-1,.72],b=[-.95,.5,.32],c=[0,1,1],d=[.95,.5,.32];z=Math.max(triangle(x,y,a,b,c),triangle(x,y,a,c,d));break;}
   case 'cylinder':{const xx=x/.76;if(Math.abs(xx)<=1){const bulge=.25*Math.sqrt(1-xx*xx),a=-.72,b=.72;if(y>=a-bulge&&y<=b+bulge)z=y<=a+bulge?.35+.3*(y-(a-bulge))/Math.max(.001,2*bulge):.35+.65*Math.sqrt(1-xx*xx);}break;}
  }
  data[py*w+px]=clamp(z,0,1);
 }
 return data;
}
// Smaller separation encodes a nearer surface for parallel (wall-eyed) viewing.
function separation(z,spacing,strength){return Math.max(2,Math.round(spacing-clamp(z,0,1)*strength));}
// Ray visibility approximation for the linear disparity model. Nearer surfaces
// can hide a candidate correspondence on either side of the midpoint.
function visible(row,x,z,strength){if(strength<=0)return true;for(let t=1;t<=Math.ceil(strength*(1-z)/2);t++){const threshold=z+2*t/strength;if(threshold>=1)break;if((x-t>=0&&row[x-t]>threshold+1e-6)||(x+t<row.length&&row[x+t]>threshold+1e-6))return false;}return true;}
// Bucket by separation (near to far). Each point has at most one left and
// right partner. Links only go left, so chains have no cycles.
function rowLinks(row,spacing,strength){
 const w=row.length,left=new Int32Array(w).fill(-1),right=new Int32Array(w).fill(-1),head=new Int32Array(spacing+1).fill(-1),next=new Int32Array(w);
 for(let x=w-1;x>=0;x--){const s=separation(row[x],spacing,strength);next[x]=head[s];head[s]=x;}
 for(let s=2;s<=spacing;s++)for(let x=head[s];x>=0;x=next[x]){const l=x-Math.floor(s/2),r=l+s;if(l<0||r>=w||right[l]>=0||left[r]>=0||!visible(row,x,row[x],strength))continue;right[l]=r;left[r]=l;}
 return left;
}
function hash(seed,x,y){let n=(seed^Math.imul(x+1,0x9e3779b1)^Math.imul(y+1,0x85ebca6b))>>>0;n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;}
function colourIndex(x,y,o,n){const gx=Math.floor(x/o.grain),gy=Math.floor(y/o.grain),v=hash(o.seed,gx,gy);if(o.pattern==='stripes')return (Math.floor(gx/4)+Math.floor(gy/9)+(v%5===0?1+v%n:0))%n;if(o.pattern==='geometric')return (Math.floor(gx/5)+Math.floor(gy/5)+((gx%5+gy%5)>4?1:0)+(v%4===0?v%n:0))%n;return v%n;}
function generate(w,h,map,options={}){
 dimensions(w,h);if(!map||map.length!==w*h)throw new RangeError('Depth map dimensions do not match');const o=settings(options),palette=PALETTES[o.palette].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),rgba=new Uint8ClampedArray(w*h*4),spacing=Math.min(o.spacing,Math.max(2,w-1)),strength=Math.min(o.depth,spacing-2),root=new Int32Array(w);
 for(let y=0;y<h;y++){
  const row=map.subarray(y*w,(y+1)*w);const links=rowLinks(row,spacing,strength);
  for(let x=0;x<w;x++){root[x]=links[x]<0?x:root[links[x]];const c=palette[colourIndex(root[x],y,o,palette.length)],i=(y*w+x)*4;rgba[i]=c[0];rgba[i+1]=c[1];rgba[i+2]=c[2];rgba[i+3]=255;}
 }
 return rgba;
}
function posterLayout(options={}){const o=settings(options),[width,height]=SIZES[o.format],margin=Math.round(Math.min(width,height)*.06),captionHeight=o.title||o.subtitle?Math.round(Math.min(width,height)*((o.title&&o.subtitle) ? .10 : .065)):0,guideHeight=o.guides?Math.round(Math.min(width,height)*.035):0;const scale=Math.min((width-margin*2)/WIDTH,(height-margin*2-captionHeight-guideHeight)/HEIGHT),w=Math.round(WIDTH*scale),h=Math.round(HEIGHT*scale),x=Math.round((width-w)/2),y=Math.round((height-h-captionHeight-guideHeight)/2)+guideHeight;return {width,height,margin,x,y,w,h,guideHeight,captionHeight,captionY:y+h,spacing:o.spacing*w/WIDTH};}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
// PNG pHYs: pixels per metre, with metre unit flag. Replace any browser-supplied pHYs.
function withDpi(bytes,dpi=DPI){const sig=[137,80,78,71,13,10,26,10];if(bytes.length<33||sig.some((b,i)=>bytes[i]!==b))throw new Error('Invalid PNG');if(!Number.isFinite(dpi)||dpi<=0||dpi>100000)throw new RangeError('Invalid DPI');const chunk=new Uint8Array(21),v=new DataView(chunk.buffer);v.setUint32(0,9);chunk.set([112,72,89,115],4);const ppm=Math.round(dpi/0.0254);v.setUint32(8,ppm);v.setUint32(12,ppm);chunk[16]=1;v.setUint32(17,crc32(chunk.subarray(4,17)));const parts=[bytes.subarray(0,8)],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let p=8,ended=false;while(p+12<=bytes.length){const len=view.getUint32(p),end=p+12+len;if(end>bytes.length)throw new Error('Invalid PNG chunk');const type=String.fromCharCode(...bytes.subarray(p+4,p+8));if(p===8&&(type!=='IHDR'||len!==13))throw new Error('Invalid PNG header');if(type!=='pHYs')parts.push(bytes.subarray(p,end));if(type==='IHDR')parts.push(chunk);p=end;if(type==='IEND'){ended=true;break;}}if(!ended||p!==bytes.length)throw new Error('Invalid PNG end');const result=new Uint8Array(parts.reduce((n,a)=>n+a.length,0));let off=0;for(const a of parts){result.set(a,off);off+=a.length;}return result;}
return {DPI,WIDTH,HEIGHT,SIZES,PALETTES,SHAPES,PATTERNS,CARRIERS,RELIEFS,DEFAULTS,settings,textGlyphs,depthMap,separation,visible,rowLinks,generate,posterLayout,withDpi};
});

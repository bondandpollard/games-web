'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../games/retro-stereogram-studio/js/stereo-engine.js');
const opts={spacing:70,depth:20,grain:1,seed:42};
const pixel=(a,w,x,y)=>Array.from(a.subarray((y*w+x)*4,(y*w+x)*4+4));
test('defaults and bounds',()=>{const o=E.settings({spacing:1000,depth:-5,size:1,grain:9,x:100,seed:-2});assert.equal(o.spacing,150);assert.equal(o.depth,0);assert.equal(o.size,25);assert.equal(o.grain,5);assert.equal(o.x,20);assert.equal(o.seed,0);assert.equal(E.settings().shape,'sphere');assert.equal(E.settings().carrier,'none');assert.equal(E.settings().relief,'raised');});
test('invalid enum values revert to defaults',()=>{const o=E.settings({shape:'bad',palette:'__proto__',pattern:'bad',format:'bad',paper:'bad',carrier:'weird',relief:'weird'});assert.equal(o.shape,'sphere');assert.equal(o.palette,'retro');assert.equal(o.pattern,'dots');assert.equal(o.format,'a4l');assert.equal(o.paper,'cream');assert.equal(o.carrier,'none');assert.equal(o.relief,'raised');});
test('dimensions and depth map mismatch rejected',()=>{assert.throws(()=>E.depthMap(0,20),RangeError);assert.throws(()=>E.generate(20,10,new Float32Array(4)),RangeError);});
test('flat depth map is zero',()=>assert.ok(E.depthMap(300,180,{shape:'flat'}).every(v=>v===0)));
for(const shape of E.SHAPES.filter(s=>s!=='flat'))test(`${shape}: finite, non-empty, bounded depth map`,()=>{const m=E.depthMap(320,200,{shape});assert.ok(m.every(v=>v>=0&&v<=1));assert.ok(m.some(v=>v>.3));assert.equal(m[0],0);});
test('sphere centre is nearer than its edge',()=>{const m=E.depthMap(320,200,{shape:'sphere'});assert.ok(m[100*320+160]>.99);assert.ok(m[100*320+215]<m[100*320+160]);});
test('size increases the occupied region',()=>{const count=size=>E.depthMap(320,200,{shape:'disc',size}).filter(v=>v>0).length;assert.ok(count(80)>count(30)*4);});
test('position moves the object right and down',()=>{const m=E.depthMap(320,200,{shape:'disc',size:30,x:20,y:20});assert.equal(m[100*320+160],0);assert.ok(m[140*320+224]>.5);});
test('text is normalised and unknown glyphs replaced',()=>{assert.equal(E.textGlyphs('café ☃'),'CAFE ?');assert.equal(E.textGlyphs('a'.repeat(25)).length,14);assert.ok(E.depthMap(320,200,{shape:'text',text:''}).every(v=>v===0));});
test('nearer depth reduces horizontal separation',()=>{assert.equal(E.separation(0,110,24),110);assert.equal(E.separation(.5,110,24),98);assert.equal(E.separation(1,110,24),86);});
test('flat row links have exact period and are acyclic',()=>{const links=E.rowLinks(new Float32Array(300),70,20);for(let x=0;x<300;x++)assert.equal(links[x],x<70?-1:x-70);});
test('uniform near row links repeat at near separation',()=>{const links=E.rowLinks(new Float32Array(300).fill(1),70,20);for(let x=50;x<300;x++)assert.equal(links[x],x-50);});
test('near surface occludes a distant candidate',()=>{const row=new Float32Array(100);row[51]=1;assert.equal(E.visible(row,50,0,20),false);assert.equal(E.visible(row,51,1,20),true);});
test('mixed-depth links are strictly leftwards and one-to-one',()=>{const row=E.depthMap(320,200,{shape:'sphere'}).subarray(100*320,101*320),links=E.rowLinks(row,70,20),used=new Set();for(let x=0;x<links.length;x++)if(links[x]>=0){assert.ok(links[x]<x);assert.ok(!used.has(links[x]));used.add(links[x]);}});
test('every accepted correspondence has exactly equal RGBA values',()=>{const w=320,h=12,map=E.depthMap(w,h,{shape:'disc',size:85}),a=E.generate(w,h,map,opts);for(let y=0;y<h;y++){const links=E.rowLinks(map.subarray(y*w,(y+1)*w),70,20);for(let x=0;x<w;x++)if(links[x]>=0)assert.deepEqual(pixel(a,w,x,y),pixel(a,w,links[x],y));}});
test('flat background has pixel-perfect repeat',()=>{const w=240,h=8,a=E.generate(w,h,new Float32Array(w*h),opts);for(let y=0;y<h;y++)for(let x=70;x<w;x++)assert.deepEqual(pixel(a,w,x,y),pixel(a,w,x-70,y));});
test('zero depth makes any shape identical to flat background',()=>{const w=240,h=100;assert.deepEqual(E.generate(w,h,E.depthMap(w,h,{shape:'sphere'}),{...opts,depth:0}),E.generate(w,h,E.depthMap(w,h,{shape:'flat'}),{...opts,depth:0}));});
test('same seed reproduces image; different seed changes it',()=>{const w=240,h=30,m=E.depthMap(w,h);const a=E.generate(w,h,m,opts);assert.deepEqual(a,E.generate(w,h,m,opts));assert.notDeepEqual(a,E.generate(w,h,m,{...opts,seed:43}));});
for(const pattern of E.PATTERNS)test(`${pattern}: opaque pixels drawn only from selected palette`,()=>{const w=160,h=30,a=E.generate(w,h,E.depthMap(w,h),{...opts,pattern,palette:'ocean'}),palette=new Set(E.PALETTES.ocean);const seen=new Set();for(let i=0;i<a.length;i+=4){const s='#'+[a[i],a[i+1],a[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');assert.ok(palette.has(s));assert.equal(a[i+3],255);seen.add(s);}assert.ok(seen.size>1);});
test('minimum image width remains valid',()=>{assert.equal(E.generate(1,1,new Float32Array(1)).length,4);});
for(const format of Object.keys(E.SIZES))test(`${format}: poster, guides and captions fit without changing art aspect`,()=>{for(const guides of [true,false])for(const title of ['', 'TITLE']){const L=E.posterLayout({format,guides,title,subtitle:title?'SUBTITLE':''});assert.deepEqual([L.width,L.height],E.SIZES[format]);assert.ok(L.x>=L.margin-1&&L.y-L.guideHeight>=L.margin-1);assert.ok(L.x+L.w<=L.width-L.margin+1);assert.ok(L.captionY+L.captionHeight<=L.height-L.margin+1);assert.ok(Math.abs(L.w/L.h-E.WIDTH/E.HEIGHT)<.002);assert.equal(L.spacing,110*L.w/E.WIDTH);}});
test('poster controls do not alter hidden depth map or stereogram',()=>{const w=240,h=120,m=E.depthMap(w,h,opts),p={...opts,format:'a3p',title:'Test',paper:'dark',guides:false};assert.deepEqual(m,E.depthMap(w,h,p));assert.deepEqual(E.generate(w,h,m,opts),E.generate(w,h,m,p));});
test('PNG density metadata added and replaced',()=>{const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aK3cAAAAASUVORK5CYII=','base64');const a=E.withDpi(png),b=E.withDpi(a);assert.deepEqual(a,b);const v=Buffer.from(b),p=v.indexOf('pHYs');assert.ok(p>0);assert.equal(v.readUInt32BE(p+4),11811);assert.equal(v.readUInt32BE(p+8),11811);assert.equal(v[p+12],1);});
test('invalid PNG rejected',()=>assert.throws(()=>E.withDpi(new Uint8Array(20))));

test('bold text has thicker strokes with distinct inter-letter gaps',()=>{
 const w=960,h=600,m=E.depthMap(w,h,{shape:'text',text:'II',size:85});
 const row=m.subarray(300*w,301*w),runs=[];
 for(let x=0;x<w;x++)if(row[x]>0){if(x===0||row[x-1]===0)runs.push([x,x]);else runs.at(-1)[1]=x;}
 assert.equal(runs.length,2);for(const [a,b] of runs)assert.ok(b-a+1>=98);
 assert.ok(runs[1][0]-runs[0][1]>100);
});
test('bold O retains an open centre and closed outer strokes',()=>{
 const w=960,h=600,m=E.depthMap(w,h,{shape:'text',text:'O',size:85});
 assert.equal(m[300*w+480],0);assert.ok(m[300*w+344]>.8);assert.ok(m[300*w+616]>.8);assert.ok(m[96*w+480]>.8);
});
test('text depth is clipped safely at extreme positions and long words',()=>{
 for(const text of ['ABCDEFGHIJKLMN','HI','I',''])for(const x of [-20,20])for(const y of [-20,20]){
  const m=E.depthMap(320,200,{shape:'text',text,size:85,x,y});assert.ok(m.every(z=>z===0||Math.abs(z-.9)<1e-6));assert.equal(m.some(z=>z>0),text.length>0);
 }
});
test('easy text settings encode both near and background correspondences',()=>{
 const w=960,h=600,o={shape:'text',text:'HI',size:85,spacing:90,depth:12,grain:2,palette:'mono',pattern:'dots'},m=E.depthMap(w,h,o),a=E.generate(w,h,m,o),y=300,row=m.subarray(y*w,(y+1)*w),links=E.rowLinks(row,o.spacing,o.depth);let near=0,far=0;
 for(let r=0;r<w;r++)if(links[r]>=0){const l=links[r];assert.deepEqual(pixel(a,w,l,y),pixel(a,w,r,y));if(r-l===79)near++;if(r-l===90)far++;}
 assert.ok(near>100);assert.ok(far>100);
});
test('raised lozenge has three distinct depth planes',()=>{
 const m=E.depthMap(960,600,{shape:'text',text:'HI',size:85,carrier:'lozenge',relief:'raised'});
 let mid=0,high=0;for(const z of m){if(Math.abs(z-.46)<1e-6)mid++;if(z===1)high++;}
 assert.ok(mid>10000&&high>5000&&m.some(z=>z===0));
});
test('recessed letters remain behind the lozenge surface and ahead of background',()=>{
 const m=E.depthMap(960,600,{shape:'text',text:'HI',size:85,carrier:'lozenge',relief:'recessed'});
 let recessed=0,carrier=0;for(const z of m){if(Math.abs(z-.16)<1e-6)recessed++;if(Math.abs(z-.78)<1e-6)carrier++;}
 assert.ok(recessed>5000&&carrier>10000&&m.some(z=>z===0));
});
test('easy raised lozenge encodes all three disparities with equal corresponding pixels',()=>{
 const w=960,h=600,o={shape:'text',text:'HI',carrier:'lozenge',relief:'raised',size:85,spacing:100,depth:28,grain:2,palette:'mono',pattern:'dots'},m=E.depthMap(w,h,o),a=E.generate(w,h,m,o),counts=new Map();
 for(let y=0;y<h;y+=5){const links=E.rowLinks(m.subarray(y*w,(y+1)*w),o.spacing,o.depth);for(let r=0;r<w;r++)if(links[r]>=0){const l=links[r],gap=r-l;assert.deepEqual(pixel(a,w,l,y),pixel(a,w,r,y));counts.set(gap,(counts.get(gap)||0)+1);}}
 for(const z of [0,.46,1])assert.ok(counts.get(E.separation(z,100,28))>100);
});
test('lozenge and letters fit within the image with background margins at extreme positions',()=>{
 const w=320,h=200;for(const text of ['H','HI','IAN','ABCDEFGHIJKLMN'])for(const x of [-20,0,20])for(const y of [-20,0,20]){
 const m=E.depthMap(w,h,{shape:'text',carrier:'lozenge',text,size:85,x,y});assert.ok(m.some(z=>z===1));
 for(let i=0;i<w;i++){assert.equal(m[i],0);assert.equal(m[(h-1)*w+i],0);}for(let i=0;i<h;i++){assert.equal(m[i*w],0);assert.equal(m[i*w+w-1],0);}
 for(let i=0;i<m.length;i++)if(m[i]===1){assert.ok(m[i-1]>0&&m[i+1]>0&&m[i-w]>0&&m[i+w]>0);}
 }
});
test('single large letter and two-letter word occupy a substantial vertical area',()=>{
 const w=960,h=600;for(const text of ['H','HI']){const m=E.depthMap(w,h,{shape:'text',text,carrier:'lozenge',size:85});let lo=h,hi=0;for(let y=0;y<h;y++)if(m.subarray(y*w,(y+1)*w).some(z=>z===1)){lo=Math.min(lo,y);hi=Math.max(hi,y);}assert.ok(hi-lo+1>=h*.55);}
});
test('raised and recessed letters have exactly the same outline',()=>{
 const o={shape:'text',text:'HI',carrier:'lozenge',size:85},a=E.depthMap(320,200,o),b=E.depthMap(320,200,{...o,relief:'recessed'});for(let i=0;i<a.length;i++){assert.equal(a[i]===1,Math.abs(b[i]-.16)<1e-6);assert.equal(a[i]===0,b[i]===0);}
});
test('carrier and relief settings do not alter other shapes',()=>{for(const shape of ['sphere','disc','cube','pyramid','cylinder','flat'])assert.deepEqual(E.depthMap(240,150,{shape}),E.depthMap(240,150,{shape,carrier:'lozenge',relief:'recessed'}));});

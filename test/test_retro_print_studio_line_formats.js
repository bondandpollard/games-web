const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../games/retro-print-studio/js/print-engine.js');
const sizes=['line80','line132'];
for(const size of sizes){
 const f=E.LINE_FORMATS[size];
 test(`${size}: physical paper dimensions and 10 CPI / 6 LPI`,()=>{
  const L=E.layout(f.cols,f.rows,{size,paper:'fanfold'});
  assert.deepEqual(E.printSize(size),[f.width,3300]);assert.equal(f.width,size==='line80'?2850:4463);
  assert.equal(L.cellW,30);assert.equal(L.cellH,50);assert.equal(L.h,3300);assert.equal(L.w,f.cols*30);
  assert.ok(L.x>=0&&L.x+L.w<=L.width);
 });
 test(`${size}: preset selects fanfold and format without changing photo or captions`,()=>{
  const p=E.LINE_PRESETS[size];assert.equal(p.size,size);assert.equal(p.paper,'fanfold');assert.equal(p.style,'dots');assert.equal(p.ink,'#1b2021');
  for(const k of ['photo','caption','subtitle','caption-position','caption-font'])assert.ok(!Object.hasOwn(p,k));
 });
 test(`${size}: portrait, landscape and extreme aspect ratios fit`,()=>{
  for(const [w,h] of [[400,800],[800,400],[100,100],[1,10000],[10000,1]]){
   const a=E.fitLinePage(w,h,{size});assert.ok(a.cols>=1&&a.cols<=f.cols&&a.rows>=1&&a.rows<=66);assert.ok(a.left>=0&&a.top>=0&&a.left+a.cols<=f.cols&&a.top+a.rows<=66);
   if(Math.min(a.cols,a.rows)>2){const actual=a.cols*30/(a.rows*50);assert.ok(Math.abs(actual/(w/h)-1)<.05);}
  }
 });
 test(`${size}: exact page dimensions with centred photo and blank margins`,()=>{
  const a=E.fitLinePage(400,800,{size});const art=Array(a.rows).fill('#'.repeat(a.cols));const p=E.composeLinePage(art,a,size);
  assert.equal(p.length,66);assert.ok(p.every(row=>row.length===f.cols));assert.equal(p[a.top].slice(a.left,a.left+a.cols),art[0]);assert.equal(p[a.top].slice(0,a.left),' '.repeat(a.left));
 });
 test(`${size}: captions stay within 66 lines at top or bottom`,()=>{
  for(const position of ['top','bottom']){
   const a=E.fitLinePage(400,800,{size,caption:'Café 1985',subtitle:'PORTRAIT','caption-position':position});const p=E.composeLinePage(Array(a.rows).fill('#'.repeat(a.cols)),a,size);
   assert.equal(p.length,66);assert.ok(p.every(row=>row.length===f.cols));assert.equal(p[a.captionStart].trim(),'CAFE 1985');assert.equal(p[a.captionStart+1].trim(),'PORTRAIT');
   if(position==='top')assert.ok(a.top>=3);else assert.ok(a.top+a.rows<=63);
  }
 });
 test(`${size}: text preserves trailing spaces and optional single form feed`,()=>{
  const p=Array(66).fill(' '.repeat(f.cols));const plain=E.textExport(p,{size});assert.equal(plain.split('\r\n').length,66);assert.equal(plain.length,66*f.cols+65*2);assert.equal(E.textExport(p,{size,'form-feed':true}),plain+'\f');
 });
}
test('ordinary poster dimensions and text exports stay unchanged',()=>{assert.deepEqual(E.printSize('a4p'),[2480,3508]);assert.equal(E.textExport(['A','B'],{size:'a4p','form-feed':true}),'A\nB\n');assert.equal(E.lineFormat('a4p'),null);});
test('invalid source and incorrectly sized artwork rejected',()=>{assert.throws(()=>E.fitLinePage(0,5,{size:'line80'}));assert.throws(()=>E.fitLinePage(5,5,{size:'a4p'}));assert.throws(()=>E.composeLinePage(['A'],E.fitLinePage(5,5,{size:'line80'}),'line80'));});

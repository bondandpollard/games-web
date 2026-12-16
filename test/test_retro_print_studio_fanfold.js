const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../games/retro-print-studio/js/print-engine.js');

test('paper selection maps to single-line and three-line ruling',()=>{
 assert.equal(E.fanfoldRows('fanfold'),1);
 assert.equal(E.fanfoldRows('fanfold3'),3);
 for(const p of ['white','cream','unknown',undefined])assert.equal(E.fanfoldRows(p),0);
});
test('fanfold and line-printer presets default to single-line ruling',()=>{
 for(const p of [E.PRESETS.fanfold,E.PRESETS.blue,E.LINE_PRESETS.line80,E.LINE_PRESETS.line132])assert.equal(E.fanfoldRows(p.paper),1);
});
for(const size of ['line80','line132']){
 test(`${size}: 33 single-line bands, each 50 pixels`,()=>{
  const f=E.LINE_FORMATS[size],L=E.layout(f.cols,f.rows,{size,paper:'fanfold'});
  assert.deepEqual(E.fanfoldBands(L,'fanfold'),Array.from({length:33},(_,i)=>({y:i*100,height:50})));
 });
 test(`${size}: 11 three-line bands, each 150 pixels`,()=>{
  const f=E.LINE_FORMATS[size],L=E.layout(f.cols,f.rows,{size,paper:'fanfold3'});
  assert.deepEqual(E.fanfoldBands(L,'fanfold3'),Array.from({length:11},(_,i)=>({y:i*300,height:150})));
 });
}
test('both fanfold styles preserve identical layouts and tractor margins',()=>{
 for(const size of [...Object.keys(E.SIZES),...Object.keys(E.LINE_FORMATS)]){
  const a=E.layout(80,66,{size,paper:'fanfold'}),b=E.layout(80,66,{size,paper:'fanfold3'});
  assert.deepEqual(a,b);assert.ok(a.side>0);
 }
});
test('variable-grid ruling follows scaled character rows and clips the final band',()=>{
 const L={y:11,h:45,scale:1};
 assert.deepEqual(E.fanfoldBands(L,'fanfold'),[{y:11,height:9},{y:29,height:9},{y:47,height:9}]);
 const M={y:11,h:63,scale:1};
 assert.deepEqual(E.fanfoldBands(M,'fanfold3'),[{y:11,height:27},{y:65,height:9}]);
});
test('plain paper has no green bands',()=>{
 const L=E.layout(80,66,{size:'a4p',paper:'white'});
 for(const paper of ['white','cream','unknown'])assert.deepEqual(E.fanfoldBands(L,paper),[]);
});
test('ruling choice does not affect character conversion or text export',()=>{
 const opts={size:'line80',charset:'classic',dither:true},pixels=new Uint8Array([0,0,0,255,180,180,180,255]);
 const a=E.convert(pixels,2,1,{...opts,paper:'fanfold'}),b=E.convert(pixels,2,1,{...opts,paper:'fanfold3'});
 assert.deepEqual(a,b);assert.equal(E.textExport(a,{...opts,paper:'fanfold'}),E.textExport(b,{...opts,paper:'fanfold3'}));
});

(function(){
'use strict';
const E=window.KeyboardTutor, $=id=>document.getElementById(id);
let session, mods={shift:false,ctrl:false,func:false}, physicalShift=false, lastHint=false;
const keyButtons=new Map();
const now=()=>performance.now();
const make=(label,action,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.addEventListener('click',action);return b;};
function toggle(name){mods[name]=!mods[name];if(name==='ctrl'&&mods.ctrl)mods.func=false;if(name==='func'&&mods.func)mods.ctrl=false;renderKeys();}
function clearMods(){mods={shift:false,ctrl:false,func:false};physicalShift=false;}
function special(row,label,name){const b=make(label,()=>toggle(name),'special');b.dataset.mod=name;b.setAttribute('aria-pressed','false');row.append(b);}
function renderBoard(){
 E.rows.forEach((row,i)=>{const line=document.createElement('div');line.className='keyrow';
 if(i===0)line.append(make('ESC',end,'special'));
 if(i===1)special(line,'FUNC','func');if(i===2)special(line,'CTRL','ctrl');if(i===3)special(line,'SHIFT','shift');
 row.forEach(k=>{const b=make('',()=>answer(k.id),'');const legend=document.createElement('span');legend.className='legend';const main=document.createElement('span');b.append(legend,main);keyButtons.set(k.id,{b,legend,main,k});line.append(b);});
 if(i===0){const b=make('BREAK',end,'special');line.append(b);}
 if(i===2)line.append(make('RETURN',advance,'special'));
 if(i===3){special(line,'SHIFT','shift');const b=make('DELETE',()=>{},'special');b.disabled=true;line.append(b);}
 $('keyboard').append(line);});
 const space=document.createElement('div');space.className='keyrow';space.append(make('SPACE',advance,'space'));$('keyboard').append(space);
}
function activeMods(){return {...mods,shift:mods.shift||physicalShift};}
function renderKeys(){const cap=E.lessons[session.part-1].caps;const m=activeMods();const hint=session.phase==='feedback'&&!session.last.correct||session.hint(now());
 for(const {b,legend,main,k} of keyButtons.values()){
   const value=E.output(k.id,cap,m); main.textContent=value??k.plain; legend.textContent=m.func||m.ctrl?'':(k.id.startsWith('Key')?k.func:k.shifted);b.setAttribute('aria-label',`${k.plain}, ${value??'no output'}`);b.classList.toggle('hinted',Boolean(hint&&session.question.id===k.id));
 }
 for(const n of ['shift','ctrl','func']){for(const b of [$ (n),...document.querySelectorAll(`[data-mod="${n}"]`)]){b.setAttribute('aria-pressed',String(Boolean(m[n])));b.classList.toggle('hinted',Boolean(hint&&session.question.mods[n]));}}
 $('modStatus').textContent=['shift','ctrl','func'].filter(n=>m[n]).map(n=>n.toUpperCase()).join(' + ')||'None selected';
 $('hint').textContent=hint?`Hint: ${E.describe(session.question)}`:'';
 lastHint=hint;
}
function render(){const l=E.lessons[session.part-1];$('partLabel').textContent=`PART ${session.part} / 6`;$('caps').className=l.caps?'on':'';$('caps').innerHTML=`<i></i> CAPS LOCK ${l.caps?'ON':'OFF'}`;$('progress').textContent=`${session.phase==='question'?session.count+1:session.count} / ${session.limit}`;$('lessonSelect').value=String(session.part);$('lessonTitle').textContent=l.title;$('description').textContent=l.description;
 $('score').textContent=`${session.correct} / ${session.count}`;$('lastTime').textContent=session.last?`${session.last.elapsed.toFixed(2)} s`:'—';$('average').textContent=session.average===null?'—':`${session.average.toFixed(2)} s`;
 const p=$('prompt'), d=$('detail'), b=$('primary');p.className='prompt';d.textContent='';b.disabled=false;
 if(session.phase==='ready'){p.textContent='Ready?';b.textContent='Start lesson';}
 else if(session.phase==='question'){p.textContent='Find '+session.question.value;d.textContent='Press the matching Electron key or combination.';b.textContent='Answer a key';b.disabled=true;}
 else if(session.phase==='feedback'){p.textContent=session.last.correct?'Correct!':`You typed ${session.last.value}`;p.classList.add(session.last.correct?'good':'wrong');d.textContent=session.last.correct?`You took ${session.last.elapsed.toFixed(2)} seconds.`:`Use ${session.last.answer}. ${session.last.confusion}`;b.textContent='Continue';}
 else if(session.phase==='complete'){p.textContent=`${session.correct} out of ${session.limit} correct`;d.textContent=session.part<6?'Repeat this lesson or go to the next part.':'All six parts are available to repeat from the lesson selector.';b.textContent=session.part<6?'Next lesson':'Finish';}
 else{p.textContent='Session ended';d.textContent='Choose any lesson to practise again.';b.textContent='Start again';}
 renderKeys();
}
function select(part){session=new E.Session(part);clearMods();render();}
function advance(){if(session.phase==='question')return;clearMods();if(session.phase==='ready')session.start(now());else if(session.phase==='feedback')session.next(now());else if(session.phase==='complete'){if(session.part<6){select(session.part+1);return;}end();return;}else{select(session.part);return;}render();}
function answer(id,extra={}){const m={...activeMods(),...extra};const result=session.answer(id,m,now());if(result){clearMods();render();$('primary').focus({preventScroll:true});}}
function end(){session.phase='ended';clearMods();render();}
E.lessons.forEach((l,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=`${i+1}. ${l.title}`;$('lessonSelect').append(o);});
renderBoard();select(1);
$('lessonSelect').addEventListener('change',()=>select(Number($('lessonSelect').value)));
for(const n of ['shift','ctrl','func'])$(n).addEventListener('click',()=>toggle(n));$('primary').addEventListener('click',advance);$('repeat').addEventListener('click',()=>select(session.part));$('end').addEventListener('click',end);
window.addEventListener('keydown',e=>{if(e.repeat||e.isComposing||e.target.tagName==='SELECT')return;if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Shift'){physicalShift=true;renderKeys();return;}if(e.key==='F2'){e.preventDefault();toggle('func');return;}
 if(e.code==='Space'&&session.phase!=='question'){if(e.target.tagName==='BUTTON')return;e.preventDefault();advance();return;}
 if(session.phase!=='question'||e.metaKey||e.altKey)return;
 const id=E.physicalCode(e.code);if(!id)return;
 // Only the control combinations used by lesson five are intercepted. Other browser shortcuts remain available.
 if(e.ctrlKey&&!E.keys.get(id).ctrl)return;
 e.preventDefault();answer(id,{shift:mods.shift||e.shiftKey,ctrl:mods.ctrl||e.ctrlKey,func:mods.func});
});
window.addEventListener('keyup',e=>{if(e.key==='Shift'){physicalShift=false;renderKeys();}});window.addEventListener('blur',()=>{physicalShift=false;renderKeys();});
setInterval(()=>{if(session.phase==='question'&&session.hint(now())!==lastHint)renderKeys();},100);
})();

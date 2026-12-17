(() => {
    'use strict';
    const E=window.PianoEngine,$=id=>document.getElementById(id),kb=new E.Keyboard(),rec=new E.Recorder();
    let oct=2,ctx,master,voices=new Map(),notes=[],playing=false,timers=[],recording=[],soundError=false;
    const mode=$('mode'),wave=$('wave'),volume=$('volume'),notation=$('notation'),keyboard=$('keyboard');
    const clock=()=>performance.now();
    const sound=()=>kb.mode==='electron'?'square':wave.value;
    function enableAudio(){try{if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Unsupported');ctx=new Audio();master=ctx.createGain();master.gain.value=Number(volume.value)/100*.24;const limiter=ctx.createDynamicsCompressor();master.connect(limiter);limiter.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume().catch(()=>{$('audioStatus').textContent='Audio blocked; tap a key again.';});return true;}catch(e){if(!soundError)$('audioStatus').textContent='Audio unavailable in this browser. The visual keyboard still works.';soundError=true;return false;}}
    function startVoice(n,w){if(voices.has(n))return;let parts=[];if(enableAudio()){
        const t=ctx.currentTime, f=E.frequency(n), harmonics=w==='piano'?[[1,.64],[2,.23],[3,.09],[4,.04]]:[[1,1]];
        for(const [h,a] of harmonics){if(f*h>=ctx.sampleRate/2)continue;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=w==='piano'?'sine':w;osc.frequency.value=f*h;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(a,t+.012);if(w==='piano')gain.gain.exponentialRampToValueAtTime(a*.07,t+1.3/h);osc.connect(gain);gain.connect(master);osc.start(t);parts.push({osc,gain});}
        $('audioStatus').textContent=ctx.state==='running'?'Audio enabled.':'Audio starting…';
    }voices.set(n,parts);if(notation.checked){notes.push(n);if(notes.length>16)notes.shift();drawStaff();}$('lastNote').textContent=E.name(n)+' · '+E.frequency(n).toFixed(1)+' Hz';refresh();}
    function endVoice(n){if(!voices.has(n))return;for(const {osc,gain} of voices.get(n)){const t=ctx.currentTime;try{if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(t);else{const v=gain.gain.value;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(v,t);}gain.gain.linearRampToValueAtTime(0,t+.035);osc.stop(t+.045);osc.onended=()=>{osc.disconnect();gain.disconnect();};}catch(e){try{osc.stop();}catch(_){}}}voices.delete(n);refresh();}
    function refresh(){for(const b of keyboard.children)b.classList.toggle('active',voices.has(E.midi(Number(b.dataset.index),oct)));$('voiceCount').textContent=voices.size+' '+(voices.size===1?'voice':'voices');}
    function sync(){const desired=kb.sounding();for(const n of [...voices.keys()])if(!desired.includes(n))endVoice(n);for(const n of desired)startVoice(n,sound());rec.sync(clock(),desired,sound(),kb.mode);refresh();}
    function down(id,index){if(playing)return;enableAudio();kb.down(id,E.midi(index,oct));sync();}
    function up(id){if(playing)return;kb.up(id);sync();}
    function release(){kb.clear();if(!playing)sync();}
    const ns='http://www.w3.org/2000/svg';
    function svg(tag,attrs,text){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text)el.textContent=text;return el;}
    function drawStaff(){const s=$('staff');s.replaceChildren();const line=(x1,y1,x2,y2)=>s.append(svg('line',{x1,y1,x2,y2,stroke:'#20231e','stroke-width':1.2}));for(let y=100;y<=148;y+=12)line(12,y,648,y);s.append(svg('text',{x:16,y:145,'font-size':59,'font-family':'DejaVu Sans, serif',fill:'#20231e'},'𝄞'));if(!notation.checked)return;
        for(const [i,n] of notes.entries()){const x=66+i*36,step=E.staffStep(n),y=148-step*6;for(let p=-2;p>=step;p-=2)line(x-10,148-p*6,x+10,148-p*6);for(let p=10;p<=step;p+=2)line(x-10,148-p*6,x+10,148-p*6);if(E.name(n).includes('♯'))s.append(svg('text',{x:x-17,y:y+4,'font-size':15,fill:'#20231e'},'♯'));s.append(svg('ellipse',{cx:x,cy:y,rx:6.4,ry:4.1,transform:`rotate(-18 ${x} ${y})`,fill:'#20231e'}));if(step>=4)line(x-5,y,x-5,y+30);else line(x+5,y,x+5,y-30);}
    }
    for(const k of E.layout()){const b=document.createElement('button');b.type='button';b.className='pkey'+(k.sharp?' black':'');b.style.left=k.left+'%';b.style.width=k.width+'%';b.dataset.index=k.index;b.append(document.createTextNode(k.key.toUpperCase()),document.createElement('small'));keyboard.append(b);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down('p'+e.pointerId,k.index);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>up('p'+e.pointerId));b.addEventListener('click',e=>{if(e.detail===0&&!playing){const id='a'+k.index;down(id,k.index);setTimeout(()=>up(id),220);}});}
    function updateOct(){for(const b of keyboard.children){const n=E.midi(Number(b.dataset.index),oct);b.querySelector('small').textContent=E.name(n);b.setAttribute('aria-label',E.name(n)+' — '+E.keys[Number(b.dataset.index)].toUpperCase());}$('octaveLabel').textContent=`Octave ${oct} · ${E.name(E.midi(0,oct))}–${E.name(E.midi(16,oct))}`;$('octDown').disabled=oct===1||playing;$('octUp').disabled=oct===4||playing;refresh();}
    function changeOct(d){if(playing)return;release();oct=E.octave(oct+d);updateOct();}
    $('octDown').onclick=()=>changeOct(-1);$('octUp').onclick=()=>changeOct(1);
    mode.onchange=()=>{release();kb.mode=mode.value;wave.disabled=kb.mode==='electron';};wave.onchange=release;
    volume.oninput=()=>{if(master)master.gain.setTargetAtTime(Number(volume.value)/100*.24,ctx.currentTime,.02);};notation.onchange=drawStaff;$('clear').onclick=()=>{notes=[];drawStaff();};
    document.addEventListener('keydown',e=>{if(playing||e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;const key=e.key.toLowerCase(),i=E.keyIndex(key);if(i>=0){e.preventDefault();if(!e.repeat)down('k'+e.code,i);}else if(['arrowup','arrowdown','p','o'].includes(key)){e.preventDefault();if(e.repeat)return;if(key==='arrowup'||key==='arrowdown')changeOct(key==='arrowup'?1:-1);else{notation.checked=key==='p';drawStaff();}}});
    document.addEventListener('keyup',e=>up('k'+e.code));window.addEventListener('blur',()=>{if(playing)stopPlayback();release();});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)stopPlayback();release();}});
    function controls(){ $('record').disabled=rec.active||playing;$('stop').disabled=!rec.active&&!playing;$('play').disabled=rec.active||playing||!recording.length;mode.disabled=playing;wave.disabled=playing||kb.mode==='electron';updateOct();}
    $('record').onclick=()=>{enableAudio();rec.start(clock(),kb.sounding(),sound(),kb.mode);$('recordStatus').textContent='Recording…';controls();};
    function stopPlayback(){for(const t of timers)clearTimeout(t);timers=[];playing=false;for(const n of [...voices.keys()])endVoice(n);$('recordStatus').textContent='Playback stopped.';controls();}
    $('stop').onclick=()=>{if(playing){stopPlayback();return;}if(rec.active){recording=rec.stop(clock());$('recordStatus').textContent=recording.length?`${recording.filter(e=>e.on).length} notes recorded.`:'No notes recorded.';controls();}};
    $('play').onclick=()=>{if(!recording.length||rec.active||playing)return;enableAudio();release();playing=true;controls();$('recordStatus').textContent='Playing your recording…';for(const e of recording)timers.push(setTimeout(()=>{if(playing){if(e.on)startVoice(e.n,e.sound);else endVoice(e.n);}},e.at));timers.push(setTimeout(()=>{stopPlayback();$('recordStatus').textContent='Playback complete.';},recording.at(-1).at+80));};
    updateOct();drawStaff();controls();
})();

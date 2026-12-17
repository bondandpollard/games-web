/* Original implementation; inspired by G.V.'s Electron introductory cassette Piano. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PianoEngine=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const keys=Object.freeze(['z','s','x','c','f','v','g','b','n','j','m','k',',','l','.','/',':']);
    const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
    const degree=[0,0,1,1,2,3,3,4,4,5,5,6];
    const black=new Set([1,4,6,9,11,13,16]);
    function octave(value){return Math.max(1,Math.min(4,Math.round(Number.isFinite(Number(value))?Number(value):2)));}
    function midi(index,setting=2){if(!Number.isInteger(index)||index<0||index>=keys.length)throw new RangeError('Invalid key');return 57+index+12*(octave(setting)-2);}
    function frequency(note){return 440*2**((note-69)/12);}
    function name(note){return names[note%12]+(Math.floor(note/12)-1);}
    function keyIndex(key){return keys.indexOf(String(key).toLowerCase()===';'?':':String(key).toLowerCase());}
    function staffStep(note){return Math.floor(note/12)*7+degree[note%12]- (5*7+2);}
    function layout(){let white=0;return keys.map((key,index)=>{const sharp=black.has(index);return {key,index,sharp,left:(sharp?white*10-3:white++*10)*100/103,width:(sharp?6:10)*100/103};});}
    // A held-key stack permits last-note priority and restoration in monophonic mode.
    class Keyboard{
        constructor(){this.held=new Map();this.mode='electron';}
        down(id,note){if(!this.held.has(id))this.held.set(id,note);return this.sounding();}
        up(id){this.held.delete(id);return this.sounding();}
        clear(){this.held.clear();return [];}
        sounding(){const notes=[...this.held.values()];return this.mode==='electron'?notes.slice(-1):[...new Set(notes)];}
    }
    // Record the actual sounding voices, rather than raw keyboard input.
    class Recorder{
        constructor(){this.events=[];this.active=false;this.notes=new Set();this.startTime=0;}
        start(now,notes=[],sound='square',mode='electron'){this.events=[];this.active=true;this.notes=new Set();this.startTime=now;this.sync(now,notes,sound,mode);}
        sync(now,notes,sound,mode){if(!this.active)return;const next=new Set(notes),at=Math.max(0,now-this.startTime);for(const n of this.notes)if(!next.has(n))this.events.push({at,n,on:false});for(const n of next)if(!this.notes.has(n))this.events.push({at,n,on:true,sound,mode});this.notes=next;}
        stop(now){this.sync(now,[]);this.active=false;return this.events.slice();}
    }
    return {keys,octave,midi,frequency,name,keyIndex,staffStep,layout,Keyboard,Recorder};
});

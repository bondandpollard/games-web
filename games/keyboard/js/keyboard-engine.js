/* Independent browser implementation of the Electron keyboard exercise. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.KeyboardTutor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const words = {A:'AUTO',B:'RENUM',C:'COLOUR',D:'DRAW',E:'ELSE',F:'FOR',G:'GOTO',H:'DEG',I:'INPUT',J:'RAD',K:'CHAIN',L:'LIST',M:'MODE',N:'NEXT',O:'OLD',P:'PLOT',Q:'LOCAL',R:'RUN',S:'STEP',T:'THEN',U:'UNTIL',V:'VDU',W:'RESTOR',X:'PROC',Y:'REPEAT',Z:'END'};
    const key = (id, plain, shifted, func = '', ctrl = '') => ({id,plain,shifted,func,ctrl});
    const letter = c => key('Key'+c,c.toLowerCase(),c,words[c]);
    const digits = [...'1234567890'].map((c,i) => key('Digit'+c,c,'!"#$%&\'()@'[i],'f'+c));
    const rows = [
        [...digits,key('Minus','-','='),key('ArrowLeft','←','^','','~'),key('ArrowRight','→','|','','\\')],
        [...'QWERTYUIOP'].map(letter).concat([key('ArrowUp','↑','`','','{'),key('ArrowDown','↓','_','','}'),key('Copy','COPY','[','',']')]),
        [...'ASDFGHJKL'].map(letter).concat([key('Semicolon',';','+'),key('Quote',':','*')]),
        [...'ZXCVBNM'].map(letter).concat([key('Comma',',','<','LOAD'),key('Period','.','>','SAVE'),key('Slash','/','?','PRINT')])
    ];
    const keys = new Map(rows.flat().map(k => [k.id,k]));
    const lessons = [
        {title:'Caps lock ON — unshifted',caps:true,description:'Letters are capitals. Numbers, punctuation and cursor keys use their unshifted legends.'},
        {title:'Caps lock ON — shifted',caps:true,description:'Hold SHIFT for lower-case letters and the upper symbols on the Electron keys.'},
        {title:'Caps lock ON — mixed',caps:true,description:'Find both shifted and unshifted characters. SHIFT reverses the case of letters.'},
        {title:'Caps lock OFF — mixed',caps:false,description:'Letters are lower case unless SHIFT is held. All other key combinations work as before.'},
        {title:'CTRL keys',caps:false,description:'Hold CTRL (or select the virtual CTRL key) with an arrow or COPY key to produce its control symbol.'},
        {title:'FUNC keys',caps:false,description:'Select FUNC, then a number or letter key for an Electron soft key or BASIC keyword. FUNC with comma, full stop or slash gives LOAD, SAVE or PRINT.'}
    ];
    function output(id, caps, mods = {}) {
        const k = keys.get(id);
        if (!k) return null;
        if (mods.func) return k.func || null;
        if (mods.ctrl) return k.ctrl || null;
        const isLetter = id.startsWith('Key');
        const shifted = isLetter ? Boolean(caps) !== Boolean(mods.shift) : Boolean(mods.shift);
        return shifted ? k.shifted : k.plain;
    }
    function pool(part) {
        const lesson = lessons[part-1];
        if (!lesson) throw new RangeError('Invalid lesson');
        return rows.map(row => row.flatMap(k => {
            const modes = part===1?[{}]:part===2?[{shift:true}]:part<=4?[{}, {shift:true}]:part===5?[{ctrl:true}]:[{func:true}];
            return modes.map(mods => ({id:k.id,mods,value:output(k.id,lesson.caps,mods)})).filter(q => q.value!==null);
        })).filter(row=>row.length);
    }
    function pick(part,rng=Math.random) {
        const groups=pool(part), row=groups[Math.floor(rng()*groups.length)];
        return row[Math.floor(rng()*row.length)];
    }
    function describe(q) {
        const k=keys.get(q.id);
        return (q.mods.func?'FUNC + ':q.mods.ctrl?'CTRL + ':q.mods.shift?'SHIFT + ':'') + (k.id.startsWith('Key')?k.shifted:k.plain);
    }
    function confusion(a,b) {
        const pairs=[['l','1','lower-case L and the number 1'],['O','0','capital O and the number 0'],[':', '|','colon and vertical bar'],['-','_','minus and underscore']];
        const found=pairs.find(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
        return found ? `Take care not to confuse ${found[2]}.` : '';
    }
    class Session {
        constructor(part,rng=Math.random) {
            if (!lessons[part-1]) throw new RangeError('Invalid lesson');
            this.part=part; this.rng=rng; this.limit=part===5?5:10;
            this.count=0; this.correct=0; this.total=0; this.phase='ready'; this.question=null; this.started=0; this.last=null;
        }
        start(now) {
            if (this.phase!=='ready') return false;
            this.question=pick(this.part,this.rng); this.started=now; this.phase='question'; return true;
        }
        hint(now) { return this.phase==='question'&&now-this.started>=2500; }
        answer(id,mods,now) {
            if(this.phase!=='question') return null;
            const value=output(id,lessons[this.part-1].caps,mods);
            if(value===null) return null;
            const elapsed=Math.floor(Math.max(0,now-this.started)/10)/100;
            const correct=value===this.question.value;
            this.count++;
            if(correct){this.correct++;this.total+=elapsed;}
            this.last={correct,elapsed,value,expected:this.question.value,answer:describe(this.question),confusion:confusion(value,this.question.value)};
            this.phase='feedback'; return this.last;
        }
        get average(){return this.correct?this.total/this.correct:null;}
        next(now){if(this.phase!=='feedback')return false;if(this.count>=this.limit){this.phase='complete';return true;}this.phase='ready';return this.start(now);}
    }
    function physicalCode(code){return code==='Insert'?'Copy':keys.has(code)?code:null;}
    return {rows,keys,lessons,output,pool,pick,describe,confusion,Session,physicalCode};
});

(function () {
    'use strict';
    const E = RiverEngine, $ = id => document.getElementById(id);
    let state = E.initial(), history = [], selection = null;
    const buttons = [...document.querySelectorAll('[data-cargo]')];
    const slots = { M: [8,48], F: [72,48], C: [8,123], G: [72,123] };
    function render() {
        const here = E.bank(state.mask), boatX = here ? 263 : 147;
        $('count').textContent = state.crossings; $('bank').textContent = here ? 'RIGHT' : 'LEFT';
        $('boat').style.transform = `translate(${boatX}px, 163px)`;
        for (const item of ['M', ...E.CARGO]) {
            const [x,y] = slots[item], aboard = state.aboard.includes(item);
            const pos = aboard ? [boatX + (item === 'M' ? 2 : 36), 130] : [x + (E.side(state.mask,item) ? 355 : 0), y];
            $('actor-'+item).style.transform = `translate(${pos[0]}px, ${pos[1]}px) scale(${aboard ? .72 : 1})`;
        }
        $('river').setAttribute('aria-label', `Boat at ${here?'right':'left'} bank. ` + ['M',...E.CARGO].map(c => `${E.NAMES[c]}: ${state.aboard.includes(c)?'aboard':E.side(state.mask,c)?'right bank':'left bank'}`).join('. '));
        $('message').textContent = state.message; $('message').classList.toggle('lost', state.status === 'lost');
        for (const b of buttons) {
            const cargo = b.dataset.cargo === 'alone' ? null : b.dataset.cargo;
            b.disabled = state.status !== 'playing' || (cargo !== null && E.side(state.mask,cargo) !== here);
            b.setAttribute('aria-pressed', String(selection === cargo));
        }
        $('cross').disabled = state.status !== 'playing'; $('hint').disabled = state.status !== 'playing'; $('undo').disabled = !history.length;
        $('command').disabled = state.status !== 'playing'; $('commandForm').querySelector('button').disabled = state.status !== 'playing';
    }
    function update(next) {
        if (next.mask !== state.mask || next.aboard.join() !== state.aboard.join() || next.crossings !== state.crossings) history.push(state);
        state = next; selection = state.aboard.find(c => c !== 'M') || null; $('hintText').textContent = ''; render();
    }
    function choose(cargo) {
        if (state.status !== 'playing' || (cargo && E.side(state.mask,cargo) !== E.bank(state.mask))) return;
        selection = cargo; $('hintText').textContent = ''; render();
    }
    function row() {
        if (state.status !== 'playing') return;
        const previous = state;
        // Quick control boards and unloads automatically; intermediate visuals use the boat.
        const cargo = selection, next = E.cross(state, cargo);
        if (next.crossings === previous.crossings) { update(next); return; }
        history.push(previous);
        state = { ...next, aboard: ['M', ...(cargo ? [cargo] : [])] };
        selection = null; $('hintText').textContent = ''; render();
        const animationState = state;
        // Disable interaction until the crossing is finished. Undo/restart cancel safely.
        $('cross').disabled = true; $('hint').disabled = true; buttons.forEach(b=>b.disabled=true);
        $('command').disabled = true; $('commandForm').querySelector('button').disabled = true;
        window.setTimeout(() => { if (state === animationState) { state = next; render(); } }, 440);
    }
    buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.cargo==='alone'?null:b.dataset.cargo)));
    $('cross').addEventListener('click',row);
    $('undo').addEventListener('click',()=>{if(history.length){state=history.pop();selection=state.aboard.find(c=>c!=='M')||null;$('hintText').textContent='';render();}});
    $('restart').addEventListener('click',()=>{state=E.initial();history=[];selection=null;$('hintText').textContent='';render();});
    $('hint').addEventListener('click',()=>{const path=E.solve(state.mask);$('hintText').textContent=path&&path.length?`Hint: ${path[0]?'take the '+E.NAMES[path[0]].toLowerCase():'cross alone'} to the ${E.bank(state.mask)?'left':'right'} bank. ${path.length} crossing${path.length===1?'':'s'} remaining on a shortest route.`:'No safe route from this position.';});
    $('commandForm').addEventListener('submit',e=>{e.preventDefault();if($('command').disabled)return;update(E.command(state,$('command').value));$('command').value='';});
    document.addEventListener('keydown',e=>{if(e.target.matches('input,button,textarea,select,a,summary')||$('cross').disabled)return;const k=e.key.toUpperCase();if(['F','C','G','A','ENTER'].includes(k)){e.preventDefault();if(k==='ENTER')row();else choose(k==='A'?null:k);}});
    render();
})();

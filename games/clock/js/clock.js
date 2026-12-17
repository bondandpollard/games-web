(function () {
    'use strict';
    const E = ClockEngine, $ = id => document.getElementById(id);
    const clock = E.createClock(performance.now()), display = $('display');
    const form = $('time-form'), status = $('status'), error = $('error');
    const fields = ['hours', 'minutes', 'seconds'].map($);
    const modes = [...document.querySelectorAll('[data-mode][aria-pressed]')];
    const ns = 'http://www.w3.org/2000/svg';
    function svg(tag, attrs, parent, text) {
        const node = document.createElementNS(ns, tag);
        Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
        if (text !== undefined) node.textContent = text;
        parent.append(node);
    }
    for (let i = 1; i <= 12; i++) {
        const a = i * Math.PI / 6, x = Math.sin(a), y = -Math.cos(a);
        svg('line', { x1: 250 + 193*x, y1: 250 + 193*y, x2: 250 + 174*x, y2: 250 + 174*y }, $('ticks'));
        svg('text', { x: 250 + 218*x, y: 250 + 218*y }, $('numbers'), i);
    }
    let last = -1;
    function render(force = false) {
        const seconds = clock.read(performance.now());
        if (!force && seconds === last) return;
        last = seconds;
        const a = E.angles(seconds), p = E.parts(seconds);
        for (const name of ['hour', 'minute', 'second']) $(name+'-hand').setAttribute('transform', `rotate(${a[name]} 250 250)`);
        $('digits').textContent = E.digital(seconds);
        const iso = [p.hours,p.minutes,p.seconds].map(n=>String(n).padStart(2,'0')).join(':');
        $('digits').dateTime = iso;
        $('face').setAttribute('aria-label', `Analogue clock showing ${iso}`);
    }
    function selectMode(mode) {
        clock.setMode(mode); display.dataset.mode = mode;
        $('analogue').hidden = mode === 'digital'; $('digital').hidden = mode === 'analogue';
        modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
        render(true);
    }
    function closeForm(focus = true) {
        form.hidden = true; $('reset').setAttribute('aria-expanded','false'); error.textContent = '';
        if (focus) $('reset').focus();
    }
    function openForm() {
        const p = E.parts(clock.read(performance.now()));
        fields.forEach((f,i) => f.value = [p.hours,p.minutes,p.seconds][i]);
        form.hidden = false; $('reset').setAttribute('aria-expanded','true'); error.textContent = ''; fields[0].focus(); fields[0].select();
    }
    modes.forEach(b => b.addEventListener('click', () => selectMode(b.dataset.mode)));
    $('reset').addEventListener('click', () => form.hidden ? openForm() : closeForm());
    $('cancel').addEventListener('click', () => closeForm());
    form.addEventListener('submit', event => {
        event.preventDefault();
        try {
            if (fields.some(f => f.value.trim()==='')) throw new RangeError('Enter all three time fields.');
            clock.setTime(...fields.map(f=>Number(f.value)), performance.now());
            closeForm(); render(true); status.textContent = 'Clock set manually. Time continues to advance in the selected display mode.';
        } catch (e) { error.textContent = e.message; }
    });
    $('system').addEventListener('click', () => {
        const d = new Date(); clock.setTime(d.getHours(),d.getMinutes(),d.getSeconds(),performance.now());
        if (!form.hidden) closeForm(false);
        render(true); status.textContent = 'Clock set from your device’s local time. It now runs independently.';
    });
    async function fullscreen() {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else if (display.requestFullscreen) await display.requestFullscreen();
            else status.textContent = 'Full screen is not supported by this browser.';
        } catch { status.textContent = 'Full screen is unavailable in this browser.'; }
    }
    $('fullscreen').addEventListener('click', fullscreen);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !form.hidden) { e.preventDefault(); closeForm(); return; }
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !form.hidden || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
        if (['1','2','3'].includes(e.key)) { e.preventDefault(); selectMode(modes[Number(e.key)-1].dataset.mode); }
        else if (e.key === '4') { e.preventDefault(); openForm(); }
        else if (e.key.toLowerCase() === 'f') { e.preventDefault(); fullscreen(); }
    });
    selectMode('analogue'); setInterval(render,100);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(true); });
})();

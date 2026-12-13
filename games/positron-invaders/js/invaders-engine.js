/* Retro arcade engine. Original implementation; no BBC BASIC code required. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.InvadersEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const WIDTH = 16, SHIP_ROW = 21, STEP = 0.24, SHOT_TIME = 0.16;
    const MAX_DT = 0.1;
    function create(random = Math.random) {
        return {
            rows: Array.from({length: 4}, (_, r) => Array.from({length: WIDTH}, (_, c) => (c + r) % 2 === 0)),
            base: 1, ship: 10, score: 0, phase: 'ready', row: 0, cycle: 0,
            descent: 0, descentLimit: 40 + Math.floor(random() * 15) + 1,
            clock: 0, moveClock: 0, fireClock: 0, shot: null, hit: null, event: null, random
        };
    }
    function start(s) { if (s.phase === 'ready') s.phase = 'playing'; return s; }
    function remaining(s) { return s.rows.reduce((n, row) => n + row.filter(Boolean).length, 0); }
    function move(s, direction) {
        if (s.phase !== 'playing') return;
        s.ship = Math.max(1, Math.min(WIDTH, s.ship + Math.sign(direction)));
    }
    function fire(s) {
        if (s.phase !== 'playing' || s.fireClock > 0) return false;
        let target = -1;
        for (let r = 3; r >= 0; r--) if (s.rows[r][s.ship - 1]) { target = r; break; }
        const y = target < 0 ? 0 : s.base + target * 2;
        s.shot = {column: s.ship, end: y, age: SHOT_TIME};
        s.fireClock = 0.26;
        s.event = 'fire';
        if (target >= 0) {
            s.rows[target][s.ship - 1] = false;
            s.score += 10 - s.base;
            s.hit = {column: s.ship, row: y, age: 0.18};
            s.event = 'hit';
            s.descent -= Math.floor(s.random() * 3) + 1;
            if (remaining(s) === 0) { s.phase = 'won'; s.event = 'won'; }
            else if (!s.rows[target].some(Boolean)) { s.base += 2; checkLoss(s); }
        }
        return true;
    }
    function checkLoss(s) {
        if (s.rows.some((row, r) => row.some(Boolean) && s.base + r * 2 >= 15)) {
            s.phase = 'lost'; s.event = 'lost';
        }
    }
    function rotateRow(row, direction) {
        return direction > 0 ? [row[row.length-1], ...row.slice(0,-1)] : [...row.slice(1), row[0]];
    }
    function formationStep(s) {
        if (s.phase !== 'playing') return;
        const r = s.row;
        if (r === 0 && s.descent > s.descentLimit) {
            s.base += 2; s.descent = 0; s.descentLimit = 41 + Math.floor(s.random() * 15);
            checkLoss(s);
            if (s.phase !== 'playing') return;
        }
        const direction = r === 2 ? -1 : r === 3 ? 1 : s.cycle % 2 === 0 ? -1 : 1;
        s.rows[r] = rotateRow(s.rows[r], direction);
        s.event = 'march'; s.descent++;
        s.row = (r + 1) % 4;
        if (s.row === 0) { s.cycle++; s.descent++; }
    }
    function update(s, dt, input = {}) {
        if (!Number.isFinite(dt) || dt <= 0) return;
        dt = Math.min(dt, MAX_DT);
        for (const name of ['shot','hit']) if (s[name] && (s[name].age -= dt) <= 0) s[name] = null;
        if (s.phase !== 'playing') return;
        s.fireClock = Math.max(0, s.fireClock - dt);
        s.moveClock = Math.max(0, s.moveClock - dt);
        const direction = Number(!!input.right) - Number(!!input.left);
        if (direction && s.moveClock <= 0) { move(s, direction); s.moveClock = 0.12; }
        if (!direction) s.moveClock = 0;
        if (input.fire) fire(s);
        if (s.phase !== 'playing') return;
        s.clock += dt;
        while (s.clock >= STEP && s.phase === 'playing') { s.clock -= STEP; formationStep(s); }
    }
    function pause(s) { if (s.phase === 'playing') s.phase = 'paused'; }
    function resume(s) { if (s.phase === 'paused') s.phase = 'playing'; }
    return {create, start, remaining, move, fire, update, formationStep, pause, resume, WIDTH, SHIP_ROW, STEP};
});

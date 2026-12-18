/* Onion Escape - original garden arcade game, imagined by Iana.
 * Pure simulation: time is measured in seconds, positions in garden tiles. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.OnionEscape = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const COLS = 13, ROWS = 10, GATE = 6;
    const LANES = [
        { row: 8, type: 'cart', speed: 1.65, width: 1.45, offsets: [1, 5.8, 10.1] },
        { row: 6, type: 'rabbit', speed: -2.05, width: 0.83, offsets: [2.7, 8.2] },
        { row: 2, type: 'snail', speed: -1.20, width: 1.12, offsets: [0.9, 5.1, 9.7] }
    ];
    const SPRINKLERS = [1, 4, 7, 10];
    const mod = (n, m) => ((n % m) + m) % m;

    function setupLevel(s) {
        s.col = GATE; s.row = ROWS - 1; s.time = 0; s.protection = 0;
        s.seeds = [7, 5, 3].map((row, i) => ({
            row, col: 1 + mod([2, 8, 4][i] + (s.level - 1) * (i + 2), COLS - 2),
            collected: false
        }));
        s.message = 'Collect the three golden seeds, then find the gate.';
        s.event = 'start';
    }

    function createGame() {
        const s = { mode: 'ready', level: 1, lives: 3, score: 0 };
        setupLevel(s);
        return s;
    }
    function start(s) {
        Object.assign(s, createGame(), { mode: 'playing' });
    }
    function nextLevel(s) {
        if (s.mode !== 'cleared') return false;
        s.level++;
        setupLevel(s);
        s.mode = 'playing';
        return true;
    }
    function togglePause(s) {
        if (s.mode === 'playing') s.mode = 'paused';
        else if (s.mode === 'paused') s.mode = 'playing';
        else return false;
        return true;
    }
    function countSeeds(s) { return s.seeds.filter(seed => seed.collected).length; }
    function hazards(s) {
        const speed = Math.min(1.85, 1 + (s.level - 1) * 0.13);
        return LANES.flatMap(lane => lane.offsets.map(offset => ({
            row: lane.row, type: lane.type, direction: Math.sign(lane.speed),
            x: mod(offset + lane.speed * s.time * speed, COLS),
            width: lane.width
        })));
    }
    // Each sprinkler gives a yellow warning before spraying its own tile.
    function sprinklers(s) {
        return SPRINKLERS.map((col, i) => {
            const phase = mod(s.time + i * .89, 4.4);
            return { row: 4, col, phase,
                state: phase < 2.15 ? 'off' : phase < 2.85 ? 'warning' : 'active' };
        });
    }
    function collision(s) {
        if (s.protection > 0) return null;
        for (const h of hazards(s)) {
            if (h.row !== s.row) continue;
            const delta = Math.abs(h.x - (s.col + .5));
            if (Math.min(delta, COLS - delta) < h.width / 2 + .25) return h.type;
        }
        if (s.row === 4 && sprinklers(s).some(p => p.col === s.col && p.state === 'active')) {
            return 'sprinkler';
        }
        return null;
    }
    function loseLife(s, hazard) {
        s.lives--;
        s.event = 'hit';
        if (s.lives === 0) {
            s.mode = 'gameover';
            s.message = 'Oh no! Back to the onion patch.';
        } else {
            s.row = ROWS - 1; s.col = GATE; s.protection = .65;
            s.message = 'Watch out for the ' + hazard + '! Your seeds are safe.';
        }
    }
    function checkTile(s) {
        const hit = collision(s);
        if (hit) { loseLife(s, hit); return; }
        const seed = s.seeds.find(p => p.row === s.row && p.col === s.col && !p.collected);
        if (seed) {
            seed.collected = true; s.score += 100; s.event = 'seed';
            s.message = countSeeds(s) === 3 ? 'Gate unlocked! Head for the top.'
                : 'Golden seed collected! ' + countSeeds(s) + ' of 3.';
        }
        if (s.row === 0 && s.col === GATE && countSeeds(s) === 3) {
            s.score += 500; s.mode = 'cleared'; s.event = 'win';
            s.message = 'You escaped! Ready for the next garden?';
        }
    }
    function move(s, dx, dy) {
        if (s.mode !== 'playing' || !Number.isInteger(dx) || !Number.isInteger(dy)
            || Math.abs(dx) + Math.abs(dy) !== 1) return false;
        const col = s.col + dx, row = s.row + dy;
        if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
        if (row === 0 && (col !== GATE || countSeeds(s) !== 3)) {
            s.message = countSeeds(s) !== 3 ? 'Find all three golden seeds to open the gate!'
                : 'The escape gate is in the centre.';
            return false;
        }
        s.col = col; s.row = row; s.event = 'hop';
        checkTile(s);
        return true;
    }
    function step(s, dt) {
        if (s.mode !== 'playing' || !Number.isFinite(dt) || dt <= 0) return;
        // Substeps keep collision detection reliable at lower frame rates.
        let remaining = Math.min(dt, .5);
        while (remaining > 0 && s.mode === 'playing') {
            const slice = Math.min(remaining, 1 / 60);
            s.time += slice;
            s.protection = Math.max(0, s.protection - slice);
            const hit = collision(s);
            if (hit) { loseLife(s, hit); break; }
            remaining -= slice;
        }
    }
    return { COLS, ROWS, GATE, createGame, start, nextLevel, togglePause, countSeeds,
        hazards, sprinklers, collision, move, step };
});

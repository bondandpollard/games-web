/* Onion Escape - original garden arcade game, imagined by Iana.
 * Pure simulation: time is measured in seconds, positions in garden tiles. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.OnionEscape = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const COLS = 13, ROWS = 10, SPAWN = 6, GATE = 6;
    // Four themed layouts. The odd-numbered rows always offer a safe rest.
    // Every layout has open gaps in its hazard lanes and sprinkler row.
    const GARDENS = [
        { name: 'Vegetable Patch', theme: 'vegetable', gate: 6, seeds: [3, 9, 5],
            sprinkler: { row: 4, cols: [1, 4, 7, 10] },
            lanes: [
                { row: 8, type: 'cart', speed: 1.65, width: 1.45, offsets: [1, 5.8, 10.1] },
                { row: 6, type: 'rabbit', speed: -2.05, width: .83, offsets: [2.7, 8.2] },
                { row: 2, type: 'snail', speed: -1.20, width: 1.12, offsets: [.9, 5.1, 9.7] }
            ] },
        { name: "Cat's Cottage", theme: 'cottage', gate: 10, seeds: [10, 3, 8],
            sprinkler: { row: 8, cols: [2, 5, 8, 11] },
            lanes: [
                { row: 6, type: 'cat', speed: -2.15, width: 1.2, offsets: [3.4, 9.7] },
                { row: 4, type: 'snail', speed: 1.25, width: 1.12, offsets: [1.4, 6.4, 10.8] },
                { row: 2, type: 'cart', speed: 1.6, width: 1.45, offsets: [2.3, 7.3] }
            ] },
        { name: "Farmer's Field", theme: 'farm', gate: 2, seeds: [8, 2, 10],
            sprinkler: { row: 4, cols: [0, 3, 6, 9, 12] },
            lanes: [
                { row: 8, type: 'chicken', speed: -1.75, width: .86, offsets: [2, 6.5, 11] },
                { row: 6, type: 'cart', speed: 1.7, width: 1.45, offsets: [1.8, 7.9] },
                { row: 2, type: 'farmer', speed: -1.45, width: .96, offsets: [3.3, 10.4] }
            ] },
        { name: 'Moonlight Garden', theme: 'moonlight', gate: 9, seeds: [2, 10, 4],
            sprinkler: { row: 2, cols: [1, 3, 6, 9, 11] },
            lanes: [
                { row: 8, type: 'cat', speed: 2.0, width: 1.2, offsets: [1.8, 6.7, 11.5] },
                { row: 6, type: 'snail', speed: -1.3, width: 1.12, offsets: [2.5, 8.9] },
                { row: 4, type: 'farmer', speed: 1.5, width: .96, offsets: [1.2, 7.5] }
            ] }
    ];
    const mod = (n, m) => ((n % m) + m) % m;
    function gardenFor(level) { return GARDENS[mod(level - 1, GARDENS.length)]; }
    function difficulty(s) { return Math.min(1.85, 1 + (s.level - 1) * .13); }

    function setupLevel(s) {
        const garden = gardenFor(s.level);
        const lap = Math.floor((s.level - 1) / GARDENS.length);
        s.col = SPAWN; s.row = ROWS - 1; s.time = 0; s.protection = 0;
        s.gate = garden.gate;
        s.seeds = [7, 5, 3].map((row, i) => ({
            row, col: 1 + mod(garden.seeds[i] - 1 + lap * (i + 2), COLS - 2),
            collected: false
        }));
        s.message = garden.name + ': find the three glowing golden seeds!';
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
        const speed = difficulty(s);
        return gardenFor(s.level).lanes.flatMap(lane => lane.offsets.map(offset => ({
            row: lane.row, type: lane.type, direction: Math.sign(lane.speed),
            x: mod(offset + lane.speed * s.time * speed, COLS),
            width: lane.width
        })));
    }
    // Each sprinkler gives a yellow warning before spraying its own tile.
    function sprinklers(s) {
        const sprinkler = gardenFor(s.level).sprinkler;
        return sprinkler.cols.map((col, i) => {
            const phase = mod(s.time + i * .89, 4.4);
            return { row: sprinkler.row, col, phase,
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
        if (sprinklers(s).some(p => p.row === s.row && p.col === s.col && p.state === 'active')) {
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
            s.row = ROWS - 1; s.col = SPAWN; s.protection = .65;
            const warning = {
                cat: 'The cheeky cat caught up with you!',
                farmer: 'The onion farmer spotted you!',
                chicken: 'Cluck! A chicken got in the way!'
            };
            s.message = (warning[hazard] || ('Watch out for the ' + hazard + '!')) + ' Your seeds are safe.';
        }
    }
    function checkTile(s) {
        const hit = collision(s);
        if (hit) { loseLife(s, hit); return; }
        const seed = s.seeds.find(p => p.row === s.row && p.col === s.col && !p.collected);
        if (seed) {
            seed.collected = true; s.score += 100; s.event = 'seed';
            s.message = countSeeds(s) === 3 ? 'Gate unlocked! Follow the green arrow at the top.'
                : 'Golden seed collected! ' + countSeeds(s) + ' of 3.';
        }
        if (s.row === 0 && s.col === s.gate && countSeeds(s) === 3) {
            s.score += 500; s.mode = 'cleared'; s.event = 'win';
            s.message = 'You escaped! Ready for the next garden?';
        }
    }
    function move(s, dx, dy) {
        if (s.mode !== 'playing' || !Number.isInteger(dx) || !Number.isInteger(dy)
            || Math.abs(dx) + Math.abs(dy) !== 1) return false;
        const col = s.col + dx, row = s.row + dy;
        if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
        if (row === 0 && (col !== s.gate || countSeeds(s) !== 3)) {
            s.message = countSeeds(s) !== 3 ? 'Find all three golden seeds to open the gate!'
                : 'Head for the green escape gate at the top.';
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
    return { COLS, ROWS, GATE, SPAWN, gardenFor, difficulty, createGame, start, nextLevel,
        togglePause, countSeeds, hazards, sprinklers, collision, move, step };
});

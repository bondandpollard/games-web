/* Aurora Shield: original deterministic arcade simulation. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.AuroraShield = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const WIDTH = 960, HEIGHT = 540, GROUND = 458;
    const MAX_ENERGY = 100, COST = 28, RECHARGE = 12, COOLDOWN = 0.18;
    const PULSE_LIFE = 0.92, PULSE_RADIUS = 90, STEP = 1 / 120;
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    function seededRandom(seed = 1) {
        let n = seed >>> 0;
        return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
    }
    function createGame(random = Math.random) {
        return {
            random, mode: 'ready', wave: 0, score: 0, energy: MAX_ENERGY,
            cooldown: 0, aim: {x: WIDTH / 2, y: HEIGHT / 2},
            stations: [132, 364, 596, 828].map(x => ({x, integrity: 2})),
            meteors: [], pulses: [], effects: [], events: [], remaining: 0,
            spawnTimer: 0, nextId: 1, caught: 0, waveCaught: 0,
            lostThisWave: 0, bestCombo: 0, bonus: 0, repaired: false, elapsed: 0
        };
    }
    function startWave(game) {
        if (game.mode !== 'ready' && game.mode !== 'intermission') return false;
        game.wave++;
        game.mode = 'playing';
        game.remaining = 7 + Math.min(3 * game.wave, 83);
        game.spawnTimer = 0.35;
        game.energy = MAX_ENERGY;
        game.cooldown = 0;
        game.meteors = [];
        game.pulses = [];
        game.effects = [];
        game.events = [];
        game.waveCaught = 0;
        game.lostThisWave = 0;
        game.bonus = 0;
        game.repaired = false;
        game.events.push('wave');
        return true;
    }
    function setAim(game, x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        game.aim.x = clamp(x, 16, WIDTH - 16);
        game.aim.y = clamp(y, 16, GROUND - 20);
    }
    function pulse(game) {
        if (game.mode !== 'playing' || game.energy < COST - 1e-8 || game.cooldown > 1e-8) return false;
        game.energy = Math.max(0, game.energy - COST);
        game.cooldown = COOLDOWN;
        game.pulses.push({x: game.aim.x, y: game.aim.y, age: 0, hits: 0, seen: new Set()});
        game.events.push('pulse');
        return true;
    }
    function pulseRadius(p) {
        // Smooth expansion, followed by a brief fading hold.
        const t = clamp(p.age / 0.57, 0, 1);
        return 8 + (PULSE_RADIUS - 8) * (1 - (1 - t) ** 2);
    }
    function spawn(game) {
        const live = game.stations.filter(s => s.integrity > 0);
        if (!live.length) return;
        const target = live[Math.floor(game.random() * live.length)];
        const x = 28 + game.random() * (WIDTH - 56);
        const roll = game.random();
        const kind = game.wave >= 3 && roll < 0.19 ? 'crystal'
            : game.wave >= 2 && roll > 0.77 ? 'spark' : 'comet';
        const y = -18;
        const speed = (68 + Math.min(55, (game.wave - 1) * 6) + game.random() * 24) *
            (kind === 'spark' ? 1.4 : kind === 'crystal' ? 0.82 : 1);
        const seconds = (GROUND - y) / speed;
        game.meteors.push({
            id: game.nextId++, x, y, sx: x, sy: y,
            vx: (target.x - x) / seconds, vy: speed,
            target: target.x, kind, health: kind === 'crystal' ? 2 : 1,
            radius: kind === 'crystal' ? 12 : kind === 'spark' ? 6 : 8
        });
    }
    function addEffect(game, x, y, kind) {
        game.effects.push({x, y, kind, age: 0});
    }
    function finishWave(game) {
        const live = game.stations.filter(s => s.integrity > 0);
        game.bonus = live.reduce((sum, s) => sum + s.integrity * 60, 0) + Math.floor(game.energy);
        if (game.lostThisWave === 0) game.bonus += 150;
        game.score += game.bonus;
        const damaged = live.find(s => s.integrity === 1);
        if (damaged) { damaged.integrity = 2; game.repaired = true; }
        game.mode = 'intermission';
        game.pulses = [];
        game.events.push('clear');
    }
    function tick(game, dt) {
        game.elapsed += dt;
        game.energy = Math.min(MAX_ENERGY, game.energy + dt * RECHARGE);
        game.cooldown = Math.max(0, game.cooldown - dt);
        game.spawnTimer -= dt;
        if (game.remaining > 0 && game.spawnTimer <= 0) {
            spawn(game);
            game.remaining--;
            game.spawnTimer += Math.max(0.39, 1.18 - (game.wave - 1) * 0.085) *
                (0.79 + game.random() * 0.42);
        }
        for (const p of game.pulses) p.age += dt;
        for (const e of game.effects) e.age += dt;
        game.effects = game.effects.filter(e => e.age < 0.55);
        for (const m of game.meteors) {
            m.x += m.vx * dt; m.y += m.vy * dt;
            for (const p of game.pulses) {
                if (p.age > PULSE_LIFE || p.seen.has(m.id) || m.health <= 0) continue;
                if (Math.hypot(m.x - p.x, m.y - p.y) <= pulseRadius(p) + m.radius) {
                    p.seen.add(m.id);
                    m.health--;
                    if (m.health > 0) {
                        addEffect(game, m.x, m.y, 'crack');
                        game.events.push('crack');
                    } else {
                        p.hits++;
                        game.caught++;
                        game.waveCaught++;
                        game.bestCombo = Math.max(game.bestCombo, p.hits);
                        game.score += (m.kind === 'crystal' ? 180 : m.kind === 'spark' ? 120 : 100) +
                            Math.min(5, p.hits - 1) * 35;
                        addEffect(game, m.x, m.y, 'caught');
                        game.events.push('caught');
                    }
                }
            }
            if (m.health > 0 && m.y >= GROUND) {
                const station = game.stations.find(s => s.x === m.target);
                if (station && station.integrity > 0) {
                    station.integrity--;
                    game.lostThisWave++;
                    addEffect(game, station.x, GROUND - 10, 'impact');
                    game.events.push('impact');
                }
                m.health = 0;
            }
        }
        game.meteors = game.meteors.filter(m => m.health > 0);
        game.pulses = game.pulses.filter(p => p.age < PULSE_LIFE);
        if (!game.stations.some(s => s.integrity > 0)) {
            game.mode = 'over';
            game.events.push('over');
        } else if (game.remaining === 0 && game.meteors.length === 0) finishWave(game);
    }
    function advance(game, seconds) {
        if (game.mode !== 'playing' || !Number.isFinite(seconds) || seconds <= 0) return;
        // Bound any accidental large updates; UI separately caps frame deltas.
        let left = Math.min(seconds, 30);
        while (left > 1e-9 && game.mode === 'playing') {
            const dt = Math.min(left, STEP);
            tick(game, dt);
            left -= dt;
        }
    }
    function pause(game) {
        if (game.mode === 'playing') { game.mode = 'paused'; return true; }
        if (game.mode === 'paused') { game.mode = 'playing'; return true; }
        return false;
    }
    function drainEvents(game) { return game.events.splice(0); }
    return {WIDTH, HEIGHT, GROUND, MAX_ENERGY, COST, RECHARGE, COOLDOWN, PULSE_LIFE,
        PULSE_RADIUS, seededRandom, createGame, startWave, setAim, pulse,
        pulseRadius, advance, pause, drainEvents};
});

/* Turbo Circuit - original synthesised engine, no recordings or external assets.
 * The pure engineProfile function and Web Audio graph are independently testable. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.TurboCircuitAudio = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
    // A strong fundamental with diminishing upper harmonics produces exhaust
    // pulses rather than a thin, high-pitched arcade whistle.
    const HARMONICS = [0, .85, .48, .32, .23, .16, .11, .075, .045, .025];

    function engineProfile(speed, maxSpeed, controls = {}) {
        const v = Number.isFinite(speed) ? speed : 0;
        const max = Number.isFinite(maxSpeed) && maxSpeed > 0 ? maxSpeed : 300;
        const f = clamp(v / max, 0, 1);
        const throttle = !!controls.accelerate && !controls.brake;
        const load = throttle ? 1 : controls.brake ? .1 : .32;
        const rough = !!controls.offroad || !!controls.collision;
        return {
            frequency: 34 + 108 * Math.pow(f, .9) + (throttle ? 5 : 0),
            // Higher load opens the exhaust timbre; it closes on overrun.
            cutoff: 165 + 600 * f + 180 * load,
            bodyGain: .43 + .16 * load,
            subGain: .15 + .10 * load,
            noiseFrequency: rough ? 155 + 150 * f : 240 + 500 * f,
            noiseGain: .012 + .082 * f * f + (rough ? .12 : 0),
            masterGain: .12 + .07 * load + .025 * f
        };
    }

    function createEngineAudio(context) {
        const master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);

        const filter = context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 250;
        filter.Q.value = .7;
        filter.connect(master);

        const engine = context.createOscillator();
        const real = new Float32Array(HARMONICS.length);
        const imag = Float32Array.from(HARMONICS);
        engine.setPeriodicWave(context.createPeriodicWave(real, imag));
        engine.frequency.value = 34;
        const body = context.createGain();
        body.gain.value = .45;
        engine.connect(body);
        body.connect(filter);

        const sub = context.createOscillator();
        sub.type = 'triangle';
        sub.frequency.value = 17;
        const bass = context.createGain();
        bass.gain.value = .18;
        sub.connect(bass);
        bass.connect(filter);

        // A tiny looping, deterministic noise buffer supplies tyre/road texture.
        // Generate it once; the filter and gain vary smoothly while driving.
        const buffer = context.createBuffer(1, Math.max(1, Math.floor(context.sampleRate)), context.sampleRate);
        const samples = buffer.getChannelData(0);
        let seed = 0x54b72b19;
        for (let i = 0; i < samples.length; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            samples[i] = seed / 2147483648 - 1;
        }
        const road = context.createBufferSource();
        road.buffer = buffer;
        road.loop = true;
        const roadFilter = context.createBiquadFilter();
        roadFilter.type = 'bandpass';
        roadFilter.frequency.value = 240;
        roadFilter.Q.value = .75;
        const roadGain = context.createGain();
        roadGain.gain.value = 0;
        road.connect(roadFilter);
        roadFilter.connect(roadGain);
        roadGain.connect(master);

        engine.start();
        sub.start();
        road.start();

        const targets = new WeakMap();
        function target(param, value, seconds = .08) {
            // Replace the previous target rather than accumulating automation.
            if (targets.get(param) === value) return;
            const now = context.currentTime;
            if (param.cancelAndHoldAtTime) {
                try { param.cancelAndHoldAtTime(now); }
                catch { param.cancelScheduledValues(now); }
            } else param.cancelScheduledValues(now);
            param.setTargetAtTime(value, now, seconds);
            targets.set(param, value);
        }

        function update(speed, maxSpeed, controls, audible) {
            const p = engineProfile(speed, maxSpeed, controls);
            target(engine.frequency, p.frequency, .075);
            target(sub.frequency, p.frequency / 2, .075);
            target(filter.frequency, p.cutoff, .10);
            target(body.gain, p.bodyGain, .08);
            target(bass.gain, p.subGain, .08);
            target(roadFilter.frequency, p.noiseFrequency, .10);
            target(roadGain.gain, p.noiseGain, .08);
            target(master.gain, audible ? p.masterGain : 0, audible ? .07 : .025);
        }
        function silence() { target(master.gain, 0, .025); }
        return { update, silence };
    }
    return { engineProfile, createEngineAudio };
});

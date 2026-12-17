/* Independently implemented clock model; original CLOCK by T.D. */
(function (root, factory) {
    const engine = factory();
    if (typeof module === 'object' && module.exports) module.exports = engine;
    else root.ClockEngine = engine;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const DAY = 86400;
    const MODES = ['analogue', 'digital', 'combined'];
    function secondsFromParts(h, m, s) {
        if (![h, m, s].every(Number.isInteger) || h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) {
            throw new RangeError('Enter hours 0–23, minutes and seconds 0–59.');
        }
        return h * 3600 + m * 60 + s;
    }
    function wrap(seconds) {
        if (!Number.isFinite(seconds)) throw new RangeError('Invalid clock time.');
        return ((Math.floor(seconds) % DAY) + DAY) % DAY;
    }
    function parts(seconds) {
        const t = wrap(seconds);
        return { hours: Math.floor(t / 3600), minutes: Math.floor(t / 60) % 60, seconds: t % 60 };
    }
    function digital(seconds) {
        const p = parts(seconds);
        return `${p.hours}:${String(p.minutes).padStart(2, '0')}:${String(p.seconds).padStart(2, '0')}`;
    }
    function angles(seconds) {
        const t = wrap(seconds), p = parts(t);
        // The Electron's hour counter advances once every twelve minutes.
        return { hour: (Math.floor(t / 720) % 60) * 6, minute: p.minutes * 6, second: p.seconds * 6 };
    }
    function createClock(now = 0, initialSeconds = 0) {
        if (!Number.isFinite(now)) throw new RangeError('Invalid timestamp.');
        let anchor = now, base = wrap(initialSeconds), mode = 'analogue';
        return {
            read(timestamp) {
                if (!Number.isFinite(timestamp) || timestamp < anchor) throw new RangeError('Invalid timestamp.');
                return wrap(base + Math.floor((timestamp - anchor) / 1000));
            },
            setTime(h, m, s, timestamp) {
                if (!Number.isFinite(timestamp) || timestamp < anchor) throw new RangeError('Invalid timestamp.');
                base = secondsFromParts(h, m, s); anchor = timestamp;
            },
            setMode(value) {
                if (!MODES.includes(value)) throw new RangeError('Invalid display mode.');
                mode = value;
            },
            get mode() { return mode; }
        };
    }
    return { DAY, secondsFromParts, parts, digital, angles, createClock };
});

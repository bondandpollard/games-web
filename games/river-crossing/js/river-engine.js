/* River Crossing — independent implementation of the traditional puzzle. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.RiverEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    const CARGO = ['F', 'C', 'G'];
    const NAMES = { M: 'Farmer', F: 'Fox', C: 'Chicken', G: 'Grain' };
    const BIT = { M: 1, F: 2, C: 4, G: 8 };
    const side = (mask, item) => (mask & BIT[item]) ? 1 : 0;
    const bank = mask => side(mask, 'M');
    function danger(mask) {
        if (side(mask, 'F') === side(mask, 'C') && bank(mask) !== side(mask, 'C')) return 'The fox has eaten the chicken!';
        if (side(mask, 'C') === side(mask, 'G') && bank(mask) !== side(mask, 'C')) return 'The chicken has eaten the grain!';
        return '';
    }
    function moves(mask) {
        return [null, ...CARGO.filter(c => side(mask, c) === bank(mask))].map(c => ({ cargo: c, mask: mask ^ BIT.M ^ (c ? BIT[c] : 0) }));
    }
    function solve(mask = 0) {
        if (!Number.isInteger(mask) || mask < 0 || mask > 15 || danger(mask)) return null;
        const queue = [{ mask, path: [] }], visited = new Set([mask]);
        for (let i = 0; i < queue.length; i++) {
            const cur = queue[i];
            if (cur.mask === 15) return cur.path;
            for (const next of moves(cur.mask)) {
                if (danger(next.mask) || visited.has(next.mask)) continue;
                visited.add(next.mask);
                queue.push({ mask: next.mask, path: [...cur.path, next.cargo] });
            }
        }
        return null;
    }
    function initial() { return { mask: 0, aboard: [], crossings: 0, status: 'playing', message: 'Choose one passenger, or cross alone.' }; }
    const reject = (s, message) => ({ ...s, message });
    function cross(s, cargo = null, keepAboard = false) {
        if (s.status !== 'playing') return reject(s, 'Undo or start a new game.');
        const next = moves(s.mask).find(m => m.cargo === cargo);
        if (!next) return reject(s, 'That passenger is on the opposite bank.');
        const failure = danger(next.mask), won = next.mask === 15;
        return { mask: next.mask, aboard: keepAboard && !won && !failure ? ['M', ...(cargo ? [cargo] : [])] : [], crossings: s.crossings + 1,
            status: failure ? 'lost' : won ? 'won' : 'playing', message: failure || (won ? `Everyone is safe! Completed in ${s.crossings + 1} crossings.` : `${cargo ? 'Farmer and ' + NAMES[cargo].toLowerCase() : 'Farmer alone'} reached the ${bank(next.mask) ? 'right' : 'left'} bank.`) };
    }
    function command(s, input) {
        if (s.status !== 'playing') return reject(s, 'Undo or start a new game.');
        const parts = String(input).trim().toUpperCase().split(/\s+/);
        if (parts.length !== 2 || !['M','F','C','G','B'].includes(parts[0]) || !['LB','RB','B'].includes(parts[1])) return reject(s, 'Use an object (M, F, C, G, B) and destination (LB, RB, B).');
        const [item, dest] = parts, here = bank(s.mask), dock = here ? 'RB' : 'LB';
        if (item === 'B') {
            if (dest === 'B' || dest === dock) return reject(s, 'The boat must move to the opposite bank.');
            if (!s.aboard.includes('M')) return reject(s, 'The farmer must be aboard to row the boat.');
            return cross(s, s.aboard.find(c => c !== 'M') || null, true);
        }
        if (side(s.mask, item) !== here) return reject(s, 'That object is on the opposite bank.');
        if (dest === 'B') {
            if (s.aboard.includes(item)) return reject(s, `${NAMES[item]} is already aboard.`);
            if (item !== 'M' && s.aboard.some(c => c !== 'M')) return reject(s, 'The boat carries only the farmer and one passenger.');
            return { ...s, aboard: [...s.aboard, item], message: `${NAMES[item]} boarded the boat.` };
        }
        if (dest !== dock) return reject(s, 'You cannot cross the river without the boat.');
        if (!s.aboard.includes(item)) return reject(s, `${NAMES[item]} is already on this bank.`);
        return { ...s, aboard: s.aboard.filter(c => c !== item), message: `${NAMES[item]} stepped onto the ${here ? 'right' : 'left'} bank.` };
    }
    return { CARGO, NAMES, BIT, side, bank, danger, moves, solve, initial, cross, command };
});

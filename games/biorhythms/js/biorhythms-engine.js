/* Mathematical recreation of the Electron BIORHYTHMS plot; not a health model. */
(function(root, factory) {
    const engine = factory();
    if (typeof module === 'object' && module.exports) module.exports = engine;
    else root.Biorhythms = engine;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
    'use strict';
    const DAY = 86400000;
    const cycles = Object.freeze([
        Object.freeze({name:'Physical', letter:'P', period:23, colour:'#638bff'}),
        Object.freeze({name:'Emotional', letter:'E', period:28, colour:'#39e66f'}),
        Object.freeze({name:'Intellectual', letter:'I', period:33, colour:'#ff5555'})
    ]);
    function parseDate(value) {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Enter a valid date.');
        const [y,m,d] = value.split('-').map(Number);
        if (y < 1900 || y > 9999) throw new RangeError('Dates must be between 1900 and 9999.');
        const ms = Date.UTC(y,m-1,d), date = new Date(ms);
        if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m-1 || date.getUTCDate() !== d) throw new RangeError('Enter a valid calendar date.');
        return ms / DAY;
    }
    function formatDate(day) {
        return new Date(day*DAY).toISOString().slice(0,10);
    }
    function elapsedDays(birth, plot) {
        const days = parseDate(plot)-parseDate(birth);
        if (days < 0) throw new RangeError('The plot date must not precede the birth date.');
        return days;
    }
    function value(days, period) {
        if (!Number.isFinite(days) || !Number.isFinite(period) || period <= 0) throw new RangeError('Invalid cycle parameters.');
        const phase = ((days%period)+period)%period;
        const result = Math.sin(2*Math.PI*phase/period);
        return Math.abs(result)<1e-12 ? 0 : result;
    }
    function plot(birth, date, span=20) {
        if (![20,40,60].includes(span)) throw new RangeError('Invalid plot span.');
        const elapsed = elapsedDays(birth,date), middle = parseDate(date), half = span/2;
        // A quarter-day sampling interval plus exact endpoints, independent of display resolution.
        const series = cycles.map(c=>({...c, current:value(elapsed,c.period), points:Array.from({length:span*4+1},(_,i)=>{
            const offset=i/4-half;
            return {offset, value:value(elapsed+offset,c.period)};
        })}));
        return {elapsed,middle,span,series};
    }
    function shift(date, offset) {
        if (!Number.isInteger(offset)) throw new RangeError('Invalid day offset.');
        const result = formatDate(parseDate(date)+offset);
        parseDate(result);
        return result;
    }
    return {cycles,parseDate,formatDate,elapsedDays,value,plot,shift};
});

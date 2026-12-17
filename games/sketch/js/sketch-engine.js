/* Independent model of the SKETCH drawing window. No browser dependencies. */
(function(root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.SketchEngine = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function() {
    'use strict';
    const WIDTH = 158, HEIGHT = 212;
    const PALETTE = ['#000000','#ff0000','#00ff00','#ffff00','#0000ff','#ff00ff','#00ffff','#ffffff'];
    const clamp = (n, max) => Math.max(0, Math.min(max - 1, Math.round(n)));
    function create() {
        return {pixels:new Uint8Array(WIDTH*HEIGHT), x:74, y:110, colour:8, mode:'draw'};
    }
    function select(s, colour) {
        if (!Number.isInteger(colour) || colour < 0 || colour > 8) throw new RangeError('Colour must be 0–8');
        s.colour = colour;
    }
    function mode(s, value) {
        if (value !== 'draw' && value !== 'fill') throw new RangeError('Unknown drawing mode');
        s.mode = value;
    }
    function fill(s,x,y) {
        // PLOT 77: fill the horizontal run of background pixels, not a 2D flood.
        // For erase, sample the colour under the cursor as the background.
        const row = y*WIDTH, target = s.colour === 0 ? s.pixels[row+x] : 0;
        if (s.colour === 8 || target === s.colour || s.pixels[row+x] !== target) return;
        let left=x,right=x;
        while(left>0 && s.pixels[row+left-1]===target) left--;
        while(right<WIDTH-1 && s.pixels[row+right+1]===target) right++;
        s.pixels.fill(s.colour,row+left,row+right+1);
    }
    function travel(s,x,y) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) throw new RangeError('Invalid position');
        x=clamp(x,WIDTH); y=clamp(y,HEIGHT);
        if(s.colour!==8) {
            // Integer line rasterisation, also interpolates scanlines during pointer moves.
            let a=s.x,b=s.y,dx=Math.abs(x-a),dy=-Math.abs(y-b),sx=a<x?1:-1,sy=b<y?1:-1,err=dx+dy;
            for(;;) {
                if(s.mode==='fill') fill(s,a,b); else s.pixels[b*WIDTH+a]=s.colour;
                if(a===x && b===y) break;
                const e=2*err;
                if(e>=dy){err+=dy;a+=sx;}
                if(e<=dx){err+=dx;b+=sy;}
            }
        }
        s.x=x;s.y=y;
    }
    function step(s,dx,dy) {
        dx=Math.sign(dx);dy=Math.sign(dy);
        // BASIC line 300: horizontal motion takes precedence when drawing.
        const x=clamp(s.x+dx,WIDTH);
        if(s.mode==='draw' && x!==s.x)dy=0;
        travel(s,x,s.y+dy);
    }
    function position(s,x,y) { s.x=clamp(x,WIDTH);s.y=clamp(y,HEIGHT); }
    function clear(s) {s.pixels.fill(0);}
    function snapshot(s){return {pixels:s.pixels.slice(),x:s.x,y:s.y};}
    function restore(s,old){s.pixels.set(old.pixels);s.x=old.x;s.y=old.y;}
    return {WIDTH,HEIGHT,PALETTE,create,select,mode,fill,travel,step,position,clear,snapshot,restore};
}));

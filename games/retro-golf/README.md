# Retro Golf

An independently developed browser tribute to an Acorn Electron magazine type-in golf game preserved by Ian Bond. The recovered listing shows his name on the title screen, but the magazine and original programmer have not been identified. No original listing, character definitions or magazine artwork are included. Original author attribution will be added if identified.

## Play

Open `index.html` in a modern browser, or select Retro Golf from the arcade menu. No installation or dependencies. Choose 1–5 players, then play 18 randomly generated holes in turn. Fewest strokes wins.

Choose direction 1–8 (north-west, north, north-east, west, east, south-west, south, south-east) and distance 1–1000. Press Hit ball or Enter in the distance field. The aim guide shows the nominal landing point; turn it off for a more traditional challenge. Coordinates are in original-style logical screen units (X increases right, Y increases up). A straight shot travels twice the entered distance in logical units; diagonal components are two-thirds of that distance, rounded down. No real-world yards/metres are implied.

Fairway is yellow, rough green, trees magenta, bunkers white, water blue and the cup black. Rough and bunkers reduce the next stroke by a random amount. Water, trees and out-of-bounds cost a stroke and return the ball to its previous lie. Only the destination is checked, so the ball can fly over hazards. Holed players are skipped. The scorecard tracks individual hole scores and totals.

## Corrections and design decisions

- Recovered BASIC line 1270 uses the previous `ny%` rather than the ball's `y%` for a north-west stroke. All eight directions now calculate from the current position; no stale coordinates.
- Lines 2570–2580 display the two terrain samples in the same place and colour. The new legend shows distinct samples.
- Original colour-based collision detection can confuse black pixels with the cup and potentially interact with other players' ball pixels. A dedicated terrain mask defines the visible course and the only valid cup; ball and flag overlays never affect terrain classification.
- Explicit bounds cover the playable course only. Tee and cup are guaranteed hazard-free; the cup has a small, forgiving capture area. A lost ball retains its previous lie's hazard penalty rather than clearing it.
- The original diagonal scaling, distance doubling, five-player limit, 18-hole round and destination-only terrain rules are preserved. Exact generated geometry, pixel art, cup size, sound and visual shot animation are new. Aim guide, per-hole scorecard, tie detection, and explicit next-hole control are additions.
- The recovered listing's `CHAIN""` exit is environment-dependent; browser exit is via the arcade link. The original BASIC archive is not altered.

## Tests

From the arcade root:

```sh
node --test test/test_retro_golf.js
```

Engine functions are independent of DOM, canvas, sound, and timing. Tests use seeded random number generation. Source code and artwork in this directory are released under the repository MIT licence.

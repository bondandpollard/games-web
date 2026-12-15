# Retro Dodgems

An independent browser tribute to **DODGEMS**, Acorn Electron Introductory Cassette, credited to **J.G. and T.D.** in the recovered listing `dodgems.bas` (lines 10–30). Full author names and the precise release date have not been established. Original software retains its copyright; the modern code, artwork and audio are independent.

## Play

Open `index.html` in a browser. No installation or dependencies. Your red car drives automatically around five concentric lanes; the magenta computer car travels in the opposite direction and moves towards your lane at cross-roads. Clear all twenty road sections by collecting their dots. Each dot scores one point. The opponent gets faster each level. A collision ends the run; restart retains the session best score.

| Key | Action |
| --- | --- |
| Z / left arrow | Change lane left at the next crossing |
| X / right arrow | Change lane right |
| : (or ;) / up arrow | Change lane up |
| / / down arrow | Change lane down |
| Space | Start / hold to accelerate |
| P | Pause/resume |

Hold the appropriate direction through a cross-road: up to two lanes at normal speed, one when accelerating. Touch controls work the same way. Start, restart, pause and optional synthesised sound are provided.

## Restoration decisions

The BASIC listing defines six nested boundaries, five lanes and twenty lane/side combinations. It uses opposing directions, lane changes at four central cross-roads and a computer opponent that approaches the player's lane. It also copies a machine-code/data region from PAGE+&1100 into &3000 and uses extended PLOT operations. That binary region is not present in the supplied text listing. The new graphics are drawn independently rather than claiming pixel-perfect reproduction.

The browser version uses fixed-step movement with approximate speeds and collision tolerances, eight individually collectible dots per road, a one-point-per-dot scoring rule and bounded level speed increases. The original scoring uses timing and first-visited road flags instead. Lane changes are discrete at junctions as in the recovered BASIC, not a continuous vehicle physics model. The exact original timings, score and sprites are not emulated. No cassette prompts are retained.

## Tests

From the repository root run `node --test test/test_retro_dodgems.js` or `node --test test/*.js`. Engine tests cover track geometry, direction mapping, junction rules, acceleration, opponent pursuit, collection, collision and level transitions.

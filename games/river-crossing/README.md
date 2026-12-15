# River Crossing

## Original program provenance

**River Game (RIVGAME)** — `rivergame.bas`, programmer unidentified. Acorn Electron Introductory Cassette; recovered listing preserved by Ian Bond.

A browser implementation of the traditional fox, chicken and grain puzzle, inspired by **River Game (RIVGAME)** on the Acorn Electron Introductory Cassette, preserved by Ian Bond. The individual programmer is not identified in the recovered listing. All code and artwork here are new; the original graphics data was not available. No original listing or binary is redistributed.

## Play

Open `index.html` directly in a modern browser, or choose River Crossing from Retro Arcade. No installation, server, dependencies or internet connection required.

Move the farmer, fox, chicken and grain from the left bank to the right. The boat carries the farmer and at most one passenger. Without the farmer, the fox eats the chicken and the chicken eats the grain. A failed crossing ends the attempt, but Undo allows you to retry. The shortest solution takes seven crossings. There is no time limit.

Choose a passenger with the buttons or F (fox), C (chicken), G (grain), A (alone), then press Row across or Enter. The quick controls board and unload automatically. Hint computes a shortest remaining route without making a move. Undo restores the previous state, including passengers aboard. Restart clears the history.

### Original-style commands

Enter an object and destination, separated by a space. Objects: M (farmer), F (fox), C (chicken), G (grain), B (boat). Destinations: LB (left bank), B (aboard), RB (right bank). For example `C B` loads the chicken and `M B` boards the farmer; `B RB` rows to the right bank. Use `C RB` to unload the chicken. Commands are case insensitive. Invalid movements do not alter the state.

The command interface is an independent adaptation, not an exact emulator of RIVGAME: a docked boat is considered part of its bank for supervision, danger is evaluated at crossing, and overload attempts are rejected rather than sinking the boat. Reaching the right bank with everyone wins automatically. Quick controls replace the current boarding selection with the chosen passenger.

## Implementation

- `js/river-engine.js`: pure puzzle transitions, validation and breadth-first search (BFS). Four bits represent the bank occupied by farmer, fox, chicken and grain; the boat is always with the farmer. A separate aboard array records manual boarding. BFS searches the 16 bank configurations, rejects unsafe ones and returns a shortest crossing sequence or null. Boarding does not increase the crossing count.
- `js/river.js`: browser controller, SVG positions, animated quick crossings, undo and keyboard handling.
- `css/river.css`: responsive presentation with reduced-motion support.
- `../../test/test_river_crossing.js`: deterministic engine tests including all 16 possible arrangements.

Run from repository root: `node --test test/*.js`.

Copyright © 2026 Bond & Pollard Ltd. MIT licence; see the repository LICENSE.

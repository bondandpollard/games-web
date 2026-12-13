# Turbo Circuit

An independently written 8-bit-style browser racing game inspired by **Overdrive (1984), by Peter Johnson**. This is not an official adaptation. No original game code, graphics, binary, BASIC listing or sound data is distributed here. The game uses original JavaScript, pixel artwork and synthesised audio, released under the repository's [MIT Licence](../../LICENSE).

## Play

Open `index.html` in a modern browser, or select Turbo Circuit from the [arcade menu](../../index.html). No dependencies, server or installation are required.

| Control | Key |
| --- | --- |
| Left / right | Z / X or arrow keys |
| Accelerate | `*` or Up arrow |
| Brake | `?` or Down arrow |
| Start / continue | Space or action button |
| Pause / resume | P or pause button |

Touch controls support simultaneous acceleration and steering. Sound is optional. The high-score table uses local browser storage when available; no personal data is transmitted.

## Rules

Race 2,100 metres against 19 rivals within 60 seconds. Finish in the top twelve to qualify. The speed limit is 210 km/h, with slower acceleration on the verge. Contact with traffic slows the player and starts a short collision cooldown. Each first overtake earns 100 points. A qualifying finish awards 20 points per remaining rounded-up second, plus 100 × (21 − finishing position). Five stages (countryside, night, alpine snow, desert and riverside) are followed by a faster circuit. Score carries forward across stages.

## Design and provenance

The supplied `OVER1` and `OVER2` listings confirm the original keys, five scenery routines, BASIC/machine-code division and copyright notice. The third file, `OVER3`, containing the original driving engine, was not supplied. The physics, distances, race duration, opponent behaviour, collision and scoring algorithms are new design decisions, not a verified reproduction of the original. The new canvas renderer uses a 320 × 256 logical pixel display, distinct original scenery and a shared perspective projection for the road and traffic.

## Implementation and testing

- `js/race-engine.js`: independent deterministic simulation, stage progression and high-score sorting.
- `js/race.js`: canvas rendering, fixed-step browser loop, input, audio and storage.
- `css/race.css`: responsive layout and touch controls.

From the repository root, run `node --test test/test_turbo_circuit.js` or `node --test test/*.js` for the full suite.

All 17 Turbo Circuit engine regression tests and all 65 repository tests passed in development. Chromium smoke checks covered desktop start, acceleration, steering, pause/resume, restart, mobile portrait and landscape layout, and pointer input. The actual game HTML, CSS and scripts were injected in the browser test harness because file URL navigation was blocked; local-file and deployed-site loading, manual gameplay, physical touchscreen, audio acceptance and original-hardware comparisons are not yet recorded. The game is an independent tribute, not an exact restoration.

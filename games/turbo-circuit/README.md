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

Touch controls support simultaneous acceleration and steering. Enable **Sound: on** for the synthesised racing engine. Engine pitch follows speed, exhaust growl increases under throttle, and tyre/road noise increases with speed, on the verge and during impacts. Sound remains optional and is muted when paused or the race ends. The high-score table uses local browser storage when available; no personal data is transmitted.

## Rules

Race 2,100 metres against 19 rivals within 60 seconds. Finish in the top twelve to qualify. Start in 16th place, with 15 rivals ahead and four behind. The enhanced speed limit is 300 km/h, reached in about three seconds on a clear road; braking is stronger and the verge reduces speed. Rivals travel at their own speeds, so faster vehicles may catch up and pass the player in adjacent lanes, or collide from behind in the same lane. Amber lane markers warn of closing rear traffic; vehicles actually enter the visible road from the bottom. Front and rear collisions slow the player and start a short collision cooldown. Each first overtake earns 100 points. A qualifying finish awards 20 points per remaining rounded-up second, plus 100 × (21 − finishing position). Five stages (countryside, night, alpine snow, desert and riverside) are followed by a faster circuit. Score carries forward across stages.

## Design and provenance

The supplied `OVER1` and `OVER2` listings confirm the original keys, five scenery routines, BASIC/machine-code division and copyright notice. The third file, `OVER3`, containing the original driving engine, was not supplied. The physics, distances, race duration, opponent behaviour, collision and scoring algorithms are new design decisions, not a verified reproduction of the original. The new canvas renderer uses a 320 × 256 logical pixel display, distinct original scenery and a shared perspective projection for the road and traffic.

## Implementation and testing

- `js/race-engine.js`: independent deterministic simulation, stage progression and high-score sorting.
- `js/race-audio.js`: independent engine-tone model and Web Audio synthesiser using harmonic-rich exhaust pulses, bass, low-pass filtering and low-level road noise.
- `js/race.js`: canvas rendering, signed-gap traffic projection, fixed-step browser loop, input, audio integration and storage.
- `css/race.css`: responsive layout and touch controls.

From the repository root, run `node --test test/test_turbo_circuit*.js` or `node --test test/*.js` for the full suite.

**Performance and rear-traffic enhancement — 18 December 2026:** all 30 Turbo Circuit tests passed (24 simulation tests and six audio-model/graph tests), and the full Arcade regression snapshot passed 996 tests. Canvas-renderer checks with simulated keyboard and touch controls verified rear overtaking, the rear-impact warning, and audio integration including mute and pause. Real browser playback and the subjective quality of the new engine sound still require manual acceptance.

The original release passed 17 engine tests and Chromium smoke checks covering desktop start, acceleration, steering, pause/resume, restart, mobile portrait and landscape layout, and pointer input. Those browser checks applied to the earlier release; the HTML, CSS and scripts were injected into the test harness because file URL navigation was blocked. The game is an independent tribute, not an exact restoration.

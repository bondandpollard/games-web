# Retro Island

A browser tribute to ISLAND from the 1983 Acorn Electron Introductory Cassette (original BASIC REM credits J.C. and T.D.). The island, palms and sea are newly drawn procedural pixel artwork. No original Acorn bitmap, BASIC, machine-code bytes or cassette file is distributed here.

## Use

Open `index.html`. Automatic sea conditions alternate between calm and turbulence; choose either manually. Adjust speed, pause/resume, reset the animation, or enter full screen. Space pauses, F toggles full screen. Reduced-motion preference starts paused. A hidden browser tab does not advance the clock.

## Implementation

- 160 × 256 logical pixels displayed at 5:4 aspect ratio, reflecting the Electron MODE 2 display.
- Eight physical colours, with logical wave colours 8–15 mapped to blue or white.
- The bitmap is generated once; palette changes create animation. Normal speed advances every 120 ms, inspired by the recovered 6502 routine's six vertical-sync frames at 50 Hz.
- Automatic conditions alternate every 100 palette steps (about 12 seconds at normal speed). The rough mode uses a seeded changing phase offset. This is a simplified, independently authored approximation, not an instruction-accurate port of the original state machine.
- No network requests, libraries, sound or external assets.

## Tests

From repository root: `node --test test/test_retro_island.js` or `node --test test/*.js`.

Classic mode is the first release; an enhanced tropical scene is intentionally deferred pending acceptance of the classic scene.

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

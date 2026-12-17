# Retro Island

A browser tribute to ISLAND from the 1983 Acorn Electron Introductory Cassette (original BASIC REM credits J.C. and T.D.). The island, palms and sea are newly drawn procedural pixel artwork. No original Acorn bitmap, BASIC, machine-code bytes or cassette file is distributed here.

## Use

Open `index.html`. Automatic sea conditions alternate between calm and turbulence; choose either manually. Adjust speed, pause/resume, reset the animation, or enter full screen. Space pauses, F toggles full screen. Reduced-motion preference starts paused. A hidden browser tab does not advance the clock.

Choose Classic Electron (default) or Enhanced Island. Both share sea, speed, pause and full-screen controls; each mode retains its own animation clock when inactive. Enhanced mode offers Daylight, Sunset, Moonlight and an automatic 96-second day/night cycle at normal speed. Reset restores both clocks, automatic sea conditions, daylight and normal speed, retaining the selected display mode and paused/running state.

## Classic implementation

- 160 × 256 logical pixels displayed at 5:4 aspect ratio, reflecting the Electron MODE 2 display.
- Eight physical colours, with logical wave colours 8–15 mapped to blue or white.
- The bitmap is generated once; palette changes create animation. Normal speed advances every 120 ms, inspired by the recovered 6502 routine's six vertical-sync frames at 50 Hz.
- Automatic conditions alternate every 100 palette steps (about 12 seconds at normal speed). The rough mode uses a seeded changing phase offset. This is a simplified, independently authored approximation, not an instruction-accurate port of the original state machine.
- No network requests, libraries, sound or external assets.

## Enhanced implementation

- 800 × 640 Canvas 2D scene, independently drawn using gradients, vector paths and deterministic seeded details.
- Perspective-spaced wave ribbons and moving highlights, animated shoreline foam, two swaying palms with individually drawn leaflets and drifting clouds.
- Calm and turbulent seas affect wave amplitude and palm motion; automatic transitions blend over two seconds before the sea state changes every twelve seconds.
- Daylight, sunset and moonlight have different sky, sea, island and vegetation palettes. The cycle interpolates smoothly between the lighting palettes while the Sun and Moon travel along distinct east-to-west arcs. The Moon rises slightly later, with different rising and setting bearings. Both discs are clipped at the horizon, their reflections track their positions, and the cycle wraps continuously. This is stylised animation, not a physical ocean or location-specific astronomical simulation.
- `js/island-enhanced.js` provides the deterministic time, lighting and motion model; `js/island-renderer.js` draws it. `js/island.js` selects the original or enhanced renderer. The Classic engine and its tests are unchanged. No external graphics, libraries, audio or network requests.

## Tests

From repository root: `node --test test/test_retro_island.js` and `node --test test/test_retro_island_enhanced.js`, or `node --test test/*.js`.

Engine tests verify the deterministic clock, sea transitions, lighting interpolation, celestial trajectories and horizon crossings, motion functions and validation. Visual quality, browser performance and physical-device acceptance require manual testing.

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

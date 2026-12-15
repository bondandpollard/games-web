# Marslander

## Original program provenance

**Marslander** — `marslander.bas`, credited to J.M. Acorn Electron Introductory Cassette; recovered listing preserved by Ian Bond.

An independently implemented browser arcade game inspired by classic lunar-landing games and Marslander on the Acorn Electron Introductory Cassette (credited to J.M.). It uses original JavaScript, graphics and generated audio; the original BASIC program and character graphics are not included. This is a new interpretation, not a faithful port.

Open `index.html` directly in a modern browser, or choose Marslander from the Retro Arcade menu. No installation or external assets are required.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Rotate left or right by 90 degrees | Z / X or left / right arrows | Left / Right |
| Apply thrust | Hold Space | Hold Thrust |
| Pause / resume | P | Pause / Resume |
| Start or lift off | Space or action button | Action button |

Land upright with both feet on a flat landing pad at a total speed of 44 m/s or less. Landing on the highlighted pad earns 75, 150 or 250 points depending on touchdown speed and restores 35 fuel units, capped at 100. Visit pads A, B and C in rotation; other pads provide a safe landing but no reward. Lift-off consumes two fuel units. Terrain heights vary between missions. The world wraps horizontally.

## Implementation and tests

`js/lander-engine.js` contains the independent physics and game rules; `js/lander.js` manages the browser, canvas, controls and audio; `css/lander.css` defines the responsive interface. Physics are arcade units, not an accurate Mars flight simulation.

From the arcade repository root run `node --test test/test_marslander.js`. The engine tests verify terrain, rotation, thrust, gravity, fuel, wrapping, landing classification, rewards and launch. All 15 engine tests passed in development on 13 December 2026. Chromium smoke checks passed at 1280 × 900, 390 × 844 and 844 × 390 for menu layout, game start, keyboard thrust, pause/resume, restart and horizontal overflow. The harness loaded the exact HTML, CSS and JavaScript via injection because direct file navigation was blocked. Local-file navigation, full human play-through, physical touch and audio playback remain unverified.

Original code and artwork: Copyright (c) 2026 Bond & Pollard Ltd. MIT Licence, see [LICENSE](../../LICENSE). No licence over the original cassette software is asserted.

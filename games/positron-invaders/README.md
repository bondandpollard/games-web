# Positron Invaders — browser tribute

An independently written retro arcade game inspired by the supplied BBC BASIC listing of *Positron Invaders*. It recreates the distinctive four-colour playfield and the horizontally rotating, descending invader formation. The original listing is a reference for gameplay; its code and sprite bitmaps are not included in this game. The original rights holder and adaptation/redistribution terms have not been established. This is an unofficial tribute, not a licensed release of the original game. Review the title and any remaining rights questions before public distribution.

## Play

Open [index.html](index.html) in a modern browser, or select the game from the Retro Arcade menu. No installation, emulator, build process or network access is required. Press Space or select Start game.

| Action | Keyboard |
| --- | --- |
| Move left | Z or Left arrow |
| Move right | X or Right arrow |
| Fire | Shift or Space |
| Pause / resume | P |

On touchscreens, hold the on-screen direction and FIRE controls. The game also provides restart and sound controls, and pauses when the browser loses focus.

## Rules and appearance

- Four rows of eight invaders occupy a 16-column field. The rows rotate horizontally, with the top two reversing direction each cycle and the bottom two moving in opposite directions.
- Destroy the nearest invader in your current column. There are no incoming enemy shots, shields or extra lives in this version.
- The invaders periodically descend; a cleared row advances their descent and a successful shot delays the next timed descent. The game ends if a remaining invader reaches the danger line, marked X at the left edge. Clear all 32 to win.
- Scores follow the original listing's rule: 10 minus the current formation's base text-row index per hit. Late hits may score less or even deduct points.
- The yellow, blue, red and green palette, fixed character-cell movement and 4:3 screen evoke the Electron's MODE 5 display. Pixel sprite designs and sounds are newly authored. Timing is explicitly set for modern browsers rather than reproducing hardware-dependent BASIC loop speed. The green graphics are slightly darkened for visibility.

## Implementation and tests

`js/invaders-engine.js` is a browser-independent engine. `js/invaders.js` implements Canvas rendering, audio, keyboard and pointer controls. `css/invaders.css` supplies responsive layout. Run `node --test test/test_positron_invaders.js` from the arcade repository root.

All 15 game-engine tests passed, together with the existing 15 Marslander tests. Chromium smoke checks passed at 1280 × 900, 390 × 844 and 844 × 390 for game start, keyboard fire, pause/resume, restart and horizontal layout. The harness loaded the exact HTML/CSS/JavaScript directly; local-file navigation was blocked by the test environment. Physical touch, sound output and full manual play remain unverified.

This is an initial browser version; manual playtesting against the original is needed to tune the timing and appearance. The MIT licence applies only to newly authored code and artwork, not any third-party original game or trademarks.

# River Rush

An original 8-bit-inspired crossing arcade game. Guide a little frog across brightly coloured traffic, ride drifting logs and broad floating leaves, collect optional fireflies and reach the glowing home lily.

Play using the [Retro Arcade](../../index.html), or open [index.html](index.html) directly in a modern browser. No network connection, installation, server or third-party runtime dependencies are required.

## Controls

| Action | Input |
| --- | --- |
| Up | Up arrow or A |
| Down | Down arrow or Z |
| Left | Left arrow or N |
| Right | Right arrow or M |
| Mobile | Direction buttons or swipe on the playfield |
| Start / next crossing / replay | Enter or the on-screen button |
| Pause / resume | P, Escape or Pause / Resume |
| Restart | Restart button |
| Sound | Sound button (off by default) |
| Full screen | Full screen button (when supported) |

Hold a direction to hop repeatedly. Arcade mode starts with three hearts. Gentle mode starts with four hearts and obstacles move at 74% of Arcade speed. The page pauses when the browser loses focus. Each mode has a separate local high score where browser storage is available.

## Rules

- Advance across road lanes while avoiding moving vehicles.
- Land on logs or floating leaves to cross water. The current carries the frog horizontally. Avoid gaps and the screen edges.
- The lower and upper reed banks act as checkpoints. Losing a heart returns the frog to the furthest checkpoint reached during that crossing.
- Earn 12 points for each new row of forward progress; revisiting a row cannot repeatedly earn progress points.
- Each optional firefly awards 40 points when collected and adds 50 to the eventual crossing bonus. Collected fireflies and earned points survive a lost heart.
- Reach the golden home lily on the far bank to clear the crossing. The completion bonus is 200 points plus a time bonus of up to 120 points and the firefly bonuses.
- The next crossing changes the current direction, varies obstacle placement and the goal location, and increases obstacle speeds. Each crossing has a palette from one of four original river settings.
- The game ends when no hearts remain. There is no forced countdown: take time to judge the gaps.

## Implementation and testing

- `js/rush-engine.js`: deterministic lanes, collision rules, platform support and drift, grid movement, checkpoints, scoring and progression.
- `js/rush.js`: original Canvas pixel-style graphics, keyboard and pointer controls, score storage and optional synthesised sound.
- `css/rush.css`: responsive presentation, direction pad and fullscreen layout.

Run from the repository root:

```bash
node --test test/test_river_rush.js
node --test test/*.js
```

All 23 new engine tests passed in Node.js. A local Node Canvas integration check also executed the actual renderer and simulated the classic keyboard controls, direction pad, swipe, pace selection, score persistence, pause/resume, focus loss and restart. The menu artwork is a capture of the original game renderer. Live browser testing, physical touchscreen use, fullscreen, sound and extended manual playtesting still await acceptance.

## Historical inspiration

The early-1980s Acorn Electron game **Croaker** (Chris Butler, Micro Power) is an example of the classic crossing arcade genre; see [MobyGames](https://www.mobygames.com/game/161422/croaker/) and [Acorn Electron World](https://acornelectron.co.uk/info/electron/micropower/Croaker.html). The supplied historical tape is not used as game code or assets. River Rush is an independent new interpretation of the genre, not a port, emulation or recreation of Croaker or Frogger. Its original artwork, lane arrangement, checkpoints, firefly bonuses, difficulty modes, score rules and river settings distinguish it from those games.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd. New code, artwork and sound are released under the repository's MIT licence. Third-party games and their assets retain their respective rights.

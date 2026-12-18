# Crystal Caverns

An original 8-bit-style platform adventure. Explore four colourful underground caverns, jump between ledges, climb ladders, ride moving platforms and elevators, and collect crystals to unlock each exit.

Play using the [Retro Arcade](../../index.html) or open [index.html](index.html) directly in a modern browser. No server, installation, network connection or third-party runtime dependencies are required.

## Controls

| Action | Input |
| --- | --- |
| Move left/right | Arrow keys, A/D or Z/X |
| Climb up/down | Up/Down arrow keys or W/S |
| Jump | Space |
| Mobile | On-screen direction and Jump buttons (can be held simultaneously) |
| Start / next cavern / replay | Enter or the on-screen button |
| Pause / resume | P, Escape or Pause / Resume |
| Restart | Restart button |
| Sound | Sound button (off by default) |
| Full screen | Full screen button (when supported) |

Approach a ladder and hold Up or Down to climb. The explorer stops at either end of each ladder; release and press again to climb another. Jump from a ledge or ladder and land on the top of a platform. Ledges are one-way surfaces: the explorer can jump through them from below.

## Rules

- Normal pace begins with three hearts. Gentle pace begins with four hearts and runs the full simulation at 76% of Normal speed, preserving jump trajectories.
- Collect every regular crystal (25 points each) to unlock the cavern exit.
- Golden crystals on moving platforms and elevators are optional bonuses worth 100 points.
- Avoid the patrolling cave creatures and the pit in Glacier Vault. Contact or a fall costs a heart. The explorer returns to the entrance with a brief grace period, retaining all collected crystals and points.
- Reach the unlocked exit to advance. The completion bonus is 150 points, plus 75 points per remaining heart and a time bonus of up to 100 points.
- Explore Amethyst Hollow, Copper Grotto, Glacier Vault and Emerald Gallery. The four original layouts repeat with progressively quicker cave creatures.
- The game ends when all hearts are lost. Local best scores are saved separately for Normal and Gentle pace when browser storage is available.

## Implementation

- `js/cavern-engine.js`: original data-driven level layouts, fixed-timestep movement, gravity, jumping, ladder transitions, one-way platform collision, moving platforms, scoring and creature patrols.
- `js/cavern.js`: original 8-bit-inspired Canvas graphics and sprites, keyboard/multipointer input, optional synthesised square-wave sound and best-score storage.
- `css/cavern.css`: responsive layout, touch controls and fullscreen presentation.

## Tests

Run from the repository root:

```bash
node --test test/test_crystal_caverns.js
node --test test/*.js
```

All 26 new engine tests passed in Node.js. They include control-driven traversal of every required crystal and exit in all four original levels with creatures disabled to isolate geometry and route accessibility; separate tests exercise creature collision, falling, moving platforms, elevator rides, climbing, jumping, scoring and progression. A local Node Canvas integration check executed the actual renderer and simulated simultaneous touch movement/jump, keyboard controls, scoring, storage, pause/resume, focus loss and restart. The menu artwork is a capture of the actual game renderer. Live browser testing, physical touchscreen operation, audible sound and extended gameplay with creatures active remain for manual acceptance.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd. New code, graphics and sounds are released under the repository's MIT licence. This is an original game in the classic platform arcade genre; no third-party game code, level layouts, characters, artwork or sound are included.

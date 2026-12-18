# Maze Muncher

An original maze-chase game for the Retro Arcade. Explore changing mazes, collect berries, dodge curious beetle bots and find the gate. Graphics, characters, mazes, sounds and game engine are original to this project.

Play using the [Retro Arcade](../../index.html) or open [index.html](index.html) directly in a modern browser. No server, installation, network access or third-party runtime dependencies are required.

## Game styles and pace

Choose either style before starting or replaying:

| Style | Description |
| --- | --- |
| **8-bit Arcade (default)** | High-contrast maze contours, chunky original pixel sprites, square-wave sounds and dense trails of 72 small berries in the first level. Berries are worth 10 points each. |
| **Original Garden** | Keeps the original decorative garden graphics, sparse layout of 24 berries in the first level, 20-point berries and original Normal timing. |

Normal Arcade movement is slightly slower than the initial Garden implementation. Gentle pace is available for both styles: Muncher moves approximately 29% slower than Normal, and the beetle bots also slow down. Separate local high scores are kept per style and pace. The original Garden/Normal high score is preserved.

## Controls

| Action | Input |
| --- | --- |
| Movement | Arrow keys, WASD, Z/X for left/right, direction buttons or swipe on the playfield |
| Start / next garden / replay | Enter or the on-screen button |
| Pause / resume | P, Escape or Pause / Resume |
| Restart | Restart button |
| Sound | Sound button (off by default) |
| Full screen | Full screen button (when supported) |

Muncher continues in the last valid direction until a wall blocks the way. Queue a desired direction before reaching a junction to turn as soon as that route opens. On a touchscreen, swipe at least a short distance in any direction, or use the direction pad. The game pauses when its browser tab loses focus.

## Rules

- Each game begins with three hearts and two beetle bots in the first maze.
- Collect every berry to unlock the garden gate.
- Cyan mints award 50 points, freeze beetles and make contact harmless for six seconds.
- Golden sparks award 40 points and provide five seconds of faster movement.
- Contact with a moving beetle costs one heart. Muncher returns to the starting tile with a brief period of protection but retains all collected items and points.
- Reach the open gate to clear the garden. The bonus is 100 points per remaining heart plus 50 points per completed level number.
- Newly generated mazes increase the number of berries, the beetles' speed and the number of beetles (up to four). The original visual palettes cycle.
- Local high scores are retained where browser storage is available.

## Technical design

The maze is a seeded depth-first carved rectangular grid with additional connecting corridors to form loops. A breadth-first distance map verifies reachability and helps place the gate, power-ups and distant beetle starting positions. The Arcade layout prioritises corridor cells for denser berry trails, while keeping start, exit, enemies and items distinct. Beetles mix route-following, imperfect pursuit, turn prediction and wandering.

- `js/muncher-engine.js`: maze generation, deterministic simulation, variant and pace rules, pickup and collision rules, beetle navigation.
- `js/muncher.js`: original pixel-art and garden Canvas renderers, input, mode-specific score persistence and synthesised sound.
- `css/muncher.css`: responsive layout, touch direction pad and fullscreen presentation.

Run from the repository root:

```bash
node --test test/test_maze_muncher.js
node --test test/*.js
```

All 27 Maze Muncher engine tests passed in Node.js, including the previous 21 Garden tests and six new variant, pacing, placement and scoring tests. A local Canvas integration check exercised both renderers, style and pace selection, mode-specific storage (including the previous Garden score), input, pause/resume and restart. The arcade menu artwork is a capture of the actual 8-bit renderer. Live browser, physical touchscreen, fullscreen, extended playtesting and audible sound still await acceptance.

## Historical inspiration

Maze-chase games were an important part of early home computing. The Acorn Electron had Acornsoft's Snapper (1983), associated with Jonathan Griffiths, as documented by the [Centre for Computing History](https://www.computinghistory.org.uk/det/36915/Snapper-%28ROM%29/). That game and the wider genre prompted this new project, including the new 8-bit presentation. Maze Muncher is not a port, copy, emulation or recreation of Snapper or Pac-Man. The engine, characters, generated maps, pickups, gate and artwork are original. No original commercial tape data, machine code, mazes, character designs or assets are included.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd. The new code and artwork are released under the repository's MIT licence. Historical third-party games and their assets retain their respective rights.

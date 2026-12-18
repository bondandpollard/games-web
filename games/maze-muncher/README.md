# Maze Muncher

An original garden maze-chase game for the Retro Arcade. Explore changing garden mazes, collect berries, dodge curious beetle bots and find the gate. Graphics, characters, mazes, sounds and game engine are original to this project.

Play using the [Retro Arcade](../../index.html) or open [index.html](index.html) directly in a modern browser. No server, installation, network access or third-party runtime dependencies are required.

## Controls

| Action | Input |
| --- | --- |
| Movement | Arrow keys, WASD, on-screen direction buttons or swipe on the playfield |
| Start / next garden / replay | Enter or the on-screen button |
| Pause / resume | P, Escape or Pause / Resume |
| Restart | Restart button |
| Sound | Sound button (off by default) |
| Full screen | Full screen button (when supported) |

Muncher continues in the last valid direction until a wall blocks the way. Queue a desired direction before reaching a junction to turn as soon as that route opens. On a touchscreen, swipe at least a short distance in any direction, or use the direction pad. The game pauses when its browser tab loses focus.

## Rules

- Each game begins with three hearts. The first garden contains 24 berries and two beetle bots.
- Berries earn 20 points each. Collect them all to unlock the garden gate.
- Cyan mints award 50 points, freeze the beetles and make contact harmless for six seconds.
- Golden sparks award 40 points and provide five seconds of faster movement.
- Contact with a moving beetle costs one heart. Muncher returns to the starting tile with a brief period of protection but retains all collected items and points.
- Reach the open gate to clear the garden. The bonus is 100 points per remaining heart plus 50 points per completed garden number.
- Newly generated gardens increase the number of berries, the beetles' speed and the number of beetles (up to four). The four original visual palettes cycle.
- Local high scores are retained where browser storage is available.

## Technical design

The maze is a seeded depth-first carved rectangular grid with additional connecting corridors to form loops. A breadth-first distance map verifies reachability and helps place the gate, power-ups and distant beetle starting positions. The beetles mix route-following, imperfect pursuit, turn prediction and wandering. A bounded simulation timestep separates game rules from the Canvas renderer.

- `js/muncher-engine.js`: maze generation, deterministic simulation, pickup and collision rules, beetle navigation.
- `js/muncher.js`: Canvas graphics, input, score persistence and synthesised sound.
- `css/muncher.css`: responsive layout, touch direction pad and fullscreen presentation.

Run from the repository root:

```bash
node --test test/test_maze_muncher.js
node --test test/*.js
```

All 21 new engine tests passed in Node.js, including connectivity across 25 seeds and placement across multiple levels. A separate local Node Canvas integration check executed the actual renderer and simulated keyboard, direction-pad and swipe events, score persistence, pause, restart and lost focus. The menu artwork is captured from the actual game renderer. Live browser rendering, physical touchscreen control, fullscreen and audible sound still need manual acceptance.

## Historical inspiration

Maze-chase games were an important part of early home computing. The Acorn Electron had Acornsoft's Snapper (1983), associated with Jonathan Griffiths, as documented by the [Centre for Computing History](https://www.computinghistory.org.uk/det/36915/Snapper-%28ROM%29/). That game and the wider genre prompted this new project. Maze Muncher is not a port, copy, emulation or recreation of Snapper or Pac-Man. No original commercial tape data, machine code, mazes, character designs or other assets are included.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd. The new code and artwork are released under the repository's MIT licence. Historical third-party games and their assets retain their respective rights.

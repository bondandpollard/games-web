# Aurora Shield

An original retro-style arcade game set in a fictional polar research network. A comet shower threatens four energy stations. Protect them by placing circular energy shields across the sky.

Play from the [Retro Arcade](../../index.html), or open [index.html](index.html) in a modern browser. No installation, server, external assets or third-party runtime dependencies are required.

## Controls

| Action | Input |
| --- | --- |
| Aim | Pointer, arrow keys or W/A/S/D |
| Place shield | Click, tap or Space |
| Start / next wave / replay | Enter or the on-screen button |
| Pause / resume | P, Escape or Pause / Resume |
| Restart | Restart button |
| Sound | Sound button (off by default) |
| Full screen | Full screen button (when supported) |

On mobile, tap anywhere in the sky to place a shield at that point. Games pause when the page loses focus or is hidden. Space may be held to activate shields repeatedly as energy becomes available.

## Rules

- Four energy stations each begin with two integrity points.
- A shield pulse costs 28 energy out of 100. Energy regenerates at 12 points per second during play.
- A shield expands, then dissipates. A single pulse can intercept multiple fragments, with a rising combo bonus.
- Comets are worth 100 points; faster sparks, introduced in wave 2, are worth 120; tougher crystals, introduced in wave 3, are worth 180 and require two separate pulses.
- Each hit on a station reduces its integrity by one. Offline stations are not repaired.
- At the end of a wave, surviving integrity and leftover energy earn bonus points; a flawless wave adds 150 points. One damaged, surviving station is repaired, and energy is refilled at the beginning of the following wave.
- Increasingly busy waves continue until all four stations are offline. The highest score is retained in the current browser when local storage is available.

## Historical context

The supplied historical BBC BASIC listing of **Defencecom (1983)** carries a copyright notice for S. Williams. It prompted a discussion of interception arcade games. Aurora Shield is a new game in that broad genre, not a port, recreation or emulation of Defencecom. Its polar setting, energy network, recharge mechanism, fragment variants, score system, stations, graphics, sounds, implementation and title are original to this project. No original code, artwork, sound data or other assets from Defencecom are distributed.

## Implementation

- `js/shield-engine.js`: deterministic, dependency-free game-state simulation, with seeded randomness for tests.
- `js/shield.js`: original Canvas graphics, keyboard/pointer input, high scores and optional synthesized audio.
- `css/shield.css`: responsive layout and fullscreen presentation.

Run from the repository root:

```bash
node --test test/test_aurora_shield.js
node --test test/*.js
```

All 20 new engine tests passed in Node.js. A separate local Node canvas integration check executed the actual rendering code and simulated mouse, touch and keyboard events, including score persistence, pause/resume and restart. The menu artwork is a capture of the actual game renderer. Live browser testing was blocked in the development environment; responsive layout, full-screen support, audible sound and physical touchscreen behaviour still need manual acceptance.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd. New code, graphics and sound are released under the repository's MIT licence. The historical game and its assets remain the property of their respective rights holders.

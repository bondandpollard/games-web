# Photon Patrol

An original 8-bit-style fixed-screen arcade shooter inspired by **Positron** (1983), by Gary J. Partis of Partis-Soft, published by Micro Power for the BBC Micro and Acorn Electron.

This is an independent tribute, not a port, emulation or official remake. The original commercial program, machine code, graphics and sound are not included. The new title, JavaScript engine, pixel sprites, sound effects and eight attack patterns are original to this implementation. The original game remains the property of its rights holders.

## Play

Open `index.html` in a modern browser or launch the game from the Retro Arcade menu. No server, dependencies or internet connection are needed for local play.

- **Ctrl** or Left arrow: move left.
- **A** or Right arrow: move right.
- **Return** or Space: fire (Space also starts a new game).
- **P**: pause or resume. On-screen controls support simultaneous movement and fire.
- Start with three lives; gain another at each 100,000-point threshold.
- Clear seven different alien formations, then defeat the command ship. The next wave repeats the stages at higher difficulty.
- The best eight scores are retained in the current browser where local storage is available. Sound is optional and initially off.

## Historical inspiration and scope

The supplied UEF tape image contains a BASIC loader and a separate machine-code file. Embedded text confirms the original attribution, Ctrl/A/Return controls, eight-entry high-score table and 100,000-point bonus life. The original machine-code execution and exact movement algorithms have not been reverse-engineered or verified in an emulator. The new game's timing, lives, scoring values, patterns, colour palette and graphics are design choices, not claims about the original software.

Historical context: [Centre for Computing History — Positron](https://www.computinghistory.org.uk/det/51175/Positron/) and [MobyGames — Positron](https://www.mobygames.com/game/212576/positron/), including the eighth-stage mothership and increasing challenge. No third-party assets or executable bytes are distributed here.

## Implementation and testing

`js/patrol-engine.js` is a dependency-free game engine using a fixed timestep and seeded pseudo-random generator. `js/patrol.js` handles canvas rendering, keyboard/touch controls, browser storage and synthesized audio. Run the tests from the repository root:

```bash
node --test test/test_photon_patrol.js
```

Full manual gameplay, audio, physical touchscreen and comparison with the original commercial game are not yet accepted.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd. New code and assets are released under the [MIT Licence](../../LICENSE). Original game attribution is not a claim of permission, endorsement or ownership.

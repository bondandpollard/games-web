# Retro Arcade

Classic arcade gameplay. Free to play. Straight from your browser.

Retro Arcade is a collection of browser games, educational demonstrations and creative tools by Ian Bond and Bond & Pollard Ltd, inspired by 1980s computing and arcade gaming. It brings together original Acorn Electron game restorations, independently developed tributes and new JavaScript applications in one easy-to-use menu.

## Play online

Play online at <https://bondandpollard.github.io/games-web/>. The collection contains 36 applications: 34 hosted in this repository and two separately hosted original restorations (Asteroid and Star Wars). Select an application name for its source documentation, or the adjacent link to launch it in your browser. Asteroid Storm, Starfighter: Operation Eclipse and Onion Salon were consolidated into this repository on 17 December 2026; their original standalone repositories have been retired.

| Application / documentation | Run online |
| --- | --- |
| [Asteroid](https://github.com/bondandpollard/asteroid) | [Play](https://bondandpollard.github.io/asteroid/web/) |
| [Star Wars](https://github.com/bondandpollard/star-wars) | [Play](https://bondandpollard.github.io/star-wars/web/) |
| [Asteroid Storm](games/asteroid-storm/README.md) | [Open](https://bondandpollard.github.io/games-web/games/asteroid-storm/) |
| [Aurora Shield](games/aurora-shield/README.md) | [Open](https://bondandpollard.github.io/games-web/games/aurora-shield/) |
| [Biorhythms](games/biorhythms/README.md) | [Open](https://bondandpollard.github.io/games-web/games/biorhythms/) |
| [Bug Zap](games/bugzap/README.md) | [Open](https://bondandpollard.github.io/games-web/games/bugzap/) |
| [Clock](games/clock/README.md) | [Open](https://bondandpollard.github.io/games-web/games/clock/) |
| [Crystal Caverns](games/crystal-caverns/README.md) | [Open](https://bondandpollard.github.io/games-web/games/crystal-caverns/) |
| [Dodgems](games/dodgems/README.md) | [Open](https://bondandpollard.github.io/games-web/games/dodgems/) |
| [Golf](games/golf/README.md) | [Open](https://bondandpollard.github.io/games-web/games/golf/) |
| [Gomoku](games/gomoku/README.md) | [Open](https://bondandpollard.github.io/games-web/games/gomoku/) |
| [Greeter](games/greeter/README.md) | [Open](https://bondandpollard.github.io/games-web/games/greeter/) |
| [Island](games/island/README.md) | [Open](https://bondandpollard.github.io/games-web/games/island/) |
| [Keyboard Tutor](games/keyboard/README.md) | [Open](https://bondandpollard.github.io/games-web/games/keyboard/) |
| [Marslander](games/marslander/README.md) | [Open](https://bondandpollard.github.io/games-web/games/marslander/) |
| [Maze Muncher](games/maze-muncher/README.md) | [Open](https://bondandpollard.github.io/games-web/games/maze-muncher/) |
| [Maze Solver](games/maze-solver/README.md) | [Open](https://bondandpollard.github.io/games-web/games/maze-solver/) |
| [Mutant Swarm](games/mutant-swarm/README.md) | [Open](https://bondandpollard.github.io/games-web/games/mutant-swarm/) |
| [Onion Salon](games/onion-salon/README.md) | [Open](https://bondandpollard.github.io/games-web/games/onion-salon/) |
| [Orbital Descent](games/orbital-descent/README.md) | [Open](https://bondandpollard.github.io/games-web/games/orbital-descent/) |
| [Paddle Battle](games/paddle-battle/README.md) | [Open](https://bondandpollard.github.io/games-web/games/paddle-battle/) |
| [Patterns](games/patterns/README.md) | [Open](https://bondandpollard.github.io/games-web/games/patterns/) |
| [Photon Patrol](games/photon-patrol/README.md) | [Open](https://bondandpollard.github.io/games-web/games/photon-patrol/) |
| [Piano](games/piano/README.md) | [Open](https://bondandpollard.github.io/games-web/games/piano/) |
| [Planets](games/planets/README.md) | [Open](https://bondandpollard.github.io/games-web/games/planets/) |
| [Positron Invaders](games/positron-invaders/README.md) | [Open](https://bondandpollard.github.io/games-web/games/positron-invaders/) |
| [Print Studio](games/print-studio/README.md) | [Open](https://bondandpollard.github.io/games-web/games/print-studio/) |
| [River Crossing](games/river-crossing/README.md) | [Open](https://bondandpollard.github.io/games-web/games/river-crossing/) |
| [River Rush](games/river-rush/README.md) | [Open](https://bondandpollard.github.io/games-web/games/river-rush/) |
| [Screensavers](games/screensavers/README.md) | [Open](https://bondandpollard.github.io/games-web/games/screensavers/) |
| [Sketch](games/sketch/README.md) | [Open](https://bondandpollard.github.io/games-web/games/sketch/) |
| [Space Odyssey](games/space-odyssey/README.md) | [Open](https://bondandpollard.github.io/games-web/games/space-odyssey/) |
| [Starfighter: Operation Eclipse](games/star-fighter/README.md) | [Open](https://bondandpollard.github.io/games-web/games/star-fighter/) |
| [Stereogram Studio](games/stereogram-studio/README.md) | [Open](https://bondandpollard.github.io/games-web/games/stereogram-studio/) |
| [Turbo Circuit](games/turbo-circuit/README.md) | [Open](https://bondandpollard.github.io/games-web/games/turbo-circuit/) |
| [Turtle](games/turtle/README.md) | [Open](https://bondandpollard.github.io/games-web/games/turtle/) |

## Run locally

Open `index.html` in a modern browser. Keep the directory structure intact. The two external original restorations require internet access.

## Repository structure

- `games/`: self-contained applications, including their documentation and licences where supplied.
- `css/`: arcade menu styling.
- `images/`: arcade artwork.
- `test/`: central regression tests.

Run tests from the repository root with Node.js 18 or later: `node --test test/*.js`. The consolidated suite passed all 738 tests on Windows on 17 December 2026, with no failures or skips. The author also confirmed desktop and mobile arcade acceptance.

## Publishing

GitHub Pages: deploy from `main`, `/ (root)`. Verify all game links and responsive layout after publishing.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd.

The original arcade menu and locally developed game code and documentation are released under the MIT Licence. See [LICENSE](LICENSE) for details. Linked games retain their own licences and copyright notices. Third-party names and trademarks remain the property of their respective owners. The Star Wars restoration is an independent, unofficial retro programming project, not an official Star Wars product.

Future games will use original code and assets or material for which the necessary permissions have been established.

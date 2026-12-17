# Retro Arcade

Classic arcade gameplay. Free to play. Straight from your browser.

Retro Arcade is a collection of browser games by Ian Bond and Bond & Pollard Ltd, inspired by 1980s arcade gaming. It brings together original Acorn Electron game restorations and new JavaScript games in one easy-to-use menu.

## Play online

Play online at <https://bondandpollard.github.io/games-web/>. The collection contains 25 local applications and two separately hosted original restorations.

| Application | Play |
| --- | --- |
| [Asteroid](https://github.com/bondandpollard/asteroid) | [Play](https://bondandpollard.github.io/asteroid/web/) |
| [Star Wars](https://github.com/bondandpollard/star-wars) | [Play](https://bondandpollard.github.io/star-wars/web/) |
| [asteroid-storm](games/asteroid-storm/README.md) | [Play](games/asteroid-storm/index.html) |
| [biorhythms](games/biorhythms/README.md) | [Play](games/biorhythms/index.html) |
| [bugzap](games/bugzap/README.md) | [Play](games/bugzap/index.html) |
| [dodgems](games/dodgems/README.md) | [Play](games/dodgems/index.html) |
| [golf](games/golf/README.md) | [Play](games/golf/index.html) |
| [gomoku](games/gomoku/README.md) | [Play](games/gomoku/index.html) |
| [island](games/island/README.md) | [Play](games/island/index.html) |
| [marslander](games/marslander/README.md) | [Play](games/marslander/index.html) |
| [mutant-swarm](games/mutant-swarm/README.md) | [Play](games/mutant-swarm/index.html) |
| [onion-salon](games/onion-salon/README.md) | [Play](games/onion-salon/index.html) |
| [orbital-descent](games/orbital-descent/README.md) | [Play](games/orbital-descent/index.html) |
| [patterns](games/patterns/README.md) | [Play](games/patterns/index.html) |
| [photon-patrol](games/photon-patrol/README.md) | [Play](games/photon-patrol/index.html) |
| [piano](games/piano/README.md) | [Play](games/piano/index.html) |
| [planets](games/planets/README.md) | [Play](games/planets/index.html) |
| [positron-invaders](games/positron-invaders/README.md) | [Play](games/positron-invaders/index.html) |
| [print-studio](games/print-studio/README.md) | [Play](games/print-studio/index.html) |
| [river-crossing](games/river-crossing/README.md) | [Play](games/river-crossing/index.html) |
| [screensavers](games/screensavers/README.md) | [Play](games/screensavers/index.html) |
| [sketch](games/sketch/README.md) | [Play](games/sketch/index.html) |
| [space-odyssey](games/space-odyssey/README.md) | [Play](games/space-odyssey/index.html) |
| [star-fighter](games/star-fighter/README.md) | [Play](games/star-fighter/index.html) |
| [stereogram-studio](games/stereogram-studio/README.md) | [Play](games/stereogram-studio/index.html) |
| [turbo-circuit](games/turbo-circuit/README.md) | [Play](games/turbo-circuit/index.html) |
| [turtle](games/turtle/README.md) | [Play](games/turtle/index.html) |

## Run locally

Open `index.html` in a modern browser. Keep the directory structure intact. The two external original restorations require internet access.

## Repository structure

- `games/`: self-contained applications, including their documentation and licences where supplied.
- `css/`: arcade menu styling.
- `images/`: arcade artwork.
- `test/`: central regression tests.

Run tests from the repository root with Node.js 18 or later: `node --test test/*.js`.

## Publishing

GitHub Pages: deploy from `main`, `/ (root)`. Verify all game links and responsive layout after publishing.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd.

The original arcade menu and locally developed game code and documentation are released under the MIT Licence. See [LICENSE](LICENSE) for details. Linked games retain their own licences and copyright notices. Third-party names and trademarks remain the property of their respective owners. The Star Wars restoration is an independent, unofficial retro programming project, not an official Star Wars product.

Future games will use original code and assets or material for which the necessary permissions have been established.

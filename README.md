# Retro Arcade

Classic arcade gameplay. Free to play. Straight from your browser.

Retro Arcade is a collection of browser games by Ian Bond and Bond & Pollard Ltd, inspired by 1980s arcade gaming. It brings together original Acorn Electron game restorations and new JavaScript games in one easy-to-use menu.

## Play online

The arcade is intended to be published at <https://bondandpollard.github.io/games-web/>. Publication is pending.

The first four games are available through their own GitHub Pages sites. Marslander, Positron Invaders, Photon Patrol, Turbo Circuit, Mutant Swarm, Retro Golf, River Crossing and Retro Piano are included directly in this repository.

| Game | Description | Play |
| --- | --- | --- |
| [Asteroid](https://github.com/bondandpollard/asteroid) | Faithful restoration of the original 1985 game. | [Play Asteroid](https://bondandpollard.github.io/asteroid/web/) |
| [Asteroid Storm](https://github.com/bondandpollard/asteroid-storm) | Enhanced modern arcade game. | [Play Asteroid Storm](https://bondandpollard.github.io/asteroid-storm/web/) |
| [Star Wars](https://github.com/bondandpollard/star-wars) | Faithful restoration of the original 1986 game. | [Play Star Wars](https://bondandpollard.github.io/star-wars/web/) |
| [Starfighter: Operation Eclipse](https://github.com/bondandpollard/star-fighter) | New 3D arcade space adventure. | [Play Starfighter](https://bondandpollard.github.io/star-fighter/web/) |
| [Marslander](games/marslander/README.md) | Original Mars landing arcade game inspired by the Acorn introductory cassette. | [Play locally](games/marslander/index.html) |
| [Positron Invaders](games/positron-invaders/README.md) | Independently written four-colour retro arcade tribute. | [Play locally](games/positron-invaders/index.html) |
| [Photon Patrol](games/photon-patrol/README.md) | Original eight-stage shooter inspired by Gary J. Partis’s Positron (1983). | [Play locally](games/photon-patrol/index.html) |
| [Turbo Circuit](games/turbo-circuit/README.md) | Original retro racer inspired by Peter Johnson’s Overdrive (1984). | [Play locally](games/turbo-circuit/index.html) |
| [Mutant Swarm](games/mutant-swarm/README.md) | Independent tribute to John S. Sinclair’s Mutant Invaders (1982). | [Play locally](games/mutant-swarm/index.html) |
| [Retro Golf](games/retro-golf/README.md) | Eighteen-hole local multiplayer golf, inspired by a magazine type-in. | [Play locally](games/retro-golf/index.html) |
| [River Crossing](games/river-crossing/README.md) | Classic fox, chicken and grain puzzle with optional shortest-path hints. | [Play locally](games/river-crossing/index.html) |
| [Retro Piano](games/retro-piano/README.md) | Original-style monophonic keyboard, modern polyphony, notation and recording. | [Play locally](games/retro-piano/index.html) |

## Run locally

Open `index.html` in a modern browser. Keep `css/arcade.css` alongside it in the `css` directory. No build step, installation or server is required for the menu. An internet connection is needed to launch the separately hosted games. All eight locally developed applications run without a connection.

## Repository structure

```text
games-web/
├── README.md
├── LICENSE
├── index.html
├── css/
│   └── arcade.css
├── images/              # Reserved for game screenshots
├── games/
│   ├── marslander/      # Self-contained game, CSS and JavaScript
│   ├── positron-invaders/ # Self-contained game, CSS and JavaScript
│   ├── photon-patrol/    # Independent tribute inspired by Positron
│   ├── turbo-circuit/    # Independent retro racing game
│   ├── mutant-swarm/     # Independent arcade tribute
│   ├── retro-golf/       # Turn-based multiplayer golf
│   ├── river-crossing/   # River-crossing logic puzzle
│   └── retro-piano/      # Musical instrument
└── test/               # Game regression tests
```

The menu links to existing standalone game sites rather than duplicating their code. New games developed here live in self-contained directories under `games/`, with their own HTML, CSS and JavaScript. Add a game card in `index.html` to expose a new game.

Retro Arcade is a standalone recreational project; integration with the Bond & Pollard professional website is not planned.

Run local engine tests from the root using `node --test test/*.js`.

Game screenshots will be added separately. Until then the menu uses CSS title panels. To add a screenshot, replace the contents of the relevant `.game-art` element with an `img` pointing to the local file in `images/`, and remove `aria-hidden="true"` from that element. Give the image appropriate alternative text.

## Publishing

After pushing this repository to GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save. Verify that the menu, stylesheet, game links and responsive layout work at the published URL before updating the publication status above.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd.

The original arcade menu and locally developed game code and documentation are released under the MIT Licence. See [LICENSE](LICENSE) for details. Linked games retain their own licences and copyright notices. Third-party names and trademarks remain the property of their respective owners. The Star Wars restoration is an independent, unofficial retro programming project, not an official Star Wars product.

Future games will use original code and assets or material for which the necessary permissions have been established.

# Retro Arcade

Classic arcade gameplay. Free to play. Straight from your browser.

Retro Arcade is a collection of browser games by Ian Bond and Bond & Pollard Ltd, inspired by 1980s arcade gaming. It brings together original Acorn Electron game restorations and new JavaScript games in one easy-to-use menu.

## Play online

The arcade is intended to be published at <https://bondandpollard.github.io/games-web/>. Publication is pending.

The four games below are already available through their own GitHub Pages sites.

| Game | Description | Play |
| --- | --- | --- |
| [Asteroid](https://github.com/bondandpollard/asteroid) | Faithful restoration of the original 1985 game. | [Play Asteroid](https://bondandpollard.github.io/asteroid/web/) |
| [Asteroid Storm](https://github.com/bondandpollard/asteroid-storm) | Enhanced modern arcade game. | [Play Asteroid Storm](https://bondandpollard.github.io/asteroid-storm/web/) |
| [Star Wars](https://github.com/bondandpollard/star-wars) | Faithful restoration of the original 1986 game. | [Play Star Wars](https://bondandpollard.github.io/star-wars/web/) |
| [Starfighter: Operation Eclipse](https://github.com/bondandpollard/star-fighter) | New 3D arcade space adventure. | [Play Starfighter](https://bondandpollard.github.io/star-fighter/web/) |

## Run locally

Open `index.html` in a modern browser. Keep `css/arcade.css` alongside it in the `css` directory. No build step, installation or server is required for the menu. An internet connection is needed to launch the separately hosted games.

## Repository structure

```text
games-web/
├── README.md
├── LICENSE
├── index.html
├── css/
│   └── arcade.css
└── images/              # Reserved for game screenshots
```

The menu links to the existing game sites rather than duplicating their code. Each game remains independently maintained and tested in its own repository. New games can be added by copying a game card in `index.html`.

Game screenshots will be added separately. Until then the menu uses CSS title panels. To add a screenshot, replace the contents of the relevant `.game-art` element with an `img` pointing to the local file in `images/`, and remove `aria-hidden="true"` from that element. Give the image appropriate alternative text.

## Publishing

After pushing this repository to GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save. Verify that the menu, stylesheet, game links and responsive layout work at the published URL before updating the publication status above.

## Licence

Copyright (c) 2026 Bond & Pollard Ltd.

The original arcade menu code and documentation are released under the MIT Licence. See [LICENSE](LICENSE) for details. Linked games retain their own licences and copyright notices. Third-party names and trademarks remain the property of their respective owners. The Star Wars restoration is an independent, unofficial retro programming project, not an official Star Wars product.

Future games will use original code and assets or material for which the necessary permissions have been established.

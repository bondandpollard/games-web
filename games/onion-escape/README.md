# Onion Escape

**An original idea by Iana, developed with Ian Bond and AI assistance.**

[Play Onion Escape](https://bondandpollard.github.io/games-web/games/onion-escape/)

Little onion. Big adventure! An original 8-bit-style garden arcade game in which a brave little onion must escape the vegetable patch.

## How to play

- Hop across the garden using the **arrow keys**, **W A S D** or the on-screen direction buttons.
- Dodge moving garden carts, rabbits and snails.
- Sprinklers flash yellow before spraying. Avoid the blue water.
- Pick up the three golden seeds to unlock the garden gate at the top.
- You have three lives. A collision returns you to the starting patch; collected seeds are retained.
- Each seed scores 100 points and each successful escape earns a 500-point bonus.
- Select **Next garden** after escaping. The hazards get faster and the seeds change positions.
- Press **P** to pause or resume. The game also pauses when its tab loses focus.
- Sound can be toggled; your best score is saved locally in your browser where storage is available.

## Run locally

Open `index.html` in a modern browser, or from the `games-web` root run:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Visit <http://127.0.0.1:8000/games/onion-escape/>. No installation, build step or external assets are needed.

## Implementation

- `index.html`: accessible game interface and touch controls.
- `css/onion.css`: responsive arcade styling.
- `js/onion-engine.js`: independent game simulation and collision rules.
- `js/onion.js`: original pixel sprites, canvas rendering, input and synthesized sound.
- `../../test/test_onion_escape.js`: automated regression tests (run from repository root with `node --test test/test_onion_escape.js`).

An original early demo. The artwork, garden layout, rules and sounds are independently developed. Copyright (c) 2026 Bond & Pollard Ltd; MIT Licence.

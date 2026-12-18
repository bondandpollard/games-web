# Onion Escape

**An original idea by Iana, developed with Ian Bond and AI assistance.**

[Play Onion Escape](https://bondandpollard.github.io/games-web/games/onion-escape/)

Little onion. Big adventure! An original 8-bit-style garden arcade game in which a brave little onion must escape four colourful gardens.

## How to play

- Hop across the garden using the **arrow keys**, **W A S D** or the on-screen direction buttons.
- Dodge moving garden carts, rabbits, snails, cats, chickens and the onion farmer.
- Sprinklers flash yellow before spraying. Avoid the blue water.
- Pick up all three glowing golden seeds to unlock the garden gate at the top. The matching seed icon and live remaining-seed objective above the playfield show exactly what to collect. The gate displays a padlock while closed and a bright green arrow when open.
- You have three lives. A collision returns you to the starting patch; collected seeds are retained.
- Each seed scores 100 points and each successful escape earns a 500-point bonus.
- Select **Next garden** after escaping. The gate, seed positions, colours, hazard types and lane layout change. Your score and remaining lives carry forward.
- Press **P** to pause or resume. The game also pauses when its tab loses focus.
- Sound can be toggled; your best score is saved locally in your browser where storage is available.

## The four gardens

| Garden | Setting | Hazards |
| --- | --- | --- |
| Vegetable Patch | Green grass and earthy paths | Carts, rabbits, sprinklers and snails |
| Cat's Cottage | Teal and lilac flower beds | Cats, snails, carts and sprinklers |
| Farmer's Field | Golden fields and warm soil | Chickens, carts, sprinklers and an onion farmer |
| Moonlight Garden | Blue and violet night garden | Cats, snails, farmer and sprinklers |

After the fourth garden the themed layouts repeat with rearranged seeds and increasingly brisk hazards (speed is capped for playability). Safe grassy rows separate the obstacle lanes, so the onion can pause and plan each hop without a timer. Sprinklers change rows and positions between gardens.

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

The first playable demo was approved by Iana on 18 December 2026; the four-garden enhancement adds clearer collectible artwork, distinct scenes and new hazards. All 22 game-rule tests pass, including timed safe-route verification of each garden at initial and capped difficulty. Actual browser/device acceptance remains a separate manual check. The artwork, garden layout, rules and sounds are independently developed. Copyright (c) 2026 Bond & Pollard Ltd; MIT Licence.

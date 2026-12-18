# Paddle Battle

An original two-dimensional bat-and-ball game evoking the monochrome plug-in television games of the 1970s. A wood-effect television surround, square paddles, a square ball, block-digit scores and optional raster lines provide the period feel. No original commercial game code, artwork or sound recordings are used; this is not a replica of a particular console.

[Play Paddle Battle](https://bondandpollard.github.io/games-web/games/paddle-battle/)

## How to play

- Select **1 · Computer** to play against the computer, or **2 · Local** for two players on the same device.
- Choose **TV Tennis** for discrete rebound angles, or **Spin Rally** to influence the ball's angle with the motion of your paddle.
- Choose Gentle, Normal or Expert difficulty. Select a winning score of 5, 7 or 11 points.
- Select **Start match**. A short automatic serve delay allows both players to get ready. Return the ball before it passes your paddle; a missed ball awards a point to the other player. The ball speeds up on successful returns.
- Sound can be enabled using the switch (off initially). The TV picture switch toggles the scanline effect.

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Move up / down | W / S | Up / Down |
| Pointer / touch | Drag on left half (or anywhere in solo mode) | Drag on right half |
| Paddle-position slider | Left slider | Right slider |

The arrow keys also control Player 1 in single-player mode. On a touchscreen, two players may drag independently on their respective halves of the court. In single-player mode moving the mouse over the screen also aims the left paddle.

Press P or Escape to pause or resume. Enter starts or plays again when the match is ready or finished; the Start match and Pause buttons provide the same actions. The match pauses if the window loses focus or the page is hidden. Reset starts a new match.

## Development

The game is written in HTML, CSS and JavaScript and uses a Canvas playfield, without external runtime dependencies. Optional electronic tones are generated using Web Audio. The game logic is separated from rendering and input in `js/paddle-engine.js`, with deterministic seeded simulation and swept paddle collisions.

From the root of `games-web`, run the local HTTP server:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/games/paddle-battle/ in your browser.

Run the engine tests using Node.js:

```bash
node --test test/test_paddle_battle.js
```

## Licence

Original game © 2026 Bond & Pollard Ltd. Distributed under the repository's MIT licence.

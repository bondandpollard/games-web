# Retro Space Odyssey

A 2026 browser tribute to PLANETS from the 1983 Acorn Electron Introductory Cassette, credited to T.D. in the original BASIC launcher. Four blue globes, cyan grids, stars and spacecraft recreate the concept using newly drawn procedural graphics. No original Acorn binary, source or bitmap is distributed here.

## Use

Open `index.html` or choose Retro Space Odyssey from Retro Arcade. Adjust animation speed, toggle spacecraft, pause/resume, step through individual palette phases, reset or enter full screen. Step phase automatically pauses; Reset restores the initial phase, normal speed and spacecraft visibility without changing the paused/running state. The palette panel displays all 16 logical colour mappings. Space pauses/resumes and F toggles full screen outside interactive controls. Reduced-motion preferences start paused; hidden tabs suspend the animation.

## Implementation

- A fixed 160 × 256 indexed bitmap is displayed at 5:4 aspect ratio, representing the Electron's MODE 2 logical pixel geometry.
- Stars are generated using a seeded PRNG. Each globe is drawn using an orthographic sphere projection, fixed latitude lines and six interleaved longitude masks. The visible meridian mask changes through six phases.
- Spacecraft silhouettes are drawn at disjoint positions in the original generated bitmap. Their logical colours alternate between black and yellow; they do not overwrite planet pixels.
- At normal speed the palette advances every 80 ms, giving a 480 ms cycle, inspired by the timing inferred from the recovered original routine. The phase order, rasterisation and paths are independently implemented, not an exact emulation of the 6502 handler.
- The underlying indexed bitmap is generated once. Palette changes produce new RGBA frames. All processing is local, with no libraries or network services.

The original PLANETS launcher, machine-code region, compressed PLASKR data and reconstructed screen are preserved in the separate local `games-bbc` archive. The existing Retro Planets Solar System explorer remains a separate application. Enhanced 3D graphics are intentionally deferred until Classic mode is accepted.

## Tests

From the repository root: `node --test test/test_retro_space_odyssey.js` or `node --test test/*.js`.

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

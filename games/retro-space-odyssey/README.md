# Retro Space Odyssey

A 2026 browser tribute to PLANETS from the 1983 Acorn Electron Introductory Cassette, credited to T.D. in the original BASIC launcher. Four blue globes, cyan grids, stars and spacecraft recreate the concept using newly drawn procedural graphics. No original Acorn binary, source or bitmap is distributed here.

## Use

Choose **Classic Electron** (the default) or **Enhanced 3D** from Display mode. Each mode retains its own animation time when switching.

Open `index.html` or choose Retro Space Odyssey from Retro Arcade. Adjust animation speed, toggle spacecraft, pause/resume, step through individual palette phases, reset or enter full screen. Step phase automatically pauses; Reset restores the initial phase, normal speed and spacecraft visibility without changing the paused/running state. The palette panel displays all 16 logical colour mappings. Space pauses/resumes and F toggles full screen outside interactive controls. Reduced-motion preferences start paused; hidden tabs suspend the animation.

## Implementation

- A fixed 160 × 256 indexed bitmap is displayed at 5:4 aspect ratio, representing the Electron's MODE 2 logical pixel geometry.
- Stars are generated using a seeded PRNG. Each globe is drawn using an orthographic sphere projection, fixed latitude lines and six interleaved longitude masks. The visible meridian mask changes through six phases.
- Spacecraft silhouettes are drawn at disjoint positions in the original generated bitmap. Their logical colours alternate between black and yellow; they do not overwrite planet pixels.
- At normal speed the palette advances every 80 ms, giving a 480 ms cycle, inspired by the timing inferred from the recovered original routine. The phase order, rasterisation and paths are independently implemented, not an exact emulation of the 6502 handler.
- The underlying indexed bitmap is generated once. Palette changes produce new RGBA frames. All processing is local, with no libraries or network services.

The original PLANETS launcher, machine-code region, compressed PLASKR data and reconstructed screen are preserved in the separate local `games-bbc` archive. The existing Retro Planets Solar System explorer remains a separate application. The Enhanced mode is an original modern interpretation, not a reconstruction of additional original assets.

## Enhanced 3D

- An 800 × 640 Canvas 2D framebuffer retains the 5:4 display proportions. Four procedurally textured spheres (ice world, blue gas giants and an ocean world) rotate independently, with directional shading and atmospheric rims. Surface coordinates are projected from three-dimensional unit-sphere normals; texture longitude changes continuously over time. No WebGL or external 3D libraries are required.
- Three seeded star layers drift at different velocities for a parallax effect, with a subtle procedural nebula background.
- Four independently drawn spacecraft follow projected elliptical paths, point along their direction of travel and are drawn behind or in front of their associated planets according to orbital phase. Planetary grids and orbital guides are optional. The shared spacecraft toggle also hides orbital guides.
- The enhanced engine precomputes sphere geometry, textures and lighting; the renderer reuses image buffers and targets up to 30 rendered frames per second. Actual frame rates depend on the device. Animation time is independent of render frequency, with large frame gaps capped to avoid jumps.
- Step frame advances the enhanced simulation by 1/30 second and pauses it. Reset restores both modes to their initial time, normal speed, spacecraft on and optional overlays off, retaining the selected mode and paused/running state.
- This is a stylised graphical demonstration, not a scale Solar System model, gravitational simulation or physically based atmosphere renderer. All textures, spacecraft and starfields are generated locally without downloads.

## Tests

From the repository root: `node --test test/test_retro_space_odyssey*.js` or `node --test test/*.js`. Tests cover both engines, including deterministic texture generation, sphere projection, rotation, illumination, silhouette preservation, grid overlays, star parallax, orbital projection and timing. Browser rendering and physical-device performance require separate acceptance testing.

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

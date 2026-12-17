# Orbital Descent

An original retro-futuristic spacecraft guidance demonstration by Ian Bond / Bond & Pollard Ltd (2026). Inspired by late-1970s cinematic computer graphics, including the planetary approach imagery in *Alien* (1979), and by rectangular flight-path guidance gates used in flight simulation. This is an independently designed display, not a reproduction of the film's interface, imagery or fictional spacecraft. No original film assets are included.

## Demo (v0.1)

Open `index.html` in a modern browser, or choose Orbital Descent in Retro Arcade. The application runs entirely locally using HTML, CSS, JavaScript and Canvas 2D, without installation, a network connection or external libraries.

- Watch a fictional spacecraft approach the planet Aurelia through a curved corridor of perspective-projected rectangular gates.
- Observe the rotating wireframe planet, fictional land outlines, orbit indicator, starfield, heading reticle and numerical telemetry.
- Pause, resume, step one 1/30-second frame, restart, adjust speed or seek to any point in the loop. Seeking pauses playback. Switch corridor rails, phosphor glow and scanlines on/off.
- Use full screen, Space to pause/resume and F to toggle full screen when not editing a control. Reduced-motion preferences start paused; hidden tabs do not advance the clock.

The simulated approach takes 60 seconds at 1× speed, followed by a four-second completion display, then repeats. This is an illustrative model, not real orbital mechanics, a landing simulation or a navigation system. The distances, speeds and attitudes are fictional.

## Implementation

- `js/descent-engine.js`: pure deterministic animation state, sampled approach phase and telemetry, curved path, gate geometry, perspective projection, spherical rotation and seeded star positions. Range and altitude follow quadratic curves; reported closure and descent rates are their analytical time derivatives. The heading and roll are illustrative functions of progress.
- `js/descent-renderer.js`: Canvas vector drawing, visible hemisphere grid, procedural terrain, guidance rails and CRT presentation. The planet is a separate visual reference, not physically positioned by the guidance model. Gates are clipped at a near plane and drawn from far to near; near gates expand by perspective division.
- `js/descent.js`: browser controls, animation scheduling, full screen and telemetry binding.
- `css/descent.css`: responsive console with a separate telemetry panel.

## Development intentions

Follow Gall's Law: start with a working automatic demonstration and extend it incrementally, preserving the original demo as a selectable mode.

| Phase | Intended features | Status |
| --- | --- | --- |
| 1 — Demonstration | Rotating planet, curved guidance tunnel, telemetry, CRT-style display and animation controls | Implemented; user acceptance pending |
| 2 — Pilot mode | Keyboard and touch input for pitch, yaw and roll; lateral and vertical deviation; controllable closure rate; flight-path marker | Proposed |
| 3 — Training mode | Gate passage detection, alignment and speed tolerances, scoring, replay and coaching | Proposed |
| 4 — Approach scenarios | Variable planet and trajectory, orbital insertion versus atmospheric descent, selectable difficulty and display presets | Proposed |

Future pilot controls should update a separately tested craft state rather than changing only the rendered display. Define flight dynamics, coordinate frames, units and gate-passage criteria before introducing scoring. Validate controls and accessibility on desktop and touch devices. A simplified educational flight model is sufficient; realistic orbital mechanics would require a separate, explicitly validated physics model.

## Tests

From the repository root:

```sh
node --test test/test_orbital_descent.js
node --test test/*.js
```

Automated tests exercise the timing, telemetry consistency, projection, gate ordering, clipping, sphere rotation and seeded starfield. Visual quality and interaction also require browser acceptance testing.

MIT — Bond & Pollard Ltd, 2026 (original implementation only).

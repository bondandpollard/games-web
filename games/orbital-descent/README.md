# Orbital Descent

An original retro-futuristic spacecraft guidance and landing simulator by Ian Bond / Bond & Pollard Ltd (2026). Inspired by late-1970s cinematic computer graphics and rectangular flight-path guidance gates, with original procedural terrain and a fictional planet, Aurelia. This independent implementation contains no original film assets.

[Fly Orbital Descent](https://bondandpollard.github.io/games-web/games/orbital-descent/) · [Original demonstration](https://bondandpollard.github.io/games-web/games/orbital-descent/demo.html)

## Mission

Fly from orbital approach to a safe touchdown in landing zone LZ-01. This is a simplified arcade flight model, not a real orbital or atmospheric simulation or navigation system. It runs locally in modern browsers using HTML, CSS, JavaScript and Canvas 2D, with no external runtime libraries or network services.

1. **Orbital approach:** the wireframe planet grows as altitude decreases. The guidance display responds to craft attitude.
2. **Atmospheric entry:** increasing atmospheric resistance and heat load affect the flight. Avoid overheating.
3. **Surface approach:** descend through the atmosphere to a perspective-rendered rocky landscape. Align with the surveyed landing zone.
4. **Final descent:** the view transitions towards the ground. Reduce vertical and lateral speed and keep the craft level.
5. **Touchdown:** receive a landing assessment. A successful landing ends the mission and reveals the surface horizon.

Manual approach assist automatically limits applied thrust when excessive thrust would otherwise stop or reverse descent above the final landing phase. The throttle displays requested → applied values when limiting, and the status display indicates that approach assist is active. The assist retains the requested throttle and releases at final descent (450 m above the landing datum), allowing hovering, climbing and landing corrections. Autopilot is engaged by default but can be disengaged at any time by manual controls or the autopilot switch. It controls attitude, thrust and lateral position to attempt a safe touchdown, using the same angular-rate state rather than snapping the attitude when engaged. It is not invulnerable and cannot guarantee recovery from an arbitrary unsafe flight state.

## Controls

| Control | Keyboard | Touch / mouse |
| --- | --- | --- |
| Pitch up / down | X / S or ↑ / ↓ | Hold pitch + / − |
| Roll left / right | , / . or ← / → | Hold roll − / + |
| Yaw left / right | A / D | Hold yaw − / + |
| Increase / decrease thrust | + / − | Thrust slider |
| Level pitch and roll | Z | Level |
| Toggle autopilot | P | Autopilot |
| Start / pause / resume | Space | Start descent / Pause / Resume |
| Full screen | F | Full screen |

Manual angular input gradually accelerates pitch, roll and yaw. Releasing a control lets its angular velocity decay exponentially, so the ship continues rotating briefly before settling at its new attitude. Opposite input brakes and then reverses the rotation. The manual response time constant is 0.18 seconds, and free rotation uses a 0.35-second damping time constant (approximately 95% speed reduction after 1.05 seconds). Z is an explicit level assist that immediately zeroes pitch and roll and their rotational rates. Thrust applied at an angle changes the horizontal flight state and reduces vertical lift. Yaw rotates horizontal thrust into world coordinates. Multiple touch inputs can be held simultaneously. Reset restores the initial mission. Inactive or hidden pages pause the flight. Use 1× time for manual flying or 2×/4× to shorten an automatic descent. Guidance and CRT scanlines may be toggled.

## Landing assessment

The landing zone has a radius of 65 fictional metres. To land successfully, touch down within that zone at no more than 5.5 m/s downward speed, 4 m/s lateral speed and 12° combined pitch/roll tilt. The mission terminates if the heat load reaches 100%, the ship contacts unsafe terrain, or the mission clock reaches seven minutes. Fuel depletion removes engine thrust.

The final assessment reports vertical and horizontal touchdown speed, offset from landing-zone centre, tilt, remaining fuel, peak heat and score. These values are **invented game units and thresholds**, not real spacecraft guidance or operational parameters.

## Original demonstration

The earlier 60-second deterministic approach and four-second completion loop remains available in `demo.html`. Watch the rotating wireframe planet, curved corridor of gates and simulated telemetry. Pause, resume, step frames, seek, restart or change speed; switch rails, glow and scanlines on or off. Space pauses, F toggles full screen, and reduced-motion preferences start it paused. Its original animation engine, renderer, controller and CSS remain unchanged.

## Implementation

- `js/mission-engine.js`: deterministic fixed-step arcade flight state, attitude and thrust, horizontal and vertical dynamics, invented atmospheric resistance/heat, fuel, autopilot, procedural terrain and landing assessment.
- `js/mission-renderer.js`: procedural expanding planet, guidance gates, atmosphere effects, yaw-aware perspective terrain, landing marker and HUD. Terrain height is shared with the engine; distant silhouettes are illustrative.
- `js/mission.js`: telemetry, keyboard and multi-touch controls, time scaling, pause, reset, full screen and mission assessment.
- `css/mission.css`: responsive flight-console design, extending the original stylesheet.
- `demo.html`, `js/descent-engine.js`, `js/descent-renderer.js` and `js/descent.js`: the original demonstration.

## Tests

From the repository root:

```sh
node --test test/test_orbital_descent.js test/test_orbital_mission.js test/test_orbital_controls.js
node --test test/*.js
```

The original 16 tests verify animation timing, telemetry, clipping and geometry. The 39 mission tests cover fixed-step dynamics, phase progression, attitude controls, angular momentum and damping, thrust, approach-assist limiting, fuel, autopilot, safe and failed landings, heat, terrain, pause and invalid inputs. Nine controller tests exercise the keyboard mapping, arrow-key aliases, independent simultaneous inputs, release, the P autopilot toggle and pause in a simulated DOM. Visual quality and physical keyboard/touch interaction also require browser acceptance testing.

MIT — Bond & Pollard Ltd, 2026 (original implementation only).

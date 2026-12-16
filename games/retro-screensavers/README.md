# Retro Screensavers

An original 2026 browser tribute to classic PC screensavers, by Ian Bond / Bond & Pollard Ltd. No original Microsoft code, assets or operating-system integration are used.

## Use

Open `index.html` in a modern browser. Choose **Flying Starfield** or **Rotating 3D Text**. Adjust star count, colour and trails, or enter your own message (up to 32 characters), choose a colour and select tumble-and-drift or spin-in-place. Both modes have independent controls and adjustable animation speed. Full screen uses the browser Fullscreen API when available, with an in-page expanded fallback. Press Space to pause/resume or F for full screen when not editing a control. Escape exits full screen. A hidden tab pauses animation; reduced-motion preferences start the application paused. This is a browser animation, not a system screensaver; it does not prevent sleep or start automatically when the computer is idle.

**Surprise objects** offers Off, Invader only or Mixed retro objects (the default). Mixed mode randomly selects one independently drawn pixel-art visitor per crossing: a green animated invader, a flying saucer with blinking lights, a tumbling asteroid, a detailed, independently drawn Space Shuttle orbiter or a satellite with solar panels. Each is silent. There is a random 25–70 second wait before each 8–12 second crossing; direction and vertical position vary. Only one object appears at a time, and star speed does not affect its timing. The clock advances only while Starfield is running; pausing, switching to text or hiding the tab suspends it. Changing the surprise selection or resetting discards the current visitor and starts a new wait; Off hides all visitors immediately.

The Shuttle uses a 40 × 18 pixel sprite with a swept vertical tail, tapered nose, dark cockpit glazing and thermal-tile underside, a delta-wing profile and visible aft engine nozzles. It mirrors to face its direction of travel, retaining the previous nominal display width. The artwork is an illustrative three-quarter view, not a scale engineering drawing. Design reference: NASA Space Shuttle overview (https://www.nasa.gov/reference/the-space-shuttle/) and HAER Discovery orbiter drawings (https://www.nasa.gov/wp-content/uploads/2024/12/space-shuttle-orbiter-drawings.pdf).

## Implementation

The dependency-free engine models stars in three dimensions, moves them towards the camera and projects them onto a 2D canvas using perspective division. Stars are respawned at the far plane when they leave the viewing volume. A seeded PRNG makes initial conditions reproducible. The text scene uses layered CSS 3D transforms and a reverse-facing rear surface, with bounded sinusoidal drift and rotation. `requestAnimationFrame` drives both modes. All processing is local.

## Tests

From the repository root: `node --test test/test_retro_screensavers.js`. The full suite is `node --test test/*.js`.

MIT, under the repository licence.

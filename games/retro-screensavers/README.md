# Retro Screensavers

An original 2026 browser tribute to classic PC screensavers, by Ian Bond / Bond & Pollard Ltd. No original Microsoft code, assets or operating-system integration are used.

## Use

Open `index.html` in a modern browser. Choose **Flying Starfield** or **Rotating 3D Text**. Adjust star count, colour and trails, or enter your own message (up to 32 characters), choose a colour and select tumble-and-drift or spin-in-place. Both modes have independent controls and adjustable animation speed. Full screen uses the browser Fullscreen API when available, with an in-page expanded fallback. Press Space to pause/resume or F for full screen when not editing a control. Escape exits full screen. A hidden tab pauses animation; reduced-motion preferences start the application paused. This is a browser animation, not a system screensaver; it does not prevent sleep or start automatically when the computer is idle.

The optional **Surprise invader** is enabled by default in Starfield. An independently drawn green pixel-art alien occasionally drifts silently across the screen, alternating two poses. There is a random 25–70 second wait before each 8–12 second crossing. The clock advances only while Starfield is running and the option is enabled; pausing, switching to text or hiding the tab suspends it. Turning the option off hides the alien immediately; re-enabling or resetting starts a new wait. Star speed does not affect surprise timing.

## Implementation

The dependency-free engine models stars in three dimensions, moves them towards the camera and projects them onto a 2D canvas using perspective division. Stars are respawned at the far plane when they leave the viewing volume. A seeded PRNG makes initial conditions reproducible. The text scene uses layered CSS 3D transforms and a reverse-facing rear surface, with bounded sinusoidal drift and rotation. `requestAnimationFrame` drives both modes. All processing is local.

## Tests

From the repository root: `node --test test/test_retro_screensavers.js`. The full suite is `node --test test/*.js`.

MIT, under the repository licence.

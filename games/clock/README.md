# Clock

Independent browser tribute to CLOCK from the Acorn Electron Introductory Cassette, credited to T.D. in the recovered BBC BASIC listing. Original code is retained in the archive, not distributed here.

## Use

Open `games/clock/index.html` from the [games-web repository](https://github.com/bondandpollard/games-web), or [run Clock online](https://bondandpollard.github.io/games-web/games/clock/). No installation, network connection or dependencies are required for local use.

- **1 — Analogue:** a numbered clock face, with stepped hour, minute and second hands.
- **2 — Digital:** a green 24-hour display in an outlined frame, with two-digit minutes and seconds.
- **3 — Both:** analogue and digital displays of the same clock.
- **4 — Reset time:** enter hours 0–23, minutes and seconds 0–59. Select Set time or Cancel; Escape closes the editor.
- **Use local time:** an optional modern convenience which sets the clock from the device's local time. The simulated clock then continues independently.
- **Full screen:** display the clock without the page controls where supported. Press F or use the button; Escape exits browser full screen.

The simulated clock starts at zero and advances once per second. It wraps at midnight and continues while changing display modes or editing the time. It catches up after an inactive tab using elapsed monotonic browser time. It does not change the operating system clock or automatically adjust for daylight saving time.

## Original behaviour

The original uses BBC BASIC `TIME` in centiseconds. `PROCSET` derives seconds, minutes and an hour counter in twelve-minute increments. The digital display uses integer division of that counter, so hours are unpadded and range from 0 to 23. The analogue hour hand advances six degrees every twelve minutes, the minute hand six degrees each minute, and the second hand six degrees each second. These increments, display choices and time validation are preserved. The original tape motor prompts, CHAIN to the next tape program, and hardware-specific screen drawing are not reproduced. The SVG clock artwork and responsive layout are independently drawn, inspired by the original rather than pixel-exact emulation.

## Implementation and tests

- `js/clock-engine.js`: pure clock model, time validation, wrapping, formatting, hand angles and elapsed-time calculation.
- `js/clock.js`: display, controls and input binding.
- `css/clock.css`: responsive analogue/digital styling.

From the repository root with Node.js 18 or later:

```sh
node --test test/test_clock.js
node --test test/*.js
```

Automated tests cover time validation, formatting, hand positions, midnight rollover, mode changes, manual reset and delayed callbacks. Browser and device acceptance are separate from the engine tests.

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

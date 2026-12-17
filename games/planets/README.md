# Retro Planets

Independent browser tribute to **PLANETS**, Acorn Electron Introductory Cassette, credited to T.D. in the recovered `planets.bas` listing. Copyright (c) 2026 Bond & Pollard Ltd for the new implementation; original material retains its rights.

## Recovery limitations

The listing relocates 256 bytes from `PAGE+&500` to `&2F00` and calls that address after selecting MODE 2. It contains no recoverable orbital equations in the text. The original machine-code demonstration, appearance and behaviour cannot be established from this listing. This application is an original educational reconstruction, not a faithful translation or emulation. The title and inspiration are acknowledged; no original machine-code assets are copied.

## Use

Open `index.html`. Select circular or Keplerian orbits, playback speed, pause or reset, and choose a planet to inspect its properties. The inner view and full linear view preserve orbital distance ratios; the compressed view scales each orbit independently for readability. All views exaggerate planet sizes. Pluto can be shown or hidden and is correctly labelled a dwarf planet. Reset pauses at the illustrative initial state. Reduced-motion preferences start paused.

## Model

Rounded orbital periods, mean distances and eccentricities are from NASA's [Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). AU is approximated as 149.6 million km. Circular mode uses constant angular velocity; Keplerian mode solves E − e sin E = M and places the Sun at a focus. The model uses illustrative initial phases and apsidal orientations, ignores inclinations and mutual interactions, and is not a real-date ephemeris. The two-body model does not numerically integrate gravitational forces.

## Tests

From repository root: `node --test test/test_retro_planets.js`.

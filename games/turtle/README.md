# Retro Turtle

## Original program provenance

- Original listing title: **M-TEXTURT** (described as Model B version, optimised for space).
- Recovered BASIC filename: `turtle.bas`.
- Original programmer: Stephen Goudge, October 1982 (listing lines 10–30).
- Collection: Acorn Electron Introductory Cassette, preserved by Ian Bond. The recovered listing identifies itself as a Model B version; the exact cassette variant has not been independently verified.

Independent browser implementation; no original listing or bitmap definitions are redistributed. The original copyright remains with its rights holder.

## Operation

Open `index.html`. Use immediate commands, quick controls or write a program (one command per line). Choose a sample, then Run program. The 30 × 20 character world starts at (1,1), facing north, pen down with `*` paint. FD paints the departing cell, JP does not paint, DR draws to a coordinate without changing heading. Turns are multiples of 45 degrees. Full original procedure names and short aliases are supported, including `PROCFD(5)`, `PROCCHANGEPAINT("#")`, `FNHEADING` and `FNAHEAD`. Query commands return text.

Browser adaptations: bounded nested `REPEAT n`/`ENDREPEAT`, examples, pointer controls, ASCII paint, and human-readable errors. Not a BBC BASIC interpreter; arbitrary BASIC expressions, variables and loops are not supported. DRAWTO uses explicit rounded interpolation, fixes the original zero-length division ordering, and rejects off-grid endpoints before drawing. A forward move beyond the edge stops at the last valid cell. Errors stop the current program, preserving its drawing. The original uses custom character glyphs; this version uses independent canvas artwork.

## Tests

Run `node --test test/test_retro_turtle.js` from the repository root. The pure engine is separate from browser rendering and interaction.

New code and graphics © 2026 Bond & Pollard Ltd, MIT Licence (see ../../LICENSE).

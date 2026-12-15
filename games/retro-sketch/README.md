# Retro Sketch

Independent browser implementation inspired by **SKETCH**, Acorn Electron Introductory Cassette, by **T.D.** Recovered listing: `sketch.bas` (lines 10–30). Original source is not redistributed here.

Open `index.html`. Arrow keys move the crosshair; 1–7 select red, green, yellow, blue, magenta, cyan and white; 0 erases; 8 moves without drawing. D draws lines, F fills horizontally, C clears. Drag with a mouse or finger, or hold the direction buttons. Undo (U), Plot here and PNG export are browser additions. Nothing is sent to a server.

## Restoration notes

The original MODE 2 window bounds (lines 100, 280–310 and 830) give 158 × 212 drawable pixels, with 8 logical horizontal units and 4 vertical units per pixel. The initial cursor corresponds to BASIC X=600, Y=512. The aspect ratio approximates the Electron's horizontally stretched pixels. Keyboard movement gives horizontal motion priority in Draw mode (line 300), but Fill permits diagonal movement. A separate crosshair overlay never modifies the stored bitmap.

The original uses PLOT 5 for drawing, 4 for moving, 77 for horizontal filling and 76 for moving in fill mode (lines 320–360; BBC BASIC Boolean true is −1). Fill paints a horizontal run of background pixels up to boundaries, **not a two-dimensional flood fill**. Erase-fill samples the colour beneath the cursor, as in line 330. The browser intentionally uses black as the normal fill background rather than retaining the sampled GCOL background after erase; Clear always restores black. Keyboard timing is approximate. Selection alone does not paint; move or select Plot here to apply the tool. Mouse gestures interpolate pixels and begin at the clicked location rather than drawing from the previous cursor. PNG export uses nearest-neighbour scaling to retain the pixel aspect ratio; the crosshair is excluded. Undo retains up to 64 actions, and work is session-only unless exported. Not compared pixel-for-pixel with an emulator.

Reference: [Acorn Electron User Guide, chapter 20](https://www.acornelectron.co.uk/ugs/electron/acorn_computers/ug-english/chapter020_eng.html), PLOT codes.

## Tests

Run `node --test test/test_retro_sketch.js` or `node --test test/*.js` from the repository root. No dependencies.

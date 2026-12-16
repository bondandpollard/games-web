# Retro Stereogram Studio

Create single-image stereograms in the browser and export them as printable posters or image files.

## Features

- Hidden depth shapes: disc, sphere, cube, pyramid and cylinder.
- Hidden text mode with **text only** or **text on lozenge**.
- Text relief options: **raised** or **recessed** letters inside the lozenge.
- Deterministic pattern generation using a numeric seed.
- Random dots, textured stripes and geometric mosaic backgrounds.
- Poster export at 300 dpi for A4, A3 and square formats.
- Optional alignment dots in the preview and poster.
- Local-only browser implementation with no external services.

## Why the lozenge option exists

Free-floating stereogram text can be hard to fuse because your eyes must resolve the overall 3D area and the letter shapes at the same time. The **lozenge** gives the viewer a large, simple 3D carrier shape first, so the letters are easier to distinguish once the capsule has fused.

## Easy text settings

The **Easy text settings** button now selects:

- Text on lozenge
- Raised letters
- Size 85
- Depth 12
- Repeat spacing 90
- Pattern grain 2
- Random dots
- Monochrome palette

Try **HI**, **IAN** or **RETRO** first.

## Files in this update

- `games/retro-stereogram-studio/index.html`
- `games/retro-stereogram-studio/js/stereo-engine.js`
- `games/retro-stereogram-studio/js/stereo.js`
- `games/retro-stereogram-studio/README.md`
- `test/test_retro_stereogram_studio.js`

## Testing

Run the regression tests from the repository root:

```bash
node --test test/*.js
```

This update adds coverage for the lozenge carrier, raised/recessed text depths and carrier/relief option validation.

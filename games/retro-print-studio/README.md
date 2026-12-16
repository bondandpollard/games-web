# Retro Print Studio

Original 2026 browser application by Ian Bond / Bond & Pollard Ltd, inspired by the character portraits printed on line printers and dot-matrix printers in the early home-computer era. This is not an Acorn cassette restoration.

## Use

Open `index.html` in a modern browser. A NASA example photograph is included. Open your own JPEG, PNG, WebP or other supported image, adjust the character detail, brightness and contrast, and choose the print style, paper and ribbon. Optional Floyd–Steinberg dithering distributes quantisation error across nearby cells. Invert tones for a negative. Choose a paper size and optionally apply a print preset: Classic fanfold, Fine character portrait, Gallery poster or Blue ribbon print. Presets adjust character conversion and stationery without changing the photo, print size or caption. Edit an optional title and subtitle, choose above/below the artwork and retro bitmap or monospace lettering. Bitmap text uses uppercase and substitutes unsupported glyphs with `?`. Save a 300-dpi PNG or the actual text grid. Block shading includes a Unicode block character; other sets produce ASCII. All processing happens locally, without uploading or storing your photos. Animated images use the browser-decoded frame. Image files are limited to 30 MB; very tall images are limited to 400 rows.

## Saving on mobile

Select **Save print PNG** to prepare the full-resolution image and request a download. A persistent **Download PNG** link remains available if the automatic download is blocked. **Open PNG** opens the full-resolution image separately, where your browser may offer Save image. **Share PNG** appears only when the browser supports sharing PNG files through the native share sheet. Check the browser’s Downloads list or the device’s Files app; a download may not appear in Gallery immediately. If you opened the app inside a social-media app, try opening it in your regular browser. All options use the same 300-dpi PNG; the destination is controlled by the browser or share target. The links refer to the last generated PNG; select Save print PNG again after changing your design.

## Algorithm

The browser resamples the photo to a rectangular character grid, accounting for the 6 × 9 bitmap cell aspect ratio. Alpha is composited onto white. Weighted RGB luminance is adjusted for contrast and brightness, then matched to the number of inked pixels in a built-in 5 × 7 character alphabet. Error diffusion is optional. Dot-matrix mode renders individual simulated pin marks; solid mode renders bitmap glyphs. Fanfold paper has green bands, dashed perforations and simulated tractor holes. The preview and print use the same layout and character data. The text export is independent of the decorative paper and caption. The original bitmap alphabet and PNG density helper are reused from Retro Patterns, copied locally to keep the app self-contained.

A4/A3 portrait and landscape and 30 cm square PNGs include a 300 dpi pHYs chunk. Physical printer margins and driver scaling may affect the final printed size. The printer effect is a visual simulation, not an emulation of a specific printer. Character density is relative to the chosen alphabet, so the darkest areas may not be solid black.

## Sample photo and licence

`js/sample.js` (embedded JPEG): NASA photograph of Eileen Collins, re-encoded from scikit-image's public-domain `astronaut` sample (source: https://flic.kr/p/r9qvLn ; scikit-image documentation https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut). NASA photo is public domain; application source is MIT under the repository licence. Use photographs you have the right to reproduce.

## Tests

From the repository root: `node --test test/test_retro_print_studio.js`. Run all regression tests with `node --test test/*.js`.

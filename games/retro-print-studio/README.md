# Retro Print Studio

Original 2026 browser application by Ian Bond / Bond & Pollard Ltd, inspired by the character portraits printed on line printers and dot-matrix printers in the early home-computer era. This is not an Acorn cassette restoration.

## Use

Open `index.html` in a modern browser. A NASA example photograph is included. Open your own JPEG, PNG, WebP or other supported image, adjust the character detail, brightness and contrast, and choose the print style, paper and ribbon. Optional Floyd–Steinberg dithering distributes quantisation error across nearby cells. Invert tones for a negative. Choose a paper size and optionally apply a print preset: Classic fanfold, Fine character portrait, Gallery poster or Blue ribbon print. Presets adjust character conversion and stationery without changing the photo, print size or caption. Edit an optional title and subtitle, choose above/below the artwork and retro bitmap or monospace lettering. Bitmap text uses uppercase and substitutes unsupported glyphs with `?`. Save a 300-dpi PNG or the actual text grid. Block shading includes a Unicode block character; other sets produce ASCII. All processing happens locally, without uploading or storing your photos. Animated images use the browser-decoded frame. Image files are limited to 30 MB; very tall images are limited to 400 rows.

## Classic continuous stationery

Choose **Classic 80** (80 columns × 66 lines on 9½ × 11 inch paper) or **Classic 132** (132 × 66 on 14⅞ × 11 inch paper). Both presets select single-line green-bar paper and black dot-matrix ribbon, and the corresponding paper size can also be selected independently. The PNG is rendered at 300 dpi with a fixed 10 characters per inch and 6 lines per inch. The full page measures 2850 × 3300 or 4463 × 3300 pixels respectively. These are representative paper sizes; actual stationery and printer margins vary. Select an A4/A3/square format to return to the variable-grid poster layout.

The photo is fitted proportionally inside the fixed grid with blank padding, not stretched or cropped. Optional title and subtitle occupy character rows in the same grid and use the bitmap alphabet. Caption typography and detail controls are locked in fixed-grid mode; other character and paper settings remain adjustable. The text export preserves all 66 rows, including trailing spaces, uses CRLF between lines and optionally appends a form feed (ASCII 12). The form feed is off by default because some printers automatically advance after 66 lines. There is no automatic multi-page pagination: each image creates one page. For actual vintage hardware, select an ASCII character set (not Unicode block shading), configure 10 CPI / 6 LPI and check the printer's paper width, margins and page-eject settings. The PNG's exact physical dimensions depend on the print driver's scaling and margins; use actual-size printing where supported.

## Green-bar ruling

The Paper selector offers **Green-bar fanfold — single line** and **Green-bar fanfold — three lines**, as well as cream and white paper. Classic fanfold, Blue ribbon print, Classic 80 and Classic 132 use single-line ruling by default. The three-line option retains the earlier appearance. In fixed 66-line formats, each green or white band is ⅙ inch (50 pixels at 300 dpi) or ½ inch (150 pixels), respectively. Both styles keep the same tractor-feed holes and perforations. In variable-grid poster formats the bands follow the artwork's scaled character rows. Ruling is purely decorative and does not alter the character grid or text export.

## Saving on mobile

Select **Save print PNG** to prepare the full-resolution image and request a download. A persistent **Download PNG** link remains available if the automatic download is blocked. **Open PNG** opens the full-resolution image separately, where your browser may offer Save image. **Share PNG** appears only when the browser supports sharing PNG files through the native share sheet. Check the browser’s Downloads list or the device’s Files app; a download may not appear in Gallery immediately. If you opened the app inside a social-media app, try opening it in your regular browser. All options use the same 300-dpi PNG; the destination is controlled by the browser or share target. The links refer to the last generated PNG; select Save print PNG again after changing your design.

## Algorithm

The browser resamples the photo to a rectangular character grid, accounting for the 6 × 9 bitmap cell aspect ratio. Alpha is composited onto white. Weighted RGB luminance is adjusted for contrast and brightness, then matched to the number of inked pixels in a built-in 5 × 7 character alphabet. Error diffusion is optional. Dot-matrix mode renders individual simulated pin marks; solid mode renders bitmap glyphs. Fanfold paper has green bands, dashed perforations and simulated tractor holes. The preview and print use the same layout and character data. The text export is independent of the decorative paper and caption. The original bitmap alphabet and PNG density helper are reused from Retro Patterns, copied locally to keep the app self-contained.

A4/A3 portrait and landscape and 30 cm square PNGs include a 300 dpi pHYs chunk. Physical printer margins and driver scaling may affect the final printed size. The printer effect is a visual simulation, not an emulation of a specific printer. Character density is relative to the chosen alphabet, so the darkest areas may not be solid black.

## Sample photo and licence

`js/sample.js` (embedded JPEG): NASA photograph of Eileen Collins, re-encoded from scikit-image's public-domain `astronaut` sample (source: https://flic.kr/p/r9qvLn ; scikit-image documentation https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut). NASA photo is public domain; application source is MIT under the repository licence. Use photographs you have the right to reproduce.

## Tests

From the repository root: `node --test test/test_retro_print_studio.js`. Run all regression tests with `node --test test/*.js`.

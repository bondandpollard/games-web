# Retro Stereogram Studio

Original browser application by Ian Bond / Bond & Pollard Ltd, 2026. A single-image autostereogram generator inspired by the history of stereoscopic computer art; not a restoration of an Acorn program and not affiliated with any commercial stereogram publisher.

## Use

Open `index.html` in a modern browser or select Retro Stereogram Studio in the Retro Art Studio collection. Choose a practice disc, sphere, cube, pyramid, cylinder, hidden text or a flat practice pattern. Adjust size and position independently of repeat spacing, depth strength, grain, palette and pattern. The same seed and settings reproduce the same image. Select New pattern for a fresh seed. The hidden text uses a bold version of the built-in uppercase 5 × 7 alphabet (unsupported glyphs become `?`), with extra spacing between letters. Choose Text only or Text on lozenge, with raised or recessed letters on a flat carrier face. The carrier and bold text are fitted to the available space, keeping a background border. Start with a single large H, then HI or IAN; longer phrases have finer detail. Easy text settings selects lozenge, raised letters, size 85%, depth 28, spacing 100 px, grain 2 and monochrome random dots without replacing the word, position or poster settings. The raised letters have normalised depth 1.0 against a carrier at 0.46; recessed letters have depth 0.16 against a carrier at 0.78. The increased relative disparity is intended to improve relief legibility, but must be evaluated by human viewing. The depth-map disclosure reveals the hidden subject but is never exported.

To view, look through the image as though focusing on a point behind it. Let the two guide dots merge into three before focusing on the pattern. Use parallel (wall-eyed) viewing; crossed-eye viewing reverses the intended depth. Try the practice disc, moderate depth, smaller spacing and random dots first. A larger screen or printed copy may help. Some people cannot fuse these images. Stop if viewing causes discomfort.

## Poster and image export

The unadorned design is 960 × 600 pixels. Choose A4/A3 portrait or landscape or 30 cm square, paper colour, optional title/subtitle and alignment dots for the 300-dpi poster PNG. The poster uses nearest-neighbour scaling of the original design, preserving its proportions and pixel texture; higher print resolution does not add new hidden detail. The guide-dot separation is scaled with the image. Image PNG exports the original pattern without paper, captions or guide dots.

The download panel retains a genuine download link and an open-image link after encoding. Share PNG is offered if native file sharing is supported. If an embedded social-media browser blocks downloads, open the application in a regular browser. The links refer to the last prepared PNG; regenerate after changing settings.

## Implementation

`js/stereo-engine.js` is a deterministic, dependency-free engine. It generates a normalised depth map from geometric surfaces or bitmap text. For every scanline, nearer surfaces request a shorter horizontal disparity separation than distant surfaces. Candidates are processed in near-to-far separation buckets; approximate visibility checks reject occluded correspondences and one-to-one left/right links prevent inconsistent chains. Each accepted pair shares the same root colour. A seeded hash supplies the repeat texture; stripes and geometric patterns retain some random detail to assist matching. This is a discrete, approximate stereogram algorithm rather than a physically calibrated optical model. The original bitmap alphabet and PNG density helper are reused from Retro Print Studio, copied locally to keep this application independent.

`js/stereo.js` handles inputs, canvas rendering, depth preview and PNG downloads. No network service, accounts, AI or image uploads are required. The project source is MIT under the repository licence. Uploaded depth maps and multiple objects are intentionally out of scope for this first version.

## Tests

From the repository root:

```sh
node --test test/test_retro_stereogram_studio.js
node --test test/*.js
```

Automated tests cover geometry, depth ordering, occlusion checks, exact repeated-pixel constraints, deterministic texture, poster layout and PNG metadata. Human stereo perception and real-device viewing/printing require separate acceptance testing.

# Retro Patterns

An independent browser tribute to **PATTERNS**, by **T.D.**, on the Acorn Electron Introductory Cassette. Recovered BASIC listing: `intro-patterns.bas`. This is not an official release and does not include the original program or ROM.

## Use

Open `index.html` in a browser. Press two number keys in sequence, or choose two digits and Generate pattern. Zero represents ten, as in the original. The two digits control the spacing of the side and top fans respectively. Random pattern also chooses the digits. Choose a palette and pixel operation explicitly to reproduce a design. Replay animates the same lines; Save PNG exports the completed display with a 4:3 aspect ratio. No installation, network services or dependencies.

## Original behaviour

The recovered listing draws two sets of mirrored lines from the bottom corners of the 1280 × 1024 logical graphics coordinate space. Side fans advance in steps of four times the first spacing; the upper fans in steps of eight times the second. A four-colour palette begins at a random physical colour from 1 to 6 and wraps through those six colours. A random graphics action is chosen from replace, OR, XOR and invert (AND is excluded). The logical drawing colour cycles through 1–7 and is reduced to two bits for Mode 5; the top fan retains the last side-fan colour. The original sets the background to logical colour zero, so it need not be black. The browser uses a 160 × 256 indexed framebuffer and integer Bresenham rasterisation, displayed in a 4:3 area. Exact MOS endpoint and raster rounding have not been validated against an emulator. The opening example, explicit palette/action selection, replay animation and PNG export are modern additions. Random numbers are browser-generated, not the original BBC BASIC random sequence.

Graphics operation reference: [BBC BASIC manual](https://www.bbcbasic.co.uk/bbcwin/manual/bbcwin5.html).

## Tests

From the repository root: `node --test test/test_retro_patterns.js`.

New JavaScript, HTML and CSS: repository MIT licence. Original program attribution is retained; no claim of ownership of original Acorn software.

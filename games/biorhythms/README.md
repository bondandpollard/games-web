# Retro Biorhythms

An independent browser recreation of **BIORHYTHMS**, written by T.D. for the Acorn Electron Introductory Cassette. Recovered BASIC filename: `biorythms.bas` (as supplied). Original graphics mode: MODE 2; date-entry screens use MODE 4.

Open `index.html` directly in a modern browser, or launch from the arcade menu. No installation, network access, account or personal data storage is required.

## Original behaviour

Enter a birth date and a plot date. The original computes elapsed Gregorian calendar days and draws three sine curves with periods 23 (physical), 28 (emotional) and 33 (intellectual) days. All start at zero at birth. The original plot spans ten days before and ten after the chosen date (the BASIC loop's last sample is at x=992 of 1000). The original VDU palette mapping makes physical blue, emotional green and intellectual red.

## Browser version

- Preserves the original mathematical formula and default 20-day window, including negative offsets around birth.
- Adds 40- and 60-day views, previous/next day and Today controls, and numerical values at the plot date.
- Uses validated Gregorian calendar dates from 1900 through 9999 and UTC day arithmetic, avoiding daylight-saving errors. The original rejected years after 2020 and treated two-digit years as 1900s; the browser requires full dates and rejects invalid days and months.
- Curves are drawn using responsive SVG, with brighter shades of the original palette for readability, not pixel-for-pixel Electron graphics. The end of the 20-day plot is included exactly.
- An illustrative birth date is supplied initially; the plot date defaults to the local current date.

## Scientific context

Biorhythm theory was popular in the 1980s, but these cycles have no established scientific predictive validity. This application is a historical and mathematical visualisation, not a medical or performance assessment. The numerical values are sine function outputs only.

## Testing

From the repository root: `node --test test/test_retro_biorhythms.js` or `node --test test/*.js` for the full suite.

Original programmer credited above. New code and artwork © 2026 Bond & Pollard Ltd, under the repository MIT licence. No claim of affiliation or endorsement.

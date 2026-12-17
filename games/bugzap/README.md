# Retro Bug Zap

Independent browser tribute to **BUGZAP**, by **J.M. and B.B.**, from the Acorn Electron Introductory Cassette (recovered listing `bugzap.bas`). Not an official Acorn release. New JavaScript, pixel artwork and synthesized audio; the original program is not included.

## Play

Move with Z/X or arrow keys. Space fires; P or Escape pauses. The onscreen buttons support mouse and touch. The objective is to zap the single jumping bug before it lands or a bomb reaches your laser. Every shot lowers the bug by one character row; aim carefully. A bomb in your column is destroyed by the shot, without awarding points. A successful bug hit clears the bomb and spawns another bug.

## Original mechanics

- MODE 4 monochrome presentation with 39 playable character columns (0–38) and 32 rows. The laser remains at row 31.
- Random initial bug column 1–38; subsequent jumps use 0–38. Original initial automatic miss advances the bug to row 2 because the laser starts at column 0.
- Horizontal teleport interval starts at 120 centiseconds and reduces by 5 per bug zapped, to a minimum of 45 centiseconds.
- A shot advances the bug one row before testing the shot. A hit on the final row saves the player. A missed shot on row 31 ends the game.
- Internal score increases by the integer conversion of `bugY * 100 / D%`; displayed score is ten times that value. This implementation uses truncation toward zero, to be verified against an emulator.
- At most one bomb exists. Bomb spawn probability is 2/D% per update (matching the original random-number range); a bomb advances one row per update. A bomb reaching the laser row in its column ends play. A bomb elsewhere disappears on the next update.

## Modern adaptations and limitations

The original movement loop and bomb update depend on CPU execution speed. The browser uses an explicit 80 ms bomb update interval, keyboard repeat and animation timing. Sprite designs and sound effects are independent approximations, and high scores are session-only. The interface adds pause, touch controls, live scoring and restart. Emulator-based timing and exact BBC BASIC integer rounding equivalence have not been established. The original BASIC cassette handling is omitted.

## Tests

From the repository root: `node --test test/test_bugzap.js` or `node --test test/*.js`.

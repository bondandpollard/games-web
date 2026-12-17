# Retro Gomoku

Independent browser implementation inspired by **GOMOKU**, Acorn Electron Introductory Cassette, by **J.C. and L.H.** Recovered source: `gomoku.bas` (original listing, lines 10–30). The third-party listing is not redistributed here.

Open `index.html`. Choose whether you or the computer starts, then click/tap a square or use Z/X/:/ or arrows and Return. The first to make five or more counters in a line wins. Change board and counter colours, play another game, and retain match scores for the session.

## Classic computer opponent

The original 19 × 19 board stores 0 for empty, 1 for computer, 2 for player. Lines 230–280 initialise an 81-entry scoring table; lines 660–1080 scan eight directions, from the latest player and preceding computer positions, up to four cells away. Four neighbouring counters are encoded in base three (27, 9, 3, 1), and three on the opposite side (27, 9, 3). Ordered pattern rules adjust the lookup code and retain the highest stored value, with the original special reduction for one pattern. The last equally rated empty cell in bottom-to-top, left-to-right traversal wins the tie. The starting square is random in the original 10 × 10 central region. When the human starts, the original also scans the preselected computer position on the first reply.

The engine retains this incremental heuristic rather than recalculating the board or using minimax. Lines 950–960's literal modulo comparisons are unreachable (multiples of ten compared with 1 or 9); no guessed repair is applied. Out-of-board reads return zero. The original's asymmetric win flags and flashing routines are replaced with explicit contiguous-line detection for either side, including overlines; a full board is a draw. This avoids relying on a heuristic score as proof of a win. Timing, palette defaults and mouse/touch controls are browser adaptations. The implementation is not cycle-accurate and has not been compared against an emulator move-for-move.

## Tests

From repository root: `node --test test/test_retro_gomoku.js` or `node --test test/*.js`. No dependencies.

# Keyboard Tutor

An independently written browser tribute to **KEYBOARD**, from the 1983 Acorn Electron Introductory Cassette, credited to P.H. and B.B. in the recovered BASIC listing. The original lesson structure and key combinations informed this implementation; no original BASIC code, graphics or tape data are distributed here.

## Play

[Open Keyboard Tutor](https://bondandpollard.github.io/games-web/games/keyboard/), or open `games/keyboard/index.html` from a local copy of the Retro Arcade repository. No installation, build process, network connection or external libraries are required for local use.

## Lessons

| Part | CAPS LOCK | Exercise | Questions |
| --- | --- | --- | ---: |
| 1 | On | Unshifted keys | 10 |
| 2 | On | Shifted keys | 10 |
| 3 | On | Mixed shifted and unshifted keys | 10 |
| 4 | Off | Mixed shifted and unshifted keys | 10 |
| 5 | Off | CTRL symbols | 5 |
| 6 | Off | FUNC soft keys and BASIC keywords | 10 |

Each prompt asks for one character, cursor key, soft key or keyword. A hint illuminates the correct key and required modifiers after 2.5 seconds. The first recognised answer is scored, with feedback and elapsed time; the running average includes correct answers only. Continue with Space or the button, repeat a lesson, or select another from the menu. Escape ends the session. Questions are sampled by row and then key, with replacement, as in the original. The original cassette motor prompts, tape chaining and low-level OS calls are not reproduced.

## Controls

The on-screen keyboard follows the Electron row layout and can be clicked or tapped. A real keyboard uses physical key positions (`KeyboardEvent.code`), not the operating system's character mapping. The lesson controls the simulated CAPS LOCK state; SHIFT reverses letter case and selects upper punctuation legends. CTRL and FUNC are available as virtual toggle buttons; physical CTRL works with the mapped arrow/COPY combinations where the browser permits. F2 toggles FUNC, Insert represents COPY, and the key after semicolon represents the Electron colon key. FUNC and a letter or number produce the original mapped keyword or soft-key mnemonic; FUNC with comma, full stop or slash gives LOAD, SAVE or PRINT. Unsupported combinations are ignored. Real browser/OS shortcuts may take precedence; the virtual controls provide an alternative. On narrow screens, scroll the keyboard horizontally or rotate to landscape. The interface is a modern visual interpretation, not a pixel-exact MODE 4 emulation.

## Implementation and testing

- `js/keyboard-engine.js`: Electron key mapping, question pools, timing, scoring and feedback, independent of the DOM.
- `js/keyboard.js`: user interface, input and lesson navigation.
- `css/keyboard.css`: responsive Electron-inspired keyboard and Arcade styling.
- `../../test/test_keyboard.js`: deterministic Node.js regression tests.

From the Arcade root with Node.js 18 or later:

```sh
node --test test/test_keyboard.js
node --test test/*.js
```

Automated tests cover all six question pools, CAPS LOCK and SHIFT, control symbols, FUNC mapping, correct-only average time, hint timing, scoring, session completion and confusion feedback. All 12 new engine tests passed on 17 December 2026. Chromium smoke checks passed at 1280 × 900, 390 × 844 and 844 × 390, including keyboard input, incorrect answers, virtual modifiers, lesson completion and Escape, with no page errors or page-wide horizontal overflow. The browser harness injected the exact local HTML/CSS/JS because direct file navigation was blocked. Physical-device and Windows local-file acceptance, and the full Arcade suite after integration, remain to be verified.

MIT — Bond & Pollard Ltd, 2026 (new implementation only). See the [repository licence](../../LICENSE).

# Mutant Swarm

An independent retro arcade tribute inspired by **Mutant Invaders (1982), by John S. Sinclair, published by I.J.K. Software**. Sinclair identifies it as his first original game in his [2019 interview, CEO-MAG 351–352, page 4](https://www.oric.org/ftp/ceo/ceomag/specimen/Special_John_S_Sinclair.pdf#page=4). The [BBC Micro Games Archive](https://bbcmicro.co.uk/game.php?id=422) records version II and the publisher. The supplied BASIC listing carries the original 1982 I.J.K. copyright notice. Thank you to John for the inspiration.

New JavaScript, sprites and synthesized sound are independently authored. No original BASIC, tape images, graphics definitions or audio are included; this is not an official adaptation. The repository MIT licence applies to the new implementation only.

## Play

Open `index.html` in a modern browser or choose Mutant Swarm from the arcade menu. No libraries or installation required.

| Key | Action |
| --- | --- |
| Z / Left | Move left |
| X / Right | Move right |
| M / Up | Fire |
| Space | Hyperspace |
| P | Pause / resume |
| Enter | Start / restart |

Touch buttons also work. Sound can be disabled. The high score is stored locally where browser storage is available.

## Rules

Start with one active ship and three reserves. Five aliens descend independently on a character grid, drifting sideways and tending towards the player when near. The single energy beam locks movement until it disappears. Destroy vulnerable aliens for 10 points; hit the passing bonus ship for an extra life. Every 1,000 points grants an extra ship and adds another alien up to eight. Each 500-point interval alternates between normal and mutation waves. Red aliens are ordinarily immune; the outlined mutant is vulnerable in a mutation wave. Red aliens may leave hazards near the floor, which green aliens can clear. Hyperspace relocates the ship randomly. Losing a ship clears hazards and resets the formation; the game ends when all ships are lost.

The black, green, red and cyan pixel aesthetic, independently falling aliens, bonus craft and hyperspace are inspired by the original game. Timing, collision geometry, sprites, initial protection, mutation cues, and hyperspace cooldown are new design choices, not a cycle-accurate reconstruction. No emulator comparison has been performed.

## Implementation and tests

- `js/swarm-engine.js`: deterministic step function with injectable random source.
- `js/swarm.js`: canvas rendering, keyboard/pointer controls, sound and storage.
- `css/swarm.css`: responsive interface.
- `../../test/test_mutant_swarm.js`: Node.js regression tests.

Run `node --test test/*.js` from the arcade root. Manual play and audio acceptance remain outstanding.

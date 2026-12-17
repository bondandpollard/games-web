# Maze Solver

An independent browser tribute to `SOLVER` (M-TEXTURT, Model B version with mazes) by Stephen Goudge, October 1982, from the Acorn Electron Introductory Cassette. The recovered BASIC listing contains a turtle drawing environment, seven 30 × 20 example mazes and routines to follow the left or right wall until the finish is reached. This application concentrates on the maze-solving demonstration; the separate Turtle application covers drawing and programming.

## Use

Open `index.html` locally or [launch Maze Solver online](https://bondandpollard.github.io/games-web/games/maze-solver/). Choose one of seven example mazes, select Left wall hugging, Right wall hugging or Compare both, and use Run, Pause, Step and Reset. Adjust the speed between 1 and 100 steps per second. Full screen enlarges the demonstration. Changing the maze or algorithm resets the runs; hiding the browser tab pauses animation.

The board retains the original 30 × 20 coordinate grid, with (1, 1) at the bottom left. S marks the start and F the finish. Green and amber trails distinguish the left and right wall-following routes. The counters report steps, including revisits. The arrows indicate each turtle's heading.

## Algorithm

Starting facing north, try the chosen side, then straight ahead, then the opposite side, then a U-turn. Move one cell only if clear. The original BASIC routines use this same priority, with 90-degree turns. The original `TRY` procedure runs left first and then jumps to the start without resetting the heading before the right-hand trial; this implementation starts both runs facing north and can animate them simultaneously for a controlled comparison. A repeated (position, heading) state or isolated cell terminates the run rather than allowing an infinite loop. Wall following does not necessarily find the shortest path and can fail on other maze topologies.

The seven layouts are newly designed deterministic examples, not copies of the original BASIC DATA tables. The first is an open demonstration with a single wall; the remaining six are connected, seeded depth-first-generated mazes. Both rules reach the finish on all seven. The original source and graphics are not redistributed. All code and artwork are independently implemented in JavaScript and Canvas 2D; no libraries, server or network requests are required.

## Tests

From the `games-web` repository root with Node.js 18 or later:

```sh
node --test test/test_maze_solver.js
node --test test/*.js
```

The 18 new regression tests cover grid geometry, reproducibility, decision priority, dead ends, blocked and cyclic states, finish detection and both algorithms on every example. Automated checks do not establish visual fidelity or physical-device usability.

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

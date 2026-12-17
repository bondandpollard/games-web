# Greeter

An independent browser tribute to GREETER from the Acorn Electron Introductory Cassette, based on the supplied BBC BASIC listing (lines 10–440). The listing contains no author credit. This implementation does not redistribute the original source.

## Use

[Open Greeter online](https://bondandpollard.github.io/games-web/games/greeter/), or open `games/greeter/index.html` from a local copy of the Arcade repository. No dependencies, account or server are required. Enter a reply, a name and a greeting to remember. Introduce the same person again to retrieve the greeting. Reset memory clears the transcript and all names. Reloading the page also clears memory. No information is sent to a server or stored persistently.

## Original logic

The original checks for the substrings ILL, NOT and VERY WELL independently and in that order. More than one response can therefore appear; if no rule matches, a default reply is printed. The next stage asks for the person's name. Exact name matching recalls the stored remark; a new person can teach the program a greeting. The next conversation starts automatically. It is a rule-based demonstration rather than a language model or general AI.

The modern implementation accepts either letter case for mood keywords, retains exact case-sensitive name matching after trimming surrounding whitespace, rejects empty replies, and safely limits the table to twenty people. The original recursive greeting routine is replaced by a finite-state machine so repeated conversations cannot exhaust the call stack. The terminal-style appearance, memory counter, reset and optional fullscreen are new interface choices; not a pixel-exact emulation.

## Testing

From the repository root, with Node.js 18 or later:

```sh
node --test test/test_greeter.js
node --test test/*.js
```

MIT — Bond & Pollard Ltd, 2026 (new implementation only).

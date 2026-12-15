# Retro Piano

## Original program provenance

**Piano** — `piano.bas`, credited to G.V. Acorn Electron Introductory Cassette; recovered listing preserved by Ian Bond.

An independent tribute to **Piano**, Acorn Electron Introductory Cassette, credited in the original listing to **G.V.**, preserved by Ian Bond. Original web implementation, graphics and generated sound; no original source or music recordings included.

Open `index.html` in a modern browser. The first key press enables Web Audio. No installation or external dependencies.

## Play

The original 17-note keyboard is mapped to `Z S X C F V G B N J M K , L . / :` in ascending semitone order. The C key is middle C at octave setting 2. The semicolon key is also accepted for the last sharp. Use the up/down arrows to select one of four octave settings. Mouse and multitouch are supported. P enables notation; O disables it. Clear stave resets the scrolling note display.

Electron mode is monophonic with last-note priority and a square wave. Modern mode permits chords and offers additive piano synthesis, sine, square, triangle and sawtooth waveforms. Volume is adjustable. The pitches use equal temperament; this is not a cycle-accurate emulation of the original sound hardware. The notation shows pitch and sharps with ledger lines, but does not encode rhythm or formal measures.

Record, Stop and Playback capture and replay the sounding notes of your own performance in the current session. No preloaded songs or copyrighted melodies are included. The recording is not saved after reload.

## Design

`js/piano-engine.js` contains pitch calculation, key layout, held-note priority and recording state. `js/piano.js` implements Web Audio synthesis, input, notation and playback. The original BASIC's cooperative scheduling is not required in the browser. The code uses fresh implementations rather than the original program or character definitions.

Run tests from the arcade root: `node --test test/test_retro_piano.js`.

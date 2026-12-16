# spotdiff2-20261216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Ktktkte/spotdiff2-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Ktktkte/spotdiff2-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

## The Glasshouse at Dusk — Spot the Difference

A complete, original spot-the-difference game set inside a botanical glasshouse.
Two near-identical hand-painted (procedural Canvas 2D) panels sit side by side;
find every difference hiding in the ferns, orchids, lanterns, fountain, koi pond
and one very sleepy cat. No images, no fonts, no network — every leaf, glow and
ripple is drawn by code, and every sound is a WebAudio oscillator.

### Three rooms, three times of day

- **Fern Hall** — morning gold through the dome, 8 differences.
- **Orchid Dome** — violet-and-ember dusk, 8 differences.
- **Cactus Night Wing** — indigo night, moonlight and fireflies, 9 differences.

Differences are woven into the scene: a lantern changes colour, the wall clock
tells another time, a butterfly vanishes, the cat's tail curls the other way,
a lily flower closes, a watering can goes missing…

### Modes

- **Relaxed** — no clock pressure, mistakes only cost points.
- **Timed** — 150 seconds on the clock; wrong clicks burn 5 seconds.
- **Challenge** — three hearts; three mistakes end the room.

Hints pulse a ring around one unfound difference (limited, −150 points).
Found markers ring both panels at once, with score, streak, progress pips and a
big "differences left" counter always on screen.

### Controls

- Mouse: click either panel to mark a difference; click HUD pills/buttons.
- Keyboard: arrows / WASD move the magnifier cursor, Enter / Space marks,
  H = hint, P = pause, R = restart room, 1 / 2 / 3 = choose room, M = mute.

## Run it

Play in a desktop browser (offline, static files only):

```sh
node serve.ts            # then open http://localhost:8080
```

Or open `game/index.html` directly in Chrome.

Build the make.fun hand-in (copies `game/` + `screenshots/` and writes
`dossier.json`; outside the grader, point `MAKEFUN_OUTPUT_DIR` somewhere):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node 22+. No dependencies, no install step.

<sub>Entered on [make.fun](https://make.fun/?ref=md2m7pb0&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>

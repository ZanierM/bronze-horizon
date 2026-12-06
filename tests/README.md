# Tests

Browser playtests and a balance simulator, driven by Playwright and Chromium.

## Setup
```
npm install -g playwright        # once; then: npx playwright install chromium
python3 -m http.server 8123      # from the repo root, left running
```
Run each test with `NODE_PATH=$(npm root -g) node tests/<name>.js`, or all of them with `tests/run-all.sh`.
Set `GAME_URL` to test somewhere other than `http://localhost:8123/index.html`.
Screenshots go to `tests/shots/` (not committed).

## What each test covers
| Test | Checks |
|---|---|
| `chapter1-route.js A` | Plays all of Chapter I from a new game: talk, walk, every battle, the ending card. |
| `chapters2-3-route.js` | Plays Chapters II and III to the end card on desktop, and reports unit sizes and off-screen units. |
| `chapter3-end.js` | The Chapter III ending. |
| `old-saves.js` | Saves from older versions still load and continue. |
| `defeat-retry.js` | Losing offers Retry and Step back, and both work. |
| `battles-unaided.js` | Plays the Chapter II and III battles without cheats, following the in-game tips. Every fight should be won. |
| `battle-layout.js` | Screenshots three battles on desktop and iPhone 13, and reports panel and unit positions. |
| `panel-height.js` | The turn panel doesn't jump in height between turns or when Skill is opened. |
| `visual-sweep.js` | Screenshots every area and battle on tablet and phone, for a contact sheet. |
| `sim.js [runs]` | Balance simulator (below). |

Each test prints `errors [...]` at the end: anything in it is a page error and a failure.

## Balance simulator
`sim.js` plays every battle with fixed strategies, plus a random strategy many times, with animations
and waits sped up. For each it prints the win rate, average rounds and HP left (as a share of the party's maximum),
and writes `tests/sim-results.json`. Use `ONLY=Wolf` to run only the fights whose name contains "Wolf".

Strategies: `attack` (only Attack), `skill-first` (Skill whenever ready), `skill-guard` (Skill when ready,
otherwise Guard), `gimmick` (uses the fight's special action at the right moment, Cover when Mara is
threatened, otherwise skill-first), `random`.

Targets to aim for when tuning:
- Early fights (Milljaw, hounds): `attack` wins.
- Set-piece fights (Thorn Wolf, Sentinel, Harrow): `attack` loses or barely wins, and `gimmick` wins comfortably.
- No single strategy wins every fight with most HP left.

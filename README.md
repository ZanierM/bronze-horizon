# The Bronze Horizon

A turn-based pixel-art adventure that runs in the browser. You walk freely through each scene, every fight is
turn-based, and each enemy announces its next move so you can plan the answer.

**What's playable:** the Prologue (three parts in the Vale of Aster, ending at Captain Harrow's toll gate) and
Act I's first two regions: Saltmere Coast (five areas, ending with Brine's boat leaving for the Drowned Station) and
the Drowned Station (five areas and two tides, ending with the boat heading east along the causeway). Desktop,
phone and tablet, with touch or keyboard. Progress saves automatically in the browser.

## Play it locally

It's a static page with no build step. Serve the folder and open it:

```bash
python3 -m http.server 8123
```

Then open <http://localhost:8123/>. The tests expect the game at this address.

**Controls:** arrow keys or WASD to walk, E to act, and Enter or Space to choose in menus and battles. On touch screens, tap where to go or drag to
steer, and tap the buttons in the panel.

**Menu** (under the Quest button): skills, the party and techniques, the world map, the battle speed (Normal or Fast,
which plays battles at double speed) and the sound.

## How the code is laid out

| File | What it holds |
|---|---|
| `index.html` | The page itself: links the stylesheets and scripts. |
| `game.css`, `illustrated.css` | Layout and look. `illustrated.css` is the newer illustrated UI and its phone fixes. |
| `game.js` | Core game: state and saves, scenes, walking, dialogue, camp, the Prologue's story. |
| `battle.js` | The one battle engine every fight runs on, plus the Grain Road and East Gate fights. |
| `vale.js` | The Vale of Aster's areas and fights (Prologue Part I). |
| `world.js` | The world map and the rumours that fill it in. |
| `saltmere.js` | Act I: Saltmere Coast's areas, heroes, fights and story flags. |
| `drowned.js` | Act I: the Drowned Station's areas, tide, people, side quests, fights and ending. Loads last and boots the game. |
| `assets/` | Art (WebP/PNG) and the Spectral font with its licence (`assets/fonts/`). |
| `tools/` | Python scripts used to paint, pack and restyle some of the sprites. |
| `tests/` | Playwright playtests and a balance simulator. See `tests/README.md`. |

When you change a stylesheet or script, bump the `?v=` on every link in `index.html` so browsers never mix old and
new files.

## Docs

- [`DESIGN.md`](DESIGN.md): the story, heroes, combat rules and what's planned.
- [`docs/ART-STYLE.md`](docs/ART-STYLE.md): rules for new art so it matches.
- [`docs/locations/01-saltmere.md`](docs/locations/01-saltmere.md): the Saltmere Coast region brief.
- [`docs/locations/02-drowned-station.md`](docs/locations/02-drowned-station.md): the Drowned Station region brief, with notes on where the build differs.
- [`docs/locations/03-concord.md`](docs/locations/03-concord.md): the proposed brief for Concord, Act I's finale, and the levelling plan.
- [`docs/PLAYTEST.md`](docs/PLAYTEST.md): how to run a playtest with real players.
- [`PHONE-CHECKS.md`](PHONE-CHECKS.md): what to check on a real phone after a big change.
- [`tests/README.md`](tests/README.md): the automated tests.

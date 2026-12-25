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
| `chapters2-3-route.js` | Plays Chapters II and III to the end card on desktop, pressing Continue on each victory card, and reports unit sizes and off-screen units. Fails unless it reaches every checkpoint (the warden, the Sentinel, the Grain Road choice, Harrow, the end of Part III), and fails if it stops making story progress (`SKIP_VICTORY=1` shows a run stuck on the warden's victory card failing). |
| `chapter3-end.js` | The Chapter III ending. |
| `old-saves.js` | Saves from older versions still load and continue. |
| `defeat-retry.js` | Losing offers Retry and Step back, and both work. |
| `battles-unaided.js` | Plays the Chapter II and III battles without cheats, following the in-game tips. Every fight should be won. |
| `battle-layout.js` | Screenshots three battles on desktop and iPhone 13, and reports panel and unit positions. |
| `panel-height.js` | The turn panel doesn't jump in height between turns or when Skill is opened. |
| `visual-sweep.js` | Screenshots every area and battle on tablet and phone, for a contact sheet. |
| `saltmere-route.js [desk\|ip13L\|ip13] [grain\|family]` | Plays Act I's Saltmere Coast from the end of the Prologue to Brine's boat leaving, with every side quest. The suite runs it on desktop and on a landscape iPhone. |
| `saltmere-layout.js [device,...]` | Every Saltmere battle on desktop, iPhone 13 (both ways round) and iPhone SE landscape: heroes not crowded or off screen, feet above the cards, labels off the health plates, every command fits its button. Checks the first turn, the Skill menu, the target screen and Quell's hook turn. |
| `prologue-layout.js [device,...] [fight,...]` | The same layout checks for every Prologue fight, from the Milljaw to the mastery spar, at the first turn, the Skill menu and the target screen. |
| `saltmere-unaided.js [device]` | Plays every Saltmere battle on a landscape iPhone with no cheats, clicking the real buttons and following the tips. Every fight should be won. |
| `field-menu.js` | The Menu button: what it offers at each point in the story (Skills, Party, Techniques, Map, Battle speed, Sound), that each screen returns to it, and that Fast battle speed halves waits in battle only. |
| `progression.js` | Levels 1–8 from XP and 9–12 from Act II's big wins, health holding at level 3, every hero's six skills (five learnable, tier gates), learning from the Menu, the victory card (XP, level bar, waits for Continue, no XP on a rematch), XP for older saves, and a save from before update 36: level, skills and refunds, and the one-time notice. |
| `skills-gear.js` | Every skill and every piece of gear does what its text says: single commands in a bare two-foe fight, with the upgrade and without. Fails if a new skill or piece has no check. |
| `break-bar.js` | The break bar: what fills a notch and what doesn't, what a break does, and in every kind of fight that a break on either side's turn stops all enemy moves, lasts as long as it should and doesn't leave the fight's own trick stuck. |
| `guidance.js` | Help for new players: talk markers over people (and gone after talking), a wider tap area on touch, the bench tip visible on a landscape phone, new commands glowing until used, damage-number tags, and the title's next step. |
| `battle-readability.js [fights]` | Battle readability on phones, landscape (568×320, 750×342, 844×390) and portrait (320×568, 390×664), for every fight from the Milljaw to the Tide Engine and in every state (first turn and its tip, intent folded and open, Skill, target, Tag, Quell's hook and whistle). Fails if the command bar or the open intent covers a foe, its warning or its health plate; if a label (with an inline ▶ cursor) doesn't fit its button, a button is under 44×44 or outside the bar; if a party card is cut off; or if the short intent line runs past two lines. `GAME_URL` runs it against another build. |
| `quick-attacks.js` | One press for a routine attack: Attack strikes the lone Milljaw at once (touch, keyboard, fast speed); the Briar Hounds keep the target screen with its preview, ◀ ▶ and Back; the submerged eel still asks first and warns that it bites back. |
| `local-guidance.js` | The Quest panel and the title's Continue line point the way from where the party stands: after the Milljaw (East Cart Road, and back in Aster), around the mill sluice, after the Salt Flats back gate opens, at the harbour, after Quell, and on saves from older builds. |
| `counters.js` | Counters and outcomes: the horse's label and the hound going for her warn that she bolts on the next snap, and the victory card says whether she was saved or lost; at Quell's hook the short line names the counter the party still has, his label shows it once set ("Brine ready", "Rowan covering"), and his turn says whether it worked. |
| `levelup-shortcut.js` | The level-up card after the Briar Hounds offers a skill to learn now, View opens Skills on it, and closing returns to the card with the next hero's; Continue without spending keeps the choice for later; a reload while the card is up pays nothing twice. |
| `panel-anchor.js` | The battle panel holds its place through a whole round (commands, target, action, enemy turn, next commands): its left, right and bottom edges don't move, on desktop, iPad and iPhone 13 in landscape and portrait, in the Milljaw, the Briar Hounds and the toll cutters. |
| `recruits.js` | Pell and Wenna join in a scene and the join message names their role; their first fight opens with their move (from the bench) and says how to use it again, once only; Brine drags the eel into the open as it resurfaces after its first dive, once; after Quell she joins saying what her line does. |
| `keepsakes.js` | Each Saltmere side quest (Nessa's order, Ossin's fevers, Linn's sign, the store via Pell or Wenna) and each Drowned Station one (the damp lung, the voice in the pipes, the stores) ends naming its keepsake; Menu › Keepsakes lists them with hints for the rest, older saves included; and the battle effects work (the net catches one knockout a fight, willow bark +6 to Mend, the gull +3 on each hero's first hit, the bell restores half). |
| `drowned-route.js [desk\|ip13L\|ip13] [grain\|family] [silence\|answer]` | Plays the Drowned Station from Saltmere's ending card to Brine's boat heading east, with every side quest, both tides and the bell choice. Fails unless it reaches every checkpoint: the arrival, Ione, the drained hall, the ledger with the Cantor and Wren's fourth mark, the engine, and the bell choice with the departure. The suite runs it on desktop (grain first, silence) and on a landscape iPhone (family first, answer). |
| `drowned-fights.js` | Each station fight teaches its one thing and the answer works: tagging a latched hero out shakes the lamprey off; one sentry sleeps while the other wakes; the flare marks a hero for +8 and Ilyan's Gust or dropping its diver puts it out; the engine's Intake soaks the two nearest heroes, Mara drains it, Gust vents the Pressure, Brine's harpoon jams it, Dace down halves the Discharge, the governor breaks to Mara's skill, and the fed garrison sends two divers. |
| `concord-route.js [grain family]` | Opens a completed station save, plays all six encounters via the battle commands, resolves every side quest and checks the saved ending. Checkpoint navigation is accelerated. |
| `concord-layout.js` | Checks the five floor bands and six battle formations on four viewport sizes, including the Gate Bell with both extra wardens. |
| `sim.js` | Balance simulator (below). |

Each test prints `errors [...]` at the end: anything in it is a page error and a failure.

## Balance simulator
`node tests/sim.js` plays all 33 battles in about 30 seconds and shows how much HP the party has left. It presses the
same buttons a player would, with drawing and waits switched off, and writes `tests/sim-results.json`.

- **Two parties:** `ready` (a cheap three-piece kit and every skill the level allows) and `bare` (no gear or skills),
  both at the XP or level the story gives by then.
- **Three ways to play:** `attack` (only Attack), `skills` (a skill whenever one is ready, otherwise Attack) and
  `answer` (reads what each enemy shows and responds: Guard, Cover, Gust, Tag and so on, as `decide` spells out).
- **Reading a result:** `69% r9 -1` is a win in round 9 with 69% of the starting heroes' HP left and one hero down
  along the way. Someone stepping in from the bench doesn't hide a fallen hero.

Targets for the `ready` party (`TARGET` in the file). A `bare` party that answers must win every fight.

| Fights | Attack alone leaves | Answering leaves |
|---|---|---|
| Gentle (the mill lane) | 40–100% | 80–100% |
| Regular | 66% at most | 60–100% |
| Bosses | loses | 40–95% |

A boss should also punish using skills the moment they're ready: that may leave 70% at most.

If a fight can be won without its trick, change what the trick does before adding HP.

Options, as environment variables:
- `ONLY='crab|Quell'` runs the fights whose name matches the pattern.
- `CHECK=1` exits with an error when a target is missed.
- `PARTIES=1` plays every legal opening four, with Pell and with Wenna, answering (about a minute and a half).
- `TRACE='ready answer'` prints that party's fight round by round. With `PARTIES=1`, any value traces them all.

## Roads

Run `node tests/roads.js` for landscape and `PORTRAIT=1 node tests/roads.js` for portrait. These checks seed a damaged party, verify the backup, climb and reload on the upper walk, retry the shutters, check the service gate and both directions of travel, collect the herbs, hear both postgame reports and use both village signs. Screenshots go to `tests/shots/`.

## Shared Work

Run `node tests/hearth.js` with Wenna in landscape, then `PORTRAIT=1 node tests/hearth.js` with Pell, touch input and reduced motion. Each test opens all five sites, backs out, builds, checks the second conversation, changes the setup, and verifies XP, pair flags and the journal after a reload. The seeds exercise both tides and both Concord shifts.

## Fast travel and save backup

Run `node tests/travel-backup.js`. It travels between all seven regions, checks that closed roads and camp maps offer no travel, restores a save from a file and from a code, tries bad codes, and measures the title screen's download.

## Glasswind

Glasswind browser checks use the same server as the other field tests. Run `node tests/glasswind.js` for both fights, Tandem, eight story combinations and reload. Run `node tests/glasswind-routes.js` for Kettle Post, the repair, both paths, the shortcut and the district map.

Run `node tests/travel-life.js` to check field animation in six locations, walking interruption, reduced motion and atmosphere refresh.

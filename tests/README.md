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
| `progression.js` | Party levels 1–6, health holding at level 3, every hero's tree (all but one node learnable, tier gates), a skill changing battle damage, learning from the Menu, the victory card (XP, level bar, waits for Continue, no XP on a rematch) and XP for older saves. |
| `guidance.js` | Help for new players: talk markers over people (and gone after talking), a wider tap area on touch, the bench tip visible on a landscape phone, new commands glowing until used, damage-number tags, and the title's next step. |
| `battle-readability.js [fights]` | Battle readability on phones, landscape (568×320, 750×342, 844×390) and portrait (320×568, 390×664), for every fight from the Milljaw to the Tide Engine and in every state (first turn and its tip, intent folded and open, Skill, target, Tag, Quell's hook and whistle). Fails if the command bar or the open intent covers a foe, its warning or its health plate; if a label (with an inline ▶ cursor) doesn't fit its button, a button is under 44×44 or outside the bar; if a party card is cut off; or if the short intent line runs past two lines. `GAME_URL` runs it against another build. |
| `quick-attacks.js` | One press for a routine attack: Attack strikes the lone Milljaw at once (touch, keyboard, fast speed); the Briar Hounds keep the target screen with its preview, ◀ ▶ and Back; the submerged eel still asks first and warns that it bites back. |
| `local-guidance.js` | The Quest panel and the title's Continue line point the way from where the party stands: after the Milljaw (East Cart Road, and back in Aster), around the mill sluice, after the Salt Flats back gate opens, at the harbour, after Quell, and on saves from older builds. |
| `counters.js` | Counters and outcomes: the horse's label and the hound going for her warn that she bolts on the next snap, and the victory card says whether she was saved or lost; at Quell's hook the short line names the counter the party still has, his label shows it once set ("Brine ready", "Rowan covering"), and his turn says whether it worked. |
| `levelup-shortcut.js` | The level-up card after the Briar Hounds offers Spend skill points with a skill to learn now and the next one; Skills returns to the card; Continue without spending keeps the points; a reload while the card is up pays nothing twice. |
| `panel-anchor.js` | The battle panel holds its place through a whole round (commands, target, action, enemy turn, next commands): its left, right and bottom edges don't move, on desktop, iPad and iPhone 13 in landscape and portrait, in the Milljaw, the Briar Hounds and the toll cutters. |
| `recruits.js` | Pell and Wenna join in a scene and the join message names their role; their first fight opens with their move (from the bench) and says how to use it again, once only; Brine drags the eel into the open as it resurfaces after its first dive, once; after Quell she joins saying what her line does. |
| `keepsakes.js` | Each Saltmere side quest (Nessa's order, Ossin's fevers, Linn's sign, the store via Pell or Wenna) and each Drowned Station one (the damp lung, the voice in the pipes, the stores) ends naming its keepsake; Menu › Keepsakes lists them with hints for the rest, older saves included; and the battle effects work (the net catches one knockout a fight, willow bark +6 to Mend, the gull +3 on each hero's first hit, the bell restores half). |
| `drowned-route.js [desk\|ip13L\|ip13] [grain\|family] [silence\|answer]` | Plays the Drowned Station from Saltmere's ending card to Brine's boat heading east, with every side quest, both tides and the bell choice. Fails unless it reaches every checkpoint: the arrival, Ione, the drained hall, the ledger with the Cantor and Wren's fourth mark, the engine, and the bell choice with the departure. The suite runs it on desktop (grain first, silence) and on a landscape iPhone (family first, answer). |
| `drowned-fights.js` | Each station fight teaches its one thing and the answer works: tagging a latched hero out shakes the lamprey off; one sentry sleeps while the other wakes; the flare marks a hero for +8 and Ilyan's Gust or dropping its diver puts it out; the engine's Intake soaks the two nearest heroes, Mara drains it, Gust vents the Pressure, Brine's harpoon jams it, Dace down halves the Discharge, the governor breaks to Mara's skill, and the fed garrison sends two divers. |
| `concord-route.js [grain family]` | Opens a completed station save, plays all six encounters via the battle commands, resolves every side quest and checks the saved ending. Checkpoint navigation is accelerated. |
| `concord-layout.js` | Checks the five floor bands and six battle formations on four viewport sizes, including the Gate Bell with both extra wardens. |
| `sim.js [runs]` | Balance simulator (below). |

Each test prints `errors [...]` at the end: anything in it is a page error and a failure.

## Balance simulator
`sim.js` plays every battle with fixed strategies, plus a random strategy many times, with animations
and waits sped up. For each it prints the win rate, average rounds and HP left (as a share of the party's maximum),
and writes `tests/sim-results.json`. `SKILLS='{"ilyan":["Cutting Wind"]}'` gives heroes learned skills and `XP=800` sets the party's XP, to check a build against a fight. Use `ONLY=Wolf` to run only the fights whose name contains "Wolf" (it's a pattern, so `ONLY='crab|Quell'` works too).

Strategies: `attack` (only Attack, always at the first foe), `spread` (only Attack, each hit at the next foe in turn), `skill-first` (Skill whenever ready), `skill-guard` (Skill when ready,
otherwise Guard), `gimmick` (uses the fight's special action at the right moment, Cover when Mara is
threatened, otherwise skill-first), `random`.
In Saltmere's fights `gimmick` follows the tips: Sweep the gulls, Mara's skill on the crabs' shells, Guard while the
eel is under, and against Quell Guard the chain sweep when it would hurt, Cover or Signal Brine on the hook, Gust the whistle and
break the crane's gear with Mara. At the Drowned Station it tags a latched hero out, hits the waking sentry, Gusts the
flare, and against the Tide Engine takes Dace first, breaks the governor with Mara, Gusts or harpoons the engine at
Pressure and Guards the Discharge when it would hurt. The station's fights run at 1200 XP (level 6).

Targets to aim for when tuning:
- Early fights (Milljaw, hounds): `attack` wins.
- Set-piece fights (Thorn Wolf, Sentinel, Harrow, Quell): `attack` loses or barely wins, and `gimmick` wins comfortably.
- No single strategy wins every fight with most HP left.
- Fights with a trick (Gate Beetle, gulls, crabs, eel, cutters): using the trick leaves clearly more HP (10 points or
  more) than plain attacking. For the cutters the trick is focusing one, so compare `attack` (focused) with `spread`.

Use `ONLY=Concord node tests/sim.js 5` for the six encounters at 1600 XP. Use `CONCORD_PARTIES=1 node tests/sim.js` for every legal four-hero opening party on both recruit branches, with normal bench replacements.

## Roads

Run `node tests/roads.js` for landscape and `PORTRAIT=1 node tests/roads.js` for portrait. These checks seed a damaged party, verify the backup, climb and reload on the upper walk, retry the shutters, check the service gate and both directions of travel, collect the herbs, hear both postgame reports and use both village signs. Screenshots go to `tests/shots/`.

## Shared Work

Run `node tests/hearth.js` with Wenna in landscape, then `PORTRAIT=1 node tests/hearth.js` with Pell, touch input and reduced motion. Each test opens all five sites, backs out, builds, checks the second conversation, changes the setup, and verifies XP, pair flags and the journal after a reload. The seeds exercise both tides and both Concord shifts.

## Fast travel and save backup

Run `node tests/travel-backup.js`. It travels between all seven regions, checks that closed roads and camp maps offer no travel, restores a save from a file and from a code, tries bad codes, and measures the title screen's download.

## Glasswind

Glasswind browser checks use the same server as the other field tests. Run `node tests/glasswind.js` for both fights, Tandem, eight story combinations and reload. Run `node tests/glasswind-routes.js` for Kettle Post, the repair, both paths, the shortcut and the district map.

Run `node tests/travel-life.js` to check field animation in six locations, walking interruption, reduced motion and atmosphere refresh.

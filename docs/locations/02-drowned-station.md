# Location brief 02 · The Drowned Station (Act I, second region)

Copy everything below the line into the tool or session you're building with. Attach `assets/saltmere/lighthouse.webp`,
`assets/saltmere/harbour.webp`, `assets/frames/rowan-0.webp`, `assets/frames/mara-0.webp`,
`assets/saltmere/brine-steps.webp` and `assets/rowanFace.webp` as style references.

**Decisions (confirmed December 2026).**
1. Where Wren goes next: east to **Concord**, on the causeway the station raises.
2. The region's choice: **Silence** the station bell or let it **Answer**.
3. How the Part III choice pays off here: a fed garrison or a hungry one.
4. The boss's operator: **Sluicemaster Dace**, a garrison engineer who works the Tide Engine.

**Built (December 2026)** in `drowned.js` with the art in `assets/drowned/`. `DESIGN.md` describes the region as it
plays. Where the build differs from the brief below:
- The seized sluice wheel, and the tide control, are in the **Pipe Hall**. The big wheel on the Roof Gallery's wall is
  scenery.
- The vaults can be reached at both tides: through the floor door at low tide, or in the keepers' punt that Brine
  rows at high tide (her field role). The Pipe Hall's catwalk is walked at high tide, its floor at low tide.
- *The damp lung*: the dry herbs are on the vaults' **top shelf**, above every tide mark, so the party floods the
  station and Brine rows up to it (rather than draining a flooded store).
- *A voice in the pipes*: Ilyan picks the pump-room pipe out of three; the keeper, Sella, walks out once the hall is
  drained.
- The engine hatch is bolted from below. The vault divers carry its key, and Rowan won't go down until he has read
  the ledger and Wren's mark.
- The boss's Intake soaks the two heroes nearest the engine. Dace works the lever: while he stands, every Discharge
  hits at full strength (20), and with him down it is halved.
- The bell choice happens in the bell cage, reached from the Channel ("Climb to the bell cage") once the engine is
  stopped. The end card offers the map, a return to the station and the title screen.
- Named people: Head Keeper **Ione**, her granddaughter **Tam**, the sick young keeper **Abel**, and **Sella**,
  trapped in the pump room.

---

You are building one region of **The Bronze Horizon**, a warm 16-bit pixel-art JRPG. Walking scenes are side-on
and use small walking sprites; battles are turn-based and use large battle sprites. Match the attached references
exactly in style: one warm near-black outline (`#1e1410`), light from the upper left, 3–4 flat shading bands per
material, no smooth gradients, saturated but warm colours, gold trim around `#d9a441`.

## How the game works now (build on it)

Saltmere is the model for everything below. Reuse its code paths rather than writing new ones.

- **Walking:** only Rowan and Mara walk the field; everyone else speaks in conversation with a portrait. Field roles
  (Ilyan's voice through the pipes, Tessa's treatment, Brine rowing) happen at spots and in dialogue, not as walkers.
  People with something new to say show a "…" marker.
- **Where next:** add each objective to `objective()` in `game.js` (its area, a short goal, the local instruction)
  and each link between areas to `routeLinks()` with the way it reads ("Climb down through the roof hatch to the Roof
  Gallery"). The Quest panel and the title's Continue line then point the way from wherever the party stands.
  Guidance names places, never what's waiting there.
- **Battles:** four fight and two wait on the bench; Tag swaps one in with their tag-in move; the far bell every
  fourth round restores the bench. Each foe plan has a short chip ("Latch → Mara"), and each fight gives a `hint(c,H)`
  with the answer this hero can still give ("Tag Mara out"), plus a first-time `tip`. Once a counter is set, the foe's
  label says so (as Quell's "Brine ready"). Story moments inside a fight use `opening(c)` (before round 1) and
  `roundStart(c)` (as Brine's harpoon on the eel).
- **Phones:** on a landscape phone the command bar sits bottom right. Low foes on the right are lifted clear of it,
  but keep the boss's important parts (the governor, Dace) in the upper two-thirds of its sprite box.
- **After a fight:** the victory card shows XP and any level-up, with Spend skill points. The party is about level 5
  by now; the level cap is 6.
- **Side quests** each end with a keepsake, a small lasting battle effect listed in Menu › Keepsakes, read from the
  quest's own flag (see `KEEPSAKES` in `saltmere.js`). Proposed here:
  - *The damp lung* → **dried sea-lavender**: Tessa's Prepare also restores 6 HP to everyone it protects.
  - *A voice in the pipes* → **the keeper's brass whistle**: the far bell tolls every third round instead of every
    fourth.
  - *The stores* → **hardtack ration**: heroes on the bench recover 5 HP each round.

## Where this fits in the story

Saltmere is behind the party. Harbourmaster Quell is beaten, the boats are free, and Brine has sailed Rowan, Mara,
Ilyan, Tessa and Pell or Wenna out through the shoal channel. Wren's third chalk mark, on the lighthouse door, said
**THE STATION STILL BREATHES. W.** The Cantor promised to meet them here. Before the convoy left Aster, Wren said:
*"The old roads didn't fall, Rowan. Someone sank them, and that light is where they went down."*

The Drowned Station is the second region of **Act I: The Answering Towers**. Saltmere showed how far Voss's orders
reach. This region shows **why the roads went under**, and what Voss is doing to bring them back up.

**What the region does for the story**

1. **The truth about the roads.** The station's route ledgers record the Sinking. The old kingdoms flooded their own
   bronze roads on purpose, so that no single bell could open and close them all. The station's Tide Engine did
   the flooding.
2. **What Voss is doing.** His garrison has pumped out the engine hall and restarted the engine. When it runs, a
   drowned causeway rises out of the bay: a bronze road east, for his convoys. That is the "breathing" Wren heard.
3. **What Wren knew.** Her fourth mark is in the ledger vault, next to the Sinking record. She knew that ringing the
   First Bell would wake the whole network, and she rang it anyway, because the harvest was failing and the roads
   were the only way to move grain. Now she's following the convoy to find out who will hold the rope.
4. **The Cantor again.** He arrives as promised, by fishing boat, cheerful and soaked, and reads the Sinking record
   with the party. He is kind, wise and useful, as in Saltmere. He is secretly the main villain, so **never hint at
   that here**.
5. **The station keepers.** A small community of hereditary keepers lives on the upper floor. They kept the station
   alive for a hundred years after it stopped ringing. The garrison now gives them orders in their own home.
6. **A choice**. The station bell can be **silenced** for good or left to **answer** the other towers.
   See *The choice* below.

## Look and feel

- **Mood:** cool, echoing, wet, with warm lamplight inside. Salt and rust. The sea is always audible. After
  Saltmere's open sky, this is the first enclosed place in Act I.
- **Palette:** deep water `#1d4a63`, sea-glass green `#4f8f86`, verdigris `#5fa38f`, old bronze `#a0662f`, wet stone
  `#5a6670`, lamplight `#f2b85a`, kelp `#3f5d3a`, foam `#e8f1ef`. Voss's crimson `#9b2335` appears only where his
  garrison has hung banners or painted orders.
- **Architecture:** a huge bronze-roofed signal hall, two-thirds underwater. Riveted bronze plates gone green.
  Barnacled stone columns, iron catwalks, speaking pipes with flared brass mouths running through every wall,
  sluice gates with great spoked wheels, tide marks painted up the walls with dates. A silent bronze bell in a cage
  on the roof, like Saltmere's lighthouse but larger.
- **Tide:** the region has two states, **low tide** and **high tide**, that change which rooms you can reach (see
  *The tide* below). Each walking background needs both states: the same scene with the water line high or low.
- **Time of day:** dawn on arrival (cold blue light), warm lamplit interiors, a red sunset at the bell for the ending.

## The tide

- At **low tide** the lower rooms drain. The Pipe Hall floor and the Ledger Vaults can be walked, and the Engine
  Deep's door is above water.
- At **high tide** the upper catwalks float level with Brine's boat, so she can row between the roof platforms.
  The lower rooms flood.
- **Mara turns the tide:** the station's sluice wheels let the party drain or flood sections. The first wheel is
  seized; Mara repairs it, as she did the jammed sluice in Saltmere.
- On screen: the water line moves smoothly between two heights when the tide changes, and a tide gauge in the top
  corner of the area label shows LOW or HIGH.

## Areas (5), in walking order

Every area is a side-on scene with a walkable band across the lower part of the picture (roughly 62–80% of the
height), like the references. Exits are at the left and right edges unless noted.

### 1. The Channel (arrival)
- Brine's boat ties up against the station's half-sunk roof at dawn. Huge bronze roof plates rise out of the water;
  the bell cage stands on top. The causeway is a faint line of submerged posts running east.
- **Beat:** The roof hums underfoot. Ilyan: "It's breathing. Air through the pipes, in and out, like a sleeper."
  Brine won't take the boat further in: "The water inside moves the wrong way."
- **Fight:** a **silt lamprey** swarm latches onto the boat and the party (tutorial for tagging, see *Enemies*).
- Exits: right, through a roof hatch, down to the Roof Gallery.

### 2. The Roof Gallery (hub)
- The station's top floor, above the water at every tide: the keepers' quarters, a mess hall with a long table, a
  garrison post with crimson notices ("STATION REQUISITIONED BY ORDER OF THE FIRST WARDEN"), the first sluice wheel.
- **People:** Head Keeper **Ione** (old, calm, a ring of keys), sick young keeper **Abel**, the keepers' children,
  two garrison guards who don't want trouble.
- **Camp:** the **Keepers' Mess** replaces the inn here (party, techniques, pair talks, the world map).
- **Side quests (2–3):**
  - *The damp lung* (Tessa): Abel and two others are sick from the wet. Tessa needs dry herbs, kept in the flooded
    store: drain it first.
  - *A voice in the pipes* (Ilyan): a keeper is trapped in a flooded pump room. Ilyan carries the party's voices
    through the speaking pipes to find which one, then guides her out.
  - *The stores* (Pell or Wenna, depends on the Part III choice, see below).
- Exits: left up to the Channel, right down to the Pipe Hall (low tide only).

### 3. The Pipe Hall
- A tall hall with speaking pipes of every size climbing the walls to the roof, like an organ. Catwalks at two heights.
  At low tide the floor is walkable; at high tide only the catwalks.
- **Puzzle:** Ilyan carries voices through the pipes to find the trapped keeper, and to hear the garrison's patrol
  route. Mara repairs the seized sluice wheel, which lets the party change the tide.
- **Fights:** drowned sentries (old bronze guardians the First Bell half-woke) and garrison divers.
- Exits: left to the Gallery, right to the Ledger Vaults (low tide), down a ladder to the Engine Deep (locked until
  the Ledger Vaults are done).

### 4. The Ledger Vaults
- A flooded archive: shelves of bronze-bound route ledgers, the oldest on high shelves out of the water. A reading
  desk on a dry platform. Tide marks painted with dates going back a hundred years.
- **Beat:** Rowan reads the route ledgers: the record of the Sinking, signed by the keepers of three kingdoms. The
  Cantor arrives soaked from a fishing boat, delighted to see them, and helps read the oldest hand. He says the
  sinking was "the bravest thing anyone ever did with a bell". **Wren's fourth mark** is chalked on the desk beside
  the Sinking page: the bell with a line through it, then an arrow east, towards Concord.
- **Field reward:** Rowan copies the engine's valve order from the ledger. In the boss fight, this marks the engine's
  governor as a weak point from the start (see the boss).
- **Fight:** garrison divers guarding the vault.
- Exits: left to the Pipe Hall.

### 5. The Engine Deep
- The Tide Engine: a vast bronze machine of pistons, valves and a turning governor wheel, half in the water, lit
  red by the garrison's lamps. Pumps roar. Crates stamped with the crimson bell.
- **Boss: the Tide Engine and Sluicemaster Dace**. See *Enemies*.
- **After the boss:** the engine stops. The causeway sinks back under the bay. Then the choice.
- Exits: up the ladder to the Pipe Hall.

## The choice

At the bell cage on the roof, with the engine stopped, Ione asks the party what to do with the station bell.

- **Silence it.** Mara breaks the striker. The station can never answer Voss's master bell, so his convoys lose the
  causeway for good. But the keepers can't call the Saltmere boats for supplies, and the station is cut off. Voss is
  shown as **dangerous**: a garrison boat arrives at dusk, finds the bell broken, and the officer burns the keepers'
  ledgers in reply.
- **Let it answer.** The bell rings once, and Saltmere's lighthouse answers it. The keepers stay in touch with the
  coast, but Voss can hear the station too and will come back for it. Voss is shown as **capable**: by dusk his
  engineers have already marked the station on their charts as "repaired, awaiting crew".

Either way the region ends at sunset: Brine's boat takes the party east along the line of the causeway posts.

## How the Part III choice pays off here

- **Family first** (Wenna is in the party): Pell's impounded grain was sent here. The garrison is **well fed**: in
  the boss fight Dace calls a pair of divers when the engine is below half. The keepers are fed too, so *The stores*
  side quest is Wenna recognising Saltmere names on the sacks and arranging for them to go home.
- **Grain first** (Pell is in the party): the grain went to Hollin, and the station's supply came up short. The
  garrison is **hungry**; two divers have deserted, so Dace fights alone. But the keepers are going hungry too, and
  *The stores* side quest is Pell hauling the boat's own supplies up to the mess.

## Enemies

| Enemy | Look | Affinity | What it teaches |
| --- | --- | --- | --- |
| Silt lamprey swarm | A knot of grey-green eel-mouthed lampreys, pale toothed suckers | Wild | Latches onto one hero and drains them each round. Tagging the hero out shakes it off. Teaches the Act I bench. |
| Drowned sentry | An old bronze guardian, crusted with barnacles, one eye-lamp flickering | Forge | Alternates Dormant (half damage) and Waking (a heavy strike). Hit it while it wakes; Wild heroes (Ilyan, Tessa) hit it hardest. |
| Garrison diver | Voss's soldier in a brass diving helmet and crimson tabard, a hooked pole and a flare | Steel | Lights a flare that marks one hero for extra damage. Ilyan's Gust blows the flare out. Works in pairs. |
| Sluicemaster Dace (boss) | A stocky engineer in a leather apron, goggles, oil to the elbows, a ring of valve keys | Steel | Works the engine's levers; see the boss cycle. |
| The Tide Engine (boss) | A vast bronze engine of pistons and valves, with a turning governor wheel | Forge | Three-round cycle, breakable governor. |

**Boss cycle** (like Harrow's and Quell's, three rounds, repeating):
1. **Intake.** Water floods the engine floor and the front row is **Soaked**: soaked heroes take double from the
   next Discharge. Tag a soaked hero out (the fresh one comes in dry), or Mara's skill opens a sluice and drains
   everyone.
2. **Pressure.** The engine winds up. Ilyan's Gust vents it (the Discharge is halved), or Brine's harpoon jams the
   valve (no Discharge this cycle).
3. **Discharge.** Steam and water hit everyone; soaked heroes take double. Guard halves it.

Below half HP the **governor** is exposed (a Forge weak point; if Rowan copied the valve order in the Ledger Vaults,
it's marked from the start). Mara's skill breaks it, and the engine can't take in water any more. Any four heroes
should be able to win, each team a different way, and only attacking should barely win or lose (check with
`tests/sim.js`, as for Quell).

## Heroes in this region

The party is Rowan, Mara, Ilyan, Tessa, Brine, and Pell or Wenna: four fight, two on the bench. Each has a field role:

- **Rowan:** reads the route ledgers and copies the valve order.
- **Mara:** repairs the seized sluice wheel and turns the tide.
- **Ilyan:** carries voices through the speaking pipes.
- **Tessa:** treats the keepers' damp lung.
- **Brine:** rows between roof platforms at high tide; throws a line across a broken catwalk.
- **Pell** (grain first): hauls supplies and moves a fallen shelf in the vaults.
- **Wenna** (family first): knows the Saltmere names on the sacks; talks the guards into opening the store.

**Pair moments** (at the Keepers' Mess or in the field): Rowan and the Cantor over Wren's handwriting; Mara and Brine
on the sluice; Ilyan and Tessa on Abel; Brine and Pell or Wenna on the coast they share.

## Assets to produce

Sizes match the current game.

| Asset | Size and format | Notes |
| --- | --- | --- |
| 5 area backgrounds × 2 tides | 1376×688 px (2:1), WebP | Low and high tide for each area (the Channel and the Engine Deep may only need one). Side-on; walkable band roughly 62–80% of the height; keep the top-left corner calm for the place label and field note |
| Boss battle background | 1376×688 | The Engine Deep with the engine on the right |
| Ending background | 1376×688 | The bell cage on the roof at sunset, the causeway posts running east |
| Walk sheets: Ione, Abel, keeper child, the Cantor (reuse), garrison guard, diver, Dace | 448×448, a 4×4 grid of 112 px frames | Rows: front, side (facing right), back, side; transparent background |
| Portraits: Ione, Abel, Dace | About 230×230 | Bust, three-quarter view, same framing as `rowanFace` |
| Battle sprites: lampreys, sentry, diver, Dace, Tide Engine (with a separate governor wheel) | About 160–170 px tall (the engine much bigger) | Foes face left; transparent background, no ground shadow |
| Props | Small transparent PNGs | Wren's fourth mark, sluice wheel (seized and repaired), speaking-pipe mouth, route ledger, tide gauge (LOW and HIGH), flare, grain sacks stamped with Saltmere names |
| Battle frames (optional, best) | Same canvas as each foe's sprite | 0 stance, 1 wind-up, 2 strike, as for the cutter and the crab: the attack motion uses them for anticipation and contact |

**Match field and battle versions.** Anyone who appears both walking and in battle (Dace, the diver) must have the
same colours, clothes and gear in both: the Mill Pond horse had to be recoloured because its battle frames wore a
festival blanket its field sprite didn't. Walk sheets stay lossless; backgrounds are lossy WebP at about quality 90.

## Ready image prompts

Start every prompt with: *"16-bit JRPG pixel art in exactly the same style, outline and shading as the reference
images. Warm near-black outline, light from the upper left, 3–4 flat shading bands, no gradients."*

- **The Channel:** "Side-on scene, 2:1. Dawn over a calm bay. A huge green-bronze roof, riveted plates, rises out of
  the water on the right, with an old bronze bell in a cage on top. A small fishing boat tied against it. A line of
  half-submerged wooden posts runs away to the right horizon. Cold blue light, thin mist."
- **The Roof Gallery:** "Side-on scene, 2:1. Inside the top floor of a half-sunken bronze signal station: a long
  mess table, bunks behind curtains, hanging lamps, a big spoked sluice wheel on the wall, red requisition notices
  pinned up. Warm lamplight against cool green bronze walls. A wooden floor across the lower third."
- **The Pipe Hall:** "Side-on scene, 2:1. A tall echoing hall full of brass speaking pipes of every size climbing to
  the ceiling like an organ, iron catwalks at two heights, barnacled stone columns. Seawater across the floor.
  [Low tide: the water is ankle-deep and the floor is walkable. High tide: the water is up to the lower catwalk.]"
- **The Ledger Vaults:** "Side-on scene, 2:1. A flooded archive: tall shelves of bronze-bound ledgers, the lower
  shelves underwater, a reading desk on a dry stone platform, tide marks with dates painted up a pillar. Lamplight
  reflecting on dark water."
- **The Engine Deep:** "Side-on scene, 2:1. A vast bronze tide engine of pistons, valves and a great turning governor
  wheel, half in dark water, lit red by lamps. Crimson bell banners, crates stamped with a bell. A stone walkway
  across the lower third."
- **Silt lampreys:** "Enemy battle sprite facing left. A writhing knot of grey-green lampreys with round toothed
  mouths, wet and glistening. Transparent background."
- **Drowned sentry:** "Enemy battle sprite facing left. An old bronze guardian statue, crusted with barnacles and
  weed, one round eye-lamp glowing faintly, heavy bronze fists. Transparent background."
- **Garrison diver:** "Enemy battle sprite facing left. A soldier in a round brass diving helmet with a glass
  window, crimson tabard over oilcloth, holding a hooked pole and a lit red flare."
- **Sluicemaster Dace:** "Battle sprite facing left. A stocky engineer in a leather apron and goggles, oil up to the
  elbows, a heavy ring of valve keys, one hand on a big lever."
- **The Tide Engine:** "Enemy battle sprite facing left, much bigger than the others. A huge green-bronze engine of
  pistons and valves with a great spoked governor wheel on its front, water pouring from its intakes. Transparent
  background."
- **Head Keeper Ione (portrait):** "Bust portrait, three-quarter view. An old woman with a weathered face, grey hair
  in a tight bun, a thick oilskin jacket, a ring of old bronze keys. Calm, tired, proud."
- **Abel (portrait):** "Bust portrait, three-quarter view. A thin young keeper, about seventeen, flushed with fever,
  a damp wool scarf, an oilskin too big for him. Brave smile."
- **Sluicemaster Dace (portrait):** "Bust portrait, three-quarter view. A stocky middle-aged engineer, goggles
  pushed up on a sweaty forehead, oil-streaked cheeks, a leather apron. Proud of his machine, not cruel."
- **The Roof Gallery, the Pipe Hall at high tide, the Engine Deep (boss), the bell cage at sunset:** use the area
  prompts above; for the boss background, put the engine on the right third and keep the left half as an open stone
  floor for four heroes; for the ending, "the bronze bell cage on the roof at sunset, red sky, the line of causeway
  posts running east into the sea."
- **Props:** "Small pixel-art prop on a transparent background, same style: [a spoked bronze sluice wheel, seized
  with rust / turning freely] · [a flared brass speaking-pipe mouth] · [a bronze-bound route ledger, open] · [a tide
  gauge reading LOW / HIGH] · [a lit red flare] · [three grain sacks stenciled with Saltmere names] · [Wren's chalk
  mark: a bell with a line through it and an arrow pointing right]."
- **Walk sheets** (Ione, Abel, a keeper child, a garrison guard, a diver, Dace):
  "A 4×4 sprite sheet of 112 px frames on a transparent background, same style as the attached walk sheet: row 1
  walking towards the viewer, row 2 walking right, row 3 walking away, row 4 walking right. [Character description]."
  Attach `assets/townSteps.webp` and `assets/saltmere/brine-steps.webp` as the walk-sheet references."

## Save flags

Store region progress under `state.drowned`: `arrived`, `tide` ('low' or 'high'), `wheel`, `pipes`, `ledger`,
`mark4`, `cantor`, `valveOrder`, `engine`, `bell` ('silence' or 'answer'), `done`. Side quests: `lung`, `trapped`,
`stores`. The world map's `drowned` place becomes visited on arrival; add a rumour for the next region if the
ending points somewhere new.

## Done when

- All 5 areas walk end to end on phone (portrait and landscape) and desktop, with feet on the walkable band, in both
  tides where the area has two.
- Each fight teaches its one thing; the lampreys teach tagging; the boss can be beaten by any 4 heroes in a different
  way, and only attacking barely wins or loses (`tests/sim.js`).
- The Part III choice changes the garrison and the stores quest as above.
- Wren's fourth mark and the Sinking record are found, the Cantor is met, the bell choice is made, and the region
  ends with Brine's boat heading east along the causeway.
- `tests/` gains a Drowned Station route test that must reach every checkpoint (arrival, the ledger and Wren's mark,
  the Cantor, the engine, the bell choice, the departure), and its battles are added to `battle-readability.js` (all
  five phone sizes), `panel-anchor.js` and the simulator. `local-guidance.js` covers the new areas, and
  `keepsakes.js` the new keepsakes.

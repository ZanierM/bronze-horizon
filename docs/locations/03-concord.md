# Location brief 03 · Concord (Act I, third region and finale)

**Status: proposed (December 2026).** Nothing here is built. The decisions below need confirming before work starts;
everything else follows from them and can be adjusted. The levelling change at the top is agreed in outline (a mix:
a raised cap, then techniques and keepsakes) and is the first thing to build.

## Decisions to confirm

Each has a recommendation; reply with the number and your choice.

1. **Does Rowan find Wren in Concord?**
   - Recommended: **yes**. She is working as a bell tuner in the foundry. She tells Rowan why she rang the First Bell,
     and where the master bell has gone. Then she **stays** in Concord to help its people, and asks Rowan to carry on.
     She joins the party later, at the end of Act II.
   - Alternatives: she joins now, as an eighth hero; or the party just misses her and finds a fifth mark.
2. **What is Concord?**
   - Recommended: **the city where Voss's master bell is cast.** Workers come for full bowls and bell-shift wages, and
     the city's gates open only to its Gate Bell, so nobody leaves without a convoy pass.
   - The bell itself was cast weeks ago and has already gone west, "to be hung where the first road begins". That is
     Aster, which sets up Act II and the finale.
3. **The region's choice:**
   - Recommended: **ring the gates open** (anyone can leave, but the convoys stop and the people who stay go hungry)
     **or leave the Gate Bell to the city** (Concord keeps eating, and Wren stays to work against the bell from
     inside).
4. **The boss:**
   - Recommended: **Provost Ilse Hale and the Gate Bell.** Hale is Concord's civic head, a true believer in full
     bowls and order. The Gate Bell's low-low-high signal **changes the turn order**, and Ilyan can contest it.
   - This introduces, in small, the mechanic of the final fight with Voss (see `DESIGN.md`, *The Master Bell*).
5. **The Cantor:**
   - Recommended: **a short, kind appearance** in the Tuning Hall's archive, copying the city's Compact "for the
     Society". He helps the party read it, and leaves before the finale to visit "a friend in Frostbell", which seeds
     Act II.
   - Never hint that he is the villain (`DESIGN.md`, *The Cantor*).
6. **Voss in person:**
   - Recommended: **yes, once and briefly.** At the end he is seen on the gate tower against the evening sky. He rings
     low-low-high, the gates do what he wants whatever the party chose, and he lets them go.
   - This is his first appearance since Part III. He doesn't fight.

---

## Before building: how heroes keep growing (the mix)

The party reaches level 6 (the cap) during the Drowned Station, so XP after that does nothing. The plan:

- **Raise the cap to 8.**
  - `LEVELS` gains **1600** (level 7) and **2150** (level 8). A full station playthrough ends at about 1,600 XP, so the
    party arrives in Concord at or near level 7. Concord's fights and quests should take it to level 8 by the finale.
  - Health still holds after level 3: the cap raise adds skills, not HP, so nothing tuned earlier gets easier by
    accident.
- **A third tier for every hero: a capstone in each branch at level 7.**
  - The "every hero leaves one node out" rule still holds:
    - Rowan's and Mara's trees grow to 8 nodes, with 7 points at level 8.
    - The others' trees grow to 6 nodes, with 5 points by level 6. The fifth point waits for the level-7 tier.
  - Level 8 then gives Rowan and Mara their last point. For everyone, the level-8 reward is the technique below.
- **After level 8 (Act II onwards), XP stops mattering.** Rewards are **techniques** (earned in the story) and
  **keepsakes** (side quests), as now. The level bar on the victory card shows "Level 8 · max".

**Proposed capstones (level 7).** Each is a signature upgrade, not a number. Confirm or change any.

| Hero | Branch | Capstone | Effect |
|---|---|---|---|
| Rowan | Protection | **Shield of the Road** | Cover lasts the whole round: Rowan takes every single hit aimed at that ally. |
| Rowan | Counter | **Second Wind** | A riposte also heals the ally Rowan covered for 8. |
| Mara | Armour-breaking | **Shatter** | Her skill breaks a weak point outright (a governor, a clapper, a crane gear) and deals +10 to bronze foes. |
| Mara | Disruption | **Concussion** | Hammerfall's daze also interrupts a wind-up. |
| Ilyan | Gale | **Squall** | Gust also strikes every other foe for half damage. |
| Ilyan | Current | **Tailwind** | After Gust, the next ally to act this round gains +6. |
| Tessa | Remedy | **Second Chance** | Once a fight, Mend gets a fallen ally back up with a third of their HP. |
| Tessa | Field craft | **Inoculate** | Prepare lasts for two hits instead of one. |
| Brine | Harpoon | **Reel In** | The harpoon also stuns its target for its next turn, once per foe. |
| Brine | Seamanship | **Anchor** | Brine can't be knocked down, pinned or soaked. |
| Pell | Haul | **Landslide** | Grain Sack hits every foe in the front row. |
| Pell | Carter | **Iron Axle** | Cart Shield also blocks the statuses that come with the hits it halves. |
| Wenna | Knife | **Open Wound** | A foe she exposes stays exposed for the rest of the fight. |
| Wenna | Harbour voice | **Quay Call** | Rally also restores 6 HP to everyone it reaches. |

**Techniques earned in Concord.** One new technique per hero, swapped at the camp like the others. Each is earned in
the story, not by levelling:

| Hero | Technique | Earned |
|---|---|---|
| Mara | **Temper**: hits for 22 and leaves the target brittle (+8 to the next hit) | at the foundry |
| Ilyan | **Muffle**: Gust silences a bell for the round (no bell effects, no signal) | from the Gate Bell's tuner |
| Tessa | **Burn Salve**: Mend cures burns and gives 3 rounds of immunity to them | treating foundry workers |
| Brine | **Sea Gate**: the harpoon line drags every foe in a row one step back | at the water stair |
| Pell or Wenna | **Ration Line** (Pell: the party's next hits are halved and each hero gains 6 HP) or **Strike Call** (Wenna: everyone's next hit +6, and a foe whose wind-up is broken loses its next turn) | in the ration hall |
| Rowan | **Courier's Mark**: Cover can be called on any ally out of turn, once a fight | from Wren |

---

## How the game works now (build on it)

The Drowned Station is the model; reuse its code paths (`drowned.js`). Read its brief and `DESIGN.md` first.

- **Walking:** only Rowan and Mara walk. People with something new to say show a "…". Field roles happen at spots and
  in dialogue.
- **Where next:** every objective goes in an `objective()` of its own (like `drownObjective()`) with an area, a short
  goal and the local instruction. Every link between areas goes in a routes list, with the way it reads.
- **A two-state region:** the station's tide (two backgrounds per area, a gauge in the place label, a smooth change)
  becomes Concord's **bell shift** (below).
- **Battles:**
  - Four fight and two wait on the bench; Tag, the far bell, plans with short chips, a `hint(c,H)`, first-time tips,
    counters shown on labels, and `opening`/`roundStart` beats.
  - Everyone stands on the ground: run the footing sweep (feet ticks on desktop and both phone orientations).
  - Keep each label clear of the expanded intent box.
- **Balance:** `tests/sim.js` at the arrival XP. Only attacking barely wins or barely loses the boss; answering its
  moves wins comfortably.
- **Side quests** end with keepsakes, listed in Menu › Keepsakes, read from the quest's own flag.

## Where this fits in the story

Brine's boat followed the line of drowned causeway posts east from the station, towards Concord.
- Wren's fourth mark pointed here.
- The Saltmere innkeeper's rumour: "The convoys all go east to Concord. People who go there for work write home that
  they're well fed. They never write that they're coming back."
- Mara has seen the "OCHRE FOUNDRY" stamp on ingots in Saltmere's harbour: bronze from the Cinder Marches, coming
  this way.

Concord is the end of **Act I: The Answering Towers**:
- Saltmere showed how far Voss's orders reach.
- The station showed why the roads went under.
- Concord shows **what the roads are for**: a city that eats well and can't leave, built around the casting of one
  bell.

**What the region does for the story**

1. **What Voss is building.** The master bell, cast in Concord's foundry from Cinder Marches bronze. It was finished
   weeks ago and has gone west on the inland road, "to be hung where the first road begins": Aster.
2. **Why people come.** Full bowls, warm bunks, bell-shift wages. Bell tokens open the ration hall; the Gate Bell
   opens the city gates only for convoys. Nobody is chained; nobody can leave.
3. **Wren.** Rowan finds her in the Tuning Hall. She rang the First Bell because the harvest was failing and roads
   move grain, and she followed the convoy to find out who would hold the rope. Now she knows: Voss means to ring
   every road from Aster. She stays, to help Concord's people and to learn how the master bell can be made to answer
   instead of command. She gives Rowan **Courier's Mark** and the next step.
4. **The towers can answer each other.** From the Tuning Hall's records: a bell can be retuned to answer, not
   command, if the other towers' voices are strong enough. That is Act II: wake the other towers before the master
   bell is hung.

## Look and feel

- **Mood:** orderly, warm, prosperous and slightly wrong. Clean streets, full bowls, crimson bell banners on every
  corner, and everyone moving at the same time when the bell rings. The foundry is the hot, roaring heart.
- **Palette:**
  - civic stone `#c9b79c` and terracotta roofs `#b5573a`;
  - copper and bronze `#a0662f`, foundry fire `#f08a2c`, molten bronze `#ffd36b`;
  - soot `#2c2622`;
  - Voss's crimson `#9b2335` (it's his city: banners, tokens, stamps, uniforms);
  - evening sky `#e9a15a` to `#5a4a7a`.
- **Architecture:** a new city on old road foundations. Straight streets, arcades, numbered tenements, ration halls
  with long tables, a canal basin where the causeway lands. The foundry is a vast brick hall with casting pits, and
  the Gate Bell hangs in a tower over the main gate.
- **Time of day:** arrival at dawn shift-change, day shift for most of the region, curfew at night, and a red evening
  for the finale.

## The bell shift (the region's mechanic)

- **Day shift:** the streets are crowded; workers and wardens everywhere. The ration hall and foundry are open. The
  patrol gates between quarters are open, but checked.
- **Curfew:** the streets are empty except for paired warden patrols. The tenements' back stairs and the foundry's
  side doors can be used, and people talk more freely.
- **Changing shift:** rest at the camp ("Wait for the curfew bell" / "Wait for the day bell"), or, once Rowan has the
  bell schedule, ring a false shift from a signal post (Ilyan knows the garrison's calls).
- **On screen:** the same scene in two lights (day and night). The sky and lamps change smoothly, as the station's
  water line did. A small **bell token** in the place label shows DAY or CURFEW.

## Areas (5), in walking order

Every area is side-on, with a walkable band at roughly 62–80% of the height. Exits are at the left and right edges
unless noted. Three areas need both shifts.

### 1. The Water Stair (arrival) · one state
- Brine's boat noses into Concord's canal basin at dawn, below the sea wall. Where the causeway used to come ashore,
  a stair climbs to the Water Gate. The gate is shut, and opens only on the bell.
- **Beat:** the low-low-high rings across the city and a thousand people move at once. Ilyan, quietly: "Shift change.
  They answer it like I used to."
- **Fight:** **bell wardens**, a pair guarding the stair (teaches the bell rhythm; see *Enemies*).
- Exits: right, up the stair to Ration Row.

### 2. Ration Row (hub) · day and curfew
- The workers' quarter: numbered tenements, a long ration hall, notice boards with the bell schedule, children,
  washing lines, and crimson tokens on every door.
- **People:**
  - **Marta**, who runs the ration hall: warm and practical. She believes in the Compact because it fed her children.
  - Workers from Saltmere, Hollin and the station (see the payoffs below).
  - Two wardens who are tired of curfew.
- **Camp:** **The Full Bowl**, a boarding house over the ration hall, for the party, techniques, pair talks and the
  shift change.
- **Side quests (3):**
  - *Burns* (Tessa): foundry workers come off shift burned and keep working. Tessa treats them in the ration hall
    by day; the salve needs fat from the hall's kitchen at curfew. Earns **Burn Salve**.
  - *The empty bunk* (Rowan): a Saltmere boy's letters home stopped. Rowan reads the bell-shift ledger to find his
    shift and finds him at the foundry, alive and too ashamed to write. Keepsake: *a ration token, crimson*.
  - *The crew list* (the station's bell choice pays off, below).
- Exits: left to the Water Stair; right to the Foundry (day shift, or curfew by the side door); up to the Tuning
  Hall (needs the bell schedule).

### 3. The Foundry · day and curfew
- A vast brick hall: casting pits, furnaces, chains, cooling racks of smaller bells. In the middle, an **empty
  casting pit the size of a house**, where the master bell was cast. Crates are stamped OCHRE FOUNDRY.
- **Beat:** Mara reads the pit: the mould's size, the alloy marks, the date. "They cast it a month ago. That bell is
  bigger than the mill." **Mara earns Temper** from an old foundryman who recognises Aster's hammer marks on her work.
- **Fights:** **slag hounds** (day) and the **Compact clerk** with two wardens (curfew).
- Exits: left to Ration Row; up a ladder to the Tuning Hall (curfew only).

### 4. The Tuning Hall · day and curfew
- Where Concord's bells are tuned: a loft of hanging bells of every size, tuning forks, records of every tower in
  the network, and the archive of the Compact.
- **Beat:** **Wren.** She is tuning a small bell when Rowan comes in. The scene:
  - why she rang the First Bell;
  - what she learned: the master bell has gone west, "where the first road begins";
  - why she's staying;
  - a short, warm talk: she gives Rowan **Courier's Mark**; she tells Ilyan which bell is the Gate Bell's and how to
    muffle it (**Muffle**).
- **The Cantor** (if confirmed): at the archive desk copying the Compact. He helps read the oldest page ("Concord
  was a market town once. The name meant agreement, before it meant obedience.") and leaves to visit a friend in
  Frostbell.
- **Wren's fifth mark** (if she isn't met): a bell drawn with an open mouth and an arrow west.
- Exits: down to the Foundry; across a high walkway to the Gate Tower (after Wren).

### 5. The Gate Tower (boss) · evening
- The tower over the main gate, its Gate Bell in a bronze cage. The city spreads below in the red evening light,
  with the inland road running west.
- **Boss: Provost Hale and the Gate Bell** (see *Enemies*).
- **After the boss:** the choice. Then Voss on the tower opposite (if confirmed), and the departure west.

## The choice

On the Gate Tower, with the Provost beaten and the Gate Bell's rope in Rowan's hand.

- **Ring the gates open.**
  - Anyone can leave, and hundreds do that night. The convoys stop, so the ration hall runs short, and the people who
    stay go hungry until Saltmere's boats can reach them.
  - Voss is shown as **dangerous**: at dawn his garrison burns the granary rather than let the city eat
    without him.
  - Wren stays with Marta's people.
- **Leave the bell to the city.**
  - The gates keep their schedule, and Concord eats.
  - The party leaves by the water stair with what they came for. Wren stays inside as a tuner, where she can do the
    most good.
  - Voss is shown as **capable**: he lets the party go, because the bell is already cast and on its way. "Let them
    run ahead of it. They'll be there to hear it."

Either way Act I ends at the western gate at night: the inland road towards Aster, and the first rumour of the other
towers (Frostbell's out-of-turn bell; the Glasswind kites).

## How earlier choices pay off here

- **Part III, family first (Wenna):** Saltmere women work the ration hall; one of them is Nessa's niece. The Saltmere
  hardtack the party sent home came back here as rations. Wenna can talk the hall into feeding the curfew crews
  (Strike Call).
- **Part III, grain first (Pell):** Hollin carters drive Concord's convoys. Pell meets the man who took his route,
  and gets him to carry the party's message west (Ration Line).
- **The station's bell:**
  - **Answered:** Concord is recruiting a crew for the "repaired" station. *The crew list* side quest: talk the
    foreman out of sailing, or warn Ione, and the station stays the keepers'.
  - **Silenced:** the crew list reads "station lost", and a station engineer drinks alone in the ration hall:
    Dace, if he survived his embarrassment. A short scene, and he gives the party the foundry's back-door key.
- **The station's keepsakes and the Saltmere ones** carry over unchanged.

## Enemies

| Enemy | Look | Affinity | What it teaches |
|---|---|---|---|
| Bell wardens (pair) | Crimson-tabarded wardens with a hand bell and a short mace | Steel | **The bell rhythm.** Every third round the city bell rings and the wardens act twice. A chip warns "Bell next round". Guard or Prepare that round; Ilyan's Gust (or Muffle) cancels their extra action. |
| Slag hounds | Bronze-and-iron hounds with molten slag in their ribs, glowing | Forge | **Wait for them to cool.** While glowing, hitting them burns the attacker (8); they cool every other round. Brine's harpoon or a soaked hero (any water) cools one at once. |
| Compact clerk (with two wardens) | A crimson clerk with a ledger and a heavy stamp | Steel | **Use the bench early.** The stamp marks a hero "Bound": a bound hero can't tag out and loses 5 HP a round. Tag before the stamp lands, or drop the clerk. |
| Tuning drones | Three small bronze bells on legs, each with one note | Forge | **The signal.** They chime low, low, high. Break them in that order (low-low-high) and the last one shatters at once; out of order, they heal each other. Sets up the boss. |
| Provost Hale (boss) | A tall civic official in a crimson gown with a gold chain of office and a staff of keys | Steel | Works the Gate Bell's rope. See below. |
| The Gate Bell (boss) | A huge bronze bell in a cage, with a heavy clapper | Forge | The signal and the turn order. See below. |

**Boss cycle** (three rounds, repeating, like the engine's):
1. **Low.** The bell rings the first note: the **foes act before the heroes** next round. A chip warns "Turn order:
   foes first". Ilyan's Gust on the bell (or Muffle) contests it: normal order.
2. **Low.** The second note: the Provost calls two wardens up the stair. Pell's or Wenna's move, or Rowan covering
   the stair, holds one off.
3. **High.** The third note hits everyone (ringing: no skills next round). Tessa's Prepare plugs ears; Guard halves
   it.

- **Below half HP**, the clapper is exposed. Mara's skill (with Shatter, outright) cracks it, and the bell can't change
  the turn order again.
- **The Provost** keeps the rhythm: while she stands, every note is full strength. If she's knocked out, the bell
  swings wild and the high note is halved.
- **Balance:** any four heroes should win, each a different way. Only attacking barely wins or loses.

## Heroes in this region

- **Rowan:** reads the bell-shift ledger and the schedule; the courier's pass opens checkpoints. Earns Courier's Mark
  from Wren.
- **Mara:** reads the casting pit and the alloy; works the foundry. Earns Temper.
- **Ilyan:** knows the garrison's calls; rings a false shift. Earns Muffle.
- **Tessa:** treats burns in the ration hall. Earns Burn Salve.
- **Brine:** the water stair, the canal basin and the sea gate. Earns Sea Gate.
- **Pell** (grain first): the convoy yard and the Hollin carters. Earns Ration Line.
- **Wenna** (family first): the ration hall and the Saltmere women. Earns Strike Call.

**Pair moments** (at The Full Bowl or in the field):
- Rowan and Wren, in the Tuning Hall: the scene of the act.
- Mara and Rowan after it: "She's not coming." "She's not stopping either. That's different."
- Ilyan and Brine on bells and drills.
- Tessa and Marta on feeding people under someone else's rules.
- Pell or Wenna and Brine on the coast's people working here.

## Where Act I ends and Act II begins

- **Act I ends:** the party knows the master bell is going to Aster. They know Voss means to ring every road from
  there. They know the towers can answer each other instead, if their voices are strong enough.
- **Act II (outline, to design later):** wake the other towers before the master bell is hung. Each region on the map
  has one, with its own voice:
  - Frostbell's monks, who ring out of turn;
  - Glasswind's kite-bells, gone still;
  - the Mirewood's lost voices;
  - the Cinder Marches, where the bronze comes from.
  Then **Aster**: the closed bridge, the changed square, and the finale with Voss and the master bell.
- **Wren** joins the party at the end of Act II, with what she learned inside.

## Assets to produce

Sizes match the current game; see `docs/ART-STYLE.md` and the station brief for the full rules.

| Asset | Size and format | Notes |
|---|---|---|
| Area backgrounds | 1376×688, WebP q90 | The Water Stair (dawn); Ration Row, the Foundry, the Tuning Hall each in **day** and **curfew**; the Gate Tower (evening) |
| Boss battle background | 1376×688 | The Gate Tower floor, the Gate Bell's cage on the right third, the left half open for four heroes |
| Ending background | 1376×688 | The western gate at night, the inland road running west |
| City chart (Map) | 1608×978 | Concord as an isometric cutaway city chart in the style of `assets/maps/saltmere-coast.webp`, no text |
| Walk sheets | 448×448, lossless | Wren, Marta, a Concord worker, a bell warden, Provost Hale, the foundryman, a Hollin carter |
| Portraits | ~230×230, framed like `rowanFace` | Wren (Act I look: soot, tuner's apron, her chalk), Marta, Provost Hale, the foundryman |
| Battle sprites (frames 0–2) | ~160–170 px tall, facing left | Bell warden, slag hound (glowing and cooled), Compact clerk, three tuning drones, Provost Hale |
| The Gate Bell | Large (like the Tide Engine), with a separate clapper | Frames: still, swinging, struck |
| Props | Small PNGs | Bell token (DAY / CURFEW), bell-schedule board, ration token, the empty casting pit's mould fragment, the crew list, Wren's fifth mark (if used) |

**Match field and battle versions** exactly (the station rule): the wardens, Hale and Wren look the same walking, in
battle and in portraits. Everything of Voss's is crimson with the bell.

## Save flags

Store progress under `state.concord`:
- `arrived`, `shift` ('day' or 'curfew'), `wardens`, `schedule`, `foundry`, `pit`, `wren`, `cantor`, `drones`,
  `clerk`, `hale`, `choice` ('open' or 'bell'), `done`;
- side quests `burns`, `bunk`, `crew`;
- the earned techniques, recorded in `state.tech` as now.

The world map's `concord` becomes visited on arrival.

## Done when

- **Levelling:**
  - levels 7–8 and the 14 capstones are in;
  - old saves above 1,600 XP get their points;
  - `tests/progression.js` covers the new tier.
- **The areas:** all 5 walk end to end on phones (both orientations) and desktop, in both shifts where an area has
  two. Feet are on the ground (the footing sweep).
- **The fights:**
  - each teaches its one thing;
  - the boss can be beaten by any four heroes in a different way;
  - only attacking barely wins or loses (`tests/sim.js` at the arrival XP).
- **The story:**
  - Wren is found (or her mark), the master bell's destination is learned, the choice is made, and Act I ends at the
    western gate;
  - the Part III choice and the station's bell choice each change what happens here.
- **Tests:**
  - a Concord route test that reaches every checkpoint;
  - its battles added to `battle-readability.js`, `panel-anchor.js` and the simulator;
  - its areas in `local-guidance.js`, and its keepsakes in `keepsakes.js`.

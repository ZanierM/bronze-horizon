# The Bronze Horizon: design brief

A turn-based adventure in warm pixel art with a navy-and-gold interface. It runs as one static page on GitHub Pages.

The story is told in a **Prologue** (three parts, in the Vale of Aster) and then **Acts**, each made of regions on a
world map. The Prologue leads into Saltmere Coast, the Drowned Station and Concord. The choice at Concord’s Gate Tower closes Act I. The western road beyond it belongs to Act II.

## Pillars

- **Walk, then decide.** You move freely through each scene with small walking sprites. Only Rowan and Mara walk
  the field; everyone else in the party appears in battle and in conversation, so the screen stays clear on a phone. Every battle is turn-based and uses the large battle sprites. Dialogue, portraits, HP and commands all stay inside the game screen. There are no forced cutscenes, and every story beat advances on a button press.
- **Every fight teaches one thing.**
  - Enemies are visible in the world before you reach them.
  - An "Enemy nearby" banner warns you, and you can always walk away.
  - Each enemy turn is announced on the hero's turn ("Harrow levels his halberd at Tessa").
  - The announcement names the answer ("Rowan's Cover can take it").
- **Choices cost something.** Each part has one choice you can manage. It leaves a lasting mark on the world and changes how Voss looks: capable or dangerous.
- **Readable anywhere.**
  - Supports the iPhone Duo folded and unfolded, desktop, touch and keyboard.
  - Respects safe areas and survives rotation.
  - Feet, weapons and targets stay above the command panel.
  - Every sound has a matching on-screen cue.

## The villain: First Warden Elian Voss

The harvest is failing, and reopening the old roads saves lives. Voss means to bind the signal towers of all three kingdoms to one master bell. That bell would open or close every bridge at his signal.

- **Silhouette:** tall, with a bell-shaped mantle, a bell-crested helm and a staff topped with a small bell, rim-lit in gold.
- **Signal:** three strikes, low-low-high. On screen this shows as gold rings from the tower and the caption **DONG · DONG · DING**.
- **First seen:**
  - **Prologue Part II:** his herald's order sends the first grain convoy east.
  - **Prologue Part III:** his posted order, then the man himself on the bell tower.
  - **Act I, Saltmere:** never in person. Only his crimson bell banners, his requisition orders and his soldiers.
- **How the threat becomes playable:**
  - **Part III:** you choose which wagon crosses under his order.
  - **Part III:** he closes his bridges to Aster folk because Aster refused his garrison.
  - **Saltmere:** his garrison has chained the fishing boats to carry his convoys. People are fed but can't work.
  - **Later (planned):** you find Aster's own bridge closed for the same reason.

## The Cantor (spoiler: keep it out of the game's text)

A gentle old bell-scholar with ink-stained fingers, a long grey coat and a satchel of tower rubbings. He is met at
Lighthouse Point, explains that every tower is one voice in a single old choir, and gives the party a tower rubbing
kit. He is secretly the main villain. Nothing in the game hints at that yet.

## Wren

Rowan's sister. She rang the First Bell on purpose, knowing what it would start, then left with Voss's grain convoy.
Her chalk marks (a wave, a bell with a line through it, an arrow) lead the party: the first on the guard hut by the Grain Road
gate, the second on the Cliff Road milestone ("She didn't walk. She sailed."), the third on the lighthouse door
("THE STATION STILL BREATHES. W.").

## The party

The party levels up together, so a reserve hero never falls behind.

- **Levels 1–8 come from XP** (0 / 100 / 260 / 520 / 760 / 1150 / 1600 / 2150). **Levels 9–12 come from Act II's four big
  wins,** one each: the Counterweight, Surveyor Ansel, the haulage winch and Glasswind's roll call. So Act II always has
  levels left to give, however much was done before it. Past level 8 the game stops showing XP and names the next win.
- **Every level gives something:** even levels (2–10) give every hero a skill to learn. Odd levels give the company a
  gift: 3 Rally, 5 Regroup, 7 Ultimates, 9 a point of Focus at the start of each fight, 11 room for a third point, and
  12 stronger ultimates. HP growth stops at level 3.
- **Skills:** six per hero, in two branches of three that open at levels 2, 4 and 6. Every hero learns five, so each
  build leaves one out. **No skill is a flat bonus.** It changes what a command does, or pays off when the player reads
  the enemy (stops a wind-up, hits an open foe, blocks a hit). Any camp lets a hero forget and choose again. Techniques
  are separate and swapped at a camp, the inn or from the Menu.
- **Equipment:** a weapon, an armour and an accessory per hero. Each piece does one thing in a fight. Eight are for sale
  for marks and the rest are found or won. Returning a piece refunds it in full.
- **XP and marks:** discoveries, rescues and the first win of each fight pay once.
- **Where it lives:** levels, skills and ultimates in `skills.js`, gear in `outfitter.js`. `tests/skills-gear.js` checks
  that each one does what its text says, and fails if a new one has no check.
- **Older saves:** update 36 replaced mastery paths, forging, crafting and gear sets with the above. A save from before
  it keeps its level and every skill that still exists, gets its marks back, and is told once.

- **Prologue:** four heroes; three fight at once. You pick the three at a camp fire and can swap them freely.
- **Act I:** four heroes fight at once and up to two wait on the bench (see *Act I rotation* below). The inn is the
  camp in Saltmere: party, techniques and pair talks.

### Prologue heroes

- **Rowan:** courier.
  - Silhouette: red scarf, sword.
  - Stake: his sister, who rang the First Bell knowing what it would start.
  - In battle: sword strikes and **Cover** (takes an ally's hit and strikes back).
  - Exploring: reads route marks and spots forged dispatches.
  - Technique choice: Riposte (strikes back for 14) or Bulwark (takes a quarter of the hit).
- **Mara:** smith.
  - Silhouette: red braid, hammer.
  - Stake: she repaired the tower key for Rowan's sister and kept the secret.
  - In battle: hammer; breaks armour and shields.
  - Exploring: repairs or releases mechanisms.
  - Technique choice: Sunder (19 damage, then +5 on the next two hits) or Fault Line (27 damage at once).
- **Ilyan:** wind mage.
  - Silhouette: teal hair, robes.
  - Stake: he trained under Voss.
  - In battle: **Gust** interrupts a wind-up and knocks the enemy off balance.
  - Exploring: raises signal flags and carries voices on the wind.
  - Technique choice: Gale (16 damage) or Crosswind (10 damage, and the slowest ally's skill recharges a turn).
- **Tessa:** field medic.
  - Silhouette: wide straw hat, satchel, staff.
  - Stake: patients first, then everything else.
  - In battle:
    - **Mend** heals and cures.
    - **Prepare** (free) is her move when everyone is healthy: it pre-empts the next bleed or bell, softens the next hit and recharges Mend like Guard.
  - Exploring: treats patients.
  - Technique choice: Poultice (24 HP to one ally, can revive) or Field Kit (12 HP to everyone).

### Act I heroes

- **Pell or Wenna** (Steel), depending on the Part III choice. They join in Saltmere Village.
  - **Pell**, carter (grain first): his wagon came back empty from Hollin and the garrison wants it too.
    Grain Sack (damage and daze) or Cart Shield (halves the party's next hits). Tag-in: Cart Block.
  - **Wenna**, fisherman's wife (family first): she joins to get her husband's boat back.
    Rally (+4 to everyone's next hit) or Gutting Knife (strikes an exposed foe and leaves it vulnerable).
    Tag-in: Rally Call.
- **Brine** (Steel), harpooner. Met on the Salt Flats; she joins after Harbourmaster Quell.
  Harpoon (damage, pulls a foe out of the back row and interrupts its wind-up) or Barbed Line (stronger, exposes
  the target). Tag-in: Harpoon Pull.
- **How each one shows their role.** Pell joins in a short scene (he lifts his wagon while Mara wedges the cracked
  wheel; "somebody has to stand at the downhill end"), Wenna in one where a single whistle sets the whole quay moving.
  The join message names what they do in battle. Their first fight then opens with their move on the whole line
  (Pell's cart halves the next hits; Wenna's call adds +4), from the bench if they're benched, and says how to use it
  again; once only. Brine, still a guest, helps in the eel fight: after its first dive (the fight's lesson), as it
  resurfaces her line drags it into the shallows, open (+6) for that round. She joins after Quell saying what her line
  does.

**Pair moments:**
- **Rowan & Mara:** the tower key (camp), and the mastery spar.
- **Rowan & Ilyan:** Voss on the tower.
- **Rowan & Tessa:** her recruitment (asks to treat Pip first), and camp.
- **Mara & Ilyan:** "a broken order" (camp).
- **Mara & Tessa:** the brake and Pip.
- **Ilyan & Tessa:** the bell he can't stop answering (camp).
- **Saltmere inn:** five pair talks between the Prologue heroes and Pell or Wenna, and Brine. A talk waits until
  both of its heroes have joined.

## Story so far, and what's next

### Prologue · Part I · The First Bell (playable)
- Festival in Aster, the parcel for Mara, the mill lane and the thorn wolf.
- An optional festival favour: Bram asks Rowan to carry a honey cake to his son Pell on the coast road. In Part III,
  Pell recognises it and Tessa keeps the honey as a salve (Tessa's Mend recharges a turn faster in the boss fight).

### Prologue · Part II · The sky road (playable)
- Ilyan, the bronze warden and the sentinel. Mara's upgrade matters against the sentinel's grip.
- After the First Bell rings, Voss's herald sends the first convoy east under crimson banners. Wren leaves with it.

### Prologue · Part III · The Grain Road (playable)
- A jammed coast road, a toll gate and one wagon per bell.
- Meet Tessa treating a carter, Pell. Help her reach a second patient, Pip, who is behind a cart guarded by a road
  wolf. Mara releases the seized brake, and only then does Tessa ask to join.
- Voss's bell, his silhouette, and his order over the gate.
- **Choice:**
  - **Grain first:** Hollin is fed and Voss shows his competence. Wenna and Pip turn back and settle in Aster.
    Pell joins in Saltmere.
  - **Family first:** Wenna's family goes home to Saltmere and Voss shows the danger. Pell's grain is impounded and
    he returns to Aster without his wagon. Wenna joins in Saltmere.
- Camp, then the boss: **Captain Harrow**.
- The gate stays open afterwards. Wren's chalk mark points down the coast, and the world map opens on the road to
  Saltmere.

### Act I · The Answering Towers

**Region 1 · Saltmere Coast (playable).** The full brief is `docs/locations/01-saltmere.md`.
- Five areas in walking order: Cliff Road, Saltmere Village (the hub, with the Lantern & Gull inn as camp), the Salt
  Flats, the Seized Harbour and Lighthouse Point.
- The first sight of the sea, Voss's reach (the chained boats), Wren's second and third marks, and the Cantor.
- Side quests: the salt-rakers' fevers (Tessa), a forged requisition order (Rowan spots the smudged seal), the
  inn sign blown into the harbour, and the store (Wenna's key, or the crate Pell moves). Each ends with a **keepsake**,
  a small lasting battle effect listed in Menu › Keepsakes (with hints for the ones not found yet):
  - Nessa's spare net (the forged order): once a fight, the first hero a foe would knock out stays up with 1 HP.
  - Willow bark (the fevers): Tessa's Mend heals 6 more.
  - Linn's painted gull (the inn sign): each hero's first hit in a fight gains +3.
  - Coil of dry rope (Pell) or the store's spare cloth (Wenna): the bell restores half the bench's health, not a third.
  Owning one is read from the quest's flag, so saves that finished a quest earlier have its keepsake.
- Fights: Saltgulls (a flock: while two or more fly together, single hits are halved and they all mob one hero; Sweep
  hits every gull and scatters them for the round), shore crabs (shells Mara breaks; their claws punish hitting through
  the shell), a tide eel (dives on alternate rounds: leave the water still and it comes up open, strike it and it comes up in a frenzy),
  toll cutters (back to back they halve every hit; every second round both close on one hero, and blocking the first
  blade opens them both), and the boss.
- **Boss: Harbourmaster Quell and the Boom Crane**, a three-round cycle:
  1. **Chain sweep** hits the front row for 32. Guard halves it.
  2. **Hook** lifts one hero off the quay and drops them: 36 damage and a lost turn. Rowan's Cover cuts the line,
     or **Signal Brine** and her harpoon knocks the hook clear. Either way Quell stumbles and is open next round.
  3. **Whistle** calls a fresh cutter. Ilyan's Gust drowns it out and throws Quell off balance, so he loses his
     next move (the chain sweep). A cutter who does arrive screens Quell and halves hits on him.

  Below half HP the crane's gear is exposed, and Mara's skill breaks it so the hook can't rise again.
  The short intent line names the answer the party can still give this round (Rowan's Cover while he hasn't acted,
  else Signal Brine; Ilyan's Gust while it's ready), Quell's label shows a counter once it's set ("Brine ready",
  "Rowan covering"), and his turn says whether it worked.
  Every Saltmere foe gets 30% more HP for facing four heroes. In `tests/sim.js` only attacking loses,
  and answering his moves leaves about 87% (Harrow: 82%).
- Ends with Brine's boat leaving for the Drowned Station.

**Region 2 · The Drowned Station (playable).** The full brief is `docs/locations/02-drowned-station.md`; its notes
say where the build differs. The code is `drowned.js`, the art `assets/drowned/`.
- Five areas: the Channel (the half-sunk roof, Brine's boat and the bell cage), the Roof Gallery (the hub, with the
  **Keepers' Mess** as camp), the Pipe Hall, the Ledger Vaults and the Engine Deep.
- **The tide** is station-wide and shown by a LOW/HIGH gauge in the place label. The Pipe Hall's sluice wheel (seized
  until Mara frees it) drains or floods the station; the water line rises or falls into place. At high tide the Pipe
  Hall is walked along its catwalk and Brine rows the keepers' punt to the vaults; at low tide the floor, the vault
  door and the engine hatch are clear. The sentries wake on the drained floor.
- Story: Ione and the keepers, the garrison's requisition, Ilyan listening through the speaking pipes, the route
  ledgers' record of **the Sinking** (three kingdoms gave the roads to the sea so no one bell could rule them), the
  Cantor arriving soaked to read the oldest hand, **Wren's fourth mark** (a struck-out bell and an arrow east, to
  Concord), and Rowan copying the engine's valve order (optional: it marks the governor from the start).
- The vault divers wait for low water, so they (and the reading desk they guard) are there only at low tide. The
  engine hatch opens once the divers (who carry its key) are beaten and the ledger and the mark are read.
- Side quests, each with a keepsake:
  - The damp lung (Tessa): the dry herbs are on the vaults' top shelf, reachable only at high tide by Brine's punt.
    **Dried sea-lavender:** Tessa's Prepare also restores 6 HP to everyone it readies.
  - A voice in the pipes (Ilyan): find the pump-room pipe, then talk Sella out once the hall is drained.
    **The keeper's brass whistle:** the far bell tolls every third round instead of every fourth.
  - The stores: Wenna (family first) reads Saltmere names on the garrison's sacks and talks the guard into sending
    them home; Pell (grain first) carries Brine's boat stores down to the hungry keepers. **Hardtack ration:** heroes
    on the bench recover 5 HP every round.
- Fights (each teaches one thing):
  - **Silt lampreys** (the arrival): each latches onto a hero and drains them harder every round, healing itself and
    halving hits while it holds on. Tagging that hero out shakes it off (it loses its turn and lies open, +6); a hero on Guard can't
    be latched. Focusing one lamprey or tagging wins; spreading hits loses.
  - **Drowned sentries** (the Pipe Hall floor): one sleeps (hits halved) while the other wakes and swings for 38.
    Block the fist and the arm jams, open for a round; let it land and the sentry stays awake.
  - **Garrison divers** (the vaults): a lit flare marks a hero for +10 on every hit and its glare halves the
    party's own. Ilyan's Gust blows it out (or
    stops it being lit); dropping the diver who lit it puts it out too.
- **Boss: the Tide Engine and Sluicemaster Dace**, a three-round cycle:
  1. **Intake** soaks the two heroes nearest the engine: the next Discharge hits them twice as hard. Tag a soaked
     hero out (the fresh one comes in dry), or Mara's skill springs a floor sluice and drains everyone.
  2. **Pressure** builds. Ilyan's Gust on the engine (or his Updraft tag-in) vents it: the Discharge is halved.
     Brine's harpoon on the engine (or her tag-in) jams the valve: no Discharge this cycle.
  3. **Discharge** hits everyone for 34 (17 vented). Guard halves it. Easing the Pressure opens the engine that
     round; an unanswered Discharge shuts its plates (hits halved) for the Intake after it.

  Dace swings a valve key (28) and works the lever: knock him out and every Discharge is halved. Below half the
  engine's casing buckles and the **governor wheel** is exposed (marked from the start if Rowan copied the valve
  order): Mara's skill breaks it at once, ending the Intakes and opening the works (+6 on every hit). Family first:
  the fed garrison sends two divers below half; grain first: nobody comes. In `tests/sim.js` (1200 XP)
  only attacking loses; answering its moves leaves about 70%.
- **The bell choice** at sunset: **Silence** it (Mara drives out the striker; at dusk a garrison officer burns the
  keepers' ledgers in reply: Voss is dangerous) or let it **Answer** (Saltmere's lighthouse answers; at dusk an
  engineer charts the station "repaired, awaiting crew": Voss is capable). Either way Brine's boat follows the
  causeway posts east towards Concord.
- Pair talks at the Mess: Mara and Brine on the sluice, Ilyan and Tessa on Abel, Brine and Pell or Wenna on the coast.
  Rowan and the Cantor talk over Wren's handwriting in the vaults.

**Region 3 · Concord.** Brine follows the causeway to the Water Stair. The party reads the shift schedule, investigates the empty casting pit and finds Wren tuning bells. She stays with the workers. The master bell has gone west to Aster.

Ration Row, the Foundry and the Tuning Hall change between day and curfew. The Full Bowl offers party changes and conversations. The Gate Bell changes initiative on its first low note, summons wardens on the second (they steady the bell and halve hits on it) and causes ringing on the high note. The stair wardens read a hero's second plain Attack in a row. The player can silence it, break its clapper or defeat Hale to weaken the high note. Choosing who keeps the rope changes the departure and Marta’s report back in the city. Region progress is saved under `state.concord`. See `docs/locations/03-concord.md`.

### Act II · Frostbell Peaks

From Concord, the party travels through Kettle Post, the Long Span, House of Ropes, Underbridge and Reply Court. The last haul brings up either the six watch families or the seed. Orra reports the consequences back at the post.

After the winch patrol, the two ladders on the Long Span reach a maintenance walk. The lamp loft puzzle awards 25 XP once. Both the lit shutters and the service stair must be unlocked to ride the chain between the loft and Underbridge. The chain is optional.

### Act II · Glasswind Steppe
The party follows a shared brake line from Kite Yard to Signal Tor. Both approaches join at the Weighhouse. The cargo result and the warning are independent. The return journey leads to a different rescue for each warning, then reunites the crews at the yard.

### Later (planned, not designed in detail)
- The world map already names the regions still to come once rumours reach them: the Cinder Marches (seeded by the "OCHRE FOUNDRY" ingots in Saltmere's harbour) and the Mirewood.
- **The full proposed ending** (spoilers) is in `docs/story/ending.md`: the Cantor's motive, the route home, both final
  bosses, how every saved choice pays off, and the epilogue.
- **The Master Bell:** Aster's own bridge is closed by garrison order, and the familiar town square has changed. A
  confrontation with Voss in the master tower, where his bell signal controls the fight's turn order and Ilyan can
  contest it.
- **Ending:** the towers answer each other instead of one master bell. That is slower and more argumentative, and
  some winters will be hungry. Each town's bell rope has a keeper chosen by that town.

## World map and rumours

An illustrated map of the bronze roads (`world.js`, art in `assets/maps/bronze-roads.webp`), opened from the field
Menu, at camp, at the inn, at the end of the Prologue and on the crossing. Once the party reaches Saltmere, **Coast map**
switches to a chart of the five Saltmere areas (`assets/maps/saltmere-coast.webp`): gold routes are open, dashed ones
blocked, and tapping a place says how to get there. Places show in three states: **visited** (named, in colour), **heard of** (named in ink, with the rumour
that named them) and **uncharted** (faint land, no name). Townsfolk rumours add places. Nothing past what a rumour
has named is ever labelled, so the map shows how big the world is without giving the story away.

## Combat rules

- **Every fight asks a question.** Answer what the enemy shows and it opens up (+6 on every hit) or loses its move;
  ignore it and it takes half or hits harder. Attack alone loses to every boss, and
  costs about half the party's HP elsewhere from Part II on. A party without gear can still win every fight by
  answering it. If a fight can be won without its trick, change the fight; don't add HP.
  - The label over a foe names the move and its damage ("Claw 32 → Rowan"), and anything that halves hits is marked
    **½** on its plate and explained before the hit is confirmed.
  - The trick shows by round two. After a loss, the defeat card says what would have answered that enemy.
- **Break bar:** one bar for the enemy's side, under their health plates: three notches for a boss, two for anyone else
  (four for the Counterweight, whose every move has an answer). It pays for reading the enemy, never for plain damage.
  - A move with an answer is marked with a gold **◆**. Block it (Guard, Cover or Answer; Prepare for bleeding and
    ringing), stop it, slip it or give the fight's own answer, and a notch fills. So does splitting a shell, smashing a
    weak point or silencing a chime in order. Each enemy move counts once, and each hero can fill one notch a round.
  - **A full bar breaks everyone on their side.** What they were doing stops, shells and grips fall away, they can't act
    for the rest of this round or the next, and every hit deals ×1.5. Then they recover and the bar starts empty.
  - Bosses have the HP to be broken about once, twice for a party without gear. Attack alone never breaks a boss.
  - A new move, enemy or shield must say how it fills the bar: `Break.worth` in `break.js` decides both the ◆ and the
    notch, so the bar never moves by a rule the player can't see. A fight's own rules use `notches` and `onBreak`.
- **Turn order:** heroes act in party order, then the enemy acts. The portraits along the top show the order and whose turn it is.
- **Commands:** Attack, Skill and Guard. A skill needs two more turns to recharge after use (shown as "skill ⟳2"); Guard halves the next hit and recharges the skill a turn faster.
- **Affinities:** Forge (Mara, Warden, Sentinel) beats Steel (Rowan, beetles, Harrow), Steel beats Wild (Ilyan, Tessa, hounds, wolves), Wild beats Forge. Heroes' hits are ×1.25 when strong and ×0.8 when weak; enemies' hits ignore affinity.
- **Tips** show the first time a pattern is met and again on a retry; winning marks them learned. On a phone a
  turn with a new tip opens its folded intent so the tip is seen. The first fight with a bench explains Tag and the bell.
- **Landscape phones:** the command panel holds one short line, the threat and what this hero can do about it
  ("Charge → Mara · Rowan can Cover"), above a command bar that widens to fit its commands (labels wrap only on the
  smallest phones). Tapping the line opens the full intent and tip in a box placed where it hides the least, never
  over a foe, its warning or its health plate. A foe standing low on the right steps up clear of the bar.
- **The command panel stays put:** in every battle state (commands, Skill, target, Tag, the action, the enemy's
  turn) the panel keeps its place and width, so a tap changes the menu without moving it; only its top edge moves
  as the text grows or shrinks. Bottom right on phones in landscape and on larger screens, full width on upright
  phones, centred in the Mill Pond fight.
- **Targeting:** with one foe that can be targeted, Attack and damaging skills strike at once. The target screen
  (with its damage preview, ◀ ▶ and Back) appears only for a real choice, or for a lone target that would punish the
  hit (the eel under the water).
- **Pace:** a plain hit the player has seen before, and an enemy turn with one plain hit, are held briefly; breaks,
  knockouts, statuses and set pieces keep the longer hold. Any tap or Enter skips ahead, and Battle speed halves it all.
- **Second outcomes:** the Briar Hounds can be beaten while the cart horse bolts. Her label and the hound going for
  her warn that the next snap makes her bolt, and the victory card says "Horse saved" or "Horse lost" apart from the win.
- **Attack motion:** every attack has four beats: a lean back with the wind-up frame, the strike, contact with a
  short hit-stop, and an eased step back in the recovery frame. Rowan, Tessa and Wenna take a short, grounded step
  (about a fifth of the gap); Mara and Pell rise, plant and slam, and the ground shakes; Ilyan's wind and Brine's
  harpoon stay in their stance and the gust or line flies. Foes still close most of the gap, with the same beats.
  The damage number, the HP change, the spark and the target's flinch all land on contact (`ATTACK_BEATS` in
  `battle.js`).
- **New commands** (Sweep, Kick, Tag, Signal Brine…) glow until the player has used each once.
- **Damage numbers** say why a hit was bigger or smaller: strong, weak, halved, or shell/shield broken, or ×1.5 on a broken enemy.
- **Code:** every battle runs on one engine in `battle.js`. A fight is a definition in `FIGHTS` (party, foes and where they stand, what each foe telegraphs each round, tips, and hooks for its own rules); the Grain Road and East Gate definitions are in `battle.js`, the Vale's in `vale.js` and Saltmere's in `saltmere.js`. Cover, guard, cooldowns, dodges, statuses, previews, intent labels and the turn order work the same way in every fight. Balance is measured with `tests/sim.js`.
- **Statuses:**
  - **Bleed:** 4 damage per round for 2 rounds.
  - **Deaf:** no skills next round.
  - **Ready:** from Prepare; blocks the next status and softens the next hit by 4.
  - **Shield wall:** the enemy takes half damage.
  - **Cracked:** +5 damage on the next hits.
- **Road wolf** (the tutorial fight, with Tessa as a guest): it alternates a bleeding bite with a lunge. Prepare and Mend are what it teaches.
- **Captain Harrow** (boss, 224 HP) repeats a three-round cycle:
  1. **Halberd thrust** at the back-line hero. Rowan's Cover takes it. He shows the shield wall is next, so Mara's skill
     is worth holding.
  2. **Shield wall** halves your hits and makes his land harder. Mara's skill breaks it and leaves him open (+6).
  3. **Signal bell** hits everyone and deafens them. Ilyan's Gust knocks it away and drops the shield. Tessa's Prepare plugs ears, and Mend clears Deaf afterwards.

  Below half HP, his hits grow stronger. Any three heroes can win, but each team wins a different way.
- **Mastery:** a road wolf rematch at camp (170 HP, frenzy). Winning grants **Steady Hands**: every hero's skill recharges a turn faster.
- **Victory card:** after every win, the XP and marks earned, a bar to the next level (or the win that gives it), and any
  level gained with what it brings. If a hero can learn a skill, the card names one and says what it does: **View** opens
  Skills over the card and returns to it, which then says what was learned. Rewards are paid once, when the card first
  shows. It waits for Continue.
- **Defeat:** Retry (full health) or Step back to the field.
- **Respec:** techniques and party are swapped freely at the camp fire, or from the field Menu (which doesn't heal).
- **Battle speed and sound:** from the field Menu, available from the first step of the game. Fast plays battles at
  double speed and changes only how long they take to watch.

## Act I rotation

- Four heroes fight and up to two wait on the bench. The camp's (or inn's) Party screen chooses the four; the
  lineup keeps the Prologue party first, then everyone else in the order they joined.
- **Tag:** swap a fighter for a bench hero. Each hero arrives with their own tag-in move: Rowan's Cut In (strikes
  and covers), Mara's Drop Hammer (strikes and cracks), Ilyan's Updraft (breaks a wind-up), Tessa's Hand-off (heals
  the hero she replaces), Brine's Harpoon Pull, Pell's Cart Block, Wenna's Rally Call.
- **The bell:** every fourth round (every third with the keeper's whistle) a bell restores the bench: a third of
  their HP back, statuses cleared and skills recharged. There is no bench display in battle, to keep the scene clear: the Tag screen lists the bench with
  their HP and says how many rounds until the bell.
- **Step-ins:** a fallen fighter is replaced from the bench.
- With four fighters, Act I's foes have about a third more health.

## Saves and return

- **Where next:** one objective at a time, each in an area (`objective()` in `game.js`). The Quest panel and the
  title's Continue line both read it: in the objective's area they give the local instruction; anywhere else the first
  step of the shortest open route there, by its landmark ("Follow the cart road east to Mill Pond"), then the objective.
  Routes open with the story (the tollhouse door, the footbridge, the Salt Flats back gate). Continue adds where the
  party stands ("On East Cart Road. Next: …"). Guidance names places, never what's waiting there.
- **Autosave:** saved on every scene change, every pause in walking, and when the page is hidden. The key is unchanged (`bronze-horizon-stage1-v1`), so old saves keep working.
- **Talk markers:** a small speech marker over each person with something new to say; it goes once you've talked
  and comes back if they have something else to say.
- **Title screen:** the opening illustration (`assets/opening.webp`) with Begin adventure, or Continue and New
  adventure for a returning player, the chapter and place they left off in ("Prologue · Part III · The Grain Road")
  and what to do next.
- **Act I flags** live under `state.saltmere` (`arrived`, `recruit`, `mark2`, `mark3`, `quell`, `brine`, `cantor`,
  `done`, and the side quests `fevers`, `forgery`, `sign`) and `state.drowned` (`arrived`, `landed`, `tide`,
  `lampreys`, `ione`, `pipes`, `wheel`, `sentry`, `divers`, `ledger`, `cantor`, `mark4`, `valveOrder`, `engine`, `bell`,
  `done`, and the side quests `lung`, `trapped`, `stores`).
- **Lasting world changes:**
  - The Grain Road gate stays open after the boss.
  - The choice decides who appears in Aster's square (Wenna and Pip, or Pell) and who joins in Saltmere.
  - Saltmere's harbour shows its boats freed after Quell.
  - The station keeps the tide it was left at, and its bell stays silenced or answering.
  - Bram remembers whether you carried the cake.
- **Fast travel:** from the field Menu's world map, any visited region with an open route from here (`canTravel` in
  `world.js`). It follows the same story gates as walking.
- **Save backup:** `backup.js`. A restore keeps the save it replaces as the previous save.
- **Backtracking:** you can walk all the way back: Aster ↔ mill lane ↔ mill ↔ sky road ↔ Grain Road ↔ Saltmere's five
  areas, and Brine's boat sails between Lighthouse Point and the station whenever you like.

## Playable now vs planned

| Playable now | Planned |
|---|---|
| Prologue Parts I–III and Act II through Glasswind Steppe | Cinder Marches |
| Act I, regions 1–3: Saltmere Coast, the Drowned Station and Concord | The other regions on the world map |
| Six heroes (Pell or Wenna), party select, techniques with previews and respec | The Master Bell, the Voss fight and the ending |
| Act I rotation: four fighters, bench, tag-ins and the bell | Aster's closed bridge (set up by Voss's line in Part III) |
| Road wolf, Captain Harrow, Quell and the crane, the Tide Engine and Dace, wolf spar and Sentinel mastery trial | More mastery fights |
| Voss's order, signal, silhouette and two-way choice | Pair moments for later regions |
| World map, rumours, MP3 audio and synthesised effects | Further regional scores |
| Bram's honey cake → Pell → Tessa's salve; Wren's marks; the Cantor | |

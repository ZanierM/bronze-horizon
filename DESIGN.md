# The Bronze Horizon: design brief

A small, complete turn-based adventure of about 2–3 hours over five short chapters. It is warm pixel art with a navy-and-gold interface and runs as one static page on GitHub Pages.

## Pillars

- **Walk, then decide.** You move freely through each scene with small walking sprites. Every battle is turn-based and uses the large battle sprites. Dialogue, portraits, HP and commands all stay inside the game screen. There are no forced cutscenes, and every story beat advances on a button press.
- **Every fight teaches one thing.**
  - Enemies are visible in the world before you reach them.
  - An "Enemy nearby" banner warns you, and you can always walk away.
  - Each enemy turn is announced on the hero's turn ("Harrow levels his halberd at Tessa").
  - The announcement names the answer ("Rowan's Cover can take it").
- **Choices cost something.** Each chapter has one choice you can manage. It leaves a lasting mark on the world and changes how Voss looks: capable or dangerous.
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
  - **Chapter II:** his herald's order sends the first grain convoy east.
  - **Chapter III:** his posted order, then the man himself on the bell tower.
- **How the threat becomes playable:**
  - **Chapter III:** you choose which wagon crosses under his order.
  - **Chapter III:** he closes his bridges to Aster folk because Aster refused his garrison.
  - **Chapter V:** you find Aster's own bridge closed for the same reason.

## The party

Four heroes; three fight at once. You pick the three at a camp fire, and you can swap them freely. Nobody levels up, so a reserve hero never falls behind.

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

**Pair moments:**
- **Rowan & Mara:** the tower key (camp), and the mastery spar.
- **Rowan & Ilyan:** Voss on the tower.
- **Rowan & Tessa:** her recruitment (asks to treat Pip first), and camp.
- **Mara & Ilyan:** "a broken order" (camp).
- **Mara & Tessa:** the brake and Pip.
- **Ilyan & Tessa:** the bell he can't stop answering (camp).

## Five-chapter scope

### I · The First Bell (playable)
- Festival in Aster, the parcel for Mara, the mill lane and the thorn wolf.
- **New:** an optional festival favour. Bram asks Rowan to carry a honey cake to his son Pell on the coast road. In Chapter III, Pell recognises it and Tessa keeps the honey as a salve (Tessa's Mend recharges a turn faster in the boss fight).

### II · The Eastern Crossing (playable)
- Ilyan, the bronze warden and the sentinel. Mara's upgrade matters against the sentinel's grip.
- **New:** after the First Bell rings, Voss's herald sends the first convoy east under crimson banners. The answering light gives Rowan's sister a destination (the Drowned Station), and she leaves with the convoy.

### III · The Grain Road (playable, new)
- A jammed coast road, a toll gate and one wagon per bell.
- Meet Tessa treating a carter, Pell. Help her reach a second patient, Pip, who is behind a cart guarded by a road wolf. Mara releases the seized brake, and only then does Tessa ask to join.
- Voss's bell, his silhouette, and his order over the gate.
- **Choice:**
  - **Grain first:** Hollin is fed and Voss shows his competence. Wenna and Pip turn back and settle in Aster.
  - **Family first:** Wenna's family goes home and Voss shows the danger. Pell's grain is impounded and he returns to Aster without his wagon.
- Camp, then the boss: **Captain Harrow**.
- The gate stays open afterwards. Rowan's sister's chalk mark points down the coast.

### IV · The Drowned Station (planned)
- A tidal signal station, half underwater.
- The field abilities open the way: Mara opens flood sluices, Ilyan carries voices through the pipes, Rowan reads the old route ledgers, and Tessa treats the station keepers.
- It reveals why the roads were lowered: the old kingdoms sank their own roads to stop one bell from ruling them.
- It reveals what Rowan's sister knew: ringing the First Bell would wake the network.
- Boss: the station's tide engine. The Chapter III choice changes who is waiting there: Pell's impounded grain fed the garrison, or Saltmere's people help you.

### V · The Master Bell (planned)
- Aster's own bridge is closed by garrison order, and the familiar town square has changed.
- A confrontation with Voss in the master tower. His bell signal now controls the fight's turn order, which Ilyan can contest.
- **Ending:** the towers answer each other instead of one master bell. That is slower and more argumentative, and some winters will be hungry. Each town's bell rope has a keeper chosen by that town.

## Combat rules (Grain Road system)

- **Turn order:** heroes act in party order, then the enemy acts.
- **Commands:** Attack, Skill and Guard. A skill needs two more turns to recharge after use (shown as "skill ⟳2"); Guard halves the next hit and recharges the skill a turn faster.
- **Affinities:** Forge (Mara, Warden, Sentinel) beats Steel (Rowan, beetles, Harrow), Steel beats Wild (Ilyan, Tessa, hounds, wolves), Wild beats Forge. Heroes' hits are ×1.25 when strong and ×0.8 when weak; enemies' hits ignore affinity.
- **Tips** show the first time a pattern is met and again on a retry; winning marks them learned.
- **Code:** every battle runs on one engine in `battle.js`. A fight is a definition in `FIGHTS` (party, foes and where they stand, what each foe telegraphs each round, tips, and hooks for its own rules); the Grain Road and East Gate definitions are in `battle.js`, the Vale's in `vale.js`. Cover, guard, cooldowns, dodges, statuses, previews, intent labels and the turn order work the same way in every fight. Balance is measured with `tests/sim.js`.
- **Statuses:**
  - **Bleed:** 4 damage per round for 2 rounds.
  - **Deaf:** no skills next round.
  - **Ready:** from Prepare; blocks the next status and softens the next hit by 4.
  - **Shield wall:** the enemy takes half damage.
  - **Cracked:** +5 damage on the next hits.
- **Road wolf** (the tutorial fight, with Tessa as a guest): it alternates a bleeding bite with a lunge. Prepare and Mend are what it teaches.
- **Captain Harrow** (boss, 150 HP) repeats a three-round cycle:
  1. **Shield wall** halves your hits. Mara's skill breaks it.
  2. **Halberd thrust** at the back-line hero. Rowan's Cover takes it.
  3. **Signal bell** hits everyone and deafens them. Ilyan's Gust knocks it away and drops the shield. Tessa's Prepare plugs ears, and Mend clears Deaf afterwards.

  Below half HP, his hits grow stronger. Any three heroes can win, but each team wins a different way.
- **Mastery:** a road wolf rematch at camp (130 HP, frenzy). Winning grants **Steady Hands**: every hero's skill recharges a turn faster.
- **Defeat:** Retry (full health) or Step back to the field.
- **Respec:** techniques and party are swapped freely at the camp fire.

## Saves and return

- **Autosave:** saved on every scene change, every pause in walking, and when the page is hidden. The key is unchanged (`bronze-horizon-stage1-v1`), so old saves keep working.
- **Resume note:** the title screen gives a specific note, for example "Pip is still behind the third cart, and its brake is seized."
- **Lasting world changes:**
  - The Grain Road gate stays open after the boss.
  - The choice decides who appears in Aster's square: Wenna and Pip, or Pell.
  - Bram remembers whether you carried the cake.
- **Backtracking:** you can walk all the way back: Aster ↔ mill lane ↔ mill ↔ sky road ↔ Grain Road.

## Playable now vs planned

| Playable now | Planned |
|---|---|
| Chapters I–III end to end | Chapter IV: The Drowned Station |
| Four heroes, camp party select, techniques with previews and respec | Chapter V: The Master Bell, the Voss fight and the ending |
| Voss's order, signal, silhouette and two-way choice | Chapter V: Aster's closed bridge (set up by Voss's line in III) |
| Road wolf, Captain Harrow, mastery spar | More mastery fights (sentinel rematch with a changed pattern) |
| Bram's honey cake → Pell → Tessa's salve | Pair moments for Chapters IV–V |
| Open gate, Aster NPCs and resume notes | Recorded audio and music (the current sounds are synthesised effects) |

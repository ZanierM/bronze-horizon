// Levels, skills and ultimates: every way a hero gets stronger, apart from gear (outfitter.js).
// Even levels: each hero learns one skill. Odd levels: the whole company gains something. Nothing here is a flat
// bonus: a skill changes what a command does, and pays off when the player reads the enemy.

// Levels 1–8 come from XP. Levels 9–12 come from Act II's big wins, one each, however much was done on the way.
const LEVELS = [0, 100, 260, 520, 760, 1150, 1600, 2150];
const MILESTONES = [['frost/weight', 'beat the Counterweight'], ['frost/surveyor', 'beat Surveyor Ansel'], ['glass/winch', 'stop the haulage winch'], ['glass/roll', 'answer every name in Glasswind']];
const MAX_LEVEL = LEVELS.length + MILESTONES.length;
// state.v.level is the level an older save had already reached, so nobody ever goes down.
const level = () => {
 const wins = MILESTONES.filter(([id]) => state.xpGot?.includes(id)).length;
 return Math.min(MAX_LEVEL, Math.max(LEVELS.filter(x => state.xp >= x).length, wins && LEVELS.length + wins, state.v?.level || 0));
};
// How the next level is reached: XP on the way to 8, then the next big win.
const nextLevel = () => {
 const L = level();
 return L < LEVELS.length ? state.xp + ' / ' + LEVELS[L] + ' XP' : L < MAX_LEVEL ? 'Next: ' + MILESTONES[L - LEVELS.length][1] : 'Highest level';
};
// XP stops counting at level 8, so rewards stop mentioning it.
const xpNote = n => level() < LEVELS.length ? '+' + n + ' XP · ' : '';
const GIFTS = {
 3: ['Rally', 'New Focus order: restore 6 HP to every standing hero.'],
 5: ['Regroup', 'New Focus order: every skill recharges by a turn.'],
 7: ['Ultimates', 'Every hero has one. It costs 2 Focus, once per fight.'],
 9: ['Opening Focus', 'Start every fight with 1 Focus.'],
 11: ['Deep Focus', 'Focus holds 3, so one carries over after an order.'],
 12: ['Greater ultimates', 'Every ultimate is stronger.']
};
const giftText = L => GIFTS[L] ? GIFTS[L].join(' · ') : L % 2 === 0 && L <= 10 ? 'Every hero can learn a skill.' : '';

// Health grows to level 3 and then holds, so the fights tuned there keep their balance.
const growth = () => Math.min(level(), 3) - 1;
const hasSkill = (h, name) => !!state.skills?.[h]?.includes(name);
const partyIds = () => ['rowan', ...(state.joined ? ['mara'] : []), ...(state.mage ? ['ilyan'] : []), ...(state.tessa ? ['tessa'] : []), ...saltRoster()];
// One skill at each even level: three by the end of Act I's second region, five of the six at level 10.
const treeSize = h => TREE[h].paths.reduce((n, p) => n + p.tiers.length, 0);
const skillLevel = tier => 2 * (tier + 1);
const skillSlots = h => Math.min(Math.floor(level() / 2), treeSize(h) - 1);
const points = h => Math.max(0, skillSlots(h) - (state.skills[h]?.length || 0));

const TREE = {
 rowan: {base: ['Cover', 'Take an ally’s next single hit at half damage, then strike back for 8.'], paths: [
  {path: 'Protection', tiers: [
   {name: 'Brace', text: 'Cover also blocks whatever comes with the hit: knock-downs, pins, bleeding, ringing ears.', ex: 'The Gate Beetle charges Mara. Rowan covers her and stays on his feet.'},
   {name: 'Bulwark', text: 'Cover takes a quarter of the hit instead of half.', ex: 'A 26-damage pounce at Mara costs Rowan 7 instead of 13.'},
   {name: 'Shield of the Road', text: 'Cover protects that ally for the whole round, not just from one hit.', ex: 'A warden strikes twice. Rowan takes both, and answers both.'}]},
  {path: 'Counter', tiers: [
   {name: 'Riposte', text: 'Cover strikes back for 14 instead of 8.', ex: 'Rowan takes the beetle’s charge for Mara and cuts back for 14.'},
   {name: 'Rebuke', text: 'A riposte knocks the enemy off balance: the party’s next hit deals +5.', ex: 'Let Rowan cover first, then follow up with Mara.'},
   {name: 'Second Wind', text: 'A riposte also restores 8 HP to the ally he covered.', ex: 'Cover whoever is hurt most and the enemy’s attack heals them.'}]}]},
 mara: {base: ['Hammerfall', 'A heavy blow that cracks shells and shields. Any hammer blow knocks a hound off its line.'], paths: [
  {path: 'Armour-breaking', tiers: [
   {name: 'Split Shell', text: 'Shells and shields don’t halve Mara’s Attack. Her skill still cracks them for everyone.', ex: 'A beetle shells up while Hammerfall recharges. She hits it at full strength.'},
   {name: 'Deep Crack', text: 'Mara’s skill leaves a crack: everyone deals +3 to that foe for the rest of the fight.', ex: 'Open the fight with it on the biggest enemy.'},
   {name: 'Shatter', text: 'Mara’s skill deals +10 to Forge foes and bronze guardians, and breaks a clapper in one hit.', ex: 'The Gate Bell’s clapper drops. She breaks it before it rings.'}]},
  {path: 'Disruption', tiers: [
   {name: 'Ringing Blow', text: 'Mara’s skill dazes: the foe’s next attack deals 6 less. In a pack, it knocks the second hound off its line too.', ex: 'One Hammerfall stops both briar hounds.'},
   {name: 'Aftershock', text: 'The daze lasts for two attacks.', ex: 'Daze a foe that strikes twice and both blows land softer.'},
   {name: 'Concussion', text: 'Mara’s skill breaks a wind-up, like Ilyan’s Gust.', ex: 'Ilyan’s Gust is recharging. Mara stops the charge instead.'}]}]},
 ilyan: {base: ['Gust', 'Interrupts a wind-up and knocks the enemy off balance.'], paths: [
  {path: 'Gale', tiers: [
   {name: 'Cutting Wind', text: 'A Gust that stops a wind-up leaves the foe open: +6 on every hit this round.', ex: 'Gust first, then everyone else strikes.'},
   {name: 'Tempest', text: 'Gust hits an open foe for +10.', ex: 'Rowan blocks a charge. Next round the beetle is open and Gust hits hard.'},
   {name: 'Squall', text: 'Every other foe takes half of Gust’s damage.', ex: 'Three gulls, one Gust.'}]},
  {path: 'Current', tiers: [
   {name: 'Quick Breath', text: 'A Gust that stops a wind-up doesn’t need to recharge.', ex: 'Save Gust for the wind-up and it is ready again next turn.'},
   {name: 'Windward', text: 'Gust shelters whoever its target is about to hit: they take half.', ex: 'The wolf eyes Tessa. Gust it, and she takes half the bite.'},
   {name: 'Tailwind', text: 'After a Gust, the next ally to attack this round hits for 6 more.', ex: 'Act with Ilyan just before your hardest hitter.'}]}]},
 tessa: {base: ['Mend · Prepare', 'Mend heals and cures. Prepare pre-empts the next bleed or bell.'], paths: [
  {path: 'Remedy', tiers: [
   {name: 'Strong Mend', text: 'Mend heals 10 more for anyone at half HP or less.', ex: 'Wait until the wound is worth it.'},
   {name: 'Quick Hands', text: 'Whoever Mend heals is also ready, as if she had Prepared: no next bleed or bell, and 4 less from the next hit.', ex: 'Heal the hero the enemy is about to hit.'},
   {name: 'Second Chance', text: 'Once per fight, Mend revives a fallen ally with a third of their health.', ex: 'Field Kit can bring someone back too.'}]},
  {path: 'Field craft', tiers: [
   {name: 'Thick Satchel', text: 'Prepare also heals everyone standing 4 HP.', ex: 'A useful turn even while Mend recharges.'},
   {name: 'Staff Work', text: 'When Tessa’s Attack hits an open foe, the most hurt ally recovers 8 HP.', ex: 'The enemy is open: strike and heal in one turn.'},
   {name: 'Inoculate', text: 'Prepare protects against two hits instead of one.', ex: 'Prepare once before a double strike.'}]}]},
 brine: {base: ['Harpoon', ''], paths: [
  {path: 'Harpoon', tiers: [
   {name: 'Long Line', text: 'The harpoon hits an open foe for +8.', ex: 'Block a hit to open the enemy, then throw.'},
   {name: 'Quick Reel', text: 'A harpoon that stops a wind-up doesn’t need to recharge.', ex: 'Hold it for the wind-up and it is ready again next turn.'},
   {name: 'Reel In', text: 'The first time a foe is harpooned, it also loses its next action.', ex: 'Spend it on the round you fear most.'}]},
  {path: 'Seamanship', tiers: [
   {name: 'Sea Legs', text: 'When Brine blocks a hit, her next hit deals +8.', ex: 'Guard the round she is marked, then throw.'},
   {name: 'Boarding Hook', text: 'Brine’s Attack on a foe that is winding up dazes it: its blow deals 6 less.', ex: 'The harpoon is recharging. Attack still blunts the hit.'},
   {name: 'Anchor', text: 'Brine can’t be knocked down, pinned or soaked.', ex: 'Let her take the hook.'}]}]},
 pell: {base: ['Grain Sack', ''], paths: [
  {path: 'Haul', tiers: [
   {name: 'Strong Back', text: 'Pell’s Attack hits an open or dazed foe for +7.', ex: 'Daze it with a sack, then keep swinging.'},
   {name: 'Heavy Sack', text: 'A Grain Sack breaks a wind-up.', ex: 'A second way to stop a charge when Ilyan is resting.'},
   {name: 'Landslide', text: 'A Grain Sack also hits every other foe in the front row.', ex: 'Two hounds in front: both take the full sack.'}]},
  {path: 'Carter', tiers: [
   {name: 'Thick Coat', text: 'When Pell Guards, the most hurt ally is guarded too.', ex: 'Tessa is low and marked. Pell steps in front of her.'},
   {name: 'Teamster', text: 'Blocking a hit recharges Pell’s skill by a turn.', ex: 'Guard, block, and the cart is ready again.'},
   {name: 'Iron Axle', text: 'Cart Shield also blocks bleeding, ringing, pins and knock-downs.', ex: 'Roll the cart out before a pin.'}]}]},
 wenna: {base: ['Rally', ''], paths: [
  {path: 'Knife', tiers: [
   {name: 'Gutting Stroke', text: 'Wenna’s Attack hits an open foe for +7.', ex: 'Act with her after someone opens the enemy.'},
   {name: 'Fillet', text: 'Wenna deals +6 to a foe at half HP or less.', ex: 'Send her to finish what the others started.'},
   {name: 'Open Wound', text: 'A foe Wenna cuts with her knife stays open for the rest of the fight.', ex: 'Everyone gets +6 on it from then on.'}]},
  {path: 'Harbour voice', tiers: [
   {name: 'Quick Call', text: 'Wenna’s skill doesn’t need to recharge if a foe is open when she uses it.', ex: 'Call when the enemy stumbles, and call again next turn.'},
   {name: 'Weathered', text: 'When Wenna blocks a hit, the party’s next hit deals +5.', ex: 'Guard with her when she is marked.'},
   {name: 'Quay Call', text: 'Rally also restores 6 HP to everyone.', ex: 'Heal and hit harder in one turn.'}]}]}
};

const Skills = (() => {
 const open = f => !!(f.exposed || f.openWound);
 // Extra damage from what a hero has learned, stored up or been given, before armour. Used for previews too.
 function damage(c, H, cmd, f, bonus) {
  const skill = cmd === 'skill';let add = 0;
  const plus = (n, why) => { add += n; bonus.push(why + ' +' + n) };
  if (H.burst) plus(H.burst, 'Ultimate');
  if (H.charge) plus(H.charge, 'Blocked');
  const has = name => hasSkill(H.id, name);
  if (skill && open(f)) { if (has('Tempest')) plus(10, 'Tempest'); if (has('Long Line')) plus(8, 'Long Line') }
  if (skill && has('Shatter') && (f.aff === 'forge' || ['warden', 'sentinel', 'sentry'].includes(f.k))) plus(10, 'Shatter');
  if (cmd === 'attack') {
   if (has('Strong Back') && (open(f) || f.dazed)) plus(7, 'Strong Back');
   if (has('Gutting Stroke') && open(f)) plus(7, 'Gutting Stroke');
  }
  if (has('Fillet') && f.hp * 2 <= f.max) plus(6, 'Fillet');
  return add;
 }
 // Just after a hit lands, before the fight's own rules read it.
 function onHit(c, H, cmd, f, dmg, lines) {
  const has = name => hasSkill(H.id, name), skill = cmd === 'skill';
  if (H.id === 'brine' && !skill && has('Boarding Hook') && f.plan?.windup && f.hp > 0) { f.dazed = Math.max(1, f.dazed || 0); lines.push('Boarding Hook blunts the blow: 6 less.') }
  if (H.id === 'tessa' && !skill && has('Staff Work') && open(f)) {
   const h = mostHurt(c); if (h) { heal(c, h, 8); lines.push('Staff Work gives ' + h.name + ' a breather.') }
  }
  if (!skill) return;
  const stop = name => { if (has(name) && f.plan?.windup && f.hp > 0) { interrupt(f); lines.push(name + ' breaks the wind-up.') } };
  if (H.id === 'mara') {
   stop('Concussion');
   if (f.hp > 0 && has('Ringing Blow')) { f.dazed = has('Aftershock') ? 2 : 1; lines.push('It is dazed: its next ' + (f.dazed > 1 ? 'two attacks deal' : 'attack deals') + ' 6 less.') }
   if (f.hp > 0 && has('Deep Crack') && !f.crack) { f.crack = 1; lines.push('Deep Crack: everyone now deals +3 to it.') }
  }
  if (H.id === 'pell') stop('Heavy Sack');
  if (H.id === 'ilyan') {
   if (has('Tailwind')) c.tailwind = H.id;
   const at = f.hp > 0 && f.plan && willAct(f) ? c.heroes[f.plan.t] : null;
   if (has('Windward') && at?.hp > 0) { at.cartShield = true; spark(c.heroes.indexOf(at), '#a8f0d8', 'ward'); lines.push('Windward shelters ' + at.name + ': the next hit is halved.') }
  }
  if (H.id === 'brine' && has('Reel In') && !f.reeled) { f.reeled = f.stunned = true; lines.push(f.short + ' loses its next turn.') }
  if (H.id === 'wenna' && has('Open Wound')) f.openWound = true;
  const squall = H.id === 'ilyan' && has('Squall'), slide = H.id === 'pell' && has('Landslide');
  if (squall || slide) for (const other of visibleFoes(c)) {
   if (other === f || slide && (other.row === 'back' || (!other.row && other.x > 74))) continue;
   const n = squall ? Math.ceil(dmg / 2) : dmg; other.hp = other.show = Math.max(0, other.hp - n); numberAt(other.uid, '−' + n); if (!other.hp) foeDown(other);
  }
 }
 // Once everything about the hit is settled: did the skill answer the enemy? was: {winding, open} before it.
 function answered(c, H, cmd, f, was, lines) {
  if (cmd !== 'skill') return;
  const has = name => hasSkill(H.id, name), stopped = was.winding && f.hp > 0 && (!f.plan?.windup || f.stunned);
  if (stopped && has('Cutting Wind') && !open(f)) { f.exposed = f.opened = true; lines.push('Cutting Wind leaves it open: +6 per hit this round.') }
  if (stopped && (has('Quick Breath') || has('Quick Reel')) || was.open && has('Quick Call')) { c.fresh = true; lines.push(H.name + '’s skill is ready again.') }
 }
 // A hero took a hit on a raised guard, or Rowan took it for someone else.
 function blocked(c, i, lines) {
  const H = c.heroes[i];
  if (!H?.hp) return;
  const store = (hasSkill(H.id, 'Sea Legs') ? 8 : 0) + (Outfitter.has(H.id, 'clasp') ? 5 : 0);
  if (store) { H.charge = store; lines.push(H.name + '’s next hit deals +' + store + '.') }
  if (hasSkill(H.id, 'Teamster') && c.cd[i]) c.cd[i]--;
  if (hasSkill(H.id, 'Weathered')) { c.weak = Math.max(c.weak, 1); lines.push('Weathered: the party’s next hit deals +5.') }
 }
 const mostHurt = (c, but) => c.heroes.filter(h => h !== but && h.hp > 0 && h.hp < h.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
 function heal(c, h, n) { const was = h.hp; h.hp = Math.min(h.max, h.hp + n); if (h.hp > was) numberAt(c.heroes.indexOf(h), '+' + (h.hp - was)) }
 function guard(c, H, lines) {
  const h = hasSkill(H.id, 'Thick Coat') && mostHurt(c, H);
  if (h) { c.guards[c.actor] = c.guards[c.heroes.indexOf(h)] = true; spark(c.heroes.indexOf(h), '#9ce8ff', 'ward'); lines.push('Pell’s coat covers ' + h.name + ' too.') }
 }
 // Ultimates are Focus orders, so cooldowns, targeting and turn order stay intact. One per party per fight.
 function ultimate(c, previewId) {
  const id = previewId || c.heroes[c.actor].id, up = c ? aliveHeroes(c) : [], high = level() >= 12;
  const scale = (a, b) => high ? b : a, all = (who, n) => who.forEach(i => c.heroes[i].burst = n);
  const mend = (who, n) => who.forEach(i => heal(c, c.heroes[i], n)), hurt = up.some(i => c.heroes[i].hp < c.heroes[i].max);
  const next = ' next damaging Attack or Skill';
  const [name, text, useful, run] = {
   rowan: ['Holdfast', 'All guard this round. Rowan’s' + next + ' +' + scale(6, 10) + '.', true, () => { up.forEach(i => c.guards[i] = true); all([c.actor], scale(6, 10)) }],
   mara: ['Sunforge', 'Mara’s' + next + ' +' + scale(20, 26) + ' before armour.', true, () => all([c.actor], scale(20, 26))],
   ilyan: ['Fair wind', 'Every skill is ready. All gain +' + scale(2, 3) + ' on their next hit.', true, () => { up.forEach(i => c.cd[i] = 0); all(up, scale(2, 3)) }],
   tessa: ['Daybreak', 'Heal standing allies ' + scale(14, 18) + ' HP. Cure bleeding and ringing.', hurt || up.some(i => c.heroes[i].bleed || c.heroes[i].ring), () => { mend(up, scale(14, 18)); up.forEach(i => { c.heroes[i].bleed = 0; c.heroes[i].ring = 0 }) }],
   brine: ['Undertow', 'Daze every foe for one hit. Brine’s' + next + ' +' + scale(10, 14) + '.', true, () => { visibleFoes(c).forEach(f => f.dazed = Math.max(1, f.dazed || 0)); all([c.actor], scale(10, 14)) }],
   pell: ['Safe passage', 'Heal each standing ally ' + scale(7, 10) + ' HP and halve their next hit.', true, () => { mend(up, scale(7, 10)); up.forEach(i => c.heroes[i].cartShield = true) }],
   wenna: ['High tide', 'Every standing ally gains +' + scale(5, 7) + ' on their' + next + '.', true, () => all(up, scale(5, 7))]
  }[id];
  const reason = c?.ultimate ? 'Spent' : !useful ? 'Full HP' : '';
  return [7, name, text, !reason, () => { c.ultimate = id; run(); spark(c.actor, '#ffe294', 'ward'); sfx('ward') }, reason];
 }
 // Update 36 replaced four upgrade systems with this one. Called once for a save from before it: keep the level, keep
 // the skills that still exist (in the order they were learned) and tell the player what changed.
 function migrate(s) {
  const old = [0, 100, 260, 520, 760, 1150, 1600, 2150, 2325, 2500, 2675, 2850].filter(x => s.xp >= x).length;
  if (old > LEVELS.length) s.v.level = old;
  let dropped = !!s.mastery && Object.keys(s.mastery).length > 0;
  for (const h of Object.keys(TREE)) {
   const had = s.skills[h] || [], keep = [];
   for (const name of had) {
    const path = TREE[h].paths.find(p => p.tiers.some(t => t.name === name)), tier = path?.tiers.findIndex(t => t.name === name);
    if (path && keep.length < skillSlots(h) && level() >= skillLevel(tier) && (!tier || keep.includes(path.tiers[tier - 1].name))) keep.push(name);
   }
   if (keep.length < had.length) dropped = true;
   s.skills[h] = keep;
  }
  return dropped;
 }
 return {open, damage, onHit, answered, blocked, guard, heal, mostHurt, ultimate, migrate};
})();

// ───────── The Vale of Aster · Chapter I ─────────
// The region around Aster: six connected places, the people who live there,
// party levels and skills, and the Chapter I battles. Loaded after the main
// script; it migrates the save and starts the game at the bottom of this file.

Object.assign(art,{millDry:'assets/millDry.webp',houndLow:'assets/houndLow.webp',houndCircle:'assets/houndCircle.webp'});
const VALE = ['village', 'cartroad', 'riverside', 'tollhouse', 'pond', 'mill'];
Object.assign(art, {
 riverside: 'assets/riverside.webp', tollhouse: 'assets/tollhouse.webp', pond: 'assets/pond.webp',
 milljaw: 'assets/frames/milljaw-0.webp', hound: 'assets/hound.webp', horse: 'assets/horse.webp', wagon: 'assets/wagon.webp', tollDoorOpen: 'assets/tollDoorOpen.webp',
 nellWashing:'assets/nellWashing.webp', adaSteps: 'assets/adaSteps.webp', nellSteps: 'assets/nellSteps.webp', eddaSteps: 'assets/eddaSteps.webp', orenSteps: 'assets/orenSteps.webp',
 riverDoorShut: 'assets/riverDoorShut.webp', riverDoorOpen: 'assets/riverDoorOpen.webp',
 bridgeDeck: 'assets/prop-bridge-deck.webp', bridgeWinch: 'assets/prop-bridge-winch.webp',
 bridgeSill: 'assets/prop-bridge-sill.webp', bridgeLanding: 'assets/prop-aster-bridge-approach.webp'
});
for (const name of ['Ada', 'Nell', 'Oren', 'Edda']) {
 const key = name.toLowerCase() + 'Face';
 speakerPortraits[name] = key;
 art[key] = 'assets/' + key + '.webp';
}
Object.assign(areas, {
 cartroad: {art: 'lane', name: 'EAST CART ROAD', top: 75, bottom: 89, start: 4, feet: 82, size: 22},
 riverside: {art: 'riverside', name: 'RIVERSIDE STEPS · REEDBANK', top: 69, bottom: 74, start: 5, feet: 72, size: 24},
 tollhouse: {art: 'tollhouse', name: 'THE OLD TOLLHOUSE', top: 72, bottom: 90, start: 9, feet: 82, size: 28},
 pond: {art: 'pond', name: 'MILL POND · ORCHARD', top: 61, bottom: 86, start: 4, feet: 64, size: 22}
});
areas.mill.name = 'THE OLD MILL · SLUICE';
Object.assign(ratios, {cartroad: 2, riverside: 2, tollhouse: 2, pond: 2});
Object.assign(fronts, {cartroad: .92, riverside: .97, tollhouse: .92, pond: .9});
Object.assign(needs, {
 village: ['plaza', 'townSteps', 'maraSteps', 'maraFace', 'rowanFace', 'bramSteps', 'eddaSteps', 'adaSteps', 'adaFace', 'orenSteps', 'orenFace', 'wagon', 'horse', 'bridgeLanding','bridgeSill'],
 cartroad: ['lane', 'ruts', 'harness', 'townSteps', 'maraSteps', 'milljaw', 'mouse'],
 riverside: ['nellWashing','riverside', 'riverDoorShut', 'riverDoorOpen', 'townSteps', 'maraSteps', 'nellSteps', 'nellFace', 'roster-reedhorn'],
 tollhouse: ['tollhouse', 'tollDoorOpen', 'townSteps', 'maraSteps'],
 pond: ['pond', 'townSteps', 'maraSteps', 'eddaSteps', 'eddaFace', 'wagon', 'horse', 'hound'],
 mill: ['thorn-0','mill', 'thorns', 'townSteps', 'maraSteps', 'beetle', 'wolf', 'eddaSteps', 'eddaFace', 'bridgeDeck', 'bridgeWinch', 'bridgeSill'],
 vfight: ['blade', 'hammer', 'rowanFace', 'maraFace']
});

const ADA = {who: 'Ada'}, NELL = {who: 'Nell'}, OREN = {who: 'Oren'}, EDDA = {who: 'Edda'};
const vset = (k, val = 1) => { state.v[k] = val; save() };

// ───────── Saves: older saves gain the region's fields with sensible values ─────────
function migrateSave() {
 const s = state, legacy = !s.v?.migrated && s.xpGot === undefined;
 s.saltmere ??= {}; s.drowned ??= {}; s.v ??= {}; s.xp ??= 0; s.xpGot ??= []; s.skills ??= {};
 for (const h of ['rowan', 'mara', 'ilyan', 'tessa', 'brine', 'pell', 'wenna']) s.skills[h] ??= [];
 // Fights that pay XP since the victory card: a save that has already won them gets it now, once.
 for (const [id, xp, won] of [['warden', 40, s.warden], ['sentinel', 100, s.bossWon], ['roadwolf', 40, s.wolfDown], ['harrow', 120, s.harrowWon], ['mastery', 40, s.steady]])
  if (won && !s.xpGot.includes(id)) { s.xpGot.push(id); s.xp += xp }
 if (s.v.migrated) return;
 s.v.migrated = 1;
 if (!legacy) return;
 // A save from before the Vale: give it the region's fields with sensible values.
 if (s.position?.area === 'lane') s.position = {area: 'cartroad', x: s.position.x, y: 82};
 if (s.scene === 'lane' || s.scene === 'lesson') { s.scene = 'cartroad'; if (s.position?.area !== 'cartroad') s.position = null }
 if (s.scene === 'battle' || s.scene === 'ending') { s.scene = 'mill'; s.position = null }
 const past = s.complete || s.ch2 || s.ch3 || ['sky', 'warden', 'sentinel', 'beacon', 'upgrade', ...CH3].includes(s.scene);
 const give = (id, xp) => { if (!s.xpGot.includes(id)) { s.xpGot.push(id); s.xp += xp } };
 if (past) {
  // The old Chapter I is behind them: the mill was won, so the Vale shows it.
  for (const k of ['intro', 'milljaw', 'wagon', 'gate', 'wolf', 'tooth', 'wheel', 'bridge', 'flour', 'flourSent']) s.v[k] = 1;
  for (const [id, xp] of [['parcel', 10], ['milljaw', 40], ['wagon', 20], ['gate', 45], ['wolf', 90], ['wheel', 20], ['bridge', 20], ['tooth', 10], ['home', 20]]) give(id, xp);
  s.xp = Math.max(s.xp, LEVELS[2]);
  if (s.complete) s.v.end = 1;
  // Rowan's old Chapter III technique becomes his branch in the skill tree.
  s.skills.rowan = s.tech?.rowan === 'Bulwark' ? ['Brace', 'Bulwark'] : ['Riposte'];
 } else if (s.lessons >= 2) {
  // Mid-chapter past the old mill lane.
  // The old lane's two fights stand in for the cart road beetle and the sluice beetle.
  for (const k of ['intro', 'milljaw', 'wagon', 'gate']) s.v[k] = 1;
  give('milljaw', 40); give('wagon', 20); give('gate', 45);
 }
 if (s.joined) { s.v.intro = 1; give('parcel', 10) }
 else if (s.scene !== 'village' || s.lessons) s.v.intro = 1;
}

// ───────── Levels and experience ─────────
// Party levels 1–12: about level 3 by the end of Part I, 4 in Part II, 5 at Harrow and 6 at Quell.
const LEVELS = [0, 100, 260, 520, 760, 1150, 1600, 2150, 2325, 2500, 2675, 2850];
const level = () => LEVELS.filter(x => state.xp >= x).length;
// Health grows to level 3 and then holds, so the fights tuned there keep their balance; later levels add skills.
const growth = () => Math.min(level(), 3) - 1;
const hasSkill = (h, name) => !!state.skills?.[h]?.includes(name);
const partyIds = () => ['rowan', ...(state.joined ? ['mara'] : []), ...(state.mage ? ['ilyan'] : []), ...(state.tessa ? ['tessa'] : []), ...saltRoster()];
// A skill point per level after the first, but always one node fewer than the tree holds: every hero leaves one out.
const treeSize = h => TREE[h]?.paths?.reduce((n, p) => n + p.tiers.length, 0) || 0;
const points = h => Math.max(0, Math.min(level() - 1, treeSize(h) - 1) - (state.skills[h]?.length || 0));
// What a hero's learned skills add: skill or attack damage, damage taken off each hit, healing, or a faster recharge.
const perk = (h, kind) => (TREE[h]?.paths || []).flatMap(p => p.tiers).filter(t => t.perk?.[kind] && hasSkill(h, t.name)).reduce((n, t) => n + t.perk[kind], 0);
const perkNames = (h, kind) => (TREE[h]?.paths || []).flatMap(p => p.tiers).filter(t => t.perk?.[kind] && hasSkill(h, t.name)).map(t => t.name);
// Each discovery, rescue and first victory pays once, whatever is repeated or reloaded.
function award(id, amount, label, announce = true) {
 if (state.xpGot.includes(id)) return false;
 const before = level(); state.xpGot.push(id); state.xp += amount; save();
 if (announce && amount) toast('+' + amount + ' XP · +2 marks · '+Workshop.drop([id])+' · ' + label,'coin');
 if (announce && level() > before) setTimeout(() => levelUp(level()), 700);
 updateSkillBadge(); return true;
}
function toast(text,icon) {
 const fr = view.parentElement, t = document.createElement('div');
 t.className = 'toast'; t.textContent = text; t.setAttribute('role', 'status');
 if(icon)t.insertAdjacentHTML('afterbegin',RoadArt.tile(icon,'reward-coin'));
 fr.append(t);
 // Allow a multi-line reward or achievement to share the screen with another notice.
 const stack=()=>{
  let y=0;
  for(const el of fr.querySelectorAll('.toast')){
   el.style.setProperty('--n',y/36);
   y+=Math.max(36,el.offsetHeight+4);
  }
 };
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(stack):null;
 observer?.observe(t);
 stack();
 setTimeout(() => { t.classList.add('out'); setTimeout(() => {observer?.disconnect();t.remove();stack()}, 500) }, 2800);
}
let pendingLevelUp = null;
function levelUp(L) {
 if (mode !== 'field') { pendingLevelUp = L; return }
 pendingLevelUp = null;
 sfx('reward'); const fr = view.parentElement; fr.querySelector('.levelup')?.remove();
 const b = document.createElement('div'); b.className = 'levelup'; b.setAttribute('role', 'status');
 b.innerHTML = '<small>Party level</small><b>' + L + '</b>';
 const offer = affordableUpgrade();
 if(Mastery.milestones[L])b.insertAdjacentHTML('beforeend','<span>Mastery · '+Mastery.milestones[L]+'</span>');
 if(L===8)b.insertAdjacentHTML('beforeend','<span>Resolve · First Guard while hurt heals up to 8 HP per fight.</span>');
 if (offer) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'View ' + HEROES[offer.hero].name + '’s ' + offer.node.name;
  button.onclick = () => {
   if (mode === 'field') openSkills(offer.hero, false, null, offer);
  };
  b.append(button);
 } else if(L!==8&&!Mastery.milestones[L])b.insertAdjacentHTML('beforeend', '<span>Check your skill trees at camp.</span>');
 fr.append(b);
 setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 600) }, offer ? 7000 : 4300);
}

// ───────── The skill tree ─────────
const TREE = {
 rowan: {base: ['Cover', 'Take an ally’s next single hit at half damage, then strike back for 8.'], paths: [
  {path: 'Protection', tiers: [
   {name: 'Brace', before: 'Cover redirects damage and side effects.', after: 'Cover blocks knock-down, pin, bleed and ringing.', lv: 2, text: 'Covering also blocks whatever comes with the hit: knock-downs, pins, bleeding, ringing ears.', ex: 'The Gate Beetle charges Mara. Rowan covers her and stays on his feet. Nobody is knocked flat.'},
   {name: 'Bulwark', before: 'Cover takes half damage.', lv: 3, text: 'Cover takes the hit at a quarter instead of half.', ex: 'A 26-damage pounce at Mara costs Rowan 7 instead of 13.'},
   {name: 'Iron Will', lv: 5, perk: {tough: 4}, text: 'Rowan takes 4 less damage from every hit.', ex: 'Harrow’s 12-damage bash costs Rowan 8.'}]},
  {path: 'Counter', tiers: [
   {name: 'Riposte', before: 'Cover counters for 8 damage.', lv: 2, text: 'A successful Cover strikes back for 14 instead of 8.', ex: 'Rowan takes the beetle’s charge for Mara and cuts back for 14.'},
   {name: 'Rebuke', before: 'Cover counters without adding damage to the party’s next hit.', lv: 3, text: 'Each riposte knocks the enemy off balance: the party’s next hit deals +5.', ex: 'After Rowan’s riposte, Mara’s next blow lands 5 harder.'},
   {name: 'Flurry', lv: 5, perk: {attack: 5}, text: 'Rowan’s Attack deals +5.', ex: 'A plain sword cut deals 16 instead of 11.'}]}]},
 mara: {base: ['Hammerfall', 'A heavy blow for 18 that cracks a shell. Any hammer blow knocks a hound off its line.'], paths: [
  {path: 'Armour-breaking', tiers: [
   {name: 'Split Shell', before: 'In the Vale, Hammerfall cracks shells.', after: 'Attack cracks shells too. Hammerfall hits armoured beetles for +6.', lv: 2, text: 'Mara’s plain Attack cracks shells too, and Hammerfall deals +6 to armoured beetles.', ex: 'The Gate Beetle shells up. Mara’s plain swing still lands in full instead of half.'},
   {name: 'Deep Crack', before: 'Hammerfall has no lasting armour damage bonus in Vale battles.', lv: 3, text: 'Hammerfall leaves armour cracked: everyone deals +3 to that enemy for the rest of the battle.', ex: 'After one Hammerfall, every sword cut deals 3 more.'},
   {name: 'Forge Weight', lv: 5, perk: {skill: 6}, text: 'Mara’s skill deals +6.', ex: 'Sunder hits for 25 instead of 19.'}]},
  {path: 'Disruption', tiers: [
   {name: 'Ringing Blow', before: 'Hammerfall can disrupt one hound.', after: 'Daze for −6 on the next attack. Disrupt two hounds.', lv: 2, text: 'Hammerfall dazes: the target’s next attack deals 6 less. Against a pack it also knocks the enemy beside it off its line.', ex: 'One Hammerfall stops both briar hounds: the lunge and the hound at the horse.'},
   {name: 'Aftershock', before: 'Hammerfall dazes for one enemy attack.', lv: 3, text: 'The daze lasts for two attacks instead of one.', ex: 'The wolf’s next two attacks each deal 6 less, pounces included.'},
   {name: 'Quick Hammer', lv: 5, perk: {cd: 1}, text: 'Mara’s skill recharges a turn faster.', ex: 'Sunder is ready again one turn after use instead of two.'}]}]},
 ilyan: {base: ['Gust', 'Interrupts a wind-up and knocks the enemy off balance.'], paths: [
  {path: 'Gale', tiers: [
   {name: 'Cutting Wind', lv: 3, perk: {skill: 5}, text: 'Gust deals +5.', ex: 'Gale hits for 21 instead of 16.'},
   {name: 'Tempest', lv: 5, perk: {skill: 6}, text: 'Gust deals another +6.', ex: 'Gale hits for 27.'}]},
  {path: 'Current', tiers: [
   {name: 'Quick Breath', lv: 3, perk: {cd: 1}, text: 'Gust recharges a turn faster.', ex: 'Gust is ready one turn after use instead of two: every wind-up can be answered.'},
   {name: 'Windward', lv: 5, perk: {tough: 4}, text: 'Ilyan takes 4 less damage from every hit.', ex: 'A 30-damage chain sweep costs Ilyan 26, or 13 when he guards.'}]}]},
 tessa: {base: ['Mend · Prepare', 'Mend heals and cures; Prepare pre-empts the next bleed or bell.'], paths: [
  {path: 'Remedy', tiers: [
   {name: 'Strong Mend', lv: 3, perk: {heal: 6}, text: 'Mend heals 6 more.', ex: 'Poultice restores 30 instead of 24; Field Kit restores 18 to everyone.'},
   {name: 'Quick Hands', lv: 5, perk: {cd: 1}, text: 'Mend recharges a turn faster.', ex: 'Mend is ready one turn after use instead of two.'}]},
  {path: 'Field craft', tiers: [
   {name: 'Thick Satchel', lv: 3, perk: {tough: 4}, text: 'Tessa takes 4 less damage from every hit.', ex: 'The road wolf’s bite costs her 4 less.'},
   {name: 'Staff Work', lv: 5, perk: {attack: 5}, text: 'Tessa’s Attack deals +5.', ex: 'Her staff hits for 12 instead of 7.'}]}]}
};
function nodeState(h, tier, t, path) {
 const mine = state.skills[h] || [];
 if (mine.includes(t.name)) return ['learned', 'Learned'];
 if (level() < t.lv) return ['locked', 'Needs party level ' + t.lv+' · '+(LEVELS[t.lv-1]-state.xp)+' XP to go'];
 if (tier > 0 && !mine.includes(path.tiers[tier - 1].name)) return ['locked', 'Learn ' + path.tiers[tier - 1].name + ' first'];
 if (!points(h)) return ['locked', mine.length>=treeSize(h)-1?'Branch limit · reset at camp':LEVELS[level()]?(LEVELS[level()]-state.xp)+' XP to next point':'No skill point free'];
 return ['open', '1 skill point'];
}
function affordableUpgrade() {
 // Put heroes with the most unspent points first. Keep roster order on ties.
 for (const hero of partyIds().sort((a,b)=>points(b)-points(a))) {
  const paths = TREE[hero]?.paths || [];
  for (const [pathIndex, path] of paths.entries()) {
   const tierIndex = path.tiers.findIndex((node, i) => nodeState(hero, i, node, path)[0] === 'open');
   if (tierIndex >= 0) return {hero, pathIndex, tierIndex, node: path.tiers[tierIndex]};
  }
 }
 return null;
}
function upgradeEffects(h, node, learned) {
 if (!node.perk) {
  const after = node.after || node.text;
  return [learned ? after : node.before, after];
 }
 const [[kind, gain]] = Object.entries(node.perk);
 const current = perk(h, kind), after = current + (learned ? 0 : gain);
 const describe = value => ({
  attack: () => (HEROES[h].atk + Outfitter.stats(h).atk + value) + ' base Attack damage',
  skill: () => '+' + value + ' skill damage',
  heal: () => '+' + value + ' healing from Mend',
  tough: () => '−' + value + ' damage taken per hit',
  cd: () => {
   const turns = Math.max(1, skillCd() - value);
   return turns + (turns === 1 ? ' turn' : ' turns') + ' to recharge';
  }
 })[kind]();
 return [describe(current), describe(after)];
}
function openSkills(h = null, camp = false, back = null, selection = null) {
 const ids = partyIds(); h = ids.includes(h) ? h : ids.find(x => points(x) > 0) || ids.find(Mastery.ready) || 'rowan';
 cancelAnimationFrame(raf); held.clear(); if (field) { field.target = null; field.vx = field.vy = 0 }
 const was = mode; mode = 'skills';
 const fr = view.parentElement; fr.querySelector('.skills')?.remove(); fr.querySelector('.levelup')?.remove();
 const box = document.createElement('section'); box.className = 'skills'; box.setAttribute('aria-modal','true');panel.inert=true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Skills'); fr.append(box);
 let pick = selection?.hero === h && TREE[h].paths?.[selection.pathIndex]?.tiers[selection.tierIndex]
  ? [selection.pathIndex, selection.tierIndex] : null;
 const close = () => { panel.inert=false;box.remove(); document.removeEventListener('keydown', esc, true); updateSkillBadge(); mode = was === 'skills' ? 'field' : was; back ? back() : backToField() };
 const esc = e => {
  if(document.querySelector('.master-book'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
  if(e.key==='Tab'){
   const buttons=[...box.querySelectorAll('button:enabled')].filter(b=>b.offsetWidth);
   if(document.activeElement===(e.shiftKey?buttons[0]:buttons.at(-1))){
    e.preventDefault();(e.shiftKey?buttons.at(-1):buttons[0])?.focus()
   }
  }
 };
 document.addEventListener('keydown', esc, true);
 const draw = () => {
  const T = TREE[h], next = LEVELS[level()] ?? null;
  let html = '<div class="sk-head"><img class="skill-portrait" src="'+art[HEROES[h].face]+'" alt=""><b>'+HEROES[h].name+'</b><span>Party level ' + level() + ' · ' + state.xp + (next ? ' / ' + next : '') + ' XP</span><button type="button" class="sk-mastery">Mastery'+(Mastery.ready(h)||Mastery.pending()?' ●':'')+'</button><button type="button" class="sk-close">Close</button></div><nav>' +
   ids.map(x => '<button type="button" data-h="' + x + '" class="' + (x === h ? 'on' : '') + '">' + HEROES[x].name + (points(x) ? ' <i>' + points(x) + '</i>' : Mastery.ready(x)?' <i>◆</i>':'') + '</button>').join('') + '</nav>';
  if (!pick) html += '<h2 class="skill-heading">Skills</h2><div class="sk-base"><small>Current skill</small><b>' + T.base[0] + '</b> · ' + T.base[1] + (level()>=8?' · Resolve heals up to 8 HP on the first Guard while hurt each fight.':'') + '</div>';
  else {
   const path = T.paths[pick[0]], node = path.tiers[pick[1]];
   const [status, why] = nodeState(h, pick[1], node, path);
   const [current, after] = upgradeEffects(h, node, status === 'learned');
   const cost = status === 'learned' ? 'Already learned' : '1 skill point · ' + points(h) + ' available';
   html += '<section class="sk-preview sk-compare" aria-label="Upgrade comparison"><div class="sk-compare-head">'
    + '<h2>' + node.name + '</h2>'
    + (status === 'open' ? '<button type="button" class="sk-learn">Learn ' + node.name + '</button>' : '')
    + '</div><dl>'
    + '<div><dt>Current</dt><dd>' + current + '</dd></div>'
    + '<div><dt>After upgrade</dt><dd>' + after + '</dd></div>'
    + '<div><dt>Cost</dt><dd>' + cost + (status === 'locked' ? '<small>' + why + '</small>' : '') + '</dd></div></dl></section>';
  }
  if (T.tech) {
   const opts = techOptions(h);
   html += '<div class="sk-paths">' + opts.map(o => '<button type="button" data-tech="' + o + '" class="sk-node ' + (techOf(h) === o ? 'learned' : camp ? 'open' : 'locked') + '">' + CombatArt.skill(o) + '<b>' + o + '</b><i>' + (techOf(h) === o ? 'In use' : camp ? 'Swap here' : 'Swap at a camp') + '</i></button>').join('') + '</div>';
   html += '<div class="sk-preview">' + opts.map(o => '<b>' + o + '</b>: ' + TECH[h][o]).join('<br>') + '<br><em>More branches open later in the journey.</em></div>';
  } else {
   html += '<div class="sk-paths">' + T.paths.map((p, pi) => '<div class="sk-path"><small>' + p.path + '</small>' + p.tiers.map((t, ti) => {
    const [cls] = nodeState(h, ti, t, p);
    const selected = pick?.[0] === pi && pick?.[1] === ti;
    return '<button type="button" data-p="' + pi + '" data-t="' + ti + '" aria-pressed="' + selected + '" class="sk-node ' + cls + (selected ? ' sel' : '') + '">' + CombatArt.skill(t.name) + '<b>' + t.name + '</b><i>Lv ' + t.lv + ' · 1 pt</i></button>'
   }).join('') + '</div>').join('') + '</div>';
   if (pick) {
    const node = T.paths[pick[0]].tiers[pick[1]];
    html += '<div class="sk-preview sk-example"><em>In battle: ' + node.ex + '</em></div>';
   } else {
    html += '<div class="sk-preview">' + (points(h) ? HEROES[h].name + ' has ' + points(h) + ' skill point' + (points(h) > 1 ? 's' : '') + '. Choose a branch to see what changes before you spend it.' : (T.paths.map(p=>p.tiers.find(t=>!hasSkill(h,t.name))).filter(Boolean).map(t=>'Lv '+t.lv+' · '+t.name).join(' / ') || 'Every branch you can take is learned.')) +
     (h === 'mara' ? '<br><em>Signature technique: ' + (state.v.end || state.complete ? (state.upgrade || 'Sunder') + ', learned at her own forge.' : 'Mara learns this at her own forge, not by levelling.') + '</em>' : TECH[h] && h !== 'rowan' ? '<br><em>Technique: ' + techOf(h) + '. Swap it at a camp, the inn or from the Menu (Techniques).</em>' : '') +
     (camp ? '' : '<br><em>Learned skills can be reset at a camp: the forge, the orchard or a camp fire.</em>') + '</div>';
   }
   if (camp && state.skills[h]?.length) html += '<div class="sk-foot"><button type="button" class="sk-reset">Reset ' + HEROES[h].name + '’s choices</button></div>';
  }
  box.innerHTML = html;
  box.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.h===h)));
  box.scrollTop = 0;
  box.querySelector('.sk-close').onclick = close;
  box.querySelector('.sk-mastery').onclick=()=>Mastery.open(h,()=>{draw();box.querySelector('.sk-mastery').focus({preventScroll:true})});
  box.querySelectorAll('nav button').forEach(b => b.onclick = () => { h = b.dataset.h; pick = null; draw() });
  box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pick = [+b.dataset.p, +b.dataset.t]; draw() });
  box.querySelectorAll('[data-tech]').forEach(b => b.onclick = () => { if (!camp) return; (state.tech ??= {})[h] = b.dataset.tech; save(); draw() });
  box.querySelector('.sk-learn')?.addEventListener('click', () => { const t = T.paths[pick[0]].tiers[pick[1]]; (state.skills[h] ??= []).push(t.name); save(); sfx('ward'); toast(HEROES[h].name + ' learned ' + t.name); draw() });
  box.querySelector('.sk-reset')?.addEventListener('click', () => { state.skills[h] = []; save(); pick = null; toast(HEROES[h].name + '’s skill points are free again'); draw() });
  (box.querySelector('.sk-learn') || box.querySelector('.sk-node.sel') || box.querySelector('.sk-node.open') || box.querySelector('.sk-close')).focus({preventScroll: true});
 };
 draw();
}
// The field menu (under the Quest button): skills once Mara has joined, the party, techniques and the world map once
// the story has them, and always the battle speed and the sound. Unlike the camp it doesn't heal anyone.
const skillsToggle = document.createElement('button');
skillsToggle.id = 'skills-toggle'; skillsToggle.type = 'button'; skillsToggle.textContent = 'Menu';
document.querySelector('#quest-toggle').after(skillsToggle);
skillsToggle.onclick = () => { if (mode === 'field') fieldMenu() };
const freePoints = () => Mastery.pending() || partyIds().some(h => points(h) > 0 || Mastery.ready(h));
function updateSkillBadge() {
 const free = freePoints();
 skillsToggle.classList.toggle('has-points', free); skillsToggle.classList.toggle('ready', true);
 skillsToggle.innerHTML = 'Menu' + (free ? ' <i>●</i>' : '');
}
function fieldMenu(msg = '') {
 cancelAnimationFrame(raf); held.clear(); if (field) { field.target = null; field.vx = field.vy = 0; field.drag = null; if (field.banner) field.banner.hidden = true }
 persistField(); mode = 'camp'; menuFrom = 'field';
 const coast = typeof salt === 'function' && !!salt()?.arrived, ids = partyIds();
 const canPick = ids.length > (coast ? 4 : 3), hasTech = !!(state.ch3 || coast), hasMap = !!(state.ended || coast);
 const close = () => { menuFrom = 'camp'; backToField();skillsToggle.focus({preventScroll:true}) };
 if (canPick && !coast) state.party ??= ['rowan', 'mara', 'tessa'];
 const lineup=coast?saltFighting():canPick?'In battle · '+nameList(state.party):nameList(ids);
 controls('', 'Party menu',msg||lineup,[
  ...(state.joined ? [['Skills' + (freePoints() ? ' ●' : ''), () => openSkills(null, false, () => fieldMenu())]] : []),
  ...(canPick ? [['Party', fieldFormation]] : []),
  ...(hasTech ? [['Techniques', () => campTech()]] : []),
  ...(hasMap ? [['Map', () => showWorldMap(() => fieldMenu(),null,'world',true)]] : []),
  ...(coast ? [['Keepsakes', () => {keepsakeMenu(() => fieldMenu());panel.classList.add('party-menu','keepsake-menu')}]] : []),
  ...(state.joined ? [['Hunts',Hunts.open]] : []),
  ['Equipment',Outfitter.open],['Journal',()=>openRoadBook()],['Settings',soundMix],['Close',close]]);
 panel.classList.add('party-menu');showSaveWarning();
 const levelText=document.createElement('span');levelText.className='menu-level';levelText.textContent='Level '+level();
 panel.querySelector('h2').append(levelText);Focus.guide(levelText);
 const portraits=document.createElement('div');portraits.className='menu-party';
 for(const id of (coast?saltLineup():canPick?[...state.party,...ids.filter(id=>!state.party.includes(id))]:ids)){const img=new Image();img.src=art[HEROES[id].face];img.alt='';img.title=HEROES[id].name;portraits.append(img)}
 panel.querySelector('p').before(portraits);
 panel.querySelector('.actions button')?.focus({preventScroll:true});
}

// ───────── Scenery: props, signs and small pictures drawn on the 2-pixel grid ─────────
function prop(cls, x, y, w, html, z = null, h = null) {
 const el = document.createElement('div'); el.className = 'prop ' + cls;
 Object.assign(el.style, {left: x + '%', top: y + '%', width: w + '%', zIndex: String(z ?? Math.round(y * 10))});
 if (h) el.style.height = h + '%';
 el.innerHTML = html; view.append(el); return el;
}
// Something still to look at or use: a soft golden pulse until test() is false.
function findable(el, test) {
 if (!el) return el; el._find = test; el.classList.toggle('findable', !!test()); return el;
}
function sceneryImage(key, cls = '') {
 return '<img class="' + cls + '" src="' + art[key] + '" alt="" draggable="false">';
}
function sceneryMotion(el, frames, duration) {
 if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
 return el.animate(frames, {duration, easing: 'ease-in-out'}).finished.catch(() => {});
}
function propImage(name) {
 return '<img src="assets/prop-' + name + '.webp" alt="" draggable="false">';
}
// Tiny painted marks stay legible when the route name is hidden.
const signMarks = {
 aster:'M10 5h3v2h-3z M9 7h5v1H9z', mill:'M9 4h5v5H9z M10 5v3h3V5z',
 reed:'M9 5h1v4H9z M11 4h1v5h-1z M13 6h1v3h-1z',
 pond:'M8 6h3v1H8z M11 7h4v1h-4z', gate:'M9 4h2v2h2V4h2v5h-2V7h-2v2H9z',
 toll:'M8 6l4-3 4 3z M10 6h4v3h-1V7h-2v2h-1z',
 raised:'M10 8l4-5 1 1-4 5z', open:'M8 7h8v1H8z M9 6h1v3H9z M14 6h1v3h-1z',
 road:'M15 6h-4V4L8 7l3 2V8h4z'
};
function signpost(x, y, text, mark) {
 const pic = {raised:'signLock', reed:'signReed', pond:'signReed'}[mark] || 'sign';
 const wood = '<img src="assets/prop-' + pic + '.webp" alt="" style="display:block;width:100%">';
 const arrow=text.includes('←')?'M8 6l4-3v2h4v2h-4v2z':text.includes('→')?'M16 6l-4-3v2H8v2h4v2z':'';
 const icon='<svg aria-hidden="true" viewBox="7 2 10 9" class="route-symbol"><path fill-rule="evenodd" d="'+(arrow||signMarks[mark])+'"/></svg>';
 const arrowArt=arrow?RoadArt.tile(text.includes('←')?'left':'right','oak-sign'):wood+icon;
 const el = prop('signpost', x, y, 0, arrowArt + '<b>' + text + '</b>');
 if (x < 12) el.classList.add('edge-l');
 if (x > 88) el.classList.add('edge-r');
 el.setAttribute('aria-label',text);el.setAttribute('role','img');
 field.signs.push({x, y, el});
 return el;
}
function updateRouteLabel(f) {
 let nearest = null, best = 1;
 for (const sign of f.signs) {
  const nearLane=f.area==='pond'&&sign.x<10?(f.y<72)===(sign.y<72):true;
  if(!nearLane||(f.area==='riverside'&&sign.x<10&&f.y>=80))continue;
  const distance = ((f.x-sign.x)/10)**2 + ((f.y-sign.y)/24)**2;
  if (distance < best) { best = distance; nearest = sign }
 }
 if (nearest === f.readingSign) return;
 if(f.readingSign){f.readingSign.el.classList.remove('near');f.readingSign.el.querySelector('b').style.visibility=''}
 nearest?.el.classList.add('near');
 f.readingSign = nearest;
}
const px = (vb, body, ar = '') => '<svg viewBox="' + vb + '" ' + ar + ' shape-rendering="crispEdges" aria-hidden="true">' + body + '</svg>';
function scatter(n, w, h, colours, seed) {
 let s = seed, out = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
 for (let i = 0; i < n; i++) out += '<rect x="' + Math.round(r() * w) + '" y="' + Math.round(r() * h) + '" width="2" height="1" fill="' + colours[i % colours.length] + '"/>';
 return out;
}
const SVG = {
 grain: px('0 0 60 14', scatter(70, 58, 12, ['#f2c95c', '#d9a640', '#ffe08a'], 3)),
 spokes: px('0 0 40 40', '<g stroke="#2c1a0c" stroke-width=".9" opacity=".35"><path d="M20 3V37M3 20H37M8 8L32 32M32 8L8 32"/></g><circle cx="20" cy="20" r="18.4" fill="none" stroke="#e9f4ff" stroke-width=".9" stroke-dasharray="2 4" opacity=".75"/><circle cx="20" cy="20" r="14" fill="none" stroke="#bfe6ff" stroke-width=".6" stroke-dasharray="1 5" opacity=".55"/>'),
};

// ───────── The region: where each exit leads, and the walkable ground ─────────
// The riverside has two levels: the towpath, and (while the river is low) the
// shingle and stepping stones, joined by the newly exposed steps.
const RIVER = {up: {back: 69, front: 74}, low: {back: 88, front: 95}, steps: [21.5, 28.5]};
function riverFloor(x, y) {
 if (state.v?.wheel) return RIVER.up;
 if (x >= RIVER.steps[0] && x <= RIVER.steps[1]) return {back: 69, front: 95};
 return (y ?? 72) > 81 ? RIVER.low : RIVER.up;
}
// Tapping the other level of the riverside walks to the steps first, then on.
function riverAim(f, x, raw) {
 f.next = null;
 if (state.v.wheel) { f.target = {x, y: clamp(raw, 69, 74)}; return }
 const [a, b] = RIVER.steps, inSteps = x >= a && x <= b, low = raw > 81;
 if (inSteps) { f.target = {x, y: clamp(raw, 69, 95)}; return }
 const end = {x: low ? Math.max(x, a) : x, y: low ? clamp(raw, 88, 95) : clamp(raw, 69, 74)};
 if (low === f.y > 81) { f.target = end; return }
 f.target = {x: (a + b) / 2, y: low ? 89 : 72}; f.next = end;
}
// Between the two levels, only the steps go up and down.
function riverX(f, nx) { return !state.v.wheel && f.y > 74.2 && f.y < 87.8 ? clamp(nx, RIVER.steps[0], RIVER.steps[1]) : nx }
function newGame() { state.position = {area: 'village', x: 16, y: 73}; save(); openField('village', null, '', () => say(OPENING, () => { vset('intro'); backToField() })) }
const orderLinesNow = () => [...orderLines, ...(state.v?.ledger || state.v?.oren ? [{...ROWAN, text: 'One seal. The ledger at the old tollhouse needed three: Aster’s, the coast’s and the gate’s.'}, {...MARA, text: 'Oren said that was the whole point. No one kingdom could close a road alone. Now one can.'}] : [])];
function go(area, x, y, msg = '', after = null) { state.position = {area, x, y}; save(); openField(area, null, msg, after) }
function valeExit(f, x, y) {
 const a = f.area;
 if (a === 'village' && state.joined) { if (x > 97.5) return ['cartroad', 4, 82]; if (x < 2.5) return ['riverside', 5, 72] }
 if (a === 'cartroad') { if (x < 2.5) return ['village', 94, 55]; if (x > 97.5) return ['pond', 4, 63] }
 if (a === 'riverside') { if (x < 2.5 && y < 80) return ['village', 5, 64]; if (x > 97.5) return ['pond', 4, 82] }
 if (a === 'pond') { if (x < 2.5) return y < 72 ? ['cartroad', 95, 82] : ['riverside', 95, state.v.wheel ? 72 : 91]; if (x > 97.5) return ['mill', 4, 73] }
 if (a === 'mill') { if (x < 2.5) return ['pond', 95, 66]; if (x > 97.5 && state.complete) return ['east'] }
 return null;
}
// Field text: the quest names one problem, and every place can be read without it.
function valeGoal() {
 const v = state.v;
 if (!state.joined) return 'Carry the parcel to Mara at the forge. Ada’s flour wagon never came down from the mill.';
 if (v.end) return 'The Vale is quiet again. The sky road climbs east beyond the mill bridge.';
 if (v.tooth && v.bridge && v.flour) return 'Take the bronze tooth to Mara’s workbench at the forge.';
 if (v.wolf && !v.tooth && v.flour) return 'Aster has its flour. Mara wants that glint the wolf left on the mill bridge: the footbridge is the quick way back.';
 if (v.bridge) return 'Walk home to Aster: the footbridge comes down by the bakery, or take either road back.';
 if (v.wheel) return 'Lower the miller’s footbridge at the winch by the mill house.';
 if (v.wolf) return 'Free the mill wheel at the sluice.' + (v.tooth ? '' : ' Something bronze glints where the wolf stood.');
 if (v.gate) return 'The Thorn Wolf holds the mill bridge. Watch what it does before it leaps.';
 if (v.wagon) return 'The wagon was abandoned by the mill pond. The mill is just east.';
 if (v.door) return 'The tollhouse side door links the Cart Road and the Reedbank. Follow either path east to find the flour wagon at Mill Pond.';
 if (v.ledger) return 'Beyond the ledger shelves, a side door leads to the Reedbank. Unbolt it for a shortcut, or return to the Cart Road and head east.';
 return 'Find the flour wagon on the way to the mill: the east gate takes the Cart Road, the riverside steps take the Reedbank.';
}
function homeAgain() { if (!state.v.flour) vset('flour'); award('home', 20, 'Brought the flour home') }
function valeFieldText(f, message, spot) {
 const titles = {village: state.joined ? 'Aster · Festival square' : 'The last delivery', cartroad: 'East Cart Road', riverside: 'Riverside Steps', tollhouse: 'The Old Tollhouse', pond: 'Mill Pond and Orchard', mill: 'The Old Mill'};
 // Where to go next, from here (see guide() in game.js); home in Part III, a word for the people there first.
 let goal = guide()?.text || valeGoal();
 if (f.area === 'village' && state.ch3) goal = (state.ch3done ? 'Home. Talk to Bram and anyone the toll gate sent back. ' : 'Home for a moment. ') + goal;
 controls('Prologue · Part I', titles[f.area], message || goal, spot);
}
// A message that stays while the player walks a little, then folds away.
function note(msg) { if (!field) return; field.showGoal = true; field.goalStart = field.dist + 12; fieldText(msg); controlsHint() }
function fieldFoe(f, o) {
 (f.foes ??= []).push(o);
 if (!f.banner) { f.banner = document.createElement('div'); f.banner.className = 'nearby'; f.banner.setAttribute('role', 'status'); f.banner.hidden = true; view.append(f.banner) }
 return o;
}
// Visible enemies stop the party a step short and warn from well before that.
function valeGuard(f, nx, ny) {
 let engage = null, near = null;
 for (const o of f.foes || []) {
  if (o.move) { o.x = o.move(performance.now()); o.el.style.left = o.x + '%' }
  if (o.band && (ny < o.band[0] || ny > o.band[1])) continue;
  const d = Math.abs(nx - o.x);
  if (d < o.warn && (!near || d < near.d)) near = {o, d};
  if (d < o.stop) { const side = Math.sign(f.x - o.x) || -1; nx = o.x + side * o.stop; f.target = null; f.next = null; f.vx = f.vy = 0; engage = o }
 }
 if (f.banner && f.foes) { if (near) { const message = near.o.name + ' nearby · ' + near.o.hint; if (f.banner.textContent !== message) f.banner.textContent = message } f.banner.hidden = !near }
 return {x: nx, y: ny, engage};
}
function valeTick(f, nx, ny, engage) {
 const v = state.v, a = f.area;
 if (!f.target && f.next && !held.size) { f.target = f.next; f.next = null }
 if (engage) {
  mode = 'approach'; f.prompt.hidden = true; held.clear(); place(f.hero, nx, ny, Math.sign(engage.x - nx) || 1, 0, 1); engage.el.classList.add('warning'); state.position = {area: a, x: nx, y: ny}; save();
  setTimeout(() => { if (mode === 'approach') startVale(engage.kind) }, 520); return true;
 }
 if (a === 'village' && !state.joined && Math.abs(nx - 76) < 6 && ny < 61) {
  place(f.hero, nx, ny, nx < 76 ? 1 : -1, 1, 1);
  say(delivery, () => { state.joined = true; state.position = {area: 'village', x: nx, y: ny}; award('parcel', 10, 'Delivered the last parcel'); openField('village', null, 'Mara joins. Leave by the east gate for the Cart Road, or by the riverside steps at the west of the square.') });
  return true;
 }
 if (a === 'village' && !state.joined && (nx > 96 || nx < 4) && !f.toldParcel) { f.toldParcel = true; note('Rowan still has Mara’s parcel. The forge is across the square.') }
 if (a === 'cartroad' && !v.mouse && nx > 8 && nx < 22) mouseDash();
 if (a === 'riverside' && !v.wheel && ny > 84) {
  if (nx < RIVER.steps[0]) { field.x = nx = RIVER.steps[0] }
  if (!v.stones) { vset('stones'); note('The stepping stones are slick but dry on top. Up on the towpath, the beetle never turns round.') }
  if (!v.patrol && nx > 74) { award('quiet', 25, 'Slipped past the towpath beetle') }
 }
 if (a === 'mill' && nx > 96 && !state.complete && !f.toldEast) { f.toldEast = true; note('The bridge runs on east towards the sky road. Aster’s flour comes first.') }
 const e = valeExit(f, nx, ny);
 if (e) {
  if (e[0] === 'east') { state.ch2 ? openField('sky', 4) : chapterTwo(); return true }
  if (e[0] === 'village' && v.wheel) homeAgain();
  go(e[0], e[1], e[2]); return true;
 }
 return false;
}

// ───────── Places ─────────
function setupVale(f) {
 f.spots = []; f.foes = null;
 ({village: setupVillage, cartroad: setupCartroad, riverside: setupRiverside, tollhouse: setupTollhouse, pond: setupPond, mill: setupMill})[f.area](f);
 updateSkillBadge();
 if (!state.v.seen?.[f.area]) { (state.v.seen ??= {})[f.area] = 1; save(); const first = FIRST[f.area]?.(); if (first) f.firstNote = first }
}
const FIRST = {
 cartroad: () => 'Wheel ruts swing wide across the road. Spilled grain glints in them all the way east.',
 riverside: () => state.v.wheel ? '' : 'The river has shrunk from its wall. A pale band shows where the water stood yesterday.',
 tollhouse: () => 'Dust, a cold lamp and a desk under the window.' + (state.v.door ? ' Daylight spills through the side door from the reedbank.' : ' The side door is bolted from inside.'),
 pond: () => 'The mill pond is brim-full while the river below runs thin. On the cart track: Ada’s wagon.',
 mill: () => state.v.wolf ? '' : 'The wheel groans, thumps, and slips with a bang. Something on the bridge flinches at every slip.'
};
// Use the visible sprite for picking and the walkable ground beside it for arrival.
function aimAtProp(f,e){
 for(const s of f.spots){
  if(!s.el||!s.el.classList.contains('prop')||(s.when&&!s.when()))continue;
  const r=s.el.getBoundingClientRect();
  if(e.clientX<r.left-3||e.clientX>r.right+3||e.clientY<r.top-3||e.clientY>r.bottom+3)continue;
  const y=s.y??areas[f.area].feet,lane=floorOf(f.area,s.x,y);
  if(f.area==='riverside')riverAim(f,s.x,y);
  else f.target={x:s.x,y:clamp(y,lane.back,lane.front)};
  f.tapSpot={...s,y};return;
 }
}
function aimAtVillager(f, event) {
 const candidates = f.spots.filter(s => s.sprite && (!s.when || s.when()));
 if (!state.joined) candidates.push({sprite:'forge-smith', x:76, y:52, r:6});
 const hits = candidates.map(spot => {
  const el = document.getElementById(spot.sprite);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width/2);
  const dy = event.clientY - (rect.top + rect.height*.52);
  // Fingers are less exact than a mouse: on touch screens a tap counts from further away.
  const touch = matchMedia('(pointer: coarse)').matches;
  if (Math.abs(dx)>Math.max(touch?28:17,rect.width*(touch?.55:.38)) || Math.abs(dy)>Math.max(touch?30:20,rect.height*(touch?.6:.48))) return null;
  return {spot, distance:Math.hypot(dx,dy)};
 }).filter(Boolean).sort((a,b)=>a.distance-b.distance);
 const spot = hits[0]?.spot;
 if (!spot && state.joined) {
  const rect = view.getBoundingClientRect();
  const x = (event.clientX-rect.left)*100/rect.width, y = (event.clientY-rect.top)*100/rect.height;
  if (Math.abs(x-76)<4 && y>=43 && y<=54) {
   const bench = f.spots.find(s => s.workbench && s.when());
   if (bench) { f.target = {x:bench.x-2,y:bench.y+2}; f.tapSpot = bench }
  }
 }
 if (!spot) return;
 const x = spot.x + (f.x < spot.x ? -1 : 1)*Math.min(spot.r*.94,5.6);
 const floor = townFloor(x);
 f.target = {x,y:clamp(spot.y+2,floor.back,floor.front)};
 f.tapSpot = spot.act ? spot : null;
}
function setupVillage(f) {
 const v = state.v;
 prop('forge-chimney',80,12,3.9,'<img src="assets/forgeChimney.webp" alt=""><i></i>',140);
 prop('bakery-awning',44.6,29,9,'<img src="assets/bakeryAwning.webp" alt="">',230);
 const roads=[];
 if(state.joined){
  const path=(x,y,text,mark,label,hint)=>{
   const el=signpost(x,y,text,mark);
   roads.push({x,y:y+4,r:4.5,el,label,hint,act:()=>{
    f.target={x:x<50?1:99,y:y+4};f.drag=null;
   }})
  };
  path(91,49,'East gate · Cart Road →','gate','Walk east to Cart Road','Follow the wagon tracks toward the pond.');
  path(7,60,'← Riverside Steps','reed','Take the west steps','The river path rejoins Cart Road at the pond.');
 }
 // The landing runs out of the lane beside the bakery, behind Oren.
 const bridgeLanding = prop('bridge-landing grounded-prop', 35, 36, 9.5,
  sceneryImage(v.bridge?'bridgeLanding':'bridgeSill'), 355);
 signpost(27, 35, v.bridge ? 'Footbridge →' : 'Footbridge · raised', v.bridge ? 'open' : 'raised');
 const sacks=prop('sacks', 43, 35.5, v.flour ? 4.5 : 4.2, v.flour ? propImage('sacksFull') : propImage('sacksEmpty'));
 if (v.flour) {
  prop('loaves', 44.5, 28.5, 3.6, propImage('loaves'), 300);
  prop('smoke', 47.5, 8, 2.6, '<i></i><i></i><i></i>', 300);
  prop('wagon grounded-prop', 56, 46, 15, '<img src="assets/bakeryWagon.webp" alt="">');
  if (v.horse === 'saved' || v.horse === 'bolted') prop('horse grounded-prop', 66, 46.5, 10.6, '<img src="' + art.horse + '" alt="">');
 }
 if(!state.ch3done){
  const guest=walker('festival-guest','eddaSteps',57,37,15);
  place(guest,57,37,-1,1,1);
  guest.classList.add('festival-guest');
 }
 npc('n-ada', 'adaSteps', 47, 38.5, -1, 20).classList.add('ada');
 npc('n-oren', 'orenSteps', 30, 47, 1, 20).classList.add('oren');
 npc('n-bram', 'bramSteps', 21, 64, 1, 20);
 if (state.ch3done && state.choice === 'grain') { npc('n-wenna', 'wennaSteps', 36, 58, 1, 20); npc('n-pip', 'pipSteps', 39.5, 59, -1, 20, .68) }
 if (state.ch3done && state.choice === 'family') npc('n-pell', 'pellSteps', 27, 65, -1, 20);
 f.spots = [
  ...roads,
  {x: 47, y: 39, r: 3.5, sprite: 'n-ada', label: 'Talk to Ada', act: adaTalk},
  {x: 43, y: 38, r: 2.8, el:sacks, label: 'Look at the flour sacks', when: () => !v.flour, act: sacksLook},
  {x: 36, y: 42, r: 4, el:bridgeLanding, label: 'Cross the footbridge to the mill', when: () => v.bridge, act: () => go('mill', 9, 73)},
  {x: 30, y: 47, r: 5, sprite: 'n-oren', label: 'Talk to Oren', act: orenTalk},
  {x: 21, y: 64, r: 6, sprite: 'n-bram', label: 'Talk to Bram', act: bramTalk},
  {x: 76, y: 52, r: 6, workbench: true, label: 'Mara · Set the tooth on the workbench', when: () => state.joined && v.tooth && v.bridge && !v.end, act: forgeEnding},
  {x: 74, y: 54, r: 6, workbench: true, label: 'Rest at the forge', when: () => state.joined && !(v.tooth && v.bridge && !v.end), act: () => valeCamp()},
  ...(state.ch3done && state.choice === 'grain' ? [{x: 37, y: 58, r: 5, sprite: 'n-wenna', label: 'Talk to Wenna', act: () => say([{...WENNA, text: 'We’re staying with my sister until the coast road opens to Aster folk again.'}, {...WENNA, text: 'Pip asks about the medic every day. Tell Tessa she’s eating again.'}], () => backToField())}] : [])
 ];
}
function setupCartroad(f) {
 const v = state.v;
 prop('ruts', 50, 92, 100, '<img src="' + art.ruts + '" alt="">', 5, 13);
 signpost(5, 73.5, '← Aster', 'aster'); signpost(94, 73.5, 'Mill Pond →', 'pond'); signpost(35.5, 74, '← Old Tollhouse', 'toll');
 const sack=findable(prop('sack', 15.5, 80, 5.6, propImage('splitSack')), () => !state.v.mouse); prop('grain', 19.5, 82, 7, SVG.grain, 6);
 const harness=findable(prop('harness', 57, 87, 7, '<img src="' + art.harness + '" alt="">', 7), () => state.v.milljaw && !state.v.harness);
 if (v.mouse || v.routeRead) prop('glint gap', 29, 74, 2.4, '');
 if (!v.milljaw) {
  const el = unit('milljaw', 'milljaw', 63, 16, 11); el.classList.add('field-foe', 'chewing');
  fieldFoe(f, {kind: 'milljaw', name: 'Milljaw Beetle', el, x: 63, stop: 8, warn: 27, hint: 'chewing a wagon trace. Walk on to fight, or turn back.'});
 }
 f.spots = [
  {x: 35.5, r: 2.3, label: 'Rowan · Read the route mark', act: () => say([{...ROWAN,text:'Two cuts under the tollhouse sign. Couriers marked a dry passage here when the river flooded. The hedge gap must be the old entrance.'}],()=>{vset('routeRead');backToField('Follow the hedge west a few steps to the tollhouse entrance.')})},
  {x: 15.5, r: 3, el:sack, label: 'Look at the split sack', act: sackLook},
  {x: 29, r: 3.6, label: 'Slip through the hedge gap', act: () => { if (v.mouse) award('mouse', 10, 'Followed the harvest mouse'); go('tollhouse', 9, 82) }},
  {x: 57, r: 4, el:harness, label: 'Look at the broken harness', when: () => v.milljaw, act: harnessLook}
 ];
}
function mouseDash() {
 vset('mouse'); const m = unit('mouse', 'mouse', 15.5, 20, 5); m.classList.add('critter');
 const a = m.animate([{left: '15.5%', bottom: '20%', opacity: 1}, {left: '22%', bottom: '24%', offset: .45}, {left: '28.5%', bottom: '26%', opacity: 1, offset: .85}, {left: '29.5%', bottom: '27%', opacity: 0}], {duration: 1500, easing: 'ease-in', fill: 'forwards'});
 a.onfinish = () => { m.remove(); prop('glint gap', 29, 74, 2.4, '') };
 note('A harvest mouse bursts out of the split sack, cheeks stuffed, and darts through a gap in the hedge by the old toll gate.');
}
function setupRiverside(f) {
 const v = state.v;
 signpost(6.5, 66, '← Aster', 'aster'); signpost(95, 66, 'Mill Pond →', 'pond');
 if (v.wheel) prop('highwater', 50, 100, 100, '<img src="assets/riverside-highwater.webp" alt="" draggable="false">', 860);
 else { prop('stones', 59, 97, 62, '<img src="assets/stones.png" alt="" draggable="false">', 870); if (v.nell || v.waterline) prop('glint steps', 25, 79, 2.4, '') }
 const passage=prop('sidedoor', 46, 69, 6.7, '<img src="' + (v.door ? art.riverDoorOpen : art.riverDoorShut) + '" alt="">', 690);
 const washX = v.wheel ? 13 : 17;
 const wash=prop('wash-station',washX,70,8,'<img src="'+art.nellWashing+'" alt="Nell washing linen">');
 if (!v.patrol && !v.wolf) {
  const el = unit('patrol', 'roster-reedhorn', 64, 27, 10.5); el.classList.add('field-foe', 'chewing');
  fieldFoe(f, {kind: 'patrol', name: 'Reedhorn Beetle', el, x: 64, band: [60, 80], stop: 7, warn: 22, hint: 'patrolling the towpath. The river below is quieter.', move: t => 64 + 8 * Math.sin(t / 2300)});
 }
 f.spots = [
  {x: washX, y: 72, r: 4, el:wash, label: 'Talk to Nell', act: nellTalk},
  {x: 36, y: 72, r: 5, label: 'Look at the river wall', when: () => !v.wheel, act: waterlineLook},
  {x: 46, y: 72, el:passage, r: 3.5, get prompt() { return v.door ? 'Enter the old tollhouse' : null }, get label() { return v.door ? 'Into the old tollhouse' : 'Try the door in the wall' }, act: () => v.door ? go('tollhouse', 86, 82) : riverDoor()},
  {x: 92, y: 91, r: 6, label: 'Look into the old channel', when: () => !v.wheel, act: channelLook}
 ];
}
function setupTollhouse(f) {
 const v = state.v;
 // the shut, bolted door is painted into the room; once unbolted it stands open onto the reedbank
 // The open ledger is painted on the desk. Use its bounds to anchor the action prompt.
 const ledger=prop('keeper-ledger',34,48.5,7.8,'',405,3.8);
 if (v.door) revealTollDoor(false);
 f.spots = [
  {x: 7, r: 5, label: 'Out to the cart road', prompt:'Exit to the cart road', act: () => go('cartroad', 29, 77)},
  {x: 34, r: 6, el:ledger, label: 'Read the keeper’s ledger', act: ledgerRead},
  {x: 57, r: 5, label: 'Look out of the window', act: () => say([{text: 'Through the warped glass: the hedge, the cart road and, beyond the wheat, the mill’s great wheel catching and slipping.'}], () => backToField())},
  {x: 76, r: 5, label: 'Look at the shelves', act: () => say([{text: 'Bundles of old crossing orders, tied with string. Every one carries three seals. Not one carries only one.'}], () => backToField())},
  {x: 89, r: 5, get label() { return v.door ? 'Out to the reedbank' : 'Unbolt the side door' }, act: () => v.door ? go('riverside', 46, 72) : unbolt()}
 ];
}
function setupPond(f) {
 const v = state.v;
 signpost(5, 59.5, '← Cart Road', 'road'); signpost(5, 78, '← Reedbank', 'reed'); signpost(95, 60, 'Mill →', 'mill');
 if (!v.flourSent) prop('wagon grounded-prop', 24, 66, 17.6, '<img src="assets/bakeryWagon.webp" alt="">');
 if (!v.wagon) { vset('wagon'); setTimeout(() => award('wagon', 20, 'Found the flour wagon'), 700) }
 if (!v.wheel) npc('n-edda', 'eddaSteps', 37.5, 69, -1, 22).classList.add('edda');
 if (!v.hounds) {
  prop('horse fright grounded-prop', 60, 61.5, 11, '<img src="' + art.horse + '" alt="">', 610);
  const a = unit('hound-a', 'houndLow', 50, 36.5, 12), b = unit('hound-b', 'houndCircle', 73, 35, 11.5);
  a.classList.add('field-foe', 'prowl'); b.classList.add('field-foe', 'prowl');
  fieldFoe(f, {kind: 'hounds', name: 'Briar Hounds', el: a, x: 51, band: [58, 71], stop: 8, warn: 20, hint: 'circling the cart horse. Keep to the lower path to pass by.'});
 } else if (v.horse === 'saved' && !v.flourSent) prop('horse grounded-prop', 13, 67, 11, '<img src="' + art.horse + '" alt="">');
 f.spots = [
  {x: 24, y: 66, el:view.querySelector('.wagon'), r: 4, label: 'Look at the wagon', when: () => !v.flourSent, act: wagonLook},
  {x: 37.5, y: 69, r: 3.5, label: 'Talk to Edda', when: () => !v.wheel, act: eddaTalk},
  {x: 13, y: 66, el:view.querySelector('.horse'), r: 4, label: 'Calm the cart horse', when: () => v.horse === 'saved' && !v.flourSent, act: () => say([{text: 'The cart horse stands close to the wagon, flanks still trembling. She lets Rowan lift the torn trace off her neck.'}, {...MARA, text: 'There, girl. Nobody’s chasing you now.'}], () => backToField())},
  {x: 81, y: 63, r: 5, label: 'Rest under the apple trees', act: () => valeCamp()},
  {x: 93, y: 63, r: 4, label: 'Look down at the den', when: () => !v.wolf, act: denLook}
 ];
}
function paintMillWheel(running) {
 view.classList.toggle('mill-running',!!running);
 view.querySelectorAll('.wheel-face,.mill-foam').forEach(el=>el.remove());
 if(running) prop('mill-foam',49,52,5,'',195,1.1);
}
function setupMill(f) {
 const v = state.v;
 signpost(4.5, 63.5, '← Mill Pond', 'pond');
 if(state.complete)signpost(94,64,'Sky Road →','gate');
 prop('bridge-sill', 4, 81, 8, sceneryImage('bridgeSill'), 805);
 // The painted boardwalk is already level with the hinge. Keep its walking lane clear.
 const bridge = prop('footbridge' + (v.bridge ? ' bridge-lowered' : ''), 15, 80, 13, sceneryImage('bridgeDeck'), v.bridge?650:810);
 const winch = prop('bridge-winch', 14.5, 81, 3.9, sceneryImage('bridgeWinch'), 820);
 const lever=findable(prop('lever', 48.6, 69.5, 5.2, propImage('lever'), 640), () => !state.v.wheel);
 paintMillWheel(v.wheel);
 if (!v.wheel) prop('thorns', 40.2, 54, 8.5, '<img src="' + art.thorns + '" alt="">', 200);
 prop('den', 86, 99, 9, propImage('den'), 640);
 let tooth=null;
 if (v.wolf && !v.tooth) { tooth=findable(prop('tooth', 74, 74.5, 5.8, propImage('tooth'), 700), () => !state.v.tooth); prop('glint', 74, 67.5, 2.6, '') }
 if (v.wheel) npc('n-edda', 'eddaSteps', 29, 71, -1, 26).classList.add('edda');
 if (!v.gate) {
  const el = unit('gatebeetle', 'gate-0', 38, 25, 18); el.classList.add('field-foe');
  fieldFoe(f, {kind: 'gate', name: 'Gate Beetle', el, x: 38, stop: 10.5, warn: 24, hint: 'braced across the sluice walkway.'});
 }
 if (!v.wolf) {
  const el = unit('millwolf', 'thorn-0', 75, 25, 22); el.classList.add('wolf', 'field-foe');
  fieldFoe(f, {kind: 'wolf', name: 'Thorn Wolf', el, x: 75, stop: 12.5, warn: 22, hint: 'pacing the bridge above its den. Mini-boss.'});
 }
 f.spots = [
  {x: 48, r: 4, el:lever, get prompt() { return v.wheel ? 'Look at the mill wheel' : null }, get label() { return v.wolf ? (v.wheel ? 'The wheel is turning' : 'Mara · Free the wheel') : 'Mara · Inspect the sluice' }, act: () => v.wolf ? (v.wheel ? note('The wheel turns steadily. Water runs down the race towards Aster.') : freeWheel()) : sluiceLook()},
  {x: 9, r: 5, get el() { return v.bridge ? bridge : winch }, get label() { return v.bridge ? 'Cross the footbridge to Aster' : v.wheel ? 'Lower the footbridge' : 'Look at the footbridge winch' }, act: () => v.bridge ? (homeAgain(), go('village', 36, 43, 'The footbridge sets you down on the bakery steps. Flour sacks are stacked at Ada’s door.')) : v.wheel ? lowerBridge() : say([{text: 'A footbridge hangs chained upright above the mill race. Its winch takes power from the wheel, and the wheel isn’t turning.'}], () => backToField())},
  {x: 74, r: 4, el:tooth, label: 'Pick up the bronze tooth', when: () => v.wolf && !v.tooth, act: toothPick},
  {x: 29, r: 4, label: 'Talk to Edda', when: () => v.wheel, act: eddaMill}
 ];
}

// ───────── People ─────────
// ask(): a short exchange, then optional questions the player has a reason to ask.
function ask(who, intro, topics, done = () => backToField()) {
 const menu = () => {
  const open = topics.filter(t => !t.when || t.when()); mode = 'dialog';
  controls('Story', who.who, intro, [...open.map(t => [t.q, () => say(typeof t.lines === 'function' ? t.lines() : t.lines, () => { t.after?.(); if (t.once) topics.splice(topics.indexOf(t), 1); intro = 'Anything else?'; menu() })]), ['Goodbye', done]], speakerPortraits[who.who]);
  panel.querySelector('button')?.focus({preventScroll: true});
 };
 menu();
}
const OPENING = [
 {text: 'Midsummer in Aster. The festival is in full swing, but the bakery ovens are cold.', fx: () => look(46)},
 {...ADA, text: 'Rowan! Have you passed my flour wagon on your rounds? It left the mill at first light and never came.'},
 {...ROWAN, text: 'Not a wheel of it. I’ve one parcel left, for Mara at the forge. I’ll keep an eye out.', fx: () => look()}
];
function adaTalk() {
 const v = state.v;
 if (v.flour) return ask(ADA, v.loaf ? 'Ada slides another tray into the oven.' : 'Ada lifts the first loaf from the oven and wraps it in a cloth.', [
  {q:'Ask about the pump',when:()=>!!state.hearth?.village,lines:()=>[{...ADA,text:state.hearth.village===1?'That mare won’t pass the bakery without stopping for a drink. Dov thinks she likes my singing.':'I can carry two pails now without spilling half of one. The trick is to fill them to the same line.'}]},
  {q: 'Ask about the flour', lines: () => [{...ADA, text: 'Dov brought the wagon down the cart road with Edda shouting directions the whole way.'}, {...ADA, text: v.horse === 'saved' ? 'And the horse, calm as you like. Somebody was kind to her.' : v.horse === 'bolted' ? 'The horse came home on her own an hour before, shaking. Somebody frightened her badly.' : 'Dov pulled it himself the last mile. The horse is still out there somewhere.'}]},
  {q: 'Take the loaf to Edda', when: () => !v.loaf, once: true, lines: [{...ADA, text: 'First loaf of the day goes to the miller. It always has. Take it up to Edda for me?'}], after: () => { vset('loaf'); toast('Rowan carries a warm loaf for Edda') }}
 ]);
 const follow = () => ask(ADA, 'Ada wipes her knife on her apron.', [
  {q: 'Which way to the mill?', lines: [{...ADA, text: 'East gate and the cart road, if you want it quick. The riverside steps are quieter, if the river lets you.'}]},
  {q: 'Why the honey cakes?', lines: [{...ADA, text: 'Cake stretches further than bread. And Bram’s been circling my stall all morning with an errand in him. Ask him.'}]},
  {q: 'Anyone else on the road?', lines: [{...ADA, text: 'A medic in a straw hat bought half my honey last spring for her salves. Said it keeps a wound cleaner than anything she can buy.'}]}
 ]);
 if (v.ada) return follow();
 say([{text: 'Ada is cutting the last honey cakes in half, and then in half again.'},
  {...ADA, text: 'Half a cake is still a cake. Half of nothing is nothing, and that’s what I’ll have by noon.'},
  {...ADA, text: 'Dov drives my flour. He always stops to water the horse at the old tollhouse on the cart road. If anyone’s seen him, it’s that hedge.'}],
  () => { vset('ada'); award('ada', 10, 'Asked Ada about the wagon'); follow() });
}
function sacksLook() {
 say([{text: 'Empty flour sacks, folded flat. Ada has turned them inside out to shake out the last of the dust.'},
  {...ROWAN, text: 'Stamped with Edda’s wheel and yesterday’s date. The mill was grinding. The flour just isn’t arriving.'}],
  () => { award('sacks', 5, 'Checked the empty sacks'); backToField() });
}
function orenTalk() {
 const v = state.v;
 const follow = () => ask(OREN, 'Oren straightens the cheese wheels nobody is buying.', [
  {q: 'Ask about the tollhouse', lines: [{...OREN, text: 'Nobody keeps it now. There’s a side door onto the reedbank. I bolted it from the inside the day I left, so the river folk wouldn’t wander in after dark.'}]},
  {q: 'Tell him about the ledger', when: () => v.ledger, once: true, lines: [{...ROWAN, text: 'Your ledger’s still on the desk. The last order has all three seals.'}, {...OREN, text: 'Then the last grain I ever passed went out the slow way. The fair way. Remember what a real order looks like, courier. You may need to tell one from a quick one.'}], after: () => award('oren2', 5, 'Told Oren about his ledger')},
  {q: 'Ask about the bell', lines: [{...OREN, text: 'The First Bell? It hasn’t rung since my grandmother was a girl. She said every tower down the coast answered, one after another, like geese.'}]}
 ]);
 if (v.oren) return follow();
 say([{text: 'Oren, who kept the old tollhouse before the roads went quiet, is minding his daughter’s cheese stall.'},
  {...OREN, text: 'Flour late? In my day no wagon left this vale without three seals on its order: Aster’s, the coast’s and the eastern gate’s.'},
  {...OREN, text: 'A cart could wait a week for the third wax. Everyone hated it. That was the point: no one kingdom could close a road on its own.'}],
  () => { vset('oren'); award('oren', 10, 'Heard about the three seals'); follow() });
}
function sackLook() {
 say([{text: 'A grain sack has split along its seam. Kernels everywhere, and tiny tooth marks in the burlap.'},
  {...MARA, text: state.v.mouse ? 'Your friend with the cheeks. It went through the hedge by the old gate.' : 'Something small has been feasting.'}], () => backToField());
}
function harnessLook() {
 say([{text: 'A trace strap hangs from a broken buckle, chewed half through. The ruts swerve here, then run on east.'},
  {...ROWAN, text: 'The horse shied and the trace went. Then the wagon kept rolling, crooked, towards the mill.'},
  {...MARA, text: 'With a frightened horse and one strap. Dov won’t have got far.'}],
  () => { vset('harness'); award('harness', 10, 'Read the broken harness'); backToField() });
}
function ledgerRead() {
 const v = state.v;
 say([{text: 'The keeper’s ledger lies open on the desk under a skin of dust.'},
  {...ROWAN, text: 'Last entry, ten years back: one grain order for the coast. Three seals: Aster’s wheat sheaf, the coast’s wave, the eastern gate’s bell.'},
  {...MARA, text: 'Three hands, three waxes. For one wagon.'},
  {...ROWAN, text: v.oren ? 'Oren said nobody could close a road alone. This is what that looked like.' : 'Somebody went to a lot of trouble to make sure everyone agreed.'}],
  () => { vset('ledger'); award('ledger', 20, 'Read the three-seal ledger'); backToField() });
}
function revealTollDoor(animate){
 const door=prop('daylight', 88.38, 69.41, 10.29, '<img src="' + art.tollDoorOpen + '" alt="">', 300, 38.82);
 if(animate)sceneryMotion(door,[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],460);
}
function unbolt() {
 say([{text: 'The bolt is stiff with rust. Mara sets a boot against the frame and Rowan hauls. It shrieks back, and the door swings open on the reedbank.', fx: () => {sfx('smash');revealTollDoor(true)}}],
  () => { vset('door'); award('door', 15, 'Opened the tollhouse side door'); openField('tollhouse', null, 'Daylight and the smell of river mud. The door will stay open: a short way between the cart road and the reedbank.') });
}
function nellTalk() {
 const v = state.v;
 if (v.wheel) return say([{...NELL, text: 'Hear that? Water on my stones again. Whatever you did up at the mill, my sheets thank you.'}], () => { award('nell2', 5, 'Saw the river back at Nell’s stones'); backToField() });
 const follow = () => ask(NELL, 'Nell shifts her basket to the other hip.', [
  {q: 'Why would the river fall?', lines: [{...NELL, text: 'The mill holds it back when the sluice is shut. Edda never shuts it on festival day. Never.'}]},
  {q: 'The beetle on the towpath?', when: () => !v.patrol, lines: [{...NELL, text: 'Been chewing the mooring posts all morning. I don’t go past it. You could go under it, by the stones.'}]},
  {q: 'Is low water bad?', lines: [{...NELL, text: 'Still water breeds fever. The medic in the straw hat told us so last spring, while she was splinting a carter’s arm on this very path.'}]}
 ]);
 if (v.nell) return follow();
 say([{text: 'Nell, the laundress, stands at the top of her washing stones with a full basket and no water.'},
  {...NELL, text: 'Yesterday the river was at my knees on the second step. This morning I can see the bottom one. I’ve never once seen the bottom one.'},
  {...NELL, text: 'Look there: steps cut into the river wall, and old stepping stones out in the bed. Nobody’s walked those since my gran’s day.', fx: () => look(25)}],
  () => { vset('nell'); award('nell', 15, 'Heard Nell about the waterline'); if (!view.querySelector('.glint.steps')) prop('glint steps', 25, 79, 2.4, ''); follow() });
}
function waterlineLook() {
 say([{text: 'A pale band runs the length of the river wall, clean as chalk, where the water stood until yesterday.'},
  {...ROWAN, text: 'It’s dropped two hands since. Something upstream is holding the river back.'},
  {...MARA, text: 'Upstream is the mill.'}],
  () => { vset('waterline'); award('waterline', 10, 'Read the waterline'); if (!view.querySelector('.glint.steps')) prop('glint steps', 25, 79, 2.4, ''); backToField() });
}
function riverDoor() {
 say([{text: 'A low door is set into the embankment wall. It doesn’t budge: bolted on the other side.'},
  {...MARA, text: 'That’s the back of the old tollhouse. Somebody would have to open it from inside.'}], () => backToField());
}
function channelLook() {
 say([{text: 'The culvert breathes cold air. Deep inside you can hear the mill wheel: a groan, a thump, then a bang as it slips.'},
  {...MARA, text: 'Hear the rhythm? It catches, strains, slips. Something is jammed in the sluice paddles.'},
  {...ROWAN, text: 'And every bang shakes the whole race. If you kicked the sluice at the right moment…'},
  {...MARA, text: '…it would slip when we wanted it to. I’ll remember the lever.'}],
  () => { vset('channel'); award('channel', 25, 'Found the old channel'); backToField('Battle advantage: in the Thorn Wolf fight, the first kick of the sluice costs no turn.') });
}
function wagonLook() {
 say([{text: 'Ada’s flour wagon stands on the cart track, still loaded. The shafts rest in the grass. No horse. No driver.'},
  {...MARA, text: 'Nobody leaves flour on festival day.'},
  {...ROWAN, text: 'Unless something frightened them worse than Ada does.'}],
  () => { vset('wagon'); award('wagon', 20, 'Found the flour wagon'); backToField() });
}
function eddaTalk() {
 const v = state.v;
 const follow = () => ask(EDDA, 'Edda keeps her eyes on the bridge.', [
  {q: 'Why does the wheel slip?', lines: [{...EDDA, text: 'Thorns in the sluice, half a hedge of them. The wheel catches, strains, and slips with a bang. Every few turns, regular as a heartbeat.'}]},
  {q: 'Why is the wolf on the bridge?', lines: [{...EDDA, text: 'It has a den under the bridge footings. Every slip shakes that bank. I think it believes we’re trying to bury its pups.'}]},
  {q: 'And your footbridge?', lines: [{...EDDA, text: 'My footbridge to the bakery steps winds down off the wheel. No wheel, no bridge. You’d have to walk all the way round.'}]},
  {q: 'Where is the horse?', when: () => !v.hounds, lines: [{...EDDA, text: 'Up by the orchard wall, tangled in briars, with two hounds circling. Go near and mind she doesn’t bolt.'}]}
 ]);
 if (v.edda) return follow();
 if (!v.wagon) { vset('wagon'); award('wagon', 20, 'Found the flour wagon') }
 say([{text: 'Edda, the miller, sits on an upturned bucket by the pond with her arms folded, glaring at her own mill.'},
  {...EDDA, text: 'A thorn wolf took my bridge at dawn. Every time the wheel slips, it leaps back like the boards burned it. Then it comes on worse.'},
  {...EDDA, text: 'Dov unhitched the horse to lead her round it, and briar hounds chased her into the orchard. He ran up to the gate tower for help. Someone up there waved a teal flag back.'}],
  () => { vset('edda'); award('edda', 25, 'Heard Edda’s warning'); follow() });
}
function denLook() {
 say([{text: 'From the orchard wall you can see under the mill bridge: a hollow in the bank, lined with thorns. Two small grey shapes press together inside.'},
  {text: 'On the bridge above, the Thorn Wolf paces. The wheel groans… thumps… and slips with a bang. The wolf flinches back from the boards.'},
  {...MARA, text: 'It isn’t guarding the bridge. It’s guarding what’s under it.'},
  {...ROWAN, text: 'Then we come at it from this side, downwind. It won’t see us until we’re there.'}],
  () => { vset('den'); award('den', 20, 'Watched the wolf’s den'); backToField('Battle advantage: the wolf will be caught off guard and exposed in the first round.') });
}
function sluiceLook() {
 say([{text: 'The sluice gate is jammed half-shut with a mat of thorns. Its lever is close enough to kick.'},
  {...MARA, text: state.v.channel ? 'That’s the rhythm we heard in the channel.' : 'Every time the wheel slips, the whole bridge jumps. Did you see the wolf flinch?'}], () => { vset('sluiceSeen'); backToField() });
}
function freeWheel() {
 say([{text: 'Mara sets her boots on the walkway, hooks the hammer’s claw into the thorns and heaves.', fx: () => sfx('smash')},
  {text: 'The jam tears free. The wheel shudders, catches, and turns. Water pours down the race towards Aster.', fx: () => { const briars=view.querySelector('.thorns');sceneryMotion(briars,[{opacity:1},{opacity:0,translate:'0 12px'}],320).then(()=>briars?.remove()); view.style.backgroundImage='url('+art.mill+')';view.parentElement.style.setProperty('--scene-art',view.style.backgroundImage);paintMillWheel(true); sfx('wind') }},
  {...MARA, text: 'Listen to that. That’s what this valley sounds like when it’s working.'}],
  () => { vset('wheel'); vset('flourSent'); award('wheel', 20, 'Restarted the mill wheel'); openField('mill', null, 'The wheel turns. Downstream, the river is rising back up its wall.') });
}
function lowerBridge() {
 const deck = view.querySelector('.footbridge');
 let lowering, committed = false;
 say([{text: 'Mara throws the winch lever. The chain pays out and the footbridge swings down onto the stone landing.', fx: () => {
  deck?.classList.add('bridge-lowered');
  lowering = sceneryMotion(deck?.firstElementChild, [
   {transform: 'rotate(66deg)'}, {transform: 'rotate(-2deg)', offset: .91}, {transform: 'rotate(0deg)'}
  ], 900);
  sfx('ward');
 }}], async () => {
  if (committed) return;
  committed = true;
  await lowering;
  vset('bridge'); award('bridge', 20, 'Lowered the footbridge');
  openField('mill', null, 'The footbridge stays down now: the quick way between the mill and Aster’s bakery steps.');
 });
}
function toothPick() {
 say([{text: 'Where the wolf stood, something is wedged between the boards: a tooth of old bronze, as long as a finger, warm to the touch.'},
  {...ROWAN, text: 'It’s humming. Feel that? Every time the wheel turns.'},
  {...MARA, text: 'That’s no wolf’s tooth. It’s a cog from something old. Bring it to my forge.'}],
  () => { vset('tooth'); award('tooth', 10, 'Found the bronze signal tooth'); openField('mill', null) });
}
function eddaMill() {
 const v = state.v;
 if (v.loaf && !v.loafGiven) return say([{...ROWAN, text: 'From Ada. First loaf of the day.'}, {...EDDA, text: 'She remembered. Forty years, she’s never once forgotten.'}, {...EDDA, text: 'Tell her the wheel will have her flour by morning. Every morning.'}], () => { vset('loafGiven'); award('loaf', 10, 'Brought Edda the first loaf'); backToField() });
 say([{...EDDA, text: v.bridge ? 'Go on home over my footbridge. Dov and I will walk the wagon down the cart road.' : 'Listen to her run. Now let my footbridge down, would you? The winch is by the mill house.'}], () => backToField());
}

// ───────── Camp in the Vale: rest, skills and a word between Rowan and Mara ─────────
const VALE_TALK = [{...ROWAN, text: 'You knew she was going, didn’t you.'}, {...MARA, text: 'She asked how long the forge stays hot after I shut up shop. I thought she wanted to mend something.'}, {...ROWAN, text: 'Mara. You’re polishing the same rivet again.'}, {...MARA, beat:'quiet', text: 'I knew she meant to go. I didn’t know it was today.'}];
function valeCamp(msg = '') {
 cancelAnimationFrame(raf); held.clear(); persistField(); if (field?.banner) field.banner.hidden = true;
 showCampfire();
 mode = 'camp'; sfx('heal');
 controls('Camp', 'A moment’s rest', msg || 'Everyone rests to full. Spend skill points, or reset choices and try a different build.', [
  ['Skills', () => openSkills(null, true, () => valeCamp())],
  ...(state.joined ? [['Practise Cover', () => startVale('gate', false, true)]] : []),
  ...(state.joined && !state.v.campTalk ? [['Talk', () => say(VALE_TALK, () => { vset('campTalk'); valeCamp('Rowan and Mara talked.') })]] : []),
  ['Leave', leaveCamp]]);
 Company.home();
}

// ───────── The earned ending ─────────
function forgeEnding() {
 say([{...MARA, text: 'Bench first, road second. Put that tooth down where I can see it.'},
  {text: 'Mara banks the forge and sets her hammer’s head in the coals. This one she means to make her own.'}], () => upgrade());
}
function toothScene() {
 state.position = {area: 'village', x: 72, y: 55}; save();
 openField('village', null, '', () => say([
  {...MARA, text: state.upgrade + '. Mine now.', fx: () => look(76)},
  {text: 'Rowan and Mara set the bronze signal tooth on the workbench.'},
  {text: 'It taps against the wood. Once. By itself.', fx: () => { sfx('ring'); tapRing(76, 44, 1.4) }},
  {text: '…and from far beyond the hills, a bell answers.', fx: () => { setTimeout(() => sfx('bell'), 300); tapRing(97, 22, 4) }},
  {...MARA, text: 'That isn’t ours.'},
  {...ROWAN, text: 'No. That came from the east. Past the mill, up the sky road. Where she went.', fx: () => look(), end: 'End of Part I'}
 ], chapterOneEnd));
}
function tapRing(x, y, scale) {
 const r = document.createElement('i'); r.className = 'bellring'; r.style.left = x + '%'; r.style.top = y + '%'; view.append(r);
 r.animate([{transform: 'scale(.3)', opacity: 1}, {transform: 'scale(' + scale * 2 + ')', opacity: 0}], {duration: 1400, easing: 'ease-out'}).onfinish = () => r.remove();
}
function chapterOneEnd() {
 state.complete = true; vset('end'); cancelAnimationFrame(raf); mode = 'card'; screen('plaza');
 view.insertAdjacentHTML('beforeend', '<div class="title end"><small>END OF PART I</small><h1>The First Bell</h1><i>Next: The Sky Road</i></div>');
 controls('The Bronze Horizon', 'Aster has its flour', 'The wheel turns and the footbridge is down. Somewhere east, beyond the mill and up the sky road, something has answered.', [
  ['Follow the bell east', () => { state.position = {area: 'mill', x: 90, y: 73}; save(); openField('mill', null, 'The bridge runs east to the sky road.') }],
  ['Stay in the Vale', () => openField('village', null, 'The Vale will wait. The sky road starts east of the mill bridge.')],
  ['Title screen', title]]);
 panel.dataset.kind = 'card'; panel.querySelector('button').focus({preventScroll: true});
}

// ───────── Vale battles ─────────
// The Vale's fights run on the battle engine in battle.js. Every enemy shows what it is preparing
// (pose, label above it, a mark over its target) before the heroes act, and every result is
// spelled out afterwards. This section holds what only the Vale has: its foes and their patterns,
// the cart horse, the mill wheel and the Gate Beetle drill.
const VKINDS = {
 milljaw: {bg: 'lane', label: 'EAST CART ROAD · MILLJAW BEETLE', foes: ['milljaw'], flag: 'milljaw', xp: [40, 'Cleared the cart road'], back: ['cartroad', 44, 82]},
 patrol: {bg: 'riverside', label: 'TOWPATH · REEDHORN BEETLE', foes: ['reedhorn'], flag: 'patrol', xp: [30, 'Cleared the towpath'], back: ['riverside', 40, 72]},
 gate: {bg: 'mill', label: 'SLUICE WALKWAY · GATE BEETLE', foes: ['gate'], flag: 'gate', xp: [45, 'Opened the sluice walkway'], back: ['mill', 20, 73]},
 hounds: {bg: 'pond', label: 'MILL POND · BRIAR HOUNDS', foes: ['hound', 'hound'], flag: 'hounds', xp: [50, 'Drove off the briar hounds'], back: ['pond', 38, 78]},
 wolf: {bg: 'mill', label: 'MILL BRIDGE · THORN WOLF', foes: ['wolf'], flag: 'wolf', xp: [90, 'Drove the Thorn Wolf off the bridge'], back: ['mill', 56, 73]}
};
const VFOE = {
 reedhorn: {name:'Reedhorn Beetle', the:'the Reedhorn', aff:'steel', art:'roster-reedhorn', hp:46, h:14, r:.49, cls:'beetle-foe'},
 milljaw: {name: 'Milljaw Beetle', the: 'the Milljaw', aff: 'steel', art: 'milljaw', hp: 34, h: 14, r: .64, cls: 'beetle-foe'},
 gate: {name: 'Gate Beetle', the: 'the Gate Beetle', aff: 'steel', art: 'gate-0', hp: 84, h: 25, r: .76, armour: true, cls: 'beetle-foe'},
 hound: {name: 'Briar Hound', aff: 'wild', art: 'hound', hp: 34, h: 18, r: .49, cls: 'hound-foe'},
 wolf: {name: 'Thorn Wolf', the: 'the wolf', aff: 'wild', art: 'thorn-0', hp: 180, h: 37, r: 1.27, cls: 'wolf-foe'}
};
function startVale(kind, retry = false, practice = false) { startBattle('vale', {kind, retry, practice}) }
function startValeNow(kind, retry = false, practice = false) { startBattleNow('vale', {kind, retry, practice}) }
// Enemies keep the same size beside the heroes on every screen: each is a set share of Rowan's height.
function valeSizes() {
 const hero = view.querySelector('#unit-0'); if (!hero) return;
 if (!hero.complete) { hero.addEventListener('load', valeSizes, {once: true}); return }
 const h = hero.offsetHeight;
 view.querySelectorAll('img.unit.foe').forEach(el => el.style.setProperty('--fh', h * VFOE[el.dataset.k].r + 'px'));
 view.querySelector('#unit-horse')?.style.setProperty('--fh', h * 1.12 + 'px');
}
// A guarded hero sidesteps the towpath beetle's rush and the wolf's pounce, leaving the foe open.
function valeDodge(c, f, H, lines) {
 f.missed = true; if (c.kind === 'wolf') { c.forceRecover = true; c.wseq = 0 }
 lines.push(H.name + (c.kind === 'wolf' ? ' sidesteps. The wolf skids on the boards, flank exposed.' : ' sidesteps. The beetle buries its horn in the bank.'));
}
function vPlans(c) {
 const H = c.heroes, up = i => H[i]?.hp > 0 ? i : H.findIndex(h => h.hp > 0), alive = c.foes.filter(f => f.hp > 0);
 if (c.kind === 'milljaw') {
  const f = alive[0], odd = c.round % 2;
  const t = up(odd ? (c.round % 4 === 1 ? 1 : 0) : (c.round % 4 === 2 ? 0 : 1));
  f.plan = odd ? {act: 'charge', t, dmg: 12, tell: 'plant', chip: 'Charge → ' + H[t].name, text: 'The Milljaw plants its rear legs, scrapes a mandible over the ground and turns towards ' + H[t].name + '. A charge is coming.'}
   : {act: 'snap', t, dmg: 5, tell: 'gnaw', chip: 'Snap → ' + H[t].name, text: 'The Milljaw snaps at ' + H[t].name + '’s boots.'};
 }
 if (c.kind === 'patrol') {
  const f = alive[0], t = up(c.round % 2);
  f.exposed = !!f.missed;
  f.shell = !f.exposed;
  f.missed = false;
  f.plan = f.exposed ? {act:'none', tell:'exposed', chip:'Flank open', text:'Its horn is stuck in the bank. Strike the exposed flank (+6).'}
   : {act:'charge', t, dmg:14, tell:'shell', chip:'Rush → '+H[t].name, dodge: valeDodge, text:'Shell braced. Guard with '+H[t].name+' to sidestep the rush and expose its flank.'};
 }
 if (c.kind === 'gate') {
  const f = alive[0], step = c.gseq % 3;
  if (step === 0) { const t = up(Math.floor(c.gseq / 3) % 2 ? 0 : 1); f.shell = false; f.exposed = false; f.plan = {act: 'charge', t, dmg: 32, attach: 'down', tell: 'lower', chip: 'Horn charge → ' + H[t].name, after: (c, f, blocked, lines) => { if (blocked) lines.push('The beetle bounces off the block and tips onto its back.'); else { c.gseq++; lines.push('Nothing stopped it. The beetle keeps its feet and tucks back into its shell.') } },
   text: 'The Gate Beetle lowers its horn towards ' + H[t].name + '. The charge knocks its target flat. Block it and the beetle tips over.'} }
  else if (step === 1) { f.shell = false; f.exposed = true; f.plan = {act: 'none', tell: 'exposed', chip: 'Belly exposed', text: 'The block tipped the beetle over its own feet. Its pale underside is open: hammer blows land +8, sword cuts +4.'} }
  else { f.exposed = false; f.shell = true; const t = up(c.round % 2); f.plan = {act: 'snap', t, dmg: 10, tell: 'shell', chip: 'Shell up · snap → ' + H[t].name, text: 'The Gate Beetle tucks into its shell: hits are halved unless they crack it. It snaps at ' + H[t].name + '.'} }
 }
 if (c.kind === 'hounds') {
  const lunge = (f, t) => f.plan = {act: 'lunge', t, dmg: 13, tell: 'crouch', chip: 'Lunge → ' + H[t].name};
  // The hound going for the horse says what happens if it gets there: one more snap and she bolts.
  const circle = f => f.plan = c.horse.bolted ? {act: 'snap', t: up(0), dmg: 6, tell: 'gnaw', chip: 'Snap → ' + H[up(0)].name} : {act: 'horse', tell: 'circle', danger: !!c.horse.fear, chip: c.horse.fear ? 'Snap → horse · she bolts' : 'Snap → horse'};
  if (alive.length === 2) { lunge(alive[(c.round + 1) % 2], up(c.round % 2 ? 1 : 0)); circle(alive[c.round % 2]) }
  else if (c.round % 2) lunge(alive[0], up(1)); else circle(alive[0]);
 }
 if (c.kind === 'wolf') {
  const f = alive[0], p2 = f.hp <= f.max / 2, name = i => H[i].name;
  if (p2 && !c.p2) {
   c.p2 = true; c.wseq = 0;
   view.classList.add('thorn-fury');
   spark(f.uid,'#ffca79','ward');
  }
  if (c.forceRecover) { c.forceRecover = false; f.exposed = true; f.plan = {act: 'none', tell: 'recover', chip: 'Recovering · open', text: 'The wolf struggles to regain its footing, flank open: every hit deals +6.'} }
  else if (c.round === 1 && state.v.den) { f.exposed = true; f.plan = {act: 'none', tell: 'recover', chip: 'Caught unaware', text: 'You came from the orchard side, downwind. The wolf is still turned towards its den: it is open, and every hit deals +6.'} }
  else {
   // It is only open after a pounce that failed. One that lands runs straight on into the next stalk.
   const s = p2 || c.wseq % 2 ? 'brace' : 'stalk'; c.wseq++;
   f.exposed = false;
   if (s === 'stalk') { const t = up(c.round % 2 ? 1 : 0); f.plan = {act: 'claw', t, dmg: 12, tell: 'stalk', chip: 'Stalking → ' + name(t), text: 'The Thorn Wolf stalks low along the boards, eyes on ' + name(t) + '. A raking claw is coming; a leap will follow.'} }
   else { const t = up((c.pounces = (c.pounces || 0) + 1) % 2 ? 1 : 0); f.plan = {act: 'pounce', t, dmg: p2 ? 30 : 26, attach: 'pinned', tell: 'brace', dodge: valeDodge, after: (c, f, blocked) => { if (blocked) { c.forceRecover = true; c.wseq = 0 } }, chip: (p2?'Fury · Pounce → ':'Pounce → ') + name(t), text: (p2 ? 'Thorns raised, the wolf no longer waits between leaps. ' : '') + 'It plants its back feet and braces, haunches trembling, fixed on ' + name(t) + '. It will pounce this turn.'} }
  }
 }
}
// The short suggestion beside the threat on a phone. Fuller advice stays in vTip.
function vHint(c, H) {
 const f = c.foes.find(x => x.hp > 0), p = f?.plan, mara = H.id === 'mara';
 if (!p) return '';
 if (c.kind === 'hounds') {
  if (c.horse && !c.horse.bolted && c.foes.some(x => x.hp > 0 && x.plan?.act === 'horse')) return mara ? 'Hammer the hound at the horse' : 'Mara can knock it away';
  const lunge = c.foes.find(x => x.hp > 0 && x.plan?.act === 'lunge');
  return lunge ? (mara ? 'Hammer stops the lunge' : answerHint(c, H, lunge.plan)) : '';
 }
 if (c.kind === 'wolf') {
  if (strain(c)) return 'Kick the sluice';
  if (p.tell === 'recover') return 'Open: hit hard (+6)';
  if (p.tell === 'stalk') return 'Pounce next';
 }
 if (p.tell === 'exposed') return c.kind === 'gate' ? (mara ? 'Hammer the belly: +8' : 'Strike now: +4') : 'Flank open: +6';
 if (p.tell === 'shell' && c.kind === 'gate') return mara ? 'Hammerfall cracks the shell' : 'Shell halves cuts';
 return answerHint(c, H, p);
}
function vTip(c) {
 const a = c.actor, H = c.heroes[a], f = c.foes.find(x => x.hp > 0), p = f?.plan, other = c.heroes[1 - a];
 if (c.horse && !c.horse.bolted && c.foes.some(f => f.hp && f.plan.act === 'horse')) return 'One more snap and she bolts. Mara can knock the hound away.';
 const coverable = a === 0 && other?.hp > 0 && !c.cd[a];
 if (c.kind === 'milljaw') {
  if (p.act === 'charge' && p.t === 1 && coverable) return 'Rowan’s Cover can take the charge for Mara.';
  if (p.act === 'charge' && p.t === a) return 'Guard halves the charge.';
  return c.cd[a] ? 'Guard recharges the skill faster.' : '';
 }
 if (c.kind === 'gate') {
  if (p.act === 'charge' && p.t === 1 && coverable) return 'Cover takes the charge for Mara and tips the beetle over' + (hasSkill('rowan', 'Brace') ? ', and Brace keeps Rowan on his feet.' : '. Whoever takes it is knocked flat.');
  if (p.act === 'charge' && p.t === a) return 'Guard halves it and tips the beetle over, but ' + H.name + ' will be knocked flat.';
  if (p.tell === 'exposed') return H.id === 'mara' ? 'Hit the underside now: +8.' : 'Hit it while it’s over: +4.';
  if (p.tell === 'shell') return H.id === 'mara' ? (hasSkill('mara', 'Split Shell') ? 'Split Shell: even Mara’s plain swing cracks the shell.' : 'Hammerfall cracks the shell; plain hits are halved.') : 'Sword cuts are halved by the shell. Guard to recharge Cover?';
 }
 if (c.kind === 'hounds') return H.id === 'mara' ? 'Hit the hound whose attack you want to stop.' : '';
 if (c.kind === 'wolf') {
  if (p.act === 'pounce') return c.round >= c.wheel.next ? 'The boards shake under its feet.' : state.v.patrol ? 'The same planted stance as the Reedbank beetle.' : 'Its weight is too far forward.';
  if (p.tell === 'recover') return 'It’s open: hit hard (+6).';
  if (p.tell === 'stalk') return 'A stalk comes before a brace. Watch for it.';
 }
 return '';
}
// The sluice can only be kicked into a slip while the wheel strains, the round before it slips by itself.
const strain = c => c.wheel && (c.wheel.free || c.round >= c.wheel.next - 1);
// A hammer blow knocks a hound off its lunge or away from the horse.
function knock(c, f, lines) {
 if (f.hp <= 0 || !f.plan || !['lunge', 'horse'].includes(f.plan.act)) return;
 f.flankRound = c.round;
 const was = f.plan.act; f.plan = {act: 'snap', t: 1, dmg: 4, tell: 'knocked', chip: 'Knocked off line · snap → Mara'};
 lines.push(was === 'horse' ? 'The blow knocks ' + f.the + ' away from the horse. It turns on Mara instead.' : 'The blow knocks ' + f.the + ' off its lunge. It can only snap at Mara now.');
}
function houndPreview(c, f) {
 const hero = c.heroes[c.actor], hammer = hero.id === 'mara';
 if (heroDamage(c, hero, c.pending, f).dmg >= f.hp) return 'Will defeat';
 if (hammer && ['horse','lunge'].includes(f.plan.act)) return 'Will snap at Mara';
 if (!hammer && f.flankRound === c.round) return 'Flank cut +6';
 return f.plan.chip;
}
// The mill wheel slips: a braced wolf recoils and loses its pounce.
function vSlip(c, lead, lines) {
 const f = c.foes[0]; c.wheel.shown = true; sfx('smash'); wheelJolt();
 if (f.hp > 0 && f.plan?.act === 'pounce') {
  const wolf=document.getElementById('unit-'+f.uid);
  if(wolf&&!matchMedia('(prefers-reduced-motion: reduce)').matches)wolf.animate([{translate:'0'},{translate:'6% -4%'},{translate:'2% 3%'},{translate:'0'}],{duration:390});
  if (lead) c.wheel.brokePounce = true;
  f.plan = {act: 'none', tell: 'recoil', chip: 'Recoiling · open', text: 'The wolf recoils from the jumping boards, flank open: every hit deals +6.'}; f.exposed = true; c.forceRecover = true; c.wseq = 0;
  lines.push(lead + 'The wheel slips with a bang and the boards jump. The braced wolf recoils: its pounce is lost, and it stays open (+6) into next round.');
 } else lines.push(lead + 'The wheel slips with a bang. The wolf flinches and glares at the boards, but it wasn’t braced, so nothing changes.');
}
function wheelJolt() {
 view.animate([{transform: 'translateY(0)'}, {transform: 'translateY(4px)'}, {transform: 'translateY(-2px)'}, {transform: 'none'}], {duration: 320});
 const b = document.createElement('div'); b.className = 'bang'; b.textContent = 'CLANK!'; view.append(b); setTimeout(() => b.remove(), 1100);
}
const vTag = (t, k) => '<em class="tag ' + k + '">' + t + '</em>';
FIGHTS.vale = {vale: true,
 assets: o => [...needs.vfight,...(o.kind==='patrol'?[0,1,2].map(i=>'roster-reedhorn-'+i):[]),...(o.kind==='wolf'?CombatArt.frames('thorn'):[]), VKINDS[o.kind].bg, ...VKINDS[o.kind].foes.map(k => VFOE[k].art), ...(o.kind === 'hounds' ? ['horse', 'houndLow', 'houndCircle'] : [])],
 party: () => ['rowan', 'mara'],
 setup(c, o) {
  c.fast = o.kind === 'hounds' ? [0, 1] : null; c.gseq = 0; c.wseq = 0;
  c.horse = o.kind === 'hounds' ? {fear: 1, bolted: false} : null;
  c.wheel = o.kind === 'wolf' ? {intercepted: false, brokePounce: false, next: 3, period: 4, shown: !!(state.v.edda || state.v.channel || state.v.den || state.v.sluiceSeen), free: !!state.v.channel} : null;
  if (!o.practice) { state.scene = 'vbattle'; state.vbKind = o.kind; save() }
 },
 bg: o => VKINDS[o.kind].bg, label: o => VKINDS[o.kind].label, classes: o => ['vale-battle', 'vb-' + o.kind],
 foes(o) {
  const K = VKINDS[o.kind], multi = K.foes.length > 1, xs = multi ? [57, 77] : [77];
  return K.foes.map((k, i) => { const F = VFOE[k]; return {k, uid: 'f' + i, name: F.name, short: multi ? ['Left hound', 'Right hound'][i] : F.name, the: multi ? 'the ' + ['left', 'right'][i] + ' hound' : F.the, aff: F.aff, hp: F.hp,
   art: F.art, x: xs[i], bottom: o.kind === 'wolf' ? 26 : 28, h: F.h, fh: F.h, cls: ['foe', F.cls], armour: !!F.armour, style: 'vale', unbreakable: o.kind === 'patrol',
   openBonus: o.kind === 'gate' ? H => H.id === 'mara' ? 8 : 4 : null, openLabel: o.kind === 'gate' ? 'underside' : 'open'} });
 },
 // On the mill bridge the deck is narrow, so both heroes stand on its planks rather than one on the back rail.
 heroAt: (i,o) => o.kind==='hounds' ? [[31,13][i],[23,32][i],36] : [[14,33][i],[21.5,29][i],36],
 layout(c, resized) { if (!resized && c.horse) {
   unit('horse','horse-0',85,38,12).classList.add('horse-unit');
   const badge=view.querySelector('.badge'), toggle=document.createElement('button');
   toggle.className='badge pond-info';toggle.textContent='Mill Pond';toggle.setAttribute('aria-label','Mill Pond · battle information and party selection');view.classList.add('show-info');toggle.setAttribute('aria-expanded','true');
   toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(view.classList.toggle('show-info')));
   badge.replaceWith(toggle);
  } valeSizes() },
 chooseOrder: c => c.kind === 'hounds',
 plans: vPlans,
 intent: c => c.foes.filter(f => f.hp > 0).map(f => c.kind === 'hounds' ? f.short + ': ' + f.plan.chip + '.' : f.plan.text).join(' '),
 tip: vTip,
 hint: vHint,
 preButtons: c => c.practice ? [['End drill', () => endPractice(c)]] : [],
 extraButtons: c => c.kind === 'wolf' && strain(c) ? [[c.wheel.free ? 'Kick sluice · free' : 'Kick the sluice', () => act('sluice')]] : [],
 command: {async sluice(c, H, lines) {
  let free = false; if (c.wheel.free) { c.wheel.free = false; free = true }
  controls('Action', H.name, H.name + ' kicks the sluice lever…', [], HEROES[H.id].face); animateUnit(c.actor, 'lunge'); await pause(350);
  vSlip(c, H.name + ' kicks the sluice. ', lines); c.wheel.next = c.round + c.wheel.period;
  if (free) lines.push('That cost no turn: ' + H.name + ' can still act.');
  return free;
 }},
 afterHit(c, H, cmd, foe, lines) {
  if (H.id !== 'mara') return; const skill = cmd === 'skill';
  if (c.kind === 'hounds') { knock(c, foe, lines); if (skill && hasSkill('mara', 'Ringing Blow')) { const o = c.foes.find(x => x !== foe && x.hp > 0); if (o) knock(c, o, lines) } }
  if (skill && hasSkill('mara', 'Ringing Blow') && foe.hp > 0) { foe.dazed = hasSkill('mara', 'Aftershock') ? 2 : 1; lines.push('It is dazed: its next attack' + (foe.dazed > 1 ? 's deal' : ' deals') + ' 6 less.') }
  if (skill && hasSkill('mara', 'Deep Crack') && foe.hp > 0 && !foe.crack) { foe.crack = 1; lines.push('Deep Crack: everyone now deals +3 to it.') }
 },
 onShellBreak(c, foe) { if (foe.plan.t == null) return; foe.plan.tell = 'gnaw'; foe.plan.chip = 'Snap → ' + c.heroes[foe.plan.t].name; foe.plan.text = 'Its shell is broken. It can still snap.' },
 async foeTurn(c, f, lines) {
  const p = f.plan;
  if (p.act === 'none') { lines.push(c.kind === 'patrol' ? 'The Reedhorn pulls its horn free.' : p.tell === 'exposed' ? f.name+' scrabbles to right itself.' : p.tell === 'recoil' ? '' : 'The wolf gathers itself.'); return true }
  if (p.act !== 'horse') return false;
  c.horse.fear++; await valeEnemyStrike(f.uid, 'horse', 'snap'); pose('horse', 1);
  if (c.horse.fear >= 2) { c.horse.bolted = true; lines.push('The ' + f.short.toLowerCase() + ' snaps at the cart horse’s heels. She rears, tears free of the briars and bolts for the road.'); document.getElementById('unit-horse')?.animate([{transform: 'none', opacity: 1}, {transform: 'translateX(40%)', opacity: 0}], {duration: 900, fill: 'forwards'}) }
  else lines.push('The ' + f.short.toLowerCase() + ' darts at the cart horse. She screams and strains at the briars: frightened. Once more and she will bolt.');
  return true;
 },
 onIntercept(c) { if (c.wheel) c.wheel.intercepted = true },
 // The wheel's own slip comes after the wolf has moved: only a kick in time throws off a pounce.
 afterFoes(c, lines) { if (c.wheel && c.round >= c.wheel.next) { c.wheel.next = c.round + c.wheel.period; c.wheel.shown = true; sfx('smash'); wheelJolt(); lines.push('Then the wheel slips by itself with a bang, too late to matter.') } },
 endRound(c) { if (c.kind === 'gate') c.gseq++; else c.foes.forEach(f => f.exposed = false) },
 extraStats: c => (c.horse ? '<span>Horse ' + vTag(c.horse.bolted ? 'Bolted' : c.horse.fear ? 'Frightened' : 'Calm', c.horse.bolted || c.horse.fear ? 'bleed' : 'prep') + '</span>' : '')
  + (c.wheel?.shown ? '<span>Wheel ' + vTag(c.wheel.next - c.round <= 0 ? 'slips late this turn · kick first' : c.wheel.next - c.round === 1 ? 'straining · kick to slip' : 'slips in ' + (c.wheel.next - c.round), 'ring') + '</span>' : ''),
 onMark(c, f, el) { if (f.k !== 'hound') return; if(!c.horse.bolted) pose('horse',c.horse.fear ? 1 : 0); const stance = f.plan.act === 'horse' ? 'houndCircle' : f.plan.act === 'lunge' ? 'houndLow' : 'hound'; if (el.getAttribute('src') !== art[stance]) el.src = art[stance] },
 markInset: (c, el) => c.kind === 'hounds' && el.classList.contains('foe') ? el.getBoundingClientRect().height * .36 : 0,
 markText(c, f) {
  const p = f.plan;
  if (c.kind === 'hounds' && c.step === 'target' && c.sel === f.i && !busy) return houndPreview(c, f);
  if (f.flankRound === c.round && c.actor === 0) return 'Snap · flank open';
  return c.kind === 'hounds' && matchMedia('(orientation: portrait)').matches ? ({horse: 'After horse', lunge: 'Lunge', snap: p.tell === 'knocked' ? 'Snap → Mara' : 'Snap'}[p.act] || p.chip) : p.chip;
 },
 targetNote: (c, f) => c.kind === 'hounds' && houndPreview(c, f) !== f.plan.chip ? 'Forecast: ' + houndPreview(c, f) + '.' : '',
 enemyTitle: c => c.foes.length > 1 ? 'Briar Hounds' : c.foes[0].name,
 victory: valeVictory,
 retry: c => startVale(c.kind, true),
 stepBack: c => { const [area, x, y] = VKINDS[c.kind].back; go(area, x - 8, y, 'You fall back to catch your breath.') },
 defeatText: 'The party is restored to full health. Try again, or step back and think about what the enemy showed you before each attack.',
 endPractice: c => endPractice(c)};
const AFTER = {
 milljaw: () => [{text: 'The Milljaw scuttles off into the wheat, leaving the trace chewed half through. The road east is clear.'}, {...MARA, text: 'It turned to me before it charged. You saw the scrape before I did.'}, {...ROWAN, text: 'Couriers watch for dogs and beetles. Mostly dogs.'}],
 patrol: () => [{text: 'The Reedhorn tumbles off the towpath into the reeds and doesn’t come back. The path to the mill pond is clear.'}],
 gate: () => [{text: 'The Gate Beetle tumbles off the walkway and scuttles under the bridge. The way to the sluice is open.'}, {...MARA, text: 'The sluice is jammed with thorns. And there’s the wolf, further along.'}],
 hounds: () => state.v.horse === 'saved' ? [{text: 'The briar hounds slink off into the hedges. The cart horse stands shaking in the briars, but she stayed.'}, {...MARA, text: 'Easy, girl. Easy. We’ll get you home.'}] : [{text: 'The briar hounds slink off into the hedges. Far down the cart track, the horse is still running.'}, {...ROWAN, text: 'She knows her way home. I hope.'}],
 wolf: c => {
  const lines = [{text: 'The Thorn Wolf drops into the hollow beneath the bridge. Two pups press their noses into its wet fur.'}];
  if (c.wheel.intercepted) lines.push({...MARA, text: 'I saw the claw marks on your sleeve. Give me your arm a minute.'}, {...ROWAN, text: 'Just the sleeve. You can stitch it while I turn the winch.'});
  if (c.wheel.brokePounce) lines.push({...MARA, text: 'Did you see its paws when the boards jumped? My first week here, that lever did the same thing to me.'});
  if (!c.wheel.intercepted && !c.wheel.brokePounce) lines.push({...ROWAN, text: 'All that time it could hear them under our feet.'}, {...MARA, text: 'Aye. Give them some room.'});
  lines.push({...MARA, text: 'Come round on this side. We can reach the wheel without passing the den.'});
  return lines;
 }
};
function endPractice(c) {
 busy=false; mode='camp';stats.replaceChildren();clearMarks();
 controls('Practice', 'Gate Beetle drill', 'Try Brace to stay standing through a charge, or Riposte to strengthen the counter.', [['Try again',()=>startVale('gate',false,true)],['Return to camp',()=>openField(state.position.area,null,'',()=>valeCamp())]]);
}
async function valeVictory(c) {
 if (c.practice) return endPractice(c);
 const K = VKINDS[c.kind]; state.v[K.flag] = 1; if (c.kind === 'hounds' && !c.horse.bolted) pose('horse', 2); if (c.kind === 'hounds') state.v.horse = c.horse.bolted ? 'bolted' : 'saved';
 const [area, x, y] = K.back; state.position = {area, x, y}; state.scene = area; save();
 await victoryCard({milljaw: 'The road is clear', patrol: 'The towpath is clear', gate: 'The walkway is open', hounds: 'The hounds scatter', wolf: 'The wolf retreats'}[c.kind],
  [[c.kind, K.xp[0], K.xp[1]], ...(c.kind === 'hounds' && !c.horse.bolted ? [['horse', 30, 'Saved the cart horse']] : [])],
  // Winning the fight and saving the horse are two outcomes: the card says which happened to her.
  c.kind === 'hounds' ? (c.horse.bolted ? ['bad', 'Horse lost: she bolted for the road. The hounds are gone, but so is she.'] : ['good', 'Horse saved: she stayed by the cart.']) : null);
 openField(area, null, '', () => say(AFTER[c.kind](c), () => backToField()));
}

// ───────── Start ─────────
// Pictures fetched ahead of need, three at a time, newest request first. Anything not here yet still loads when a
// scene asks for it (gate in game.js).
const ahead=[];let fetching=0,playing=false;
function preload(keys){
 ahead.unshift(...new Set(keys.filter(k=>art[k]&&!loading[k])));
 while(fetching<3&&ahead.length){fetching++;(async()=>{while(ahead.length)await load(ahead.shift());fetching--})()}
}
// The areas one step away, so walking on doesn't stop to load.
function preloadNear(area){preload(routeLinks().filter(l=>l[0]===area&&areas[l[1]]).flatMap(l=>fieldNeeds(l[1])))}
// Runs once, when the player leaves the title screen: battle art for the regions reached so far, and offline play.
// Hunts load on their own, and the station's art waits for the coast.
function beginPlay(){
 if(playing)return;playing=true;
 const later=['assets/saltmere/','assets/concord/','assets/frost/','assets/glasswind/','assets/hunts/',...(state.saltmere?.arrived?[]:['assets/drowned/'])];
 setTimeout(()=>preload([...needs.vfight,'road',...needs.sky,...needs.bronze,...Object.keys(art).filter(k=>!later.some(prefix=>art[k]?.startsWith?.(prefix)))]),1500);
 if(typeof Offline==='object')Offline.start();
}
function bootGame(){
// All regional keys are registered before the preload queue starts.
for(const k of Object.keys(art))if(/steps$/i.test(k))
 art[k]=art[k].replace(/steps\.webp$/i,m=>m.slice(0,-5)+'-10.webp');
migrateSave(); save(); updateSkillBadge();
panel.innerHTML = '<p>Loading…</p>';
title();
// The title screen fetches only its own picture and the place the save opens in. The rest waits for play to begin.
load('opening').then(()=>preload(fieldNeeds(partyArea()||'village')));
}

// The field shortcuts yield to dialogue, maps, native dialogs and combat.
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.repeat||document.querySelector('dialog[open],.world-map'))return;
 if(mode==='field'&&(e.code==='KeyM'||e.key==='Escape')){e.preventDefault();fieldMenu();return}
 if(mode==='field'&&e.code==='KeyQ'){e.preventDefault();questToggle.click();return}
 if(mode!=='camp'||!panel.classList.contains('party-menu')||e.key!=='Escape')return;
 e.preventDefault();[...panel.querySelectorAll('.actions button')].at(-1)?.click()
});

// Keep the saved formation intact until the player accepts the swaps.
function fieldFormation(){Company.formation()}

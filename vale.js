// ───────── The Vale of Aster · Chapter I ─────────
// The region around Aster: six connected places, the people who live there,
// party levels and skills, and the Chapter I battles. Loaded after the main
// script; it migrates the save and starts the game at the bottom of this file.

Object.assign(art,{millDry:'assets/millDry.webp',houndLow:'assets/houndLow.webp',houndCircle:'assets/houndCircle.webp'});
const VALE = ['village', 'cartroad', 'riverside', 'tollhouse', 'pond', 'mill'];
Object.assign(art, {
 riverside: 'assets/riverside.webp', tollhouse: 'assets/tollhouse.webp', pond: 'assets/pond.webp',
 milljaw: 'assets/milljaw.webp', hound: 'assets/hound.webp', horse: 'assets/horse.webp', wagon: 'assets/wagon.webp', tollDoorOpen: 'assets/tollDoorOpen.webp',
 adaSteps: 'assets/adaSteps.webp', nellSteps: 'assets/nellSteps.webp', eddaSteps: 'assets/eddaSteps.webp', orenSteps: 'assets/orenSteps.webp',
 riverDoorShut: 'assets/riverDoorShut.webp', riverDoorOpen: 'assets/riverDoorOpen.webp'
});
for (const name of ['Ada', 'Nell', 'Oren', 'Edda']) {
 const key = name.toLowerCase() + 'Face';
 speakerPortraits[name] = key;
 art[key] = 'assets/' + key + '.webp';
}
Object.assign(areas, {
 cartroad: {art: 'lane', name: 'EAST CART ROAD', top: 75, bottom: 89, start: 4, feet: 82, size: 25},
 riverside: {art: 'riverside', name: 'RIVERSIDE STEPS · REEDBANK', top: 69, bottom: 74, start: 5, feet: 72, size: 24},
 tollhouse: {art: 'tollhouse', name: 'THE OLD TOLLHOUSE', top: 72, bottom: 90, start: 9, feet: 82, size: 30},
 pond: {art: 'pond', name: 'MILL POND · ORCHARD', top: 61, bottom: 86, start: 4, feet: 64, size: 24}
});
areas.mill.name = 'THE OLD MILL · SLUICE';
Object.assign(ratios, {cartroad: 2, riverside: 2, tollhouse: 2, pond: 2});
Object.assign(fronts, {cartroad: .92, riverside: .97, tollhouse: .92, pond: .9});
Object.assign(needs, {
 village: ['plaza', 'townSteps', 'maraSteps', 'maraFace', 'rowanFace', 'bramSteps', 'adaSteps', 'adaFace', 'orenSteps', 'orenFace', 'wagon', 'horse'],
 cartroad: ['lane', 'ruts', 'harness', 'townSteps', 'maraSteps', 'milljaw', 'mouse'],
 riverside: ['riverside', 'riverDoorShut', 'riverDoorOpen', 'townSteps', 'maraSteps', 'nellSteps', 'nellFace', 'milljaw'],
 tollhouse: ['tollhouse', 'tollDoorOpen', 'townSteps', 'maraSteps'],
 pond: ['pond', 'townSteps', 'maraSteps', 'eddaSteps', 'eddaFace', 'wagon', 'horse', 'hound'],
 mill: ['mill', 'thorns', 'townSteps', 'maraSteps', 'beetle', 'wolf', 'eddaSteps', 'eddaFace'],
 vfight: ['blade', 'hammer', 'swordFrames', 'hammerFrames', 'rowanFace', 'maraFace']
});

const ADA = {who: 'Ada'}, NELL = {who: 'Nell'}, OREN = {who: 'Oren'}, EDDA = {who: 'Edda'};
const vset = (k, val = 1) => { state.v[k] = val; save() };

// ───────── Saves: older saves gain the region's fields with sensible values ─────────
function migrateSave() {
 const s = state, legacy = !s.v?.migrated && s.xpGot === undefined;
 s.v ??= {}; s.xp ??= 0; s.xpGot ??= []; s.skills ??= {}; s.skills.rowan ??= []; s.skills.mara ??= [];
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
const LEVELS = [0, 100, 260];
const level = () => state.xp >= LEVELS[2] ? 3 : state.xp >= LEVELS[1] ? 2 : 1;
const hasSkill = (h, name) => !!state.skills?.[h]?.includes(name);
const partyIds = () => ['rowan', ...(state.joined ? ['mara'] : []), ...(state.mage ? ['ilyan'] : []), ...(state.tessa ? ['tessa'] : [])];
const points = h => TREE[h].tech ? 0 : Math.max(0, level() - 1 - (state.skills[h]?.length || 0));
// Each discovery, rescue and first victory pays once, whatever is repeated or reloaded.
function award(id, amount, label, announce = true) {
 if (state.xpGot.includes(id)) return false;
 const before = level(); state.xpGot.push(id); state.xp += amount; save();
 if (announce && amount) toast('+' + amount + ' XP · ' + label);
 if (announce && level() > before) setTimeout(() => levelUp(level()), 700);
 updateSkillBadge(); return true;
}
function toast(text) {
 const fr = view.parentElement, t = document.createElement('div');
 t.className = 'toast'; t.textContent = text; t.setAttribute('role', 'status');
 t.style.setProperty('--n', fr.querySelectorAll('.toast').length); fr.append(t);
 setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 500) }, 2800);
}
function levelUp(L) {
 sfx('win'); const fr = view.parentElement; fr.querySelector('.levelup')?.remove();
 const b = document.createElement('div'); b.className = 'levelup'; b.setAttribute('role', 'status');
 b.innerHTML = '<small>Party level</small><b>' + L + '</b><span>Every hero gains a skill point. Open <i>Skills</i> to choose.</span>';
 fr.append(b); setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 600) }, 4300);
}

// ───────── The skill tree ─────────
const TREE = {
 rowan: {base: ['Cover', 'Take an ally’s next single hit at half damage, then strike back for 8.'], paths: [
  {path: 'Protection', tiers: [
   {name: 'Brace', lv: 2, text: 'Covering also blocks whatever comes with the hit: knock-downs, pins, bleeding, ringing ears.', ex: 'The Gate Beetle charges Mara. Rowan covers her and stays on his feet. Nobody is knocked flat.'},
   {name: 'Bulwark', lv: 3, text: 'Cover takes the hit at a quarter instead of half.', ex: 'A 26-damage pounce at Mara costs Rowan 7 instead of 13.'}]},
  {path: 'Counter', tiers: [
   {name: 'Riposte', lv: 2, text: 'A successful Cover strikes back for 14 instead of 8.', ex: 'Rowan takes the beetle’s charge for Mara and cuts back for 14.'},
   {name: 'Rebuke', lv: 3, text: 'Each riposte knocks the enemy off balance: the party’s next hit deals +5.', ex: 'After Rowan’s riposte, Mara’s next blow lands 5 harder.'}]}]},
 mara: {base: ['Hammerfall', 'A heavy blow for 18 that cracks a shell. Any hammer blow knocks a hound off its line.'], paths: [
  {path: 'Armour-breaking', tiers: [
   {name: 'Split Shell', lv: 2, text: 'Mara’s plain Attack cracks shells too, and Hammerfall deals +6 to armoured beetles.', ex: 'The Gate Beetle shells up. Mara’s plain swing still lands in full instead of half.'},
   {name: 'Deep Crack', lv: 3, text: 'Hammerfall leaves armour cracked: everyone deals +3 to that enemy for the rest of the battle.', ex: 'After one Hammerfall, every sword cut deals 3 more.'}]},
  {path: 'Disruption', tiers: [
   {name: 'Ringing Blow', lv: 2, text: 'Hammerfall dazes: the target’s next attack deals 6 less. Against a pack it also knocks the enemy beside it off its line.', ex: 'One Hammerfall stops both briar hounds: the lunge and the hound at the horse.'},
   {name: 'Aftershock', lv: 3, text: 'The daze lasts for two attacks instead of one.', ex: 'The wolf’s next two attacks each deal 6 less, pounces included.'}]}]},
 ilyan: {base: ['Gust', 'Interrupts a wind-up and knocks the enemy off balance.'], tech: true},
 tessa: {base: ['Mend · Prepare', 'Mend heals and cures; Prepare pre-empts the next bleed or bell.'], tech: true}
};
function nodeState(h, tier, t, path) {
 const mine = state.skills[h] || [];
 if (mine.includes(t.name)) return ['learned', 'Learned'];
 if (level() < t.lv) return ['locked', 'Needs party level ' + t.lv];
 if (tier === 1 && !mine.includes(path.tiers[0].name)) return ['locked', 'Learn ' + path.tiers[0].name + ' first'];
 if (!points(h)) return ['locked', 'No skill point free'];
 return ['open', '1 skill point'];
}
function openSkills(h = null, camp = false, back = null) {
 const ids = partyIds(); h = ids.includes(h) ? h : ids.find(x => points(x) > 0) || 'rowan';
 cancelAnimationFrame(raf); held.clear(); if (field) { field.target = null; field.vx = field.vy = 0 }
 const was = mode; mode = 'skills';
 const fr = view.parentElement; fr.querySelector('.skills')?.remove();
 const box = document.createElement('section'); box.className = 'skills'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Skills'); fr.append(box);
 let pick = null;
 const close = () => { box.remove(); document.removeEventListener('keydown', esc, true); updateSkillBadge(); mode = was === 'skills' ? 'field' : was; back ? back() : backToField() };
 const esc = e => { if (e.key === 'Escape') { e.preventDefault(); close() } };
 document.addEventListener('keydown', esc, true);
 const draw = () => {
  const T = TREE[h], next = LEVELS[level()] ?? null;
  let html = '<div class="sk-head"><b>Skills</b><span>Party level ' + level() + ' · ' + state.xp + (next ? ' / ' + next : '') + ' XP</span><button type="button" class="sk-close">Close</button></div><nav>' +
   ids.map(x => '<button type="button" data-h="' + x + '" class="' + (x === h ? 'on' : '') + '">' + HEROES[x].name + (points(x) ? ' <i>' + points(x) + '</i>' : '') + '</button>').join('') + '</nav>';
  html += '<div class="sk-base"><small>Current skill</small><b>' + T.base[0] + '</b> · ' + T.base[1] + '</div>';
  if (T.tech) {
   const opts = Object.keys(TECH[h]);
   html += '<div class="sk-paths">' + opts.map(o => '<button type="button" data-tech="' + o + '" class="sk-node ' + (techOf(h) === o ? 'learned' : camp ? 'open' : 'locked') + '"><b>' + o + '</b><i>' + (techOf(h) === o ? 'In use' : camp ? 'Swap here' : 'Swap at a camp') + '</i></button>').join('') + '</div>';
   html += '<div class="sk-preview">' + opts.map(o => '<b>' + o + '</b>: ' + TECH[h][o]).join('<br>') + '<br><em>More branches open later in the journey.</em></div>';
  } else {
   html += '<div class="sk-paths">' + T.paths.map((p, pi) => '<div class="sk-path"><small>' + p.path + '</small>' + p.tiers.map((t, ti) => {
    const [cls] = nodeState(h, ti, t, p);
    return '<button type="button" data-p="' + pi + '" data-t="' + ti + '" class="sk-node ' + cls + (pick && pick[0] === pi && pick[1] === ti ? ' sel' : '') + '"><b>' + t.name + '</b><i>Lv ' + t.lv + ' · 1 pt</i></button>'
   }).join('') + '</div>').join('') + '</div>';
   if (pick) {
    const p = T.paths[pick[0]], t = p.tiers[pick[1]], [cls, why] = nodeState(h, pick[1], t, p);
    html += '<div class="sk-preview"><b>' + t.name + '</b> · ' + p.path + ' · ' + why + '<br>' + t.text + '<br><em>In battle: ' + t.ex + '</em></div>';
    html += '<div class="sk-foot">' + (cls === 'open' ? '<button type="button" class="sk-learn">Learn ' + t.name + ' · 1 point</button>' : '') + (camp && state.skills[h].length ? '<button type="button" class="sk-reset">Reset ' + HEROES[h].name + '’s choices</button>' : '') + '</div>';
   } else {
    html += '<div class="sk-preview">' + (points(h) ? HEROES[h].name + ' has ' + points(h) + ' skill point' + (points(h) > 1 ? 's' : '') + '. Choose a branch to see what changes before you spend it.' : (T.paths.map(p=>p.tiers.find(t=>!hasSkill(h,t.name))).filter(Boolean).map(t=>'Lv '+t.lv+' · '+t.name).join(' / ') || 'Both branches mastered.')) +
     (h === 'mara' ? '<br><em>Signature technique: ' + (state.v.end || state.complete ? (state.upgrade || 'Sunder') + ', learned at her own forge.' : 'Mara learns this at her own forge, not by levelling.') + '</em>' : '') +
     (camp ? '' : '<br><em>Learned skills can be reset at a camp: the forge, the orchard or a camp fire.</em>') + '</div>';
    if (camp && state.skills[h].length) html += '<div class="sk-foot"><button type="button" class="sk-reset">Reset ' + HEROES[h].name + '’s choices</button></div>';
   }
  }
  box.innerHTML = html;
  box.querySelector('.sk-close').onclick = close;
  box.querySelectorAll('nav button').forEach(b => b.onclick = () => { h = b.dataset.h; pick = null; draw() });
  box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pick = [+b.dataset.p, +b.dataset.t]; draw() });
  box.querySelectorAll('[data-tech]').forEach(b => b.onclick = () => { if (!camp) return; (state.tech ??= {})[h] = b.dataset.tech; save(); draw() });
  box.querySelector('.sk-learn')?.addEventListener('click', () => { const t = T.paths[pick[0]].tiers[pick[1]]; state.skills[h].push(t.name); save(); sfx('ward'); toast(HEROES[h].name + ' learned ' + t.name); draw() });
  box.querySelector('.sk-reset')?.addEventListener('click', () => { state.skills[h] = []; save(); pick = null; toast(HEROES[h].name + '’s skill points are free again'); draw() });
  (box.querySelector('.sk-learn') || box.querySelector('.sk-node.open') || box.querySelector('.sk-close')).focus({preventScroll: true});
 };
 draw();
}
const skillsToggle = document.createElement('button');
skillsToggle.id = 'skills-toggle'; skillsToggle.type = 'button'; skillsToggle.textContent = 'Skills';
document.querySelector('#quest-toggle').after(skillsToggle);
skillsToggle.onclick = () => { if (mode === 'field' && state.joined) openSkills() };
function updateSkillBadge() {
 const free = partyIds().some(h => points(h) > 0);
 skillsToggle.classList.toggle('has-points', free); skillsToggle.classList.toggle('ready', !!state.joined);
 skillsToggle.innerHTML = 'Skills' + (free ? ' <i>●</i>' : '');
}

// ───────── Scenery: props, signs and small pictures drawn on the 2-pixel grid ─────────
function prop(cls, x, y, w, html, z = null, h = null) {
 const el = document.createElement('div'); el.className = 'prop ' + cls;
 Object.assign(el.style, {left: x + '%', top: y + '%', width: w + '%', zIndex: String(z ?? Math.round(y * 10))});
 if (h) el.style.height = h + '%';
 el.innerHTML = html; view.append(el); return el;
}
function propImage(name) {
 return '<img src="assets/prop-' + name + '.webp" alt="" draggable="false">';
}
function signpost(x, y, text) {
 // Signs near an edge hang inwards from it, so the arrow and text are never cut off.
 const el = prop('signpost', x, y, 0, propImage('sign') + '<b>' + text + '</b>');
 if (x < 12) { el.classList.add('edge-l'); el.style.left = '.8%' } else if (x > 88) { el.classList.add('edge-r'); el.style.left = '99.2%' }
 return el;
}
const px = (vb, body, ar = '') => '<svg viewBox="' + vb + '" ' + ar + ' shape-rendering="crispEdges" aria-hidden="true">' + body + '</svg>';
function scatter(n, w, h, colours, seed) {
 let s = seed, out = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
 for (let i = 0; i < n; i++) out += '<rect x="' + Math.round(r() * w) + '" y="' + Math.round(r() * h) + '" width="2" height="1" fill="' + colours[i % colours.length] + '"/>';
 return out;
}
const SVG = {
 grain: px('0 0 60 14', scatter(70, 58, 12, ['#f2c95c', '#d9a640', '#ffe08a'], 3)),
 stones: px('0 0 400 20', [18, 52, 86, 122, 158, 196, 232, 270, 306, 342, 378].map((x, i) => '<ellipse cx="' + x + '" cy="' + (10 + (i % 2) * 3) + '" rx="13" ry="5" fill="#9c9483" stroke="#4f4a40"/><path d="M' + (x - 8) + ' ' + (8 + (i % 2) * 3) + ' h12" stroke="#c9c2b0"/>').join(''), 'preserveAspectRatio="none"'),
 highwater: px('0 0 100 30', '<defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb0e4"/><stop offset="1" stop-color="#2a63ad"/></linearGradient></defs><rect width="100" height="30" fill="url(#hw)" opacity=".94"/><g stroke="#d6eefb" stroke-width=".5" opacity=".8"><path d="M4 3h7M30 5h9M62 2h6M84 6h8M14 11h6M47 13h9M75 10h7M22 20h8M55 23h6M88 18h7"/></g><rect width="100" height="1" fill="#e9f6ff" opacity=".9"/>', 'preserveAspectRatio="none"'),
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
function valeResume() { return valeGoal() }
function homeAgain() { if (!state.v.flour) vset('flour'); award('home', 20, 'Brought the flour home') }
function valeFieldText(f, message, spot) {
 const titles = {village: state.joined ? 'Aster · Festival square' : 'The last delivery', cartroad: 'East Cart Road', riverside: 'Riverside Steps', tollhouse: 'The Old Tollhouse', pond: 'Mill Pond and Orchard', mill: 'The Old Mill'};
 let goal = valeGoal();
 if (f.area === 'village' && state.ch3) goal = state.ch3done ? 'Home. Talk to Bram and anyone the toll gate sent back, or take the eastern road back to the coast.' : 'Home for a moment. The eastern road leads back to the Grain Road.';
 controls('Chapter I · The First Bell', titles[f.area], message || goal, spot);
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
 if (f.banner && f.foes) { if (near) { const message = '⚠ ' + near.o.name + ' nearby · ' + near.o.hint; if (f.banner.textContent !== message) f.banner.textContent = message } f.banner.hidden = !near }
 return {x: nx, y: ny, engage};
}
function valeTick(f, nx, ny, engage) {
 const v = state.v, a = f.area;
 if (!f.target && f.next && !held.size) { f.target = f.next; f.next = null }
 if (engage) {
  mode = 'approach'; held.clear(); place(f.hero, nx, ny, Math.sign(engage.x - nx) || 1, 0, 1); engage.el.classList.add('warning'); state.position = {area: a, x: nx, y: ny}; save();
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
function aimAtVillager(f, event) {
 const candidates = f.spots.filter(s => s.sprite && (!s.when || s.when()));
 if (!state.joined) candidates.push({sprite:'forge-smith', x:76, y:52, r:6});
 const hits = candidates.map(spot => {
  const el = document.getElementById(spot.sprite);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  const dx = event.clientX - (rect.left + rect.width/2);
  const dy = event.clientY - (rect.top + rect.height*.52);
  if (Math.abs(dx)>Math.max(17,rect.width*.38) || Math.abs(dy)>Math.max(20,rect.height*.48)) return null;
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
 const x = spot.x + (f.x < spot.x ? -1 : 1)*Math.min(spot.r*.75,3.5);
 const floor = townFloor(x);
 f.target = {x,y:clamp(spot.y+2,floor.back,floor.front)};
 f.tapSpot = spot.act ? spot : null;
}
function setupVillage(f) {
 const v = state.v;
 prop('forge-chimney',80,12,3.9,'<img src="assets/forgeChimney.webp" alt=""><i></i>',140);
 prop('bakery-awning',44.6,29,9,'<img src="assets/bakeryAwning.webp" alt="">',230);
 if (state.joined) { signpost(91, 49, 'East gate · Cart Road →'); signpost(7, 60, '↓ Riverside steps') }
 signpost(34.5, 33, v.bridge ? 'Miller’s footbridge ↑' : 'Footbridge · raised');
 prop('sacks', 41, 37.5, v.flour ? 5 : 5.5, v.flour ? propImage('sacksFull') : propImage('sacksEmpty'));
 if (v.flour) {
  prop('loaves', 44.5, 28.5, 3.6, propImage('loaves'), 300);
  prop('smoke', 47.5, 8, 2.6, '<i></i><i></i><i></i>', 300);
  prop('wagon', 56, 46, 11, '<img src="assets/bakeryWagon.webp" alt="">');
  if (v.horse === 'saved' || v.horse === 'bolted') prop('horse', 65, 46.5, 9.5, '<img src="' + art.horse + '" alt="">');
 }
 npc('n-ada', 'adaSteps', 47, 38.5, -1, 20).classList.add('ada');
 npc('n-oren', 'orenSteps', 30, 47, 1, 20).classList.add('oren');
 npc('n-bram', 'bramSteps', 21, 64, 1, 20);
 if (state.ch3done && state.choice === 'grain') { npc('n-wenna', 'wennaSteps', 36, 58, 1, 20); npc('n-pip', 'pipSteps', 39.5, 59, -1, 20, .68) }
 if (state.ch3done && state.choice === 'family') npc('n-pell', 'pellSteps', 27, 65, -1, 20);
 f.spots = [
  {x: 47, y: 39, r: 3.5, sprite: 'n-ada', label: 'Talk to Ada', act: adaTalk},
  {x: 41, y: 39, r: 2.6, label: 'Look at the flour sacks', when: () => !v.flour, act: sacksLook},
  {x: 34.5, y: 38, r: 3, label: 'Cross the footbridge to the mill', when: () => v.bridge, act: () => go('mill', 9, 73)},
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
 signpost(5, 73.5, '← Aster'); signpost(94, 73.5, 'Mill →'); signpost(39.5, 74, 'Old tollhouse');
 prop('sack', 15.5, 80, 4.6, propImage('splitSack')); prop('grain', 19.5, 82, 7, SVG.grain, 6);
 prop('harness', 57, 87, 7, '<img src="' + art.harness + '" alt="">', 7);
 if (v.mouse || v.routeRead) prop('glint gap', 29, 74, 1.4, '');
 if (!v.milljaw) {
  const el = unit('milljaw', 'milljaw', 63, 16, 11); el.classList.add('field-foe', 'chewing');
  fieldFoe(f, {kind: 'milljaw', name: 'Milljaw Beetle', el, x: 63, stop: 8, warn: 27, hint: 'chewing a wagon trace. Walk on to fight, or turn back.'});
 }
 f.spots = [
  {x: 35.5, r: 2.3, label: 'Rowan · Read the route mark', act: () => say([{...ROWAN,text:'Two cuts under the tollhouse sign. Couriers marked a dry passage here when the river flooded. The hedge gap must be the old entrance.'}],()=>{vset('routeRead');backToField('Follow the hedge west a few steps to the tollhouse entrance.')})},
  {x: 15.5, r: 3, label: 'Look at the split sack', act: sackLook},
  {x: 29, r: 3.6, label: 'Slip through the hedge gap', act: () => { if (v.mouse) award('mouse', 10, 'Followed the harvest mouse'); go('tollhouse', 9, 82) }},
  {x: 57, r: 4, label: 'Look at the broken harness', when: () => v.milljaw, act: harnessLook}
 ];
}
function mouseDash() {
 vset('mouse'); const m = unit('mouse', 'mouse', 15.5, 20, 5); m.classList.add('critter');
 const a = m.animate([{left: '15.5%', bottom: '20%', opacity: 1}, {left: '22%', bottom: '24%', offset: .45}, {left: '28.5%', bottom: '26%', opacity: 1, offset: .85}, {left: '29.5%', bottom: '27%', opacity: 0}], {duration: 1500, easing: 'ease-in', fill: 'forwards'});
 a.onfinish = () => { m.remove(); prop('glint gap', 29, 74, 1.4, '') };
 note('A harvest mouse bursts out of the split sack, cheeks stuffed, and darts through a gap in the hedge by the old toll gate.');
}
function setupRiverside(f) {
 const v = state.v;
 signpost(6.5, 66, '↑ Aster'); signpost(95, 66, 'Mill pond →');
 if (v.wheel) prop('highwater', 50, 100, 100, SVG.highwater, 860, 25.5);
 else { prop('stones', 59, 96, 78, SVG.stones, 870, 5); if (v.nell || v.waterline) prop('glint steps', 25, 79, 1.4, '') }
 prop('sidedoor', 46, 68.3, 4.6, '<img src="' + (v.door ? art.riverDoorOpen : art.riverDoorShut) + '" alt="">', 690);
 npc('n-nell', 'nellSteps', v.wheel ? 13 : 17, 72, 1, 24).classList.add('nell');
 if (!v.patrol && !v.wolf) {
  const el = unit('patrol', 'milljaw', 64, 27, 10.5); el.classList.add('field-foe', 'chewing');
  fieldFoe(f, {kind: 'patrol', name: 'Milljaw Beetle', el, x: 64, band: [60, 80], stop: 7, warn: 22, hint: 'patrolling the towpath. The river below is quieter.', move: t => 64 + 8 * Math.sin(t / 2300)});
 }
 f.spots = [
  {x: 17, y: 72, r: 4, label: 'Talk to Nell', act: nellTalk},
  {x: 36, y: 72, r: 5, label: 'Look at the river wall', when: () => !v.wheel, act: waterlineLook},
  {x: 46, y: 72, r: 3.5, get label() { return v.door ? 'Into the old tollhouse' : 'Try the door in the wall' }, act: () => v.door ? go('tollhouse', 86, 82) : riverDoor()},
  {x: 92, y: 91, r: 6, label: 'Look into the old channel', when: () => !v.wheel, act: channelLook}
 ];
}
function setupTollhouse(f) {
 const v = state.v;
 // the shut, bolted door is painted into the room; once unbolted it stands open onto the reedbank
 prop('ledger',34,49,8.8,propImage('ledger'),405);
 if (v.door) prop('daylight', 88.38, 69.41, 10.29, '<img src="' + art.tollDoorOpen + '" alt="">', 300, 38.82);
 f.spots = [
  {x: 7, r: 5, label: 'Out to the cart road', act: () => go('cartroad', 29, 77)},
  {x: 34, r: 6, label: 'Read the keeper’s ledger', act: ledgerRead},
  {x: 57, r: 5, label: 'Look out of the window', act: () => say([{text: 'Through the warped glass: the hedge, the cart road and, beyond the wheat, the mill’s great wheel catching and slipping.'}], () => backToField())},
  {x: 76, r: 5, label: 'Look at the shelves', act: () => say([{text: 'Bundles of old crossing orders, tied with string. Every one carries three seals. Not one carries only one.'}], () => backToField())},
  {x: 89, r: 5, get label() { return v.door ? 'Out to the reedbank' : 'Unbolt the side door' }, act: () => v.door ? go('riverside', 46, 72) : unbolt()}
 ];
}
function setupPond(f) {
 const v = state.v;
 signpost(5, 59.5, '← Cart road'); signpost(5, 78, '← Reedbank'); signpost(95, 60, 'Mill →');
 if (!v.flourSent) prop('wagon', 24, 67, 12.5, '<img src="assets/bakeryWagon.webp" alt="">');
 if (!v.wagon) { vset('wagon'); setTimeout(() => award('wagon', 20, 'Found the flour wagon'), 700) }
 if (!v.wheel) npc('n-edda', 'eddaSteps', 32.5, 69, -1, 22).classList.add('edda');
 if (!v.hounds) {
  prop('horse fright', 60, 62.5, 12, '<img src="' + art.horse + '" alt="">', 610);
  const a = unit('hound-a', 'houndLow', 50, 36.5, 12), b = unit('hound-b', 'houndCircle', 70, 38, 11.5);
  a.classList.add('field-foe', 'prowl'); b.classList.add('field-foe', 'prowl', 'flip');
  fieldFoe(f, {kind: 'hounds', name: 'Briar Hounds', el: a, x: 51, band: [58, 71], stop: 8, warn: 20, hint: 'circling the cart horse. Keep to the lower path to pass by.'});
 } else if (v.horse === 'saved' && !v.flourSent) prop('horse', 14.5, 67, 12, '<img src="' + art.horse + '" alt="">');
 f.spots = [
  {x: 24, y: 66, r: 4, label: 'Look at the wagon', when: () => !v.flourSent, act: wagonLook},
  {x: 32.5, y: 69, r: 3.5, label: 'Talk to Edda', when: () => !v.wheel, act: eddaTalk},
  {x: 14.5, y: 66, r: 4, label: 'Calm the cart horse', when: () => v.horse === 'saved' && !v.flourSent, act: () => say([{text: 'The cart horse stands close to the wagon, flanks still trembling. She lets Rowan lift the torn trace off her neck.'}, {...MARA, text: 'There, girl. Nobody’s chasing you now.'}], () => backToField())},
  {x: 81, y: 63, r: 5, label: 'Rest under the apple trees', act: () => valeCamp()},
  {x: 93, y: 63, r: 4, label: 'Look down at the den', when: () => !v.wolf, act: denLook}
 ];
}
function paintMillWheel(running) {
 view.querySelectorAll('.wheel-face,.mill-foam').forEach(el=>el.remove());
 prop('wheel-face '+(running?'running':'caught'),43.8,51.5,9.3,SVG.spokes,190,30);
 if(running) prop('mill-foam',49,52,5,'',195,1.1);
}
function setupMill(f) {
 const v = state.v;
 signpost(10.5, 66.5, '← Mill pond');
 prop('footbridge', v.bridge ? 7 : 4.5, v.bridge ? 82 : 70, v.bridge ? 14 : 3.6, v.bridge ? propImage('bridgeDown') : propImage('bridgeUp'), 650);
 prop('lever', 48.6, 69.5, 2.7, propImage('lever'), 640);
 paintMillWheel(v.wheel);
 if (!v.wheel) prop('thorns', 39.5, 57, 10, '<img src="' + art.thorns + '" alt="">', 200);
 prop('den', 86, 99, 9, propImage('den'), 640);
 if (v.wolf && !v.tooth) { prop('tooth', 74, 74.5, 2.3, propImage('tooth'), 700); prop('glint', 74, 70, 1.2, '') }
 if (v.wheel) npc('n-edda', 'eddaSteps', 29, 71, -1, 26).classList.add('edda');
 if (!v.gate) {
  const el = unit('gatebeetle', 'beetle', 38, 25, 16); el.classList.add('field-foe');
  fieldFoe(f, {kind: 'gate', name: 'Gate Beetle', el, x: 38, stop: 9, warn: 24, hint: 'braced across the sluice walkway.'});
 }
 if (!v.wolf) {
  const el = unit('millwolf', 'wolf', 75, 25, 24.5); el.classList.add('wolf', 'field-foe');
  fieldFoe(f, {kind: 'wolf', name: 'Thorn Wolf', el, x: 75, stop: 10, warn: 22, hint: 'pacing the bridge above its den. Mini-boss.'});
 }
 f.spots = [
  {x: 48, r: 4, get label() { return v.wolf ? (v.wheel ? 'The wheel is turning' : 'Mara · Free the wheel') : 'Mara · Inspect the sluice' }, act: () => v.wolf ? (v.wheel ? note('The wheel turns steadily. Water runs down the race towards Aster.') : freeWheel()) : sluiceLook()},
  {x: 9, r: 5, get label() { return v.bridge ? 'Cross the footbridge to Aster' : v.wheel ? 'Lower the footbridge' : 'Look at the footbridge winch' }, act: () => v.bridge ? (homeAgain(), go('village', 34.5, 40, 'The footbridge sets you down on the bakery steps. Flour sacks are stacked at Ada’s door.')) : v.wheel ? lowerBridge() : say([{text: 'A footbridge hangs chained upright above the mill race. Its winch takes power from the wheel, and the wheel isn’t turning.'}], () => backToField())},
  {x: 74, r: 4, label: 'Pick up the bronze tooth', when: () => v.wolf && !v.tooth, act: toothPick},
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
  {q: 'Ask about the bell', lines: [{...OREN, text: 'The First Bell? It hasn’t rung since I was a boy. When it did, every tower down the coast answered, one after another, like geese.'}]}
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
function unbolt() {
 say([{text: 'The bolt is stiff with rust. Mara sets a boot against the frame and Rowan hauls. It shrieks back, and the door swings open on the reedbank.', fx: () => sfx('smash')}],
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
  () => { vset('nell'); award('nell', 15, 'Heard Nell about the waterline'); if (!view.querySelector('.glint.steps')) prop('glint steps', 25, 79, 1.4, ''); follow() });
}
function waterlineLook() {
 say([{text: 'A pale band runs the length of the river wall, clean as chalk, where the water stood until yesterday.'},
  {...ROWAN, text: 'It’s dropped two hands since. Something upstream is holding the river back.'},
  {...MARA, text: 'Upstream is the mill.'}],
  () => { vset('waterline'); award('waterline', 10, 'Read the waterline'); if (!view.querySelector('.glint.steps')) prop('glint steps', 25, 79, 1.4, ''); backToField() });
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
  {text: 'The jam tears free. The wheel shudders, catches, and turns. Water pours down the race towards Aster.', fx: () => { view.querySelector('.thorns')?.remove(); view.style.backgroundImage='url('+art.mill+')';view.parentElement.style.setProperty('--scene-art',view.style.backgroundImage);paintMillWheel(true); sfx('wind') }},
  {...MARA, text: 'Listen to that. That’s what this valley sounds like when it’s working.'}],
  () => { vset('wheel'); vset('flourSent'); award('wheel', 20, 'Restarted the mill wheel'); openField('mill', null, 'The wheel turns. Downstream, the river is rising back up its wall.') });
}
function lowerBridge() {
 say([{text: 'Mara throws the winch lever. The wheel takes the chain, and the footbridge swings down over the race to the bakery steps on the far bank.', fx: () => sfx('ward')}],
  () => { vset('bridge'); award('bridge', 20, 'Lowered the footbridge'); openField('mill', null, 'The footbridge stays down now: the quick way between the mill and Aster’s bakery steps.') });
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
const VALE_TALK = [{...ROWAN, text: 'You knew she was going, didn’t you.'}, {...MARA, text: 'I knew she was planning something. I didn’t know it was today.'}, {...ROWAN, text: 'That’s not quite an answer.'}, {...MARA, text: 'No. Ask me again when we’ve found her.'}];
function valeCamp(msg = '') {
 cancelAnimationFrame(raf); held.clear(); persistField(); if (field?.banner) field.banner.hidden = true;
 if (!view.querySelector('.camp-dim')) view.insertAdjacentHTML('beforeend', '<div class="camp-dim"></div>');
 mode = 'camp'; sfx('heal');
 controls('Camp', 'A moment’s rest', msg || 'Everyone rests to full. Spend skill points, or reset choices and try a different build.', [
  ['Skills', () => openSkills(null, true, () => valeCamp())],
  ...(state.joined ? [['Practise Cover', () => startVale('gate', false, true)]] : []),
  ...(state.joined && !state.v.campTalk ? [['Talk', () => say(VALE_TALK, () => { vset('campTalk'); valeCamp('Rowan and Mara talked.') })]] : []),
  ['Leave', leaveCamp]]);
 panel.querySelector('button').focus({preventScroll: true});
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
  {...ROWAN, text: 'No. That came from the east. Past the mill, up the sky road. Where she went.', fx: () => look(), end: 'Chapter end'}
 ], chapterOneEnd));
}
function tapRing(x, y, scale) {
 const r = document.createElement('i'); r.className = 'bellring'; r.style.left = x + '%'; r.style.top = y + '%'; view.append(r);
 r.animate([{transform: 'scale(.3)', opacity: 1}, {transform: 'scale(' + scale * 2 + ')', opacity: 0}], {duration: 1400, easing: 'ease-out'}).onfinish = () => r.remove();
}
function chapterOneEnd() {
 state.complete = true; vset('end'); cancelAnimationFrame(raf); mode = 'card'; screen('plaza');
 view.insertAdjacentHTML('beforeend', '<div class="title end"><small>END OF CHAPTER I</small><h1>The First Bell</h1><i>Next: The Sky Road</i></div>');
 controls('The Bronze Horizon', 'Aster has its flour', 'The wheel turns and the footbridge is down. Somewhere east, beyond the mill and up the sky road, something has answered.', [
  ['Follow the bell east', () => { state.position = {area: 'mill', x: 90, y: 73}; save(); openField('mill', null, 'The bridge runs east to the sky road.') }],
  ['Stay in the Vale', () => openField('village', null, 'The Vale will wait. The sky road starts east of the mill bridge.')],
  ['Title screen', title]]);
 panel.dataset.kind = 'card'; panel.querySelector('button').focus({preventScroll: true});
}

// ───────── Vale battles ─────────
// Every enemy shows what it is preparing (pose, label above it, a mark over its
// target) before the heroes act, and every result is spelled out afterwards.
const VKINDS = {
 milljaw: {bg: 'lane', label: 'EAST CART ROAD · MILLJAW BEETLE', foes: ['milljaw'], flag: 'milljaw', xp: [40, 'Cleared the cart road'], back: ['cartroad', 44, 82]},
 patrol: {bg: 'riverside', label: 'TOWPATH · MILLJAW BEETLE', foes: ['milljaw'], flag: 'patrol', xp: [30, 'Cleared the towpath'], back: ['riverside', 40, 72]},
 gate: {bg: 'mill', label: 'SLUICE WALKWAY · GATE BEETLE', foes: ['gate'], flag: 'gate', xp: [45, 'Opened the sluice walkway'], back: ['mill', 20, 73]},
 hounds: {bg: 'pond', label: 'MILL POND · BRIAR HOUNDS', foes: ['hound', 'hound'], flag: 'hounds', xp: [50, 'Drove off the briar hounds'], back: ['pond', 38, 78]},
 wolf: {bg: 'mill', label: 'MILL BRIDGE · THORN WOLF', foes: ['wolf'], flag: 'wolf', xp: [90, 'Drove the Thorn Wolf off the bridge'], back: ['mill', 56, 73]}
};
const VFOE = {
 milljaw: {name: 'Milljaw Beetle', aff: 'steel', art: 'milljaw', hp: 34, h: 14, r: .58, cls: 'beetle-foe'},
 gate: {name: 'Gate Beetle', aff: 'steel', art: 'beetle', hp: 72, h: 25, r: .86, armour: true, cls: 'beetle-foe'},
 hound: {name: 'Briar Hound', aff: 'wild', art: 'hound', hp: 28, h: 18, r: .62, cls: 'hound-foe'},
 wolf: {name: 'Thorn Wolf', aff: 'wild', art: 'wolf', hp: 180, h: 37, r: 1.32, cls: 'wolf-foe'}
};
const TELLS = ['plant', 'gnaw', 'lower', 'exposed', 'shell', 'crouch', 'circle', 'knocked', 'stalk', 'brace', 'recover', 'recoil'].map(t => 'tell-' + t);
function startVale(kind, retry = false, practice = false) { gate([...needs.vfight, VKINDS[kind].bg, ...VKINDS[kind].foes.map(k => VFOE[k].art), ...(kind === 'hounds' ? ['horse','houndLow','houndCircle'] : [])], () => startValeNow(kind, retry, practice)) }
function startValeNow(kind, retry, practice) {
 cancelAnimationFrame(raf); held.clear();
 const K = VKINDS[kind], L = level() - 1, multi = K.foes.length > 1;
 const heroes = ['rowan', 'mara'].map(h => { const [hp, atk] = h === 'rowan' ? [56, 11] : [62, 12]; return {id: h, name: HEROES[h].name, hp: hp + 6 * L, max: hp + 6 * L, atk: atk + L, down: 0} });
 const foes = K.foes.map((k, i) => { const F = VFOE[k]; return {k, i, aff: F.aff, name: F.name, short: multi ? ['Left hound', 'Right hound'][i] : F.name, hp: F.hp, max: F.hp, show: F.hp, armour: !!F.armour, plan: null, dazed: 0, crack: 0, exposed: false, shell: false} });
 combat = {vale: true, kind, retry, practice, party: ['rowan', 'mara'], heroes, foes, cd: [0, 0], fast: kind === 'hounds' ? [0, 1] : null, round: 1, actor: -1, step: 'cmd', sel: 0, cover: -1, guards: [], weak: 0, gseq: 0, wseq: 0,
  horse: kind === 'hounds' ? {fear: 1, bolted: false} : null,
  wheel: kind === 'wolf' ? {intercepted: false, brokePounce: false, next: 3, period: 4, shown: !!(state.v.edda || state.v.channel || state.v.den || state.v.sluiceSeen), free: !!state.v.channel} : null};
 if (!practice) { state.scene = 'vbattle'; state.vbKind = kind; save() }
 mode = 'encounter'; busy = false; screen(K.bg, K.label); view.classList.add('battlefield', 'vale-battle', 'vb-' + kind);
 const xs = multi ? [57, 77] : [77];
 foes.forEach((f, i) => { const F = VFOE[f.k]; const el = unit('f' + i, F.art, xs[i], kind === 'wolf' ? 26 : 28, F.h); el.classList.add('foe', F.cls); el.dataset.k = f.k; el.style.setProperty('--fh', F.h + '%'); el.onclick = () => pickFoe(i) });
 if (kind === 'hounds') unit('horse', 'horse', 89, 36, 12).classList.add('horse-unit');
 heroes.forEach((h, i) => unit(i, HEROES[h.id].art, [14, 33][i], 27 + (i % 2) * 2, [35, 37][i]));
 valeSizes();
 newRound();
}
// Enemies keep the same size beside the heroes on every screen: each is a set share of Rowan's height.
function valeSizes() {
 const hero = view.querySelector('#unit-0'); if (!hero) return;
 if (!hero.complete) { hero.addEventListener('load', valeSizes, {once: true}); return }
 const h = hero.offsetHeight;
 view.querySelectorAll('img.unit.foe').forEach(el => el.style.setProperty('--fh', h * VFOE[el.dataset.k].r + 'px'));
 view.querySelector('#unit-horse')?.style.setProperty('--fh', h * 1.02 + 'px');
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
   : {act:'charge', t, dmg:14, tell:'shell', chip:'Rush → '+H[t].name, text:'Shell braced. Guard with '+H[t].name+' to sidestep the rush and expose its flank.'};
 }
 if (c.kind === 'gate') {
  const f = alive[0], step = c.gseq % 3;
  if (step === 0) { const t = up(Math.floor(c.gseq / 3) % 2 ? 0 : 1); f.shell = false; f.exposed = false; f.plan = {act: 'charge', t, dmg: 18, attach: 'down', tell: 'lower', chip: 'Horn charge → ' + H[t].name, text: 'The Gate Beetle lowers its horn towards ' + H[t].name + '. The charge will knock its target flat.'} }
  else if (step === 1) { f.shell = false; f.exposed = true; f.plan = {act: 'none', tell: 'exposed', chip: 'Belly exposed', text: 'The charge carried the beetle over its own feet. Its pale underside is open: hammer blows land +8, sword cuts +4.'} }
  else { f.exposed = false; f.shell = true; const t = up(c.round % 2); f.plan = {act: 'snap', t, dmg: 8, tell: 'shell', chip: 'Shell up · snap → ' + H[t].name, text: 'The Gate Beetle tucks into its shell: hits are halved unless they crack it. It snaps at ' + H[t].name + '.'} }
 }
 if (c.kind === 'hounds') {
  const lunge = (f, t) => f.plan = {act: 'lunge', t, dmg: 13, tell: 'crouch', chip: 'Lunge → ' + H[t].name};
  const circle = f => f.plan = c.horse.bolted ? {act: 'snap', t: up(0), dmg: 6, tell: 'gnaw', chip: 'Snap → ' + H[up(0)].name} : {act: 'horse', tell: 'circle', chip: 'After horse'};
  if (alive.length === 2) { lunge(alive[(c.round + 1) % 2], up(c.round % 2 ? 1 : 0)); circle(alive[c.round % 2]) }
  else if (c.round % 2) lunge(alive[0], up(1)); else circle(alive[0]);
 }
 if (c.kind === 'wolf') {
  const f = alive[0], p2 = f.hp <= f.max / 2, name = i => H[i].name;
  if (p2 && !c.p2) { c.p2 = true; c.wseq = 0 }
  if (c.forceRecover) { c.forceRecover = false; f.exposed = true; f.plan = {act: 'none', tell: 'recover', chip: 'Recovering · open', text: 'The wolf struggles to regain its footing, flank open: every hit deals +6.'} }
  else if (c.round === 1 && state.v.den) { f.exposed = true; f.plan = {act: 'none', tell: 'recover', chip: 'Caught unaware', text: 'You came from the orchard side, downwind. The wolf is still turned towards its den: it is open, and every hit deals +6.'} }
  else {
   const seq = p2 ? ['brace', 'brace', 'recover'] : ['stalk', 'brace', 'recover'], s = seq[c.wseq % seq.length]; c.wseq++;
   f.exposed = s === 'recover';
   if (s === 'stalk') { const t = up(c.round % 2 ? 1 : 0); f.plan = {act: 'claw', t, dmg: 12, tell: 'stalk', chip: 'Stalking → ' + name(t), text: 'The Thorn Wolf stalks low along the boards, eyes on ' + name(t) + '. A raking claw is coming; a leap will follow.'} }
   else if (s === 'brace') { const t = up((c.pounces = (c.pounces || 0) + 1) % 2 ? 1 : 0); f.plan = {act: 'pounce', t, dmg: p2 ? 30 : 26, attach: 'pinned', tell: 'brace', chip: 'POUNCE → ' + name(t), text: (p2 ? 'Thorns raised, the wolf no longer waits between leaps. ' : '') + 'It plants its back feet and braces, haunches trembling, fixed on ' + name(t) + '. It will pounce this turn.'} }
   else f.plan = {act: 'none', tell: 'recover', chip: 'Recovering · open', text: 'The wolf lands heavily and shakes itself, flank open: every hit deals +6.'};
  }
 }
}
function vTip(c) {
 const a = c.actor, H = c.heroes[a], f = c.foes.find(x => x.hp > 0), p = f?.plan, other = c.heroes[1 - a];
 const coverable = a === 0 && other?.hp > 0 && !c.cd[a];
 if (c.kind === 'milljaw') {
  if (p.act === 'charge' && p.t === 1 && coverable) return 'Rowan’s Cover can take the charge for Mara.';
  if (p.act === 'charge' && p.t === a) return 'Guard halves the charge.';
  return c.cd[a] ? 'Guard recharges the skill faster.' : '';
 }
 if (c.kind === 'gate') {
  if (p.act === 'charge' && p.t === 1 && coverable) return 'Cover takes the charge for Mara' + (hasSkill('rowan', 'Brace') ? ', and Brace keeps Rowan on his feet.' : '. Whoever takes it is knocked flat.');
  if (p.act === 'charge' && p.t === a) return 'Guard halves it, but ' + H.name + ' will still be knocked flat.';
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
function newRound() { const c = combat; vPlans(c); if (c.kind === 'hounds') c.acted = new Set(); c.actor = -1; busy = true; valeAdvance(c) }
async function valeAdvance(c) {
 let n = c.acted ? 0 : c.actor + 1;
 while (n < c.heroes.length) {
  if (c.acted?.has(n)) { n++; continue }
  const h = c.heroes[n];
  if (h.hp > 0 && h.down) { h.down = 0; valeStats(c); controls('Knocked down', h.name, h.name + ' is still getting up and loses this turn.', [], HEROES[h.id].face); skipHint(); await hold(1500); n++; continue }
  if (h.hp > 0) break; n++;
 }
 if (combat !== c || mode !== 'encounter') return; // the battle ended or was replaced while waiting
 if (n < c.heroes.length) { c.actor = n; busy = false; c.step = 'cmd'; renderVale(); return }
 await vEnemies(c);
}
function renderVale() {
 const c = combat, H = c.heroes[c.actor], face = HEROES[H.id].face; valeStats(c); valeMarks(c); setTimeout(() => { if (combat === c && !busy) valeMarks(c) }, 120); setTimeout(() => { if (combat === c && !busy) valeMarks(c) }, 600);
 if (c.step === 'target') return renderTarget();
 const plans = c.kind === 'hounds' ? c.foes.filter(f => f.hp > 0).map(f => f.short + ': ' + f.plan.chip + '.').join(' ') : c.foes.filter(f => f.hp > 0).map(f => f.plan?.text || (c.kind === 'hounds' ? houndLine(f) : '')).join(' ');
 const tip = tipOnce(c, c.horse && !c.horse.bolted && c.foes.some(f => f.hp && f.plan.act === 'horse') ? 'One more snap and she bolts. Mara can knock the hound away.' : vTip(c));
 let body = plans + (tip ? ' <b class="tip">' + tip + '</b>' : ''), buttons;
 const desc = H.id === 'rowan' ? 'take Mara’s next hit at ' + (hasSkill('rowan', 'Bulwark') ? 'a quarter' : 'half') + ' damage' + (hasSkill('rowan', 'Brace') ? ', blocking knock-downs,' : '') + ' then strike back for ' + (hasSkill('rowan', 'Riposte') ? 14 : 8) + '.'
  : '18 damage and cracks a shell' + (hasSkill('mara', 'Split Shell') ? '; +6 to armoured beetles' : '') + (hasSkill('mara', 'Ringing Blow') ? '; dazes (next attack −6) and knocks the next hound too' : '') + '.';
 const cd = c.cd[c.actor];
 if (c.step === 'skill' || !matchMedia('(orientation: portrait)').matches) body += skillLine(H.id === 'rowan' ? 'Cover' : 'Hammerfall', desc + (cd ? ' Ready in ' + cd + '.' : ''), c.step === 'skill');
 if (c.step === 'skill') {
  buttons = H.id === 'rowan' ? [['Cover', () => vAct('cover')], ['Back', () => { c.step = 'cmd'; renderVale() }]] : [['Hammerfall', () => vChoose('skill')], ['Back', () => { c.step = 'cmd'; renderVale() }]];
 } else {
  const canSkill = !cd && (H.id === 'mara' || c.heroes[1].hp > 0);
  const lone = c.foes.filter(f => f.hp > 0); const one = lone.length === 1 ? lone[0] : null;
  if (one) body += '<span class="skill-desc preview">Attack · ' + vPreview(c, H, false, one) + '</span>';
  buttons = [...(c.practice ? [['End drill',()=>endPractice(c)]] : []), ['Attack', () => vChoose('attack')], ...(canSkill ? [['Skill', () => { c.step = 'skill'; renderVale() }]] : H.id === 'rowan' && c.heroes[1].hp <= 0 ? [] : [['Skill ⟳' + cd, null]]), ['Guard', () => vAct('guard')], ...(c.kind === 'wolf' && strain(c) ? [[c.wheel.free ? 'Kick sluice · free' : 'Kick the sluice', () => vAct('sluice')]] : [])];
 }
 valeOrder(c);
 controls('Round ' + c.round, H.name + '’s turn', body, buttons, face);
}
const houndLine = f => f.plan.act === 'lunge' ? 'The ' + f.short.toLowerCase() + ' crouches to lunge at ' + combat.heroes[f.plan.t].name + '.' : f.plan.act === 'horse' ? 'The ' + f.short.toLowerCase() + ' circles the cart horse, snapping at her legs.' : 'The ' + f.short.toLowerCase() + ' snaps at ' + combat.heroes[f.plan.t].name + '.';
function vChoose(cmd) {
 const c = combat, alive = c.foes.filter(f => f.hp > 0);
 if (alive.length === 1) return vAct(cmd, alive[0].i);
 c.pending = cmd; c.step = 'target';
 if (c.foes[c.sel]?.hp <= 0) c.sel = alive[0].i;
 renderTarget();
}
function houndPreview(c, f) {
 const hero = c.heroes[c.actor], hammer = hero.id === 'mara', heavy = c.pending === 'skill';
 let damage = heavy ? 18 : hero.atk;
 if (heavy && c.cover === 0) damage += 4;
 if (!hammer && f.flankRound === c.round) damage += 6;
 if (f.crack) damage += 3;
 if (c.weak) damage += 5;
 if (damage >= f.hp) return 'Will defeat';
 if (hammer && ['horse','lunge'].includes(f.plan.act)) return 'Will snap at Mara';
 if (!hammer && f.flankRound === c.round) return 'Flank cut +6';
 return f.plan.chip;
}
function renderTarget() {
 const c = combat, H = c.heroes[c.actor], f = c.foes[c.sel], hammer = H.id === 'mara';
 valeStats(c); valeMarks(c);
 const what = f.plan.act === 'horse' ? 'circling the horse' : f.plan.act === 'lunge' ? 'about to lunge at ' + c.heroes[f.plan.t].name : f.plan.chip.toLowerCase();
 const effect = c.kind === 'hounds' ? 'Forecast: ' + houndPreview(c,f) + '.' : '';
 controls('Choose a target', H.name + ' · ' + (c.pending === 'skill' ? 'Hammerfall' : 'Attack'), '<b class="pick">▶ ' + f.short + '</b> · ' + f.hp + ' HP · ' + what + '. ' + effect + ' <span class="skill-desc">' + (c.pending === 'skill' ? 'Hammerfall' : 'Attack') + ': ' + vPreview(c, H, c.pending === 'skill', f) + '. Tap an enemy, or use ◀ ▶, then Confirm.</span>',
  [['◀ Prev', () => cycleFoe(-1)], ['Confirm', () => vAct(c.pending, c.sel)], ['Next ▶', () => cycleFoe(1)], ['Back', () => { c.step = c.pending === 'skill' ? 'skill' : 'cmd'; renderVale() }]], HEROES[H.id].face);
 panel.querySelectorAll('button')[1]?.focus({preventScroll: true});
}
function cycleFoe(d) { const c = combat, n = c.foes.length; for (let k = 1; k <= n; k++) { const i = (c.sel + d * k + n * 2) % n; if (c.foes[i].hp > 0) { c.sel = i; break } } renderTarget() }
function pickFoe(i) { const c = combat; if (!c?.vale || mode !== 'encounter' || busy || c.step !== 'target' || c.foes[i].hp <= 0) return; if (c.sel === i) return vAct(c.pending, i); c.sel = i; renderTarget() }
document.addEventListener('keydown', e => {
 if (mode !== 'encounter' || !combat?.vale || busy || combat.step !== 'target') return;
 if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); cycleFoe(-1) }
 if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); cycleFoe(1) }
 if (e.key === 'Escape') { e.preventDefault(); combat.step = 'cmd'; renderVale() }
});
function knock(c, f, lines) {
 if (f.hp <= 0 || !f.plan || !['lunge', 'horse'].includes(f.plan.act)) return;
 f.flankRound = c.round;
 const was = f.plan.act; f.plan = {act: 'snap', t: 1, dmg: 4, tell: 'knocked', chip: 'Knocked off line · snap → Mara'};
 lines.push(was === 'horse' ? 'The blow knocks the ' + f.short.toLowerCase() + ' away from the horse. It turns on Mara instead.' : 'The blow knocks the ' + f.short.toLowerCase() + ' off its lunge. It can only snap at Mara now.');
}
// Damage a hero would deal to a foe right now: used for the hit itself and for the preview.
function vDamage(c, H, skill, foe) {
 const hammer = H.id === 'mara', bonus = []; let dmg = skill ? 18 : H.atk;
 if (skill && hammer && foe.armour && hasSkill('mara', 'Split Shell')) { dmg += 6; bonus.push('Split Shell +6') }
 if (!hammer && foe.flankRound === c.round) { dmg += 6; bonus.push('flank cut +6') }
 if (hammer && skill && c.cover === 0) { dmg += 4; bonus.push('covered wind-up +4') }
 if (c.weak) { dmg += 5; bonus.push('off balance +5') }
 if (foe.crack) { dmg += 3; bonus.push('cracked +3') }
 if (foe.exposed) { const e = c.kind === 'gate' ? (hammer ? 8 : 4) : 6; dmg += e; bonus.push((c.kind === 'gate' ? 'underside' : 'open') + ' +' + e) }
 const breaks = !!foe.shell && c.kind !== 'patrol' && hammer && (skill || hasSkill('mara', 'Split Shell'));
 if (foe.shell && !breaks) dmg = Math.ceil(dmg / 2);
 const note = affNote(AFF[H.id], foe.aff); if (note) bonus.push(note);
 return {dmg: affDmg(dmg, AFF[H.id], foe.aff), bonus, breaks};
}
const vPreview = (c, H, skill, foe) => { const v = vDamage(c, H, skill, foe), d = v.dmg, n = affNote(AFF[H.id], foe.aff); return d + ' dmg' + (n ? ' (' + n + ')' : '') + ' · ' + foe.short.replace(/^(Left|Right) /, '') + ' ' + foe.hp + ' → ' + Math.max(0, foe.hp - d) + ' HP' };
function valeOrder(c) {
 orderStrip([...c.heroes.map((h, i) => heroChip(i, h.id, h.name)).filter(e => e.i >= c.actor && c.heroes[e.i].hp > 0),
  ...c.foes.filter(f => f.hp > 0).map(f => ({name: AFFI[f.aff] + ' ' + f.short, foe: 1, note: f.plan?.chip || (c.kind === 'hounds' ? (f.plan?.act === 'horse' ? 'Horse' : f.plan?.act === 'lunge' ? 'Lunge → ' + c.heroes[f.plan.t].name : 'Snap → ' + c.heroes[f.plan?.t]?.name) : '')}))]);
}
async function vAct(cmd, ti = null) {
 const c = combat; if (busy || mode !== 'encounter') return; busy = true;
 const a = c.actor, H = c.heroes[a], face = HEROES[H.id].face, lines = []; c.step = 'cmd';
 view.querySelectorAll('.cursor').forEach(e => e.remove()); view.querySelectorAll('.foe').forEach(e => e.classList.remove('targeted', 'dim'));
 let foe = null, dmg = 0, free = false, shellNote = '';
 if (cmd === 'guard') { c.guards[a] = true; animateUnit(a, 'brace'); spark(a, '#9ce8ff', 'ward'); sfx('ward'); lines.push(H.name + ' guards: the next hit on ' + (H.id === 'mara' ? 'her' : 'him') + ' is halved, and ' + (H.id === 'mara' ? 'her' : 'his') + ' skill recharges faster.') }
 else if (cmd === 'cover') { c.cover = a; c.guards[a] = true; animateUnit(a, 'brace'); spark(a, '#ffd25e', 'ward'); sfx('ward'); lines.push('Rowan steps up beside Mara, sword raised. He will take the next hit meant for her.') }
 else if (cmd === 'sluice') { if (c.wheel.free) { c.wheel.free = false; free = true } controls('Action', H.name, H.name + ' kicks the sluice lever…', [], face); animateUnit(a, 'lunge'); await pause(350); vSlip(c, H.name + ' kicks the sluice. ', lines); c.wheel.next = c.round + c.wheel.period; if (free) lines.push('That cost no turn: ' + H.name + ' can still act.') }
 else {
  foe = c.foes[ti ?? c.foes.findIndex(f => f.hp > 0)];
  const skill = cmd === 'skill', hammer = H.id === 'mara', bonus = [];
   const hit = vDamage(c, H, skill, foe); dmg = hit.dmg; bonus.push(...hit.bonus);
   if (!hammer && foe.flankRound === c.round) foe.flankRound = 0;
   if (c.weak) c.weak = 0;
   if (foe.shell) { if (hit.breaks) { foe.shell = false; shellNote = ' The shell cracks open!' } else shellNote = ' The shell turns half of it.' }
  foe.hp = Math.max(0, foe.hp - dmg);
  lines.push(H.name + (skill ? ' brings down Hammerfall' : ' attacks') + ': ' + dmg + ' damage to the ' + foe.short.replace(/^(Left|Right)/, m => m.toLowerCase()) + (bonus.length ? ' (' + bonus.join(', ') + ')' : '') + '.' + shellNote);
  if (c.kind === 'hounds' && hammer) { knock(c, foe, lines); if (skill && hasSkill('mara', 'Ringing Blow')) { const o = c.foes.find(x => x !== foe && x.hp > 0); if (o) knock(c, o, lines) } }
  if (skill && hammer && hasSkill('mara', 'Ringing Blow') && foe.hp > 0) { foe.dazed = hasSkill('mara', 'Aftershock') ? 2 : 1; lines.push('It is dazed: its next attack' + (foe.dazed > 1 ? 's deal' : ' deals') + ' 6 less.') }
  if (skill && hammer && hasSkill('mara', 'Deep Crack') && foe.hp > 0 && !foe.crack) { foe.crack = 1; lines.push('Deep Crack: everyone now deals +3 to it.') }
  if (foe.hp <= 0) lines.push('The ' + foe.short.toLowerCase() + ' is beaten.');
 }
 const msg = lines.join(' ');
 if (foe) {
  controls('Action', H.name, H.name + (cmd === 'skill' ? ' raises her hammer.' : ' moves to strike.'), [], face);
  await weaponSwing(a, 'f' + foe.i, H.id === 'mara' ? 'smash' : 'slash', H.id === 'mara', () => {
   if (lines[0].includes('flank cut')) spark('f' + foe.i, '#9ff5f4', 'slash');
   if (lines[0].includes('covered wind-up')) spark(a, '#ffdc89', 'ward');
   numberAt('f' + foe.i, '−' + dmg); foe.show = foe.hp; valeStats(c);
   controls('Action', H.name, msg, [], face);
   if (shellNote.includes('cracks')) { spark('f' + foe.i, '#8deaff', 'smash'); foe.plan.tell = 'gnaw'; foe.plan.chip = 'Snap → ' + c.heroes[foe.plan.t].name; foe.plan.text = 'Its shell is broken. It can still snap.'; valeMarks(c) }
  }, cmd === 'skill' && H.id === 'mara');
  if (foe.hp <= 0) foeDown(foe.i);
 } else { controls('Action', H.name, msg, [], face); await pause(300) }
 valeStats(c); valeMarks(c); skipHint();
 await hold(clamp(700 + msg.length * 15, 1100, 2600));
 if (c.foes.every(f => f.hp <= 0)) return valeVictory(c);
 if (free) { busy = false; renderVale(); return }
 turnDone(c, a, cmd);
 c.acted?.add(a);
 valeAdvance(c);
}
// The mill wheel slips: a braced wolf recoils and loses its pounce.
function vSlip(c, lead, lines) {
 const f = c.foes[0]; c.wheel.shown = true; sfx('smash'); wheelJolt();
 if (f.hp > 0 && f.plan?.act === 'pounce') {
  if (lead) c.wheel.brokePounce = true;
  f.plan = {act: 'none', tell: 'recoil', chip: 'Recoiling · open', text: 'The wolf recoils from the jumping boards, flank open: every hit deals +6.'}; f.exposed = true; c.forceRecover = true; c.wseq = 0;
  lines.push(lead + 'The wheel slips with a bang and the boards jump. The braced wolf recoils: its pounce is lost, and it stays open (+6) into next round.');
 } else lines.push(lead + 'The wheel slips with a bang. The wolf flinches and glares at the boards, but it wasn’t braced, so nothing changes.');
}
function wheelJolt() {
 view.animate([{transform: 'translateY(0)'}, {transform: 'translateY(4px)'}, {transform: 'translateY(-2px)'}, {transform: 'none'}], {duration: 320});
 const b = document.createElement('div'); b.className = 'bang'; b.textContent = 'CLANK!'; view.append(b); setTimeout(() => b.remove(), 1100);
}
async function valeEnemyStrike(id, target, action, onContact, miss = false) {
 const el = document.getElementById('unit-' + id), a = centre(id), b = centre(target);
 const direction = Math.sign(b.x - a.x), distance = Math.max(0, Math.abs(b.x-a.x) - el.offsetWidth * .32);
 const dx = direction * distance, dy = b.y - a.y;
 const leap = action === 'pounce' || action === 'lunge', charge = action === 'charge';
 const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration = quiet ? 120 : leap ? 720 : charge ? 610 : 390;
 const arc = leap ? Math.min(75, view.clientHeight * (action === 'pounce' ? .14 : .07)) : 0;
 const pose = (x,y,sx,sy) => 'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')';
 const travel = el.animate(quiet ? [{opacity:.8},{opacity:1}] : [
  {transform:'none'}, {offset:.22,transform:pose(-direction*6,4,1.07,leap ? .8 : .94)},
  {offset:.48,transform:pose(dx*.55,dy*.55-arc,1.06,1)},
  {offset:.65,transform:pose(dx,dy+(miss?16:0),1.09,leap ? .87 : 1)},
  {offset:.76,transform:pose(dx*.96,dy,1,1)}, {transform:'none'}
 ], {duration,easing:'linear'});
 await pause(duration*.65);
 if (!miss) { onContact?.(); spark(target, charge?'#edb875':'#ffc4aa','claw'); sfx('claw'); motion(target,[{filter:'brightness(1.65)',transform:'translateX('+direction*5+'px)'},{transform:'none'}],180) }
 else numberAt(target,'Miss');
 await travel.finished.catch(()=>{});
}
async function vEnemies(c) {
 const lines = []; busy = true;
 for (const f of c.foes) {
  if (f.hp <= 0 || !f.plan) continue;
  const p = f.plan, id = 'f' + f.i;
  if (p.act === 'none') { lines.push(c.kind === 'patrol' ? 'The patrol beetle pulls its horn free.' : p.tell === 'exposed' ? 'The Gate Beetle scrabbles to right itself.' : p.tell === 'recoil' ? '' : 'The wolf gathers itself.'); continue }
  if (p.act === 'horse') {
   c.horse.fear++; await valeEnemyStrike(id, 'horse', 'snap');
   if (c.horse.fear >= 2) { c.horse.bolted = true; lines.push('The ' + f.short.toLowerCase() + ' snaps at the cart horse’s heels. She rears, tears free of the briars and bolts for the road.'); const h = document.getElementById('unit-horse'); h?.animate([{transform: 'none', opacity: 1}, {transform: 'translateX(40%)', opacity: 0}], {duration: 900, fill: 'forwards'}) }
   else lines.push('The ' + f.short.toLowerCase() + ' darts at the cart horse. She screams and strains at the briars: frightened. Once more and she will bolt.');
   valeStats(c); continue;
  }
  let t = p.t; if (!(c.heroes[t]?.hp > 0)) t = c.heroes.findIndex(h => h.hp > 0); if (t < 0) break;
  const intercept = c.cover >= 0 && c.cover !== t && c.heroes[c.cover].hp > 0, who = intercept ? c.cover : t, Hh = c.heroes[who];
  let d = p.dmg, extra = '';
  if (f.dazed) { d = Math.max(0, d - 6); f.dazed--; extra = ' (dazed, −6)' }
  if (intercept) { if (c.wheel) c.wheel.intercepted = true; c.cover = -1; await motion(who, [{transform: 'none'}, {transform: 'translateX(75%)'}, {transform: 'translateX(55%)'}], 220); spark(who, '#ffd25e', 'ward') }
  if ((c.kind === 'patrol' || (c.kind === 'wolf' && p.act === 'pounce')) && !intercept && c.guards[t]) {
   f.missed = true;
   if (c.kind === 'wolf') c.forceRecover = true;
   await valeEnemyStrike(id, who, p.act, null, true);
   lines.push(Hh.name + (c.kind === 'wolf' ? ' sidesteps. The wolf skids on the boards, flank exposed.' : ' sidesteps. The beetle buries its horn in the bank.'));
   continue;
  }
  if (intercept) d = Math.ceil(d / (hasSkill('rowan', 'Bulwark') ? 4 : 2)); else if (c.guards[who]) d = Math.ceil(d / 2);
  await valeEnemyStrike(id, who, p.act, () => { Hh.hp = Math.max(0, Hh.hp - d); numberAt(who, '−' + d); valeStats(c) });
  let after = '';
  if (p.attach && Hh.hp > 0) { if (intercept && hasSkill('rowan', 'Brace')) after = ' Brace: he keeps his feet.'; else { Hh.down = 1; after = ' ' + Hh.name + ' is ' + (p.attach === 'pinned' ? 'pinned' : 'knocked flat') + ' and loses the next turn.' } }
  const verb = {charge: 'charges', snap: 'snaps', lunge: 'lunges', claw: 'rakes', pounce: 'pounces'}[p.act] || 'strikes';
  lines.push(intercept ? 'The ' + f.short.toLowerCase().replace('milljaw beetle', 'Milljaw').replace('gate beetle', 'Gate Beetle').replace('thorn wolf', 'wolf') + ' ' + verb + ' at Mara. Rowan steps in and takes ' + d + extra + '.' + after : 'The ' + f.short.toLowerCase().replace('thorn wolf', 'wolf') + ' ' + verb + ': ' + Hh.name + ' takes ' + d + extra + (c.guards[who] ? ' (guarded)' : '') + '.' + after);
  if (!Hh.hp) { const el = document.getElementById('unit-' + who); if (el) el.style.opacity = '.32'; lines.push(Hh.name + ' falls.') }
  if (intercept && Hh.hp > 0 && Hh.down) lines.push('Flat on the boards, Rowan can’t strike back.');
  if (intercept && Hh.hp > 0 && !Hh.down) {
   await pause(220); const r = hasSkill('rowan', 'Riposte') ? 14 : 8; await weaponSwing(who, id, 'slash', false, () => { f.hp = Math.max(0, f.hp - r); f.show = f.hp; numberAt(id, '−' + r); valeStats(c) });
   lines.push((r > 8 ? 'Riposte! ' : '') + 'Rowan strikes back for ' + r + '.');
   if (hasSkill('rowan', 'Rebuke') && f.hp > 0) { c.weak = 5; lines.push('Rebuke: it is off balance, so the next hit deals +5.') }
   if (f.hp <= 0) foeDown(f.i);
  }
  valeStats(c);
 }
 // The wheel's own slip comes after the wolf has moved: only a kick in time throws off a pounce.
 if (c.wheel && c.round >= c.wheel.next) { c.wheel.next = c.round + c.wheel.period; c.wheel.shown = true; sfx('smash'); wheelJolt(); lines.push('Then the wheel slips by itself with a bang, too late to matter.') }
 const response = lines.filter(Boolean).join(' ') || 'Nothing reaches the party this turn.';
 valeStats(c); const log = window.__log ??= []; log.push('E' + c.round + ': ' + response); if (log.length > 30) log.shift(); controls('Enemy turn', c.foes.length > 1 ? 'Briar Hounds' : c.foes[0].name, response, []); skipHint();
 await hold(clamp(900 + response.length * 17, 1600, 3200)); busy = false;
 if (c.foes.every(f => f.hp <= 0)) return valeVictory(c);
 if (c.heroes.every(h => h.hp <= 0)) return valeDefeat(c);
 c.round++; c.guards = []; c.cover = -1; if (c.kind === 'gate') c.gseq++;
 c.foes.forEach(f => { if (c.kind !== 'gate') f.exposed = false });
 newRound();
}
function foeDown(i) { const el = document.getElementById('unit-f' + i); el?.animate([{opacity: 1}, {opacity: 0, transform: 'translateX(25%)'}], {duration: 700, fill: 'forwards'}); el?.classList.remove(...TELLS) }
function valeStats(c) {
 const tag = (t, k = '') => '<em class="tag ' + k + '">' + t + '</em>', last = c.lastShown || {hp: c.heroes.map(h => h.hp), foe: c.foes.map(f => f.show)};
 stats.className = 'stats';
 stats.innerHTML = c.heroes.map((h, i) => '<span' + (h.hp < last.hp[i] ? ' class="dropped"' : '') + '>' + h.name + ' <meter max="' + h.max + '" value="' + h.hp + '"></meter> ' + h.hp + ' HP · ' + cdText(c.cd[i]) + (c.cover === i ? tag('Cover') : c.guards[i] ? tag('Guard') : '') + (h.down ? tag('Down', 'bleed') : '') + '</span>').join('')
  + c.foes.map((f, i) => '<span' + (f.show < last.foe[i] ? ' class="dropped"' : '') + (f.hp <= 0 ? ' style="opacity:.55"' : '') + '>' + AFFI[f.aff] + ' ' + f.short + ' ' + f.show + ' HP' + (f.hp > 0 ? (f.shell ? tag('Shell', 'shield') : '') + (f.exposed ? tag('Open', 'foe') : '') + (f.dazed ? tag('Dazed', 'ring') : '') + (f.crack ? tag('Cracked', 'foe') : '') : tag('Beaten')) + '</span>').join('')
  + (c.horse ? '<span>Horse ' + tag(c.horse.bolted ? 'Bolted' : c.horse.fear ? 'Frightened' : 'Calm', c.horse.bolted || c.horse.fear ? 'bleed' : 'prep') + '</span>' : '')
  + (c.wheel?.shown ? '<span>⚙ Wheel ' + tag(c.wheel.next - c.round <= 0 ? 'slips late this turn · kick first' : c.wheel.next - c.round === 1 ? 'straining · kick to slip' : 'slips in ' + (c.wheel.next - c.round), 'ring') + '</span>' : '');
 if (c.acted && !busy && c.step === 'cmd') {
  c.heroes.forEach((hero, i) => {
   if (hero.hp <= 0 || c.acted.has(i) || i === c.actor) return;
   const tile = stats.children[i], button = document.createElement('button');
   button.className = 'choose-hero'; button.textContent = 'Use ' + hero.name;
   button.onclick = () => { if (combat !== c || busy || mode !== 'encounter' || c.acted.has(i)) return; c.actor = i; renderVale() };
   tile.append(button);
  });
 }
 c.lastShown = {hp: c.heroes.map(h => h.hp), foe: c.foes.map(f => f.show)};
 c.heroes.forEach((h, i) => { const el = document.getElementById('unit-' + i); if (el) { el.classList.toggle('guarding', !!c.guards[i] && h.hp > 0 && c.cover !== i); el.classList.toggle('covering', c.cover === i && h.hp > 0); el.classList.toggle('downed', !!h.down) } });
}
// Intent labels above enemies, a mark over each threatened ally, and the target cursor.
function valeMarks(c) {
 if (!c?.vale) return;
 view.querySelectorAll('.intent,.threat,.cursor').forEach(e => e.remove());
 const box = view.getBoundingClientRect(), stack = {};
 const placed = [];
 const above = (el, cls, text) => {
  const r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = cls; d.textContent = text; const k = el.id; stack[k] = (stack[k] || 0) + 1;
  d.style.left = (r.left + r.width / 2 - box.left) + 'px'; const inset = c.kind === 'hounds' && el.classList.contains('foe') ? r.height * .36 : 0; let top = r.top + inset - box.top - (stack[k] - 1) * 26; d.style.top = top + 'px'; view.append(d);
  // Labels that would overlap another label step up above it.
  for (let n = 0; n < 4; n++) {
   const q = d.getBoundingClientRect(), hit = placed.find(p => q.left < p.right && q.right > p.left && q.top < p.bottom && q.bottom > p.top);
   if (!hit) break; top -= q.bottom - hit.top + 3; d.style.top = top + 'px';
  }
  placed.push(d.getBoundingClientRect()); return d;
 };
 c.foes.forEach(f => {
  const el = document.getElementById('unit-f' + f.i); if (!el) return; el.classList.remove(...TELLS);
  el.classList.toggle('targeted', c.step === 'target' && c.sel === f.i && !busy); el.classList.toggle('dim', c.step === 'target' && c.sel !== f.i && !busy);
  if (f.hp <= 0 || !f.plan) return;
  el.classList.add('tell-' + f.plan.tell);
  if (f.k === 'hound'){
   const pose=f.plan.act==='horse'?'houndCircle':f.plan.act==='lunge'?'houndLow':'hound';
   if(el.getAttribute('src')!==art[pose])el.src=art[pose];
  }
  const p = f.plan, danger = ['charge', 'pounce', 'lunge'].includes(p.act);
  const chip = c.kind === 'hounds' && matchMedia('(orientation: portrait)').matches ? ({horse: 'After horse', lunge: 'Lunge', snap: p.tell === 'knocked' ? 'Snap → Mara' : 'Snap'}[p.act] || p.chip) : p.chip;
  let forecast = chip;
  if (c.kind === 'hounds' && c.step === 'target' && c.sel === f.i && !busy) {
   forecast = houndPreview(c,f);
  } else if (f.flankRound === c.round && c.actor === 0) forecast = 'Snap · flank open';
  above(el, 'intent' + (danger ? ' danger' : p.act === 'none' ? ' open' : ''), (danger ? '⚠ ' : p.act === 'none' ? '◇ ' : '') + forecast).title = p.chip;
  if (c.step === 'target' && c.sel === f.i && !busy) {
   const r = el.getBoundingClientRect(), ring = document.createElement('i');
   ring.className = 'cursor target-ring'; ring.setAttribute('aria-hidden','true');
   ring.style.cssText = 'transform:none;left:'+(r.left+r.width/2-box.left)+'px;top:'+(r.bottom-box.top-2)+'px;width:'+r.width*.74+'px';
   view.append(ring);
  }
  const tgt = p.act !== 'none' && p.t != null ? document.getElementById('unit-' + p.t) : null;
  if (tgt && !(p.act === 'horse' && c.horse?.bolted)) above(tgt, 'threat' + (danger ? '' : ' light'), danger ? '!' : '·');
 });
}
addEventListener('resize', () => { if (mode === 'encounter' && combat?.vale) { valeSizes(); valeMarks(combat) } });
const AFTER = {
 milljaw: () => [{text: 'The Milljaw scuttles off into the wheat, leaving the trace chewed half through. The road east is clear.'}, {...MARA, text: 'It turned to me before it charged. You saw the scrape before I did.'}, {...ROWAN, text: 'Couriers watch for dogs and beetles. Mostly dogs.'}],
 patrol: () => [{text: 'The Milljaw tumbles off the towpath into the reeds and doesn’t come back. The path to the mill pond is clear.'}],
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
 busy=false; mode='camp';stats.replaceChildren();
 controls('Practice', 'Gate Beetle drill', 'Try Brace to stay standing through a charge, or Riposte to strengthen the counter.', [['Try again',()=>startVale('gate',false,true)],['Return to camp',()=>openField(state.position.area,null,'',()=>valeCamp())]]);
}
async function valeVictory(c) {
 if (c.practice) return endPractice(c);
 busy = false; tipsLearned(c); mode = 'victory'; stats.replaceChildren(); sfx('win'); view.querySelectorAll('.intent,.threat,.cursor').forEach(e => e.remove());
 const K = VKINDS[c.kind]; state.v[K.flag] = 1; if (c.kind === 'hounds') state.v.horse = c.horse.bolted ? 'bolted' : 'saved';
 const [area, x, y] = K.back; state.position = {area, x, y}; state.scene = area; save();
 controls('Victory', {milljaw: 'The road is clear', patrol: 'The towpath is clear', gate: 'The walkway is open', hounds: 'The hounds scatter', wolf: 'The wolf retreats'}[c.kind], '', []);
 const startXP = state.xp, startLevel = level();
 award(c.kind, K.xp[0], K.xp[1], false);
 if (c.kind === 'hounds' && !c.horse.bolted) award('horse', 30, 'Saved the cart horse', false);
 const earned = state.xp - startXP, gainedLevel = level() > startLevel;
 await pause(1300);
 openField(area, null, '', () => say(AFTER[c.kind](c), () => {
  backToField();
  if (earned) toast('+' + earned + ' XP · ' + (c.horse && !c.horse.bolted ? 'Hounds driven off · Horse saved' : K.xp[1]));
  if (gainedLevel) levelUp(level());
 }));
}
function valeDefeat(c) {
 if (c.practice) return endPractice(c);
 mode = 'defeat'; view.querySelectorAll('.intent,.threat,.cursor').forEach(e => e.remove());
 const [area, x, y] = VKINDS[c.kind].back;
 controls('Party defeated', 'Regroup', 'The party is restored to full health. Try again, or step back and think about what the enemy showed you before each attack.', [['Retry battle', () => startVale(c.kind, true)], ['Step back', () => go(area, x - 8, y, 'You fall back to catch your breath.')]]);
}

// ───────── Start ─────────
migrateSave(); save(); updateSkillBadge();
panel.innerHTML = '<p>Loading…</p>';
title();
{
 const queue = [...new Set([...needs.village, ...needs.cartroad, ...needs.vfight, ...needs.riverside, ...needs.pond, ...needs.mill, ...needs.tollhouse, 'road', ...needs.sky, ...needs.bronze, ...Object.keys(art)])];
 let next = 0; const worker = () => next < queue.length && load(queue[next++]).then(worker);
 load(titleArt()).then(() => { for (let i = 0; i < 3; i++) worker() });
}

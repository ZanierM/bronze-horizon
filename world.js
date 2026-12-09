// The world map and the rumours that fill it in.
// Places appear on the map in three states: visited (named, in colour), heard of (named, in ink, with the
// rumour that named them) and uncharted (faint land with no name). Nothing past the regions a rumour has
// named is ever labelled, so the map shows how big the world is without giving its story away.
// Loaded before saltmere.js; everything here reads state lazily.

const PLACES = {
 vale:      {name: 'Vale of Aster',     x: 225, y: 300, note: 'Home. The mill turns again and Aster has its flour.'},
 gate:      {name: 'East Gate',         x: 335, y: 228, small: true, note: 'Where the sky road meets the First Bell.'},
 grain:     {name: 'Grain Road',        x: 425, y: 318, small: true, note: 'Harrow’s toll gate stands open now.'},
 saltmere:  {name: 'Saltmere Coast',    x: 565, y: 432, note: 'White cliffs, salt flats and a harbour Voss tried to keep.'},
 drowned:   {name: 'The Drowned Station', x: 680, y: 545, note: 'A sunken bronze roof in the bay. Wren’s marks point there.'},
 glasswind: {name: 'Glasswind Steppe',  x: 640, y: 165, note: ''},
 frostbell: {name: 'Frostbell Peaks',   x: 365, y: 92,  note: ''},
 concord:   {name: 'Concord',           x: 800, y: 315, note: ''},
 cinder:    {name: 'Cinder Marches',    x: 905, y: 150, note: ''},
 mirewood:  {name: 'The Mirewood',      x: 165, y: 495, note: ''}
};
// The old bronze roads that join the regions. Drawn faint everywhere: the network is older than any map.
const ROADS = [['vale','gate'],['gate','grain'],['grain','saltmere'],['grain','concord'],['gate','frostbell'],['gate','glasswind'],['glasswind','cinder'],['concord','cinder'],['vale','mirewood'],['saltmere','concord']];
// Who told you about each place, and what they said. Heard once, kept for good.
const RUMOURS = {
 glasswind: {from: 'Nessa', text: 'Kite-traders from the Glasswind Steppe came down for salt every autumn. Last spring their kites hung dead still, and they walked home.'},
 mirewood:  {from: 'Ossin', text: 'A herb-seller from the Mirewood came through in the spring. She couldn’t say a word. She wrote that half her village had lost their voices.'},
 cinder:    {from: 'Mara',  text: 'They stamp everything like that in the Cinder Marches. Forge country, out east. Bronze doesn’t leave there unless somebody is paying for a great deal of it.'},
 concord:   {from: 'The innkeeper', text: 'The convoys all go east to Concord. People who go there for work write home that they’re well fed. They never write that they’re coming back.'},
 frostbell: {from: 'The innkeeper', text: 'The monks on Frostbell still ring their own bell, out of turn with the rest. The wardens hate it. The monks don’t seem to mind.'}
};
const heard = id => !!state.heard?.[id];
function visited(id) {
 const s = state.saltmere;
 return {vale: true, gate: !!state.ch2, grain: !!state.ch3, saltmere: !!s?.arrived, drowned: false}[id] ?? false;
}
// Known without a rumour: Wren's chalk mark names the Drowned Station at the end of the Prologue.
const known = id => visited(id) || heard(id) || (id === 'drowned' && !!(state.ended || state.saltmere?.arrived));
function placeHere() {
 const a = field?.area || '';
 if (a.startsWith('salt')) return 'saltmere';
 if (['grain'].includes(a)) return 'grain';
 if (['sky', 'gate'].includes(a)) return 'gate';
 return state.saltmere?.arrived ? 'saltmere' : 'vale';
}
// Hear a rumour: the place goes on the map, and a note says so.
function hearRumour(id) {
 if (heard(id)) return false;
 state.heard ??= {}; state.heard[id] = 1; save();
 return true;
}
const rumourLine = id => ({who: RUMOURS[id].from, text: RUMOURS[id].text});
// Play a rumour as dialogue, then return to the field with a note that the map has a new place.
function tellRumour(id, after) {
 const added = hearRumour(id);
 say([rumourLine(id)], () => after ? after(added) : backToField(added ? PLACES[id].name + ' added to the map.' : ''));
}

// ───────── Drawing ─────────
function mapTerrain(id, on) {
 const P = PLACES[id], x = P.x, y = P.y, ink = on ? 1 : .28;
 const g = (body) => '<g class="map-terrain" opacity="' + ink + '">' + body + '</g>';
 const tri = (cx, cy, s, cap) => '<path d="M' + (cx - s) + ' ' + cy + 'L' + cx + ' ' + (cy - s * 1.3) + 'L' + (cx + s) + ' ' + cy + 'Z" fill="#8d8a86" stroke="#4a3420" stroke-width="2"/>' + (cap ? '<path d="M' + (cx - s * .38) + ' ' + (cy - s * .8) + 'L' + cx + ' ' + (cy - s * 1.3) + 'L' + (cx + s * .38) + ' ' + (cy - s * .8) + 'Z" fill="#f6f4ee"/>' : '');
 const tree = (cx, cy, r, c) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + c + '" stroke="#3a3020" stroke-width="1.5"/>';
 switch (id) {
  case 'vale': return g([[-62, -12], [-30, -40], [4, -14], [-28, 8], [32, -34]].map(([dx, dy], k) => '<rect x="' + (x + dx) + '" y="' + (y + dy) + '" width="34" height="18" fill="' + ['#9cbf5a', '#c8b65a', '#86ad4f', '#d1bd66', '#a5c461'][k] + '" stroke="#5d6a2f" stroke-width="1.5"/>').join('') + '<circle cx="' + (x + 50) + '" cy="' + (y - 2) + '" r="7" fill="#8a5a33" stroke="#4a3420" stroke-width="1.5"/>');
  case 'gate': return g('<rect x="' + (x - 9) + '" y="' + (y - 22) + '" width="18" height="24" fill="#c49a52" stroke="#4a3420" stroke-width="2"/><path d="M' + (x - 13) + ' ' + (y - 22) + 'L' + x + ' ' + (y - 34) + 'L' + (x + 13) + ' ' + (y - 22) + 'Z" fill="#a8452e" stroke="#4a3420" stroke-width="2"/>');
  case 'grain': return g([0, 1, 2, 3, 4].map(k => '<path d="M' + (x - 34 + k * 15) + ' ' + (y + 8) + 'l4 -14 4 14" fill="none" stroke="#c49a3a" stroke-width="3"/>').join(''));
  case 'saltmere': return g('<path d="M' + (x - 70) + ' ' + (y + 10) + 'h40v-14h36v14h44" fill="none" stroke="#f3efe4" stroke-width="7"/>' + [0, 1, 2].map(k => '<rect x="' + (x - 40 + k * 22) + '" y="' + (y - 24) + '" width="16" height="13" fill="#f4f1e8" stroke="#4a3420" stroke-width="1.5"/><path d="M' + (x - 42 + k * 22) + ' ' + (y - 24) + 'l10 -8 10 8" fill="#5b6f88" stroke="#4a3420" stroke-width="1.5"/>').join('') + '<rect x="' + (x + 42) + '" y="' + (y - 40) + '" width="9" height="30" fill="#f4f1e8" stroke="#4a3420" stroke-width="1.5"/><path d="M' + (x + 40) + ' ' + (y - 40) + 'h13l-6.5 -8z" fill="#a8452e"/>');
  case 'drowned': return g('<ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="34" ry="9" fill="none" stroke="#2f6f73" stroke-width="3" stroke-dasharray="5 4"/><path d="M' + (x - 18) + ' ' + y + 'q18 -22 36 0" fill="#7a5a34" stroke="#2b2418" stroke-width="2"/>');
  case 'glasswind': return g(Array.from({length: 14}, (_, k) => '<path d="M' + (x - 80 + (k * 37) % 160) + ' ' + (y - 20 + (k * 23) % 50) + 'l3 -9" stroke="#8aa060" stroke-width="2.5"/>').join('') + [[-30, -10], [25, 8], [55, -28]].map(([dx, dy]) => '<path d="M' + (x + dx) + ' ' + (y + dy) + 'l5 -34 5 34z" fill="#bfe3ea" stroke="#4a6070" stroke-width="1.5"/>').join(''));
  case 'frostbell': return g(tri(x - 55, y + 20, 26, true) + tri(x - 8, y + 12, 36, true) + tri(x + 42, y + 22, 24, true) + tri(x + 85, y + 26, 18, false));
  case 'concord': return g('<circle cx="' + x + '" cy="' + y + '" r="30" fill="#f2ece0" stroke="#c49a3a" stroke-width="4"/>' + [[-20, -20], [20, -20], [-20, 20], [20, 20]].map(([dx, dy]) => '<rect x="' + (x + dx - 6) + '" y="' + (y + dy - 6) + '" width="12" height="12" fill="#f8f4ea" stroke="#a8452e" stroke-width="2"/>').join('') + '<path d="M' + (x - 6) + ' ' + (y + 6) + 'q6 -18 12 0z" fill="#c49a3a"/>');
  case 'cinder': return g([[-50, 14], [-8, 4], [36, 16], [70, 2]].map(([dx, dy]) => '<path d="M' + (x + dx - 26) + ' ' + (y + dy + 16) + 'q26 -40 52 0z" fill="#3b3433" stroke="#1d1817" stroke-width="2"/>').join('') + [[-40, -6], [10, -14], [58, -8]].map(([dx, dy]) => '<circle cx="' + (x + dx) + '" cy="' + (y + dy) + '" r="4" fill="#ff8c3a"/>').join(''));
  case 'mirewood': return g([[-50, 0], [-18, -16], [14, 4], [44, -10], [-30, 26], [24, 30]].map(([dx, dy], k) => tree(x + dx, y + dy, 15 + (k % 2) * 4, ['#3f7f6f', '#2f6a5c', '#4d8f7c'][k % 3])).join('') + '<circle cx="' + (x - 4) + '" cy="' + (y + 16) + '" r="3" fill="#ffd56a"/><circle cx="' + (x + 30) + '" cy="' + (y - 2) + '" r="3" fill="#ffd56a"/>');
 }
 return '';
}
function mapSVG(trail) {
 const here = placeHere();
 const coast = 'M420 620 C450 520 470 470 520 468 C575 466 600 486 640 470 C700 446 760 480 820 466 C880 452 940 440 1000 448 L1000 620 Z';
 let s = '<svg class="world-svg" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of the bronze roads">';
 s += '<defs><radialGradient id="parch" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#f1e2bd"/><stop offset=".75" stop-color="#e2c993"/><stop offset="1" stop-color="#b99459"/></radialGradient>'
  + '<pattern id="waves" width="40" height="18" patternUnits="userSpaceOnUse"><path d="M2 12q8 -8 16 0t16 0" fill="none" stroke="#3f7f8f" stroke-width="1.6" opacity=".55"/></pattern></defs>';
 s += '<rect width="1000" height="620" fill="url(#parch)"/>';
 s += '<path d="' + coast + '" fill="#8fc3c4"/><path d="' + coast + '" fill="url(#waves)"/><path d="' + coast.replace(/ L1000 620 Z$/, '') + '" fill="none" stroke="#4a3420" stroke-width="3"/>';
 s += '<text x="900" y="520" class="map-sea">THE SALT SEA</text>';
 for (const id of Object.keys(PLACES)) s += mapTerrain(id, known(id));
 for (const [a, b] of ROADS) {
  const A = PLACES[a], B = PLACES[b], walked = visited(a) && visited(b);
  s += '<path d="M' + A.x + ' ' + A.y + 'L' + B.x + ' ' + B.y + '" class="map-road' + (walked ? ' walked' : '') + '"/>';
 }
 if (known('drowned')) s += '<path d="M' + PLACES.saltmere.x + ' ' + PLACES.saltmere.y + 'Q640 520 ' + PLACES.drowned.x + ' ' + PLACES.drowned.y + '" class="map-road sea-route' + (state.saltmere?.done ? ' walked' : '') + '"/>';
 for (const [id, P] of Object.entries(PLACES)) {
  if (!known(id)) continue;
  const v = visited(id), dy = id === 'drowned' ? 34 : id === 'frostbell' ? -48 : 44;
  s += '<g class="map-place' + (v ? ' visited' : ' heard') + (P.small ? ' small' : '') + '" data-place="' + id + '" tabindex="0"><circle cx="' + P.x + '" cy="' + P.y + '" r="' + (P.small ? 7 : 10) + '"/><text x="' + P.x + '" y="' + (P.y + dy) + '">' + P.name + '</text></g>';
 }
 // The uncharted land is marked, but not named.
 const blank = Object.keys(PLACES).filter(id => !known(id)).length;
 if (blank) s += '<text x="40" y="44" class="map-note">' + blank + ' lands still uncharted</text>';
 s += '<g class="map-here"><circle cx="' + PLACES[here].x + '" cy="' + PLACES[here].y + '" r="17"/></g>';
 if (trail) s += '<circle class="map-traveller" r="9" cx="' + PLACES[trail[0]].x + '" cy="' + PLACES[trail[0]].y + '"/>';
 s += '<g class="map-compass" transform="translate(930 70)"><circle r="30"/><path d="M0 -26L7 0L0 26L-7 0Z"/><text y="-34">N</text></g>';
 return s + '</svg>';
}
// The map panel: visited places, rumours heard and where the road goes next. Tap a place to read about it.
function mapBody() {
 const v = Object.keys(PLACES).filter(id => visited(id) && !PLACES[id].small).map(id => PLACES[id].name);
 const h = Object.keys(RUMOURS).filter(heard).map(id => PLACES[id].name);
 const next = state.saltmere?.done || state.saltmere?.mark3 ? 'the Drowned Station, across the bay' : state.saltmere?.arrived ? 'Wren’s trail, down the Saltmere coast' : 'Saltmere, down the coast';
 return 'Visited: ' + v.join(', ') + '. ' + (h.length ? 'Heard of: ' + h.join(', ') + '. ' : 'Ask around to fill in the blanks. ') + 'Next: ' + next + '.';
}
function placeText(id) {
 const P = PLACES[id], r = RUMOURS[id];
 return '<b>' + P.name + '.</b> ' + (visited(id) ? P.note : r && heard(id) ? r.from + ': “' + r.text + '”' : P.note);
}
// Open the map over whatever is on screen. done() runs when it is closed. With travel [from, to], a marker walks the road.
function showWorldMap(done, travel = null) {
 const fr = view.parentElement; fr.querySelector('.world-map')?.remove();
 const was = mode; mode = 'map';
 const layer = document.createElement('div'); layer.className = 'world-map'; layer.innerHTML = mapSVG(travel); fr.append(layer);
 const close = () => { layer.remove(); mode = was; done?.() };
 // The map fills the space above the panel, whatever height the panel takes.
 const fit = () => { if (!layer.isConnected) return; const F = fr.getBoundingClientRect(), P = panel.getBoundingClientRect(), side = P.left > F.left + F.width * .45;
  layer.style.bottom = side ? '0' : Math.max(0, F.bottom - P.top + 6) + 'px'; layer.style.right = side ? Math.max(0, F.right - P.left + 6) + 'px' : '0' };
 const panelFor = (text) => { controls('Map', 'The bronze roads', text, [[travel ? 'Continue' : 'Back', close]]); requestAnimationFrame(fit) };
 addEventListener('resize', fit);
 panelFor(mapBody());
 layer.querySelectorAll('.map-place').forEach(g => {
  const show = () => { layer.querySelectorAll('.map-place.picked').forEach(e => e.classList.remove('picked')); g.classList.add('picked'); panelFor(placeText(g.dataset.place)) };
  g.addEventListener('click', show); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show() } });
 });
 if (travel) {
  const dot = layer.querySelector('.map-traveller'), path = travel.map(id => PLACES[id]);
  const frames = path.map(P => ({cx: P.x, cy: P.y}));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0; const step = () => { if (++k >= frames.length || !dot.isConnected) return;
   const a = frames[k - 1], b = frames[k], t0 = performance.now(), dur = reduced ? 1 : 900;
   const tick = now => { const t = Math.min(1, (now - t0) / dur); dot.setAttribute('cx', a.cx + (b.cx - a.cx) * t); dot.setAttribute('cy', a.cy + (b.cy - a.cy) * t); if (t < 1) requestAnimationFrame(tick); else step() };
   requestAnimationFrame(tick) };
  setTimeout(step, 400);
 }
 return layer;
}
// The innkeeper at the Lantern & Gull trades news for an ear: one rumour per ask, until she has told them all.
function innRumour() {
 const next = ['concord', 'frostbell'].find(id => !heard(id));
 if (!next) return say([{who: 'The innkeeper', text: 'That’s all the news I’ve got. Come back when a ship’s been in.'}], () => campMenu());
 tellRumour(next, added => campMenu(added ? PLACES[next].name + ' added to the map.' : ''));
}
const innHasNews = () => ['concord', 'frostbell'].some(id => !heard(id));

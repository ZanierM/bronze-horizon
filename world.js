// The world map and the rumours that fill it in.
// Places appear on the map in three states: visited (gold marker), heard of (pale marker, with the rumour that named them)
// and uncharted (terrain without a name). Nothing past the regions a rumour has
// named is ever labelled, so the map shows how big the world is without giving its story away.
// Loaded before saltmere.js; everything here reads state lazily.

const PLACES = {
 vale:      {name: 'Vale of Aster',     x: 182, y: 272, note: 'Home, where the mill supplies Aster with flour.'},
 gate:      {name: 'East Gate',         x: 333, y: 216, small: true, note: 'Where the sky road meets the First Bell.'},
 grain:     {name: 'Grain Road',        x: 448, y: 285, small: true, note: 'The old convoy road and Harrow’s toll gate.'},
 saltmere:  {name: 'Saltmere Coast',    x: 533, y: 402, note: 'White cliffs, salt flats and a fishing harbour on the Salt Sea.'},
 drowned:   {name: 'The Drowned Station', x: 701, y: 519, note: 'A sunken bronze roof in the bay. Wren’s marks point there.'},
 glasswind: {name: 'Glasswind Steppe',  x: 638, y: 143, note: ''},
 frostbell: {name: 'Frostbell Peaks',   x: 365, y: 92,  note: ''},
 concord:   {name: 'Concord',           x: 820, y: 262, note: ''},
 cinder:    {name: 'Cinder Marches',    x: 910, y: 121, labelX: 877, note: ''},
 mirewood:  {name: 'The Mirewood',      x: 118, y: 490, note: ''}
};
// The old bronze roads that join the regions. Drawn faint everywhere: the network is older than any map.
const ROADS = [['vale','gate'],['gate','grain'],['grain','saltmere'],['grain','concord'],['gate','frostbell'],['gate','glasswind'],['glasswind','cinder'],['concord','cinder'],['vale','mirewood'],['saltmere','concord'],['drowned','concord']];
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
 return {vale: true, concord: !!state.concord?.arrived, gate: !!state.ch2, grain: !!state.ch3, saltmere: !!s?.arrived, drowned: !!state.drowned?.arrived}[id] ?? false;
}
// Known without a rumour: Wren's chalk mark names the Drowned Station at the end of the Prologue.
const known = id => visited(id) || heard(id) || (['saltmere', 'drowned'].includes(id) && !!(state.ended || state.saltmere?.arrived));
function placeHere() {
 const a = field?.area || state.position?.area || state.scene || '';
 if (CONCORD.includes(a)) return 'concord';
 if (typeof DROWNED !== 'undefined' && DROWNED.includes(a)) return 'drowned';
 if (a.startsWith('salt')) return 'saltmere';
 if (['grain', 'ch3end', 'roadwolf', 'harrow'].includes(a)) return 'grain';
 if (['sky', 'gate'].includes(a)) return 'gate';
 return 'vale';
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
function mapArtwork(name, width, height) {
 return `<image href="assets/maps/${name}.webp" width="${width}" height="${height}" preserveAspectRatio="none" aria-hidden="true"/>`;
}
function mapSVG(trail) {
 const here = trail?.[0] || placeHere();
 let s = '<svg class="world-svg" viewBox="0 0 1000 620" role="group" aria-label="Map of the bronze roads">';
 s += mapArtwork('bronze-roads', 1000, 620);
 s += '<text x="864" y="591" class="map-sea">THE SALT SEA</text>';
 for (const [a, b] of ROADS) {
  const A = PLACES[a], B = PLACES[b], walked = visited(a) && visited(b);
  s += '<path d="M' + A.x + ' ' + A.y + 'L' + B.x + ' ' + B.y + '" class="map-road' + (walked ? ' walked' : '') + '"/>';
 }
 if (known('drowned')) s += '<path d="M' + PLACES.saltmere.x + ' ' + PLACES.saltmere.y + 'Q578 535 ' + PLACES.drowned.x + ' ' + PLACES.drowned.y + '" class="map-road sea-route' + (state.saltmere?.done ? ' walked' : '') + '"/>';
 for (const [id, P] of Object.entries(PLACES)) {
  if (!known(id)) continue;
  const v = visited(id), dy = id === 'drowned' ? 34 : id === 'frostbell' ? 34 : 44;
  s += mapPin(id, P, v ? 'visited' : 'heard', dy, id === here);
 }
 // The uncharted land is marked, but not named.
 const blank = Object.keys(PLACES).filter(id => !known(id)).length;
 s += mapTitle('The Bronze Roads', blank ? blank + ' lands still uncharted' : '');
 s += mapBorder(1000, 620);
 s += '<g class="map-here"><circle cx="' + PLACES[here].x + '" cy="' + PLACES[here].y + '" r="17"/></g>';
 if (trail) s += '<circle class="map-traveller" r="9" cx="' + PLACES[trail[0]].x + '" cy="' + PLACES[trail[0]].y + '"/>';
 s += '<g class="map-compass" transform="translate(930 70)"><circle r="30"/><path d="M0 -26L7 0L0 26L-7 0Z"/><text y="-34">N</text></g>';
 return s + '</svg>';
}
function mapPin(id, place, style, offset = 40, current = false) {
 const {x, y, name, small, labelX = x} = place;
 return `<g class="map-place ${style}${small ? ' small' : ''}" data-place="${id}" role="button" tabindex="0" aria-label="${name}"${current ? ' aria-current="location"' : ''}>
 <circle class="map-hit" cx="${x}" cy="${y}" r="27"/>
 <path class="map-dot" transform="translate(${x} ${y})" d="M0 -12L12 0 0 12 -12 0Z"/>
 <text x="${labelX}" y="${y + offset}">${name}</text></g>`;
}
function mapTitle(title, sub = '') {
 return `<g class="map-title" transform="translate(24 24)">
 <path d="M0 10L10 0H273L284 10V${sub ? 68 : 43}L273 ${sub ? 78 : 53}H10L0 ${sub ? 68 : 43}Z"/>
 <text x="15" y="36" class="map-heading">${title}</text>
 ${sub ? `<text x="16" y="63" class="map-note">${sub}</text>` : ''}</g>`;
}
function mapBorder(width, height) {
 return `<rect class="map-border" x="5" y="5" width="${width - 10}" height="${height - 10}"/><rect class="map-border inner" x="11" y="11" width="${width - 22}" height="${height - 22}"/>`;
}

const COAST_PLACES = {
 saltCliff: {name:'Cliff Road', x:120, y:143, note:'Follow the cliff west to the Grain Road.'},
 saltVillage: {name:'Saltmere Village', x:282, y:211, note:'Rest or change the party at the Lantern &amp; Gull. The stair leads to the quay.'},
 saltFlats: {name:'Salt Flats', x:565, y:142, note:'The sluices control the pans. Brine’s route runs round the end wall to the back gate.'},
 saltHarbour: {name:'Harbour', x:503, y:310, note:'The village stair and the back gate meet on the quay.'},
 saltLight: {name:'Lighthouse Point', x:725, y:352, labelX:710, note:'The breakwater ends at the old bell tower.'}
};
function coastRoutes(s) {
 return [
  {from:'saltCliff', to:'saltVillage', d:'M120 143 Q121 229 282 211', open:s.mark2 && s.gulls, hint:'Read the milestone and drive off the saltgulls to reach the village.'},
  {from:'saltVillage', to:'saltFlats', d:'M282 211 Q400 208 442 165 T565 142', open:s.recruit, hint:'Find the recruit in the village before leaving for the flats.'},
  {from:'saltFlats', to:'saltHarbour', d:'M565 142 Q616 174 601 203 Q565 255 503 310', open:s.flats, hint:'Help Brine at the pans to open the harbour back gate.'},
  {from:'saltVillage', to:'saltHarbour', d:'M282 211 Q357 201 408 237 T503 310', open:s.quell, hint:'The garrison blocks the harbour stair. Try the salt flats.'},
  {from:'saltHarbour', to:'saltLight', d:'M503 310 Q596 315 632 331 T725 352', open:s.quell, hint:'Stop Quell’s crane to open the breakwater.'}
 ];
}
function coastSVG() {
 const s = state.saltmere || {}, here = field?.area || state.position?.area || state.scene;
 const routes = coastRoutes(s);
 return `<svg class="world-svg coast-svg" viewBox="0 0 840 510" role="group" aria-label="Map of Saltmere Coast">
 ${mapArtwork('saltmere-coast', 840, 510)}
 ${mapTitle('Saltmere Coast')}
 <text x="35" y="119" class="map-note map-outgoing">To the Grain Road</text>
 <text x="257" y="446" class="map-sea">THE SALT SEA</text>
 <path d="M29 154 Q77 169 120 143" class="map-road walked"/>
 ${routes.map(route => `<path data-route="${route.from}:${route.to}" d="${route.d}" class="map-road ${route.open ? 'walked' : 'blocked'}"/>`).join('')}
 ${Object.entries(COAST_PLACES).map(([id, place]) => mapPin(id, place, id === here || id === 'saltCliff' || routes.some(route => route.to === id && route.open) ? 'visited' : 'heard', id === 'saltFlats' ? 43 : 38, id === here)).join('')}
 ${COAST_PLACES[here] ? `<g class="map-here"><circle cx="${COAST_PLACES[here].x}" cy="${COAST_PLACES[here].y}" r="17"/></g>` : ''}
 ${mapBorder(840, 510)}</svg>`;
}
function coastPlaceText(id) {
 const s = state.saltmere || {};
 // Before Quell, the harbour's own note already says how to get in, so it doesn't repeat the blocked stair.
 if (id === 'saltHarbour' && !s.quell) return 'The garrison controls the quay. Enter through Brine’s back gate.';
 const closed = coastRoutes(s).find(route => !route.open && (route.from === id || route.to === id));
 return COAST_PLACES[id].note + (closed ? ' ' + closed.hint : '');
}

function mapBody() {
 const here = PLACES[placeHere()].name;
 const next = state.concord?.arrived ? concordObjective().here : state.drowned?.done ? 'The causeway runs east from the station to Concord.' :
  state.drowned?.arrived ? 'Wren’s trail runs through the Drowned Station.' :
  state.saltmere?.done ? 'Brine’s crossing is charted.' :
  state.saltmere?.mark3 ? 'Wren’s trail leads across the bay.' :
  state.saltmere?.arrived ? 'Follow Wren’s trail along the coast.' :
  state.ended ? 'The Grain Road now leads to Saltmere.' : 'Ask around to learn more of the roads.';
 return '<b>Party: ' + here + '.</b> ' + next + ' Select a marker to read its notes.';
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
 let regional = false;
 const close = () => {
  observer.disconnect();
  document.removeEventListener('keydown', onKey);
  layer.remove();
  mode = was;
  done?.();
 };
 const onKey = e => { if (e.key === 'Escape' && !travel) { e.preventDefault(); close() } };
 // Read actual panel geometry rather than assuming it stays the same height after selecting a marker.
 const fit = () => {
  const F = fr.getBoundingClientRect(), P = panel.getBoundingClientRect();
  const side = matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
  layer.style.bottom = side ? '0' : Math.max(0, F.bottom - P.top + 6) + 'px';
  layer.style.right = side ? Math.max(0, F.right - P.left + 6) + 'px' : '0';
 };
 const observer = new ResizeObserver(fit);
 observer.observe(panel);
 observer.observe(fr);
 document.addEventListener('keydown', onKey);
 const panelFor = (id = null) => {
  const buttons = [];
  // The coast chart opens once the party has reached Saltmere, so it never shows routes ahead of the story.
  if (!travel && visited('saltmere')) buttons.push([regional ? 'World map' : 'Coast map', () => {
   regional = !regional;
   layer.classList.toggle('world-map-coast', regional);
   layer.innerHTML = regional ? coastSVG() : mapSVG();
   bindPlaces();
   panelFor();
   panel.querySelector('button')?.focus({preventScroll:true});
  }]);
  if(!travel&&visited('concord'))buttons.push(['City chart',()=>{
   regional=false;layer.innerHTML='<img src="assets/concord/chart.webp" alt="Concord. Water Stair west, Ration Row and foundry below the Tuning Hall and Gate Tower." style="width:100%;height:100%;object-fit:contain">';
   controls('City chart','Concord',concordObjective().here,[['World map',()=>{layer.innerHTML=mapSVG();bindPlaces();panelFor()}],['Back',close]]);fit();
  }]);
  buttons.push([travel ? 'Continue' : 'Back', close]);
  const title = id ? (regional ? COAST_PLACES[id].name : PLACES[id].name) : regional ? 'Saltmere Coast' : 'The Bronze Roads';
  const body = regional ? (id ? coastPlaceText(id) : 'Select a place for directions. Gold routes are open. Dashed routes are blocked.') : id ? placeText(id) : mapBody();
  controls('Map', title, body, buttons);
  fit();
 };
 const bindPlaces = () => layer.querySelectorAll('.map-place').forEach(g => {
  const show = () => {
   layer.querySelector('.map-place.picked')?.classList.remove('picked');
   g.classList.add('picked');
   panelFor(g.dataset.place);
  };
  g.addEventListener('click', show);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show() } });
 });
 bindPlaces();
 panelFor();
 panel.querySelector('button')?.focus({preventScroll:true});
 if (travel) {
  const dot = layer.querySelector('.map-traveller'), path = travel.map(id => PLACES[id]);
  const frames = path.map(P => ({cx: P.x, cy: P.y}));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sea = layer.querySelector('.sea-route');
  const seaLength = sea?.getTotalLength() || 0;
  let k = 0; const step = () => { if (++k >= frames.length || !dot.isConnected) return;
   const a = frames[k - 1], b = frames[k], t0 = performance.now(), dur = reduced ? 1 : 900;
   const crossing = seaLength && travel[k - 1] === 'saltmere' && travel[k] === 'drowned';
   const tick = now => {
    if (!dot.isConnected) return;
    const t = Math.min(1, (now - t0) / dur);
    const point = crossing ? sea.getPointAtLength(seaLength * t) : {x:a.cx + (b.cx - a.cx) * t, y:a.cy + (b.cy - a.cy) * t};
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    if (t < 1) requestAnimationFrame(tick); else step();
   };
   requestAnimationFrame(tick) };
  setTimeout(step, 400);
 }
 return layer;
}
// The innkeeper at the Lantern & Gull trades news for an ear: one rumour per ask, until he has told them all.
function innRumour() {
 const next = ['concord', 'frostbell'].find(id => !heard(id));
 if (!next) return say([{who: 'The innkeeper', text: 'That’s all the news I’ve got. Come back when a ship’s been in.'}], () => campMenu());
 tellRumour(next, added => campMenu(added ? PLACES[next].name + ' added to the map.' : ''));
}
const innHasNews = () => ['concord', 'frostbell'].some(id => !heard(id));

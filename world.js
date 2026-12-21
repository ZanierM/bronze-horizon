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
 frostbell: {name: 'Frostbell Peaks',   x: 365, y: 92,  note: 'The mountain watch answers only when the crossing is clear.'},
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
 return {vale: true, frostbell:!!state.frostbell?.arrived, concord: !!state.concord?.arrived, gate: !!state.ch2, grain: !!state.ch3, saltmere: !!s?.arrived, drowned: !!state.drowned?.arrived}[id] ?? false;
}
// Known without a rumour: Wren's chalk mark names the Drowned Station at the end of the Prologue.
const known = id => visited(id) || heard(id) || (['saltmere', 'drowned'].includes(id) && !!(state.ended || state.saltmere?.arrived));
function placeHere() {
 return regionFor(chartArea());
}
function regionFor(a=''){
 if (PEAKS.includes(a))return 'frostbell';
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
// The same symbols are used in the journal and at the corresponding chart coordinates.
function chartGlyph(goal,x=0,y=0){
 const shape=goal?'<path fill="#ffcf62" stroke="#21182a" stroke-width="3" d="M0 -23L23 0 0 23 -23 0Z"/><path fill="#21182a" d="M0 -17L17 0 0 17 -17 0Z"/><path fill="#77edda" d="M0 -12L4 -4 12 0 4 4 0 12 -4 4 -12 0 -4 -4Z"/>':
 '<circle r="19" fill="#21182a" stroke="#fff3c4" stroke-width="3"/><path fill="#fff3c4" d="M-7 -12H-4V-10L10 -6 -4 1V11H-7Z"/>';
 return '<g class="chart-sign" aria-hidden="true" transform="translate('+x+' '+y+')">'+shape+'</g>'
}
function chartIcon(goal){
 return '<svg class="route-icon" viewBox="-25 -25 50 50" aria-hidden="true">'+chartGlyph(goal)+'</svg>'
}
function chartArea(){return field?.area||partyArea()}
function chartGoal(){return guide(chartArea())?.o?.area}
function routeLegend(area){
 const goal=guide(area)?.o?.area,region=goal&&regionFor(goal);
 const destination=goal&&(known(region)||region===regionFor(area))?areas[goal]?.name:null;
 return '<span class="route-line">'+chartIcon(false)+'Here · '+(areas[area]?.name||PLACES[regionFor(area)].name)+'</span>'+
 (goal?'<span class="route-line">'+chartIcon(true)+'Quest · '+(destination||'Uncharted road')+'</span>':'')
}
const chartNames={frostbell:'Peaks map',saltmere:'Coast map',concord:'City chart',drowned:'Station chart'};
function goalChart(){
 const region=regionFor(chartGoal());
 return chartNames[region]&&visited(region)?region:'world'
}
function districtSVG(city){
 const here=chartArea(),goal=chartGoal(),d=state.drowned||{},c=state.concord||{};
 const rooms=city?[['cStair',137,380,true],['cRow',305,220,c.wardens],['cFoundry',490,336,c.schedule],['cHall',645,246,c.schedule],['cTower',727,111,c.cantor]]:
 [['dChannel',181,136,true],['dGallery',181,284,d.lampreys],['dPipes',422,284,d.ione],['dVaults',659,284,d.sentry||d.wheel],['dEngine',422,420,d.mark4]];
 const title=city?'Concord':'Drowned Station';
 let s='<svg class="world-svg district" viewBox="0 0 840 510" role="group" aria-label="'+title+'">'+(city?
 '<image href="assets/concord/chart.webp" width="840" height="510"/>':
 '<defs><pattern id="grid-brass" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#346071"/></pattern></defs><rect width="840" height="510" fill="#11283b"/><rect width="840" height="510" fill="url(#grid-brass)"/>'
 +'<path stroke="#6ab3ba" fill="#236a7a55" d="M12 196q34 -12 68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0V498H12Z"/>'
 +'<text class="map-sea" x="662" y="78">'+(tide()==='high'?'HIGH TIDE':'LOW TIDE')+'</text>');
 s+=mapTitle(title);
 const routes=city?concordRoutes():drownRoutes();
 const shown=rooms.filter(([id,,,open])=>open||id===here||id===goal);
 for(const [a,x,y] of shown)for(const [b,u,v] of shown){
  if(a>=b)continue;
  const links=routes.filter(([p,q])=>p===a&&q===b||p===b&&q===a);
  if(!links.length)continue;
  const line='M'+x+' '+y+' L'+u+' '+v;
  if(!city)s+='<path d="'+line+'" stroke="#967045" stroke-width="17"/><path d="'+line+'" stroke="#162b3b" stroke-width="12"/>';
  s+='<path class="map-road '+(links.some(l=>l[3])?'walked':'blocked')+'" d="'+line+'"/>'
 }
 for(const [id,x,y] of shown){
  if(!city)s+='<rect x="'+(x-86)+'" y="'+(y-36)+'" width="172" height="89" rx="14" fill="#142435" stroke="#daaa62" stroke-width="3"/>';
  s+=mapPin(id,{x,y,name:areas[id].name.replace(/^The /,'')},'visited',39,id===here)
 }
 return s+mapBorder(840,510)+'</svg>'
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
 if (trail) s += '<circle class="map-traveller" r="9" cx="' + PLACES[trail[0]].x + '" cy="' + PLACES[trail[0]].y + '"/>';
 s += '<g class="map-compass" transform="translate(930 70)"><circle r="30"/><path d="M0 -26L7 0L0 26L-7 0Z"/><text y="-34">N</text></g>';
 return s + '</svg>';
}
function mapPin(id, place, style, offset = 40, current = false) {
 const {x, y, name, small, labelX = x} = place;
 const target=chartGoal(),goal=target&&(id===target||id===regionFor(target));
 return `<g class="map-place ${style}${small ? ' small' : ''}" data-place="${id}" role="button" tabindex="0" aria-label="${name}${current?", party here":""}${goal?", quest":""}"${current ? ' aria-current="location"' : ''}>
 <circle class="map-hit" cx="${x}" cy="${y}" r="27"/>
 ${current?chartGlyph(false,x-(goal?19:0),y):''}${goal?chartGlyph(true,x+(current?20:0),y):''}
 ${!goal&&!current?'<circle class="map-dot" cx="'+x+'" cy="'+y+'" r="9"/>':''}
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
 ${Object.entries(COAST_PLACES).filter(([id])=>id===here||id===chartGoal()||id==="saltCliff"||routes.some(r=>r.to===id&&r.open)).map(([id, place]) => mapPin(id, place, id === here || id === 'saltCliff' || routes.some(route => route.to === id && route.open) ? 'visited' : 'heard', id === 'saltFlats' ? 43 : 38, id === here)).join('')}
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
 const next = state.concord?.done ? Frost.objective().here : state.concord?.arrived ? concordObjective().here : state.drowned?.done ? 'The causeway runs east from the station to Concord.' :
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
function showWorldMap(done, travel = null, chart='world') {
 const fr = view.parentElement; fr.querySelector('.world-map')?.remove();
 const was = mode; mode = 'map';
 const layer = document.createElement('div'); layer.className = 'world-map'; layer.innerHTML = mapSVG(travel); fr.append(layer);
 const draw=()=>{
  layer.classList.toggle('world-map-coast',chart==='saltmere');
  layer.innerHTML=chart==='world'?mapSVG():chart==='saltmere'?coastSVG():chart==='frostbell'?Frost.chart():districtSVG(chart==='concord');
 };
 if(chart!=='world')draw();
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
  const world=chart==='world',coast=chart==='saltmere',here=chartArea();
  const change=next=>{chart=next;draw();bindPlaces();panelFor();panel.querySelector('button')?.focus({preventScroll:true})};
  if(!travel){
   if(world){
    for(const key of Object.keys(chartNames).sort((a,b)=>Number(b===goalChart())-Number(a===goalChart())))
     if(visited(key))buttons.push([chartNames[key],()=>change(key)]);
   }else buttons.push(['World map',()=>change('world')]);
  }
  buttons.push([travel?'Continue':'Back',close]);
  const title=id?(world?PLACES[id].name:areas[id].name):world?'The Bronze Roads':PLACES[chart].name;
  const route=id&&id!==here?routeStep(here,id):null;
  const notes=id?(world?placeText(id):coast?coastPlaceText(id):id===chartGoal()?guide(here).o.here:id===here?'The party is here.':route||'No open route from here.'):guide(here)?.text;
  controls('Map',title,travel?mapBody():routeLegend(here)+'<span class="chart-notes">'+(notes||'Select a place to read its notes.')+'</span>',buttons);
  if(!travel&&world&&goalChart()!=='world')panel.querySelector('button').insertAdjacentHTML('afterbegin',chartIcon(true));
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


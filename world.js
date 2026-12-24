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
 glasswind: {name: 'Glasswind Steppe',  x: 638, y: 143, note: 'The relay overlooks the convoy road and the scattered huts.'},
 frostbell: {name: 'Frostbell Peaks',   x: 365, y: 92,  note: 'The mountain watch answers only when the crossing is clear.'},
 concord:   {name: 'Concord',           x: 820, y: 262, note: ''},
 cinder:    {name: 'Cinder Marches',    x: 910, y: 121, labelX: 877, note: ''},
 mirewood:  {name: 'The Mirewood',      x: 118, y: 490, note: ''}
};
// The old bronze roads that join the regions. Drawn faint everywhere: the network is older than any map.
const ROADS = [['vale','gate'],['gate','grain'],['grain','saltmere'],['grain','concord'],['gate','frostbell'],['frostbell','glasswind'],['glasswind','cinder'],['concord','cinder'],['vale','mirewood'],['saltmere','concord'],['drowned','concord']];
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
 return {vale: true, glasswind:!!state.glasswind?.arrived, frostbell:!!state.frostbell?.arrived, concord: !!state.concord?.arrived, gate: !!state.ch2, grain: !!state.ch3, saltmere: !!s?.arrived, drowned: !!state.drowned?.arrived}[id] ?? false;
}
// Known without a rumour: Wren's chalk mark names the Drowned Station at the end of the Prologue.
const known = id => visited(id) || heard(id) || (['saltmere', 'drowned'].includes(id) && !!(state.ended || state.saltmere?.arrived));
function placeHere() {
 return regionFor(chartArea());
}
function regionFor(a=''){
 if (STEPPE.includes(a))return 'glasswind';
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
const chartNames={glasswind:'Steppe map',frostbell:'Peaks map',saltmere:'Coast map',concord:'City chart',drowned:'Station chart'};
function goalChart(){
 const region=regionFor(chartGoal());
 return chartNames[region]&&visited(region)?region:'world'
}
// Each leg has one centreline, used by both the painted route and the traveller.
const roadBends={
 'vale:gate':'C220 244 229 272 256 251 S305 243',
 'gate:grain':'C355 248 380 216 400 250 Q410 271',
 'grain:saltmere':'C473 327 448 347 492 360 Q514 365',
 'grain:concord':'C497 301 535 243 599 256 S709 295 750 266 Q775 248',
 'gate:frostbell':'C303 176 379 189 350 154 Q337 136',
 'frostbell:glasswind':'C451 41 502 165 573 114 Q602 104',
 'glasswind:cinder':'C727 98 812 169',
 'concord:cinder':'C814 188 898 205',
 'vale:mirewood':'C179 332 101 320 135 391 Q157 433',
 'saltmere:concord':'C594 329 656 381 716 319 Q760 279',
 'drowned:concord':'C802 477 747 403 809 368 Q845 340',
 'saltmere:drowned':'C551 459 608 536'
};
const cityStreets={
 'cStair:cRow':'M137 380 Q173 353 199 309 L257 288 Q282 274 305 220',
 'cFoundry:cRow':'M490 336 L424 309 Q398 301 394 267 L305 220',
 'cHall:cRow':'M645 246 L580 215 L547 146 Q533 126 508 141 L430 180 L365 175 L305 220',
 'cFoundry:cHall':'M490 336 L555 315 L602 317 L645 246',
 'cHall:cTower':'M645 246 L692 208 L686 166 L727 111'
};
function mapRoad(d,status='walked',kind='land',key=''){
 const open=status==='walked',pipe=kind==='pipe',sea=kind==='sea',lift=kind==='lift';
 const ink=pipe?'#071e30':sea?'#112c46':'#321c23';
 const band=(width,color,dash='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 let edge,face,dash='';
 if(!open){
  const shut=status==='blocked';
  dash=shut?'9 10':'3 13';
  edge=band(shut?9:7,ink,dash);face=shut?'#ffac88':'#f9ebba';
 }else if(pipe){
  edge=band(21,ink)+band(17,'#ad6a3d')+band(13,'#ffd88a')+band(9,'#583833')+band(6,'#126478');
  face='#91f1ed';dash='10 7';
 }else if(lift){
  edge=band(11,ink)+band(8,'#f5c16c')+band(5,'#1b3753');
  face='#acf6ff';dash='2 14';
 }else if(sea){
  edge=band(10,ink,'11 10')+band(7,'#289baf','11 10');
  face='#dbffff';dash='11 10';
 }else{
  edge=band(12,ink)+band(8,'#d99439')+band(5,'#844125');
  face='#ffe7a0';dash='10 4';
 }
 return `<g fill="none" stroke-linejoin="round" stroke-linecap="round" pointer-events="none" opacity="${status?1:.7}">${edge}<path class="map-road ${status}${sea?' sea-route':''}" d="${d}" ${key?'data-route="'+key+'"':''} stroke="${face}" stroke-width="${pipe?3:4}" stroke-dasharray="${dash||'none'}"/></g>`
}

function stationDetails(){
 const gauge=tide()==='high'?108:197;
 const cog=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})" fill="none" stroke="#93c4c8" opacity=".17">
  <circle r="80" stroke-width="16" stroke-dasharray="14 11.13"/><circle r="70" stroke-width="4"/><circle r="59"/>
  <circle r="25" stroke-width="6"/><circle r="14"/>
  <path stroke-width="6" d="M0 25V59 M0 -25V-59 M25 0H59 M-25 0H-59 M18 18L42 42 M-18 18L-42 42 M18 -18L42 -42 M-18 -18L-42 -42"/>
 </g>`;
 return cog(437,117,1.14)+cog(570,151,.54)+cog(163,428,.73)+cog(691,420,.88)+
 `<g transform="translate(782 0)" stroke="#58301d">
 <rect x="-13" y="60" rx="10" width="26" height="174" fill="#d9974c" stroke-width="3"/>
 <rect x="-8" y="66" width="16" height="161" rx="7" fill="#0c1c31"/>
 <path d="M0 222V${gauge}" stroke="#78eee4" stroke-width="9" stroke-linecap="round"/>
 <path d="M-24 73V224" stroke="#e9c586" stroke-width="10" stroke-dasharray="2 10"/>
 <path d="M-17 ${gauge}h34" stroke="#fff4bb" stroke-width="5"/>
 </g>`
}
function stationPlate(x,y){
 return `<g transform="translate(${x} ${y})">
 <path fill="#142435" stroke="#a56134" stroke-width="7" d="M-91 -24L-79 -36H79L91 -24V41L79 53H-79L-91 41Z"/>
 <path fill="#172a3d" stroke="#ffe0a0" stroke-width="2" d="M-90 -24L-79 -35H79L90 -24V41L79 52H-79L-90 41Z"/>
 <path fill="none" stroke="#57747b" d="M-83 -20L-74 -29H74L83 -20V10M-59 43H59"/>
 <path stroke="#ce974f" stroke-width="2" d="M-64 0H-24 M24 0H64"/>
 <g fill="#fddb8c" stroke="#8c512f" stroke-width="2"><circle cx="-73" r="4"/><circle cx="73" r="4"/></g></g>`
}
function districtSVG(city){
 const here=chartArea(),goal=chartGoal(),d=state.drowned||{},c=state.concord||{};
 const rooms=city?[['cStair',137,380,true],['cRow',305,220,c.wardens],['cFoundry',490,336,c.schedule],['cHall',645,246,c.schedule],['cTower',727,111,c.cantor]]:
 [['dChannel',181,136,true],['dGallery',181,284,d.lampreys],['dPipes',422,284,d.ione],['dVaults',659,284,d.sentry||d.wheel],['dEngine',422,420,d.mark4]];
 const title=city?'Concord':'Drowned Station';
 let s='<svg class="world-svg district" viewBox="0 0 840 510" role="group" aria-label="'+title+'">'+(city?
 '<image href="assets/concord/chart.webp" width="840" height="510"/>':
 '<defs><pattern id="grid-brass" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#346071"/></pattern></defs><rect width="840" height="510" fill="#11283b"/><rect width="840" height="510" fill="url(#grid-brass)"/>'
 +'<path stroke="#6ab3ba" fill="#236a7a55" d="M12 '+(tide()==='high'?108:197)+'q34 -12 68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0t68 0V498H12Z"/>'
 +'<text class="map-sea" x="662" y="78">'+(tide()==='high'?'HIGH TIDE':'LOW TIDE')+'</text>');
 if(!city)s+=stationDetails();
 s+=mapTitle(title);
 const routes=city?concordRoutes():drownRoutes();
 const shown=rooms.filter(([id,,,open])=>open||id===here||id===goal);
 for(const [a,x,y] of shown)for(const [b,u,v] of shown){
  if(a>=b)continue;
  const links=routes.filter(([p,q])=>p===a&&q===b||p===b&&q===a);
  if(!links.length)continue;
  const line=cityStreets[a+':'+b]||'M'+x+' '+y+' L'+u+' '+v;
  s+=mapRoad(line,links.some(l=>l[3])?'walked':'blocked',city?'land':'pipe')
 }
 for(const [id,x,y] of shown){
  if(!city)s+=stationPlate(x,y);
  s+=mapPin(id,{x,y,name:areas[id].name.replace(/^The /,'')},'visited',39,id===here)
 }
 return s+mapBorder(840,510)+'</svg>'
}

function mapSVG(trail) {
 const here = trail?.[0] || placeHere();
 let s = '<svg class="world-svg" viewBox="0 0 1000 620" role="group" aria-label="Map of the bronze roads">';
 s += mapArtwork('bronze-roads', 1000, 620);
 s += '<text x="864" y="591" class="map-sea">THE SALT SEA</text>';
 const legs=known('drowned')?[...ROADS,['saltmere','drowned']]:ROADS;
 for(const [a,b] of legs){
  const A=PLACES[a],B=PLACES[b],key=a+':'+b;
  const walked=b==='drowned'?state.saltmere?.done:visited(a)&&visited(b);
  const d='M'+A.x+' '+A.y+' '+roadBends[key]+' '+B.x+' '+B.y;
  s+=mapRoad(d,walked?'walked':'',a==='drowned'||b==='drowned'?'sea':'land',key)
 }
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
 s += '<g class="map-compass" transform="translate(930 70)"><circle r="34"/><circle r="29" stroke-dasharray="2 4"/><path d="M-20 -20L0 -10 20 -20 10 0 20 20 0 10 -20 20 -10 0Z"/><path d="M0 -34L7 -7 32 0 7 7 0 34 -7 7 -32 0 -7 -7Z"/><path style="fill:#fff6c9;stroke:none" d="M0 -33V0L-7 -7ZM31 0H0L7 -7ZM0 33V0L7 7ZM-31 0H0L-7 7Z"/><circle r="5"/><text y="-36">N</text></g>';
 return s + '</svg>';
}
function mapPin(id, place, style, offset = 40, current = false) {
 const {x, y, name, small, labelX = x} = place;
 const target=chartGoal(),goal=target&&(id===target||id===regionFor(target));
 return `<g class="map-place ${style}${small ? ' small' : ''}" data-place="${id}" role="button" tabindex="0" aria-label="${name}${current?", party here":""}${goal?", quest":""}"${current ? ' aria-current="location"' : ''}>
 <circle class="map-hit" cx="${x}" cy="${y}" r="27"/>
 ${current?chartGlyph(false,x-(goal?19:0),y):''}${goal?chartGlyph(true,x+(current?20:0),y):''}
 ${!goal&&!current?'<g transform="translate('+x+' '+y+')"><circle r="14" fill="#352033" stroke="#ffe1a0" stroke-width="2"/><circle class="map-dot" r="10"/><path fill="#fff5c3" d="M0 -7L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z"/></g>':''}
 <text x="${labelX}" y="${y + offset}">${name}</text></g>`;
}
function mapTitle(title, sub = '') {
 return `<g class="map-title" transform="translate(24 24)">
 <path d="M0 10L10 0H273L284 10V${sub ? 68 : 43}L273 ${sub ? 78 : 53}H10L0 ${sub ? 68 : 43}Z"/>
 <text x="15" y="36" class="map-heading">${title}</text>
 ${sub ? `<text x="16" y="63" class="map-note">${sub}</text>` : ''}</g>`;
}
function mapBorder(width, height) {
 const corners=[[11,11,0],[width-11,11,90],[width-11,height-11,180],[11,height-11,270]].map(([x,y,angle])=>
  `<g transform="translate(${x} ${y}) rotate(${angle})" pointer-events="none"><path d="M-6 -6H49L39 1H23L1 23V39L-6 49Z" fill="#905232" stroke="#ffe19c" stroke-width="2"/><path fill="#ffdf81" d="M5 -2L12 5 5 12 -2 5Z"/></g>`).join('');
 return `<rect class="map-border" x="5" y="5" width="${width - 10}" height="${height - 10}"/><rect class="map-border inner" x="11" y="11" width="${width - 22}" height="${height - 22}"/>${corners}`;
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
 ${mapRoad('M29 154 Q77 169 120 143')}
 ${routes.map(r=>mapRoad(r.d,r.open?'walked':'blocked','land',r.from+':'+r.to)).join('')}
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
 const next = state.concord?.done ? objective().here : state.concord?.arrived ? concordObjective().here : state.drowned?.done ? 'The causeway runs east from the station to Concord.' :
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
// Walking pace is optional once a road is open: any visited region with an open route from here can be travelled to.
const ARRIVE={vale:'village',gate:'sky',grain:'grain',saltmere:'saltVillage',drowned:'dChannel',concord:'cStair',frostbell:'fPost',glasswind:'gYard'};
function canTravel(id){const to=ARRIVE[id];return !!to&&visited(id)&&id!==placeHere()&&!!routeStep(chartArea(),to)}
// go: opened while walking, so places can be travelled to.
function showWorldMap(done, travel = null, chart='world', go = false) {
 const fr = view.parentElement; fr.querySelector('.world-map')?.remove();
 const was = mode; mode = 'map';
 const layer = document.createElement('div'); layer.className = 'world-map'; layer.innerHTML = mapSVG(travel); fr.append(layer);
 const draw=()=>{
  layer.classList.toggle('world-map-coast',chart==='saltmere');
  layer.innerHTML=chart==='world'?mapSVG():chart==='saltmere'?coastSVG():chart==='glasswind'?Glass.chart():chart==='frostbell'?Frost.chart():districtSVG(chart==='concord');
 };
 if(chart!=='world')draw();
 const travelTo = id => {close(false);menuFrom='camp';openField(ARRIVE[id])};
 const close = (back=true) => {
  observer.disconnect();
  document.removeEventListener('keydown', onKey);
  layer.remove();
  mode = was;
  if(back)done?.();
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
  if(go&&world&&id&&canTravel(id))buttons.unshift(['Travel here',()=>travelTo(id)]);
  buttons.push([travel?'Continue':'Back',()=>close()]);
  const title=id?(world?PLACES[id].name:areas[id].name):world?'The Bronze Roads':PLACES[chart].name;
  const route=id&&id!==here?routeStep(here,id):null;
  const notes=id?(world?placeText(id):coast?coastPlaceText(id):id===chartGoal()?guide(here).o.here:id===here?'The party is here.':route||'No open route from here.'):guide(here)?.text;
  controls('Map',title,travel?mapBody():routeLegend(here)+'<span class="chart-notes">'+(notes||'Select a place to read its notes.')+(!go||!world?'':!id?Object.keys(ARRIVE).some(canTravel)?' <em>Select a visited place to travel there.</em>':'':visited(id)&&id!==placeHere()&&!canTravel(id)?' <em>No open road there from here.</em>':'')+'</span>',buttons);
  if(!travel&&world&&goalChart()!=='world')[...panel.querySelectorAll('button')].find(b=>b.textContent===chartNames[goalChart()])?.insertAdjacentHTML('afterbegin',chartIcon(true));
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
  let k = 0; const step = () => { if (++k >= frames.length || !dot.isConnected) return;
   const a = frames[k - 1], b = frames[k], t0 = performance.now(), dur = reduced ? 1 : 900;
   const leg=(i,j)=>layer.querySelector('[data-route="'+travel[i]+':'+travel[j]+'"]');
   const forward=leg(k-1,k),road=forward||leg(k,k-1),length=road?.getTotalLength();
   const tick = now => {
    if (!dot.isConnected) return;
    const t = Math.min(1, (now - t0) / dur);
    const point = length ? road.getPointAtLength(length * (forward?t:1-t)) : {x:a.cx + (b.cx - a.cx) * t, y:a.cy + (b.cy - a.cy) * t};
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


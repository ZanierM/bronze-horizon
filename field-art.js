// Field signs are decorative. Interaction, navigation and discovery still use the original spots.
const FieldArt=(()=>{
 const svg=(body,n=20)=>'<svg viewBox="0 0 '+n+' '+n+'" aria-hidden="true" shape-rendering="crispEdges">'+body+'</svg>';
 const path=(d,c)=>'<path fill="#'+c+'" d="'+d+'"/>';
 const gold='ffcf62',light='fff2bc',ink='21182a',aqua='77edda';
 const icons={
  talk:path('M2 3h16v11H9l-5 4v-4H2z',light)+path('M4 7h2v3H4zm5 0h2v3H9zm5 0h2v3h-2z',ink),
  rest:path('M1 4h3v8h12V9h3v8h-3v-2H4v2H1z',gold)+path('M5 7h4v4H5zm5 0h5v1h1v3h-6z',aqua),
  exit:path('M2 1h10v4H9V4H5v12h4v-1h3v4H2z',gold)+path('M7 8h6V5l6 5-6 5v-3H7z',light),
  inspect:path('M5 1h7v2h2v2h2v7h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z',gold)+path('M5 4h7v2h1v5h-2v2H6v-2H4V6h1z','28718a')+path('M6 5h4v2H8v2H6z',light)+path('M12 14l2-2 5 5-2 2z',light),
  gear:path('M8 1h4l1 3 3-1 2 3-2 3 3 1v3l-4 1v3l-4 1-2-3-3 2-3-2 1-4-3-1V7l4-1V3l3 1z',gold)+path('M8 7h5v6H7V8h1z',ink)+path('M9 9h2v2H9z',aqua),
  read:path('M1 3h6l3 2 3-2h6v13h-6l-3 2-3-2H1z',light)+path('M9 5h2v12H9zM3 7h5v1H3zm9 0h5v1h-5zM3 10h5v1H3zm9 0h5v1h-5z','a04b32'),
  quest:path('M10 0l10 10-10 10L0 10z',gold)+path('M10 3l7 7-7 7-7-7z',ink)+path('M10 4l2 4 4 2-4 2-2 4-2-4-4-2 4-2z',aqua),
  east:path('M1 8h10V3l8 7-8 7v-5H1z',gold),
  west:path('M19 8H9V3l-8 7 8 7v-5h10z',gold)
 };
 const icon=kind=>'<span class="action-symbol" aria-hidden="true">'+svg(icons[kind])+'</span>';
 function kind(s){
  const t=(s.prompt||s.label).split(' · ').pop();
  if(/^(Rest |Camp )/i.test(t))return 'rest';
  if(/^(Harbour stair|Exit|Go |Out to|Climb|Cross |Stairs|Take the harbour|Descend|Slip through|Leave |Sail |Enter |Return to the)/i.test(t))return 'exit';
  if(/^(Talk|Ask |Speak |Meet |Help |Give |Warn )/i.test(t)||spotAnchor(s)?.classList.contains('walker'))return 'talk';
  if(/read|ledger|order|notice|chalk|schedule|mark|letter|copy/i.test(t))return 'read';
  if(/wheel|sluice|winch|lever|shift|unlock|brake|workbench|rope|repair|lower|crank/i.test(t))return 'gear';
  return 'inspect';
 }
 // Only mark a local goal when the corresponding actor or object actually exists.
 function local(f){
  const v=state.v,s=state.saltmere||{},d=state.drowned||{},c=state.concord||{};
  const at=x=>f.spots.find(o=>o.x===x&&(!o.when||o.when())&&!o.el?.classList.contains('trail-find'));
  const foe=k=>f.foes?.find(o=>o.kind===k);
  if(PEAKS.includes(f.area)){const o=Frost.objective();return o.area===f.area?(foe(o.id)||at(o.x)):null}
  switch(f.area){
   case 'village':return !state.joined?{el:f.npc,x:76,y:52}:v.tooth&&v.flour&&v.bridge&&!v.end?at(76):null;
   case 'pond':return !v.wagon?at(24):null;
   case 'mill':return !v.gate?foe('gate'):!v.wolf?foe('wolf'):!v.wheel?at(48):!v.bridge?at(9):v.flour&&!v.tooth?at(74):null;
   case 'sky':return state.bramAtRail?at(33):!state.mage?{el:f.npc,x:52,y:55}:!state.warden?{el:f.wolf}:!state.bossWon?{el:document.getElementById('unit-watcher')}:null;
   case 'grain':return state.harrowWon?(!state.mark?at(84):null):state.wagonAftermath==='queue'?at(state.choice==='grain'?20:33):state.wagonAftermath==='fire'?at(46):state.wolfDown&&!state.tessa?at(47):state.tessa?{el:view.querySelector('#n-harrow')}:state.metTessa?{el:f.wolf}:{el:view.querySelector('#n-tessa'),x:29,y:70};
   case 'saltCliff':return !s.mark2?at(66):foe('gulls');
   case 'saltVillage':return !s.recruit?at(74):null;
   case 'saltFlats':return !s.brineMet?at(25):!s.northDry?at(43):!s.crabs?foe('crabs'):!s.deepWet?at(43):!s.eel?foe('eel'):at(90);
   case 'saltHarbour':return foe(s.cutters?'quell':'cutters');
   case 'saltLight':return at(!s.cantor?50:!s.mark3?71:89);
   case 'dChannel':return !d.lampreys?foe('lampreys'):at(72);
   case 'dGallery':return at(31);
   case 'dPipes':return !d.pipes?at(41):!d.wheel||tide()==='high'?at(62):foe('sentry');
   case 'dVaults':return !d.divers?foe('divers'):at(!d.ledger?21:12.5);
   case 'dEngine':return foe('engine');
   case 'cStair':return foe('stairward');
   case 'cRow':return !c.schedule?at(53):null;
   case 'cFoundry':return !c.pit?(curfew()?at(13):!c.foundry?foe('slag'):at(55)):curfew()?foe('compact'):at(13);
   case 'cHall':return !c.drones?foe('chimes'):at(!c.wren?63:83);
   case 'cTower':return !c.hale?foe('towerward')||foe('gatebell'):at(69);
  }
 }
 const beacon=svg(path('M12 0l12 12-12 12L0 12z',ink)+path('M12 2l10 10-10 10L2 12z',gold)+path('M12 5l7 7-7 7-7-7z',ink)+path('M12 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z',aqua),24);
 function sync(f){
  const route=guide(f.area),goal=route?.o?.area===f.area?local(f):null;
  let anchor=goal&&spotAnchor(goal);
  if(goal?.workbench&&!anchor){
   f.benchAnchor??=prop('bench-anchor',goal.x,goal.y-7,2,'',0,1);
   anchor=f.benchAnchor
  }
  f.guideSpot=goal;
  if(f.guideAnchor!==anchor){
   f.guideAnchor?.classList.remove('quest-focus');
   f.guideAnchor=anchor;
   anchor?.classList.add('quest-focus')
  }
  const arrow=route?.step?.match(/\b(east|west)\b/i)?.[1]?.toLowerCase();
  const glyph=arrow||'quest';
  if(questToggle.dataset.symbol!==glyph){
   questToggle.dataset.symbol=glyph;
   questToggle.querySelector('.action-symbol')?.remove();
   questToggle.insertAdjacentHTML('afterbegin',icon(glyph));
  }
  if(!f.guideMark){
   const mark=f.guideMark=document.createElement('span');
   mark.className='quest-gem';mark.setAttribute('aria-hidden','true');mark.innerHTML=beacon;view.append(mark)
  }
  f.guideMark.hidden=!anchor||goal===f.spot;
  placeMark(f)
 }
 function markBox(el){
  return (el.querySelector('.field-fixture>svg,.sluice-handle')||el).getBoundingClientRect()
 }
 function clearMark(f,x,px,py,width,height,left,right){
  if(!f.guideAnchor||f.guideMark.hidden)return px;
  const r=markBox(f.guideAnchor),cx=r.left+r.width/2;
  if(py<r.top-31||py-height>r.top+5||cx+19<px||cx-19>px+width)return px;
  const next=cx>x?cx-19-width:cx+19;
  return next>=left&&next+width<=right&&x>=next+12&&x<=next+width-12?next:px
 }
 function placeMark(f){
  const mark=f.guideMark,el=f.guideAnchor;
  if(!mark||mark.hidden||!el?.isConnected)return;
  const r=markBox(el),v=view.getBoundingClientRect(),fr=view.parentElement.getBoundingClientRect();
  const x=r.left+r.width/2,top=Math.max(fr.top+4,r.top-26);
  const blocked=[questToggle,document.getElementById('skills-toggle'),view.querySelector('.badge'),f.banner,f.prompt,panel].some(b=>{
   if(!b||b.hidden||!b.offsetHeight||b.classList.contains('compact-field')||b.classList.contains('under-panel'))return false;
   const a=b.getBoundingClientRect();
   return x+13>a.left&&x-13<a.right&&top<a.bottom+3&&top+26>a.top
  });
  mark.style.cssText='left:'+(x-v.left)+'px;top:'+(top-v.top)+'px;visibility:'+(blocked||!r.width||x<fr.left+12||x>fr.right-12?'hidden':'visible')
 }
 function prompt(f,text){
  const type=f.guideSpot===f.spot?'quest':kind(f.spot);
  f.prompt.innerHTML=icon(type);
  f.prompt.append(document.createTextNode(text));f.prompt.dataset.action=type;
 }
 function aim(f,e){
  const spot=f.guideSpot,m=f.guideMark;
  if(!spot||(!spot.act&&spot.el!==f.npc&&spot.el?.id!=='n-tessa')||m?.hidden||m?.style.visibility!=='visible')return;
  const r=m.getBoundingClientRect();
  if(Math.abs(e.clientX-r.left-r.width/2)>14||Math.abs(e.clientY-r.top-r.height/2)>14)return;
  const y=spot.y??areas[f.area].feet;
  f.next=null;f.target={x:spot.x,y};f.tapSpot=spot.act?{...spot,y}:null;
 }
 // Small wooden fixtures use the painted object's existing footprint.
 function board(city){
  const rim=city?'edaf4b':'63c6c3',shade=city?'a44b2a':'237278';
  return svg(path('M4 8h7v29H4zM29 8h7v29h-7z',ink)+path('M6 10h3v25H6zm25 0h3v25h-3z','af673e')+
   path('M1 5h38v25H1z',ink)+path('M3 7h34v21H3z','7a3824')+path('M3 9h34v2H3zm0 7h34v1H3zm0 6h34v1H3z','bd7140')+
   path('M0 4h4V2h32v2h4v6H0z',ink)+path('M2 5h36v3H2z',shade)+path('M5 4h30v2H5z',rim)+
   path('M7 11h24v16H7z','472036')+path('M8 10h22v15H8z','d59753')+path('M9 10h20v13H9z',light)+
   path('M11 13h16v2H11zm0 4h12v1H11zm0 3h9v1h-9z','784438')+path('M24 20h5v8l-2-2-3 2z','9b2822')+path('M24 20h4v3h-4z','ed5334')+
   path('M3 10h3v4H3zm30 0h3v4h-3zM3 24h3v3H3zm30 0h3v3h-3z',rim)+path('M17 6l3-4 3 4-3 4z',ink)+path('M18 6l2-2 2 2-2 2z',rim),40)
 }
 function crate(){
  return svg(path('M1 7l22-5 16 6v26l-22 5-16-7z',ink)+path('M3 8l20-4 14 5-20 4z','e59948')+
   path('M3 10l14 5v21L3 31z','814127')+path('M19 15l18-4v21l-18 4z','b2602f')+path('M22 16h2v17h-2zm6-1h2v17h-2zm5-2h2v17h-2z','733724')+
   path('M19 16l16 15v-6L24 15zM19 30l17-16v5L20 35z','ed9949')+path('M3 13l14 5v2L3 15zm0 8 14 6v2L3 23z','502431')+
   path('M4 7l3-1 16 6v23l-4 1V14zm9-2 4-1 17 6v22l-4 1V11z','324359')+path('M19 13h3v4h-3zm11-2h3v4h-3zm0 18h3v3h-3zm-11 2h3v3h-3z',gold)+path('M5 25h8v5H5z',light)+path('M7 26h4v2H7z','bf4e32'),40)
 }
 function dress(f){
  for(const el of view.querySelectorAll('.salt-object')){
   const img=el.querySelector('img');if(!img)continue;
   const src=img.getAttribute('src');
   let drawing='';
   if(src===art['city-schedule']||src===art['salt-notice'])drawing=board(src===art['city-schedule']);
   else if(src===art['salt-cargo-crate'])drawing=crate();
   if(drawing){el.classList.add('field-fixture');el.insertAdjacentHTML('beforeend',drawing)}
   if(src===art['drown-wheel-fixed']||src===art['drown-wheel-seized']){
    el.classList.add('field-valve');
    const free=src===art['drown-wheel-fixed'];
    const rim=free?'<circle cx="10" cy="10" r="8" fill="none" stroke="#70dfbc" stroke-dasharray="3 9.57"/>':
     path('M3 5l2-2 12 12-2 2zM3 15L15 3l2 2L5 17z',ink)+path('M4 5l1-1 11 11-1 1zM4 15L15 4l1 1L5 16z','cf633f');
    const spindle=path('M7 7h6v6H7z',ink)+path('M8 8h4v4H8z',gold)+path('M8 8h3v1H8z',light);
    el.insertAdjacentHTML('beforeend','<span aria-hidden="true">'+svg(rim+spindle)+'</span>')
   }
   if(drawing||[art['drown-wheel-fixed'],art['drown-wheel-seized'],art['drown-sacks']].includes(src))el.classList.add('grounded-prop')
  }
  for(const s of f.spots){
   const el=spotAnchor(s);if(!el||!el.classList.contains('field-feature'))continue;
   const type=kind(s);
   if(type!=='inspect'){el.classList.add('field-service');el.insertAdjacentHTML('beforeend',icon(type))}
  }
 }
 function enter(f,previous){
  dress(f);
  // Intrinsic image sizes arrive after the first layout, even from cache.
  let queued=false;
  const refresh=()=>{
   if(queued)return;
   queued=true;
   requestAnimationFrame(()=>{queued=false;if(field===f&&mode==='field')positionFieldPrompt(f)})
  };
  for(const img of view.querySelectorAll('img'))if(!img.complete)img.addEventListener('load',refresh,{once:true});
  refresh();
  if(!previous||previous===f.area||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const badge=view.querySelector('.badge');
  badge?.animate([{opacity:.45,translate:'0 -4px'},{opacity:1,translate:'0 0'}],{duration:300,easing:'ease-out'});
  // Fade only scenery, never prompts or input.
  const veil=document.createElement('span');veil.className='road-fade';veil.setAttribute('aria-hidden','true');view.append(veil);
  const anim=veil.animate([{opacity:.5},{opacity:0}],{duration:285,easing:'ease-out'});
  anim.oncancel=anim.onfinish=()=>veil.remove();
 }
 return {sync,clearMark,placeMark,prompt,aim,enter};
})();

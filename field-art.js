// Field signs are decorative. Interaction, navigation and discovery still use the original spots.
const FieldArt=(()=>{
 const svg=(body,n=20)=>'<svg viewBox="0 0 '+n+' '+n+'" aria-hidden="true" shape-rendering="crispEdges">'+body+'</svg>';
 const path=(d,c)=>'<path fill="#'+c+'" d="'+d+'"/>';
 const gold='ffcf62',light='fff2bc',ink='21182a',aqua='77edda';
 const icons={
  errand:path('M2 1H18V19L10 15 2 19Z',ink)+path('M4 2H16V16L10 13 4 16Z',gold)+path('M6 4H14V13L10 11 6 13Z','a8412b')+path('M10 4L13 8 10 11 7 8Z',light),
  find:path('M8 0L11 6 17 9 11 12 8 19 5 12 0 9 5 6Z',ink)+path('M8 3L10 7 14 9 10 11 8 16 6 11 2 9 6 7Z',light)+path('M16 0L17 3 20 4 17 5 16 8 15 5 12 4 15 3Z',aqua),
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
  if(s.el?.classList.contains('shared-work'))return s.el.dataset.built==='0'?'gear':'talk';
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
  if(STEPPE.includes(f.area)){const o=Glass.objective();return o.area===f.area?at(o.x):null}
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
 const beacon=svg(path('M0 5L12 9 24 5 21 12 12 18 3 12Z',ink)+path('M2 7L12 11 22 7 20 11 12 16 4 11Z',gold)+path('M12 0l12 12-12 12L0 12z',ink)+path('M12 2l10 10-10 10L2 12z',gold)+path('M12 5l7 7-7 7-7-7z',ink)+path('M12 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z',aqua),24);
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
  markers(f);placeMark(f)
 }
 function clearNeighbours(f,x,px,py,width,height,left,right,ceiling){
  // A tap meant for the next villager must not land on this action.
  const ceilingPanel=panel.getBoundingClientRect();
  let minLeft=left,maxRight=right;
  for(const mark of view.querySelectorAll('.field-accent,.talk-mark')){
   if(!mark.offsetWidth||getComputedStyle(mark).visibility==='hidden')continue;
   const r=mark.getBoundingClientRect();
   if(r.bottom+4<py-height||r.top>py+4||r.right+6<px||r.left>px+width+6)continue;
   const above=r.top-8;
   const hitsPanel=px<ceilingPanel.right&&px+width>ceilingPanel.left&&above-height<ceilingPanel.bottom&&above>ceilingPanel.top;
   if(above-height>=ceiling&&!hitsPanel){py=above;continue}
   if(r.left<x)minLeft=Math.max(minLeft,r.right+8);
   else maxRight=Math.min(maxRight,r.left-8);
   const side=clamp(px,minLeft,maxRight-width);
   if(maxRight-minLeft>=width&&x>side+14&&x<side+width-14)px=side;
   else if(above-height>=ceiling)py=above
  }
  return [px,py]
 }
 function markBox(el){
  return (el.querySelector('.field-tile,.sluice-handle')||el).getBoundingClientRect()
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
  const type=category(f,f.spot)||kind(f.spot);
  f.prompt.innerHTML=icon(type);
  f.prompt.append(document.createTextNode(text));f.prompt.dataset.action=type;
 }
 function aim(f,e){
  // The whole pennant or speech bubble accepts a tap, even above the actor.
  for(const s of f.spots){
   if(s.when&&!s.when())continue;
   const el=spotAnchor(s);
   if(!el)continue;
   const icon=el.querySelector('.field-accent')||el.querySelector('.talk-mark');
   const target=el.id==='n-edda'?el:icon;
   if(!target||!target.offsetWidth||getComputedStyle(target).visibility==='hidden')continue;
   const r=target.getBoundingClientRect();
   const inside=Math.abs(e.clientX-r.left-r.width/2)<=Math.max(13,r.width/2)&&Math.abs(e.clientY-r.top-r.height/2)<=Math.max(13,r.height/2);
   if(!inside)continue;
   const y=s.y??areas[f.area].feet;f.next=null;f.target={x:s.x,y};f.tapSpot={...s,y};return
  }
  const spot=f.guideSpot,m=f.guideMark;
  if(!spot||(!spot.act&&spot.el!==f.npc&&spot.el?.id!=='n-tessa')||m?.hidden||m?.style.visibility!=='visible')return;
  const r=m.getBoundingClientRect();
  if(Math.abs(e.clientX-r.left-r.width/2)>14||Math.abs(e.clientY-r.top-r.height/2)>14)return;
  const y=spot.y??areas[f.area].feet;
  f.next=null;f.target={x:spot.x,y};f.tapSpot=spot.act?{...spot,y}:null;
 }
 // Indices follow the four rows of each field atlas. Only stationary actors
 // use this layer, leaving walking frames and the party's pose system intact.
 const residents={
  vale:['adaSteps','bramSteps','eddaSteps','orenSteps','pellSteps','pipSteps','wennaSteps','salt-brine-steps','salt-cantor-steps','salt-child-steps','salt-keeper-steps','salt-netter-steps','salt-raker-steps','drown-abel-steps','drown-ione-steps','drown-keeper-child-steps'],
  city:['city-carter-steps','city-worker-steps','city-marta-steps','city-smith-steps','city-wren-steps','city-warden-steps','drown-dace-steps','drown-guard-steps','salt-cutter-steps','drown-diver-steps','guardSteps','harrowSteps','city-hale-steps','salt-quell-steps','nellSteps','jem']
 };
 const frames=['plaque','mail','crate','stove','winch','lamp','notice','ledger','bell','hatch','sign','bench','bucket','pit','mooring','bowl'];
 const fittings={
  saltVillage:{27:'lamp',63:'crate',69:'bucket',87:'sign'},
  saltHarbour:{43:'sign'},saltLight:{89:'mooring'},
  dChannel:{72:'bell'},dGallery:{47:'stove'},dVaults:{62:'plaque',50:'crate'},dEngine:{60:'winch'},
  cRow:{42:'stove',64:'ledger',74:'sign',86:'notice'},
  cFoundry:{55:'pit',80:'hatch',88:'sign'},cHall:{22:'hatch',63:'ledger'},cTower:{69:'bell'},
  fPost:{19:'stove'},fSpan:{14:'bowl',51:'lamp',88:'winch'},fRopes:{76:'winch'},
  fBelow:{6:'mail',17:'bench',30:'crate',83:'winch'},fCourt:{24:'plaque',48:'sign'}
 };
 function tile(el,atlas,index){
  const item=document.createElement('span');
  item.setAttribute('aria-hidden','true');item.className='field-tile';
  item.style.backgroundImage='url('+art['field20-'+atlas]+')';
  item.style.backgroundPosition=(index%4*100/3)+'% '+((index>>2)*100/3)+'%';
  el.prepend(item)
 }
 function dressCast(f){
  for(const el of f.npcs){
   const key=el.id==='city-n-worker-25'?'jem':el.dataset.travelSheet;
   for(const [atlas,keys] of Object.entries(residents)){
    const n=keys.indexOf(key);if(n<0)continue;
    el.classList.add('field-resident');tile(el,atlas,n);
   }
  }
 }
 function fitObject(f,s,el){
  if(el.classList.contains('trail-find')){
   const find=['tollhouse','grain','saltLight','dPipes','cFoundry','village','grain','saltVillage','dGallery','cRow'];
   const n=find.indexOf(f.area,s.label==='Explore passage'?5:0);
   if(s.label!=='Open chest'&&n>=0){
    el.classList.add('field-discovery');tile(el,'finds',n)
   }
   return
  }
  let name=fittings[f.area]?.[s.x];
  if(el.classList.contains('field-feature')){
   if(/look east|western road/i.test(s.label))name='sign';
   if(/lift to/i.test(s.label))name='winch';
   if(!name)name=({gear:'winch',exit:'sign',rest:'stove',read:'notice'})[kind(s)]||'bench';
  }else{
   if(!el.classList.contains('salt-object'))return;
   const src=el.querySelector('img')?.getAttribute('src');
   if(src===art['city-schedule'])name=/Ring/.test(s.label)?'bell':'notice';
   else if(src===art['salt-notice'])name='notice';
   else if(src===art['salt-cargo-crate'])name='crate';
   else if(src===art['drown-ledger'])name='ledger';
   else if(!['pit','notice'].includes(name))return;
  }
  const size=({plaque:12,mail:8,crate:10,stove:13,winch:12,lamp:12,notice:13,ledger:12,bell:14,hatch:11,sign:12,bench:14,bucket:8,pit:14,mooring:11,bowl:9})[name];
  el.dataset.fixture=name;el.classList.add('field-furnishing');
  el.style.height=size+'%';el.style.width='auto';el.style.aspectRatio='1';
  if(el.classList.contains('field-feature')||el.classList.contains('city-desk')){
   const y=f.area==='dVaults'?s.y+.3:s.y-2.5;
   el.style.top=y+'%';el.style.zIndex=String(Math.round(y*10))
  }
  if(name==='sign'&&/west|descend|to the village/i.test(s.label))el.classList.add('westward');
  if(f.area==='saltVillage'&&s.x===63)tile(el,'finds',13);
  else if(f.area==='cRow'&&s.x===86)tile(el,'finds',14);
  else if(f.area==='fBelow'&&s.x===83&&state.frostbell?.brake)tile(el,'finds',15);
  else tile(el,'objects',frames.indexOf(name));
 }
 // A gold pennant marks an optional errand. A glint belongs to a find.
 function category(f,s){
  if(f.guideSpot===s)return 'quest';
  if(s.el?.classList.contains('trail-find')||/Search the shelter|Inspect the mailbag|between lamps|marked crate|hoofprints|chalk mark|bronze tooth/i.test(s.label))return 'find';
  if(/give Jem|bunk ledger|workers’ burns|locked store|names on the sacks|top store|coughing keeper|treat Abel|fevers|pot at the well|inn sign|salt-rakers|check Nessa|heavy crate|haul the|letter|rig the sea gate|crew list|foreman|Hollin carter|feed the late crew|whistle|splint|help Wenna/i.test(s.label))return 'errand';
  return ''
 }
 function markers(f){
  for(const s of f.spots){
   const el=spotAnchor(s);if(!el||s.when&&!s.when())continue;
   if(el.tagName==='IMG'){
    el.classList.toggle('field-sheen',category(f,s)==='find'&&!state.seen?.[f.area+'|'+s.label]);
    continue
   }
   const tag=category(f,s),active=!state.seen?.[f.area+'|'+s.label];
   const marked=tag==='find'||active&&tag==='errand';
   let mark=el.querySelector('.field-accent');
   if(!marked){mark?.remove();continue}
   if(!mark){
    mark=document.createElement('span');mark.className='field-accent';mark.setAttribute('aria-hidden','true');el.append(mark)
   }
   mark.dataset.type=tag;mark.innerHTML=svg(icons[tag])
  }
 }
 function dress(f){
  for(const el of view.querySelectorAll('.salt-object')){
   const img=el.querySelector('img');if(!img)continue;
   const src=img.getAttribute('src');
   if(src===art['drown-wheel-fixed']||src===art['drown-wheel-seized']){
    el.classList.add('field-valve');
    const free=src===art['drown-wheel-fixed'];
    const rim=free?'<circle cx="10" cy="10" r="8" fill="none" stroke="#70dfbc" stroke-dasharray="3 9.57"/>':
     path('M3 5l2-2 12 12-2 2zM3 15L15 3l2 2L5 17z',ink)+path('M4 5l1-1 11 11-1 1zM4 15L15 4l1 1L5 16z','cf633f');
    const spindle=path('M7 7h6v6H7z',ink)+path('M8 8h4v4H8z',gold)+path('M8 8h3v1H8z',light);
    el.insertAdjacentHTML('beforeend','<span aria-hidden="true">'+svg(rim+spindle)+'</span>')
   }
   if([art['drown-wheel-fixed'],art['drown-wheel-seized'],art['drown-sacks']].includes(src))el.classList.add('grounded-prop')
  }
  dressCast(f);
  if(f.area==='grain'){
   const pin=view.querySelector('.cart-pin'),fire=view.querySelector('.fire');
   if(pin)tile(pin,'finds',10);
   if(fire)tile(fire,'finds',12)
  }
  for(const s of f.spots){
   if(s.label==='Talk to Edda')s.el=document.getElementById('n-edda');
   const el=spotAnchor(s);if(el)fitObject(f,s,el)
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
 const legend=()=>'<span class="field-key">'+[['quest','Main quest'],['errand','Side task'],['find','Discovery'],['talk','Conversation']].map(([key,label])=>'<span>'+svg(icons[key])+label+'</span>').join('')+'</span>';
 return {sync,clearNeighbours,clearMark,placeMark,prompt,aim,enter,legend};
})();

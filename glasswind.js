// Act II · What the wind carries
const Glass=(()=>{
 const s=()=>state.glasswind||{},family=()=>state.frostbell?.haul==='families',pell=()=>salt().recruit==='pell';
 const names=['Kite Yard','Forkmast Ridge','Spool Cut','The Weighhouse','Signal Tor'];
 STEPPE.forEach((id,i)=>{
  art[id]='assets/glasswind/'+id+'.webp';
  areas[id]={art:id,name:names[i],feet:85,top:80,bottom:91,start:6,size:21};
  ratios[id]=2.75;fronts[id]=.94;AT[id]='At '+names[i];
  needs[id]=[id,'townSteps','maraSteps','salt-child-steps','city-worker-steps','city-carter-steps','salt-netter-steps','peak-cart','peak-drum','wagon','brineFace','tessaFace','ilyanFace','wennaFace','pellFace']
 });
 function commit(change){state.glasswind={...s(),...change};save()}
 function menu(title,body,actions){
  cancelAnimationFrame(raf);held.clear();mode='dialog';field.prompt.hidden=true;panel.style.minHeight='';
  controls('Glasswind Steppe',title,body,actions)
 }
 const back=()=>backToField(),chat=lines=>()=>cityLines(lines,back);
 function finish(key,msg,xp=0){
  const note=xp?' · '+xpNote(xp)+'2 marks':'';
  if(xp)award('glass/'+key,xp,msg,false);
  commit({[key]:true});openField(field.area,null,msg+note)
 }
 function depart(){
  persistField();
  if(s().arrived)return openField('gYard',9);
  const travel=ride=>{
   commit({arrived:true,ride,helper:family()?'watcher':'driver'});
   go('gYard',10,85,ride==='alone'?'A paper shadow crosses the paving.':ride==='Brine'?'Brine points to a child winding a wooden reel.':'The handlers have left a wrench by the brake.')
  };
  const recruit=pell()?'Pell':'Wenna';
  menu('Through the pass',family()?'Orra’s watcher opens the ridge gate. A request for spring seed goes with you.':'The provision cart has two seats for you. Kit hands you six letters for the shelter.',[
   ['Ride with Brine',()=>cityLines([['Brine','Know how to sail a cart?'],['Rowan','We’re a long way from the sea.'],['Brine','Watch the child with the wooden reel. Same wind.']],()=>travel('Brine'))],
   ['Sit with '+recruit,()=>cityLines([[recruit,pell()?'Listen to the axle on the turn. Hear that double knock?':'See the rope on the load? We tie our nets the same way.'],['Rowan','Can you show me?'],[recruit,'Here. Keep the wrench.']],()=>travel(recruit))],
   ['Arrive now',()=>travel('alone')],['Stay',back]])
 }
 function objective(){
  const g=s(),at=(area,x,here)=>({area,x,here,goal:here});
  if(!g.arrived)return at('fPost',91,'Meet the Glasswind guide east of Orra.');
  if(!g.tested)return at('gYard',45,'Test the brass reel beside the launch rails.');
  if(!g.winch){
   if(field?.area==='gScale'||state.scene==='gScale')return at('gScale',46,'Stop the winch. Brace the cart on the second pull.');
   const a=partyArea();
   if(a==='gCut'||a==='gRidge')return at(a,88,'Walk east to the Weighhouse.');
   return at('gYard',82,'Take the ridge or Spool Cut to the Weighhouse.')
  }
  if(!g.warning)return at('gTor',76,'Choose who to warn before the dust arrives.');
  if(!g.returned)return at('gYard',26,'Check on the child at the launch rails.');
  if(!g.rescue)return g.warning==='convoy'?at('gCut',64,'Take a repair line to the hut crew.'):at('gRidge',64,'Find the missing driver by the forked mast.');
  if(!g.done)return at('gYard',61,'Bring the roll call to the yard keeper.');
  return at('gYard',61,'Glasswind complete. Visit the keeper or explore the Steppe.')
 }
 function routes(){
  const g=s(),r=[['fPost','gYard','Meet the guide east of Orra',state.frostbell?.briefed],['gYard','fPost','Return west to Kettle Post',1]];
  for(const id of ['gRidge','gCut']){
   const ridge=id==='gRidge';
   r.push(['gYard',id,ridge?'Use the ridge gate by the awning':'Take the ramp to Spool Cut',g.tested],
    [id,'gYard','Go west to the yard',1],[id,'gScale','Go east to the Weighhouse',1],
    ['gScale',id,ridge?'Take the west ridge path':'Use the western steps to Spool Cut',1])
  }
  return [...r,['gScale','gTor','Go east to Signal Tor',g.winch],['gTor','gScale','Walk west to the scales',1],['gTor','gYard','Ride the return line by the mast',g.warning],['gYard','gTor','Ride the return line at the east post',g.warning]]
 }
 function exit(a,dir){
  const g=s();
  if(dir<0)return {gYard:['fPost',87],gRidge:['gYard',81],gCut:['gYard',69],gScale:[g.path==='gCut'?'gCut':'gRidge',91],gTor:['gScale',89]}[a];
  return {gYard:g.tested&&['gRidge',7],gRidge:['gScale',6],gCut:['gScale',6],gScale:g.winch&&['gTor',7]}[a]
 }
 function travel(id,x){
  if(id==='gRidge'||id==='gCut')commit({path:id,[id]:true});
  go(id,x,85)
 }
 function tick(f){
  if(f.area==='gScale'&&!s().winch&&f.x>48){
   f.x=48;persistField();mode='approach';held.clear();f.prompt.hidden=true;encounter();return true
  }
  const next=f.x<2.5?exit(f.area,-1):f.x>97.5?exit(f.area,1):null;
  if(next){travel(...next);return true}return false
 }
 function text(f,msg,spot){
  controls('Act II · Glasswind',areas[f.area].name,msg||f.spot?.hint||guide()?.text||objective().here,spot);
  panel.classList.toggle('salt-route',!spot.length)
 }
 function signal(){
  const confirm=warning=>{
   const convoy=warning==='convoy';
   menu('One signal',convoy?'The tower reaches the convoy. Two hut crews will take shelter late.':'The paper kite reaches the huts. The convoy will be stranded on the ridge.',[
    ['Send warning',()=>{
     commit({warning});award('glass/warning',45,'One warning',false);
     WindArt.signal(convoy);
     cityLines([['',convoy?'The bronze line pulls taut. The wagons turn together. Beyond them, two cook fires still burn.':'Red paper climbs over the bluffs. The hut doors close in time. The road disappears in dust.'],
      ['Ilyan',convoy?'I can see the huts. They can’t see us.':'The last wagon stopped. Someone will have to go back for it.']],()=>openField('gTor',74,'The return line is open by the west mast.'))
    }],['Reconsider',signal]])
  };
  menu('The dust front','One clear gust remains. The tower faces the convoy road. A hand-launched kite can reach the huts.',[
   ['Tower · Convoy',()=>confirm('convoy')],['Kite · Huts',()=>confirm('huts')],['Leave',back]])
 }
 function repair(){
  const g=s();
  if(g.pattern)return chat([['','The child has sewn the split sun onto every return sling. “The paper man liked this one best.”']])();
  const tryIt=right=>right?cityLines([['','The short rib slides under the long one. The tail lifts clear of the paving.'],['Rowan','The split sun. I’ll draw it in my journal.']],()=>finish('pattern','Split sun · Return line pattern',20)):menu('The kite rolls','The tail is heavier than the nose. Try setting the knot above the crossing.',[['Try again',repair],['Leave',back]]);
  menu('The child’s kite','The tail drags. Which way should the bridle knot move to lift it?',[
   ['Above the crossing',()=>tryIt(true)],['Toward the tail',()=>tryIt(false)],['Leave',back]])
 }
 function setup(f){
  const a=f.area,g=s(),convoy=g.warning==='convoy';
  view.classList.add('peak-field','salt-scene','steppe-field');view.style.setProperty('--peak-ratio',2.75);
  document.querySelector('header small').textContent='ACT II · GLASSWIND';f.foes=[];
  const actor=(key,x,h=17)=>npc('gw-'+key+x,key+'-steps',x,83,x>50?-1:1,h);
  const spot=(x,label,fn,el,hint)=>f.spots.push({x,y:85,r:4.8,label,el:el||fieldFeature(x,79),hint,act:()=>{persistField();fn()}});
  WindArt.field(a,g);
  if(a==='gYard'){
   const child=actor('salt-child',26,14);
   spot(26,g.warning&&!g.returned?'Check the roll call':'Help wind the paper kite',g.warning&&!g.returned?()=>cityLines([
    ['',convoy?'A torn kite lies in the child’s lap. Two places on the hut bench are empty.':'The yard is full of families sharing the last loaf. The provision cart is missing.'],
    ['Rowan',convoy?'I’ll carry a spare line through Spool Cut.':'I’ll find the driver on the ridge.']],()=>finish('returned',convoy?'Find the hut crews in Spool Cut.':'Look for the driver on Forkmast Ridge.')):repair,child);
   spot(45,'Test the brass reel',()=>{
    WindArt.lock();
    cityLines([['','The child hums two notes. A third comes from the tower. A bronze tooth catches the reel.'],['Mara','The paper kite’s still up. No metal on that little wooden reel.'],['','“An old man listened to the tower all afternoon,” says the child. “He wrote it down on big paper.”']],()=>finish('tested','Two routes open east of the keeper.'))
   },WindArt.reel(45));
   const keeper=actor('city-worker',61);
   spot(61,g.rescue&&!g.done?'Deliver the roll call':'Talk to the yard keeper',g.rescue&&!g.done?()=>cityLines([
    ['','Every name has a mark beside it. The keeper puts the tower key on the table.'],
    ['Mara','Keep the brakes. Give every crew a release.'],
    ['Ilyan','And teach the signal to the children. They’re the ones looking up.'],
    ['Rowan',g.cargo?'The medicine made it through. I can take a receipt back to Aster.':'We saved the drivers. I’ll carry the request for fresh medicine myself.']
   ],()=>{commit({done:true});award('glass/roll',50,'All names answered',false);openField(a,58,'Glasswind complete · All names answered.')}):chat([['',g.done?'Two keys hang on the board now. One for the tower and one for the huts.':g.helper==='watcher'?'Orra’s watcher has opened the ridge gate. The letter for Aster asks for spring seed.':'The driver has left six letters on the provision cart. The lower shelter is waiting.']]),keeper);
   if(g.tested){
    spot(70,'Take Spool Cut',()=>travel('gCut',8),null,'Low path · Follow the medicine cart.');
    spot(82,'Take Forkmast Ridge',()=>travel('gRidge',8),null,'High path · See the tower and the brakes.')
   }
   if(g.warning)spot(93,'Ride to Signal Tor',()=>travel('gTor',23),WindArt.post(93,g.pattern));
   if(convoy||g.rescue)WindArt.cart(13);
   if(g.warning&&(!convoy||g.rescue)){actor('salt-netter',34);actor('city-carter',53)}
  }
  if(a==='gRidge'||a==='gCut'){
   const ridge=a==='gRidge';
   spot(25,'Inspect the scarred post',chat([['','Two deep grooves cross the wood. A dispatch bears Voss’s seal. “After the two lines crossed we lost three drivers. Fit a common brake.”']]),WindArt.post(25,false));
   spot(44,ridge?'Watch the third bell':'Read the medicine order',()=>{
    if(ridge)WindArt.lock();
    cityLines(ridge?[['Ilyan','Watch the teeth. Low, low, high. Every brake drops at once.'],['Mara','A good way to prevent a collision. A bad way to stop a cart halfway up a hill.']]:[['Tessa','“Three houses down with fever. Send medicine before the next dust front.”'],['Rowan','The order is still tied to the cargo.']],()=>finish(ridge?'bell':'medicine',ridge?'Every bronze brake answers the tower.':'Medicine identified on the load.'))
   },ridge?WindArt.reel(44):WindArt.cart(44));
   if(ridge)WindArt.reel(73);
   if(g.returned&&!g.rescue&&(ridge?!convoy:convoy)){
    spot(64,ridge?'Help the stranded driver':'Carry the repair line',()=>cityLines([
     ['Rowan',ridge?'Loop it round the fork. We can pull the wheel clear.':'Two tugs if you can hear me.'],
     ['',ridge?'The wheel rises out of the dust. The driver strikes a chalk mark beside her name.':'The rope jerks twice. Two crews emerge from the cut, tied together at the waist.'],
     ['Tessa',g.cargo?'All the bottles are here. I’ll see to the fever cases.':'The bottles broke. Boil water while I send for another crate.']
    ],()=>finish('rescue','Return to the keeper in Kite Yard.',35)),actor(ridge?'city-carter':'salt-netter',64))
   }
   spot(88,'Enter the Weighhouse',()=>travel('gScale',8))
  }
  if(a==='gScale'){
   spot(14,'West · Spool Cut',()=>travel('gCut',89));spot(26,'West · Forkmast Ridge',()=>travel('gRidge',89));
   if(!g.winch){
    const drum=unit('wind-drum','peak-drum',62,15,22);
    spot(46,'Stop the runaway winch',encounter,drum,'Strike the pawl first. Brace the load on the second pull.')
   }else{
    spot(52,'Discuss the brake',()=>menu('One file, two grooves','Mara turns the file over in her hand.',[
     ['Ask Mara',chat([['Mara','I could file this tooth off in a minute. But the next cart might meet a line coming the other way.']])],
     ['Ask Ilyan',chat([['Ilyan','A shared brake saved lives. The trouble is who gets to release it.']])],['Leave',back]]),WindArt.reel(52));
    spot(82,'Climb to Signal Tor',()=>travel('gTor',9))
   }
  }
  if(a==='gTor'){
   if(g.warning)spot(19,'Ride back to Kite Yard',()=>travel('gYard',31),WindArt.post(19,g.pattern));
   spot(76,g.warning?'Read the signal':'Choose a warning',g.warning?chat([['',convoy?'The convoy flag flies above the tower.':'A paper sun flies above the huts.']]):signal,WindArt.reel(76))
  }
 }
 function encounter(){
  const r=pell()?'Pell':'Wenna';
  menu('Runaway winch',r+(pell()?' wedges the bent axle.':' whistles to the handlers. ')+' You have one safe turn. Attack the pawl, then Brace cart in round two to save the medicine.',[
   ['Stop the winch',()=>startBattle('glass',{kind:'haulage'})],['Step back',()=>openField('gScale',36)]])
 }
 function notes(save,note,job){
  const g=save.glasswind;if(!g?.arrived)return;
  note(true,'Glasswind Steppe',g.helper==='watcher'?'Orra sent a watcher. Six families came up and Aster owes spring seed.':'The seed cart gave us a ride. Kit sent letters to the families below.');
  note(g.ride&&g.ride!=='alone','Over the pass',g.ride==='Brine'?'Brine pointed out the wooden reel.':g.ride+' showed me how to steady a load.');
  note(g.bell,'Forkmast Ridge','The third bell locks every metal brake.');
  note(g.medicine,'Spool Cut','Three houses asked for fever medicine.');
  note(g.pattern,'Split sun ☀','The child showed me how to lift a heavy tail. The return sling carries the pattern.');
  note(g.winch,'The Weighhouse',g.cargo?'We braced the cart and saved the medicine.':'The cart tipped. We need fresh medicine.');
  note(g.warning,'The dust front',g.warning==='convoy'?'We warned the convoy. Two hut crews missed the signal.':'We warned the huts. The driver took cover on the ridge.');
  note(g.rescue,'The last names',g.warning==='convoy'?'The repair line brought both hut crews back.':'We lifted the wheel and brought the driver home.');
  note(g.done,'Two keys','The huts and the tower can both release the brake.');
  if(!g.pattern)job('gYard','Help the child trim the paper kite.');
  if(g.tested&&!g.bell)job('gRidge','Watch the brakes at the third bell.');
  if(g.tested&&!g.medicine)job('gCut','Check the request on the mail cart.')
 }
 function chart(){
  const g=s(),pts=[[112,264],[338,126],[338,382],[553,258],[733,148]];
  let svg='<svg class="world-svg district" viewBox="0 0 840 510" role="group" aria-label="Glasswind Steppe"><image href="'+art.gRidge+'" width="840" height="510" preserveAspectRatio="xMidYMid slice"/><rect width="840" height="510" fill="#13203b" opacity=".48"/>'+mapTitle('Glasswind Steppe');
  svg+=mapRoad('M112 264 Q214 129 338 126 Q485 143 553 258',g.gRidge?'walked':'unknown');
  svg+=mapRoad('M112 264 Q230 388 338 382 Q445 400 553 258',g.gCut?'walked':'unknown');
  svg+=mapRoad('M553 258 Q679 272 733 148',g.winch?'walked':'blocked');
  if(g.warning)svg+=mapRoad('M733 148 Q619 493 417 467 Q166 448 112 264','walked','lift');
  pts.forEach(([x,y],i)=>{const id=STEPPE[i];svg+=mapPin(id,{x,y,name:names[i]},'visited',39,id===chartArea())});
  return svg+mapBorder(840,510)+'</svg>'
 }
 const advice=c=>c.secured?'Load safe. Break the winch.':c.lost?'Cargo lost. Stop the winch to save the crew.':!c.loose?'Attack the pawl: while it holds, hits on the winch are halved and the cable lashes harder. Brace the cart in round two.':c.round===1?'Pawl open. Brace the cart next round.':'Brace cart · Save the load instead of attacking.';
 Records.register([['glass-drive','Haulage winch','peak-drum','forge','Brace the cart before the second pull.'],['glass-pawl','Brake pawl','peak-cart','steel','Attack the pawl to free the brake.']]);
 FIGHTS.glass={
  party:saltParty,bench:saltBench,techs:true,chooseOrder:()=>true,area:()=> 'gScale',
  bg:()=> 'gScale',label:()=> 'The Weighhouse',assets:()=>['gScale','peak-drum','peak-cart',...['drum','cart'].flatMap(id=>[0,1,2].map(i=>'peak-'+id+'-'+i))],
  classes:()=>['salt-battle','arena-grounded','peak-battle','glass-battle'],heroClass:'salt-hero',heroAt:FIGHTS.frost.heroAt,
  foes:()=>[
   {uid:'fr0',k:'drive',species:'glass-drive',name:'Haulage winch',short:'Winch',hp:370,aff:'forge',art:'peak-drum',x:64,bottom:23,h:30,anchored:true},
   {uid:'fr1',k:'pawl',species:'glass-pawl',name:'Brake pawl',short:'Pawl',hp:64,aff:'steel',art:'peak-cart',x:83,bottom:24,h:21,anchored:true}
  ],
  setup(c){c.boss=true},
  plans(c){
   const [w,p]=c.foes,r=c.round,team=aliveHeroes(c),t=team[(r-1)%team.length];
   p.plan=saltWait(c.loose?'Unlatched':'Attack to unlatch');
   if(r===1)w.plan=saltWait(pell()?'Snag · Pell wedges the axle':'Snag · Wenna gets slack');
   else if(r===2)w.plan=saltStrike(t,32,'Drag 32 → '+c.heroes[t].name,{danger:true});
   // While the pawl holds, the cable is wound tight and lashes harder.
   else if(r%2){const d=c.loose?24:34;w.plan={act:'sweep',targets:team,dmg:d,danger:true,chip:'Cable sweep '+d+' → all'}}
   else{const d=c.loose?38:48;w.plan=saltStrike(t,d,'Snap '+d+' → '+c.heroes[t].name,{danger:true})}
  },
  intent:c=>c.foes[0].plan.chip+' · '+(c.secured?'Safe':c.lost?'Load lost':c.loose?'Pawl open':'Attack pawl'),
  tip:advice,foeStrike:FIGHTS.frost.foeStrike,
  // Latched, the pawl locks the drum's teeth, and the winch shrugs off half of everything.
  halves:(c,f)=>f.k==='drive'&&!c.loose&&'The latched pawl locks the drum: halved.',
  targetNote:(c,f)=>f.k==='drive'&&!c.loose?'Locked: halved until the pawl opens.':'',
  foeTags:(c,f)=>f.k==='drive'&&!c.loose?'<em class="tag shield">Locked ½</em>':'',
  extraButtons:c=>c.loose&&c.round===2&&!c.secured?[['Brace cart',()=>menuBrace(c)]]:[],
  command:{brace(c,H,lines){
   c.secured=true;c.guards[c.actor]=true;c.foes[0].exposed=true;
   spark(c.actor,'#ffe498','ward');sfx('guard');lines.push(H.name+' secures the load and guards. The axle is exposed.');
  }},
  afterHit(c,H,cmd,f,lines){
   if(f.k==='pawl'&&(cmd==='attack'||!f.hp)&&!c.loose){
    c.loose=true;f.plan=saltWait('Pawl open');lines.push('Latch released. Brace cart in round two.')
   }
   if(!c.foes[0].hp&&c.foes[1].hp){c.foes[1].hp=c.foes[1].show=0;foeDown(c.foes[1])}
  },
  afterFoes(c,lines){
   if(c.round===2&&!c.secured){c.lost=true;lines.push('The crates fall. Save the crew!')}
  },
  retry:()=>startBattle('glass',{kind:'haulage',retry:true}),
  stepBack:()=>openField('gScale',35),
  async victory(c){
   state.position={area:'gScale',x:58,y:85};
   commit({winch:true,cargo:!!c.secured});
   await victoryCard(c.secured?'Medicine secured':'Crew rescued',[['glass/winch',90,'Haulage winch']]);
   cityLines([['Tessa',c.secured?'Not a bottle broken. We can still make the delivery.':'Glass everywhere. We’ll boil water and ask the next cart for more.'],
    ['Mara','I can file that tooth off in a minute.'],['Ilyan','Remember the two grooves?'],['Mara','I remember. That’s why I haven’t done it.']],()=>openField('gScale',58,'Follow the east road to Signal Tor.'))
  }
 };
 function menuBrace(c){
  if(busy||c!==combat||c.step!=='cmd')return;
  const box=document.createElement('dialog');box.className='road-book cart-choice';
  box.innerHTML='<header><strong>Brace cart</strong></header><p>Keep the medicine safe and Guard. This uses your turn.</p><button>Brace now</button><button>Back</button>';
  box.onkeydown=e=>e.stopPropagation();box.onclose=()=>box.remove();
  box.querySelector('button').onclick=()=>{box.close();if(c===combat&&c.round===2&&!c.secured)act('brace')};
  box.lastChild.onclick=()=>box.close();document.body.append(box);box.showModal()
 }
 return {depart,routes,objective,text,tick,setup,exit,notes,chart,advice}
})();
bootGame();

// The Drowned Station, Act I's second region: a half-sunk bronze signal station in the bay, its tide, its keepers,
// the route ledgers that record the Sinking, and the Tide Engine. It reuses Saltmere's field and battle code.
const DROWN='assets/drowned/';
const stn=()=>state.drowned||{};
const tide=()=>stn().tide==='low'?'low':'high';
const drownCommit=flags=>{Object.assign(state.drowned??={},flags);save()};
const DROWN_ART={dChannel:'channel',dGallery:'gallery',dPipes:'pipes',dVaults:'vaults',dEngine:'engine'};
const TIDAL=['dPipes','dVaults'];
const drownNames=['The Channel','The Roof Gallery','The Pipe Hall','The Ledger Vaults','The Engine Deep'];
// Where the party walks in each area: the feet line and the band around it. The Pipe Hall and the vaults have one for
// each tide: at high water the hall is walked along its upper catwalk, and the vaults along a plank walkway.
const DROWN_FLOOR={dChannel:{feet:71.5,top:70,bottom:73},dGallery:{feet:66,top:63,bottom:70},
 dPipes:{low:{feet:74,top:72,bottom:76.5},high:{feet:55.6,top:55,bottom:56.5}},
 dVaults:{low:{feet:69,top:67,bottom:71.5},high:{feet:67.6,top:67,bottom:68.6}},
 dEngine:{feet:73,top:70,bottom:76.5}};
const floorNow=area=>{const f=DROWN_FLOOR[area];return f.feet?f:f[tide()]};
for(const [i,area] of DROWNED.entries()){
 areas[area]={get art(){return 'drown-'+DROWN_ART[area]+(TIDAL.includes(area)?'-'+tide():'')},name:drownNames[i],
  get top(){return floorNow(area).top},get bottom(){return floorNow(area).bottom},get feet(){return floorNow(area).feet},start:5,size:22};
 ratios[area]=2;
 Object.defineProperty(fronts,area,{get(){return (floorNow(area).feet+9)/100},enumerable:true,configurable:true});
 needs[area]=['townSteps','maraSteps'];
}
for(const n of ['channel','gallery','pipes-low','pipes-high','vaults-low','vaults-high','engine','arena','ending','ione-steps','abel-steps','keeper-child-steps','guard-steps','diver-steps','dace-steps','governor'])art['drown-'+n]=DROWN+n+'.webp';
for(const n of ['wheel-seized','wheel-fixed','pipe-mouth','ledger','gauge-low','gauge-high','flare','sacks','mark4'])art['drown-'+n]=DROWN+n+'.png';
for(const n of ['valve-stand','chalk-desk'])art['drown-'+n]=DROWN+n+'.webp';
for(const [who,id] of [['Ione','ione'],['Abel','abel'],['Dace','dace']]){art[id+'Face']=DROWN+id+'-face.webp';speakerPortraits[who]=id+'Face'}
// Battle frames: 0 ready, 1 wind-up, 2 strike. The engine: 0 intake, 1 pressure, 2 discharge.
for(const [id,top] of [['lamprey',.29],['sentry',.11],['diver',.18],['dace',.02],['tide-engine',.03]]){
 const set='d-'+id;FRAMESETS[set]={n:3,top};FRAME_OF['drown-'+id]=set;art['drown-'+id]=DROWN+id+'-0.webp';
 for(let i=0;i<3;i++)art[set+'-'+i]=DROWN+id+'-'+i+'.webp';
}
FOE_POSE['d-lamprey']=p=>p.act==='latch'?1:0;
FOE_POSE['d-sentry']=p=>p.act==='strike'?1:0;
FOE_POSE['d-diver']=p=>p.act==='flare'?1:0;
FOE_POSE['d-tide-engine']=p=>p.act==='pressure'?1:p.act==='discharge'&&p.dmg?2:0;

const IONE={who:'Ione'},ABEL={who:'Abel'},DACE={who:'Dace'},TAM={who:'Tam'},GUARD={who:'Garrison guard'},SELLA={who:'Sella'};
const drownRecruit=()=>salt()?.recruit;

// ───────── Keepsakes from the station's side quests ─────────
KEEPSAKES.push(
 {id:'lavender',region:'drowned',name:()=>'Dried sea-lavender',got:()=>stn().lung==='done',from:'Abel, for treating the keepers’ damp lung',
  text:'Tessa’s Prepare also restores 6 HP to everyone it readies.',hint:'A young keeper in the Roof Gallery has a cough that won’t go.'},
 {id:'whistle',region:'drowned',name:()=>'The keeper’s brass whistle',got:()=>stn().trapped==='done',from:'Sella, for guiding her out of the pump room',
  text:'The far bell tolls every third round instead of every fourth.',hint:'Someone is tapping on a pipe, deep in the station.'},
 {id:'hardtack',region:'drowned',name:()=>'Hardtack ration',got:()=>!!stn().stores,from:()=>drownRecruit()==='wenna'?'the garrison guard, for the Saltmere sacks':'Brine’s boat stores, carried up by Pell',
  text:'Heroes on the bench recover 5 HP every round.',hint:'The keepers’ stores are worth a look once you know the head keeper.'});

// ───────── Pair talks at the Keepers’ Mess ─────────
{
 const d=()=>state.drowned||{};
 TALKS.push(
  ['Mara and Brine',[
   {...BRINE,text:'You turned that wheel like you were born in a sluice house.'},
   {...MARA,text:'A wheel’s a wheel. Somebody wedged it so it would look broken. That’s the part I didn’t like.'},
   {...BRINE,text:'On the coast we’d call that a lazy thief. Doesn’t want your boat, just wants you not to have it.'},
   {...MARA,text:'Voss runs everything that way. If it isn’t his, it’s nobody’s.'},
   {...BRINE,text:'Then we keep unjamming things until he runs out of wedges.'}
  ],()=>!!d().wheel],
  ['Ilyan and Tessa',[
   {...ILYAN,text:'You sat with Abel for an hour after he fell asleep.'},
   {...TESSA,text:'Wet lung turns in the night. I wanted to hear it turn the right way.'},
   {...ILYAN,text:'Did it?'},
   {...TESSA,text:'It did. He told me he’ll be head keeper one day. I told him to learn to cough quietly first.'},
   {...ILYAN,text:'You like him.'},
   {...TESSA,text:'I like anyone who’s brave about the small things. The big ones are easy to be brave about.'}
  ],()=>!!d().lung],
  ['Brine and Wenna',[
   {...WENNA,text:'You’ve fished out past the shoal. My husband never would.'},
   {...BRINE,text:'Your husband had a boat worth keeping. Mine’s held together with my mother’s knots.'},
   {...WENNA,text:'When this is done, come to supper. Pip will want to see the harpoon.'},
   {...BRINE,text:'Pip can see it from across the room. I’ll bring fish.'}
  ],()=>!!d().arrived&&drownRecruit()==='wenna'],
  ['Brine and Pell',[
   {...PELL,text:'Saltmere bread and Hollin flour. I’ve carted both. You’d think the coast and the inland were different countries.'},
   {...BRINE,text:'They might as well be. The road between them has been under water for a hundred years.'},
   {...PELL,text:'And now we know who put it there.'},
   {...BRINE,text:'Good people, by the sound of that ledger. Doesn’t make the walk any shorter.'}
  ],()=>!!d().arrived&&drownRecruit()==='pell']
 );
}

const drownArtNeeds={
 dChannel:['drown-mark4','drown-sacks','salt-brine-steps','salt-boat','brineFace','ioneFace','drown-ending','pellFace'],
 dGallery:['drown-ione-steps','drown-abel-steps','drown-keeper-child-steps','drown-guard-steps','drown-sacks','salt-notice','ioneFace','abelFace','wennaFace'],
 dPipes:['bridgeDeck','drown-pipes-low','drown-pipes-high','drown-wheel-seized','drown-wheel-fixed','drown-pipe-mouth','drown-sentry'],
 dVaults:['salt-brine-steps','drown-vaults-low','drown-vaults-high','drown-ledger','drown-mark4','drown-valve-stand','drown-chalk-desk','drown-diver-steps','salt-cantor-steps','cantorFace'],
 dEngine:['drown-dace-steps','daceFace']
};
function drownNeeds(area){return [areas[area].art,'drown-gauge-low','drown-gauge-high',...drownArtNeeds[area]]}
function enterDrowned(){
 drownCommit({arrived:true,tide:state.drowned?.tide||'high'});
 openField('dChannel',5);
}
function drownReturn(flags,message,xp=0,area=field.area){
 drownCommit(flags);
 openField(area,null,message);
 if(xp)award('drowned:'+Object.keys(flags)[0],xp,message);
}

// ───────── Where next ─────────
// The engine hatch opens once the divers are gone and the ledgers have been read: Rowan won't go down blind.
const drownHatchOpen=()=>{const d=stn();return !!(d.divers&&d.ledger&&d.mark4)};
function drownObjective(){
 const d=stn(),low=tide()==='low',at=(area,goal,here)=>({area,goal,here});
 if(d.done)return at('dChannel','The causeway posts lead east to Concord','The causeway posts lead east to Concord. Brine’s boat can take you back to Saltmere, too.');
 if(!d.lampreys)return at('dChannel','Drive the lampreys off the roof','Lampreys are crawling over the roof plates. Clear them before going down the hatch.');
 if(!d.ione)return at('dGallery','Find the keepers below the roof hatch','Speak with the head keeper.');
 if(!d.pipes)return at('dPipes','Listen at the speaking pipes','Ilyan can listen at the brass pipe mouth.');
 if(!d.wheel)return at('dPipes','Free the seized sluice wheel','Mara can free the seized sluice wheel.');
 if(!d.engine){
  if(!d.sentry)return low?at('dPipes','Get past the drowned sentry','A drowned sentry stands between the party and the vault door.'):at('dPipes','Drain the hall at the sluice wheel','Turn the sluice wheel to drain the hall.');
  if(!d.divers)return low?at('dVaults','Clear the divers from the vaults','Garrison divers are guarding the reading desk.'):at('dPipes','Drain the hall at the sluice wheel','Turn the sluice wheel to drain the hall. The divers in the vaults are waiting for low water.');
  if(!d.ledger)return at('dVaults','Read the route ledgers at the reading desk','Read the route ledgers at the reading desk.');
  if(!d.mark4)return at('dVaults','Read Wren’s chalk on the reading desk','Read Wren’s chalk mark beside the Sinking record.');
  if(!low)return at('dPipes','Drain the hall at the sluice wheel','Turn the sluice wheel to drain the hall. The engine hatch is on the floor.');
  return at('dEngine','Stop the Tide Engine','Stop the Tide Engine and Sluicemaster Dace.');
 }
 return at('dChannel','Ione is waiting at the bell cage on the roof','Climb to the bell cage, where Ione is waiting.');
}
const drownGoal=()=>drownObjective().here;
function drownRoutes(){
 const d=stn(),low=tide()==='low';
 return [
  ['dChannel','saltLight','Sail back to Saltmere in Brine’s boat',d.arrived],
  ['dChannel','dGallery','Climb down through the roof hatch to the Roof Gallery',d.lampreys],
  ['dGallery','dChannel','Climb the ladder west up to the roof',1],
  ['dGallery','dPipes','Take the stair east down to the Pipe Hall',d.ione],
  ['dPipes','dGallery','Climb the stair west up to the Roof Gallery',1],
  ['dPipes','dVaults',low?'Go east through the vault door to the Ledger Vaults':'Have Brine row the keepers’ punt east to the Ledger Vaults',low?d.sentry:d.wheel],
  ['dVaults','dPipes',low?'Head west back to the Pipe Hall':'Have Brine row you west back to the Pipe Hall',1],
  ['dPipes','dEngine','Climb down the hatch ladder to the Engine Deep',low&&drownHatchOpen()],
  ['dEngine','dPipes','Climb the ladder west up to the Pipe Hall',1]];
}
function drownFieldText(f,message,spot){
 controls('Act I · The Drowned Station',areas[f.area].name,message||f.spot?.hint||guide()?.text||drownGoal(),spot);
 panel.classList.toggle('salt-route',!spot.length);
}
const DROWN_HATCH_X=30;
function drownExit(area,dir){
 const d=stn(),low=tide()==='low';
 if(dir<0)return {dGallery:['dChannel',93],dPipes:['dGallery',93],dVaults:['dPipes',93,low?'':'Brine rows the keepers’ punt back across the flooded hall.'],dEngine:['dPipes',DROWN_HATCH_X,'The party climbs the ladder back up into the Pipe Hall.']}[area];
 return {dChannel:d.lampreys&&['dGallery',5,'The party climbs down through the roof hatch.'],dGallery:d.ione&&['dPipes',5],
  dPipes:(low?d.sentry:d.wheel)&&['dVaults',5,low?'':'Brine rows the keepers’ punt over the flooded floor and ties up at the vault shelves.']}[area];
}
function drownTick(f,foe){
 // The first sight of the station waits until the party has walked in off the boat.
 if(f.area==='dChannel'&&!stn().landed&&!f.arrive&&f.x>12){
  persistField();
  say([
   {text:'Dawn. Brine’s boat bumps against a roof of green bronze plates, riveted like a ship’s hull, rising out of the bay. A bell hangs silent in a cage on top.',fx:()=>look(82)},
   {...ILYAN,text:'Feel that? The roof is humming. Air going through the pipes, in and out, like someone asleep.'},
   {...ROWAN,text:'Those posts out in the water run east in a straight line. Like a road.',fx:()=>look(30)},
   {...BRINE,text:'I’ll tie up here and go no further. The water inside that hatch moves the wrong way.',fx:()=>look()},
   {...MARA,text:'Something’s moving on the plates. Grey, and a lot of it.'}
  ],()=>{drownCommit({landed:true});backToField()});
  return true;
 }
 if(foe){
  persistField();mode='approach';f.prompt.hidden=true;held.clear();foe.el.classList.add('warning');
  setTimeout(()=>{if(mode==='approach')startBattle('drowned',{kind:foe.kind})},520);
  return true;
 }
 const dir=f.x<2.5?-1:f.x>97.5?1:0,exit=dir&&drownExit(f.area,dir);
 if(exit){openField(exit[0],exit[1],exit[2]||'');return true}
 return false;
}

// ───────── The areas ─────────
function setupDrowned(f){
 const d=stn(),y=areas[f.area].feet,low=tide()==='low';
 document.querySelector('header small').textContent='ACT I';
 view.classList.add('salt-scene','drown-scene');view.dataset.area=f.area;view.dataset.tide=tide();
 // The tide gauge in the corner of the place label: LOW or HIGH, station-wide.
 view.querySelector('.badge')?.insertAdjacentHTML('beforeend','<img class="drown-gauge" src="'+art['drown-gauge-'+tide()]+'" alt="Tide '+tide()+'" title="Tide: '+tide()+'">');
 f.foes=[];
 const item=(key,x,w,feet=y)=>prop('salt-object drown-object',x,feet,w,'<img src="'+art[key]+'" alt="">');
 const actor=(id,x,sheet='drown-'+id+'-steps',size=18,face=-1)=>npc('drown-n-'+id,sheet,x,y-(f.area==='dGallery'?3:0),face,size);
 const spot=(x,label,act,el=null,hint=null,prompt=null)=>{
  const marker=el??fieldFeature(x,y-5);
  f.spots.push({x,y,r:4.3,label,el:marker,hint,prompt,act:()=>{persistField();act()}});
 };
 const spawn=(kind,x,key,name,hint,sheet=false,h=11)=>{
  const el=sheet?actor(key,x):unit('field-'+kind,'drown-'+key,x,100-y,h);
  if(!sheet)el.classList.add('coast-foe');
  f.foes.push({kind,x,el,name,hint,warn:17,stop:sheet?7:9});
 };
 if(f.area==='dChannel'){
  if(!d.lampreys)spawn('lampreys',58,'lamprey','Silt lampreys','A grey knot is writhing on the plates.',false,15);
  const brine=actor('brine',82.5,'salt-brine-steps');
  spot(82.5,'Talk to Brine',brineAtBoat,brine);
  if(d.ione&&!d.stores&&drownRecruit()==='pell')spot(76,'Pell · Haul the boat’s stores up',pellStores,findable(Object.assign(item('drown-sacks',76,4.2),{id:'boat-stores'}),()=>!stn().stores));
  if(d.engine&&!d.bell)spot(72,'Climb to the bell cage',bellScene,findable(fieldFeature(72,y-8,6,14),()=>!stn().bell));
  if(d.done)spot(72,'Look east along the causeway',showDrownEnding,fieldFeature(72,y-8,6,14));
 }
 if(f.area==='dGallery'){
  spot(47,'Rest at the Keepers’ Mess',()=>{cancelAnimationFrame(raf);held.clear();f.target=null;f.vx=f.vy=0;sfx('heal');campMenu()},null,'Change the four, swap techniques, or talk.');
  const ione=actor('ione',31);
  spot(31,d.ione?'Talk to Ione':'Talk to the head keeper',ioneTalk,ione);
  const tam=actor('keeper-child',38,undefined,14,1);
  spot(38,'Talk to Tam',tamTalk,tam);
  const abel=actor('abel',66);
  spot(66,d.lung==='done'?'Talk to Abel':d.lung==='herbs'?'Tessa · Treat Abel':'Talk to the coughing keeper',lungQuest,abel);
  spot(12,'Read the notice',()=>say([{text:'STATION REQUISITIONED BY ORDER OF THE FIRST WARDEN. KEEPERS TO THE UPPER FLOOR.'},{...ROWAN,text:'Same seal as Saltmere’s notices. Same clerk, by the hand.'}],()=>backToField()),item('salt-notice',12,2.6,y-15));
  actor('guard',86,undefined,18,-1);
  if(d.ione&&!d.stores&&drownRecruit()==='wenna')spot(79,'Wenna · Read the names on the sacks',wennaStores,findable(item('drown-sacks',79,4.2),()=>!stn().stores));
  spot(86,'Talk to the guard',guardTalk,document.getElementById('drown-n-guard'));
 }
 if(f.area==='dPipes'){
  const catwalk=DROWN_FLOOR.dPipes.high.feet;
  const mouth=item('drown-pipe-mouth',41,4,catwalk-2);
  spot(41,!d.pipes?'Ilyan · Listen at the pipes':d.trapped==='heard'?'Ilyan · Find the trapped keeper':d.trapped==='found'?'Ilyan · Guide the keeper out':'Ilyan · Listen at the pipes',pipesTalk,findable(mouth,()=>!stn().pipes||['heard','found'].includes(stn().trapped)));
  const wheel=item(d.wheel?'drown-wheel-fixed':'drown-wheel-seized',62,5.2,catwalk-1);
  spot(62,d.wheel?'Turn the sluice wheel':'Mara · Free the sluice wheel',wheelTalk,findable(wheel,()=>!stn().wheel));
  if(low){
   if(!d.sentry)spawn('sentry',74,'sentry','Drowned sentries','Their eye-lamps flicker.',false,17);
   spot(DROWN_HATCH_X,'Climb down to the Engine Deep',hatchTalk,prop('engine-hatch',DROWN_HATCH_X,y+2,8,sceneryImage('bridgeDeck')+'<i></i>'));
  }
 }
 if(f.area==='dVaults'){
  // The divers wait for low water: at high tide they're out in the flooded channel and the desk is out of bounds.
  if(!d.divers){if(low)spawn('divers',40,'diver','Garrison divers','Two of them, at the foot of the stair.',true)}
  else{
   spot(21,d.ledger?'Read the route ledgers again':'Read the route ledgers',ledgerScene,findable(item('drown-ledger',21,4.6,y-10),()=>!stn().ledger));
   if(d.ledger){
    const desk=prop('vault-chalk-desk grounded-prop',12.2,y-4.2,8,sceneryImage('drown-chalk-desk')+sceneryImage('drown-mark4','vault-desk-mark'));
    spot(12.5,'Read the chalk on the desk',mark4Scene,findable(desk,()=>!stn().mark4),null,'Read the chalk mark on the desk');
    const cantor=actor('cantor',31,'salt-cantor-steps');
    spot(31,'Talk to the Cantor',cantorTalk,cantor);
    spot(40,d.valveOrder?'The engine’s valve order':'Rowan · Copy the valve order',valveScene,findable(prop('vault-valve-stand grounded-prop',43.4,y-5.8,5.7,sceneryImage('drown-valve-stand')),()=>!stn().valveOrder),null,d.valveOrder?'Read the valve order':null);
   }
  }
  spot(62,'Read the tide marks',()=>say([{...ROWAN,text:'Tide marks, painted up the pillar with dates. A hundred years of them.'},{...ROWAN,text:'The highest has no date. Just two words: THE SINKING. The water hasn’t been near it since.'}],()=>backToField()),fieldFeature(62,52,5,14));
  if(d.lung==='asked')spot(50,low?'The keepers’ top store':'Brine · Row up to the top store',herbStore,
   RoadProps.mount(prop('herb-jar',50,45,7,'',380),RoadProps.jar()),low?'Green jar · Flood the station at the Pipe Hall wheel.':'Green jar · Brine can reach it by punt.',low?'Search the keepers’ top store':null);
 }
 if(f.area==='dEngine'){
  if(!d.engine)spawn('engine',60,'dace','Sluicemaster Dace','The engine hall roars.',true);
  else spot(60,'Look at the engine',()=>say([{...MARA,text:'Still now. You can hear the sea again instead of the pumps.'},...(stn().bell?[]:[{...ILYAN,text:'Ione will be at the bell cage. Whatever we do with this station, we should do it with her.'}])],()=>backToField()));
 }
 if(f.foes.length){
  f.banner=document.createElement('div');f.banner.className='nearby';f.banner.setAttribute('role','status');f.banner.hidden=true;view.append(f.banner)
 }
}

// ───────── People ─────────
function brineAtBoat(){
 const d=stn();
 if(!d.lampreys)return say([{...BRINE,text:'Get those things off the plates before they find my hull. I’ll mind the boat.'}],()=>backToField());
 const line=d.done?'Whenever you’re ready, we follow the posts east.':d.engine?'The bay’s gone quiet. Whatever you did down there, the water likes it better.':'I’ll be here. Shout down the hatch if you need a boat. The keepers have a punt I can row inside at high water.';
 say([{...BRINE,text:line}],()=>{
  mode='dialog';
  controls('The Channel','Brine’s boat','Brine can sail you back across the bay to Saltmere’s lighthouse, and bring you back whenever you like.',[['Sail back to Saltmere',()=>openField('saltLight',85,'Brine ties up at the end of the breakwater.')],['Stay at the station',()=>backToField()]]);
 });
}
function ioneTalk(){
 const d=stn();
 if(!d.ione){
  const fed=state.choice==='family';
  return say([
   {...IONE,text:'You came in off the roof, past the lampreys. So you’re either garrison or mad, and the garrison use the front door.'},
   {...ROWAN,text:'We’re following my sister. She left a mark at the lighthouse: the station still breathes.'},
   {...IONE,text:'A girl with chalk on her fingers? She sat at that table a week ago and asked for the ledgers. Nobody else has asked in forty years.'},
   {...IONE,text:'I’m Ione, head keeper. Eleven of us live up here. My grandmother kept this station, and hers before that, long after the bell stopped.'},
   {...IONE,text:'Then the garrison came. They pumped out the engine hall and started the old Tide Engine. That’s the breathing. Every time it runs, something rises out in the bay.'},
   fed?{...IONE,text:'They eat well, I’ll give them that. There’s grain in our store with coast names on the sacks, and they share it when they remember we’re here.'}
      :{...IONE,text:'Their supply boat came up short this month, and two of their divers walked off. My people are on half rations. The guards are on less.'},
   {...IONE,text:'They wedged the sluice wheel in the Pipe Hall so we can’t drain our own floors. The ledgers are down in the vaults, under the water.'},
   {...MARA,text:'A wedged wheel I can do something about.'},
   {...IONE,text:'Then the stair is yours. Mind the old sentries down there. The First Bell woke them too, a little.',end:'Go down'}
  ],()=>drownReturn({ione:true},'The stair down to the Pipe Hall is open. The Keepers’ Mess is yours to rest at.',20));
 }
 const line=d.engine?(d.bell?'Thank you. Whatever comes up the channel next, we’ll meet it.':'The engine’s quiet. Meet me at the bell cage when you’re ready. I want to decide about the bell with you.')
  :d.ledger?'You read the Sinking. Now you know what we keep, and why we never let that engine turn.'
  :d.wheel?'You freed the wheel? Then the vaults can breathe again. Mind the divers. They hold the desk.'
  :'The Pipe Hall is down the stair. Ilyan will want the big brass mouth. Every pipe in the station meets there.';
 say([{...IONE,text:line}],()=>backToField());
}
function tamTalk(){
 const d=stn();
 if(state.hearth?.dGallery)return say([{...TAM,text:state.hearth.dGallery===1?'I painted the last step myself! The white came off on my knees.':'When I see red I shout down to the punts. Yesterday a boatman shouted my name back!'},
  {...TAM,text:tide()==='high'?'Float’s up. I’m staying on the gallery.':'Float’s down. Race you to the dry stair!'}],()=>backToField());
 say([{...TAM,text:d.engine?'The floor didn’t get wet last night! Gran says I can sleep on the low bunk now.':d.wheel?'You turned the wheel? Gran says that’s been stuck since the soldiers came.':'Are you going to break the engine? It eats our floor every night.'}],()=>backToField());
}
function guardTalk(){
 const d=stn();
 say([{...GUARD,text:d.engine?'Dace isn’t going to be happy. Then again, Dace is never happy.':d.stores&&drownRecruit()==='wenna'?'I didn’t see any sacks leave. I wasn’t counting.':'Keepers stay on the top floor. That’s the order. I don’t like it much more than they do.'}],()=>backToField());
}
function lungQuest(){
 const d=stn();
 if(d.lung==='done')return say([{...ABEL,text:'Two nights’ sleep without coughing. Ione says I’m insufferable now.'}],()=>backToField());
 if(d.lung==='herbs')return say([
  {...TESSA,text:'Breathe the steam, not the room. Twice a day, all three of you, and keep a shutter open.'},
  {...ABEL,text:'It smells like the cliffs in spring.'},
  {...ABEL,text:'Take the last bundle. You carry the worst of everything into a fight. You might as well carry something sweet.'}
 ],()=>drownReturn({lung:'done'},'Tessa treated the keepers’ damp lung.'+keepsakeNote('lavender'),30));
 if(d.lung==='asked')return say([{...ABEL,text:'The top store’s in the vaults, above the oldest tide mark. You’ll need high water and a boat to reach it.'}],()=>backToField());
 say([
  {...ABEL,text:'Don’t mind me. It’s only the damp. Everybody coughs up here.'},
  {...TESSA,text:'That isn’t only damp. That’s wet lung, and two more in those bunks have it.'},
  {...TESSA,text:'I need something dry to steam. Sea-lavender, willow, anything. There’s nothing dry in this whole place.'},
  {...ABEL,text:'The old keepers kept a herb store in the vaults, on the top shelf, above every tide mark. At low water it’s out of reach. At high water you’d float right up to it.'},
  {...BRINE,text:'Then flood the place and I’ll row you. The keepers’ punt will do.'}
 ],()=>drownReturn({lung:'asked'},'Find the herb store on the top shelf in the Ledger Vaults. At high tide, Brine can row up to it.'));
}
function herbStore(){
 if(tide()==='low')return say([{...MARA,text:'See the green jar above the tide line? That shelf is three times my height. At high water a boat would float right up to it.'}],()=>backToField());
 const f=field;
 held.clear();cancelAnimationFrame(raf);mode='travel';f.prompt.hidden=true;
 controls('Ledger Vaults','The keepers’ punt','Brine rows toward the green jar.',[]);
 const punt=RoadProps.mount(prop('vault-punt',32,75,16,'',850),RoadProps.boat());
 const oar=RoadProps.oar();punt.append(oar);
 const rower=walker('vault-rower','salt-brine-steps',32,71,areas.dVaults.size);
 const start=performance.now(),ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1650;
 function row(now){
  if(mode!=='travel'||field!==f)return;
  const t=ms?clamp((now-start)/ms,0,1):1,x=32+15*t*(2-t),y=79+Math.sin(4*Math.PI*t)*.65;
  punt.style.left=x+'%';punt.style.top=y+'%';
  oar.style.transform='rotate('+(32*Math.cos(4*Math.PI*t))+'deg)';
  place(rower,x,y-4,1,1,1);
  if(t<1)return requestAnimationFrame(row);
  say([{text:'The bow taps the shelf. Brine lifts down the green jar.'},{...TESSA,text:'Sea-lavender, tied in bundles and dry as paper. Somebody up here knew what they were doing.'}],()=>drownReturn({lung:'herbs'},'Take the dried sea-lavender to Abel in the Roof Gallery.'));
 }
 requestAnimationFrame(row)
}
function wennaStores(){
 say([
  {...WENNA,text:'These sacks. That’s Tobin’s mark, and the Harlow sisters’, and Nessa’s brother’s. This is Saltmere grain.'},
  {...GUARD,text:'It came in on the supply boat. Requisitioned. I don’t write the orders.'},
  {...WENNA,text:'No, you just eat them. Half these names have children on short bread at home.'},
  {...GUARD,text:'…If a boat happened to take a few sacks back to the coast, I wouldn’t be counting tonight.'},
  {...WENNA,text:'Brine’s boat goes back past Saltmere. Thank you.'},
  {...GUARD,text:'Take a tin of hardtack as well. We’ve more than we can stand. Whoever’s sitting out your fights can chew on it.'}
 ],()=>drownReturn({stores:true},'Wenna sent the Saltmere sacks home.'+keepsakeNote('hardtack'),20));
}
function pellStores(){
 say([
  {...PELL,text:'The keepers are on half rations and we’ve a boat full of salt fish and hardtack.'},
  {...BRINE,text:'That’s my boat’s stores, carter.'},
  {...PELL,text:'Then I’ll carry them, and you can tell me off on the way.'},
  {fx:()=>{const sacks=document.getElementById('boat-stores');sceneryMotion(sacks,[{opacity:1},{translate:'0 -16px',opacity:0}],380).then(()=>sacks?.remove())},text:'Pell shoulders two crates at once and climbs down the hatch ladder. Brine follows with the third, still complaining.'},
  {...BRINE,text:'Keep a ration tin back for whoever’s sitting out a fight. Resting’s easier on a full stomach.'}
 ],()=>drownReturn({stores:true},'Pell carried the boat’s stores down to the keepers.'+keepsakeNote('hardtack'),20));
}
function pipesTalk(){
 const d=stn();
 if(!d.pipes)return say([
  {...ILYAN,text:'Every pipe in this hall goes somewhere. Give me a moment. Wind is just air that wants to be somewhere else.'},
  {text:'Ilyan puts his ear to the great brass mouth and lets the station breathe through him.'},
  {...ILYAN,text:'Below us: the engine, and a man shouting numbers over it. East: water lapping on stone shelves, and two men in heavy boots waiting for low water.'},
  {...ILYAN,text:'And something else. A tapping, slow. Someone is knocking on a pipe from inside a room full of water.'},
  {...MARA,text:'Then we drain this hall. Show me that wheel.'}
 ],()=>drownReturn({pipes:true,trapped:'heard'},'Ilyan heard someone trapped below. Mara can free the sluice wheel.',20));
 if(d.trapped==='heard')return findPipe();
 if(d.trapped==='found'){
  if(tide()==='high')return say([{...ILYAN,text:'She’s still in the pump room. The door is under water until the hall drains.'}],()=>backToField('Drain the hall to clear the pump-room door.'));
  return say([
   {...ILYAN,text:'Sella? The water’s down. Feel along the wall to your left. There’s a door. Three steps up, then straight on.'},
   {text:'A long minute later, a soaked woman in an oilskin climbs out of a floor grating, coughing and laughing at once.'},
   {...SELLA,text:'I heard you the whole time. You’ve a good voice for a pipe. Most people shout.'},
   {...SELLA,text:'Take my father’s whistle. He used it to call the ringers to the bell, quicker than any bell could. I’d like it to keep calling someone.'}
  ],()=>drownReturn({trapped:'done'},'Sella is out of the pump room.'+keepsakeNote('whistle'),30));
 }
 say([{...ILYAN,text:d.engine?'The pipes are quiet now. Just the sea, and the keepers talking about supper.':'The engine’s still breathing below. Two divers’ boots on the vault stones. Nothing else.'}],()=>backToField());
}
function findPipe(){
 mode='dialog';cancelAnimationFrame(raf);held.clear();fStop();
 const wrong=what=>say([{...ILYAN,text:what}],findPipe);
 controls('The Pipe Hall','Which pipe?','Ilyan sends a voice down each pipe in turn. Somewhere, the tapping answers: slow, with a gurgle behind it, like a room half full of water.',[
  ['Store-room pipe',()=>wrong('A dry echo. An empty room full of crates.')],
  ['Pump-room pipe',()=>say([
   {...ILYAN,text:'Hello? Tap twice if you can hear me.'},
   {text:'Tap. Tap.'},
   {who:'A voice in the pipe',text:'I’m in the pump room. The door’s under water. I’ve been standing on the pump housing since the tide came in.'},
   {...ILYAN,text:'Hold on. When the water drops, the door will clear, and I’ll talk you out.'}
  ],()=>drownReturn({trapped:'found'},tide()==='low'?'The hall is drained: guide Sella out through the pipes.':'Drain the hall to clear the pump-room door, then guide her out.'))],
  ['Bunk-room pipe',()=>wrong('Snoring. A guard who should be on watch.')],
  ['Back',()=>backToField()]]);
}
function wheelTalk(){
 const d=stn();
 if(!d.pipes)return say([{...MARA,text:'I could free this now. But Ilyan should listen at the pipes first. I’d like to know what’s down there before I let the sea out.'}],()=>backToField());
 if(!d.wheel)return say([
  {...MARA,text:'They’ve driven a wedge through the spokes and let the salt rust it in. Clumsy. Somebody wanted it stuck, not broken.'},
  {text:'Mara knocks the wedge out with three short blows and works the spindle free with oil from her kit.'},
  {...MARA,text:'There. Turn it one way and the sluices open to the sea: the station drains. Turn it back and the tide comes in.'}
 ],()=>{drownCommit({wheel:true});award('drowned:wheel',20,'Mara freed the sluice wheel.');openField(field.area,null,'',()=>tideMenu('Mara freed the sluice wheel.'))});
 tideMenu();
}
function tideMenu(note=''){
 mode='dialog';cancelAnimationFrame(raf);held.clear();fStop();
 const high=tide()==='high';
 controls('The Pipe Hall','Sluice wheel',(note?note+' ':'')+(high?'High tide: the floor is flooded, and only the catwalk is above water. Brine can row the keepers’ punt up to the vaults’ top shelves.':'Low tide: the hall floor is dry, and the vault door and the engine hatch are clear. Flooding covers the hatch and brings the top store within reach.'),[
  [high?'Drain the station':'Flood the station',()=>setTide(high?'low':'high')],['Back',()=>backToField()]]);
}
// The water rises or falls into place: the other tide's painting is uncovered from the waterline, then the area reopens
// with the party on the floor or the catwalk.
function setTide(to){
 const area=field.area,x=field.x;
 drownCommit({tide:to});
 const done=()=>openField(area,x,to==='low'?'The sluices open. The water drains away to the floor.':'The sea pours back in, up to the catwalk.');
 const wash=document.createElement('div');wash.className='drown-tide-wash';wash.style.backgroundImage='url('+art['drown-'+DROWN_ART[area]+'-'+to]+')';view.append(wash);
 sfx('ward');
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 wash.animate(to==='high'?[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}]:[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:quiet?60:1500,easing:'ease-in-out',fill:'forwards'}).finished.then(done,done);
}
function hatchTalk(){
 const d=stn();
 if(d.engine)return openField('dEngine',5);
 if(!d.divers)return say([{...MARA,text:'Bolted from below, and the bolts are new. Someone in this station has the key.'},{...ILYAN,text:'The divers in the vaults. I heard keys on a ring when they moved.'}],()=>backToField());
 if(!drownHatchOpen())return say([{...ROWAN,text:'We have the key. But Wren read those ledgers before she went anywhere near that engine. So will I.'}],()=>backToField('Read the ledgers in the vaults first.'));
 openField('dEngine',5,'The party climbs down into the roar of the Engine Deep.');
}
function ledgerScene(){
 const d=stn();
 if(d.ledger)return say([{...ROWAN,text:'“By the consent of three kingdoms, the bronze roads are given to the sea, so that no one bell may open them or close them all.”'},{...ROWAN,text:'I keep reading it. It doesn’t get smaller.'}],()=>backToField());
 say([
  {...ROWAN,text:'Route ledgers. Every convoy that crossed the bay for two hundred years, by date, cargo and seal.'},
  {...ROWAN,text:'The last volume ends with a single entry, signed by three keepers. Aster’s wheat sheaf. The coast’s wave. The eastern gate’s bell.'},
  {text:'“By the consent of three kingdoms, the bronze roads are given to the sea, so that no one bell may open them or close them all.”'},
  {...MARA,text:'They sank the roads themselves. On purpose.'},
  {text:'Wet footsteps on the stair. A man in a soaked travelling coat climbs up out of the water, beaming, holding a bag of papers over his head.'},
  {...CANTOR,text:'Rowan! Mara! I said I’d find a lift. The fisherman told me he’d never been asked to row into a building before. He charged me double.'},
  {...CANTOR,text:'Oh. You’ve found it. May I? The older hand is hard: they wrote the coast’s letters back to front, for luck.'},
  {...CANTOR,text:'“The Tide Engine shall drown each road in turn, and the keepers shall keep the engine still.” This station sank them. And the keepers kept it still for a hundred years.'},
  {...ILYAN,text:'Until Voss started it again. That’s what rises in the bay when it breathes. The causeway.'},
  {...CANTOR,text:'It was the bravest thing anyone ever did with a bell, you know. Choosing to stop ringing.'}
 ],()=>drownReturn({ledger:true,cantor:true},'The Cantor has arrived. There’s chalk on the desk beside the Sinking page.',30));
}
function mark4Scene(){
 if(stn().mark4)return say([{...ROWAN,text:'A bell with a line through it, and an arrow east. She’s going to Concord.'}],()=>backToField());
 say([
  {...ROWAN,text:'Her mark. Right beside the Sinking page.'},
  {text:'A bell with a line through it. Then an arrow, pointing east.'},
  {...ROWAN,text:'She read this. She knew the First Bell would wake the whole network: every engine, every road. And she rang it anyway.'},
  {...TESSA,text:'The harvest was failing, and roads move grain. She chose the roads.'},
  {...CANTOR,text:'East is Concord. If the convoys are going anywhere, it’s there. Along that causeway, I should think.'}
 ],()=>{hearRumour('concord');drownReturn({mark4:true},'Wren’s trail points east, to Concord. The engine hatch in the Pipe Hall can be opened now.',20)});
}
function valveScene(){
 if(stn().valveOrder)return say([{...ROWAN,text:'Intake, pressure, discharge, and the governor wheel ruling all three. I have it copied.'}],()=>backToField());
 say([
  {...ROWAN,text:'A page of the engine’s workings. The valve order, intake to discharge. And a governor wheel that regulates the whole thing.'},
  {...MARA,text:'Copy it. If we have to stop that engine, I want to know where it’s weakest.'},
  {text:'Rowan copies the valve order into his courier’s book.'}
 ],()=>drownReturn({valveOrder:true},'Rowan copied the valve order. In battle, the engine’s governor will be marked as a weak point from the start.',15));
}
function cantorTalk(){
 const d=stn();
 if(!d.mark4)return say([{...CANTOR,text:'Have you seen what someone has chalked on the desk? Fresh chalk, too. A week old at most.'}],()=>backToField());
 if(!d.cantorTalk)return say([
  {...CANTOR,text:'Your sister’s hand. She crosses her sevens, and she presses hardest on the last stroke, as if she expects to be argued with.'},
  {...ROWAN,text:'She always has. Our mother said Wren wrote like she was signing a treaty.'},
  {...CANTOR,text:'People who write like that expect to be followed.'},
  {...ROWAN,text:'She knows I’ll follow.'},
  {...CANTOR,text:'Then she’s lucky in her reader. I’ll stay with the keepers and copy what I can. Go and quiet that engine.'}
 ],()=>{drownCommit({cantorTalk:true});backToField()});
 say([{...CANTOR,text:d.engine?'Listen to it. A building full of water, and for once it’s quiet. I could work here for a year.':'Two hundred years of convoys. I could read here for a year and still not reach the end.'}],()=>backToField());
}
function drownTalk(){
 // Pair talks first, then a word with Ione at the long table.
 const seen=state.talks??=[];if(TALKS.some((t,k)=>!seen.includes(k)&&(!t[2]||t[2]())))return campTalk();
 const d=stn();
 say(d.ioneTalk?[{...IONE,text:'Eat. Keepers never let a guest leave hungry, even when we’re hungry ourselves.'}]:[
  {...TESSA,text:'How do eleven people keep a whole station?'},
  {...IONE,text:'We don’t keep the station. We keep the engine still and the ledgers dry. The station keeps itself, mostly by leaking.'}
 ],()=>{drownCommit({ioneTalk:true});campMenu()});
}

// ───────── The bell and the ending ─────────
function bellScene(){
 cancelAnimationFrame(raf);held.clear();persistField();
 gate(['drown-ending','ioneFace'],()=>{
  screen('drown-ending','The bell cage');mode='dialog';
  say([
   {text:'Sunset. The bell cage stands open on the roof. Out in the bay, the line of causeway posts runs east into red water.'},
   {...IONE,text:'My grandmother’s grandmother sat up here the night they sank the roads. She wrote that the bell rang once, and then never again.'},
   {...IONE,text:'Now it can hear the others. The First Bell woke it. If Voss’s master bell rings, this one will answer, and his engineers will know the station is ready.'},
   {...MARA,text:'I can drive the striker pin out. Then it never answers anyone. Not him, and not you.'},
   {...IONE,text:'And if we let it ring, Saltmere’s lighthouse will answer us. We’d have boats, medicine, news. And Voss would know exactly where we are.'},
   {...IONE,text:'You stopped the engine. I’d like you to choose with me.'}
  ],bellChoice);
 });
}
function bellChoice(){
 mode='dialog';
 controls('The station bell','Silence it, or let it answer?','<b>Silence:</b> Voss’s convoys lose the causeway for good, but the keepers can’t call the coast for help. <b>Answer:</b> the keepers stay in touch with Saltmere, but Voss can hear the station too, and will come back for it.',[
  ['Silence the bell',()=>say([
   {text:'Mara sets her punch against the striker pin and drives it out in one blow. The bell shivers, and is still.'},
   {...IONE,text:'Then that’s that. We’ll fish, and we’ll manage.'},
   {text:'At dusk a garrison boat noses in against the roof. An officer climbs to the bell cage, looks at the broken striker, and says nothing at all.'},
   {text:'Then he goes down to the vaults. The keepers watch smoke rise from the roof vents as he burns their ledgers, one shelf at a time.'},
   {...ROWAN,text:'He couldn’t have the road, so he took their history.'},
   {...IONE,text:'We remember what was in them. Keepers do. Go on. Follow your sister.',end:'Sail east'}
  ],()=>drownDepart('silence'))],
  ['Let it answer',()=>say([
   {text:'Ione takes the rope herself. The bell rings once, deep and slow, out over the water.'},
   {text:'A long breath later, far to the west, Saltmere’s lighthouse answers.'},
   {...IONE,text:'Hear that? We’re not alone out here any more.'},
   {text:'At dusk a garrison boat passes the station without stopping. Through Brine’s glass, Rowan watches an engineer on deck write in a chart book: STATION REPAIRED. AWAITING CREW.'},
   {...ILYAN,text:'He doesn’t need to fight for it. He just needs to wait until we’ve gone.'},
   {...IONE,text:'Then we’ll be awkward tenants. Go on. Follow your sister.',end:'Sail east'}
  ],()=>drownDepart('answer'))]]);
}
function drownDepart(bell){
 hearRumour('concord');
 drownCommit({bell,done:true});
 award('drowned:bell',40,'The station bell: '+(bell==='silence'?'silenced':'answering'));
 showDrownEnding();
}
function showDrownEnding(){
 score.theme('sailing');
 cancelAnimationFrame(raf);held.clear();mode='card';
 gate(['drown-ending','salt-boat'],()=>{
  mode='card';screen('drown-ending');
  view.innerHTML='<div class="title end"><small>ACT I · THE DROWNED STATION</small><h1>Along the causeway</h1></div><img class="salt-ended-boat drown-ended-boat" src="'+art['salt-boat']+'" alt="Brine’s boat sailing east">';
  const bell=stn().bell==='silence'?'Behind them the station is silent, and the garrison’s smoke still drifts from its vents.':'Behind them the station bell rings once more, and the lighthouse answers.';
  controls('The Answering Towers','East along the causeway','Brine’s boat follows the line of drowned posts east, towards Concord. '+bell,[
   ['Sail to Concord',enterConcord],['Map',()=>showWorldMap(showDrownEnding,['drowned','concord'])],['Return to the station',()=>openField('dChannel',60)],['Title screen',title]]);
 });
}

// ───────── Battles ─────────
const drownBattles={
 lampreys:{area:'dChannel',x:58,flag:'lampreys',xp:45,name:'Silt lampreys',tip:'A latched lamprey drains its hero harder every round, and hits on it are halved. Tag that hero out and it falls off, open. A hero on Guard can’t be latched.'},
 sentry:{area:'dPipes',x:74,flag:'sentry',xp:55,name:'Drowned sentries',tip:'Sleeping sentries halve hits unless jammed. Block a waking fist with Guard or Cover to jam it for a round. Let it land and it stays awake.'},
 divers:{area:'dVaults',x:40,flag:'divers',xp:60,name:'Garrison divers',tip:'The flare adds 10 to every hit on the marked hero, and its glare halves yours. Ilyan’s Gust blows it out. So does dropping the diver who lit it.'},
 engine:{area:'dEngine',x:60,flag:'engine',xp:130,name:'The Tide Engine',tip:''}
};
function drownFoe(k,i,d){return {k,uid:'df'+i,art:'drown-'+k,...d}}
function drownFoeList({kind}){
 if(kind==='lampreys')return [0,1,2].map(i=>drownFoe('lamprey',i,{...([0,2].includes(i)?{art:i?'roster-pale':'roster-grey',species:i?'pale':'grey'}:{}),name:['Grey lamprey','Silt lamprey','Pale lamprey'][i],aff:'wild',hp:42,x:[63,76,89][i],bottom:[20.5,24,27.5][i],h:15}));
 if(kind==='sentry')return [0,1].map(i=>drownFoe('sentry',i,{...(i?{art:'roster-weed',species:'weed'}:{}),name:i?'Weeded sentry':'Barnacled sentry',aff:'forge',hp:76,x:[68,86][i],bottom:[25,21][i],h:31}));
 if(kind==='divers')return [0,1].map(i=>drownFoe('diver',i,{...(!i?{art:'roster-flare',species:'flare'}:{}),name:i?'Hook diver':'Flare diver',aff:'steel',hp:i?78:80,x:[67,85][i],bottom:[25,21][i],h:30,flarer:!i}));
 const v=!!stn().valveOrder;
 return [
  drownFoe('tide-engine',0,{k:'engine',name:'The Tide Engine',short:'Tide Engine',the:'the engine',aff:'forge',hp:312,x:78,bottom:22,h:62,cls:['drown-engine'],anchored:true}),
  drownFoe('dace',1,{name:'Sluicemaster Dace',short:'Dace',the:'Dace',aff:'steel',hp:90,x:60,bottom:24,h:29,cls:['drown-dace'],anchored:true}),
  {k:'governor',uid:'df2',art:'drown-governor',name:'Governor wheel',short:'Governor',the:'the governor',aff:'forge',hp:v?30:0,hidden:!v,openTag:'Weak point',x:74,bottom:56,h:12,cls:['drown-governor'],anchored:true},
  ...[3,4].map(i=>drownFoe('diver',i,{name:i===3?'Intake diver':'Channel diver',aff:'steel',hp:0,hidden:true,x:[53,69][i-3],bottom:[20,21][i-3],h:27}))];
}
function drownFoes(o){return drownFoeList(o).map(f=>f.hp?{...f,hp:saltHp(f.hp)}:f)}
const drownSoakTag=c=>c.heroes.some(h=>h.soaked&&h.hp>0);
const daceUp=c=>c.foes[1]?.k==='dace'&&c.foes[1].hp>0;
function drownPlans(c){
 const alive=aliveHeroes(c);
 if(!alive.length)return;
 const nm=i=>c.heroes[i].name;
 if(c.kind==='engine')c.phase=(c.round-1)%3;
 for(const f of c.foes){
  if(f.hp<=0||f.hidden)continue;
  const t=alive[(c.round+f.i-1)%alive.length];
  if(f.k==='lamprey'){
   const slot=f.latch?c.heroes.findIndex(h=>h.id===f.latch&&h.hp>0):-1;
   if(slot<0){f.latch=null;f.held=0}
   if(slot>=0){f.plan={act:'drain',t:slot,dmg:12+7*(f.held||0),chip:'Draining → '+nm(slot),noCover:true,danger:f.held>0}}
   else{
    const taken=c.foes.filter(g=>g!==f&&g.k==='lamprey'&&g.hp>0&&g.latch).map(g=>g.latch);
    const free=alive.filter(i=>!taken.includes(c.heroes[i].id)),pool=free.length?free:alive,u=pool[(c.round+f.i-1)%pool.length];
    f.plan={act:'latch',t:u,dmg:8,chip:'Latch → '+nm(u),verb:'bites'};
   }
  }else if(f.k==='sentry'){
   f.awake=(c.round+f.i)%2===0||!!f.roused;f.roused=false;
   f.plan=f.awake?saltStrike(t,38,'Waking · Fist → '+nm(t),{danger:true,windup:true,verb:'swings a bronze fist'}):saltWait('Dormant · hits halved','The sentry’s eye-lamp gutters. It sleeps on its feet.');
  }else if(f.k==='diver'){
   const lit=c.flare!=null?c.heroes.findIndex(h=>h.id===c.flare&&h.hp>0):-1;
   if(lit<0)c.flare=null;
   if(f.flarer&&lit<0)f.plan={act:'flare',t,chip:'Light flare → '+nm(t),windup:true,danger:true};
   else{const u=lit>=0?lit:t;f.plan=saltStrike(u,(c)=>(c.kind==='engine'?9:30)+(c.flare&&c.heroes[u]?.id===c.flare?10:0),(lit>=0?'Flare · ':'')+(f.flarer?'Bash':'Hook')+' → '+nm(u),{verb:f.flarer?'swings a brass gauntlet':'swings a hooked pole'})}
  }else if(f.k==='engine'){
   const front=alive.slice(-2),eased=c.phase===2&&(c.vented||c.jammed);
   // Easing the pressure opens the works for a round. A full Discharge slams the boiler plates shut for one.
   if(c.phase===1)c.sealed=false;
   f.exposed=!!c.govBroken||eased;if(!c.govBroken)f.openTag='Relief open';
   if(c.phase===0)f.plan=c.govBroken?saltWait('Intake · governor broken','The broken governor spins loose. The intakes stay dry.'):{act:'intake',targets:front,chip:'Intake → soaks '+front.map(nm).join(', '),noCover:true,danger:false};
   else if(c.phase===1)f.plan={act:'pressure',chip:'Pressure building',windup:true,danger:true,line:'The engine shudders as pressure builds. Next round it discharges.'};
   else{const dmg=c.jammed?0:c.vented||!daceUp(c)?17:34;
    f.plan={act:'discharge',targets:alive,dmg,chip:c.jammed?'Valve jammed':'Discharge → everyone'+(dmg<34?' · halved':''),noCover:true,danger:!c.jammed};
   }
  }else if(f.k==='dace'){
   f.plan=c.phase===2?saltWait('At the lever','Dace hauls on the discharge lever.'):saltStrike(t,28,'Valve key → '+nm(t),{verb:'swings a valve key'});
  }else if(f.k==='governor'){
   f.plan=saltWait(f.exposed?'Weak point':'Governor exposed','');
  }
 }
}
function drownHint(c,H){
 const live=c.foes.filter(f=>f.hp>0&&!f.hidden);
 if(!live.length)return '';
 const benchUp=!!c.bench?.some(b=>b.hp>0);
 if(c.kind==='lampreys'){
  if(live.some(f=>f.latch===H.id))return benchUp?'Tag out: it lets go':'Hit the lamprey on you';
  const held=live.find(f=>f.latch);
  if(held)return 'Hit the lamprey on '+(c.heroes.find(h=>h.id===held.latch)?.name||'them');
  return live.some(f=>f.plan?.act==='latch'&&f.plan.t===c.actor)?'Guard: it can’t grip':'Focus one lamprey';
 }
 if(c.kind==='sentry')return live.some(f=>f.jammedArm)?'Jammed arm · full damage':live.some(f=>f.awake)?'Hit the waking sentry':'Asleep: hits halved';
 if(c.kind==='divers'){
  if(c.flare!=null){if(canSkill(c,H,'ilyan'))return 'Gust blows the flare out';if(skillOpen(c,'ilyan'))return 'Ilyan’s Gust can put it out';return live.some(f=>f.flarer)?'Drop the flare diver':'Focus one diver'}
  if(live.some(f=>f.plan?.act==='flare'))return canSkill(c,H,'brine')?'Harpoon stops the flare':canSkill(c,H,'ilyan')?'Gust stops the flare':'Hit the flare diver';
  return 'Focus one diver';
 }
 if(c.kind==='engine'){
  const [e,,gov]=c.foes,p=e.plan;
  if(e.hp<=0)return '';
  if(gov&&!gov.hidden&&gov.hp>0&&canSkill(c,H,'mara'))return 'Skill breaks the governor';
  if(p?.act==='pressure'){
   if(canSkill(c,H,'ilyan'))return 'Gust the engine: vents it';
   if(canSkill(c,H,'brine'))return 'Harpoon the engine: jams it';
   if(skillOpen(c,'ilyan'))return 'Ilyan’s Gust can vent it';
   if(skillOpen(c,'brine'))return 'Brine’s harpoon can jam it';
   if(benchUp&&c.bench.some(b=>['ilyan','brine'].includes(b.id)&&b.hp>0))return 'Tag in Ilyan or Brine';
  }
  if(drownSoakTag(c)&&canSkill(c,H,'mara'))return 'Skill drains the floor';
  if(p?.act==='discharge'&&p.dmg)return H.soaked?(benchUp?'Soaked: Guard, or tag out':'Soaked: Guard'):'Guard halves it';
  if(p?.act==='pressure'&&H.soaked)return benchUp?'Soaked: tag out before it blows':'Soaked: Guard next round';
  if(gov&&!gov.hidden&&gov.hp>0)return 'Break the governor';
  return answerHint(c,H,c.foes.find(f=>f.k==='dace'&&f.hp>0)?.plan)||'Hit the engine';
 }
 return answerHint(c,H,live[0].plan);
}
function drownAfterHit(c,H,cmd,foe,lines){
 const skill=cmd==='skill';
 if(c.kind==='divers'&&H.id==='ilyan'&&skill){
  if(c.flare!=null){c.flare=null;lines.push('Ilyan’s gust snuffs the flare.')}
  const fl=c.foes.find(f=>f.flarer&&f.hp>0&&f.plan?.act==='flare');
  if(fl){fl.plan=saltWait('Flare blown out','The diver strikes his flare again and again. It won’t catch.');lines.push('The gust blows out the match before the flare can catch.')}
 }
 if(c.kind==='engine'){
  const [e,,gov]=c.foes;
  if(skill&&H.id==='mara'){
   if(foe===gov&&gov.hp>0){gov.hp=0}
   if(drownSoakTag(c)){c.heroes.forEach(h=>h.soaked=false);lines.push('Mara’s blow springs a floor sluice. The water drains away: nobody is soaked.')}
  }
  if(skill&&foe===e&&e.plan?.act==='pressure'){
   if(H.id==='ilyan'){c.vented=true;e.plan=saltWait('Pressure vented','The engine wheezes. Half its pressure is gone.');lines.push('Ilyan’s gust blows through the relief valve. The Discharge will be halved.')}
   if(H.id==='brine'){c.jammed=true;e.plan=saltWait('Valve jammed','Steam screams through the jammed valve and goes nowhere.');lines.push('Brine’s harpoon jams the discharge valve. No Discharge this cycle.')}
  }
 }
 drownSettle(c,lines);
}
// Things that follow from a foe's health, however it was lost (a hit, a tag-in move, Rowan's riposte).
function drownSettle(c,lines){
 if(c.kind==='divers'){
  const fl=c.foes.find(f=>f.flarer);
  if(fl&&fl.hp<=0&&c.flare!=null){c.flare=null;lines.push('The flare gutters out with the diver who lit it.')}
 }
 if(c.kind!=='engine')return;
 const [e,dace,gov,...divers]=c.foes;
 if(e.hp<=0){
  for(const f of c.foes)if(f!==e&&f.hp>0){f.hp=f.show=0;foeDown(f)}
  if(!c.stopped){c.stopped=true;lines.push('The engine shudders and stops. Dace lets go of the lever.')}
  return;
 }
 if(dace.hp<=0&&!c.daceDown){c.daceDown=true;lines.push('Dace slumps against the lever. With nobody working the valves, every Discharge is halved.')}
 if(e.hp<=e.max/2&&!c.half){
  c.half=true;
  if(gov.hidden){gov.hidden=false;gov.hp=gov.max=gov.show=saltHp(30);gov.plan=saltWait('Governor exposed','');lines.push('The casing buckles and the governor wheel is exposed. Break it and the engine can’t take in water. Mara’s skill breaks it at once.')}
  if(dace.hp>0){
   if(state.choice==='family'){
    for(const d of divers){d.hidden=false;d.hp=d.max=d.show=saltHp(30);d.plan=saltWait('Just arrived','');const el=document.getElementById('unit-'+d.uid);if(el){el.hidden=false;el.animate([{opacity:0,transform:'translateY(18%)'},{opacity:1,transform:'none'}],{duration:320})}}
    lines.push('Dace shouts for help. Two well-fed divers haul themselves up out of the intake channel.');
   }else lines.push('Dace shouts for his divers. Nobody comes: two bunks were empty this morning.');
  }
 }
 if(!gov.hidden&&gov.hp<=0&&!c.govBroken){c.govBroken=true;e.exposed=true;e.openTag='Works open';lines.push('The governor shatters. The engine can’t draw water any more, and its works are open: every hit on it gains +6.')}
}
async function drownOnTag(c,a,out,inn,lines){
 for(const f of c.foes)if(f.k==='lamprey'&&f.hp>0&&f.latch===out.id){
  f.latch=null;f.held=0;f.exposed=true;f.plan=saltWait('Shaken off','The lamprey flops on the plates, its grip lost.');
  lines.push('The lamprey loses its grip on '+out.name+' and flops onto the plates, open to a hit (+6).');
 }
 if(out.soaked){out.soaked=false;lines.push(inn.name+' comes in dry.')}
 if(c.flare===out.id){c.flare=null;lines.push('The flare is left sputtering where '+out.name+' stood.')}
 if(c.kind==='engine'&&c.phase===1&&c.foes[0].hp>0&&!c.vented&&!c.jammed){
  const e=c.foes[0];
  if(inn.id==='ilyan'){c.vented=true;e.plan=saltWait('Pressure vented','');lines.push('The updraft blows through the relief valve. The Discharge will be halved.')}
  if(inn.id==='brine'){c.jammed=true;e.plan=saltWait('Valve jammed','');lines.push('The harpoon line jams the discharge valve. No Discharge this cycle.')}
 }
 drownSettle(c,lines);
 battleStats(c);
}
async function drownFoeStrike(c,f,who,p,apply,miss){
 const el=document.getElementById('unit-'+f.uid);
 if(miss){if(el)pose(el,2);await motion(who,[{transform:'none'},{transform:'translateY(-12px)'},{transform:'none'}],350);numberAt(who,'Miss');if(el)pose(el,0);return}
 if(f.k==='engine'){
  // The engine doesn't move: it heaves, and the water does the rest.
  if(el)pose(el,2);
  await motion(f.uid,[{transform:'none'},{transform:'scale(1.03,.97)'},{transform:'none'}],320);
  spark(who,'#bfeaf2','smash');apply?.();await pause(200);
  if(el)pose(el,0);return;
 }
 const type=f.k==='sentry'?'smash':f.k==='dace'?'throw':'claw';
 if(el)pose(el,1);
 await strike(f.uid,who,type,()=>{if(el)pose(el,2);apply?.()});
 if(el)pose(el,0);
}
async function drownFoeTurn(c,f,lines){
 const p=f.plan,el=document.getElementById('unit-'+f.uid);
 if(p.act==='latch'){
  const t=p.t,H=c.heroes[t],covering=coversSlot(c,t);
  if(!H||H.hp<=0)return true;
  if(c.guards[t]&&!covering){Break.note(c,f,H.id,lines);Focus.block(c,lines);Skills.blocked(c,t,lines);await drownFoeStrike(c,f,t,p,null,true);lines.push(cap(f.the)+' lunges at '+H.name+' but can’t get a grip on a raised guard.');return true}
  await foeAttack(c,f,lines);
  const V=covering?c.heroes.find(h=>h.id==='rowan'):H;
  if(f.hp>0&&V?.hp>0&&!c.foes.some(g=>g.hp>0&&g.latch===V.id)){f.latch=V.id;f.held=0;lines.push(cap(f.the)+' latches onto '+V.name+'.'+(c.bench?.some(b=>b.hp>0)?' Tag '+V.name+' out to shake it off.':''))}
  return true;
 }
 if(p.act==='drain'){
  const H=c.heroes[p.t];
  if(!H||H.hp<=0||H.id!==f.latch){f.latch=null;f.held=0;lines.push(cap(f.the)+' loses its grip.');return true}
  if(el)pose(el,2);
  spark(p.t,'#9fd88f','hit');
  const d=p.dmg,caught=takeHit(c,H,d);numberAt(p.t,'−'+d);
  const heal=Math.min(f.max-f.hp,d);if(heal){f.hp+=heal;f.show=f.hp;numberAt(f.uid,'+'+heal)}
  f.held=(f.held||0)+1;await pause(380);if(el)pose(el,0);
  lines.push(cap(f.the)+' on '+H.name+' drains '+d+(heal?' and swells (+'+heal+' HP)':'')+'.'+(caught?' Nessa’s net catches '+H.name+' at 1 HP.':''));
  if(!H.hp){const u=document.getElementById('unit-'+p.t);if(u)u.style.opacity='.32';f.latch=null;lines.push(H.name+' falls.')}
  return true;
 }
 if(p.act==='flare'){
  const H=c.heroes[p.t];
  if(!H||H.hp<=0)return true;
  if(el)pose(el,2);
  spark(p.t,'#ff6a3d','ward');sfx('ward');await pause(420);if(el)pose(el,0);
  c.flare=H.id;
  lines.push(cap(f.the)+' lights a red flare and hurls it at '+H.name+'’s feet. Every hit on '+H.name+' gains +10 while it burns, and its glare halves your hits.');
  return true;
 }
 if(p.act==='pressure'){
  if(el)pose(el,1);
  spark(f.uid,'#e8f1ef','wind');await pause(260);
  lines.push(p.line);
  return true;
 }
 if(p.act==='intake'){
  if(el)pose(el,0);
  const soaked=p.targets.filter(i=>c.heroes[i]?.hp>0);
  for(const i of soaked){if(anchoredHero(c.heroes[i]))continue;c.heroes[i].soaked=true;spark(i,'#7fd0e8','ward')}
  await motion(f.uid,[{transform:'none'},{transform:'scale(1.02,.98)'},{transform:'none'}],420);
  if(soaked.length)lines.push('The intakes roar. Seawater floods the floor: '+soaked.map(i=>c.heroes[i].name).join(' and ')+(soaked.length>1?' are':' is')+' soaked, and the next Discharge hits them twice as hard.');
  return true;
 }
 if(p.act==='discharge'){
  if(!p.dmg){lines.push('The jammed valve shrieks. Nothing comes out.');c.jammed=c.vented=false;return true}
  if(el)pose(el,2);
  sfx('smash');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)view.animate([{translate:'0 0'},{translate:'0 4px'},{translate:'0 -2px'},{translate:'0 0'}],{duration:220});
  const parts=[],after=[];
  for(const i of aliveHeroes(c)){
   const H=c.heroes[i];let d=p.dmg*(H.soaked?2:1);const notes=[];
   if(H.soaked)notes.push('soaked');
   if(H.prep){d=Math.max(0,d-4);H.prep=0;notes.push('ready')}
   if(c.guards[i]&&d>0){Break.note(c,f,H.id,after);Focus.block(c,lines);Skills.blocked(c,i,after)}
   if(c.guards[i]||H.cartShield){d=Math.ceil(d/(c.guards[i]?Outfitter.guardShare(H.id):2));notes.push('guarded')}
   H.cartShield=false;
   const tough=Outfitter.tough(H.id);if(tough&&d>0)d=Math.max(1,d-tough);
   const caught=takeHit(c,H,d);numberAt(i,'−'+d);spark(i,'#e8f1ef','hit');
   parts.push(H.name+' '+d+(notes.length?' ('+notes.join(', ')+')':'')+(caught?' (Nessa’s net: 1 HP)':''));
   if(!H.hp){const u=document.getElementById('unit-'+i);if(u)u.style.opacity='.32';after.push(H.name+' falls.')}
  }
  await pause(520);if(el)pose(el,0);
  c.sealed=!c.vented&&daceUp(c);if(c.sealed)lines.push('Nothing eased the pressure. The boiler plates slam shut: hits on the engine are halved next round.');
  c.heroes.forEach(h=>h.soaked=false);c.vented=c.jammed=false;
  lines.push('The engine discharges. Steam and seawater hit everyone: '+parts.join(', ')+'.',...after);
  return true;
 }
 return false;
}
// The lit flare burns at the marked hero's feet.
function drownFlare(c){
 let mark=view.querySelector('.drown-flare');const i=c.flare?c.heroes.findIndex(h=>h.id===c.flare&&h.hp>0):-1,u=i>=0&&document.getElementById('unit-'+i);
 if(!u){mark?.remove();return}
 if(!mark){mark=document.createElement('img');mark.className='drown-flare';mark.src=art['drown-flare'];mark.alt='';view.append(mark)}
 const v=view.getBoundingClientRect(),r=u.getBoundingClientRect();
 mark.style.left=(r.left-v.left+r.width*.72)+'px';mark.style.top=(r.bottom-v.top-r.height*.06)+'px';mark.style.height=Math.max(14,r.height*.2)+'px';
}
const DROWN_ENGINE_TIPS=[
 'Intake soaks the two heroes nearest the engine: a soaked hero takes double from the Discharge. Tag them out, or Mara’s skill opens a sluice and drains everyone.',
 'Pressure is building. Ilyan’s Gust halves the Discharge; Brine’s harpoon stops it. Either way the engine is open next round, +6. Do neither and its plates slam shut.',
 'The Discharge hits everyone. Guard halves it. While Dace works the lever it hits twice as hard: knock him out and every Discharge is halved.'];
function drownLayout(c){
 if(c.kind!=='engine')return;
 const e=document.getElementById('unit-df0'),g=document.getElementById('unit-df2');
 if(!e||!g||!e.offsetHeight)return;
 const wide=matchMedia('(orientation:landscape)').matches;
 const placements=wide?[[80,36],[56,37],null,[65,40],[94,38]]:[[80,22],[60,24],null,[53,20],[69,21]];
 for(const f of c.foes){
  const at=placements[f.i];
  if(!at||f.x===63)continue; // Brine has pulled this diver to the front.
  [f.x,f.bottom]=at;
  const node=document.getElementById('unit-'+f.uid);
  node.style.left=f.x+'%';node.style.bottom=f.bottom+'%';
 }
 // The governor sits in the round socket at the engine's upper left, wherever the engine is drawn.
 const v=view.getBoundingClientRect(),r=e.getBoundingClientRect(),nat=(e.naturalWidth/e.naturalHeight)||522/428;
 let w=r.width,h=r.height,ox=0,oy=0;
 if(w/h>nat){const cw=h*nat;ox=(w-cw)/2;w=cw}else{const ch=w/nat;oy=h-ch;h=ch}
 const set=(k,val)=>g.style.setProperty(k,val,'important');
 set('left',(r.left-v.left+ox+w*.391)+'px');set('top',(r.top-v.top+oy+h*.357)+'px');set('bottom','auto');set('height',(h*.215)+'px');
}
FIGHTS.drowned={
 assets(o){
  const heroes=saltLineup();
  const frames=a=>{const set=FRAME_OF[a];return set?Array.from({length:FRAMESETS[set].n},(_,i)=>set+'-'+i):[]};
  return [this.bg(o),...heroes.flatMap(id=>[HEROES[id].face,HEROES[id].art,...frames(HEROES[id].art)]),...drownFoes(o).flatMap(f=>[f.art,...frames(f.art)]),'daceFace','drown-flare'];
 },
 party:saltParty,bench:saltBench,techs:true,foes:drownFoes,
 setup(c){
  c.boss=c.kind==='engine';c.flare=null;
  if(c.kind==='engine'){const g=c.foes[2];g.exposed=!g.hidden;g.openTag='Weak point'}
 },
 bg:o=>({lampreys:'drown-channel',sentry:'drown-pipes-low',divers:'drown-vaults-low',engine:'drown-arena'})[o.kind],
 label:o=>o.kind==='engine'?'The Engine Deep':areas[drownBattles[o.kind].area].name,
 classes:o=>['salt-battle','drown-battle','drown-'+o.kind,...(o.kind==='engine'?[]:['arena-grounded'])],heroClass:'salt-hero',
 heroAt:i=>[[12,23,34,45][i],23,30],
 chooseOrder:()=>true,
 plans:drownPlans,
 intent(c){return [...new Set(c.foes.filter(f=>f.hp>0&&!f.hidden).map(f=>f.plan?.chip).filter(Boolean))].join(' · ')},
 tip(c){
  if(c.bench?.length&&c.round===1&&!(state.tips||[]).includes(benchTip().slice(0,48)))return benchTip();
  if(c.kind!=='engine')return drownBattles[c.kind].tip;
  const gov=c.foes[2];
  if(!gov.hidden&&gov.hp>0&&!(state.tips||[]).includes(DROWN_GOV_TIP.slice(0,48)))return DROWN_GOV_TIP;
  return DROWN_ENGINE_TIPS[c.phase];
 },
 // The first fight with the engine opens with Dace, once.
 opening(c){
  if(c.kind!=='engine'||c.practice||stn().daceShown)return null;
  drownCommit({daceShown:true});
  return battleBeat(c,'daceFace','Sluicemaster Dace','“Mind the intakes, they bite. She’s two hundred years old and still the finest machine on this coast. I’m not letting a smith with a hammer anywhere near her.”');
 },
 // A broken engine never builds its pressure, or lets go of what it had built.
 onBreak(c){if(c.kind!=='engine')return;if(c.phase===1)c.vented=true;if(c.phase===2){c.vented=c.jammed=false;c.heroes.forEach(h=>h.soaked=false)}},
 afterHit:drownAfterHit,foeTurn:drownFoeTurn,foeStrike:drownFoeStrike,onTag:drownOnTag,
 pullForward:(c,f,lines)=>saltPull(f,lines),
 halves:(c,f)=>f.k==='sentry'&&!f.awake&&!f.jammedArm?'Its sleeping bronze turns half of it.':
  f.k==='lamprey'&&f.latch?'Clamped tight, it gives with the blow: halved.':f.k==='engine'&&c.sealed?'The boiler plates are shut and turn half of it.':f.k==='diver'&&c.kind==='divers'&&c.flare!=null&&'The flare’s glare spoils the aim: halved.',
 targetNote(c,f){const on=f.latch&&c.heroes.find(h=>h.id===f.latch);
  return on?'Latched: halved until '+on.name+' tags out.':c.kind==='divers'&&c.flare!=null?'Flare lit: your hits are halved.':f.k==='sentry'&&!f.awake&&!f.jammedArm?'Asleep: hits halved.':''},
 markText(c,f){const p=f.plan;
  if(f.k==='engine'&&p?.act==='pressure')return p.chip+(c.vented?' · vented':'');
  if(f.k==='engine'&&p?.act==='discharge'&&p.dmg)return p.chip+(drownSoakTag(c)?' · soaked ×2':'');
  return ''},
 foeTags:(c,f)=>f.k==='engine'&&c.sealed?'<em class="tag shield">Plates shut ½</em>':f.k==='sentry'&&f.hp>0?(f.jammedArm?'<em class="tag foe">Jammed</em>':f.awake?'<em class="tag foe">Waking</em>':'<em class="tag shield">Dormant ½</em>'):f.k==='lamprey'&&f.latch?'<em class="tag bleed">Latched ½</em>':f.k==='diver'&&c.kind==='divers'&&c.flare!=null?'<em class="tag shield">Glare ½</em>':'',
 heroTags:(c,h)=>(h.soaked?'<em class="tag ring">Soaked</em>':'')+(c.flare&&c.flare===h.id?'<em class="tag bleed">Flare</em>':'')+(c.foes.some(f=>f.k==='lamprey'&&f.hp>0&&f.latch===h.id)?'<em class="tag bleed">Latched</em>':''),
 hint:drownHint,
 layout:drownLayout,
 // The governor's label hangs below the wheel, clear of the engine's own label above it.
 markInset:(c,el)=>el.classList.contains('drown-governor')?el.getBoundingClientRect().height*1.15:0,
 onMark(c,f,el){el.classList.toggle('drown-dormant',f.k==='sentry'&&!f.awake&&!f.jammedArm)},
 onStats(c){
  for(const f of c.foes){const el=document.getElementById('unit-'+f.uid);if(el)el.hidden=!!f.hidden}
  drownFlare(c);
  c.heroes.forEach((h,i)=>{const el=document.getElementById('unit-'+i);if(el){el.classList.toggle('drown-soaked',!!h.soaked&&h.hp>0);el.classList.toggle('drown-flared',!!c.flare&&c.flare===h.id&&h.hp>0)}});
  drownLayout(c);
 },
 endRound(c){for(const f of c.foes)if(f.k==='lamprey')f.exposed=false;const lines=[];drownSettle(c,lines)},
 enemyTitle:c=>c.kind==='engine'?'The Tide Engine':c.foes.find(f=>f.hp>0)?.name||c.foes[0].name,
 async victory(c){
  if(c.practice)return endDrownSpar();
  const B=drownBattles[c.kind],boss=c.kind==='engine';
  state.position={area:B.area,x:boss?B.x-8:B.x+4,y:areas[B.area].feet};
  drownCommit({[B.flag]:true});
  await victoryCard(boss?'The Tide Engine falls still':B.name+' defeated',[['drowned:'+B.flag,B.xp,B.name]]);
  if(!boss)return openField(B.area,null,B.name+' defeated.'+(c.kind==='divers'?' One of them dropped a ring of keys: the engine hatch.':''));
  const fed=state.choice==='family';
  openField(B.area,null,'',()=>say([
   {text:'The pistons slow. The governor wheel spins down and stops. For the first time in weeks, the Engine Deep is quiet.'},
   {...DACE,text:'Do you know how long it took to get her breathing again? Eleven weeks. Eleven weeks of pumping by hand.'},
   {...MARA,text:'You filed every tooth by hand. I’d be proud of her too. Have you seen where the keepers sleep?'},
   {...DACE,text:'The Warden wanted a road. I wanted to see her run. Neither of us asked what she was for.'},
   {text:'Far off, through the walls, something heavy settles. Out in the bay, the causeway slides back under the water.'},
   fed?{...DACE,text:'My divers will row me to the supply boat. Tell your head keeper the engine’s hers again.'}
      :{...DACE,text:'Two divers left and no supper. I’ll take the next boat out. Tell your head keeper the engine’s hers again.'},
   {...ILYAN,text:'Ione will be at the bell cage. Whatever happens to this station now, that’s her call, and ours.',end:'Climb to the roof'}
  ],()=>backToField('The Tide Engine is still. Ione is waiting at the bell cage on the roof.')));
 },
 endPractice:c=>endDrownSpar(),
 retry:c=>startBattle('drowned',{kind:c.kind,retry:true}),
 stepBack(c){const {area,x}=drownBattles[c.kind];openField(area,x-11,'The party regroups out of reach.')}
};
const DROWN_GOV_TIP='The governor wheel is exposed: break it and the engine can’t take in water, and every hit on the engine gains +6. Mara’s skill breaks it at once.';
function drownSpar(){startBattle('drowned',{kind:'engine',practice:true})}
function endDrownSpar(){openField('dGallery',47,'',()=>campMenu('Back at the Keepers’ Mess. Everyone rests to full.'))}

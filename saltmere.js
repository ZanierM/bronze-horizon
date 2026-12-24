// Saltmere Coast, Act I: field locations and story flags.
const SALT = 'assets/saltmere/';
const salt = () => state.saltmere;
const saltRoster = () => [...(['pell','wenna'].includes(salt()?.recruit) ? [salt().recruit] : []), ...(salt()?.brine ? ['brine'] : [])];
const saltHero = (id, name, hp, atk, role, techniques) => {
 HEROES[id] = {name, hp, atk, role, art: 'salt-'+id, face: id+'Face'};
 AFF[id] = 'steel';
 TECH[id] = techniques;
 const [skill, desc] = Object.entries(techniques)[0];
 TREE[id] = {base:[skill,desc],paths:SALT_TREES[id]};
};
// The coast heroes' skill trees: two branches each, the second tier at party level 5.
const SALT_TREES={
 brine:[
  {path:'Harpoon',tiers:[
   {name:'Long Line',lv:3,perk:{skill:5},text:'Brine’s harpoon deals +5.',ex:'Harpoon hits for 21 instead of 16.'},
   {name:'Quick Reel',lv:5,perk:{cd:1},text:'Brine’s harpoon recharges a turn faster.',ex:'The harpoon is ready one turn after use instead of two.'}]},
  {path:'Seamanship',tiers:[
   {name:'Sea Legs',lv:3,perk:{tough:4},text:'Brine takes 4 less damage from every hit.',ex:'A cutter’s 8-damage cutlass costs her 4.'},
   {name:'Boarding Hook',lv:5,perk:{attack:5},text:'Brine’s Attack deals +5.',ex:'A plain attack hits for 17 instead of 12.'}]}],
 pell:[
  {path:'Haul',tiers:[
   {name:'Strong Back',lv:3,perk:{attack:4},text:'Pell’s Attack deals +4.',ex:'A plain attack hits for 14 instead of 10.'},
   {name:'Heavy Sack',lv:5,perk:{skill:6},text:'Grain Sack deals +6.',ex:'Grain Sack hits for 20 instead of 14.'}]},
  {path:'Carter',tiers:[
   {name:'Thick Coat',lv:3,perk:{tough:4},text:'Pell takes 4 less damage from every hit.',ex:'A crab’s 14-damage claw costs him 10.'},
   {name:'Teamster',lv:5,perk:{cd:1},text:'Pell’s skill recharges a turn faster.',ex:'Cart Shield is ready one turn after use instead of two.'}]}],
 wenna:[
  {path:'Knife',tiers:[
   {name:'Gutting Stroke',lv:3,perk:{attack:4},text:'Wenna’s Attack deals +4.',ex:'A plain attack hits for 15 instead of 11.'},
   {name:'Fillet',lv:5,perk:{skill:6},text:'Gutting Knife deals +6.',ex:'Gutting Knife hits for 23 instead of 17.'}]},
  {path:'Harbour voice',tiers:[
   {name:'Quick Call',lv:3,perk:{cd:1},text:'Wenna’s skill recharges a turn faster.',ex:'Rally is ready one turn after use instead of two.'},
   {name:'Weathered',lv:5,perk:{tough:4},text:'Wenna takes 4 less damage from every hit.',ex:'The eel’s 16-damage strike costs her 12.'}]}]
};
saltHero('brine','Brine',60,12,'pulls enemies forward',{'Harpoon':'Damage a foe, pull it out of the back row and interrupt its wind-up.','Barbed Line':'A stronger harpoon throw that exposes the target.'});
saltHero('pell','Pell',68,10,'shields allies',{'Grain Sack':'Throw a grain sack to damage and daze one foe.','Cart Shield':'Move a cart into place to halve the party’s next incoming hits.'});
saltHero('wenna','Wenna',54,11,'rallies the party',{'Rally':'Give each standing ally +4 damage on their next hit.','Gutting Knife':'Strike one exposed foe and leave it vulnerable to follow-up attacks.'});

const saltBackdrop = {saltCliff:'cliff',saltVillage:'village',saltFlats:'flats',saltHarbour:'harbour',saltLight:'lighthouse'};
const saltNames = ['Cliff Road','Saltmere Village','Salt Flats','The Seized Harbour','Lighthouse Point'];
const saltFeet = [78,74,76,76,76];
for (const [i,area] of SALTMERE.entries()) {
 areas[area] = {get art(){return area==='saltHarbour'&&salt()?.quell?'salt-freed':'salt-'+saltBackdrop[area]},name:saltNames[i],top:saltFeet[i]-1,bottom:saltFeet[i]+2,start:5,feet:saltFeet[i],size:22};
 ratios[area] = 2;
 fronts[area] = (saltFeet[i]+9)/100;
 needs[area] = ['townSteps','maraSteps'];
}
for (const name of [...Object.values(saltBackdrop),'freed','arena','boat','gulls','gull0','gull1','gull2','crab','eel','cutter','quell','crane','brine-steps','flats-pan-wet','flats-pan-dry','cantor-steps','netter-steps','raker-steps','keeper-steps','child-steps','cutter-steps','quell-steps']) art['salt-'+name] = SALT+name+'.webp';
for (const [who,id] of [['Brine','brine'],['The Cantor','cantor'],['Harbourmaster Quell','quell'],['Nessa','netter'],['Ossin','raker'],['Linn','linn'],['The innkeeper','keeper'],['Pip','pip'],['Garrison cutter','cutter']]) {
 art[id+'Face'] = SALT+id+'-face.webp';
 speakerPortraits[who] = id+'Face';
}
const saltProps = ['mark2','mark3','notice','kit','inn-sign'];
for (const id of saltProps) art['salt-'+id] = SALT+id+'.png';
for (const id of ['cargo-crate','stamped-ingots','boat-rope','sluice-wheel-clear','sluice-wheel-salted']) art['salt-'+id]=SALT+id+'.webp';
art['salt-sluice-mount']=SALT+'sluice-linkage.webp';
// Battle frames. Heroes: 0 stance, 1 wind-up, 2 strike, 3 follow-through, 4 guard. Foes: see saltPose below.
// Brine's, Pell's and Wenna's frames share Rowan's scale: a 351 px canvas with the head at about the same height.
FRAMESETS.brine={n:5,top:.236};
FRAME_OF['salt-brine']='brine';art['salt-brine']=SALT+'brine-0.webp';
for(let i=0;i<5;i++) art['brine-'+i]=SALT+'brine-'+i+'.webp';
for(const id of ['pell','wenna']){
 FRAMESETS[id]={n:5,top:.236};FRAME_OF['salt-'+id]=id;art['salt-'+id]=SALT+id+'-0.webp';
 for(let i=0;i<5;i++) art[id+'-'+i]=SALT+id+'-'+i+'.webp';
}
// Crab: 0 claws out, 1 tucked behind its raised shell, 2 shell cracked. Cutter: 0 ready, 1 wind-up, 2 slash.
// Quell: 0 at the levers, 1 blowing the whistle. Frame 0 is the original single sprite.
for(const [id,n] of [['crab',3],['cutter',3],['quell',2]]){
 FRAMESETS[id]={n,top:0};FRAME_OF['salt-'+id]=id;
 for(let i=0;i<n;i++) art[id+'-'+i]=SALT+id+(i?'-'+i:'')+'.webp';
}
FOE_POSE.cutter=p=>p.act==='strike'?1:0;
FOE_POSE.quell=p=>p.act==='whistle'?1:0;
const saltPose=f=>f.k==='crab'?(f.shell?1:2):0;

const BRINE={who:'Brine'},CANTOR={who:'The Cantor'},QUELL={who:'Harbourmaster Quell'},NESSA={who:'Nessa'},OSSIN={who:'Ossin'};
// Pair talks at the Lantern & Gull. Appended after the Prologue's four so saved talk indices keep their meaning.
// Each one waits until both heroes have joined.
{
 const has=id=>id==='brine'?!!salt()?.brine:salt()?.recruit===id;
 TALKS.push(
  ['Wenna and Tessa',[
   {...WENNA,text:'Pip asked me last night if you were a real doctor or a pretend one.'},
   {...TESSA,text:'What did you tell her?'},
   {...WENNA,text:'That a pretend one wouldn’t have sat up with her through a fever on a cart.'},
   {...TESSA,text:'I learned on cart roads. Proper doctors stay where the beds are.'},
   {...WENNA,text:'Then I’ll keep the improper one. She’s safer with Nessa till the boat’s back. I keep telling myself that.'}
  ],()=>has('wenna')],
  ['Pell and Rowan',[
   {...PELL,text:'You picked the grain over my family, back on the road.'},
   {...ROWAN,text:'I did. I’ve thought about it since.'},
   {...PELL,text:'So have I. Hollin ate for a week on that wagon. My girl’s cousins live in Hollin.'},
   {...ROWAN,text:'That doesn’t make it right.'},
   {...PELL,text:'No. It makes it done. Carters learn the difference or they stop carting.'}
  ],()=>has('pell')],
  ['Brine and Mara',[
   {...BRINE,text:'You looked at my rope splices like they owed you money.'},
   {...MARA,text:'They’re good. Better than good. Who taught you?'},
   {...BRINE,text:'My mother. She said a knot should hold until you want it to stop holding.'},
   {...MARA,text:'A smith says the same about a rivet.'},
   {...BRINE,text:'Then we’ll get on. Just keep your hammer away from my boat.'}
  ],()=>has('brine')],
  ['Brine and Ilyan',[
   {...BRINE,text:'You wore the crimson once. I can tell from how you stand when the bell goes.'},
   {...ILYAN,text:'I did. I rang the signal that emptied a harbour like this one.'},
   {...BRINE,text:'And now you’re sleeping under my roof beams.'},
   {...ILYAN,text:'If you want me gone, say so.'},
   {...BRINE,text:'I want you useful. Saltmere has had enough of men who only felt sorry.'}
  ],()=>has('brine')],
  ['Brine and Rowan',[
   {...ROWAN,text:'You watched the convoy leave. Did you see anyone who didn’t look like a soldier?'},
   {...BRINE,text:'One. On the last barge, wrapped in a garrison cloak too big for her. She was counting the bells as we rang them out.'},
   {...ROWAN,text:'Counting them?'},
   {...BRINE,text:'Out loud. Like she was checking they were all still there.'},
   {...ROWAN,text:'That’s my sister.'}
  ],()=>has('brine')]
 );
}
const RECRUIT_SHEETS={brine:'salt-brine-steps',pell:'pellSteps',wenna:'wennaSteps'};
const saltArtNeeds={
 saltCliff:['salt-mark2','salt-gulls'],
 saltVillage:['salt-keeper-steps','salt-netter-steps','salt-child-steps','salt-raker-steps','salt-cutter-steps','salt-notice','salt-inn-sign','pellSteps','wennaSteps','pipSteps','wagon','netterFace','rakerFace','pellFace','wennaFace'],
 saltFlats:['salt-flats-pan-wet','salt-flats-pan-dry','salt-brine-steps','salt-raker-steps','salt-sluice-wheel-salted','salt-sluice-wheel-clear','salt-crab','salt-eel','salt-boat-rope','salt-sluice-mount','brineFace','rakerFace'],
 saltHarbour:['salt-cutter-steps','salt-quell-steps','salt-brine-steps','salt-cargo-crate','salt-stamped-ingots','salt-inn-sign','quellFace','brineFace'],
 saltLight:['salt-boat','salt-cantor-steps','salt-brine-steps','salt-mark3','salt-kit','cantorFace','brineFace']
};
function saltNeeds(area){return [areas[area].art,...saltArtNeeds[area]]}
function enterSaltmere(){
 state.ch3done=true;
 openField('saltCliff',5);
}
const saltCommit=flags=>{Object.assign(salt(),flags);save()};
const saltReward=(id,xp,label)=>award('saltmere:'+id,xp,label);
// ───────── Keepsakes ─────────
// Each Saltmere side quest ends with a keepsake: a small, lasting battle effect, listed in the Menu. Owning one is read
// from the quest's own flag, so saves that finished a quest before keepsakes existed have it too.
const KEEPSAKES=[
 {id:'net',name:()=>'Nessa’s spare net',got:s=>!!s.forgery,from:'Nessa, for reading the forged order',
  text:'Once a fight, the first hero a foe would knock out is caught and stays up with 1 HP.',hint:'Someone in the village is worried about a requisition order.'},
 {id:'bark',name:()=>'Willow bark',got:s=>s.fevers==='done',from:'Ossin, for treating the salt-rakers',
  text:'Tessa’s Mend heals 6 more.',hint:'The salt-rakers have a fever going round.'},
 {id:'gull',name:()=>'Linn’s painted gull',got:s=>s.sign==='done',from:'Linn, for bringing the inn sign home',
  text:'In every fight, each hero’s first hit gains +3.',hint:'A child at the inn has lost something to the wind.'},
 {id:'stores',name:s=>s.recruit==='wenna'?'The store’s spare cloth':'Coil of dry rope',got:s=>!!s.stores,from:s=>s.recruit==='wenna'?'Wenna, from the village store':'Pell, from under the crate on the quay steps',
  text:'When the bell tolls, the bench recovers half their health instead of a third.',hint:'Something useful is stuck behind a locked door or a heavy crate in the village.'}];
const keepsake=id=>{const s=typeof salt==='function'&&salt();return !!s&&!!KEEPSAKES.find(k=>k.id===id)?.got(s)};
// The line that hands a keepsake over, after the quest's own message.
const keepsakeNote=id=>{const k=KEEPSAKES.find(k=>k.id===id),s=salt()||{};return ' Keepsake: '+k.name(s)+'. '+k.text+' (Menu › Keepsakes)'};
function keepsakeMenu(back){const s=salt()||{},list=KEEPSAKES.filter(k=>(!k.region||k.region==='saltmere'||(k.region==='drowned'?state.drowned?.arrived:state.concord?.arrived))),got=list.filter(k=>k.got(s)).length;
 controls('Menu','Keepsakes',got+' of '+list.length+' from favours along the way.'+list.map((k,i)=>(list.some(x=>x.region==='drowned')&&(!i||k.region!==list[i-1].region)?'<strong class="keepsake-region">'+(k.region==='drowned'?'The Drowned Station':k.region==='concord'?'Concord':'Saltmere')+'</strong>':'')+(k.got(s)
  ?'<span class="skill-desc keepsake">'+RoadArt.tile(k.id==='stores'&&s.recruit==='wenna'?'cloth':k.id)+'<b>'+k.name(s)+'</b> · '+k.text+' <small>From '+(typeof k.from==='function'?k.from(s):k.from)+'.</small></span>'
  :'<span class="skill-desc keepsake missing"><b>Not yet found</b> · '+k.hint+'</span>')).join(''),[['Back',back]]);
 panel.querySelector('button')?.focus({preventScroll:true})}
function saltReturn(flags,message,xp=0){
 saltCommit(flags);
 openField(field.area,null,message);
 if(xp)saltReward(Object.keys(flags)[0],xp,message);
}
function saltGoal(){
 const s=salt();
 if(s.done)return 'Brine’s boat is waiting at the end of the breakwater. Look out towards the station to sail across.';
 if(!s.mark2)return 'Read Wren’s chalk on the milestone overlooking the sea.';
 if(!s.gulls)return 'Drive the saltgulls away from the spilled fish.';
 if(!s.recruit)return 'Find '+(state.choice==='family'?'Wenna and Pip':'Pell and his wagon')+' in Saltmere Village.';
 if(!s.brineMet)return 'Follow the salt pans east and speak with the harpooner.';
 if(!s.flats)return 'Help Brine drain the north pan. Keep the deep pan flooded for her boat.';
 if(!s.cutters)return 'Enter through the back gate and clear the cutters from the quay.';
 if(!s.quell)return 'Stop Quell’s crane and free the fishing boats.';
 if(!s.cantor||!s.mark3)return 'Walk the breakwater to the bell tower. Speak with the scholar and check the tower door.';
 return 'Meet Brine at the end of the breakwater.';
}
function saltFieldText(f,message,spot){
 controls('Act I · Saltmere Coast',areas[f.area].name,message||f.spot?.hint||guide()?.text||saltGoal(),spot);
 panel.classList.toggle('salt-route',!spot.length);
}
function saltExit(area,dir){
 const s=salt();
 if(dir<0)return {saltCliff:['grain',89],saltVillage:['saltCliff',93],saltFlats:['saltVillage',93],saltHarbour:['saltFlats',93],saltLight:['saltHarbour',93]}[area];
 return {saltCliff:s.mark2&&s.gulls&&['saltVillage',5],saltVillage:s.recruit&&['saltFlats',5],saltFlats:s.flats&&['saltHarbour',5],saltHarbour:s.quell&&['saltLight',5]}[area];
}
function saltTick(f,foe){
 // The first sight of the sea waits until the party has finished walking in, so nobody is left off screen.
 // On an upright phone the camera looks out to sea, then at the milestone, as each line is spoken.
 if(f.area==='saltCliff'&&!salt().arrived&&!f.arrive&&f.x>12){
  persistField();
  say([{...MARA,beat:'quiet',text:'It doesn’t end.',fx:()=>look(84)},{...ILYAN,text:'A sea wind. We used to practise it in the cloister. We never got the taste right.'},{...ROWAN,text:'Look at the milestone. Someone’s written on the seaward face.',fx:()=>look(66)}],()=>{saltCommit({arrived:true});backToField()});
  return true;
 }
 if(foe){
  persistField();mode='approach';f.prompt.hidden=true;held.clear();foe.el.classList.add('warning');
  setTimeout(()=>{if(mode==='approach')startBattle('saltmere',{kind:foe.kind})},520);
  return true;
 }
 const dir=f.x<2.5?-1:f.x>97.5?1:0, exit=dir&&saltExit(f.area,dir);
 if(exit){openField(...exit);return true}
 return false;
}
// Use the painted feature itself as a target. A small brass glint hints at it
// without laying a second sign or text box on the ground.
function fieldFeature(x,base,w=5,h=9){
 return prop('field-feature',x,base,w,'<i aria-hidden="true"></i>',null,h);
}
function aimAtFieldObject(f,e){
 const targets=f.spots.filter(s=>(!s.when||s.when())&&s.el).filter(s=>{
  const r=s.el.getBoundingClientRect(),m=matchMedia('(pointer: coarse)').matches?16:7;return e.clientX>=r.left-m&&e.clientX<=r.right+m&&e.clientY>=r.top-m&&e.clientY<=r.bottom+m/2;
 });
 const distance=s=>{const r=s.el.getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
 const s=targets.sort((a,b)=>distance(a)-distance(b))[0];
 if(s){
  const y=s.y??areas[f.area].feet;
  f.target={x:clamp(s.x+(f.x<s.x?-1:1)*(CONCORD.includes(f.area)?(s.el.classList.contains('walker')?6:4):s.el.classList.contains('walker')?4:2.4),3,97),y};
  f.tapSpot={...s,y};
 }
}
function setupSalt(f){
 const s=salt(),y=areas[f.area].feet;
 document.querySelector('header small').textContent='ACT I';
 view.classList.add('salt-scene');view.dataset.area=f.area;
 f.foes=[];
 const item=(id,x,w,feet=y,cls='')=>prop('salt-object '+cls,x,feet,w,sceneryImage('salt-'+id));
 const actor=(id,x,sheet='salt-'+id+'-steps',size=18)=>{
  const depth=({keeper:4,child:2,netter:4,raker:3,pell:3,wenna:4,cantor:3,brine:2})[id]||0;
  return npc('salt-n-'+id,sheet,x,y-depth,x>=35?-1:1,size);
 };
 const spot=(x,label,act,el=null,hint=null,prompt=null)=>{
  const marker=el??fieldFeature(x,y-4);
  f.spots.push({x,y,r:4.3,label,el:marker,hint,prompt,act:()=>{persistField();act()}});
 };
 const spawn=(kind,x,key,name,hint,sheet=false)=>{
  const el=sheet?actor(key,x):unit('field-'+kind,'salt-'+key,x,100-y,key==='gulls'?16:key==='eel'?15:13);
  if(!sheet)el.classList.add('coast-foe');
  f.foes.push({kind,x,el,name,hint,warn:17,stop:sheet?7:9});
 };
 if(f.area==='saltCliff'){
  const chalk=findable(item('mark2',65.7,3.6,69),()=>!salt().mark2);
  prop('salt-milestone salt-plaque',65.7,62.4,7,'<small>Saltmere 1</small>');
  spot(66,'Read the milestone',()=>say([{...ROWAN,text:'A wave and a boat. Wren always draws the sail before the hull.'},{...ROWAN,beat:'quiet',text:'She didn’t walk. She sailed.'}],()=>saltReturn({mark2:true},'Wren boarded the convoy.',20)),chalk,null,'Read the chalk mark on the milestone');
  if(s.mark2&&!s.gulls)spawn('gulls',86,'gulls','Saltgulls','Three wingsets over the fish basket.');
 }
 if(f.area==='saltVillage'){
  const inn=s.sign==='done'?item('inn-sign',20.4,4.1,61):fieldFeature(24,56,7,13);
  spot(27,'Rest at the Lantern & Gull',()=>{cancelAnimationFrame(raf);held.clear();f.target=null;f.vx=f.vy=0;sfx('heal');campMenu()},inn,'Change the active three, swap techniques or talk.');
  actor('keeper',21.5);
  spot(12,'Read the requisition notice',()=>say([{text:'BOATS REQUISITIONED BY ORDER OF THE FIRST WARDEN.'},{...TESSA,text:'There’s a ration stamp underneath. They’re feeding people while the boats sit under lock.'}],()=>backToField()),item('notice',12,3.6,y-5));
  const netter=actor('netter',38);
  spot(38,s.forgery?'Talk to Nessa':'Check Nessa’s order',checkForgery,netter,null,s.forgery?null:'Rowan · Check Nessa’s requisition order');
  const raker=actor('raker',57);
  spot(57,s.fevers?'Talk to Ossin':'Ask about the fevers',feverQuest,raker);
  if(s.fevers==='asked')spot(69,'Fill a pot at the well',()=>say([
   {...TESSA,text:'Fill it from the bucket, not the trough. We’ll boil it at the pans before anyone drinks.'}
  ],()=>saltReturn({fevers:'water'},'Take the water to the sick salt-rakers.')));
  const child=actor('child',30,undefined,14);
  spot(30,s.sign==='done'?'Talk to Linn':s.sign==='found'?'Return the inn sign':'Ask Linn about the inn sign',signQuest,child);
  const family=state.choice==='family';
  if(s.recruit==='wenna'&&!s.stores)spot(63,'Ask Wenna about the locked store',()=>say([{...WENNA,text:'Nessa keeps a key behind the blue shutter. She’s told me to use it any time.'},{...TESSA,text:'Fresh cloth and a clean pot. I can use both at the pans.'},{...WENNA,text:'Take the spare bundle too. Whoever’s waiting their turn at the back can patch up properly.'}],()=>saltReturn({stores:true},'Wenna opened the village store.'+keepsakeNote('stores'),15)),findable(fieldFeature(63,y-5),()=>!salt().stores));
  const recruit=family?'wenna':'pell';
  if(!family)prop('wagon',79,y-4,12.6,'<img src="'+art.wagon+'" alt="Pell’s wagon">');
  if(!s.recruit){
   const person=actor(recruit,74,RECRUIT_SHEETS[recruit]);
   if(family)actor('pip',77.6,'pipSteps',14);
   spot(74,'Talk to '+HEROES[recruit].name,()=>saltRecruit(recruit),person);
  }
  spot(87,'Harbour stair',()=>{
   if(s.quell)return openField('saltHarbour',30);
   say([{who:'Garrison cutter',text:'Quay’s closed. Boat owners get their grain at the market. Same as everyone.'}],()=>backToField('The garrison blocks the stair. Try the flats.'))
  },s.quell?fieldFeature(84,58,8,12):actor('cutter',87),null,s.quell?'Take the harbour stairs':'Ask the guard about the harbour stairs');
 }
 if(f.area==='saltFlats'){
  // The channel in front of the pan wall, painted over from the art itself: deep water while the north pan is flooded,
  // a dry salt-crusted bed once it's drained. Cut to the channel's own edges, so it sits in the painting.
  {const pan=document.createElement('img');pan.className='salt-pan-water';pan.alt='';pan.src=art['salt-flats-pan-'+(s.northDry?'dry':'wet')];view.prepend(pan)}
  const wheel=prop('sluice-control',47.4,y-2.2,13,
   sceneryImage('salt-sluice-mount')+sceneryImage(s.wheelFixed?'salt-sluice-wheel-clear':'salt-sluice-wheel-salted','sluice-handle'));
  spot(43,s.wheelFixed?'Set the sluices':'Inspect the jammed wheel',sluiceMenu,wheel,null,s.brineMet&&!s.wheelFixed?'Mara · Repair the sluice wheel':null);
  if(!s.brine){
   const person=actor('brine',25);
   spot(25,'Talk to Brine',meetBrine,person);
  }
  if(s.fevers==='water') {
   const person=actor('raker',17);
   spot(17,'Check the salt-rakers',treatRakers,person,null,'Tessa · Treat the salt-rakers');
  }
  if(s.northDry&&!s.crabs)spawn('crabs',55,'crab','Shore crabs','A shell is raised.');
  if(s.northDry&&s.crabs&&!s.eel&&s.deepWet)spawn('eel',76,'eel','Tide eel','Watch for the ripples.');
  if(s.eel&&s.northDry&&s.deepWet&&!s.flats)
   spot(90,'Help Brine hide the boat',()=>say([{...BRINE,text:'Take the loose end. Pull with the swell, then let it run. There. From the quay, they’ll only see salt.'},{...BRINE,text:'Follow my rope round the end wall. It takes you to the harbour’s back gate.'}],()=>saltReturn({flats:true},'The harbour back gate is open.',25)),item('boat-rope',90.5,5,y-1.4,'grounded-prop'));
 }
 if(f.area==='saltHarbour'){
  if(s.recruit==='pell'&&s.stores)item('cargo-crate',29,5.3,y-4.3,'grounded-prop');
  if(s.recruit==='pell'&&!s.stores)spot(25,'Pell · Move the heavy crate',()=>say([{...PELL,fx:()=>{const box=view.querySelector('.pell-cargo');sceneryMotion(box,[{left:'25.8%'},{left:'29%'}],420);if(box)box.style.left='29%'},text:'Lean it against my knee. Good. There’s a bundle of dry rope under here.'},{...PELL,text:'Keep it. Anyone resting at the back can lash a sling and get their breath properly.'}],()=>saltReturn({stores:true},'Pell cleared the quay steps and found rope.'+keepsakeNote('stores'),15)),item('cargo-crate',25.8,5.3,y-3.5,'grounded-prop pell-cargo'));
  if(!s.cutters)spawn('cutters',45,'cutter','Toll cutters','A pair is guarding the quay.',true);
  if(s.cutters&&!s.quell)spawn('quell',72,'quell','Harbourmaster Quell','The crane hook is moving.',true);
  if(s.quell)spot(43,'Stairs to the village',()=>openField('saltVillage',87),fieldFeature(43,68,7,14),null,'Climb the stairs to the village');
  spot(16,'Read the stamped ingots',()=>say([{...MARA,text:'OCHRE FOUNDRY. That bronze didn’t come by road. See the salt in the stamp?'},{...ROWAN,text:'So he’s moving metal as well as grain.'}],()=>tellRumour('cinder')),item('stamped-ingots',16.4,6.5,y-2.5,'grounded-prop'));
  if(s.sign==='asked')spot(87,'Recover the inn sign',()=>say([{...BRINE,text:'Hook the iron bracket. That’s it. Try not to turn the gull upside down.'}],()=>saltReturn({sign:'found'},'Bring the inn sign back to Linn.')),item('inn-sign',87,4,y+2));
 }
 if(f.area==='saltLight'){
  const scholar=actor('cantor',50);
  spot(50,'Talk to the Cantor',cantorScene,scholar);
  if(!s.cantor)item('kit',55,4.1,y-4);
  spot(71,'Read the tower door',towerMark,findable(item('mark3',70.8,2.8,53),()=>!salt().mark3),null,'Read the chalk mark on the tower door');
  if(s.cantor&&s.mark3&&!s.done)spot(89,'Meet Brine at the boat',departure,actor('brine',89));
  if(s.done)spot(89,'Look towards the station',showSaltEnding);
 }
 if(f.foes.length){
  f.banner=document.createElement('div');f.banner.className='nearby';f.banner.setAttribute('role','status');f.banner.hidden=true;view.append(f.banner)
 }
}
// Each recruit joins in a short scene that shows who they are, and the join message names what they do in battle
// (their first fight then opens with it: see FIGHTS.saltmere.opening).
function saltRecruit(id){
 const lines=id==='wenna'?[
  {who:'Pip',text:'Tessa! I kept the cool cloth on my forehead, just like you said.'},
  {...WENNA,text:'We made it home. By dawn they’d chained my husband’s boat to the boom. They left a bag of flour on the step as if that settled it.'},
  {text:'Down on the quay, a netter loses his grip on a wet coil of rope. Wenna whistles once, sharp, and three people drop what they’re holding to catch it before it reaches the water.'},
  {...MARA,text:'They all moved at once.'},
  {...WENNA,text:'Twenty years of calling over gulls. When I shout, the whole quay pulls together.'},
  {...WENNA,text:'I know which doors still open here. Take me with you. I want our boat back.'}
 ]:[
  {text:'Pell’s wagon stands by the well. Someone has chalked a crimson bell and a number on its tailboard.'},
  {...PELL,text:'The grain reached Hollin. I slept on the empty wagon, and this morning a cutter chalked it for the garrison.'},
  {...PELL,text:'They wrote it down before they asked. That’s the last time I stand still when a man comes round with a ledger.'},
  {...MARA,text:'Your near wheel’s cracked through. They’d have dragged it to the quay and blamed you for the noise.'},
  {text:'Pell sets his shoulder under the axle and lifts the corner of the wagon clear of the ground while Mara knocks a wedge in under the hub.'},
  {...ROWAN,text:'On the Grain Road you held a whole cart back with one arm.'},
  {...PELL,text:'Somebody has to stand at the downhill end. I’m wide, and I don’t mind.'},
  {...PELL,text:'Room for a carter? When something comes at you, I’ll put the cart in the way.'}
 ];
 const role=id==='wenna'?'In battle she rallies the party: her call adds +4 to everyone’s next hit.':'In battle he shields the party: his cart halves the hits that come next.';
 say(lines,()=>saltReturn({recruit:id},HEROES[id].name+' joined. '+role+' Choose your battle party at the inn.',30));
}
function checkForgery(){
 if(salt().forgery)return heard('glasswind')?say([{...NESSA,text:'My son has his boat because you read the small print. He’ll name his next net after you, which is as close to thanks as you’ll get.'}],()=>backToField()):say([{...NESSA,text:'My son has his boat because you read the small print. You’re going east after the convoy? Then you’ll pass the steppe road.'}],()=>tellRumour('glasswind'));
 say([{...NESSA,text:'They’ve already taken my son’s boat. This one says they can take his little punt as well.'},{...ROWAN,text:'The bell seal’s smudged outwards. They pressed it onto wet paper. Voss’s clerks use dry wax so it breaks when you peel it.'}],()=>{
  mode='dialog';
  controls('Requisition','Nessa’s punt','The forged order has the same serial as the notice on the well.',[['Show Nessa the duplicate seal',()=>say([{...NESSA,text:'I’ll take both papers to the quartermaster, with three neighbours to hear him answer.'},{...NESSA,text:'Take my spare net. It’s caught heavier things than a friend who’s about to fall.'}],()=>saltReturn({forgery:true},'Nessa’s family keeps its punt.'+keepsakeNote('net'),25))],['Leave it for now',()=>backToField()]]);
 });
}
function feverQuest(){
 const f=salt().fevers;
 if(f==='water')return say([{...OSSIN,text:'Take the east road. The sick rakers are resting near the first pan.'}],()=>backToField());
 const lines=f==='done'?[{...OSSIN,text:'The runners are back on the banks. We started hanging a fresh-water jar from each rake post.'}]:[
  {...OSSIN,text:'Two rakers down with fever. We rinse the salt off in the ditch, but it stings worse every day.'},
  {...TESSA,text:'I’ll see them at the first pan. Bring a pot of fresh water to the windmill before the noon shift.'}
 ];
 if(state.hearth?.saltVillage)lines.push({...OSSIN,text:state.hearth.saltVillage===1?'The new wraps saved my thumb. See? I can hold a rake again.':'My boy took the first turn carrying water. He made me sit down and let him undo the laces.'});
 say(lines,()=>f==='done'?(heard('mirewood')?backToField():tellRumour('mirewood')):saltReturn({fevers:'asked'},'Get fresh water from the village well.'));
}
function treatRakers(){
 say([{...TESSA,text:'The ditch has backed up into the well trough. Drink only boiled water until it clears. I’ll leave the willow bark with the one who can still stand.'},{...OSSIN,text:'I’ll tie a blue strip on the good jars. No one has to guess which is safe.'},{...OSSIN,text:'Take the rest of the willow bark. Your healer will know what to do with it better than we do.'}],()=>saltReturn({fevers:'done'},'Tessa treated the salt-rakers.'+keepsakeNote('bark'),30));
}
function signQuest(){
 const status=salt().sign;
 const linn={who:'Linn'};
 if(status==='found')return say([{...linn,text:'You got it! I can paint the gull’s eye back on. The lantern still looks like a turnip, but that was always true.'},{...linn,text:'I painted a little gull for you as well. For luck. The first swing is always the lucky one.'}],()=>saltReturn({sign:'done'},'The Lantern & Gull sign is back.'+keepsakeNote('gull'),25));
 if(status==='done')return say([{...linn,text:'If you can see a turnip and a gull, you’re home.'}],()=>backToField());
 say([{...linn,text:'The wind pulled the inn’s landing sign clean off. Last I saw, the gull was floating face-down by the outer quay.'}],()=>saltReturn({sign:'asked'},'Look for the sign at the far end of the quay.'));
}
function meetBrine(){
 const met=salt().brineMet;
 say(met?[{...BRINE,text:salt().flats?'The rope shows the way to the quay.':'North dry, deep wet. The deep pan hides my boat. The north bed is how we get across.'}]:[
  {...BRINE,text:'If you’re from the garrison, you’re welcome to go looking for my boat. Try the deep pan with your best boots on.'},
  {...MARA,text:'You’re stowing a boat in salt water. Clever. But that wheel hasn’t turned since the last spring tide.'},
  {...BRINE,text:'Can you fix it? Drain the north pan to make a path. Leave the deep one flooded. There’s an eel in it that doesn’t like to share.'}
 ],()=>met?backToField():saltReturn({brineMet:true,deepWet:true},'Repair the wheel to drain the north pan.'));
}
function sluiceMenu(){
 const s=salt();
 if(!s.brineMet)return say([{...MARA,text:'The pin’s packed with salt. Before I start letting water out, let’s find who tends the pans.'}],()=>backToField());
 if(s.flats)return say([{...BRINE,text:'Leave those boards where they are. The north bed’s safe to cross and the deep pan still hides the boat.'}],()=>backToField());
 const handle=view.querySelector('.sluice-handle');
 const turn=(degrees)=>sceneryMotion(handle,[{transform:'rotate(0deg)'},{transform:'rotate('+degrees+'deg)'}],650);
 let moving=false;
 if(!s.wheelFixed){
  let turning;
  return say([{...MARA,text:'Hold that board. I’ll drive the old pin through from the dry side. There. It’ll turn if you lean on it together.',fx:()=>{
   if(handle)handle.src=art['salt-sluice-wheel-clear'];
   turning=turn(125);
   sfx('ward');
  }}],async ()=>{
   if(moving)return;
   moving=true;
   await turning;
   saltReturn({wheelFixed:true},'Mara repaired the sluice wheel.',15);
  });
 }
 const moveGate=async (flags,message,degrees)=>{
  if(moving)return;
  moving=true;
  for(const button of panel.querySelectorAll('button'))button.disabled=true;
  await turn(degrees);
  saltReturn(flags,message);
 };
 mode='dialog';cancelAnimationFrame(raf);held.clear();fStop();
 controls('Salt pans','Sluice wheel','North pan: '+(s.northDry?'dry':'flooded')+' · Deep pan: '+(s.deepWet?'flooded':'drained')+'. Brine needs the deep pan flooded and a dry path north.',[
  [s.northDry?'Flood the north pan':'Drain the north pan',()=>moveGate({northDry:!s.northDry},s.northDry?'Water flows back over the path.':'The north bed is exposed.',s.northDry?-160:160)],
  [s.deepWet?'Drain the deep pan':'Flood the deep pan',()=>moveGate({deepWet:!s.deepWet},s.deepWet?'The boat’s keel is visible from the quay.':'The deep pan fills again.',s.deepWet?160:-160)],
  ['Back',()=>backToField()]
 ]);
}
function fStop(){field.target=null;field.vx=field.vy=0}
function cantorScene(){
 if(salt().cantor)return say([{...CANTOR,text:'I’ll meet you across the water. An old man with a bag of paper can usually find a lift.'}],()=>backToField());
 say([{...CANTOR,text:'Would you mind standing just there? The wind keeps taking the paper, and it seems to respect you.'},{...ILYAN,text:'I can hold the wind instead.'},{...CANTOR,text:'That coat. The wind order still puts the seam on the outside. So you can feel which way the air moves, they used to say. I think they just hated sewing.'},{...ROWAN,text:'Why doesn’t this bell ring?'},{...CANTOR,text:'Each tower is one voice in an old choir. The First Bell woke them. This one’s listening. Listen back and you can hear the hollow below it.'},{...CANTOR,text:'Voss once took copies for me. He used to leave the gaps where the stone was broken. I wish he still did.'},{...CANTOR,text:'Take my spare rubbing kit. Lay the paper flat and rub across the cut, never down it. I’ll meet you at the Drowned Station.',end:'Take the rubbing kit'}],()=>{
  state.items??={};state.items.towerRubbingKit=true;
  saltReturn({cantor:true},'Received the tower rubbing kit.',30);
 });
}
function towerMark(){
 say([{...ROWAN,text:'The bell with a line through it. And her W, with the last stroke too long.'},{text:'THE STATION STILL BREATHES. W.'},{...ILYAN,text:'Then we’d better get there while it does.'}],()=>saltReturn({mark3:true},'Wren’s trail leads to the Drowned Station.',20));
}
function departure(){
 say([{...BRINE,text:'I can take you. On the ebb, the old shoal gives you one clear channel. Put your weight low and leave the rope to me.'},{...ROWAN,text:'Wren went out this way?'},{...BRINE,text:'Watch the water just to the right of that black roof. That’s where we’ll find out.',end:'Sail for the Drowned Station'}],()=>{
  saltCommit({done:true});showSaltEnding()
 });
}
function showSaltEnding(){
 score.theme('sailing');
 cancelAnimationFrame(raf);held.clear();mode='card';screen('salt-lighthouse');
 view.innerHTML='<div class="title end"><small>ACT I · SALTMERE COAST</small><h1>Into the channel</h1></div><img class="salt-ended-boat" src="'+art['salt-boat']+'" alt="Brine’s boat sailing out">';
 controls('The Answering Towers','Brine’s boat clears the breakwater','The lighthouse falls behind. Out past the shoal, a breath of air breaks the water under the black roof.',[['Sail to the station',()=>showWorldMap(enterDrowned,['saltmere','drowned'])],['Map',()=>showWorldMap(showSaltEnding,['saltmere','drowned'])],['Return to Saltmere',()=>openField('saltLight',85)],['Title screen',title]]);
}
function saltTalk(){
 // Pair talks first (the Prologue's and the inn's), then a word at the table.
 const seen=state.talks??=[];if(TALKS.some((t,k)=>!seen.includes(k)&&(!t[2]||t[2]())))return campTalk();
 const s=salt();
 const talks=[
  [s.recruit==='wenna','netMending',[
   {...ROWAN,text:'How did you know that was your boat? I could barely see the mast.'},
   {...WENNA,text:'See the three green stitches? Pip picked the thread. Her dad said it would scare the fish.'},
   {...WENNA,beat:'quiet',text:'He made me sew the same three on his coat.'}]],
  [s.recruit==='pell','wheelSong',[
   {...ILYAN,text:'You hum a different note every time the wagon turns.'},
   {...PELL,text:'Left wheel sings in G. If I can hear myself over it, she needs grease.'},
   {...ILYAN,text:'G flat.'},{...PELL,text:'Already? Pass the tin.'}]],
  [s.brine,'lanternWatch',[
   {...TESSA,text:'Do people here always count the boats at dusk?'},
   {...BRINE,text:'Every lantern you can count is someone you don’t have to go looking for.'},
   {...TESSA,text:'How many tonight?'},{...BRINE,beat:'quiet',text:'All of them. Count again with me, will you?'}]]
 ];
 const next=talks.find(([available,key])=>available&&!s[key]);
 if(next)return say(next[2],()=>{saltCommit({[next[1]]:true});campMenu()});
 say([s.brine?{...BRINE,text:'All lights home. You can let the fire go down.'}:s.recruit==='wenna'?{...WENNA,text:'Pip left me half a biscuit. The half with the teeth marks.'}:s.recruit==='pell'?{...PELL,text:'Hear that? Neither do I. Good grease.'}:{...TESSA,text:'There’s room by the fire. I saved you a seat.'}],()=>campMenu());
}

const benchTip=()=>'Your bench: Tag swaps a rested hero in, with a move of their own. The bell restores reserves every '+bellEvery()+' rounds.';
// Coastal encounters use the shared formation, turn order and battle presentation.
const saltBattles={
 gulls:{area:'saltCliff',x:86,flag:'gulls',xp:25,name:'Saltgulls',tip:'While the flock holds together, single hits are halved and all three mob one hero. Sweep hits every gull and scatters them for the round.'},
 crabs:{area:'saltFlats',x:55,flag:'crabs',xp:40,name:'Shore crabs',tip:'A closed shell halves your hits, and its claw is the hard one. Mara’s skill splits the shell and blunts the claw.'},
 eel:{area:'saltFlats',x:76,flag:'eel',xp:50,name:'Tide eel',tip:'When it dives, everyone Guards. Still water brings it up open, +6 per hit. Strike the water and it bites, then comes up in a frenzy.'},
 cutters:{area:'saltHarbour',x:45,flag:'cutters',xp:55,name:'Toll cutters',tip:'Back to back, they halve every hit. Every other round they close on one hero: block the first cut and both are open next round.'},
 quell:{area:'saltHarbour',x:72,flag:'quell',xp:105,name:'Harbourmaster Quell',tip:''}
};
// Act I fields four heroes and benches up to two more. The lineup keeps the Prologue party first,
// then everyone else in the order they joined; the camp's Party screen chooses the four.
function saltLineup(){const ids=partyIds(),l=[...new Set((state.lineup||state.party||[]).filter(id=>ids.includes(id)))];for(const id of ids)if(!l.includes(id))l.push(id);return l.slice(0,6)}
const saltParty=()=>saltLineup().slice(0,4);
const saltBench=()=>saltLineup().slice(4,6);
// Four fighters instead of three: foes get about a third more health to match.
const saltHp=n=>Math.round(n*1.3);
function saltFoe(k,i,details){
 return {k,uid:'sf'+i,art:'salt-'+k,...details};
}
const cutterStrike=(f,t,name)=>saltStrike(t,19,(f.species==='boom'?'Axe':'Cutlass')+' → '+name);
const saltCutter=(i,x,b,hp=24)=>saltFoe('cutter',i,{...(i===1?{art:'roster-boom',species:'boom'}:{}),name:i===0?'Quay cutter':'Boom cutter',aff:'steel',hp,x,bottom:b,h:28});
function saltFoes(o){return saltFoeList(o).map(f=>f.hp?{...f,hp:saltHp(f.hp)}:f)}
function saltFoeList({kind}){
 if(kind==='gulls')return [0,1,2].map(i=>saltFoe('gulls',i,{art:'salt-gull'+i,name:['Lead gull','Bank gull','Shore gull'][i],aff:'wild',hp:36,x:[61,74,88][i],bottom:[44,38,34][i],h:17,cls:['salt-gull']}));
 if(kind==='crabs')return [0,1].map(i=>saltFoe('crab',i,{...(i?{art:'roster-shore',species:'shore'}:{}),name:i?'Shore crab':'Barnacle crab',aff:'steel',hp:i?36:48,x:64+i*17,bottom:24-i*4,h:20,shell:true,shellName:'Raised shell'}));
 if(kind==='eel')return [saltFoe('eel',0,{name:'Tide eel',aff:'wild',hp:100,x:79,bottom:24,h:44})];
 if(kind==='cutters')return [saltCutter(0,66,25,58),saltCutter(1,83,21,64)];
 return [
  saltFoe('quell',0,{name:'Harbourmaster Quell',the:'Quell',aff:'steel',hp:220,x:87,bottom:47,h:29,cls:['salt-quell']}),
  saltFoe('crane',1,{name:'Boom crane',aff:'forge',hp:0,x:77,bottom:26,h:58,hidden:true,cls:['salt-crane']}),
  {...saltCutter(2,58,22,21),name:'Reserve cutter',hp:0,hidden:true}
 ];
}
const saltGulls=c=>c.foes.filter(f=>f.k==='gulls'&&f.hp>0);
const gullsFlocking=c=>c.kind==='gulls'&&c.scattered!==c.round&&saltGulls(c).length>1;
// Quell's whistled cutter stands between him and the party.
// Two cutters fight back to back until a blocked pincer, or a fall, breaks them up.
const backToBack=(c,f)=>c.kind==='cutters'&&f.k==='cutter'&&!f.exposed&&c.foes.every(g=>g.hp>0)&&c.foes[0].plan?.act!=='none'&&!c.foes[0].stunned;
const screened=(c,f)=>c.kind==='quell'&&f.k==='quell'&&c.foes[2].hp>0&&!c.foes[2].hidden;
const saltWait=(chip,line=chip)=>({act:'none',danger:false,chip,line});
const saltStrike=(t,dmg,chip,extra={})=>({act:'strike',t,dmg,chip,...extra});
function saltPlans(c){
 const alive=aliveHeroes(c);
 if(!alive.length)return;
 for(const f of c.foes){
  if(f.k==='crane'){f.plan=saltWait('Exposed gear','');continue}
  if(f.hp<=0)continue;
  if(c.kind==='cutters'){f.exposed=!!f.openNext;f.openNext=false}
  const t=alive[(c.round+f.i-1)%alive.length],name=c.heroes[t].name;
  if(f.k==='eel'){
   f.submerged=c.round%2===0;f.hauledOpen=false;
   // Still water: if nobody struck it while it was under, it comes up slowly and open. Churned water brings a frenzy.
   f.exposed=!f.submerged&&c.round>1&&!c.churned;if(f.submerged)c.churned=false;
   // After its first dive (which teaches the party to Guard while it's under), as it resurfaces, Brine, still a guest
   // on the bank, hooks it with her harpoon line and drags it into the shallows: open for that round. Pulling foes
   // into reach is what she does in battle once she joins.
   if(f.submerged)c.dives=(c.dives||0)+1;
   else if(c.dives===1&&!c.hauled&&salt().brineMet&&!salt().brine){c.hauled='now';f.exposed=f.hauledOpen=true}
   f.plan=f.submerged?saltWait('Submerged','Only a ripple moves over the deep pan.'):saltStrike(t,16,(f.exposed?'Hauled up · ':'')+'Surface strike → '+name);
  }else if(f.k==='quell'){
   f.exposed=!!f.openNext;f.openNext=false;
   const phase=(c.round-1)%3;
   if(c.staggered){c.staggered=false;f.plan=saltWait('Off balance','Quell is still finding his feet after the gust.')}
   else if(phase===0){
    const targets=alive.filter(i=>i>0);
    f.plan={act:'sweep',targets:targets.length?targets:alive,dmg:32,chip:'Chain sweep → '+(targets.length?targets:alive).map(i=>c.heroes[i].name).join(', '),noCover:true,danger:true};
   }else if(phase===1){
    f.plan=c.craneBroken?saltStrike(t,14,'Crane jammed · Cutlass → '+name):{act:'hook',t,dmg:HOOK,chip:'Hook → '+name,danger:true,windup:true};
   }else{
    f.plan=c.foes[2].hp>0?saltStrike(t,18,'Cutlass → '+name):{act:'whistle',t,chip:'Whistle → recruit cutter',danger:true,windup:true};
   }
  }else if(f.k==='gulls'){
   // The flock dives together at one hero, harder for each gull still in it. Sweep scatters it for the round.
   const mob=alive[(c.round-1)%alive.length];
   f.plan=gullsFlocking(c)?saltStrike(mob,c=>[6,6,19,22][saltGulls(c).length],'Mob → '+c.heroes[mob].name,{danger:true}):saltStrike(t,5,'Dive → '+name);
  }else if(f.k==='crab')f.plan=saltStrike(t,c=>c.foes[f.i].shell?32:10,(f.shell?'Crush':'Claw')+' → '+name,{danger:!!f.shell});
  else if(c.kind==='cutters'&&c.round%2===0&&c.foes.filter(g=>g.hp>0).length>1){
   // Every other round the pair closes on one hero; the second blade pins them if the first cutter still stands.
   const pin=alive.at(-1-(c.round/2-1)%alive.length),who=c.heroes[pin].name;
   f.plan=f.i===0?saltStrike(pin,20,'Pincer → '+who):saltStrike(pin,34,'Pincer → '+who,{attach:'pinned',verb:'closes the pincer'});
  }
  else if(c.kind==='cutters')f.plan=cutterStrike(f,t,name);
  else f.plan=saltStrike(t,20,'Cutlass → '+name);
 }
}
function saltDamageSkill(id){
 return id==='brine'||id==='pell'&&!['Ration Line','Cart Shield'].includes(techOf(id))||id==='wenna'&&!['Rally','Strike Call'].includes(techOf(id));
}
function saltSkillPower(id){
 if(id==='brine')return techOf('brine')==='Barbed Line'?20:16;
 if(id==='pell')return 14;
 if(id==='wenna')return 17;
}
function saltSupport(c,H,lines){
 if(H.id==='wenna'&&['Rally','Strike Call'].includes(techOf('wenna'))){
  for(const i of aliveHeroes(c)){c.heroes[i].rally=(techOf('wenna')==='Strike Call'?6:4)+(Mastery.stat('wenna','rally')+Outfitter.effects('wenna').rally);if(hasSkill('wenna','Quay Call'))c.heroes[i].hp=Math.min(c.heroes[i].max,c.heroes[i].hp+6);spark(i,'#f7ce75','ward')}
  c.strikeCall=techOf('wenna')==='Strike Call';lines.push('Wenna rallies the crew. Next hit +'+((c.strikeCall?6:4)+(Mastery.stat('wenna','rally')+Outfitter.effects('wenna').rally))+'.');return true;
 }
 if(H.id==='pell'&&['Cart Shield','Ration Line'].includes(techOf('pell'))){
  for(const i of aliveHeroes(c)){c.heroes[i].cartShield=true;if(techOf('pell')==='Ration Line')c.heroes[i].hp=Math.min(c.heroes[i].max,c.heroes[i].hp+6);spark(i,'#adcef0','ward')}
  lines.push('Pell hauls the cart between the party and the enemy. Their next hits are halved.');return true;
 }
 return false;
}
function saltAfterHit(c,H,cmd,foe,lines){
 if(c.kind==='quell'){
  const [quell,crane,reserve]=c.foes;
  if(foe===quell&&quell.hp<=0){
   crane.hidden=true;crane.hp=crane.show=0;
   if(reserve.hp>0){reserve.hp=reserve.show=0;foeDown(reserve)}
   lines.push('Quell drops the whistle. The crane falls still.');
  }else if(quell.hp<=quell.max/2&&!c.craneBroken&&crane.hidden){
   crane.hidden=false;crane.hp=crane.max=crane.show=saltHp(29);
   lines.push('The cabin lurches and the crane’s bronze gear is exposed. Mara can break it with her skill.');
  }
  if(foe===crane){
   if(H.id==='mara'&&cmd==='skill')crane.hp=0;
   if(!crane.hp){c.craneBroken=true;if(quell.plan.act==='hook')quell.plan=saltWait('Hook jammed');lines.push('The gear cracks. The hook can’t rise again.')}
  }
  if(H.id==='ilyan'&&cmd==='skill'&&quell.plan.act==='whistle'){
   // Answering the whistle pays twice: no cutter comes, and Quell loses his next move (the chain sweep).
   quell.plan=saltWait('Whistle silenced','A gust takes the note out over the water. No cutter comes.');
   c.staggered=true;
   lines.push('Ilyan’s Gust drowns the whistle and throws Quell off balance. He’ll lose his next move.');
  }
 }
 // Striking the water while the eel is under does nothing, and it bites back.
 if(foe.k==='eel'&&foe.submerged&&foe.hp>0&&H.hp>0){
  const i=c.heroes.indexOf(H);c.churned=true;H.hp=Math.max(0,H.hp-15);numberAt(i,'−15');
  if(!H.hp){const el=document.getElementById('unit-'+i);if(el)el.style.opacity='.32'}
  lines.push('The eel snaps up out of the churned water and bites '+H.name+' for 15.');
 }
}
// The short suggestion beside the threat on a phone: what this hero can do about it with the commands they have.
function saltHint(c,H){
 const live=c.foes.filter(f=>f.hp>0&&!f.hidden),f=live[0],mara=canSkill(c,H,'mara');
 if(!f)return '';
 if(c.kind==='gulls')return gullsFlocking(c)?'Sweep scatters them':live.length>1?'Flock scattered':'One gull left: finish it';
 if(c.kind==='crabs'){const shut=live.find(x=>x.shell);if(shut&&mara)return 'Skill splits the shell';return live.some(x=>!x.shell)?'Hit the open crab':'Shells halve hits'}
 if(c.kind==='eel')return f.submerged?'Guard: don’t strike water':f.hauledOpen?'Hauled up: hit it now, +6':'Hit it now';
 if(c.kind==='cutters'){const pin=live.find(x=>x.plan?.attach==='pinned');return pin?'Block the first cut':'Focus one'}
 if(c.kind==='quell'){
  const q=c.foes[0],p=q.plan,crane=c.foes[1];
  // Quell's three moves each have an answer: name the one this party can still give this round, or say it's set.
  if(p.act==='hook'){
   if(coversSlot(c,p.t))return 'Rowan will cut the line';
   if(c.brineCover)return 'Brine will knock it clear';
   if(coverOpen(c,p.t))return 'Rowan can Cover';
   return 'Signal Brine: Guard won’t stop it'}
  if(p.act==='whistle')return canSkill(c,H,'ilyan')?'Gust drowns the whistle':skillOpen(c,'ilyan')?'Ilyan’s Gust can stop it':'No Gust left: a cutter comes';
  if(crane&&!crane.hidden&&!c.craneBroken&&skillOpen(c,'mara'))return mara?'Skill breaks the gear':'Mara’s skill can break the gear';
  if(p.act==='sweep')return 'Guard halves it';
  return answerHint(c,H,p);
 }
 return answerHint(c,H,f.plan);
}
function saltPull(foe,lines){
 const target=document.getElementById('unit-'+foe.uid);
 if(foe.x>63&&foe.k!=='crane'&&!foe.anchored&&target){foe.x=63;foe.bottom=22;target.style.left='63%';target.style.bottom='22%';target.classList.add('pulled-forward');lines.push('Brine pulls '+foe.the+' into the front row.')}
}
function saltHeroAfterHit(H,foe,lines){
 if(H.id==='brine'){
  const target=document.getElementById('unit-'+foe.uid);
  if(techOf('brine')!=='Sea Gate')saltPull(foe,lines);
  if(foe.plan.windup){foe.plan=saltWait('Wind-up interrupted');lines.push('The harpoon interrupts its wind-up.')}
  if(techOf('brine')==='Barbed Line')foe.exposed=true;
 }
 if(H.id==='pell')foe.dazed=1;
 if(H.id==='wenna')foe.exposed=true;
}
async function saltChain(c,who,hook,apply){
 const source=centre(c.foes[1].uid),target=centre(who);
 const dx=target.x-source.x,dy=target.y-source.y;
 const chain=document.createElement('i');
 chain.className='salt-chain-effect';
 chain.style.left=source.x+'px';chain.style.top=source.y+'px';
 chain.style.width=Math.hypot(dx,dy)+'px';
 const angle=Math.atan2(dy,dx)*180/Math.PI;
 view.append(chain);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 try {
  const reach=(turn,scale)=>({transform:'rotate('+(angle+turn)+'deg) scaleX('+scale+')'});
  await chain.animate([reach(hook?9:-35,.15),reach(0,1)],{duration:reduced?35:320,fill:'forwards'}).finished;
  apply?.();
  await chain.animate([reach(0,1),reach(hook?-15:32,.15)],{duration:reduced?35:290,fill:'forwards'}).finished;
 } finally {chain.remove()}
}
async function saltEnemyStrike(c,f,who,plan,apply,miss){
 if(f.k!=='quell'){
  // The crab comes out from behind its shell to lunge; the cutter slashes. Both settle back afterwards.
  const el=document.getElementById('unit-'+f.uid);
  if(el&&f.k==='crab'&&f.shell)pose(el,0);
  if(el&&f.k==='cutter')pose(el,1);
  await strike(f.uid,who,'claw',()=>{if(el&&(f.k==='cutter'||f.k==='crab'))pose(el,2);apply?.()});
  if(el)pose(el,saltPose(f));
  return;
 }
 if(plan.act==='sweep')return saltChain(c,who,false,()=>{spark(who,'#d9a441','impact');apply?.()});
 spark(f.uid,'#f2ede1','wind');
 await pause(220);
 spark(who,'#dfb464','slash');
 apply?.();
}
const HOOK=36;
async function saltFoeTurn(c,f,lines){
 if(f.k!=='quell')return false;
 const p=f.plan;
 if(p.act==='hook'){
  const t=p.t,hero=c.heroes[t];
  if(!hero?.hp){lines.push('The hook finds no target.');return true;}
  if(coversSlot(c,t)){
   c.cover=-1;Focus.block(c,lines);
   spark(t,'#ffdf91','slash');
   f.openNext=true;lines.push('Rowan steps in and cuts the line before the hook can lift '+hero.name+'. Quell stumbles on the slack: +6 per hit next round.');
   return true;
  }
  if(c.brineCover){
   c.brineCover=false;
   spark(t,'#9ce8ff','slash');
   f.openNext=true;lines.push('Brine’s harpoon knocks the hook clear. '+hero.name+' stays on the quay, and Quell stumbles on the slack: +6 per hit next round.');
   return true;
  }
  // Lifted and dropped: the hero loses a turn and takes a hard fall, unless Cover or Brine stops the hook.
  if(anchoredHero(hero)){lines.push('Brine anchors her line. The hook slips free.');return true}
  hero.down=1;
  await saltChain(c,t,true,()=>spark(t,'#f7ce75','ward'));
  await motion(t,[{transform:'none'},{transform:'translateY(-30px)'},{transform:'none'}],470);
  const caught=takeHit(c,hero,HOOK);numberAt(t,'−'+HOOK);
  if(!hero.hp){const el=document.getElementById('unit-'+t);if(el)el.style.opacity='.32'}
  lines.push('The hook lifts '+hero.name+' off the quay and drops them hard: '+HOOK+' damage, and they miss a turn.'+(caught?' Nessa’s net catches '+hero.name+', who stays up with 1 HP.':''));
  return true;
 }
 if(p.act==='whistle'){
  spark(f.uid,'#f2ede1','wind');
  const cutter=c.foes[2],el=document.getElementById('unit-'+cutter.uid);
  cutter.hp=cutter.show=cutter.max=saltHp(26);cutter.hidden=false;cutter.dazed=cutter.crack=0;cutter.exposed=false;
  cutter.plan=saltWait('Just arrived','');
  el.getAnimations().forEach(a=>a.cancel());
  el.hidden=false;
  el.animate([{opacity:0,transform:'translateX(18%)'},{opacity:1,transform:'none'}],{duration:320});
  lines.push('Quell whistles. A fresh cutter runs onto the quay and screens him: hits on Quell are halved while it stands.');
  return true;
 }
 return false;
}
const saltFighting=()=>{const b=saltBench();return 'Fighting: '+nameList(saltParty())+'.'+(b.length?' Bench: '+nameList(b)+'.':'')};
function saltSpar(){
 startBattle('saltmere',{kind:'quell',practice:true});
}
function endSaltSpar(){
 openField('saltVillage',27,'',()=>campMenu('Back at the Lantern & Gull. Everyone rests to full.'));
}
function saltTagBrine(c,H,lines){
 const f=c.foes.find(foe=>foe.hp>0&&foe.plan?.windup);
 if(!f)return false;
 c.tagged=true;
 const i=c.actor,old=document.getElementById('unit-'+i),b=HEROES.brine,hp=b.hp+6*growth()+Trails.bonus('brine')+Outfitter.stats('brine').hp;
 c.heroes[i]={id:'brine',name:b.name,hp,max:hp,atk:b.atk+Outfitter.stats('brine').atk,down:0,bleed:0,ring:0,prep:0};
 c.cd[i]=0;c.party[i]='brine';Tactics.replaceHero(c,H,c.heroes[i]);
 const el=unit(i,b.art,parseFloat(old.style.left),parseFloat(old.style.bottom),parseFloat(old.style.height));
 old.remove();
 el.classList.add('salt-hero');
 pose(el,2);setTimeout(()=>{if(combat===c)pose(el,0)},410);
 f.plan=saltWait('Wind-up interrupted');
 spark(f.uid,'#9ce8ff','slash');
 lines.push('Brine takes '+H.name+'’s place and jerks '+f.the+' out of its wind-up.');
 return true;
}
FIGHTS.saltmere={
 assets(o){
  const heroes=saltLineup();
  const frames=a=>{const set=FRAME_OF[a];return set?Array.from({length:FRAMESETS[set].n},(_,i)=>set+'-'+i):[]};
  return [this.bg(o),...heroes.flatMap(id=>[HEROES[id].face,HEROES[id].art,...frames(HEROES[id].art)]),...saltFoes(o).flatMap(f=>[f.art,...frames(f.art)]),...(o.kind==='eel'?['brineFace']:[])];
 },
 party:saltParty,bench:saltBench,techs:true,foes:saltFoes,
 // The first fight after Pell or Wenna joins opens with their signature move, from the line or from the bench, and
 // says how to use it again. Once only.
 opening(c){const s=salt(),id=s.recruit;if(!['pell','wenna'].includes(id)||s[id+'Shown']||c.practice)return null;
  const onBench=!c.heroes.some(h=>h.id===id);if(onBench&&!c.bench?.some(b=>b.id===id))return null;
  s[id+'Shown']=true;save();
  const pell=id==='pell',how=onBench?(pell?' Pell is on the bench: Tag brings him in with Cart Block, the same shield.':' Wenna is on the bench: Tag brings her in with Rally Call, the same +4.'):(pell?' His Skill, Cart Shield, does it again.':' Her Skill, Rally, does it again.');
  for(const i of aliveHeroes(c)){if(pell)c.heroes[i].cartShield=true;else c.heroes[i].rally=4;spark(i,pell?'#adcef0':'#f7ce75','ward')}sfx('ward');
  return battleBeat(c,HEROES[id].face,pell?'Pell sets the cart':'Wenna calls the line',(pell?'Pell drags his cart across the front of the line: the party’s next hits are halved.':'Wenna cups her hands and calls the line together: everyone’s next hit gains +4.')+how)},
 // Brine's haul on the eel, announced before the heroes act.
 roundStart(c){if(c.hauled!=='now')return null;c.hauled='done';
  return battleBeat(c,'brineFace','Brine’s harpoon','As the eel surfaces, Brine’s line hisses out from the bank and hooks it. She drags it up into the shallows, thrashing in the open: every hit on it this round lands +6. Pulling foes into reach is what Brine does.')},
 pullForward:(c,f,lines)=>saltPull(f,lines),
 setup(c){c.boss=c.kind==='quell'},
 bg:o=>o.kind==='quell'?'salt-arena':areas[saltBattles[o.kind].area].art,
 label:o=>areas[saltBattles[o.kind].area].name,
 classes:o=>['salt-battle','arena-grounded','salt-'+o.kind+'-arena'],heroClass:'salt-hero',
 // Four heroes need more room than three: a wider line, all on one ground line (the engine adds the depth step).
 heroAt:i=>[[12,23,34,45][i],23,30],
 chooseOrder:()=>true,
 plans:saltPlans,
 // A flock or a pincer shares one target: name it once.
 intent(c){return [...new Set(c.foes.filter(f=>f.hp>0).map(f=>f.plan.chip))].join(' · ')},
 tip(c){
  // The first fight with a bench explains it once, before the fight's own tip.
  if(c.bench?.length&&c.round===1&&!(state.tips||[]).includes(benchTip().slice(0,48)))return benchTip();
  if(c.kind!=='quell')return saltBattles[c.kind].tip;
  return ['Guard halves the chain sweep. Guard with the named heroes.','Rowan’s Cover cuts the line, or Signal Brine. Either way Quell stumbles, open next round.','Ilyan’s Gust drowns the whistle and costs him his next move. Miss it and a cutter runs in to screen him.'][ (c.round-1)%3 ];
 },
 afterHit:saltAfterHit,foeTurn:saltFoeTurn,foeStrike:saltEnemyStrike,
 halves:(c,f)=>f.k==='gulls'&&gullsFlocking(c)?'The flock closes round it and takes half.':backToBack(c,f)?'Back to back, they turn half of it.':screened(c,f)&&'The cutter screens Quell and takes half.',
 targetNote:(c,f)=>f.k==='gulls'&&gullsFlocking(c)?'Flock: halved until you Sweep.':backToBack(c,f)?'Back to back: halved until you block the pincer.':screened(c,f)?'Screened: halved while the cutter stands.':'',
 // Once a counter is set, Quell's label says so before his turn: the hook is covered, or Brine is ready.
 markText(c,f){const p=f.plan;if(f.k!=='quell'||p?.act!=='hook')return '';
  return p.chip+(coversSlot(c,p.t)?' · Rowan covering':c.brineCover?' · Brine ready':'')},
 hint:saltHint,
 foeTags:(c,f)=>f.k==='gulls'&&gullsFlocking(c)?'<em class="tag shield">Flock ½</em>':backToBack(c,f)?'<em class="tag shield">Back to back ½</em>':screened(c,f)?'<em class="tag shield">Screened ½</em>':'',
 extraButtons(c,H){
  if(c.kind==='gulls'&&c.foes.filter(f=>f.hp>0).length>1)return [['Sweep',()=>act('scatter')]];
  if(c.kind==='quell'&&c.foes[0].plan?.act==='hook'&&!c.brineCover)return [['Signal Brine',()=>act('signalBrine')]];
  if(!c.bench?.length&&salt().brine&&!c.tagged&&!c.heroes.some(hero=>hero.id==='brine')&&c.foes.some(f=>f.hp>0&&f.plan?.windup))return [['Tag in Brine',()=>act('tagBrine')]];
  return [];
 },
 command:{
  async scatter(c,H,lines){
   const living=c.foes.filter(f=>f.hp>0),dmg=affDmg(5,AFF[H.id],'wild');
   await framed(c.actor,contact=>strike(c.actor,living[0].uid,'sweep',()=>{
    contact();
    for(const f of living){
     Tactics.record(c,H,'scatter',dmg,f);
     f.hp=f.show=Math.max(0,f.hp-dmg);
     numberAt(f.uid,'−'+dmg);
     if(!f.hp)foeDown(f);
    }
   }));
   lines.push(H.name+' sweeps the flock for '+dmg+' damage to each gull.');
   const left=saltGulls(c),alive=aliveHeroes(c);
   if(left.length&&c.scattered!==c.round){
    c.scattered=c.round;
    left.forEach((f,k)=>{const t=alive[(c.round+k-1)%alive.length];f.plan=saltStrike(t,5,'Dive → '+c.heroes[t].name)});
    lines.push('The flock scatters. This round each gull dives alone.');
   }
   return false;
  },
  signalBrine(c,H,lines){c.brineCover=true;lines.push(H.name+' signals Brine to ready her harpoon.');return false},
  tagBrine(c,H,lines){saltTagBrine(c,H,lines);return false}
 },
 onMark(c,f,el){el.classList.toggle('salt-submerged',!!f.submerged);el.classList.toggle('salt-gear',f.k==='crane'&&!f.hidden);if(f.k==='crab')pose(el,saltPose(f))},
 onStats(c){
  for(const f of c.foes){
   const el=document.getElementById('unit-'+f.uid);
   if(!el)continue;
   el.hidden=f.hidden&&f.k!=='crane';
   if(f.k==='crane')el.classList.toggle('salt-gear',!f.hidden&&!c.craneBroken);
  }
 },
 async victory(c){
  if(c.practice)return endSaltSpar();
  const {area,x,flag,xp,name}=saltBattles[c.kind],boss=c.kind==='quell';
  const reward=boss?{quell:true,brine:true}:{[flag]:true};
  state.position={area,x:boss?x-5:x+4,y:areas[area].feet};
  saltCommit(reward);
  await victoryCard(boss?'The crane falls still':name+' defeated',[['saltmere:'+flag,xp,name]]);
  if(!boss)return openField(area,null,name+' defeated.');
  openField(area,null,'',()=>say([
   {...QUELL,text:'I was told to return every empty hold full. I have nothing in the ledger for this.'},
   {...BRINE,text:'Write that the boats went fishing. That’s what you found them doing.'},
   {text:'Mara lifts the last chain off the bollard. One by one the boats slip their moorings.'},
   {...BRINE,text:'That eel on the flats wanted to hide too. Anything that dives or hangs back, my line will pull it to you.'},
   {...BRINE,text:'I’ll take you to the bell tower, and across after that if you ask. I’d like to see where their convoy went too.',end:'Welcome Brine'}
  ],()=>backToField('Brine joined the party. In battle her harpoon pulls foes into reach and breaks their wind-ups. The harbour stair and lighthouse route are open.')));
 },
 endPractice:endSaltSpar,
 retry:c=>startBattle('saltmere',{kind:c.kind,retry:true}),
 stepBack(c){const {area,x}=saltBattles[c.kind];openField(area,x-11,'The party regroups out of reach.')}
};


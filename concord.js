// Concord shares the existing field, party, animation and combat systems.
const CITY='assets/concord/';
const city=()=>state.concord||{};
const curfew=()=>city().shift==='curfew';
const cityAreas={
 cStair:['The Water Stair','stair',74,72,79],
 cRow:['Ration Row','row',79,76,84],
 cFoundry:['The Foundry','foundry',85,83,89],
 cHall:['The Tuning Hall','hall',79,76,85],
 cTower:['The Gate Tower','tower',85,83,91]
};
for(const [area,[name,key,feet,top,bottom]] of Object.entries(cityAreas)){
 const shifted=['row','foundry','hall'].includes(key);
 for(const suffix of shifted?['-day','-curfew']:[''])art['city-'+key+suffix]=CITY+key+suffix+'.webp';
 areas[area]={name,get art(){return 'city-'+key+(shifted?(curfew()?'-curfew':'-day'):'')},feet,top,bottom,start:5,size:22};
 ratios[area]=2;fronts[area]=(bottom+4)/100;Object.defineProperty(needs,area,{get:()=>[areas[area].art,'townSteps','maraSteps','city-'+(curfew()?'curfew':'day')]});
}
for(const key of ['arena','ending','clapper'])art['city-'+key]=CITY+key+'.webp';
for(const key of ['day','curfew','schedule','token','fragment','list'])art['city-'+key]=CITY+key+'.png';
for(const id of ['wren','marta','worker','warden','hale','smith','carter'])art['city-'+id+'-steps']=CITY+id+'-steps.webp';
for(const [name,id] of [['Wren','wren'],['Marta','marta'],['Provost Hale','hale'],['Foundryman','smith']]){
 const key='city-'+id+'-face';art[key]=CITY+id+'-face.webp';if(name!=='Wren')speakerPortraits[name]=key;
}
Object.assign(AT,{cStair:'On the Water Stair',cRow:'On Ration Row',cFoundry:'In the Foundry',cHall:'In the Tuning Hall',cTower:'At the Gate Tower'});
const WREN_CITY={who:'Wren',face:'city-wren-face'};
const cityCast={Wren:WREN_CITY,Marta:{who:'Marta'},Hale:{who:'Provost Hale'},Smith:{who:'Foundryman'},Rowan:ROWAN,Mara:MARA,Ilyan:ILYAN,Tessa:TESSA,Brine:BRINE,Pell:PELL,Wenna:WENNA,Cantor:{who:'The Cantor',face:'cantorFace'},Voss:VOSS,Dace:DACE};
function cityLines(lines,done){say(lines.map(([who,text,fx])=>({...cityCast[who],text,fx})),done)}
function citySave(flags){Object.assign(state.concord??={},flags);save()}
function cityReward(flag,value,xp,hero){
 citySave({[flag]:value});
 if(hero){((state.tech??={}).earned??={})[hero]=true;save();toast(HEROES[hero].name+' learned '+cityTech[hero][0])}
 if(xp)award('concord:'+flag,xp,cityAreas[field.area][0]);
 openField(field.area);
}
const cityTech={
 rowan:['Courier’s Mark','Once per fight, call Rowan to cover a chosen ally on another hero’s turn.'],
 mara:['Temper','Strike for 22 and make the next hit on that target deal 8 extra damage.'],
 ilyan:['Muffle','Gust silences a bell for the rest of the round.'],
 tessa:['Burn Salve','Mend cures burns and protects the recipients against burns for three rounds.'],
 brine:['Sea Gate','Throw the line across a row and drag its foes back.'],
 pell:['Ration Line','Everyone recovers 6 HP and takes half damage from the next hit.'],
 wenna:['Strike Call','Everyone’s next hit gains 6. Interrupt a wind-up to deny the following action as well.']
};
for(const [id,[name,desc]] of Object.entries(cityTech))TECH[id][name]=desc;
const techOptions=h=>Object.keys(TECH[h]).filter(key=>key!==cityTech[h]?.[0]||state.tech?.earned?.[h]);
const caps={
 rowan:[['Shield of the Road','Cover intercepts one hit.','Cover protects the first ally intercepted for the entire round.'],['Second Wind','A riposte damages the attacker.','A riposte also restores 8 HP to the ally covered.']],
 mara:[['Shatter','Her skill breaks a gear or governor.','It also shatters the clapper and adds 10 damage against bronze.'],['Concussion','A dazed foe deals less damage.','A hammer skill also cancels its wind-up.']],
 ilyan:[['Squall','Gust hits one target.','Every other foe takes half the damage.'],['Tailwind','Gust leaves the next ally at normal strength.','The next ally to attack this round hits for 6 more.']],
 tessa:[['Second Chance','A fallen ally needs a poultice.','Once per fight Mend revives a fallen ally with at least a third of their health.'],['Inoculate','Prepare protects against one hit.','Prepare protects against two hits.']],
 brine:[['Reel In','The harpoon interrupts a wind-up.','Each foe also loses its next action the first time it is harpooned.'],['Anchor','Brine can lose her footing.','Brine resists knockdown, pinning and soaking.']],
 pell:[['Landslide','A grain sack hits one foe.','A grain sack also hits every other foe in the front row.'],['Iron Axle','Cart Shield halves the next hit.','It also blocks statuses carried by that hit.']],
 wenna:[['Open Wound','A foe can recover from exposure.','Knife exposure lasts to the end of battle.'],['Quay Call','Rally strengthens the next hit.','Rally also restores 6 HP to every recipient.']]
};
for(const [hero,nodes] of Object.entries(caps))nodes.forEach(([name,before,after],i)=>TREE[hero].paths[i].tiers.push({name,before,after,lv:7,text:after,ex:after}));
const anchoredHero=h=>h.id==='brine'&&hasSkill('brine','Anchor');
const CITY_KEEPS=[
 ['burns','salve','The blackened salve tin','Tessa can equip Burn Salve.'],
 ['bunk','ration','A crimson ration token','The party begins a Concord battle with 3 extra HP of healing on its first Guard.'],
 ['crew','crewlist','The amended crew list','The crew has a say in where the next boat goes.']
];
for(const [flag,id,name,text] of CITY_KEEPS)KEEPSAKES.push({id,region:'concord',name:()=>name,got:()=>city()[flag]==='done',from:'the people of Concord',text,hint:{burns:'Treat the day shift and visit the kitchen after hours.',bunk:'Read the bunk ledger, then find its missing worker.',crew:'Read the crew list on Ration Row.'}[flag]});
function enterConcord(){citySave({arrived:true,shift:city().shift||'day'});openField('cStair',6)}
function concordObjective(){
 const s=city();const at=(area,here)=>({area,here,goal:here.replace(/\.$/,'')});
 if(!s.wardens)return at('cStair','Walk east to the Water Gate and get past its bell wardens.');
 if(!s.schedule)return at('cRow','Read the bell schedule beside the Full Bowl.');
 if(!s.pit)return at('cFoundry',curfew()?'Wait for day at the signal post to inspect the casting pit.':'Get past the slag hounds and inspect the empty casting pit.');
 if(!s.clerk)return at('cFoundry',curfew()?'Meet the Compact clerk at the side door.':'Use a signal post or wait at the Full Bowl for curfew.');
 if(!s.drones)return at('cHall','Silence the tuning drones on the loft walkway.');
 if(!s.wren)return at('cHall','Speak to Wren at the tuning bench.');
 if(!s.cantor)return at('cHall','Read the Compact with the Cantor at the archive desk.');
 if(!s.hale)return at('cTower','Climb to the Gate Bell and face Provost Hale.');
 if(!s.choice)return at('cTower','Take the rope at the Gate Bell.');
 return at('cTower','Look west from the parapet. The other towers can still answer.');
}
function concordRoutes(){const s=city();return [
 ['dChannel','cStair','Sail east along the causeway',stn().done],['cStair','dChannel','Take Brine’s boat west',1],
 ['cStair','cRow','Climb the Water Stair east',s.wardens],['cRow','cStair','Go west down the Water Stair',1],
 ['cRow','cFoundry','Go east through the foundry doors',s.schedule],['cFoundry','cRow','Walk west to Ration Row',1],
 ['cRow','cHall','Climb the public stair by the boarding house',s.schedule],['cHall','cRow','Go down to Ration Row',1],
 ['cFoundry','cHall','Climb the side ladder to the loft',s.clerk&&curfew()],['cHall','cFoundry','Take the side ladder to the foundry',curfew()],
 ['cHall','cTower','Follow the east walkway to the Gate Tower',s.wren&&s.cantor],['cTower','cHall','Go west to the tuning loft',1]]}
function concordExit(area,dir){
 if(dir<0)return {cStair:['dChannel',81],cRow:['cStair',93],cFoundry:['cRow',93],cHall:['cRow',72],cTower:['cHall',93]}[area];
 return {cStair:city().wardens&&['cRow',5],cRow:city().schedule&&['cFoundry',5],cFoundry:curfew()&&city().clerk&&['cHall',5],cHall:city().wren&&city().cantor&&['cTower',5]}[area];
}
function concordFieldText(f,message,spot){controls('Act I · Concord',areas[f.area].name,message||f.spot?.hint||guide()?.text||concordObjective().here,spot);panel.classList.toggle('salt-route',!spot.length)}
function changeShift(){
 const shift=curfew()?'day':'curfew';citySave({shift});sfx('bell');
 openField(field.area,null,shift==='day'?'Shutters rise. The day shift files in.':'Lamps come on. The crews take the back stairs.',()=>view.animate([{opacity:.52},{opacity:1}],{duration:550}));
}
function concordCamp(msg=''){
 mode='camp';controls('Camp','The Full Bowl',msg||'The cook keeps six places by the stove.',[
 ['Party',campParty],['Skills',()=>openSkills(null,true,()=>concordCamp())],['Techniques',()=>campTech()],['Talk',concordTalk],
 [curfew()?'Wait for day':'Wait for curfew',changeShift],['Keepsakes',()=>keepsakeMenu(concordCamp)],['Map',()=>showWorldMap(concordCamp)],['Leave',leaveCamp]]);Company.home();
}
function supperScenes(){
 const scenes=[
  ['spoon','Mara and Brine',[
   ['Brine','Have you got a minute to straighten this spoon?'],
   ['Mara','That bend took somebody a good ten minutes with a vice.'],
   ['Brine','My father. He used to hook it over the rim so it wouldn’t slide into the soup at sea.'],
   ['Mara','How long have you been eating round that crack?'],
   ['Brine','Two winters.'],
   ['Mara','I can mend the crack and leave the bend.'],
   ['Brine','I was hoping you’d say that.']]],
  ['letter','Rowan and Tessa',[
   ['Tessa','How much to get a letter back to Aster?'],
   ['Rowan','Depends on the weight.'],
   ['','Tessa slides a single folded sheet across the table.'],
   ['Rowan','You’ve written “I’m well” on both sides.'],
   ['Tessa','My mother turns the page over when she thinks I’m keeping something from her.'],
   ['Rowan','Room for a postscript? I saw you eat two bowls of stew.'],
   ['Tessa','Three. Give me the pen.']]],
  ['beat','Ilyan and Mara',[
   ['','Ilyan taps two low notes on his cup. Mara catches his hand before the third.'],
   ['Ilyan','Sorry. I didn’t know I was doing it.'],
   ['Mara','Try the handle.'],
   ['','The handle gives a dull little clunk. Mara answers with two quick taps on the stove.'],
   ['Ilyan','That’s the dance they play at the mill.'],
   ['Mara','You owe me a turn. You spent the whole festival up that tower.'],
   ['Ilyan','Move the bench.']]]
 ];
 if(salt().recruit==='pell')scenes.push(['heel','Pell and Tessa',[
  ['Pell','You always leave the heel. Bad tooth?'],
  ['Tessa','I save it for the walk home after a long shift.'],
  ['Pell','Your bed’s upstairs.'],
  ['Tessa','I know. Funny what the hands keep doing.'],
  ['','Pell wraps the heel in a clean scrap of cloth.'],
  ['Pell','Take the long way. I could use the air.']]]);
 if(salt().recruit==='wenna')scenes.push(['verse','Wenna and Ilyan',[
  ['Wenna','Play that bit again. Slowly.'],
  ['Ilyan','The end of the coast song?'],
  ['Wenna','Pip sings “and the gull took the captain’s trousers.” I wanted to learn the proper words.'],
  ['Ilyan','I learned it from a man who sailed with the captain.'],
  ['Wenna','And?'],
  ['Ilyan','It was his boots. I like Pip’s better.']]]);
 if(city().cantor)scenes.push(['song','Tessa and Ilyan',[
  ['','The kitchen crew starts a song. One by one the tables join in.'],
  ['Tessa','There he goes.'],
  ['Ilyan','Who?'],
  ['Tessa','The Cantor. Coat on, soup half finished. Same as last night.'],
  ['Ilyan','He might be tired.'],
  ['Tessa','He hums to himself all day. He only leaves when people join in.'],
  ['','She sets a plate over his bowl to keep it warm.']]]);
 return scenes;
}
function supperTalk(){
 mode='camp';
 const scenes=supperScenes(),heard=city().supper||{};
 const choices=scenes.map(([id,label,lines])=>[label+(heard[id]?' ✓':''),()=>cityLines(lines,()=>{
  if(!heard[id])citySave({supper:{...heard,[id]:true}});
  supperTalk();
 })]);
 const count=scenes.filter(([id])=>heard[id]).length;
 controls('Camp','After supper',count+' of '+scenes.length+' heard. '+(count?'✓ marks conversations you can replay.':'Choose a pair to hear their story.'),[...choices,['Back',concordTalk]]);
}
function concordTalk(){
 mode='camp';
 const talks=[
 ['Ilyan and Brine',[['Brine','At sea, three knocks meant drop sail. You could ask why when the squall passed.'],['Ilyan','And if it never came?'],['Brine','You asked louder.']]],
 ['Tessa and Marta',[['Marta','You think I count tokens because I like counting? A pot holds eighty bowls. Eighty-one hungry people is a very different number.'],['Tessa','Then give me a knife. I can stretch a stew further than I can stretch a rule.']]],
 [city().wren?'Rowan and Mara':'The coast crew',city().wren?[['Rowan','She’s not coming.'],['Mara','She’s not stopping either. That’s different.']]:[[salt().recruit==='pell'?'Pell':'Wenna','I know that song from the coast. Someone carried it all this way.'],['Brine','Hush, then. Let’s hear the last verse.']]]
 ];controls('Camp','By the stove','Choose who to sit with.',[...talks.map(([label,lines])=>[label,()=>cityLines(lines,concordTalk)]),['After supper',supperTalk],['Back',concordCamp]]);
}
function concordTick(f,foe){
 if(f.area==='cStair'&&!city().landed&&!f.arrive&&f.x>11){persistField();bellSignal();cityLines([['','Two low notes and a high one carry across the water.'],['Brine','Tie on the third post. The first two were rooftops when I was a girl.'],['Ilyan','Shift change. They answer it like I used to.'],['Rowan','Even the children put their bowls down. All at once.']],()=>{citySave({landed:true});backToField()});return true}
 if(foe){persistField();mode='approach';held.clear();f.prompt.hidden=true;foe.el.classList.add('warning');setTimeout(()=>{if(mode==='approach')startBattle('concord',{kind:foe.kind})},450);return true}
 const dir=f.x<2.5?-1:f.x>97.5?1:0,next=dir&&concordExit(f.area,dir);if(next){openField(...next);return true}return false;
}
function setupConcord(f){
 document.querySelector('header small').textContent='ACT I · CONCORD';
 view.classList.add('salt-scene','city-scene');view.dataset.area=f.area;
 const shift=curfew()?'curfew':'day',y=areas[f.area].feet,s=city();
 view.querySelector('.badge')?.insertAdjacentHTML('beforeend',' <img class="drown-gauge" alt="" src="'+art['city-'+shift]+'"><small>'+shift.toUpperCase()+'</small>');
 f.foes=[];
 const actor=(id,x,side=-1)=>npc('city-n-'+id+'-'+x,'city-'+id+'-steps',x,y-2,side);
 const item=(id,x,w)=>prop('salt-object',x,y-5,w,sceneryImage('city-'+id));
 const spot=(x,label,act,el,hint)=>f.spots.push({x,y,r:el?.classList.contains("walker")?6.3:5,label,el:el||fieldFeature(x,y-4),hint,act:()=>{persistField();act()}});
 const scene=(lines,flag,val=true,xp=0,hero)=>()=>cityLines(lines,()=>cityReward(flag,val,xp,hero));
 const chat=lines=>()=>cityLines(lines,()=>backToField());
 const fight=(kind,x,sprite,name,hint)=>{
  const el=unit('city-field-'+kind,'city-'+sprite,x,100-y,sprite==='hale'?22:16);el.classList.add('coast-foe');
  fieldFoe(f,{kind,x,el,name,hint,warn:19,stop:11});
 };
 if(f.area==='cStair'){
  const brine=npc('city-brine','salt-brine-steps',19,y-2);
  spot(19,s.seagate?'Talk to Brine':'Brine · Rig the sea gate',s.seagate?chat([['Brine','Pull across a whole line and even the last boat feels it.']]):scene([['Brine','See that loop through all four rings? One pull brings the whole boom back. Here, take the slack.'],['Mara','And I thought you only ever hooked one thing at a time.']], 'seagate',true,20,'brine'),brine);
  if(!s.wardens)fight('stairward',63,'bellward','Water Gate wardens','The hand bells move together.');
 }
 if(f.area==='cRow'){
  const marta=actor('marta',26,1);
  const burnLine=!s.burns&&!curfew()?['Tessa · Dress the workers’ burns',scene([['Marta','He’s been keeping his hand in his pocket. His shift token’s in there.'],['Tessa','Keep the token. Let me see the hand. I’ll need some kitchen fat to make a dressing that won’t stick.'],['Marta','After the lamps are lit. I’ll leave the kitchen latch up.']],'burns','dressed')]:
   s.burns==='dressed'&&curfew()?['Tessa · Mix burn salve',scene([['Marta','Goose fat. Clean tin. There’s enough for tomorrow’s crew too.'],['Tessa','Then we’ll show them how to mix the next batch themselves.']],'burns','done',35,'tessa')]:
   ['Talk to Marta',chat([['Marta','When my youngest came here his wrists were thinner than the ladle. He’s taller than me now. Remember that when you pull the rope.']])];
  if(s.burns==='done'&&s.done){
   burnLine[1]=chat([['Marta',s.choice==='open'?'The grain store burned. The first Saltmere boat is already unloading. Can you carry this bowl to the east stair?':'We fed every shift today. Now count the names on the gate list. They’re still waiting.']]);
  }
  if(state.hearth?.cRow&&burnLine[0]==='Talk to Marta'){
   const old=burnLine[1];
   burnLine[1]=()=>cityLines([['Marta',state.hearth.cRow===1?'I leave the ladle in the pot until the last amber shutter closes. Nobody misses supper now.':'The boat crews always bring their own spoons. Still haven’t worked out where all mine go.']],old)
  }
  spot(26,...burnLine,marta);
  if(!curfew()){
   spot(36,'Talk to the shift worker',chat([['','She folds a hot ration token into her cuff. “They pay for the shift in advance. Ever tried to give back a meal?”']]),actor('worker',36,1));
  }
  const watchX=curfew()?35:94;
  spot(watchX,'Ask the gate warden about curfew',chat([['',curfew()?'“Three knocks before I can go home. Two more nights until my girl forgets why she’s cross with me.”':'“Convoy pass for the main gate. Curfew crews use the foundry ladder. Watch your head on the second landing.”']]),actor('warden',watchX));
  spot(42,'Rest at the Full Bowl',()=>{cancelAnimationFrame(raf);held.clear();concordCamp()});
  spot(53,s.schedule?'Ilyan · Ring a false shift':'Rowan · Copy the shift schedule',s.schedule?changeShift:scene([['Rowan','Three entries for the kitchen crews. One for leaving the city. Look at the signature space: convoy captains only.'],['Ilyan','I can call either shift from these signal posts. Or we can wait out a shift at the Full Bowl.']],'schedule',true,25),item('schedule',53,4.4));
  if(!s.bunk)spot(64,'Rowan · Read the bunk ledger',scene([['Rowan','There’s a letter from Saltmere for a lad called Jem. Same address here, with three shifts crossed out. The last says cooling rack.']],'bunk','ledger'),prop('salt-object city-desk',64,y-4,6,sceneryImage('drown-ledger')));
  if(s.schedule)spot(74,'Climb to the Tuning Hall',()=>openField('cHall',5));
  const recruit=salt().recruit|| (state.choice==='family'?'wenna':'pell');
  if(!s.ration&&!curfew())spot(16,recruit==='pell'?'Pell · Speak to the Hollin carter':'Wenna · Feed the late crew',recruit==='pell'?scene([['Pell','You took my run to Hollin. Did the sacks get there dry?'],['','The carter nods and makes room beside him for a dispatch bag.'],['Pell','Then take this west too. The next wagon can carry a warning.']],'ration',true,25,'pell'):scene([['Wenna','Nessa’s niece! I know those hands. Who feeds the late boat crew?'],['','She looks down the long row of empty bowls and opens the serving hatch again.'],['Wenna','Set six more places. We’ll take the next shift.']],'ration',true,25,'wenna'),recruit==='pell'?actor('carter',16):npc('city-niece','salt-netter-steps',16,y-2));
  if(curfew()&&s.crew==='done'&&stn().bell==='silence')spot(86,'Use Dace’s foundry key',()=>openField('cFoundry',86));
  if(stn().bell==='silence'&&s.crew!=='done')npc('city-dace','drown-dace-steps',81,y-2,1);
  if(s.crew!=='done')spot(86,'Read the station crew list',()=>crewScene(),item('list',86,4.5));
  if(curfew()&&s.crew==='warn'&&stn().bell==='answer')spot(12,'Warn the convoy foreman',scene([['Brine','There are children sleeping under that roof. Go ask them who keeps the station.'],['','The foreman folds the sailing orders in half. He crosses out the date and gives Rowan the carbon copy.']],'crew','done',35),actor('carter',12));
 }
 if(f.area==='cFoundry'){
  spot(13,'Ilyan · Ring a false shift',changeShift,item('schedule',13,4));
  if(!curfew()&&!s.foundry)fight('slag',39,'slag','Slag hounds','Their ribs glow before they bite.');
  if(s.foundry&&!s.pit&&!curfew())actor('smith',68);
  if(s.foundry&&!s.pit&&!curfew())spot(55,'Mara · Inspect the casting pit',scene([['Mara','The line up there is where the lip cooled. That bell was bigger than the mill.'],['Smith','A month since we broke the mould. Ochre bronze. You’re an Aster smith? Let me see that peen.'],['','He shows her the second, lighter stroke that leaves a casting ready to split.']],'pit',true,40,'mara'),item('fragment',55,4));
  if(s.pit&&curfew()&&!s.clerk)fight('compact',72,'clerk','Compact clerk','The clerk is marking names at the side door.');
  if(s.bunk==='ledger')spot(25,'Give Jem his letter',scene([['','The lad holds the envelope up to the furnace light, then sits down hard.'],['Rowan','Want me to carry something back?'],['','He writes on the reverse of his first wage slip: “Mum, I haven’t saved enough to come home. I still want to.” A red token holds it folded.']],'bunk','done',35),actor('worker',25));
  if(curfew()&&s.crew==='done'&&stn().bell==='silence')spot(80,'Unlock Dace’s side door',()=>openField('cRow',84,'Dace’s key opens a shortcut onto the ration quay.'));
  if(curfew()&&s.clerk)spot(88,'Climb the foundry ladder',()=>openField('cHall',7));
 }
 if(f.area==='cHall'){
  spot(13,'Ilyan · Ring a false shift',changeShift,item('schedule',13,4));
  if(curfew())spot(22,'Descend the side ladder',()=>openField('cFoundry',85));
  if(s.pit&&s.clerk&&!s.drones)fight('chimes',42,'low1','Tuning drones','Three bells answer in sequence.');
  if(s.drones){
   spot(63,s.wren?'Talk to Wren':'Speak to Wren at the bench',s.wren?chat([['Wren','Leave the third note a breath late. That gives someone else room to answer.']]):wrenScene,actor('wren',63));
   if(s.wren&&!s.cantor){const cantor=npc('city-cantor','salt-cantor-steps',83,y-3);spot(83,'Read the Compact with the Cantor',scene([['Cantor','Give the ink a moment. That little hook is the oldest hand for “together”. Concord meant agreement once.'],['Ilyan','Each of these towers had a note of its own.'],['Cantor','And a choir needs somebody willing to come in second. Here, keep my copy.'],['Rowan','There’s a piece missing. The gap has straight edges.'],['Cantor','The stone was broken there. I always leave the gap. Now, a friend in Frostbell is expecting me.']],'cantor',true,30),cantor)}
  }else if(!s.clerk)spot(63,'Read the tuner’s work slip',chat([['Rowan','The inspection crew sealed the tuning bench. Their clerk keeps the key at the foundry after curfew.']]));
 }
 if(f.area==='cTower'){
  if(!s.towerward)fight('towerward',40,'bellward','The rope guard','Two wardens defend the rope in alternating ranks.');
  else if(!s.hale)fight('gatebell',66,'hale','Hale and the Gate Bell','The great bell moves before anyone pulls.');
  else spot(69,s.choice?'Western road · Frostbell':'Take the Gate Bell rope',s.choice?cityEnding:cityChoice);
 }
}
function crewScene(){
 if(stn().bell==='answer')return cityLines([['Rowan','“Replacement keepers. Depart on the morning tide.” Ione never asked for relief.'],['Brine','Their foreman waits out curfew at the west end. Get there before he signs.']],()=>cityReward('crew','warn'));
 cityLines([['Dace','“Station lost.” Eight letters. Eleven weeks with my elbow in that pump.'],['Mara','The keepers still have a roof. That’s worth writing down.'],['Dace','Here. Old foundry key. If you want to see what all that work bought, take the side door.']],()=>cityReward('crew','done',35));
}
function wrenScene(){cityLines([
 ['Rowan','There’s chalk behind your ear.'],['Wren','There’s always chalk behind my ear. Come here, you idiot.'],
 ['','She pulls him close. Rowan counts three familiar taps against his back. His hand answers before he can speak.'],
 ['Rowan','You could have told me about the key.'],['Wren','And you’d have come running. The harvest was failing, Rowan. I knew those roads could carry grain. I didn’t know who would get to hold the rope.'],
 ['Mara','We saw the mould. Where did they take it?'],['Wren','West. The docket said “where the first road begins”. He’s hanging the master bell in Aster.'],
 ['Rowan','Then come home.'],['Wren','Marta has two hundred people on her supper list. If I leave tonight, nobody here knows how to uncouple their gates. Give me your dispatch stamp.'],
 ['','She cuts a second notch into Rowan’s stamp and presses it into his palm.'],
 ['Wren','A courier can call for a friend even out of turn. And Ilyan? Lay your wind across the lip of the Gate Bell. One quiet round is sometimes enough.']
 ],()=>{((state.tech??={}).earned??={}).ilyan=true;toast('Ilyan learned Muffle');cityReward('wren',true,60,'rowan')})}
function cityChoice(){mode='dialog';controls('Gate Tower','Who keeps the rope?','An open road lets the families leave tonight. A scheduled gate keeps the grain convoys running.',[
 ['Ring the gates open',()=>finishCity('open')],['Leave the bell to the city',()=>finishCity('bell')]]);
}
function finishCity(choice){
 const open=choice==='open';
 cityLines(open?[
 ['','The west gate lifts. The first people out carry sleeping children. At the ration hall Marta turns the last pot sideways to fill a bowl.'],
 ['Brine','Saltmere can get boats here by tomorrow night. I’ll send word.'],['Wren','Then I’ll take the list of everyone who stays.']
 ]:[
 ['','Marta takes the rope. The next convoy rattles in at the usual hour. The families waiting to leave fold their blankets for another night.'],
 ['Wren','I can work on the coupling from inside. Take the water stair. I’ll keep the wicket clear.']
 ],()=>cityLines([
 ['','A figure steps onto the opposite tower. Low, low, high. The small western wicket opens at his signal.',()=>{npc('city-voss','vossSteps',86,72,-1);bellSignal()}],
 ['Voss',open?'Leave the road open. Take the grain stores.':'Let them run ahead of it. They’ll be there to hear it.'],
 ['',open?'At dawn crimson coats put the granary to the torch. Wren is already walking the quay with a list of empty boats.':'Wren is still beside Marta at the rope when Brine pushes off.'],
 ['Brine','The Glasswind kite crews used to read the upper winds from here. A coast boat can carry news to them too.'],
 ['Rowan','Frostbell first. If a tower can answer in its own time, we can give Aster something else to listen to.']
 ],()=>{citySave({choice,done:true});hearRumour('frostbell');hearRumour('glasswind');cityEnding()}))}
function cityEnding(){
 cancelAnimationFrame(raf);held.clear();mode='card';score.theme('sailing');screen('city-ending');
 controls('Act I · The Answering Towers','The western road',city().choice==='open'?'Behind them the gate stands open. Ahead lies the first frost on the inland road.':'Behind them the supper bell rings. Ahead, beyond the hills, another tower answers late.',[['Frostbell Peaks',Frost.depart],['Explore Concord',()=>openField('cTower',55)],['World map',()=>showWorldMap(cityEnding)],['Title screen',title]]);
}

// Each encounter introduces one part of the final score before the tower fight.
const cityFights={
 stairward:['cStair','wardens',70,63,'Water Gate wardens','Wardens learn a beat: a hero’s second plain Attack in a row is halved, and they go after whoever repeats. Mix in Guard, Skill or Tag.'],
 slag:['cFoundry','foundry',75,39,'Slag hounds','Hot ribs burn whoever hits them. Wait for the dark ribs or cool one with Brine’s line.'],
 compact:['cFoundry','clerk',85,72,'Compact inspection','The stamp binds a hero to the field. Tag early or take out the clerk.'],
 chimes:['cHall','drones',70,42,'Tuning drones','First low, then second low silences High. A wrong finish heals survivors.'],
 towerward:['cTower','towerward',55,40,'The rope guard','Defeat West to strip East’s protection. Interrupt or Guard East’s wind-up every round.'],
 gatebell:['cTower','hale',140,66,'Hale and the Gate Bell','Low changes the order. Low calls wardens. High rings everyone’s ears.']
};
const cityEnemies={
 bellward:['Bell warden','steel',68,24],slag:['Slag hound','forge',78,20],clerk:['Compact clerk','steel',72,24],
 low1:['First low','forge',50,15],low2:['Second low','forge',50,16],high:['High chime','forge',54,14],
 hale:['Provost Hale','steel',92,29],bell:['Gate Bell','forge',250,38],clapper:['Clapper','forge',31,10]
};
for(const id of [...Object.keys(cityEnemies).filter(k=>k!=='clapper'),'cooled']){
 const key='city-'+id;FRAMESETS[key]={n:3,top:.02};FRAME_OF[key]=key;
 for(let i=0;i<3;i++)art[key+'-'+i]=CITY+id+'-'+i+'.webp';
 art[key]=art[key+'-0'];FOE_POSE[key]=p=>p.windup?1:0;
}
function cityFoes({kind}){
 const ids={stairward:['bellward','bellward'],slag:['slag','slag'],compact:['bellward','clerk','bellward'],chimes:['high','low1','low2'],towerward:['bellward','bellward'],gatebell:['bell','hale','clapper','bellward','bellward']}[kind];
 return ids.map((k,i)=>{
  const [name,aff,hp,h]=cityEnemies[k],boss=kind==='gatebell',hidden=boss&&i>1;
  const x=boss?[78,61,78,50,93][i]:ids.length===2?[63,83][i]:[58,74,90][i];
  const shield=k==='bellward'&&(i===0||i===3);
  return {k,name:shield?'West bellguard':k==='bellward'?'East bell warden':k==='slag'?(i?'East ':'West ')+name:name,uid:'cc'+i,art:shield?'roster-guard':'city-'+k,species:shield?'bellguard':undefined,aff,hp:hidden?0:hp,x,bottom:boss?[31,25,40,24,31][i]:[27,34,25][i],h,hidden,anchored:['bell','clapper'].includes(k),row:i%2?'back':'front'};
 });
}
// Recalculate after a mid-round KO as well as at planning time.
function highNote(c){
 const p=c.foes[0].plan;
 if(!p?.ring||p.act==='none')return;
 p.dmg=(c.foes[1].hp?40:26)-(c.clapperBroken?8:0);
 p.chip='High note → all · '+p.dmg;
}
function cityPlans(c){
 c.phase=(c.round-1)%3;c.silent=false;
 if(c.phase!==1)c.stairHeld=false;
 const up=aliveHeroes(c);
 for(const f of c.foes){
  const t=up[(c.round+f.i-1)%up.length],name=c.heroes[t]?.name;
  f.plan=saltStrike(t,f.k==='hale'?22:20,'Strike → '+name);
  if(f.k==='bellward'){
   if(c.kind==='towerward'&&f.i===1)f.plan=saltStrike(t,40,'Wind-up → '+name,{windup:true,danger:true});
   else if(c.round%3===0)f.plan=saltStrike(t,16,'Double beat → '+name,{double:true,windup:true});
   else if(c.round%3===2)f.plan.chip='Strike → '+name+' · Double next';
  }
  if(f.k==='slag'){f.hot=c.round%2===1;f.plan=saltStrike(t,f.hot?18:10,(f.hot?'Hot bite':'Bite')+' → '+name);}
  if(f.k==='clerk')f.plan=saltStrike(t,14,'Bind → '+name,{bind:true,windup:true});
  if(['low1','low2','high'].includes(f.k))f.plan=saltStrike(t,21,f.name+' → '+name);
  if(f.k==='clapper')f.plan=saltWait('Exposed clapper','');
  if(f.k==='bell')f.plan=c.phase===0?{act:'signal',chip:c.clapperBroken?'Broken signal':'Low note → foes act first next round',windup:true}:c.phase===1?{act:'summon',chip:'Low note → call wardens',windup:true}:saltStrike(t,40,'High note → hits everyone',{targets:up,ring:true,windup:true});
  if(f.k==='bell')highNote(c);
 }
}
function revealCityFoe(c,i){
 const f=c.foes[i];f.hp=f.max=f.show=cityEnemies[f.k][2];f.hidden=false;
 const el=document.getElementById('unit-'+f.uid);if(el){el.hidden=false;el.getAnimations().forEach(a=>a.cancel());el.style.opacity=''}
}
function citySettle(c){
 if(c.kind==='compact'&&c.foes[1].hp<=0)c.heroes.forEach(h=>h.bound=false);
 if(c.kind!=='gatebell')return;
 const [bell,hale,clapper]=c.foes;
 if(!bell.hp){for(const f of c.foes.slice(2)){f.hp=f.show=0;f.hidden=true}c.foesFirst=false;return}
 if(bell.hp<=bell.max/2&&clapper.hidden&&!c.clapperBroken){revealCityFoe(c,2);clapper.exposed=true}
 if(!clapper.hidden&&!clapper.hp){c.clapperBroken=true;c.foesFirst=false}
 highNote(c);
}
function cityAfterHit(c,H,cmd,f,lines){
 const skill=cmd==='skill';
 if(f.k==='slag'&&f.hot){
  if(skill&&H.id==='brine'||H.soaked){f.hot=false;f.plan.dmg=10;f.plan.chip='Cooling → '+c.heroes[f.plan.t].name;lines.push('The slag cools. Its bite drops to 10.')}
  else if(!(H.burnWard>=c.round)){takeHit(c,H,12);H.burn=true;lines.push(H.name+' takes 12 from the hot ribs.')}
 }
 if(skill&&H.id==='ilyan'&&f.plan?.windup){interrupt(f);lines.push('Gust breaks the beat.')}
 if(skill&&H.id==='ilyan'&&techOf('ilyan')==='Muffle'){c.silent=true;lines.push('The bells are muffled this round.')}
 
 if(c.kind==='chimes'){
  // Resolve the direct hit before any simultaneous splash knockouts.
  const notes=['low1','low2','high'].map(k=>c.foes.find(g=>g.k===k));
  const fallen=[f,...notes.filter(g=>g!==f)].filter(g=>!g.hp&&!g.sounded);
  for(const note of fallen){
   const expected=notes.find(g=>!g.sounded);
   note.sounded=true;
   if(note!==expected){
    c.wrongNote=true;
    for(const g of visibleFoes(c))if(g.hp)g.hp=g.show=Math.min(g.max,g.hp+20);
    for(const i of aliveHeroes(c))takeHit(c,c.heroes[i],18);
    lines.push('Out of tune. The clash hits everyone for 18, and the drones left recover up to 20 HP.');
   }
  }
  if(!c.wrongNote&&notes[0].sounded&&notes[1].sounded&&notes[2].hp){
   const high=notes[2];high.hp=high.show=0;high.sounded=true;foeDown(high);
   lines.push('The high bell shatters in sympathy.');
  }
 }
 citySettle(c);
}
async function cityFoeTurn(c,f,lines){
 const p=f.plan;
 if(f.k==='clapper')return true;
 if(p.act==='signal'){c.foesFirst=!c.silent&&!c.clapperBroken;lines.push(c.foesFirst?'Low. The foes will act first next round.':'The signal fails.');return true}
 if(p.act==='summon'){
  if(c.silent){lines.push('The stair stays quiet.');return true}
  const count=c.cover>=0||c.stairHeld?0:c.clapperBroken?1:2;let brought=0;
  for(const guard of c.foes.slice(3)){if(!guard.hp&&brought<count){revealCityFoe(c,guard.i);guard.plan=saltWait('On the stair','');brought++}}
  lines.push(!count?'The stair is held. Nobody comes up.':brought?brought+' warden'+(brought===1?' arrives and leans':'s arrive and lean')+' on the bell frame: hits on the bell are halved while they stand.':'The wardens hold position.');return true;
 }
 if(f.k==='bell'&&p.ring){
  if(c.silent){lines.push('The high note falls silent.');return true}
  highNote(c);
 }
 if(p.double&&p.act!=='none'){await foeAttack(c,f,lines);if(!c.silent&&f.hp>0&&aliveHeroes(c).length)await foeAttack(c,f,lines);return true}
 return false;
}
// Anchor the exposed part to the rendered bell when the viewport changes shape.
function cityBellLayout(c){
 if(c.kind!=='gatebell')return;
 const bell=document.getElementById('unit-cc0'),clapper=document.getElementById('unit-cc2');
 if(!bell||!clapper)return;
 const box=bell.getBoundingClientRect(),stage=view.getBoundingClientRect();
 // Expand the small part's touch area inside the bell without scaling the artwork.
 bell.onclick=e=>{
  const r=clapper.getBoundingClientRect(),part=c.foes[2];
  const near=Math.abs(e.clientX-r.left-r.width/2)<=Math.max(22,r.width/2)&&
   Math.abs(e.clientY-r.top-r.height/2)<=Math.max(22,r.height/2);
  pickFoe(near&&!part.hidden&&part.hp>0?2:0);
 };
 clapper.style.left=(box.left-stage.left+box.width*.52)+'px';
 clapper.style.bottom=(stage.bottom-box.bottom+box.height*.16)+'px';
 clapper.style.setProperty('height',box.height*.17+'px','important');
}
// Bell wardens fight to a beat: a hero's second plain Attack in a row meets a ready guard. Anything else breaks the beat.
const cityRead=(c,f,H,cmd)=>cmd==='attack'&&f.k==='bellward'&&!f.exposed&&!!c.previous?.get(H?.id)?.basic;
// Wardens called up the stair steady the bell with their weight.
const bellHeld=(c,f)=>f.k==='bell'&&c.foes.slice(3).some(g=>g.hp>0&&!g.hidden);
function ropeProtected(c,f){
 return c.kind==='towerward'&&f.i===1&&c.foes[0].hp>0&&f.row==='back'&&c.foes[0].row==='front';
}
FIGHTS.concord={
 halves:(c,f,H,cmd)=>ropeProtected(c,f)?'West steps across and takes half of it.':bellHeld(c,f)?'The wardens steady the bell and it takes half.':cityRead(c,f,H,cmd)&&'The warden has the beat of it: a second plain Attack in a row is halved.',
 targetNote(c,f){
  if(f.k==='clapper')return 'Break to stop Signal and cut High by 8.';
  if(f.k==='hale')return 'Defeat Hale to cut High by 14.';
  if(bellHeld(c,f))return 'Steadied: halved while a called warden stands.';
  if(ropeProtected(c,f))return 'West halves damage.';
  if(cityRead(c,f,c.heroes[c.actor],c.pending))return 'Second Attack in a row: halved.';
  if(c.kind==='chimes'){
   const next=['low1','low2','high'].find(k=>c.foes.some(g=>g.k===k&&g.hp>0));
   return f.k!==next?'Off-key kill heals others.':f.k==='low2'&&!c.wrongNote?'Finish to silence High.':f.k==='low1'&&!c.wrongNote?'First, then Second low.':'Next note.';
  }
  if(f.k==='slag'&&f.hot&&!(c.heroes[c.actor]?.burnWard>=c.round)&&!c.heroes[c.actor]?.soaked)return 'Hot ribs · cool or ward to avoid 12.';
  return '';
 },
 party:saltParty,bench:saltBench,techs:true,foes:cityFoes,chooseOrder:()=>true,
 bg:o=>o.kind==='gatebell'?'city-arena':areas[cityFights[o.kind][0]].art,label:o=>cityAreas[cityFights[o.kind][0]][0],
 assets(o){return [this.bg(o),...cityFoes(o).flatMap(f=>[f.art,...(FRAMESETS[f.art]?[0,1,2].map(i=>f.art+'-'+i):[])]),'city-hale-face','city-cooled-0']},
 classes:o=>['salt-battle','arena-grounded','city-arena','city-'+o.kind],heroClass:'salt-hero',heroAt:i=>[[10,20,30,40][i],24,28],
 setup(c){c.boss=c.kind==='gatebell';c.quietHUD=c.boss||c.foes.length>=3},
 plans:cityPlans,afterHit:cityAfterHit,foeTurn:cityFoeTurn,
 foeStrike:(c,f,target,p,hit,miss)=>miss?motion(target,[{transform:'translateY(-8px)'},{transform:'none'}],240):framed(f.uid,(contact,recover)=>strike(f.uid,target,f.k==='bell'?'sweep':f.k==='clerk'?'smash':'claw',()=>{contact();hit?.()},recover)),
 layout:cityBellLayout,
 onStats(c){cityBellLayout(c);for(const f of c.foes){const el=document.getElementById('unit-'+f.uid);if(el)el.hidden=!!f.hidden}},
 onMark(c,f,el){if(f.k==='slag'){el.dataset.set=f.hot?'city-slag':'city-cooled';pose(el,0)}},
 afterFoes(c,lines){for(const h of c.heroes)if(h.hp&&h.bound){takeHit(c,h,9);lines.push(h.name+' loses 9 to the binding stamp.')}citySettle(c)},
 intent:c=>visibleFoes(c).map(f=>f.plan?.chip).filter(Boolean).join(' · '),tip:c=>cityFights[c.kind][5],
 hint(c,H){if(c.kind==='gatebell'&&c.earlyResolved)return 'The bell has sounded. Guard against the next high note.';
 if(c.kind==='gatebell')return c.foes[0].hp?(c.phase===0?'Gust contests the first low note.':c.phase===1?'Cover holds the stair, so nobody comes. A carter or fisher’s skill does too.':'Prepare for ringing or Guard.'): 'The bell is down. Finish the provost.';return cityFights[c.kind][5]},
 foeTags:(c,f)=>bellHeld(c,f)?'<em class="tag shield">Steadied ½</em>':ropeProtected(c,f)?'<em class="tag shield">Covered ½</em>':'',
 heroTags:(c,h)=>c.step==='cmd'&&c.foes.some(f=>f.hp>0&&!f.hidden&&cityRead(c,f,h,'attack'))?'<em class="tag bleed">Read</em>':h.bound?'<em class="tag bleed">Bound</em>':h.burn?'<em class="tag bleed">Burn</em>':'',
 enemyTitle:c=>cityFights[c.kind][4],
 opening(c){
  if(!c.boss||c.practice||city().metHale)return null;
  citySave({metHale:true});
  return battleBeat(c,'city-hale-face','Provost Hale','“See the little red roof by the gate? My boys slept six to a bed there. Both lived through winter because the grain came on time. Tell me whose child gets less when you pull that rope.”');
 },
 async victory(c){
  const [area,flag,xp,x,name]=cityFights[c.kind];if(c.practice)return openField(area,x-12);
  state.position={area,x:x+4,y:areas[area].feet};citySave({[flag]:true});
  await victoryCard(name+' defeated',[['concord:'+flag,xp,name]]);openField(area,null,c.boss?'The rope is in reach. The gate below is still shut.':name+' defeated.');
 },retry:c=>startBattle('concord',{kind:c.kind,retry:true}),stepBack(c){const [area,,,x]=cityFights[c.kind];openField(area,x-15)},endPractice:c=>openField(cityFights[c.kind][0])
};
function courierAvailable(c,H){
 return H.id!=='rowan'&&!c.markUsed&&state.tech?.rowan==='Courier’s Mark'&&standing(c,'rowan');
}
function courierTarget(c){
 const choices=c.heroes.flatMap((h,i)=>h.hp>0&&h.id!=='rowan'?[[h.name,()=>{
  c.markUsed=true;c.markTarget=h.id;c.coverAlly=null;c.cover=c.heroes.findIndex(p=>p.id==='rowan');c.step='cmd';spark(i,'#d9a441','ward');renderBattle();
 }]]:[]);
 controls('Courier’s Mark','Who needs cover?','Once this fight. The current hero keeps their action.',[...choices,['Back',()=>{c.step='cmd';renderBattle()}]]);
}
function applyCapstoneHit(c,H,f,dmg,lines){
 if(H.id==='mara'){
  if(techOf('mara')==='Temper')f.brittle=true;
  if(f.plan?.windup&&hasSkill('mara','Concussion')){interrupt(f);lines.push('Concussion breaks the wind-up.')}
 }
 if(H.id==='ilyan'&&hasSkill('ilyan','Tailwind'))c.tailwind=H.id;
 if(H.id==='brine'){
  if(hasSkill('brine','Reel In')&&!f.reeled){f.reeled=f.stunned=true;lines.push(f.short+' loses its next turn.')}
  if(techOf('brine')==='Sea Gate'){const row=f.row||(f.x<74?'front':'back');for(const other of visibleFoes(c)){
   if(other.anchored||(other.row||(other.x<74?'front':'back'))!==row)continue;
   other.row='back';other.x=Math.min(94,other.x+5);const el=document.getElementById('unit-'+other.uid);el.style.left=other.x+'%';
  }lines.push('The line pushes back the row.')}
 }
 if(H.id==='wenna'&&hasSkill('wenna','Open Wound'))f.openWound=true;
 const gust=H.id==='ilyan'&&hasSkill('ilyan','Squall');
 const sacks=H.id==='pell'&&hasSkill('pell','Landslide');
 if(gust||sacks)for(const other of visibleFoes(c)){
  if(other===f||sacks&&(other.row==='back'||(!other.row&&other.x>74)))continue;
  const n=gust?Math.ceil(dmg/2):dmg;other.hp=other.show=Math.max(0,other.hp-n);numberAt(other.uid,'−'+n);if(!other.hp)foeDown(other);
 }
}

// Act II · A Breath Late. Progress is committed at safe field positions.
const Frost=(()=>{
 const s=()=>state.frostbell||{};
 const places={
  fPost:['Kettle Post','post',85,81,90],
  fSpan:['The Long Span','span',83,79,88],
  fRopes:['House of Ropes','ropes',83,78,91],
  fBelow:['Underbridge','below',81,75,88],
  fCourt:['The Reply Court','court',83,75,93]
 };
 const sprites=['ram','jay','hart','cart','ansel','drum','orra','kit'];
 for(const id of sprites){
  const k='peak-'+id;FRAMESETS[k]={n:3,top:.015};FRAME_OF[k]=k;
  for(let j=0;j<3;j++)art[k+'-'+j]='assets/frost/'+id+'-'+j+'.png';
  art[k]=art[k+'-0'];FOE_POSE[k]=p=>p.windup||p.danger?1:0
 }
 for(const [id,[name,file,feet,top,bottom]] of Object.entries(places)){
  const k='peak-'+file;art[k]='assets/frost/'+file+'.webp';
  areas[id]={name,art:k,feet,top,bottom,start:6,size:21};
  ratios[id]=id==='fPost'?2:2.75;fronts[id]=(bottom+3)/100;AT[id]='At '+name;
  needs[id]=[k,'townSteps','maraSteps',...({fPost:['peak-orra','peak-orra-1','peak-orra-2','peak-kit','peak-kit-1','peak-kit-2','city-worker-steps'],fSpan:['peak-ram','roster-guard'],fRopes:['peak-jay','salt-cantor-steps','peak-orra'],fBelow:['peak-hart','peak-cart'],fCourt:['peak-ansel','peak-orra','peak-kit-1']})[id]]
 }
 for(const id of ['kit','orra','ansel'])art['peak-'+id+'-face']='assets/frost/'+id+'-face.webp';
 needs.fPost.push('peak-orra-face','peak-kit-face');
 needs.fCourt.push('peak-orra-face','peak-kit-face','peak-ansel-face');
 Object.assign(cityCast,{Orra:{who:'Sister Orra',face:'peak-orra-face'},Kit:{who:'Kit',face:'peak-kit-face'},Ansel:{who:'Surveyor Ansel',face:'peak-ansel-face'}});
 const lines=cityLines,open=()=>city().choice==='open',crew=()=>stn().bell==='answer';
 const cacheClue=()=>salt().recruit==='pell'?['Pell','One extra drum on that load. Look between the amber lamps for its packing crate.']:['Wenna','That knot belongs to Kit. He’s left a bag between the amber lamps.'];
 function commit(flags){Object.assign(state.frostbell??={},flags);save()}
 function finish(flag,msg,xp=0,value=true){
  const note=xp?' · '+xpNote(xp)+'2 marks':'';
  commit({[flag]:value});if(xp)award('frost/'+flag,xp,msg,false);
  openField(field.area,null,msg+note)
 }
 function menu(title,body,actions){
  view.querySelector('.bell-signal')?.remove();panel.style.minHeight='';
  cancelAnimationFrame(raf);held.clear();mode='dialog';controls('Frostbell Peaks',title,body,actions)
 }
 const back=()=>backToField();
 function depart(){
  if(s().arrived)return openField('fPost',7,'Back at the northern stair.');
  menu('The western road','West through the Grain Road to East Gate. From there the monks’ stair climbs north.',[
   ['Take the north stair',()=>lines([
    ['','Snow fills the brass rails of the sky road. The bridge home bears the seal of the First Warden.'],
    ['Rowan','Aster’s down there. If I lean out I can see the mill.'],
    ['Mara','And I can see a man fixing a bell to its roof. Come on.'],
    ['Brine',open()?'Relief boats got through to Marta. We can take the families up. What are we going to feed them?':'The flour came through on time. I saw the same six families at the gate three mornings running.']
   ],()=>{commit({arrived:true});go('fPost',6,85,'Act II · A Breath Late. Find the monk at the blue rope.')})],
   ['Skip crossing',()=>{commit({arrived:true});go('fPost',6,85,'At the post, follow the blue rope.')}],
   ['Return to Concord',cityEnding]])
 }
 function chart(){
  const here=chartArea(),a=s(),shown=[true,a.kit,a.winch,a.ropes,a.brake];
  const points=[[123,375],[286,246],[452,126],[523,375],[734,116]];
  let svg='<svg class="world-svg district" viewBox="0 0 840 510" role="group" aria-label="Frostbell Peaks"><image href="assets/frost/chart.webp" width="840" height="510"/>'+mapTitle('Frostbell Peaks');
  const trails=[
   'M123 375 Q156 334 184 339 L221 309 L223 284 L286 246',
   'M286 246 Q341 223 389 188 L452 126',
   'M452 126 L525 209 Q532 219 506 226 L491 232 L547 274 Q561 284 546 292 L507 305 L523 375',
   'M523 375 L608 332 L614 290 L715 266 Q734 260 708 248 L637 221 L725 189 L683 163 L734 116'
  ];
  trails.forEach((d,i)=>{if(shown[i+1])svg+=mapRoad(d)});
  if(a.hoist&&a.service)svg+=mapRoad('M286 246 Q358 357 523 375','walked','chain');
  if(a.brake)svg+=mapRoad('M523 375 Q329 484 123 375','walked','lift');
  PEAKS.forEach((id,i)=>{
   const [x,y]=points[i];
   if(shown[i]||id===here)svg+=mapPin(id,{x,y,name:areas[id].name.replace(/^The /,'')},'visited',39,id===here)
  });
  return svg+mapBorder(840,510)+'</svg>'
 }
 function objective(){
  const a=s(),at=(area,x,here,id)=>({area,x,id,here,goal:here});
  if(!a.arrived)return at('cTower',69,'Take the western road from the Gate Tower.');
  if(!a.kit)return at('fPost',78,'Meet Sister Orra beside the bell at the east end of Kettle Post.');
  if(!a.cairn)return at('fSpan',33,'Guard the ram’s charge on the Long Span.','cairn');
  if(!a.winch)return at('fSpan',78,'Pass the winch patrol at the east tower.','winch');
  if(!a.echoes)return at('fRopes',30,'Quiet the echo jays inside the hall.','echoes');
  if(!a.rubbing)return at('fRopes',49,'Read the Cantor’s rubbing by the middle bell.');
  if(!a.ropes)return at('fRopes',76,'Match the blue ropes to the lantern marks.');
  if(!a.service)return at('fBelow',17,crew()?'Warn the replacement crew at the workbench.':'Take a rubbing of the brake at the workbench.');
  if(!a.weight)return at('fBelow',63,'Stop the runaway carriage on the lower shelf.','weight');
  if(!a.brake)return at('fBelow',83,'Have Mara release the bronze brake.');
  if(!a.surveyor)return at('fCourt',65,'Stop Ansel at the Reply Court.','surveyor');
  if(!a.haul)return at('fCourt',84,'Meet Orra at the bell for the last haul.');
  return at('fPost',78,a.briefed?'Take the east trail to Glasswind.':'Ask Sister Orra at the post about the kite yard.')
 }
 function routes(){
  const a=s();
  return [['cTower','fPost','Take the western road at the Gate Bell',city().done],['fPost','cTower','Walk west to the Concord road',1],
   ...PEAKS.slice(1).flatMap((to,i)=>[[PEAKS[i],to,'Go east to '+areas[to].name,[a.kit,a.winch,a.ropes,a.brake][i]],[to,PEAKS[i],'Return west to '+areas[PEAKS[i]].name,1]]),
   ['fSpan','fBelow','Climb to the lamp loft and ride the chain',a.hoist&&a.service],['fBelow','fSpan','Ride the chain at the workbench',a.hoist&&a.service],
   ['fBelow','fPost','Take the service lift at the brake',a.brake],['fPost','fBelow','Take the lift by the stove',a.brake]]
 }
 function exit(area,dir){
  const i=PEAKS.indexOf(area);
  if(dir<0)return i?[PEAKS[i-1],94]:['cTower',59];
  if([s().kit,s().winch,s().ropes,s().brake][i])return [PEAKS[i+1],6]
 }
 function tick(f,foe){
  if(foe){
   persistField();mode='approach';held.clear();f.prompt.hidden=true;foe.el.classList.add('warning');
   setTimeout(()=>{if(mode==='approach'&&field===f)startBattle('frost',{kind:foe.kind})},380);return true
  }
  const next=f.x<2.5?exit(f.area,-1):f.x>97.5?exit(f.area,1):null;
  if(next){openField(...next);return true}return false
 }
 function text(f,message,spot){
  controls('Act II · Frostbell',areas[f.area].name,message||f.spot?.hint||(f.upper?'Lamp loft in the middle · Ladders at both ends.':'')||guide()?.text||objective().here,spot);
  panel.classList.toggle('salt-route',!spot.length)
 }
 function notes(a,note,job){
  if(!a?.arrived)return;
  note(true,'Frostbell Peaks','The north stair leads up from East Gate. The road home is sealed.');
  note(a.kit,'Kettle Post','The lantern tells Orra that Kit is clear. A governor will lift the bridge without asking.');
  note(a.ropes,'House of Ropes','Three ropes for three villages. Someone fed a fourth into Ansel’s drum.');
  note(a.brake,'Underbridge','The lift has one loaded ascent left. We can ride the empty service cage back to the post.');
  note(a.haul,'The last haul',a.haul==='families'?'Six lamps are lit. Aster will need to send spring seed.':'The seed is safe. Kit carries letters to the families below.');
  note(a.done,'Glasswind','The sailcloth pulled taut. Far below, every kite hung still.');
  if(a.winch&&!a.hoist)job('fSpan','Climb either ladder and inspect the lamp loft.');
  note(a.hoist,'Lamp loft',a.service?'The chain connects the loft to the workbench below.':'Open the service stair below to release the chain.');
  if(!a.bowl)job('fSpan','Inspect the scratched bowl in the bridge shelter.');
  else if(!a.song)job('fPost','Bring the seventh bowl to the driver by the stove.');
  if(!a.mail)job('fBelow','Look for a mailbag under the span.');
  else if(!a.warm)job('fPost','Warm the washed-out address by the kettle.');
  else if(!a.letter)job('fPost','Deliver the letter to the rescued traveller.');
  if(!a.cache)job('fBelow','Search between the two amber lamps.');
  if(!a.drift)job('fBelow','Follow the tracks to the Drift Hart.')
 }
 function rescue(){
  const look=()=>lines([
   ['Rowan','There! A sled across the rails. '+(open()?'That baker has both hands bandaged.':'A relief keeper. She’s still holding her travel order.')],
   ['','A boy is working a runner loose. He can’t hear you over the wind.']
  ],()=>menu('The lower span','The lantern is dark. The bridge must stay down.',[
   ['Ilyan · Lift the flag',()=>lines([
    ['','A thread of wind flips the flag upright. Kit kicks the pin free. The sled slips into the shelter.'],
    ['Kit','■ Clear · The lantern’s up! You can take the span now.',()=>{const el=unit('watcher-kit','peak-kit-1',54,16,16);el.classList.add('frost-person');sfx('ward')}],
    ['','Orra sounds the bell once. The span folds against the cliff.',()=>sfx('ring')],
    ['Ilyan','He could have been under that.'],['Orra','He usually is. He greases the hinges.',()=>pose('orra',2)],
    ['','The trapdoor bangs. Kit takes the cold broth and sets a crimson cog on the table.'],
    ['Mara','An automatic lift. Next time it hears the third note, that bridge goes up. Whether Kit’s clear or not.'],
    ['Kit','The crew’s already on the Long Span. Take the blue rope. It catches the second pull.']
   ],()=>finish('kit','Go east to the Long Span',25))],['Step back',back]]));
  lines([
   ['',open()?'Six families sleep by the stove. A woman picks burnt husks from the last sack of flour.':'Sacks of flour fill the bunks. The families named in chalk on each sack are still at the city gates.'],
   ['','Two low notes, then a high one. Ilyan reaches for the rope. A monk puts a hot kettle in his hands.',()=>{bellSignal(83.8,54);pose('orra',1)}],
   ['Ilyan','They’ve called for the bridge.'],['Orra','And I’ve called for my nephew. Let’s see who answers first.']
  ],()=>menu('One blue mitten','A single woollen mitten hangs on the rope.',[
   ['Look below the span',look],['Ask about the mitten',()=>lines([['Orra','Kit leaves one up here so I know he’s down there. I’ve knitted that boy nine left hands.']],look)]]))
 }
 function stove(){
  const a=s();
  const talks=[
   ['Sit with Ilyan',()=>lines([['Ilyan','Voss taught us to count three beats before we could tie our boots.'],['Kit','How long does the last one last?'],['Ilyan','Until you hear it twice.'],['','They sit listening for the echo. Tessa trades the cold broth for a hot one.']],()=>{commit({talk:true});stove()})],
   ['Read Wren’s note',()=>lines([['','On the back of Marta’s meal list, three small chalk marks.'],['Wren','Three taps for you. Then I had to wait for three back.'],['','Rowan taps the edge of his dispatch stamp against the bench.']],stove)],
  ];
  const errands=[];
  if(a.bowl&&!a.song)errands.push(['Return the seventh bowl',()=>lines([['','The old driver fits his thumb into the notch. He whistles a slow, uneven tune.'],['Brine','A hauling song. That pause is when the carriage turns. We can slip a line through the axle.']],()=>finish('song','Work song · The carriage starts exposed',25))]);
  if(a.mail&&!a.warm)errands.push(['Warm the envelope',()=>lines([['Tessa','Hold it there. The ink’s coming back.'],['Rowan',open()?'To the baker from the west granary.':'To the relief keeper from Ration Row.']],()=>finish('warm','Find the traveller near the lamp'))]);
  const options=[
   ...(a.brake?[['Service lift',()=>openField('fBelow',86)]]:[]),
   ...(a.brake&&errands.length?[['Deliveries',()=>menu('Kettle Post','By the stove.',[...errands,['Back',stove]])]]:errands),
   ...(a.brake||errands.length>1?[['Talk',()=>menu('By the fire','Who do you sit with?',[...talks,['Back',stove]])]]:talks),
   ...(a.cairn?[['Practise',()=>practice(0)]]:[]),
   ['Leave',back]
  ];
  menu('The kettle','Copper cups hang from the rafters. Two blue mittens dry by the fire.',options)
 }
 function practice(page){
  const rows=Object.entries(battles).filter(([id])=>s()[id]);
  menu('By the stove · Practice','Replay a cleared encounter. No rewards or changes to the watch.',[
   ...rows.slice(page,page+3).map(([kind,[,,name]])=>[name,()=>startBattle('frost',{kind,practice:true})]),
   ...(rows.length>3?[[page?'Previous':'More',()=>practice(page?0:3)]]:[]),['Back',stove]])
 }
 function puzzle(second=false){
  const a=second?'Three cuts in the brass. Which rope calls the peak?':'A hollow circle on the rubbing. Which rope calls the mill?';
  const choose=i=>{
   if(i!==(second?2:0))return lines([['Cantor',second?'Count the knots. The peak is highest.':'The mill wheel left a round impression. Try the west rope.']],()=>puzzle(second));
   sfx('ring');
   if(!second)return puzzle(true);
   lines([['','A lantern answers at the mill. Another burns high in the snow.'],['Mara','Three villages. Four ropes. That frayed end runs down through the boards.'],cacheClue(),['Cantor','Take the service stair. I’ll tell the monks to leave the fourth rope alone.']],()=>finish('ropes','The stair east leads under the bridge',30))
  };
  menu('Lantern marks · '+(second?'2':'1')+' / 2',a,[['West · Ring',()=>choose(0)],['Middle · Wave',()=>choose(1)],['East · Three knots',()=>choose(2)],['Leave',back]])
 }
 function haul(){
  const confirm=families=>menu('Confirm the last haul',families?'The six watch families come up. The seed freezes below.':'The seed comes up. Six families winter in the lower shelter.',[
   ['Commit the lift',()=>{commit({haul:families?'families':'seed',done:true});award('frost/haul',45,'The last haul',false);ending()}],['Reconsider',haul]]);
  menu('One descent left','The counterweight is splitting. Both runners must carry one load before the track freezes. The lower shelter is warm.',[
   ['Bring up the families',()=>confirm(true)],['Bring up the seed',()=>confirm(false)],['Decide later',back]])
 }
 function ending(){
  const family=s().haul==='families';
  lines([
   ['',family?'Six lamps answer along the ridge. The monks open their spring seed for supper.':'The store fills to the rafters. Three lamps stay dark. Kit packs letters for the lower shelter.'],
   ['Orra',family?'Ask Aster to save us seed in spring. I’ll send a watcher to guide you to the kite yard.':'Show this tally at Glasswind. The provision cart owes us a ride.'],
   ['','The bell at East Gate answers in its own time. A faint copper rattle follows from the east.',()=>sfx('ring')],
   ['','Brine holds a strip of sailcloth over the parapet. It snaps taut. Far down the valley every kite hangs straight down.'],
   ['Brine','Plenty of wind up here.'],['Ilyan','Then let’s go and see what’s holding them down.']
  ],card);
  function card(){
   mode='card';score.theme('tower');screen('peak-court');
   controls('Act II · Frostbell Peaks','A breath late',family?'Six watch fires. One letter to Aster for seed.':'A full storehouse. Three lamps waiting for spring.',[
    ['Explore Frostbell',()=>openField('fCourt',78)],['Kettle Post',()=>openField('fPost',39)],['World map',()=>showWorldMap(card)],['Title screen',title]])
  }
 }
 function chain(x,y){
  RoadProps.mount(prop('lift-jib',x-2.6,y,7.6,'',355),RoadProps.jib());
  return RoadProps.mount(prop('lift-chain',x,y+3,6.6,'',370),RoadProps.lift())
 }
 function ride(f,x,area,to,y,upper){
  const lift=area!==f.area,up=upper;
  cancelAnimationFrame(raf);held.clear();mode='travel';f.prompt.hidden=true;
  controls('Frostbell Peaks',lift?'Service chain':up?'Climbing up':'Climbing down','',[]);
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1100;
  const platform=lift&&view.querySelector('.lift-chain');
  const people=[f.hero,...f.followers].map(el=>({el,...el.homePose}));
  function frame(now){
   if(field!==f||mode!=='travel')return;
   const t=duration?clamp((now-start)/duration,0,1):1;
   if(platform)platform.style.top=(f.y+3+(up?-60:60)*clamp((t-.3)/.7,0,1))+'%';
   people.forEach((p,i)=>{
    const u=lift?t:clamp(t*1.25-i*.18,0,1),v=clamp((u-.3)/.7,0,1);
    const top=lift?f.y+(up?-60:60):y;
    place(p.el,p.x+(x+(lift?(i?-1.65:1.65):0)-p.x)*Math.min(1,u/.3),p.y+(top-p.y)*v,1,lift&&u>.3?0:Math.floor(u*12)%3,lift?1:up?2:0);
   });
   if(t<1)return requestAnimationFrame(frame);
   state.position={area,x:to,y,upper};state.scene=area;save();openField(area)
  }
  requestAnimationFrame(frame)
 }
 function catwalk(f,a){
  for(const x of [20,35,65,80])RoadProps.mount(prop('span-support',x,77,8,'',300),RoadProps.support());
  RoadProps.mount(prop('span-deck',50,58.7,63,'',320),RoadProps.deck());
  function action(x,label,el,act){
   f.spots.push({x,y:f.upper?53:83,r:4.4,label,el,act:()=>{persistField();act()}})
  }
  for(const x of [25,75]){
   const ladder=RoadProps.mount(prop('span-ladder',x,84,6.6,'',340),RoadProps.ladder(x===75));
   action(x,f.upper?'Climb down':'Climb to the lamp loft',ladder,()=>ride(f,x,'fSpan',x,f.upper?83:53,!f.upper))
  }
  const door=RoadProps.mount(prop('loft-door',50,54,8.8,'',350),RoadProps.house());
  if(!f.upper)return;
  view.classList.add('on-catwalk');
  action(50,'Enter the lamp loft',door,()=>{
   const inside=RoadProps.mount(prop('loft-room',50,86,34,'',1600),RoadProps.room(a.hoist?2:0));
   const center=()=>inside.style.left=(view.parentElement.clientWidth/2+(f.cam||0))+'px';
   center();
   const resize=new ResizeObserver(center);resize.observe(view.parentElement);
   const clear=()=>{resize.disconnect();inside.remove()};
   const leave=()=>{clear();back()};
   if(a.hoist)return menu('Lamp loft',a.service?'The chain just east of the door runs down to the workbench.':'The chain is latched at the workbench in Underbridge.',[['Leave',leave]]);
   function locks(step=0,miss=false){
    menu('Lamp loft · '+(step?'East':'West')+' shutter',(miss?'The shutter snaps shut. ':'')+'Match the marks above the ladders. West is left.',[
     ...['Sun','Moon'].map((name,i)=>[name,()=>{
      if(i!==step)return locks(step,true);
      RoadProps.mount(inside,RoadProps.room(step+1));sfx('ring');
      if(!step)return locks(1);
      clear();finish('hoist',a.service?'Chain unlocked east of the loft':'Shutters lit · Release the chain at the Underbridge workbench',25)
     }]),['Leave',leave]])
   }
   locks()
  });
  if(a.hoist&&a.service)action(60,'Ride to Underbridge',chain(60,54),()=>ride(f,60,'fBelow',18,81,false))
 }
 function setup(f){
  document.querySelector('header small').textContent='ACT II · FROSTBELL';
  view.classList.add('salt-scene','peak-field');
  view.style.setProperty('--peak-ratio',ratios[f.area]);
  const a=s(),y=areas[f.area].feet;f.foes=[];
  const spot=(x,label,act,el,hint)=>f.spots.push({x,y,r:5.4,label,el:el||fieldFeature(x,y-4),hint,act:()=>{persistField();act()}});
  const chat=script=>()=>lines(script,back);
  function figure(id,x,h,pose=0){
   const el=unit(id,'peak-'+id+'-'+pose,x,102-y,h);el.classList.add('frost-person');el.dataset.set='peak-'+id;
   el.style.setProperty('--walk-x',x+'%');el.style.setProperty('--walk-y',(y-2)+'%');
   (f.peakPeople??=[]).push(el);return el
  }
  function foe(kind){
   const [,x,name,hint,ids]=battles[kind],el=unit('peak-'+kind,bestiary[ids[0]][1],x,100-y,kind==='echoes'?14:20);
   el.classList.add('coast-foe');fieldFoe(f,{kind,x,el,name,hint,warn:21,stop:10})
  }
  if(f.area==='fPost'){
   if(a.haul)WindArt.provisions(a.haul==='families');
   const orra=figure('orra',78,19);
   spot(78,a.kit?'Talk to Sister Orra':'Orra · The blue rope',a.haul&&!a.briefed?()=>lines([
    ['Orra',a.haul==='families'?'Six families upstairs. Six empty seed bins. Send word to Aster before the thaw.':'The seed is safe. Kit takes letters down to the families every morning.'],
    ['Orra',a.haul==='families'?'One of the watchers can guide you to the kite yard today.':'The provision cart owes you a ride to the kite yard today.']
   ],()=>{commit({briefed:true});backToField('Glasswind is open · Meet the guide east of Orra.')}):a.kit?chat([['Orra',state.glasswind?.done?(state.glasswind.cargo?'The medicine reached the huts. Kit brought the signed receipt up with the mail.':'I’ve put fresh medicine on the morning cart. Kit will see it through to the huts.'):a.done?(a.haul==='families'?'All six lamps, right on time. The children draw little mills on their letters to Aster.':'Kit’s worn through both boots on the lower stair. His mother sends wool in every letter.'):'The Long Span is east. Wait for the second pull before you let go.']]):rescue,orra);
   if(a.briefed){
    const guide=npc('steppe-guide','city-worker-steps',91,y-1,-1,17);
    spot(91,'Travel to Glasswind',Glass.depart,guide)
   }
   spot(19,a.kit?'Rest by the kettle':'Look in the window',a.kit?stove:chat([['',open()?'Empty bowls. Someone has written six names in the frost.':'Flour sacks fill the bunks right up to the window.']]));
   if(a.kit){
    const kit=figure('kit',61,15,a.haul==='families'?2:0);
    spot(61,'Talk to Kit',chat([...(state.hearth?.fPost?[['Kit',state.hearth.fPost===1?'See the blue sail hesitate? The next gust comes from below. Watch your hat.':'When the snow covers the railing I can still count the red sails from the bend.']]:[]),['Kit',a.haul==='seed'?'I carry letters down and mittens up. Want me to take one?':'When you see the blue rope in a fight, pull it. The first hit still lands. I’ll catch the next one.']]),kit);
    const guest=npc('peak-guest','city-worker-steps',39,y-1,-1,18);
    spot(39,a.warm&&!a.letter?'Deliver the letter':open()?'Talk to the baker':'Talk to the keeper',a.warm&&!a.letter?()=>lines([
     ['Rowan','Two hands on the envelope. A child wrote the name. Someone else drew the road.'],
     ['',open()?'The baker presses the paper between her bandages. “My boy. He still draws our chimney crooked.”':'The keeper traces the line. “My mother. She always drew a way home.”']
    ],()=>finish('letter','A letter in two hands',30)):chat([['',a.letter&&a.done?'A reply waits on the sill. “Tell them I got through. Draw the road both ways.”':open()?'“My hands will mend. I miss the smell of the starter.”':'“The list says I can go up. My family’s still at the gate.”']]),guest)
   }
  }
  if(f.area==='fSpan'){
   if(a.winch)catwalk(f,a);
   if(f.upper)return;
   if(!a.cairn)foe('cairn');
   else if(!a.winch)foe('winch');
   if(!a.bowl)spot(14,'Search the shelter',()=>lines([['','Six hooks. A seventh bowl under the bunk, scratched with a driver’s number.'],['Tessa','There’s an old man by the kettle who keeps turning his cup in his hands.']],()=>finish('bowl','Return the bowl to the stove')));
   spot(51,'Sight the amber lamps',()=>lines([['Mara','Look between those two reflectors. There’s a safe shelf under the span.'],cacheClue()],()=>finish('lamps','Cache located beneath the span')));
   if(a.winch)spot(88,'Ride the span west',()=>openField('fPost',87))
  }
  if(f.area==='fRopes'){
   if(!a.echoes)foe('echoes');
   const cantor=npc('peak-cantor','salt-cantor-steps',49,y-1,-1,19);
   const rubbing=[['Cantor','The west ring is a mill wheel. The middle wave is the river. Three knots for the peak.'],['Rowan','The same three marks on the lanterns below.']];
   spot(49,'Read the Cantor’s rubbing',a.rubbing?chat(rubbing):()=>lines(rubbing,()=>finish('rubbing','Match the marks at the east bell')),cantor);
   spot(76,a.ropes?'Examine the cut rope':'Match the blue ropes',a.ropes?chat([['Mara','The cut’s fresh. That’s where the drum got its line.']]):a.rubbing?()=>puzzle():chat([['Rowan','I need the marks on the Cantor’s rubbing.']]))
  }
  if(f.area==='fBelow'){
   if(!a.service)spot(17,crew()?'Warn the relief crew':'Rub the brake plate',()=>lines(crew()?[
    ['Rowan','These names are on the Station list too. Who signed for the second crew?'],
    ['','The foreman lays the two sheets side by side. “Nobody. Take the stair. I’ll hold the load.”']
   ]:[['Mara','Dace stamped that pump number into the casing. Hold the paper flat.'],['','Graphite darkens the old serial. The keeper checks it against his key and unlocks the service stair.']],()=>finish('service','The service stair is open',25)));
   if(a.hoist&&a.service)spot(18,'Ride the chain to the loft',()=>ride(f,18,'fSpan',60,53,true),chain(18,81));
   if(!a.mail)spot(6,'Inspect the mailbag',()=>finish('mail','Washed-out address · Warm it by the kettle'));
   if(!a.cache)spot(30,a.lamps?'Open the marked crate':'Search between lamps',()=>lines([cacheClue(),['','A dry packing crate holds a carter’s purse and a scrap of the winding diagram.']],()=>finish('cache','A carter’s purse recovered',15)));
   if(!a.drift)spot(43,'Follow the hoofprints',()=>menu('Drift Hart · Elite','Its antlers track the last attacker’s place. Guard to wedge them in the rails. Reward · Blue enamel clasp.',[
    ['Challenge',()=>startBattle('frost',{kind:'drift'})],['Leave',back]]),figure('hart',43,16));
   if(a.service&&!a.weight)foe('weight');
   if(a.weight&&!a.brake)spot(83,'Mara · Release the brake',()=>lines([
    ['Mara','Hold the pin still. There’s a hairline crack all the way down this weight.'],
    ['Kit','■ Clear! I can see the lamp from here.'],['Mara','We’ve got a small service cage back to the post. The big lift can take one more load.']
   ],()=>finish('brake','Service lift open · Go east for the Reply Court',25)));
   else if(a.brake)spot(83,'Lift to Kettle Post',()=>openField('fPost',23))
  }
  if(f.area==='fCourt'){
   if(!a.surveyor)foe('surveyor');
   spot(24,'Read the shelter plaque',chat([['','“For the drivers who waited two nights in the pass. Built by Ansel, first winter of the watch.”'],['Ilyan','I remember the drill after that. Never miss an answer.']]));
   if(a.haul){
    for(let i=0;i<6;i++){
     const fire=RoadProps.mount(prop('peak-light',14+i*10,73,2.3,'',5),RoadProps.watchfire(a.haul==='seed'&&i%2));
     fire.setAttribute('aria-hidden','true')
    }
   }
   if(a.surveyor){
    const orra=figure('orra',84,19,a.done?1:0);
    spot(84,a.haul?'Hear the reply':'Orra · The last haul',a.haul?ending:haul,orra);
    figure('kit',73,15,1);
    if(a.haul)spot(48,'Descend to Kettle Post',()=>openField('fPost',40))
   }
  }
 }
 const battles={
  cairn:['fSpan',33,'Cairn ram','Guard the charge.', ['ram'],40],
  winch:['fSpan',78,'Winch patrol','Answer stops the drag.', ['guard','tender'],55],
  echoes:['fRopes',30,'Echo jays','Answer or Prepare against the second cry.', ['caller','echo'],50],
  drift:['fBelow',43,'Drift Hart','Guard the last attacker.', ['hart'],45],
  weight:['fBelow',63,'The Counterweight','Its iron sides halve every hit. Answer the hook and the axle opens: Attack it to stop the sweep.', ['cart'],75],
  surveyor:['fCourt',65,'Surveyor Ansel','While the drum turns, hits on Ansel are halved. Break the drum first, and Answer it when it pulls.', ['ansel','drum'],110]
 };
 const bestiary={
  ram:['Cairn ram','peak-ram','wild',215,26,'Guard its charge to expose the collar.'],
  guard:['Span guard','roster-guard','steel',125,28,'Mara can break the guard’s shield.'],
  tender:['Line tender','city-clerk','steel',108,27,'Interrupt the drag or take Answer.'],
  caller:['Echo jay','peak-jay','wild',120,20,'Its call primes the striped jay.'],
  echo:['Striped jay','peak-jay','wild',135,21,'Prepare protects against the ringing echo.'],
  hart:['Drift Hart','peak-hart','wild',340,36,'Guard the last attacker’s slot to trap its antlers.'],
  cart:['Counterweight','peak-cart','forge',430,29,'Answer the hook. Strike the open axle to stop the sweep. Below half HP it hooks every round.'],
  ansel:['Surveyor Ansel','peak-ansel','steel',450,32,'Roped to his drum, he takes half. His sweep moves up a round below half HP.'],
  drum:['Winding drum','peak-drum','forge',100,20,'Break the drum to stop every delayed sweep.']
 };
 Records.register(Object.entries(bestiary).map(([k,[name,img,aff,,,note]])=>['peak-'+k,name,img,aff,note]));
 function foes(o){
  const ids=battles[o.kind][4];
  return ids.map((k,i)=>{
   const [name,art,aff,hp,h]=bestiary[k];
   return {k,uid:'fr'+i,species:'peak-'+k,name,short:k==='ansel'?'Ansel':name,art,aff,hp,h,x:ids.length===1?73:i?82:60,bottom:i?29:24,shell:k==='guard',anchored:true}
  })
 }
 const delayed=c=>c.foes.find(f=>f.hp&&!f.stunned&&f.plan?.late);
 function answer(c,H,lines){
  const f=delayed(c);if(!f)return;
  c.answered=H.name;f.openNext=true;
  if(f.k==='cart')f.plan={...f.plan,late:false,windup:false,chip:'Hook '+HOOK_HIT+' → '+c.heroes[f.plan.t].name};
  else f.plan=saltWait('Answered','The blue rope holds.');
  if(f.k==='drum')c.foes[0].openNext=true;
  if(Outfitter.has(H.id,'enamel'))H.hp=Math.min(H.max,H.hp+6);
  lines.push(H.name+' holds the rope. No follow-up. +6 per hit next round.')
 }
 function advice(c){
  const [f,g]=c.foes;
  if(c.answered)return c.answered+' holds the rope. Follow-up stopped.';
  if(delayed(c))return 'Answer guards you and stops the second pull. Gust or Harpoon breaks it. Either way it is open next round, +6.';
  if(c.kind==='weight'&&!delayed(c)&&f.plan.act==='none')return 'The carriage is stalled. Strike while it is safe.';
  if(c.kind==='weight'&&f.exposed&&f.plan.act==='sweep')return 'Attack the exposed axle to cancel Sweep.';
  if(f.plan?.open)return 'Guard or Cover the named hero to expose the attacker.';
  if(g?.plan?.act==='none'&&g.plan.chip==='Wind-up interrupted')return 'Follow-up interrupted.';
  if(c.kind==='surveyor'&&c.rush&&g.hp)return 'Early pull · The drum now sweeps with Test. Break it or Answer.';
  if(c.kind==='surveyor')return g.hp?'Break the drum to stop its sweeps. Defeat Ansel to disengage it.':'The drum is broken. Guard the marked hit.';
  if(c.kind==='winch'||c.kind==='echoes')return 'No follow-up pending. Guard any remaining hit.';
  return battles[c.kind][3]
 }
 const HOOK_HIT=34;
 const boxed=(c,f)=>f.k==='cart'&&!f.exposed,roped=(c,f)=>f.k==='ansel'&&!f.exposed&&c.foes[1].hp>0;
 // A charge nobody stopped knocks its target flat.
 function floored(c,f,blocked,lines){
  const H=c.heroes[f.plan.t];
  if(!blocked&&H?.hp>0&&!anchoredHero(H)){H.down=1;lines.push(H.name+' is knocked flat and loses the next turn.')}
 }
 function plans(c){
  const [f,g]=c.foes,up=aliveHeroes(c),r=c.round-1,t=up[r%up.length];
  const hit=(i,n,name,more={})=>saltStrike(i,n,name+' '+n+' → '+c.heroes[i].name,more);
  const sweep=(dmg,name,extra={})=>({act:'sweep',targets:up,dmg,chip:name+' '+dmg+' → all',danger:true,...extra});
  const late={danger:true,windup:true,late:true};
  c.answered='';
  for(const foe of c.foes){foe.exposed=!!foe.openNext;foe.openNext=false}
  switch(c.kind){
   case 'cairn':{
    // It only stops to butt after a charge that was blocked. One that lands wheels round into the next.
    const butt=f.exposed;f.plan=butt?hit(t,18,'Butt'):hit(t,42,'Charge',{danger:true,open:true,after:floored});break
   }
   case 'winch':
    f.plan=hit(t,24,'Shield');
    g.plan=f.hp?hit(t,24,'Drag',{...late,attach:'pinned'}):hit(t,20,'Haul');break;
   case 'echoes':
    f.plan=hit(t,22,'Call');
    g.plan=f.hp?sweep(24,'Echo',{...late,ring:true}):hit(t,22,'Peck');break;
   case 'drift':{
    const i=up.includes(c.lastSlot)?c.lastSlot:t;
    f.plan=r%3===2?sweep(22,'Hooves'):hit(i,46,'Antlers',{danger:true,open:true});break
   }
   case 'weight':
    if(!r&&s().song)f.exposed=true;
    // Below half, the load breaks loose: no more sweeps to wait for, just the hook, every round.
    if(!c.swinging&&f.hp<=f.max/2){c.swinging=true;BossView.start(c,'Loose load')}
    f.plan=r%2&&!c.swinging?sweep(32,'Sweep'):hit(t,HOOK_HIT,'Hook',{...late,chip:'Hook '+HOOK_HIT+' → '+c.heroes[t].name+' + Return 28'});break;
   case 'surveyor':{
    if(!c.rush&&f.hp<=f.max/2){c.rush=true;BossView.start(c,'Early pull')}
    const stage=r%3;
    if(!stage)c.mark=up.slice().sort((i,j)=>(c.roundHits?.get(c.heroes[j].id)?.damage||0)-(c.roundHits?.get(c.heroes[i].id)?.damage||0))[0];
    const i=up.includes(c.mark)?c.mark:t;
    f.plan=stage===0?hit(i,20,'Test'):stage===1?hit(i,c.rush?48:40,'Brake',{danger:true}):sweep(c.rush?18:12,'Vent');
    g.plan=stage===(c.rush?0:1)?sweep(c.rush?38:32,'Drum',late):saltWait(stage===2?'Venting':'Winding','');
    if(stage===2)f.exposed=g.exposed=true;break
   }
  }
 }
 function settle(c){
  const [f,g]=c.foes;
  if(!g||f.hp||!g.hp)return;
  if(c.kind==='surveyor'){g.hp=g.show=0;g.plan=saltWait('Disengaged');foeDown(g)}
  else if(g.plan?.late){g.plan=saltWait('Link broken','The first signal is gone.');g.openNext=true}
 }
 FIGHTS.frost={
  party:saltParty,bench:saltBench,techs:true,chooseOrder:()=>true,foes,plans,
  area:kind=>battles[kind][0],
  bg:o=>areas[battles[o.kind][0]].art,label:o=>places[battles[o.kind][0]][0],
  assets(o){return [this.bg(o),...foes(o).flatMap(f=>[f.art,...[0,1,2].map(i=>f.art+'-'+i)]),'peak-ansel-face','peak-kit-face']},
  classes:o=>['salt-battle','arena-grounded','peak-battle','peak-'+o.kind],heroClass:'salt-hero',heroAt:i=>[[10,20,30,40][i],24,28],
  setup(c){c.boss=['weight','surveyor','drift'].includes(c.kind)},
  // Every move the carriage makes has an answer, so it takes more of them to break it.
  notches:c=>c.kind==='weight'?4:0,
  opening(c){
   if(c.retry||c.practice)return;
   if(c.kind==='winch')return battleBeat(c,'peak-kit-face','Kit · Answer','Choose Answer instead of Guard to stop the drag. The first hit still lands. The tender is exposed next round.');
   if(c.kind==='surveyor')return battleBeat(c,'peak-ansel-face','Surveyor Ansel','Two nights. The drivers waited two nights because one keeper fell asleep. My drum never sleeps.')
  },
  // Two of the bosses shelter behind their machinery until the party deals with it.
  halves:(c,f)=>boxed(c,f)?'The carriage’s iron sides turn half of it.':roped(c,f)&&'The drum’s taut rope holds him out of reach: halved.',
  targetNote:(c,f)=>boxed(c,f)?'Boxed in: halved until the hook is answered.':roped(c,f)?'Roped to the drum: halved while it turns.':'',
  extraButtons:c=>delayed(c)?[['Answer',()=>act('answer')]]:[],
  tip:c=>battles[c.kind][3],intent:c=>visibleFoes(c).map(f=>f.plan.chip).join(' · '),
  heroTags:(c,h)=>c.answered===h.name?'<em class="tag prep">Rope</em>':'',
  afterHit(c,H,cmd,f,lines){
   c.lastSlot=c.actor;
   if(f.k==='cart'&&cmd==='attack'&&f.exposed&&f.plan.act==='sweep'){
    f.plan=saltWait('Axle stalled');lines.push('The axle jams. No sweep.')
   }
   // Breaking the second pull opens the machine just as holding the rope does.
   if(f.plan.late&&cmd==='skill'&&['ilyan','brine'].includes(H.id)){
    f.openNext=true;if(f.k==='drum')c.foes[0].openNext=true;
    // The carriage is too heavy to stop dead: the hook still lands, but the return is lost.
    if(f.k==='cart'){f.plan={...f.plan,late:false,windup:false,chip:'Hook '+HOOK_HIT+' → '+c.heroes[f.plan.t].name};lines.push('The rope jumps its groove. The hook still falls, but there is no return.')}
   }
   if(f.plan.windup&&H.id==='ilyan'&&cmd==='skill'){interrupt(f);lines.push('The wind-up breaks.')}
   settle(c)
  },
  onTag(c,a,out,inn){
   if(c.roundHits?.get(inn.id)?.damage)c.lastSlot=a;
   settle(c)
  },afterFoes:settle,
  foeTags:(c,f)=>(boxed(c,f)?'<em class="tag shield">Boxed ½</em>':roped(c,f)?'<em class="tag shield">Roped ½</em>':'')+(c.rush&&f.k==='ansel'?'<em class="tag foe">Early pull</em>':c.swinging&&f.k==='cart'?'<em class="tag foe">Loose load</em>':''),
  async foeTurn(c,f,lines){
   if(f.k!=='cart'||!f.plan.late)return false;
   await foeAttack(c,f,lines);
   if(f.hp&&aliveHeroes(c).length){
    f.plan={act:'sweep',targets:aliveHeroes(c),dmg:28,chip:'Return 28 → all'};
    await foeAttack(c,f,lines)
   }
   return true
  },
  foeStrike:(c,f,t,p,apply)=>framed(f.uid,contact=>strike(f.uid,t,p.targets?'sweep':f.k==='ansel'?'throw':'smash',()=>{contact();apply?.()})),
  endPractice(){openField('fPost',22,'Practice over. The party is rested.')},
  retry:c=>startBattle('frost',{kind:c.kind,retry:true}),
  stepBack(c){const [area,x]=battles[c.kind];openField(area,c.kind==='drift'?35:x-16,'Regrouped on the western approach.')},
  async victory(c){
   const [area,x,name,,,xp]=battles[c.kind];
   if(c.practice)return c.def.endPractice(c);
   state.position={area,x:x+3,y:areas[area].feet};
   commit({[c.kind]:true});
   await victoryCard(name+' defeated',[['frost/'+c.kind,xp,c.kind==='drift'?'Blue enamel clasp':name]]);
   if(c.kind==='surveyor')return lines([['Ansel','What do you do the next time the watch falls asleep?'],['Kit','Put two names on the rota. I’ve been asking for months.'],['','Ansel takes the pencil from behind his ear. He writes his own name under Kit’s.']],()=>openField(area,null,'Meet Orra by the bell.'));
   openField(area,null,objective().here)
  }
 };
 return {chart,depart,routes,objective,setup,tick,text,notes,exit,answer,advice}
})();
// Glasswind registers its areas before boot.

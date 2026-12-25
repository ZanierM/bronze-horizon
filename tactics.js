// Resolve intentions once at round start. Slot targets stay readable through swaps.
// Damage history follows the hero, so a reserve never inherits another hero's threat.
const Tactics=(()=>{
 const stages={
  sentinel:['Blazing runes','Heavy strikes hunt the strongest hitter. Guard or Cover one to expose the core for the next round.'],
  harrow:['Last stand','Harrow targets high damage and repeated attacks. Block his bash to smash the shield and open his guard.'],
  quell:['Storm chain','The crane powers a 34 damage sweep. Break its gear to cut the sweep to 20.'],
  engine:['Overpressure','Unvented discharge rises to 54. Break the governor to cap it at 24. Gust or Harpoon still works.'],
  bell:['Final toll','Break the clapper to soften High and weaken the call to one warden. Hold the stair to stop it altogether.']
 };
 function record(c,h,cmd,dmg,foe){
  const moves=c.roundHits??=new Map();
  const hit=moves.get(h.id)||{damage:0};
  (hit.targets??=new Set()).add(foe);
  hit.damage+=dmg;hit.basic=cmd==='attack';moves.set(h.id,hit)
 }
 // Read only completed actions. Ties keep the encounter's normal initiative order.
 function adapt(c,up,last,score){
  const live=visibleFoes(c),first=live[0],heroes=c.heroes;
  if(!first)return;
  const best=(test=()=>true)=>up.filter(i=>test(heroes[i],last.get(heroes[i].id)))
   .sort((a,b)=>score(b)-score(a))[0];
  const attacker=foe=>up.filter(i=>last.get(heroes[i].id)?.targets?.has(foe))
   .sort((a,b)=>last.get(heroes[b].id).damage-last.get(heroes[a].id).damage)[0];
  // A repeated group attack rotates away from the last victim if possible.
  const hunt=(prior,fallback)=>{
   const different=i=>heroes[i].id!==prior;
   return best((h,hit)=>hit?.damage>0&&h.id!==prior)
    ??(different(fallback)?fallback:up.find(different)??fallback)
  };
  const aim=(f,t,move)=>{
   if(t==null)return;
   f.plan.t=t;f.plan.chip=move+' → '+heroes[t].name;
  };
  if(c.kind==='hounds'){
   const dog=live.find(f=>f.plan.act==='lunge');
   if(dog){
    const t=attacker(dog);
    if(t!=null){
     aim(dog,t,'Lunge');
     c.advice='The hound turns on its attacker. Mara can knock it off course.'
    }
   }
  }
  if(c.warden&&first.plan.act==='strike'){
   const t=attacker(first);
   if(t!=null){aim(first,t,'Snap');c.advice='The warden snaps at its hardest hitter. Guard or Cover.'}
  }
  if(c.road==='wolf'&&!c.mastery&&c.round%2===0){
   const t=best(h=>h.bleed>0);
   if(t!=null){
    first.exposed=false;
    first.plan={act:'lunge',t,trail:true,danger:true,dmg:28,feeds:true,chip:'Blood trail → '+heroes[t].name,
     text:'The wolf follows the blood trail towards '+heroes[t].name+'. It feeds on whatever it bites.',tip:'Mend clears the blood, and the wolf loses the scent.'};
    c.advice='It hunts by blood and heals by its bite. Mend throws it off the scent, open to +6. Prepare stops the bleed before it starts.'
   }
  }
  if(c.kind==='gulls'&&gullsFlocking(c)){
   const t=hunt(c.lastMob,first.plan.t);
   c.lastMob=heroes[t].id;
   for(const f of live)aim(f,t,'Mob');
   c.advice='The flock hunts as one and changes prey each round. Sweep splits the dives.'
  }
  if(c.kind==='eel'){
   if(first.submerged){
    // Mark the slot one round early. A reserve stepping into it inherits the strike.
    const t=attacker(first)??up[c.round%up.length];
    c.ripple=t;
    first.plan.chip='Ripples → '+heroes[t].name;
    c.advice='Leave the water still and it comes up open, +6 per hit. Strike the water and it bites, then comes up in a frenzy.'
   }else if(c.ripple!=null){
    const t=up.includes(c.ripple)?c.ripple:first.plan.t;
    aim(first,t,c.churned?'Frenzied strike':first.exposed?'Open · Strike':'Surface strike');
    if(c.churned)Object.assign(first.plan,{dmg:36,danger:true});
    c.advice=c.churned?'Blood in the water: this strike deals 36. Guard the marked slot or Cover it.':first.exposed?'Still water. It came up slowly, open to +6.':'The eel surfaces under the ripples. Guard the marked slot or Cover it.';
    c.ripple=null
   }
  }
  if(c.kind==='cutters'&&live.length===2&&live[1].plan.attach==='pinned'){
   const t=hunt(c.lastPin,live[1].plan.t);
   c.lastPin=heroes[t].id;
   aim(first,t,'Pincer');aim(live[1],t,'Pin');
   Object.assign(first.plan,{pincer:true,windup:true,danger:true});
   Object.assign(live[1].plan,{followPin:true,danger:true});
   c.advice='Block the opening cut with Guard or Cover: no pin, and both cutters stay open next round. An interrupt or a knockout also stops it.'
  }
  if(c.kind==='lampreys'){
   const taken=new Set(live.filter(f=>f.latch).map(f=>f.latch));
   for(const f of live){
    if(f.plan.act!=='latch')continue;
    const free=i=>!taken.has(heroes[i].id);
    const t=up.includes(f.plan.t)&&free(f.plan.t)?f.plan.t:up.find(free);
    if(t==null){f.plan=saltWait('Circling','');continue}
    aim(f,t,'Latch');taken.add(heroes[t].id)
   }
   c.advice='Guard blocks a latch. Once it grips, hits on it are halved until you Tag that hero out.'
  }
  if(c.kind==='sentry'){
   for(const f of live){
    f.jammedArm=f.armRound===c.round&&!f.awake;
    if(f.jammedArm)f.plan=saltWait('Arm jammed · full hits','');
    if(!f.awake)continue;
    const t=attacker(f);
    if(t!=null)aim(f,t,'Reprisal');
    f.plan.fist=true;
    c.advice=(t!=null?'It remembers who hit it in its sleep. ':'')+'Guard or Cover the fist and the arm jams, open to full hits. Let it land and the sentry stays awake.'
   }
   if(live.some(f=>f.jammedArm))c.advice='Jammed arm. The sleeping sentry takes full damage this round.'
  }
  if(c.kind==='slag'&&live.length===2&&!first.hot){
   const mate=live[1],t=best(h=>h.burn)??mate.plan.t;
   first.plan={act:'stoke',ally:mate.i,chip:'Stoke ally',windup:true,danger:true};
   aim(mate,t,'Pack bite');
   Object.assign(mate.plan,{pack:true,danger:true});
   c.advice=(heroes[t].burn?'The pack tracks a burn. ':'')+'Interrupt Stoke with Gust or Harpoon to cut the bite from 24 to 10.'
  }
  if(c.kind==='towerward'&&first.i===0&&live.length===2){
   const t=attacker(live[1]);
   if(t!=null){
    aim(first,t,first.plan.double?'Double reprisal':'Reprisal');
    c.advice='West retaliates against attacks on East. Remove West to break the shield.'
   }
  }
 }
 // A change of occupant updates telegraphs without choosing a new slot.
 function replaceHero(c,out,inn){
  for(const f of visibleFoes(c)){
   const p=f.plan;if(!p)continue;
   if(p.chip)p.chip=p.chip.replaceAll(out.name,inn.name)
  }
 }
 // Report current defences without committing a future block. An earlier
 // action may consume Cover before a later hit arrives.
 function read(c){
  if(Break.on(c))return Break.advice();
  if(c.key==='glass')return Glass.advice(c);
  if(c.key==='frost')return Frost.advice(c);
  if(c.key==='hunt')return Hunts.advice(c);
  if(c.earlyResolved)return '';
  const [first,mate]=c.foes;
  if(c.kind==='cutters'&&first.plan?.pincer&&mate.plan?.followPin){
   const t=first.plan.t;
   if(c.guards[t])return 'Guard set. The opening cut cannot set up a pin.';
   if(coversSlot(c,t))return 'Rowan will block the opening cut and break the pincer.';
  }
  if(c.kind==='sentry'){
   const fist=visibleFoes(c).find(f=>f.plan?.fist&&!f.stunned);
   if(!fist&&!visibleFoes(c).some(f=>f.jammedArm))return 'No fist incoming. Dormant armour halves damage.';
  }
  if(c.kind==='hounds'&&!visibleFoes(c).some(f=>f.plan?.act==='lunge'))return '';
  if(c.kind==='compact'&&mate.hp&&(!mate.plan?.bind||mate.stunned))return 'Bind stopped. Watch the remaining guards.';
  return c.advice
 }
 function respond(c,f,blocked,lines,hurt=0){
  if(c.key==='frost'&&blocked&&f.plan.open)f.openNext=true;
  if(c.key==='hunt')Hunts.respond(c,f,blocked,lines);
  const p=f.plan;
  // What a plan does after it lands: opened by a block, or stronger for being let through.
  if(f.hp>0)p.after?.(c,f,blocked,lines,hurt);
  if(p.feeds&&hurt&&f.hp>0&&f.hp<f.max){
   const n=Math.min(f.max-f.hp,hurt);f.hp+=n;f.show=f.hp;numberAt(f.uid,'+'+n);
   lines.push(cap(f.the)+' feeds and recovers '+n+' HP.')
  }
  if(p.fist&&!blocked&&f.hp>0){f.roused=true;lines.push('Nothing stopped the fist. '+cap(f.the)+' stays awake.')}
  if(p.fist&&blocked&&f.hp>0){
   f.armRound=c.round+1;
   lines.push('The blocked fist jams. Full damage next round.')
  }
  if(p.pincer){
   p.linked=!blocked&&f.hp>0;
   if(blocked){for(const g of visibleFoes(c))g.openNext=true;lines.push('The first cut is blocked. No pin, and the pair lose their footing: +6 per hit next round.')}
  }
 }
 function stoke(c,f,lines){
  const mate=c.foes[f.plan.ally];
  if(!mate.hp||!mate.plan.pack||mate.stunned)return;
  mate.plan.dmg=24;
  mate.plan.chip='Bite 24 → '+c.heroes[mate.plan.t].name;
  lines.push('The second hound’s bite is powered up.')
 }
 function linked(c){
  const [lead,mate]=c.foes;
  if(c.kind==='cutters'&&mate.plan?.followPin){
   if(!mate.hp||!lead.hp||lead.stunned||mate.stunned||!lead.plan?.pincer||lead.plan.linked===false){
    if(mate.hp)mate.plan=cutterStrike(mate,mate.plan.t,c.heroes[mate.plan.t].name);
    if(lead.hp&&lead.plan.pincer)lead.plan=cutterStrike(lead,lead.plan.t,c.heroes[lead.plan.t].name);
    c.advice='Pincer broken. The follow-up cannot pin.'
   }else{
    // Holdfast can be followed by a tag. Preview the blocked result without
    // erasing the linked attack until the opening cut has actually landed.
    const t=mate.plan.t,blocked=!!c.guards[t]||coversSlot(c,t);
    mate.plan.chip=(blocked?'Axe':'Pin')+' → '+c.heroes[t].name;
    mate.plan.danger=!blocked
   }
  }
  if(c.kind==='slag'&&lead.plan?.act==='stoke'&&lead.hp&&(!mate.hp||mate.stunned||!mate.plan.pack)){
   lead.plan=saltWait('Stoke lost','No partner to stoke.');c.advice='The pack is split.'
  }
  if(c.kind==='slag'&&mate.hp&&mate.plan?.pack&&(!lead.hp||lead.stunned||lead.plan.act!=='stoke')){
   mate.plan.pack=false;mate.plan.danger=false;
   mate.plan.chip='Bite 10 → '+c.heroes[mate.plan.t].name;
   c.advice='Stoke stopped. The bite stays at 10.'
  }
  if(c.kind==='gulls'&&!gullsFlocking(c)){
   c.advice='The flock is split. Each dive deals 5 before defence.';
   for(const f of visibleFoes(c))if(f.plan.chip.startsWith('Mob'))f.plan=saltStrike(f.plan.t,5,'Dive → '+c.heroes[f.plan.t].name)
  }
  if(c.kind==='divers'&&c.flare)c.advice='The flare halves your hits and adds 10 to theirs. Put it out: Gust, or Tag the marked hero out.';
  if(c.kind==='divers'&&!c.flare&&!visibleFoes(c).some(f=>f.plan.act==='flare'&&!f.stunned)){
   for(const f of visibleFoes(c))f.plan.chip=f.plan.chip.replace(/^Flare · /,'');
   c.advice='No flare bonus. Guard or Cover the incoming hit.'
  }
  if(lead.plan?.trail&&!c.heroes[lead.plan.t].bleed){
   lead.plan=lostScent(lead);
   c.advice='The wolf has lost the scent. Every hit deals +6 this round.'
  }
 }
 function plan(c){
  const b=c.foes[0],p=b.plan,up=aliveHeroes(c);
  if(!up.length)return;
  const previous=c.previous,last=c.roundHits||new Map();c.roundHits=new Map();
  const score=i=>{
   const id=c.heroes[i].id,hit=last.get(id);
   return (hit?.damage||0)+(hit?.basic&&previous?.get(id)?.basic?15:0)
  };
  c.previous=last;
  const threat=up.slice().sort((x,y)=>score(y)-score(x)||c.heroes[y].atk-c.heroes[x].atk)[0];
  const name=i=>c.heroes[i].name;
  c.advice='';
  adapt(c,up,last,score);
  // A surviving crab spends its claw action sheltering its injured mate.
  if(c.kind==='crabs'){
   const pair=visibleFoes(c),hurt=pair.find(f=>f.hp<f.max&&!f.shell);
   const guard=pair.find(f=>f!==hurt&&f.shell);
   if(hurt&&guard&&!guard.sheltered){
    guard.sheltered=true;guard.shelterRound=c.round;
    guard.plan={act:'shelter',chip:'Shelter → '+hurt.short,ally:hurt.i,windup:true};
    c.advice='Break the guarding shell before the crab restores its ally’s armour.'
   }
  }
  if(c.kind==='divers'){
   const flare=c.foes.find(f=>f.hp&&f.plan.act==='flare');
   const hook=c.foes.find(f=>f.hp&&f!==flare);
   if(flare&&hook){
    flare.plan.t=threat;flare.plan.chip='Flare → '+name(threat);
    hook.plan.t=threat;hook.plan.chip='Hook → '+name(threat);
    hook.plan.dmg=()=>30+(c.heroes[threat].id===c.flare?10:0);
    c.advice='Once lit, the flare dazzles: your hits are halved and theirs gain 10 on the marked hero. Stop it with Gust or Harpoon.'
   }
  }
  if(c.key==='concord'){
   for(const f of visibleFoes(c)){
    if(f.k==='clerk'&&f.plan.bind){
     const free=up.filter(i=>!c.heroes[i].bound).sort((a,b)=>score(b)-score(a));
     const t=free.includes(threat)?threat:free[0]??threat;
     f.plan.t=t;f.plan.danger=true;f.plan.chip='Bind → '+name(t);
     c.advice='The clerk marks an unbound hero. Escorts spread out. Gust stops the stamp.'
    }
    if(f.k==='bellward'&&c.kind==='stairward'&&c.round>1){
     const target=up.find(i=>c.heroes[i].id!==c.lastPursuit&&last.get(c.heroes[i].id)?.basic&&previous?.get(c.heroes[i].id)?.basic);
     if(target!=null){
      f.plan.t=target;f.plan.dmg=f.plan.double?17:28;f.plan.chip=(f.plan.double?'Double pursuit → ':'Pursuit → ')+name(target);f.plan.danger=true;
      c.lastPursuit=c.heroes[target].id;c.advice='Wardens parry and pursue a repeated Attack. Mix in Guard, Skill or Tag.';break
     }
    }
   }
  }
  // The clerk selects first. Escorting wardens split the remaining lanes.
  if(c.kind==='compact'&&c.foes[1].hp>0){
   const assigned=new Set([c.foes[1].plan.t]);
   for(const f of visibleFoes(c).filter(f=>f.k==='bellward')){
    const p=f.plan;
    if(assigned.has(p.t)){
     const t=up.find(i=>!assigned.has(i));
     if(t!=null){p.chip=p.chip.replace(name(p.t),name(t));p.t=t}
    }
    assigned.add(p.t)
   }
  }
  linked(c);
  if(!b.hp||!stages[b.k]||(!c.secondPhase&&b.hp>b.max/2))return;
  if(!c.secondPhase){
   c.secondPhase=stages[b.k];
   BossView.start(c,c.secondPhase[0]);
  }
  c.advice=c.secondPhase[1];
  if(b.k==='sentinel'){
   if(c.coreOpen){b.exposed=true;c.coreOpen=false;c.advice='Core exposed this round. Every hit gains 6.'}
   if(p.act==='strike'){p.t=threat;p.chip='Crush → '+name(threat);p.counter='core'}
  }
  if(b.k==='harrow'&&p.act==='bash'){
   p.t=threat;p.dmg=()=>18+(b.shell?WALL:0);p.danger=true;p.counter='shield';
   p.chip='Bash → '+name(threat);p.text='Harrow rushes '+name(threat)+'. Guard or Cover to open his defence.'
  }
  refresh(c)
 }

 // Parts can break after a plan has been announced. Update the same plan used by the HUD and resolution.
 function refresh(c){
  linked(c);
  if(c.kind==='crabs'){
   if(c.foes.some(f=>f.shelterRound===c.round&&(!f.hp||f.stunned||f.plan?.act!=='shelter')))c.advice='Shelter stopped. The injured crab stays open.';
   for(const f of c.foes)if(!f.shell&&f.plan?.chip?.startsWith('Crush')){f.plan.chip=f.plan.chip.replace('Crush','Claw');f.plan.danger=false}
   const guard=c.foes.find(f=>f.hp&&f.plan?.act==='shelter');
   if(guard&&(!guard.shell||!c.foes[guard.plan.ally].hp)){
    guard.plan=saltWait('Shelter broken','The crabs cannot regroup.');
    c.advice='Shelter broken. The crab loses its action.'
   }
  }
  if(c.kind==='compact'&&!c.foes[1].hp)c.advice='Clerk defeated. All bindings released.';
  if(c.kind==='towerward'&&!c.foes[0].hp)c.advice='West is down. East takes full damage.';
  if(!c.secondPhase)return;
  const f=c.foes[0],p=f.plan;
  if(f.k==='quell'&&p.act==='sweep'){
   p.dmg=c.craneBroken?20:34;p.chip='Sweep '+p.dmg+' → '+p.targets.map(i=>c.heroes[i].name).join(', ')
  }
  if(f.k==='engine'&&p.act==='discharge'&&p.dmg>0){
   const base=c.govBroken?24:54;
   p.dmg=c.vented||!daceUp(c)?base/2:base;
   p.chip='Discharge → all · '+p.dmg
  }
  if(f.k==='bell'&&p.act==='summon'&&c.clapperBroken)p.chip='Weak call · hold stair to stop'
 }
 function block(c,p,lines){
  if(p.counter==='core'){c.coreOpen=true;lines.push('The impact opens the core for next round.')}
  if(p.counter==='shield'){c.foes[0].shell=false;c.weak=Math.max(c.weak,2);lines.push('Harrow reels. The next two hits gain 5.')}
 }
 function shelter(c,f,lines){
  const a=c.foes[f.plan.ally];
  if(f.shell&&a.hp){a.shell=true;lines.push(f.short+' shelters '+a.short+'. Its shell closes.')}
  else lines.push('The crabs cannot regroup.')
 }
 // After a defeat, say what the fight was asking for.
 const lessons={
  milljaw:'It turns to whoever it will charge. Guard with that hero, or let Rowan Cover.',
  patrol:'Guard with the hero it rushes. It buries its horn, and its flank is open.',
  gate:'Block the horn charge with Guard or Cover and it tips over, belly up. Let it through and it stays shelled.',
  hounds:'Mara’s hammer knocks a hound off its lunge, or away from the horse.',
  wolf:'It only opens up when a pounce misses. Guard with the hero it braces for, Cover, or kick the sluice.',
  warden:'Planted for a sweep, it takes half damage. Mara’s skill loosens it, then Ilyan’s Gust throws it over.',
  sentinel:'Planted for a sweep, it takes half damage. Mara’s skill loosens it, then Ilyan’s Gust stops the sweep.',
  roadwolf:'It hunts by blood. Tessa’s Prepare stops the bleeding, or Mend clears it, and the wolf loses the scent.',
  gulls:'While they flock, hits are halved and all three mob one hero. Sweep first, then pick them off.',
  crabs:'A closed shell halves your hits and claws harder. Mara’s skill splits it; stop the other crab sheltering it.',
  eel:'When it dives, everyone Guards. Still water brings it up open. Strike the water and it comes up in a frenzy.',
  cutters:'Every second round they close on one hero. Guard with that hero, or Cover: no pin, and both are open next round.',
  quell:'Each move has an answer. Guard the sweep, Cover or Signal Brine for the hook, and Gust the whistle, or a cutter screens him.',
  lampreys:'Guard with the hero a lamprey is going for. If one latches on, Tag that hero out and it falls off, open.',
  sentry:'Block the waking fist with Guard or Cover. The arm jams, and it takes full damage next round.',
  divers:'The flare halves your hits. Gust or Harpoon stops it being lit; Gust or Tag puts it out.',
  engine:'Pressure always comes before the Discharge. Gust or Harpoon the engine that round, and Tag or drain soaked heroes.',
  stairward:'Bell wardens learn a beat. A second plain Attack in a row is halved and draws a pursuit, so mix in Guard, Skill or Tag.',
  slag:'Hit the hounds while their ribs are dark, or cool them with Brine’s harpoon. Gust or Harpoon stops the Stoke.',
  compact:'Drop the clerk first, or Gust the stamp. Every bound hero loses HP each round until the clerk falls.',
  chimes:'Finish First low, then Second low, and High falls silent. Any other order hurts everyone and heals the rest.',
  towerward:'West halves every hit on East, so drop West first. Guard, Cover or Gust East’s wind-up each round.',
  gatebell:'Low notes set up the High note. Gust the first, Cover the stair on the second, and Guard or Prepare for the High. Hale’s fall softens it.',
  cairn:'Block the charge with Guard or Cover and its collar is open next round. Let it through and it charges again.',
  winch:'Take Answer to hold the rope, or Gust the drag. Mara’s skill breaks the guard’s shield.',
  echoes:'Stop the second cry with Answer, Gust or Harpoon, or drop the first jay. Prepare wards off the ringing.',
  drift:'It goes for whoever attacked last. End the round on the hero who will Guard next, and its antlers catch.',
  weight:'Answer or Gust the hook, then Attack the open axle next round to stop the sweep.',
  surveyor:'The drum keeps the rope tight: break it, or Answer it each time it pulls. Guard the hero he marks.',
  haulage:'The pawl locks the drum, so hits on the winch are halved. Open the pawl first, then Brace the cart in round two.',
  harrow:'Behind the shield wall he takes half and hits harder. Mara’s skill breaks it. So does sidestepping the thrust with Guard.'
 };
 const lesson=c=>lessons[c.road==='wolf'?'roadwolf':c.road||(c.key==='gate'?(c.boss?'sentinel':'warden'):c.kind)]||'';
 return {lesson,record,plan,block,refresh,shelter,respond,stoke,replaceHero,read}
})();

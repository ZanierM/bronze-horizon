// Resolve intentions once at round start. Slot targets stay readable through swaps.
// Damage history follows the hero, so a reserve never inherits another hero's threat.
const Tactics=(()=>{
 const stages={
  sentinel:['Blazing runes','Heavy strikes hunt the strongest hitter. Guard or Cover one to expose the core for the next round.'],
  harrow:['Last stand','Harrow targets high damage and repeated attacks. Block his bash to smash the shield and open his guard.'],
  quell:['Storm chain','The crane powers a 34 damage sweep. Break its gear to cut the sweep to 20.'],
  engine:['Overpressure','Unvented discharge rises to 24. Break the governor to cap it at 14. Gust or Harpoon still works.'],
  bell:['Final toll','Break the clapper to cut reinforcements by one. Hold the stair as well to stop them all.']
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
  if(c.road==='wolf'&&first.plan.act==='lunge'){
   const t=best(h=>h.bleed>0);
   if(t!=null){
    aim(first,t,'Blood trail');
    const p=first.plan;
    p.trail=true;p.danger=true;p.dmg=()=>heroes[t].bleed?14:10;
    p.text='The wolf follows the blood trail towards '+heroes[t].name+'.';
    p.tip='Mend clears bleeding. Guard halves the hit.';
    c.advice='Blood trail adds 4 damage. Mend removes the bonus, but the wolf still lunges.'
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
    c.advice='The ripple marks the next surface strike. Guard now to recharge, then defend that slot.'
   }else if(c.ripple!=null){
    const t=up.includes(c.ripple)?c.ripple:first.plan.t;
    aim(first,t,first.hauledOpen?'Open · Strike':'Surface strike');
    c.advice='The eel surfaces under the ripples. Guard the marked slot or Cover it.';
    c.ripple=null
   }
  }
  if(c.kind==='cutters'&&live.length===2&&live[1].plan.attach==='pinned'){
   const t=hunt(c.lastPin,live[1].plan.t);
   c.lastPin=heroes[t].id;
   aim(first,t,'Pincer');aim(live[1],t,'Pin');
   Object.assign(first.plan,{pincer:true,windup:true,danger:true});
   Object.assign(live[1].plan,{followPin:true,danger:true});
   c.advice='Block the opening cut with Guard or Cover. An interrupt or a knockout also stops the pin.'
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
   c.advice='One latch per hero. Guard blocks a latch. Tag out to break a drain.'
  }
  if(c.kind==='sentry'){
   for(const f of live){
    f.jammedArm=f.armRound===c.round&&!f.awake;
    if(f.jammedArm)f.plan=saltWait('Arm jammed · full hits','');
    if(!f.awake)continue;
    const t=attacker(f);
    if(t!=null)aim(f,t,'Reprisal');
    f.plan.fist=true;
    c.advice=(t!=null?'It remembers who hit it in its sleep. ':'')+'Guard or Cover the fist to deny its armour next round.'
   }
   if(live.some(f=>f.jammedArm))c.advice='Jammed arm. The sleeping sentry takes full damage this round.'
  }
  if(c.kind==='slag'&&live.length===2&&!first.hot){
   const mate=live[1],t=best(h=>h.burn)??mate.plan.t;
   first.plan={act:'stoke',ally:mate.i,chip:'Stoke ally',windup:true,danger:true};
   aim(mate,t,'Pack bite');
   Object.assign(mate.plan,{pack:true,danger:true});
   c.advice=(heroes[t].burn?'The pack tracks a burn. ':'')+'Interrupt Stoke with Gust or Harpoon to cut the bite from 14 to 7.'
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
 function respond(c,f,blocked,lines){
  if(c.key==='frost'&&blocked&&f.plan.open)f.openNext=true;
  if(c.key==='hunt')Hunts.respond(c,f,blocked,lines);
  const p=f.plan;
  if(p.fist&&blocked&&f.hp>0){
   f.armRound=c.round+1;
   lines.push('The blocked fist jams. Full damage next round.')
  }
  if(p.pincer){
   p.linked=!blocked&&f.hp>0;
   if(blocked)lines.push('The first cut is blocked. No pin.')
  }
 }
 function stoke(c,f,lines){
  const mate=c.foes[f.plan.ally];
  if(!mate.hp||!mate.plan.pack||mate.stunned)return;
  mate.plan.dmg=14;
  mate.plan.chip='Bite 14 → '+c.heroes[mate.plan.t].name;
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
   mate.plan.chip='Bite 7 → '+c.heroes[mate.plan.t].name;
   c.advice='Stoke stopped. The bite stays at 7.'
  }
  if(c.kind==='gulls'&&!gullsFlocking(c)){
   c.advice='The flock is split. Each dive deals 5 before defence.';
   for(const f of visibleFoes(c))if(f.plan.chip.startsWith('Mob'))f.plan=saltStrike(f.plan.t,5,'Dive → '+c.heroes[f.plan.t].name)
  }
  if(c.kind==='divers'&&c.flare)c.advice='Tag the marked hero out or use Gust to remove the +8 flare bonus.';
  if(c.kind==='divers'&&!c.flare&&!visibleFoes(c).some(f=>f.plan.act==='flare'&&!f.stunned)){
   for(const f of visibleFoes(c))f.plan.chip=f.plan.chip.replace(/^Flare · /,'');
   c.advice='No flare bonus. Guard or Cover the incoming hit.'
  }
  if(lead.plan?.trail&&!c.heroes[lead.plan.t].bleed){
   lead.plan.chip='Lunge → '+c.heroes[lead.plan.t].name;
   c.advice='Blood trail cleared. The lunge is back to 10 damage.'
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
    hook.plan.dmg=()=>17+(c.heroes[threat].id===c.flare?8:0);
    c.advice='The hook follows the flare. Gust stops the +8 bonus. Guard or Cover the marked slot.'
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
      f.plan.t=target;f.plan.dmg=f.plan.double?11:16;f.plan.chip=(f.plan.double?'Double pursuit → ':'Pursuit → ')+name(target);f.plan.danger=true;
      c.lastPursuit=c.heroes[target].id;c.advice='Wardens pursue repeated basic attacks. Vary actions or guard the named hero.';break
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
   p.t=threat;p.dmg=16;p.danger=true;p.counter='shield';
   p.chip='Bash → '+name(threat);p.text='Harrow rushes '+name(threat)+'. Guard or Cover to open his defence.'
  }
  refresh(c)
 }

 // Parts can break after a plan has been announced. Update the same plan used by the HUD and resolution.
 function refresh(c){
  linked(c);
  if(c.kind==='crabs'){
   if(c.foes.some(f=>f.shelterRound===c.round&&(!f.hp||f.stunned||f.plan?.act!=='shelter')))c.advice='Shelter stopped. The injured crab stays open.';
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
   const base=c.govBroken?14:24;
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
 return {record,plan,block,refresh,shelter,respond,stoke,replaceHero,read}
})();

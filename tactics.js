// Resolve intentions once at round start. Slot targets stay readable through swaps.
// Damage history follows the hero, so a reserve never inherits another hero's threat.
const Tactics=(()=>{
 const stages={
  sentinel:['Blazing runes','Heavy strikes hunt the strongest hitter. Guard or Cover one to expose the core for the next sweep.'],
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
  // A surviving crab spends its claw action sheltering its injured mate.
  if(c.kind==='crabs'){
   const pair=visibleFoes(c),hurt=pair.find(f=>f.hp<f.max&&!f.shell);
   const guard=pair.find(f=>f!==hurt&&f.shell);
   if(hurt&&guard&&!guard.sheltered){
    guard.sheltered=true;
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
    c.advice='The hook follows the flare. Gust cancels the bonus. Guard or Cover the marked slot.'
   }
  }
  if(c.key==='concord'){
   for(const f of visibleFoes(c)){
    if(f.k==='clerk'&&f.plan.bind){
     const free=up.filter(i=>!c.heroes[i].bound);
     const t=free.includes(threat)?threat:free[0]??threat;
     f.plan.t=t;f.plan.chip='Bind → '+name(t);
     c.advice='The clerk targets unbound fighters. Gust interrupts the stamp.'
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
  if(c.kind==='crabs'){
   const guard=c.foes.find(f=>f.hp&&f.plan?.act==='shelter');
   if(guard&&(!guard.shell||!c.foes[guard.plan.ally].hp)){
    guard.plan=saltWait('Shelter broken','The crabs cannot regroup.');
    c.advice='Shelter broken. The crab loses its action.'
   }
  }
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
 return {record,plan,block,refresh,shelter}
})();

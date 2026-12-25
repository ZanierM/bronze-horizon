// Hunt order also defines permanent equipment indices. Append new rows only.
const Hunts=(()=>{
 const regions=['Old roads','Saltmere','Station','Concord'];
 const list=[
  ['tusk','Barleytusk','wild',108,'lane','v.milljaw','Beat Milljaw',2,
   'A trail of bronze husks runs from the split grain sacks to the hedgerow.',
   'Guard or Cover the rush to expose its flank next round.',
   'Harvest knot',5,0,'First hit +4','pin'],
  ['zephyr','The Last Vane','steel',237,'gateCourt','bossWon','Defeat the Sentinel',3,
   'Each dawn the empty armour turns to face the wind. Today it faces east.',
   'Gust stops the dive. Below half HP, block the return cut to open its guard.',
   'Vane feather',0,1,'+4 against wind-ups','lens','Crosswind'],
  ['keel','Captain Keel','steel',251,'saltHarbour','saltmere.gulls','Clear the saltgulls',5,
   'Keel still collects a crossing fee at the wreck of his own ship.',
   'Block the boarding cut to deny his broadside. Prepare against bleeding.',
   'Privateer’s coin',-4,1,'+3 against wounded foes','knife'],
  ['haven','Walking Light','wild',409,'saltFlats','saltmere.quell','Defeat Quell',5,
   'The light that went missing from the point has walked back in on six legs.',
   'Break the shell with Mara. Interrupt the flare before the light calls a flood.',
   'Beacon glass',8,0,'Take 1 less damage per hit','haven','Spring tide'],
  ['socket','Old Socket','steel',316,'drown-vaults-low','drowned.lampreys','Clear the lampreys',6,
   'Someone sealed the repair crew below the tide line. One wrench is still turning.',
   'Interrupt repairs with Gust or Harpoon. He carries two spare plates.',
   'Ratchet pin',6,0,'The first Guard while hurt heals 4 HP','ratchet'],
  ['jaw','Lockjaw','forge',485,'drown-pipes-low','drowned.engine','Stop the Tide Engine',7,
   'The lock keeper built a mouth wide enough to swallow a stolen skiff.',
   'Tag the marked hero out to make the jaws miss, or Guard to jam them. The tail strikes harder below half.',
   'Sluice tooth',2,1,'+4 at half HP or less','bell','Undertow'],
  ['foil','Scarlet Foil','steel',374,'cFoundry','concord.wardens','Clear the Water Gate',7,
   'A scarlet ribbon marks every duel she has won on the foundry steps.',
   'She reads basic attacks. Use skills or defend during her parry to leave her open.',
   'Silk tassel',-3,1,'Damaging skills +3','foil'],
  ['canticle','Ninth Canticle','forge',575,'city-arena','concord.hale','Defeat Hale',8,
   'Eight bells were cast for the tower. The ninth climbed out of its mould.',
   'Land two direct skills to silence the toll. Below half, break the new shell before the final peal.',
   'Quiet chime',7,0,'+5 against exposed foes','canticle','Final peal']
 ].map(([id,name,aff,hp,bg,flag,lock,lv,lore,note,relic,life,power,effect,trait,phase],i)=>{
  const key='hunt-'+id;
  FRAMESETS[key]={n:3,top:0};FRAME_OF[key]=key;
  for(let j=0;j<3;j++)art[key+'-'+j]='assets/hunts/'+id+'-'+j+'.png';
  art[key]=art[key+'-0'];FOE_POSE[key]=p=>p.danger||p.windup?1:0;
  return {i,id,name,aff,hp,bg,flag,lock,lv,lore,note,relic,life,power,effect,trait,phase,key,award:'hunt/'+id,xp:phase?40:20}
 });
 const find=o=>list.find(x=>x.id===o.kind);
 const done=x=>state.xpGot.includes(x.award);
 const locked=x=>done(x)?'':x.phase&&!done(list[x.i-1])?'Beat '+list[x.i-1].name:
  x.flag.split('.').reduce((v,k)=>v?.[k],state)?'':x.lock;
 const background=x=>areas[x.bg]?.art||x.bg;
 const relics=list.map(x=>[2,x.relic,0,x.life,x.power,x.award,'Hunts · '+x.name,{grade:'Relic',trait:x.trait,effect:x.effect,huntIcon:'seal'+x.i}]);
 const entries=list.map(x=>[x.id,x.name,x.key,x.aff,x.note,x.award]);
 function open(){
  const box=document.createElement('dialog');
  box.className='hunt-board';box.setAttribute('aria-label','Hunt board');
  box.innerHTML='<header><b>Hunts · '+list.filter(done).length+' / 8</b><button>Close</button></header><nav></nav><section><aside></aside><article></article></section><footer><span></span><button></button></footer>';
  const q=s=>box.querySelector(s);
  q('header button').onclick=()=>box.close();
  box.onkeydown=e=>e.stopPropagation();box.onclose=()=>box.remove();
  function select(x){
   const region=x.i>>1,lock=locked(x),won=done(x);
   q('nav').replaceChildren();q('aside').replaceChildren();
   function choice(parent,label,selected,to){
    const b=document.createElement('button');b.innerHTML=label;
    b.setAttribute('aria-pressed',selected);b.onclick=()=>{select(to);q(parent+' [aria-pressed=true]').focus({preventScroll:true})};q(parent).append(b)
   }
   regions.forEach((name,i)=>choice('nav',name,i===region,list[2*i+Number(done(list[2*i]))]));
   for(const y of list.slice(region*2,region*2+2)){
    choice('aside','<img alt="" src="'+art[y.key]+'"><span><small>'+(y.phase?'Miniboss':'Elite')+' · '+(done(y)?'Won':locked(y)?'Locked':'Open')+'</small>'+y.name+'</span>',y===x,y)
   }
   q('article').innerHTML='<div class="hunt-scene"><img alt="'+x.name+'" src="'+art[x.key]+'"></div><div><small>Lv '+x.lv+' · '+affName(x.aff)+' · '+x.hp+' HP</small><h3>'+x.name+'</h3><p>'+x.lore+'</p><p>'+x.note+'</p><strong>'+x.relic+'</strong> · '+x.effect+'</div>';
   q('article').scrollTop=0;q('.hunt-scene').style.backgroundImage='url("'+art[background(x)]+'")';
   q('footer span').textContent=lock||(won?'Cleared · No repeat rewards':'First win · '+xpNote(x.xp)+'2 marks · Relic');
   const go=q('footer button');go.disabled=!!lock;go.textContent=lock?'Locked':won?'Rematch':'Hunt';
   go.onclick=()=>{if(!locked(x)){box.close();startBattle('hunt',{kind:x.id,area:field.area})}}
  }
  select(list.find(x=>!done(x)&&!locked(x))||list.find(x=>!done(x))||list[0]);
  document.body.append(box);box.showModal()
 }
 function plans(c){
  const f=c.foes[0],x=find(c),up=aliveHeroes(c),r=c.round-1;
  if(x.phase&&!c.enraged&&f.hp<=f.max/2){
   c.enraged=true;
   if(c.kind==='canticle')f.shell=true;
   BossView.start(c,x.phase)
  }
  const hard=c.enraged,damage=i=>c.roundHits?.get(c.heroes[i].id)?.damage||0;
  const target=up[r%up.length],leader=up.slice().sort((a,b)=>damage(b)-damage(a))[0];
  const hit=(i,n,name,extra={})=>saltStrike(i,n,name+' '+n+' → '+c.heroes[i].name,extra);
  const all=(n,name,extra={})=>({act:'sweep',targets:up,dmg:n,chip:name+' '+n+' → all',danger:true,...extra});
  const heavy={danger:true,openOnBlock:true};
  f.exposed=!!c.openNext;c.openNext=false;
  switch(c.kind){
   case 'tusk':
    f.plan=r%2?hit(target,11,'Gore'):hit(leader,24,'Rush',heavy);break;
   case 'zephyr':
    f.plan=r%2?hit(leader,hard?36:25,'Return cut',heavy):
     hard?all(17,'Wing storm'):hit(target,32,'Dive',{danger:true,windup:true});break;
   case 'keel':
    f.plan=r%3===0?hit(leader,24,'Board',{danger:true,board:true}):r%3===1?
     c.loaded?all(21,'Broadside'):all(7,'Scattershot'):
     hit(target,16,'Bleed',{bleed:true});c.loaded=false;break;
   case 'haven':
    if(r%3===0){
     if(r&&hard)f.shell=true;
     f.plan={act:'beacon',chip:'Flare → flood next',windup:true,danger:true}
    }else if(r%3===1){
     f.plan=c.lit?all(hard?30:23,'Flood'):saltWait('Low tide','The dark beacon draws no tide.');
     if(!c.lit){f.exposed=true;if(hard)f.plan=all(12,'Backwash')}
     c.lit=false
    }else f.plan=hit(leader,hard?42:27,'Pincer',heavy);
    break;
   case 'socket':
    if(r%3===1&&c.plates&&f.hp<f.max){
     c.plates--;f.plan={act:'patch',chip:'Repair +42 · Shell',danger:true,windup:true}
    }else f.plan=r%3===2?all(14,'Steam'):hit(leader,29,'Wrench',heavy);
    break;
   case 'jaw':
    if(r%3===0){c.marked=c.heroes[leader].id;f.plan=hit(leader,15,'Mark')}
    else if(r%3===1){
     const i=up.find(i=>c.heroes[i].id===c.marked);
     f.plan=i==null?saltWait('Lost scent','The jaws snap shut on air.'):hit(i,hard?54:42,'Clamp',{...heavy,clamp:true});
     if(i==null)f.exposed=true
    }else f.plan=all(hard?23:14,'Tail');
    break;
   case 'foil':
    f.plan=r%2?(r%4===3?all(16,'Red arc'):hit(leader,32,'Lunge',heavy)):saltWait('Parry · avoid Attack','The blade finds no opening.');
    if(!(r%2))f.plan.parry=true;
    break;
   case 'canticle':
    f.plan=r%3===0?all(hard?32:24,'Toll',{notes:2,ring:true}):r%3===1?
     hit(leader,hard?48:36,'Hammer',heavy):all(hard?19:13,'Echo');break
  }
 }
 function afterHit(c,h,cmd,f,lines){
  const p=f.plan;
  if(cmd==='attack'&&p.parry){
   f.plan=saltStrike(c.actor,42,'Riposte 42 → '+h.name,{danger:true});
   lines.push('Foil turns the blade on '+h.name+'.')
  }
  if(cmd!=='skill')return;
  if(p.notes){
   if(--p.notes){p.chip='Toll '+p.dmg+' · 1 skill left';return}
   f.exposed=true;lines.push('The bell falls silent. +6 per hit.')
  }else if(!(h.id==='ilyan'&&p.windup))return;
  interrupt(f);f.plan.chip=p.ring?'Silenced':'Gust · stopped';
  if(!p.ring)lines.push('The wind-up stops.')
 }
 function respond(c,f,blocked,lines){
  if(f.plan.board)c.loaded=!blocked;
  if(blocked&&f.plan.openOnBlock){
   c.openNext=true;lines.push('Off balance. +6 per hit next round.')
  }
 }
 function advice(c){
  const f=c.foes[0],p=f.plan;
  if(p.notes)return p.notes+' direct skill'+(p.notes===1?'':'s')+' to silence. Prepare wards off ringing.';
  if(p.parry)return 'Avoid basic attacks. Foil will be exposed next round.';
  if(p.clamp)return 'Tag the target out to dodge, or Guard for an opening.';
  if(p.openOnBlock)return 'Guard or Cover for +6 per hit next round.';
  if(p.windup)return c.kind==='zephyr'?'Gust cancels Dive.':'Interrupt with Gust or Harpoon.';
  if(f.exposed)return 'Exposed · +6 per hit this round.';
  if(p.act==='none')return p.chip;
  if(p.act==='strike'&&c.kind==='jaw')return 'Tag the marked hero out to dodge the next Clamp.';
  if(p.bleed)return 'Prepare prevents bleeding.';
  if(p.act==='sweep'&&p.ring)return 'Prepare wards off ringing.';
  return p.board?'Guard or Cover to stop Broadside.':'Guard halves damage.'
 }
 FIGHTS.hunt={
  techs:true,chooseOrder:()=>true,
  party:o=>o.kind==='tusk'?['rowan','mara']:o.kind==='zephyr'?['rowan','mara','ilyan']:saltParty(),
  bench:o=>find(o).i<2?[]:saltBench(),
  assets:o=>[background(find(o)),...[0,1,2].map(i=>find(o).key+'-'+i)],
  setup(c,o){c.home=o.area;c.boss=!!find(c).phase;c.plates=2},
  bg:o=>background(find(o)),label:o=>regions[find(o).i>>1]+' · Hunt',
  classes:o=>['salt-battle','arena-grounded','hunt-battle','hunt-'+o.kind],heroClass:'salt-hero',
  foeTags:c=>c.enraged?'<em class="tag foe">II · '+find(c).phase+'</em>':'',
  heroAt:i=>[[11,22,33,44][i],24,29],
  foes(o){const x=find(o);return [{k:x.id,uid:'hunt',name:x.name,aff:x.aff,hp:x.hp,art:x.key,anchored:true,x:74,bottom:25,h:34,shell:x.id==='haven'}]},
  plans,afterHit,tip:c=>find(c).note,intent:c=>c.foes[0].plan.chip,
  foeStrike:(c,f,t,p,apply)=>framed(f.uid,contact=>strike(f.uid,t,p.targets?'sweep':'smash',()=>{contact();apply?.()})),
  onTag(c,a,out,inn,lines){
   const f=c.foes[0];
   if(f.plan.clamp&&out.id===c.marked){f.plan=saltWait('Lost scent');f.exposed=true;lines.push('Lockjaw misses. +6 per hit.')}
  },
  foeTurn(c,f,lines){
   const p=f.plan;
   if(p.parry){c.openNext=true;Break.note(c,f,null,lines)}
   if(p.act==='beacon'){c.lit=true;lines.push('The beacon burns bright over the flats.')}
   else if(p.act==='patch'){
    const hp=Math.min(42,f.max-f.hp);f.hp+=hp;f.show=f.hp;f.shell=true;
    lines.push('A spare plate restores '+hp+' HP and shields Socket.');numberAt(f.uid,'+'+hp,'Repair')
   }else return false;
   spark(f.uid,'#ffe189','ward');battleStats(c);return true
  },
  retry:c=>startBattle('hunt',{kind:c.kind,area:c.home,retry:true}),
  stepBack:c=>openField(c.home,null,'Hunt withdrawn. Return through the party menu.'),
  async victory(c){
   const x=find(c),repeat=done(x);
   await victoryCard(x.name+' defeated',[[x.award,x.xp,x.relic]],['good',repeat?'Rematch won · Already claimed':'Accessory unlocked · '+x.effect]);
   openField(c.home,null,repeat?'Rematch won.':x.relic+' unlocked in Equipment · Accessories.')
  }
 };
 return {open,entries,relics,advice,respond}
})();

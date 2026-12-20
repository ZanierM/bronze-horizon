// Mastery is independent of skill points. A missing build is neutral, including on pre-17 saves.
const Mastery=(()=>{
 const paths={
  rowan:[['Rampart','Maximum HP','hp',9,13],['Duelist','Cover counter damage','riposte',4,6]],
  mara:[['Siegebreaker','Damage against shells and Forge foes','siege',4,6],['Finisher','Damage against foes at half HP or less','finish',3,5]],
  ilyan:[['Stormcaller','Damage against winding-up foes','storm',5,8],['Skirmisher','Basic Attack damage','basic',2,3]],
  tessa:[['Physician','Mend healing per recipient','mend',3,5],['Herbalist','Prepare heals each standing ally','herbs',3,4]],
  brine:[['Harpooner','Skill damage','skill',3,5],['Breaker','Damage against exposed or winding-up foes','break',4,6]],
  pell:[['Provisioner','HP restored to each standing ally by Skill','food',3,4],['Vanguard','Damage against foes above half HP','fresh',3,4]],
  wenna:[['Captain','Extra damage per ally’s next hit after Rally or Strike Call','rally',2,3],['Cutthroat','Damage against cracked, exposed or wounded foes','cut',4,6]]
 };
 const tiers=[
  [5,['Hardy','Maximum HP','hp',6,8],['First blood','First damaging hit per fight','first',5,7]],
  [6,['Second breath','First Guard while hurt heals','guard',6,9],['Defiance','At half HP or less','low',3,4]],
  [10,['Steady hand','Basic Attack damage','basic',1,2],['Follow through','Hit after an ally this round','follow',2,3]]
 ];
 const milestones={3:'Specialisations',5:'First talent',6:'Second talent',7:'Ultimates and trials',9:'Stronger specialisation',10:'Third talent',11:'Stronger talents',12:'Greater ultimates'};
 const trials=[
  ['sentinel','Sentinel',()=>state.bossWon],['harrow','Captain Harrow',()=>state.harrowWon],
  ['saltmere:quell','Quell',()=>state.saltmere?.quell],['drowned:engine','Tide Engine',()=>state.drowned?.engine],
  ['concord:hale','Gate Bell',()=>state.concord?.hale]
 ];
 const paid=id=>state.xpGot.includes('mastery/'+id);
 const won=([id,,flag])=>state.xpGot.includes(id)||flag();
 const available=t=>level()>=7&&won(t)&&!paid(t[0]);
 const setOf=id=>state.mastery?.[id]?.active===1?1:0;
 const choices=id=>setOf(id)?state.mastery[id].alternate:state.mastery?.[id];
 const choice=(id,k)=>choices(id)?.[k];
 const path=id=>level()>=3?paths[id]?.[choice(id,0)]:null;
 const power=(node,isPath)=>node[level()>=(isPath?9:11)?4:3];
 function stat(id,key){
  const p=path(id);if(!p)return 0;
  let value=p[2]===key?power(p,true):0;
  tiers.forEach(([lv,...pair],i)=>{
   const node=pair[choice(id,i+1)];
   if(level()>=lv&&node?.[2]===key)value+=power(node,false)
  });
  return value
 }
 const ready=id=>level()>=3&&(!path(id)||tiers.some(([lv],i)=>level()>=lv&&choice(id,i+1)==null));
 function damage(c,h,cmd,f,bonus){
  const exposed=f.exposed||f.openWound;
  const flags={basic:cmd==='attack',skill:cmd==='skill',first:!h.firstHit,low:h.hp*2<=h.max,
   follow:[...c.roundHits||[]].some(([id,hit])=>id!==h.id&&hit.targets?.has(f)),
   siege:f.shell||f.aff==='forge',finish:f.hp*2<=f.max,storm:f.plan?.windup,
   break:exposed||f.plan?.windup,fresh:f.hp*2>f.max,cut:exposed||f.crack||f.hp<f.max};
  let add=h.burst||0;
  if(add)bonus.push('Ultimate +'+add);
  for(const k in flags)if(flags[k]){
   const n=stat(h.id,k);if(n){add+=n;bonus.push((path(h.id)?.[2]===k?path(h.id)[0]:'Talent')+' +'+n)}
  }
  return add
 }
 function heal(c,ids,n){
  for(const i of ids){
   const h=c.heroes[i],amount=Math.min(n,h.max-h.hp);
   if(h.hp&&amount){h.hp+=amount;numberAt(i,'+'+amount)}
  }
 }
 function support(c,h,cmd,lines){
  if(cmd==='guard'&&!h.breath&&h.hp<h.max&&stat(h.id,'guard')){
   h.breath=true;heal(c,[c.actor],stat(h.id,'guard'));lines.push('Second breath restores HP.')
  }
  const n=cmd==='prepare'?stat(h.id,'herbs'):cmd==='skill'?stat(h.id,'food'):0;
  if(n){heal(c,aliveHeroes(c),n);lines.push(path(h.id)[0]+' restores up to '+n+' HP to each ally.')}
 }
 // Ultimates share one use per battle. They are orders so cooldowns, targeting and turn order stay intact.
 function ultimate(c,previewId){
  const id=previewId||c.heroes[c.actor].id,up=c?aliveHeroes(c):[],high=level()>=12;
  const scale=(a,b)=>high?b:a;
  const buff=(who,n)=>who.forEach(i=>c.heroes[i].burst=n);
  const wounded=up.some(i=>c.heroes[i].hp<c.heroes[i].max);
  const next=' next damaging Attack or Skill';
  const [name,text,useful,run]={
   rowan:['Holdfast','All guard this round. Rowan’s'+next+' +'+scale(6,10)+'.',true,()=>{up.forEach(i=>c.guards[i]=true);buff([c.actor],scale(6,10))}],
   mara:['Sunforge','Mara’s'+next+' +'+scale(20,26)+' before armour.',true,()=>buff([c.actor],scale(20,26))],
   ilyan:['Fair wind','Clear active cooldowns. All gain +'+scale(2,3)+' on next hit.',true,()=>{up.forEach(i=>c.cd[i]=0);buff(up,scale(2,3))}],
   tessa:['Daybreak','Heal standing allies '+scale(14,18)+' HP. Cure bleed and ringing.',wounded||up.some(i=>c.heroes[i].bleed||c.heroes[i].ring),()=>{heal(c,up,scale(14,18));up.forEach(i=>{c.heroes[i].bleed=0;c.heroes[i].ring=0})}],
   brine:['Undertow','Daze foes for one standard hit. Brine’s'+next+' +'+scale(10,14)+'.',true,()=>{visibleFoes(c).forEach(f=>f.dazed=Math.max(1,f.dazed||0));buff([c.actor],scale(10,14))}],
   pell:['Safe passage','Heal each standing ally '+scale(7,10)+' HP and halve their next standard hit.',true,()=>{heal(c,up,scale(7,10));up.forEach(i=>c.heroes[i].cartShield=true)}],
   wenna:['High tide','Every standing ally gains +'+scale(5,7)+' on their'+next+'.',true,()=>buff(up,scale(5,7))]
  }[id];
  const reason=c?.ultimate?'Spent':!path(id)?'Pick path':!useful?'Full HP':'';
  return [7,name,text,!reason,()=>{c.ultimate=id;run();spark(c.actor,'#ffe294','ward');sfx('ward')},reason]
 }
 function open(id,returnTo){
  if(mode!=='skills'||document.querySelector('.master-book'))return;
  const box=document.createElement('dialog');box.className='master-book';box.setAttribute('aria-label','Hero mastery');
  const hero=HEROES[id];
  let page=0,notice='';
  const slot=()=>((state.mastery??={})[id]??={});
  const close=()=>{box.close();box.remove();returnTo()};
  box.oncancel=e=>{e.preventDefault();close()};
  function render(focus){
   const L=level(),next=LEVELS[L],p=path(id),trialCount=trials.filter(available).length;
   const ult=ultimate(null,id);
   const card=(node,k,i)=>{
    const picked=choice(id,k)===i,lv=k?tiers[k-1][0]:3;
    const locked=L<lv||k&&!p;
    return '<button data-slot="'+k+'" data-opt="'+i+'" aria-pressed="'+picked+'" '+(locked?'disabled':'')+'><b>'+node[0]+'</b><span>'+node[1]+' <strong>+'+power(node,!k)+'</strong></span><small>'+(picked?'✓ Equipped':L<lv?'Level '+lv:locked?'Pick a path':'Equip')+'</small></button>'
   };
   let body='';
   if(page===0){
    body='<p>Each set saves one path and its talents. '+(L<9?'Improves at level 9.':'Level 9 bonus active.')+'</p><div class="m-pair">'+paths[id].map((a,i)=>card(a,0,i)).join('')+'</div>'+
    '<div class="m-ultimate"><small>Ultimate · '+(L<7?'Level 7':L>=12?'Greater · 2 Focus':'2 Focus')+'</small><b>'+ult[1]+'</b> '+ult[2]+'<span>Use from Focus on '+hero.name+'’s turn with a path equipped. One ultimate per party per fight.</span></div>'
   }else if(page===1){
    body='<p>'+(p?'Choose one talent per row. '+(L<11?'All improve at level 11.':'Level 11 bonus active.'):'Equip a path first to use talents.')+'</p>'+tiers.map(([lv,...pair],j)=>'<div class="m-pair">'+pair.map((a,i)=>card(a,j+1,i)).join('')+'</div>').join('')
   }else{
    body='<p role="status">'+(notice||'Level 7 · Each boss victory grants 250 XP and 2 marks once. Past victories count.')+'</p>'+trials.map((t,i)=>'<button class="m-trial" data-trial="'+i+'" '+(!available(t)?'disabled':'')+'><b>'+t[1]+'</b><strong>'+(paid(t[0])?'✓ Claimed':!won(t)?'Defeat boss':L<7?'Level 7':'Claim +250 XP')+'</strong></button>').join('')
   }
   box.innerHTML='<header><img alt="" src="'+art[hero.face]+'"><div><b>'+hero.name+' · '+(p?.[0]||'Mastery')+'</b><span>Level '+L+' · '+state.xp+(next?' / '+next+' XP':' XP · Max')+'</span></div>'+[0,1].map(i=>'<button class="m-set" data-set="'+i+'" aria-label="Build '+(i+1)+'" aria-pressed="'+(setOf(id)===i)+'">Set '+(i+1)+'</button>').join('')+'<button class="m-close">Back</button></header>'+
    '<nav>'+['Paths','Talents','Trials'+(trialCount?' · '+trialCount:'')].map((t,i)=>'<button data-tab="'+i+'" aria-pressed="'+(page===i)+'">'+t+'</button>').join('')+'</nav><div class="m-body">'+body+'</div>';
   box.querySelector('.m-close').onclick=close;
   box.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.set;if(setOf(id)===i)return;
    const data=slot();
    if(!data.alternate)data.alternate=Object.fromEntries([0,1,2,3].filter(k=>data[k]!=null).map(k=>[k,data[k]]));
    data.active=i;save();sfx('select');render('[data-set="'+i+'"]')
   });
   box.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{page=+b.dataset.tab;render('[data-tab="'+page+'"]')});
   box.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{
    const k=+b.dataset.slot,i=+b.dataset.opt;
    if(choice(id,k)===i)return;
    slot();choices(id)[k]=i;save();sfx('select');render('[data-slot="'+k+'"][data-opt="'+i+'"]')
   });
   box.querySelectorAll('[data-trial]').forEach(b=>b.onclick=()=>{
    const t=trials[+b.dataset.trial];if(!available(t))return;
    const before=level();
    if(award('mastery/'+t[0],250,t[1],false)){notice=t[1]+' · +250 XP · +2 marks · 1 Flax · 1 Star glass'+(level()>before?' · '+(milestones[level()]||'Resolve'):'');sfx('reward');render('[data-tab="2"]')}
   });
   const target=box.querySelector(focus||'.m-close');
   if(focus?.includes('data-tab'))box.scrollTop=0;
   target.focus({preventScroll:true})
  }
  render();document.body.append(box);box.showModal()
 }
 return {open,stat,damage,support,ultimate,ready,path,milestones,pending:()=>trials.some(available)}
})();

// Shared by all encounters. Only the battle owns charges, combo history and orders.
const Focus=(()=>{
 // What each order does is fixed; levels add orders (skills.js, GIFTS), and level 11 makes room for a third charge.
 const DRIVE=8,RALLY=6,COST=2;
 const drive=()=>DRIVE,cap=()=>level()>=11?3:2;
 function start(c){c.focus={points:level()>=9?1:0,spent:0,armed:false,round:0}}
 function earn(c){const m=c.focus;if(m.points>=cap())return false;m.points++;return true}
 function gain(c,key,lines){
  const m=c.focus;
  if(m[key]===c.round||!earn(c))return;
  m[key]=c.round;
  lines.push((key==='block'?'Block':'Link')+' · Focus '+m.points+'/'+cap()+'.');
 }
 function links(c,h,f,cmd){
  const m=c.focus;
  if(m.points>=cap()||m.link===c.round||m.round!==c.round)return false;
  for(const [id,skill] of m.hits.get(f)||[])if(id!==h.id&&(skill||cmd==='skill'))return true;
  return false
 }
 function hit(c,h,f,cmd,result,lines){
  if(!result.dmg||result.shatter)return;
  const m=c.focus;
  if(cmd==='attack')m.armed=false;
  if(m.round!==c.round){m.round=c.round;m.hits=new Map()}
  if(!m.hits.has(f))m.hits.set(f,new Map());
  const hits=m.hits.get(f);
  const partner=[...hits].find(([id,skill])=>id!==h.id&&(skill||cmd==='skill'));
  if(partner&&m.pairRound!==c.round){
   m.pair=[partner[0],h.id];m.pairRound=c.round;
   gain(c,'link',lines);
   if(m.points>=COST)lines.push('Tandem ready in Focus.');
  }
  hits.set(h.id,cmd==='skill'||hits.get(h.id));
 }
 const active=c=>c===combat&&mode==='encounter'&&!busy&&c.step==='cmd'&&c.heroes[c.actor]?.hp>0;
 function tandem(c){
  const m=c?.focus;
  if(!m?.pair||m.pairRound<c.round-1||m.used===c.round||m.points<COST)return [];
  const duo=m.pair.map(id=>c.heroes.find(h=>h.id===id));
  if(!duo.every(h=>h?.hp&&!h.tandem))return [];
  const bonded=Object.keys(Hearth.sites).some(a=>state.friendships?.[a]===true&&Hearth.project(a,state).pair.every(n=>m.pair.includes(n.toLowerCase())));
  const power=bonded?10:8;
  return [[1,'Tandem',duo.map(h=>h.name).join(' & ')+' · +'+power+' each on their next hit'+(bonded?' · Bonded':''),true,()=>{
   for(const h of duo){h.tandem=power;spark(c.heroes.indexOf(h),'#ffe498','ward')}
   m.pair=null
  }]]
 }
 function orders(c){
  const m=c?.focus,injured=c?.heroes.filter(h=>h.hp&&h.hp<h.max)||[];
  return [
   [1,'Drive','Next damaging Attack gains +'+drive()+' before armour and affinity.',!m?.armed,()=>m.armed=true],
   [3,'Rally','Restore up to '+RALLY+' HP to each standing active hero.',injured.length,()=>{for(const h of injured){
    const n=Math.min(RALLY,h.max-h.hp);h.hp+=n;numberAt(c.heroes.indexOf(h),'+'+n)
   }}],
   [5,'Regroup','Reduce each active hero’s skill cooldown by one turn.',c?.cd.some((d,i)=>d>0&&c.heroes[i].hp),()=>c.heroes.forEach((h,i)=>{if(h.hp&&c.cd[i])c.cd[i]--})]
  ].concat(c&&level()>=7?[Skills.ultimate(c)]:[],tandem(c))
 }
 function spend(c,i){
  if(!active(c)||c.focus.points<COST||c.focus.used===c.round)return false;
  const item=orders(c)[i];if(!item)return false;
  const [lv,name,,ok,apply]=item;
  if(level()<lv||!ok)return false;
  apply();Tactics.refresh(c);c.focus.points-=COST;c.focus.used=c.round;c.focus.spent++;c.focus.last=name;sfx('select');renderBattle();return true
 }
 function book(c){
  if(c&&!active(c)||document.querySelector('.focus-book'))return;
  const m=c?.focus,L=level(),box=document.createElement('dialog');
  box.className='focus-book';box.setAttribute('aria-label','Company Focus');
  const ready=m&&m.points>=COST&&m.used!==c.round;
  if(c&&L>=7)box.classList.add('ultimate-book');
  // The next level that adds something to Focus.
  const at=Object.keys(GIFTS).map(Number).find(n=>n>L);
  const next=c&&L>=7?(c.ultimate?'Ultimate used by '+HEROES[c.ultimate].name:'One ultimate per fight · '+c.heroes[c.actor].name+'’s turn'):at?'Level '+at+' · '+GIFTS[at].join(' · '):'Every order learned.';
  box.innerHTML='<header><strong>Company Focus</strong><b>'+(m?m.points+' / '+cap():'Level '+L)+'</b><button autofocus>Close</button></header>'+
   '<p><b>Link</b> Hit one foe with two heroes in a round. Include a damaging Skill to unlock Tandem through next round. <b>Block</b> Guard or Cover an incoming hit. Each method earns 1 Focus per round.</p><p><b>Break</b> Answer moves marked <span class="gold">◆</span>. A full bar stops their next turn; hits deal ×1.5.</p>'+
   '<div class="cost">'+(m?.armed?'Drive armed · ':'')+(m&&m.used===c.round?m.last+' used · Orders return next round':ready?'Choose an order · No turn cost':'Spend '+COST+' Focus · One order per round · Free action')+'</div><div class="orders"></div><div class="milestone">'+next+'</div>';
  const close=()=>{box.close();box.remove()};
  box.querySelector('button').onclick=close;
  box.oncancel=close;box.onkeydown=e=>e.stopPropagation();
  orders(c).forEach(([lv,name,desc,ok,apply,reason],i)=>{
   const b=document.createElement('button');
   if(i===3&&name!=='Tandem')b.className='ultimate-order';
   b.disabled=!ready||L<lv||!ok;
   b.innerHTML='<strong>'+name+'</strong><em>'+desc+'</em><b>'+(L<lv?'Lv '+lv:!c?'Learned':!ok?(reason||['Armed','Full HP','No wait'][i]):ready?'Use ›':'◆ '+COST)+'</b>';
   b.onclick=()=>{close();spend(c,i)};
   if(name==='Tandem'){
    b.className='tandem-order';
    b.firstChild.innerHTML=m.pair.map(id=>'<img alt="" src="'+art[HEROES[id].face]+'">').join('')+'<br>Tandem';
    box.querySelector('.orders').prepend(b)
   }else box.querySelector('.orders').append(b)
  });
  document.body.append(box);box.showModal()
 }
 function rail(c,el,turn){
  if(!c.focus)return;
  if(!busy&&c.step==='target'&&c.enemyIndex==null){
   const h=c.heroes[c.actor],f=c.foes[c.sel];
   if(f&&h&&links(c,h,f,c.pending)){
    const result=heroDamage(c,h,c.pending,f);
    if(result.dmg&&!result.shatter)turn.textContent='Round '+c.round+' · Link +1 Focus';
   }
  }
  if(!active(c))return;
  const m=c.focus,b=document.createElement('button');
  el.setAttribute('role','group');b.className='focus-key';
  b.textContent=(m.armed?'Drive +'+drive()+' · ':'')+'Focus '+m.points+'/'+cap()+(tandem(c).length?' ✦':' ›');
  b.classList.toggle('full',m.points>=COST&&m.used!==c.round);
  b.onclick=e=>{e.stopPropagation();book(c)};
  turn.append(b)
 }
 function guide(el){
  const b=document.createElement('button');b.className='focus-guide';b.textContent='Focus ›';
  b.onclick=()=>book(null);el.prepend(b)
 }
 return {start,hit,block:(c,lines)=>gain(c,'block',lines),earn,cap,drive,rail,guide,spend};
})();

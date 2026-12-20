// Shared by all encounters. Only the battle owns charges, combo history and orders.
const Focus=(()=>{
 const milestones=['','Drive','Drive +8','Rally unlocked','Rally +5 HP','Regroup unlocked','Drive +10','Rally +6 HP','Opening Focus'];
 const drive=()=>level()>=6?10:level()>=2?8:6;
 const rally=()=>level()>=7?6:level()>=4?5:4;
 function start(c){c.focus={points:level()>=8?1:0,spent:0,armed:false,round:0}}
 function gain(c,key,lines){
  const m=c.focus;
  if(m[key]===c.round||m.points>=2)return;
  m[key]=c.round;m.points++;
  lines.push((key==='block'?'Block':'Link')+' · Focus '+m.points+'/2.');
 }
 function links(c,h,f,cmd){
  const m=c.focus;
  if(m.points===2||m.link===c.round||m.round!==c.round)return false;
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
  if(links(c,h,f,cmd))gain(c,'link',lines);
  hits.set(h.id,cmd==='skill'||hits.get(h.id));
 }
 const active=c=>c===combat&&mode==='encounter'&&!busy&&c.step==='cmd'&&c.heroes[c.actor]?.hp>0;
 function orders(c){
  const m=c?.focus,injured=c?.heroes.filter(h=>h.hp&&h.hp<h.max)||[];
  return [
   [1,'Drive','Next damaging Attack gains +'+drive()+' before armour and affinity.',!m?.armed,()=>m.armed=true],
   [3,'Rally','Restore up to '+rally()+' HP to each standing active hero.',injured.length,()=>{for(const h of injured){
    const n=Math.min(rally(),h.max-h.hp);h.hp+=n;numberAt(c.heroes.indexOf(h),'+'+n)
   }}],
   [5,'Regroup','Reduce each active hero’s skill cooldown by one turn.',c?.cd.some((d,i)=>d>0&&c.heroes[i].hp),()=>c.heroes.forEach((h,i)=>{if(h.hp&&c.cd[i])c.cd[i]--})]
  ].concat(c&&level()>=7?[Mastery.ultimate(c)]:[])
 }
 function spend(c,i){
  if(!active(c)||c.focus.points<2||c.focus.used===c.round)return false;
  const item=orders(c)[i];if(!item)return false;
  const [lv,name,,ok,apply]=item;
  if(level()<lv||!ok)return false;
  apply();Tactics.refresh(c);c.focus.points=0;c.focus.used=c.round;c.focus.spent++;c.focus.last=name;sfx('select');renderBattle();return true
 }
 function book(c){
  if(c&&!active(c)||document.querySelector('.focus-book'))return;
  const m=c?.focus,L=level(),box=document.createElement('dialog');
  box.className='focus-book';box.setAttribute('aria-label','Company Focus');
  const ready=m&&m.points===2&&m.used!==c.round;
  if(c&&L>=7)box.classList.add('ultimate-book');
  const next=c&&L>=7?(c.ultimate?'Ultimate used by '+HEROES[c.ultimate].name:!Mastery.path(c.heroes[c.actor].id)?'Equip a path in Skills › Mastery outside battle.':'One ultimate per fight · '+c.heroes[c.actor].name+'’s turn'):L<8?'Level '+(L+1)+' · '+milestones[L+1]+' in '+(LEVELS[L]-state.xp)+' XP':'Opening Focus · Start each fight with 1 charge.';
  box.innerHTML='<header><strong>Company Focus</strong><b>'+(m?m.points+' / 2':'Level '+L)+'</b><button autofocus>Close</button></header>'+
   '<p><b>Link</b> Hit one foe with two heroes in a round. Include a damaging Skill. <b>Block</b> Guard or Cover an incoming hit. Each method earns 1 Focus per round.</p>'+
   '<div class="cost">'+(m?.armed?'Drive armed · ':'')+(m&&m.used===c.round?m.last+' used · Orders return next round':ready?'Choose an order · No turn cost':'Spend 2 Focus · One order per round · Free action')+'</div><div class="orders"></div><div class="milestone">'+next+'</div>';
  const close=()=>{box.close();box.remove()};
  box.querySelector('button').onclick=close;
  box.oncancel=close;box.onkeydown=e=>e.stopPropagation();
  orders(c).forEach(([lv,name,desc,ok,apply,reason],i)=>{
   const b=document.createElement('button');
   if(i===3)b.className='ultimate-order';
   b.disabled=!ready||L<lv||!ok;
   b.innerHTML='<strong>'+name+'</strong><em>'+desc+'</em><b>'+(L<lv?'Lv '+lv:!c?'Learned':!ok?(reason||['Armed','Full HP','No wait'][i]):ready?'Use ›':'◆ 2')+'</b>';
   b.onclick=()=>{close();spend(c,i)};
   box.querySelector('.orders').append(b)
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
  b.textContent=(m.armed?'Drive +'+drive()+' · ':'')+'Focus '+m.points+'/2 ›';
  b.classList.toggle('full',m.points===2&&m.used!==c.round);
  b.onclick=e=>{e.stopPropagation();book(c)};
  turn.append(b)
 }
 function guide(el){
  const b=document.createElement('button');b.className='focus-guide';b.textContent='Focus ›';
  b.onclick=()=>book(null);el.prepend(b)
 }
 return {start,hit,block:(c,lines)=>gain(c,'block',lines),drive,rail,guide,spend,milestones};
})();

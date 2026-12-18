// Each hero has a fitted set. The purse is derived from the once-only XP ledger
// and the prices of the items still owned. A return always refunds the full cost.
const Outfitter=(()=>{
 const slots=['Weapon','Armour','Accessory'];
 const signature={rowan:'Post road sabre',mara:'Rivet hammer',ilyan:'Kite staff',tessa:'Ash crook',pell:'Axle maul',wenna:'Quay spear',brine:'Reef harpoon'};
 const kit=h=>[
  // slot, name, base price, HP, attack, unlock ledger entry, hint
  [0,signature[h],6,-4,2],
  [0,'Guard’s '+signature[h].toLowerCase(),8,4,1],
  [0,'Starforged '+signature[h].toLowerCase(),0,-6,3,'trail/cStair/35','Find star iron on the Water Stair.'],
  [1,'Quilted coat',5,7,0],
  [1,'Bellguard mail',9,14,-1],
  [1,'Sea silk lining',0,10,0,'trail/saltCliff/34','Search the line locker on the cliff road.'],
  [2,'Copper clasp',4,4,0],
  [2,'Amber band',0,-2,1,'trail/cartroad/43','Search the cart road for amber resin.'],
  [2,'Nell’s knot',0,6,0,'nell2','Visit Nell again after the wheel turns.'],
  [2,'Split reed charm',0,1,1,'trail/grain/25','Mend the split whistle on the Grain Road.']
 ];
 const tier=(h,i)=>state.kit?.[h]?.stock?.[i]||0;
 const available=(h,i)=>i>=0&&(kit(h)[i][5]?state.xpGot.includes(kit(h)[i][5]):tier(h,i)>0);
 function worn(h,s){
  const i=state.kit?.[h]?.worn?.[s];
  return Number.isInteger(i)&&kit(h)[i]?.[0]===s&&available(h,i)?i:-1;
 }
 function modifiers(h,i,plus=false){
  if(i<0)return [0,0];
  const [s,,,hp,atk]=kit(h)[i],up=plus||tier(h,i)===2;
  return [hp+(up&&s!==0?3:0),atk+(up&&s===0?1:0)];
 }
 function stats(h,slot=-1,index=-1,plus=false){
  const out={hp:0,atk:0};
  slots.forEach((_,s)=>{
   const [hp,atk]=modifiers(h,s===slot?index:worn(h,s),plus&&s===slot);
   out.hp+=hp;out.atk+=atk;
  });
  return out;
 }
 const forgeCost=i=>i<3?9:6;
 const price=(h,i)=>kit(h)[i][2]+(tier(h,i)===2?forgeCost(i):0);
 function balance(){
  let n=12+new Set(state.xpGot).size*2;
  for(const h of Object.keys(signature))kit(h).forEach((_,i)=>{if(tier(h,i))n-=price(h,i)});
  return n;
 }
 // Original 20-pixel equipment emblems. The silhouette identifies the slot
 // and the inlay follows the item's rarity.
 function emblem(h,i){
  const [s,,cost]=kit(h)[i],gem=cost===0?'#80e4cf':cost>=8?'#90c2ff':'#ffd47b';
  const weapon={
   rowan:'M5 13L15 2H18V6L7 15Z',
   mara:'M7 5L11 1L19 9L15 13Z',
   pell:'M8 6L12 2H15L19 6V9L15 13Z',
   ilyan:'M9 5L14 1H18V5L14 9L10 8L15 5L14 4Z',
   tessa:'M9 6V3L12 1H17L19 4V8L16 10L14 8L16 6V4H13L11 7Z',
   wenna:'M8 9L12 3L19 1L17 8L11 11Z',
   brine:'M8 9V5L12 6L18 1L17 8L13 9L14 13Z'
  }[h];
  const picture=[
   '<path fill="#cb8145" d="M1 17L13 5L15 7L3 19Z"/><path fill="#c1d5e2" d="'+weapon+'"/><path fill="'+gem+'" d="M3 10L5 9L11 15L9 17Z"/>',
   '<path fill="#7984a3" d="M2 5L7 2L10 5L13 2L18 5V10H15V17L10 19L5 17V10H2Z"/><path fill="#455374" d="M5 8L10 11L15 8V14L10 17L5 14Z"/><path fill="'+gem+'" d="M4 4L10 7L16 4V7L10 10L4 7Z"/>',
   '<path fill="none" stroke="#db9f4d" stroke-width="2" d="M3 2L5 7L10 11L15 7L17 2"/><path fill="'+gem+'" d="M5 12L10 7L15 12L10 19Z"/><path fill="#fff5cb" d="M8 12L10 9L11 11L9 13Z"/>'
  ][s];
  return '<svg aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges" stroke="#160f24" stroke-width=".7">'+picture+'</svg>';
 }
 function open(){
  const box=document.createElement('dialog');
  box.className='road-book outfitter';
  box.setAttribute('aria-label','Equipment');
  box.innerHTML='<header><strong>Equipment</strong><span></span><button class="trade" aria-label="Trading guide">?</button><button>Close</button></header><div class="crew"></div><nav></nav><section></section><div class="counter" role="status"></div>';
  const q=s=>box.querySelector(s),body=q('section'),crew=q('.crew');
  let h='rowan',slot=0;
  const signed=n=>n>0?'+'+n:String(n);
  function button(el,label,fn,on){
   const b=document.createElement('button');b.textContent=label;
   if(on!=null)b.setAttribute('aria-pressed',String(on));
   b.onclick=()=>{sfx('select');fn()};el.append(b);return b;
  }
  function totals(mod){
   return [HEROES[h].hp+6*growth()+Trails.bonus(h)+mod.hp,HEROES[h].atk+(VALE.includes(field?.area)?growth():0)+perk(h,'attack')+mod.atk];
  }
  function render(msg='',focus){
   const coins=balance(),now=stats(h),[hp,atk]=totals(now),using=worn(h,slot),scroll=focus?body.scrollTop:0;
   q('header span').textContent=coins+' marks';
   crew.replaceChildren();q('nav').replaceChildren();body.replaceChildren();
   for(const id of partyIds()){
    const name=HEROES[id].name;
    const b=button(crew,'',()=>{h=id;render();crew.querySelector('[aria-pressed=true]').focus()},h===id);
    b.setAttribute('aria-label',name);b.title=name;
    const img=new Image();img.alt='';img.src=art[HEROES[id].face];b.append(img);
   }
   const label=document.createElement('span');label.textContent=HEROES[h].name+' · '+hp+' HP · '+atk+' ATK';crew.append(label);
   slots.forEach((name,s)=>button(q('nav'),name,()=>{slot=s;render();q('nav [aria-pressed=true]').focus()},s===slot));
   const items=kit(h);
   function change(i,op){
    const item=items[i],bag=(state.kit??={})[h]??={stock:{},worn:{}};
    if(op==='buy'){bag.stock[i]=1;bag.worn[slot]=i}
    if(op==='equip')bag.worn[slot]=i;
    if(op==='remove')delete bag.worn[slot];
    if(op==='forge'){bag.stock[i]=2;state.smithed=true}
    if(op==='return'){delete bag.stock[i];if(using===i)delete bag.worn[slot]}
    if(op==='equip'||op==='buy')state.fitted=true;
    save();render(item[1]+' · '+({buy:'bought and equipped',equip:'equipped',remove:'removed',forge:'tempered',return:'returned'})[op],String(i));
   }
   items.forEach(([s,name,cost,,,key,hint],i)=>{
    if(s!==slot)return;
    const row=document.createElement('article'),info=document.createElement('div'),buttons=document.createElement('aside');
    const own=available(h,i),locked=key&&!own,up=tier(h,i)===2,active=i===using;
    row.dataset.item=i;row.className=active?'worn':locked?'locked':'';
    const title=document.createElement('b');title.textContent=name+(up?' +1':'');
    const [life,power]=modifiers(h,i),[nextHP,nextAtk]=totals(stats(h,s,i));
    const details=document.createElement('span');
    details.textContent=(active?'Equipped · ':'')+(key?'Relic':cost>=8?'Rare':'Common')+' · '+signed(life)+' HP · '+signed(power)+' ATK';
    info.append(title,details);
    const preview=document.createElement('small');
    preview.textContent=locked?hint:active?'':('If equipped · '+nextHP+' HP · '+nextAtk+' ATK');
    if(preview.textContent)info.append(preview);
    info.insertAdjacentHTML('afterbegin',emblem(h,i));row.append(info,buttons);body.append(row);
    const action=(label,op,c=0)=>{const b=button(buttons,label,()=>change(i,op));b.disabled=c>coins;return b};
    if(locked)return;
    if(!own){action('Buy & equip · '+cost,'buy',cost);return}
    action(active?'Remove':'Equip',active?'remove':'equip');
    if(!up)action('Forge '+(s?'+3 HP':'+1 ATK')+' · '+forgeCost(i),'forge',forgeCost(i));
    if(cost)action('Return · +'+price(h,i),'return');
   });
   q('.counter').textContent=msg||'Merchant & forge · Earn 2 marks per new XP reward.';
   body.scrollTop=scroll;
   if(focus)body.querySelector('[data-item="'+focus+'"] button')?.focus({preventScroll:true});
  }
  q('header button:last-child').onclick=()=>box.close();
  q('.trade').onclick=()=>{
   if(box.classList.toggle('guide-open')){
    const help=document.createElement('div');help.className='guide';
    const smith=state.joined?'Mara':'The forge';
    help.innerHTML='<p><b>The caravan merchant</b>“Twelve marks to start. Two more each time you earn a new XP reward. Bring back anything you bought and I’ll repay every mark, even the smith’s fee.”</p>'+
     '<p><b>'+smith+' · Smith</b>“I temper a weapon for nine marks. Armour or trinket, six. One temper per piece. I fit each to its owner, so check whose portrait you’ve picked.”</p>'+
     '<p><b>Relics</b>Discoveries unlock free patterns for everyone. You keep the original treasure. Tempering a relic is permanent.</p>'+
     '<p><b>Battle values</b>ATK affects basic attacks. Skills have separate power. The preview includes the Vale’s level bonus while you are there. Enemy weaknesses and armour modify the final hit.</p>';
    button(help,'Back to equipment',()=>q('.trade').click());body.before(help);help.querySelector('button').focus({preventScroll:true});
   }else{q('.guide').remove();q('.trade').focus()}
  };box.onkeydown=e=>e.stopPropagation();box.onclose=()=>box.remove();
  document.body.append(box);render();box.showModal();
 }
 return {stats,open,balance,worn};
})();

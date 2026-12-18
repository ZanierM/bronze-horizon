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
 function emblem(h,i){
  const id=i<3?h+i:['coat0','coat1','coat2','clasp','band','knot','charm'][i-3];
  return RoadArt.tile(id,'gear-art');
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
   const coins=balance(),now=stats(h),[hp,atk]=totals(now),scroll=focus?body.scrollTop:0;
   q('header span').innerHTML=RoadArt.tile('coin')+coins+' marks';
   crew.replaceChildren();q('nav').replaceChildren();body.replaceChildren();
   for(const id of partyIds()){
    const name=HEROES[id].name;
    const b=button(crew,'',()=>{h=id;render();crew.querySelector('[aria-pressed=true]').focus()},h===id);
    b.setAttribute('aria-label',name);b.title=name;
    const img=new Image();img.alt='';img.src=art[HEROES[id].face];b.append(img);
   }
   const label=document.createElement('span');label.textContent=HEROES[h].name+' · '+hp+' HP · '+atk+' ATK';crew.append(label);
   [...slots,'Bag'].forEach((name,index)=>{
    const s=index===3?-1:index;
    const b=button(q('nav'),name,()=>{slot=s;render();q('nav [aria-pressed=true]').focus()},s===slot);
    if(s>=0&&worn(h,s)>=0)b.insertAdjacentHTML('afterbegin',emblem(h,worn(h,s)));
   });
   const items=kit(h);
   function change(i,op){
    const item=items[i],s=item[0],using=worn(h,s),bag=(state.kit??={})[h]??={stock:{},worn:{}};
    if(op==='buy'){bag.stock[i]=1;bag.worn[s]=i}
    if(op==='equip')bag.worn[s]=i;
    if(op==='remove')delete bag.worn[s];
    if(op==='forge'){bag.stock[i]=2;state.smithed=true}
    if(op==='return'){delete bag.stock[i];if(using===i)delete bag.worn[s]}
    if(op==='equip'||op==='buy')state.fitted=true;
    save();render(item[1]+' · '+({buy:'bought and equipped',equip:'equipped',remove:'removed',forge:'tempered',return:'returned'})[op],String(i));
   }
   items.forEach(([s,name,cost,,,key,hint],i)=>{
    if(slot===-1?!available(h,i):s!==slot)return;
    const using=worn(h,s);
    const row=document.createElement('article'),info=document.createElement('div'),buttons=document.createElement('aside');
    const own=available(h,i),locked=key&&!own,up=tier(h,i)===2,active=i===using;
    row.dataset.item=i;row.className=active?'worn':locked?'locked':'';
    row.dataset.grade=key?'relic':cost>=8?'rare':'common';
    row.classList.toggle('tempered',up);
    const title=document.createElement('b');title.textContent=name+(up?' +1':'');
    const [life,power]=modifiers(h,i),[nextHP,nextAtk]=totals(stats(h,s,i));
    const details=document.createElement('span');
    const grade=document.createElement('em');
    grade.textContent=key?'Relic':cost>=8?'Rare':'Common';
    details.append(grade,' · '+signed(life)+' HP · '+signed(power)+' ATK');
    const status=active?'Equipped':locked?'Locked':own?'In bag':'';
    if(status){
     const tag=document.createElement('em');tag.className='gear-status';tag.textContent=status;
     title.append(' ',tag);
    }
    info.append(title,details);
    const preview=document.createElement('small');
    preview.textContent=locked?hint:active?'':('If equipped · '+nextHP+' HP · '+nextAtk+' ATK');
    if(preview.textContent)info.append(preview);
    info.insertAdjacentHTML('afterbegin','<i class="item-frame">'+emblem(h,i)+'</i>');row.append(info,buttons);body.append(row);
    const action=(label,op,c=0)=>{const b=button(buttons,label,()=>change(i,op));b.disabled=c>coins;return b};
    if(locked)return;
    if(!own){action('Buy & equip · '+cost,'buy',cost);return}
    action(active?'Remove':'Equip',active?'remove':'equip');
    if(!up)action('Forge '+(s?'+3 HP':'+1 ATK')+' · '+forgeCost(i),'forge',forgeCost(i));
    if(cost)action('Return · +'+price(h,i),'return');
   });
   if(!body.children.length){
    const empty=document.createElement('p');
    empty.textContent=HEROES[h].name+' has no gear yet. Buy a piece in the other tabs or find a relic on the road.';
    body.append(empty);
   }
   q('.counter').textContent=msg||(slot===-1?HEROES[h].name+' · '+items.filter((_,i)=>available(h,i)).length+' / '+items.length+' pieces available':'Merchant & forge · Earn 2 marks per new XP reward.');
   body.scrollTop=scroll;
   if(focus){
    const dest=body.querySelector('[data-item="'+focus+'"] button')||q('nav [aria-pressed=true]');
    dest.focus({preventScroll:true});dest.scrollIntoView({block:'nearest'});
   }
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

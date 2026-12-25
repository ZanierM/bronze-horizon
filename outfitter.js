// Gear. Each hero wears a weapon, an armour and an accessory, and every piece does one thing in a fight.
// The purse is derived from the once-only reward ledger and the prices of the pieces still owned, so a return always
// refunds in full, and a piece that leaves the catalogue pays its owner back by itself.
const Outfitter=(()=>{
 const slots=['Weapon','Armour','Accessory'];
 const signature={rowan:'Post road sabre',mara:'Rivet hammer',ilyan:'Kite staff',tessa:'Ash crook',pell:'Axle maul',wenna:'Quay spear',brine:'Reef harpoon'};
 const legend={
  rowan:['Dawnwatch','Cover strikes back for 6 more.'],
  mara:['Cinderfall','+6 against shells, shields and Forge foes.'],
  ilyan:['Skyweaver','Gust hits a foe that is winding up for +8.'],
  tessa:['Bloomstaff','Mend restores 5 more HP to everyone it heals.'],
  brine:['Deepwater','The harpoon hits a wounded foe for +7.'],
  pell:['Hearthstone','Each Guard while hurt restores 4 HP.'],
  wenna:['Tidecaller','Rally and Strike Call give another +3.']
 };
 const cache=new Map();
 // Entries are [slot, name, price, HP, attack, found by, hint, {effect, trait, lv, grade}]. Saves store the index, so
 // it never changes: the gaps are pieces retired in update 36.
 function kit(h){
  if(!cache.has(h)){
   const list=[];
   list[0]=[0,signature[h],6,0,0,null,null,{trait:'edge',effect:'+5 on every hit against an open foe.'}];
   list[2]=[0,'Starforged '+signature[h].toLowerCase(),0,0,-3,'trail/cStair/35','Find star iron on the Water Stair.',{trait:'star',effect:'Damaging skills deal +6.'}];
   list[3]=[1,'Quilted coat',5,4,0,null,null,{trait:'vest',effect:'The first Guard while hurt heals 6 HP.'}];
   list[4]=[1,'Bellguard mail',9,14,-2,null,null,{effect:'Takes much more, hits a little softer.'}];
   list[5]=[1,'Sea silk lining',0,4,0,'trail/saltCliff/34','Search the line locker on the cliff road.',{trait:'silk',effect:'No bleeding and no ringing ears.'}];
   list[6]=[2,'Copper clasp',4,0,0,null,null,{trait:'clasp',effect:'Block a hit and your next one deals +5.'}];
   list[7]=[2,'Amber band',0,0,0,'trail/cartroad/43','Search the cart road for amber resin.',{trait:'amber',effect:'Strong hits (×1.25) deal +3.'}];
   list[8]=[2,'Nell’s knot',0,0,0,'nell2','Visit Nell again after the wheel turns.',{trait:'knot',effect:'Once per fight, falling to half HP halves the next hit.'}];
   list[9]=[2,'Split reed charm',0,0,0,'trail/grain/25','Mend the split whistle on the Grain Road.',{trait:'reed',effect:'The first skill each fight earns 1 Focus.'}];
   list[13]=[0,'Breakwater '+signature[h].split(' ').at(-1),10,0,0,null,null,{lv:4,trait:'breaker',effect:'+6 against a foe that is winding up.'}];
   list[15]=[2,'Breakwater shell',8,0,0,null,null,{lv:4,trait:'shell',effect:'Tag in: heal 10 HP, and the first hit deals +5.'}];
   list[23]=[1,'Foundry plate',13,0,0,null,null,{lv:6,trait:'plate',effect:'Guard takes a quarter of the hit instead of half.'}];
   list[25]=[0,legend[h][0],14,0,0,null,null,{lv:7,trait:'legend',effect:legend[h][1],grade:'Legendary'}];
   Hunts.relics.forEach((relic,i)=>list[26+i]=relic);
   list[34]=[2,'Blue enamel clasp',0,8,0,'frost/drift','Track the Drift Hart under the Long Span.',{trait:'enamel',huntIcon:'seal12',effect:'The first Guard while hurt heals 3 HP. Answer heals 6 more.'}];
   cache.set(h,list)
  }
  return cache.get(h)
 }
 const owned=(h,i)=>!!state.kit?.[h]?.stock?.[i];
 const available=(h,i)=>!!kit(h)[i]&&(kit(h)[i][5]?state.xpGot.includes(kit(h)[i][5]):owned(h,i));
 function worn(h,s){
  const i=state.kit?.[h]?.worn?.[s];
  return Number.isInteger(i)&&kit(h)[i]?.[0]===s&&available(h,i)?i:-1;
 }
 const wearing=(h,slot=-1,index=-1)=>slots.map((_,s)=>kit(h)[s===slot?index:worn(h,s)]).filter(Boolean);
 const stats=(h,slot=-1,index=-1)=>wearing(h,slot,index).reduce((out,item)=>({hp:out.hp+item[3],atk:out.atk+item[4]}),{hp:0,atk:0});
 const has=(h,trait)=>wearing(h).some(item=>item[7]?.trait===trait);
 const spent=()=>Object.keys(signature).reduce((sum,h)=>sum+kit(h).reduce((n,item,i)=>n+(owned(h,i)?item[2]:0),0),0);
 const balance=()=>12+2*new Set(state.xpGot).size+(state.v?.marks||0)-spent();
 // ───────── In a fight ─────────
 function damage(H,cmd,f,bonus){
  const open=f.exposed||f.openWound,wind=f.plan?.windup,skill=cmd==='skill',is=trait=>has(H.id,trait),mine=is('legend')&&H.id;
  const n=[
   [open&&is('edge'),5],[open&&is('canticle'),5],[wind&&is('breaker'),6],[wind&&is('lens'),4],
   [f.hp<f.max&&is('knife'),3],[H.hp*2<=H.max&&is('bell'),4],[!H.firstHit&&is('pin'),4],
   [skill&&is('foil'),3],[skill&&is('star'),6],[affMul(AFF[H.id],f.aff)>1&&is('amber'),3],[H.tagged&&is('shell'),5],
   [mine==='mara'&&(f.shell||f.aff==='forge'),6],[mine==='ilyan'&&skill&&wind,8],[mine==='brine'&&skill&&f.hp<f.max,7]
  ].reduce((sum,[on,v])=>sum+(on?v:0),0);
  if(n)bonus.push('Gear +'+n);
  return n
 }
 const counter=()=>has('rowan','legend')?6:0,mend=()=>has('tessa','legend')?5:0,rally=()=>has('wenna','legend')?3:0;
 const tough=h=>has(h,'haven')?1:0;
 // What a raised guard divides a hit by.
 const guardShare=h=>has(h,'plate')?4:2;
 function guard(c,h,lines){
  if(h.hp>=h.max)return;
  const first=h.gearRested?0:(has(h.id,'vest')?6:0)+(has(h.id,'enamel')?3:0)+(has(h.id,'ratchet')?4:0);
  const n=Math.min(h.max-h.hp,first+(h.id==='pell'&&has('pell','legend')?4:0));
  if(!n)return;
  if(first)h.gearRested=true;
  h.hp+=n;numberAt(c.actor,'+'+n);lines.push('Gear restores '+n+' HP.')
 }
 function hurt(h,lines){
  if(h.hp>0&&h.hp*2<=h.max&&!h.knotted&&has(h.id,'knot')){h.knotted=h.cartShield=true;lines.push('Nell’s knot holds: '+h.name+'’s next hit is halved.')}
 }
 function skillUsed(c,h,lines){
  if(h.reeded||!has(h.id,'reed'))return;
  h.reeded=true;if(Focus.earn(c))lines.push('The reed hums: Focus '+c.focus.points+'/'+Focus.cap()+'.')
 }
 function taggedIn(c,h){
  if(!has(h.id,'shell'))return;
  h.tagged=true;Skills.heal(c,h,10)
 }
 // ───────── The equipment book ─────────
 function emblem(h,i){
  const relic=kit(h)[i]?.[7]?.huntIcon;
  if(relic)return RoadArt.tile(relic,'gear-art');
  return RoadArt.tile({13:h+'1',15:'shell',23:'plate',25:h+'2'}[i]||(i<3?h+i:['coat0','coat1','coat2','clasp','band','knot','charm'][i-3]),'gear-art');
 }
 function commit(h,i,op){
  const item=kit(h)[i],own=available(h,i);
  if(!item||!partyIds().includes(h))return false;
  const [s,,price,,,key,,meta]=item;
  if(op==='buy'?own||key||balance()<price||level()<(meta?.lv||1):op==='return'?!own||key:!own)return false;
  const bag=(state.kit??={})[h]??={stock:{},worn:{}};
  if(op==='buy')bag.stock[i]=1;
  if(op==='buy'||op==='equip'){bag.worn[s]=i;state.fitted=true}
  if(op==='return')delete bag.stock[i];
  if((op==='return'||op==='remove')&&bag.worn[s]===i)delete bag.worn[s];
  save();return true
 }
 function open(){
  const box=document.createElement('dialog');
  box.className='road-book outfitter';
  box.setAttribute('aria-label','Equipment');
  box.innerHTML='<header><strong>Equipment</strong><span></span><button class="trade" aria-label="How gear works">?</button><button>Close</button></header><div class="crew"></div><nav></nav><section></section><div class="counter" role="status"></div>';
  const q=s=>box.querySelector(s),body=q('section'),crew=q('.crew');
  let h='rowan',slot=0;
  const signed=n=>n>0?'+'+n:String(n);
  function button(el,label,fn,on){
   const b=document.createElement('button');b.textContent=label;
   if(on!=null)b.setAttribute('aria-pressed',String(on));
   b.onclick=()=>{if(!b.isConnected)return;sfx('select');fn()};el.append(b);return b;
  }
  function render(msg='',focus){
   const coins=balance(),mod=stats(h),scroll=focus?body.scrollTop:0;
   const hp=HEROES[h].hp+6*growth()+Trails.bonus(h)+mod.hp,atk=HEROES[h].atk+(VALE.includes(field?.area)?growth():0)+mod.atk;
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
   function change(i,op){
    const item=kit(h)[i];
    if(!box.open||!commit(h,i,op))return;
    render(item[1]+' · '+({buy:'bought and equipped',equip:'equipped',remove:'removed',return:'returned · every mark back'})[op],String(i));
   }
   // Pieces the hero has come first, then what the shop sells, then what is still out there.
   const rows=kit(h).map((item,i)=>({item,i,own:available(h,i)})).filter(({item,own})=>slot===-1?own:item[0]===slot)
    .sort((a,b)=>(a.own?0:a.item[5]?2:1)-(b.own?0:b.item[5]?2:1)||a.i-b.i);
   for(const {item,i,own} of rows){
    const [s,name,price,life,power,key,hint,meta]=item,active=i===worn(h,s),locked=!!key&&!own,early=!own&&!key&&level()<(meta?.lv||1);
    // A hunt's relic stays a secret until the hunt is won; everything else says where to look.
    if(meta?.huntIcon&&!own)continue;
    const row=document.createElement('article'),info=document.createElement('div'),buttons=document.createElement('aside');
    row.dataset.item=i;row.className=active?'worn':locked||early?'locked':'';
    row.dataset.grade=meta?.grade?.toLowerCase()||(key?'relic':price>=8?'rare':'common');
    const title=document.createElement('b');title.textContent=name;
    const status=active?'Equipped':own?'In bag':locked?'Not found':'';
    if(status){const tag=document.createElement('em');tag.className='gear-status';tag.textContent=status;title.append(' ',tag)}
    const effect=document.createElement('span');
    effect.textContent=meta.effect;
    const small=document.createElement('small');
    small.textContent=[locked?hint:'',life?signed(life)+' HP':'',power?signed(power)+' ATK':''].filter(Boolean).join(' · ');
    info.innerHTML='<i class="item-frame">'+emblem(h,i)+'</i>';info.append(title,effect,...(small.textContent?[small]:[]));
    row.append(info,buttons);body.append(row);
    if(locked)continue;
    if(!own){const b=button(buttons,early?'Level '+meta.lv:'Buy & equip · '+price,()=>change(i,'buy'));b.disabled=early||price>coins;continue}
    button(buttons,active?'Remove':'Equip',()=>change(i,active?'remove':'equip'));
    if(price)button(buttons,'Return · +'+price,()=>change(i,'return'));
   }
   if(!body.children.length){
    const empty=document.createElement('p');
    empty.textContent=HEROES[h].name+' has no gear yet. Buy a piece in the other tabs or find a relic on the road.';
    body.append(empty);
   }
   q('.counter').textContent=msg||'A return always gives back every mark.';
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
    help.innerHTML='<p><b>The caravan merchant</b>“Twelve marks to start, and two more for every new thing you do. Changed your mind? I’ll give back every mark.”</p>'+
     '<p><b>One of each</b>A weapon, an armour and an accessory. Each piece does one thing in a fight, so pick what suits how you play that hero. New pieces arrive at levels 4, 6 and 7.</p>'+
     '<p><b>Finds</b>Things found on the road and won in hunts are free, and everyone can wear a copy.</p>'+
     '<p><b>Open foes</b>An enemy marked Open takes +6 from every hit. Blocking the right attack, or breaking a wind-up, is what opens it.</p>';
    button(help,'Back to equipment',()=>q('.trade').click());body.before(help);help.querySelector('button').focus({preventScroll:true});
   }else{q('.guide').remove();q('.trade').focus()}
  };box.onkeydown=e=>e.stopPropagation();box.onclose=()=>box.remove();
  document.body.append(box);render();box.showModal();
 }
 // A save from before update 36: say what was refunded, and never let a new price put anyone in debt.
 function migrate(s){
  const had=Object.values(s.kit||{}).flatMap(b=>Object.entries(b.stock)),retired=had.some(([i,t])=>!kit('rowan')[i]||t>1)||s.barter?.some(Boolean);
  if(balance()<0)s.v.marks=-balance();
  return !!retired
 }
 return {stats,open,balance,worn,has,slots,kit,available,emblem,damage,counter,mend,rally,tough,guardShare,guard,hurt,skillUsed,taggedIn,migrate};
})();

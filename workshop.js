// Update 18. Inventory indices 0–9 belong to the original outfitter. New entries are append-only.
const Workshop=(()=>{
 const goods=['Bronze','Flax','Star glass'],rates=[2,1,4];
 const sellers=['Aster · Clothier','Saltmere · Shipwright','Concord · Bellfounder'];
 const sets=[
  ['Wayfarer','Guard restores 3 HP once per fight.','+3 damage against foes above half HP.'],
  ['Breakwater','Take 1 less damage from standard hits.','+4 damage against exposed or winding-up foes.'],
  ['Bellkeeper','+2 damage on direct Skills.','+4 damage against foes at half HP or below.']
 ];
 const signatures={
  rowan:['Dawnwatch','Cover counters deal 5 more damage.'],
  mara:['Cinderfall','+5 damage against shells and Forge foes.'],
  ilyan:['Skyweaver','+6 damage against winding-up foes.'],
  tessa:['Bloomstaff','Mend restores 5 extra HP per recipient.'],
  brine:['Deepwater','+5 damage against injured foes.'],
  pell:['Hearthstone','Guard restores 8 HP once per fight.'],
  wenna:['Tidecaller','Rally and Strike Call give each ally another +3 damage.']
 };
 // slot, name, marks, HP, ATK, required level, materials or merchant, effect, condition
 const designs=[
  [0,'Wayfarer blade',4,-2,2,1,[2,0,0]],
  [1,'Wayfarer coat',3,6,0,1,[0,2,0]],
  [2,'Wayfarer compass',3,3,0,2,[1,1,0]],
  [0,'Breakwater axe',6,2,2,4,[3,0,1]],
  [1,'Breakwater cuirass',6,12,-1,4,[2,2,0]],
  [2,'Breakwater shell',5,4,0,4,[0,2,1]],
  [0,'Bellkeeper lance',8,-4,3,6,[3,0,2]],
  [1,'Bellkeeper mantle',7,8,0,6,[1,3,1]],
  [2,'Bellkeeper seal',6,0,1,6,[2,0,1]],
  [1,'Patchwork vest',6,4,0,1,0,'Guard restores 4 HP once per fight.','vest'],
  [2,'Courier pin',5,0,0,1,0,'+4 on the first damaging Attack or Skill.','pin'],
  [0,'Salt knife',10,0,1,4,1,'+3 damage against injured foes.','knife'],
  [2,'Storm lens',9,2,0,4,1,'+4 damage against winding-up foes.','lens'],
  [1,'Foundry plate',13,8,-1,6,2,'Take 2 less damage from standard hits.','plate'],
  [2,'Last bell',12,0,0,6,2,'+4 damage while at half HP or less.','bell']
 ];
 const catalogue=h=>[...designs,[0,signatures[h][0],14,2,2,7,[4,2,3],signatures[h][1],'legend']].map(
  ([slot,name,marks,hp,atk,lv,source,effect,trait],i)=>[slot,name,marks,hp,atk,null,null,
   {lv,source,effect,trait,set:i<9?Math.floor(i/3):null,grade:i===15?'Legendary':i<9?'Set':lv===1?'Common':'Rare'}]);
 const bosses=new Set(['sentinel','harrow','saltmere:quell','drowned:engine','concord:hale']);
 const battles=new Set(['milljaw','patrol','hounds','gate','wolf','warden','roadwolf','mastery','saltmere:gulls','saltmere:crabs','saltmere:eel','saltmere:cutters','drowned:lampreys','drowned:sentry','drowned:divers','concord:wardens','concord:foundry','concord:clerk','concord:drones','concord:towerward']);
 function loot(id){
  if(typeof id==='string'&&id.startsWith('frost/'))return ['frost/surveyor','frost/weight','frost/drift'].includes(id)?[3,2,2]:[1,1,0];
  if(typeof id==='string'&&id.startsWith('hunt/'))return ['zephyr','haven','jaw','canticle'].includes(id.slice(5))?[3,2,2]:[2,1,1];
  if(bosses.has(id))return [3,2,2];
  if(typeof id==='string'&&(id.startsWith('trail/')||id.startsWith('mastery/')))return [0,1,1];
  return battles.has(id)?[2,0,0]:[0,1,0]
 }
 const format=a=>a.map((n,i)=>n?n+' '+goods[i]:'').filter(Boolean).join(' · ');
 const combine=(a,b,sign=1)=>a.map((n,i)=>n+sign*b[i]);
 const drop=ids=>format(ids.reduce((a,id)=>combine(a,loot(id)),[0,0,0]));
 const recipe=item=>Array.isArray(item[7]?.source)?item[7].source:[0,0,0];
 const finish=s=>[[2,0,1],[1,2,0],[0,1,1]][s];
 const fee=s=>[8,6,5][s];
 function purse(api){
  const ids=new Set(state.xpGot),income=12+ids.size*2,trade=state.barter||[0,0,0];
  const earned=[...ids].reduce((a,id)=>combine(a,loot(id)),[2,2,0]);
  let bound=[0,0,0],spent=0;
  for(const h of Object.keys(signatures)){
   const items=api.kit(h);
   for(const [i,item] of items.entries()){
    const t=api.tier(h,i);if(!t)continue;
    spent+=api.price(h,i);bound=combine(bound,recipe(item));
    if(t===3)bound=combine(bound,finish(item[0]))
   }
  }
  const net=trade.reduce((sum,n,i)=>sum+n*rates[i],0);
  return {income,spent,net,earned,bound,trade,coins:income-spent-net,stock:combine(combine(earned,trade),bound,-1)}
 }
 function bonuses(h,gear){
  const out={guard:0,tough:0,skill:0,counter:0,mend:0,rally:0,traits:[],sets:sets.map(()=>0)};
  for(const item of gear){
   const m=item?.[7];if(!m)continue;
   if(m.set!=null)out.sets[m.set]++;
   if(m.trait)out.traits.push(m.trait)
  }
  const has=t=>out.traits.includes(t);
  if(has('haven'))out.tough++;
  if(has('foil'))out.skill+=3;
  if(has('enamel'))out.guard+=3;
  if(has('vest'))out.guard+=4;
  if(has('plate'))out.tough+=2;
  if(has('legend')){
   if(h==='rowan')out.counter=5;
   if(h==='tessa')out.mend=5;
   if(h==='pell')out.guard+=8;
   if(h==='wenna')out.rally=3
  }
  if(out.sets[0]>=2)out.guard+=3;
  if(out.sets[1]>=2)out.tough++;
  if(out.sets[2]>=2)out.skill+=2;
  return out
 }
 function damage(H,cmd,f,bonus){
  const a=Outfitter.effects(H.id),hurt=f.hp<f.max,wind=f.plan?.windup;
  const has=t=>a.traits.includes(t);
  let n=cmd==='skill'?a.skill:0;
  if(has('canticle')&&f.exposed)n+=5;
  if(has('pin')&&!H.firstHit)n+=4;
  if(has('knife')&&hurt)n+=3;
  if(has('lens')&&wind)n+=4;
  if(has('bell')&&H.hp*2<=H.max)n+=4;
  if(has('legend')){
   if(H.id==='mara'&&(f.shell||f.aff==='forge'))n+=5;
   if(H.id==='ilyan'&&wind)n+=6;
   if(H.id==='brine'&&hurt)n+=5
  }
  if(a.sets[0]===3&&f.hp*2>f.max)n+=3;
  if(a.sets[1]===3&&(f.exposed||f.openWound||wind))n+=4;
  if(a.sets[2]===3&&f.hp*2<=f.max)n+=4;
  if(n)bonus.push('Gear +'+n);
  return n
 }
 function guard(c,h,lines){
  const hp=Math.min(h.max-h.hp,Outfitter.effects(h.id).guard);
  if(h.gearRested||!hp)return;
  h.gearRested=true;h.hp+=hp;numberAt(c.actor,'+'+hp);lines.push('Gear restores '+hp+' HP.')
 }
 // Quotes are recalculated at commit time, including the hero, ownership and all resource limits.
 function quote(api,h,i,op){
  if(!partyIds().includes(h)||!Number.isInteger(i)||i<0||i>=api.kit(h).length)return null;
  const wallet=purse(api),item=api.kit(h)[i],t=api.tier(h,i),own=api.available(h,i);
  let marks=0,cost=[0,0,0],reason='';
  if(op==='supply'||op==='sell'){
   if(!rates[i])return null;
   const n=op==='sell'?1:-1;
   marks=-n*rates[i];cost[i]=n
  }else{
   if(!item)return null;
   const [s,,base,,,key,,meta]=item;
   if(op==='buy'){
    if(own||key)return null;
    if(meta&&level()<meta.lv)reason='Unlocks at level '+meta.lv;
    marks=base;cost=recipe(item)
   }else if(op==='forge'){
    if(!own||t>=2)return null;
    marks=api.forgeCost(i)
   }else if(op==='finish'){
    if(t!==2||!own)return null;
    if(level()<5)reason='Masterwork unlocks at level 5';
    marks=fee(s);cost=finish(s)
   }else if(op==='undo'){
    if(t!==3)return null;
    marks=-fee(s);cost=finish(s).map(n=>-n)
   }else if(op==='return'){
    if(!t||!base)return null;
    marks=-api.price(h,i);cost=combine(recipe(item),t===3?finish(s):cost).map(n=>-n)
   }else if(op==='equip'||op==='remove'){
    if(!own||(op==='remove')!==(api.worn(h,s)===i))return null
   }else return null
  }
  const missing=cost.map((n,k)=>Math.max(0,n-wallet.stock[k]));
  const need=[marks>wallet.coins?(marks-wallet.coins)+' marks':'',format(missing)].filter(Boolean).join(' · ');
  return {marks,cost,reason:reason||(need?'Need '+need:'')}
 }
 function commit(api,h,i,op){
  const q=quote(api,h,i,op);if(!q||q.reason)return false;
  if(op==='supply'||op==='sell'){
   (state.barter??=[0,0,0])[i]-=q.cost[i]
  }else{
   const bag=(state.kit??={})[h]??={stock:{},worn:{}},s=api.kit(h)[i][0];
   if(op==='buy')bag.stock[i]=1;
   if(op==='buy'||op==='equip'){bag.worn[s]=i;state.fitted=true}
   if(op==='forge'||op==='finish'){bag.stock[i]=op==='finish'?3:2;state.smithed=true}
   if(op==='undo')bag.stock[i]=2;
   if(op==='return')delete bag.stock[i];
   if((op==='return'||op==='remove')&&bag.worn[s]===i)delete bag.worn[s]
  }
  save();return true
 }
 const colors=['#81dfae','#82d2ff','#d7aeff','#ffc979','#ff9e70'];
 // Small pixel silhouettes for the new equipment. The original treasury holds hero-specific weapons.
 function icon(h,i){
  const n=i-10;
  if(n===15)return RoadArt.tile(h+'2','gear-art ws-legend');
  const forms=[
   'M4 25h3v-4h3v-3h3v-3h3v-3h3V9h3V6h3V4h4v7h-3v3h-3v3h-3v3h-3v3h-4v3h-3v3H4z',
   'M5 7h5V4h4v4h4V4h4v3h5v5h3v5h-6v10H8V17H2v-5h3z',
   'M13 2h6v4h4v3h4v4h3v7h-3v4h-4v3h-4v3h-6v-3H9v-3H5v-4H2v-7h3V9h4V6h4z',
   'M3 26h3v-4h3v-3h3v-3h3v-3h-4V9H8V5h9v3h4V4h4v4h3v4h-4v4h3v9h-4v-3h-4v-4h-4v4h-3v3H9v4H3z',
   'M3 5h9v4h8V5h9v9h-5v10h-4v4h-8v-4H8V14H3z',
   'M8 5h16v3h4v4h2v7h-4v4h-4v4H10v-4H6v-4H2v-7h2V8h4z',
   'M3 27h3v-4h3v-3h3v-3h3v-3h-3v-3h5V8h4V5h4V3h5v5h-2v4h-3v4h-4v5h-3v-3h-3v3h-3v3H9v3H6v3H3z',
   'M10 3h12v4h4v7h2v7h2v7H19v-6h-6v6H2v-7h2v-7h2V7h4z',
   'M11 2h10v4h3v4h3v13h-3v3h-4v4h-8v-4H8v-3H5V10h3V6h3z'
  ];
  const t=n<9?n:[1,2,0,5,4,8][n-9],color=colors[n<9?Math.floor(n/3):3];
  const accent=['M5 16h4v3h4v4h4v4h-5v-3H8v-4H5z','M8 14h6v3h4v-3h6v5H8z','M15 6h3v7h6v3h-6v9h-3v-9H8v-3h7z','M4 24h5v4H4zM20 8h4v5h-4z','M8 9h4v4h8V9h4v7h-4v4h-8v-4H8z','M10 10h3v8h-3zM19 10h3v8h-3zM15 7h2v15h-2z','M12 10h4v4h4v4h4v3h-6v-4h-4v-4h-2z','M10 7h12v4h-4v11h-4V11h-4z','M12 10h8v3h2v6h-2v3h-8v-3h-2v-6h2z'][t];
  return '<svg class="gear-art" aria-hidden="true" viewBox="0 0 32 32" shape-rendering="crispEdges"><path d="'+forms[t]+'" stroke="#0c1023" stroke-width="3" fill="'+color+'"/><path d="'+forms[t]+'" fill="'+color+'"/><path d="'+accent+'" fill="#754036" stroke="#ffdd86" stroke-width="1.6"/><path d="'+forms[t]+'" fill="none" stroke="#fff4cb" stroke-width="1"/></svg>'
 }
 function open(api,hero,start,done){
  const box=document.createElement('dialog');
  box.className='workbench';box.setAttribute('aria-label','Caravan workshop');
  const tabs=['Craft','Forge','Market','Purse'];
  let tab=start!=null?1:0,selected=start??10,h=hero;
  const q=s=>box.querySelector(s);
  const sign=n=>n>0?'+'+n:String(n);
  const close=()=>box.close();
  // Keep the selected recipe visible after a fold or rotation.
  const reveal=()=>{
   const b=q('.ws-list [aria-pressed=true]');if(!b)return;
   if(b.offsetTop<list.scrollTop)list.scrollTop=b.offsetTop;
   if(b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=b.offsetTop+b.offsetHeight-list.clientHeight
  };
  const resize=new ResizeObserver(reveal);
  box.onclose=()=>{resize.disconnect();box.remove();done(h)};
  box.onkeydown=e=>e.stopPropagation();
  box.innerHTML='<div class="ws-head"><b>Workshop</b><button data-prev aria-label="Previous hero">‹</button><div class="ws-hero"></div><button data-next aria-label="Next hero">›</button><button data-back>Back</button></div><div class="ws-funds"></div><div class="ws-tabs"></div><div class="ws-content"><div class="ws-list"></div><div class="ws-detail"></div></div><div class="ws-note" role="status"></div>';
  const list=q('.ws-list'),detail=q('.ws-detail');
  resize.observe(list);
  q('[data-back]').onclick=close;
  function cycle(dir){
   const ids=partyIds();h=ids[(ids.indexOf(h)+dir+ids.length)%ids.length];draw()
  }
  q('[data-prev]').onclick=()=>cycle(-1);q('[data-next]').onclick=()=>cycle(1);
  function draw(msg='',keep=false){
   const wallet=purse(api),items=api.kit(h),top=keep?list.scrollTop:0;
   const totals=api.totals(h,api.stats(h));
   q('.ws-hero').innerHTML='<img alt="" src="'+art[HEROES[h].face]+'"><div><b>'+HEROES[h].name+'</b><small>'+totals[0]+' HP · '+totals[1]+' ATK</small></div>';
   q('.ws-funds').innerHTML=[wallet.coins,...wallet.stock].map((amount,j)=>'<span>'+RoadArt.tile(['coin','loot4','cloth','loot12'][j])+'<b>'+amount+'</b> '+(['marks',...goods][j])+'</span>').join('');
   q('.ws-tabs').innerHTML=tabs.map((t,k)=>'<button data-mode="'+k+'" aria-pressed="'+(tab===k)+'">'+t+'</button>').join('');
   box.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{tab=+b.dataset.mode;selected=null;draw();q('[data-mode="'+tab+'"]').focus({preventScroll:true})});
   list.replaceChildren();detail.replaceChildren();
   q('.ws-note').textContent=msg||['Dismantle crafted gear to reclaim all marks and materials.','Temper once, then masterwork at level 5. Choose an owned piece.','New traders arrive at levels 4 and 6. Trade materials in Purse.','Buy and sell at the same rate. Unused supplies are shared.'][tab];
   const rows=tab===3?[0,1,2,3]:items.map((_,i)=>i).filter(i=>{
    if(tab===1)return api.available(h,i);
    if(items[i][7]?.huntIcon)return false;
    return items[i][7]&&(tab===0?Array.isArray(items[i][7].source):!Array.isArray(items[i][7].source))
   });
   if(!rows.includes(selected))selected=rows[0];
   if(selected==null){
    list.innerHTML='<p>Nothing to improve yet.</p>';detail.innerHTML='<p>Buy, craft or discover a piece for '+HEROES[h].name+' first.</p>';return
   }
   for(const i of rows){
    const b=document.createElement('button');b.dataset.row=i;b.setAttribute('aria-pressed',String(i===selected));
    if(tab===3){
     b.innerHTML=RoadArt.tile(['loot4','cloth','loot12','coin'][i])+'<div><b>'+(goods[i]||'Accounts')+'</b><small>'+(i===3?'Marks ledger':rates[i]+' mark'+(rates[i]===1?'':'s')+' each')+'</small></div>'
    }else{
     const [s,name,cost,,,,,meta]=items[i],lv=meta?.lv||1,own=api.available(h,i),tier=api.tier(h,i);
     b.dataset.quality=meta?.grade||'';
     const status=own?(api.worn(h,s)===i?'Equipped':'Owned'):level()<lv?'Level '+lv:cost+' marks';
     b.innerHTML=api.emblem(h,i)+'<div><b>'+name+(tier>1?' +'+(tier-1):'')+'</b><small>'+api.slots[s]+' · '+status+'</small></div>'
    }
    b.onclick=()=>{selected=i;draw('',true);q('[data-row="'+i+'"]').focus({preventScroll:true})};list.append(b)
   }
   list.scrollTop=top;
   const active=q('[data-row="'+selected+'"]');
   if(!keep)list.scrollTop=Math.max(0,active.offsetTop-4);
   reveal();
   const i=selected;
   function action(op,label){
    const quoteNow=quote(api,h,i,op);if(!quoteNow)return;
    const b=document.createElement('button');b.dataset.op=op;
    b.textContent=label;b.disabled=!!quoteNow.reason;
    if(b.disabled){b.title=quoteNow.reason;b.setAttribute('aria-description',quoteNow.reason)}
    b.onclick=()=>{
     if(!box.open||!b.isConnected||!commit(api,h,i,op))return;
     sfx(['forge','finish','buy'].includes(op)?'ward':'select');
     const n=quoteNow.marks,change=n?' · '+sign(-n)+' marks':'';
     const description={buy:tab===0?'Crafted and equipped':'Bought and equipped',forge:'Tempered',finish:'Masterworked',equip:'Equipped',remove:'Removed',return:tab===0?'Dismantled':'Returned',undo:'Masterwork removed',supply:'Bought one',sell:'Sold one'};
     draw(description[op]+' · '+(tab===3?goods[i]:items[i][1])+change,true);
     (q('[data-row="'+i+'"]')||q('[data-mode="'+tab+'"]')).focus({preventScroll:true})
    };
    q('.ws-actions').append(b)
   }
   if(tab===3){
    if(i===3){
     detail.innerHTML='<h3>Marks ledger</h3>'+[['Opening purse',12],['First rewards',wallet.income-12],['Material trades',-wallet.net],['Gear and smithing',-wallet.spent],['Available',wallet.coins]].map(([k,n])=>'<div class="ws-line">'+k+'<b>'+sign(n)+'</b></div>').join('');return
    }
    detail.innerHTML='<h3>'+goods[i]+' · '+wallet.stock[i]+' available</h3><p>'+['Win battles or defeat a major boss.','Complete errands, discover secrets or defeat a boss.','Find trail secrets, beat major bosses or claim Mastery trials.'][i]+'</p><p>Collected '+wallet.earned[i]+' · Trade '+sign(wallet.trade[i])+' · In gear '+wallet.bound[i]+'</p><div class="ws-actions"></div>';
    action('supply','Buy 1 · '+rates[i]);action('sell','Sell 1 · +'+rates[i]);return
   }
   const item=items[i],[slot,name,,,,key,,meta]=item,own=api.available(h,i),tier=api.tier(h,i),using=api.worn(h,slot)===i;
   const op=!own?'buy':tab===1?(tier<2?'forge':tier===2?'finish':'undo'):null;
   const target=op==='forge'?2:op==='finish'?3:op==='undo'?2:tier;
   const result=api.totals(h,api.stats(h,slot,i,target));
   const grade=meta?.grade||(key?'Relic':item[2]>=8?'Rare':'Common');
   let text='<div class="ws-title">'+api.emblem(h,i)+'<div><small>'+grade+' · '+(tab===2?sellers[meta.source]:api.slots[slot])+'</small><h3>'+name+(tier>1?' +'+(tier-1):'')+'</h3></div></div>';
   const caption=op==='undo'?'After undo'+(using?'':' if worn'):op==='forge'||op==='finish'?(using?'Upgraded':'Upgraded if worn'):using?'Equipped':'If equipped';
   text+='<div class="ws-compare">'+caption+' · '+result.map((v,j)=>v+' '+['HP','ATK'][j]+(v===totals[j]?'':' <b>('+sign(v-totals[j])+')</b>')).join(' · ')+'</div>';
   const old=api.worn(h,slot);
   if(!using&&old>=0){
    const prior=items[old][7]?.set,counts=api.effects(h).sets;
    const loss=prior!=null&&counts[prior]>=2&&prior!==meta?.set?' · Lose '+sets[prior][0]+' '+counts[prior]+'/3':'';
    text+='<small>Replaces '+items[old][1]+loss+'</small>'
   }
   if(meta?.effect)text+='<p>'+meta.effect+'</p>';
   if(meta?.set!=null){
    const set=meta.set,[title,two,three]=sets[set],count=api.effects(h,slot,i).sets[set];
    text+='<p class="ws-set">'+title+' · '+count+'/3'+(using?' equipped':' if worn')+'<br><span class="'+(count>=2?'on':'')+'">2 · '+two+'</span><br><span class="'+(count>=3?'on':'')+'">3 · '+three+'</span></p>'
   }
   if(op){
    const a=quote(api,h,i,op);
    const bill=[Math.abs(a.marks)+' marks',format(a.cost.map(Math.abs))].filter(Boolean).join(' · ');
    text+='<p class="ws-bill">'+(op==='undo'?'Refund':'Cost')+' · '+bill+(a.reason?'<br><strong>'+a.reason+'</strong>':'')+'</p>'
   }else if(own){
    const refund=quote(api,h,i,'return');
    text+='<p class="ws-bill">Refund · '+[api.price(h,i)+' marks',format(refund.cost.map(Math.abs))].filter(Boolean).join(' · ')+'</p>'
   }
   detail.innerHTML='<div class="ws-copy">'+text+'</div><div class="ws-actions"></div>';
   const bill=q('.ws-bill');
   if(bill)detail.insertBefore(bill,q('.ws-actions'));
   if(op)action(op,{buy:tab===0?'Craft & equip':'Buy & equip',forge:'Temper +1',finish:'Masterwork +2',undo:'Undo +2'}[op]);
   if(own){
    action(using?'remove':'equip',using?'Remove':'Equip');
    if(tab!==1)action('return',tab===0?'Dismantle':'Return')
   }
   detail.scrollTop=0
  }
  document.body.append(box);box.showModal();draw()
 }
 return {open,catalogue,icon,sets,purse,fee,quote,commit,bonuses,guard,damage,drop}
})();

// Camp and field use the same roster, but only camp can reset skill points.
const Company=(()=>{
 const coast=()=>!!state.saltmere?.arrived;
 function roster(){
  if(coast())return saltLineup();
  const ids=partyIds();
  return [...new Set([...(state.party||[]).filter(h=>ids.includes(h)),...ids])]
 }
 const portrait=id=>'<img alt="" src="'+art[HEROES[id].face]+'">';
 const limit=()=>coast()?4:3;
 function heading(name,meta){
  panel.classList.add('party-menu','company',name);
  const h=panel.querySelector('h2'),tag=document.createElement('span');
  tag.textContent=meta;tag.className='company-meta';h.append(tag);
  panel.querySelector('p').setAttribute('aria-live','polite')
 }
 function home(){
  const ids=roster(),cap=limit();
  heading('lodging','Level '+level());Focus.guide(panel.querySelector('.company-meta'));
  const strip=document.createElement('div');strip.className='camp-roster';
  for(const [label,list] of [['Fighting',ids.slice(0,cap)],['Reserve',ids.slice(cap)]]){
   if(!list.length)continue;
   const group=document.createElement('div');
   group.innerHTML='<small>'+label+'</small>'+list.map(id=>'<span title="'+HEROES[id].name+'">'+portrait(id)+'<b>'+HEROES[id].name+'</b></span>').join('');
   strip.append(group)
  }
  panel.querySelector('h2').after(strip);
  panel.querySelector('.actions button')?.focus({preventScroll:true})
 }
 function returnTo(label){
  campMenu();
  [...panel.querySelectorAll('.actions button')].find(b=>b.textContent===label)?.focus({preventScroll:true})
 }
 function formation(){
  const ids=roster(),active=ids.slice(0,limit()),bench=ids.slice(active.length);
  let pick=null;
  function draw(focus=0){
   const all=[...active,...bench],need=active.length;
   const tip=pick?'Choose a reserve for '+HEROES[pick].name+'.':bench.length?'Choose a fighter, then a reserve to swap in.':'Everyone is fighting. No reserves yet.';
   const choices=all.map((id,i)=>[HEROES[id].name,()=>{
    if(i<need){pick=id===pick?null:id;draw(i);return}
    if(!pick)return;
    const slot=active.indexOf(pick);
    active[slot]=id;bench[i-need]=pick;
    // As in combat, the first reserve is the first to step in after a knockout.
    const order=partyIds();
    bench.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
    pick=null;draw(slot)
   }]);
   controls('',need===4?'Four fighters':need===3?'Three fighters':'Battle party',tip,[...choices,['Done',()=>{
    if(coast())state.lineup=[...active,...bench];else state.party=[...active];
    save();returnTo('Party')
   }],['Cancel',()=>returnTo('Party')]]);
   heading('squad',bench.length+' in reserve');
   const buttons=panel.querySelectorAll('.actions button');
   all.forEach((id,i)=>{
    const btn=buttons[i],hero=HEROES[id],playing=i<need;
    btn.className='member'+(playing?'':' reserve');btn.dataset.hero=id;
    btn.setAttribute('aria-pressed',String(pick===id));btn.disabled=playing?!bench.length:!pick;
    btn.innerHTML=portrait(id)+'<span><small>'+(pick===id?'Swap out':playing?'Fighting '+(i+1):'Reserve')+'</small><b>'+hero.name+'</b><em>'+hero.role+'</em></span>'
   });
   const bar=document.createElement('div');bar.className='company-footer';
   if(coast()&&bench.length){
    const note=document.createElement('span');
    note.innerHTML=(bellEvery()===3?RoadArt.tile('whistle'):CombatArt.skill('Bell'))+'Tag in reserves. The bell heals them every '+bellEvery()+' rounds.';
    bar.append(note)
   }
   buttons[all.length].classList.add('confirm');
   bar.append(buttons[all.length],buttons[all.length+1]);
   panel.querySelector('.actions').append(bar);
   (buttons[focus].disabled?buttons[all.length]:buttons[focus]).focus({preventScroll:true})
  }
  draw()
 }
 // Riposte and Bulwark are learned passives. The Mark is an optional command.
 function equipped(id){
  return id==='rowan'&&techOf(id)!==cityTech.rowan[0]?'Cover':techOf(id)
 }
 const options=id=>id==='rowan'?['Cover',cityTech.rowan[0]]:techOptions(id);
 const effect=(id,name)=>name==='Cover'?'Protect an ally on Rowan’s turn. Learned Cover skills stay active with either choice.':TECH[id][name];
 const artName={'Fault Line':'Hammer','Field Kit':'Heal',Crosswind:'Wind',Muffle:'Bell','Ration Line':'Ration','Courier’s Mark':'Cover'};
 function techniques(hero){
  const ids=roster().filter(id=>id!=='rowan'||state.tech?.earned?.rowan);
  if(!ids.includes(hero))hero=ids[0];
  if(!hero)return campMenu('No techniques available yet.');
  let preview=equipped(hero);
  controls('','Techniques','',[['Back',()=>returnTo('Techniques')]]);
  heading('manual',HEROES[hero].name);
  const tabs=document.createElement('div');tabs.className='hero-tabs';
  const deck=document.createElement('div');deck.className='tech-choices';
  const info=panel.querySelector('p'),footer=panel.querySelector('.actions');
  info.before(tabs,deck);
  const commit=document.createElement('button');commit.className='confirm';footer.prepend(commit);
  for(const id of ids){
   const b=document.createElement('button');b.dataset.hero=id;
   b.innerHTML=portrait(id)+HEROES[id].name;
   b.onclick=()=>{hero=id;preview=equipped(id);refresh()};tabs.append(b)
  }
  function refresh(){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.hero===hero));
   panel.querySelector('.company-meta').textContent=HEROES[hero].name+' · '+HEROES[hero].role;
   const active=equipped(hero),changed=preview!==active;
   deck.replaceChildren();
   for(const name of options(hero)){
    const b=document.createElement('button');b.dataset.tech=name;
    b.setAttribute('aria-pressed',String(name===preview));
    b.innerHTML=CombatArt.skill(artName[name]||name)+'<span>'+name+'<small>'+(name===active?'Equipped':name===preview?'Preview':'Compare')+'</small></span>';
    b.onclick=()=>{preview=name;refresh();selected().focus({preventScroll:true})};deck.append(b)
   }
   info.innerHTML='<span><b>'+active+'</b> '+effect(hero,active)+'</span>'+
    (changed?'<span><b>'+preview+'</b> '+effect(hero,preview)+'</span>':'');
   commit.disabled=!changed;commit.textContent=changed?'Equip '+preview:'Equipped';
  }
  function selected(){return deck.querySelector('[aria-pressed=true]')}
  commit.onclick=()=>{
   if(hero==='mara')state.upgrade=preview;
   else if(hero==='rowan'&&preview==='Cover')delete state.tech.rowan;
   else (state.tech??={})[hero]=preview;
   save();refresh();selected().focus({preventScroll:true})
  };
  refresh();tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 return {home,formation,techniques}
})();

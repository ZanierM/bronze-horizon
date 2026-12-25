// Field notes are keyed by species, independent of individual names and spawn slots.
const Records=(()=>{
 const entries=[
 ['milljaw','Milljaw Beetle','milljaw','steel','Wagon ruts lead it straight to the grain. Guard when the jaws lift.','v.milljaw'],
 ['reedhorn','Reedhorn Beetle','roster-reedhorn','steel','Its brass horn catches in the riverbank. Guard with the target of Rush, then hit the open flank for +6.','v.patrol'],
 ['hound','Briar Hound','hound','wild','Briar packs hunt in pairs. Focus on one to cut the number of bites.','v.hounds'],
 ['gate','Gate Beetle','gate-0','steel','It braces against the sluice. Use Mara’s hammer against the shell.','v.gate'],
 ['thorn','Thorn Wolf','thorn-0','wild','Thorns rattle along its spine before it springs. Keep the wounded covered.','v.wolf'],
 ['sluiceShell','Sluice Beetle','sluice-0','steel','Years below Aster have hardened its jaws. Protect the target of its snap.','trail/village/58'],
 ['warden','Bronze warden','sunward-0','forge','It guards an empty stretch of sky road. A sweep reaches beyond the front line.','warden'],
 ['sentinel','Sentinel','bronzePlanted','forge','Guard or Cover Crush in phase II. The exposed core takes 6 extra damage per hit next round.','bossWon'],
 ['wolf','Road wolf','wolf','wild','It follows a blood trail for 4 extra damage. Mend the bleeding hero before the lunge.','wolfDown'],
 ['harrow','Captain Harrow','harrow','steel','Interrupt the bell with wind. Block a phase II bash to break his shield and empower two hits.','harrowWon'],
 ['greyback','Greyback','greyback-0','wild','The old drove is its last refuge. Below half health its rake can bleed the whole party.','trail/grain/73'],
 ['gulls','Saltgulls','salt-gull0','wild','The flock switches prey and favours attackers. Sweep scatters its dives.','saltmere.gulls'],
 ['shore','Shore crab','roster-shore','steel','Watch for a slate-blue shell and raised claws. Mara can split its raised shell with a skill.','saltmere.crabs'],
 ['crab','Barnacle crab','salt-crab','steel','A crab can shelter its injured mate once. Split the guarding shell before it closes the other one.','saltmere.crabs'],
 ['eel','Tide eel','salt-eel','wild','Ripples mark the slot it will strike next round. Guard underwater and defend that slot when it surfaces.','saltmere.eel'],
 ['boom','Boom cutter','roster-boom','steel','Look for a blue plume and a boarding axe. The boom crew can take more punishment than the quay watch.','saltmere.cutters'],
 ['cutter','Quay cutter','salt-cutter','steel','The quay crew leads the pincer. Block the first cut with Guard or Cover to stop the pin.','saltmere.cutters'],
 ['quell','Harbourmaster Quell','salt-quell','steel','Silence the whistle with Gust. Smash the crane gear to weaken his second-phase sweep.','saltmere.quell'],
 ['crane','Boom crane','salt-crane','forge','The lifting gear swings into reach. Mara can shatter it in one skill hit.'],
 ['grey','Grey lamprey','roster-grey','wild','Look for the bronze crest. Guard against its latch to deny it a grip.','drowned.lampreys'],
 ['pale','Pale lamprey','roster-pale','wild','Its coral fin gives it away in the dark. Tag out a latched hero to leave the lamprey exposed.','drowned.lampreys'],
 ['lamprey','Silt lamprey','drown-lamprey','wild','Three hungry mouths in the channel. Prioritise the one latched to a hero.','drowned.lampreys'],
 ['weed','Weeded sentry','roster-weed','forge','Long strands of river grass hang from its shoulders. Watch for the waking signal as its partner goes dormant.','drowned.sentry'],
 ['sentry','Barnacled sentry','drown-sentry','forge','Striking a sleeper draws retaliation. Guard or Cover its fist to jam the armour next round.','drowned.sentry'],
 ['flare','Flare diver','roster-flare','steel','A burning flare adds 8 damage to hits on its target. Drop the diver carrying the torch first.','drowned.divers'],
 ['diver','Hook diver','drown-diver','steel','A flare paints the target for the entire crew. Protect the marked hero.','drowned.divers'],
 ['engine','Tide Engine','drown-tide-engine','forge','Break the governor to stop intake and cut phase II discharge from 24 to 14. Vent or jam it.','drowned.engine'],
 ['dace','Sluicemaster Dace','drown-dace','steel','He keeps watch beside the pistons. Check his intent as well as the engine’s.','drowned.engine'],
 ['governor','Governor wheel','drown-governor','forge','A small wheel controls a vast machine. Mara can smash the exposed mechanism.'],
 ['bellguard','West bellguard','roster-guard','steel','The tall red shield marks the western rank. At the tower, remove the front guard to strip the rear warden’s protection.','concord.wardens'],
 ['bellward','Bell warden','city-bellward','steel','Water Gate wardens pursue heroes who attack twice in a row. Watch for the third beat.','concord.wardens'],
 ['slag','Slag hound','city-slag','forge','Hot ribs burn attackers. When the pack cools, interrupt Stoke to halve the second hound’s bite.','concord.foundry'],
 ['clerk','Compact clerk','city-clerk','steel','The clerk hunts unbound heroes while the escort attacks other slots. Gust interrupts the stamp.','concord.clerk'],
 ['low','Low chimes','city-low1','forge','Strike down First Low before Second Low to silence High.','concord.drones'],
 ['high','High chime','city-high','forge','It listens for the lower pair. The wrong finishing order heals survivors.','concord.drones'],
 ['hale','Provost Hale','city-hale','steel','Defeat Hale to cut the high note from 28 to 14 damage before defences.','concord.hale'],
 ['bell','Gate Bell','city-bell','forge','In phase II, break the clapper and hold the stair together to prevent reinforcements.','concord.hale'],
 ['clapper','Clapper','city-clapper','forge','Break it to stop Signal and cut High by 8. Mara’s Shatter breaks it in one hit.']
 ];
 const roads=entries.length;entries.push(...Hunts.entries);
 const regions=['Aster Vale','Eastern roads','Saltmere','Drowned Station','Concord','Frostbell Peaks','Glasswind Steppe'];
 const region=i=>regions[entries[i][0].startsWith("glass-")?6:i>=roads+Hunts.entries.length?5:i>=roads?[0,1,2,2,3,3,4,4][i-roads]:[6,11,19,29,38].findIndex(n=>i<n)];
 const has=flag=>flag&&(/^(trail|hunt|frost)\//.test(flag)?state.xpGot.includes(flag):flag.split('.').reduce((x,k)=>x?.[k],state));
 const known=e=>state.species?.includes(e[0])||has(e[5]);
 function witness(c){
  const list=state.species??=[];let changed=false;
  for(const f of visibleFoes(c)){
   const id=f.species||(['greyback','sluiceShell'].includes(c.key)?c.key:c.vale&&f.k==='wolf'?'thorn':/^low[12]$/.test(f.k)?'low':f.k);
   if(!list.includes(id)&&entries.some(e=>e[0]===id)){list.push(id);changed=true}
  }
  if(changed)save();
 }
 function book(entry){
  const n=entries.filter(known).length;
  const heading=entry('Field guide · '+n+' / '+entries.length,'Exploit a weakness for 25% extra damage.');
  const filter=document.createElement('select');filter.setAttribute('aria-label','Filter by region');
  for(const name of ['All regions',...regions])filter.add(new Option(name,name));
  heading.prepend(filter);const groups=[];filter.onchange=()=>{
   for(const [name,el] of groups)el.hidden=filter.selectedIndex>0&&filter.value!==name;
  };
  for(const r of regions){
   const group=entries.filter((e,i)=>region(i)===r),seen=group.filter(known);
   groups.push([r,entry(r+' · '+seen.length+' / '+group.length,seen.length?'':'No sightings recorded.')]);
   for(const [,name,img,aff,note] of seen){
    const weakness=Object.keys(BEATS).find(k=>BEATS[k]===aff);
    const row=entry(name+' · '+aff,'Weak to '+weakness+'. '+note);
    row.className='specimen';groups.push([r,row]);
    const sprite=new Image();sprite.alt='';sprite.loading='lazy';sprite.src=art[img];row.prepend(sprite);
   }
  }
 }
 function goals(){
  const finds=state.xpGot.filter(k=>typeof k==='string'&&k.startsWith('trail/')).length;
  return [
   ['A parcel delivered','Bring Mara her parcel.',state.joined],
   ['Flour for Aster','Get the mill wheel turning.',state.v?.wheel],
   ['Above the clouds','Defeat the Sentinel.',state.bossWon],
   ['A place in line','Make your choice on the Grain Road.',state.choice],
   ['No more tolls','Defeat Captain Harrow.',state.harrowWon],
   ['Open harbour','Defeat Quell.',state.saltmere?.quell],
   ['Still water','Stop the Tide Engine.',state.drowned?.engine],
   ['The last watch','Defeat Hale and the Gate Bell.',state.concord?.hale],
   ['Made to measure','Equip a piece of gear.',state.fitted],
   ['Kitted out','Give one hero a weapon, an armour and an accessory.',state.smithed||Object.keys(state.kit||{}).some(h=>Outfitter.slots.every((_,s)=>Outfitter.worn(h,s)>=0))],
   ['A good eye','Find your first secret.',finds,1],
   ['Off the road','Find every hidden treasure.',finds,15],
   ['Two old roads','Defeat both hidden guardians.',Number(!!has('trail/village/58'))+Number(!!has('trail/grain/73')),2],
   ['Field naturalist','Record 15 opponents.',entries.filter(known).length,15],
   ['Veterans','Reach party level 6.',level(),6],
   ['Practised hands','Learn five skills.',Object.values(state.skills).reduce((a,b)=>a+(b?.length||0),0),5],
   ['Eight warrants','Win every hunt.',Hunts.entries.filter(e=>has(e[5])).length,8]
  ];
 }
 const done=([,,v,n])=>n?v>=n:!!v;
 function medals(entry){
  const all=goals();
  entry('Achievements · '+all.filter(done).length+' / '+all.length,'Recorded for this adventure. Both Grain Road choices count.');
  for(const g of all){
   const [name,desc,v,n]=g;
   const row=entry(name,desc+(n?' · '+Math.min(n,v)+' / '+n:''));
   row.className='illustrated-note '+(done(g)?'earned':'pending');
   row.insertAdjacentHTML('afterbegin',RoadArt.tile(g[0]==='Eight warrants'?'loot12':'seal'+all.indexOf(g)));
   row.querySelector('b').insertAdjacentText('beforeend',done(g)?' · Earned':'');
  }
 }
 let adventure,previous;
 function check(){
  if(!state.xpGot||!state.skills||!state.v)return;
  const all=goals(),unlocked=all.filter(done).map(g=>g[0]);
  if(adventure===state){
   const fresh=unlocked.filter(k=>!previous.includes(k));
   if(fresh.length){
    const owner=state;
    setTimeout(()=>{if(owner!==state)return;
     const msg='Achievement · '+fresh.join(' · '),footer=document.querySelector('.outfitter .counter');
     const seal=fresh[0]==='Eight warrants'?'loot12':'seal'+all.findIndex(g=>g[0]===fresh[0]);
     if(footer){footer.textContent=msg;footer.insertAdjacentHTML('afterbegin',RoadArt.tile(seal,'reward-coin'))}
     else toast(msg,seal)
    },450);
   }
  }
  adventure=state;previous=unlocked;
 }
 return {book,medals,witness,check,register:rows=>entries.push(...rows)};
})();

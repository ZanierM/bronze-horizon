// Read-only. Rebuild from existing quest flags so older saves need no migration.
function roadNotes(save,area){
 const v=save.v||{},s=save.saltmere||{},d=save.drowned||{},c=save.concord||{};
 const story=[],jobs=[];
 const note=(flag,where,text)=>{if(flag)story.unshift([where,text])};
 const job=(to,text)=>jobs.push([to,text]);
 note(true,'Aster','I set out on a delivery for the festival. I know these roads by heart.');
 note(save.joined,'The forge','Mara came with me to find Ada’s missing flour wagon.');
 note(v.ledger,'The old tollhouse','Three seals on a single order. Once, nobody could close a road alone.');
 note(v.wheel,'The mill','We freed the wheel. Water runs towards Aster again.');
 note(save.mage,'The sky road','Ilyan joined us on the road to the eastern gate.');
 note(save.bossWon,'East Gate','We got past the Sentinel. The grain wagons were already moving.');
 note(save.tessa,'Grain Road','Tessa was binding Pell’s arm when we met. She put me to work before she even asked my name.');
 note(save.ch3done&&save.choice,'The crossing',save.choice==='family'?'We sent Wenna and Pip home first. Pell lost his wagon at the toll gate.':'We put the grain first. Hollin ate that night. Wenna and Pip went back to Aster.');
 note(s.mark2,'Cliff Road','A wave and a boat in Wren’s hand. She sailed with the convoy.');
 note(s.recruit,'Saltmere',s.recruit==='pell'?'Pell joined us. The Warden wanted his wagon as well as the boats.':'Wenna came with us to get her family’s boat back.');
 note(s.quell,'The harbour','Quell’s chains are off the boats. The fishing crews can sail again.');
 note(s.mark3,'Lighthouse Point','“THE STATION STILL BREATHES. W.” I’d know that last long stroke anywhere.');
 note(d.ledger,'Ledger Vaults','Three kingdoms agreed to sink the roads so nobody could control them with one bell.');
 note(d.mark4,'The reading desk','Wren’s chalk points east to Concord.');
 note(c.pit,'The Foundry','Mara found the empty mould. Someone moved a bell big enough to leave a pit.');
 note(c.cantor,'The Compact','The Cantor gave me his copy. One passage is missing. He says the stone was broken there.');
 note(c.wren,'Tuning Hall','I found Wren. She stayed to uncouple the gates. The master bell is going to Aster.');
 if(['village','cartroad','pond','riverside','tollhouse','mill'].includes(area)&&save.joined){
  if(!v.ledger)job('tollhouse','Read the keeper’s ledger on the desk.');
  if(!v.door)job('tollhouse','Unbolt the east door for a shortcut to the Reedbank.');
 }
 if(SALTMERE.includes(area)){
  if(s.fevers==='asked')job('saltVillage','Draw fresh water at the village well.');
  if(s.fevers==='water')job('saltFlats','Take the water to the sick salt-rakers with Tessa.');
  if(s.sign==='asked')job('saltHarbour','Recover Linn’s sign at the far end of the quay.');
  if(s.sign==='found')job('saltVillage','Bring the rescued sign back to Linn.');
 }
 if(DROWNED.includes(area)){
  if(d.lung==='asked')job('dVaults','Reach the top store at high tide with Brine.');
  if(d.lung==='herbs')job('dGallery','Take the herbs to Abel with Tessa.');
  if(d.ledger&&!d.valveOrder&&!d.engine)job('dVaults','Copy the valve order beside the reading desk.');
 }
 if(CONCORD.includes(area)&&c.bunk==='ledger')job('cFoundry','Give Jem his letter near the furnace.');
 Hearth.notes(save,note,job);
 Frost.notes(save.frostbell,note,job);
 Glass.notes(save,note,job);
 return {story,jobs};
}
function openRoadBook(fromTitle=false,catchUp=false){
 const area=fromTitle?partyArea():field?.area;
 const {story,jobs}=roadNotes(state,area);
 const dlg=document.createElement('dialog');
 dlg.className='road-book';dlg.setAttribute('aria-label','Rowan’s journal');
 dlg.innerHTML='<header><strong>Rowan’s journal</strong><button type="button">Close</button></header><nav><button>Catch up</button><button>Errands</button><button>Story</button><button>Secrets</button><button>Bestiary</button><button>Achievements</button></nav><section tabindex="0" aria-live="polite"></section>';
 const body=dlg.querySelector('section'),tabs=[...dlg.querySelectorAll('nav button')];
 tabs[1].textContent+=' · '+jobs.length;
 function entry(label,text){
  const p=document.createElement('p'),b=document.createElement('b');
  if(label==='Split sun ☀'){const kite=WindArt.kite(true);kite.className='journal-kite';p.append(kite)}
  b.textContent=label;p.append(b,document.createTextNode(text));body.append(p);return p;
 }
 function show(i){
  tabs.forEach((t,k)=>t.setAttribute('aria-pressed',String(i===k)));
  body.replaceChildren();
  if(i===0){
   const next=entry('Next step',guide(area)?.text||'Continue from your last save.');
   if(area){
    next.className='journal-guide';
    next.insertAdjacentHTML('beforeend',FieldArt.legend());
    next.querySelector('b').insertAdjacentHTML('afterend',routeLegend(area));
    if(!fromTitle&&(state.ended||state.saltmere?.arrived)){
     const go=document.createElement('button');go.textContent=chartNames[goalChart()]||'World map';
     go.onclick=()=>{
      dlg.close();
      showWorldMap(()=>{fieldMenu();openRoadBook(false,true)},null,goalChart(),true);
     };
     next.prepend(go);
    }
   }
   if(area&&areas[area]){
    const note=area==='village'&&state.ch3done?(state.choice==='grain'?'Pip has found a playmate by the bakery.':'Pell is back in Aster without his grain.'):
     area==='saltVillage'&&state.saltmere?.quell?'Seven crews are free to take their boats out again.':
     area==='cRow'&&state.concord?.done?(state.concord.choice==='open'?'The gate is open. Smoke rises behind the granary.':'The convoy is in. Families still wait at the gate.'):'';
    entry(areas[area].name,LivingWorld.report(area)+(note?' · '+note:''));
   }
   if(state.joined){
    const b=document.createElement('button');b.className='pair-link';b.textContent='Shared work · '+Hearth.count(state)+'/5';
    b.onclick=()=>show(6);body.append(b)
   }
   story.slice(0,2).forEach(row=>entry(...row));
  }else if(i===1){
   if(!jobs.length)entry('Local errands','No unfinished errands recorded here. Speak to people along the road.');
   for(const [to,task] of jobs){
    const route=area===to?'Here':routeStep(area,to);
    entry(areas[to]?.name||to,task+' '+(area===to?'You’re here.':route?route+'.':'No open route from here yet.'));
   }
  }else if(i===6){
   entry('Shared work · '+Hearth.count(state)+'/5',Hearth.count(state)===5?'Five towns fly one another’s colours.':'Work with companions in town, even when they are in reserve. Revisit each finished project to hear from them.');
   for(const a of Object.keys(Hearth.sites)){
    const p=Hearth.project(a,state),n=Hearth.picked(state,a);
    if(!n&&!p.ready(state))continue;
    const row=entry(p.pair.join(' & ')+' · '+areas[a].name,n?p.results[n-1]:p.task);
    row.className='pair-entry';
    for(const h of [...p.pair].reverse()){
     const portrait=new Image();portrait.src=art[HEROES[h.toLowerCase()].face];portrait.alt=h;row.prepend(portrait)
    }
    if(n&&state.friendships?.[a]!==true){const tip=document.createElement('em');tip.textContent='Return to '+p.name+' to hear what changed.';row.append(tip)}
    if(n&&state.friendships?.[a]===true){const quote=document.createElement('em');quote.textContent='Shared skill · '+p.skill+' · “'+p.reply[1]+'” — '+p.reply[0];row.append(quote)}
   }
  }else if(i===4)Records.book(entry);else if(i===5)Records.medals(entry);else if(i===3)Trails.notes(entry,area);else story.forEach(row=>entry(...row));
  body.scrollTop=0;
 }
 tabs.forEach((t,i)=>t.onclick=()=>show(i));
 dlg.querySelector('header button').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});
 dlg.addEventListener('keydown',e=>e.stopPropagation());
 document.body.append(dlg);show(fromTitle||catchUp?0:jobs.length?1:0);dlg.showModal();
}

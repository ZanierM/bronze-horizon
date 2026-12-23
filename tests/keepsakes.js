// Saltmere side quests end with keepsakes, listed in Menu › Keepsakes, each with a small battle effect.
// - Finishing each quest (Nessa's order, Ossin's fevers, Linn's sign, the store via Pell or Wenna) names the keepsake.
// - The Menu lists the ones found, with what they do, and hints for the rest; older saves that finished a quest
//   already have its keepsake.
// - In battle: Nessa's net catches the first hero a foe would knock out (1 HP, once a fight); willow bark adds 6 to
//   Tessa's Mend; Linn's gull adds +3 to each hero's first hit; the store's keepsake makes the bell restore half.
// - The Drowned Station's three: sea-lavender (Prepare restores 6), the keeper's whistle (the bell every third round)
//   and the hardtack ration (the bench recovers 5 HP a round), each from its quest, listed under their own heading.
// Usage: node tests/keepsakes.js
const {devices}=require('playwright');const {boot}=require('./h.js');const {saltSetup,startSalt}=require('./salt.js');
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const dev={...devices['iPhone 13 landscape'],deviceScaleFactor:1};
 // Advance dialogue; with stopAt, stop when a choice with that text appears (choices are dialogue screens too).
 const talkThrough=async(page,stopAt)=>{for(let i=0;i<30&&await page.evaluate(()=>mode==='dialog');i++){if(stopAt&&await page.locator('#panel .actions button',{hasText:stopAt}).count())return;const adv=page.locator('#panel button.dialog-advance');if(await adv.count())await adv.first().click();else await page.locator('#panel .actions button').first().click();await page.waitForTimeout(120)}};
 // Waits for the spot to exist: under a busy machine an area can take longer than a fixed pause to set up.
 // The message after a quest, read once the area has finished loading (a busy machine can show Loading… first).
 const panelText=async page=>{await page.waitForFunction(()=>mode!=='loading',null,{timeout:15000});return page.evaluate(()=>document.querySelector('#panel p')?.textContent||'')};
 const useSpot=async(page,label)=>{await page.waitForFunction(l=>mode==='field'&&field?.spots?.some(s=>s.label===l&&(!s.when||s.when())),label,{timeout:15000});
  await page.evaluate(l=>{const s=field.spots.find(s=>s.label===l&&(!s.when||s.when()));s.act()},label);await page.waitForTimeout(250)};
 const village=async(page,flags)=>{await page.evaluate(f=>{Object.assign(state.saltmere,f);save();openFieldNow('saltVillage',50)},flags);await page.waitForTimeout(900)};
 // The quests, as a player finishes them.
 for(const recruit of ['pell','wenna']){
  const {browser,page,errors}=await boot({save:null,device:dev});await saltSetup(page,{kind:'crabs',recruit});await page.waitForFunction(()=>mode==='field',null,{timeout:15000});
  const done=[];
  // Nessa's forged order.
  await village(page,{});await useSpot(page,'Check Nessa’s order');await talkThrough(page,'Show Nessa the duplicate seal');
  await page.locator('#panel .actions button',{hasText:'Show Nessa the duplicate seal'}).click();await page.waitForTimeout(200);await talkThrough(page);
  done.push(['net',await panelText(page)]);
  // Ossin's fevers: ask, fill the pot, treat the rakers on the flats.
  await village(page,{});await useSpot(page,'Ask about the fevers');await talkThrough(page);await village(page,{});await useSpot(page,'Fill a pot at the well');await talkThrough(page);
  await page.evaluate(()=>{openFieldNow('saltFlats',20)});await page.waitForTimeout(900);await useSpot(page,'Check the salt-rakers');await talkThrough(page);
  done.push(['bark',await panelText(page)]);
  // Linn's sign: found at the harbour, returned at the inn.
  await village(page,{sign:'found'});await useSpot(page,'Return the inn sign');await talkThrough(page);
  done.push(['gull',await panelText(page)]);
  // The store: Pell moves the crate on the quay, or Wenna opens the store in the village.
  if(recruit==='pell'){await page.evaluate(()=>{Object.assign(state.saltmere,{cutters:true,quell:true,brine:true,flats:true});save();openFieldNow('saltHarbour',20)});await page.waitForTimeout(900);await useSpot(page,'Pell · Move the heavy crate')}
  else{await village(page,{});await useSpot(page,'Ask Wenna about the locked store')}
  await talkThrough(page);done.push(['stores',await panelText(page)]);
  for(const [id,msg] of done)check(/Keepsake: .+\(Menu › Keepsakes\)/.test(msg||''),recruit+' save · '+id+': finishing the quest names the keepsake: '+(msg||'').slice(0,140));
  // The Menu lists all four.
  await page.evaluate(()=>{if(mode!=='field')backToField()});await page.waitForTimeout(300);
  await page.evaluate(()=>fieldMenu());await page.locator('#panel .actions button',{hasText:'Keepsakes'}).click();await page.waitForTimeout(200);
  const menu=await page.evaluate(()=>document.querySelector('#panel').innerText);
  check(/4 of 4/.test(menu)&&/Nessa’s spare net/.test(menu)&&/Willow bark/.test(menu)&&/Linn’s painted gull/.test(menu)&&(recruit==='pell'?/Coil of dry rope/:/spare cloth/).test(menu),recruit+' save: Menu › Keepsakes lists all four with what they do');
  check(!errors.length,recruit+' errors '+errors);await browser.close()}
 // An older save that finished two quests before keepsakes existed: they're listed, the rest are hinted.
 {const {browser,page,errors}=await boot({save:null,device:dev});await saltSetup(page,{kind:'crabs'});await page.waitForFunction(()=>mode==='field',null,{timeout:15000});
  await page.evaluate(()=>{Object.assign(state.saltmere,{forgery:true,sign:'done'});save();fieldMenu()});await page.locator('#panel .actions button',{hasText:'Keepsakes'}).click();await page.waitForTimeout(200);
  const menu=await page.evaluate(()=>document.querySelector('#panel').innerText);
  check(/2 of 4/.test(menu)&&/Nessa’s spare net/.test(menu)&&/Linn’s painted gull/.test(menu)&&(menu.match(/Not yet found/g)||[]).length===2,'older save: the two finished quests’ keepsakes are listed, the other two hinted');
  check(!errors.length,'old save errors '+errors);await browser.close()}
 // The effects in battle.
 {const {browser,page,errors}=await boot({save:null,device:dev});await saltSetup(page,{kind:'crabs'});
  await page.evaluate(()=>{Object.assign(state.saltmere,{forgery:true,fevers:'done',sign:'done',stores:true,pellShown:true});save()});await startSalt(page,'crabs');
  const r=await page.evaluate(async()=>{const c=combat,out={};
   out.charm=c.heroes.every(h=>h.charm===3);
   const H=c.heroes[0],f=c.foes.find(f=>!f.shell)||c.foes[1];const h1=heroDamage(c,H,'attack',f);out.first=h1.bonus.join(',');H.charm=0;out.second=heroDamage(c,H,'attack',f).bonus.join(',');
   // Nessa's net: Mara at 5 HP takes a claw, then Tessa at 5 HP takes one too.
   const mara=c.heroes.findIndex(h=>h.id==='mara'),tessa=c.heroes.findIndex(h=>h.id==='tessa');
   c.heroes[mara].hp=5;out.caught=takeHit(c,c.heroes[mara],14);out.maraHp=c.heroes[mara].hp;c.heroes[tessa].hp=5;out.caught2=takeHit(c,c.heroes[tessa],14);out.tessaHp=c.heroes[tessa].hp;
   // The bell with the store's keepsake.
   c.bench.forEach(b=>b.hp=1);c.round=5;await bellToll(c);out.bench=c.bench.map(b=>[b.hp,b.max]);
   return out});
  check(r.charm&&/Linn’s gull \+3/.test(r.first)&&!/gull/.test(r.second),'Linn’s gull: +3 on each hero’s first hit only: '+r.first+' | then: '+r.second);
  check(r.caught&&r.maraHp===1&&!r.caught2&&r.tessaHp===0,'Nessa’s net: catches the first knockout at 1 HP, once a fight');
  check(r.bench.every(([hp,max])=>hp===1+Math.ceil(max/2)||hp===max),'the store’s keepsake: the bell restores half: '+JSON.stringify(r.bench));
  // Willow bark: Tessa's Mend heals 6 more.
  const heal=await page.evaluate(async()=>{const c=combat;const t=c.heroes.findIndex(h=>h.id==='tessa');c.heroes.forEach(h=>{h.hp=10});c.heroes[t].hp=10;c.actor=t;c.cd[t]=0;busy=false;c.step='cmd';
   const before=c.heroes.map(h=>h.hp);await act('skill');return c.heroes.map((h,i)=>h.hp-before[i])});
  check(heal.some(n=>n===30||n===18),'willow bark: Tessa’s Mend heals 6 more (Poultice 30, Field Kit 18): '+heal.join(','));
  check(!errors.length,'battle errors '+errors);await browser.close()}
 // The Drowned Station's three: finished through the real spots, listed under their own heading, and their effects.
 const SALT_DONE={arrived:1,mark2:1,gulls:1,brineMet:1,flats:1,cutters:1,quell:1,brine:1,cantor:1,mark3:1,done:1,pellShown:1,wennaShown:1};
 for(const recruit of ['pell','wenna']){
  const {browser,page,errors}=await boot({save:null,device:dev});
  await page.evaluate(([S,recruit])=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:recruit==='wenna'?'family':'grain',party:['rowan','mara','tessa'],xp:1200});state.saltmere={...S,recruit};state.drowned={arrived:1,landed:1,tide:'high',lampreys:1,ione:1};save()},[SALT_DONE,recruit]);
  const open=async(area,x)=>{await page.evaluate(([a,x])=>openFieldNow(a,x),[area,x]);await page.waitForTimeout(900)};
  const msg=()=>panelText(page);
  const done=[];
  // The damp lung: Abel asks, Brine rows up to the top store at high tide, Tessa treats him.
  await open('dGallery',60);await useSpot(page,'Talk to the coughing keeper');await talkThrough(page);
  // Brine rows the punt up first (a short animation), then the dialogue starts.
  await open('dVaults',40);await useSpot(page,'Brine · Row up to the top store');await page.waitForFunction(()=>mode==='dialog',null,{timeout:8000});await talkThrough(page);
  await open('dGallery',60);await useSpot(page,'Tessa · Treat Abel');await talkThrough(page);done.push(['lavender',await msg()]);
  // A voice in the pipes: Ilyan listens, finds the pump-room pipe, and talks Sella out at low tide.
  await open('dPipes',40);await useSpot(page,'Ilyan · Listen at the pipes');await talkThrough(page);
  await useSpot(page,'Ilyan · Find the trapped keeper');await page.locator('#panel .actions button',{hasText:'Pump-room pipe'}).click();await page.waitForTimeout(200);await talkThrough(page);
  await page.evaluate(()=>{state.drowned.tide='low';save()});await open('dPipes',40);await useSpot(page,'Ilyan · Guide the keeper out');await talkThrough(page);done.push(['whistle',await msg()]);
  // The stores: Pell hauls the boat's stores up, or Wenna reads the names on the Saltmere sacks.
  if(recruit==='pell'){await open('dChannel',70);await useSpot(page,'Pell · Haul the boat’s stores up')}
  else{await open('dGallery',70);await useSpot(page,'Wenna · Read the names on the sacks')}
  await talkThrough(page);done.push(['hardtack',await msg()]);
  for(const [id,m] of done)check(/Keepsake: .+\(Menu › Keepsakes\)/.test(m),'station, '+recruit+' save · '+id+': finishing the quest names the keepsake: '+m.slice(0,120));
  await page.evaluate(()=>{if(mode!=='field')backToField();fieldMenu()});await page.locator('#panel .actions button',{hasText:'Keepsakes'}).click();await page.waitForTimeout(200);
  const menu=await page.evaluate(()=>document.querySelector('#panel').innerText);
  check(/3 of 7/.test(menu)&&/THE DROWNED STATION/i.test(menu)&&/Dried sea-lavender/.test(menu)&&/brass whistle/.test(menu)&&/Hardtack ration/.test(menu),'station, '+recruit+' save: Menu › Keepsakes lists the station’s three under their own heading');
  check(!errors.length,'station '+recruit+' errors '+errors);await browser.close()}
 // Their effects in battle: the whistle calls the bell every third round, the lavender adds 6 HP to Prepare, the
 // hardtack feeds the bench 5 HP a round.
 {const {browser,page,errors}=await boot({save:null,device:dev});
  await page.evaluate(S=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:1200});state.saltmere={...S,recruit:'pell'};state.drowned={arrived:1,tide:'low',lung:'done',trapped:'done',stores:1};save();startBattle('drowned',{kind:'sentry'})},SALT_DONE);
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:15000});await page.waitForTimeout(400);
  const r=await page.evaluate(async()=>{const c=combat,out={every:bellEvery(),bellIn:bellIn(c)};
   c.bench.forEach(b=>b.hp=10);benchMeal(c);out.bench=c.bench.map(b=>b.hp);
   const t=c.heroes.findIndex(h=>h.id==='tessa');c.heroes.forEach(h=>h.hp=20);c.actor=t;busy=false;c.step='cmd';await act('prepare');out.prep=c.heroes.map(h=>h.hp);return out});
  check(r.every===3&&r.bellIn===3,'the keeper’s whistle: the bell tolls every third round ('+r.every+', next in '+r.bellIn+')');
  check(r.bench.every(h=>h===15),'hardtack: the bench recovers 5 HP a round: '+r.bench);
  check(r.prep.every(h=>h===26),'sea-lavender: Prepare also restores 6 HP: '+r.prep);
  check(!errors.length,'station battle errors '+errors);await browser.close()}
 {const {browser,page}=await boot({save:null});
  const items=await page.evaluate(()=>{state.concord={arrived:1,burns:'done',bunk:'done',crew:'done'};keepsakeMenu(()=>{});return panel.innerText});
  check(/blackened salve tin/i.test(items)&&/crimson ration token/i.test(items)&&/amended crew list/i.test(items),'three Concord keepsakes in Menu');await browser.close()}
 console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

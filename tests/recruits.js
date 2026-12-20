// Recruits join in a scene and show their battle role in their first fight.
// - Pell (grain road choice) and Wenna (family choice): the village scene shows who they are, and the join message says
//   what they do in battle. Their first fight opens with their move (Pell's cart halves the party's next hits; Wenna's
//   call adds +4 to everyone's next hit), says how to use it again, and doesn't repeat in the next fight.
// - Brine: in the eel fight, while she's still a guest, the eel first dives as usual (the fight's lesson), then as it
//   resurfaces her harpoon drags it into the shallows, open (+6) for that round; after Quell she joins saying what
//   her line does.
// Usage: node tests/recruits.js
const {devices}=require('playwright');const {boot,talk}=require('./h.js');const {saltSetup,startSalt}=require('./salt.js');
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const dev={...devices['iPhone 13 landscape'],deviceScaleFactor:1};
 const lines=async page=>{const seen=[];for(let i=0;i<40&&await page.evaluate(()=>mode==='dialog');i++){seen.push(await page.evaluate(()=>(document.querySelector('#panel h2')?.textContent||'')+': '+(document.querySelector('#panel p')?.textContent||'')));
  const adv=page.locator('#panel button.dialog-advance');if(await adv.count())await adv.first().click();else await page.locator('#panel .actions button').first().click();await page.waitForTimeout(150)}return seen};
 for(const id of ['pell','wenna']){
  const {browser,page,errors}=await boot({save:null,device:dev});
  // The village, before anyone has joined.
  await saltSetup(page,{kind:'crabs',recruit:id});await page.waitForFunction(()=>mode==='field'&&field?.area==='saltCliff',null,{timeout:15000});
  await page.evaluate(()=>{Object.assign(state.saltmere,{recruit:undefined,gulls:true});save();openFieldNow('saltVillage',70)});await page.waitForTimeout(1200);
  await page.evaluate(id=>{const s=field.spots.find(s=>s.label==='Talk to '+HEROES[id].name);s.act()},id);await page.waitForTimeout(300);
  const said=await lines(page),note=await page.evaluate(()=>document.querySelector('#panel p')?.textContent||'');
  check(said.length>=6,id+': joins in a scene ('+said.length+' lines)');
  check(id==='pell'?said.some(t=>/downhill end/.test(t))&&said.some(t=>/lifts the corner of the wagon/.test(t)):said.some(t=>/Wenna whistles once/.test(t))&&said.some(t=>/whole quay pulls together/.test(t)),id+': the scene shows who they are');
  check(id==='pell'?/shields the party/.test(note):/rallies the party/.test(note),id+': the join message names their role: '+note);
  // First fight after joining: the opening move, from the bench, with how to use it again.
  await startSalt(page,'crabs').catch(()=>{});
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat.step==='cmd',null,{timeout:20000});
  const st=await page.evaluate(()=>({shield:combat.heroes.every(h=>h.cartShield),rally:combat.heroes.every(h=>h.rally===4),bench:combat.bench.map(b=>b.id),shown:state.saltmere}));
  check(id==='pell'?st.shield:st.rally,id+': the first fight opens with their move on the whole line ('+(id==='pell'?'cart shield':'rally +4')+')');
  check(st.bench.includes(id),id+' starts on the bench');
  check(await page.evaluate(id=>!!state.saltmere[id+'Shown'],id),id+': the opening is remembered');
  await page.evaluate(()=>startBattle('saltmere',{kind:'eel'}));await page.waitForTimeout(400);
  check(await page.evaluate(id=>!/sets the cart|calls the line/.test(document.querySelector('#panel h2')?.textContent||''),id),id+': the next fight doesn’t repeat it');
  check(!errors.length,id+' errors '+errors);await browser.close()}
 // The opening beat's words, read on a fresh save while it shows.
 for(const id of ['pell','wenna']){
  const {browser,page,errors}=await boot({save:null,device:dev});await saltSetup(page,{kind:'crabs',recruit:id});await page.waitForTimeout(500);
  await page.evaluate(()=>startBattle('saltmere',{kind:'crabs'}));
  await page.waitForFunction(()=>mode==='encounter'&&/sets the cart|calls the line/.test(document.querySelector('#panel h2')?.textContent||''),null,{timeout:15000}).catch(()=>{});
  const t=await page.evaluate(()=>document.querySelector('#panel h2')?.textContent+': '+document.querySelector('#panel p')?.textContent);
  check(id==='pell'?/next hits are halved/.test(t)&&/Tag brings him in with Cart Block/.test(t):/\+4/.test(t)&&/Tag brings her in with Rally Call/.test(t),id+': the opening says what it did and how to do it again: '+t);
  check(!errors.length,id+' beat errors '+errors);await browser.close()}
 // Brine and the eel.
 {const {browser,page,errors}=await boot({save:null,device:dev});await saltSetup(page,{kind:'eel'});await startSalt(page,'eel');
  const play=async round=>{for(let i=0;i<80&&await page.evaluate(r=>mode==='encounter'&&combat.round<r,round);i++){if(await page.evaluate(()=>!busy&&combat.step==='cmd'))await page.locator('#panel .actions button',{hasText:'Guard'}).first().click();else await page.keyboard.press('Enter');await page.waitForTimeout(150)}};
  await play(2);
  check(await page.evaluate(()=>combat.foes[0].submerged&&!combat.hauled),'eel: its first dive is its own (the lesson: Guard while it’s under)');
  await play(3);
  const r3=await page.evaluate(()=>({sub:combat.foes[0].submerged,open:combat.foes[0].exposed,chip:combat.foes[0].plan.chip,title:document.querySelector('#panel h2')?.textContent,text:document.querySelector('#panel p')?.textContent}));
  check(!r3.sub&&r3.open&&/Hauled up|^Open · /.test(r3.chip),'eel: as it resurfaces Brine drags it into the open: '+JSON.stringify(r3));
  check(/Brine’s harpoon/.test(r3.title)&&/Pulling foes into reach is what Brine does/.test(r3.text),'eel: the fight says it was Brine, and what she does: '+r3.title);
  await page.evaluate(()=>{combat.foes[0].hp=combat.foes[0].max});await play(5);
  check(await page.evaluate(()=>combat.round!==5||!combat.foes[0].exposed),'eel: Brine helps once (it isn’t hauled again)');
  check(!errors.length,'eel errors '+errors);await browser.close()}
 // Brine joins after Quell, saying what her line does.
 {const {browser,page,errors}=await boot({save:null,device:dev});await saltSetup(page,{kind:'quell'});await startSalt(page,'quell');
  await page.evaluate(()=>{const c=combat;c.foes.forEach(f=>{f.hp=0});battleVictory(c)});
  await page.waitForFunction(()=>mode==='victory',null,{timeout:8000});await page.locator('#panel .actions button',{hasText:'Continue'}).click();await page.waitForTimeout(1200);
  const said=await lines(page),note=await page.evaluate(()=>document.querySelector('#panel p')?.textContent||'');
  check(said.some(t=>/my line will pull it to you/.test(t)),'Brine: joins saying what her line does');
  check(/harpoon pulls foes into reach/.test(note)&&await page.evaluate(()=>!!state.saltmere.brine),'Brine: the join message names her role: '+note);
  check(!errors.length,'brine errors '+errors);await browser.close()}
 console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

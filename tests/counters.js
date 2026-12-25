// Counters and outcomes. The Briar Hounds: the horse's panic meter, the hound going for her marked, and the intent line
// saying she bolts on the next snap; and the victory card says whether she was saved or lost, apart from the win. Quell's hook: before acting the
// short line names the counter this party still has (Rowan's Cover while he hasn't acted, else Signal Brine); once
// set, his label says so; and his turn says whether it worked. Usage: node tests/counters.js
const {devices}=require('playwright');const {boot}=require('./h.js');
(async()=>{const out=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)out.push(m)};
 for(const saved of [true,false]){
  const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});
  await page.evaluate(()=>{state.joined=true;startValeNow("hounds")});await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});await page.waitForTimeout(400);
  const w=await page.evaluate(()=>({horse:document.querySelector('.horse-status')?.textContent||'',hound:[...document.querySelectorAll('.intent')].map(e=>e.className+'|'+e.textContent).find(t=>/→ Horse/.test(t))||'',short:document.querySelector('.sum-short')?.textContent||''}));
  // The labels stay short (a panic meter on the horse, "→ Horse" on the hound); the intent line spells it out.
  if(saved){check(/Panic ◆◇/.test(w.horse),'hounds: the horse’s label shows her panic one snap from bolting: '+w.horse);
   check(/danger counts\|→ Horse/.test(w.hound),'hounds: the hound going for her is marked: '+w.hound);
   check(/Snap → horse · she bolts/.test(w.short),'hounds: the intent line says what happens: '+w.short);
   check(/she bolts/.test(w.short),'hounds: the short line carries the warning: '+w.short)}
  await page.evaluate(s=>{const c=combat;if(!s)c.horse.bolted=true;c.foes.forEach(f=>f.hp=0);battleVictory(c)},saved);
  await page.waitForFunction(()=>mode==='victory',null,{timeout:8000});
  const card=await page.evaluate(()=>document.querySelector('#panel').innerText);
  check(saved?/Horse saved/.test(card)&&/Saved the cart horse/.test(card):/Horse lost/.test(card)&&!/Saved the cart horse/.test(card),'hounds: the victory card says the horse was '+(saved?'saved':'lost')+': '+card.replace(/\n+/g,' | '));
  check(!errors.length,'hounds errors '+errors);await browser.close()}
 for(const counter of ['brine','cover','none']){
  const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});
  await page.evaluate(()=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:800,lineup:null,seenPlainHit:true});state.saltmere={arrived:1,mark2:1,recruit:'pell',brineMet:1,brine:1};save();startBattle('saltmere',{kind:'quell'})});
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
  // Jump to the hook round, aimed at Mara, with Rowan to act first.
  await page.evaluate(()=>{const c=combat;c.round=2;c.def.plans(c);c.foes[0].plan.t=c.heroes.findIndex(h=>h.id==='mara');c.foes[0].plan.chip='Hook → Mara';c.actor=0;renderBattle()});await page.waitForTimeout(300);
  const S=()=>page.evaluate(()=>({short:document.querySelector('.sum-short')?.textContent||'',label:[...document.querySelectorAll('.intent')].map(e=>e.textContent).find(t=>/Hook/.test(t))||'',panel:document.querySelector('#panel')?.innerText||'',actor:combat.heroes[combat.actor]?.id,busy}));
  let s=await S();check(/Hook 36 → Mara · Rowan can Cover/.test(s.short),counter+': on Rowan’s turn the line names his Cover: '+s.short);
  const press=async t=>{await page.locator('#panel .actions button',{hasText:t}).first().click();await page.waitForTimeout(250)};
  const settle=async()=>{for(let i=0;i<40&&await page.evaluate(()=>busy||mode!=='encounter'||combat.step!=='cmd');i++){await page.keyboard.press('Enter');await page.waitForTimeout(150)}};
  if(counter==='brine'){await press('Signal Brine');await settle();s=await S();
   check(/Brine ready/.test(s.label)&&/Brine will knock it clear/.test(s.short),'brine: after Signal Brine the label and line say it is set: '+s.label+' | '+s.short)}
  else if(counter==='cover'){await press('Skill');await press('Cover');await settle();s=await S();
   check(/Rowan covering/.test(s.label)&&/Rowan will cut the line/.test(s.short),'cover: after Cover the label and line say it is set: '+s.label+' | '+s.short)}
  else{await press('Guard');await settle();s=await S();check(/Signal Brine/.test(s.short),'none: once Rowan has acted, the line offers Signal Brine: '+s.short)}
  // Everyone else guards; then read Quell's turn.
  let log='';for(let i=0;i<60&&!/E2:/.test(log);i++){if(await page.evaluate(()=>mode==='encounter'&&!busy&&combat?.step==='cmd'&&combat.round===2))await press('Guard');else await page.keyboard.press('Enter');await page.waitForTimeout(300);log=await page.evaluate(()=>(window.__log||[]).join(' | '))}
  const want={brine:/Brine’s harpoon knocks the hook clear/,cover:/Rowan steps in and cuts the line/,none:/The hook lifts Mara/}[counter];
  check(want.test(log),counter+': Quell’s turn says what happened: '+log.slice(-160));
  check(!errors.length,counter+' errors '+errors);await browser.close()}
 console.log(out.length?'FAILED '+out.length:'all passed');process.exit(out.length?1:0)})();

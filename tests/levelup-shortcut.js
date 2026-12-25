// The level-up card offers one upgrade directly. After the Briar Hounds take the party to level 2:
// - "View <skill>" opens Skills on that skill, saying what it does with an example, it is learned, and closing Skills
//   returns to the same card, now saying what was learned and offering the next hero's upgrade; Continue then carries
//   on to the field.
// - Continue without spending leaves the points for later (the Menu badge shows them).
// - Reloading while the card is up doesn't pay the fight's XP again or show the card twice.
// In every path the hounds' XP and the horse's XP are paid exactly once. Usage: node tests/levelup-shortcut.js
const {devices}=require('playwright');const {boot,talk}=require('./h.js');
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const win=async page=>{await page.evaluate(()=>{state.joined=true;state.v.wagon=1;state.xp=60;state.xpGot=state.xpGot||[];save();startValeNow('hounds')});
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
  await page.evaluate(()=>{const c=combat;c.foes.forEach(f=>f.hp=0);battleVictory(c)});
  await page.waitForFunction(()=>mode==='victory'&&document.querySelector('#panel.victory-card'),null,{timeout:8000});await page.waitForTimeout(200)};
 const card=page=>page.evaluate(()=>({text:document.querySelector('#panel').innerText,buttons:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}));
 const xpOnce=page=>page.evaluate(()=>({xp:state.xp,hounds:state.xpGot.filter(x=>x==='hounds').length,horse:state.xpGot.filter(x=>x==='horse').length,dupes:state.xpGot.filter((x,i,a)=>a.indexOf(x)!==i)}));
 // Spend from the card.
 {const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});await win(page);
  let k=await card(page);const view=k.buttons.find(b=>/^View /.test(b));
  check(!!view&&k.buttons.includes('Continue'),'the level-up card offers one upgrade beside Continue: '+k.buttons.join(' | '));
  check(/can learn .+\. \S/s.test(k.text),'the card names the upgrade and what it does: '+k.text.replace(/\n+/g,' | '));
  await page.locator('#panel .actions button',{hasText:view}).click();await page.waitForTimeout(300);
  const sk=await page.evaluate(()=>({mode,compare:document.querySelector('.skills .sk-compare')?.innerText||''}));
  check(sk.mode==='skills'&&sk.compare.includes(view.slice(5))&&/Learn /.test(sk.compare)&&/In battle: /.test(sk.compare),'View opens Skills on that skill, with what it does and an example: '+sk.compare.replace(/\n+/g,' | '));
  await page.locator('.skills .sk-learn').click();await page.waitForTimeout(150);
  const learned=await page.evaluate(()=>Object.values(state.skills).flat());
  check(learned.length===1,'a skill is learned: '+learned);
  await page.locator('.skills .sk-close').click();await page.waitForTimeout(300);
  k=await card(page);
  check(await page.evaluate(()=>mode==='victory'),'closing Skills returns to the victory card');
  check(/Learned: /.test(k.text),'the card says what was learned: '+k.text.replace(/\n+/g,' | '));
  check(k.buttons.some(b=>/^View /.test(b)&&b!==view),'and offers the next hero’s upgrade: '+k.buttons.join(' | '));
  await page.locator('#panel .actions button',{hasText:'Continue'}).click();
  // The fight started from the title, so the field's art may still be loading.
  await page.waitForFunction(()=>mode!=='loading'&&mode!=='victory',null,{timeout:15000});await talk(page);
  check(await page.evaluate(()=>mode==='field'),'Continue carries on to the field');
  const x=await xpOnce(page);check(x.xp===140&&x.hounds===1&&x.horse===1&&!x.dupes.length,'XP paid once: '+JSON.stringify(x));
  check(!errors.length,'errors '+errors);await browser.close()}
 // Continue without spending.
 {const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});await win(page);
  await page.locator('#panel .actions button',{hasText:'Continue'}).click();
  // The first walk loads the field atlases, so wait past the loading screen.
  await page.waitForFunction(()=>mode!=='loading',null,{timeout:15000});await talk(page);
  const r=await page.evaluate(()=>({mode,points:partyIds().map(h=>points(h)),badge:document.querySelector('#skills-toggle')?.textContent}));
  check(r.mode==='field'&&r.points.some(p=>p>0),'Continue leaves the points for later: '+JSON.stringify(r));
  const x=await xpOnce(page);check(x.xp===140&&x.hounds===1&&x.horse===1&&!x.dupes.length,'XP paid once: '+JSON.stringify(x));
  check(!errors.length,'errors '+errors);await browser.close()}
 // Reload while the card is up, then Continue from the title.
 {const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});await win(page);
  const x0=await xpOnce(page);await page.reload();await page.waitForFunction(()=>mode==='title',null,{timeout:15000});
  await page.locator('#panel button',{hasText:'Continue'}).click();await page.waitForTimeout(1500);await talk(page);
  const x=await xpOnce(page),again=await page.evaluate(()=>mode==='victory');
  check(!again&&x.xp===x0.xp&&x.hounds===1&&x.horse===1&&!x.dupes.length,'after a reload the card isn’t shown again and XP isn’t paid twice: '+JSON.stringify({x0,x,mode:await page.evaluate(()=>mode)}));
  check(!errors.length,'errors '+errors);await browser.close()}
 console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

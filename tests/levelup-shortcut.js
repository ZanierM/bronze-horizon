// The level-up card offers Skills directly. After the Briar Hounds take the party to level 2:
// - Spend skill points opens Skills, a skill is learned, and closing Skills returns to the same card, now saying what
//   was learned; Continue then carries on to the field.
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
  let k=await card(page);
  check(k.buttons.includes('Spend skill points')&&k.buttons.includes('Continue'),'the level-up card offers Spend skill points beside Continue: '+k.buttons.join(' | '));
  check(/can learn .+\. .+In battle: /s.test(k.text)&&/Next, at level \d/.test(k.text),'the card names a skill to learn now, what it does in battle, and the next one: '+k.text.replace(/\n+/g,' | '));
  await page.locator('#panel .actions button',{hasText:'Spend skill points'}).click();await page.waitForTimeout(300);
  check(await page.evaluate(()=>mode==='skills'&&!!document.querySelector('.skills')),'Spend skill points opens Skills');
  await page.locator('.skills .sk-node.open').first().click();await page.waitForTimeout(150);
  await page.locator('.skills .sk-learn').click();await page.waitForTimeout(150);
  const learned=await page.evaluate(()=>Object.values(state.skills).flat());
  check(learned.length===1,'a skill is learned: '+learned);
  await page.locator('.skills .sk-close').click();await page.waitForTimeout(300);
  k=await card(page);
  check(await page.evaluate(()=>mode==='victory'),'closing Skills returns to the victory card');
  check(/Learned: |skill point to spend/.test(k.text),'the card says what was learned or what is left: '+k.text.replace(/\n+/g,' | '));
  await page.locator('#panel .actions button',{hasText:'Continue'}).click();await talk(page);
  check(await page.evaluate(()=>mode==='field'),'Continue carries on to the field');
  const x=await xpOnce(page);check(x.xp===140&&x.hounds===1&&x.horse===1&&!x.dupes.length,'XP paid once: '+JSON.stringify(x));
  check(!errors.length,'errors '+errors);await browser.close()}
 // Continue without spending.
 {const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});await win(page);
  await page.locator('#panel .actions button',{hasText:'Continue'}).click();await talk(page);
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

// One press for a routine attack: Attack strikes the lone Milljaw at once on touch, keyboard and fast speed, while
// the Briar Hounds keep their target screen (choose either hound, read the preview, back out, confirm) and the
// submerged eel still asks first and warns that it bites back. Usage: node tests/quick-attacks.js
const {devices}=require('playwright');const {boot}=require('./h.js');
(async()=>{const out=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)out.push(m)};
 for(const [name,dev,fast,how] of [['touch',{...devices['iPhone 13 landscape'],deviceScaleFactor:1},false,'tap'],['keyboard',{viewport:{width:1280,height:800}},false,'key'],['touch fast',{...devices['iPhone 13 landscape'],deviceScaleFactor:1},true,'tap']]){
  const {browser,page,errors}=await boot({save:null,device:dev});
  await page.evaluate(f=>{state.fast=f;startValeNow("milljaw")},fast);await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
  const hp0=await page.evaluate(()=>combat.foes[0].hp),t0=Date.now();
  if(how==='tap')await page.locator('#panel .actions button',{hasText:'Attack'}).tap();
  else{await page.locator('#panel .actions button',{hasText:'Attack'}).focus();await page.keyboard.press('Enter')}
  await page.waitForTimeout(150);
  const s=await page.evaluate(()=>({step:combat.step,busy,hp:combat.foes[0].hp,title:document.querySelector('#panel h2')?.textContent}));
  check(s.step!=='target'&&s.busy,name+': one Attack press strikes the lone Milljaw (no target screen): '+JSON.stringify(s));
  await page.waitForFunction(h=>combat.foes[0].hp<h,hp0,{timeout:5000}).catch(()=>{});
  check(await page.evaluate(h=>combat.foes[0].hp<h,hp0),name+': the Milljaw took damage');
  await page.waitForFunction(()=>!busy&&combat?.actor===1,null,{timeout:8000}).catch(()=>{});
  console.log('      '+name+': back to a command menu after '+(Date.now()-t0)+' ms');
  check(!errors.length,name+' errors '+errors);await browser.close()}
 // Hounds: two targets, so the target screen stays, with a preview, and Back returns to the commands.
 {const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});
  await page.evaluate(()=>{state.joined=true;startValeNow("hounds")});await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
  await page.locator('#panel .actions button',{hasText:'Attack'}).tap();await page.waitForTimeout(250);
  let s=await page.evaluate(()=>({step:combat.step,sel:combat.sel,txt:document.querySelector('#panel').innerText}));
  check(s.step==='target'&&/dmg/.test(s.txt),'hounds: Attack opens the target screen with a damage preview: '+s.txt.replace(/\n/g,' | '));
  await page.locator('#panel .actions button',{hasText:'▶'}).tap();await page.waitForTimeout(200);
  const sel2=await page.evaluate(()=>combat.sel);check(sel2!==s.sel,'hounds: ▶ moves to the other hound ('+s.sel+' → '+sel2+')');
  await page.locator('#panel .actions button',{hasText:'Back'}).tap();await page.waitForTimeout(200);
  check(await page.evaluate(()=>combat.step==='cmd'&&!busy&&combat.foes.every(f=>f.hp===f.max)),'hounds: Back returns to the commands without attacking');
  await page.locator('#panel .actions button',{hasText:'Attack'}).tap();await page.waitForTimeout(200);
  await page.locator('#panel .actions button',{hasText:'Confirm'}).tap();await page.waitForTimeout(300);
  check(await page.evaluate(()=>busy||combat.foes.some(f=>f.hp<f.max)),'hounds: Confirm attacks the chosen hound');
  check(!errors.length,'hounds errors '+errors);await browser.close()}
 // Eel: under the water it bites anyone who strikes it, so the lone target still asks first.
 {const {browser,page,errors}=await boot({save:null,device:{...devices['iPhone 13 landscape'],deviceScaleFactor:1}});
  await page.evaluate(()=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:800,lineup:null});state.saltmere={arrived:1,mark2:1,recruit:'pell',brineMet:1};save();startBattle('saltmere',{kind:'eel'})});
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
  await page.evaluate(()=>{const c=combat;c.round=2;c.def.plans(c);renderBattle()});await page.waitForTimeout(300);
  await page.locator('#panel .actions button',{hasText:'Attack'}).tap();await page.waitForTimeout(250);
  const e=await page.evaluate(()=>({step:combat.step,sub:combat.foes[0].submerged,txt:document.querySelector('#panel').innerText}));check(e.step==='target'&&/underwater|0 dmg/.test(e.txt),'eel: striking the submerged eel still shows the target screen and its warning: '+JSON.stringify(e));
  check(!errors.length,'eel errors '+errors);await browser.close()}
 console.log(out.length?'FAILED '+out.length:'all passed');process.exit(out.length?1:0)})();

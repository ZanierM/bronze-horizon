// Equipment, marks and the new journal tabs. Usage: node tests/equipment.js
// - The Menu has Equipment. Marks start at 12 plus 2 per XP reward; buying spends them, a return refunds in full.
// - Forging raises the item once; equipped gear changes the hero's HP and attack in battle.
// - The Bag tab acts on each item's own slot.
// - A save with gear reloads with no warning; the journal shows Bestiary and Achievements; Atmosphere toggles and saves.
const {boot,talk}=require('./h.js');const {devices}=require('playwright');
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const {browser,page,errors}=await boot({save:null,device:devices['iPhone 13 landscape']});
 await page.evaluate(()=>{Object.assign(state,{joined:true,mage:true,complete:true,xp:300});state.xpGot=['milljaw','wagon','gate'];migrateSave();openField('village',40)});await page.waitForTimeout(1300);
 for(let i=0;i<5&&await page.evaluate(()=>mode!=='field');i++){await talk(page,30);await page.waitForTimeout(300)}
 const start=await page.evaluate(()=>Outfitter.balance()),n=await page.evaluate(()=>new Set(state.xpGot).size);
 check(start===12+2*n,'marks start at 12 + 2 per reward: '+start);
 await page.click('#skills-toggle');await page.waitForTimeout(300);
 await page.locator('#panel .actions button',{hasText:'Equipment'}).click();await page.waitForTimeout(400);
 check(await page.evaluate(()=>!!document.querySelector('dialog.outfitter[open]')),'Menu > Equipment opens');
 const btn=t=>page.locator('dialog.outfitter section button',{hasText:t}).first();
 await btn('Buy').click();await page.waitForTimeout(300);
 const bought=await page.evaluate(()=>({b:Outfitter.balance(),s:Outfitter.stats('rowan'),w:Outfitter.worn('rowan',0)}));
 check(bought.b===start-6&&bought.w===0&&bought.s.atk===2&&bought.s.hp===-4,'buying the sabre spends 6 and equips it: '+JSON.stringify(bought));
 await btn('Forge').click();await page.waitForTimeout(300);
 const forged=await page.evaluate(()=>({b:Outfitter.balance(),s:Outfitter.stats('rowan')}));
 check(forged.b===start-15&&forged.s.atk===3,'forging adds 1 attack for 9: '+JSON.stringify(forged));
 check(!(await btn('Forge').count()),'an item forges only once');
 // In battle, Rowan carries the gear.
 const fight=await page.evaluate(async()=>{document.querySelector('dialog.outfitter')?.close();startBattle('road');await new Promise(r=>setTimeout(r,2500));
  const r=combat.heroes.find(h=>h.id==='rowan');return {hp:r.max,atk:r.atk,base:HEROES.rowan.hp+6*growth()+Trails.bonus('rowan'),baseAtk:HEROES.rowan.atk}});
 check(fight.hp===fight.base-4&&fight.atk===fight.baseAtk+3,'battle uses the gear: '+JSON.stringify(fight));
 await page.evaluate(()=>{combat=null;mode='field';openField('village',40)});await page.waitForTimeout(1200);
 for(let i=0;i<5&&await page.evaluate(()=>mode!=='field');i++){await talk(page,30);await page.waitForTimeout(300)}
 await page.evaluate(()=>Outfitter.open());await page.waitForTimeout(300);
 await btn('Return').click();await page.waitForTimeout(300);
 const back=await page.evaluate(()=>({b:Outfitter.balance(),w:Outfitter.worn('rowan',0)}));
 check(back.b===start&&back.w===-1,'a return refunds the full cost, forging included: '+JSON.stringify(back));
 await btn('Buy').click();await page.waitForTimeout(300);await page.evaluate(()=>{document.querySelector('dialog.outfitter')?.close();save()});
 await page.reload();await page.waitForTimeout(1300);
 const re=await page.evaluate(()=>({warn:document.querySelector('.save-warning')?.textContent||'',w:Outfitter.worn('rowan',0)}));
 check(!re.warn&&re.w===0,'a save with gear reloads with no warning and keeps it: '+JSON.stringify(re));
 await page.evaluate(()=>openRoadBook());await page.waitForTimeout(400);
 for(const [tab,re2] of [['Bestiary',/Field guide · \d+ \/ 46/],['Achievements',/Achievements · \d+ \/ 17/]]){
  await page.locator('dialog[open] nav button',{hasText:tab}).click();await page.waitForTimeout(300);
  const t=await page.evaluate(()=>document.querySelector('dialog[open] section')?.innerText||'');check(re2.test(t),'Journal '+tab+': '+t.split('\n')[0].slice(0,60))}
 await page.keyboard.press('Escape');await page.waitForTimeout(200);
 await page.evaluate(()=>soundMix());await page.waitForTimeout(300);
 await page.locator('#panel .actions button',{hasText:'Atmosphere'}).click();await page.waitForTimeout(200);
 check(await page.evaluate(()=>state.clearSky===true&&JSON.parse(localStorage.getItem('bronze-horizon-stage1-v1')).clearSky===true),'Settings > Atmosphere turns the effects off and saves');
 // The Bag tab lists owned gear from every slot; removing there clears that item's own slot.
 await page.evaluate(()=>Outfitter.open());await page.waitForTimeout(300);
 await page.locator('dialog.outfitter nav button',{hasText:'Bag'}).click();await page.waitForTimeout(300);
 const rows=await page.evaluate(()=>[...document.querySelectorAll('dialog.outfitter section [data-item]')].map(r=>r.innerText.split('\n')[0]));
 check(rows.some(r=>/sabre/i.test(r)),'the Bag lists the owned sabre: '+rows.join(', '));
 await page.locator('dialog.outfitter section [data-item]',{hasText:'sabre'}).first().locator('button',{hasText:'Remove'}).click();await page.waitForTimeout(300);
 check(await page.evaluate(()=>Outfitter.worn('rowan',0)===-1),'Remove in the Bag takes the sabre off the weapon slot');
 await page.locator('dialog.outfitter section [data-item]',{hasText:'sabre'}).first().locator('button',{hasText:'Equip'}).click();await page.waitForTimeout(300);
 check(await page.evaluate(()=>Outfitter.worn('rowan',0)===0&&Outfitter.worn('rowan',1)===-1),'Equip in the Bag puts it back in the weapon slot only');
 await page.evaluate(()=>document.querySelector('dialog.outfitter')?.close());
 check(!errors.length,'no errors '+errors.join(' | '));
 await browser.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

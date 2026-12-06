// Warden: lose -> retry; retreat; sentinel practice path. Checks the paths the cleanup touched.
const {boot,talk}=require('./h.js');
(async()=>{const {browser,page,errors}=await boot({save:{scene:'warden',lessons:2,joined:true,upgrade:'Sunder',complete:true,mage:true,v:{}}});
 await page.locator('#panel button').first().click();await page.waitForTimeout(2000);
 const btns=()=>page.evaluate(()=>[...document.querySelectorAll('#panel button')].map(b=>b.textContent));
 console.log('start',await page.evaluate(()=>[mode,combat.enemyName,combat.enemy,combat.hp]));
 console.log('actions',await btns());
 // Force a loss.
 await page.evaluate(()=>{combat.hp=combat.hp.map(()=>1)});
 for(let i=0;i<40&&await page.evaluate(()=>mode)==='encounter';i++){const b=await btns();if(await page.evaluate(()=>busy)||!b.length){await page.waitForTimeout(200);continue}await page.locator('#panel .actions button').first().click();await page.waitForTimeout(300);await page.evaluate(()=>{if(typeof combat!=='undefined'&&combat)combat.hp=combat.hp.map(h=>Math.min(h,1))})}
 await page.waitForTimeout(1500);console.log('after loss',await page.evaluate(()=>mode),await btns());
 const b=await btns();const retry=b.find(t=>/Try|Again|Retry|Fight/i.test(t));
 if(retry){await page.locator('#panel button',{hasText:retry}).first().click();await page.waitForTimeout(2000);console.log('retry ->',await page.evaluate(()=>[mode,combat?.retry,combat?.enemyName,combat?.hp]))}
 const b2=await btns();console.log('in retry',b2);
 // Retreat if offered after another loss.
 await page.evaluate(()=>{combat.hp=combat.hp.map(()=>1)});
 for(let i=0;i<40&&await page.evaluate(()=>mode)==='encounter';i++){const bb=await btns();if(await page.evaluate(()=>busy)||!bb.length){await page.waitForTimeout(200);continue}await page.locator('#panel .actions button').first().click();await page.waitForTimeout(300);await page.evaluate(()=>{if(typeof combat!=='undefined'&&combat)combat.hp=combat.hp.map(h=>Math.min(h,1))})}
 await page.waitForTimeout(1500);const b3=await btns();console.log('loss 2',b3);const back=b3.find(t=>/Retreat|Back|Leave|Fall back/i.test(t));
 if(back){await page.locator('#panel button',{hasText:back}).first().click();await page.waitForTimeout(2000);console.log('retreat ->',await page.evaluate(()=>[mode,field?.area,state.scene]))}
 console.log('errors',errors);await browser.close()})();

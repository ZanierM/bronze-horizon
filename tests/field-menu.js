// The field menu and battle speed. Usage: node tests/field-menu.js
// - The Menu button (under Quest) opens the party menu: Journal and Settings (battle speed, sound, volume sliders) from the start,
//   Skills once Mara joins, then Party and Techniques once the story has them, and the Map from the end of the Prologue. Each screen
//   returns to the menu; Close returns to walking.
// - Party swaps wait for Done: Cancel leaves the saved formation as it was.
// - Battle speed: Fast halves every wait during a battle, persists in the save, and leaves walking untouched.
const {boot,talk}=require('./h.js');const {devices}=require('playwright');
const {saltSetup,startSalt,click}=require('./salt.js');
(async()=>{const fail=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail.push(msg)};
 const {browser,page,errors}=await boot({save:null,device:devices['iPhone 13 landscape']});
 const buttons=()=>page.evaluate(()=>[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent));
 const openMenu=async()=>{for(let i=0;i<5&&await page.evaluate(()=>mode!=='field');i++){await talk(page,30);await page.waitForTimeout(300)}
  await page.evaluate(()=>updateSkillBadge());await page.click('#skills-toggle');await page.waitForTimeout(300);return buttons()};
 const has=(b,t)=>b.some(x=>x.startsWith(t));

 // The Vale, with Mara: skills and battle speed only.
 await page.evaluate(()=>{Object.assign(state,{joined:true});openField('village',40)});await page.waitForTimeout(1200);
 let b=await openMenu();
 check(has(b,'Skills')&&has(b,'Settings')&&has(b,'Journal')&&!has(b,'Party')&&!has(b,'Techniques')&&!has(b,'Map'),'Vale menu: '+b.join(', '));
 await click(page,'Settings');b=await buttons();
 check(has(b,'Battle speed')&&has(b,'Sound')&&await page.evaluate(()=>document.querySelectorAll('#panel input[type=range]').length===2),'Settings: '+b.join(', ')+' and two volume sliders');
 await click(page,'Sound');check(await page.evaluate(()=>state.mute===true),'Sound turns off from Settings');
 await click(page,'Sound');check(await page.evaluate(()=>state.mute===false),'and back on');
 await click(page,/^Back$/);check(has(await buttons(),'Settings'),'Back returns to the menu');
 await click(page,'Close');check(await page.evaluate(()=>mode==='field'),'Close returns to walking');

 // Part III with four heroes: party and techniques, no map yet.
 await page.evaluate(()=>{Object.assign(state,{complete:true,mage:true,ch2:true,ch3:true,tessa:true,metTessa:true});openField('village',40)});await page.waitForTimeout(1200);
 b=await openMenu();
 check(has(b,'Party')&&has(b,'Techniques')&&!has(b,'Map'),'Part III menu: '+b.join(', '));
 const before=await page.evaluate(()=>[...state.party]);
 await click(page,'Party');await click(page,'Rowan');await click(page,'Ilyan');await click(page,'Cancel');
 check(has(await buttons(),'Settings')&&await page.evaluate(b=>state.party.join()===b.join(),before),'Cancel leaves the party as it was: '+before.join(', '));
 await click(page,'Party');await click(page,'Rowan');await click(page,'Ilyan');await click(page,'Done');
 check(has(await buttons(),'Settings')&&await page.evaluate(()=>state.party.includes('ilyan')&&!state.party.includes('rowan')),'Done swaps Ilyan in for Rowan and returns to the menu');
 await page.evaluate(b=>{state.party=b;save()},before);
 await click(page,'Techniques');await click(page,/^Back$/);check(has(await buttons(),'Settings'),'Techniques returns to the menu');
 await click(page,'Close');

 // Saltmere: party, techniques and the map; nobody is healed.
 await saltSetup(page,{kind:'crabs'});await page.waitForTimeout(600);
 await page.evaluate(()=>openField('saltFlats',20));await page.waitForTimeout(1200);
 b=await openMenu();
 check(has(b,'Party')&&has(b,'Techniques')&&has(b,'Map'),'Saltmere menu: '+b.join(', '));
 await click(page,'Map');check(await page.evaluate(()=>mode==='map'),'Map opens');
 await page.locator('#panel button').last().click();await page.waitForTimeout(300);check(has(await buttons(),'Settings'),'Map returns to the menu');

 // Battle speed.
 await click(page,'Settings');await click(page,'Battle speed');
 check(await page.evaluate(()=>state.fast===true&&JSON.parse(localStorage.getItem('bronze-horizon-stage1-v1')).fast===true),'Fast is on and saved');
 check((await buttons()).some(x=>/Battle speed\s*·\s*Fast/.test(x)),'the button says Fast');
 const timed=()=>page.evaluate(async()=>{const t=performance.now();await pause(400);return performance.now()-t});
 check((await timed())>=380,'outside battle, waits keep their length');
 await click(page,/^Back$/);await click(page,'Close');await startSalt(page,'cutters');
 const fast=await timed();check(fast<300,'in battle on Fast, a 400 ms wait takes '+Math.round(fast)+' ms');
 await page.evaluate(()=>{state.fast=false});const normal=await timed();check(normal>=380,'in battle on Normal, it takes '+Math.round(normal)+' ms');

 console.log('errors',errors);await browser.close();
 process.exit(fail.length||errors.length?1:0);
})();

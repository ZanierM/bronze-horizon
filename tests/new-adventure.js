// New adventure from the title. Usage: node tests/new-adventure.js
// - New adventure asks first; Keep playing leaves the save alone.
// - Replace save starts the festival with a clean save (no XP, story flags or skill points), keeps the sound, volume and
//   battle-speed settings, and throws no errors on a phone in landscape.
const {boot}=require('./h.js');const {devices}=require('playwright');
const KEY='bronze-horizon-stage1-v1';
const SAVE={scene:'village',joined:true,mage:true,complete:true,v:{intro:1,milljaw:1,wagon:1},position:{area:'village',x:40,y:80},xp:420,
 skills:{rowan:{guard:1}},mute:true,musicVolume:35,effectsVolume:55,fast:true};
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const {browser,page,errors}=await boot({save:SAVE,device:devices['iPhone 13 landscape']});
 const tap=t=>page.locator('#panel button, dialog[open] button',{hasText:t}).first().tap({timeout:4000});
 await tap('New adventure');await page.waitForTimeout(300);
 check(await page.evaluate(()=>!!document.querySelector('dialog[open]')),'New adventure asks first');
 await tap('Keep playing');await page.waitForTimeout(300);
 check(await page.evaluate(k=>!document.querySelector('dialog[open]')&&mode==='title'&&(s=>s.joined&&s.xp>0)(JSON.parse(localStorage.getItem(k))),'bronze-horizon-stage1-v1'),'Keep playing closes it and keeps the save');
 await tap('New adventure');await page.waitForTimeout(300);await tap('Replace save');
 await page.waitForFunction(()=>mode!=='title',null,{timeout:5000}).catch(()=>{});await page.waitForTimeout(600);
 const s=await page.evaluate(k=>({mode,xp:state.xp,v:Object.keys(state.v||{}).length,saved:JSON.parse(localStorage.getItem(k)),scene:state.scene,dialog:!!document.querySelector('dialog[open]'),text:document.querySelector('#panel')?.innerText.slice(0,60)}),KEY);
 check(!s.dialog&&s.mode!=='title','the game starts: mode '+s.mode+' · '+s.text);
 check(!s.xp&&!s.saved.xp&&!s.saved.joined&&!s.saved.mage,'the save is clean: xp '+s.saved.xp);
 check(s.saved.mute===true&&s.saved.musicVolume===35&&s.saved.effectsVolume===55&&s.saved.fast===true,'sound, volume and battle speed are kept');
 check(!errors.length,'no errors '+errors.join(' | '));
 await browser.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

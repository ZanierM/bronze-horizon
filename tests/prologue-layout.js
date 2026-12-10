// Prologue battle layout: every Prologue fight on desktop and phones, checked with the same rules as
// saltmere-layout.js (crowding, units off screen, feet under the cards, labels on plates, commands that don't fit).
// It checks the first turn, the Skill menu and the target screen. Usage: node tests/prologue-layout.js [device,...] [fight,...]
const {boot,SHOTS}=require('./h.js');const {devices}=require('playwright');
const {snap,layoutProblems,click}=require('./salt.js');
const DEV={desk:{viewport:{width:1280,height:800}},ip13L:devices['iPhone 13 landscape'],ip13:devices['iPhone 13'],seL:devices['iPhone SE landscape']};
const want=(process.argv[2]||'desk,ip13L,ip13,seL').split(','),only=process.argv[3]?.split(',');
// Each fight with the party it really has at that point in the story.
const FIGHTS=[
 ['milljaw','state.joined=1;state.mage=0;startValeNow("milljaw")'],['patrol','state.joined=1;startValeNow("patrol")'],
 ['hounds','state.joined=1;startValeNow("hounds")'],['gate','state.joined=1;startValeNow("gate")'],['thornwolf','state.joined=1;startValeNow("wolf")'],
 ['warden','state.joined=1;state.complete=1;state.mage=1;startEncounterNow(false,true)'],['sentinel','state.joined=1;state.complete=1;state.mage=1;startEncounterNow(true,false)'],
 ['roadwolf','state.joined=1;state.complete=1;state.mage=1;state.metTessa=1;startRoadNow("wolf",false,false)'],
 ['harrow','state.joined=1;state.complete=1;state.mage=1;state.tessa=1;state.party=["rowan","mara","tessa"];startRoadNow("harrow",false,false)'],
 ['mastery','state.joined=1;state.complete=1;state.mage=1;state.tessa=1;state.party=["rowan","ilyan","tessa"];startRoadNow("wolf",false,true)']];
(async()=>{const fails=[],allErr=[];
 for(const dn of want)for(const [name,start] of FIGHTS.filter(f=>!only||only.includes(f[0]))){
  const {browser,page,errors}=await boot({save:null,device:{...DEV[dn],deviceScaleFactor:1}});
  const check=async when=>{await page.waitForTimeout(400);const p=await layoutProblems(page);for(const x of p)fails.push(`${dn} ${name} (${when}): ${x}`);
   await page.screenshot({path:SHOTS+`prologue-layout_${dn}_${name}_${when.replace(/\W+/g,'-')}.png`});return p.length};
  await page.evaluate(s=>{state.xp=480;eval(s)},start);
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&document.querySelectorAll('#panel .actions button').length,null,{timeout:15000});await page.waitForTimeout(900);
  let n=await check('first turn');const s=await snap(page);
  if(s.buttons.includes('Skill')){await click(page,'Skill');n+=await check('skill menu');await click(page,'Back')}
  if(s.buttons.includes('Attack')){await click(page,'Attack');if((await snap(page)).step==='target'){n+=await check('choosing a target');await click(page,'Back')}}
  console.log(dn.padEnd(5),name.padEnd(10),n?n+' problem(s)':'ok');allErr.push(...errors);await browser.close();
 }
 for(const f of fails)console.log('FAIL',f);
 console.log('errors',allErr);
 process.exit(fails.length||allErr.length?1:0);
})();

const {boot}=require('./h.js');const {devices}=require('playwright');
(async()=>{for(const [dn,dev] of [['desk',null],['ip13',devices['iPhone 13']]]){
 for(const [name,start] of [['vwolf','startValeNow("wolf")'],['harrow','state.party=["rowan","mara","tessa"];startRoadNow("harrow",false,false)'],['sentinel','startEncounterNow(true,false)']]){
  const {browser,page,errors}=await boot({save:null,device:dev||undefined});
  await page.evaluate(s=>{state.xp=480;eval(s)},start);await page.waitForTimeout(900);
  if(name==='harrow'){await page.locator('#panel .actions button',{hasText:'Attack'}).first().click();for(let i=0;i<6;i++){await page.keyboard.press('Enter');await page.waitForTimeout(300)}}
  await page.screenshot({path:require('./h.js').SHOTS+'layout_'+dn+'_'+name+'.png'});
  const r=await page.evaluate(()=>{const p=document.querySelector('#panel').getBoundingClientRect();return {panelTop:Math.round(p.top),units:[...document.querySelectorAll('img.unit')].map(u=>Math.round(u.getBoundingClientRect().bottom)),order:document.querySelector('.turn-diamonds')?.getAttribute('aria-label')}});
  console.log(dn,name,JSON.stringify(r),errors);await browser.close()}}})();

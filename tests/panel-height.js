// Turn panel height through a battle: each hero's turn, then Skill opened. Any growth is reported.
const {boot,talk,shot}=require('./h.js');const {devices}=require('playwright');
const DEV={tab:{viewport:{width:1133,height:744},hasTouch:true,isMobile:true},ip13:devices['iPhone 13'],ip13L:devices['iPhone 13 landscape'],se:devices['iPhone SE']};
(async()=>{for(const dn of (process.argv[2]||'tab').split(',')){const {browser,page,errors}=await boot({save:null,device:DEV[dn]});
 await page.locator('#panel button').first().click();await page.waitForTimeout(1200);await talk(page,40);
 for(const [label,start] of [['milljaw',"state.joined=1;startVale('milljaw')"],['hounds',"state.joined=1;startVale('hounds')"],['warden',"state.joined=1;state.mage=1;startEncounter(false,true)"],['harrow',"state.joined=1;state.mage=1;state.tessa=1;state.party=['rowan','mara','tessa'];startRoad('harrow')"]]){
  await page.evaluate(s=>eval(s),start);await page.waitForTimeout(2500);
  const H=()=>page.evaluate(()=>Math.round(document.querySelector('#panel').getBoundingClientRect().height));
  const out=[];let first=null;
  for(let t=0;t<5;t++){
   let ok=false;for(let i=0;i<40;i++){ok=await page.evaluate(()=>mode==='encounter'&&!busy&&!!document.querySelector('#panel .actions button')&&/turn/.test(document.querySelector('#panel h2')?.textContent||''));if(ok)break;await page.waitForTimeout(200)}
   if(!ok)break;
   const who=await page.evaluate(()=>document.querySelector('#panel h2').textContent.split('’')[0]);const a=await H();
   const sk=page.locator('#panel .actions button',{hasText:/^Skill$/});let b=a;
   if(await sk.count()){await sk.click();await page.waitForTimeout(250);b=await H();if(t===0)await shot(page,`s_${dn}_${label}`,1);await page.locator('#panel .actions button',{hasText:/^Back$/}).click();await page.waitForTimeout(200)}
   const c=await H();out.push(`${who} ${a}/${b}/${c}`);
   await page.evaluate(()=>{if(combat?.heroes)combat.heroes.forEach(h=>h.hp=Math.max(h.hp,30));if(combat?.hp)combat.hp=combat.hp.map((h,i)=>Math.max(h,30))});
   await page.locator('#panel .actions button',{hasText:/^Attack$/}).click();await page.waitForTimeout(300);
   if(await page.evaluate(()=>combat?.step==='target'))await page.locator('#panel .actions button',{hasText:'Confirm'}).click();
   await page.waitForTimeout(600);
  }
  console.log(dn.padEnd(5),label.padEnd(8),'turn/skill/back:',out.join(' | '));
 }
 console.log('errors',errors);await browser.close()}})();

// Visual sweep: every area and battle, saved for contact sheets.
const {boot,talk}=require('./h.js');const {devices}=require('playwright');
const DEV={tab:{viewport:{width:1133,height:744},hasTouch:true,isMobile:true},ip13:devices['iPhone 13']};
const dn=process.argv[2]||'tab';
(async()=>{const {browser,page,errors}=await boot({save:null,device:{...DEV[dn],deviceScaleFactor:1}});
 await page.locator('#panel button').first().click();await page.waitForTimeout(1200);await talk(page,40);
 const snap=async n=>{await page.waitForTimeout(500);await page.screenshot({path:require("./h.js").SHOTS+`sweep_${dn}_${n}.png`})};
 const go=async(a,x,y,setup)=>{await page.evaluate(([a,x,y,setup])=>{eval(setup);go(a,x,y)},[a,x,y,setup]);await page.waitForTimeout(1300);await talk(page,6);await page.waitForTimeout(300)};
 const fields=[
  ['village',40,62,'state.joined=1'],['cartroad',30,80,'state.joined=1;state.v.milljaw=0'],['tollhouse',50,82,'state.v.door=1'],
  ['riverside',30,72,'state.v.patrol=0;state.v.wheel=0'],['pond',30,75,'state.v.hounds=0;state.v.patrol=1'],['mill',20,73,'state.v.gate=0;state.v.wolf=0'],
  ['mill',30,73,'state.v.gate=1;state.v.wolf=0'],['sky',30,56,'state.complete=1;state.mage=1;state.warden=0'],['grain',20,70,'state.ch3=1;state.metTessa=1']];
 let i=0;for(const [a,x,y,s] of fields){await go(a,x,y,s);await snap(`f${i++}_${a}`)}
 const battles=[["milljaw","state.joined=1;state.mage=0;startVale('milljaw')"],["patrol","startVale('patrol')"],["hounds","startVale('hounds')"],["gate","startVale('gate')"],["wolf","startVale('wolf')"],
  ["warden","state.mage=1;startEncounter(false,true)"],["sentinel","startEncounter(true)"],["roadwolf","state.tessa=1;state.party=['rowan','mara','tessa'];startRoad('wolf')"],["harrow","startRoad('harrow')"]];
 i=0;for(const [n,s] of battles){await page.evaluate(s=>eval(s),s);await page.waitForTimeout(2600);await snap(`b${i++}_${n}`)}
 console.log(dn,'errors',errors);await browser.close()})();

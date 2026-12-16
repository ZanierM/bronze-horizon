// The battle panel stays put: through a whole round (commands, target, the action, the enemy's turn, the next
// commands) its left, right and bottom edges don't move, so a tap changes the menu without moving it. Only the top
// edge may move, as the text grows or shrinks. Desktop, iPad, and iPhone 13 in landscape and portrait; the Milljaw,
// the Briar Hounds (their own centred place), the toll cutters (two targets, four heroes) and the Tide Engine.
// Usage: node tests/panel-anchor.js
const {devices}=require('playwright');const {boot}=require('./h.js');
const salt=k=>`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:800,lineup:null});state.saltmere={arrived:1,mark2:1,recruit:'pell',brineMet:1,deepWet:1,northDry:1};save();startBattle('saltmere',{kind:'${k}'})`;
const DEV={desktop:{viewport:{width:1280,height:800}},ipad:{...devices['iPad Pro 11 landscape'],deviceScaleFactor:1},'iphone landscape':{...devices['iPhone 13 landscape'],viewport:{width:844,height:390},deviceScaleFactor:1},'iphone portrait':{...devices['iPhone 13'],deviceScaleFactor:1}};
const engine=`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'family',party:['rowan','mara','tessa'],xp:1200,lineup:null});state.saltmere={arrived:1,mark2:1,recruit:'wenna',wennaShown:1,brineMet:1,brine:1,quell:1,done:1};state.drowned={arrived:1,tide:'low',daceShown:1};save();startBattle('drowned',{kind:'engine'})`;
const FIGHTS={gatebell:engine.replace("startBattle('drowned',{kind:'engine'","startBattle('concord',{kind:'gatebell'"),milljaw:'startValeNow("milljaw")',hounds:'state.joined=true;startValeNow("hounds")',cutters:salt('cutters'),engine};
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 for(const [dn,dev] of Object.entries(DEV))for(const [fn,start] of Object.entries(FIGHTS)){
  const {browser,page,errors}=await boot({save:null,device:dev});
  await page.evaluate(s=>{state.seenPlainHit=true;eval(s)},start);
  const ready=()=>page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});await ready();await page.waitForTimeout(500);
  // Record the panel's edges every 50 ms while two heroes attack and the foes take their turn.
  await page.evaluate(()=>{window.__edges=[];const tick=()=>{if(mode==='encounter'&&panel.offsetParent){const r=panel.getBoundingClientRect();window.__edges.push({l:r.left,r:r.right,b:r.bottom,k:document.querySelector('#panel .kicker')?.textContent||''})}window.__edgeT=setTimeout(tick,50)};tick()});
  for(let hero=0;hero<2;hero++){
   await page.locator('#panel .actions button',{hasText:'Attack'}).first().click();await page.waitForTimeout(400);
   if(await page.evaluate(()=>combat.step==='target'))await page.locator('#panel .actions button',{hasText:'Confirm'}).click();
   await ready().catch(()=>{});await page.waitForTimeout(300)}
  // Everyone else guards until the foes have moved and a new round starts.
  for(let i=0;i<6&&await page.evaluate(()=>combat.round===1);i++){await page.locator('#panel .actions button',{hasText:'Guard'}).first().click();await page.waitForTimeout(300);await ready().catch(()=>{})}
  const e=await page.evaluate(()=>{clearTimeout(window.__edgeT);return window.__edges});
  const spread=k=>Math.round(Math.max(...e.map(x=>x[k]))-Math.min(...e.map(x=>x[k]))),states=[...new Set(e.map(x=>x.k))];
  check(spread('l')<=2&&spread('r')<=2&&spread('b')<=2,`${dn} · ${fn}: the panel holds its place across ${states.join(', ')} (left moves ${spread('l')}px, right ${spread('r')}px, bottom ${spread('b')}px)`);
  check(!errors.length,`${dn} · ${fn} errors ${errors}`);await browser.close()}
 console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

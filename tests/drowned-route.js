// The Drowned Station playthrough: from Saltmere's ending card to Brine's boat heading east, with every side quest.
// It walks the areas, works the tide, fights each battle with a plain policy (Confirm, else Attack) and must reach every
// checkpoint: arrival, the ledger and Wren's mark, the Cantor, the engine, the bell choice and the departure.
// Since patch 16ABC the Tide Engine's second phase needs its counters, so that one fight follows them: Mara breaks the
// governor, Ilyan's Gust vents the Pressure, Tessa mends below half, the rest guard the Discharge, and full Focus is spent.
// Usage: node tests/drowned-route.js [desk|ip13L|ip13] [grain|family] [silence|answer]
const {boot,talk,walkTo,act,shot}=require('./h.js');const {snap,click}=require('./salt.js');const {devices}=require('playwright');
const DEV={desk:{viewport:{width:1280,height:800}},ip13L:devices['iPhone 13 landscape'],ip13:devices['iPhone 13']};
const dn=process.argv[2]||'desk',choice=process.argv[3]||'grain',bell=process.argv[4]||'silence';
(async()=>{const {browser,page,errors}=await boot({save:null,device:DEV[dn]});const log=s=>console.log(dn.padEnd(5),s);
 await page.evaluate(choice=>{Object.assign(state,{joined:true,complete:true,mage:true,tessa:true,ch2:true,ch3:true,ch3done:true,bossWon:true,ended:true,warden:true,harrowWon:true,mark:true,choice,party:['rowan','mara','tessa'],upgrade:'Sunder',xp:1100});
  Object.assign(state.saltmere,{arrived:true,mark2:true,gulls:true,recruit:choice==='family'?'wenna':'pell',brineMet:true,flats:true,cutters:true,quell:true,brine:true,cantor:true,mark3:true,done:true,pellShown:true,wennaShown:true});
  save();showSaltEnding()},choice);
 await page.waitForTimeout(800);
 const st=()=>page.evaluate(()=>({mode,area:field?.area,x:field?.x,tide:state.drowned?.tide,spot:field?.spot?.label||'',d:{...state.drowned}}));
 const losses=[],checks=[],check=(ok,what)=>{checks.push([ok,what]);log((ok?'ok   ':'FAIL ')+what)};

 // The Tide Engine with its counters (one hero's turn). Returns false if it is not a command turn.
 const engineTurn=async()=>{
  const s=await snap(page);if(s.mode!=='encounter'||s.busy||s.step!=='cmd'||!s.buttons.length)return false;
  await page.evaluate(()=>{const c=combat;if(c.focus?.points===2&&c.focus.used!==c.round){const hurt=c.heroes.some(h=>h.hp&&h.hp<h.max*.7);Focus.spend(c,hurt&&level()>=3?1:0)}});
  const has=t=>s.buttons.some(b=>b.startsWith(t)&&!b.endsWith('#')),ready=!s.cd,eng=s.foes[0];
  const gov=s.foes.find(f=>f.k==='governor'&&f.hp>0&&!f.hidden),diver=s.foes.find(f=>f.k==='diver'&&f.hp>0&&!f.hidden);
  const low=s.heroes.some(h=>h.hp>0&&h.hp<h.max*.5);
  const pk=s.id==='tessa'&&low&&ready&&has('Skill')?{cmd:['Skill','Mend']}:gov&&s.id==='mara'&&ready&&has('Skill')?{cmd:['Skill',null],target:gov.i}:
   eng.act==='pressure'&&s.id==='ilyan'&&ready&&has('Skill')?{cmd:['Skill','Gust'],target:0}:eng.act==='discharge'&&!['rowan','mara'].includes(s.id)&&has('Guard')?{cmd:['Guard']}:{cmd:['Attack'],target:(diver||eng).i};
  try{
   for(const t of pk.cmd){if(t===null){const o=(await snap(page)).buttons.filter(b=>b!=='Back'&&!b.endsWith('#'));await click(page,o[0].replace(/ ⟳\d+$/,''))}else await click(page,t)}
   let n=await snap(page);
   if(n.step==='target'){for(let k=0;k<6&&pk.target!=null&&n.sel!==pk.target;k++){const nx=n.buttons.find(b=>/▶/.test(b)&&b!=='Confirm');if(!nx)break;await click(page,nx);n=await snap(page)}await click(page,'Confirm')}
  }catch{const n=await snap(page);if(n.buttons.includes('Back'))await click(page,'Back').catch(()=>{})}
  return true
 };
 const fight=async()=>{
  let kind=await page.evaluate(()=>combat?.kind);
  for(let i=0;i<2500;i++){
   const c=await page.evaluate(()=>({mode,busy,b:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}));
   if(c.mode!=='encounter'){
    // Three losses in a row is a fight too hard for a plain party: step back and let the checks fail.
    if(c.b.some(t=>/Retry/.test(t))&&losses.filter(k=>k===kind).length>=2){losses.push(kind);log(`LOST ${kind} three times; giving up`);await page.locator('#panel button',{hasText:'Step back'}).first().click();await page.waitForTimeout(1200);return}
    if(c.b.some(t=>/Retry/.test(t))){losses.push(kind);log(`LOST ${kind}; retrying`);await page.locator('#panel button',{hasText:'Retry'}).first().click();await page.waitForTimeout(1500);continue}
    log(`battle ${kind} -> ${c.mode}`);return}
   if(c.busy||!c.b.length){await page.waitForTimeout(150);continue}
   if(kind==='engine'&&await engineTurn()){await page.waitForTimeout(170);continue}
   const pick=c.b.find(t=>/^Confirm/.test(t))||c.b.find(t=>/^Attack/.test(t))||c.b[0];
   await page.locator('#panel .actions button',{hasText:pick}).first().click();await page.waitForTimeout(170);
  }
  log(`battle ${kind} did not finish`);
 };
 const settle=async(pref=[])=>{for(let i=0;i<80;i++){const m=await page.evaluate(()=>mode);
  if(m==='field')return;
  if(m==='approach'||m==='loading'){await page.waitForTimeout(400);continue}
  if(m==='encounter'){await fight();continue}
  if(m==='map'){await page.waitForTimeout(1600);await page.locator('#panel button',{hasText:'Continue'}).first().click();await page.waitForTimeout(800);continue}
  if(m==='dialog'){await talk(page,40);const b=await page.evaluate(()=>mode==='dialog'?[...document.querySelectorAll('#panel .actions button')].filter(b=>!b.disabled).map(b=>b.textContent):[]);if(b.length){const want=b.find(t=>pref.some(p=>t.includes(p)))||b.find(t=>/Back|Stay/.test(t))||b[0];await page.locator('#panel .actions button',{hasText:want}).first().click();await page.waitForTimeout(400)}else await page.waitForTimeout(200);continue}
  const b=await page.evaluate(()=>[...document.querySelectorAll('#panel button')].filter(b=>!b.disabled).map(b=>b.textContent));
  if(m==='card'&&b.some(t=>/Return to the station/.test(t)))return 'ending';
  const want=b.find(t=>pref.some(p=>t.includes(p)))||b.find(t=>/Continue|Leave|Back/.test(t))||b[0];
  if(!want){await page.waitForTimeout(300);continue}
  await page.locator('#panel button',{hasText:want}).first().click();await page.waitForTimeout(500)}};
 const use=async(label,pref=[])=>{
  const sp=await page.evaluate(l=>{const s=field.spots.find(s=>(!s.when||s.when())&&s.label.includes(l));return s&&{x:s.x,y:s.y}},label);
  if(!sp){log(`  no spot "${label}" in ${(await st()).area}`);return}
  let now;for(let k=0;k<3;k++){await walkTo(page,sp.x,sp.y,15000);const r=await settle(pref);if(r)return r;now=await st();if(now.spot.includes(label))break}
  if(!now.spot.includes(label)){log(`  not at "${label}" (spot "${now.spot}")`);return}
  await act(page);return settle(pref)};
 const go=async x=>{const a0=(await st()).area;for(let i=0;i<6;i++){const r=await walkTo(page,x,null,20000);await settle();const s=await st();if(s.area!==a0||Math.abs(s.x-x)<1.5||r==='timeout')return}};
 const where=async tag=>{const s=await st();log(`${tag}: ${s.area} x${s.x?.toFixed(1)} tide ${s.tide} ${JSON.stringify(s.d)}`);await shot(page,`drown_${dn}_${tag}`)};
 // The crossing from Saltmere's ending card.
 await page.locator('#panel button',{hasText:'Sail to the station'}).first().click();await page.waitForTimeout(500);await settle();
 let s=await st();check(s.area==='dChannel'&&s.d.arrived,'arrival: the boat ties up at the Channel');
 await page.waitForTimeout(1500);await settle();
 check((await st()).d.landed,'the arrival scene played');
 // The Channel: the lampreys, then down through the hatch.
 await go(97);await settle();await go(99);await where('after channel');
 check((await st()).d.lampreys,'lampreys beaten');
 // The Roof Gallery: Ione, Abel, the sacks (family), the mess.
 await use('head keeper');await use('coughing keeper');
 if(choice==='family')await use('sacks');
 await use('Tam');await use('Rest',['Leave']);
 check((await st()).d.ione,'met Ione');
 await go(99);await where('pipe hall high');
 // The Pipe Hall at high tide: Ilyan at the pipes, the trapped keeper, Mara's wheel, then drain.
 await use('Listen at the pipes');await use('trapped keeper',['Pump-room pipe']);
 await use('sluice wheel',['Drain the station']);
 s=await st();check(s.d.wheel&&s.tide==='low','the wheel is free and the hall drained');
 await use('Guide the keeper out');
 check((await st()).d.trapped==='done','Sella is out of the pump room');
 await go(99);await go(99);await where('vaults');
 // The Ledger Vaults: the divers, the ledgers, the Cantor, Wren's mark, the valve order.
 await go(48);await use('Read the route ledgers');await use('chalk');await use('valve order');await use('Cantor');await use('tide marks');
 s=await st();check(s.d.divers&&s.d.ledger&&s.d.cantor&&s.d.mark4,'the ledger, the Cantor and Wren’s fourth mark');
 // The herb store needs high water: flood, row up to it, drain again.
 await go(1);await use('sluice wheel',['Flood the station']);await go(99);await where('vaults high');
 await use('top store');await go(1);await use('sluice wheel',['Drain the station']);
 await go(1);await use('Treat Abel');
 check((await st()).d.lung==='done','Abel treated');
 if(choice==='grain'){await go(1);await use('Haul');await go(99)}
 check(!!(await st()).d.stores,'the stores quest');
 await go(99);await use('Climb down');await where('engine deep');
 // The Engine Deep: the boss.
 await go(80);await settle();
 check((await st()).d.engine,'the Tide Engine is stopped');
 // Back up to the roof and the bell.
 await go(1);await go(1);await go(1);await where('back on the roof');
 const end=await use('bell cage',[bell==='silence'?'Silence':'Let it answer']);
 s=await st();
 check(end==='ending'&&s.d.done&&s.d.bell===bell,'the bell choice ('+bell+') and the departure');
 await shot(page,`drown_${dn}_end`);
 log(`losses ${JSON.stringify(losses)} xp ${await page.evaluate(()=>state.xp)}`);
 log('errors '+JSON.stringify(errors));
 const failed=checks.filter(c=>!c[0]).length;
 await browser.close();process.exit(errors.length||failed?1:0)})();

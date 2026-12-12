// Saltmere Coast playthrough: from the end of the Prologue to Brine's boat leaving, with every side quest.
// Battles use a simple policy (Confirm, else the skill when ready, else Attack) and no healing help,
// so a loss here means the fight is too hard for a plain party. Usage: node tests/saltmere-route.js [desk|ip13L] [grain|family]
const {boot,talk,walkTo,act,shot}=require('./h.js');const {devices}=require('playwright');
const DEV={desk:{viewport:{width:1280,height:800}},ip13L:devices['iPhone 13 landscape'],ip13:devices['iPhone 13']};
const dn=process.argv[2]||'desk',choice=process.argv[3]||'grain';
(async()=>{const {browser,page,errors}=await boot({save:null,device:DEV[dn]});const log=s=>console.log(dn.padEnd(5),s);
 await page.evaluate(choice=>{Object.assign(state,{joined:true,complete:true,mage:true,tessa:true,ch2:true,ch3:true,ch3done:true,bossWon:true,ended:true,warden:true,harrowWon:true,mark:true,choice,party:['rowan','mara','tessa'],upgrade:'Sunder',xp:480});for(const k of ['intro','milljaw','wagon','gate','wolf','tooth','wheel','bridge','flour','flourSent','end','hounds'])state.v[k]=1;save();enterSaltmere()},choice);
 await page.waitForTimeout(1500);
 const st=()=>page.evaluate(()=>({mode,area:field?.area,x:field?.x,spot:field?.spot?.label||'',s:{...state.saltmere},hp:typeof combat!=='undefined'&&combat?combat.heroes.map(h=>h.hp):null}));
 const losses=[];
 const fight=async()=>{
  let minHp=999,kind=await page.evaluate(()=>combat?.kind||combat?.foes?.map(f=>f.name).join('+'));
  for(let i=0;i<1500;i++){
   const c=await page.evaluate(()=>({mode,busy,b:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent),hp:combat?.heroes?.map(h=>h.hp)||[]}));
   if(c.mode!=='encounter'){
    if(c.b.some(t=>/Retry/.test(t))){losses.push(kind);log(`LOST ${kind}; retrying`);await page.locator('#panel button',{hasText:'Retry'}).first().click();await page.waitForTimeout(1500);continue}
    log(`battle ${kind} -> ${c.mode} (lowest hero HP ${minHp})`);return}
   minHp=Math.min(minHp,...c.hp.filter(h=>h>0));
   if(c.busy||!c.b.length){await page.waitForTimeout(150);continue}
   const pick=c.b.find(t=>/^Confirm/.test(t))||(c.b.find(t=>/^Skill/.test(t))&&!c.b.some(t=>/⟳/.test(t))?null:null)||c.b.find(t=>/^Attack/.test(t))||c.b[0];
   await page.locator('#panel .actions button',{hasText:pick}).first().click();await page.waitForTimeout(170);
  }
  log(`battle ${kind} did not finish`);
 };
 // Clear whatever is on screen (dialogue, cards, battles) until the party is back in the field.
 const settle=async(pref=[])=>{for(let i=0;i<60;i++){const m=await page.evaluate(()=>mode);
  if(m==='field')return;
  if(m==='approach'||m==='loading'){await page.waitForTimeout(400);continue}
  if(m==='encounter'){await fight();continue}
  if(m==='dialog'){await talk(page,40);const b=await page.evaluate(()=>mode==='dialog'?[...document.querySelectorAll('#panel .actions button')].filter(b=>!b.disabled).map(b=>b.textContent):[]);if(b.length){const want=b.find(t=>pref.some(p=>t.includes(p)))||b[0];await page.locator('#panel .actions button',{hasText:want}).first().click();await page.waitForTimeout(400)}else await page.waitForTimeout(200);continue}
  const b=await page.evaluate(()=>[...document.querySelectorAll('#panel button')].filter(b=>!b.disabled).map(b=>b.textContent));
  if(m==='card'&&b.some(t=>/Return to Saltmere/.test(t)))return 'ending';
  const want=b.find(t=>pref.some(p=>t.includes(p)))||b.find(t=>/Continue|Leave|Back/.test(t))||b[0];
  if(!want){await page.waitForTimeout(300);continue}
  await page.locator('#panel button',{hasText:want}).first().click();await page.waitForTimeout(500)}};
 // Walk to the spot whose label matches, act on it and clear what follows.
 const use=async(label,pref=[])=>{
  const sp=await page.evaluate(l=>{const s=field.spots.find(s=>(!s.when||s.when())&&s.label.includes(l));return s&&{x:s.x,y:s.y}},label);
  if(!sp){log(`  no spot "${label}" in ${(await st()).area}`);return}
  // A slow machine can stop the walk short or carry it past the spot: try the walk again before giving up.
  let now;for(let k=0;k<3;k++){await walkTo(page,sp.x,sp.y,15000);const r=await settle(pref);if(r)return r;now=await st();if(now.spot.includes(label))break}
  if(!now.spot.includes(label)){log(`  not at "${label}" (spot "${now.spot}")`);return}
  await act(page);return settle(pref)};
 // Walk to x, fighting anything on the way, until there or the area changes.
 const go=async x=>{const a0=(await st()).area;for(let i=0;i<6;i++){const r=await walkTo(page,x,null,20000);await settle();const s=await st();if(s.area!==a0||Math.abs(s.x-x)<1.5||r==='timeout')return}};
 const where=async tag=>{const s=await st();log(`${tag}: ${s.area} x${s.x?.toFixed(1)} ${JSON.stringify(s.s)}`);await shot(page,`salt_${dn}_${tag}`)};
 // Cliff Road
 await go(16);await use('milestone');await go(99);await where('after cliff');
 // Village: recruit, then the three side quests
 await use(choice==='family'?'Wenna':'Pell');await use('Nessa',['Show Nessa']);await use('fevers');await use('well');await use('inn sign');
 if(choice==='family')await use('locked store');
 await use('Rest',['Leave']);await go(99);await where('after village');
 // Salt Flats
 await use('Brine');await use('wheel');await use('sluices',['Drain the north']);await use('salt-rakers');
 await go(97);await where('flats foes');await use('Help Brine');await go(99);await where('after flats');
 // Harbour
 if(choice==='grain')await use('crate');
 await use('ingots');await go(97);await use('inn sign');await where('after harbour');
 await use('Stairs');await use('inn sign');await use('Harbour stair');await go(99);await go(99);
 // Lighthouse
 await use('Cantor');await use('tower door');const end=await use('Brine');
 await where('end');const s=await st();
 log(`ending card: ${end==='ending'} done ${s.s.done} recruit ${s.s.recruit} brine ${s.s.brine} quests forgery ${s.s.forgery} fevers ${s.s.fevers} sign ${s.s.sign} stores ${s.s.stores} losses ${JSON.stringify(losses)}`);
 log('errors '+JSON.stringify(errors));await browser.close();process.exit(errors.length||!s.s.done?1:0)})();

// Check actor handoff and live intent changes in the Sentinel and Tide Engine fights.
const assert=require('node:assert/strict');
const {boot,SHOTS}=require('./h.js');

(async()=>{
 const {browser,page,errors}=await boot({save:null});
 const ready=()=>page.waitForFunction(()=>mode==='encounter'&&!busy&&combat.step==='cmd');
 const button=name=>page.getByRole('button',{name,exact:true});
 const summary=()=>page.locator('.turn-intent .sum-short').textContent();
 const active=()=>page.locator('.turn-diamonds .current').getAttribute('data-combatant');
 // The Sentinel's Skill menu stands in the middle of the paving instead of the left corner (its text would cover Ilyan).
 const capture=async name=>{
  const actor=page.locator('.turn-diamonds .current');
  assert.equal(await actor.count(),1);
  assert.ok(await actor.evaluate(el=>getComputedStyle(el,'::after').display!=='none'&&getComputedStyle(el).overflow==='visible'),'acting pointer visible');
  const {left,right}=await page.evaluate(()=>{
   const P=panel.getBoundingClientRect(),F=view.getBoundingClientRect(),S=stats.getBoundingClientRect();
   return {left:P.left<F.left+F.width*.04&&P.right<S.left,right:S.right>F.right-F.width*.04};
  });
  assert.ok((left||name==='sentinel-skill')&&right,'landscape HUD stays in opposite corners');
  await page.locator('.frame').screenshot({path:SHOTS+'intent-'+name+'.png'});
 };
 const chapters=async()=>page.evaluate(()=>Object.assign(state,{joined:true,mage:true,fast:true,seenPlainHit:true}));
 const sentinel=async()=>{await chapters();await page.evaluate(()=>startEncounterNow(true,false));await ready()};
 const attackSkill=async()=>{
  await button('Skill').click();
  await page.locator('#panel.battle-skill .actions button').first().click();
 };

 try{
  await sentinel();
  assert.equal(await active(),'Rowan');
  assert.match(await summary(),/Sentinel · Sweep 20 → everyone/);
  assert.equal(await page.locator('.threat').count(),3);
  await capture('sentinel-command');
  await button('Skill').click();
  assert.match(await summary(),/Sweep 20 → everyone/);
  await capture('sentinel-skill');
  await button('Back').click();
  for(let i=0;i<2;i++){await button('Guard').click();await ready()}
  await button('Guard').click();
  await page.waitForFunction(()=>document.querySelector('.turn-diamonds .current')?.dataset.combatant==='Sentinel');
  await capture('sentinel-enemy');
  await ready();
  assert.match(await summary(),/Heavy strike \d+ → Rowan/);
  assert.equal(await page.locator('.threat').count(),1);

  await sentinel();
  await button('Guard').click();await ready();
  await attackSkill();await ready();
  await attackSkill();
  await page.waitForFunction(()=>document.querySelector('.sum-short')?.textContent.includes('Sweep broken')&&!document.querySelector('.threat'));
  await capture('sentinel-interrupt');
  await ready();
  assert.match(await summary(),/Heavy strike \d+ → Rowan/);
  console.log('Sentinel actor handoff, Sweep, interrupt and next target passed');

  const engine=async valveOrder=>{
   await page.evaluate(valveOrder=>{
    Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'family',party:['rowan','mara','tessa'],xp:1200,lineup:['rowan','mara','ilyan','brine','tessa','wenna']});
    state.saltmere={arrived:1,recruit:'wenna',brine:1,quell:1,done:1};
    state.drowned={arrived:1,tide:'low',valveOrder,daceShown:1};
    startBattle('drowned',{kind:'engine'});
   },valveOrder);
   await ready();
   await page.waitForFunction(()=>document.querySelector('.enemy-health'));
   assert.equal(await page.locator('.turn-intent .intent-entry').filter({hasText:'Governor'}).count(),valveOrder?1:0);
   await page.evaluate(()=>{
    const c=combat,[e]=c.foes;e.hp=e.show=Math.floor(e.max/2);drownSettle(c,[]);
    c.heroes.slice(-2).forEach(h=>h.soaked=true);c.round=2;c.def.plans(c);renderBattle();
   });
   assert.equal(await page.locator('.enemy-plate').count(),1);
   assert.match(await page.locator('.enemy-plate').textContent(),/Tide Engine/);
   assert.equal(await page.locator('#view .intent').count(),0);
   // The crowded order shows every portrait (four heroes, the Engine, Dace and two divers) in a compact row, with no '+N'.
   assert.equal(await page.locator('.turn-diamonds [data-combatant]').count(),8);
   assert.equal(await page.locator('.turn-diamonds.long-order').count(),1);
   assert.equal(await page.locator('.turn-diamonds .turn-more').count(),0);
   assert.equal(await page.locator('.turn-intent[open]').count(),0);
   assert.equal(await page.locator('.turn-diamonds [data-combatant=Governor]').count(),0);
   assert.match(await summary(),/Tide Engine · Pressure building/);
   const details=page.locator('.turn-intent p');
   assert.match(await details.textContent(),/Intake diver · Hook/);
   assert.match(await details.textContent(),/Channel diver · Hook/);
   assert.match(await details.textContent(),/Dace · Valve key/);
   await page.locator('.turn-intent summary').click();
   await page.locator('.intent-pop').waitFor({state:'visible'});
   assert.match(await page.locator('.intent-pop').textContent(),/Governor.*HP/);
   await page.locator('.turn-intent summary').click();
   await page.locator('.intent-pop').waitFor({state:'hidden'});
  };

  await engine(false);
  await capture('engine-pressure');
  await button('Attack').click();
  assert.match(await summary(),/Pressure building/);
  await button('Next target').click();await button('Next target').click();
  assert.match(await page.locator('.enemy-plate.selected').textContent(),/Governor/);
  assert.equal(await page.locator('.enemy-plate').count(),1);
  await capture('engine-target');
  await button('Back').click();
  for(const [hero,expected,damage] of [['ilyan','Pressure vented',17],['brine','Valve jammed',0]]){
   await engine(true);
   await page.evaluate(id=>{combat.actor=combat.heroes.findIndex(h=>h.id===id);renderBattle()},hero);
   await attackSkill();
   await button('Confirm').click();
   await page.waitForFunction(chip=>document.querySelector('.sum-short')?.textContent.includes(chip),expected);
   assert.ok(await page.locator('.threat').count()>0,'diver and Dace warnings remain');
   await capture('engine-'+hero);
   await ready();
   assert.equal(await page.evaluate(()=>{const c=combat;c.round=3;c.def.plans(c);return c.foes[0].plan.dmg}),damage);
  }

  await engine(true);
  await page.evaluate(()=>{combat.actor=combat.heroes.findIndex(h=>h.id==='mara');renderBattle()});
  await attackSkill();
  await button('Next target').click();await button('Next target').click();
  await button('Confirm').click();
  await ready();
  assert.equal(await page.evaluate(()=>legalTargets(combat).some(f=>f.k==='governor')),false);
  assert.equal(await page.evaluate(()=>{const c=combat;c.round=4;c.def.plans(c);return c.foes[0].plan.act}),'none');
  assert.deepEqual(errors,[]);
  console.log('Tide Engine pressure, governor, Gust, Harpoon and Intake passed');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

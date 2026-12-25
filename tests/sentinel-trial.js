const assert=require('node:assert/strict');
const {boot}=require('./h.js');
(async()=>{
 const {page,browser,errors}=await boot({save:null});
 try{
  const press=name=>page.getByRole('button',{name,exact:true}).click({timeout:5000});
  await page.evaluate(()=>{
   Object.assign(state,{joined:true,mage:true,bossWon:true,ended:true,metTessa:true,wolfDown:true,warden:true,tessa:true,xp:400,fast:true,seenPlainHit:true,party:['rowan','mara','tessa']});
   const later=window.setTimeout;
   window.setTimeout=(fn,ms,...args)=>later(fn,ms/10,...args);
   campMastery();
  });
  for(let run=0;run<2;run++){
   if(run)await page.evaluate(()=>campMastery());
   await press('Sentinel');await press('Begin trial');
   await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat.trial);
   assert.equal(await page.evaluate(()=>combat.foes[0].max),300);
   if(run)await page.evaluate(()=>combat.foes[0].hp=combat.foes[0].show=1);
   for(let n=0;n<60;n++){
    await page.waitForFunction(()=>mode==='victory'||(mode==='encounter'&&!busy&&combat.step==='cmd'));
    const turn=await page.evaluate(()=>{
     if(mode==='victory')return null;
     const {round,actor,foes,cd}=combat,{act,t}=foes[0].plan;
     return {round,actor,act,t,available:!cd[actor],broken:Break.on(combat)};
    });
    if(!turn)break;
    const {round,actor,act,t,available,broken}=turn;
    // The rotation holds, apart from the rounds it loses to a break.
    assert.equal(act,broken?'none':round%3?'strike':'sweep');
    if(act==='sweep'&&actor&&available){
     await press('Skill');await page.locator('#panel.battle-skill .actions button').first().click();
    }else await press(t===actor?'Guard':'Attack');
   }
   await press('Continue');
   await page.waitForFunction(()=>mode==='field'&&field.area==='grain',null,{timeout:8000}).catch(async e=>{console.error(errors,await page.evaluate(()=>[mode,field?.area,panel.innerText]));throw e});
   assert.equal(await page.evaluate(()=>state.xp),460);
  }
  assert.deepEqual(errors,[]);
  console.log('Sentinel trial rotation, victory, return and one-time reward passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

const {boot,talk,SHOTS}=require('./h');
const assert=require('node:assert/strict');
(async()=>{
 const portrait=!!process.env.PORTRAIT,recruit=portrait?'pell':'wenna';
 const {page:p,errors,browser}=await boot({save:null,device:{viewport:portrait?{width:390,height:664}:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:portrait?'reduce':'no-preference'}});
 p.setDefaultTimeout(5500);
 const snap=name=>p.screenshot({path:SHOTS+'hearth-'+recruit+'-'+name+'.png'});
 const wait=fn=>p.waitForFunction(fn,null,{timeout:9000});
 try{
  await p.evaluate(recruit=>Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:recruit==='pell'?'grain':'family',xp:2300,
   party:['rowan','mara','ilyan'],v:{intro:1,migrated:1,wheel:1,bridge:1,flour:1},saltmere:{arrived:true,recruit,brine:true,done:true},drowned:{arrived:true,ione:true,tide:recruit==='pell'?'low':'high'},concord:{done:true,schedule:true,shift:recruit==='pell'?'day':'curfew'},frostbell:{arrived:true,kit:true}}),recruit);
  for(const a of ['village','saltVillage','dGallery','cRow','fPost']){
   await p.evaluate(a=>{const s=Hearth.sites[a];go(a,s.x-3,s.y??areas[a].feet)},a);
   await p.waitForFunction(a=>field?.area===a&&mode==='field'&&field.spot?.el?.classList.contains('shared-work'),a);
   const action=async()=>{
    if(!portrait)return p.keyboard.press('e');
    await p.locator('.field-prompt:visible,#panel .actions button:visible').last().tap()
   };
   await action();await wait(()=>mode==='dialog');await snap(a+'-menu');
   await p.locator('#panel .actions button').last().click();
   assert.equal(await p.evaluate(()=>Hearth.count(state)),['village','saltVillage','dGallery','cRow','fPost'].indexOf(a));
   await action();await p.locator('#panel .actions button').nth(portrait?1:0).click();
   await wait(()=>mode==='dialog'&&panel.querySelector('.dialog-advance'));
   await snap(a+'-pair');await talk(p);await wait(()=>mode==='field');
   await p.waitForTimeout(500);await snap(a);
   await action();await wait(()=>mode==='dialog');await talk(p);await wait(()=>mode==='field');
   await action();await wait(()=>mode==='dialog');await p.locator('#panel .actions button').first().click();
   await wait(()=>mode==='dialog'&&panel.querySelector('.dialog-advance'));await talk(p);await wait(()=>mode==='field');await snap(a+'-swap');
   console.log(a,await p.evaluate(()=>[Hearth.count(state),state.xp]),errors.slice(-1));
  }
  await p.reload();await wait(()=>mode==='title');await p.evaluate(()=>resume());await wait(()=>mode==='field');
  assert.deepEqual(await p.evaluate(()=>[state.xp,Hearth.count(state)]),[2375,5]);
  await p.evaluate(()=>{fieldMenu();openRoadBook(false,true)});
  await p.locator('.pair-link').click();await snap('journal');
  assert.equal(await p.locator('.pair-entry').count(),5);
  assert.equal(await p.evaluate(()=>Object.values(state.friendships).filter(Boolean).length),5);
  assert.ok(await p.evaluate(()=>Object.values(state.hearth).every(n=>n===(innerWidth<500?1:2))));
  assert.deepEqual(errors,[]);
 }catch(e){console.error(errors.slice(-4),await p.evaluate(()=>[mode,field?.area,field?.spot?.label,panel.innerText]));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

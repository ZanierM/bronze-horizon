const assert=require('node:assert/strict');
const {boot,talk,SHOTS}=require('./h');
(async()=>{
 const save={scene:'fSpan',joined:true,mage:true,tessa:true,choice:'family',xp:2300,
  party:['rowan','mara','retiredHero'],lineup:['ilyan','ilyan','unknown'],saltmere:{arrived:true,recruit:'wenna',brine:true},concord:{done:true},frostbell:{arrived:true,kit:true,winch:true,cairn:true,ropes:true}};
 const portrait=!!process.env.PORTRAIT;
 const {page:p,browser,errors}=await boot({save,device:{viewport:portrait?{width:390,height:664}:{width:844,height:390},hasTouch:true,isMobile:true}});
 p.setDefaultTimeout(6000);
 const wait=fn=>p.waitForFunction(fn,null,{timeout:6500});
 const click=name=>p.locator('#panel .actions button:visible, .field-prompt:visible').filter({hasText:name}).last().click();
 const snap=name=>p.screenshot({path:SHOTS+'roads-'+(portrait?'portrait-':'')+name+'.png'});
 try{
  assert.deepEqual(await p.evaluate(()=>state.party),['rowan','mara','ilyan']);
  assert.equal(await p.evaluate(()=>new Set(state.lineup).size),6);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(key+'-party-backup'))),save);
  await p.evaluate(()=>openField('fSpan',25));
  await wait(()=>mode==='field'&&field.spot);
  await snap('low');await click('Climb');
  await wait(()=>mode==='field'&&field.upper);
  await snap('upper');
  await p.reload();await wait(()=>mode==='title');await p.evaluate(()=>resume());
  await wait(()=>mode==='field'&&field.upper);
  await p.keyboard.down('ArrowRight');await wait(()=>field.x>47);await p.keyboard.up('ArrowRight');
  await click('Enter');await click('Moon');await snap('inside');
  assert.ok(await p.evaluate(()=>[panel,view.querySelector('.loft-room')].every(el=>{
   const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1
  })));await click('Sun');await click('Moon');
  await wait(()=>mode==='field'&&state.frostbell.hoist);
  assert.equal(await p.evaluate(()=>field.spots.some(s=>s.label.includes('Ride down'))),false);
  const xp=await p.evaluate(()=>state.xp);
  await click('Enter');await click('Leave');
  assert.equal(await p.evaluate(()=>state.xp),xp);
  await p.evaluate(()=>{state.frostbell.service=true;state.position.x=60;openField('fSpan')});
  await snap('lift');await click('Ride to Underbridge');await wait(()=>mode==='field'&&field.area==='fBelow');
  await snap('below');await click('Ride the chain');await wait(()=>mode==='field'&&field.upper);
  await p.keyboard.down('ArrowRight');await wait(()=>field.x>72);await p.keyboard.up('ArrowRight');
  await click('Climb down');await wait(()=>mode==='field'&&!field.upper);
  await p.evaluate(()=>{state.drowned={arrived:true,tide:'high',lung:'asked',divers:true};openField('dVaults',50)});
  await wait(()=>field.area==='dVaults'&&mode==='field');await click('Row up');await p.waitForTimeout(700);await snap('punt');await wait(()=>mode==='dialog');await talk(p);
  await wait(()=>state.drowned.lung==='herbs');
  for(const haul of ['families','seed']){
   await p.evaluate(h=>{Object.assign(state.frostbell,{done:true,haul:h,briefed:false,brake:true,weight:true});openField('fPost',78)},haul);
   await wait(()=>field.area==='fPost'&&mode==='field');
   await click('Orra');await talk(p);await wait(()=>state.frostbell.briefed);
  }
  for(const [x,area] of [[91,'cartroad'],[7,'riverside']]){
   await p.evaluate(x=>{state.v={intro:true,milljaw:true};go('village',x===91?81:18,x===91?53:64)},x);
   await wait(()=>field.area==='village'&&mode==='field');
   const direction=x===91?'ArrowRight':'ArrowLeft';
   await p.keyboard.down(direction);
   await wait(()=>field.spot?.el?.classList.contains('signpost'));
   await p.keyboard.up(direction);
   await snap('sign'+x);await click(x===91?'Walk east':'west steps');
   await p.waitForFunction(a=>field.area===a,area,{timeout:9000});
  }
  assert.deepEqual(errors,[]);console.log('Roads passed');
 }catch(e){console.error(errors,await p.evaluate(()=>[mode,field?.area,field?.x,field?.y,panel.innerText]));await snap('failed');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

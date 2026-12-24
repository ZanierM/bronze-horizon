const {boot,SHOTS}=require('./h');
(async()=>{
 const {page:p,browser,errors}=await boot({save:null,device:{viewport:{width:844,height:390},hasTouch:true,isMobile:true}});
 try{
 p.on('pageerror',e=>console.log(e.stack.slice(0,450)));
 await p.evaluate(()=>Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',xp:2400,fast:true,party:['rowan','mara','ilyan'],saltmere:{arrived:true,recruit:'pell',brine:true,done:true},drowned:{arrived:true,done:true},concord:{done:true},frostbell:{arrived:true,kit:true,haul:'families',briefed:true,done:true},glasswind:{arrived:true,tested:true}}));
 const assert=require('node:assert/strict');
 for(const area of ['gRidge','fPost','saltHarbour','village','dVaults','cRow']){
  await p.evaluate(a=>go(a,55,85),area);
  await p.waitForFunction(a=>mode==='field'&&field.area===a,area,{timeout:5000});
  await p.waitForTimeout(800);
  assert.equal(await p.locator('.world-motion').count(),1);
  if(area==='gRidge')await p.waitForTimeout(4200);
  await p.screenshot({path:SHOTS+'life-'+area+'.png'});
  if(area==='gRidge'){
   assert.equal(await p.locator('.travel-idle').count(),2);
   await p.setViewportSize({width:390,height:664});await p.waitForTimeout(3200);
   await p.screenshot({path:SHOTS+'life-rest.png'});
   await p.keyboard.down('ArrowRight');
   await p.waitForFunction(()=>field.hero.walking&&!document.querySelector('.travel-idle'),null,{timeout:3000});
   await p.keyboard.up('ArrowRight');
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.waitForTimeout(700);assert.equal(await p.locator('.travel-idle').count(),0);
   await p.emulateMedia({reducedMotion:'no-preference'});
   await p.setViewportSize({width:1280,height:800})
  }
  if(area==='fPost'){
   await p.evaluate(()=>{state.clearSky=true;LivingWorld.refresh()});
   await p.waitForTimeout(650);
   await p.evaluate(()=>{state.clearSky=false;LivingWorld.refresh()});
   await p.setViewportSize({width:844,height:390})
  }
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

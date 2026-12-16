// Verify grounded formations and HUD bounds in the city, including summoned wardens.
const assert=require('node:assert/strict');
const {boot,SHOTS}=require('./h');
const {layoutProblems}=require('./salt');
(async()=>{
 const failures=[];
 for(const [width,height] of [[1280,800],[1194,834],[844,390],[390,664]]){
  const {browser,page,errors}=await boot({save:null,device:{viewport:{width,height},deviceScaleFactor:1}});
  try{
   await page.evaluate(()=>{Object.assign(state,{joined:true,mage:true,tessa:true,choice:'grain',xp:1600});
    Object.assign(state.saltmere,{arrived:true,recruit:'pell',brine:true});state.concord={arrived:true,landed:true,shift:'day'}});
   for(const [area,shift] of [
    ['cStair','day'],['cRow','day'],['cFoundry','day'],['cHall','day'],
    ['cRow','curfew'],['cFoundry','curfew'],['cHall','curfew'],['cTower','curfew']
   ]){
    await page.evaluate(({area,shift})=>{state.concord.shift=shift;openField(area,12)},{area,shift});
    await page.waitForFunction(a=>mode==='field'&&field.area===a,area);
    const before=await page.evaluate(()=>field.x);
    await page.keyboard.down('ArrowRight');
    try{await page.waitForFunction(x=>mode==='field'&&field.x>x+3,before,{timeout:4000})}
    finally{await page.keyboard.up('ArrowRight')}
    const ground=await page.evaluate(()=>({y:field.y,top:areas[field.area].top,bottom:areas[field.area].bottom}));
    assert.ok(ground.y>=ground.top&&ground.y<=ground.bottom,area+' floor');
    if(width===844)await page.screenshot({path:SHOTS+'concord-'+area+'-'+shift+'.png'});
   }
   for(const kind of ['stairward','slag','compact','chimes','towerward','gatebell']){
    await page.evaluate(k=>startBattle('concord',{kind:k,practice:true}),kind);
    await page.waitForFunction(k=>combat?.kind===k&&mode==='encounter'&&!busy,kind);
    if(kind==='gatebell')await page.evaluate(()=>{for(const i of [2,3,4])revealCityFoe(combat,i);renderBattle()});
    await page.waitForTimeout(200);
    const issues=await layoutProblems(page);
    for(const issue of issues)failures.push(width+'x'+height+' '+kind+' '+issue);
    if(kind==='gatebell')await page.screenshot({path:SHOTS+'concord-bell-'+width+'.png'});
   }
   failures.push(...errors);
  }finally{await browser.close()}
 }
 console.log(failures.length?failures:'All four Concord layouts passed.');assert.equal(failures.length,0);
})().catch(e=>{console.error(e);process.exitCode=1});

const {boot}=require('./h');
const assert=require('node:assert/strict');
(async()=>{
 for(const recruit of ['pell','wenna']){
  const {browser,page,errors}=await boot({save:null,device:{viewport:recruit==='pell'?{width:390,height:664}:{width:844,height:390},hasTouch:true}});
  try{
   await page.evaluate(r=>{
    Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:r==='pell'?'grain':'family',party:['rowan','mara','ilyan'],xp:1600});
    Object.assign(state.saltmere,{brine:true,recruit:r,done:true});
    state.concord={wren:true,cantor:r==='wenna'};concordTalk();
   },recruit);
   const click=name=>page.getByRole('button',{name,exact:true}).click({timeout:4000});
   await click('After supper');
   const labels=await page.locator('#panel button').allTextContents();
   // The Cantor's empty chair is only noticed once he has been met.
   const total=recruit==='wenna'?5:4;
   assert.equal(labels.length,total+1);
   assert.match(labels[3],recruit==='pell'?/^Pell/:/^Wenna/);
   for(const label of [...labels.slice(0,total),labels[0]+' ✓']){
    await click(label);
    await page.waitForFunction(()=>{
     if(mode==='dialog')document.querySelector('.dialog-advance')?.click();
     return mode==='camp';
    },null,{polling:50,timeout:10000});
   }
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem(saveSlot)).concord);
   assert.equal(Object.keys(saved.supper).length,total);
   assert.ok(saved.wren);
   await click('Back');await click('Back');
   assert.deepEqual(errors,[]);
   console.log(recruit,'passed');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});

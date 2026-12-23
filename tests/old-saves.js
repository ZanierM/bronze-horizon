// Old saves from before the Vale must still load and continue.
const {boot,talk}=require('./h.js');
(async()=>{for(const save of [
  {scene:'lane',lessons:0,joined:true,x:4,y:7,upgrade:'',complete:false,position:{area:'lane',x:30,y:82}},
  {scene:'lesson',lessons:1,joined:true,x:4,y:7,upgrade:'',complete:false},
  {scene:'battle',lessons:2,joined:true,x:4,y:7,upgrade:'',complete:false},
  {scene:'upgrade',lessons:2,joined:true,x:4,y:7,upgrade:'',complete:false},
  {scene:'warden',lessons:2,joined:true,upgrade:'Sunder',complete:true,mage:true},
  {scene:'sentinel',lessons:2,joined:true,upgrade:'Sunder',complete:true,mage:true,warden:true},
  {scene:'sky',lessons:2,joined:true,upgrade:'Fault Line',complete:true,mage:true,warden:true,bossWon:true,ended:true,position:{area:'sky',x:50,y:56}},
  {scene:'grain',lessons:2,joined:true,upgrade:'Sunder',complete:true,mage:true,warden:true,bossWon:true,ended:true,ch3:true,metTessa:true,position:{area:'grain',x:20,y:70}},
 ]){
  const {browser,page,errors}=await boot({save});
  const t=await page.evaluate(()=>document.querySelector('#panel h2')?.textContent);
  await page.locator('#panel .actions button').first().click();await page.waitForFunction(()=>!['loading','title'].includes(mode));
  const r=await page.evaluate(()=>({mode,scene:state.scene,area:field?.area,x:field?.x&&+field.x.toFixed(1),title:document.querySelector('#panel h2')?.textContent,hp:typeof combat!=='undefined'&&combat?.max}));
  console.log(save.scene.padEnd(9),'title:',t,'->',JSON.stringify(r),errors.length?errors:'');
  await browser.close()}})();

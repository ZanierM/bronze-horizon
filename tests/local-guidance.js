// Local directions: the Quest panel and the title's Continue line point the way from where the party stands, from
// one objective. Saves after the Milljaw (on East Cart Road and back in Aster), around the mill sluice, after the
// Salt Flats back gate opens, at the harbour and after Quell, plus saves from older builds.
// Usage: node tests/local-guidance.js
const {boot}=require('./h.js');
const vale=(flags,area,x)=>({scene:area,joined:true,v:{intro:1,...flags},position:{area,x,y:80},xp:200});
const salt=(flags,area,x)=>({scene:area,joined:true,mage:true,tessa:true,complete:true,ch2:true,ch3:true,ch3done:true,bossWon:true,ended:true,warden:true,harrowWon:true,mark:true,choice:'grain',party:['rowan','mara','tessa'],v:{intro:1,milljaw:1,wagon:1,gate:1,wolf:1,tooth:1,wheel:1,bridge:1,flour:1,flourSent:1,end:1,hounds:1},saltmere:{arrived:1,...flags},position:{area,x,y:80},xp:800});
const CASES=[
 ['after the Milljaw, saved on East Cart Road',vale({milljaw:1},'cartroad',40),/On East Cart Road\. Next: follow the cart road east to Mill Pond/,/^Follow the cart road east to Mill Pond\. Find Ada’s flour wagon/],
 ['after the Milljaw, back in Aster',vale({milljaw:1},'village',50),/In Aster\. Next: leave Aster by the east gate/,/^Leave Aster by the east gate onto the Cart Road\./],
 ['before the sluice, at Mill Pond',vale({milljaw:1,wagon:1,gate:1,wolf:1},'pond',50),/At Mill Pond\. Next: head east to the mill. Free the mill wheel/,/^Head east to the mill\. Free the mill wheel at the sluice\./],
 ['before the sluice, at the mill',vale({milljaw:1,wagon:1,gate:1,wolf:1},'mill',30),/At the old mill\. Next: free the mill wheel at the sluice/,/^Free the mill wheel at the sluice\./],
 ['after the sluice, on the Reedbank',vale({milljaw:1,wagon:1,gate:1,wolf:1,wheel:1,flourSent:1},'riverside',40),/On the Reedbank\. Next: follow the towpath east to Mill Pond. Lower the miller’s footbridge/,/^Follow the towpath east to Mill Pond\. Lower the miller’s footbridge/],
 ['bridge down, tooth still on the mill bridge, in Aster',vale({milljaw:1,wagon:1,gate:1,wolf:1,wheel:1,bridge:1,flour:1,flourSent:1},'village',50),/Next: cross the footbridge by the bakery to the mill. Pick up the glint/,/^Cross the footbridge by the bakery to the mill\. Pick up the glint/],
 ['Salt Flats back gate open, on the Flats',salt({mark2:1,gulls:1,recruit:'pell',brineMet:1,flats:1},'saltFlats',40),/On the Salt Flats\. Next: go through the back gate east to the harbour. Clear the cutters/,/^Go through the back gate east to the harbour\. Clear the cutters from the quay\./],
 ['Salt Flats back gate open, in the village',salt({mark2:1,gulls:1,recruit:'pell',brineMet:1,flats:1},'saltVillage',40),/In Saltmere Village\. Next: head east out of the village to the Salt Flats. Clear the cutters/,/^Head east out of the village to the Salt Flats\. Clear the cutters/],
 ['harbour cleared, at the harbour',salt({mark2:1,gulls:1,recruit:'pell',brineMet:1,flats:1,cutters:1},'saltHarbour',30),/At the harbour\. Next: stop Quell’s crane/,/Stop Quell’s crane/],
 ['after Quell frees the harbour',salt({mark2:1,gulls:1,recruit:'pell',brineMet:1,flats:1,cutters:1,quell:1},'saltHarbour',40),/At the harbour\. Next: walk east out along the breakwater. Speak with the scholar/,/^Walk east out along the breakwater\. Speak with the scholar/],
];
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 for(const [name,save,cont,quest] of CASES){
  const {browser,page,errors}=await boot({save});
  const t=await page.evaluate(()=>document.querySelector('.opening-next')?.textContent||'');
  check(cont.test(t),name+' · Continue: '+t);
  await page.locator('#panel button',{hasText:'Continue'}).click();
  await page.waitForFunction(()=>mode==='field',null,{timeout:15000}).catch(()=>{});await page.waitForTimeout(400);
  // Close any arrival note, then read the Quest panel.
  const q=await page.evaluate(()=>{field.goalStart=null;fieldText();return document.querySelector('#panel p')?.textContent||''});
  check(quest.test(q),name+' · Quest: '+q);
  check(!errors.length,name+' errors '+errors);await browser.close()}
 // Saves from older builds (no story flags beyond these) still get a direction that fits where they stand.
 for(const [name,save,cont] of [
  ['old save on the lane',{scene:'lane',lessons:0,joined:true,x:4,y:7,upgrade:'',complete:false,position:{area:'lane',x:30,y:82}},/^On East Cart Road\. Next: follow the cart road east to Mill Pond/],
  ['old save at the warden',{scene:'warden',lessons:2,joined:true,upgrade:'Sunder',complete:true,mage:true},/^On the sky road\. Next: approach the bronze warden/],
  ['old save on the sky road, gate open',{scene:'sky',lessons:2,joined:true,upgrade:'Fault Line',complete:true,mage:true,warden:true,bossWon:true,ended:true,position:{area:'sky',x:50,y:56}},/^On the sky road\. Next: go east through the gate onto the Grain Road\.$/],
  ['old save on the Grain Road',{scene:'grain',lessons:2,joined:true,upgrade:'Sunder',complete:true,mage:true,warden:true,bossWon:true,ended:true,ch3:true,metTessa:true,position:{area:'grain',x:20,y:70}},/^On the Grain Road\. Next: drive the road wolf away/]]){
  const {browser,page,errors}=await boot({save});
  const t=await page.evaluate(()=>document.querySelector('.opening-next')?.textContent||'');
  check(cont.test(t),name+' · Continue: '+t);check(!errors.length,name+' errors '+errors);await browser.close()}
 console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

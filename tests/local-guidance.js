// Local directions: the Quest panel and the title's Continue line point the way from where the party stands, from
// one objective. Saves after the Milljaw (on East Cart Road and back in Aster), around the mill sluice, after the
// Salt Flats back gate opens, at the harbour and after Quell, across the Drowned Station at both tides, plus saves
// from older builds. The title shows the place, then the next step on its own line.
// Usage: node tests/local-guidance.js
const {boot}=require('./h.js');
const vale=(flags,area,x)=>({scene:area,joined:true,v:{intro:1,...flags},position:{area,x,y:80},xp:200});
const salt=(flags,area,x)=>({scene:area,joined:true,mage:true,tessa:true,complete:true,ch2:true,ch3:true,ch3done:true,bossWon:true,ended:true,warden:true,harrowWon:true,mark:true,choice:'grain',party:['rowan','mara','tessa'],v:{intro:1,milljaw:1,wagon:1,gate:1,wolf:1,tooth:1,wheel:1,bridge:1,flour:1,flourSent:1,end:1,hounds:1},saltmere:{arrived:1,...flags},position:{area,x,y:80},xp:800});
// The Drowned Station: Saltmere is done, Brine has sailed the party across.
const SALT_DONE={arrived:1,mark2:1,gulls:1,recruit:'pell',brineMet:1,flats:1,cutters:1,quell:1,brine:1,cantor:1,mark3:1,done:1};
const drown=(flags,area,x,tide='high')=>({...salt({},area,x),saltmere:SALT_DONE,drowned:{arrived:1,landed:1,tide,lampreys:1,...flags},position:{area,x,y:70},xp:1200});
const CASES=[
 ...[['cStair',{},'Water Gate'],['cRow',{wardens:1},'bell schedule'],['cFoundry',{wardens:1,schedule:1},'slag hounds'],['cHall',{wardens:1,schedule:1,pit:1,clerk:1},'tuning drones'],['cTower',{wardens:1,schedule:1,pit:1,clerk:1,drones:1,wren:1,cantor:1},'Provost Hale']].map(([a,f,goal])=>['Concord '+a,{...drown({done:1},a,6),concord:{arrived:1,landed:1,...f}},new RegExp(goal,'i'),new RegExp(goal,'i')]),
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
 ['station: the divers hold the vaults, saved in the Roof Gallery',drown({ione:1,pipes:1,wheel:1,sentry:1},'dGallery',40,'low'),/In the Roof Gallery\. Next: take the stair east down to the Pipe Hall\. Clear the divers from the vaults/,/^Take the stair east down to the Pipe Hall\. Clear the divers from the vaults\./],
 ['station: ledgers read, high tide, in the vaults',drown({ione:1,pipes:1,wheel:1,sentry:1,divers:1,ledger:1,cantor:1,mark4:1},'dVaults',40,'high'),/In the Ledger Vaults\. Next: have Brine row you west back to the Pipe Hall\. Drain the hall/,/^Have Brine row you west back to the Pipe Hall\. Drain the hall at the sluice wheel\./],
 ['station: ledgers read, low tide, in the Pipe Hall',drown({ione:1,pipes:1,wheel:1,sentry:1,divers:1,ledger:1,cantor:1,mark4:1},'dPipes',50,'low'),/In the Pipe Hall\. Next: climb down the hatch ladder to the Engine Deep\. Stop the Tide Engine/,/^Climb down the hatch ladder to the Engine Deep\. Stop the Tide Engine\./],
 ['station: engine stopped, in the Engine Deep',drown({ione:1,pipes:1,wheel:1,sentry:1,divers:1,ledger:1,cantor:1,mark4:1,engine:1},'dEngine',50,'low'),/In the Engine Deep\. Next: climb the ladder west up to the Pipe Hall\. Ione is waiting at the bell cage/,/^Climb the ladder west up to the Pipe Hall\. Ione is waiting at the bell cage on the roof\./],
 ['station: back in Saltmere mid-region',{...drown({ione:1},'saltVillage',40),scene:'saltVillage'},/In Saltmere Village\. Next: .+Listen at the speaking pipes/,/Listen at the speaking pipes/],
];
// The title shows where the party stands, then the next step on its own line. Read them back as one sentence,
// 'On East Cart Road. Next: follow the cart road…', so each case checks both the place and the step.
const openingLine=()=>{const n=document.querySelector('.opening-next');if(!n)return '';
 const at=n.parentElement.firstChild?.nodeType===3?n.parentElement.firstChild.textContent.trim().replace(/\.$/,''):'',step=n.textContent.trim();
 return (at?at+'. Next: ':'')+(at?step.charAt(0).toLowerCase()+step.slice(1):step)};
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 for(const [name,save,cont,quest] of CASES){
  const {browser,page,errors}=await boot({save});
  const t=await page.evaluate(openingLine);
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
  const t=await page.evaluate(openingLine);
  check(cont.test(t),name+' · Continue: '+t);check(!errors.length,name+' errors '+errors);await browser.close()}
 console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

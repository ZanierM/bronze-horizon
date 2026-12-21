// Frostbell Peaks, the first Act II region: from Concord's ending to the last haul, following Frost.objective().
// Fights use a plain policy (Confirm, else Answer, else Attack); the rope puzzle and the haul use their answers.
// Usage: node tests/frostbell-route.js   (HAUL=seed for the other choice, START=1 to begin at the Reply Court, DEV=fold)
const {boot}=require('./h.js');const {devices}=require('playwright');
const DEV=process.env.DEV==='fold'?{viewport:{width:960,height:690},isMobile:true,hasTouch:true}:devices['iPhone 13 landscape'];
const HAUL=process.env.HAUL||'families';
(async()=>{const {browser,page,errors}=await boot({save:null,device:DEV});if(process.env.START)await page.evaluate(()=>{window.__START=1});const log=s=>console.log(s);
 await page.evaluate(()=>{
  Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,ended:true,choice:'grain',xp:2200,party:['rowan','mara','ilyan']});
  Object.assign(state.saltmere,{brine:true,done:true,arrived:true,recruit:'pell',pellShown:true});
  state.drowned={arrived:true,landed:true,engine:true,done:true,bell:'silence',tide:'low'};
  state.concord={arrived:1,landed:1,seagate:1,ration:1,schedule:1,wardens:1,foundry:1,pit:1,clerk:1,drones:1,wren:1,cantor:1,towerward:1,hale:1,done:1,choice:'open',burns:'done',bunk:'done',crew:'done'};
  if(window.__START){state.frostbell={arrived:true,kit:true,cairn:true,winch:true,echoes:true,rubbing:true,ropes:true,service:true,weight:true,brake:true};state.xp=2500}
  migrateSave();save();openField(window.__START?'fCourt':'cTower',window.__START?30:60);});
 await page.waitForFunction(()=>mode==='field',null,{timeout:15000});
 const prefer=['Take the north stair','West · Ring','East · Three knots',HAUL==='families'?'Bring up the families':'Bring up the seed','Commit the lift','Continue','Explore Frostbell'];
 const avoid=/^(Leave|Back|Decide later|Return to Concord|Reconsider|Skip crossing|Title screen|World map|Kettle Post|Step back)$/;
 const losses={},seen=[];let lastObj='',stuck=0,finished=false;
 for(let step=0;step<8000;step++){
  const st=await page.evaluate(()=>({mode,busy,area:field?.area,x:field?.x,o:Frost.objective(),done:!!state.frostbell?.done,fb:JSON.stringify(state.frostbell||{}),
   b:[...document.querySelectorAll('#panel .actions button, dialog[open] button')].filter(b=>!b.disabled&&b.offsetParent).map(b=>b.textContent),adv:!!document.querySelector('#panel button.dialog-advance')}));
  if(st.done&&st.mode!=='dialog'&&st.mode!=='encounter'){finished=true;log('DONE haul='+JSON.parse(st.fb).haul+' mode '+st.mode);break}
  if(st.o.here!==lastObj){log('objective: '+st.o.here+' ['+st.o.area+(st.o.id?' fight '+st.o.id:'')+']');lastObj=st.o.here;stuck=0}else if(++stuck>400){log('STUCK at '+JSON.stringify(st));log(await page.evaluate(()=>JSON.stringify({step:combat?.step,actor:combat?.actor,ei:combat?.enemyIndex,round:combat?.round,heroes:combat?.heroes.map(h=>h.id+':'+h.hp),foes:combat?.foes.map(f=>f.k+':'+f.hp+':'+f.plan?.act),dlg:[...document.querySelectorAll('dialog[open]')].map(d=>d.className),panel:panel.className,kind:panel.dataset.kind})));break}
  if(st.mode==='encounter'){
   if(st.busy||!st.b.length){await page.waitForTimeout(120);continue}
   stuck=0;
   const pick=st.b.find(t=>/^Confirm/.test(t))||st.b.find(t=>t==='Answer')||st.b.find(t=>/^Attack/.test(t))||st.b[0];
   await page.locator('#panel .actions button',{hasText:pick}).first().click().catch(()=>{});await page.waitForTimeout(120);continue}
  if(st.b.some(t=>/Retry battle/.test(t))){const k=await page.evaluate(()=>combat?.kind);losses[k]=(losses[k]||0)+1;log('LOST '+k);
   if(losses[k]>=3){log('giving up on '+k);break}
   await page.locator('#panel button',{hasText:'Retry battle'}).click();await page.waitForTimeout(600);continue}
  if(st.mode==='dialog'&&st.adv){await page.locator('#panel button.dialog-advance').first().click().catch(()=>{});await page.waitForTimeout(80);continue}
  if(st.mode!=='field'||st.b.length&&st.mode!=='field'){
   const second=await page.evaluate(()=>/2 \/ 2/.test(panel.querySelector('h2')?.textContent||''));
   const pick=(second&&st.b.includes('East · Three knots')?'East · Three knots':null)||prefer.find(p=>st.b.includes(p))||st.b.find(t=>!avoid.test(t));
   if(pick){await page.locator('#panel .actions button, dialog[open] button',{hasText:pick}).first().click().catch(()=>{});await page.waitForTimeout(150);continue}
   await page.waitForTimeout(150);continue}
  // field
  const o=st.o;
  if(st.area!==o.area){
   await page.evaluate(o=>{const P=PEAKS,i=P.indexOf(field.area),j=P.indexOf(o.area);field.target=field.arrive=null;
    if(field.area==='cTower'){const s=field.spots.find(s=>/Frostbell/.test(s.label));if(s){field.x=s.x;useSpot(field,s)}return}
    field.x=j>i?98:2;Frost.tick(field,null)},o);
   await page.waitForTimeout(500);continue}
  await page.evaluate(o=>{field.target=field.arrive=null;
   if(o.id){const foe=field.foes.find(f=>f.kind===o.id);if(foe){field.x=foe.x;Frost.tick(field,foe);return}}
   const s=field.spots.filter(s=>!s.when||s.when()).sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0];
   if(s){field.x=s.x;useSpot(field,s)}},o);
  await page.waitForTimeout(400);
 }
 log('losses '+JSON.stringify(losses)+' xp '+await page.evaluate(()=>state.xp)+' level '+await page.evaluate(()=>level()));
 log('errors '+JSON.stringify(errors));await browser.close();process.exit(errors.length||!finished||Object.keys(losses).some(k=>losses[k]>=3)?1:0)})();

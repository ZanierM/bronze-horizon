// Check the two full Concord routes from a completed pre-Concord save. Fast travel
// moves between checkpoints inside a scene. Exits, encounters, commands, rewards,
// dialogue and save writes all go through their production handlers.
const assert=require('node:assert/strict');
const {boot}=require('./h');
async function run(choice){
 const family=choice==='family',bell=family?'answer':'silence',ending=family?'bell':'open';
 const {browser,page,errors}=await boot({save:null,device:{viewport:family?{width:844,height:390}:{width:1280,height:800}}});
 try{
  await page.evaluate(({choice,bell})=>{
   const timer=window.setTimeout;window.setTimeout=(fn,ms,...args)=>timer(fn,Math.min(ms,6),...args);
   const animation=Element.prototype.animate;Element.prototype.animate=function(k,o){return animation.call(this,k,typeof o==='object'?{...o,duration:1,delay:0}:1)};
   Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,ended:true,choice,xp:1600,party:['rowan','mara','ilyan']});
   Object.assign(state.saltmere,{brine:true,done:true,arrived:true,recruit:choice==='family'?'wenna':'pell',pellShown:true,wennaShown:true});
   state.drowned={arrived:true,landed:true,engine:true,done:true,bell,tide:'low'};save();showDrownEnding();
  },{choice,bell});
  await page.getByRole('button',{name:'Sail to Concord'}).click();
  const fieldReady=area=>page.waitForFunction(a=>mode==='field'&&field.area===a,area,{timeout:10000});
  const settle=async()=>{await page.waitForFunction(()=>{
   if(mode==='dialog')document.querySelector('.dialog-advance')?.click();
   return mode==='field'||mode==='card';
  },null,{polling:20,timeout:10000})};
  const use=async label=>{
   await page.evaluate(t=>{const s=field.spots.find(p=>p.label.includes(t));if(!s)throw Error(field.area+' lacks '+t);
    field.x=s.x;field.y=s.y;field.arrive=null;field.target=null;useSpot(field,s)},label);
   await settle();
  };
  const exit=async(area,dir=1)=>{await page.evaluate(d=>{field.target=field.arrive=null;field.x=d===1?98:2;concordTick(field,null)},dir);await fieldReady(area)};
  const battle=async kind=>{
   await page.evaluate(k=>{const foe=field.foes.find(f=>f.kind===k);if(!foe)throw Error('Encounter missing: '+k);
    field.arrive=null;field.x=foe.x-foe.stop;concordTick(field,foe)},kind);
   await page.waitForFunction(k=>combat?.kind===k&&mode==='encounter',kind);
   await page.waitForFunction(()=>{
    if(mode==='victory'){const bs=[...document.querySelectorAll('#panel .actions button')];(bs.find(b=>b.textContent==='Continue')||bs[0])?.click();return false}
    if(mode==='field')return true;
    if(mode==='dialog'){document.querySelector('.dialog-advance')?.click();return false}
    if(busy||mode!=='encounter')return false;
    const buttons=[...document.querySelectorAll('#panel button')].filter(b=>!b.disabled);
    const action=buttons.find(b=>b.textContent.startsWith('Confirm'))||buttons.find(b=>b.textContent==='Attack');
    action?.click();return false;
   },null,{polling:20,timeout:45000});
   console.log(choice,kind,'won');
  };
  await fieldReady('cStair');
  await page.evaluate(()=>{field.arrive=field.target=null;field.x=20;concordTick(field,null)});await settle();
  await use('Rig the sea gate');await battle('stairward');await exit('cRow');
  await use(family?'Feed the late crew':'Hollin carter');await use('Dress the workers');await use('bunk ledger');await use('station crew list');await use('Copy the shift schedule');
  await exit('cFoundry');await battle('slag');await use('his letter');await use('casting pit');await use('false shift');await exit('cRow',-1);
  await use('Mix burn salve');
  if(family){await use('Warn the convoy');await exit('cFoundry')}else await use('Dace’s foundry key');
  await battle('compact');await exit('cHall');await battle('chimes');await use('at the bench');await use('the Cantor');
  await exit('cTower');await battle('towerward');await battle('gatebell');
  await page.evaluate(()=>useSpot(field,field.spots.find(s=>s.label.includes('rope'))));
  await page.getByRole('button',{name:family?'Leave the bell to the city':'Ring the gates open'}).click();await settle();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('bronze-horizon-stage1-v1')));
  for(const key of ['landed','seagate','ration','schedule','wardens','foundry','pit','clerk','drones','wren','cantor','towerward','hale','done'])assert.ok(saved.concord[key],key);
  for(const quest of ['burns','bunk','crew'])assert.equal(saved.concord[quest],'done',quest);
  assert.equal(saved.concord.choice,ending);assert.equal(saved.drowned.bell,bell);assert.deepEqual(errors,[]);
  console.log(choice,ending,'all checkpoints and keepsakes saved');
 }finally{await browser.close()}
}
(async()=>{for(const choice of process.argv.slice(2).length?process.argv.slice(2):['grain','family'])await run(choice)})().catch(e=>{console.error(e);process.exitCode=1});

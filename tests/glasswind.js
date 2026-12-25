const {boot,SHOTS,talk}=require('./h');const {press}=require('./player');
(async()=>{
 const {page:p,browser,errors}=await boot({save:null,device:{viewport:{width:844,height:390},hasTouch:true,isMobile:true}});
 try{
 p.on('pageerror',e=>console.log(e.stack.slice(0,450)));
 await p.evaluate(()=>Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',xp:2400,xpGot:['frost/weight','frost/surveyor'],fast:true,party:['rowan','mara','ilyan'],saltmere:{arrived:true,recruit:'pell',brine:true,done:true},drowned:{arrived:true,done:true},concord:{done:true},frostbell:{arrived:true,kit:true,haul:'families',briefed:true,done:true},glasswind:{arrived:true,tested:true}}));
 const assert=require('node:assert/strict');
 const ev=(...a)=>p.evaluate(...a),wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:6500});
 const enter=async a=>{await ev(a=>go(a,32),a);await wait(a=>mode==='field'&&field.area===a,a)};
 const use=async x=>{await ev(x=>useSpot(field,field.spots.find(s=>s.x===x)),x)};
 const click=label=>ev(label=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===label&&!b.disabled&&b.getClientRects().length).click(),label);
 await ev(()=>{const timer=window.setTimeout;window.setTimeout=(f,t,...args)=>timer(f,t/8,...args)});
 for(const saveCart of [true,false]){
 await ev(v=>{state.glasswind={arrived:true,tested:true};state.saltmere.recruit=v?'pell':'wenna'},saveCart);
 await enter('gScale');
 await use(46);await click('Stop the winch');
 for(let i=0;i<42;i++){
  await wait(()=>mode==='victory'||mode==='encounter'&&!busy&&combat.step==='cmd');
  const data=await ev(()=>mode==='victory'?null:[combat.round,combat.actor,combat.foes[0].hp,combat.focus.points]);
  if(!data)break;
  // Past the opening this checks, read the winch and answer it: attacking alone loses.
  if(data[0]>2){while(await press(p))await p.waitForTimeout(20);break}
  if(i===2){
   await p.locator('.focus-key').click();
   await p.screenshot({path:SHOTS+'gw-tandem.png'});
   await p.locator('.tandem-order').click({timeout:1500});
   assert.equal(await ev(()=>combat.heroes[0].tandem),8)
  }
  if(saveCart&&data[0]===2&&!await ev(()=>combat.secured)){
   await click('Brace cart');await click('Brace now')
  }else await ev(i=>{act(i===1?'skill':'attack',i<2?1:0)},i)
 }
 await talk(p);await wait(()=>mode==='field');
 assert.equal(await ev(()=>state.glasswind.cargo),saveCart)
 }
 for(const haul of ['families','seed'])for(const cargo of [true,false])for(const warning of ['huts','convoy']){
  await ev(haul=>{state.saltmere.recruit='pell';state.frostbell.haul=haul;state.glasswind={}},haul);
  await enter('fPost');await ev(()=>Glass.depart());await click(cargo?'Arrive now':warning==='huts'?'Ride with Brine':'Sit with Pell');await talk(p);await wait(()=>mode==='field'&&field.area==='gYard');
  assert.equal(await ev(()=>field.y),85);
  assert.equal(await ev(()=>state.glasswind.helper),haul==='families'?'watcher':'driver');
  await use(45);await talk(p);await wait(()=>mode==='field'&&state.glasswind.tested);
  await ev(cargo=>Object.assign(state.glasswind,{winch:true,cargo}),cargo);
  await enter('gTor');await ev(()=>Glass.chart());await use(76);await click('Tower · Convoy');await click('Reconsider');
  await click(warning==='huts'?'Kite · Huts':'Tower · Convoy');await click('Send warning');await talk(p);
  await wait(()=>mode==='field');
  for(const [a,x] of [['gYard',26],[warning==='huts'?'gRidge':'gCut',64],['gYard',61]]){
   await enter(a);await use(x);await talk(p);await wait(()=>mode==='field')
  }
  assert.equal(await ev(()=>state.glasswind.warning),warning);
  assert(await ev(()=>state.glasswind.done));console.log(haul,cargo,warning)
 }
 await p.reload();await wait(()=>mode==='title');await ev(()=>resume());await wait(()=>mode==='field'&&state.glasswind.done);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

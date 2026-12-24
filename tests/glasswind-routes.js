const {boot,SHOTS,talk}=require('./h');
(async()=>{
 const {page:p,browser,errors}=await boot({save:null,device:{viewport:{width:844,height:390},hasTouch:true,isMobile:true}});
 try{
 p.on('pageerror',e=>console.log(e.stack.slice(0,450)));
 await p.evaluate(()=>Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',xp:2400,fast:true,party:['rowan','mara','ilyan'],saltmere:{arrived:true,recruit:'pell',brine:true,done:true},drowned:{arrived:true,done:true},concord:{done:true},frostbell:{arrived:true,kit:true,haul:'families',briefed:true,done:true},glasswind:{arrived:true,tested:true}}));
 const assert=require('node:assert/strict');
 const ev=(...a)=>p.evaluate(...a),wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:6500});
 const enter=async a=>{await ev(a=>go(a,64),a);await wait(a=>mode==='field'&&field.area===a,a)};
 const use=async x=>{await ev(x=>useSpot(field,field.spots.find(s=>s.x===x)),x)};
 const click=label=>ev(label=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===label&&!b.disabled&&b.getClientRects().length).click(),label);
 const through=async(x,a)=>{await use(x);await wait(a=>mode==='field'&&field.area===a,a)};
 for(const haul of ['seed','families']){await ev(haul=>state.frostbell.haul=haul,haul);await enter('fPost');await p.waitForTimeout(2300);await p.screenshot({path:SHOTS+'gw-'+haul+'.png'})}
 await enter('fPost');await through(91,'gYard');
 await use(26);await click('Toward the tail');await click('Try again');await click('Above the crossing');await talk(p);
 await wait(()=>state.glasswind.pattern);
 await through(82,'gRidge');await through(88,'gScale');await through(14,'gCut');await through(88,'gScale');
 await ev(()=>state.glasswind.winch=true);
 await enter('gScale');await through(82,'gTor');await use(76);await click('Kite · Huts');await click('Send warning');await talk(p);
 await through(19,'gYard');await through(93,'gTor');
 await ev(()=>showWorldMap(()=>{},null,'glasswind'));await p.waitForTimeout(400);await p.screenshot({path:SHOTS+'gw-chart.png'});
 await p.locator('[data-place=gCut]').click({timeout:2000});assert.deepEqual(errors,[]);console.log('Routes passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

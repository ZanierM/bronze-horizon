// The break bar's rules. Usage: node tests/break-bar.js [fight,fight…]
// 1. In a bare two-foe fight: what fills a notch, what doesn't, and what a break does.
// 2. In every kind of fight: break the enemy on the heroes' turn and again on its own, play on with the real buttons, and
//    check that nothing strikes while broken, that the fight's own trick doesn't get stuck, and that it goes on afterwards.
const {boot}=require('./h.js');const {install}=require('./player.js');
const base=(k={})=>`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:1200});state.v.intro=1;state.v.level=8;state.saltmere={arrived:1,recruit:'pell',pellShown:1,brineMet:1,brine:1,quell:1,done:1};state.drowned={arrived:1,done:1};state.concord={arrived:1,done:1,choice:'open'};state.frostbell={arrived:1,kit:1};Object.assign(state,${JSON.stringify(k)});`;
const START={
 wolf:base()+'startValeNow("wolf")',harrow:base()+'startRoadNow("harrow",false,false)',warden:base()+'startEncounterNow(false,true)',sentinel:base()+'startEncounterNow(true,false)',
 ...Object.fromEntries(['gulls','crabs','eel','cutters','quell'].map(k=>[k,base({drowned:{}})+`startBattleNow("saltmere",{kind:"${k}",practice:true})`])),
 ...Object.fromEntries(['lampreys','sentry','divers','engine'].map(k=>[k,base({drowned:{arrived:1,tide:'low'}})+`startBattleNow("drowned",{kind:"${k}",practice:true})`])),
 ...Object.fromEntries(['stairward','slag','compact','chimes','towerward','gatebell'].map(k=>[k,base({concord:{arrived:1,metHale:1}})+`startBattleNow("concord",{kind:"${k}",practice:true})`])),
 ...Object.fromEntries(['cairn','winch','echoes','drift','weight','surveyor'].map(k=>[k,base()+`startBattleNow("frost",{kind:"${k}"})`])),
 ...Object.fromEntries(['tusk','zephyr','keel','haven','socket','jaw','foil','canticle'].map(k=>['hunt '+k,base()+`startBattleNow("hunt",{kind:"${k}",area:"lane"})`])),
 haulage:base({glasswind:{arrived:1,tested:1}})+'startBattleNow("glass",{kind:"haulage"})'};
// Every wait and animation ends at once: only the rules matter here.
const quick=()=>{const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>q.shift()?.();
 window.setTimeout=(f,ms,...a)=>{q.push(()=>f(...a));ch.port2.postMessage(0);return 0};
 Element.prototype.animate=()=>{const r={finished:Promise.resolve(),cancel(){},finish(){},currentTime:0,playbackRate:1,addEventListener(k,f){if(k==='finish')Promise.resolve().then(f)}};Promise.resolve().then(()=>r.onfinish?.());return r};
 for(const n of ['spark','numberAt','animateUnit','bellRing','pose','wheelJolt'])if(typeof window[n]==='function')window[n]=()=>{};CombatArt.impact=CombatArt.number=()=>{};
 window.motion=async()=>{};window.strike=async(from,to,type,contact,recover)=>{contact?.();recover?.()};window.valeEnemyStrike=async(id,target,action,contact,miss)=>{if(!miss)contact?.()}};
const device={viewport:{width:1280,height:800},reducedMotion:'reduce'};
let bad=0;
async function testRules(){
 const {browser,page,errors}=await boot({save:null,device});await page.evaluate(quick);await page.evaluate(()=>{window.advance=()=>{}});
 const rules=await page.evaluate(async()=>{
  const out=[],ok=(name,pass,got)=>out.push([!!pass,name,got]);
  FIGHTS.sandbox={...FIGHTS.road,party:()=>['rowan','mara','ilyan','tessa'],bench:()=>[],setup(){},notches:()=>window.SIZE||0,label:()=>'Practice',bg:()=>'grain',heroAt:i=>[10+i*12,24,34],endRound(){},plans(c){c.foes.forEach(f=>f.plan={act:'none',danger:false,chip:'Waiting'})},
   foes:()=>[0,1].map(i=>({k:'dummy',uid:'d'+i,name:'Dummy '+i,the:'dummy '+i,short:'Dummy',hp:400,art:'wolf',x:60+i*10,bottom:26,h:30,cls:[],row:'front'})),
   afterHit(c,H,cmd,f,lines){if(cmd==='skill'&&H.id==='ilyan'&&f.plan.windup)interrupt(f)},victory(){},intent:()=>'',tip:()=>'',hint:()=>'',foeTags:()=>'',foeTurn:()=>false,defeatText:'',stepBack(){},retry(){}};
  async function fight(size=3){
   state=fresh();migrateSave();Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,xp:1200});window.SIZE=size;combat=null;startBattleNow('sandbox',{});const c=combat;
   for(let i=0;i<400&&!(mode==='encounter'&&!busy&&c.step);i++)await new Promise(r=>setTimeout(r,0));
   const who=id=>c.heroes.findIndex(h=>h.id===id);
   return {c,F:c.foes,H:id=>c.heroes[who(id)],do:async(id,cmd,t=0)=>{c.actor=who(id);busy=false;mode='encounter';await act(cmd,t);busy=false},
    hit:async(id,dmg,more={},f=0)=>{const lines=[];c.foes[f].plan={act:'strike',t:who(id),dmg,chip:'Strike',...more};await foeAttack(c,c.foes[f],lines);return lines.join(' ')},guard:id=>{c.guards[who(id)]=true}}
  }
  const WIND={act:'sweep',windup:true,danger:true,chip:'Wind-up',t:0,dmg:20},BIG={danger:true};
  {const k=await fight();await k.do('rowan','attack');await k.do('mara','skill');ok('plain hits and skills fill nothing',k.c.bar.n===0,k.c.bar.n)}
  {const k=await fight();k.guard('rowan');await k.hit('rowan',12);ok('blocking a plain move fills nothing',k.c.bar.n===0,k.c.bar.n)}
  {const k=await fight();await k.hit('rowan',30,BIG);ok('taking a marked move without an answer fills nothing',k.c.bar.n===0,k.c.bar.n)}
  {const k=await fight();k.guard('rowan');const said=await k.hit('rowan',30,BIG);ok('guarding a marked move fills a notch',k.c.bar.n===1,k.c.bar.n);ok('the first notch says what the bar is for',/Break bar/.test(said),said)}
  {const k=await fight();await k.do('rowan','cover');await k.hit('mara',30,BIG);ok('covering a marked move fills a notch',k.c.bar.n===1,k.c.bar.n)}
  {const k=await fight();k.F[0].plan={...WIND};k.F[0].plan.act='sweep';await k.do('ilyan','skill');ok('stopping a wind-up fills a notch',k.c.bar.n===1,k.c.bar.n)}
  {const k=await fight();k.F[0].shell=true;await k.do('mara','skill');ok('splitting a shell fills a notch',k.c.bar.n===1&&!k.F[0].shell,k.c.bar.n)}
  {const k=await fight();k.guard('rowan');await k.hit('rowan',30,BIG);await k.hit('rowan',30,BIG,1);ok('one hero fills one notch a round',k.c.bar.n===1,k.c.bar.n);
   k.guard('mara');await k.hit('mara',30,BIG);ok('one enemy gives one notch a round',k.c.bar.n===1,k.c.bar.n);
   await k.hit('mara',30,BIG,1);ok('a second hero answering a second enemy fills another',k.c.bar.n===2,k.c.bar.n);
   k.c.round++;k.guard('rowan');k.c.guards[0]=true;await k.hit('rowan',30,BIG);ok('the next round counts afresh, and three break them',Break.on(k.c)&&k.c.bar.n===0&&k.c.bar.times===1,[k.c.bar.n,k.c.broken])}
  // What a break does.
  {const k=await fight(1);k.F[1].shell=true;const plain=heroDamage(k.c,k.H('rowan'),'attack',k.F[0]).dmg;k.F[0].plan={...WIND};await k.do('ilyan','skill');
   ok('a full bar breaks every enemy at once',Break.on(k.c)&&k.F.every(f=>f.plan.act==='none'&&f.exposed&&!f.shell),k.F.map(f=>f.plan.act));
   k.c.wind=0;const open=heroDamage(k.c,k.H('rowan'),'attack',k.F[1]);ok('hits on a broken enemy are half again as hard',open.dmg>=Math.ceil((plain+6)*1.5)&&open.broken,[plain,open.dmg]);
   const at=k.c.round;k.c.round++;ok('it lasts through the next round',Break.on(k.c));k.F[0].plan={...WIND};Break.hold(k.c);ok('they can’t plan a move while broken',k.F[0].plan.act==='none');
   k.F[0].plan={...WIND};Break.note(k.c,k.F[0],'rowan',[]);ok('the bar doesn’t fill while they are broken',k.c.bar.n===0);
   k.c.round=at+2;ok('then they recover',!Break.on(k.c))}
  return out
 });
 for(const [pass,name,got] of rules){if(!pass)bad++;console.log(pass?'ok  ':'FAIL',name,pass?'':JSON.stringify(got))}
 bad+=errors.length;if(errors.length)console.log('ERRORS',errors);await browser.close()
}
const only=process.argv[2],queue=Object.entries(START).filter(([k])=>!only||only.split(',').includes(k));
async function testFights(){
 const {browser,page,errors}=await boot({save:null,device});await page.evaluate(quick);await install(page);
 for(let job;job=queue.shift();){const [k,start]=job;
  const r=await page.evaluate(async start=>{
   const wait=()=>new Promise(r=>setTimeout(r,0)),bad=[];
   state=fresh();migrateSave();combat=null;document.querySelectorAll('dialog').forEach(d=>d.remove());eval(start);const c=combat;c.foes.forEach(f=>{f.hp=f.max=f.show=3000});
   const settle=async()=>{const t=performance.now();while(!(combat===c&&mode==='encounter'&&!busy&&c.step)){if(combat!==c||performance.now()-t>4000)throw Error('stuck in round '+c.round+' ('+mode+', '+c.step+(busy?', busy':'')+')');await wait()}};
   const press=async()=>{await settle();let b;for(let i=0;i<200&&!(b=player.next('answer'));i++)await wait();if(!b)throw Error('no button in round '+c.round);b.click();await wait();await settle()};
   const hp=()=>c.heroes.reduce((s,h)=>s+h.hp,0),lead=()=>c.foes.find(f=>f.hp>0&&!f.hidden);
   let acted=false;
   // Plays until round n starts.
   const round=async n=>{for(let i=0;c.round<n;i++){if(i>60)throw Error('round '+c.round+' never ends');c.heroes.forEach(h=>{h.hp=Math.max(h.hp,h.max*.7|0)});await press();if(!Break.on(c)&&c.foes.some(f=>f.hp>0&&!f.hidden&&f.plan&&f.plan.act!=='none'))acted=true}};
   try{
    await settle();if(!document.querySelector('.break-bar'))bad.push('no strip');
    // Broken on the heroes' turn.
    c.bar.n=c.bar.size-1;c.bar.seen.clear();Break.note(c,lead(),'x',[]);renderBattle();
    if(!Break.on(c))bad.push('did not break');
    const at=c.round;let hurt=0;c.heroes.forEach(h=>{h.hp=h.max;h.bleed=0});
    for(let i=0;c.round<=at+1&&Break.on(c);i++){if(i>60)throw Error('the break never ends');const was=hp();await press();hurt+=Math.max(0,was-hp());if(Break.on(c)&&c.foes.some(f=>f.hp>0&&!f.hidden&&f.plan?.act!=='none'&&!['governor','clapper','crane'].includes(f.k)))bad.push('planned '+c.foes.map(f=>f.plan?.act)+' while broken')}
    if(hurt&&!c.heroes.some(h=>h.bleed||h.burn))bad.push('lost '+hurt+' HP while broken');
    if(c.round!==at+2)bad.push('recovered in round '+c.round+', broke in '+at);
    await round(at+4);if(!acted)bad.push('never acts again');
    // Broken by a guard, on the enemy's own turn: they lose the rest of it and the round after.
    c.bar.n=c.bar.size-1;c.bar.seen.clear();const note=Break.note,times=c.bar.times;let armed=true;const turn=foeAttack;
    window.foeAttack=async(...a)=>{await turn(...a);if(armed&&c.enemyIndex!=null&&!Break.on(c)){armed=false;c.bar.n=c.bar.size-1;c.bar.seen.clear();Break.note(c,a[1],'x',a[2])}};
    const from=c.round;for(let i=0;i<4&&armed;i++)await round(c.round+1);window.foeAttack=turn;
    if(!armed&&!Break.on(c))bad.push('a break on their own turn is over by the heroes’ next one');
    await round(c.round+3);
   }catch(e){bad.push(e.message)}
   combat=null;mode='title';return {bad,times:c.bar.times,round:c.round}
  },start).catch(e=>({bad:[e.message.split('\n')[0]]}));
  if(r.bad.length)bad++;console.log(r.bad.length?'FAIL':'ok  ',k.padEnd(10),'breaks '+r.times,'rounds '+r.round,[...new Set(r.bad)].join('; '))
 }
 bad+=errors.length;if(errors.length)console.log('ERRORS',errors);await browser.close()
}
(async()=>{await Promise.all([testRules(),testFights(),testFights(),testFights()]);console.log('problems',bad);process.exit(bad?1:0)})();

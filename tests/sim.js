// Balance simulator: plays every story fight with fixed ways of playing, for two parties, in about a minute.
//   python3 -m http.server 8123   (from the repo root, in another terminal)
//   NODE_PATH=$(npm root -g) node tests/sim.js            every fight
//   ONLY='Quell|Harrow' node tests/sim.js                 fights whose name matches the pattern
//   CHECK=1 node tests/sim.js                             exit 1 if a fight misses its target (below)
//   PARTIES=1 ONLY='Quell' node tests/sim.js              every legal opening four, both recruits, answering only
// Parties:  ready  the cheapest three-piece kit and every skill that level allows, learned in the order listed
//           bare   no gear and no skills
// Ways to play:
//   attack  only Attack, always at the first foe standing
//   skills  Skill whenever it's ready, else Attack: strong, but never reads the enemy
//   answer  reads what the enemy shows and answers it with the commands on screen: what the tips teach
// Each result is win or LOSS with the share of the starting four's HP left, the round it ended, and how many heroes
// fell on the way (-1). Someone stepping in from the bench doesn't hide a fallen hero.
const {chromium}=require('playwright');
const {install}=require('./player');
const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
const ONLY=process.env.ONLY,WORKERS=+process.env.WORKERS||4,TRACE=process.env.TRACE;
const four=`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:"grain",party:["rowan","mara","tessa"]});`;
const road=`state.party=["rowan","mara","tessa"];`;
const salt=(kind,pell=true)=>four+`Object.assign(state.saltmere,{arrived:true,pellShown:true${pell?',recruit:"pell",brineMet:true':''}});startBattleNow("saltmere",{kind:"${kind}",practice:true})`;
const drown=(kind,choice='grain')=>four+`state.choice="${choice}";Object.assign(state.saltmere,{arrived:true,pellShown:true,wennaShown:true,recruit:"${choice==='grain'?'pell':'wenna'}",brineMet:true,brine:true,quell:true,done:true});state.drowned={arrived:true,tide:"low"};startBattleNow("drowned",{kind:"${kind}",practice:true})`;
const late=(key,kind)=>four+`state.saltmere={arrived:1,brine:1,recruit:"pell",done:1};state.drowned={arrived:1,done:1};state.concord={arrived:1,${key==='concord'?'metHale:1':'done:1,choice:"open"'}};state.frostbell={arrived:1,kit:1};state.glasswind={arrived:1};startBattleNow("${key}",{kind:"${kind}"${key==='concord'?',practice:true':''}})`;
// name, XP on arrival (or [XP, level] once levels come from big wins), how to start it, and its tier: gentle (Attack is meant to win), regular or boss.
const FIGHTS=[
 ['Milljaw',80,'startValeNow("milljaw")','gentle'],['Towpath Reedhorn',150,'startValeNow("patrol")','gentle'],
 ['Briar Hounds',150,'startValeNow("hounds")','gentle'],['Gate Beetle',280,'startValeNow("gate")','gentle'],
 ['Thorn Wolf',320,'startValeNow("wolf")','boss'],
 ['Bronze warden',480,'startEncounterNow(false,true)','regular'],['Sentinel',480,'startEncounterNow(true,false)','boss'],
 ['Road wolf',480,road+'startRoadNow("wolf",false,false)','regular'],['Harrow',480,road+'startRoadNow("harrow",false,false)','boss'],
 ['Mastery wolf',480,road+'startRoadNow("wolf",false,true)','regular'],
 ['Saltgulls',800,salt('gulls',false),'regular'],['Shore crabs',800,salt('crabs'),'regular'],['Tide eel',800,salt('eel'),'regular'],
 ['Toll cutters',800,salt('cutters'),'regular'],['Quell',800,salt('quell'),'boss'],
 ['Silt lampreys',1200,drown('lampreys'),'regular'],['Drowned sentries',1200,drown('sentry'),'regular'],
 ['Garrison divers',1200,drown('divers'),'regular'],['Tide Engine (hungry)',1200,drown('engine'),'boss'],
 ['Tide Engine (fed)',1200,drown('engine','family'),'boss'],
 ...[['stairward','Stair wardens'],['slag','Slag hounds'],['compact','Compact clerk'],['chimes','Chime drones'],['towerward','Tower wardens']].map(([k,n])=>[n,1600,late('concord',k),'regular']),
 ['Gate Bell',1600,late('concord','gatebell'),'boss'],
 ...[['cairn','Cairn ram'],['winch','Winch patrol'],['echoes','Echo jays'],['drift','Drift Hart']].map(([k,n])=>[n,2150,late('frost',k),'regular']),
 ['Counterweight',2150,late('frost','weight'),'boss'],['Surveyor Ansel',[2150,9],late('frost','surveyor'),'boss'],
 ['Haulage winch',[2150,10],late('glass','haulage'),'boss']];
// Where each tier should land. Shares are the ready party's HP left; a loss counts as 0. A boss should also punish a
// skill spent the moment it's ready.
const TARGET={gentle:{attack:[.4,1],answer:[.8,1]},regular:{attack:[0,.66],answer:[.6,1]},boss:{attack:[0,0],skills:[0,.7],answer:[.4,.95]}};
if(process.env.PARTIES){
 const base=FIGHTS.filter(f=>/saltmere|drowned|concord|frost|glass/.test(f[2])&&(!ONLY||new RegExp(ONLY,'i').test(f[0])));FIGHTS.length=0;
 for(const [name,xp,start,tier] of base)for(const [recruit,choice] of [['pell','grain'],['wenna','family']]){
  const brine=!start.includes('startBattleNow("saltmere"'),roster=['rowan','mara','ilyan','tessa',...(brine?['brine']:[]),recruit];
  if(!brine&&start.includes('"gulls"'))roster.pop();
  const pick=(k,from)=>k?from.flatMap((h,i)=>pick(k-1,from.slice(i+1)).map(r=>[h,...r])):[[]];
  for(const line of pick(4,roster)){
   const all=[...line,...roster.filter(h=>!line.includes(h))];
   FIGHTS.push([name+' '+recruit+' '+line.map(h=>h.slice(0,2)).join('/'),xp,start.replace(/recruit:"\w+"/g,'recruit:"'+recruit+'"').replace(/state\.choice="\w+"/,'state.choice="'+choice+'"').replace('startBattleNow(','state.lineup='+JSON.stringify(all)+';startBattleNow('),tier])
  }
 }
}
const runs=[];
for(const f of FIGHTS)if(process.env.PARTIES||!ONLY||new RegExp(ONLY,'i').test(f[0]))
 for(const party of process.env.PARTIES?['ready']:['ready','bare'])for(const play of process.env.PARTIES?['answer']:['attack','skills','answer'])runs.push({f,party,play});

// Runs in the page: plays one fight to its end by pressing the buttons a player would.
async function playFight({xp,start,party,play,trace}){
 state=fresh();migrateSave();state.xp=[xp].flat()[0];state.v.level=[xp].flat()[1];state.party=['rowan','mara','ilyan'];
 if(party==='ready')for(const h of Object.keys(TREE)){
  state.skills[h]=[];for(const p of TREE[h].paths)p.tiers.forEach((n,i)=>{if(nodeState(h,i,n,p)[0]==='open')state.skills[h].push(n.name)});
  (state.kit??={})[h]={stock:{0:1,3:1,6:1},worn:{0:0,1:3,2:6}};
 }
 eval(start);const c=combat,log=[];let logged=0;const down=new Set();const start4=c.heroes.reduce((s,h)=>s+h.max,0);
 const wait=()=>new Promise(r=>setTimeout(r,0));
 const t0=performance.now();
 for(;;){
  for(const h of c.heroes)if(h.hp<=0)down.add(h.id);
  if(performance.now()-t0>6000)throw Error('stuck: '+c.key+' '+c.kind+' '+play+' round '+c.round+' step '+c.step+' busy '+busy+' actor '+c.actor+' plan '+JSON.stringify(player.plan)+' buttons '+[...document.querySelectorAll('#panel button')].map(b=>b.textContent+(b.disabled?'(off)':'')).join('/'));
  if(combat!==c||mode!=='encounter'||c.foes.every(f=>f.hp<=0)||c.heroes.every(h=>h.hp<=0)&&!c.bench?.some(b=>b.hp>0)||c.round>30)break;
  if(trace&&!busy&&c.step==='cmd'&&c.round!==logged){logged=c.round;log.push('R'+c.round+' <'+(Break.on(c)?'BROKEN':c.bar.n+'/'+c.bar.size)+'> '+c.heroes.map(h=>h.name+' '+h.hp).join(', ')+' | '+player.live().map(f=>f.short+' '+f.hp+' ['+f.plan?.chip+(f.shell||c.def.halves?.(c,f)?' ½':'')+(f.exposed?' +6':'')+']').join(', '))}
  const b=player.next(play);
  if(b){if(trace&&!['Skill','Tag'].includes(b.textContent))log.push('  '+c.heroes[c.actor].name+' '+(b.textContent==='Confirm'?'> '+c.foes[c.sel].short:b.textContent));b.click()}
  await wait()
 }
 const won=c.foes.every(f=>f.hp<=0),all=[...c.heroes,...(c.bench||[])],left=all.reduce((s,h)=>s+h.hp,0),
  // Damage taken against the four who started: someone stepping in from the bench doesn't hide a fallen hero.
  hp=won?Math.max(.01,1-(all.reduce((s,h)=>s+h.max,0)-left)/start4):0;
 const foe=c.foes.reduce((s,f)=>s+Math.max(0,f.hp),0)/c.foes.reduce((s,f)=>s+(f.max||0),0);
 for(let i=0;i<30;i++)await wait();combat=null;mode='title';document.querySelectorAll('dialog').forEach(d=>d.remove());
 for(const h of c.heroes)if(h.hp<=0)down.add(h.id);
 return {won,rounds:c.round,hp,foe,fell:down.size,breaks:c.bar.times,log}
}
(async()=>{
 const browser=await chromium.launch(),errors=[],results=new Map(),queue=runs.slice();
 await Promise.all(Array.from({length:Math.min(WORKERS,queue.length)},async()=>{
  const ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  // Waits and animations finish at once. A message channel avoids the browser's 4 ms floor on nested timers.
  await ctx.addInitScript(()=>{
   const ch=new MessageChannel(),q=[],real=window.setTimeout.bind(window);ch.port1.onmessage=()=>q.shift()?.();
   window.setTimeout=(f,ms,...a)=>{if(typeof f!=='function')return real(f,0);q.push(()=>f(...a));ch.port2.postMessage(0);return 0};
   Element.prototype.animate=()=>{const r={finished:Promise.resolve(),cancel(){},finish(){},currentTime:0,playbackRate:1,addEventListener(k,f){if(k==='finish')Promise.resolve().then(f)}};Promise.resolve().then(()=>r.onfinish?.());return r};
   localStorage.clear()});
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(URL);await page.waitForFunction(()=>{try{return mode==='title'}catch{return false}});
  // Drawing takes most of the time and changes no result: leave it out, and land every blow at once.
  await page.evaluate(()=>{
   for(const n of ['battleStats','battleMarks','showBattleIntent','fitCommandBar','stageDepth','keepInField','spark','numberAt','animateUnit','bellRing','pose','wheelJolt','paintTurnOrder'])if(typeof window[n]==='function')window[n]=()=>{};
   window.motion=async()=>{};window.strike=async(from,to,type,contact,recover)=>{contact?.();recover?.()};
   window.valeEnemyStrike=async(id,target,action,contact,miss)=>{if(!miss)contact?.()};
   CombatArt.impact=CombatArt.number=()=>{};Break.paint=()=>{};Break.call=async()=>{};
   // A fight stops at its result: no closing scene runs on into the next one.
   window.battleVictory=window.battleDefeat=()=>{}});
  await install(page);await page.evaluate('window.playFight='+playFight);
  for(let job;job=queue.shift();){const [name,xp,start]=job.f,at=Date.now();
   results.set(name+job.party+job.play,await page.evaluate(o=>playFight(o),{xp,start,party:job.party,play:job.play,trace:!!TRACE}));if(process.env.TIMES)console.log(name,job.party,job.play,Date.now()-at)}
 }));
 await browser.close();
 const show=r=>r?(r.won?String(Math.round(r.hp*100)).padStart(3)+'%':'LOSS')+' r'+String(r.rounds).padEnd(2)+(r.fell&&r.won?'-'+r.fell:'  ')+' b'+r.breaks:'';
 const misses=[],rows=[];
 if(process.env.PARTIES){for(const {f} of runs){const r=results.get(f[0]+'readyanswer');console.log(f[0].padEnd(44),show(r));if(TRACE)console.log(r.log.join('\n'));if(!r.won)misses.push(f[0]+' is lost')}}
 else{
  console.log(''.padEnd(34)+'READY attack  skills     answer        BARE attack   skills     answer');
  for(const f of new Set(runs.map(r=>r.f))){const R=(p,k)=>results.get(f[0]+p+k),T=TARGET[f[3]];
   console.log(f[0].padEnd(22),f[3].padEnd(9),' ',['ready','bare'].map(p=>['attack','skills','answer'].map(k=>show(R(p,k)).padEnd(14)).join('')).join('   '));
   rows.push({name:f[0],tier:f[3],...Object.fromEntries(['ready','bare'].map(p=>[p,Object.fromEntries(['attack','skills','answer'].map(k=>{const {log,...r}=R(p,k);return [k,r]}))]))});
   for(const k of Object.keys(T)){const h=R('ready',k).hp,[lo,hi]=T[k];if(h<lo-.005||h>hi+.005)misses.push(f[0]+': '+k+' leaves '+Math.round(h*100)+'%, target '+Math.round(lo*100)+'–'+Math.round(hi*100)+'%')}
   if(!R('bare','answer').won)misses.push(f[0]+': a bare party that answers should win');
   if(TRACE)for(const p of ['ready','bare'])for(const k of ['attack','skills','answer'])if(new RegExp(TRACE).test(p+' '+k))console.log('--- '+p+' '+k+'\n'+R(p,k).log.join('\n'))
  }
  require('fs').writeFileSync(__dirname+'/sim-results.json',JSON.stringify(rows,null,1))
 }
 if(misses.length)console.log('\nOff target:\n  '+misses.join('\n  '));
 console.log('errors',errors.slice(0,5));
 if(errors.length||process.env.CHECK&&misses.length)process.exitCode=1
})();

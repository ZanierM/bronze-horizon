// Balance simulator: plays every battle with several fixed strategies, and a random one many times.
// Animations and waits are sped up, so a fight takes about a second.
//   python3 -m http.server 8123   (from the repo root, in another terminal)
//   node tests/sim.js [runs-of-random=20]
// Reads the result as: win rate, average rounds, and the party's HP left as a share of its maximum.
const {chromium}=require('playwright');
const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
const RUNS=+process.argv[2]||20;
const ONLY=process.env.ONLY;
// SKILLS='{"ilyan":["Cutting Wind"]}' gives heroes learned skills; XP=800 sets the party's XP for every fight.
const SKILLS=process.env.SKILLS?JSON.parse(process.env.SKILLS):null,XPALL=process.env.XP?+process.env.XP:null;
const FIGHTS=[
 ...['stairward','slag','compact','chimes','towerward','gatebell'].map(k=>['Concord '+k,1600,`Object.assign(state,{joined:true,mage:true,tessa:true,choice:'grain'});state.saltmere={arrived:1,brine:1,recruit:'pell'};state.concord={arrived:1};startBattleNow('concord',{kind:'${k}',practice:true})`]),
 ['Milljaw (Ch I)',80,'startValeNow("milljaw")'],['Towpath Milljaw',150,'startValeNow("patrol")'],['Briar Hounds',150,'startValeNow("hounds")'],
 ['Gate Beetle',280,'startValeNow("gate")'],['Thorn Wolf',320,'startValeNow("wolf")'],
 ['Warden (Ch II)',480,'startEncounterNow(false,true)'],['Sentinel',480,'startEncounterNow(true,false)'],
 ['Road wolf (Ch III)',480,'state.party=["rowan","mara","tessa"];startRoadNow("wolf",false,false)'],
 ['Harrow',480,'state.party=["rowan","mara","tessa"];startRoadNow("harrow",false,false)'],
 ['Mastery wolf',480,'state.party=["rowan","mara","tessa"];startRoadNow("wolf",false,true)'],
 // Act I, Saltmere Coast: four fighters, with the party each fight really has (the gulls come before Pell joins).
 // 800 XP is about what a player has on arrival after Parts II and III. Brine has been met by the crabs (so she hauls
 // the eel up once, as in play), and Pell's once-only opening move is taken as already seen.
 ...[['Saltgulls (Act I)','gulls',false],['Shore crabs','crabs',true],['Tide eel','eel',true],['Toll cutters','cutters',true],['Quell + crane','quell',true]].map(([name,kind,pell])=>
  [name,800,`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:"grain",party:["rowan","mara","tessa"]});Object.assign(state.saltmere,{arrived:true,pellShown:true${pell?',recruit:"pell",brineMet:true':''}});startBattleNow("saltmere",{kind:"${kind}",practice:true})`]),
 // Act I, the Drowned Station: the party is about level 6 by now, Brine has joined, and Pell or Wenna with her.
 // The engine fights fed (Wenna: Dace calls two divers below half) and hungry (Pell: he fights alone).
 ...[['Silt lampreys','lampreys','grain'],['Drowned sentries','sentry','grain'],['Garrison divers','divers','grain'],['Tide Engine (hungry)','engine','grain'],['Tide Engine (fed)','engine','family']].map(([name,kind,choice])=>
  [name,1200,`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:"${choice}",party:["rowan","mara","tessa"]});Object.assign(state.saltmere,{arrived:true,pellShown:true,wennaShown:true,recruit:"${choice==='grain'?'pell':'wenna'}",brineMet:true,brine:true,quell:true,done:true});state.drowned={arrived:true,tide:"low"};startBattleNow("drowned",{kind:"${kind}",practice:true})`])];
// spread: only Attack, but each hit on the next foe in turn instead of focusing one.
// gimmick: uses the fight's special action when offered (kick the sluice), otherwise skill-first. In Saltmere it
// follows the tips: Sweep the gulls, Mara's skill on the crabs' shells, Guard while the eel is under, and against
// Quell: Guard the chain sweep when it would hurt, Cover or Signal Brine on the hook, Gust the whistle, Mara's skill on the crane gear.
const POLICIES=['attack','spread','skill-first','skill-guard','gimmick','random'];
// Sweep starting parties separately so a hand-picked party cannot conceal a balance issue.
if(process.env.CONCORD_PARTIES){
 FIGHTS.length=0;POLICIES.splice(0,POLICIES.length,'gimmick');
 for(const [recruit,choice] of [['pell','grain'],['wenna','family']]){
  const roster=['rowan','mara','ilyan','tessa','brine',recruit];
  for(let i=0;i<roster.length;i++)for(let j=i+1;j<roster.length;j++){
   const four=roster.filter((_,n)=>n!==i&&n!==j);
   const setup=`Object.assign(state,{joined:true,mage:true,tessa:true,choice:'${choice}',lineup:${JSON.stringify(four)}});state.saltmere={arrived:true,brine:true,recruit:'${recruit}'};state.concord={arrived:true};startBattleNow('concord',{kind:'gatebell',practice:true})`;
   FIGHTS.push(['Gate Bell '+recruit+' '+four.join('/'),1600,setup]);
  }
 }
}
(async()=>{
 const browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,0,...a);
  const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,typeof o==='object'?{...o,duration:0,delay:0}:0)};
  localStorage.clear()});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(URL);await page.waitForFunction(()=>{try{return mode==='title'}catch{return false}});
 const rows=[];
 for(const [name,xp,start] of FIGHTS.filter(f=>!ONLY||new RegExp(ONLY,"i").test(f[0]))){const row={name};
  for(const pol of POLICIES){const n=pol==='random'?RUNS:1;let wins=0,rounds=0,hpLeft=0,acts={};
   for(let r=0;r<n;r++){
    const res=await page.evaluate(async({xp,start,pol,SKILLS})=>{
     state=fresh();migrateSave();state.xp=xp;state.party=['rowan','mara','ilyan'];if(SKILLS)Object.assign(state.skills,SKILLS);eval(start);const c=combat,acts={};let plan=null,spreadN=0;
     // Saltmere's gimmick policy: what to press first, which skill in the Skill menu, and which foe to target.
     const salt=bs=>{const H=c.heroes[c.actor],id=H.id,ready=!c.cd[c.actor],has=t=>bs.some(b=>b.textContent===t);
      const alive=c.foes.filter(f=>f.hp>0&&!f.hidden&&f.k!=='crane'),low=c.heroes.some(h=>h.hp>0&&h.hp<h.max*.45);
      const q=c.foes.find(f=>f.k==='quell'),crane=c.foes.find(f=>f.k==='crane'),lowest=alive.reduce((a,f)=>f.hp<a.hp?f:a,alive[0])?.i;
      if(id==='tessa'&&low&&has('Skill'))return {first:'Skill',sub:'Mend'};
      if(c.kind==='quell'&&q?.hp>0){
       if(q.plan?.act==='hook'){if(id==='rowan'&&ready&&has('Skill'))return {first:'Skill',sub:'Cover'};if(has('Signal Brine'))return {first:'Signal Brine'}}
       if(q.plan?.act==='whistle'&&id==='ilyan'&&ready&&has('Skill'))return {first:'Skill',target:q.i};
       if(crane&&!crane.hidden&&crane.hp>0&&id==='mara'&&ready&&has('Skill'))return {first:'Skill',target:crane.i};
       if(q.plan?.act==='sweep'&&id!=='rowan'&&H.hp<=q.plan.dmg*2)return id==='tessa'?{first:'Skill',sub:'Prepare'}:{first:'Guard'};
       const cut=c.foes.find(f=>f.k==='cutter'&&f.hp>0&&!f.hidden);return {first:'Attack',target:(cut||q).i};
      }
      if(c.kind==='gulls'&&has('Sweep'))return {first:'Sweep'};
      if(c.kind==='eel'&&alive[0]?.submerged)return {first:'Guard'};
      if(c.kind==='crabs'){const sh=alive.find(f=>f.shell);if(id==='mara'&&ready&&sh&&has('Skill'))return {first:'Skill',target:sh.i};const open=alive.find(f=>!f.shell);if(open)return {first:'Attack',target:open.i}}
      if(['mara','ilyan','pell','wenna','brine'].includes(id)&&ready&&has('Skill'))return {first:'Skill',target:lowest};
      return {first:'Attack',target:lowest}};
     // The Drowned Station's gimmick policy, following each fight's tip: tag a latched hero out, hit the waking sentry,
     // Gust the flare, and against the engine: Dace first, Mara's skill on the governor (or to drain a soak), Gust or
     // harpoon the engine at Pressure, Guard the Discharge when it would hurt.
     const drown=bs=>{const H=c.heroes[c.actor],id=H.id,ready=!c.cd[c.actor],has=t=>bs.some(b=>b.textContent.startsWith(t));
      const alive=c.foes.filter(f=>f.hp>0&&!f.hidden),low=c.heroes.some(h=>h.hp>0&&h.hp<h.max*.45),benchUp=c.bench?.some(b=>b.hp>0);
      if(id==='tessa'&&low&&has('Skill'))return {first:'Skill',sub:'Mend'};
      if(c.kind==='lampreys'){
       if(alive.some(f=>f.latch===id)&&benchUp&&has('Tag'))return {first:'Tag'};
       const held=alive.find(f=>f.latch||f.exposed);if(held)return {first:'Attack',target:held.i};
       if(alive.some(f=>f.plan?.act==='latch'&&f.plan.t===c.actor))return {first:'Guard'};
       return {first:'Attack',target:alive[0].i}}
      if(c.kind==='sentry'){const w=alive.find(f=>f.awake)||alive[0];return ready&&id!=='tessa'&&id!=='rowan'&&has('Skill')&&['mara','ilyan','brine','pell','wenna'].includes(id)&&(id!=='pell'||true)?{first:'Skill',target:w.i}:{first:'Attack',target:w.i}}
      if(c.kind==='divers'){const fl=alive.find(f=>f.flarer);
       if((c.flare||fl?.plan?.act==='flare')&&id==='ilyan'&&ready&&has('Skill'))return {first:'Skill',target:(fl||alive[0]).i};
       if(fl?.plan?.act==='flare'&&id==='brine'&&ready&&has('Skill'))return {first:'Skill',target:fl.i};
       return {first:'Attack',target:(fl||alive[0]).i}}
      if(c.kind==='engine'){const [e,d,g]=c.foes,gov=g&&!g.hidden&&g.hp>0;
       if(gov&&id==='mara'&&ready&&has('Skill'))return {first:'Skill',target:g.i};
       if(e.plan?.act==='pressure'&&['ilyan','brine'].includes(id)&&ready&&has('Skill'))return {first:'Skill',target:e.i};
       if(c.heroes.some(h=>h.soaked&&h.hp>0)&&id==='mara'&&ready&&has('Skill'))return {first:'Skill',target:(d.hp>0?d:e).i};
       if(e.plan?.act==='discharge'&&e.plan.dmg&&(H.soaked||H.hp<=e.plan.dmg*2))return id==='tessa'?{first:'Skill',sub:'Prepare'}:{first:'Guard'};
       const t=d.hp>0?d:gov?g:alive.find(f=>f.k==='diver')||e;
       if(['pell','wenna'].includes(id)&&ready&&has('Skill'))return {first:'Skill',target:t.i};
       return {first:'Attack',target:t.i}}
      return {first:'Attack',target:alive[0].i}};
     const won=()=>c.foes.every(f=>f.hp<=0),hps=()=>c.heroes.map(h=>[h.hp,h.max]);
     const wait=()=>new Promise(r=>setTimeout(r,0));
     for(let i=0;i<4000;i++){
      if(combat!==c||!['encounter'].includes(mode)||won()||hps().every(([h])=>h<=0))break;
      const bs=[...document.querySelectorAll('#panel .actions button')].filter(b=>!b.disabled);
      if(busy||!bs.length){await wait();continue}
      const L=t=>bs.find(b=>b.textContent.startsWith(t)),pick=b=>{acts[b.textContent.replace(/ ⟳\d/,'')]=(acts[b.textContent]||0)+1;b.click()};
      if(L('Confirm')){if(plan?.target!=null&&c.foes[plan.target]?.hp>0)c.sel=plan.target;plan=null;pick(L('Confirm'));continue}
      if(L('Back')){const opts=bs.filter(b=>b.textContent!=='Back');pick(plan?.sub&&L(plan.sub)||(pol==='random'?opts[Math.floor(Math.random()*opts.length)]:opts[0]));if(plan)plan.sub=null;continue}
      if(pol==='gimmick'&&c.key==='saltmere'){plan=salt(bs);pick(L(plan.first)||L('Attack')||bs[0]);await wait();continue}
      if(pol==='gimmick'&&c.key==='concord'){
       const h=c.heroes[c.actor],bell=c.foes[0],alive=visibleFoes(c);
       const target=c.kind==='gatebell'?(h.id==='ilyan'&&bell.hp&&c.phase===0?bell:alive.find(f=>f.k==='hale')||alive.find(f=>f.k==='clapper')||alive[0]):alive.find(f=>f.k==='clerk')||alive[0];
       const prepare=h.id==='tessa'&&c.kind==='gatebell'&&bell.hp&&c.phase===2;
       plan={first:prepare||h.id==='tessa'&&c.heroes.some(a=>a.hp<a.max*.5)||['mara','ilyan','brine'].includes(h.id)&&!c.cd[c.actor]?'Skill':'Attack',sub:prepare?'Prepare':h.id==='tessa'?'Mend':null,target:target.i};
       pick(L(plan.first)||L('Attack'));await wait();continue}
      if(pol==='gimmick'&&c.key==='drowned'){plan=drown(bs);pick(L(plan.first)||L('Attack')||bs[0]);await wait();continue}
      let b;if(pol==='attack')b=L('Attack');
      else if(pol==='spread'){b=L('Attack');const al=c.foes.filter(f=>f.hp>0&&!f.hidden);if(b&&al.length)plan={target:al[spreadN++%al.length].i}}
      else if(pol==='skill-first')b=L('Skill')||L('Attack');
      else if(pol==='skill-guard')b=L('Skill')||L('Guard');
      else if(pol==='gimmick')b=(c.foes?.[0]?.plan?.act==='pounce'&&L('Kick'))||(c.vale&&c.actor===0?(c.foes.some(f=>f.hp>0&&f.plan?.t===1&&['pounce','charge','lunge'].includes(f.plan.act))&&L('Skill')||L('Attack')):L('Skill')||L('Attack'));
      else b=bs[Math.floor(Math.random()*bs.length)];
      pick(b||bs[0]);await wait();
     }
     const h=hps(),out={won:won(),rounds:c.round,hp:h.reduce((s,[a])=>s+a,0)/h.reduce((s,[,m])=>s+m,0),acts};
     // Let the victory or defeat scene finish so it can't close the next fight.
     for(let i=0;i<400&&['victory','encounter'].includes(mode);i++)await wait();for(let i=0;i<40;i++)await wait();
     return out},{xp:XPALL??xp,start,pol,SKILLS});
    wins+=res.won;rounds+=res.rounds;hpLeft+=res.won?res.hp:0;for(const k in res.acts)acts[k]=(acts[k]||0)+res.acts[k];
   }
   row[pol]={win:wins/n,rounds:rounds/n,hp:wins?hpLeft/wins:0,acts};
  }
  rows.push(row);
  const f=p=>(p.win*100).toFixed(0).padStart(3)+'% r'+p.rounds.toFixed(1).padStart(4)+' hp'+(p.hp*100).toFixed(0).padStart(3)+'%';
  console.log(name.padEnd(20),POLICIES.map(p=>p+' '+f(row[p])).join(' | '));
 }
 console.log('errors',errors.slice(0,5));
 require('fs').writeFileSync(__dirname+'/sim-results.json',JSON.stringify(rows,null,1));
 await browser.close();if(errors.length||process.env.CONCORD_PARTIES&&rows.some(r=>!r.gimmick.win))process.exitCode=1})();

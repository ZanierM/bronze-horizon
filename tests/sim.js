// Balance simulator: plays every battle with several fixed strategies, and a random one many times.
// Animations and waits are sped up, so a fight takes about a second.
//   python3 -m http.server 8123   (from the repo root, in another terminal)
//   node tests/sim.js [runs-of-random=20]
// Reads the result as: win rate, average rounds, and the party's HP left as a share of its maximum.
const {chromium}=require('playwright');
const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
const RUNS=+process.argv[2]||20;
const ONLY=process.env.ONLY;
const FIGHTS=[
 ['Milljaw (Ch I)',80,'startValeNow("milljaw")'],['Towpath Milljaw',150,'startValeNow("patrol")'],['Briar Hounds',150,'startValeNow("hounds")'],
 ['Gate Beetle',280,'startValeNow("gate")'],['Thorn Wolf',320,'startValeNow("wolf")'],
 ['Warden (Ch II)',480,'startEncounterNow(false,true)'],['Sentinel',480,'startEncounterNow(true,false)'],
 ['Road wolf (Ch III)',480,'state.party=["rowan","mara","tessa"];startRoadNow("wolf",false,false)'],
 ['Harrow',480,'state.party=["rowan","mara","tessa"];startRoadNow("harrow",false,false)'],
 ['Mastery wolf',480,'state.party=["rowan","mara","tessa"];startRoadNow("wolf",false,true)']];
// gimmick: uses the fight's special action when offered (kick the sluice), otherwise skill-first.
const POLICIES=['attack','skill-first','skill-guard','gimmick','random'];
(async()=>{
 const browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,0,...a);
  const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,typeof o==='object'?{...o,duration:0,delay:0}:0)};
  localStorage.clear()});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(URL);await page.waitForFunction(()=>{try{return mode==='title'}catch{return false}});
 const rows=[];
 for(const [name,xp,start] of FIGHTS.filter(f=>!ONLY||f[0].includes(ONLY))){const row={name};
  for(const pol of POLICIES){const n=pol==='random'?RUNS:1;let wins=0,rounds=0,hpLeft=0,acts={};
   for(let r=0;r<n;r++){
    const res=await page.evaluate(async({xp,start,pol})=>{
     state=fresh();migrateSave();state.xp=xp;state.party=['rowan','mara','ilyan'];eval(start);const c=combat,acts={};
     const won=()=>c.vale?c.foes.every(f=>f.hp<=0):c.enemy<=0,hps=()=>c.vale?c.heroes.map(h=>[h.hp,h.max]):c.hp.map((h,i)=>[h,c.max[i]]);
     const wait=()=>new Promise(r=>setTimeout(r,0));
     for(let i=0;i<4000;i++){
      if(combat!==c||!['encounter'].includes(mode)||won()||hps().every(([h])=>h<=0))break;
      const bs=[...document.querySelectorAll('#panel .actions button')].filter(b=>!b.disabled);
      if(busy||!bs.length){await wait();continue}
      const L=t=>bs.find(b=>b.textContent.startsWith(t)),pick=b=>{acts[b.textContent.replace(/ ⟳\d/,'')]=(acts[b.textContent]||0)+1;b.click()};
      if(L('Confirm')){pick(L('Confirm'));continue}
      if(L('Back')){const opts=bs.filter(b=>b.textContent!=='Back');pick(pol==='random'?opts[Math.floor(Math.random()*opts.length)]:opts[0]);continue}
      let b;if(pol==='attack')b=L('Attack');
      else if(pol==='skill-first')b=L('Skill')||L('Attack');
      else if(pol==='skill-guard')b=L('Skill')||L('Guard');
      else if(pol==='gimmick')b=(c.foes?.[0]?.plan?.act==='pounce'&&L('Kick'))||(c.vale&&c.actor===0?(c.foes.some(f=>f.hp>0&&f.plan?.t===1&&['pounce','charge','lunge'].includes(f.plan.act))&&L('Skill')||L('Attack')):L('Skill')||L('Attack'));
      else b=bs[Math.floor(Math.random()*bs.length)];
      pick(b||bs[0]);await wait();
     }
     const h=hps(),out={won:won(),rounds:c.round,hp:h.reduce((s,[a])=>s+a,0)/h.reduce((s,[,m])=>s+m,0),acts};
     // Let the victory or defeat scene finish so it can't close the next fight.
     for(let i=0;i<400&&['victory','encounter'].includes(mode);i++)await wait();for(let i=0;i<40;i++)await wait();
     return out;
     return {won:won(),rounds:c.round,hp:h.reduce((s,[a])=>s+a,0)/h.reduce((s,[,m])=>s+m,0),acts}},{xp,start,pol});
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
 await browser.close()})();

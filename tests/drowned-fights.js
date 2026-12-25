// The Drowned Station's fights each teach one thing, and the answer works:
// - lampreys: a latched lamprey drains its hero harder each round, heals itself and halves hits; tagging that hero out shakes it
//   off (it loses its turn and is open, +6); a hero on Guard can't be latched.
// - sentries: one sleeps (hits halved) while the other wakes and swings; a fist nobody blocks keeps it awake.
// - divers: the flare marks a hero for +10 on every hit and halves the party's hits; Ilyan's Gust blows it out; dropping the diver who lit it does too.
// - the Tide Engine: Intake soaks the two heroes nearest it (double Discharge); Mara's skill drains the soak; at
//   Pressure, Ilyan's Gust vents it (Discharge halved) and Brine's harpoon jams it (no Discharge); with Dace down every
//   Discharge is halved; below half the governor is exposed (marked from the start with the valve order) and Mara's
//   skill breaks it; an unanswered Discharge shuts its plates (hits halved); the fed garrison sends two divers, the
//   hungry one doesn't.
// Usage: node tests/drowned-fights.js
const {boot}=require('./h.js');
const SALT={arrived:1,mark2:1,gulls:1,brineMet:1,flats:1,cutters:1,quell:1,brine:1,cantor:1,mark3:1,done:1,pellShown:1,wennaShown:1};
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const {browser,page,errors}=await boot({save:null});
 const start=async(kind,choice='grain',extra={})=>{
  await page.evaluate(([kind,choice,S,extra])=>{state=fresh();migrateSave();Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice,party:['rowan','mara','tessa'],xp:1200,lineup:['rowan','mara','ilyan','tessa','brine',choice==='grain'?'pell':'wenna'],fast:true});
   state.saltmere={...S,recruit:choice==='grain'?'pell':'wenna'};state.drowned={arrived:1,tide:'low',daceShown:1,...extra};save();startBattle('drowned',{kind})},[kind,choice,SALT,extra]);
  await page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:15000});
 };
 // Run the foes' turn for the current plans, without the heroes acting.
 const foesAct=()=>page.evaluate(async()=>{const c=combat,lines=[];for(const f of c.foes){if(f.hp<=0||f.hidden||!f.plan)continue;if(await c.def.foeTurn(c,f,lines))continue;if(f.plan.act==='none')continue;await foeAttack(c,f,lines)}return lines.join(' ')});
 // Lampreys.
 await start('lampreys');
 let r=await page.evaluate(()=>{const c=combat;return c.foes.map(f=>f.plan.act)});
 check(r.every(a=>a==='latch'),'lampreys: every knot plans to latch on round 1: '+r);
 r=await page.evaluate(async()=>{const c=combat;const g=c.foes[0];c.guards[g.plan.t]=true;const lines=[];for(const f of c.foes)await c.def.foeTurn(c,f,lines);return {latched:c.foes.map(f=>f.latch||null),guarded:c.heroes[c.foes[0].plan.t].id,text:lines.join(' ')}});
 check(r.latched[0]===null&&r.latched.slice(1).every(Boolean),'lampreys: a guarding hero can’t be latched; the others are: '+JSON.stringify(r.latched));
 r=await page.evaluate(async()=>{const c=combat;c.round=2;c.guards=[];c.def.plans(c);const f=c.foes[1],t=f.plan.t,H=c.heroes[t],hp=H.hp;f.hp-=20;const fhp=f.hp;const lines=[];await c.def.foeTurn(c,f,lines);
  const first=hp-H.hp,healed=f.hp-fhp;c.round=3;c.def.plans(c);return {plan:f.plan.act,first,healed,next:f.plan.dmg,chip:f.plan.chip,halved:heroDamage(c,c.heroes[0],'attack',f).halved}});
 check(r.first===12&&r.healed===12&&r.next===19&&r.halved,'lampreys: the drain takes 12, heals the lamprey 12, grows to 19, and hits on it are halved: '+JSON.stringify(r));
 r=await page.evaluate(async()=>{const c=combat;c.bar.n=0;/* so this answer alone doesn't break them */const f=c.foes[1],id=f.latch,a=c.heroes.findIndex(h=>h.id===id);c.actor=a;c.acted=new Set();busy=false;c.step='cmd';await act('tag:0');
  return {latch:f.latch,plan:f.plan.chip,exposed:f.exposed,out:id,inn:c.heroes[a].id}});
 check(r.latch===null&&r.plan==='Shaken off'&&r.exposed,'lampreys: tagging '+r.out+' out for '+r.inn+' shakes the lamprey off, open to a hit');
 // Sentries.
 await start('sentry');
 r=await page.evaluate(()=>{const c=combat,[a,b]=c.foes,H=c.heroes[0];return {awake:[a.awake,b.awake],sleep:heroDamage(c,H,'attack',a.awake?b:a),wake:heroDamage(c,H,'attack',a.awake?a:b),plan:(a.awake?a:b).plan.act}});
 check(r.awake[0]!==r.awake[1]&&r.sleep.halved&&!r.wake.halved&&r.plan==='strike','sentries: one sleeps (hits halved: '+r.sleep.dmg+'), the other wakes (full: '+r.wake.dmg+') and swings');
 r=await page.evaluate(async()=>{const c=combat,f=c.foes.find(f=>f.awake),lines=[];c.guards=[];c.cover=-1;await foeAttack(c,f,lines);c.round++;c.def.plans(c);return {awake:f.awake,text:lines.join(' ')}});
 check(r.awake&&/stays awake/.test(r.text),'sentries: a fist nobody blocks keeps it awake: '+r.text);
 // Divers.
 await start('divers');
 r=await page.evaluate(async()=>{const c=combat,lines=[];const fl=c.foes[0];await c.def.foeTurn(c,fl,lines);c.round=2;c.def.plans(c);const hook=c.foes[1].plan,t=c.heroes[hook.t];return {flare:c.flare,target:t.id,dmg:hook.dmg(c,c.foes[1]),glare:heroDamage(c,c.heroes[0],'attack',c.foes[1]).halved}});
 check(r.flare&&r.target===r.flare&&r.dmg===40&&r.glare,'divers: the flare marks '+r.flare+', the hook diver goes for them ('+r.dmg+') and the glare halves the party’s hits');
 r=await page.evaluate(async()=>{const c=combat;const i=c.heroes.findIndex(h=>h.id==='ilyan');c.actor=i;c.cd[i]=0;c.acted=new Set();busy=false;c.step='cmd';await act('skill',1);return c.flare});
 check(r===null,'divers: Ilyan’s Gust blows the flare out');
 r=await page.evaluate(async()=>{const c=combat;c.flare=c.heroes[0].id;const f=c.foes[0];f.hp=1;const lines=[];const i=c.heroes.findIndex(h=>h.id==='rowan');c.actor=i;c.acted=new Set();busy=false;c.step='cmd';await act('attack',0);return c.flare});
 check(r===null,'divers: dropping the flare diver puts the flare out');
 // The Tide Engine, the hungry garrison, without the valve order.
 await start('engine');
 r=await page.evaluate(async()=>{const c=combat,[e,,g]=c.foes;const out={phase:c.phase,plan:e.plan.act,gov:g.hidden};const lines=[];await c.def.foeTurn(c,e,lines);out.soaked=c.heroes.map(h=>!!h.soaked);return out});
 check(r.plan==='intake'&&r.gov&&JSON.stringify(r.soaked)==='[false,false,true,true]','engine: Intake soaks the two heroes nearest it; the governor starts hidden: '+JSON.stringify(r));
 r=await page.evaluate(async()=>{const c=combat;const i=c.heroes.findIndex(h=>h.id==='mara');c.actor=i;c.cd[i]=0;c.acted=new Set();busy=false;c.step='cmd';await act('skill',1);return c.heroes.some(h=>h.soaked)});
 check(r===false,'engine: Mara’s skill drains the floor: nobody is soaked');
 r=await page.evaluate(async()=>{const c=combat;c.round=2;c.def.plans(c);const e=c.foes[0];const out={plan:e.plan.act};const i=c.heroes.findIndex(h=>h.id==='ilyan');c.actor=i;c.cd[i]=0;busy=false;c.step='cmd';await act('skill',0);
  c.round=3;c.def.plans(c);out.vented=e.plan.dmg;return out});
 check(r.plan==='pressure'&&r.vented===17,'engine: Ilyan’s Gust vents the Pressure: the Discharge is halved ('+r.vented+')');
 r=await page.evaluate(async()=>{const c=combat;c.heroes.forEach(h=>{h.hp=h.max;h.soaked=false});c.heroes[0].soaked=true;c.guards=[];const e=c.foes[0];e.plan={...e.plan,dmg:20};const hp=c.heroes.map(h=>h.hp);const lines=[];await c.def.foeTurn(c,e,lines);return c.heroes.map((h,i)=>hp[i]-h.hp)});
 check(r[0]===40&&r.slice(1).every(d=>d===20||d<20),'engine: the Discharge hits everyone, a soaked hero twice as hard: '+r);
 r=await page.evaluate(async()=>{const c=combat,e=c.foes[0],H=c.heroes[1],read=()=>!!heroDamage(c,H,'attack',e).halved,out=[];
  for(const vented of [false,true]){c.heroes.forEach(h=>h.hp=h.max);c.vented=vented;c.round=3;c.phase=2;e.plan={...e.plan,act:'discharge',dmg:20};await c.def.foeTurn(c,e,[]);out.push(read())}
  c.sealed=false;c.vented=false;return out});
 check(r[0]===true&&r[1]===false,'engine: an unanswered Discharge shuts the plates and halves hits; a vented one doesn’t: '+r);
 r=await page.evaluate(async()=>{const c=combat;c.round=5;c.def.plans(c);const e=c.foes[0];const out={plan:e.plan.act};
  const k=c.bench.findIndex(b=>b.id==='brine');const i=c.heroes.findIndex(h=>h.id==='rowan');c.actor=i;busy=false;c.step='cmd';await act('tag:'+k);
  const j=c.heroes.findIndex(h=>h.id==='brine');c.cd[j]=0;c.round=6;c.def.plans(c);out.jam=e.plan.dmg;out.chip=e.plan.chip;return out});
 check(r.plan==='pressure'&&r.jam===0&&/jammed/.test(r.chip),'engine: Brine’s harpoon (tagging in) jams the valve: no Discharge: '+r.chip);
 r=await page.evaluate(async()=>{const c=combat,[e,d]=c.foes;c.jammed=false;d.hp=0;const lines=[];drownSettle(c,lines);c.round=9;c.def.plans(c);return {dmg:e.plan.dmg,text:lines.join(' ')}});
 check(r.dmg===17&&/halved/.test(r.text),'engine: with Dace down every Discharge is halved');
 r=await page.evaluate(()=>{const c=combat,[e,,g,a,b]=c.foes;e.hp=Math.floor(e.max/2);const lines=[];c.foes[1].hp=50;c.daceDown=false;drownSettle(c,lines);return {gov:!g.hidden&&g.hp>0,divers:[a.hidden,b.hidden],text:lines.join(' ')}});
 check(r.gov&&r.divers.every(Boolean)&&/Nobody comes/.test(r.text),'engine, hungry: below half the governor is exposed and no divers come');
 r=await page.evaluate(async()=>{const c=combat,[e,,g]=c.foes;const i=c.heroes.findIndex(h=>h.id==='mara');c.actor=i;c.cd[i]=0;c.acted=new Set();busy=false;c.step='cmd';await act('skill',2);c.round=10;c.def.plans(c);return {gov:g.hp,broken:c.govBroken,open:e.exposed,intake:e.plan.act}});
 check(r.gov===0&&r.broken&&r.open&&r.intake==='none','engine: Mara’s skill breaks the governor: no more Intake, and the works are open');
 // The victory card waits for Continue, so don't wait for the attack itself: wait for the card.
 await page.evaluate(()=>{const c=combat,e=c.foes[0];e.hp=1;const i=c.heroes.findIndex(h=>h.hp>0);c.actor=i;c.acted=new Set();busy=false;c.step='cmd';act('attack',0)});
 r=await page.waitForFunction(()=>mode==='victory'&&combat.foes.every(f=>f.hp<=0),null,{timeout:15000}).then(()=>true,()=>false);
 check(r,'engine: when the engine stops, the fight ends');
 // The fed garrison, with the valve order copied.
 await start('engine','family',{valveOrder:1});
 r=await page.evaluate(()=>{const c=combat,[e,,g,a,b]=c.foes;const out={gov:!g.hidden&&g.exposed};e.hp=Math.floor(e.max/2);const lines=[];drownSettle(c,lines);out.divers=[a.hidden,b.hidden,a.hp,b.hp];out.text=lines.join(' ');return out});
 check(r.gov,'engine, valve order: the governor is marked as a weak point from the start');
 check(!r.divers[0]&&!r.divers[1]&&r.divers[2]>0&&/well-fed divers/.test(r.text),'engine, fed: below half Dace calls two divers');
 check(!errors.length,'errors '+errors);
 await browser.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

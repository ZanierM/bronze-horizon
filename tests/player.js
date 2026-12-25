// The player the tests use. It reads what each enemy shows and answers it with the commands on screen, as the in-game
// tips teach. The balance simulator and the route tests share it.
//   const {press}=require('./player');
//   while(await press(page))await page.waitForTimeout(100);   plays until the fight leaves the screen
// Ways to play: 'answer' (the default), 'attack' (only Attack), 'skills' (a skill whenever one is ready, else Attack).
/* global combat,mode,busy,renderBattle,willAct,heroDamage,isDanger,strain,gullsFlocking,coversSlot,HEROES,Break */
function testPlayer(){
 let c=null,plan=null;
 const live=()=>combat.foes.filter(f=>f.hp>0&&!f.hidden);
 const single=f=>f.plan&&f.plan.t!=null&&!(f.plan.targets?.length>1)&&willAct(f)&&!f.stunned;
 const hits=(f,i)=>f.plan&&willAct(f)&&!f.stunned&&(f.plan.targets?f.plan.targets.includes(i):f.plan.t===i);
 const power=f=>{const d=typeof f.plan.dmg==='function'?f.plan.dmg(c,f):f.plan.dmg;return (d||0)*(f.plan.double?2:1)};
 const ready=i=>!c.cd[i]&&!c.heroes[i].ring,HITS=['mara','ilyan','brine','pell','wenna'];
 // The foe worth hitting: a kill first, then the most damage as a share of what's left, and never the water over an eel.
 const best=(H,cmd,pool=live())=>pool.filter(f=>!f.submerged).map(f=>{const d=heroDamage(c,H,cmd,f).dmg;return {f,s:Math.min(1,d/f.hp)+(d>=f.hp?1:0)+(isDanger(f.plan||{})?.05:0)}}).sort((a,b)=>b.s-a.s)[0]?.f;
 // What each hero should do now, with a priority: answers that must land before others come first.
 function decide(i){
  const H=c.heroes[i],id=H.id,r=ready(i),foes=live(),k=c.kind,A=(target,pri=1)=>({first:'Attack',target:(target||best(H,'attack'))?.i,pri}),
   S=(target,pri=2)=>({first:'Skill',target:(target||best(H,'skill'))?.i,pri}),G=(pri=1.5)=>({first:'Guard',pri}),up=i=>c.heroes[i]?.hp>0;
  const hurt=c.heroes.some(h=>h.hp>0&&h.hp<h.max*.5)||c.heroes.some(h=>!h.hp),wards=foes.some(f=>f.plan?.ring||f.plan?.bleed);
  const f0=c.foes[0],wind=foes.find(f=>f.plan?.windup&&f.plan.act!=='none'&&!f.stunned),coming=foes.filter(f=>hits(f,i));
  const load=coming.reduce((n,f)=>n+power(f),0)*(H.soaked?2:1);
  if(id==='tessa'&&r&&hurt)return {first:'Skill',sub:'Mend',pri:3};
  if(id==='tessa'&&!H.ring&&wards&&!H.prep&&!c.heroes.some(h=>h.prep))return {first:'Skill',sub:'Prepare',pri:3};
  // Broken: nothing is coming, so everyone hits. The chimes still have to fall in order.
  if(Break.on(c)&&k!=='chimes')return HITS.includes(id)&&r?S():A();
  // Each fight's own answer.
  if(k==='hounds'){const at=foes.find(f=>f.plan.act==='horse');if(id==='mara'&&at&&!c.horse.bolted)return A(at,5)}
  if(k==='wolf'&&c.vale&&f0.plan.act==='pounce'&&strain(c))return {first:'Kick',pri:6};
  if(c.key==='gate'&&f0.plan.act==='sweep'){if(id==='mara'&&r)return S(f0,6);if(id==='ilyan'&&r&&c.loose)return S(f0,5)}
  if(c.road==='harrow'&&id==='mara'&&r)return f0.shell?S(f0,6):A(f0);
  if(k==='gulls'&&gullsFlocking(c))return {first:'Sweep',pri:6};
  if(k==='eel'&&f0.submerged)return G();
  if(k==='crabs'){const shut=foes.find(f=>f.plan?.act==='shelter'&&f.shell)||foes.find(f=>f.shell),open=foes.find(f=>!f.shell);if(id==='mara'&&r&&shut)return S(shut,6);if(open&&!coming.length)return HITS.includes(id)&&r?S(open):A(open)}
  if(k==='quell'&&f0.hp>0){const p=f0.plan,crane=c.foes[1],cut=c.foes[2];
   if(p.act==='hook'){if(id==='rowan'&&r&&p.t!==i&&!c.brineCover)return {first:'Skill',sub:'Cover',pri:6};if(!c.brineCover&&!coversSlot(c,p.t)&&!(c.acted&&c.heroes.some((h,j)=>h.id==='rowan'&&h.hp>0&&!c.acted.has(j)&&ready(j)&&j!==p.t)))return {first:'Signal Brine',pri:5}}
   if(p.act==='whistle'&&id==='ilyan'&&r)return S(f0,6);
   if(crane.hp>0&&!crane.hidden&&id==='mara'&&r)return S(crane,6);
   // Ilyan's Gust is kept for the whistle; a cutter that did arrive is dealt with first.
   if(p.act!=='sweep'||!load){const t=cut.hp>0?cut:f0;return HITS.includes(id)&&r&&!(id==='ilyan'&&(c.round-1)%3===1&&cut.hp<=0)&&!(id==='mara'&&crane.hp>0&&!crane.hidden)?S(t):A(t)}}
  if(k==='lampreys'){const mine=foes.find(f=>f.latch===id);if(mine&&c.bench?.some(b=>b.hp>0))return {first:'Tag',pri:5};
   if(coming.some(f=>f.plan.act==='latch'))return G(4);const open=foes.find(f=>f.exposed)||foes.find(f=>f.latch);if(open)return HITS.includes(id)&&r?S(open):A(open)}
  if(k==='sentry'&&!coming.length){const t=foes.find(f=>f.jammedArm)||foes.find(f=>f.awake);if(t)return HITS.includes(id)&&r?S(t):A(t)}
  if(k==='divers'){const lit=foes.find(f=>f.flarer&&f.plan?.act==='flare');if((c.flare||lit)&&id==='ilyan'&&r)return S(foes.find(f=>f.flarer)||foes[0],6);if(lit&&id==='brine'&&r)return S(lit,6);
   if(c.flare===id&&c.bench?.some(b=>b.hp>0)&&!H.bound)return {first:'Tag',pri:5};const fl=foes.find(f=>f.flarer);if(fl&&!load)return HITS.includes(id)&&r&&id!=='ilyan'?S(fl):A(fl)}
  if(k==='engine'){const [e,d,g]=c.foes,gov=g&&!g.hidden&&g.hp>0;
   if(gov&&id==='mara'&&r)return S(g,6);if(e.plan?.act==='pressure'&&['ilyan','brine'].includes(id)&&r&&!(c.vented||c.jammed))return S(e,6);
   if(e.plan?.act==='pressure'&&!c.vented&&!c.jammed&&!c.heroes.some((h,j)=>['ilyan','brine'].includes(h.id)&&h.hp>0&&!c.cd[j])){const b=c.bench?.find(b=>['ilyan','brine'].includes(b.id)&&b.hp>0);if(b)return {first:'Tag',sub:HEROES[b.id].name,pri:4}}
   if(H.soaked&&id==='mara'&&r)return S(d.hp>0?d:e,5);
   if(e.plan?.act==='discharge'&&e.plan.dmg&&load>=20)return G(4);
   if(!load||load<20){const t=d.hp>0?d:gov?g:foes.find(f=>f.k==='diver')||e;return HITS.includes(id)&&r&&!(['ilyan','brine'].includes(id)&&c.phase===0)?S(t):A(t)}}
  if(k==='slag'){const hot=foes.find(f=>f.hot);if(wind&&['ilyan','brine'].includes(id)&&r)return S(wind,6);if(hot&&id==='brine'&&r)return S(hot,5);const cool=foes.find(f=>!f.hot);if(!cool&&!(H.burnWard>=c.round)&&!H.soaked)return ['mara','ilyan'].includes(id)&&r?S():G()}
  if(k==='chimes'){const next=['low1','low2','high'].map(k=>c.foes.find(f=>f.k===k&&f.hp>0)).find(Boolean);if(load<16)return HITS.includes(id)&&r?S(next):A(next)}
  if(k==='compact'){const cl=c.foes[1];if(cl.hp>0){if(id==='ilyan'&&r&&cl.plan.windup)return S(cl,6);if(load<16)return HITS.includes(id)&&r?S(cl):A(cl)}}
  if(k==='towerward'){const [w,e]=c.foes;if(e.hp>0&&id==='ilyan'&&r&&e.plan.windup)return S(e,6);if(w.hp>0&&load<16)return HITS.includes(id)&&r?S(w):A(w)}
  if(k==='gatebell'){const [bell,hale,clap]=c.foes;
   if(bell.hp){if(clap.hp>0&&!clap.hidden)return HITS.includes(id)&&r?S(clap,6):A(clap,3);if(c.phase===0&&bell.plan.windup){if(['ilyan','brine'].includes(id)&&r)return S(bell,6);
     // Nobody on the field can break the first note: bring in someone who can.
     const b=c.bench?.find(b=>['ilyan','brine'].includes(b.id)&&b.hp>0);if(id!=='rowan'&&b&&!c.heroes.some((h,j)=>['ilyan','brine'].includes(h.id)&&h.hp>0&&ready(j)))return {first:'Tag',sub:HEROES[b.id].name,pri:5}}
    if(c.phase===1&&id==='rowan'&&r)return {first:'Skill',sub:'Cover',pri:6};
    if(c.phase===2&&load>=20&&!(hale.hp>0&&hale.hp<=heroDamage(c,H,'attack',hale).dmg))return G(3);const up2=c.foes.slice(3).find(g=>g.hp>0&&!g.hidden);if(up2&&hale.hp<=0)return HITS.includes(id)&&r&&id!=='ilyan'?S(up2):A(up2);if(hale.hp>0)return HITS.includes(id)&&r?S(hale):A(hale)}}
  if(c.key==='frost'){const d=foes.find(f=>f.plan?.late&&!f.stunned);
   if(d&&['ilyan','brine'].includes(id)&&r)return S(d,6);
   if(d&&!c.answered&&!c.heroes.some((h,j)=>['ilyan','brine'].includes(h.id)&&h.hp>0&&!c.cd[j]&&!c.acted?.has(j)))return {first:'Answer',pri:5};
   if(k==='weight'&&f0.exposed&&f0.plan.act==='sweep')return A(f0,6);
   if(k==='winch'&&f0.hp>0&&f0.shell&&id==='mara'&&r)return S(f0,4);
   if(k==='drift'&&f0.plan.open&&!c.guards.some(Boolean)&&up(f0.plan.t)&&f0.plan.t===i)return G(6);
   if(k==='surveyor'&&c.foes[1].hp>0&&load<25)return HITS.includes(id)&&r?S(c.foes[1]):A(c.foes[1])}
  if(c.key==='glass'){const [w,p]=c.foes;if(!c.loose&&p.hp)return A(p,7);if(c.round===2&&c.loose&&!c.secured)return {first:'Brace',pri:7}}
  // The general answers: Rowan covers a hard single hit on someone else, the marked hero guards, and windups are broken.
  if(id==='rowan'&&r&&!H.down){const t=foes.find(f=>single(f)&&f.plan.t!==i&&!f.plan.noCover&&(power(f)>=16||isDanger(f.plan))&&power(f)>=9&&up(f.plan.t)&&!c.guards[f.plan.t]);if(t)return {first:'Skill',sub:'Cover',pri:5}}
  if(wind&&['ilyan','brine'].includes(id)&&r)return S(wind,4);
  const covered=coversSlot(c,i)&&coming.length===1&&single(coming[0]);
  if(!covered&&coming.length&&(load>=22||coming.some(f=>f.plan.dodge||f.plan.open||f.plan.fist||f.plan.pincer||f.plan.counter)||load>=H.hp))return G(4);
  return HITS.includes(id)&&r?S():A()
 }
 const buttons=()=>[...document.querySelectorAll('#panel .actions button')].filter(b=>!b.disabled);
 // The next button to press, or null while there's nothing to press yet.
 function next(play='answer'){
  if(combat!==c){c=combat;plan=null}
  if(!c||mode!=='encounter')return null;
  const dialog=document.querySelector('dialog.cart-choice button');if(dialog)return dialog;
  const bs=buttons(),L=t=>t&&bs.find(b=>b.textContent.startsWith(t));
  if(busy||!bs.length)return null;
  if(L('Confirm')){if(plan?.target!=null&&c.foes[plan.target]?.hp>0&&!c.foes[plan.target].hidden)c.sel=plan.target;plan=null;return L('Confirm')}
  if(L('Back')){const b=L(plan?.sub)||bs.find(b=>b.textContent!=='Back');if(plan)plan.sub=null;return b}
  if(play==='attack'){plan={first:'Attack'};return L('Attack')||bs[0]}
  if(play==='skills'){plan={first:'Skill'};return L('Skill')||L('Attack')||bs[0]}
  // Where the player chooses who acts, act in the order the answers need.
  if(c.acted){const order=c.heroes.map((h,i)=>({h,i})).filter(({h,i})=>h.hp>0&&!h.down&&!c.acted.has(i)).map(({i})=>({i,p:decide(i)})).sort((a,b)=>b.p.pri-a.p.pri);
   if(order.length&&order[0].i!==c.actor){c.actor=order[0].i;renderBattle();return null}}
  plan=decide(c.actor);return L(plan.first)||L('Guard')||bs[0]
 }
 return {next,live,get plan(){return plan}}
}
const source='('+testPlayer+')()';
const install=page=>page.evaluate(src=>{window.player??=eval(src)},source);
// Presses the next button with a real tap. False once the fight is no longer on screen.
async function press(page,play){
 await install(page);
 if(!await page.evaluate(()=>mode==='encounter'))return false;
 const b=(await page.evaluateHandle(play=>window.player.next(play),play)).asElement();
 // The screen can change under the tap: the next call looks again.
 if(b)await b.click({timeout:3000}).catch(()=>{});
 return true
}
module.exports={testPlayer,install,press};

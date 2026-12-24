// Chapter II and III playthrough on one device: walks, fights every battle with a simple policy,
// records sprite sizes in field and battle, and how far any battle unit leaves the screen.
// It must reach every checkpoint (the warden, the Sentinel, the Grain Road choice, Harrow and the end of Part III),
// and fails if one is missing, if the page throws, or if it stops making progress (stuck on a card, for instance).
// SKIP_VICTORY=1 leaves victory cards alone, to check that a run stuck on one fails.
const {boot,talk,shot,walkTo,act}=require('./h.js');const {devices}=require('playwright');
const DEV={desk:{viewport:{width:1280,height:800}},ip13:devices['iPhone 13'],ip13L:devices['iPhone 13 landscape'],se:devices['iPhone SE'],pixel:devices['Pixel 7'],seL:devices['iPhone SE landscape']};
const dn=process.argv[2]||'desk';
(async()=>{const {browser,page,errors}=await boot({save:null,device:DEV[dn]});const log=s=>console.log(dn.padEnd(5),s);
 await page.locator('#panel button').first().click();await page.waitForTimeout(1200);await talk(page,40);
 // Start where Chapter I hands over: everything in the Vale done.
 await page.evaluate(()=>{state.joined=true;state.complete=true;for(const k of ['intro','milljaw','wagon','gate','wolf','tooth','wheel','bridge','flour','flourSent','end','hounds'])state.v[k]=1;state.upgrade='Sunder';state.xp=480;save();chapterTwo()});
 await page.waitForTimeout(1200);await page.locator('#panel button').first().click();await page.waitForTimeout(1500);
 const mode=()=>page.evaluate(()=>mode);
 const fieldSizes=async tag=>{const r=await page.evaluate(()=>{const h=field.hero.getBoundingClientRect().height*.88;return `hero ${Math.round(h)} | `+[...view.querySelectorAll('img.unit,.walker:not(#walker-rowan)')].map(e=>`${e.id} ${(e.getBoundingClientRect().height*(e.classList.contains('walker')?.88:1)/h).toFixed(2)}`).join(' ')});log(`field ${tag}: ${r}`);await shot(page,`d_${dn}_${tag}`)};
 const battle=async tag=>{
  await page.waitForTimeout(1800);
  const sz=await page.evaluate(()=>{const v=view.getBoundingClientRect(),p=document.querySelector('#panel').getBoundingClientRect(),h=document.querySelector('#unit-0').getBoundingClientRect().height;return `hero ${Math.round(h)} | `+[...view.querySelectorAll('img.unit')].map(e=>{const r=e.getBoundingClientRect();const cut=Math.round(Math.max(0,v.left-r.left,r.right-v.right,v.top-r.top));return `${e.id} ${(r.height/h).toFixed(2)}${cut>2?' CUT'+cut:''}${r.bottom>p.top+4?' UNDER'+Math.round(r.bottom-p.top):''}`}).join(' ')});
  log(`battle ${tag}: ${sz} ${await page.evaluate(()=>document.querySelector('#unit-enemy')?.className+' '+document.querySelector('#unit-enemy')?.style.cssText)}`);await shot(page,`d_${dn}_b_${tag}`);
  await page.evaluate(()=>{window.__cut={};clearInterval(window.__iv);window.__iv=setInterval(()=>{if(mode!=='encounter')return;const v=view.getBoundingClientRect();for(const e of view.querySelectorAll('img.unit')){const r=e.getBoundingClientRect();const c=Math.round(Math.max(0,v.left-r.left,r.right-v.right,v.top-r.top));const k=e.id+(e.className.match(/lunge|pounce|hurt|intercept|brace/g)||[]).join('');if(c>3&&(!window.__cut[k]||c>window.__cut[k]))window.__cut[k]=c}},40)});
  for(let i=0;i<600&&await mode()==='encounter';i++){
   const st=await page.evaluate(()=>{if(typeof combat!=='undefined'&&combat){combat.heroes?.forEach(h=>h.hp=Math.max(h.hp,h.max*.6))}return {mode,busy,b:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}});
   if(st.mode!=='encounter')break; // the victory card can come up between the two looks
   if(st.busy||!st.b.length){await page.waitForTimeout(150);continue}
   const pick=st.b.find(t=>/^Confirm/.test(t))||st.b.find(t=>/^Attack/.test(t))||st.b[0];
   await page.locator('#panel .actions button',{hasText:pick}).first().click();await page.waitForTimeout(160);
  }
  log(`battle ${tag} done -> ${await mode()} | off-screen during battle: ${JSON.stringify(await page.evaluate(()=>window.__cut))}`);
 };
 // Drive the story: dialogue, cards and choices take the first option; the field walks east.
 let lastArea='',seen=new Set(),stuck=0,lastSig='';
 const CHECKS=[['warden','the warden is beaten',()=>state.warden],['sentinel','the Sentinel is beaten',()=>state.bossWon],['choice','the Grain Road choice is made',()=>!!state.choice],['harrow','Harrow is beaten',()=>state.harrowWon],['end','Part III ends',()=>state.ch3done]];
 let step=0;
 for(;step<420;step++){
  const m=await mode();
  // Progress: no new story step for 120 steps (even while screens keep changing) means the run is stuck.
  const sig=await page.evaluate(()=>JSON.stringify([state.scene,state.mage,state.warden,state.bossWon,state.ended,state.ch3,state.metTessa,state.wolfDown,state.tessa,state.choice,state.harrowWon,state.mark,state.ch3done,state.bramAtRail,state.wagonAftermath,mode==='victory'?document.querySelector('#panel h2')?.textContent:'',field?.area]));
  stuck=sig===lastSig?stuck+1:0;lastSig=sig;if(stuck>=120){log('STUCK on '+sig+' · '+await page.evaluate(()=>mode+' '+(document.querySelector('#panel h2')?.textContent||'')));break}
  if(m==='victory'){if(process.env.SKIP_VICTORY){await page.waitForTimeout(300);continue}
   const t=await page.evaluate(()=>document.querySelector('#panel h2')?.textContent);log('victory card: '+t);
   await page.locator('#panel .actions button',{hasText:'Continue'}).first().click();await page.waitForTimeout(400);continue}
  if(m==='dialog'){await talk(page,40);const n=await page.locator('#panel .actions button').count();if(await mode()==='dialog'&&n)await page.locator('#panel .actions button').first().click();await page.waitForTimeout(250);continue}
  if(m==='card'||m==='camp'||m==='upgrade'){const t=await page.evaluate(()=>[...document.querySelectorAll('#panel button')].map(b=>b.textContent));log(`${m}: ${t.join(' / ')}`);if(m==='card'&&t.some(x=>/Chapter IV|Title screen/.test(x))&&await page.evaluate(()=>state.ch3done))break;const want=t.find(x=>/Begin|Continue|Leave|Face|Fight|Rowan, Mara/.test(x))||t[0];await page.locator('#panel button',{hasText:want}).first().click();await page.waitForTimeout(900);continue}
  if(m==='encounter'){const tag=await page.evaluate(()=>combat.road||(combat.boss?'sentinel':combat.warden?'warden':'other'));if(seen.has('b'+tag)&&tag!=='other'){}seen.add('b'+tag);await battle(tag);await page.waitForTimeout(1500);continue}
  if(m==='field'){
   const s=await page.evaluate(()=>({area:field.area,x:field.x,spot:field.spot?.label||'',sp:field.spots.filter(s=>!s.when||s.when()).map(s=>s.x)}));
   const tag=s.area+(await page.evaluate(()=>[state.mage?1:0,state.warden?1:0,state.bossWon?1:0,state.wolfDown?1:0,state.tessa?1:0,state.choice?1:0,state.harrowWon?1:0].join('')));
   if(!seen.has(tag)){seen.add(tag);await page.waitForTimeout(700);await fieldSizes(tag)}
   // Each of these once: the chalk keeps its label after it's read.
   if(s.spot&&(/Release the brake/.test(s.spot)&&!await page.evaluate(()=>state.tessa)||/Read the chalk/.test(s.spot)&&!await page.evaluate(()=>state.mark))){await act(page);continue}
   // Story beats that send the party back west: Bram at the bridge rail, then the waiting wagons and the fire after the
   // Grain Road choice.
   const beat=await page.evaluate(()=>state.bramAtRail?{x:33,re:'Bram'}:state.wagonAftermath==='queue'?{x:state.choice==='grain'?20:33,re:'Wenna|Pell'}:state.wagonAftermath==='fire'?{x:46,re:'Ilyan'}:null);
   if(beat){if(new RegExp(beat.re).test(s.spot)){await act(page);continue}await walkTo(page,beat.x,null,6000);continue}
   const next=s.sp.filter(x=>x>s.x+1).sort((a,b)=>a-b)[0];const brake=await page.evaluate(()=>state.wolfDown&&!state.tessa),chalk=await page.evaluate(()=>state.harrowWon&&!state.mark);
   const tx=brake?47:chalk?84:100;
   await walkTo(page,tx,null,6000);continue}
  await page.waitForTimeout(300);
 }
 log('final after '+step+' steps '+JSON.stringify(await page.evaluate(()=>({mode,scene:state.scene,ch3done:state.ch3done,mark:state.mark,choice:state.choice,x:field?.x&&Math.round(field.x)}))));
 let missing=0;
 for(const [key,what,f] of CHECKS){const ok=await page.evaluate(f);log((ok?'ok   ':'FAIL ')+'checkpoint: '+what);if(!ok)missing++}
 log('errors '+JSON.stringify(errors));await browser.close();
 if(missing||errors.length){log('FAILED: '+missing+' checkpoint(s) missing'+(errors.length?', page errors':''));process.exit(1)}
 log('all checkpoints reached')})();

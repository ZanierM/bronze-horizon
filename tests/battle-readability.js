// Battle readability on phones: landscape (iPhone SE 568×320, iPhone 13 in Safari 750×342 and full screen 844×390)
// and portrait (iPhone SE 320×568, iPhone 13 390×664).
// Every fight from the Milljaw to the Tide Engine, in each state: the first turn (with its first-time tip), the intent
// folded and unfolded, the Skill menu, choosing a target, the Tag screen, and Quell's hook and whistle turns.
// Fails if the command bar or the expanded intent covers a foe (6%, or 15% for a giant like the Sentinel), a foe's
// warning label or health plate, or the chosen target's plate; if a command label doesn't fit its button, a button is
// smaller than a fingertip (44×44) or sticks out of the bar; if a party card is cut off; or if the short intent line
// runs past two lines.
// Usage: node tests/battle-readability.js [fight,fight…]   (SIZES=568x320,390x664 to choose sizes; GAME_URL for another build)
const {devices}=require('playwright');const {boot,SHOTS}=require('./h.js');
const OUT=process.env.OUT||SHOTS+'readability-';
const salt=(k,brine)=>`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:800,lineup:null});state.saltmere={arrived:1,mark2:1,recruit:'${k==='gulls'?'':'pell'}',brineMet:1,deepWet:1,northDry:1,brine:${brine?1:0}};save();startBattle('saltmere',{kind:'${k}'})`;
// The Drowned Station: Brine and Pell or Wenna have joined; the engine fight with the well-fed garrison and the valve order.
const drown=k=>`Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'family',party:['rowan','mara','tessa'],xp:1200,lineup:null});state.saltmere={arrived:1,mark2:1,recruit:'wenna',wennaShown:1,brineMet:1,brine:1,quell:1,done:1};state.drowned={arrived:1,tide:'low',valveOrder:1,daceShown:1};save();startBattle('drowned',{kind:'${k}'})`;
const cityBattle=k=>drown(k).replace("startBattle('drowned'","startBattle('concord'");
const FIGHTS={...Object.fromEntries(['stairward','slag','compact','chimes','towerward','gatebell'].map(k=>[k,cityBattle(k)])),milljaw:'startValeNow("milljaw")',hounds:'state.joined=true;startValeNow("hounds")',gate:'state.joined=true;startValeNow("gate")',wolf:'state.joined=true;startValeNow("wolf")',
 warden:'state.joined=true;state.mage=true;startEncounterNow(false,true)',sentinel:'state.joined=true;state.mage=true;startEncounterNow(true,false)',
 harrow:'Object.assign(state,{joined:true,mage:true,tessa:true,party:["rowan","mara","tessa"]});startRoadNow("harrow")',
 gulls:salt('gulls'),crabs:salt('crabs'),eel:salt('eel'),cutters:salt('cutters'),quell:salt('quell',1),
 haulage:drown('haulage').replace("startBattle('drowned'","state.concord={arrived:1,done:1};state.frostbell={arrived:1,briefed:1};state.glasswind={arrived:1,tested:1};startBattle('glass'"),
 lampreys:drown('lampreys'),sentry:drown('sentry'),divers:drown('divers'),engine:drown('engine')};
const measure=({label,fight})=>{const R=e=>{const b=e.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height}};
 const over=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
 const panel=document.getElementById('panel'),P=R(panel),pop=document.querySelector('.intent-pop:not([hidden])'),PO=pop&&pop.offsetParent?R(pop):null;
 const vis=e=>e.offsetParent&&!e.hidden&&getComputedStyle(e).visibility!=='hidden';
 const foes=[...document.querySelectorAll('img.unit')].filter(u=>vis(u)&&!/^unit-\d$/.test(u.id)&&!u.classList.contains('down')&&parseFloat(getComputedStyle(u).opacity)>.5);
 const issues=[];
 if(innerWidth>innerHeight){
  const frame=R(document.querySelector('.frame')),stack=R(document.getElementById('stats'));
  const cards=[...document.querySelectorAll('#stats>.active, #stats>span:has(.hud-face)')].filter(vis).map(R);
  // (The Sentinel's Skill menu stands in the middle, on clear paving: in the corner its taller text would cover Ilyan.)
   if(!(fight==='sentinel'&&label==='skill')&&(P.l>frame.l+frame.w*.04||P.r>stack.l+1))issues.push('landscape commands are out of the left corner');
  if(cards.length&&stack.r<frame.r-frame.w*.04)issues.push('landscape party stack is out of the right corner');
  if(cards.some((card,i)=>i>0&&(card.t<cards[i-1].b-1||Math.abs(card.l-cards[0].l)>1)))issues.push('party vitals do not form one column');
  if([...document.querySelectorAll('#stats .hud-gauge:first-of-type small')].some(n=>!vis(n)))issues.push('party HP readout is hidden');
 }

 for(const u of foes){const r=R(u),a=r.w*r.h;for(const [nm,box] of [['panel',P],['pop',PO]])if(box){const pc=over(r,box)/a;if(pc>(r.h>innerHeight*.4?.15:.06))issues.push(nm+' covers '+u.id+' '+Math.round(pc*100)+'%')}}
 for(const e of [...document.querySelectorAll('.intent,.enemy-plate,.break-bar')].filter(vis))for(const [nm,box] of [['panel',P],['pop',PO]])if(box&&over(R(e),box)>4)issues.push(nm+' covers '+e.className+' "'+e.textContent.slice(0,20)+'"');
 for(const b of [...panel.querySelectorAll('.actions button')].filter(vis)){const r=R(b);
  // The label's width, plus the ▶ cursor when it sits inline (a hidden inline cursor still takes its width).
  const range=document.createRange();range.selectNodeContents(b);const cs=getComputedStyle(b),inner=r.w-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),bf=getComputedStyle(b,'::before');
  let tw=range.getBoundingClientRect().width;if(bf.content&&bf.content!=='none'&&bf.position!=='absolute'){const cx=document.createElement('canvas').getContext('2d');cx.font=bf.font||cs.font;tw+=cx.measureText(bf.content.replace(/^["']|["']$/g,'')).width}
  if(tw>inner+1)issues.push('label "'+b.textContent+'" '+Math.round(tw)+'px > '+Math.round(inner)+'px');
  if(r.w<44||r.h<44)issues.push('button "'+b.textContent+'" small '+Math.round(r.w)+'x'+Math.round(r.h));
  if(r.r>innerWidth+1||r.l<-1)issues.push('button "'+b.textContent+'" off screen');
  if(r.l<P.l-1||r.r>P.r+1)issues.push('button "'+b.textContent+'" outside the bar')}
 for(const e of document.querySelectorAll('#stats>span'))if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)issues.push((e.querySelector('strong')?.textContent||'card')+' card cut off ('+e.clientWidth+'px, bar '+getComputedStyle(view.parentElement).getPropertyValue('--bar-w')+')');
 // The break bar sits in clear air: off the plates, the labels, the turn order and everyone's sprites.
 const bar=document.querySelector('.break-bar');if(!bar||!vis(bar))issues.push('break bar is missing');
 else{const B=R(bar);if(B.l<0||B.r>innerWidth)issues.push('break bar runs off the screen');if(bar.scrollWidth>bar.clientWidth+1)issues.push('break bar is cut off');
  for(const e of [...document.querySelectorAll('.badge,.enemy-plate,.foe-list,.intent,.threat,.turn-diamonds span,.turn-label')].filter(vis))if(over(B,R(e))>4)issues.push('break bar covers '+e.className+' "'+e.textContent.slice(0,16)+'"');
  for(const u of [...document.querySelectorAll('img.unit')].filter(u=>vis(u)&&!u.classList.contains('down'))){const r=R(u);if(over(B,r)>r.w*r.h*.03)issues.push('break bar covers '+u.id)}}
 const sel=document.querySelector('.enemy-plate.selected');if(sel&&over(R(sel),P)>4)issues.push('selected plate covered');
 const sum=panel.querySelector('.turn-intent .sum-short');if(sum&&sum.offsetParent&&sum.getClientRects().length&&sum.getBoundingClientRect().height>34)issues.push('short line over two lines: '+sum.textContent);
 if(['engine','sentinel'].includes(fight)){
  if(panel.querySelector('.actions button')&&!sum?.offsetParent)issues.push('intent summary is missing from '+label);
  const rail=document.querySelector('.turn-diamonds');
  const current=rail?.querySelectorAll('.current');
  if(current?.length!==1)issues.push('expected one acting portrait during '+label);
  if(rail?.querySelector('[data-combatant=Governor]'))issues.push('passive governor appears in action order');
  const ring=document.querySelector('.target-ring');
  if(ring&&((PO&&over(R(ring),PO)>4)||over(R(ring),P)>4))issues.push('selected target brackets covered');
 }
 return {label,panelH:Math.round(P.h),btns:[...panel.querySelectorAll('.actions button')].filter(vis).map(b=>b.textContent).join('|'),issues}};
(async()=>{const which=(process.argv[2]||Object.keys(FIGHTS).join(',')).split(','),sizes=(process.env.SIZES||'568x320,750x342,844x390,320x568,390x664').split(',');
 let total=0;
 for(const sz of sizes){const [w,h]=sz.split('x').map(Number);
  for(const k of which){const {browser,page,errors}=await boot({save:null,device:{...devices[h>w?'iPhone 13':'iPhone 13 landscape'],viewport:{width:w,height:h},deviceScaleFactor:1}});
   const ready=()=>page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
   const press=async t=>{const b=page.locator('#panel .actions button',{hasText:t}).first();if(!(await b.count())||await b.isDisabled())return false;await b.click();await page.waitForTimeout(350);return true};
   const shot=async n=>{const m=await page.evaluate(measure,{label:n,fight:k});total+=m.issues.length;console.log(sz,k,n.padEnd(10),'h'+m.panelH,m.btns,m.issues.length?'FAIL '+m.issues.join('; '):'ok');await page.screenshot({path:OUT+k+'-'+n+'-'+w+'.png'})};
   await page.evaluate(s=>eval(s),FIGHTS[k]);await ready();await page.waitForTimeout(700);
   await shot('turn');
   // Close the expanded intent if it opened for a tip, then measure again.
   const toggle=async()=>{await page.locator('#panel .turn-intent summary').click({timeout:3000}).catch(()=>{total++;console.log(sz,k,'FAIL the intent toggle cannot be tapped')});await page.waitForTimeout(250)};
   if(await page.evaluate(()=>!!document.querySelector('#panel .turn-intent[open]'))){await toggle();await shot('closed');await toggle()}
   else{await toggle();await shot('opened');await toggle()}
   if(await press('Skill')){await shot('skill');await press('Back')}
   if(await press('Attack')){if(await page.evaluate(()=>combat.step==='target')){await shot('target');await press('Back')}else{await ready().catch(()=>{});}}
   if(await press('Tag')){await shot('tag');await press('Back')}
   // The engine at its busiest: below half, with the governor out, the divers called and two heroes soaked.
   if(k==='engine'){await page.evaluate(()=>{const c=combat;c.foes[0].hp=c.foes[0].show=Math.floor(c.foes[0].max/2);drownSettle(c,[]);c.heroes[2].soaked=c.heroes[3].soaked=true;c.round=2;c.def.plans(c);renderBattle()});await page.waitForTimeout(500);await shot('busy')}
   if(k==='gatebell'){await page.evaluate(()=>{const c=combat;c.foes[0].hp=c.foes[0].show=Math.floor(c.foes[0].max/2);citySettle(c);for(const i of [3,4])revealCityFoe(c,i);c.round=3;cityPlans(c);renderBattle()});await page.waitForTimeout(350);await shot('busy')}
   if(k==='quell'){await page.evaluate(()=>{const c=combat;c.round=2;c.def.plans(c);renderBattle()});await page.waitForTimeout(500);await shot('hook');
    await page.evaluate(()=>{const c=combat;c.round=3;c.foes[2].hp=0;c.def.plans(c);renderBattle()});await page.waitForTimeout(500);await shot('whistle')}
   if(errors.length){total+=errors.length;console.log('ERRORS',errors)}await browser.close()}}
 console.log('problems',total);process.exit(total?1:0)})();

// Shared helpers for the battle tests (Act I's Saltmere Coast, and layoutProblems for every battle).
// - saltSetup: a save at the start of Saltmere, with the party each fight would really have.
// - layoutProblems: checks that nothing on the battle screen overlaps or is cut off.
// - playTurn: plays one turn the way the in-game tips suggest, by clicking the real buttons.
const FIGHTS=['gulls','crabs','eel','cutters','quell'];

// Who has joined by each fight: the gulls come before the village (no recruit yet); Brine joins after Quell.
function saltSetup(page,{kind,recruit='pell',brine=false}){
 return page.evaluate(({kind,recruit,brine})=>{
  Object.assign(state,{joined:true,complete:true,mage:true,tessa:true,ch2:true,ch3:true,ch3done:true,bossWon:true,ended:true,warden:true,harrowWon:true,mark:true,choice:recruit==='wenna'?'family':'grain',party:['rowan','mara','tessa'],upgrade:'Sunder',xp:480,lineup:null});
  save();enterSaltmere();
  const s=state.saltmere;Object.assign(s,{arrived:true,mark2:true});
  if(kind!=='gulls')Object.assign(s,{recruit,gulls:true,brineMet:true});
  if(brine)s.brine=true;
  save();
 },{kind,recruit,brine});
}
async function startSalt(page,kind,practice=false){
 await page.waitForTimeout(600);
 await page.evaluate(([kind,practice])=>startBattle('saltmere',{kind,practice}),[kind,practice]);
 await page.waitForFunction(()=>mode==='encounter'&&!busy&&document.querySelectorAll('#panel .actions button').length,null,{timeout:15000});
 await page.waitForTimeout(900);
}

// Everything the policy and the checks need, read from the page.
const snap=page=>page.evaluate(()=>{
 const c=combat;if(!c||mode!=='encounter')return {mode,buttons:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)};
 return {mode,busy,kind:c.kind,round:c.round,step:c.step,sel:c.sel,actor:c.actor,id:c.heroes[c.actor]?.id,cd:c.cd[c.actor],
  heroes:c.heroes.map(h=>({id:h.id,hp:h.hp,max:h.max})),craneBroken:!!c.craneBroken,brineCover:!!c.brineCover,
  foes:c.foes.map((f,i)=>({i,k:f.k,hp:f.hp,max:f.max,hidden:!!f.hidden,submerged:!!f.submerged,shell:!!f.shell,act:f.plan?.act,t:f.plan?.t,windup:!!f.plan?.windup})),
  buttons:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent+(b.disabled?'#':''))};
});

// One turn, following the tips: Guard the chain sweep, Cover or Signal Brine on the hook, Gust the whistle,
// Mara's skill on the exposed crane gear and the crabs' shells, Guard while the eel is under, Sweep the gulls,
// Tessa mends anyone below half. Returns what was chosen, or null if it wasn't this hero's turn yet.
function choose(s){
 const has=t=>s.buttons.some(b=>b.startsWith(t)&&!b.endsWith('#')),alive=s.foes.filter(f=>f.hp>0&&!f.hidden&&f.k!=='crane');
 const ready=!s.cd,low=s.heroes.some(h=>h.hp>0&&h.hp<h.max*.45),quell=s.foes.find(f=>f.k==='quell'),crane=s.foes.find(f=>f.k==='crane');
 const lowest=()=>alive.reduce((a,f)=>f.hp<a.hp?f:a,alive[0])?.i;
 if(s.id==='tessa'&&low&&ready&&has('Skill'))return {cmd:['Skill','Mend']};
 if(s.kind==='quell'&&quell?.hp>0){
  if(quell.act==='hook'){
   if(s.id==='rowan'&&ready&&has('Skill'))return {cmd:['Skill','Cover']};
   if(has('Signal Brine'))return {cmd:['Signal Brine']};
  }
  if(quell.act==='whistle'&&s.id==='ilyan'&&ready&&has('Skill'))return {cmd:['Skill','Gust'],target:quell.i};
  if(crane&&!crane.hidden&&crane.hp>0&&!s.craneBroken&&s.id==='mara'&&ready&&has('Skill'))return {cmd:['Skill',null],target:crane.i};
  if(quell.act==='sweep'&&s.id!=='rowan')return s.id==='tessa'?{cmd:['Skill','Prepare']}:{cmd:['Guard']};
  const cutter=s.foes.find(f=>f.k==='cutter'&&f.hp>0&&!f.hidden);
  return {cmd:['Attack'],target:(cutter||quell).i};
 }
 if(s.kind==='gulls'&&has('Sweep'))return {cmd:['Sweep']};
 if(s.kind==='eel'&&alive[0]?.submerged)return {cmd:['Guard']};
 if(s.kind==='crabs'){
  const shelled=alive.find(f=>f.shell);
  if(s.id==='mara'&&ready&&shelled&&has('Skill'))return {cmd:['Skill',null],target:shelled.i};
  const open=alive.filter(f=>!f.shell);if(open.length)return {cmd:['Attack'],target:open[0].i};
 }
 const damaging=['mara','ilyan','pell','wenna','brine'].includes(s.id);
 if(damaging&&ready&&has('Skill'))return {cmd:['Skill',null],target:lowest()};
 return {cmd:['Attack'],target:lowest()};
}

const click=async(page,text)=>{const b=page.locator('#panel .actions button',{hasText:text}).first();await b.click({timeout:4000});await page.waitForTimeout(220)};
// Plays the current hero's turn. Real clicks, so a button hidden under another one fails the test.
async function playTurn(page,s){
 const pick=choose(s);
 for(const t of pick.cmd){
  if(t===null){const opts=(await snap(page)).buttons.filter(b=>b!=='Back'&&!b.endsWith('#'));await click(page,opts[0].replace(/ ⟳\d+$/,''))}
  else await click(page,t);
 }
 let n=await snap(page);
 if(n.step==='target'){
  for(let k=0;k<6&&pick.target!=null&&n.sel!==pick.target;k++){
   const next=n.buttons.find(b=>/▶/.test(b)&&b!=='Confirm');if(!next)break;
   await click(page,next);n=await snap(page);
  }
  await click(page,'Confirm');
 }
 return pick.cmd.filter(Boolean).join(' › ')+(pick.target!=null?' → foe '+pick.target:'');
}

// Wait until it's a hero's turn again, or the fight is over.
async function settle(page,maxMs=20000){
 const t0=Date.now();
 while(Date.now()-t0<maxMs){
  const s=await snap(page);
  if(s.mode!=='encounter')return s;
  if(!s.busy&&s.step==='cmd'&&s.buttons.length)return s;
  if(!s.busy&&s.buttons.length===1&&!s.step)await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
 }
 return snap(page);
}

// Anything on the battle screen that overlaps or is cut off. Boxes include the sprites' transparent margins,
// so two heroes count as crowded only when their boxes overlap by 40% or more of the smaller one.
const layoutProblems=page=>page.evaluate(()=>{
 const out=[],view=document.getElementById('view').getBoundingClientRect(),R=e=>e.getBoundingClientRect();
 const inter=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 const area=a=>a.width*a.height,hit=(a,b,pad=0)=>a.left<b.right-pad&&a.right>b.left+pad&&a.top<b.bottom-pad&&a.bottom>b.top+pad;
 const heroes=[...document.querySelectorAll('#view img.unit')].filter(e=>/^unit-\d$/.test(e.id)&&e.offsetParent);
 const foes=[...document.querySelectorAll('#view img.unit')].filter(e=>!/^unit-\d$/.test(e.id)&&e.offsetParent&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');
 for(let i=0;i<heroes.length;i++)for(let j=i+1;j<heroes.length;j++){
  const a=R(heroes[i]),b=R(heroes[j]),share=inter(a,b)/Math.min(area(a),area(b));
  if(share>=.4)out.push(`heroes ${heroes[i].id} and ${heroes[j].id} overlap ${Math.round(share*100)}%`);
 }
 for(const e of [...heroes,...foes]){const r=R(e);
  if(r.left<view.left-r.width*.15||r.right>view.right+r.width*.15)out.push(`${e.id} is off the side of the screen`)}
 // Heroes' feet stay above the party cards and the bench chip.
 const cards=[...document.querySelectorAll('#stats>span')].filter(e=>e.offsetParent).map(R);
 for(const e of heroes){const r=R(e);for(const k of cards)if(r.right>k.left+8&&r.left<k.right-8&&r.bottom>k.top+6)out.push(`${e.id}'s feet are under a party card or the bench chip (${Math.round(r.bottom-k.top)}px)`)}
 // Intent labels never cover a foe's health plate or another label.
 const plates=[...document.querySelectorAll('.enemy-plate')].map(R),labels=[...document.querySelectorAll('#view .intent')].filter(e=>e.offsetParent).map(e=>[e.textContent,R(e)]);
 for(const [t,l] of labels){for(const p of plates)if(hit(l,p,1))out.push(`label "${t}" covers a health plate`)}
 for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++)if(hit(labels[i][1],labels[j][1],1))out.push(`labels "${labels[i][0]}" and "${labels[j][0]}" overlap`);
 // Command buttons: each label fits its button, and no two buttons overlap.
 const buttons=[...document.querySelectorAll('#panel .actions button')].filter(b=>b.offsetParent);
 for(const b of buttons)if(b.scrollWidth>b.clientWidth+1)out.push(`button "${b.textContent}" is too narrow for its label`);
 for(let i=0;i<buttons.length;i++)for(let j=i+1;j<buttons.length;j++)if(hit(R(buttons[i]),R(buttons[j]),1))out.push(`buttons "${buttons[i].textContent}" and "${buttons[j].textContent}" overlap`);
 // Party cards show their numbers in full.
 for(const e of [...document.querySelectorAll('#stats>span')].filter(e=>e.offsetParent&&e.querySelector('.hud-face')))
  if(e.scrollWidth>e.clientWidth+1)out.push(`${e.querySelector('strong')?.textContent}'s card is cut off`);
 return out;
});

module.exports={FIGHTS,saltSetup,startSalt,snap,choose,playTurn,settle,layoutProblems,click};

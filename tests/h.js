// Shared helpers for playtests.
const {chromium}=require('playwright');
const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
const SHOTS=require('path').join(__dirname,'shots')+'/';require('fs').mkdirSync(SHOTS,{recursive:true});
async function boot(opts={}){
 const browser=await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
 const ctx=await browser.newContext(opts.device||{viewport:{width:1280,height:800}});
 const page=await ctx.newPage();const errors=[];
 page.on('pageerror',e=>errors.push('pageerror: '+e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));
 page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
 if(opts.save!==undefined)await page.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');if(s===null)localStorage.clear();else localStorage.setItem('bronze-horizon-stage1-v1',JSON.stringify(s))}},opts.save);
 await page.goto(URL);await page.waitForFunction(()=>window.mode==='title'||document.querySelector('#panel button'),null,{timeout:15000});
 await page.waitForTimeout(400);
 return {browser,ctx,page,errors};
}
const S=page=>page.evaluate(()=>({mode,scene:state.scene,area:field?.area,x:field?.x,y:field?.y,xp:state.xp,v:state.v,panel:document.querySelector('#panel h2')?.textContent+' | '+document.querySelector('#panel p')?.textContent}));
async function btn(page,text){const b=page.locator('#panel button',{hasText:text}).first();await b.click();await page.waitForTimeout(250)}
// Advance dialogue until the mode leaves 'dialog' (or max steps).
async function talk(page,max=30){for(let i=0;i<max;i++){const m=await page.evaluate(()=>mode);
  // The victory card waits for Continue; dialogue after a fight follows it.
  if(m==='victory'){const c=page.locator('#panel.victory-card button',{hasText:'Continue'});if(await c.count()){await c.first().click();await page.waitForTimeout(300)}else await page.waitForTimeout(200);continue}
  if(m!=='dialog')return;const adv=page.locator('#panel button.dialog-advance'),all=page.locator('#panel .actions button');
  // A button can go while it's being clicked (a scene that ends after an animation): try again on the next turn.
  const tap=b=>b.click({timeout:3000}).catch(()=>{});
  if(await adv.count())await tap(adv.first());else if(await all.count()===1)await tap(all.first());else return;await page.waitForTimeout(120)}}
// Walk with keys towards (x,y) in the current area; stops at spot/engage/area change.
async function walkTo(page,x,y=null,maxMs=15000){
 const t0=Date.now();let area0=null;
 while(Date.now()-t0<maxMs){
  const s=await page.evaluate(()=>mode==='field'?{x:field.x,y:field.y,area:field.area}:null);
  area0??=s?.area;
  if(!s||s.area!==area0){await page.keyboard.up('ArrowLeft');await page.keyboard.up('ArrowRight');await page.keyboard.up('ArrowUp');await page.keyboard.up('ArrowDown');return 'left-field'}
  const dx=x-s.x,dy=y==null?0:y-s.y;
  const kx=Math.abs(dx)>0.8?(dx>0?'ArrowRight':'ArrowLeft'):null,ky=Math.abs(dy)>0.8?(dy>0?'ArrowDown':'ArrowUp'):null;
  for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])if(k!==kx&&k!==ky)await page.keyboard.up(k);
  if(!kx&&!ky)return 'arrived';
  if(kx)await page.keyboard.down(kx);if(ky)await page.keyboard.down(ky);
  await page.waitForTimeout(60);
 }
 for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])await page.keyboard.up(k);
 return 'timeout';
}
async function act(page){await page.keyboard.press('e');await page.waitForTimeout(250)}
async function shot(page,name){await page.screenshot({path:SHOTS+name+'.png'})}
module.exports={boot,S,btn,talk,walkTo,act,shot,SHOTS};
// Plays a Vale battle with a simple sensible policy. Returns a log of rounds.
async function fight(page,{policy='smart',maxSteps=400,log=[]}={}){
 for(let i=0;i<maxSteps;i++){
  const c=await page.evaluate(()=>{if(!combat?.vale||mode!=='encounter')return {mode};const H=combat.heroes[combat.actor];return {mode,busy,step:combat.step,round:combat.round,kind:combat.kind,actor:H?.id,sp:combat.cd[combat.actor]?0:1,heroes:combat.heroes.map(h=>h.hp),foes:combat.foes.map(f=>({hp:f.hp,act:f.plan?.act,t:f.plan?.t,tell:f.plan?.tell,shell:f.shell,exposed:f.exposed})),wheel:combat.wheel,horse:combat.horse,buttons:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}});
  if(c.mode!=='encounter'){return c.mode}
  if(c.busy||!c.buttons.length){await page.keyboard.press('Enter');await page.waitForTimeout(150);continue}
  const alive=c.foes.map((f,i)=>({...f,i})).filter(f=>f.hp>0);
  const has=t=>c.buttons.some(b=>b.includes(t));
  let choice='Attack',target=null;
  // Tapping a foe chooses it; Confirm attacks (a second tap no longer does).
  if(c.step==='target'){await btn(page,'Confirm');continue}
  if(policy==='naive'){}
  else if(policy==='smart'){
   if(c.kind==='wolf'&&alive[0].act==='pounce'&&has('Kick'))choice='Kick';
   else if(c.actor==='rowan'&&c.sp>0&&alive.some(f=>['charge','pounce','lunge'].includes(f.act)&&f.t===1)&&c.heroes[1]>0)choice='Cover';
   else if(c.actor==='mara'&&c.sp>0&&(alive.some(f=>f.exposed||f.shell)||c.kind==='hounds'||c.kind==='wolf'&&alive[0].exposed))choice='Hammerfall';
   else if(c.sp===0&&!alive.some(f=>f.exposed)&&c.kind!=='hounds')choice='Guard'; // with a skill recharging; vs hounds, keep knocking them off the horse
   if(c.kind==='hounds'){const horse=alive.find(f=>f.act==='horse'),lunge=alive.find(f=>f.act==='lunge');target=c.actor==='mara'?(horse||lunge||alive[0]).i:(lunge||alive[0]).i}
  }
  log.push(`R${c.round} ${c.actor}: ${choice}${target!=null?' →'+target:''} | foes ${alive.map(f=>f.i+':'+f.hp+':'+f.tell).join(',')} heroes ${c.heroes}`);
  if(choice==='Cover'){await btn(page,'Skill');await btn(page,'Cover')}
  else if(choice==='Hammerfall'){await btn(page,'Skill');await btn(page,'Hammerfall')}
  else await btn(page,choice);
  const st=await page.evaluate(()=>combat?.step);
  if(st==='target'){
   if(target!=null){const sel=await page.evaluate(()=>combat.sel);if(sel!==target){await page.click('#unit-f'+target,{force:true});await page.waitForTimeout(150)}await btn(page,'Confirm')}
   else await btn(page,'Confirm');
   await page.waitForTimeout(150);
  }
 }
 return 'maxSteps';
}
module.exports.fight=fight;

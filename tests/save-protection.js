// Unreadable saves are kept, never overwritten. Usage: node tests/save-protection.js
// - A good save loads with no warning; a fresh device starts with no warning.
// - Broken JSON, or a save of the wrong shape, stays as it was: the title warns and progress goes to the recovery slot.
const {chromium,devices}=require('playwright');const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
const KEY='bronze-horizon-stage1-v1',REC=KEY+'-recovery';
const GOOD=JSON.stringify({scene:'village',joined:true,v:{intro:1,milljaw:1},position:{area:'village',x:40,y:80},xp:200,skills:{rowan:['Brace']},xpGot:[],party:['rowan','mara']});
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const open=async seed=>{const ctx=await b.newContext({...devices['iPhone 13 landscape']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(s=>{if(!sessionStorage.getItem('s')){sessionStorage.setItem('s',1);localStorage.clear();for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)}},seed);
  await p.goto(URL);await p.waitForTimeout(1200);
  const read=()=>p.evaluate(([k,r])=>({warn:document.querySelector('.save-warning')?.textContent||'',main:localStorage.getItem(k),rec:localStorage.getItem(r)}),[KEY,REC]);
  return {ctx,p,errs,read}};
 let t=await open({[KEY]:GOOD});let s=await t.read();
 check(!s.warn&&s.rec===null,'a good save loads with no warning');check(!t.errs.length,'no errors '+t.errs);await t.ctx.close();
 t=await open({});s=await t.read();check(!s.warn,'a fresh device starts with no warning');await t.ctx.close();
 for(const [name,raw] of [['broken JSON','{"scene":"village","joined":tr'],['xp is text',JSON.stringify({scene:'village',xp:'lots'})],['skills not lists',JSON.stringify({scene:'village',skills:{rowan:'Brace'}})]]){
  t=await open({[KEY]:raw});s=await t.read();
  check(/unreadable/i.test(s.warn),name+': the title warns ('+s.warn+')');
  await t.p.locator('#panel button',{hasText:/Begin|Continue/}).first().click();await t.p.waitForTimeout(1200);await t.p.evaluate(()=>save());
  s=await t.read();check(s.main===raw,name+': the original is left exactly as it was');
  check(!!s.rec&&JSON.parse(s.rec).scene,name+': progress goes to the recovery slot');check(!t.errs.length,name+': no errors '+t.errs);await t.ctx.close()}
 await b.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

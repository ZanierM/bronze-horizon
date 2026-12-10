// Plays every Saltmere battle with no cheats on a landscape iPhone, clicking the real buttons and following the
// in-game tips (see choose() in salt.js). Every fight should be won. Quell is played twice: with Pell on the
// bench (after "grain first") and with Wenna (after "family first").
// Usage: node tests/saltmere-unaided.js [device]   device: ip13L (default), ip13, desk
const {boot}=require('./h.js');const {devices}=require('playwright');
const {FIGHTS,saltSetup,startSalt,playTurn,settle}=require('./salt.js');
const DEV={desk:{viewport:{width:1280,height:800}},ip13L:devices['iPhone 13 landscape'],ip13:devices['iPhone 13']};
const dn=process.argv[2]||'ip13L';
(async()=>{const fails=[],allErr=[];
 for(const [kind,opts] of [...FIGHTS.map(k=>[k,{}]),['quell',{recruit:'wenna'}]]){
  const {browser,page,errors}=await boot({save:null,device:DEV[dn]});
  const name=kind+(opts.recruit?'+'+opts.recruit:'');
  await saltSetup(page,{kind,...opts});await startSalt(page,kind);
  const used={};let s,turns=0,minHp=1,round=1;
  for(;turns<200;turns++){
   s=await settle(page);if(s.mode!=='encounter')break;round=s.round;
   minHp=Math.min(minHp,...s.heroes.filter(h=>h.hp>0).map(h=>h.hp/h.max));
   const what=await playTurn(page,s);const key=s.id+': '+what.replace(/ → foe \d/,'');used[key]=(used[key]||0)+1;
  }
  const end=await page.evaluate(()=>({mode,buttons:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}));
  const won=!end.buttons.some(b=>/Retry/.test(b))&&end.mode!=='encounter';
  console.log(name.padEnd(12),won?'won ':'LOST',`in ${round} rounds, lowest hero ${Math.round(minHp*100)}%`,'·',Object.entries(used).map(([k,v])=>k+'×'+v).join(', '));
  if(!won)fails.push(`${name}: ${end.mode==='encounter'?'unfinished after '+turns+' turns':'lost'}`);
  allErr.push(...errors);await browser.close();
 }
 for(const f of fails)console.log('FAIL',f);
 console.log('errors',allErr);
 process.exit(fails.length||allErr.length?1:0);
})();

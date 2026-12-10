// Act I battle layout: every Saltmere fight on desktop and phones, checked for crowding and overlaps.
// For each fight it checks the first turn, the Skill menu and the target screen; for Quell it also plays on to
// the hook turn, when the five-button command bar appears. Usage: node tests/saltmere-layout.js [device,...]
const {boot,SHOTS}=require('./h.js');const {devices}=require('playwright');
const {FIGHTS,saltSetup,startSalt,snap,playTurn,settle,layoutProblems,click}=require('./salt.js');
const DEV={desk:{viewport:{width:1280,height:800}},ip13L:devices['iPhone 13 landscape'],ip13:devices['iPhone 13'],seL:devices['iPhone SE landscape']};
const want=(process.argv[2]||'desk,ip13L,ip13,seL').split(',');
(async()=>{const fails=[],allErr=[];
 for(const dn of want){
  // The last run gives Quell a full bench (Pell and Brine), the most crowded Act I battle screen.
  for(const [kind,opts] of [...FIGHTS.map(k=>[k,{}]),['quell',{brine:true}]]){
   const {browser,page,errors}=await boot({save:null,device:{...DEV[dn],deviceScaleFactor:1}});
   const name=kind+(opts.brine?'+bench2':'');
   const check=async when=>{await page.waitForTimeout(350);const p=await layoutProblems(page);for(const x of p)fails.push(`${dn} ${name} (${when}): ${x}`);
    await page.screenshot({path:SHOTS+`salt-layout_${dn}_${name}_${when.replace(/\W+/g,'-')}.png`});return p.length};
   await saltSetup(page,{kind,...opts});await startSalt(page,kind,opts.brine);
   let n=await check('first turn');
   const s=await snap(page);
   if(s.buttons.includes('Skill')){await click(page,'Skill');n+=await check('skill menu');await click(page,'Back')}
   await click(page,'Attack');if((await snap(page)).step==='target'){n+=await check('choosing a target');await click(page,'Back')}
   if(kind==='quell'){
    let hook=false;
    for(let i=0;i<40&&!hook;i++){const t=await settle(page);if(t.mode!=='encounter')break;
     if(t.foes.find(f=>f.k==='quell')?.act==='hook'&&t.buttons.includes('Signal Brine')){hook=true;n+=await check('hook turn');break}
     await playTurn(page,t)}
    if(!hook)fails.push(`${dn} ${name}: never reached a hook turn with the Signal Brine button`);
   }
   console.log(dn.padEnd(5),name.padEnd(14),n?n+' problem(s)':'ok');
   allErr.push(...errors);await browser.close();
  }
 }
 for(const f of fails)console.log('FAIL',f);
 console.log('errors',allErr);
 process.exit(fails.length||allErr.length?1:0);
})();

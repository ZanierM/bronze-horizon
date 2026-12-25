// Guidance for new players. Usage: node tests/guidance.js
// - People with something new to say wear a speech marker; it goes once you've talked to them.
// - On touch screens a tap near a person (not only on them) starts the conversation.
// - The first time a fight has a bench, a tip explains Tag and the bell; on a landscape phone the folded intent line
//   says Tip, and tapping it shows the tip. Situational commands (Sweep, Tag) glow until used.
// - Damage numbers carry a word for strong, weak, halved or broken hits.
// - The title shows the next step under the place name.
const {boot,talk}=require('./h.js');const {devices}=require('playwright');
const {saltSetup,startSalt,click,layoutProblems}=require('./salt.js');
(async()=>{const fail=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail.push(msg)};
 const {browser,page,errors}=await boot({save:null,device:devices['iPhone 13 landscape']});
 const marks=()=>page.evaluate(()=>[...document.querySelectorAll('.talk-mark')].map(m=>m.parentElement.id).sort().join(','));
 await page.locator('#panel button').first().click();await page.waitForTimeout(1200);await talk(page,10);await page.waitForTimeout(500);
 check(await marks()==='n-ada,n-bram,n-oren','Ada, Bram and Oren have talk markers: '+await marks());
 const b=await page.evaluate(()=>{const r=document.getElementById('n-bram').getBoundingClientRect();return {x:r.left+r.width/2+20,y:r.top+r.height*.5}});
 await page.mouse.click(b.x,b.y);await page.waitForTimeout(2500);
 check(await page.evaluate(()=>mode==='dialog'&&document.querySelector('#panel h2')?.textContent==='Bram'),'a tap 20px beside Bram talks to him');
 await talk(page,10);const nb=page.locator('#panel .actions button',{hasText:'Not this time'});if(await nb.count())await nb.click();await talk(page,10);
 check(!(await marks()).includes('n-bram'),'Bram’s marker goes after talking: '+await marks());

 await saltSetup(page,{kind:'gulls',brine:true});await page.evaluate(()=>{state.saltmere.recruit='pell';state.usedCmds=[];state.tips=[]});await startSalt(page,'gulls');
 // On a landscape phone the intent line carries a Tip cue instead of opening over the heroes; tapping it shows the tip
 // in the box over the heroes.
 check(await page.evaluate(()=>!!document.querySelector('.turn-intent .intent-tip-cue')?.offsetParent),'the intent line shows a Tip cue on a landscape phone');
 check((await layoutProblems(page)).length===0,'the folded tip leaves the layout clean');
 await page.locator('.turn-intent summary').click();await page.waitForTimeout(300);
 check(await page.evaluate(()=>[...document.querySelectorAll('#panel .tip,.intent-pop .tip')].some(t=>/bench/i.test(t.textContent)&&t.getBoundingClientRect().height>0)),'tapping it shows the bench tip');
 check((await layoutProblems(page)).length===0,'the opened tip leaves the layout clean');
 await page.locator('.turn-intent summary').click();await page.waitForTimeout(200);
 const glow=await page.evaluate(()=>[...document.querySelectorAll('#panel .actions button.new-cmd')].map(b=>b.textContent).join(','));
 check(glow==='Sweep,Tag','Sweep and Tag glow before first use: '+glow);
 await click(page,'Sweep');
 for(let i=0;i<60&&await page.evaluate(()=>busy||!document.querySelectorAll('#panel .actions button').length);i++)await page.waitForTimeout(150);
 const glow2=await page.evaluate(()=>[...document.querySelectorAll('#panel .actions button.new-cmd')].map(b=>b.textContent).join(','));
 check(!glow2.includes('Sweep')&&glow2.includes('Tag'),'after using Sweep only Tag still glows: '+glow2);

 await page.evaluate(()=>{state.xp=480;state.party=['rowan','mara','tessa'];startRoadNow('harrow',false,false)});await page.waitForTimeout(1200);
 // His wall goes up in round 2: raise it now. He stands alone, so Attack strikes at once (no Confirm step).
 await page.evaluate(()=>{combat.foes[0].shell=true});
 await click(page,'Attack');if(await page.evaluate(()=>combat?.step==='target'))await click(page,'Confirm');let tag='';
 for(let i=0;i<40&&!tag;i++){await page.waitForTimeout(50);tag=await page.evaluate(()=>document.querySelector('.damage small')?.textContent||'')}
 check(/halved/i.test(tag),'a hit on Harrow’s shield wall says halved: '+tag);

 await page.reload();await page.waitForTimeout(1500);
 const next=await page.evaluate(()=>document.querySelector('#panel .opening-next')?.textContent||'');
 check(next.length>10,'the title shows the next step: '+next);
 console.log('errors',errors);await browser.close();process.exit(fail.length||errors.length?1:0);
})();

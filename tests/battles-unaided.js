// Plays the road and gate battles with no cheats, using a policy that follows the in-game tips.
const {boot}=require('./h.js');
(async()=>{const allErr=[];
 const runs=[['warden','startEncounterNow(false,true)'],['sentinel','startEncounterNow(true,false)'],['roadwolf','startRoadNow("wolf",false,false)'],['harrow','state.party=["rowan","mara","tessa"];startRoadNow("harrow",false,false)'],['harrow-ilyan','state.party=["rowan","mara","ilyan"];startRoadNow("harrow",false,false)'],['mastery','state.party=["rowan","mara","tessa"];startRoadNow("wolf",false,true)']];
 for(const [name,start] of runs){const {browser,page,errors}=await boot({save:null});
  await page.evaluate(()=>{state.xp=480;state.party=['rowan','mara','ilyan'];save()});
  await page.evaluate(s=>{eval(s)},start);await page.waitForTimeout(500);const log=[];let bonus=0;
  for(let i=0;i<300;i++){
   const s=await page.evaluate(()=>({mode,busy,road:!!combat.road,round:combat.round,a:combat.actor,hero:combat.party[combat.actor],cd:combat.cd[combat.actor],hp:combat.heroes.map(h=>h.hp),enemy:combat.foes[0].hp,plan:(p=>p&&{windup:p.windup,bleed:p.bleed,t:p.targets||[p.t]})(combat.foes[0].plan),shield:combat.foes[0].shell,bonus:combat.bonus,b:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent+(b.disabled?'#':''))}));
   if(s.mode!=='encounter'){log.push('END '+s.mode+' r'+s.round+' hp '+s.hp+' foe '+s.enemy);break}
   if(s.busy||!s.b.length){await page.keyboard.press('Enter');await page.waitForTimeout(120);continue}
   if(s.b.includes('Confirm')){await page.locator('#panel .actions button',{hasText:'Confirm'}).first().click();await page.waitForTimeout(150);continue}
   if(s.bonus===s.a&&!log.at(-1)?.startsWith('B'))bonus++;
   const odd=s.round%2,ready=!s.cd;let cmd='Attack',sk=null;
   if(!s.road){if((s.hero==='mara'||s.hero==='ilyan')&&odd&&ready)sk=s.hero==='mara'?'Hammerfall':'Gust';else if(!odd&&s.cd&&s.hero!=='rowan')cmd='Guard'}
   else{const p=s.plan,rp=(s.round-1)%3;
    if(s.hero==='tessa'){const low=s.hp.some((h,i)=>h>0&&h<30);if(low&&ready&&s.b.some(x=>x.startsWith('Skill')))sk='Mend';else if(p.bleed||p.windup)sk='Prepare'}
    else if(s.hero==='mara'&&s.shield&&ready)sk='Hammerfall';
    else if(s.hero==='ilyan'&&p.windup&&ready)sk='Gust';
    else if(s.hero==='rowan'&&ready&&p.t.length===1&&s.party!==0&&p.t[0]!==s.a)sk='Cover';}
   if(sk&&s.b.some(x=>x.startsWith('Skill')&&!x.endsWith('#'))){await page.locator('#panel .actions button',{hasText:'Skill'}).first().click();await page.waitForTimeout(150);const bs=await page.evaluate(()=>[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent+(b.disabled?'#':'')));const pick=bs.find(x=>!x.endsWith('#')&&x!=='Back'&&(sk==='Prepare'?x==='Prepare':x!=='Prepare'))||'Back';await page.locator('#panel .actions button',{hasText:pick}).first().click();cmd=pick}
   else await page.locator('#panel .actions button',{hasText:cmd}).first().click();
   await page.waitForTimeout(150);
  }
  console.log(name.padEnd(13),log.at(-1)||'unfinished','· bonus turns',bonus);allErr.push(...errors);await browser.close();
 }
 console.log('errors',allErr)})();

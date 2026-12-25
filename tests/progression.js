// Levels, skill trees and the victory card. Usage: node tests/progression.js
// - Party levels 1–8 at 0 / 100 / 260 / 520 / 760 / 1150 / 1600 / 2150 XP. XP alone never passes 8: levels 9–12 are one
//   each from Act II's big wins. Health stops growing at level 3.
// - Every hero has six skills and learns one at each even level, five in all; tiers open at levels 2, 4 and 6 and need
//   the tier before. (tests/skills-gear.js checks what each skill does.)
// - Skills can be learned from the Menu's Skills screen.
// - A save from before update 36 keeps its level and the skills that still exist, gets its marks back and is told once.
// - Winning shows the victory card with the XP earned and the level bar, and waits for Continue.
// - Saves that won fights before they paid XP get that XP once.
const {boot}=require('./h.js');const {devices}=require('playwright');
(async()=>{const fail=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail.push(msg)};
 const {browser,page,errors}=await boot({save:null,device:devices['iPhone 13 landscape']});
 const ev=f=>page.evaluate(f);

 const levels=await ev(()=>[0,99,100,259,260,519,520,759,760,1149,1150,1599,1600,2149,2150,2324,2325,2849,2850,5000].map(x=>{state.xp=x;return level()}));
 check(JSON.stringify(levels)==='[1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,8,8,8,8]','levels by XP: '+levels.join(','));
 const wins=await ev(()=>{const got=state.xpGot;state.xpGot=[];state.xp=1700;const out=[level()];for(const [id] of MILESTONES){state.xpGot.push(id);out.push(level()+' '+nextLevel())}state.xpGot=got;return out});
 check(wins.join('|')==='7|9 Next: beat Surveyor Ansel|10 Next: stop the haulage winch|11 Next: answer every name in Glasswind|12 Highest level','levels 9–12 come from the big wins: '+wins.join(' | '));

 await ev(()=>{Object.assign(state,{joined:true,complete:true,mage:true,tessa:true,ch2:true,ch3:true,xp:260,party:['rowan','mara','tessa']});for(const h in state.skills)state.skills[h]=[]});
 const hp3=await ev(()=>{startEncounterNow(true,false);return combat.heroes.map(h=>h.max)});
 const hp6=await ev(()=>{state.xp=1150;startEncounterNow(true,false);return combat.heroes.map(h=>h.max)});
 check(JSON.stringify(hp3)===JSON.stringify(hp6),'health at level 6 is the same as at level 3: '+hp6.join(','));

 const slots=await ev(()=>Object.keys(TREE).map(id=>[treeSize(id),...[1,2,4,6,8,10,12].map(L=>{state.xp=0;state.v.level=L;const n=points(id);delete state.v.level;return n})]));
 check(slots.length===7&&slots.every(r=>r.join()==='6,0,1,2,3,4,5,5'),'all seven heroes have six skills and learn five, one at each even level: '+JSON.stringify(slots[0]));
 const gate=await ev(()=>{const T=TREE.ilyan,p=T.paths[0];state.skills.ilyan=[];const at=(L,had)=>{state.v.level=L;state.skills.ilyan=had;const r=nodeState('ilyan',1,p.tiers[1],p);delete state.v.level;state.skills.ilyan=[];return r[0]==='open'?'open':r[1]};state.xp=0;return [at(4,[]),at(4,['Cutting Wind']),at(3,['Cutting Wind'])]});
 check(/Learn Cutting Wind first/.test(gate[0])&&gate[1]==='open'&&/level 4/.test(gate[2]),'Tempest needs Cutting Wind and party level 4: '+gate.join(' / '));

 // Learn a skill from the Menu.
 await ev(()=>{state.xp=520;state.skills.ilyan=[];openField('village',40);updateSkillBadge()});await page.waitForTimeout(1200);
 await page.click('#skills-toggle');await page.locator('#panel .actions button',{hasText:'Skills'}).first().click();await page.waitForTimeout(300);
 await page.locator('.skills nav button',{hasText:'Ilyan'}).click();await page.locator('.skills .sk-node',{hasText:'Quick Breath'}).click();await page.locator('.skills .sk-learn').click();
 check(await ev(()=>state.skills.ilyan.includes('Quick Breath')),'Quick Breath learned from the Menu');
 await page.locator('.skills .sk-close').click();await page.waitForTimeout(300);await page.locator('#panel .actions button',{hasText:'Close'}).first().click();

 // The victory card after the road wolf: +40 XP, the level bar, and it waits for Continue.
 await ev(()=>{state.xp=700;state.xpGot=state.xpGot.filter(x=>x!=='roadwolf');startRoadNow('wolf',false,false)});await page.waitForTimeout(1200);
 await ev(()=>{combat.foes[0].hp=1;battleStats(combat)});
 for(let i=0;i<40;i++){const m=await ev(()=>({mode,busy,b:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}));if(m.mode!=='encounter')break;if(m.busy||!m.b.length){await page.waitForTimeout(200);continue}
  await page.locator('#panel .actions button',{hasText:m.b.includes('Confirm')?'Confirm':'Attack'}).first().click();await page.waitForTimeout(200)}
 await page.waitForFunction(()=>mode==='victory'&&document.querySelector('#panel.victory-card button'),null,{timeout:15000});
 const card=await ev(()=>panel.innerText.replace(/\s+/g,' '));
 check(/\+40 XP/.test(card)&&/Level 4/i.test(card)&&/740 \/ 760 XP/.test(card),'victory card: '+card);
 await page.waitForTimeout(2500);check(await ev(()=>mode==='victory'),'the card waits for Continue');
 await page.locator('#panel button',{hasText:'Continue'}).click();await page.waitForTimeout(800);
 check(await ev(()=>mode!=='victory'),'Continue moves on');
 await ev(()=>{state.xp=700;startRoadNow('wolf',false,false)});await page.waitForTimeout(1000);
 await ev(()=>{combat.foes[0].hp=1;battleStats(combat)});
 for(let i=0;i<40;i++){const m=await ev(()=>({mode,busy,b:[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent)}));if(m.mode!=='encounter')break;if(m.busy||!m.b.length){await page.waitForTimeout(200);continue}
  await page.locator('#panel .actions button',{hasText:m.b.includes('Confirm')?'Confirm':'Attack'}).first().click();await page.waitForTimeout(200)}
 await page.waitForFunction(()=>mode==='victory'&&document.querySelector('#panel.victory-card'),null,{timeout:15000});
 check(!/XP ·|\+\d+ XP/.test(await ev(()=>panel.innerText)),'a rematch pays no XP again');

 // An older save that won the Sentinel and Harrow before they paid XP.
 const old=await ev(()=>{state={...fresh(),joined:true,complete:true,mage:true,warden:true,bossWon:true,ch3:true,wolfDown:true,harrowWon:true,xp:470,xpGot:['milljaw'],v:{migrated:1}};migrateSave();const a=state.xp;migrateSave();return [a,state.xp]});
 check(old[0]===470+40+100+40+120&&old[1]===old[0],'old saves get XP for fights they already won, once: '+old.join(' → '));

 // Saves from before update 36, when there were mastery paths, a forge, crafting and levels to 12 by XP.
 const trim=await ev(()=>{
  const got=Array.from({length:60},(_,i)=>'x'+i),skills={rowan:['Riposte','Iron Will','Rebuke','Brace','Second Wind','Bulwark','Shield of the Road'],mara:['Forge Weight']};
  state={...fresh(),joined:true,mage:true,tessa:true,xp:2700,xpGot:got,v:{migrated:1},skills,mastery:{rowan:{0:1,1:0}},barter:[2,1,0],smithed:1,kit:{rowan:{stock:{0:2,16:1,6:1},worn:{0:0,1:16,2:6}},mara:{stock:{25:2},worn:{0:25}}}};
  migrateSave();const once={level:level(),rowan:state.skills.rowan,mara:state.skills.mara,free:points('mara'),marks:Outfitter.balance(),note:state.v.trimNote,worn:[0,1,2].map(s=>Outfitter.worn('rowan',s))};
  delete state.v.trimNote;migrateSave();once.again=state.v.trimNote;
  // Poorer than the new prices: the purse is topped up to zero, never below.
  state={...fresh(),joined:true,xp:300,xpGot:['a'],v:{migrated:1},kit:{rowan:{stock:{4:1,0:1},worn:{1:4,0:0}}}};migrateSave();once.poor=Outfitter.balance();
  state=fresh();migrateSave();once.fresh=state.v.trimNote;return once});
 check(trim.level===11&&trim.rowan.join()==='Riposte,Rebuke,Brace,Second Wind,Bulwark'&&!trim.mara.length&&trim.free===5,'an old save keeps its level and the skills that still exist: '+JSON.stringify(trim));
 check(trim.marks===12+120-6-4-14&&trim.worn.join()==='0,-1,6','forged, crafted and retired gear is refunded in full: '+trim.marks+' marks');
 check(trim.note===1&&!trim.again&&!trim.fresh&&trim.poor===0,'it is told once, a new game never is, and nobody ends up in debt');
 await ev(()=>{state={...fresh(),joined:true,xp:600,mastery:{rowan:{0:1}},v:{migrated:1,intro:1}};migrateSave();openField('village',40)});
 await page.waitForSelector('dialog.restart[open]',{timeout:15000});
 check(/simpler now/.test(await page.locator('dialog.restart').innerText()),'the notice shows in the field');
 await page.locator('dialog.restart button',{hasText:'Choose skills'}).click();await page.waitForSelector('.skills .sk-node',{timeout:5000});
 check(true,'and opens Skills');

 console.log('errors',errors);await browser.close();process.exit(fail.length||errors.length?1:0);
})();

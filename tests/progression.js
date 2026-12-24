// Levels, skill trees and the victory card. Usage: node tests/progression.js
// - Party levels 1–12 at 0 / 100 / 260 / 520 / 760 / 1150 / 1600 / 2150 / 2325 … 2850 XP (12 is the cap since Mastery);
//   health stops growing at level 3.
// - Every hero has a tree and can learn all but one node; second tiers need party level 5 and the tier before.
// - Learned skills change battles (Gust's damage), and can be learned from the Menu's Skills screen.
// - Winning shows the victory card with the XP earned and the level bar, and waits for Continue.
// - Saves that won fights before they paid XP get that XP once.
const {boot}=require('./h.js');const {devices}=require('playwright');
(async()=>{const fail=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail.push(msg)};
 const {browser,page,errors}=await boot({save:null,device:devices['iPhone 13 landscape']});
 const ev=f=>page.evaluate(f);

 const levels=await ev(()=>[0,99,100,259,260,519,520,759,760,1149,1150,1599,1600,2149,2150,2324,2325,2849,2850,5000].map(x=>{state.xp=x;return level()}));
 check(JSON.stringify(levels)==='[1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,11,12,12]','levels by XP: '+levels.join(','));

 await ev(()=>{Object.assign(state,{joined:true,complete:true,mage:true,tessa:true,ch2:true,ch3:true,xp:260,party:['rowan','mara','tessa']});for(const h in state.skills)state.skills[h]=[]});
 const hp3=await ev(()=>{startEncounterNow(true,false);return combat.heroes.map(h=>h.max)});
 const hp6=await ev(()=>{state.xp=1150;startEncounterNow(true,false);return combat.heroes.map(h=>h.max)});
 check(JSON.stringify(hp3)===JSON.stringify(hp6),'health at level 6 is the same as at level 3: '+hp6.join(','));

 const legacy=await ev(()=>{state.xp=2150;migrateSave();return Object.keys(TREE).map(id=>[points(id),TREE[id].paths.filter(p=>p.tiers.at(-1).lv===7).length])});
 check(legacy.length===7&&legacy.every(([p,n])=>n===2&&(p===5||p===7)),'all seven heroes have two capstones and their points on an old save');
 const pts=await ev(()=>({rowan:points('rowan'),ilyan:points('ilyan'),tessa:points('tessa'),sizeR:treeSize('rowan'),sizeI:treeSize('ilyan')}));
 check(pts.rowan===pts.sizeR-1&&pts.ilyan===pts.sizeI-1&&pts.tessa===pts.sizeI-1,'at level 8 each hero can learn all but one node: '+JSON.stringify(pts));
 const gate=await ev(()=>{const T=TREE.ilyan,p=T.paths[0];state.xp=760;const a=nodeState('ilyan',1,p.tiers[1],p)[1];state.skills.ilyan=['Cutting Wind'];const b=nodeState('ilyan',1,p.tiers[1],p)[0];state.xp=520;const c=nodeState('ilyan',1,p.tiers[1],p)[1];state.skills.ilyan=[];return [a,b,c]});
 check(/Learn Cutting Wind first/.test(gate[0])&&gate[1]==='open'&&/level 5/.test(gate[2]),'Tempest needs Cutting Wind and party level 5: '+gate.join(' / '));

 const gust=await ev(()=>{state.xp=760;state.skills.ilyan=[];startEncounterNow(true,false);const c=combat,i=c.heroes.findIndex(h=>h.id==='ilyan'),f=c.foes[0];c.loose=true;const before=heroDamage(c,c.heroes[i],'skill',f).dmg;state.skills.ilyan=['Cutting Wind'];const r=heroDamage(c,c.heroes[i],'skill',f);state.skills.ilyan=[];return [before,r.dmg,r.bonus.join(', ')]});
 check(gust[1]-gust[0]>=5&&/Cutting Wind/.test(gust[2]),'Cutting Wind adds to Gust: '+gust[0]+' → '+gust[1]+' ('+gust[2]+')');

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

 console.log('errors',errors);await browser.close();process.exit(fail.length||errors.length?1:0);
})();

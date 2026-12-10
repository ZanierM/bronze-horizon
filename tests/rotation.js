// Act I battle rotation: four heroes on the field, a bench, tag-ins, the bell and bench step-ins.
// Usage: node tests/rotation.js
const {boot}=require('./h');
(async()=>{
 const {browser,page,errors}=await boot();
 const fail=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail.push(msg)};
 const start=kind=>page.evaluate(k=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,choice:'grain',party:['rowan','mara','tessa'],xp:600,lineup:null});
  state.saltmere={arrived:1,mark2:1,recruit:'pell',brineMet:1,deepWet:1,northDry:1,brine:1};save();startBattle('saltmere',{kind:k})},kind);
 const ready=()=>page.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});
 const press=async t=>{await page.locator('#panel .actions button',{hasText:t}).first().click();await page.waitForTimeout(150)};
 const C=()=>page.evaluate(()=>({field:combat.heroes.map(h=>h.id+':'+h.hp),bench:combat.bench.map(h=>h.id+':'+h.hp),round:combat.round,actor:combat.heroes[combat.actor]?.id,acted:[...(combat.acted||[])]}));
 // Skip messages until a hero's command menu is up again.
 const settle=async()=>{for(let i=0;i<60;i++){if(await page.evaluate(()=>mode!=='encounter'||(!busy&&combat?.step==='cmd')))return;await page.keyboard.press('Enter');await page.waitForTimeout(120)}};

 await start('cutters');await ready();
 let s=await C();
 check(s.field.length===4&&s.bench.length===2,'four on the field and two on the bench: '+s.field+' | '+s.bench);
 check(await page.locator('#panel .actions button',{hasText:'Tag'}).count()===1,'Tag is offered');
 check(await page.evaluate(()=>!document.querySelector('#stats .bench-chip')&&document.querySelectorAll('#stats>span').length===4),'no bench strip over the party cards');

 // Tag Pell in for Rowan: Rowan's turn is spent, Pell arrives in his slot and shields everyone.
 await press('Tag');
 const options=await page.evaluate(()=>[...document.querySelectorAll('#panel .actions button')].map(b=>b.textContent));
 check(options.some(t=>t.startsWith('Pell'))&&options.some(t=>t.startsWith('Brine')),'tag menu lists the bench: '+options.join(' / '));
 check(options.filter(t=>/^(Pell|Brine) \d+\/\d+ · /.test(t)).length===2,'each bench hero shows their HP on the Tag screen');
 check(/bell tolls \(in \d round/.test(await page.locator('#panel').innerText()),'the Tag screen counts down to the bell');
 await press('Pell');await settle();
 s=await C();
 check(s.field[0].startsWith('pell')&&s.bench.some(b=>b.startsWith('rowan')),'Pell took Rowan’s place: '+s.field+' | '+s.bench);
 check(s.acted.includes(0),'the tag used that slot’s turn');
 check(await page.evaluate(()=>combat.heroes.filter(h=>h.hp>0).every(h=>h.cartShield)),'Cart Block shields the field');

 // Tessa's Hand-off heals the hero she replaces.
 await page.evaluate(()=>{const i=combat.heroes.findIndex(h=>h.id!=='tessa'&&!combat.acted.has(combat.heroes.indexOf(h)));combat.actor=i;combat.heroes[i].hp=10;
  const k=combat.bench.findIndex(b=>b.id==='rowan');combat.bench[k]={...combat.bench[k]};
  // put Tessa on the bench in Rowan's place so she can tag in
  const t=combat.heroes.findIndex(h=>h.id==='tessa');[combat.heroes[t],combat.bench[k]]=[combat.bench[k],combat.heroes[t]];combat.party[t]=combat.heroes[t].id;renderBattle()});
 const before=await page.evaluate(()=>combat.heroes[combat.actor].id);
 await press('Tag');await press('Tessa');await settle();
 const healed=await page.evaluate(id=>combat.bench.find(b=>b.id===id)?.hp,before);
 check(healed>10,'Hand-off healed '+before+' on the way out: '+healed+' HP');

 // A fallen fighter is replaced from the bench after the enemy turn.
 await page.evaluate(()=>{combat.heroes[1].hp=0;});
 for(let i=0;i<8&&(await C()).round===s.round;i++){await page.evaluate(()=>{if(mode==='encounter'&&!busy&&combat.step==='cmd')act('guard')});await settle()}
 s=await C();
 check(s.field.every(h=>+h.split(':')[1]>0)||s.bench.every(b=>+b.split(':')[1]<=0),'a bench hero stepped in for the fallen: '+s.field+' | '+s.bench);

 // The bell tolls every fourth round and revives or heals the bench.
 await page.evaluate(()=>{combat.round=4;combat.bench.forEach(b=>b.hp=0)});
 for(let i=0;i<10&&(await C()).round===4;i++){await page.evaluate(()=>{if(mode==='encounter'&&!busy&&combat.step==='cmd')act('guard')});await settle()}
 s=await C();
 check(s.round===5&&s.bench.every(b=>+b.split(':')[1]>0),'the bell got the bench back up: round '+s.round+' '+s.bench);

 // Camp: four fighters, the rest benched.
 await page.evaluate(()=>{combat=null;openField('saltVillage',30)});await page.waitForTimeout(1500);
 await page.evaluate(()=>campMenu());await press('Party');
 check(/Four fighters/.test(await page.evaluate(()=>document.querySelector('#panel h2, #panel strong')?.parentElement?.innerText||'')),'camp asks for four fighters');
 await press('Ilyan');await press('Brine');await press('Done');
 const lineup=await page.evaluate(()=>saltParty().join()+' / '+saltBench().join());
 check(lineup==='rowan,mara,tessa,brine / ilyan,pell','swapping Ilyan for Brine benches Ilyan: '+lineup);

 console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();

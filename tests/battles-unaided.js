// Plays the East Gate and Grain Road battles with no cheats and no gear, tapping the real buttons and answering what
// each enemy shows (player.js). Every one must be won.
const {boot}=require('./h.js');const {press}=require('./player.js');
const runs=[['warden','startEncounterNow(false,true)'],['sentinel','startEncounterNow(true,false)'],['roadwolf','startRoadNow("wolf",false,false)'],['harrow','state.party=["rowan","mara","tessa"];startRoadNow("harrow",false,false)'],['harrow-ilyan','state.party=["rowan","mara","ilyan"];startRoadNow("harrow",false,false)'],['mastery','state.party=["rowan","mara","tessa"];startRoadNow("wolf",false,true)']];
(async()=>{const allErr=[],fails=[];
 for(const [name,start] of runs){
  const {browser,page,errors}=await boot({save:null});
  await page.evaluate(()=>{state.xp=480;state.party=['rowan','mara','ilyan'];save()});
  await page.evaluate(s=>{eval(s)},start);await page.waitForTimeout(500);
  let end=null;
  const read=()=>page.evaluate(()=>({mode,round:combat?.round,hp:combat?.heroes.map(h=>h.hp),foe:combat?.foes.map(f=>f.hp)}));
  for(let i=0;i<900&&await press(page);i++){end=await read();await page.waitForTimeout(100)}
  const now=await read();end=now.foe?now:end;
  const won=now.mode!=='encounter'&&end.foe.every(hp=>hp<=0);if(!won)fails.push(name);
  console.log(name.padEnd(13),won?'won ':'LOST','round '+end.round,'heroes '+end.hp,'foe '+end.foe);allErr.push(...errors);await browser.close();
 }
 for(const f of fails)console.log('FAIL',f);
 console.log('errors',allErr);process.exit(fails.length||allErr.length?1:0)})();

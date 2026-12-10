// The world map and rumours: the Prologue's end shows the road to Saltmere, rumours add places,
// the inn trades news, and the boat's departure maps the crossing. Usage: node tests/world-map.js
const {boot,talk}=require('./h');
(async()=>{
 const {browser,page,errors}=await boot();
 const fail=[];const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail.push(msg)};
 const press=async t=>{await page.locator('#panel .actions button',{hasText:t}).first().click();await page.waitForTimeout(250)};
 const labels=()=>page.evaluate(()=>[...document.querySelectorAll('.world-map .map-place text')].map(t=>t.textContent));

 // End of the Prologue: Continue to Saltmere goes by way of the map.
 await page.evaluate(()=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch2:true,ch3:true,warden:true,harrowWon:true,ended:true,choice:'grain',party:['rowan','mara','tessa'],xp:480,heard:{}});save();chapterThreeEnd()});
 await page.waitForTimeout(1500);await press('Continue to Saltmere');
 let names=await labels();
 check(await page.evaluate(()=>!!document.querySelector('.world-map .map-traveller')),'the map opens with a traveller on the road');
 check(names.includes('Vale of Aster')&&names.includes('The Drowned Station')&&!names.includes('Concord')&&!names.includes('Glasswind Steppe'),'only known places are named: '+names.join(', '));
 check(await page.evaluate(()=>/uncharted/.test(document.querySelector('.map-note')?.textContent||'')),'uncharted lands are counted');
 await page.waitForTimeout(3200);await press('Continue');await page.waitForTimeout(1500);
 check(await page.evaluate(()=>field?.area==='saltCliff'),'Continue arrives on the Saltmere cliff road');

 // Rumours: Nessa, Ossin and the stamped ingots each name a region.
 await page.evaluate(()=>{state.saltmere={arrived:1,mark2:1,recruit:'pell',forgery:true,fevers:'done',quell:true,brine:true};save();checkForgery()});
 await talk(page);
 check(await page.evaluate(()=>heard('glasswind')),'Nessa names the Glasswind Steppe');
 await page.evaluate(()=>feverQuest());await talk(page);
 check(await page.evaluate(()=>heard('mirewood')),'Ossin names the Mirewood');
 check(await page.evaluate(()=>/added to the map/.test(document.querySelector('#panel')?.innerText||'')),'the field note says the map has a new place');

 await page.evaluate(()=>openField('saltHarbour',16));await page.waitForTimeout(1500);
 await page.evaluate(()=>field.spots.find(s=>/stamped ingots/.test(s.label)).act());await talk(page);
 check(await page.evaluate(()=>heard('cinder')),'the stamped ingots name the Cinder Marches');

 // The inn: Rumours until the innkeeper runs out, then the button goes.
 await page.evaluate(()=>{openField('saltVillage',30)});await page.waitForTimeout(1500);
 await page.evaluate(()=>campMenu());await press('Rumours');await talk(page);
 await press('Rumours');await talk(page);
 check(await page.evaluate(()=>heard('concord')&&heard('frostbell')),'the innkeeper names Concord and Frostbell');
 check(!(await page.evaluate(()=>[...panel.querySelectorAll('.actions button')].some(b=>b.textContent==='Rumours'))),'Rumours leaves the menu once the news runs out');
 await press('Map');names=await labels();
 check(['Glasswind Steppe','The Mirewood','Concord','Frostbell Peaks'].every(n=>names.includes(n))&&names.includes('Cinder Marches'),'heard places are on the map: '+names.join(', '));
 await page.locator('.map-place[data-place=concord]').click();await page.waitForTimeout(200);
 check(/innkeeper/.test(await page.evaluate(()=>panel.innerText)),'tapping a place shows who told you');
 await press('Back');
 check(await page.evaluate(()=>mode==='camp'&&!document.querySelector('.world-map')),'Back returns to the inn');

 // The coastal chart follows the game's route gates and the party's actual area.
 await press('Map');
 await press('Coast map');
 check(await page.locator('.coast-svg .map-place').count()===5,'the coast map shows all five Saltmere areas');
 check(await page.locator('.coast-svg [aria-current=location]').getAttribute('data-place')==='saltVillage','the chart marks the village as the current location');
 const stair=page.locator('.coast-svg [data-route="saltVillage:saltHarbour"]');
 check((await stair.getAttribute('class')).includes('walked'),'the stair opens after Quell');
 await page.locator('.coast-svg [data-place=saltFlats]').focus();
 await page.keyboard.press('Enter');
 check(/sluices/.test(await page.evaluate(()=>panel.innerText)),'keyboard selection reads coastal directions');
 await page.keyboard.press('Escape');
 check(await page.evaluate(()=>mode==='camp'&&!document.querySelector('.world-map')),'Escape closes the coast map and returns to the inn');

 // The crossing: the ending card's Map shows the sea route.
 await page.evaluate(()=>{Object.assign(state.saltmere,{cantor:true,mark3:true,done:true});save();showSaltEnding()});await page.waitForTimeout(400);
 await press('Map');
 check(await page.evaluate(()=>!!document.querySelector('.world-map .sea-route.walked')),'the sea route to the Drowned Station is drawn');
 await page.waitForTimeout(1500);await press('Continue');
 check(await page.evaluate(()=>mode==='card'),'Continue goes back to the ending card');

 console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();

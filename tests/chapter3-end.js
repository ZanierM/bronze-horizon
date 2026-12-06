const {boot,talk,walkTo}=require('./h.js');
(async()=>{const {browser,page,errors}=await boot({save:null});
 await page.locator('#panel button').first().click();await page.waitForTimeout(1200);await talk(page,40);
 await page.evaluate(()=>{Object.assign(state,{joined:1,complete:1,ch2:1,mage:1,warden:1,bossWon:1,ended:1,ch3:1,metTessa:1,tessa:1,wolfDown:1,choice:'grain',harrowWon:1,mark:1});openField('grain',80)});await page.waitForTimeout(1500);await talk(page,10);
 console.log(await walkTo(page,100,null,8000));await page.waitForTimeout(1500);
 console.log(await page.evaluate(()=>[mode,state.scene,state.ch3done,document.querySelector('#panel h2')?.textContent]),errors);
 await browser.close()})();

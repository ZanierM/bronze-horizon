const {boot,S,btn,talk,walkTo,act,shot,fight}=require('./h.js');
const route=process.argv[2];const bye=async p=>{if(await p.locator('#panel button',{hasText:'Goodbye'}).count())await btn(p,'Goodbye')};
(async()=>{const {browser,page,errors}=await boot({save:null});
 await page.evaluate(()=>{window.__lines=0;window.__words=0;const o=window.controls;window.controls=function(e,t,b,...r){if(e==='Story'){window.__lines++;window.__words+=String(b).replace(/<[^>]+>/g,'').split(/\s+/).length}return o.call(this,e,t,b,...r)}});
 let walk=0,decisions=0;const W=async(x,y)=>{const t=Date.now();const r=await walkTo(page,x,y);walk+=Date.now()-t;return r};
 const F=async()=>{const fl=[];const r=await fight(page,{log:fl});decisions+=fl.length;await page.waitForTimeout(1800);await talk(page);return r+' '+fl.length};
 const T=async()=>{await act(page);await talk(page);await bye(page)};
 const st=async()=>{const s=await S(page);return s.area+' '+Math.round(s.x)+','+Math.round(s.y)+' xp'+s.xp+' L'+(await page.evaluate(()=>level()))};
 await btn(page,'Begin');await talk(page);
 if(route==='A'){
  await W(30,49);await T();await W(47,40);await T();await W(41,40);await T();await W(21,64);await act(page);await talk(page);await btn(page,'Carry');await talk(page);
  await W(76,58);await talk(page);await W(99,55);await page.waitForTimeout(900);
  await W(15.5,82);await T();await W(29,78);await act(page);await page.waitForTimeout(900);await W(34,80);await T();await W(89,82);await T();await page.waitForTimeout(300);await W(8,82);await act(page);await page.waitForTimeout(900);
  await W(70,82);await page.waitForTimeout(1500);console.log('milljaw',await F(),await st());
  await W(57,84);await T();await W(99,82);await page.waitForTimeout(900);
  await W(24,65);await T();await W(32,68);await T();await W(80,82);await W(93,63);await T();
  await W(40,66);await W(50,66);await page.waitForTimeout(1500);console.log('hounds',await F(),await st());
  await W(81,63);await act(page);await btn(page,'Skills');await page.locator('.skills .sk-node.open').first().click();await page.locator('.skills .sk-learn').click();await page.locator('.skills nav button',{hasText:'Mara'}).click();await page.locator('.skills .sk-node.open').first().click();await page.locator('.skills .sk-learn').click();await page.locator('.skills .sk-close').click();await btn(page,'Talk');await talk(page);await btn(page,'Leave');
  console.log('skills',await page.evaluate(()=>JSON.stringify(state.skills)));
  await W(99,70);await page.waitForTimeout(900);
 } else {
  await W(76,58);await talk(page);await W(1,64);await page.waitForTimeout(900);
  await W(25,72);await W(25,91);await W(92,91);await T();await W(99,91);await page.waitForTimeout(900);
  await W(90,82);await W(99,70);await page.waitForTimeout(900);
 }
 await W(40,73);await page.waitForTimeout(1500);console.log('gate',await F(),await st());
 if(await page.evaluate(()=>mode)!=='field'){await page.evaluate(()=>backToField())}
 if(route==='B'&&await page.evaluate(()=>level()>=2&&points('rowan')>0)){await page.click('#skills-toggle');await page.locator('#panel .actions button',{hasText:'Skills'}).first().click();await page.locator('.skills nav button',{hasText:'Rowan'}).click();await page.locator('.skills .sk-node',{hasText:'Riposte'}).click();await page.locator('.skills .sk-learn').click();await page.locator('.skills .sk-close').click();console.log('skills',await page.evaluate(()=>JSON.stringify(state.skills)))}
 await W(48,73);await T();
 await W(70,73);await page.waitForTimeout(1500);console.log('wolf',await F(),await st());
 await W(74,73);await T();await W(48,73);await T();await W(9,73);await T();
 if(route==='A'){await W(29,72);await T();}
 await W(9,73);await act(page);await page.waitForTimeout(1200);await talk(page);
 if(route==='A'){await W(47,40);await T();}
 await W(76,56);await act(page);await talk(page);await page.waitForTimeout(800);await btn(page,route==='A'?'Fault Line':'Sunder');await page.waitForTimeout(1200);
 for(let i=0;i<10;i++){if(await page.evaluate(()=>mode)!=='dialog')break;await page.locator('#panel button').first().click();await page.waitForTimeout(300)}
 await page.waitForTimeout(500);console.log('end card:',(await S(page)).panel,await st());
 await btn(page,'Follow the bell');await page.waitForTimeout(1000);await W(99,73);await page.waitForTimeout(1500);console.log('next:',(await page.locator('#panel').innerText()).replace(/\n+/g,' / '));
 const m=await page.evaluate(()=>({lines:window.__lines,words:window.__words}));
 console.log('ROUTE',route,JSON.stringify(m),'decisions',decisions,'walk s',(walk/1000).toFixed(0),'xpGot',await page.evaluate(()=>state.xpGot.join(',')));
 console.log(errors);await browser.close()})();

// Offline play. Usage: node tests/offline.js
// - After one visit online the service worker saves every file the game names (art, sounds, fonts, code).
// - With the network off, a reload opens the title screen, Continue walks into Frostbell with its art, a fight shows
//   every fighter, and music is still available.
const {chromium,devices}=require('playwright');const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13 landscape'],serviceWorkers:'allow'});
 await ctx.addInitScript(()=>{window.__offlineTest=1});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.waitForFunction(()=>navigator.serviceWorker.controller||navigator.serviceWorker.ready,null,{timeout:20000});
 const t0=Date.now();
 await p.waitForFunction(()=>{const s=JSON.parse(localStorage.getItem('bronze-horizon-offline')||'null');return s&&s.total&&s.done>=s.total},null,{timeout:600000,polling:1000});
 const st=await p.evaluate(()=>localStorage.getItem('bronze-horizon-offline'));
 const size=await p.evaluate(async()=>{const c=await caches.open('bronze-horizon-offline-1');const ks=await c.keys();return ks.length});
 check(true,'saved for offline: '+st+' · '+size+' files in '+Math.round((Date.now()-t0)/1000)+'s');
 // Seed a save that reaches Frostbell, then go offline and reload.
 await p.evaluate(()=>{Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,ended:true,xp:2500,party:['rowan','mara','ilyan']});Object.assign(state.saltmere,{brine:true,done:true,arrived:true,recruit:'pell'});state.drowned={arrived:1,done:1};state.concord={arrived:1,done:1,choice:'open'};state.frostbell={arrived:true,kit:true};state.scene='fSpan';state.position={area:'fSpan',x:20,y:80};migrateSave();save()});
 await ctx.setOffline(true);
 await p.reload();await p.waitForFunction(()=>document.querySelector('#panel button'),null,{timeout:20000});
 check(await p.evaluate(()=>/Continue/.test(document.querySelector('#panel')?.innerText||'')),'offline: the title screen opens with Continue');
 await p.locator('#panel button',{hasText:'Continue'}).click();
 await p.waitForFunction(()=>mode==='field'||mode==='dialog',null,{timeout:20000});await p.waitForTimeout(1500);
 const imgs=await p.evaluate(()=>[...document.querySelectorAll('#view img')].map(i=>[i.src.split('/').pop(),i.complete&&i.naturalWidth>0]));
 const bg=await p.evaluate(()=>getComputedStyle(view).backgroundImage.slice(0,80));
 check(imgs.length&&imgs.every(x=>x[1]),'offline: the Long Span loads with every picture ('+imgs.length+')');
 // Scenery whose file names are built in code (signs, sacks, loaves) comes from the offline file list.
 await p.evaluate(()=>{if(mode==='dialog')backToField();state.v={...state.v,milljaw:1};openField('village',40)});
 await p.waitForFunction(()=>mode!=='loading',null,{timeout:20000});await p.waitForTimeout(1200);
 const props=await p.evaluate(()=>[...document.querySelectorAll('#view img')].filter(i=>/prop-/.test(i.src)).map(i=>[i.src.split('/').pop(),i.complete&&i.naturalWidth>0]));
 check(props.length&&props.every(x=>x[1]),'offline: Aster scenery loads ('+props.map(x=>x[0]).join(', ')+')');
 await p.evaluate(()=>openField('fSpan',20));await p.waitForFunction(()=>mode!=='loading',null,{timeout:20000});await p.waitForTimeout(800);
 // A fight, offline.
 await p.evaluate(()=>{if(mode==='dialog')backToField();const foe=field.foes.find(f=>f.kind==='cairn');field.x=foe.x;Frost.tick(field,foe)});
 await p.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:30000});
 const units=await p.evaluate(()=>[...document.querySelectorAll('#view img.unit')].map(i=>i.complete&&i.naturalWidth>0));
 check(units.length&&units.every(Boolean),'offline: a Frostbell fight shows every fighter ('+units.length+')');
 const music=await p.evaluate(async()=>(await fetch('assets/audio/music/road.mp3')).ok);
 check(music,'offline: music is available');
 
 check(!errs.length,'no errors '+errs.join(' | '));
 await b.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

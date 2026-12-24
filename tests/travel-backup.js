// Fast travel, save backup and the title screen's download size. Usage: node tests/travel-backup.js
// - The field map travels between visited regions with an open route, and never past a closed one or from camp.
// - A saved copy (file or code) restores the adventure on a new device; bad codes change nothing; the replaced save is kept.
// - The title screen fetches under 6 MB; the rest follows once play begins.
const fs=require('fs');const {chromium,devices}=require('playwright');
const URL=process.env.GAME_URL||'http://localhost:8123/index.html',KEY='bronze-horizon-stage1-v1',SHOTS=__dirname+'/shots/';fs.mkdirSync(SHOTS,{recursive:true});
const LATE={scene:'fPost',position:{area:'fPost',x:40,y:85},joined:true,mage:true,tessa:true,warden:true,bossWon:true,complete:true,ch2:true,ch3:true,ch3done:true,harrowWon:true,ended:true,mark:true,metTessa:true,choice:'grain',xp:2600,party:['rowan','mara','tessa'],
 v:{intro:1,milljaw:1,wagon:1,gate:1,wolf:1,tooth:1,wheel:1,bridge:1,flour:1,flourSent:1,end:1,patrol:1,hounds:1,door:1},
 saltmere:{arrived:1,mark2:1,gulls:1,recruit:'wenna',brineMet:1,brine:1,flats:1,cutters:1,quell:1,cantor:1,mark3:1,done:1},
 drowned:{arrived:1,landed:1,lampreys:1,ione:1,pipes:1,wheel:1,sentry:1,divers:1,ledger:1,cantor:1,mark4:1,engine:1,bell:'answer',done:1,tide:'low'},
 concord:{arrived:1,landed:1,wardens:1,schedule:1,pit:1,clerk:1,drones:1,wren:1,cantor:1,hale:1,done:1,choice:'open',shift:'day'},
 frostbell:{arrived:true,kit:true,cairn:true,winch:true,echoes:true,rubbing:true,ropes:true,service:true,weight:true,brake:true,surveyor:true,haul:'families',done:true,briefed:true},
 glasswind:{arrived:true,tested:true}};
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};
 const b=await chromium.launch();
 const open=async(save,device='iPhone 13 landscape')=>{const ctx=await b.newContext({...devices[device],permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));let bytes=0;const waits=[];p.on('response',r=>waits.push(r.body().then(x=>{bytes+=x.length}).catch(()=>{})));
  await p.addInitScript(([k,s])=>{if(!sessionStorage.s){sessionStorage.s=1;localStorage.clear();if(s)localStorage.setItem(k,JSON.stringify(s))}},[KEY,save]);
  await p.goto(URL);await p.waitForFunction(()=>mode==='title'&&panel.querySelector('button'));
  return {ctx,p,errs,size:async()=>{await Promise.all(waits);return bytes/1e6}}};
 const press=(p,t)=>p.locator('#panel .actions button',{hasText:t}).first().click();
 const dlg=(p,t)=>p.locator('dialog.backup button',{hasText:t}).first().click();
 const fieldReady=async(p,a)=>{await p.waitForFunction(a=>mode==='field'&&(!a||field.area===a),a,{timeout:20000});await p.waitForTimeout(600)};
 // Title download.
 for(const [name,save] of [['new player',null],['Frostbell save',LATE]]){
  const t=await open(save);await t.p.waitForTimeout(3500);const mb=await t.size();check(mb<6,name+': the title screen fetches '+mb.toFixed(1)+' MB');
  await t.p.evaluate(()=>openField('village',40));await t.p.waitForTimeout(6000);const after=await t.size();check(after>mb+1,name+': the rest follows once play begins ('+after.toFixed(1)+' MB)');
  check(!t.errs.length,'no errors '+t.errs);await t.ctx.close()}
 // Fast travel: every region from every other region.
 let t=await open(LATE),p=t.p;await press(p,'Continue');await fieldReady(p,'fPost');
 const PLACES={vale:'village',gate:'sky',grain:'grain',saltmere:'saltVillage',drowned:'dChannel',concord:'cStair',frostbell:'fPost',glasswind:'gYard'};
 for(const id of ['vale','frostbell','gate','drowned','grain','concord','saltmere','glasswind','vale','frostbell']){
  await p.evaluate(()=>fieldMenu());await press(p,'Map');await p.locator('.map-place[data-place='+id+']').click();
  if(id==='vale')await p.screenshot({path:SHOTS+'travel-map.png'});
  await press(p,'Travel here');await fieldReady(p,PLACES[id]);
  check(await p.evaluate(()=>!document.querySelector('.world-map')&&menuFrom==='camp'&&state.position.area===field.area),'travelled to '+id);
  if(id==='vale')await p.screenshot({path:SHOTS+'travel-arrive.png'})}
 const offers=(setup)=>p.evaluate(setup).then(()=>p.waitForTimeout(400)).then(()=>p.evaluate(()=>{fieldMenu();[...panel.querySelectorAll('button')].find(b=>b.textContent==='Map').click();
  const out=[];for(const id of Object.keys(PLACES)){const g=document.querySelector('.map-place[data-place='+id+']');if(!g)continue;g.dispatchEvent(new MouseEvent('click'));if([...panel.querySelectorAll('button')].some(b=>b.textContent==='Travel here'))out.push(id)}
  [...panel.querySelectorAll('button')].at(-1).click();[...panel.querySelectorAll('button')].at(-1).click();return out}));
 let o=await offers(()=>{});check(o.length===7&&!o.includes('frostbell'),'offered from Kettle Post: '+o);
 // Concord's stair is shut until the wardens are passed: arriving there doesn't open the region beyond.
 o=await offers(()=>{state.frostbell={};state.glasswind={};Object.assign(state.concord,{done:0,wardens:0});openField('cStair')});check(o.length===5&&!o.includes('frostbell'),'before Frostbell: '+o);
 o=await offers(()=>{state.concord={};state.drowned={};state.saltmere.done=0;openField('saltVillage')});check(o.join()==='vale,gate,grain','before the station: '+o);
 await p.evaluate(()=>{showWorldMap(()=>{})});await p.locator('.map-place[data-place=vale]').click();
 check(!await p.evaluate(()=>/Travel here/.test(panel.innerText)),'no travel from an inn or camp map');
 check(!t.errs.length,'no errors '+t.errs);await t.ctx.close();
 // Backup: file and code from one device, restored on others.
 t=await open(LATE,'Desktop Chrome');p=t.p;await press(p,'Continue');await fieldReady(p,'fPost');await p.evaluate(()=>fieldMenu());await press(p,'Settings');await press(p,'Save backup');
 const [dl]=await Promise.all([p.waitForEvent('download'),dlg(p,'Save a copy')]);const file=SHOTS+'backup-copy.txt';await dl.saveAs(file);
 const XP=await p.evaluate(()=>state.xp);await dlg(p,'Copy code');await p.waitForFunction(()=>/Code copied/.test(document.querySelector('.backup-note').textContent));
 const code=await p.evaluate(()=>navigator.clipboard.readText());check(/^BH1\./.test(code)&&fs.readFileSync(file,'utf8')===code,'the file and the code match ('+code.length+' characters)');
 await dlg(p,'Close');check(await p.evaluate(()=>/Settings/.test(panel.innerText)),'Close returns to Settings');check(!t.errs.length,'no errors '+t.errs);await t.ctx.close();
 t=await open(null);p=t.p;await p.screenshot({path:SHOTS+'backup-title.png'});await press(p,'Restore a save');await p.locator('dialog input[type=file]').setInputFiles(file);
 await p.waitForFunction(()=>/Restore this/.test(document.querySelector('dialog.backup').innerText));check(/Frostbell Peaks, level 1[0-2]/.test(await p.locator('dialog.backup').innerText()),'a new device names the adventure in the file');
 await Promise.all([p.waitForNavigation(),dlg(p,'Restore')]);await p.waitForFunction(()=>mode==='title'&&panel.querySelector('button'));
 check(await p.evaluate(xp=>state.xp===xp&&state.scene==='fPost'&&/Continue/.test(panel.innerText),XP),'the title offers Continue in Frostbell');await press(p,'Continue');await fieldReady(p,'fPost');check(!t.errs.length,'no errors '+t.errs);await t.ctx.close();
 const VALE={scene:'village',joined:true,v:{intro:1,milljaw:1},position:{area:'village',x:40,y:80},xp:120,skills:{},xpGot:[],party:['rowan','mara']};
 t=await open(VALE);p=t.p;await press(p,'Continue');await fieldReady(p,'village');await p.evaluate(()=>fieldMenu());await press(p,'Settings');await p.waitForTimeout(300);await p.screenshot({path:SHOTS+'backup-settings.png'});
 await press(p,'Save backup');await p.waitForTimeout(200);await p.screenshot({path:SHOTS+'backup-home.png'});await dlg(p,'Restore a copy');
 for(const bad of ['','hello','BH1.!!!','BH1.'+Buffer.from('{"scene":"nowhere"}').toString('base64'),code.slice(0,300),'{"scene":"village","xp":"lots"}']){
  await p.locator('dialog textarea').fill(bad);await dlg(p,'Use code');if(!/isn’t a Bronze Horizon save/.test(await p.locator('.backup-note').innerText()))check(false,'bad code accepted: '+bad.slice(0,30))}
 check(await p.evaluate(()=>state.xp===120),'bad codes change nothing');await p.screenshot({path:SHOTS+'backup-restore.png'});
 // Codes pick up line breaks when they pass through a message.
 await p.locator('dialog textarea').fill(code.replace(/(.{70})/g,'$1\n'));await dlg(p,'Use code');await p.screenshot({path:SHOTS+'backup-confirm.png'});
 await Promise.all([p.waitForNavigation(),dlg(p,'Restore')]);await p.waitForFunction(()=>mode==='title'&&panel.querySelector('button'));check(await p.evaluate(xp=>state.xp===xp,XP),'a pasted code restores while playing, and closing the page doesn’t undo it');
 await p.evaluate(()=>Backup.open(true));await dlg(p,'Previous save');await Promise.all([p.waitForNavigation(),dlg(p,'Restore')]);await p.waitForFunction(()=>mode==='title'&&panel.querySelector('button'));
 check(await p.evaluate(()=>state.xp===120&&state.scene==='village'),'Previous save brings the replaced adventure back');check(!t.errs.length,'no errors '+t.errs);await t.ctx.close();
 // The dialogs fit the smallest screens.
 for(const d of ['iPhone SE','iPhone SE landscape','iPhone 13']){t=await open(VALE,d);p=t.p;await p.evaluate(()=>Backup.open());
  for(const v of ['home','restore']){if(v==='restore')await dlg(p,'Restore a copy');
   const r=await p.evaluate(()=>{const d=document.querySelector('dialog.backup'),b=d.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('nav button')].every(x=>x.offsetHeight>=44)});
   check(r,d+': the '+v+' dialog fits')}
  await t.ctx.close()}
 await b.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

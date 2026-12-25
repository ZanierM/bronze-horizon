const art={"gateCourt":"assets/gateCourt.webp","townSteps": "assets/rowan-walk9.webp", "ruts": "assets/ruts.webp", "harness": "assets/harness.webp", "thorns": "assets/thorns.webp", "mouse": "assets/mouse.webp", "beetle": "assets/beetle.webp", "lane": "assets/lane.webp", "blade": "assets/frames/rowan-0.webp", "hammer": "assets/frames/mara-0.webp", "wolf": "assets/frames/wolf-0.webp", "wind": "assets/frames/ilyan-0.webp", "bronze": "assets/bronze.webp", "sky": "assets/sky.webp", "mill": "assets/mill.webp", "plaza": "assets/plaza.webp", "road": "assets/road.webp", "village": "assets/village.webp", "swordFrames": {"src": "assets/swordFrames.webp", "scale": 1.2258064516129032, "ratio": 0.9368421052631579}, "rowanFace": "assets/rowanFace.webp", "hammerFrames": {"src": "assets/hammerFrames.webp", "scale": 1.3013698630136987, "ratio": 0.8052631578947368}, "ilyanFace": "assets/ilyanFace.webp", "maraFace": "assets/maraFace.webp", "maraSteps": "assets/mara-walk9.webp", "ilyanSteps": "assets/ilyanSteps.webp", "tessa": "assets/frames/tessa-0.webp", "tessaFace": "assets/tessaFace.webp", "tessaSteps": "assets/tessaSteps.webp", "grain": "assets/grain.webp", "grainOpen": "assets/grainOpen.webp", "harrow": "assets/frames/harrow-0.webp","guard": "assets/guard.webp","voss": "assets/voss.webp", "pellSteps": "assets/pellSteps.webp", "bramSteps": "assets/bramSteps.webp", "wennaSteps": "assets/wennaSteps.webp", "pipSteps": "assets/pipSteps.webp","vossSteps":"assets/vossSteps.webp","harrowSteps":"assets/harrowSteps.webp","guardSteps":"assets/guardSteps.webp"};
// First Warden Elian Voss: a tall bell-shaped mantle, a bell-crested helm and a bell staff, rim-lit in gold.
const VOSS_SVG='<svg viewBox="0 0 60 150" xmlns="http://www.w3.org/2000/svg"><path d="M51 20v128" stroke="#e8b45a" stroke-width="4"/><path d="M51 20v128" stroke="#16121c" stroke-width="2"/><g fill="#16121c" stroke="#f0c063" stroke-width="2" stroke-linejoin="round"><path d="M46 21q5-11 10 0l1 6h-12z"/><path d="M17 44q11-10 22 0q5 42 15 98q-24 9-48 0q8-56 11-98z"/><path d="M19 32q0-14 9-14t9 14v9h-18z"/><path d="M24.5 18q3.5-10 7 0l1 3h-9z"/></g><path d="M22 31h12" stroke="#ffd47a" stroke-width="1.8"/><path d="M8 137q22 8 44 0" stroke="#e8b45a" stroke-width="2" fill="none"/><circle cx="51" cy="29" r="1.6" fill="#ffd47a"/></svg>';
art.forge='assets/forge.webp';
art.opening='assets/opening.webp';
const speakerPortraits={
 'Rowan':'rowanFace','Mara':'maraFace','Ilyan':'ilyanFace','Tessa':'tessaFace',
 'Captain Harrow':'harrowFace','First Warden Voss':'vossFace','Pell':'pellFace',
 'Wenna':'wennaFace','Bram':'bramFace','Rowan’s sister':'sisterFace','Wren':'sisterFace','Herald':'heraldFace'
};
Object.assign(art,{"rowanFace": "assets/rowanFace.webp", "maraFace": "assets/maraFace.webp", "ilyanFace": "assets/ilyanFace.webp", "tessaFace": "assets/tessaFace.webp", "harrowFace": "assets/harrowFace.webp", "vossFace": "assets/vossFace.webp", "pellFace": "assets/pellFace.webp", "wennaFace": "assets/wennaFace.webp", "bramFace": "assets/bramFace.webp", "sisterFace": "assets/sisterFace.webp", "heraldFace": "assets/heraldFace.webp"});

const view=document.querySelector('#view'), panel=document.querySelector('#panel'), stats=document.querySelector('#stats');
const key='bronze-horizon-stage1-v1';
const fresh=()=>({scene:'village',lessons:0,joined:false,x:4,y:7,upgrade:'',complete:false});
const CH3=['grain','roadwolf','harrow','ch3end'];
const SALTMERE=['saltCliff','saltVillage','saltFlats','saltHarbour','saltLight'];
const DROWNED=['dChannel','dGallery','dPipes','dVaults','dEngine'];
const CONCORD=['cStair','cRow','cFoundry','cHall','cTower'];
const STEPPE=['gYard','gRidge','gCut','gScale','gTor'];
const PEAKS=['fPost','fSpan','fRopes','fBelow','fCourt'];
const ACT1=[...SALTMERE,...DROWNED,...CONCORD];
const REGIONS=[...ACT1,...PEAKS,...STEPPE];
let state=fresh(),mode='title',fight,submenu=false,walkTimer,seed=1;
// Never replace unreadable progress with a blank adventure on startup.
let saveSlot=key,saveWarning='',saveBlocked=false;
function readAdventure(raw){
 if(raw===null)return fresh();
 try{
  const s=JSON.parse(raw);
  if(!s||!['village','battle','upgrade','ending','lane','lesson','mill','sky','warden','sentinel','beacon','grain','roadwolf','harrow','ch3end','cartroad','riverside','tollhouse','pond','vbattle',...REGIONS].includes(s.scene))return null;
  for(const name of ['skills','v','glasswind','hearth','friendships','saltmere','drowned','concord','frostbell','position','seen','tech']){
   const v=s[name];if(v!=null&&(typeof v!=='object'||Array.isArray(v)))return null;
  }
  for(const list of [s.xpGot,s.party,s.lineup,...Object.values(s.skills||{})])
   if(list!=null&&!Array.isArray(list))return null;
  if(s.xp!=null&&!Number.isFinite(s.xp))return null;
  if(s.species!=null&&!Array.isArray(s.species))return null;
  if(s.mastery!=null){
   const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
   const valid=x=>map(x)&&[0,1,2,3].every(k=>x[k]==null||x[k]===0||x[k]===1);
   if(!map(s.mastery)||Object.values(s.mastery).some(x=>!valid(x)||
    (x.active!=null&&x.active!==0&&x.active!==1)||
    ((x.active===1||x.alternate!=null)&&!valid(x.alternate))))return null;
  }
  if(s.barter!=null&&(!Array.isArray(s.barter)||s.barter.length!==3||!s.barter.every(Number.isSafeInteger)))return null;
  if(s.kit!=null){
   const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
   if(!map(s.kit)||Object.values(s.kit).some(b=>!map(b?.stock)||!map(b.worn)||Object.values(b.stock).some(n=>![1,2,3].includes(n))))return null;
  }
  return {...fresh(),...s};
 }catch{return null}
}
try{
 let data=readAdventure(localStorage.getItem(key));
 if(!data){
  saveSlot=key+'-recovery';
  data=readAdventure(localStorage.getItem(saveSlot));
  saveWarning='Original save unreadable. Progress saves separately.';
  if(!data){saveBlocked=true;saveWarning='Unreadable saves protected. This session will not be saved.'}
 }
 state=data||fresh();
 // Keep the untouched slot before rewriting damaged formation data.
 const base=['rowan',...(state.joined?['mara']:[]),...(state.mage?['ilyan']:[]),...(state.tessa?['tessa']:[])];
 const coast=state.saltmere,all=[...base,...(['pell','wenna'].includes(coast?.recruit)?[coast.recruit]:[]),...(coast?.brine?['brine']:[])];
 for(const [slot,ids,size] of [['party',base,3],['lineup',all,6]]){
  if(state[slot]==null)continue;
  const clean=[...new Set([...state[slot].filter(id=>ids.includes(id)),...ids])].slice(0,size);
  if(JSON.stringify(clean)===JSON.stringify(state[slot]))continue;
  state[slot]=clean;
  try{
   const backup=saveSlot+'-party-backup';
   if(!localStorage.getItem(backup))localStorage.setItem(backup,localStorage.getItem(saveSlot));
   saveWarning='Party restored. Original save backed up.';
  }catch{saveBlocked=true;saveWarning='Party restored in memory. Storage full. Saving paused.'}
 }
}catch{saveBlocked=true;saveWarning='Storage unavailable. This session will not be saved.'}
function save(){
 if(typeof Records!=="undefined")Records.check();
 if(!saveBlocked){
  try{
   localStorage.setItem(saveSlot,JSON.stringify(state));
   saveWarning=saveSlot===key?'':'Original save unreadable. Progress saves separately.';
   saved.textContent='Saved on this device';return true;
  }catch{
   const warn='Progress could not be saved. Check device storage.';
   if(saveWarning!==warn&&mode!=='title'&&typeof toast==='function')toast(warn);
   saveWarning=warn;
  }
 }
 saved.textContent='Session only';return false;
}
function showSaveWarning(){
 if(!saveWarning)return;
 const warn=document.createElement('div');
 warn.className='save-warning';warn.setAttribute('role','status');warn.textContent=saveWarning;
 panel.querySelector('.actions').before(warn);
}
function screen(bg,label=''){LivingWorld.stop();clearOrder();view.parentElement.querySelector('.camp-dim')?.remove();if(bg==='mill'&&!state.v?.wheel)bg='millDry';view.style.removeProperty('--cam');view.style.transition='';view.onpointerdown=view.onpointermove=view.onpointerup=view.onpointercancel=null;view.onclick=null;document.querySelector('header small').textContent=PEAKS.includes(state.scene)?'ACT II · FROSTBELL':ACT1.includes(state.scene)?'ACT I':CH3.includes(state.scene)?'PROLOGUE · PART III':['sky','warden','sentinel','beacon'].includes(state.scene)?'PROLOGUE · PART II':'PROLOGUE · PART I';clearInterval(walkTimer);stats.className='';stats.replaceChildren();view.className='view';delete view.dataset.area;view.style.backgroundImage='url('+art[bg]+')';view.parentElement.style.setProperty('--scene-art',view.style.backgroundImage);view.innerHTML=label?'<span class="badge">'+label+'</span>':'';hint.textContent='Tab + Enter or tap to choose'}
function frameChapter(){
 const title=view.querySelector('.title.end');
 if(!title||mode!=='card')return;
 const stage=view.getBoundingClientRect(),room=panel.getBoundingClientRect().top-stage.top;
 title.style.setProperty('--chapter-room',Math.max(0,Math.min(room,stage.height))+'px')
}
const chapterFit=new ResizeObserver(frameChapter);
chapterFit.observe(panel);chapterFit.observe(view);
function controls(eyebrow,title,body,buttons,face=null){panel.className='';panel.scrollTop=0;document.querySelectorAll('.intent-pop').forEach(e=>e.remove());if(mode!=='encounter')clearOrder();if(mode!=='dialog'){panel.style.minHeight='';dialogLock=null}panel.dataset.kind=mode==='encounter'?'turn':mode;panel.innerHTML='<div class="kicker">'+eyebrow+'</div><h2>'+title+'</h2><p>'+body+'</p><div class="actions"></div>';for(const [label,fn] of buttons){const b=document.createElement('button');b.textContent=label;{const n=String(label).length;if(n<=2)b.classList.add('short-label');else if(n<=5)b.classList.add('compact-label')}if(fn)b.onclick=e=>{if(mode==='camp'&&!label.startsWith('Sound')&&!label.startsWith('Effects'))sfx('select');return fn.call(b,e)};else b.disabled=true;panel.lastChild.append(b)}let portrait=face;if(!portrait&&mode==='encounter'&&title.includes('turn'))portrait=HEROES[combat.heroes[combat.actor]?.id]?.face;if(portrait){const face=document.createElement('img');face.src=art[portrait];face.alt='';face.className='face';panel.prepend(face);panel.classList.add('has-face')}
 if(mode==='card'){
  frameChapter();panel.querySelector('button')?.focus({preventScroll:true})
 }
 if(mode==='encounter'){if(turnLock?.c!==combat)turnLock={c:combat,h:0};turnLock.h=Math.max(turnLock.h,panel.offsetHeight);panel.style.minHeight=turnLock.h+'px'}}
// In battle the command panel keeps the tallest size it has reached, so it never jumps between steps or heroes.
let turnLock=null;addEventListener('resize',()=>{turnLock=null});
// Images load on demand: a scene waits only for its own pictures, and shows "Loading…" if they are not ready yet.
const loaded={},loading={};
function load(k){return loading[k]??=new Promise(res=>{const a=art[k],img=new Image();img.onload=img.onerror=()=>{img.decode().catch(()=>{}).finally(()=>{loaded[k]=true;res()})};img.src=a.src||a})}
// Animation frames (assets/frames/<set>-<n>.webp). Every frame of a set shares one canvas with the feet
// at the same point, so swapping frames never moves the character. top: where the body starts in frame 0.
const FRAMESETS={rowan:{n:4,top:.269},mara:{n:4,top:.209},ilyan:{n:4,top:.244},tessa:{n:4,top:.209},harrow:{n:4,top:.026},
 horse:{n:3,top:.275},wolf:{n:4,top:.177},milljaw:{n:3,top:.287},gate:{n:3,top:.104}};
for(const [k,{n}] of Object.entries(FRAMESETS))for(let i=0;i<n;i++)art[k+'-'+i]='assets/frames/'+k+'-'+i+'.webp';
const FRAME_OF={blade:'rowan',hammer:'mara',wind:'ilyan',tessa:'tessa',harrow:'harrow',wolf:'wolf',milljaw:'milljaw','gate-0':'gate','horse-0':'horse'};
const FRAME_KEYS=Object.entries(FRAMESETS).flatMap(([k,{n}])=>Array.from({length:n},(_,i)=>k+'-'+i));
const needs={village:['plaza','townSteps','maraSteps','maraFace','rowanFace','bramSteps'],get grain(){return [state.harrowWon?'grainOpen':'grain','vossSteps','guardSteps','harrowSteps','townSteps','maraSteps','ilyanSteps','tessaSteps','pellSteps','wennaSteps','pipSteps','harrow','wolf','rowanFace','maraFace','ilyanFace','tessaFace','vossFace']},get road(){return [state.harrowWon?'grainOpen':'grain','blade','hammer','wind','tessa','harrow','wolf','rowanFace','maraFace','ilyanFace','tessaFace']},mill:['mill','wolf','townSteps','maraSteps'],sky:['sky','bronze','sunward-0','bramSteps','townSteps','maraSteps','ilyanSteps','ilyanFace'],fight:['blade','hammer','rowanFace','maraFace'],bronze:['wind','ilyanFace','sky','bronze','beetle']};
function gate(keys,fn){if(keys[0]!=='opening')beginPlay();const miss=keys.filter(k=>!loaded[k]);if(!miss.length)return fn();cancelAnimationFrame(raf);held.clear();mode='loading';panel.className='';panel.innerHTML='<p>Loading…</p>';Promise.all(miss.map(load)).then(fn)}
function title(){gate(['opening'],titleNow)}
function titleChapter(){
 if(STEPPE.includes(state.scene))return ['Act II · Glasswind Steppe',areas[state.scene].name];
 if(PEAKS.includes(state.scene))return ['Act II · Frostbell Peaks',areas[state.scene].name];
 if(CONCORD.includes(state.scene))return ['Act I · Concord',areas[state.scene]?.name||'Concord'];
 if(DROWNED.includes(state.scene))return ['Act I · The Answering Towers',state.drowned?.done?'East along the causeway':areas[state.scene].name];
 if(SALTMERE.includes(state.scene))return ['Act I · The Answering Towers',state.saltmere?.done?'The Drowned Station awaits':areas[state.scene].name];
 if(state.ch3||CH3.includes(state.scene))return ['Prologue · Part III','The Grain Road'];
 if(state.ch2||state.bossWon||['sky','warden','sentinel','beacon'].includes(state.scene))return ['Prologue · Part II','The Eastern Gate'];
 return ['Prologue · Part I','Vale of Aster'];
}
// ───────── Where next ─────────
// One objective at a time, with the area it's in. The Quest panel and the title's Continue line both read it, and
// both point the way from wherever the party stands: in the objective's own area, the local instruction; anywhere
// else, the first step of the shortest open route there, by its landmark, then the objective itself.
// Every link between areas, with the way it reads from the area it starts in. Each opens with the story.
function routeLinks(){const v=state.v||{},s=state.saltmere||{};return [
 ['village','cartroad','Leave Aster by the east gate onto the Cart Road',state.joined],
 ['village','riverside','Take the riverside steps at the west of the square down to the Reedbank',state.joined],
 ['village','mill','Cross the footbridge by the bakery to the mill',v.bridge],
 ['cartroad','pond','Follow the cart road east to Mill Pond',1],
 ['cartroad','village','Head west back into Aster',1],
 ['cartroad','tollhouse','Slip through the hedge gap by the old toll gate',1],
 ['riverside','pond','Follow the towpath east to Mill Pond',1],
 ['riverside','village','Climb the steps west into Aster',1],
 ['riverside','tollhouse','Go in by the tollhouse door',v.door],
 ['tollhouse','cartroad','Leave by the west door to the Cart Road',1],
 ['tollhouse','riverside','Leave by the side door to the Reedbank',v.door],
 ['pond','mill','Head east to the mill',1],
 ['pond','cartroad','Take the upper path west to the Cart Road',1],
 ['pond','riverside','Take the lower path west to the Reedbank',1],
 ['mill','pond','Head west to Mill Pond',1],
 ['mill','village','Cross the footbridge to Aster',v.bridge],
 ['mill','sky','Cross the mill bridge east onto the sky road',state.complete],
 ['sky','mill','Head west down to the mill',1],
 ['sky','grain','Go east through the gate onto the Grain Road',state.ended],
 ['grain','sky','Head west back to the sky road',1],
 ['grain','saltCliff','Cross the bridge east to the coast road',state.mark&&state.ch3done],
 ['saltCliff','saltVillage','Follow the road east down into Saltmere Village',s.mark2&&s.gulls],
 ['saltCliff','grain','Head west back to the Grain Road',1],
 ['saltVillage','saltFlats','Head east out of the village to the Salt Flats',s.recruit],
 ['saltVillage','saltCliff','Head west up to the Cliff Road',1],
 ['saltFlats','saltHarbour','Go through the back gate east to the harbour',s.flats],
 ['saltFlats','saltVillage','Head west back into the village',1],
 ['saltHarbour','saltLight','Walk east out along the breakwater',s.quell],
 ['saltHarbour','saltFlats','Head west to the Salt Flats',1],
 ['saltLight','saltHarbour','Head west back to the harbour',1],
 ['saltLight','dChannel','Sail with Brine from the end of the breakwater',s.done],
 ...Glass.routes(),...Frost.routes(),...(typeof concordRoutes==='function'?concordRoutes():[]),...(typeof drownRoutes==='function'?drownRoutes():[])].filter(l=>l[3])}
// The first step of the shortest open route between two areas (the main road first when routes tie).
function routeStep(from,to){if(from===to)return null;const links=routeLinks(),seen=new Set([from]);let q=[[from,null]];
 while(q.length){const next=[];for(const [a,first] of q)for(const [x,y,text] of links)if(x===a&&!seen.has(y)){const step=first||text;if(y===to)return step;seen.add(y);next.push([y,step])}q=next}
 return null}
// The current objective: the area it's in, what to do there (here), and the same in a few words for elsewhere (goal).
function objective(){const v=state.v||{},s=state.saltmere||{};
 if(state.frostbell?.briefed||state.glasswind?.arrived)return Glass.objective();
 if(state.concord?.done)return Frost.objective();
 if(state.concord?.arrived&&typeof concordObjective==='function')return concordObjective();
 if(state.drowned?.arrived&&typeof drownObjective==='function')return drownObjective();
 if(s.arrived){const here=saltGoal(),at=(area,goal,h=here)=>({area,goal,here:h});
  if(s.done)return at('saltLight','The Drowned Station lies across the water');
  if(!s.mark2)return at('saltCliff','Read Wren’s chalk on the milestone above the sea');
  if(!s.gulls)return at('saltCliff','Drive the saltgulls away from the spilled fish');
  if(!s.recruit)return at('saltVillage',state.choice==='family'?'Find Wenna and Pip':'Find Pell and his wagon');
  if(!s.brineMet)return at('saltFlats','Speak with the harpooner by the pans','Follow the salt pans east and speak with the harpooner.');
  if(!s.flats)return at('saltFlats','Help Brine drain the north pan');
  if(!s.cutters)return at('saltHarbour','Clear the cutters from the quay','Clear the cutters from the quay.');
  if(!s.quell)return at('saltHarbour','Stop Quell’s crane and free the fishing boats');
  if(!s.cantor||!s.mark3)return at('saltLight','Speak with the scholar and check the bell tower door');
  return at('saltLight','Brine is waiting at the far end')}
 if(state.ch3){const here=grainGoal()[1];
  if(state.ch3done)return {area:'saltCliff',goal:'Saltmere and the Drowned Station lie down the coast',here};
  return {area:'grain',goal:grainGoal()[0]==='The Grain Road'?'Carts are backed up on the Grain Road':here.replace(/\.$/,''),here}}
 if(state.ch2||state.bossWon||state.mage||['sky','warden','sentinel','beacon'].includes(state.scene)){const here=skyGoal();
  return state.ended?{area:'grain',goal:'',here}:{area:'sky',goal:'The sky road climbs to the eastern gate',here}}
 if(!state.joined)return {area:'village',goal:'Carry the parcel to Mara at the forge',here:valeGoal()};
 if(v.end)return {area:'sky',goal:'Something answered from the eastern gate',here:valeGoal()};
 if(v.tooth&&v.bridge&&v.flour)return {area:'village',goal:'Take the bronze tooth to Mara’s workbench at the forge',here:valeGoal()};
 if(v.wolf&&!v.tooth&&v.flour)return {area:'mill',goal:'Pick up the glint the wolf left on the mill bridge',here:'Mara wants that glint the wolf left on the mill bridge.'};
 if(v.bridge)return {area:'village',goal:'Walk home to Aster',here:valeGoal()};
 if(v.wheel)return {area:'mill',goal:'Lower the miller’s footbridge at the winch by the mill house',here:valeGoal()};
 if(v.wolf)return {area:'mill',goal:'Free the mill wheel at the sluice',here:valeGoal()};
 if(v.gate)return {area:'mill',goal:'The Thorn Wolf holds the mill bridge',here:valeGoal()};
 if(v.wagon)return {area:'mill',goal:'Find out what has stopped the mill',here:'Something is braced across the sluice walkway. The wheel is just beyond it.'};
 return {area:'pond',goal:'Find Ada’s flour wagon on the way to the mill',here:valeGoal()}}
// Where the party is: the field's area, or the saved position on the title screen.
// A save made mid-battle counts as the area the battle is in.
// The extra enemies load only for their own encounters.
for(const [name,top] of Object.entries({greyback:.20,sluice:.26,thorn:.23,sunward:.18})){
 FRAMESETS[name]={n:4,top};
 FRAME_OF[name+'-0']=name;
 for(let i=0;i<4;i++)art[name+'-'+i]='assets/frames/'+name+'-'+i+'.webp';
}
const AREAS_WALKED=['village','cartroad','riverside','tollhouse','pond','mill','sky','grain',...REGIONS],SCENE_AREA={warden:'sky',sentinel:'sky',beacon:'sky',roadwolf:'grain',harrow:'grain',ch3end:'grain'};
function partyArea(){if(mode==='field'&&field?.area)return field.area;const p=state.position?.area,s=SCENE_AREA[state.scene]||state.scene;return AREAS_WALKED.includes(p)?p:AREAS_WALKED.includes(s)?s:null}
// The guidance itself: {text} for the Quest panel, plus the area and the step for the Continue line.
function guide(area=partyArea()){try{const o=objective(),step=area&&area!==o.area?routeStep(area,o.area):null;
 return {o,area,step,text:step?step.replace(/\.$/,'')+'.'+(o.goal?' '+o.goal.replace(/\.$/,'')+'.':''):o.here}}catch{return null}}
// The title's Continue line: where the party stands, then the one thing to do next.
const AT={village:'In Aster',cartroad:'On East Cart Road',riverside:'On the Reedbank',tollhouse:'In the old tollhouse',pond:'At Mill Pond',mill:'At the old mill',sky:'On the sky road',grain:'On the Grain Road',saltCliff:'On the Cliff Road',saltVillage:'In Saltmere Village',saltFlats:'On the Salt Flats',saltHarbour:'At the harbour',saltLight:'On the breakwater',dChannel:'On the station roof',dGallery:'In the Roof Gallery',dPipes:'In the Pipe Hall',dVaults:'In the Ledger Vaults',dEngine:'In the Engine Deep'};
function nextStep(){const g=guide();if(!g?.text)return '';
 return g.text}
function titleNow(){
 cancelAnimationFrame(raf);
 held.clear();
 mode='title';score.theme('opening');
 screen('opening');
 view.classList.add('opening-scene');
 const returning = Boolean(state.v?.intro || state.scene !== 'village' || state.joined || state.complete);
 view.innerHTML=`<div class="opening-lockup">
  <h1><span>The Bronze</span> <span>Horizon</span></h1>
  <div class="opening-rule" aria-hidden="true"><span>◆</span></div>
 </div>`;
 const [chapter, destination] = titleChapter();
 const startOver = () => {
  const ask=document.createElement('dialog');
  ask.className='road-book restart';ask.setAttribute('aria-labelledby','reset-title');
  ask.innerHTML='<strong id="reset-title">Start a new adventure?</strong><p>This will replace your saved adventure on this device, including your gear, skills, discoveries and journal records.</p><nav><button autofocus>Keep playing</button><button>Replace save</button></nav>';
  ask.onkeydown=e=>e.stopPropagation();
  ask.onclose=()=>ask.remove();
  ask.querySelector('button').onclick=()=>ask.close();
  ask.querySelector('button:last-child').onclick=()=>{ask.close();resetAdventure()};
  document.body.append(ask);ask.showModal();
 };
 const resetAdventure=()=>{
  const {mute,musicVolume,effectsVolume,fast,clearSky}=state;
  pendingLevelUp=null;
  state=fresh();
  Object.assign(state,{mute,musicVolume,effectsVolume,fast,clearSky});
  migrateSave();
  save();
  newGame();
  updateSkillBadge();
 };
 controls(returning?chapter:'','',returning?(AT[partyArea()]||destination)+'<span class="opening-next">'+nextStep()+'</span>':'',[
  [returning?'Continue':'Begin adventure',()=>{sfx('ring');resume()}],
  ...(returning?[['New adventure',startOver]]:[['Restore a save',()=>Backup.open(true)]])
 ]);
 panel.classList.add('opening-menu');showSaveWarning();
 if(returning){
  const summary=document.createElement('div');
  summary.className='save-summary';
  for(const node of panel.querySelectorAll('.kicker,p'))summary.append(node);
  panel.prepend(summary);
  const recap=document.createElement('button');
  recap.type='button';recap.className='road-recap';recap.textContent='Catch up';
  recap.onclick=()=>openRoadBook(true);summary.prepend(recap);
  const kicker=summary.querySelector('.kicker');
  if(kicker)kicker.textContent+=' · Lv. '+level();
 }
 panel.querySelector('.actions')?.setAttribute('aria-label','Title menu');
 panel.querySelector('.actions button')?.focus({preventScroll:true});
}
// Story scenes: one line at a time over the current screen. Movement waits until the scene ends.
// Gestures run only on presented lines, never during measurement or rotation.
function speakerBeat(l,previous){
 const face=panel.querySelector('.face');
 if(!face||!l.who||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const [distance,rise,ms]=({Rowan:[3,1,190],Mara:[2,3,210],Tessa:[1,1,320],
  Ilyan:[1,2,360],Brine:[3,0,230],Pell:[2,2,280],Wenna:[2,1,260],Wren:[3,2,210]})[l.who]||[1,1,260];
 const soft=l.beat==='quiet',question=l.text?.endsWith('?');
 if(previous===l.who&&!question&&!l.beat)return;
 face.animate([{translate:'0 0'},{offset:.4,translate:(soft?0:distance)+'px '+(soft?2:question?-2:-rise)+'px'},{translate:'0 0'}],
  {duration:soft?420:ms,easing:'ease-in-out'});
}
function say(lines,done){
 cancelAnimationFrame(raf);held.clear();if(field){field.target=null;field.vx=field.vy=0;field.drag=null;if(field.banner)field.banner.hidden=true}
 mode='dialog';let i=0;
 const show=l=>{controls('Story',l.who||'',l.who?l.text:'<span class="narration">'+l.text+'</span>',[[l.end||'Continue',next]],l.face||speakerPortraits[l.who]);
  const advance=panel.querySelector('button');
  if(!l.end||l.end==='Continue'){
   panel.classList.add('advance-line');
   advance.classList.add('dialog-advance');
   advance.setAttribute('aria-label','Continue dialogue');
   advance.textContent='';
  }
  return advance};
 // The window keeps one height for the whole conversation: lay out every line first and keep the tallest.
 const lock=()=>{panel.style.minHeight='';let tall=0;for(const l of [DIALOG_REFERENCE,...lines]){show(l);tall=Math.max(tall,panel.getBoundingClientRect().height)}
  const cs=getComputedStyle(panel),extra=cs.boxSizing==='border-box'?0:parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth);
  panel.style.minHeight=Math.ceil(Math.max(0,tall-extra))+'px'};
 const next=()=>{const l=lines[i++];if(!l){dialogLock=null;return done()}l.fx?.();show(l).focus({preventScroll:true});speakerBeat(l,lines[i-2]?.who)};
 lock();dialogLock=()=>{
  const active=panel.contains(document.activeElement);
  lock();const advance=show(lines[Math.max(0,i-1)]);
  if(active)advance.focus({preventScroll:true})
 };
 next()
}
let dialogLock=null;
// A typical long line: every conversation's window is at least this tall, so scenes share one size.
const DIALOG_REFERENCE={who:'Mara',face:'maraFace',text:'Then we go after her. Every road east runs past the mill, and so does Ada’s missing flour. Two birds.',end:'Set off'};
addEventListener('resize',()=>{if(mode==='dialog')dialogLock?.()});
function backToField(msg=''){mode='field';score.field(field.area);setFieldSpot(field,spotAt(field,field.x,field.y));talkMarks();view.querySelectorAll('.prop').forEach(e=>e._find&&e.classList.toggle('findable',!!e._find()));field.last=0;field.showGoal=true;field.goalStart=field.dist;fieldText(msg);controlsHint();raf=requestAnimationFrame(tick)}
const MARA={who:'Mara',face:'maraFace'},ROWAN={who:'Rowan',face:'rowanFace'},ILYAN={who:'Ilyan',face:'ilyanFace'};
const delivery=[
 {...MARA,text:'The last parcel of the festival, and it’s for me? …Rowan, that’s Wren’s handwriting. Your sister’s.'},
 {text:'Inside are blue ribbons for the gate procession, and a folded note.'},
 {...MARA,text:'“Mara — I’ve borrowed the tower key. Someone has to ring the First Bell at the east gate. Keep Rowan out of trouble.”'},
 {...ROWAN,text:'The east gate? Nobody’s crossed the sky road in years. She went alone?'},
 {...MARA,text:'Then we go after her. Every road east runs past the mill, and so does Ada’s missing flour. Two birds.',end:'Set off'}
];
const gatekeeper=[
 {...ILYAN,text:'Hold there, travellers! Are you with the girl who ran through here with the tower key?'},
 {...ROWAN,text:'She’s my sister. Where is she?'},
 {...ILYAN,text:'In the gate tower, past the arch. The moment she crossed, the old bronze sentinel woke and closed its hand on the bridge.'},
 {...ILYAN,text:'I’m Ilyan, keeper of this gate. While that hand holds, the bell can’t ring and the festival procession can’t cross.'},
 {...MARA,text:'Look back along the rail. That man from Aster is still out there.'},
 {...ILYAN,text:'Bram? I told him to wait for the all-clear. He’s been holding that rail since morning. Come on.',end:'Go with Ilyan'}
];
function shelterBram(){
 say([
  {...BRAM,text:'Could you get my left hand off this rail? It’s gone stiff. My cap’s halfway to Aster by now.'},
  {...ILYAN,text:'Lean on my shoulder, Bram. Feel that? The wind’s going over us. Take your time.',fx:()=>sfx('wind')},
  {...BRAM,text:'There. I can feel my fingers again. I’ll wait with the others.'},
  {...ROWAN,text:'Who gave the all-clear?'},
  {...ILYAN,text:'I did. If the tower wants an explanation, it knows where to find me.'},
  {...MARA,text:'Something just crawled out from under that bronze hand.'},
  {...ILYAN,text:'Its little warden. Mara, loosen its grip. I’ll turn it over with a Gust.',end:'Back to the crossing'}
 ],()=>{delete state.bramAtRail;save();openField('sky')});
}
const afterWarden=[
 {...ILYAN,text:'That’s the rhythm: loosen, then Gust. The sentinel fights the same way, only far harder.'},
 {...ROWAN,text:'Then let’s get my sister her bell.',end:'Onward'}
];
const finale=[
 {text:'Ilyan’s wind lifts the bronze fingers from the bridge. The sentinel’s runes go dark, and its great head bows.'},
 {...ILYAN,text:'The gate is free! Rowan, look up at the tower.'},
 {text:'High in the gate tower, the First Bell rings out across the vale.',fx:()=>{lights(true,'bell');look(86)}},
 {who:'Wren',fx:()=>look(86),text:'Rowan! I knew you’d come. The procession can cross now… but listen. Out past the coast.'},
 {text:'Far beyond the sky road, a second light flares. Another bell is answering.',fx:()=>{lights(true,'far');look(32)}},
 {...MARA,fx:()=>look(),text:'I thought ours was the only one.'},
 {...ILYAN,text:'No bell has answered ours in a hundred years. Whatever lies across the sea is awake now too.'},
 {...ILYAN,text:'An old bell-scholar called the Cantor wrote that the towers would all wake together. Voss used to read his letters to us like scripture.'},
 {text:'Below the arch, grain carts roll out onto the open road under crimson bell banners: the first convoy east in a hundred years.'},
 {who:'Herald',text:'By order of First Warden Elian Voss: the coast road is open! Grain for Hollin crosses first. Every tower will answer the bell.'},
 {...ILYAN,text:'Voss. I’d know that order anywhere. He was waiting for someone to ring it.'},
 {who:'Wren',fx:()=>look(32),text:'The old roads didn’t fall, Rowan. Someone sank them, and that light is where they went down: the Drowned Station.'},
 {who:'Wren',text:'I’m going with the convoy. Don’t follow me. Not yet.'},
 {...ROWAN,fx:()=>look(),text:'Wren’s gone again. Of course she has.',end:'Finish Part II'}
];
// The tower bell (on the arch) and the far light that answers it.
function artPoint(x,y){const cs=getComputedStyle(view);if(!cs.backgroundSize.includes('cover'))return [x,y];const W=view.clientWidth,H=view.clientHeight,k=Math.max(W/1360,H/680),dw=1360*k,dh=680*k,px=parseFloat(cs.backgroundPositionX)/100,py=parseFloat(cs.backgroundPositionY)/100;return [((W-dw)*px+x/100*dw)/W*100,((H-dh)*py+y/100*dh)/H*100]}
function lights(burst=false,only=null){for(const [k,ax,ay] of [['bell',91.6,12.6],['far',32,36]]){if(only&&k!==only)continue;const [x,y]=artPoint(ax,ay);view.querySelector('.glow.'+k)?.remove();const g=document.createElement('span');g.className='glow '+k+(burst?' new':'');g.style.left=x+'%';g.style.top=y+'%';view.append(g)}}
function chapterTwo(){gate(['road'],chapterTwoNow)}
function chapterTwoNow(){cancelAnimationFrame(raf);held.clear();mode='card';screen('road');
 view.innerHTML='<div class="title"><small>PROLOGUE · PART II</small><h1>The Sky Road</h1><i>The eastern gate</i></div>';
 controls('Prologue · Part II','','Above the old mill, a bronze road climbs through the clouds to the eastern gate, where the First Bell hangs silent.',[['Begin Part II',()=>{state.ch2=true;save();openField('sky',4)}]]);panel.dataset.kind='card';panel.querySelector('button').focus({preventScroll:true})}
function chapterEnd(){state.ended=true;state.bossWon=true;state.scene='beacon';save();cancelAnimationFrame(raf);mode='card';screen('sky');
 unit('watcher','bronze',81,44,39).classList.add('dormant');
 view.insertAdjacentHTML('beforeend','<div class="title end"><small>END OF PART II</small><h1>The First Bell</h1><i>Next: The Grain Road</i></div>');lights(false);
 controls('The Bronze Horizon','The First Bell','The festival procession crosses the sky road. Voss’s first convoy rolls east, and your sister goes with it.',[[state.ch3?'Continue Part III':'Begin Part III',()=>state.ch3?openField('grain',4):chapterThree()],['Walk the sky road',()=>openField('sky',70)],['Title screen',title]]);panel.dataset.kind='card';panel.querySelector('button').focus({preventScroll:true})}
const areas={
 village:{art:'plaza',name:'ASTER · FESTIVAL SQUARE',top:51,bottom:93,start:16,feet:73,size:20},
 mill:{art:'mill',name:'OLD MILL BRIDGE',top:69,bottom:77,start:6,feet:73,size:24},
 sky:{art:'sky',name:'THE SKY ROAD',top:53,bottom:59,start:6,feet:56,size:21},
 grain:{get art(){return state.harrowWon?'grainOpen':'grain'},name:'THE GRAIN ROAD',top:63,bottom:78,start:4,feet:71,size:22}
};
let field=null,raf=0,held=new Set();
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function persistField(){if(mode==='field'&&field){state.position={area:field.area,x:field.x,y:field.y,...(field.upper?{upper:true}:{})};save()}}
window.addEventListener('pagehide',persistField);
function resume(){if(REGIONS.includes(state.scene))return openField(state.scene);if(state.scene==='vbattle'){const K=VKINDS[state.vbKind]||VKINDS.milljaw;if(!state.v[K.flag])return startVale(state.vbKind||'milljaw');state.position={area:K.back[0],x:K.back[1],y:K.back[2]};state.scene=K.back[0]}if(state.scene==='village'&&!state.v.intro)return newGame();if(VALE.includes(state.scene))return openField(state.scene);if(CH3.includes(state.scene)){state.ch3=true;if(state.scene==='roadwolf')return startRoad('wolf');if(state.scene==='harrow')return startRoad('harrow');if(state.scene==='ch3end')return chapterThreeEnd();return openField('grain')}
 if(state.scene==='sentinel'||state.scene==='warden')state.mage=true; if(state.scene==='warden')return startEncounter(false,true); if(state.scene==='sentinel')return startEncounter(true);
 if(state.scene==='upgrade')return upgrade();
 const area=state.scene==='village'?'village':state.scene==='mill'||state.scene==='ending'?'mill':'sky';
 if(state.scene==='beacon'){state.bossWon=true;state.mage=true;if(!state.ended)return beacon()}
 if(state.scene==='sentinel'||state.scene==='beacon')state.mage=true;
 openField(area)
}
function walker(id,sheet,x,y,size){
 const el=document.createElement('span');el.className='walker';el.id=id;el.dataset.travelSheet=sheet;
 if(/steps$/i.test(sheet)){
  el.classList.add('party-walk');el.style.backgroundSize='800% 400%';
 }
 if(!id.startsWith('walker-')){
  el.classList.add('local-cast');
  const seed=[...id].reduce((v,c)=>(v*31+c.charCodeAt(0))%997,0);
  el.style.setProperty('--breath-time',(3+seed%17/10)+'s');
  el.style.setProperty('--breath-delay',-seed/220+'s');
 }
 el.style.backgroundImage='url('+art[sheet]+')';
 el.style.setProperty('--walk-height',size+'%');
 view.append(el);place(el,x,y,1,1,1);snapWalker(el);return el
}
// Round the rendered frame height to a device pixel while retaining the scene’s scale.
function snapWalker(el){
 const d=devicePixelRatio||1,pct=parseFloat(el.style.getPropertyValue('--walk-height'))||18;
 const height=Math.round(view.clientHeight*pct/100*d)/d;
 el.style.height=height+'px';el.classList.toggle('walker-small',height*d<112);
}
const snapWalkers=()=>document.querySelectorAll('.walker').forEach(snapWalker);
// Half steps select the in-between poses. Existing scripted pose 1 is still idle.
function partyStep(el,pace,moving,face,heading){
 const now=performance.now();
 if(el.lastFace&&el.lastFace!==face&&heading===1)el.turnUntil=now+70;
 el.lastFace=face;
 if(el.walking!==moving){
  el.walking=moving;
  el.classList.toggle('at-rest',!moving);
  if(!moving)el.settleUntil=now+85;
 }
 const turn=now<el.turnUntil;
 return [turn?1:moving?Math.floor(pace*8)%8/2:now<el.settleUntil?3:1,turn?3:heading];
}
function place(el,x,y,face,step,heading=1){
 el.homePose={x,y,face,heading};
 el.style.setProperty('--walk-x',x+'%');
 el.style.setProperty('--walk-y',y+'%');
 el.style.setProperty('--walk-facing',[1,3].includes(heading)?face:1);
 el.style.zIndex=String(Math.round(y*10));
 const party=el.classList.contains('party-walk');
 el.style.backgroundPosition=(party?Math.round(step*2)%8*100/7:step%4*100/3)+'% '+(heading*100/3)+'%';
 if(field?.area==='village'){el.style.setProperty('--walk-height',(17.8+(y-40)*.105)*(el.dataset.scale||1)+'%');if(el.isConnected)snapWalker(el)}
}
const skyGoal=()=>state.bramAtRail?'Walk west to Bram at the bridge rail. Ilyan can shelter him from the wind.':state.bossWon?'The gate is open. East lies the Grain Road; west is home. You can also practise with the sentinel.':state.mage?(state.warden?'Approach the eastern arch to face the sentinel.':'Approach the bronze warden by the sentinel’s hand.'):'Walk to Ilyan on the bridge.';
// Using a spot remembers it, so the talk marker over that person goes until they have something new to say.
function useSpot(f,s){
 if(s.when&&!s.when())return;
 f.vx=f.vy=0;f.next=f.target=f.tapSpot=null;
 if(Math.abs(s.x-f.x)>.25){
  f.face=Math.sign(s.x-f.x);f.heading=1;
  place(f.hero,f.x,f.y,f.face,1,1);
 }
 if(f.peakPeople)giveSpeakerSpace(f,false);
 (state.seen??={})[f.area+'|'+s.label]=1;
 save();
 if(/ledger|notice|order|letter/i.test(s.label))sfx('page');
 else if(/wheel|sluice|lever|winch/i.test(s.label))sfx('switch');
 else if(/door|tollhouse|crate/i.test(s.label))sfx('creak');
 s.act();
}
function spotAnchor(s){return s.el||(s.sprite?document.getElementById(s.sprite):null)}
function positionFieldPrompt(f){
 if(!f.prompt||f.prompt.hidden||mode!=='field')return FieldArt.placeMark(f);
 const fallback=panel.dataset.kind==='field'&&[...panel.querySelectorAll('.actions button')].find(b=>b.textContent===f.spot?.label);
 if(fallback)fallback.hidden=true;
 const stage=view.getBoundingClientRect(),frame=view.parentElement.getBoundingClientRect();
 const r=spotAnchor(f.spot)?.getBoundingClientRect();
 const x=r?r.left+r.width/2:stage.left+stage.width*f.spot.x/100;
 // Keep even low props (winches, sacks, landings) clear of the speaker's head.
 const head=f.hero.getBoundingClientRect();
 const y=Math.min(r?.top??stage.top+stage.height*((f.spot.y??f.y)-14)/100,head.top+head.height*.07);
 const width=f.prompt.offsetWidth,height=f.prompt.offsetHeight;
 const left=frame.left+8,right=frame.right-8;
 let px=clamp(x-width/2,left,right-width),py=Math.max(frame.top+height+8,y-7);
 const label=view.querySelector('.badge')?.getBoundingClientRect();
 if(label && px<label.right+6 && px+width>label.left && py-height<label.bottom+6 && py>label.top){
  if(label.right+6+width<=right)px=label.right+6;
  else py=label.bottom+height+6;
 }
 [px,py]=FieldArt.clearNeighbours(f,x,px,py,width,height,left,right,(label?.bottom||frame.top)+6);
 px=FieldArt.clearMark(f,x,px,py,width,height,left,right);
 // Keep travel prompts clear of the two fixed field controls.
 for(const button of [questToggle,skillsToggle]){
  const rect=button.getBoundingClientRect();
  if(rect.width&&px+width>rect.left-6&&py-height<rect.bottom+5&&py>rect.top-5){
   if(rect.left-width-6>=left)px=rect.left-width-6;
   else py=rect.bottom+height+5;
  }
 }
 f.prompt.style.setProperty('--prompt-tail',clamp(x-px,12,width-12)+'px');
 f.prompt.style.left=px-stage.left+'px';
 f.prompt.style.top=py-stage.top+'px';
 // While the Quest panel is open it offers the same action: a bubble half under it would only look broken.
 const P=panel.getBoundingClientRect(),q=f.prompt.getBoundingClientRect();
 const sign=f.readingSign?.el.querySelector('b');
 if(sign){
  const b=sign.getBoundingClientRect();
  sign.style.visibility=q.left<b.right+4&&q.right>b.left-4&&q.top<b.bottom+4&&q.bottom>b.top-4?'hidden':'';
 }
 f.prompt.classList.toggle('under-panel',!panel.classList.contains('compact-field')&&!!panel.offsetParent&&q.left<P.right&&q.right>P.left&&q.top<P.bottom&&q.bottom>P.top);
 if(fallback&&f.prompt.classList.contains('under-panel'))fallback.hidden=false;
 FieldArt.placeMark(f);
}
function updateFieldPrompt(f){
 const atStart=f.area==='village'&&!state.joined&&f.dist<1&&f.spot?.sprite==='n-bram';
 const text=!atStart&&f.spot&&(f.spot.prompt||f.spot.label);
 f.prompt.hidden=!text;FieldArt.sync(f);
 f.prompt.classList.toggle('reading-road',!!text&&f.area==='village'&&!!f.spot?.el?.classList.contains('signpost'));
 if(!text&&f.readingSign)f.readingSign.el.querySelector('b').style.visibility='';
 if(text){
  FieldArt.prompt(f,text);
  positionFieldPrompt(f);
 }
}
// A small speech marker over each person with something to say that the party hasn't heard yet.
function talkMarks(f=field){
 if(!f?.spots)return;const show=new Map();
 for(const s of f.spots){const el=spotAnchor(s);if(!el?.classList.contains('walker'))continue;
  show.set(el,show.get(el)||((!s.when||s.when())&&!state.seen?.[f.area+'|'+s.label]))}
 for(const [el,on] of show){let m=el.querySelector('.talk-mark');if(on&&!m){m=document.createElement('i');m.className='talk-mark';m.innerHTML=RoadArt.tile('talk');m.setAttribute('aria-hidden','true');el.append(m)}else if(!on&&m)m.remove()}}
function fieldText(message=''){
 field.hasNotice=!!message;
 const f=field,current=f.spot,spot=current?[[current.label,()=>{if(mode==='field'&&f.spot===current)useSpot(f,current)}]]:[];
 updateFieldPrompt(f);
 if(STEPPE.includes(f.area))return Glass.text(f,message,spot);
 if(PEAKS.includes(f.area))return Frost.text(f,message,spot);
 if(CONCORD.includes(f.area))return concordFieldText(f,message,spot);
 if(DROWNED.includes(f.area))return drownFieldText(f,message,spot);
 if(SALTMERE.includes(f.area))return saltFieldText(f,message,spot);

 if(f.area==='village'&&!state.joined&&f.dist<1&&current?.sprite==='n-bram')spot.length=0;
 if(VALE.includes(f.area))return valeFieldText(f,message,spot);
 if(f.area==='grain'){const [name,goal]=grainGoal();controls('Part III · The Grain Road',name,message||guide()?.text||goal,spot);return}
 let name=state.bramAtRail?'A hand on the rail':state.bossWon?'The light beyond the sea':state.mage?(state.warden?'Hold the eastern gate':'The gate’s warden'):'The eastern crossing';
 let goal=guide()?.text||skyGoal();
 controls('Part II · The sky road',name,message||goal,spot.length?spot:state.bossWon?[['Practise sentinel battle',()=>startEncounter(true)],['Title screen',()=>{persistField();title()}]]:[]);
}
const questToggle=document.querySelector('#quest-toggle');
function fieldWarningPriority(f){
 return !f.hasNotice&&state.joined&&f.banner&&!f.banner.hidden&&!panel.querySelector('.actions button:not([hidden])')
}
function showObjective(open) {
 const auto=field.goalStart!==null;
 // Explicitly opened quests, story notes and alternative actions take priority.
 if(auto&&fieldWarningPriority(field))open=false;
 field.showGoal=open;
 const heading=panel.querySelector('h2');
 if(heading&&heading.textContent.toLowerCase()===areas[field.area].name.toLowerCase())heading.textContent='Current objective';
 panel.classList.toggle('field-brief',heading?.textContent==='Current objective');
 questToggle.setAttribute('aria-expanded',String(open));
 panel.classList.toggle('compact-field',!open);
 positionFieldPrompt(field);
}
questToggle.addEventListener('click',()=>{if(mode==='field'){field.goalStart=null;showObjective(!field.showGoal)}});
function controlsHint(){
 showObjective(field.showGoal!==false);
 positionFieldPrompt(field);
 if(state.v?.trimNote)trimNotice();else if(pendingLevelUp!==null)levelUp(pendingLevelUp);
 const tip=matchMedia('(pointer:coarse)').matches?'Tap to walk or drag to steer':'Move with arrows or WASD · E to interact';
 hint.textContent=tip;if(state.joined||field.area!=='village')return;const t=document.createElement('small');t.className='controls-hint';t.textContent=tip;panel.append(t)
}
const fieldAtlases=['objects','finds','vale','city'].map(name=>{
 const key='field20-'+name;art[key]='assets/field20/'+name+'.webp';return key
});
function fieldNeeds(area){return [...fieldAtlases,...Hearth.needsFor(area),...needs[area],...(SALTMERE.includes(area)?saltNeeds(area):[]),...(DROWNED.includes(area)?drownNeeds(area):[]),...(area==='village'&&state.ch3done?['pellSteps','wennaSteps','pipSteps']:[])]}
function openField(area,edge=null,msg='',after=null){gate(fieldNeeds(area),()=>{openFieldNow(area,edge,msg);after?.();preloadNear(area)})}
function openFieldNow(area,edge=null,msg=''){
 const previousArea=view.classList.contains('field')?field?.area:null;
 cancelAnimationFrame(raf);const a=areas[area],savedPos=state.position?.area===area&&edge===null?state.position:null;
 const upper=area==="fSpan"&&!!savedPos?.upper&&!!state.frostbell?.winch;
 const x=clamp(edge??savedPos?.x??a.start,3,area==='grain'?grainLimit():97),y0=savedPos?.y??(area==='grain'&&x>76?64:a.feet),fl=area==="fSpan"?{back:a.top,front:a.bottom}:floorOf(area,x,y0),y=upper?53:clamp(y0,fl.back,fl.front);
 state.scene=area;LivingWorld.enter(area);mode='field';score.field(area);screen(a.art,a.name);view.classList.add('field');view.dataset.area=area;document.querySelector('header small').textContent=area==='grain'?'PROLOGUE · PART III':area==='sky'?'PROLOGUE · PART II':'PROLOGUE · PART I';
 const f=field={area,upper,x:upper?clamp(x,25,75):x,y,vx:0,vy:0,face:x>50?-1:1,target:null,dist:0,trail:[],followers:[],npcs:[],signs:[],spots:[],spot:null,last:0,lastSave:0,showGoal:true,goalStart:0,drag:null,pace:0,partyMotion:[]};
 f.heading=area==='village'?0:1;
 f.hero=walker('walker-rowan','townSteps',x,y,a.size);
 // Only Rowan and Mara walk the field: a longer line crowds a phone screen and mixes with the townsfolk.
 // Everyone else is still in the party, in battle and in conversation.
 if(state.joined)f.followers.push(walker('walker-mara','maraSteps',x-5,y,a.size));
 else if(area==='village'){
  f.npc=walker('forge-smith','maraSteps',76,52,20);
  place(f.npc,76,52,-1,1);
  f.npc.insertAdjacentHTML('beforeend','<i class="parcel-star" aria-hidden="true">◆</i>');
 }
 if(SALTMERE.includes(area))setupSalt(f);
 if(STEPPE.includes(area))Glass.setup(f);
 if(PEAKS.includes(area))Frost.setup(f);
 if(CONCORD.includes(area))setupConcord(f);
 if(DROWNED.includes(area))setupDrowned(f);
 if(area==='grain')setupGrain(f);if(VALE.includes(area))setupVale(f);
 else if(area==='sky'&&!state.mage)f.npc=walker('gate-ilyan','ilyanSteps',52,55,a.size);
 if(area==='sky'&&!state.warden&&!state.bossWon){
  if(!state.mage||state.bramAtRail){
   const bram=npc('bridge-bram','bramSteps',33,55,1);
   if(state.bramAtRail){
    npc('bridge-ilyan','ilyanSteps',44,54,-1);
    f.spots.push({x:33,y:56,r:6,el:bram,label:'Ilyan · Shelter Bram from the wind',act:shelterBram});
   }
  }else f.wolf=wardenUnit();
 }
 if(area==='sky'){const w=unit('watcher','bronze',81,44,39);if(state.bossWon)w.classList.add('dormant');if(state.ended)lights()}
 Hearth.mount(f);
 fitStage();snapWalkers();
 setFollowerSpacing(f);
 const trailLength=Math.ceil(f.spacing*f.followers.length+2);
 for(let d=-trailLength;d<=0;d++)f.trail.push({x:clamp(x+d*f.face,1,99),y,face:f.face,d});
 if(f.wolf||(area==='sky'&&state.warden&&!state.bossWon)){
  f.banner=document.createElement('div');f.banner.className='nearby';f.banner.setAttribute('role','status');
  f.banner.textContent='Enemy nearby · '+(area==='grain'?(state.wolfDown?'Captain Harrow':'Road wolf'):f.wolf?'Bronze warden':'Bronze sentinel');f.banner.hidden=true;view.append(f.banner);
 }
 // Arriving at an edge, the party walks in far enough for everyone to be on screen.
 const room=Math.min(32,f.spacing*f.followers.length+8);
 if(f.followers.length&&(x<room||x>100-room)){const dir=x<room?1:-1;let tx=dir>0?room:100-room;
  // Walk in only as far as is safe: stop short of any foe so arriving never starts a fight.
  for(const o of f.foes||[]){if(o.band&&(y<o.band[0]||y>o.band[1]))continue;const lim=o.x-dir*(o.stop+4);if(dir*(tx-lim)>0)tx=lim}
  if(dir*(tx-x)>2){const fl2=floorOf(area,tx,y);f.arrive={x:tx,y:clamp(y,fl2.back,fl2.front)};f.target={...f.arrive,auto:1}}}
 const prompt=f.prompt=document.createElement('button');
 prompt.type='button';prompt.className='field-prompt';prompt.hidden=true;
 prompt.addEventListener('pointerdown',e=>e.stopPropagation());
 prompt.addEventListener('click',()=>{
  if(mode!=='field'||field!==f||!f.spot)return;
  f.target=f.next=f.tapSpot=null;f.vx=f.vy=0;
  persistField();useSpot(f,f.spot);
 });
 view.append(prompt);Trails.mount(f);LivingWorld.start(f);FieldArt.enter(f,previousArea);
 setFieldSpot(f,spotAt(f,x,y));f.cam=null;camera(f);panelSide(f);updateRouteLabel(f);talkMarks(f);
 fieldText(msg||f.firstNote||'');controlsHint();persistField();
 function aim(e){const r=view.getBoundingClientRect(),x=clamp((e.clientX-r.left)*100/r.width,1,99),raw=(e.clientY-r.top)*100/r.height;if(area==='riverside')return riverAim(f,x,raw);const tx=keepOnStage(f,area==='grain'?Math.min(x,grainLimit()):x),floor=floorOf(area,tx,f.y);f.next=null;f.target={x:tx,y:clamp(raw,floor.back,floor.front)}}
 view.onpointerdown=e=>{if(mode!=='field'||!e.isPrimary)return;view.querySelector('.walk-mark')?.remove();f.tapSpot=null;f.dragStart={x:e.clientX,y:e.clientY};f.steering=false;f.drag=e.pointerId;view.setPointerCapture(e.pointerId);aim(e)};
 view.onpointermove=e=>{if(e.pointerId===f.drag){if(Math.hypot(e.clientX-f.dragStart.x,e.clientY-f.dragStart.y)>8)f.steering=true;aim(e)}};
 view.onpointerup=e=>{if(e.pointerId!==f.drag)return;f.drag=null;if(f.steering){f.target=f.next=f.tapSpot=null;f.vx=f.vy=0}else {
  if(area==='village')aimAtVillager(f,e);
  if(VALE.includes(area)&&!f.tapSpot)aimAtProp(f,e);
  if(REGIONS.includes(area)||area==='sky'||area==='grain')aimAtFieldObject(f,e);
  FieldArt.aim(f,e);
  if(f.tapSpot&&!f.next&&area!=='riverside')approachSpot(f,f.tapSpot);
  const end=f.next || f.target;
  if(end){const lane=floorOf(area,end.x,end.y);end.y=clamp(end.y,lane.back,lane.front)}
  if(end){const mark=document.createElement('i');mark.className='walk-mark';mark.setAttribute('aria-hidden','true');mark.style.left=end.x+'%';mark.style.top=end.y+'%';view.append(mark);setTimeout(()=>mark.remove(),850)}
 }};view.onpointercancel=()=>{f.drag=null;f.target=f.next=f.tapSpot=null;f.vx=f.vy=0};
 raf=requestAnimationFrame(tick)
}
// Touch layouts: size the stage so the art keeps its shape and the walkable ground ends above the command panel.
// It pans when wider than the screen and crops sky at the top when the screen is very wide.
const ratios={village:2,mill:1360/726,sky:2,grain:2},fronts={village:.96,mill:.82,sky:.64,grain:.8};
const touchLayout=matchMedia('(pointer:coarse),(max-width:950px)');
function fitStage(){
 if(!field||!view.classList.contains('field'))return;const st=view.style;
 if(!touchLayout.matches){for(const k of ['--stage-w','--stage-h','--stage-top'])st.removeProperty(k);return}
 const W=view.parentElement.clientWidth,H=view.parentElement.clientHeight,ratio=ratios[field.area],front=fronts[field.area];
 const avail=Math.max(80,H-Math.min(96,H*.13));
 const h=Math.max(W/ratio,avail/front,H)*(field.area==='grain'&&W>H?1.17:1); // at least the frame's height, so squarer screens (a foldable, an iPad) show no empty band
 st.setProperty('--stage-h',Math.round(h)+'px');st.setProperty('--stage-w',Math.round(h*ratio)+'px');st.setProperty('--stage-top',Math.round(Math.max(H-h,Math.min(0,avail-front*h)))+'px'); // never lift the picture off the bottom edge
}
function setFollowerSpacing(f){
 f.spacing=clamp(f.hero.offsetWidth/view.clientWidth*78,6,15);
}
addEventListener('resize',()=>{
 if(field&&view.classList.contains('field')&&['field','dialog','camp'].includes(mode)){
  fitStage();snapWalkers();setFollowerSpacing(field);camera(field);positionFieldPrompt(field);
 }
});
// Portrait stage camera: keep the party in view, or look at a point of interest during a scene.
function camera(f,dt=1,at=null){
 const fw=view.parentElement.clientWidth,vw=view.offsetWidth,badge=view.querySelector('.badge');
 if(f.banner&&f.bannerWidth!==fw){f.bannerWidth=fw;f.banner.style.setProperty('--frame-width',fw+'px')}
 if(vw<=fw+2){if(f.cam){f.cam=0;view.style.removeProperty('--cam');if(badge)badge.style.left='';if(f.banner)f.banner.style.left=''}return}
 // Follow Rowan, but shift just enough to keep the followers on screen too. When the whole party can't fit,
 // Rowan stays just inside the edge and as much of the party as possible shows behind him.
 let aim=at??f.x;
 if(at==null){const xs=(f.partyMotion||[]).map(m=>m?.x).filter(Number.isFinite);
  if(xs.length){const seen=fw/vw*100,edge=Math.max(seen*.08,3),lo=Math.min(f.x,...xs),hi=Math.max(f.x,...xs);
   aim=hi-lo<=seen-2*edge?clamp(f.x,hi+edge-seen/2,lo-edge+seen/2):clamp((lo+hi)/2,f.x+edge-seen/2,f.x-edge+seen/2)}}
 const want=clamp(aim/100*vw-fw/2,0,vw-fw);
 f.cam=f.cam==null||dt>=1?want:f.cam+(want-f.cam)*(1-Math.exp(-9*dt));
 const offset=Math.round(f.cam), moved=view.style.getPropertyValue('--cam')!==(-offset)+'px';
 view.style.setProperty('--cam',(-offset)+'px');if(badge)badge.style.left=(offset+8)+'px';if(f.banner)f.banner.style.left=(offset+fw/2)+'px';if(moved)positionFieldPrompt(f)
}
// The field note sits on the side of the screen away from the party, so it never hides them.
function panelSide(f){
 const fr=view.parentElement,w=fr.clientWidth,vw=view.offsetWidth;
 const sx=(f.x/100*vw-(f.cam||0))/w;
 // Keep a nearby discovery on the same side of the note as the party.
 // The usual dead zone still prevents flipping as Rowan takes a step.
 if(sx>.58)fr.classList.add('panel-left');
 else if(sx<.42)fr.classList.remove('panel-left');
 else if(f.trailMarkers){
  const marker=f.trailMarkers.find(m=>m.el.classList.contains('trail-find')&&Math.abs(m.x-f.x)<=13);
  if(marker){
   const pos=(marker.x/100*vw-(f.cam||0))/w;
   if(pos<.47)fr.classList.remove('panel-left');
   else if(pos>.53)fr.classList.add('panel-left');
  }
 }
}
function look(x=null){if(!field||mode==='field'&&x!==null)return;view.style.transition='transform 1.1s ease-in-out';camera(field,1,x);setTimeout(()=>view.style.transition='',1150)}
// Walkable band for each point along an area. The Grain Road climbs onto the bridge deck past the gate.
// Ground footprints in stage percentages, independent of screen zoom. Each entry
// describes left/right edges, the nearest safe foot line and a short approach.
// Only solid bases divert the path. Signs, coins, marks and flat hatches stay passable.
// Pick the near side first. Keep the endpoint within the actual interaction
// radius even when a narrow lane or the edge of the stage limits approach.
function approachSpot(f,s){
 const reach=Math.max(0,s.r-.2),side=f.x<s.x?-1:1;
 const width=(spotAnchor(s)?.offsetWidth||0)*50/view.clientWidth;
 const gap=Math.min(reach,Math.max(2.5,width+1.6,Math.abs(f.target.x-s.x)));
 for(const offset of [gap*side,-gap*side,0]){
  const x=keepOnStage(f,clamp(s.x+offset,2,98));
  const lane=floorOf(f.area,x,s.y),y=clamp(s.y,lane.back,lane.front);
  if(Math.abs(y-s.y)<10.9&&Math.abs(x-s.x)<=s.r){f.target={x,y};return}
 }
}
function solidBases(area){
 const v=state.v||{},s=state.saltmere||{},d=state.drowned||{};
 switch(area){
 case 'village':return v.flour?[[49,v.horse?72:64,50,6]]:[];
 case 'cartroad':return [[12,19,83,4]];
 case 'riverside':return [[v.wheel?8:12,v.wheel?18:21,74,3]];
 case 'pond':return [
  ...(!v.flourSent?[[15,33,70,6]]:[]),
  ...(!v.hounds?[[54,66,65,4]]:v.horse==='saved'&&!v.flourSent?[[7,18,70,5]]:[])];
 case 'mill':return [[46,51,73,3]];
 case 'tollhouse':return [[23,44,76,5],[46,58,76,4],[71,82,76,4]];
 case 'grain':return [[6,20,74,4],[25,39,74,4],[42,56,74,4]];
 case 'saltVillage':return [[65,72,76,3],...(state.choice==='family'?[]:[[72,85,76,3]])];
 case 'saltFlats':return [[39,55,78,4]];
 case 'saltHarbour':return [[13,20,78,3],...(s.recruit==='pell'?[[s.stores?26:23,s.stores?32:29,78,3]]:[])];
 case 'saltLight':return s.cantor?[]:[[52,58,78,3]];
 case 'dChannel':return d.ione&&!d.stores&&s.recruit==='pell'?[[73,79,73,3]]:[];
 case 'dGallery':return d.ione&&!d.stores&&s.recruit==='wenna'?[[76,82,70,3]]:[];
 case 'cRow':return city().bunk?[]:[[61,67,79,4]];
 case 'cFoundry':return [[41,59,87,5]];
 case 'cHall':return [[69,94,82,5]];
 case 'dPipes':return d.tide==='low'?[]:[[38,44,56.5,2],[59,65,56.5,2]];
 case 'dVaults':return d.divers&&d.ledger&&d.tide==='low'?[[8,17,71,3],[40,47,71,3]]:[];
 default:return [];
 }
}
function floorOf(area,x,y){
 const lane=terrainLane(area,x,y);
 if(area==='riverside'&&lane.back>80)return lane;
 let back=lane.back;
 for(const [left,right,feet,ramp] of solidBases(area)){
  const t=clamp(1-Math.max(left-x,x-right,0)/ramp,0,1);
  back=Math.max(back,lane.back+(feet-lane.back)*t*t*(3-2*t));
 }
 return {back:Math.min(back,lane.front),front:lane.front};
}
function terrainLane(area,x,y){
 if(area==='fSpan'&&field?.upper)return {back:53,front:53};
 if(area==='village')return townFloor(x);
 if(area==='riverside')return riverFloor(x,y);
 const a=areas[area];
 if(area==='grain'){
  const t=clamp((x-76)/6,0,1);
  return {back:a.top-3*t,front:a.bottom-10*t};
 }
 // Keep the mill's through-route on the main deck, behind the shortcut's raised hinge.
 const front=area==='mill'?a.bottom-3*clamp((32-x)/5,0,1):a.bottom;
 return {back:a.top,front};
}
function townFloor(x){
 const left=Math.max(0,1-x/28),right=Math.max(0,(x-65)/35);
 return {back:39+left*13+right*3,front:91-left*13-right*27}
}
// Edges without an exit stop the party while the whole figure is still on the stage.
function edgeOpen(f,side,y){if(STEPPE.includes(f.area))return !!Glass.exit(f.area,side);if(PEAKS.includes(f.area))return !!Frost.exit(f.area,side);if(SALTMERE.includes(f.area))return !!saltExit(f.area,side);if(CONCORD.includes(f.area))return !!concordExit(f.area,side);if(DROWNED.includes(f.area))return !!drownExit(f.area,side);if(VALE.includes(f.area))return !!valeExit(f,side<0?0:100,y);if(f.area==='grain'||f.area==='sky')return side<0||(f.area==='sky'?!!state.ended:!!state.mark);return false}
function keepOnStage(f,nx){
 if(f.upper)return clamp(nx,25,75);
 const half=f.hero.offsetHeight*.32/view.clientWidth*100;
 if(nx<half&&nx<f.x&&!edgeOpen(f,-1,f.y))return Math.min(f.x,half);
 if(nx>100-half&&nx>f.x&&!edgeOpen(f,1,f.y))return Math.max(f.x,100-half);
 return nx
}
function warn(f,on){
 if(!f.banner||f.banner.hidden===!on)return;
 f.banner.hidden=!on;
}
function tick(now){
 if(mode!=='field')return;
 const f=field,a=areas[f.area],dt=Math.min(.032,(now-(f.last||now))/1000);f.last=now;
 // an arrival scene pauses the walk in; it carries on afterwards unless the player has moved
 if(f.arrive){const ad=f.arrive.x<50?1:-1;if((f.target&&!f.target.auto)||f.drag!=null||ad*(f.x-f.arrive.x)>=-.3)f.arrive=null;else if(!held.size&&!f.target)f.target={...f.arrive,auto:1}}
 let dx=Number(held.has('right'))-Number(held.has('left')),dy=Number(held.has('down'))-Number(held.has('up'));
 let nxSnap=null;const ratio=view.clientWidth/view.clientHeight;let speed=20;
 if(f.area==='village')speed=16+(f.y-40)*.08;
 if(dx||dy){f.target=f.next=f.tapSpot=null}else if(f.target){
 // A tap on an object ends on its accessible side, including chained stair taps.
 const lane=floorOf(f.area,f.target.x,f.target.y);
 f.target.y=clamp(f.target.y,lane.back,lane.front);
 dx=f.target.x-f.x;dy=(f.target.y-f.y)/ratio;let d=Math.hypot(dx,dy);
 if(d<.08){nxSnap=f.target;f.target=null;dx=dy=0;f.vx=f.vy=0}else speed=Math.min(speed,Math.sqrt(2*95*d))
 }
 const len=Math.hypot(dx,dy)||1,k=1-Math.exp(-(dx||dy?(dx*f.vx+dy*f.vy<0?42:20):56)*dt);
 f.vx+=(speed*dx/len-f.vx)*k;f.vy+=(speed*dy/len-f.vy)*k;
 let nx=clamp(f.x+f.vx*dt,1,f.area==='grain'?grainLimit():99);if(f.area==='riverside')nx=riverX(f,nx);nx=keepOnStage(f,nx);let fl=floorOf(f.area,nx,f.y),ny=clamp(f.y+f.vy*dt*ratio,fl.back,fl.front);
 if(f.target&&Math.abs(f.target.x-f.x)<=Math.abs(f.vx*dt)+.08&&(f.target.x-f.x)*(f.target.x-nx)+(f.target.y-f.y)*(f.target.y-ny)/(ratio*ratio)<=0){nx=f.target.x;ny=f.target.y;f.target=null;f.vx=f.vy=0}
 if(nxSnap){nx=nxSnap.x;ny=nxSnap.y}
 // Arrival snapping and inertial steering must obey the same limits as keys.
 nx=keepOnStage(f,nx);
 if(f.area==='grain')nx=Math.min(nx,grainLimit());
 if(f.area==='riverside')nx=riverX(f,nx);
 if(f.area==='saltFlats'&&!salt().northDry&&nx>43){nx=43;f.target=null;f.vx=0}
 if(f.area==='fBelow'&&!state.frostbell?.service&&nx>48){nx=48;f.target=f.tapSpot=null;f.vx=0}
 let alertWolf=false;
 if(f.wolf&&(f.wolf.naturalWidth||f.wolf.classList.contains('walker'))){
  const box=view.getBoundingClientRect(),wolf=f.wolf.getBoundingClientRect(),body=f.hero.getBoundingClientRect();
  const stop=(wolf.left-box.left-body.width/2-Math.max(12,box.width*.035))*100/box.width;
  warn(f,f.area==='grain'?nx>=stop-9&&(state.metTessa||state.wolfDown)&&!spotAt(f,nx,ny):nx>=stop-28);if(nx>=stop&&f.vx>0){nx=Math.max(3,stop);f.target=null;f.vx=f.vy=0;alertWolf=true}
 }
 if(f.area==='sky'&&f.banner&&!f.wolf)warn(f,nx>66&&!state.bramAtRail);
 let engage=null;if(f.foes){const g=valeGuard(f,nx,ny);nx=g.x;ny=g.y;engage=g.engage}
 const endLane=floorOf(f.area,nx,ny);
 ny=clamp(ny,endLane.back,endLane.front);
 const travel=Math.hypot(nx-f.x,(ny-f.y)/ratio);if(Math.abs(f.vx)>1)f.face=Math.sign(f.vx);
 f.x=nx;f.y=ny;f.dist+=travel;updateRouteLabel(f);
 if(f.showGoal&&f.goalStart!==null&&fieldWarningPriority(f))showObjective(false);
 if(f.showGoal&&f.goalStart!==null&&f.dist-f.goalStart>(f.area==='village'?3:5)){showObjective(false);f.goalStart=null}
 const moving=travel>.004,ax=Math.abs(f.vx),ay=Math.abs(f.vy);
 if(moving)f.heading=ay>ax*1.35?(f.vy<0?2:0):f.vy>0&&ay>ax*.42?3:1;
 if(f.dist-f.trail.at(-1).d>.15){f.trail.push({x:nx,y:ny,face:f.face,heading:f.heading,d:f.dist});while(f.trail.length>2&&f.trail[1].d<f.dist-f.spacing*f.followers.length-2)f.trail.shift()}
 // Advance the gait in proportion to leg length on screen, including after rotation.
 const stride=Math.max(1,f.hero.offsetHeight/view.clientWidth*100*.49);
 const oldBeat=Math.floor(f.pace*2);f.pace+=travel/stride;
 if(moving&&oldBeat!==Math.floor(f.pace*2))sfx(oldBeat%2?'step2':'step');
 const [step,poseHeading]=partyStep(f.hero,f.pace,moving,f.face,f.heading);
 place(f.hero,nx,ny,f.face,step,poseHeading);camera(f,dt);panelSide(f);
 const ahead=[{x:nx,y:ny}];
 f.followers.forEach((el,i)=>{
  const want=f.dist-(i+1)*f.spacing;
  let j=f.trail.findIndex(point=>point.d>=want);
  if(j<0)j=f.trail.length-1;
  const end=f.trail[j],start=f.trail[Math.max(0,j-1)];
  const t=clamp((want-start.d)/(end.d-start.d||1),0,1);
  const x=start.x+(end.x-start.x)*t, baseY=start.y+(end.y-start.y)*t;
  const track=f.partyMotion[i]??={x,y:baseY,offset:0,pace:i*.33,heading:end.heading??1,face:end.face,side:0};
  const floor=floorOf(f.area,x,baseY);
  // On a hairpin the lead and trailing paths meet. Step to the open side of the path.
  let urgency=0;
  for(const other of ahead){
   const dist=Math.hypot(x-other.x,(baseY-other.y)/ratio);
   urgency=Math.max(urgency,clamp(1-dist/(f.spacing*.94),0,1));
  }
  if(urgency>0&&!track.side)track.side=baseY-floor.back>floor.front-baseY?-1:1;
  if(!urgency&&Math.abs(track.offset)<.08)track.side=0;
  const offset=track.side*Math.sin(urgency*Math.PI/2)*Math.min(el.offsetHeight/view.clientHeight*46,13);
  track.offset+=(offset-track.offset)*(1-Math.exp(-18*dt));
  const y=clamp(baseY+track.offset,floor.back,floor.front);
  const vx=x-track.x,vy=(y-track.y)/ratio,ds=Math.hypot(vx,vy);
  if(ds>.003){
   if(Math.abs(vx)>.003)track.face=Math.sign(vx);
   track.heading=Math.abs(vy)>Math.abs(vx)*1.35?(vy<0?2:0):vy>Math.abs(vx)*.42?3:1;
   track.pace+=ds/Math.max(1,el.offsetHeight/view.clientWidth*100*.49)
  }
  place(el,x,y,track.face,...partyStep(el,track.pace,ds>.003,track.face,track.heading));
  track.x=x;track.y=y;ahead.push({x,y});
 });
 if(!moving&&f.wasMoving)persistField();
 if(moving!==f.wasMoving||!f.settled){
  giveSpeakerSpace(f,moving);
  f.settled=true;
 }
 if(!f.nextLook||now>=f.nextLook||moving!==f.wasMoving){
  f.nextLook=now+80;
  if(f.guideAnchor&&(moving||moving!==f.wasMoving||f.guideAnchor.classList.contains('walker')))FieldArt.placeMark(f);
  for(const actor of f.npcs)noticeTraveller(actor,f,now,ratio);
  if(f.npc)noticeTraveller(f.npc,f,now,ratio);
 }
 f.wasMoving=moving;
 if(now-f.lastSave>850&&travel>.008){persistField();f.lastSave=now}
 const spot=spotAt(f,nx,ny);
 if(f.tapSpot && !f.next && !engage && !f.target && !held.size){
  const chosen=f.tapSpot;f.tapSpot=null;
  if(Math.abs(nx-chosen.x)<=chosen.r && Math.abs(ny-chosen.y)<11 && (!chosen.when||chosen.when())){
   persistField();useSpot(f,chosen);return;
  }
 }
 if(spot!==f.spot||(f.area==='village'&&spot?.sprite==='n-bram'&&f.prompt.hidden&&f.dist>=1)){setFieldSpot(f,spot);fieldText();controlsHint()}
 if(f.area==='grain'){
  const district=nx<48?'Waiting Wagons':nx>54?'Toll Approach':(f.district||'Waiting Wagons');
  if(district&&f.district!==district){
   f.district=district;
   const badge=view.querySelector('.badge');
   if(badge)badge.textContent='Grain Road · '+district;
  }
  if(nx<2.5)return openField('sky',94);
  if(!state.metTessa&&nx>22){place(f.hero,nx,ny,1,1,1);return say(tessaIntro(),()=>{state.metTessa=true;state.position={area:'grain',x:nx,y:ny};save();openField('grain')})}
  if(state.tessa&&!state.choice&&nx>55)return gateScene(nx,ny);
  if(state.mark&&nx>94.5)return state.ch3done?enterSaltmere():chapterThreeEnd();
 }
 if(SALTMERE.includes(f.area)&&saltTick(f,engage))return;
 if(STEPPE.includes(f.area)&&Glass.tick(f))return;
 if(PEAKS.includes(f.area)&&Frost.tick(f,engage))return;
 if(CONCORD.includes(f.area)&&concordTick(f,engage))return;
 if(DROWNED.includes(f.area)&&drownTick(f,engage))return;
 if(VALE.includes(f.area)&&valeTick(f,nx,ny,engage))return;
 if(alertWolf){
  mode='approach';f.prompt.hidden=true;held.clear();place(f.hero,nx,ny,1,0);f.wolf.classList.add('warning');
  if(f.area==='grain'){const k=state.wolfDown?'harrow':'wolf';setTimeout(()=>{if(mode==='approach')startRoad(k)},480);return}
  state.scene='warden';save();setTimeout(()=>{if(mode==='approach')startEncounter(false,true)},480);return
 }
 if(f.area==='sky'&&nx<2.5)return openField('mill',94);
 if(f.area==='sky'&&state.ended&&nx>97)return state.ch3?openField('grain',4):chapterThree();
 if(f.area==='sky'&&!state.mage&&nx>46){place(f.hero,nx,ny,1,1,1);return say(gatekeeper,()=>{state.mage=true;state.bramAtRail=true;state.position={area:'sky',x:nx,y:ny};save();openField('sky')})}
 if(f.area==='sky'&&state.mage&&state.warden&&!state.bossWon&&nx>80){state.scene='sentinel';save();return startEncounter(true)}
 raf=requestAnimationFrame(tick)
}
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
document.addEventListener('keydown',e=>{if(mode==='field'&&keys[e.code]){e.preventDefault();held.add(keys[e.code])}
 else if(mode==='field'&&field?.spot&&(['KeyE','Enter','Space'].includes(e.code)||e.key==='e'||e.key==='E')&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();useSpot(field,field.spot)}});
document.addEventListener('keyup',e=>{if(keys[e.code])held.delete(keys[e.code])});window.addEventListener('blur',()=>held.clear());
function upgrade(){
 gate(['forge'],()=>{
  mode='upgrade';
  screen('forge');
  view.classList.add('technique-scene');
  controls('Mara’s forge · signature technique','The bronze tooth','The wolf’s bronze tooth sits on the bench while Mara reforges her hammer head. Choose the technique she takes onto the sky road.',[
   ['Learn Sunder',()=>learn('Sunder')],['Learn Fault Line',()=>learn('Fault Line')]
  ]);
  const details=['Crack armour. Hit for 19, then add 5 damage to the next two hits.','Strike for 27 damage at once and break shields.'];
  panel.querySelectorAll('button').forEach((button,i)=>{
   const note=document.createElement('small');
   note.textContent=details[i];
   button.append(note);
  });
 });
}
function learn(s){state.upgrade=s;save();toothScene()}
function beacon(){state.bossWon=true;state.mage=true;state.scene='beacon';save();openField('sky',70,'',()=>say(finale,chapterEnd))}

// ───────── Chapter III · The Grain Road ─────────
const TESSA={who:'Tessa',face:'tessaFace'},VOSS={who:'The Warden',face:'vossFace'},HARROW={who:'Captain Harrow',face:'harrowFace'},PELL={who:'Pell'},WENNA={who:'Wenna'},BRAM={who:'Bram'};
// Voss's signal: low, low, high. Gold rings from the tower and a caption, so it is just as clear with the sound off.
// Keep the three beats attached to the scene, including during fast dialogue skips.
function bellSignal(x=90.8,y=21){
 sfx('bell');
 view.querySelector('.bell-signal')?.remove();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const signal=document.createElement('div');
 signal.className='bell-signal';
 signal.style.left=x+'%';signal.style.top=y+'%';
 signal.setAttribute('aria-hidden','true');
 view.append(signal);
 for(let i=0;i<3;i++){
  const pulse=document.createElement('div');
  pulse.innerHTML=`<svg viewBox="-60 -60 120 120" fill="none">
   <g stroke-linecap="round">
    <path d="M-29 -18A34 34 0 0 0 -29 18 M29 -18A34 34 0 0 1 29 18" stroke="#d2792a" stroke-width="4"/>
    <path d="M-29 -18A34 34 0 0 0 -29 18 M29 -18A34 34 0 0 1 29 18" stroke="#fff2a6" stroke-width="2.2"/>
    <path d="M-40 -20Q-50 0 -40 20 M40 -20Q50 0 40 20" stroke="#ffd078" stroke-width="1.4"/>
   </g>
   <path fill="#fffad0" d="M-36 -35l2 7 6 2 -6 2 -2 7 -2 -7 -6 -2 6 -2Z M37 17l2 7 6 2 -6 2 -2 7 -2 -7 -6 -2 6 -2Z"/>
  </svg>`;
  signal.append(pulse);
  const size=i===2?1.23:1;
  const motion=pulse.animate([
   {opacity:0,transform:reduced?'none':'scale(.54)'},
   {opacity:1,offset:.18},
   {opacity:0,transform:reduced?'none':'scale('+size+')'}
  ],{delay:i*750,duration:reduced?500:820,easing:'ease-out'});
  motion.onfinish=()=>{pulse.remove();if(i===2)signal.remove()}
 }
}
function showVoss(on=true){let v=view.querySelector('.voss');if(!on){v?.animate([{opacity:1},{opacity:0}],{duration:900}).finished.then(()=>v.remove());return}
 if(v)return;v=walker('n-voss','vossSteps',103,62.5,21);v.classList.add('voss');let x=103,step=0;const t=setInterval(()=>{if(!v.isConnected)return clearInterval(t);x=Math.max(90.5,x-.4);step+=.5;if(x<=90.5){clearInterval(t);place(v,x,62.5,1,1,0)}else place(v,x,62.5,-1,step,1)},45)}
// At rest a speaker takes a half-step to the open side. Leave their interaction
// coordinates fixed so walking past, approaching by tap and save/resume agree.
// Keep reactions cosmetic. Quest anchors, pathing and script poses stay fixed.
const quietCast=matchMedia('(prefers-reduced-motion: reduce)');
function noticeTraveller(el,f,now,ratio){
 const home=el.homePose;
 if(!home||!el.isConnected||el.classList.contains('warning'))return;
 const dx=f.x-home.x-(parseFloat(el.style.getPropertyValue('--aside'))||0);
 const dy=(f.y-home.y)/ratio,dist=Math.hypot(dx,dy);
 const guard=/guard|warden|harrow/.test(el.dataset.travelSheet);
 const nearby=el.classList.contains('interact-ready')||dist<(guard?12:9)+(el.attentive?2:0);
 if(!nearby&&!el.attentive){el.noticeAt=0;return}
 if(nearby&&!el.attentive){
  if(!el.noticeAt)el.noticeAt=now+(guard?75:145);
  if(now<el.noticeAt&&!el.classList.contains('interact-ready'))return;
 }
 let face=home.face,row=home.heading;
 if(nearby){
  face=Math.abs(dx)<.9?(el.lookFace||face):Math.sign(dx);
  row=dy>Math.abs(dx)*1.45?0:dy>Math.abs(dx)*.38?3:1;
  if(el.attentive&&now<el.holdPose)return;
 }else el.noticeAt=0;
 if(el.attentive!==nearby||face!==el.lookFace||row!==el.lookRow){
  el.holdPose=now+260;
  el.classList.toggle('listening',nearby);
  if(nearby&&!el.attentive&&!guard&&!quietCast.matches)
   el.animate([{scale:'1 1'},{scale:'1.01 .975',offset:.38},{scale:'1 1'}],{duration:320});
  el.attentive=nearby;el.lookFace=face;el.lookRow=row;
  el.style.backgroundPosition='28.571429% '+row*100/3+'%';
 }
 el.style.setProperty('--walk-facing',el.classList.contains('field-resident')||row===1||row===3?face:1);
}
function giveSpeakerSpace(f,moving){
 const companion=f.followers[0],track=f.partyMotion[0];
 f.speaker?.style.removeProperty('--aside');
 f.speaker=null;
 companion?.style.removeProperty('--aside');
 if(moving)return;
 const s=spotAt(f,f.x,f.y),el=s&&spotAnchor(s);
 const neighbours=(f.peakPeople?f.npcs.concat(f.peakPeople):f.npcs).map(node=>({
  node,x:parseFloat(node.style.getPropertyValue('--walk-x')),y:parseFloat(node.style.getPropertyValue('--walk-y'))
 }));
 const blocked=(x,y,skip)=>neighbours.some(n=>n.node!==skip&&Math.abs(n.x-x)<(stageParty?5.6:3.8)&&Math.abs(n.y-y)<11);
 const stageParty=STEPPE.includes(f.area)||PEAKS.includes(f.area)||CONCORD.includes(f.area)||VALE.includes(f.area)||['sky','grain'].includes(f.area);
 const gap=f.peakPeople?7.4:stageParty?clamp(f.hero.offsetHeight/view.clientWidth*57,5.6,7):4.6;
 const speaker=neighbours.find(n=>n.node===el)||
  (stageParty&&neighbours.find(n=>!n.node.classList.contains('festival-guest')&&Math.abs(n.x-f.x)<gap&&Math.abs(n.y-f.y)<11));
 if(speaker&&stageParty){
  const face=f.x<speaker.x?1:f.x>speaker.x?-1:f.face;
  f.face=face;f.heading=1;
  place(f.hero,f.x,f.y,face,1,1);
  speaker.node.style.setProperty('--walk-facing',-face);
 }
 if(speaker&&Math.abs(speaker.x-f.x)<gap){
  const dx=speaker.x-f.x,side=Math.abs(dx)<1?f.face:Math.sign(dx);
  const choices=[side,-side].map(dir=>f.x+dir*gap).filter(x=>x>3&&x<97&&!blocked(x,speaker.y,speaker.node));
  const next=(stageParty?choices[0]:null)??choices.find(x=>!track||Math.abs(track.x-x)>=3.6)??choices[0];
  if(next!=null){
   speaker.node.style.setProperty('--aside',(next-speaker.x)+'%');
   if(stageParty){
    f.face=Math.sign(next-f.x);
    place(f.hero,f.x,f.y,f.face,1,1);
    speaker.node.style.setProperty('--walk-facing',-f.face);
   }
   speaker.x=next;
   f.speaker=speaker.node;
  }
 }
 // In crowded villages let Mara settle in the nearest free space along her trail.
 if(companion&&track&&(blocked(track.x,track.y)||(stageParty&&Math.abs(track.x-f.x)<5))&&(stageParty||['village','saltVillage','dGallery'].includes(f.area))){
  for(const delta of [2,-2,3.8,-3.8,5,-5,7,-7,10,-10,13,-13]){
   const x=track.x+delta;
   if(x<3||x>97||Math.abs(f.x-x)<(stageParty?5.6:4.6)||blocked(x,track.y))continue;
   const lane=floorOf(f.area,x,track.y);
   if(track.y<lane.back||track.y>lane.front)continue;
   let clear=true;
   for(let i=.5;i<Math.abs(delta);i+=.5){
    const mid=floorOf(f.area,track.x+Math.sign(delta)*i,track.y);
    if(track.y<mid.back||track.y>mid.front){clear=false;break}
   }
   if(!clear)continue;
   companion.style.setProperty('--aside',delta+'%');
   break;
  }
 }
}
function setFieldSpot(f,spot){
 if(f.spot===spot)return;
 spotAnchor(f.spot||{})?.classList.remove('interact-ready');
 f.spot=spot;
 spotAnchor(spot||{})?.classList.add('interact-ready');
}
function spotAt(f,x,y){
 const available=s=>!s.when||s.when();
 const within=(s,margin)=>Math.abs(x-s.x)<s.r+margin&&(s.y==null||Math.abs(y-s.y)<11+margin);
 const distance=s=>Math.hypot(x-s.x,(y-(s.y??y))*.5);
 const best=f.spots.filter(s=>available(s)&&within(s,0)).sort((a,b)=>distance(a)-distance(b))[0]||null;
 // The spot the hero is at stays chosen a little past the edge of its range, so it doesn't flicker, but not once the
 // hero stands clearly nearer another one (walking from Linn to the inn's door used to keep Linn's spot).
 if(f.spot&&available(f.spot)&&within(f.spot,1.4)&&(!best||distance(best)>distance(f.spot)-2))return f.spot;
 return best;
}
function npc(id,sheet,x,y,face=1,size=18,scale=1){
 const relativeSize=Math.min(size,18)/18*scale;
 const el=walker(id,sheet,x,y,areas[field.area].size*relativeSize);
 el.dataset.scale=relativeSize;
 place(el,x,y,face,1,1);field.npcs.push(el);return el;
}
const grainLimit=()=>state.harrowWon?(state.mark?97:91):63;
function impoundSeal(){
 if(!view.querySelector('.impound-seal'))prop('impound-seal',12.7,61,2.4,'<img src="assets/splitBell.webp" alt="Impounded">',630);
}
function setupGrain(f){
 if(state.choice==='family')impoundSeal();
 view.insertAdjacentHTML('beforeend','<span class="notice" style="left:12%;top:63.5%"><i></i></span>');
 if(state.choice)view.insertAdjacentHTML('beforeend','<span class="fire" style="left:46%;top:64.5%"></span>');
 if(state.wagonAftermath==='fire')npc('fire-ilyan','ilyanSteps',47,67,-1);
 if(!state.metTessa)npc('n-tessa','tessaSteps',29,70,-1);
 if(!state.choice||state.choice==='family')npc('n-pell','pellSteps',state.metTessa?33:36,70,-1);
 if(!state.choice){npc('n-wenna','wennaSteps',state.wolfDown?39:14,68,1);if(state.wolfDown)npc('n-pip','pipSteps',state.tessa?44:54,70,-1,25,.68)}
 else if(state.choice==='grain'){npc('n-wenna','wennaSteps',20,68,1);npc('n-pip','pipSteps',25.5,69,-1,25,.68)}
 if(state.wolfDown&&!state.tessa){
  npc('n-medic','tessaSteps',60,72,-1);
  const brake=prop('cart-pin',47,70,4.7,'<svg viewBox="0 0 40 42" aria-hidden="true"><g stroke="#301e16" stroke-width="2"><path fill="#67412b" d="M2 39V28L32 19L39 39Z"/><path fill="#ad7537" d="M8 32L22 4L27 6L15 35Z"/><path fill="#edaf47" d="M18 3H32V12H18Z"/><circle cx="12" cy="31" r="5" fill="#f6c165"/></g></svg>');
  brake.dataset.locked='true';
 }
 if(!state.wolfDown){f.wolf=unit('roadwolf','wolf',46.8,28,18);f.wolf.classList.add('road-wolf')}
 // Two toll guards keep the gate, one on each side of it.
 const stand=(id,sheet,x,y,size,face=1,heading=0)=>{const el=npc(id,sheet,x,y,face,size);el.classList.add('toll-guard');place(el,x,y,face,1,heading);return el};
 if(!state.wolfDown||state.tessa)stand('n-guard1','guardSteps',60,65,19);
 stand('n-guard2','guardSteps',86,63,17,-1,1);
 if(state.harrowWon){stand('n-harrow','harrowSteps',64,63,21);view.insertAdjacentHTML('beforeend','<img class="chalk mark-img" src="assets/mark1.png" alt="" style="left:82.8%;top:41%">')}
 else{const h=stand('n-harrow','harrowSteps',68,72,21,-1,1);if(state.choice&&!state.wagonAftermath)f.wolf=h}
 f.spots=[
  {x:16,r:3,label:'Ilyan · Hear the signal',when:()=>state.mage,act:()=>say([{...ILYAN,text:'Two low notes before the high one. He has to lift his bell arm. That is when I can catch it.'}],()=>{vset('heardSignal');backToField()})},
  {x:33,r:4,sprite:'n-pell',label:'Tessa · Check Pell’s splint',when:()=>state.tessa && state.wagonAftermath!=='queue' && (!state.choice || state.choice==='family'),act:()=>say([{...TESSA,text:'See the bruise on the inside of his arm? He was holding the axle back. Pell was holding the cart back from the family behind him. His dressing is clean. I can keep one bandage in reserve.'}],()=>{if(!state.v.splint)award('splint',10,'Checked Pell’s splint');vset('splint');backToField('Tessa has a spare dressing. She starts the Harrow fight with 1 extra SP.')})},
  {x:12,r:5,el:view.querySelector('.notice'),label:'Rowan · Read the order',act:()=>say(orderLinesNow(),()=>{state.readOrder=true;save();backToField()})},
  {x:47,y:74,r:7,el:view.querySelector('.cart-pin'),label:'Mara · Release the brake',when:()=>state.wolfDown&&!state.tessa,act:brakeScene},
  {x:state.choice==='grain'?20:33,y:70,r:6,el:view.querySelector(state.choice==='grain'?'#n-wenna':'#n-pell'),label:state.choice==='grain'?'Help Wenna pack for Aster':'Help Pell tally the seized grain',when:()=>state.wagonAftermath==='queue',act:helpAtQueue},
  {x:46,y:71,r:6,el:view.querySelector('#fire-ilyan'),label:'Talk to Ilyan by the fire',when:()=>state.wagonAftermath==='fire',act:roadFireTalk},
  {x:46,r:5,el:view.querySelector('.fire'),label:'Rest at the camp fire',when:()=>!!state.choice&&state.wagonAftermath!=='fire',act:camp},
  {x:84,r:8,el:view.querySelector('.chalk'),label:'Rowan · Read the chalk mark',when:()=>state.harrowWon,act:markScene}
 ]
}
function grainGoal(){
 if(state.ch3done)return ['The Grain Road','The gate stands open. West leads home; east is the coast road to the Drowned Station.'];
 if(state.mark)return ['Down the coast','Cross the bridge east to follow your sister.'];
 if(state.harrowWon)return ['The open gate','The gate is open. There is chalk on the guard hut wall by the bridge.'];
 if(state.wagonAftermath==='queue')return ['The waiting wagons',state.choice==='grain'?'Head west to Wenna and Pip. Help them pack for the road back to Aster.':'Head west to Pell by the second cart. Help him account for the seized grain.'];
 if(state.wagonAftermath==='fire')return ['By the roadside fire','Return to the fire east of the wagons and talk to Ilyan.'];
 if(state.choice)return ['Captain Harrow','Harrow bars the gate. Rest at the camp fire to choose your party, then face him.'];
 if(state.tessa)return ['The toll gate','Take the road to the toll gate.'];
 if(state.wolfDown)return ['The seized brake','Pip is behind the third cart. Mara can release its seized brake.'];
 if(state.metTessa)return ['A wolf in the grain','Drive the road wolf away from the third cart so Tessa can reach Pip.'];
 return ['The Grain Road','Carts are backed up to a new toll gate. Someone is calling for help by the second cart.']
}
const ch3Intro=[
 {text:'Three days after the First Bell, the coast road east of the gate is choked with grain carts. A new toll gate stands at the bridge, hung with crimson bell banners.'},
 {...MARA,text:'Those banners weren’t here at midsummer.'},
 {...ILYAN,text:'The crimson bell. That’s the First Warden’s mark.'},
 {...ROWAN,text:'Every cart is facing the gate and nobody’s moving. And someone’s shouting for a medic by the second cart.',end:'Go'}
];
const orderLines=[
 {text:'A notice is nailed to the post, sealed in crimson wax.'},
 {...ROWAN,text:'The seal’s real. I carry enough of these to know: the Warden’s bell, pressed hard, no smudge. Forgeries always smudge.'},
 {...ROWAN,text:'“By order of First Warden Elian Voss: grain for Hollin crosses first. One wagon per bell. Carts that wait are impounded. Every tower will answer the Warden’s bell.”'},
 {...MARA,text:'Every tower. Ours too?'},
 {...ILYAN,text:'Ours first, I’d guess.'}
];
function tessaIntro(){return [
 {text:'A woman in a wide straw hat, a medic’s satchel at her hip, kneels by the second cart, binding a carter’s forearm.'},
 {...TESSA,text:'Pell, stop trying to hitch the cart with that arm. The axle cracked the bone when the guards shoved you.'},
 {...PELL,text:'I steer with my knees half the time anyway.'},
 {...TESSA,text:'That explains the state of the fence. Courier, hold this end while I splint it.'},
 {...ROWAN,text:'I’m Rowan. This is Mara, and Ilyan.'},
 {...TESSA,text:'Tessa. Field medic, when there’s a field. Today there’s a road.'},
 ...(state.honey?[{...PELL,text:'Rowan from Aster? Is that… a festival honey cake? Da sent it! He never forgets.'},{...TESSA,text:'Honey. Good, that’s a salve. I’ll keep a little back for later.',fx:()=>{state.salve=true}}]:[]),
 {...TESSA,text:'There’s worse. Wenna’s girl Pip is behind the third cart with a fever, and a road wolf is rooting in the spilled grain beside her. I can’t get past it.'},
 {...MARA,text:'Then we move the wolf.'},
 {...TESSA,text:'I’m coming with you. You keep it busy, I’ll keep you standing. Watch for its bite: it makes you bleed.',end:'Help Tessa'}
]}
const afterWolf=[
 {...TESSA,text:'Good. It won’t come back while there’s easier grain in the ditch.'},
 {...WENNA,text:'Pip! Pip, love, I’m coming! …It won’t move. The cart brake’s seized solid.'},
 {...MARA,text:'Seized brakes I can do. Give me room.',end:'Continue'}
];
function brakeScene(){
 say([
  {text:'Mara taps the brake pin twice, listens, then strikes once. The shoe drops free and the cart rolls a hand’s width.',fx:()=>{sfx('smash');
   const brake=view.querySelector('.cart-pin');
   if(brake){brake.dataset.locked='false';brake.animate([{rotate:'0deg'},{rotate:'65deg',opacity:0}],{duration:380,fill:'forwards'})}
   const pip=view.querySelector('#n-pip');
   if(pip&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pip.animate([{translate:'0'},{translate:'-80%'}],{duration:560,delay:300,fill:'forwards'});
   const p=document.createElement('i');p.className='ripple';p.style.cssText+=';left:47%;top:68%;color:#ffbc59';view.append(p);p.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(2.2)',opacity:0}],{duration:600}).onfinish=()=>p.remove()}},
  {...TESSA,text:'That’s enough room. Pip? It’s Tessa. Let’s see that forehead.'},
  {text:'Tessa kneels behind the cart: willow bark, cool water, a blanket from her pack. After a while the little girl stops shivering.',fx:()=>{
    sfx('heal');
    const medic=view.querySelector('#n-medic');
    if(medic&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     medic.animate([{translate:'0'},{translate:'-42% 0',scale:'1'},{translate:'-42% 8%',scale:'1 .88'},{translate:'-42% 0',scale:'1'}],{duration:1250,fill:'forwards'});
    }
   }},
  {...WENNA,text:'Thank you. All of you.'},
  {...MARA,text:'You worked out that wolf faster than we did.'},
  {...TESSA,text:'Patients are like that. Watch what hurts twice.'},
  {...ROWAN,text:'You asked to treat Pip before you asked anything of us.'},
  {...TESSA,text:'Patients first, couriers second. Rowan, the road past that gate is going to need a medic, and so are you. Can I walk with you?',end:'Welcome Tessa'}
 ],()=>{state.tessa=true;state.party??=['rowan','mara','tessa'];state.position={area:'grain',x:46,y:70};save();openField('grain',null,'Tessa joined the party. Four can travel; three fight at a time.')})
}
function gateScene(nx,ny){place(field.hero,nx,ny,1,1,1);
 say([
  {text:'At the toll gate, a captain in a red plume plants his halberd across the road.',fx:()=>look(66)},
  {...HARROW,text:'That’s far enough. The gate opens for one wagon before the Warden’s bell. One.'},
  {text:'The tower beyond the bridge sounds two low notes, then a high one.',fx:()=>{bellSignal();look(88)}},
  {...ILYAN,text:'Low, low, high. That’s his signal.',fx:()=>showVoss()},
  {text:'A tall figure stands under the bell tower, too far off to make out a face: a bell-crested helm, a heavy mantle, a staff with a small bell at its head.',fx:()=>look(88)},
  {...HARROW,fx:()=>look(60),text:'You heard him. Pell’s grain for Hollin, or Wenna’s family cart home to Saltmere. The other waits for the next convoy, and the order says what happens to carts that wait.'},
  {...WENNA,text:'Saltmere is home. Pip needs her own bed, not a ditch.'},
  {...PELL,text:'And Hollin needs this grain tonight. I’m sorry, Wenna.'}
 ],()=>{mode='dialog';controls('Story','One wagon before the bell','Grain first: Pell’s wagon feeds Hollin, and Wenna turns back. Family first: Wenna’s family goes home, and Pell’s grain is impounded.',[['Grain first',()=>choose('grain')],['Family first',()=>choose('family')]]);panel.querySelector('button').focus({preventScroll:true})})
}
function choose(k){state.choice=k;state.wagonAftermath='queue';state.position={area:'grain',x:field.x,y:field.y};save();
 const grain=k==='grain';if(!grain)impoundSeal();
 say([
  ...(grain?[{text:'Pell’s wagon rattles through the gate. Wenna lifts Pip back down, jaw tight.'},{...WENNA,text:'We’ll go back to Aster. My sister has a spare room.'}]
   :[{text:'Wenna’s cart rolls through. Behind it, two guards chalk a crimson bell on Pell’s wagon and unhitch his horse.'},{...PELL,text:'Impounded. That’s the whole harvest.'}]),
  {...ILYAN,text:'He’s too far to hear us. Hold still, I’ll carry it.',end:'Ilyan · Carry our voices'},
  {text:'Ilyan lifts a hand. The wind turns and carries the next words across the bridge.',fx:()=>{sfx('wind');showVoss();look(88)}},
  grain?{...VOSS,text:'Courier. Grain to Hollin feeds four hundred tonight. Well chosen.'}:{...VOSS,text:'Courier. Hollin goes short tonight, and that wagon is mine now. Every kindness keeps a ledger.'},
  {...ROWAN,text:'You closed the road behind your own convoy.'},
  {...VOSS,text:'I opened it. For a hundred years this road was a ditch with a bell at each end. Soon the towers will answer each other again, and nobody will starve waiting for a quarrel to end.'},
  {...VOSS,text:'Aster refused my garrison. Until it accepts, Aster folk do not cross my bridges. Captain.'},
  {text:'The figure turns away. The crimson banners stir, though there is no wind.',fx:()=>{showVoss(false);look(60)}},
  {...HARROW,text:'You heard the Warden. Aster folk turn back.'},
  grain?{...TESSA,text:'Wenna’s trying to carry Pip and the bedding. Give her a hand, Rowan.',end:'Return to the queue'}
   :{...TESSA,text:'Look at Pell. They’ve left him with an empty harness and nothing to take home. Let’s go back.',end:'Return to the queue'}
 ],()=>{state.position={area:'grain',x:52,y:71};save();openField('grain')})
}
function helpAtQueue(){
 const grain=state.choice==='grain';
 say(grain?[
  {...WENNA,text:'Could you roll this blanket tight enough for my bag? Pip falls asleep as soon as I pick her up.'},
  {...ROWAN,text:'Here. I left the dry corner out for her cheek.'},
  {...WENNA,text:'Thank you. My sister will put us up in Aster. I’d better think of a way to tell Pip when she wakes. She thinks she’s going home.'}
 ]:[
  {...PELL,text:'They’ve given me a receipt for eleven sacks. Count the ones at the back, courier. My arm won’t let me climb.'},
  {...ROWAN,text:'Twelve. The little one under the seat makes twelve. Give me the slip. I’ll sign as witness.'},
  {...PELL,text:'That little one was for my brother. Now at least I can show him where it went.'}
 ],()=>{state.wagonAftermath='fire';save();openField('grain')});
}
function roadFireTalk(){
 say([
  {...ROWAN,text:'You knew the signal before Harrow did. Where did you learn it?'},
  {...ILYAN,text:'From Voss. One winter our pass was snowed in. He had me send three notes down the valley. The next morning there was a flour cart at our door.'},
  state.choice==='grain'?{...TESSA,text:'Someone in Hollin will hear that cart tonight. Pip will wake up on the road.'}:{...TESSA,text:'Pip gets her own bed tonight. Pell has a slip of paper to show his brother.'},
  {...ILYAN,text:'I used to love hearing that bell. Today I watched who had to step aside for it.'},
  {...ROWAN,text:'Sit with us a minute. Harrow can wait.',end:'Rest with the party'}
 ],()=>{delete state.wagonAftermath;save();openField('grain',null,'',camp)});
}
// After the Harrow fight: his plan stays a barracks rumour, and you choose whether he is spared
// (state.harrowSpared). A spared Harrow can return as an ally later in the campaign.
function harrowAftermath(done){
 const spare=k=>{state.harrowSpared=k;save();say([
  ...(k?[{...TESSA,text:'Hold still, Captain. You’re bleeding on your own orders.'},{...HARROW,text:'…Why?'},{...TESSA,text:'Patients first. You became one when you went down.'},{...HARROW,text:'I won’t forget it, medic.'}]
   :[{text:'Rowan steps past him. Two guards haul their captain up by the arms.'},{...HARROW,text:'Remember my face, courier. I’ll remember yours.'}]),
  {text:'Harrow’s men swing the gate wide. Up and down the line, carts begin to move.'},
  {...MARA,text:'Rowan. The guard hut, by the bridge. Is that chalk?',end:'Continue'}
 ],done)};
 say([
  {text:'Harrow drops to one knee, his shield cracked across the crimson bell.'},
  {...HARROW,text:'Enough. Go, then. The Warden will know an Aster courier crossed his bridge.'},
  {...HARROW,text:'You think this is about a toll? There’s talk in the barracks of every tower answering to one. I don’t ask what the Warden means by it.'},
  {text:'He tries to stand and can’t. Blood runs from under his gorget.'}
 ],()=>{mode='dialog';controls('Story','Captain Harrow','He is badly hurt, and his men are watching from the gate.',[['Let Tessa treat him',()=>spare(true)],['Leave him to his men',()=>spare(false)]]);panel.querySelector('button').focus({preventScroll:true})})
}
function markScene(){
 say([
  {text:'Low on the guard hut wall, a courier’s route mark in white chalk: a wave, a bell, an arrow pointing down the coast.',fx:()=>look(84)},
  {...ROWAN,text:'That’s hers. Wave means coast. A bell with a line through it means a station that doesn’t ring any more.'},
  {...ROWAN,text:'And underneath, small: “They’re all connected. I rang ours anyway. Don’t follow. W.”'},
  {...MARA,text:'She knew. When she brought me that broken key, she knew what ringing it would start.'},
  {...ILYAN,text:'Ringing it opened the road for Voss’s first convoy. She chose that.'},
  {...TESSA,text:'Then she’ll want someone who knows how to stop the rest. The Drowned Station is two days down the coast.'},
  {...ROWAN,fx:()=>look(),text:'Then we walk.',end:'Follow the coast'}
 ],()=>{state.mark=true;state.position={area:'grain',x:86,y:64};save();backToField('Cross the bridge east to follow your sister.')})
}
function chapterThree(){gate(['grain'],()=>{cancelAnimationFrame(raf);held.clear();mode='card';state.scene='grain';screen('grain');
 view.innerHTML='<div class="title"><small>PROLOGUE · PART III</small><h1>The Grain Road</h1><i>One wagon per bell</i></div>';
 controls('Prologue · Part III','','Beyond the eastern gate, the coast road is jammed with grain carts, and a new toll gate flies the First Warden’s crimson bell.',[['Begin Part III',()=>{state.ch3=true;state.position=null;save();openField('grain',4,'',()=>say(ch3Intro,()=>backToField()))}]]);panel.dataset.kind='card';panel.querySelector('button').focus({preventScroll:true})})}
function chapterThreeEnd(){gate(['grainOpen'],()=>{cancelAnimationFrame(raf);held.clear();state.ch3done=true;state.scene='ch3end';state.position={area:'grain',x:88,y:64};save();mode='card';screen('grainOpen');
 view.innerHTML='<div class="title end"><small>END OF THE PROLOGUE</small><h1>The Grain Road</h1><i>Next: Act I · Saltmere Coast</i></div>';
 const after=state.choice==='grain'?'Hollin eats tonight. Wenna and Pip have gone back to Aster.':'Wenna and Pip are home in Saltmere. Pell’s grain sits impounded under a crimson bell.';
 controls('The Bronze Horizon','The road is open',after+' Down the coast lie Saltmere and the Drowned Station. Act I is next.',[['Continue to Saltmere',()=>showWorldMap(enterSaltmere,['vale','gate','grain','saltmere'])],['Walk the Grain Road',()=>openField('grain',86)],['Visit Aster',()=>openField('village',94)],['Title screen',title]]);panel.dataset.kind='card';panel.querySelector('button').focus({preventScroll:true})})}
// Aster remembers: Bram's festival favour, and whoever the gate turned back.
function setupVillage(f){
 if(state.ch3done&&state.choice==='grain'){npc('n-wenna','wennaSteps',36,58,1,20);npc('n-pip','pipSteps',39.5,59,-1,20,.68)}
 if(state.ch3done&&state.choice==='family')npc('n-pell','pellSteps',27,65,-1,20);
 npc('n-bram','bramSteps',21,64,1,20);
 f.spots=[{x:21,y:64,r:6,label:'Talk to Bram',act:bramTalk},
  ...(state.ch3done&&state.choice==='grain'?[{x:37,y:58,r:5,label:'Talk to Wenna',act:()=>say([{...WENNA,text:'We’re staying with my sister until the coast road opens to Aster folk again.'},{...WENNA,text:'Pip asks about the medic every day. Tell Tessa she’s eating again.'}],()=>backToField())}]:[])]
}
function bramTalk(){
 if(state.ch3done)return say(state.choice==='family'?[{...PELL,text:'They took the wagon at the toll gate. Da’s lending me his old one.'},{...BRAM,text:state.honey?'And he ate my cake before he even said hello. Thank you, courier.':'At least he came home. Thank you, courier.'}]
  :[{...BRAM,text:state.honey?'Pell sent word: the grain got through, and the honey cake did too. You’re a good courier, Rowan.':'Pell sent word: the grain got through to Hollin. That’s my lad.'}],()=>backToField());
 if(state.honeyAsked)return say([{...BRAM,text:state.honey?'Mind that cake doesn’t get squashed! Pell drives the coast road, east of the gate.':'Safe roads, courier.'}],()=>backToField());
 say([{...BRAM,text:'Courier! Festival honey cake, fresh this morning. My lad Pell drives grain on the coast road and he never gets home for the festival.'},{...BRAM,text:'Would you carry it, if your road ever goes that way?'}],()=>{mode='dialog';controls('Story','Bram’s honey cake','It’s small and wrapped in a blue ribbon.',[['Carry the cake',()=>{state.honey=true;state.honeyAsked=true;save();say([{...BRAM,text:'Bless you. Tell him his da says eat something.'}],()=>backToField('Rowan tucks the honey cake into his satchel.'))}],['Not this time',()=>{state.honeyAsked=true;save();backToField()}]])})
}
// ───────── Camp: choose three of four, swap techniques, talk ─────────
const HEROES={rowan:{name:'Rowan',hp:56,atk:11,art:'blade',face:'rowanFace',role:'protects'},mara:{name:'Mara',hp:62,atk:12,art:'hammer',face:'maraFace',role:'breaks armour'},ilyan:{name:'Ilyan',hp:48,atk:8,art:'wind',face:'ilyanFace',role:'interrupts'},tessa:{name:'Tessa',hp:52,atk:7,art:'tessa',face:'tessaFace',role:'heals and prepares'}};
const TECH={rowan:{Riposte:'Cover strikes back for 14 instead of 8.',Bulwark:'Cover takes the hit at a quarter instead of half.'},mara:{Sunder:'Hits for 19, breaks shields and cracks armour: the next two hits deal +5.','Fault Line':'Hits for 27 at once and breaks shields.'},ilyan:{Gale:'Gust hits for 16 and interrupts a wind-up.',Crosswind:'Gust hits for 10, interrupts a wind-up and recharges the slowest ally’s skill by a turn.'},tessa:{Poultice:'Mend restores 24 HP to the most hurt ally, even a fallen one, and cures them.','Field Kit':'Mend restores 12 HP to everyone standing and cures them all.'}};
const techOf=h=>h==='mara'?(state.upgrade||'Sunder'):(state.tech?.[h]||Object.keys(TECH[h])[0]);
const nameList=l=>l.map(h=>HEROES[h].name).join(', ');
// The camp: the party resting round the fire.
function showCampfire(){
 const fr=view.parentElement;if(fr.querySelector('.camp-dim'))return;
 const layer=document.createElement('div');layer.className='camp-dim';layer.setAttribute('aria-hidden','true');
 const artboard=document.createElement('div');artboard.className='camp-art';layer.append(artboard);
 const seats=[
  ['ilyan',state.mage,13,90,25,82],['mara',state.joined,29,80,34,73],
  ['rowan',true,56,83,53,74],['tessa',state.tessa,74,93,62,82]
 ];
 for(const [hero,here,x,y,portraitX,portraitY] of seats){
  if(!here)continue;
  const img=document.createElement('img');img.src='assets/rest-'+hero+'.webp';img.alt='';
  img.style.setProperty('--seat-x',x+'%');img.style.setProperty('--seat-bottom',(100-y)+'%');
  img.style.setProperty('--portrait-seat-x',portraitX+'%');img.style.setProperty('--portrait-seat-bottom',(100-portraitY)+'%');
  img.style.zIndex=y;if(x>40)img.style.transform='translateX(-50%) scaleX(-1)';artboard.append(img);
 }
 fr.append(layer);
}
// The party, technique and map screens are shared by the camp and the field menu; when they finish they go back
// to whichever opened them.
let menuFrom='camp';
function camp(){cancelAnimationFrame(raf);held.clear();persistField();if(field.banner)field.banner.hidden=true;showCampfire();sfx('heal');campMenu()}
function leaveCamp(){view.parentElement.querySelector('.camp-dim')?.remove();backToField()}
function campMenu(msg=''){if(menuFrom==='field')return fieldMenu(msg);if(field?.area==='cRow')return concordCamp(msg);mode='camp';state.party??=['rowan','mara','tessa'];
 const inn=field?.area==='saltVillage',mess=field?.area==='dGallery';
 controls('Camp',inn?'The Lantern & Gull':mess?'The Keepers’ Mess':'By the camp fire',msg||'Everyone rests to full health here.',[['Party',campParty],['Skills',()=>openSkills(null,true,()=>campMenu())],['Techniques',()=>campTech()],['Talk',inn?saltTalk:mess?drownTalk:campTalk],...(inn&&innHasNews()?[['Rumours',innRumour]]:[]),['Map',()=>showWorldMap(()=>campMenu())],...(inn||mess?[['Keepsakes',()=>keepsakeMenu(()=>campMenu())]]:[]),...(inn?(salt().brine?[['Crane rehearsal',saltSpar]]:[]):mess?(state.drowned?.engine?[['Engine rehearsal',drownSpar]]:[]):[['Mastery spar',campMastery]]),['Leave',leaveCamp]]);Company.home()}
function campParty(){Company.formation()}
function campTech(h=null){Company.techniques(h)}
const TALKS=[
 ['Rowan and Mara',[{...ROWAN,text:'You fixed the tower key for her. Before the festival.'},{...MARA,text:'She brought it to the forge in pieces. Said if it stayed broken, the Warden’s men would take it.'},{...ROWAN,text:'And you didn’t tell me.'},{...MARA,text:'She asked me not to. I chose her over you that night, Rowan. I’d do it again, and I’m still sorry.'},{...ROWAN,text:'She does that. Makes people choose.'}]],
 ['Mara and Ilyan',[{...ILYAN,text:'That brake you released. You didn’t break it.'},{...MARA,text:'Breaking’s easy. A smith learns to undo things so they can be used again.'},{...ILYAN,text:'Voss used to say a broken order is better than none.'},{...MARA,text:'Then he’s never mended anything.'}]],
 ['Ilyan and Tessa',[{...TESSA,text:'You flinch every time that bell rings.'},{...ILYAN,text:'He trained us to answer it. Low, low, high: drop what you’re doing and run.'},{...TESSA,text:'And now?'},{...ILYAN,text:'Now I don’t know if I’m running towards it or away.'},{...TESSA,text:'Towards. You keep walking towards it. I’ve been watching.'}]],
 ['Rowan and Tessa',[{...TESSA,text:'You read that notice like a letter from home.'},{...ROWAN,text:'Couriers read everything twice. Seals, chalk, the way a man holds a dispatch.'},{...TESSA,text:'Medics too. Which of us is lying, which of us is hurt.'},{...ROWAN,text:'And which am I?'},{...TESSA,text:'Hurt. Ask me again when we find her.'}]]
];
// A talk with a third entry waits until that test passes (both heroes have joined).
function campTalk(){const seen=state.talks??=[];const ready=k=>!TALKS[k][2]||TALKS[k][2]();
 const i=TALKS.findIndex((_,k)=>!seen.includes(k)&&ready(k));const k=i<0?(seen.length?seen.at(-1):0):i;
 const inn=typeof ACT1!=='undefined'&&REGIONS.includes(field?.area),mess=field?.area==='dGallery';
 say(TALKS[k][1],()=>{if(!seen.includes(k))seen.push(k);save();campMenu(i<0?(mess?'Everyone has talked. The lamps hiss over the long table.':inn?'Everyone has talked. The inn fire crackles.':'Everyone has talked. The fire crackles.'):TALKS[k][0]+(mess?' talked over supper at the Keepers’ Mess.':inn?' talked over supper at the inn.':' talked by the fire.'))})}
function sentinelTrialMenu(){
 const reward=state.xpGot.includes('sentinelTrial')?'Mastered · Replay for practice.':'First win: '+xpNote(60)+'2 marks.';
 controls('Camp · Mastery','Sentinel · The double beat',
  'The Sentinel has 240 HP. Guard the two strikes, then use Mara’s hammer and Ilyan’s Gust to break the sweep. '+reward,
  [['Begin trial',()=>startSentinelTrial()],['Back',campMastery]]);
}
function campMastery(){
 mode='camp';
 controls('Camp · Mastery','Mastery spars','<strong>Road wolf</strong> · '+(state.steady?'Steady Hands earned':'Win Steady Hands')+
  (state.bossWon?'<br><strong>Sentinel</strong> · '+(state.xpGot?.includes('sentinelTrial')?'Practice only':xpNote(60)+'2 marks on first win'):''),
 [['Road wolf',wolfSpar],...(state.bossWon?[['Sentinel',sentinelTrialMenu]]:[]),['Back',campMenu]])
}
function wolfSpar(){controls('Camp · Mastery','Road wolf',(state.steady?'Already mastered. ':'')+'The road wolf is back, angrier: 130 HP and a frenzy that makes everyone bleed. Win for Steady Hands: every hero’s skill recharges a turn faster.',[['Spar',()=>startRoad('wolf',false,true)],['Back',campMastery]])}
const actors=['Rowan','Mara','Ilyan'], portraits=['blade','hammer','wind'];
let combat=null, selectSkill=false, busy=false;

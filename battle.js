// Battles: the shared core (turn order, affinities, cooldowns, tips, previews), the
// Grain Road and East Gate engines, and the unit, motion and hit effects every battle uses.
// The Vale engine is in vale.js. Loaded after the main script, so globals such as state,
// combat, mode, view, panel and controls() are already defined.

// ───────── Shared battle core ─────────
// Turn order for the rest of this round: whose turn it is, who follows, and what the enemy will do.
function orderStrip(list){let el=document.getElementById('order');if(!el){el=document.createElement('div');el.id='order';el.setAttribute('aria-label','Turn order');document.querySelector('.frame').append(el)}
 el.innerHTML=list.map((e,i)=>'<span class="'+(e.foe?'foe':'hero')+(i===0?' now':'')+'">'+(i===0?'▶ ':'')+e.name+(e.note?' · <i>'+e.note+'</i>':'')+'</span>').join('<b>→</b>')+'<em class="aff-key" title="Forge beats Steel, Steel beats Wild, Wild beats Forge">⚒›⚔›❦›⚒</em>';
 const st=document.getElementById('stats'),fr=el.parentElement.getBoundingClientRect(),r=st.getBoundingClientRect();el.style.top=Math.round((r.height?r.bottom:fr.top)-fr.top+4)+'px'}
function clearOrder(){document.getElementById('order')?.remove()}
// Affinities: Forge beats Steel, Steel beats Wild, Wild beats Forge. A hero's strong hit deals ×1.25, a weak one ×0.8.
// Only the heroes' attacks use it: the party is fixed in most fights, so it says who should strike, not who suffers.
const AFF={rowan:'steel',mara:'forge',ilyan:'wild',tessa:'wild'},BEATS={forge:'steel',steel:'wild',wild:'forge'},AFFI={forge:'⚒',steel:'⚔',wild:'❦'};
const affMul=(a,d)=>!a||!d?1:BEATS[a]===d?1.25:BEATS[d]===a?.8:1;
const affDmg=(n,a,d)=>n>0?Math.max(1,Math.round(n*affMul(a,d))):n;
const affNote=(a,d)=>{const m=affMul(a,d);return m>1?'strong hit ×1.25':m<1?'weak hit ×0.8':''};
const affName=a=>AFFI[a]+' '+a[0].toUpperCase()+a.slice(1);
// Skills recharge: after use a skill needs two more turns (one with Steady Hands); Guard recharges a turn faster.
const skillCd=()=>state.steady?1:2;
// Battle tips show the first time a pattern is met, and again on a retry after a loss. Winning marks them learned.
function tipOnce(c,t){if(!t)return '';const k=t.trim().slice(0,48);if(c.retry||!(state.tips||[]).includes(k)){(c.tipsShown??=new Set).add(k);return t}return ''}
function tipsLearned(c){if(!c?.tipsShown)return;state.tips??=[];for(const k of c.tipsShown)if(!state.tips.includes(k))state.tips.push(k);save()}
function turnDone(c,i,cmd){if(cmd==='skill'||cmd==='cover')c.cd[i]=Math.max(1,skillCd()-(c.fast?.[i]||0));else c.cd[i]=Math.max(0,c.cd[i]-(cmd==='guard'||cmd==='prepare'?2:1))}
const cdText=cd=>cd?'skill ⟳'+cd:'skill ✓';
const heroChip=(i,hero,name)=>({i,name:AFFI[AFF[hero]]+' '+name});
// The skill line is shown on every turn (dimmed) so choosing Skill doesn't add a line.
// On phones and small screens the dimmed skill line is left out until Skill is chosen.
const compactCombat=()=>matchMedia('(pointer:coarse), (max-width:950px)').matches;
const skillLine=(name,text,on)=>!on && compactCombat() ? '' : '<span class="skill-desc'+(on?'':' preview')+'">'+(on?'':'Skill · ')+(name?name+': ':'')+text+'</span>';

// ───────── Grain Road battles: party by hero id, statuses, readable enemy plans ─────────
// The party keeps the health it earned in the Vale: +6 HP per level, as in Chapter I's battles.
const levelHP=()=>typeof level==='function'?6*(level()-1):0;
function startRoad(kind,retry=false,mastery=false){gate(needs.road,()=>startRoadNow(kind,retry,mastery))}
function startRoadNow(kind,retry,mastery){cancelAnimationFrame(raf);held.clear();
 const party=kind==='wolf'&&!mastery?['rowan','mara','tessa']:(state.party??=['rowan','mara','tessa']);
 const hp=party.map(h=>HEROES[h].hp+levelHP()),foe=kind==='wolf'?(mastery?130:90):150;
 combat={road:kind,mastery,retry,party,n:3,hp,max:[...hp],cd:party.map(()=>0),fast:party.map(h=>h==='tessa'&&kind==='harrow'&&(state.salve||state.v.splint)?1:0),enemy:foe,maxEnemy:foe,showEnemy:foe,round:1,actor:0,guards:[],cover:-1,weak:0,shield:kind==='harrow',bleed:[0,0,0],ring:[0,0,0],prep:[0,0,0],interrupted:false,enemyName:kind==='wolf'?'Road wolf':'Captain Harrow',aff:kind==='wolf'?'wild':'steel'};
 if(!mastery){state.scene=kind==='wolf'?'roadwolf':'harrow';save()}
 mode='encounter';busy=false;selectSkill=false;screen(state.harrowWon?'grainOpen':'grain',kind==='wolf'?'GRAIN ROAD · ROAD WOLF':'TOLL GATE · CAPTAIN HARROW');view.classList.add('battlefield','road-battle');
 if(kind==='wolf'){const w=unit('enemy','wolf',78,22,33);w.classList.add('wolf','road-wolf')}else unit('enemy','harrow',79,21,58).classList.add('harrow')
 party.forEach((h,i)=>unit(i,HEROES[h].art,[12,28,44][i],22+(i%2)*2,36).classList.add('road-hero'));
 renderRoad()}
const heroName=(c,i)=>HEROES[c.party[i]].name,aliveIdx=c=>c.party.map((_,i)=>i).filter(i=>c.hp[i]>0),standing=(c,h)=>c.party.some((p,i)=>p===h&&c.hp[i]>0);
function roadPlan(c){const alive=aliveIdx(c),fury=c.enemy<=c.maxEnemy/2;
 if(c.road==='wolf'){
  if(c.round%2){const t=alive[((c.round-1)/2)%alive.length];return {targets:[t],dmg:c.mastery?15:13,bleed:true,text:'The wolf fixes its eyes on '+heroName(c,t)+': a bleeding bite is coming.',tip:standing(c,'tessa')?' Tessa’s Prepare stops bleeding before it starts; Mend cures it.':' Guard halves the bite.'}}
  if(c.mastery)return {targets:alive,dmg:8,bleed:true,text:'The wolf whirls into a frenzy: a bleeding rake at everyone!',tip:standing(c,'tessa')?' Prepare protects the whole party.':' Guard halves it.'};
  return {targets:[alive[0]],dmg:10,text:'The wolf crouches to lunge at '+heroName(c,alive[0])+'.',tip:' Guard halves the hit and recharges skills faster.'}
 }
 const p=(c.round-1)%3;
 if(p===0)return {targets:[alive[0]],dmg:12,text:'Harrow sets his shield wall'+(c.shield?': your hits are halved until it breaks':'')+'. Then a shield bash at '+heroName(c,alive[0])+'.',tip:c.shield?(standing(c,'mara')?' Mara’s skill breaks the wall.':' Without Mara, the wall stays up until Harrow is knocked off balance.'):''};
 if(p===1){const t=alive.at(-1);return {targets:[t],thrust:true,dmg:fury?28:24,text:'Harrow plants his rear foot and levels his halberd at '+heroName(c,t)+': a heavy thrust.',tip:standing(c,'rowan')&&c.party[t]!=='rowan'?' Rowan’s Cover can take it.':' Guard halves it.'}}
 return {targets:alive,dmg:fury?12:9,ring:true,windup:true,text:state.v.heardSignal?'Ilyan recognises the high note. Harrow is about to deafen the party.':'Harrow reaches for his signal bell. It will deafen everyone this round.',tip:(standing(c,'ilyan')?' Ilyan’s Gust can knock it away and drop his guard.':'')+(standing(c,'tessa')?' Tessa’s Prepare plugs ears.':'')||' Guard softens it.'}
}
function roadStats(c){const tag=(t,k='')=>'<em class="tag '+k+'">'+t+'</em>',last=c.lastShown||{hp:[...c.hp],enemy:c.showEnemy};stats.className='stats';
 stats.innerHTML=c.party.map((h,i)=>'<span'+(c.hp[i]<last.hp[i]?' class="dropped"':'')+'>'+HEROES[h].name+' <meter max="'+c.max[i]+'" value="'+c.hp[i]+'"></meter> '+c.hp[i]+' HP · '+cdText(c.cd[i])+(c.cover===i?tag('Cover'):c.guards[i]?tag('Guard'):'')+(c.prep[i]?tag('Ready','prep'):'')+(c.bleed[i]?tag('Bleed','bleed'):'')+(c.ring[i]?tag('Deaf','ring'):'')+'</span>').join('')
  +'<span'+(c.showEnemy<last.enemy?' class="dropped"':'')+'>'+AFFI[c.aff]+' '+c.enemyName+' '+c.showEnemy+' HP'+(c.shield?tag('Shield wall','shield'):'')+(c.weak?tag('Cracked ×'+c.weak,'foe'):'')+(c.interrupted?tag('Off balance','foe'):'')+'</span>';
 c.lastShown={hp:[...c.hp],enemy:c.showEnemy};
 c.party.forEach((_,i)=>{const el=document.getElementById('unit-'+i);if(el){el.classList.toggle('guarding',!!c.guards[i]&&c.hp[i]>0&&c.cover!==i);el.classList.toggle('covering',c.cover===i&&c.hp[i]>0)}})}
function roadSkillName(h){return {rowan:'Cover',mara:techOf('mara'),ilyan:'Gust',tessa:'Mend'}[h]}
function renderRoad(){const c=combat,a=c.actor,h=c.party[a],H=HEROES[h],plan=c.plan=roadPlan(c);c.showEnemy=c.enemy;roadStats(c);
 const deaf=c.ring[a]>0;let body=(c.interrupted?'The signal bell is knocked away. Harrow is off balance. ':plan.text+(deaf||(compactCombat()&&!selectSkill)?'':tipOnce(c,plan.tip)))+(deaf?' <b>'+H.name+' is deafened: no skills this round.</b>':'');
 let buttons;
 const desc=h==='tessa'?['Mend ('+techOf('tessa')+')',TECH.tessa[techOf('tessa')]+' Prepare (always ready): everyone ignores the next bleed or bell and takes 4 less from the next hit; it recharges Mend like Guard.']:[roadSkillName(h),h==='rowan'?'take an ally’s next single hit at '+(hasSkill('rowan','Bulwark')?'a quarter':'half')+' damage, then strike back for '+(hasSkill('rowan','Riposte')?14:8)+'.'+(hasSkill('rowan','Brace')?' Brace: no bleeding or ringing for him.':'')+(hasSkill('rowan','Rebuke')?' Rebuke: the next hit deals +5.':''):TECH[h][techOf(h)]];
 if(!deaf)body+=skillLine(desc[0],desc[1],selectSkill);
const cd=c.cd[a];if(!deaf&&cd)body=body.replace(/<\/span>$/,' Ready in '+cd+'.</span>');
 const dealt=selectSkill&&h!=='mara'&&h!=='ilyan'?null:roadDamage(c,a,selectSkill?'skill':'attack');
 if(dealt)body+='<span class="skill-desc preview">'+(selectSkill?roadSkillName(h):'Attack')+' · '+dealt.dmg+' dmg'+(dealt.note?' ('+dealt.note+')':'')+' · '+c.enemyName+' '+c.enemy+' → '+Math.max(0,c.enemy-dealt.dmg)+' HP</span>';
 if(selectSkill){
  if(h==='tessa')buttons=[[cd?'Mend ⟳'+cd:'Mend',cd?null:()=>roadTurn('skill')],['Prepare',()=>roadTurn('prepare')],['Back',()=>{selectSkill=false;renderRoad()}]];
  else buttons=[[roadSkillName(h),()=>roadTurn('skill')],['Back',()=>{selectSkill=false;renderRoad()}]]
 }else buttons=[['Attack',()=>roadTurn('attack')],...(deaf?[]:[[cd&&h!=='tessa'?'Skill ⟳'+cd:'Skill',cd&&h!=='tessa'?null:()=>{selectSkill=true;renderRoad()}]]),['Guard',()=>roadTurn('guard')]];
 orderStrip([...c.party.map((p,i)=>heroChip(i,p,HEROES[p].name)).filter(e=>e.i>=a&&c.hp[e.i]>0),{name:AFFI[c.aff]+' '+c.enemyName,foe:1}]);
 controls('Round '+c.round,H.name+'’s turn',body,buttons,H.face)}
// Damage a hero would deal to the road foe right now: used for the hit and for the preview.
function roadDamage(c,a,cmd){const h=c.party[a],H=HEROES[h],t=techOf(h);let dmg;if(cmd==='attack')dmg=H.atk;else if(h==='mara')dmg=t==='Fault Line'?27:19;else if(h==='ilyan')dmg=t==='Gale'?16:10;else return null;
 dmg+=c.weak?5:0;const breaks=cmd==='skill'&&h==='mara'&&c.shield,halved=c.shield&&!breaks;if(halved)dmg=Math.ceil(dmg/2);
 return {dmg:affDmg(dmg,AFF[h],c.aff),note:affNote(AFF[h],c.aff),breaks,halved,opening:c.weak?5:0}}
function cure(c,i){c.bleed[i]=0;c.ring[i]=0}
async function roadTurn(cmd){if(busy||mode!=='encounter')return;busy=true;selectSkill=false;
 const c=combat,a=c.actor,h=c.party[a],H=HEROES[h],t=techOf(h);let msg,dmg=0,type='slash';
 if(cmd==='guard'){c.guards[a]=true;spark(a,'#9ce8ff','ward');sfx('ward');msg=H.name+' guards: the next hit is halved and the skill recharges faster.'}
 else if(cmd==='prepare'){aliveIdx(c).forEach(i=>{c.prep[i]=1;spark(i,'#a8f0b0','ward')});sfx('heal');msg='Tessa hands out wax plugs and poultices. Everyone is ready for the next bleed or bell.'}
 else if(cmd==='skill'&&h==='rowan'){c.guards[a]=true;c.cover=a;spark(a,'#ffd25e','ward');sfx('ward');msg='Rowan moves to shield an ally.'}
 else if(cmd==='skill'&&h==='tessa'){sfx('heal');
  if(t==='Poultice'){const i=c.party.map((_,k)=>k).sort((x,y)=>c.hp[x]/c.max[x]-c.hp[y]/c.max[y])[0],was=c.hp[i];c.hp[i]=Math.min(c.max[i],c.hp[i]+24);cure(c,i);const el=document.getElementById('unit-'+i);if(el)el.style.opacity='';spark(i,'#a8f0b0','ward');numberAt(i,'+'+(c.hp[i]-was));msg='Tessa’s poultice restores '+(c.hp[i]-was)+' HP to '+heroName(c,i)+(was?'':' and gets them back on their feet')+'.'}
  else{aliveIdx(c).forEach(i=>{const was=c.hp[i];c.hp[i]=Math.min(c.max[i],c.hp[i]+12);cure(c,i);spark(i,'#a8f0b0','ward');numberAt(i,'+'+(c.hp[i]-was))});msg='Tessa’s field kit restores up to 12 HP to everyone standing and cures them.'}}
 else{
  const r=roadDamage(c,a,cmd);dmg=r.dmg;type=cmd==='attack'?(h==='mara'?'smash':h==='ilyan'?'wind':'slash'):h==='mara'?'smash':'wind';const breaks=r.breaks,halved=r.halved;
  c.weak=Math.max(0,c.weak-1);if(cmd==='skill'&&h==='mara'){c.shield=false;if(t==='Sunder')c.weak=2}
  c.enemy=Math.max(0,c.enemy-dmg);
  msg=H.name+' uses '+(cmd==='skill'?roadSkillName(h):'Attack')+' for '+dmg+' damage'+(r.note?' ('+r.note+')':'')+'.'+(r.opening?' Opening +5.':'')+(breaks?' The shield wall splits!':halved?' The shield wall halves it.':'')+(cmd==='skill'&&h==='mara'&&t==='Sunder'&&c.road==='harrow'?' His armour cracks.':'');
  if(cmd==='skill'&&h==='ilyan'){if(c.plan.windup&&!c.interrupted){c.interrupted=true;msg+=' The gust tears the bell from Harrow’s hand'+(c.shield?' and his shield wall drops!':'!');c.shield=false}else if(c.road==='wolf')msg+=' The wolf skids back a step.';
   if(t==='Crosswind'){const j=aliveIdx(c).filter(i=>i!==a).sort((x,y)=>c.cd[y]-c.cd[x])[0];if(j!=null&&c.cd[j]){c.cd[j]--;msg+=' '+heroName(c,j)+'’s skill recharges a turn.'}}}
 }
 controls('Action',H.name,msg,[],H.face);
 if(dmg){await strike(a,'enemy',type);numberAt('enemy','−'+dmg);c.showEnemy=c.enemy;roadStats(c)}else{roadStats(c);await pause(380)}
 await hold(clamp(500+msg.length*12,800,1900));
 if(!c.enemy)return roadVictory(c);
 turnDone(c,a,cmd==='skill'&&h==='rowan'?'cover':cmd);
 let next=a+1;while(next<3&&!c.hp[next])next++;
 if(next<3){c.actor=next;busy=false;renderRoad();return}
 const p=c.plan,lines=[];
 if(c.interrupted){spark('enemy','#91ffe8','wind');animateUnit('enemy','hurt');lines.push('Harrow grabs for the bell and misses. Nothing rings.')}
 else if(p.thrust && c.guards[p.targets[0]] && c.cover<0){
   const target=p.targets[0];await motion(target,[{transform:'none'},{transform:'translateY(-12px)'},{transform:'none'}],350);
   numberAt(target,'Miss');c.shield=false;c.weak=Math.max(1,c.weak);lines.push(heroName(c,target)+' steps aside. Harrow overreaches. The next strike gains +5.');
  }else{
  let targets=p.targets.filter(i=>c.hp[i]>0);if(!targets.length)targets=[aliveIdx(c)[0]];
  let intercept=-1;if(targets.length===1&&c.cover>=0&&c.cover!==targets[0]&&c.hp[c.cover]>0){intercept=c.cover;targets=[c.cover];await motion(c.cover,[{transform:'none'},{transform:'translateX(75%)'},{transform:'translateX(55%)'}],220);spark(c.cover,'#ffd25e','ward')}
  if(p.ring){sfx('ring');const r=document.createElement('i');r.className='bellring';const q=centre('enemy');r.style.left=q.x+'px';r.style.top=q.y+'px';view.append(r);r.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(6)',opacity:0}],{duration:900}).onfinish=()=>r.remove()}
  await strike('enemy',targets[0],targets.length>1?'sweep':'claw');
  for(const i of targets){let d=p.dmg;const ready=c.prep[i];if(ready)d=Math.max(0,d-4);
   if(i===intercept)d=Math.ceil(d/(hasSkill('rowan','Bulwark')?4:2));else if(c.guards[i])d=Math.ceil(d/2);
   c.hp[i]=Math.max(0,c.hp[i]-d);numberAt(i,'−'+d);if(targets.length>1)spark(i,'#ffce78');c.prep[i]=0;
   let note='';if((p.bleed||p.ring)&&c.hp[i]>0){if(ready||i===intercept&&hasSkill('rowan','Brace'))note=p.bleed?' (no bleeding)':' (ears plugged)';else{if(p.bleed)c.bleed[i]=2;if(p.ring)c.ring[i]=2}}
   const el=document.getElementById('unit-'+i);if(!c.hp[i]&&el)el.style.opacity='.32';
   lines.push(heroName(c,i)+(i===intercept?' intercepts for ':' takes ')+d+note+'.')}
  if(intercept>=0&&c.hp[intercept]>0){await pause(240);const r=hasSkill('rowan','Riposte')?14:8;if(hasSkill('rowan','Rebuke'))c.weak=Math.max(c.weak,1);c.enemy=Math.max(0,c.enemy-r);spark('enemy','#ffd25e');animateUnit('enemy','hurt');numberAt('enemy','−'+r);sfx('slash');c.showEnemy=c.enemy;lines.push('Rowan strikes back for '+r+'.')}
  if(p.ring&&targets.some(i=>c.ring[i]))lines.push('Ears ringing: no skills next round.')
 }
 const bled=[];c.party.forEach((_,i)=>{if(c.bleed[i]&&c.hp[i]>0){c.hp[i]=Math.max(0,c.hp[i]-4);c.bleed[i]--;numberAt(i,'−4');bled.push(heroName(c,i));const el=document.getElementById('unit-'+i);if(!c.hp[i]&&el)el.style.opacity='.32'}});
 if(bled.length)lines.push(bled.join(' and ')+' bleed'+(bled.length>1?'':'s')+' for 4.');
 const response=lines.join(' ');roadStats(c);controls('Enemy turn',c.enemyName,response,[]);skipHint();await hold(clamp(900+response.length*18,1400,2800));busy=false;
 if(!c.enemy)return roadVictory(c);
 if(!c.hp.some(Boolean)){mode='defeat';controls('Party defeated','Regroup','The party is restored to full health. Try again, or step back to the road and visit the camp fire.',[['Retry battle',()=>startRoad(c.road,true,c.mastery)],['Step back',()=>openField('grain',c.mastery?44:c.road==='wolf'?36:48,'You fall back along the road to catch your breath.')]]);return}
 c.round++;c.guards=[];c.cover=-1;c.interrupted=false;c.ring=c.ring.map(v=>Math.max(0,v-1));if(c.road==='harrow'&&(c.round-1)%3===0)c.shield=true;
 c.actor=c.hp.findIndex(x=>x>0);renderRoad()}
async function roadVictory(c){busy=false;tipsLearned(c);mode='victory';stats.replaceChildren();sfx('win');
 document.getElementById('unit-enemy')?.animate([{opacity:1},{opacity:0,transform:'translateX(25%)'}],{duration:800,fill:'forwards'});
 controls('Victory',c.road==='wolf'?'The wolf slinks off':'Harrow yields','',[]);await pause(1300);
 if(c.mastery){const first=!state.steady;state.steady=true;save();return openField('grain',44,first?'Mastered. Steady Hands: every hero’s skill now recharges a turn faster.':'Mastery spar won again.',()=>first&&say([{...MARA,text:'It changed its pattern halfway through. You saw it before I did.'},{...ROWAN,text:'Couriers watch dogs. Same thing, with more teeth.'}],()=>backToField('Steady Hands: every hero’s skill now recharges a turn faster.')))}
 if(c.road==='wolf'){state.wolfDown=true;state.position={area:'grain',x:43,y:69};save();return openField('grain',null,'',()=>say(afterWolf,()=>backToField()))}
 state.harrowWon=true;state.position={area:'grain',x:66,y:70};save();openField('grain',null,'',()=>say(afterHarrow,()=>backToField()))}

// ───────── East Gate battles and shared effects ─────────
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function unit(id,asset,x,bottom,height){
 const img=document.createElement('img');img.src=art[asset];img.alt=id;img.className='unit';img.id='unit-'+id;img.style.left=x+'%';img.style.bottom=bottom+'%';img.style.height=height+'%';view.append(img);return img;
}
function wardenUnit(){const w=unit('warden','beetle',80,44,14);w.classList.add('small-foe','bronze-foe');w.animate([{transform:'translate(18%,-30%) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'});return w}
function animateUnit(id,name){
 const el=document.getElementById('unit-'+id);
 if(el){el.classList.remove('brace','lunge','hurt','pounce','intercept');void el.offsetWidth;el.classList.add(name)}
}
// Chapter II battles at the eastern gate: the bronze warden, then the sentinel.
art.bronzePlanted='assets/bronzePlanted.webp';
art.bronzeLoose='assets/bronzeLoose.webp';
art.bronzeFalling='assets/bronzeFalling.webp';
function sentinelPose(c){
 if(!c.boss)return;
 const el=document.getElementById('unit-enemy');
 const key=c.delayed||c.staggered?'bronzeFalling':c.loose&&c.round%2?'bronzeLoose':'bronzePlanted';
 if(el && el.getAttribute('src')!==art[key])el.src=art[key];
}
function startEncounter(boss=false,warden=false,retry=false){gate([...needs.fight,...needs.bronze,...(boss?['bronzePlanted','bronzeLoose','bronzeFalling']:[])],()=>startEncounterNow(boss,warden,retry))}
function startEncounterNow(boss=false,warden=false,retry=false){cancelAnimationFrame(raf);held.clear();
 const n=3,hp=[56,62,48].map(h=>h+levelHP()),enemyHP=boss?160:90;
 combat={retry,enemyName:boss?'Sentinel':'Bronze warden',boss,warden,bronze:true,n,hp,max:[...hp],cd:Array(n).fill(0),staggered:false,enemy:enemyHP,maxEnemy:enemyHP,round:1,actor:0,guards:[],cover:false,loose:false,delayed:false,weak:0,log:boss?'The sentinel grips the bridge.':'The warden clamps onto the bridge stones.'};
 mode='encounter';busy=false;selectSkill=false;screen('sky',boss?'EAST GATE · SENTINEL':'EAST GATE · WARDEN');
 if(boss)unit('enemy','bronzePlanted',84,42,60).classList.add('sentinel');else unit('enemy','beetle',79,44,20).classList.add('small-foe','bronze-foe');
 view.classList.add('battlefield');
 for(let i=0;i<n;i++)unit(i,portraits[i],[10,25,41][i],44+(i%2)*2,[35,37,36][i]);
 if(boss)view.classList.add('sentinel-stage');
 if(warden)sizeWarden();
 renderEncounter()
}
// The bronze warden keeps the size it has on the road beside the party, on every screen.
function sizeWarden(){const h=document.querySelector('#unit-0'),w=document.querySelector('#unit-enemy.bronze-foe');if(!h||!w)return;if(!h.complete){h.addEventListener('load',sizeWarden,{once:true});return}w.style.setProperty('--fh',h.offsetHeight*.78+'px');w.classList.add('sized')}
addEventListener('resize',()=>{if(mode==='encounter'&&combat?.warden)sizeWarden()});
function intent(c){
 if(compactCombat() && !selectSkill){
  if(c.delayed)return 'Sweep interrupted. Its grip is loose.';
  if(c.loose)return 'The grip is loose. A sweep is coming.';
  if(c.warden && c.round===1)return 'Mara can loosen its grip. Follow with Ilyan’s Gust to stop the sweep.';
  if(c.round%2)return c.boss&&enraged(c)?'Blazing sweep at the whole party.':'Incoming sweep at the whole party.';
  return (c.staggered?'Staggered (+6). ':'')+(c.warden?'Snap at Rowan.':'Heavy strike at Rowan.');
 }
 if(c.warden){const odd=c.round%2;let t=odd?'The warden rears up for a sweep at everyone.':'The warden snaps at Rowan.';if(odd&&!selectSkill&&c.round<4)t+=tipOnce(c,' Mara’s skill pries it loose, then Ilyan’s Gust flips it before the sweep lands.');if(!odd&&c.staggered)t+=' It’s staggered: +6 to every hit.';else if(!odd&&!selectSkill)t+=tipOnce(c,' Guard to recharge skills for the next sweep.');return t}if(c.boss){const odd=c.round%2,fury=c.enemy<=c.maxEnemy/2;let t=odd?(fury?'Its runes blaze: a stronger sweep at everyone!':'The sentinel anchors its hand for a sweep at everyone.'):(fury?'Its runes blaze: a stronger strike at Rowan!':'The sentinel sights Rowan for a heavy strike.');if(odd&&c.loose)t+=' Its fingers are slipping.';if(!odd&&c.staggered)t+=' It’s staggered: +6 to every hit.';else if(!odd&&c.round===2&&!selectSkill)t+=tipOnce(c,' Guard to recharge skills for the next sweep.');return t}}
const enraged=c=>c.boss&&c.showEnemy<=c.maxEnemy/2&&c.showEnemy>0;
// The HP bar shows c.showEnemy, which catches up with c.enemy when a hit lands on screen.
function renderStats(c){
 const tag=(t,foe)=>'<em class="tag'+(foe?' foe':'')+'">'+t+'</em>';
 const party=i=>i===0&&c.cover?tag('Covering'):c.guards[i]?tag('Guard'):'';
 const foe=[c.weak?tag('Cracked ×'+c.weak,1):'',c.loose?tag(c.delayed?'Off balance':'Grip loose',1):'',c.staggered?tag('Staggered +6',1):'',enraged(c)?tag('Runes blaze +4',1):''].join('');
 const last=c.lastShown||{hp:[...c.hp],enemy:c.showEnemy};
 stats.className='stats';
 stats.innerHTML=actors.slice(0,c.n).map((name,i)=>'<span'+(c.hp[i]<last.hp[i]?' class="dropped"':'')+'>'+name+' <meter max="'+c.max[i]+'" value="'+c.hp[i]+'"></meter> '+c.hp[i]+' HP · '+cdText(c.cd[i])+party(i)+'</span>').join('')+'<span'+(c.showEnemy<last.enemy?' class="dropped"':'')+'>'+AFFI.forge+' '+c.enemyName+' '+c.showEnemy+' HP'+foe+'</span>';
 c.lastShown={hp:[...c.hp],enemy:c.showEnemy};
 for(let i=0;i<c.n;i++){const el=document.getElementById('unit-'+i);if(el){el.classList.toggle('guarding',!!c.guards[i]&&c.hp[i]>0&&!(i===0&&c.cover));el.classList.toggle('covering',i===0&&c.cover&&c.hp[0]>0)}}
 document.getElementById('unit-enemy')?.classList.toggle('enraged',enraged(c));
}
// Wait so a message can be read; a click, Enter or Space moves on sooner.
function hold(ms){return new Promise(res=>{let t;const end=()=>{clearTimeout(t);document.removeEventListener('click',end,true);document.removeEventListener('keydown',key,true);res()};const key=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();end()}};t=setTimeout(end,ms);document.addEventListener('click',end,true);document.addEventListener('keydown',key,true)})}
const encHero=['rowan','mara','ilyan'];
// Damage a hero would deal to the bronze foe right now: used for the hit and for the preview.
function encDamage(c,a,skill){const base=(skill?(a===1?19+(state.upgrade==='Fault Line'?8:0):10):[11,12,8][a])+(c.weak?5:0)+(c.staggered?6:0);return affDmg(base,AFF[encHero[a]],'forge')}
const encPreview=(c,a,skill)=>{const d=encDamage(c,a,skill),n=affNote(AFF[encHero[a]],'forge');return d+' dmg'+(n?' ('+n+')':'')+' · '+c.enemyName+' '+c.enemy+' → '+Math.max(0,c.enemy-d)+' HP'};
function renderEncounter(){
 const c=combat,a=c.actor;
 sentinelPose(c);c.showEnemy=c.enemy;renderStats(c);
 const skill=['Cover',state.upgrade||'Hammerfall','Gust'][a];
 orderStrip([...actors.slice(0,c.n).map((n,i)=>heroChip(i,encHero[i],n)).filter(e=>e.i>=a&&c.hp[e.i]>0),{name:AFFI.forge+' '+c.enemyName,foe:1}]);
 const cd=c.cd[a],pre=selectSkill&&!a?'':'<span class="skill-desc preview">'+(selectSkill?skill:'Attack')+' · '+encPreview(c,a,selectSkill)+'</span>';
 controls('Round '+c.round+' · '+actors.slice(0,c.n).filter((_,i)=>c.hp[i]>0).join(' → ')+' → '+(c.enemyName),actors[a]+'’s turn',intent(c)+skillLine(skill,['take an ally’s next single-target hit at half damage, then strike back for 8.',hammerText(c),'After Mara loosens its grip, breaks the sweep and staggers it. 10 damage.'][a]+(cd?' Ready in '+cd+'.':''),selectSkill)+pre,selectSkill?[[skill,()=>resolveTurn('skill')],['Back',()=>{selectSkill=false;renderEncounter()}]]:[['Attack',()=>resolveTurn('attack')],[cd?'Skill ⟳'+cd:'Skill',cd?null:()=>{selectSkill=true;renderEncounter()}],['Guard',()=>resolveTurn('guard')]])
}
function hammerText(c){
 const dmg=state.upgrade==='Fault Line'?27:19;
 let t=(c.boss?'Break the sentinel’s grip: ':'Pry the warden loose: ')+dmg+' damage.';
 if(state.upgrade==='Sunder')t+=' Your next two hits deal +5.';
 return t
}
async function resolveTurn(cmd){
 if(busy||mode!=='encounter')return;busy=true;selectSkill=false;
 const c=combat,a=c.actor,skill=cmd==='skill',guard=cmd==='guard',cover=skill&&a===0;
 renderStats(c);
 let msg;
 if(guard||cover){c.guards[a]=true;if(!guard)c.cover=true;
 spark(a,'#9ce8ff','ward');motion(a,[{transform:'none'},{transform:'scale(1.04,.94)'},{transform:'none'}],350);msg=actors[a]+(guard?' guards: the next hit is halved and the skill recharges faster.':' moves to shield an ally.');renderStats(c);
 }else{
 const damage=encDamage(c,a,skill),note=affNote(AFF[encHero[a]],'forge');
 c.enemy=Math.max(0,c.enemy-damage);c.weak=Math.max(0,c.weak-1);
 if(skill&&a===1){c.loose=true;if(state.upgrade==='Sunder')c.weak=2}
 if(skill&&a===2&&c.loose&&c.round%2)c.delayed=true;
 msg=actors[a]+' uses '+(skill?(a===1?state.upgrade||'Hammerfall':'Gust'):'Attack')+' for '+damage+' damage'+(note?' ('+note+')':'')+'.';
 if(c.boss&&a===1&&skill&&c.round%2)msg+=' The bronze fingers come loose.';if(c.warden&&a===1&&skill&&c.round%2)msg+=' Its legs come loose from the stones.';
 if(skill&&a===1&&state.upgrade==='Sunder')msg+=' Its armour cracks.';
 }
 controls('Action',actors[a],msg,[]);if(!cover&&!guard){await strike(a,'enemy',a===2?'wind':a===1?'smash':'slash',()=>sentinelPose(c));numberAt('enemy','−'+msg.match(/for (\d+) damage/)[1]);c.showEnemy=c.enemy;renderStats(c);if(msg.split('. ').length>1)await hold(1100)}else await pause(370);
 if(!c.enemy)return victory(c);
 turnDone(c,a,cover?'cover':cmd);
 c.log=msg;let next=a+1;while(next<c.n&&!c.hp[next])next++;
 if(next<c.n){c.actor=next;busy=false;renderEncounter();return}
 let targets=c.round%2?c.hp.map((_,i)=>i).filter(i=>c.hp[i]>0):[c.round%2?1:0];
 if(!c.hp[targets[0]])targets=[c.hp.findIndex(x=>x>0)];
 let response;
 if(c.delayed){spark('enemy','#91ffe8','wind');response=c.warden?'Ilyan’s gust flips the warden onto its back. The sweep misses and it staggers!':'Ilyan blows the loosened hand clear. The sweep misses and the sentinel staggers!';animateUnit('enemy','hurt')}
 else{
 const intercept=targets.length===1&&targets[0]!==0&&c.cover&&c.hp[0]>0;if(intercept){targets=[0];await motion(0,[{transform:"none"},{transform:"translateX(75%)"},{transform:"translateX(55%)"}],220);spark(0,"#9ce8ff","ward")};
 await strike("enemy",targets[0],targets.length>1?"sweep":"claw");response=targets.map(i=>{let hit=c.boss?(c.round%2?20:24):(c.round%2?16:14);if(c.boss&&c.enemy<=c.maxEnemy/2)hit+=4;if(intercept)hit=Math.ceil(hit/(hasSkill('rowan','Bulwark')?4:2));else if(c.guards[i])hit=Math.ceil(hit/2);c.hp[i]=Math.max(0,c.hp[i]-hit);numberAt(i,'−'+hit);if(targets.length>1&&i!==targets[0])spark(i,'#ffce78');const el=document.getElementById('unit-'+i);if(!c.hp[i]&&el)el.style.opacity='.32';return actors[i]+(intercept?' intercepts the blow for ':' takes ')+hit+' damage.'}).join(' ');
 if(intercept&&c.hp[0]>0){await pause(260);const r=hasSkill('rowan','Riposte')?14:8;c.enemy=Math.max(0,c.enemy-r);spark('enemy','#9ce8ff');animateUnit('enemy','hurt');numberAt('enemy','−'+r);c.showEnemy=c.enemy;response+=' Rowan strikes back for '+r+' damage.'}}
 renderStats(c);controls('Enemy turn',c.enemyName,response,[]);skipHint();await hold(clamp(900+response.length*18,1400,2600));busy=false;
 if(!c.enemy)return victory(c);
 if(!c.hp.some(Boolean)){mode='defeat';controls('Party defeated','Regroup','The party is restored to full health. Try again, or step back and catch your breath.',[['Retry battle',()=>startEncounter(c.boss,c.warden,true)],['Step back',()=>retreat(c)]]);return}
 c.round++;c.guards=[];c.staggered=c.delayed;c.cover=c.loose=c.delayed=false;c.actor=c.hp.findIndex(x=>x>0);c.log=response;renderEncounter()
}
async function victory(c){busy=false;tipsLearned(c);if(c.warden){state.warden=true;state.position={area:'sky',x:74,y:57};save();openField('sky');return say(afterWarden,()=>backToField())}if(c.boss){mode='victory';const s=document.getElementById('unit-enemy');s?.classList.remove('enraged');s?.classList.add('dormant');stats.replaceChildren();controls('Victory','The sentinel’s hand opens','',[]);await pause(1500);if(state.ended)return openField('sky',70,'The sentinel settles back into sleep. Practice complete.');state.bossWon=true;state.scene='beacon';save();return beacon()}}
function skipHint(){const t=document.createElement('small');t.className='controls-hint';t.textContent=matchMedia('(pointer:coarse)').matches?'Tap to continue':'Click or press Enter to continue';panel.append(t)}
function retreat(c){
 openField('sky',state.bossWon?90:60,'You fall back from the arch to catch your breath.')
}
async function motion(id,frames,ms){
 const el=document.getElementById('unit-'+id);if(!el)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const a=el.animate(frames,{duration:reduced?45:ms,easing:'cubic-bezier(.28,.02,.22,1)'});await a.finished.catch(()=>{})
}
function centre(id){const r=document.getElementById('unit-'+id).getBoundingClientRect(),v=view.getBoundingClientRect();return {x:r.left+r.width*.5-v.left,y:r.top+r.height*.53-v.top}}
function spark(id,colour,kind='hit'){
 const p=centre(id),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let i=0;i<(quiet?1:9);i++){
 const e=document.createElement('i');e.className='spark';e.style.background=colour;e.style.color=colour;e.style.left=p.x+'px';e.style.top=p.y+'px';view.append(e);
 const angle=(i/9)*Math.PI*2;const distance=24+11*(i%3);
 const fx=e.animate([{transform:'rotate('+angle+'rad) scaleX(.25)',opacity:.9},{transform:'translate('+Math.cos(angle)*distance+'px,'+Math.sin(angle)*distance+'px) rotate('+angle+'rad) scaleX(1.5)',opacity:0}],{duration:quiet?80:380+i*10,easing:'ease-out'});fx.onfinish=()=>e.remove()
 }
 if(kind==='smash'||kind==='ward'||kind==='wind'){
 const r=document.createElement('i');r.className='ripple';r.style.cssText+=';left:'+p.x+'px;top:'+p.y+'px;color:'+colour;view.append(r);
 const a=r.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(1.8)',opacity:0}],{duration:quiet?70:480});a.onfinish=()=>r.remove()
 }
}
async function strike(from,to,type,onContact){const who=typeof from==='number'?(combat?.party?.[from]??['rowan','mara','ilyan'][from]):null;if(who==='rowan'||who==='mara')return weaponSwing(from,to,type,who==='mara',onContact);
 if(who==='tessa')return roadWeapon(from,to,'tessa','jab');
 if(from==='enemy'&&combat.road==='harrow'){
  const action=['bash','thrust','bell'][(combat.round-1)%3];
  return roadWeapon(from,to,'harrow',action);
 }
 const a=centre(from),b=centre(to),dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1;
 const ranged=type==='wind'||type==='sweep'||(from==='enemy'&&combat.boss),reach=ranged?0:Math.max(0,dist-view.clientWidth*.105)/dist;
 // a lunge never carries the attacker past the edge of the screen
 const ar=document.getElementById('unit-'+from).getBoundingClientRect(),vr=view.getBoundingClientRect(),tx=clamp(dx*reach,vr.left-ar.left+ar.width*.08,vr.right-ar.right-ar.width*.08);
 const travel=motion(from,[{transform:'none'},{offset:.22,transform:'translate('+(-Math.sign(dx)*5)+'px,2px) rotate(-3deg)'},{offset:.51,transform:'translate('+tx+'px,'+(dy*reach-5)+'px) rotate(5deg)'},{offset:.64,transform:'translate('+tx+'px,'+dy*reach+'px)'},{transform:'none'}],530);
 await pause(165);const colour={slash:'#fff0a8',smash:'#ffa548',wind:'#91ffe8',claw:'#ffc4aa',sweep:'#ffce78'}[type];
 const trail=document.createElement('i');trail.className='streak';trail.style.left=(ranged?a.x:b.x-23)+'px';trail.style.top=(ranged?a.y:b.y)+'px';trail.style.background=colour;view.append(trail);
 const ang=ranged?Math.atan2(dy,dx):-.75;
 const end=ranged?'translate('+dx+'px,'+dy+'px) ':'translate(12px,-7px) ';
 const t=trail.animate([{transform:'rotate('+ang+'rad) scaleX(.25)',opacity:0},{offset:.22,opacity:1},{transform:end+'rotate('+ang+'rad) scaleX(1.4)',opacity:.1}],{duration:200});t.onfinish=()=>trail.remove();
 await pause(ranged?155:72);onContact?.();spark(to,colour,type);sfx(type);motion(to,[{filter:'brightness(1.55)'},{transform:'translateX('+Math.sign(dx)*5+'px)'},{transform:'none'}],230);await travel
}
// Anchor each pose at the feet; only close the distance beyond the reach of the drawn weapon.
async function roadWeapon(from,to,actor,move){
 const source=document.getElementById('unit-'+from),target=document.getElementById('unit-'+to);
 const scene=view.getBoundingClientRect(),r=source.getBoundingClientRect(),t=target.getBoundingClientRect();
 const sheet=roadPoses[actor],sign=actor==='harrow'?-1:1;
 const origin=r.left+r.width/2+r.height*sheet.anchor;
 const contact=sign>0?t.left+t.width*.20:t.right-t.width*.20;
 const reach=move==='bash'?r.height*.32:sheet.reach*r.height;
 const advance=move==='bell'?0:sign*Math.max(0,sign*(contact-origin)-reach);
 const pose=document.createElement('div');
 pose.className='pose road-pose';
 Object.assign(pose.style,{left:(origin-scene.left)+'px',bottom:(scene.bottom-r.bottom)+'px',
  width:(r.height*sheet.ratio)+'px',height:r.height+'px',backgroundImage:'url('+sheet.src+')'});
 view.append(pose);source.style.visibility='hidden';
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ms=quiet?220:move==='bash'?530:680;
 const travel=pose.animate([{transform:'translateX(-50%)'},
  {offset:.31,transform:'translateX(calc(-50% + '+(quiet?0:-sign*4)+'px))'},
  {offset:.56,transform:'translateX(calc(-50% + '+advance+'px))'},
  {offset:.72,transform:'translateX(calc(-50% + '+advance+'px))'},
  {transform:'translateX(-50%)'}],{duration:ms,easing:'ease-in-out'});
 try{
  pose.style.backgroundPosition='50% 0';await pause(ms*.39);
  pose.style.backgroundPosition=move==='bash'?'0% 0':move==='bell'?'50% 0':'100% 0';
  await pause(ms*.17);
  spark(to,actor==='tessa'?'#ffdd8a':'#ffe6a8',move==='bell'?'ward':move==='bash'?'smash':'hit');
  if(move!=='bell')sfx(move==='bash'?'smash':'slash');
  motion(to,[{filter:'brightness(1.65)'},{transform:'translateX('+(sign*4)+'px)'},{transform:'none'}],190);
  await pause(ms*.18);pose.style.backgroundPosition='0% 0';
  await travel.finished.catch(()=>{});
 }finally{pose.remove();source.style.visibility=''}
}
async function weaponSwing(from,to,type,hammer=from===1,onContact,heavy=false){
 const src=document.getElementById('unit-'+from),foe=document.getElementById('unit-'+to);
 const zone=view.getBoundingClientRect(),r=src.getBoundingClientRect(),e=foe.getBoundingClientRect();
 const atlas=art[hammer?'hammerFrames':'swordFrames'];
 const pose=document.createElement('div');pose.className='pose';pose.setAttribute('aria-hidden','true');
 const height=r.height*atlas.scale,width=height*atlas.ratio;
 const origin=r.left+r.width*.5-zone.left,foot=r.bottom-zone.top;
 const contact=e.left-zone.left+e.width*.23;
 const stop=Math.max(origin,contact-width*.42),advance=stop-origin;
 pose.style.cssText+=';left:'+origin+'px;bottom:'+(zone.height-foot)+'px;width:'+width+'px;height:'+height+'px;background-image:url('+atlas.src+')';
 view.append(pose);src.style.visibility='hidden';
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const period=quiet?260:heavy?980:hammer?780:630;
 const depth=clamp(e.bottom-r.bottom,-height*.42,height*.48);
 const step=(x,y)=>'translate(calc(-50% + '+x+'px),'+y+'px)';
 const movement=pose.animate([{transform:step(0,0)},{offset:.29,transform:step(heavy?-5:advance*.3,heavy?-4:depth*.3)},{offset:.52,transform:step(advance,depth)},{offset:.75,transform:step(advance,depth)},{transform:step(0,0)}],{duration:period,easing:'linear'});
 try{
  pose.style.backgroundPosition='0% 0';await pause(period*.22);
  pose.style.backgroundPosition='33.333333% 0';await pause(period*.30);
  pose.style.backgroundPosition='66.666667% 0';onContact?.();if(heavy&&!quiet) spark(to,'#ffdf91','impact');spark(to,hammer?'#ffbc59':'#fff2b5',type);sfx(hammer?'smash':'slash');
  motion(to,[{filter:'brightness(1.75)'},{transform:'translateX(6px) rotate(2deg)'},{transform:'none'}],220);
  await pause(period*.22);pose.style.backgroundPosition='100% 0';await movement.finished.catch(()=>{})
 }finally{pose.remove();src.style.visibility=''}
}

function numberAt(id,text){const p=centre(id),el=document.createElement('b');el.className='damage';el.textContent=text;el.style.left=p.x+'px';el.style.top=p.y+'px';view.append(el);const a=el.animate([{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-32px)',opacity:0}],{duration:800});a.onfinish=()=>el.remove()}

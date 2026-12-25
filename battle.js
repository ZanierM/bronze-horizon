// Battles: the one battle engine every fight runs on, the Grain Road and East Gate fight
// definitions, and the unit, motion and hit effects. The Vale fights are defined in vale.js.
// Loaded after the main script, so globals such as state, combat, mode, view, panel and
// controls() are already defined.

// ───────── Shared battle core ─────────
// The rail follows the same order as advance() and enemies().
const visibleFoes=c=>c.foes.filter(f=>f.hp>0&&!f.hidden);
const pendingFoes=c=>c.earlyResolved?[]:visibleFoes(c).filter(f=>f.plan&&f.i>=(c.enemyIndex??0));
const isDanger=p=>p.danger??['charge','pounce','lunge','thrust','bell','sweep'].includes(p.act);
const willAct=f=>!['governor','clapper'].includes(f.k)&&f.plan.act!=='none'&&!(f.plan.act==='discharge'&&!f.plan.dmg);
function paintTurnOrder(c){
 let rail=view.querySelector('.turn-diamonds');
 if(!rail){rail=document.createElement('div');rail.className='turn-diamonds';rail.setAttribute('role','img');view.append(rail)}
 const heroes=c.enemyIndex!=null?[]:c.heroes.map((h,i)=>({h,i})).filter(({h,i})=>h.hp>0&&(c.acted?i===c.actor||!c.acted.has(i):i>=c.actor));
 heroes.sort((x,y)=>(y.i===c.actor)-(x.i===c.actor));
 const icons=[...heroes.map(({h,i})=>({name:h.name,key:HEROES[h.id].face,portrait:true,active:i===c.actor,available:!!c.acted&&i!==c.actor})),
  ...pendingFoes(c).filter(willAct).map(f=>{
   const face=f.art?.startsWith('roster-')?null:({dace:'daceFace',cutter:'cutterFace'})[f.k]||speakerPortraits[f.name]||speakerPortraits[f.short];
   return {name:f.short,danger:!!BossView.risk(c,f),key:face||f.art,portrait:!!face,active:f.i===c.enemyIndex};
  })];
 const label=icons.map(({name,active,available})=>name+(active?' acting':available?' available':'')).join(', ');
 rail.setAttribute('aria-label','Round '+c.round+'. '+(label?'Turn order: '+label:'Round resolving'));rail.title=rail.getAttribute('aria-label');
 rail.hidden=!icons.length;
 const acting=icons.find(i=>i.active);
 const turn=document.createElement('b');turn.className='turn-label';turn.textContent='Round '+c.round+(acting?' · '+acting.name:'');
 rail.classList.toggle('long-order',icons.length>5);
 rail.replaceChildren(...icons.map(({name,key,portrait,active,available,danger})=>{
  const tile=document.createElement('span'),img=document.createElement('img');
  tile.classList.toggle('portrait',!!portrait);tile.classList.toggle('current',!!active);tile.classList.toggle('available',!!available);
  tile.classList.toggle('hostile',danger!==undefined);tile.classList.toggle('severe',!!danger);
  tile.dataset.combatant=name;img.src=art[key];img.alt='';tile.title=name+(active?' · acting':available?' · available':'');tile.append(img);
  return tile;
 }));
 rail.append(turn);Focus.rail(c,rail,turn);
}
// In battle the label names only the place, in title case: the enemy's name is on its health plate.
const placeName=l=>l.split(' · ')[0].toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase());
function clearOrder(){view.querySelectorAll('.boss-entry,.boss-fragment,.part-mark').forEach(e=>e.remove());view.querySelector('.turn-diamonds')?.remove();view.querySelector('.enemy-health')?.remove()}
// Affinities: Forge beats Steel, Steel beats Wild, Wild beats Forge. A hero's strong hit deals ×1.25, a weak one ×0.8.
// Only the heroes' attacks use it: the party is fixed in most fights, so it says who should strike, not who suffers.
const AFF={rowan:'steel',mara:'forge',ilyan:'wild',tessa:'wild'},BEATS={forge:'steel',steel:'wild',wild:'forge'};
const affMul=(a,d)=>!a||!d?1:BEATS[a]===d?1.25:BEATS[d]===a?.8:1;
const affDmg=(n,a,d)=>n>0?Math.max(1,Math.round(n*affMul(a,d))):n;
const affNote=(a,d)=>{const m=affMul(a,d);return m>1?'strong hit ×1.25':m<1?'weak hit ×0.8':''};
const affName=a=>a[0].toUpperCase()+a.slice(1);
// Skills recharge: after use a skill needs two more turns (one with Steady Hands); Guard recharges a turn faster.
const skillCd=()=>state.steady?1:2;
// Battle tips show the first time a pattern is met, and again on a retry after a loss. Winning marks them learned.
const tipKey=t=>t.trim().slice(0,48);
function tipOnce(c,t){return t&&(c.retry||!(state.tips||[]).includes(tipKey(t)))?t:''}
function tipsLearned(c){if(!c?.tipsShown)return;state.tips??=[];for(const k of c.tipsShown)if(!state.tips.includes(k))state.tips.push(k);save()}
function turnDone(c,i,cmd){if(cmd==='skill'||cmd==='cover'){c.cd[i]=c.fresh?0:Math.max(1,skillCd()-(c.fast?.[i]||0));c.fresh=false}else c.cd[i]=Math.max(0,c.cd[i]-(cmd==='guard'||cmd==='prepare'?2:1))}
const compactCombat=()=>matchMedia('(pointer:coarse), (max-width:950px)').matches;

// ───────── The battle engine ─────────
// Every battle in the game runs through this one engine. A fight is a definition in FIGHTS: who
// fights, where they stand, what each foe telegraphs each round, its tips, and hooks for its own
// rules (the mill wheel, the cart horse, the signal bell, the sentinel's grip). Heroes and foes are
// the same kind of object in every fight, so damage, cooldowns, cover, statuses, previews, intent
// labels and the turn order behave the same way everywhere.
//
// A definition can give: vale, techs, assets(o), party(o), setup(c,o), bg(o), label(o), classes(o),
// foes(o), heroAt(i), heroClass, layout(c), chooseOrder(c), plans(c), intent(c,H), tip(c,H),
// skillNote(c,H), preButtons(c,H), extraButtons(c,H), command{name:fn}, afterHit(c,H,cmd,foe,lines),
// onShellBreak(c,foe), onContact(c), foeTurn(c,f,lines), onIntercept(c), afterFoes(c,lines),
// notches(c) (how many answers break them, if not the usual), onBreak(c) (a broken enemy skips this round), endRound(c), halves(c,f) (true: hits on f are halved), foeTags(c,f), extraStats(c), onStats(c), onRender(c), onMark(c,f,el), markInset(c,el),
// targetNote(c,f), enemyTitle(c), victory(c), retry(c), stepBack(c), defeatText, endPractice(c),
// opening(c), roundStart(c), hint(c,H), markText(c,f), heroTags(c,h,i) (extra tags on a hero's card),
// onTag(c,a,out,inn,lines) (after a tag-in move).
const FIGHTS={};
const VERB={charge:'charges',snap:'snaps',lunge:'lunges',claw:'rakes',pounce:'pounces',bite:'bites',rake:'rakes',bash:'bashes',thrust:'thrusts',bell:'rings the bell',sweep:'sweeps',strike:'strikes'};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const aliveHeroes=c=>c.heroes.map((_,i)=>i).filter(i=>c.heroes[i].hp>0);
const standing=(c,id)=>c.heroes.some(h=>h.id===id&&h.hp>0);
function startBattle(key,o={}){
 const D=FIGHTS[key],heroes=[...D.party(o),...(D.bench?.(o)||[])].map(id=>HEROES[id]);
 const assets=heroes.flatMap(h=>{
  const set=FRAME_OF[h.art];
  return [h.art,h.face,...(set?Array.from({length:FRAMESETS[set].n},(_,i)=>set+'-'+i):[])];
 });
 gate([...D.assets(o),...FRAME_KEYS,...assets],()=>startBattleNow(key,o));
}
function startBattleNow(key,o={}){cancelAnimationFrame(raf);panel.replaceChildren();panel.className='';panel.style.minHeight='';held.clear();view.parentElement.style.removeProperty('--bar-w');view.parentElement.style.setProperty('--bar-min',FIGHTS[key].party(o).length>3?'32%':'36%');
 const D=FIGHTS[key],ids=D.party(o),L=growth();
 const charm=typeof keepsake==='function'&&keepsake('gull')?3:0;
 const make=id=>{const H=HEROES[id],gear=Outfitter.stats(id),hp=H.hp+6*L+Trails.bonus(id)+gear.hp;return {id,name:H.name,hp,max:hp,atk:H.atk+gear.atk+(D.vale?L:0),down:0,bleed:0,ring:0,prep:0,charm}};
 const heroes=ids.map(make),bench=D.bench?D.bench(o).map(make):null;
 const foes=D.foes(o).map((f,i)=>({i,short:f.name,the:'the '+f.name.toLowerCase(),...f,max:f.hp,show:f.hp,plan:null,dazed:0,crack:0,exposed:false,shell:!!f.shell}));
 combat={key,def:D,vale:!!D.vale,kind:o.kind,retry:!!o.retry,practice:!!o.practice,party:ids,heroes,foes,cd:ids.map(()=>0),bench,benchCd:bench?.map(()=>0),fast:null,round:1,actor:-1,step:'cmd',sel:0,cover:-1,guards:[],weak:0};
 const c=combat;Focus.start(c);D.setup?.(c,o);Break.start(c);view.parentElement.querySelectorAll('.toast,.levelup').forEach(e=>e.remove());
 mode='encounter';score.battle(c);busy=false;selectSkill=false;screen(D.bg(o),placeName(D.label(o)));view.querySelector('.badge')?.classList.add('battle-place');view.classList.add('battlefield',...(D.classes?.(o)||[]));
 foes.forEach((f,i)=>{const el=unit(f.uid,f.art,f.x,f.bottom,f.h);el.classList.add(...(f.cls||[]));el.dataset.k=f.k;if(f.fh)el.style.setProperty('--fh',f.fh+'%');el.onclick=()=>pickFoe(i)});
 heroes.forEach((h,i)=>{const [x,b,ht]=D.heroAt(i,o);const el=unit(i,HEROES[h.id].art,x,b,ht);if(D.heroClass)el.classList.add(D.heroClass)});
 Footing.place(c);D.layout?.(c);Records.witness(c);BossView.start(c);
 // A fight can open with a story beat (a recruit's first move) before round 1.
 const opening=D.opening?.(c);
 if(opening)opening.then(()=>{if(combat===c)newRound(c)});else newRound(c)}
// Each round: the foes choose their plans, then a fight may play a beat (Brine's harpoon) before the heroes act.
function newRound(c=combat){c.enemyIndex=null;c.def.plans(c);Tactics.plan(c);Break.hold(c);c.acted=c.def.chooseOrder?.(c)?new Set():null;c.actor=-1;busy=true;
 if(c.foesFirst){c.foesFirst=false;return enemies(c,true)}
 const beat=c.def.roundStart?.(c);if(beat)beat.then(()=>{if(combat===c)advance(c)});else advance(c)}
// A story beat inside a fight: one message with the speaker's portrait, held long enough to read (a tap skips it).
async function battleBeat(c,face,title,text){busy=true;battleStats(c);battleMarks(c);controls('Battle',title,text,[],face);skipHint();await hold(clamp(1400+text.length*16,2400,4400))}
// Next hero to act: in party order, or any hero who hasn't acted when the fight lets you choose.
async function advance(c){
 let n=c.acted?0:c.actor+1;
 while(n<c.heroes.length){
  if(c.acted?.has(n)){n++;continue}
  const h=c.heroes[n];
  if(h.hp>0&&h.down){h.down=0;c.acted?.add(n);battleStats(c);controls('Knocked down',h.name,h.name+' is still getting up and loses this turn.',[],HEROES[h.id].face);skipHint();await hold(1500);n++;continue}
  if(h.hp>0)break;n++}
 if(combat!==c||mode!=='encounter')return; // the battle ended or was replaced while waiting
 if(n<c.heroes.length){c.actor=n;busy=false;c.step='cmd';renderBattle();return}
 if(c.earlyResolved){c.earlyResolved=false;return finishRound(c)}
 await enemies(c)}
const skillName=(c,id)=>({rowan:'Cover',mara:c.vale?'Hammerfall':c.def.techs?techOf('mara'):state.upgrade||'Hammerfall',ilyan:'Gust',tessa:'Mend'}[id]||(TECH[id]&&techOf(id)));
const sunders=c=>!c.vale&&(c.def.techs?techOf('mara'):state.upgrade)==='Sunder';
function skillBase(c,id){if(id==='mara'&&techOf('mara')==='Temper')return 22;if(id==='mara')return c.vale?18:state.upgrade==='Fault Line'?27:19;if(id==='ilyan')return c.def.techs&&techOf('ilyan')==='Gale'?16:10;return 0}
const dealsDamage=(id,cmd)=>cmd==='attack'||id==='mara'||id==='ilyan'||saltDamageSkill(id);
const mendPower=n=>n+Outfitter.mend()+(keepsake('bark')?6:0);
// What Rowan strikes back for after a Cover.
const riposte=()=>(hasSkill('rowan','Riposte')?14:8)+Outfitter.counter();
function skillDesc(c,H){
 const ally=c.heroes.length===2?c.heroes.find(h=>h!==H).name+'’s':'an ally’s';let t;
 if(H.id==='rowan')t='take '+ally+' next single hit at '+(hasSkill('rowan','Bulwark')?'a quarter':'half')+' damage'+(hasSkill('rowan','Brace')?' (Brace: no knock-downs, bleeding or ringing)':'')+', then strike back for '+riposte()+'.'+(hasSkill('rowan','Rebuke')?' Rebuke: the next hit deals +5.':'');
 else if(c.def.skillText?.(c,H))t=c.def.skillText(c,H);
 else if(saltRoster().includes(H.id))t=TECH[H.id][techOf(H.id)];
 else if(H.id==='mara')t=c.vale?'18 damage and cracks a shell'+(hasSkill('mara','Ringing Blow')?'; dazes (next attack −6) and knocks the next hound too':'')+'.':TECH.mara[state.upgrade||'Sunder'];
 else if(H.id==='ilyan')t=c.def.techs?TECH.ilyan[techOf('ilyan')]:'10 damage, and interrupts a wind-up.';
 else if(compactCombat())t=(techOf('tessa')==='Poultice'?'+24 HP and cures the most hurt ally, even if fallen.':'+12 HP and cures everyone standing.')+' Prepare: no bleeding or bell next time, and 4 less from the next hit.';
 else t=TECH.tessa[techOf('tessa')]+' Prepare (always ready): everyone ignores the next bleed or bell and takes 4 less from the next hit; it recharges Mend like Guard.';
 if(H.id==='tessa')t=t.replace(/\b(12|24)\b/g,n=>mendPower(+n));
 if(H.id==='wenna'&&Outfitter.rally()&&['Rally','Strike Call'].includes(techOf('wenna')))t=t.replace(/\+([46])\b/,(_,n)=>'+'+(+n+Outfitter.rally()));
 return t+(c.def.skillNote?.(c,H)||'')}
// Damage a hero would deal to a foe right now: used for the hit itself and for the preview.
function heroDamage(c,H,cmd,foe){
 const skill=cmd==='skill',hammer=H.id==='mara',bonus=[];let dmg=skill?(saltSkillPower(H.id)??skillBase(c,H.id)):H.atk;
 dmg+=Skills.damage(c,H,cmd,foe,bonus)+Outfitter.damage(H,cmd,foe,bonus);
 if(cmd==="attack"&&c.focus?.armed){dmg+=Focus.drive();bonus.push("Drive +"+Focus.drive())}
 if(H.tandem){dmg+=H.tandem;bonus.push('Tandem +'+H.tandem)}
 if(H.rally){dmg+=H.rally;bonus.push('rallied +'+H.rally)}
 if(H.charm){dmg+=H.charm;bonus.push('Linn’s gull +'+H.charm)}
 if(foe.brittle){dmg+=8;bonus.push('brittle +8')}
 if(c.tailwind&&c.tailwind!==H.id){dmg+=6;bonus.push('tailwind +6')}
 if(skill&&hammer&&(['crane','governor'].includes(foe.k)||(foe.k==='clapper'&&hasSkill('mara','Shatter'))))return {dmg:foe.hp,bonus:['weak point'],shatter:true};
 if(foe.submerged)return {dmg:0,bonus:['underwater'],breaks:false,halved:false};
 if(c.vale){
  if(!hammer&&foe.flankRound===c.round){dmg+=6;bonus.push('flank cut +6')}
  if(hammer&&skill&&c.cover===0){dmg+=4;bonus.push('covered wind-up +4')}
 }
 if(c.weak){dmg+=5;bonus.push('opening +5')}
 if(foe.crack){dmg+=3;bonus.push('cracked +3')}
 if(foe.exposed||foe.openWound){const e=foe.openBonus?foe.openBonus(H):6;dmg+=e;bonus.push((foe.openLabel||'open')+' +'+e)}
 const breaks=!!foe.shell&&!foe.unbreakable&&hammer&&skill,through=hammer&&hasSkill('mara','Split Shell');
 // A fight's own rule can halve a hit too, and returns the sentence that says why. Nothing shelters a broken enemy.
 const broken=Break.on(c),why=!foe.shell&&!broken&&c.def.halves?.(c,foe,H,cmd),halved=!!foe.shell&&!breaks&&!through||!!why;if(halved)dmg=Math.ceil(dmg/2);
 if(broken){dmg=Math.ceil(dmg*Break.POWER);bonus.push('broken ×'+Break.POWER)}
 const note=affNote(AFF[H.id],foe.aff);if(note)bonus.push(note);
 return {dmg:affDmg(dmg,AFF[H.id],foe.aff),bonus,breaks,halved,why,broken}}
// The word under a damage number: why it was bigger or smaller than usual.
function hitTag(H,foe,hit){if(hit.shatter)return 'broken!';if(hit.breaks)return foe.shellName==='Shield wall'?'shield broken!':'shell cracked!';if(hit.halved)return 'halved';if(hit.broken)return 'broken ×'+Break.POWER;const m=affMul(AFF[H.id],foe.aff);return m>1?'strong ×'+m:m<1?'weak ×'+m:''}
// The short form fits one line on a phone: "24 dmg ×1.25 · 144 → 120 HP".
const preview=(c,H,cmd,foe,short)=>{if(foe.submerged)return 'underwater: no damage, and it bites back';const hit=heroDamage(c,H,cmd,foe),skill=cmd==='skill';
 if(hit.halved)return hit.dmg+' dmg · halved · '+Math.max(0,foe.hp-hit.dmg)+' HP';
 if(hit.shatter)return 'Breaks '+(foe.k==='crane'?'gear':foe.short.toLowerCase())+' · '+foe.hp+' → 0 HP';
 const effect=hit.breaks?(foe.shellName==='Shield wall'?'Breaks shield':'Breaks shell'):skill&&foe.k==='engine'&&foe.plan?.act==='pressure'?({ilyan:'Halves discharge',brine:'Stops discharge'})[H.id]:'';
 if(effect)return hit.dmg+' dmg · '+effect+' · '+Math.max(0,foe.hp-hit.dmg)+' HP';
 const d=hit.dmg,n=affNote(AFF[H.id],foe.aff),m=affMul(AFF[H.id],foe.aff);return d+' dmg'+(short?(m!==1?' ×'+m:''):n?' ('+n+')':'')+' · '+(short?'':foe.short.replace(/^(Left|Right) /,'')+' ')+foe.hp+' → '+Math.max(0,foe.hp-d)+' HP'};
function renderBattle(){
 const c=combat,D=c.def,a=c.actor,H=c.heroes[a];
 if(c.kind==='cutters')Tactics.refresh(c);
 Records.witness(c);D.onRender?.(c);battleStats(c);battleMarks(c);setTimeout(()=>{if(combat===c&&!busy)battleMarks(c)},120);setTimeout(()=>{if(combat===c&&!busy)battleMarks(c)},600);
 if(c.step==='target')return renderTarget();
 if(c.step==='tag')return renderTag();
 if(c.step==='courier')return courierTarget(c);
 const deaf=H.ring>0,skillOn=c.step==='skill',name=skillName(c,H.id),cd=c.cd[a];selectSkill=skillOn;
 const compact=compactCombat(),alive=c.foes.filter(f=>f.hp>0),one=alive.length===1?alive[0]:null;
 let body='';
 const tip=deaf||skillOn?'':tipOnce(c,D.tip?.(c,H));
 if(deaf)body+=' <b>'+H.name+' is deafened: no skills this round.</b>';
 else if(skillOn){
  const heading=H.id==='tessa'?'Mend · '+techOf('tessa'):name;
  body+='<strong class="battle-skill-name">'+heading+'</strong>'+skillDesc(c,H)+(cd?' Ready in '+cd+'.':'');
  if(one&&dealsDamage(H.id,'skill'))body+='<span class="skill-desc preview">'+preview(c,H,'skill',one,compact)+'</span>';
 }
 const back=['Back',()=>{c.step='cmd';renderBattle()}];let buttons;
 if(skillOn){
  if(H.id==='tessa')buttons=[[cd?'Mend ⟳'+cd:'Mend',cd?null:()=>act('skill')],['Prepare',()=>act('prepare')],back];
  else if(H.id==='rowan')buttons=[['Cover',()=>act('cover')],back];
  else buttons=[[name,()=>dealsDamage(H.id,'skill')?aimCommand('skill'):act('skill')],back];
  if(courierAvailable(c,H))buttons.splice(-1,0,['Courier’s Mark',()=>{c.step='courier';renderBattle()}]);
 }else{
  const others=c.heroes.some((h,i)=>i!==a&&h.hp>0),skill=deaf||(H.id==='rowan'&&!others)?[]:H.id==='tessa'||!cd?[['Skill',()=>{c.step='skill';renderBattle()}]]:[['Skill ⟳'+cd,null]];
  buttons=[...(D.preButtons?.(c,H)||[]),['Attack',()=>aimCommand('attack')],...skill,['Guard',()=>act('guard')],...(D.extraButtons?.(c,H)||[]),...(!H.bound&&c.bench?.some(b=>b.hp>0)?[['Tag',()=>{c.step='tag';renderBattle()}]]:[])];
 }
 controls('Round '+c.round,H.name+'’s turn',body,buttons);
 if(skillOn)panel.classList.add('battle-skill');
 for(const b of panel.querySelectorAll('.actions button')){const cmd=b.textContent;if(['Attack','Guard','Skill','Tag','Back'].includes(cmd))b.dataset.cmd=cmd;if(cmd.startsWith('Skill'))b.title=name+(cd?' · Ready in '+cd+' turns':'')}
 const enabled=[...panel.querySelectorAll('.actions button:enabled')];
 (skillOn?enabled[0]:enabled.find(b=>b.textContent==='Attack'))?.classList.add('default');
 // Mark a command the player has not used yet, such as Sweep, Kick, Signal Brine or Tag.
 const plain=['Attack','Skill','Guard','Back','Confirm','Cover','Prepare','Mend'];
 for(const b of panel.querySelectorAll('.actions button')){const k=b.textContent.replace(/ ⟳\d+$/,'');if(!b.disabled&&!plain.includes(k)&&skillName(c,H.id)!==k&&!(state.usedCmds||[]).includes(k)){b.classList.add('new-cmd');b.addEventListener('click',()=>{(state.usedCmds??=[]).push(k);save()},{once:true})}}
 showBattleIntent(c,tip);
 fitCommandBar();
}
// Short suggestions for the threat line, using the party and commands this hero actually has.
const canSkill=(c,H,id)=>H.id===id&&!c.cd[c.actor]&&!H.ring;
// A hero's skill is still on offer this round: standing, not yet acted (any order where the player chooses it),
// recharged and not deafened.
function skillOpen(c,id){const i=c.heroes.findIndex(h=>h.id===id),h=c.heroes[i];if(!h||h.hp<=0||h.ring||c.cd[i])return false;
 return i===c.actor||(c.acted?!c.acted.has(i):i>c.actor)}
// Rowan's Cover can still take a single hit aimed at someone else this round.
const coverOpen=(c,t)=>t!=null&&c.heroes[t]?.id!=='rowan'&&c.heroes[t]?.hp>0&&c.cover<0&&skillOpen(c,'rowan');
// The usual answer to one foe's plan: Guard what's coming at you, Cover what's coming at someone else.
function answerHint(c,H,p){if(!p||p.act==='none'||p.act==='horse')return '';
 if(p.targets?.length>1)return 'Guard halves it';
 if(c.cover>=0&&c.cover!==p.t&&!p.noCover)return 'Rowan is covering';
 if(p.t===c.actor)return coverOpen(c,p.t)&&!p.noCover?(p.dodge?'Guard to sidestep, or Rowan can Cover':'Guard, or Rowan can Cover'):p.dodge?'Guard to sidestep':'Guard halves it';
 if(coverOpen(c,p.t)&&!p.noCover)return 'Rowan can Cover';
 return ''}
// Landscape phones: the command bar takes the width its commands need, from 32% of the screen up, and keeps it for
// the rest of the fight so the party cards beside it don't jump between turns.
// Where the command bar shares the party cards' row, at the bottom right: landscape phones, and since December 2026
// desktop and tablet screens in landscape too, so the bar never stands over the foes' side of the field.
const barBeside=()=>matchMedia('(orientation:landscape) and (max-height:500px), (orientation:landscape) and (min-width:621px) and (min-height:501px)').matches;
function fitCommandBar(){const c=combat,frame=view.parentElement,row=panel.querySelector('.actions');
 if(!c||!row)return;for(const b of row.children)b.classList.toggle('words',/\s/.test(b.textContent.trim()));
 if(!barBeside())return;
 // A centred row that overflows spills both ways, which scrollWidth doesn't see: add up the buttons instead.
 const need=()=>{const cs=getComputedStyle(row),bs=[...row.children],used=bs.reduce((n,b)=>n+b.getBoundingClientRect().width,0)+(parseFloat(cs.columnGap)||0)*Math.max(0,bs.length-1)+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);
  return {over:used>row.clientWidth+1,w:Math.ceil(panel.offsetWidth+used-row.clientWidth+2)}};
 const cap=frame.clientWidth*.58;row.classList.remove('tight');let n=need();
 // Past the widest bar, two-word labels wrap onto two lines rather than spill out of their buttons; the bar then
 // takes only what the wrapped row needs.
 if(n.w>cap+1){row.classList.add('tight');n=need()}
 if(n.over&&n.w>(c.barW||0)){c.barW=Math.min(n.w,cap);frame.style.setProperty('--bar-w',c.barW+'px')}}
// Use the encounter's wording so previews and markers describe the same plan.
// Every threat names its damage, so Guard, Cover or race can be weighed: "Claw 32 → Rowan". Some labels already do.
function withDamage(c,f,label){
 const p=f.plan,d=typeof p?.dmg==='function'?p.dmg(c,f):p?.dmg;
 return d>0&&willAct(f)&&!f.stunned&&label.includes(' → ')&&!/\d/.test(label)?label.replace(' → ',' '+d+(p.double?'×2':'')+' → '):label}
const intentLabel=(c,f)=>withDamage(c,f,plainIntent(c,f));
const plainIntent=(c,f)=>f.stunned&&willAct(f)?'Stunned · skips turn':f.k==='bell'&&!c.silent&&f.plan.act==='summon'&&(c.cover>=0||c.stairHeld)?'Stair held · nobody comes':f.k==='bell'&&c.silent?'Muffled this round':f.k==='bell'&&f.plan.act==='signal'&&c.clapperBroken?'Broken signal':c.def.markText?.(c,f)||f.plan.chip;
const counterResult=p=>/^(Sweep broken|Pressure vented|Valve jammed|Flare blown out|Shaken off)$/.test(p.chip||'');
function threatLine(c,hint){
 if(c.step==='target'&&c.foes[c.sel]?.hp&&c.enemyIndex==null){
  const f=c.foes[c.sel],note=c.def.targetNote?.(c,f);
  return 'Target · '+f.short+' · '+(note||intentLabel(c,f));
 }

 const foes=pendingFoes(c).filter(f=>f.plan.chip&&f.k!=='governor');
 const first=foes.find(f=>f.i===c.enemyIndex)||foes.find(f=>counterResult(f.plan))||foes.find(f=>f.plan.act==='horse'&&isDanger(f.plan))||
  foes.find(f=>isDanger(f.plan)&&(f.plan.targets?.length>1||f.plan.windup))||
  foes.find(f=>isDanger(f.plan))||foes.find(willAct)||foes[0];
 if(!first)return 'No enemy action pending';
 // Quell's hook is a timed response, including a confirmation when a counter is already set.
 if(first.k==='quell'&&first.plan.act==='hook')return first.short+' · '+withDamage(c,first,first.plan.chip)+(hint?' · '+hint:'');
 if(first.k==='engine'&&first.plan.act==='pressure'){
  if(hint?.startsWith('Gust the engine'))return 'Pressure building · Gust vents it';
  if(hint?.startsWith('Harpoon the engine'))return 'Pressure building · Harpoon jams it';
 }
 return first.short+' · '+intentLabel(c,first);
}
function showBattleIntent(c,tip=''){
 const advice=Tactics.read(c);
 // Keep the live counter and skip duplicate tutorial prose on short screens.
 const tactical=advice&&!c.secondPhase&&!c.warden&&c.kind!=='hounds';
 if(tactical&&tip!==benchTip())tip='';
 const H=c.heroes[c.actor],details=document.createElement('details'),summary=document.createElement('summary');
 const label=document.createElement('span'),description=document.createElement('p');
 // On an enemy's turn there is no hero to advise: the hint is empty (not false, which threatLine can't read as text).
 if(Break.on(c))tip='';
 const hint=(c.step!=='target'&&c.enemyIndex==null&&H&&!Break.on(c)&&c.def.hint?.(c,H))||'';
 label.className='sum-short';label.textContent=threatLine(c,hint);
 const counts=!Break.on(c)&&pendingFoes(c).some(f=>Break.worth(f)&&label.textContent.replace('Target · ','').startsWith(f.short));
 details.className='turn-intent'+(counts?' counts':'');
 summary.setAttribute('aria-label',label.textContent+' · Enemy details');
 // The disclosure holds the full enemy list, including HP and the names of secondary attackers.
 const lines=visibleFoes(c).map(f=>{
  const chip=!c.earlyResolved&&f.i>=(c.enemyIndex??0)&&f.plan?.chip?intentLabel(c,f):'Already acted';
  const hp=c.quietHUD?' <small>'+f.show+'/'+f.max+' HP</small>':'';
  if(!hp&&label.textContent.endsWith(f.short+' · '+chip))return '';
  return '<span class="intent-entry"><b>'+f.short+'</b> · '+chip+hp+'</span>';
 });
 const context=!c.quietHUD&&visibleFoes(c).length===1&&(c.vale||c.key==='gate')&&c.enemyIndex==null&&H?c.def.intent?.(c,H):'';
 description.innerHTML=(advice?'<span class="intent-counter">'+advice+'</span>':'')+(!tactical&&hint&&hint!==tip&&!label.textContent.includes(hint)?'<span class="intent-counter">'+hint+'</span>':'')+lines.join('')+(counts&&!(state.tips||[]).includes('break-bar')?'<span class="intent-counter">◆ Answer this move to fill the Break bar.</span>':'')+
  (tip?'<b class="tip">'+tip+'</b>':'')+(context?'<span class="intent-context">'+context+'</span>':'');
 if(!description.innerHTML)description.textContent=(c.step==='target'?c.foes[c.sel]:c.foes.find(f=>f.hp>0))?.plan?.text||'No further enemy actions.';
 summary.append(label);details.append(summary,description);panel.querySelector('.actions').before(details);
 const pop=document.createElement('div');pop.className='intent-pop';pop.innerHTML=description.innerHTML;pop.hidden=true;view.parentElement.append(pop);
 if(c.enemyIndex==null){
  const wide=matchMedia('(orientation:landscape)').matches,newTip=tip&&tip!==c.lastIntentTip;
  if(newTip&&!wide)c.lastIntentTip=tip;
  details.open=!!(c.intentOpen||newTip&&!wide&&!c.quietHUD);
  if((tip||advice)&&wide){
   const cue=document.createElement('small');cue.className='intent-tip-cue';cue.textContent=tip?'Tip':'Plan';summary.append(cue);
   summary.setAttribute('aria-label',label.textContent+' · Enemy details and battle tip');
  }
 }
 summary.addEventListener('click',()=>{if(c.enemyIndex==null)c.intentOpen=!details.open});
 details.addEventListener('toggle',()=>{
  if(!details.isConnected)return;
  if(details.open&&tip)(c.tipsShown??=new Set).add(tipKey(tip));
  placeIntentPop();
 });
 placeIntentPop();
}
// The expanded intent goes where it hides the least: under the health plates at the top, or above the party cards.
// Foes, their warnings and their plates weigh most, then the markers over the heroes, then the heroes themselves.
function placeIntentPop(){
 const pop=document.querySelector('.intent-pop'),frame=view.parentElement;if(!pop)return;
 const open=matchMedia('(orientation:landscape)').matches&&!!panel.querySelector('.turn-intent[open]');pop.hidden=!open;if(!open)return;
 const F=frame.getBoundingClientRect(),P=panel.getBoundingClientRect(),vis=e=>e.offsetParent&&!e.hidden;
 const rects=(sel,w)=>[...view.querySelectorAll(sel)].filter(vis).map(e=>({r:e.getBoundingClientRect(),w,foe:w>=10}));
 const things=[...[...view.querySelectorAll('img.unit')].filter(e=>vis(e)&&!/^unit-\d$/.test(e.id)).map(e=>({r:e.getBoundingClientRect(),w:10,foe:true})),
  ...rects('.foe-list',10),...rects('.break-bar',10),...rects('.intent',10),...rects('.enemy-plate',10),...rects('.target-ring',14),...rects('.threat',6),...rects('.turn-diamonds',3),...rects('.turn-label',3),
  ...[...view.querySelectorAll('img.unit')].filter(e=>vis(e)&&/^unit-\d$/.test(e.id)).map(e=>({r:e.getBoundingClientRect(),w:1}))].filter(t=>t.w);
 const hudTop=Math.max(F.top+8,...[...view.querySelectorAll('.enemy-health,.badge')].filter(vis).map(e=>e.getBoundingClientRect().bottom+6));
 const left=F.left+8,floor=P.top-6,over=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 let best=null;
 for(const at of ['top','bottom']){
  // Width: up to the first foe-side thing in the band the box would use, and never past the command bar.
  // A narrower box is taller and can reach something new, so this repeats, only ever narrowing, until it settles.
  let h=90,right=Infinity;
  for(let k=0;k<4;k++){
   const top=at==='top'?hudTop:floor-h,bottom=at==='top'?hudTop+h:floor,was=right;
   right=Math.min(right,P.right,F.left+Math.min(F.width*.62,460),...things.filter(t=>t.foe&&t.r.bottom>top&&t.r.top<bottom&&t.r.right>left+150).map(t=>t.r.left-6));
   pop.style.width=Math.max(170,right-left)+'px';pop.style.maxHeight=Math.min(view.classList.contains('quiet-battle-hud')?112:Infinity,Math.max(60,floor-hudTop))+'px';h=pop.offsetHeight||h;
   if(k&&right===was)break}
  const box={left,right:left+Math.max(170,right-left),top:at==='top'?hudTop:floor-h,bottom:at==='top'?hudTop+h:floor};
  const cost=things.reduce((n,t)=>n+t.w*over(box,t.r),0)+(box.bottom>floor+1||box.top<hudTop-1?1e6:0);
  if(!best||cost<best.cost)best={at,box,cost,w:box.right-box.left}}
 pop.dataset.at=best.at;pop.style.left=best.box.left-F.left+'px';pop.style.width=best.w+'px';
 if(best.at==='top'){pop.style.top=best.box.top-F.top+'px';pop.style.bottom=''}else{pop.style.bottom=F.bottom-floor+'px';pop.style.top=''}
}
// With exactly one foe that can be targeted, Attack and damaging skills strike at once: one press, no Confirm.
// The target screen stays for real choices (two hounds, the crane's gear beside Quell) and for a lone target that
// would punish the hit (the eel under the water), so its preview can still be read and the attack called off.
const legalTargets=c=>c.foes.filter(f=>f.hp>0&&!f.hidden);
function aimCommand(cmd){const c=combat,alive=legalTargets(c);
 if(alive.length===1&&!alive[0].submerged)return act(cmd,alive[0].i);
 c.pending=cmd;c.step='target';if(!alive.includes(c.foes[c.sel]))c.sel=alive[0].i;renderTarget()}
function renderTarget(){
 const c=combat,H=c.heroes[c.actor],f=c.foes[c.sel],name=c.pending==='skill'?skillName(c,H.id):'Attack';
 battleStats(c);battleMarks(c);
 const what=f.plan.act==='horse'?'circling the horse':f.plan.act==='lunge'?'about to lunge at '+c.heroes[f.plan.t].name:f.plan.chip.replace(/^./,ch=>ch.toLowerCase()),note=c.def.targetNote?.(c,f)||'',compact=compactCombat(),one=legalTargets(c).length===1;
 controls('Choose a target',H.name+' · '+name,'<b class="pick">▶\uFE0E '+f.short+'</b> · '+f.hp+' HP · '+what+'. '+note+' <span class="skill-desc">'+name+': '+preview(c,H,c.pending,f,compact)+'.'+(compact||one?'':' Tap an enemy, or use ◀\uFE0E ▶\uFE0E, then Confirm.')+'</span>',
  [...(one?[]:[[compact?'◀\uFE0E':'◀\uFE0E Prev',()=>cycleFoe(-1)]]),['Confirm',()=>act(c.pending,c.sel)],...(one?[]:[[compact?'▶\uFE0E':'Next ▶\uFE0E',()=>cycleFoe(1)]]),['Back',()=>{c.step=c.pending==='skill'?'skill':'cmd';renderBattle()}]],HEROES[H.id].face);
 // With one enemy there is nothing to cycle; the cursor and focus sit on Confirm either way.
 const buttons=[...panel.querySelectorAll('.actions button')],confirm=buttons.find(b=>b.textContent==='Confirm');
 for(const b of buttons){
  const direction=b.textContent.includes('◀')?'previous':b.textContent.includes('▶')?'next':null;
  if(!direction)continue;
  const glyph=document.createElement('span');glyph.className='target-arrow-glyph';glyph.setAttribute('aria-hidden','true');glyph.textContent=direction==='previous'?'◀':'▶';
  b.classList.add('target-arrow',direction);b.setAttribute('aria-label',direction==='previous'?'Previous target':'Next target');
  b.replaceChildren(glyph,...(compact?[]:[direction==='previous'?'Prev':'Next']));
 }
 showBattleIntent(c);
 confirm?.classList.add('default');confirm?.focus({preventScroll:true});fitCommandBar();battleMarks(c)}
function cycleFoe(d){const c=combat,n=c.foes.length;for(let k=1;k<=n;k++){const i=(c.sel+d*k+n*2)%n;if(c.foes[i].hp>0&&!c.foes[i].hidden){c.sel=i;break}}renderTarget()}
function pickFoe(i){const c=combat;if(!c?.def||mode!=='encounter'||busy||c.step!=='target'||c.foes[i].hp<=0||c.foes[i].hidden)return;if(c.sel===i)return;c.sel=i;renderTarget()}
document.addEventListener('keydown',e=>{
 if(mode!=='encounter'||!combat?.def||busy||e.defaultPrevented)return;
 if(e.target.closest?.('.foe-list')&&['Enter',' '].includes(e.key))return;
 if(e.key.toLowerCase()==='i'&&combat.quietHUD){e.preventDefault();BossView.inspect(combat);return}
 if(combat.step!=='target'){
  if(e.key==='Escape'){
   const detail=panel.querySelector('details[open]');
   if(detail){detail.open=false;combat.intentOpen=false;}else [...panel.querySelectorAll('button')].find(b=>b.textContent==='Back')?.click();
  }
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   const items=[...panel.querySelectorAll('.actions button:enabled')],at=items.indexOf(document.activeElement);
   if(!items.length)return;
   e.preventDefault();items[at<0?0:(at+items.length+(e.key==='ArrowRight'?1:-1))%items.length].focus();
  }
  return;
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();cycleFoe(-1)}
 if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();cycleFoe(1)}
 if(e.key==='Escape'){e.preventDefault();combat.step=combat.pending==='skill'?'skill':'cmd';renderBattle()}});
// Casters and throwers release from their own line.
const HERO_STYLE={ilyan:'wind',tessa:'wind',brine:'throw',mara:'smash',pell:'throw'};
async function heroStrike(c,a,foe,cmd,onContact){const H=c.heroes[a];
 const type=HERO_STYLE[H.id]||'slash',heavy=cmd==='skill'&&H.id==='mara';
 return framed(a,(hit,recover)=>strike(a,foe.uid,type,()=>{hit();onContact?.();if(heavy)spark(foe.uid,'#ffdf91','impact')},recover))}
async function act(cmd,ti=null){
 const c=combat;if(busy||mode!=='encounter')return;busy=true;selectSkill=false;
 const D=c.def,a=c.actor,H=c.heroes[a],face=HEROES[H.id].face,lines=[];c.step='cmd';
 view.querySelectorAll('.cursor').forEach(e=>e.remove());c.foes.forEach(f=>document.getElementById('unit-'+f.uid)?.classList.remove('targeted','dim'));
 let foe=null,dmg=0,free=false,hit=null;const was=Break.look(c);
 if(c.kind==='gatebell'&&(cmd==='cover'||cmd==='skill'&&['pell','wenna'].includes(H.id)))c.stairHeld=true;
 if(cmd==='answer'&&c.key==='frost'){Frost.answer(c,H,lines);cmd='guard'}
 if(cmd==='guard'){
  Outfitter.guard(c,H,lines);Skills.guard(c,H,lines);
  if(c.key==='concord'&&keepsake('ration')&&!H.rationUsed){H.hp=Math.min(H.max,H.hp+3);H.rationUsed=true}c.guards[a]=true;CombatArt.impact(a,'guard');animateUnit(a,'brace');if(FRAMESETS[FRAME_OF[HEROES[H.id].art]]?.n>4){pose(a,4);setTimeout(()=>{if(combat===c)pose(a,0)},700)}spark(a,'#9ce8ff','ward');sfx('guard');lines.push(H.name+' guards: the next hit is halved and the skill recharges faster.')}
 else if(cmd==='cover'){c.cover=a;c.guards[a]=true;animateUnit(a,'brace');spark(a,'#ffd25e','ward');sfx('ward');lines.push(c.heroes.length===2?'Rowan steps up beside '+c.heroes.find(h=>h!==H).name+', sword raised. He will take the next hit meant for her.':'Rowan moves to shield an ally. He will take the next single hit meant for one of them.')}
 else if(cmd==='prepare'){const lav=typeof keepsake==='function'&&keepsake('lavender');aliveHeroes(c).forEach(i=>{const h=c.heroes[i];h.prep=hasSkill('tessa','Inoculate')?2:1;if(hasSkill('tessa','Thick Satchel'))Skills.heal(c,h,4);spark(i,'#a8f0b0','ward');if(lav){const was=h.hp;h.hp=Math.min(h.max,h.hp+6);if(h.hp>was)numberAt(i,'+'+(h.hp-was))}});sfx('heal');lines.push('Tessa hands out wax plugs and poultices. Everyone is ready for the next bleed or bell.'+(lav?' The sea-lavender steam restores up to 6 HP each.':''))}
 else if(cmd==='skill'&&H.id==='tessa'){pose(a,1);await pause(140);pose(a,2);sfx('heal');{const caster=document.getElementById('unit-'+a);setTimeout(()=>{pose(caster,3);setTimeout(()=>pose(caster,0),220)},520)};const heal=(i,n)=>{n=mendPower(n);const h=c.heroes[i],was=h.hp;if(hasSkill('tessa','Strong Mend')&&was*2<=h.max)n+=10;h.hp=Math.min(h.max,h.hp+n);h.bleed=h.ring=0;if(hasSkill('tessa','Quick Hands'))h.prep=Math.max(1,h.prep||0);if(techOf('tessa')==='Burn Salve'){h.burn=false;h.burnWard=c.round+2}const el=document.getElementById('unit-'+i);if(el)el.style.opacity='';spark(i,'#a8f0b0','ward');numberAt(i,'+'+(h.hp-was));return [h,was]};
  const fallen=c.heroes.findIndex(h=>h.hp===0);
  if(fallen>=0&&!c.secondChance&&hasSkill('tessa','Second Chance')){const h=c.heroes[fallen];h.hp=Math.ceil(h.max/3);document.getElementById('unit-'+fallen).style.opacity='';numberAt(fallen,'+'+h.hp);c.secondChance=true;lines.push('Second Chance revives '+h.name+'.')}
  if(techOf('tessa')==='Poultice'){const i=c.heroes.map((_,k)=>k).sort((x,y)=>c.heroes[x].hp/c.heroes[x].max-c.heroes[y].hp/c.heroes[y].max)[0],[h,was]=heal(i,24);lines.push('Tessa’s poultice restores '+(h.hp-was)+' HP to '+h.name+(was?'':' and gets them back on their feet')+'.')}
  else{aliveHeroes(c).forEach(i=>heal(i,12));lines.push('Tessa’s field kit restores up to '+mendPower(12)+' HP to everyone standing and cures them.')}}
 else if(cmd.startsWith('tag:'))await tagIn(c,a,+cmd.slice(4),lines);
 else if(cmd==='skill'&&saltSupport(c,H,lines)){if(hasSkill(H.id,'Quick Call')&&visibleFoes(c).some(Skills.open)){c.fresh=true;lines.push(H.name+'’s skill is ready again.')}}
 else if(D.command?.[cmd])free=await D.command[cmd](c,H,lines);
 else{
  foe=c.foes[ti??c.foes.findIndex(f=>f.hp>0)];
  const skill=cmd==='skill';hit=heroDamage(c,H,cmd,foe);dmg=hit.dmg;
  if(H.id!=='mara'&&foe.flankRound===c.round)foe.flankRound=0;
  if(dmg){H.tandem=0;H.rally=0;H.charm=0;H.burst=0;H.charge=0;H.tagged=false;H.firstHit=true}
  c.weak=Math.max(0,c.weak-1);
  if(hit.breaks)foe.shell=false;
  foe.hp=Math.max(0,foe.hp-dmg);
  const wall=foe.shellName==='Shield wall';
  lines.push(H.name+(skill?' uses '+skillName(c,H.id):' attacks')+': '+dmg+' damage to '+foe.the+(hit.bonus.length?' ('+hit.bonus.join(', ')+')':'')+'.'+(hit.breaks?(wall?' The shield wall splits!':' The shell cracks open!'):hit.halved?(typeof hit.why==='string'?' '+hit.why:wall?' The shield wall halves it.':' The shell turns half of it.'):''));
  if(dmg)Tactics.record(c,H,cmd,dmg,foe);
  Focus.hit(c,H,foe,cmd,hit,lines);
  if(skill&&H.id==='mara'&&sunders(c)){c.weak=2;if(foe.hp>0)lines.push((foe.k==='harrow'?'His':'Its')+' armour cracks: the next two hits deal +5.')}
  if(skill&&H.id==='ilyan'&&c.def.techs&&techOf('ilyan')==='Crosswind'){const j=aliveHeroes(c).filter(i=>i!==a).sort((x,y)=>c.cd[y]-c.cd[x])[0];if(j!=null&&c.cd[j]){c.cd[j]--;lines.push(c.heroes[j].name+'’s skill recharges a turn.')}}
  const winding=!!foe.plan?.windup,before={winding,open:Skills.open(foe)};
  if(dmg){foe.brittle=false;if(c.tailwind!==H.id)c.tailwind=null}
  Skills.onHit(c,H,cmd,foe,dmg,lines);if(skill)techniqueHit(c,H,foe,lines);
  D.afterHit?.(c,H,cmd,foe,lines);
  if(cmd==='skill')saltHeroAfterHit(H,foe,lines);
  Skills.answered(c,H,cmd,foe,before,lines);
  if(c.strikeCall&&winding&&foe.plan?.act==='none'){foe.stunned=true;c.strikeCall=false}
  if(foe.hp<=0)lines.push(cap(foe.the)+' is beaten.');
 }
 if(['skill','cover'].includes(cmd))Outfitter.skillUsed(c,H,lines);
 Tactics.refresh(c);Break.compare(c,was,H.id,lines);
 const msg=lines.join(' ');
 if(foe){
  controls('Action',H.name,H.name+(cmd==='skill'?' readies '+skillName(c,H.id)+'.':' moves to strike.'),[],face);
  await heroStrike(c,a,foe,cmd,()=>{
   if(hit.bonus.some(b=>b.startsWith('flank')))spark(foe.uid,'#9ff5f4','slash');
   if(hit.bonus.some(b=>b.startsWith('covered')))spark(a,'#ffdc89','ward');
   if(hit.breaks||hit.shatter)CombatArt.impact(foe.uid,'break');
   numberAt(foe.uid,'−'+dmg,hitTag(H,foe,hit));foe.show=foe.hp;D.onContact?.(c);battleStats(c);
   controls('Action',H.name,msg,[],face);showBattleIntent(c);battleMarks(c);
   if(hit.breaks){spark(foe.uid,'#8deaff','smash');D.onShellBreak?.(c,foe);battleMarks(c)}});
  if(foe.hp<=0)foeDown(foe);
 }else{controls('Action',H.name,msg,[],face);showBattleIntent(c);await pause(300)}
 await Break.call(c);if(combat!==c)return;
 battleStats(c);battleMarks(c);skipHint();
 // A plain hit the player has seen before reads quickly; anything with more going on (a break, a knockout, a
 // tip-worthy bonus, a support move) keeps the longer hold.
 const routine=!!foe&&lines.length===1&&!hit.breaks&&!hit.halved&&hit.bonus.every(b=>/strong|weak/.test(b))&&state.seenPlainHit;
 if(foe&&lines.length===1)state.seenPlainHit=true;
 await hold(routine?clamp(450+msg.length*8,800,1400):clamp(700+msg.length*15,1100,2600));
 if(combat!==c)return;
 if(c.foes.every(f=>f.hp<=0))return battleVictory(c);
 if(free){busy=false;renderBattle();return}
 turnDone(c,a,cmd);c.acted?.add(a);
 advance(c)}
function bellRing(id){sfx('ring');const r=document.createElement('i');r.className='bellring';const q=centre(id);r.style.left=q.x+'px';r.style.top=q.y+'px';view.append(r);r.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(6)',opacity:0}],{duration:900}).onfinish=()=>r.remove()}
async function foeStrike(c,f,who,p,apply,miss=false){
 if(c.def.foeStrike)return c.def.foeStrike(c,f,who,p,apply,miss);
 if(f.style==='vale')return valeEnemyStrike(f.uid,who,p.act,apply,miss);
 if(miss){await motion(who,[{transform:'none'},{transform:'translateY(-12px)'},{transform:'none'}],350);numberAt(who,'Miss');return}
 if(c.key==='greyback'||c.warden)return framed(f.uid,(hit,recover)=>strike(f.uid,who,p.targets?.length>1?'sweep':'claw',()=>{hit();apply?.()},recover));
 if(f.k==='harrow')return p.act==='bell'?harrowBell(f.uid,who):framed(f.uid,(hit,recover)=>strike(f.uid,who,'smash',()=>{hit();apply?.()},recover));
 await strike(f.uid,who,p.targets?.length>1?'sweep':'claw',apply)}
// Damage to a hero. Nessa's net (a Saltmere keepsake) catches the first hero a foe would knock out in a fight: they stay
// up with 1 HP. Returns true when it caught them.
function takeHit(c,H,d){H.hp=Math.max(0,H.hp-d);if(!H.hp&&d>0&&!c.netUsed&&typeof keepsake==='function'&&keepsake('net')){H.hp=1;c.netUsed=true;return true}return false}
// One foe carries out its plan: cover, dodges, guard, statuses and Rowan's counter all work the same in every fight.
function coversSlot(c,t){
 const id=c.heroes[t]?.id;
 return c.cover>=0&&c.cover!==t&&c.heroes[c.cover]?.hp>0&&(!c.markTarget||c.markTarget===id)&&(!c.coverAlly||c.coverAlly===id)
}
async function foeAttack(c,f,lines){
 const p=f.plan,D=c.def,up=i=>c.heroes[i]?.hp>0;
 let targets=(p.targets||[p.t]).filter(up);if(!targets.length){lines.push(f.short+' loses the target.');return}
 const sweep=targets.length>1,t=targets[0],orig=c.heroes[t];
 const intercept=!sweep&&!p.noCover&&coversSlot(c,t);
 if(!sweep&&!intercept&&p.dodge&&c.guards[t]){await foeStrike(c,f,t,p,null,true);Break.note(c,f,orig.id,lines);p.dodge(c,f,orig,lines);Focus.block(c,lines);Skills.blocked(c,t,lines);return}
 if(intercept){targets=[c.cover];D.onIntercept?.(c);if(hasSkill('rowan','Shield of the Road'))c.coverAlly=orig.id;else c.cover=-1;await motion(targets[0],[{transform:'none'},{transform:'translateX(75%)'},{transform:'translateX(55%)'}],220);spark(targets[0],'#ffd25e','ward')}
 if(p.ring)bellRing(f.uid);
 let dazed=0;if(f.dazed){dazed=6;f.dazed--}
 const base=typeof p.dmg==='function'?p.dmg(c,f):p.dmg;
 const hits=targets.map(i=>{const H=c.heroes[i];let d=Math.max(0,base-dazed);const ready=H.prep;if(ready)d=Math.max(0,d-4);
  const guarded=!intercept&&(!!c.guards[i]||!!H.cartShield);if(intercept)d=Math.ceil(d/(hasSkill('rowan','Bulwark')?4:2));else if(guarded)d=Math.ceil(d/(c.guards[i]?Outfitter.guardShare(H.id):2));
  const tough=Outfitter.tough(H.id);if(tough&&d>0)d=Math.max(1,d-tough);return {i,H,d,ready,guarded}});
 let applied=false;const apply=()=>{if(applied)return;applied=true;for(const h of hits){h.caught=takeHit(c,h.H,h.d);numberAt(h.i,'−'+h.d,h.caught?'Saved':intercept?'Cover':h.guarded?'Guard':'');if(sweep&&h.i!==targets[0])spark(h.i,'#ffce78')}battleStats(c)};
 await foeStrike(c,f,targets[0],p,apply);apply();
 // The bar only counts moves marked ◆, blocked or, for bleeding and ringing, warded off.
 const met=Break.worth(f)&&(hits.find(h=>h.d>0&&(intercept||c.guards[h.i]))||(p.bleed||p.ring)&&hits.find(h=>h.ready));
 if(hits.some(h=>h.d>0&&(intercept||c.guards[h.i]))){Focus.block(c,lines);Tactics.block(c,p,lines)}
 const braced=intercept&&hasSkill('rowan','Brace'),verb=p.verb||VERB[p.act]||'strikes',after=[];let ringing=false;
 const parts=hits.map(({i,H,d,ready,guarded,caught})=>{let note=(dazed?' (dazed, −6)':'')+(guarded?' (guarded)':'')+(caught?' (Nessa’s net catches them at 1 HP)':'');const statusWard=braced||(H.cartShield&&hasSkill('pell','Iron Axle')),earWard=statusWard||Outfitter.has(H.id,'silk');H.prep=Math.max(0,(H.prep||0)-1);H.cartShield=false;
  if(H.hp>0){
   if(p.bleed||p.ring){if(ready||earWard)note+=p.bleed?' (no bleeding)':' (ears plugged)';else{if(p.bleed)H.bleed=2;if(p.ring){H.ring=2;ringing=true}}}
   if(p.bind&&!statusWard)H.bound=true;
   if(p.attach){if(statusWard||anchoredHero(H))after.push('Brace: he keeps his feet.');else{H.down=1;after.push(H.name+' is '+(p.attach==='pinned'?'pinned':'knocked flat')+' and loses the next turn.')}}
  }else{const el=document.getElementById('unit-'+i);if(el)el.style.opacity='.32';after.push(H.name+' falls.')}
  return H.name+' takes '+d+note});
 lines.push(intercept?cap(f.the)+' '+verb+' at '+orig.name+'. Rowan steps in and '+parts[0].slice(6)+'.':cap(f.the)+' '+verb+(sweep?' at everyone: ':': ')+parts.join(', ')+'.',...after);
 for(const h of hits){if(h.d>0&&(intercept||c.guards[h.i]))Skills.blocked(c,h.i,lines);Outfitter.hurt(h.H,lines)}
 if(ringing)lines.push('Ears ringing: no skills next round.');
 Tactics.respond(c,f,intercept||!!c.guards[t],lines,hits.reduce((n,h)=>n+h.d,0));
 if(met&&f.hp>0)Break.note(c,f,met.H.id,lines);
 const R=c.heroes[targets[0]];
 if(intercept&&R.hp>0&&R.down)lines.push('Knocked down, Rowan can’t strike back.');
 if(intercept&&R.hp>0&&!R.down){
  await pause(220);const r=riposte();
  await framed(targets[0],(hit,recover)=>strike(targets[0],f.uid,'slash',()=>{hit();f.hp=Math.max(0,f.hp-r);f.show=f.hp;numberAt(f.uid,'−'+r);battleStats(c)},recover));
  if(hasSkill('rowan','Second Wind')){orig.hp=Math.min(orig.max,orig.hp+8);numberAt(t,'+8')}
  lines.push((r>8?'Riposte! ':'')+'Rowan strikes back for '+r+'.');
  if(hasSkill('rowan','Rebuke')&&f.hp>0){c.weak=Math.max(c.weak,1);lines.push('Rebuke: it is off balance, so the next hit deals +5.')}
  if(f.hp<=0)foeDown(f)}}
async function enemies(c,early=false){
 const D=c.def,lines=[];busy=true;let lost=false;
 for(const f of c.foes){
  if(combat!==c)return;await Break.call(c);
  if(f.hp<=0||!f.plan)continue;
  c.enemyIndex=f.i;
  if(Break.on(c)){if(!lost){lost=true;if(c.broken===c.round)lines.push('Broken, they can’t answer. They find their feet again.')}continue}
  Tactics.refresh(c);
  if(willAct(f)){
   controls('Enemy turn',f.short,'',[]);showBattleIntent(c);
  }
  battleStats(c);battleMarks(c);
  if(f.stunned&&willAct(f)){f.stunned=false;lines.push(f.short+' loses its action.');continue}
  if(f.plan.act==='stoke'){
   Tactics.stoke(c,f,lines);
   spark(f.uid,'#ffc367','ward');spark(c.foes[f.plan.ally].uid,'#ff8744','ward');sfx('ward');
   await pause(360);continue
  }
  if(f.plan.act==="shelter"){Tactics.shelter(c,f,lines);continue}
  if(await D.foeTurn?.(c,f,lines))continue;
  if(f.plan.act==='none'){if(f.plan.line)lines.push(f.plan.line);continue}
  await foeAttack(c,f,lines);battleStats(c)}
 await Break.call(c);if(combat!==c)return;
 c.enemyIndex=c.foes.length;clearMarks();
 D.afterFoes?.(c,lines);
 const bled=c.heroes.filter(h=>h.bleed&&h.hp>0);bled.forEach(h=>{const i=c.heroes.indexOf(h);h.hp=Math.max(0,h.hp-4);h.bleed--;numberAt(i,'−4','Bleed');if(!h.hp){const el=document.getElementById('unit-'+i);if(el)el.style.opacity='.32'}});
 if(bled.length)lines.push(bled.map(h=>h.name).join(' and ')+' bleed'+(bled.length>1?'':'s')+' for 4.');
 const response=lines.filter(Boolean).join(' ')||'Nothing reaches the party this turn.';
 battleStats(c);const log=window.__log??=[];log.push('E'+c.round+': '+response);if(log.length>30)log.shift();
 controls('Enemy turn',D.enemyTitle?.(c)||c.foes[0].name,response,[]);skipHint();
 // One plain hit from one foe, after the first round, reads quickly; statuses, sweeps and set pieces keep their time.
 const plain=c.round>1&&lines.filter(Boolean).length===1&&!/knocked|pinned|bleed|deaf|ring|bolt|falls|steps in|Cover|sweep/i.test(response);
 await hold(plain?clamp(600+response.length*10,1100,1900):clamp(900+response.length*17,1600,3200));c.step="resolving";busy=false;
 if(combat!==c)return;
 if(c.foes.every(f=>f.hp<=0))return battleVictory(c);
 if(c.bench?.length)await stepInForFallen(c);
 if(c.heroes.every(h=>h.hp<=0))return battleDefeat(c);
 if(early){c.earlyResolved=true;c.enemyIndex=null;return advance(c)}
 return finishRound(c)
}
async function finishRound(c){
 const D=c.def;c.round++;c.guards=[];c.cover=-1;c.coverAlly=null;c.markTarget=null;c.tailwind=null;c.foes.forEach(f=>{if(f.opened)f.opened=f.exposed=false});c.heroes.forEach(h=>h.ring=Math.max(0,h.ring-1));D.endRound?.(c);
 benchMeal(c);
 if(c.bench?.length&&(c.round-1)%bellEvery()===0)await bellToll(c);
 if(combat!==c)return;
 newRound(c)}
function foeDown(f){const el=document.getElementById('unit-'+f.uid);if(!BossView.fall(combat,f,el))el?.animate([{opacity:1},{opacity:0,transform:'translateX(25%)'}],{duration:700,fill:'forwards'});el?.classList.remove(...[...(el?.classList||[])].filter(k=>k.startsWith('tell-')))}
function clearMarks(){view.querySelectorAll('.intent,.threat,.cursor,.part-mark').forEach(e=>e.remove())}
function battleVictory(c){score.theme(null);busy=false;clearMarks();if(!c.practice)tipsLearned(c);return c.def.victory(c)}
// The victory card: what the fight earned, how far it is to the next level, and any level gained. Every fight's
// victory shows it and waits for Continue. rewards: [id, xp, label]; each pays once, so a rematch shows no XP.
// Keep the closing lineup independent of battle poses, target offsets and HUD depth.
function resultFrame(kind,c){
 const lost=kind==='loss',up=kind==='rise';
 stats.replaceChildren();
 const crest=lost?'<path d="M4 3h10l-4 8 5 2-5 12-6-6zM19 3h9v16l-13 10 6-16-5-3z"/>':
 up?'<path d="M16 1L1 16h8v10h5V12h4v14h5V16h8zM9 28h14v3H9z"/>':
 '<path fill-rule="evenodd" d="M8 2h16v4h7v4q0 10-11 10l-2 2v4h6v4H8v-4h6v-4l-2-2Q1 20 1 10V6h7zm0 8H5q0 5 5 6zm16 0-2 6q5-1 5-6z"/>';
 panel.classList.add('result-card',kind);
 const kicker=panel.querySelector('.kicker');
 kicker.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32">'+crest+'</svg>'+(lost?'Party defeated':up?'Victory · Level up':kicker.textContent);
 const row=document.createElement('div');row.className='result-party';row.setAttribute('aria-hidden','true');
 for(const h of c?.heroes||[]){
  const actor=document.createElement('img');actor.src=art[HEROES[h.id].art];actor.alt='';row.append(actor)
 }
 panel.prepend(row);
 const text=panel.querySelector('p');
 const indicate=()=>{
  text.classList.toggle('more',text.scrollHeight-text.scrollTop>text.clientHeight+3);
  text.tabIndex=text.scrollHeight>text.clientHeight+3?0:-1
 };
 text.addEventListener('scroll',indicate,{passive:true});
 const fit=new ResizeObserver(()=>{if(text.isConnected)indicate();else fit.disconnect()});
 fit.observe(text);indicate();
 text.setAttribute('aria-label','Battle report');
 panel.querySelector('.actions button')?.focus({preventScroll:true});
}

function victoryCard(title,rewards=[],outcome=null){
 mode='victory';busy=false;clearMarks();stats.replaceChildren();sfx('win');
 view.parentElement.querySelectorAll('.toast,.levelup').forEach(e=>e.remove());
 const xp0=state.xp,L0=level(),won=rewards.filter(([id,xp,label])=>award(id,xp,label,false)),paid=won.map(r=>r[2]);
 const earned=state.xp-xp0;
 const before=Object.fromEntries(partyIds().map(h=>[h,[...(state.skills?.[h]||[])]])),spent=[];
 const learnedSince=()=>{
  spent.length=0;
  for(const h of partyIds())for(const skill of state.skills?.[h]||[])
   if(!before[h].includes(skill))spent.push(HEROES[h].name+': '+skill);
 };
 return new Promise(done=>{
  const render=()=>{
   // Up to level 8 the bar counts XP. After that the next level is a fight, so the line names it.
   const L=level(),lo=LEVELS[L-1],hi=LEVELS[L];
   let body=(outcome?'<span class="vc-outcome '+outcome[0]+'">'+outcome[1]+'</span>':'')+(earned?'<b class="vc-xp">'+(L0<LEVELS.length?'+'+earned+' XP · ':'')+RoadArt.tile('coin','reward-coin')+'+'+(paid.length*2)+' marks</b> · '+paid.join(' · '):'');
   body+='<span class="vc-level"><span>Level '+L+'</span>'+(hi?'<i aria-hidden="true"><u style="width:'+Math.round(100*(state.xp-lo)/(hi-lo))+'%"></u></i><span>'+state.xp+' / '+hi+' XP ('+(hi-state.xp)+' left)':'<i class="none"></i><span>'+nextLevel())+'</span></span>';
   const levelled=L>L0;
   // The card offers one upgrade at a time: after one is learned, the next hero with a point to spend (if any).
   const offer=levelled?affordableUpgrade():null;
   const summary=[
    GIFTS[L]?giftText(L):'',
    spent.length?'Learned: '+spent.slice(-1)[0]+'.':'',
    offer?'<strong>'+HEROES[offer.hero].name+' can learn '+offer.node.name+'.</strong> '+offer.node.text:'',
   ].filter(Boolean).join(' ')||giftText(L);
   const up=levelled?'<span class="vc-up"><b>Level up!</b> '+summary+'</span>':'';
   const actions=[['Continue',done]];
   if(offer)actions.unshift(['View '+offer.node.name,()=>openSkills(offer.hero,false,()=>{
    mode='victory';learnedSince();render();
   },offer)]);
   const count=combat?.focus?.spent;
   controls(count?'Victory · '+count+' Focus order'+(count===1?'':'s'):'Victory',title,body+up,actions);
   panel.classList.add('victory-card');
   resultFrame(levelled?'rise':'win',combat);
  };
  render();
 });
}
function battleDefeat(c){const D=c.def;if(c.practice)return D.endPractice(c);mode='defeat';score.theme('defeat');clearMarks();
 controls('Party defeated','Regroup',Tactics.lesson(c)?Tactics.lesson(c)+' The party is restored to full health.':D.defeatText||'The party is restored to full health.',[['Retry battle',()=>D.retry(c)],['Step back',()=>D.stepBack(c)]]);
 resultFrame('loss',c)
}
// A party card: portrait, name, HP, and the skill gauge, full when the skill is ready and filling as it recharges.
function partyPlate(c,h,i){
 const cd=c.cd[i],max=Math.max(skillCd(),cd,1);
 const skill=h.hp<=0?'Down':h.ring?'Sealed':cd?cd+' '+(cd===1?'turn':'turns'):'Ready';
 const gauge=(label,pct,text,title)=>'<div class="hud-gauge" title="'+title+'"><b>'+label+'</b><i aria-hidden="true"><u style="width:'+clamp(pct,0,100)+'%"></u></i><small>'+text+'</small></div>';
 return '<em class="hud-diamond"><img class="hud-face" src="'+art[HEROES[h.id].face]+'" alt=""></em><strong>'+h.name+'</strong><em class="hud-stack-skill" title="Skill">'+skill+'</em>'+gauge('HP',100*h.hp/h.max,h.hp+'/'+h.max,'Health')+gauge('SK',100*(max-cd)/max,cd?'⟳'+cd:'ready','Skill: '+(cd?'ready in '+cd:'ready'))}
// The party cards sit in the scene just above the command panel, whatever its height.
// An angled view, as in the concept art: on each side the fighter furthest left stands furthest back
// (higher on screen, drawn behind) and the line steps forward towards the camera going right.
function stageDepth(c){if(!c||!view.classList.contains('battlefield'))return;const H=view.clientHeight,step=H*(H>view.clientWidth?.06:.075)*(c.def?.depth??1);
 const rows=[c.heroes.map((h,i)=>document.getElementById('unit-'+i)),c.foes.map(f=>document.getElementById('unit-'+f.uid))];
 for(const row of rows){const els=row.filter(Boolean).sort((a,b)=>parseFloat(a.style.left)-parseFloat(b.style.left)),n=els.length;
  // The line's total rise stops growing past three: a fourth hero would lift the back one off the ground.
  els.forEach((el,k)=>{const back=n>1?(n-1-k)/(n-1):0;el.style.setProperty('--depth-y',Math.round((back-.5)*step*Math.min(n-1,2))+'px');el.style.zIndex=20+k})}}
// A fighter drawn past the left or right edge of the field (big sprites on squarer screens) is nudged back in. It uses
// the layout box, so a lunge in progress doesn't count.
function keepInField(){const W=view.clientWidth;
 for(const u of view.querySelectorAll('img.unit')){if(!u.offsetParent||u.classList.contains('drown-governor')||u.id==='unit-watcher')continue;
  const w=u.offsetWidth,left=u.offsetLeft-w/2,right=u.offsetLeft+w/2;
  const s=left<0?-left:right>W?W-right:0,now=parseFloat(u.style.getPropertyValue('--edge-shift'))||0;
  if(Math.abs(s-now)>1)u.style.setProperty('--edge-shift',Math.round(s)+'px')}}
function alignPartyHUD(){if(!view.classList.contains('battlefield'))return;stageDepth(combat);keepInField();const frame=view.parentElement;frame.style.setProperty('--command-bottom',(stats.offsetHeight+9)+'px');frame.style.setProperty('--command-width',panel.offsetWidth+'px');frame.style.setProperty('--hud-bottom',Math.max(0,frame.getBoundingClientRect().bottom-panel.getBoundingClientRect().top+3)+'px');
 if(matchMedia('(orientation:landscape)').matches){Footing.place(combat);return}
 // In portrait the party cards sit above the command panel.
 const units=[...view.querySelectorAll('img.unit')],top=stats.getBoundingClientRect().top;if(!units.length||!stats.children.length)return;
 const cards=[...stats.children].map(e=>e.getBoundingClientRect()),max=view.clientHeight*.16,px=v=>parseFloat(v)||0;
 const lift=px(view.style.getPropertyValue('--unit-lift'));
 // Where each unit's feet would be with no lift, and the cards it stands over.
 const feet=u=>u.getBoundingClientRect().bottom+(px(u.style.getPropertyValue('--unit-lift'))||lift),under=u=>{const r=u.getBoundingClientRect();return cards.filter(k=>r.right>k.left+8&&r.left<k.right-8)};
 const need=Math.max(0,...units.filter(u=>under(u).length).map(u=>feet(u)-top+4));
 const want=Math.round(clamp(need,0,max));if(Math.abs(want-lift)>2)view.style.setProperty('--unit-lift',want+'px');
}
{const o=new ResizeObserver(()=>{alignPartyHUD();placeIntentPop()});for(const el of [view.parentElement,panel,view])o.observe(el)}
function battleStats(c){
 const D=c.def,tag=(t,k='')=>'<em class="tag '+k+'">'+t+'</em>',last=c.lastShown||{hp:c.heroes.map(h=>h.hp),foe:c.foes.map(f=>f.show)},foes=visibleFoes(c),firstFoe=foes[0];
 c.quietHUD||=c.key==='drowned'&&c.kind==='engine'||foes.length>=4;
 view.classList.toggle('quiet-battle-hud',!!c.quietHUD);
 stats.className='stats';
 stats.innerHTML=c.heroes.map((h,i)=>{
  const classes=(h.hp<last.hp[i]?'dropped':'')+(i===c.actor&&!busy&&h.hp>0?' active':'');
  const statuses=(h.burst?tag('+'+h.burst,'prep'):'')+(c.cover===i?tag('Cover'):c.guards[i]?tag('Guard','shield'):'')+(h.down?tag('Down','bleed'):'')+(h.prep?tag('Prep','prep'):'')+(h.bleed?tag('Bleed','bleed'):'')+(h.ring?tag('Deaf','ring'):'')+(D.heroTags?.(c,h,i)||'');
  return '<span class="'+classes+'">'+partyPlate(c,h,i)+(statuses?'<span class="battle-statuses">'+statuses+'</span>':'')+'</span>';
 }).join('')
  +(D.extraStats?.(c)||'');
 let enemyHUD=view.querySelector('.enemy-health');
 if(!enemyHUD){enemyHUD=document.createElement('div');enemyHUD.setAttribute('role','group');enemyHUD.className='enemy-health';enemyHUD.setAttribute('aria-label','Enemy health');view.append(enemyHUD)}
 const focused=c.step==='target'?c.foes[c.sel]:null;
 const plates=c.quietHUD?[foes.includes(focused)?focused:firstFoe].filter(Boolean):c.foes.filter(f=>!f.hidden);
 enemyHUD.innerHTML=plates.map(f=>'<div class="enemy-plate'+(c.step==='target'&&c.sel===f.i?' selected':'')+'"><strong>'+f.short+'</strong><small>HP '+f.show+'/'+f.max+'</small><meter aria-label="'+f.short+' health" min="0" max="'+f.max+'" value="'+f.show+'"></meter><div>'+(f.hp>0?(f.shell?tag((f.shellName||'Shell')+' ½','shield'):'')+(f.exposed&&!Break.on(c)?tag(f.openTag||(f.openBonus?'Open':'Open +6'),'foe'):'')+(f.dazed?tag('Dazed','ring'):'')+(f.crack?tag('Cracked','foe'):'')+(c.weak&&f===firstFoe?tag('Opening +5'+(c.weak>1?' ×'+c.weak:''),'foe'):'')+(!Break.on(c)&&D.foeTags?.(c,f)||''):tag('Beaten'))+'</div></div>').join('');
 CombatArt.plates(c,stats,enemyHUD,focused);BossView.paint(c,enemyHUD,focused);Break.paint(c,enemyHUD);
 if(c.acted&&!busy&&c.step==='cmd')c.heroes.forEach((hero,i)=>{
  if(hero.hp<=0||c.acted.has(i)||i===c.actor)return;
  const tile=stats.children[i],button=document.createElement('button');button.className='choose-hero';button.textContent='Use '+hero.name;
  button.onclick=()=>{if(combat!==c||busy||mode!=='encounter'||c.acted.has(i))return;c.actor=i;renderBattle()};tile.append(button)});
 c.lastShown={hp:c.heroes.map(h=>h.hp),foe:c.foes.map(f=>f.show)};
 c.heroes.forEach((h,i)=>{const el=document.getElementById('unit-'+i);if(el){el.classList.toggle('guarding',!!c.guards[i]&&h.hp>0&&c.cover!==i);el.classList.toggle('covering',c.cover===i&&h.hp>0);el.classList.toggle('downed',!!h.down)}});
 paintTurnOrder(c);placeEnemyHealth();alignPartyHUD();D.onStats?.(c)}
// Keep the enemy plates clear of the turn rail when the two share a row on a phone.
function placeEnemyHealth(){
 const hud=view.querySelector('.enemy-health'),badge=view.querySelector('.badge'),rail=view.querySelector('.turn-diamonds');
 if(!hud||!badge?.offsetHeight)return;
 const top=badge.offsetTop+badge.offsetHeight+4;
 hud.style.top=top+'px';
 if(!rail)return;
 const h=hud.getBoundingClientRect();
 let dy=0;
 for(const part of [rail,rail.querySelector('.turn-label')]){
  if(!part?.offsetHeight)continue;
  const r=part.getBoundingClientRect();
  if(h.right>r.left-5&&h.top+dy<r.bottom+5&&h.bottom+dy>r.top)dy=r.bottom+5-h.top;
 }
 hud.style.top=Math.ceil(top+dy)+'px';
}
// Intent labels above enemies, a mark over each threatened hero, and the target cursor.
// Which frame each animated enemy holds while it winds up (frame 0 otherwise).
const FOE_POSE={milljaw:p=>p.tell==='plant'?1:0,gate:p=>p.tell==='exposed'?2:['lower','shell'].includes(p.tell)?1:0,
 wolf:p=>p.tell==='brace'?1:['recover','recoil','knocked'].includes(p.tell)?3:0,harrow:p=>['bash','bell'].includes(p.act)?1:0};
// Labels belong to a fight in progress: a late redraw after the victory card or a defeat draws nothing.
FOE_POSE.thorn=FOE_POSE.wolf;
FOE_POSE.sluice=FOE_POSE.gate;
FOE_POSE.greyback=p=>p.act==='rake'?1:0;
FOE_POSE.sunward=p=>p.act==='none'?3:p.act==='strike'?1:0;
function battleMarks(c){if(mode!=='encounter')return;
 if(!c?.def)return;
 clearMarks();
 placeEnemyHealth();
 const box=view.getBoundingClientRect(),placed=[],threats=new Map();
 const protectedBands=[...view.querySelectorAll('.badge,.turn-diamonds,.turn-label,.enemy-plate,.foe-list,.break-bar')].map(e=>e.getBoundingClientRect());
 const above=(el,cls,text)=>{
  const r=el.getBoundingClientRect(),d=document.createElement('div');d.className=cls;d.textContent=text;
  const x=r.left+r.width/2-box.left;
  let top=r.top+(c.def.markInset?.(c,el)||0)+(+el.dataset.top||0)*r.height-box.top;
  d.style.left=x+'px';d.style.top=top+'px';view.append(d);
  const rect=d.getBoundingClientRect(),shift=clamp(rect.left,box.left+4,Math.max(box.left+4,box.right-4-rect.width))-rect.left;
  d.style.left=(x+shift)+'px';
  const q=d.getBoundingClientRect(),bands=[...protectedBands,...placed].filter(b=>q.left<b.right+3&&q.right>b.left-3);
  const collides=(y,b)=>y<b.bottom+3&&y+q.height>b.top-3;
  let y=q.top;
  for(const b of bands.slice().sort((a,b)=>b.top-a.top))if(collides(y,b))y=b.top-3-q.height;
  if(y<box.top+4){
   y=Math.max(q.top,box.top+4);
   for(const b of bands.sort((a,b)=>a.top-b.top))if(collides(y,b))y=b.bottom+3;
  }
  d.style.top=(top+y-q.top)+'px';placed.push(d.getBoundingClientRect());return d;
 };
 // The horse's own label: one more snap and she bolts, in red while a hound is going for her.
 if(c.horse && !c.horse.bolted){const horse=document.getElementById('unit-horse'),hunted=c.foes.some(f=>f.hp>0&&f.plan?.act==='horse');if(horse)above(horse,'intent horse-status'+(c.horse.fear&&hunted?' danger':''),c.horse.fear?'Panic ◆◇':'Panic ◇◇')}
 c.foes.forEach(f=>{
  const el=document.getElementById('unit-'+f.uid);if(!el)return;el.classList.remove(...[...el.classList].filter(k=>k.startsWith('tell-')));
  const targetable=c.step==='target'&&!busy&&f.hp>0&&!f.hidden;
  el.classList.toggle('targetable',targetable);
  el.classList.toggle('targeted',targetable&&c.sel===f.i);
  el.classList.toggle('dim',targetable&&c.sel!==f.i);
  if(f.hp<=0||f.hidden||!f.plan||f.i<(c.enemyIndex??0))return;
  const p=f.plan,danger=BossView.risk(c,f);
  if(p.tell)el.classList.add('tell-'+p.tell);
  pose(el,c.warden&&c.staggered?3:FOE_POSE[el.dataset.set]?.(p)||0);
  c.def.onMark?.(c,f,el);
  const label=intentLabel(c,f);
  const solo=['gate','road','vale'].includes(c.key)&&c.foes.length===1&&!!panel.querySelector('.turn-intent');
  const compactPond=c.kind==='hounds'&&c.step!=='target';
  if(!c.quietHUD&&!solo&&(!compactPond||p.act==='horse')&&(c.kind!=='hounds'||c.step!=='target'||c.sel===f.i)){
   const intent=above(el,'intent'+(c.boss?' boss-intent':'')+(danger?' danger':p.act==='none'?' open':'')+(Break.worth(f)&&!Break.on(c)?' counts':'')+(el.classList.contains('targeted')?' selected':''),compactPond?'→ Horse':label);
   intent.title=p.chip;
  }
  if(c.step==='target'&&c.sel===f.i&&!busy){
   const r=el.getBoundingClientRect(),panelBox=panel.getBoundingClientRect(),center=r.left+r.width/2,width=r.width*.74;
   const aboveControls=center+width/2>panelBox.left&&center-width/2<panelBox.right;
   const bottom=aboveControls?Math.min(r.bottom-2,panelBox.top-7):r.bottom-2;
   const ring=document.createElement('i');ring.className='cursor target-ring';ring.setAttribute('aria-hidden','true');
   Object.assign(ring.style,{transform:'none',left:(center-box.left)+'px',top:(bottom-box.top)+'px',width:width+'px'});
   ring.dataset.focus=f.uid;
   ring.innerHTML='<span></span>';
   view.append(ring);
  }
  if(c.earlyResolved||!willAct(f)||f.stunned||f.k==='bell'&&c.silent||c.def.noThreat?.(c,f))return;
  for(const t of new Set(p.targets||[p.t])){
   if(t==null||!c.heroes[t]?.hp)continue;
   const warnings=threats.get(t)||[];warnings.push({danger,label:f.short+' · '+label});threats.set(t,warnings);
  }
 });
 for(const [t,warnings] of threats){
  const tgt=document.getElementById('unit-'+t);if(!tgt)continue;
  const heavy=warnings.some(w=>w.danger),count=warnings.length;
  const marker=above(tgt,'threat'+(heavy?'':' light')+(count>1?' multiple':''),'');
  const desc=c.heroes[t].name+' targeted by '+warnings.map(w=>w.label).join('; ');
  marker.title=desc;marker.setAttribute('role','img');marker.setAttribute('aria-label',desc);
  if(count>1){const tally=document.createElement('span');tally.textContent=count;marker.append(tally)}
 }
 BossView.marks(c);placeIntentPop();
}
addEventListener('resize',()=>{
 const c=combat;if(mode!=='encounter'||!c?.def)return;

 c.def.layout?.(c,true);alignPartyHUD();battleMarks(c);
});
// Wait so a message can be read; a click, Enter or Space moves on sooner.
function hold(ms){return new Promise(res=>{let t;const end=()=>{clearTimeout(t);document.removeEventListener('click',end,true);document.removeEventListener('keydown',key,true);res()};const key=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();end()}};t=setTimeout(end,ms);document.addEventListener('click',end,true);document.addEventListener('keydown',key,true)})}

// ───────── Rotation: four on the field, a bench, tag-ins and the bell ─────────
// A fight with bench(o) puts up to two more heroes on a bench inside the battle. Tag swaps one in:
// it costs the outgoing hero's turn, and the incoming hero acts at once with a tag-in move of their own.
// Every fourth round a bell tolls and the bench recovers, so rotating is rewarded. When a fighter falls,
// a standing bench hero steps into the gap at the end of the enemy turn.
// The far bell restores the bench every fourth round; the keeper's brass whistle (a station keepsake) calls it every third.
const bellEvery=()=>typeof keepsake==='function'&&keepsake('whistle')?3:4;
const firstFoe=c=>c.foes.find(f=>f.hp>0&&!f.hidden&&!f.submerged)||c.foes.find(f=>f.hp>0&&!f.hidden);
const windingUp=c=>c.foes.find(f=>f.hp>0&&f.plan?.windup);
const interrupt=f=>{f.plan={act:'none',chip:'Wind-up interrupted',line:''}};
// Each tag-in move: what the menu says, then what happens. a is the slot the hero arrives in; out is who left.
async function tagHit(c,a,foe,dmg,lines,what){
 const H=c.heroes[a];if(Break.on(c))dmg=Math.ceil(dmg*Break.POWER);dmg=affDmg(dmg,AFF[H.id],foe.aff);
 await heroStrike(c,a,foe,'attack',()=>{foe.hp=Math.max(0,foe.hp-dmg);foe.show=foe.hp;numberAt(foe.uid,'−'+dmg);battleStats(c)});
 if(dmg)Tactics.record(c,H,'tag',dmg,foe);
 lines.push(H.name+' '+what+': '+dmg+' damage to '+foe.the+'.');if(foe.hp<=0){foeDown(foe);lines.push(cap(foe.the)+' is beaten.')}}
const TAG_MOVES={
 rowan:['Cut In','strikes and covers the next hit',async(c,a,out,lines)=>{const f=firstFoe(c);if(f)await tagHit(c,a,f,8,lines,'cuts in');if(aliveHeroes(c).length>1){c.cover=a;c.guards[a]=true;lines.push('He stands ready to take the next hit for an ally.')}}],
 mara:['Drop Hammer','strikes and cracks the target',async(c,a,out,lines)=>{const f=firstFoe(c);if(!f)return;await tagHit(c,a,f,12,lines,'drops her hammer');if(f.hp>0){f.crack=1;lines.push(cap(f.the)+' is cracked: +3 to every hit.')}}],
 ilyan:['Updraft','breaks a wind-up, or strikes',async(c,a,out,lines)=>{const w=windingUp(c);if(w){interrupt(w);spark(w.uid,'#c9f3ff','wind');sfx('ward');lines.push('Ilyan arrives on an updraft and blows '+w.the+' out of its wind-up.');return}const f=firstFoe(c);if(f)await tagHit(c,a,f,9,lines,'arrives on an updraft')}],
 tessa:['Hand-off','heals the hero she replaces',async(c,a,out,lines)=>{const was=out.hp;out.hp=Math.min(out.max,out.hp+22);out.bleed=out.ring=out.down=0;sfx('heal');spark(a,'#a8f0b0','ward');lines.push('Tessa takes over and patches '+out.name+' up on the way out: +'+(out.hp-was)+' HP.')}],
 brine:['Harpoon Pull','breaks a wind-up and drags it forward',async(c,a,out,lines)=>{const f=windingUp(c)||firstFoe(c);if(!f)return;await tagHit(c,a,f,8,lines,'throws her harpoon');if(f.hp>0&&f.plan?.windup){interrupt(f);lines.push('The line jerks '+f.the+' out of its wind-up.')}if(f.hp>0)c.def.pullForward?.(c,f,lines)}],
 pell:['Cart Block','halves everyone’s next hit',async(c,a,out,lines)=>{for(const i of aliveHeroes(c)){c.heroes[i].cartShield=true;spark(i,'#adcef0','ward')}sfx('ward');lines.push('Pell rolls the cart in front of the party. Their next hits are halved.')}],
 wenna:['Rally Call','+4 to everyone’s next hit',async(c,a,out,lines)=>{for(const i of aliveHeroes(c)){c.heroes[i].rally=4;spark(i,'#f7ce75','ward')}sfx('ward');lines.push('Wenna shouts the crew in. Everyone’s next hit gains +4.')}]
};
// Swap the unit in slot a for another hero, keeping its place on the battlefield.
function swapUnit(c,a){
 const old=document.getElementById('unit-'+a),H=c.heroes[a],el=unit(a,HEROES[H.id].art,parseFloat(old.style.left),parseFloat(old.style.bottom),parseFloat(old.style.height));
 if(c.def.heroClass)el.classList.add(c.def.heroClass);
 el.style.opacity=H.hp>0?'':'.32';old.remove();Footing.place(c);
 el.animate([{opacity:0,transform:'translateX(-30%)'},{opacity:1,transform:'none'}],{duration:320})}
function swapBench(c,a,k){
 [c.heroes[a],c.bench[k]]=[c.bench[k],c.heroes[a]];[c.cd[a],c.benchCd[k]]=[c.benchCd[k],c.cd[a]];
 c.party[a]=c.heroes[a].id;c.guards[a]=false;if(c.cover===a)c.cover=-1;swapUnit(c,a)}
async function tagIn(c,a,k,lines){
 const out=c.heroes[a],inn=c.bench[k],[move,,run]=TAG_MOVES[inn.id]||['Step In','',async()=>{}];
 swapBench(c,a,k);Tactics.replaceHero(c,out,inn);sfx('ward');
 lines.push(out.name+' tags out. '+inn.name+' tags in with '+move+'.');
 Outfitter.taggedIn(c,inn);battleStats(c);await pause(360);await run(c,a,out,lines);
 // A fight can react to the swap: a lamprey loses its grip, a soaked hero leaves the water.
 await c.def.onTag?.(c,a,out,inn,lines);Tactics.refresh(c)}
function renderTag(){
 const c=combat,a=c.actor,H=c.heroes[a];
 // On a phone the buttons carry only name and HP, so they fit the command bar; the moves are named above them.
 const small=compactCombat(),move=b=>TAG_MOVES[b.id]?.[0]||'Step In',bell=' the bell tolls'+(bellIn(c)?' (in '+bellIn(c)+(bellIn(c)>1?' rounds).':' round).'):'.');
 const body=small?'Costs '+H.name+'’s turn · '+c.bench.filter(b=>b.hp>0).map(b=>b.name+': '+move(b)).join(' · ')+' · Bell in '+bellIn(c)
  :'Tagging costs '+H.name+'’s turn. The hero who comes in acts at once with a tag-in move. On the bench, heroes recover when'+bell;
 controls('Tag in',H.name+' tags out',body,[...c.bench.map((b,k)=>b.hp>0?[b.name+' '+b.hp+'/'+b.max+(small?'':' · '+move(b)),()=>act('tag:'+k)]:[b.name+' · fallen',null]),['Back',()=>{c.step='cmd';renderBattle()}]],HEROES[H.id].face);
 const list=panel.querySelector('p');if(list&&!compactCombat())list.innerHTML+=c.bench.filter(b=>b.hp>0).map(b=>'<span class="skill-desc">'+b.name+' ('+b.hp+'/'+b.max+' HP) · '+TAG_MOVES[b.id]?.[0]+': '+TAG_MOVES[b.id]?.[1]+'.</span>').join('');showBattleIntent(c);fitCommandBar()}
// The hardtack ration (a station keepsake): the bench eats while it waits, 5 HP a round.
function benchMeal(c){if(c.bench?.length&&typeof keepsake==='function'&&keepsake('hardtack'))c.bench.forEach(b=>{if(b.hp>0)b.hp=Math.min(b.max,b.hp+5)})}
const bellIn=c=>bellEvery()-((c.round-1)%bellEvery());
// After the enemy turn: a standing bench hero takes the place of each fallen fighter.
async function stepInForFallen(c){
 const moves=[];
 c.heroes.forEach((h,a)=>{if(h.hp>0)return;const k=c.bench.findIndex(b=>b.hp>0);if(k<0)return;const inn=c.bench[k];swapBench(c,a,k);moves.push(inn.name+' steps in for '+c.bench[k].name+'.')});
 if(!moves.length)return;battleStats(c);battleMarks(c);
 controls('Bench',moves.length>1?'Fresh legs':moves[0].split(' ')[0]+' steps in',moves.join(' '),[]);skipHint();await hold(1600)}
// Every fourth round: the bell tolls and the bench recovers a third of its health (half with the Saltmere store keepsake)
// and its skill; the fallen get up.
async function bellToll(c){
 const share=typeof keepsake==='function'&&keepsake('stores')?2:3;
 const up=c.bench.map(b=>{const was=b.hp;b.hp=Math.min(b.max,b.hp+Math.ceil(b.max/share));b.bleed=b.ring=b.down=0;return [b,was]});
 c.benchCd=c.benchCd.map(()=>0);sfx('bell');
 const r=document.createElement('i');r.className='bellring';r.style.left='50%';r.style.top='14%';view.append(r);r.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(7)',opacity:0}],{duration:1100}).onfinish=()=>r.remove();
 battleStats(c);
 const healed=up.filter(([b,was])=>b.hp>was).map(([b,was])=>b.name+(was?' +'+(b.hp-was)+' HP':' is back on their feet ('+b.hp+' HP)'));
 const text=!c.bench.length?'Nobody is on the bench to hear it.':(healed.length?healed.join(', ')+'. ':'The bench is rested. ')+'Bench skills are ready.';
 controls('The bell tolls','Round '+c.round,'A far bell rings across the water. '+text,[]);skipHint();await hold(2000)}

// ───────── Grain Road: the road wolf and Captain Harrow ─────────
// The party keeps the health it earned in the Vale: +6 HP per level.
const WALL=14;
// The road wolf hunts by blood. With nobody bleeding on its hunting round, it casts about for the scent, wide open.
function lostScent(f){f.exposed=true;return {act:'none',danger:false,chip:'Lost the scent · open',text:'Nobody is bleeding. The wolf casts about for the scent, flank open: every hit deals +6.'}}
FIGHTS.road={techs:true,
 assets:()=>needs.road,
 party:o=>o.kind==='wolf'&&!o.mastery?['rowan','mara','tessa']:(state.party??=['rowan','mara','tessa']),
 setup(c,o){c.road=o.kind;c.mastery=!!o.mastery;c.interrupted=false;c.fast=c.party.map(h=>h==='tessa'&&o.kind==='harrow'&&(state.salve||state.v.splint)?1:0);if(!o.mastery){state.scene=o.kind==='wolf'?'roadwolf':'harrow';save()}},
 bg:()=>state.harrowWon?'grainOpen':'grain',
 label:o=>o.kind==='wolf'?'GRAIN ROAD · ROAD WOLF':'TOLL GATE · CAPTAIN HARROW',
 classes:()=>['road-battle'],
 foes:o=>o.kind==='wolf'?[{k:'wolf',uid:'enemy',name:'Road wolf',aff:'wild',hp:o.mastery?170:132,art:'wolf',x:68,bottom:26,h:33,cls:['wolf','road-wolf']}]
  :[{k:'harrow',uid:'enemy',name:'Captain Harrow',the:'Harrow',aff:'steel',hp:224,art:'harrow',x:68,bottom:26,h:58,cls:['harrow'],shellName:'Shield wall'}],
 heroAt:i=>[[12,28,44][i],22+(i%2)*2,36],heroClass:'road-hero',
 // The road is a narrow strip with wagons parked along its back edge: a shallow stagger keeps everyone on the paving.
 depth:.35,
 plans(c){const f=c.foes[0],alive=aliveHeroes(c),nm=i=>c.heroes[i].name,fury=()=>!!c.secondPhase;
  if(c.road==='wolf'){
   f.exposed=false;
   if(c.round%2){const t=alive[((c.round-1)/2)%alive.length];f.plan={act:'bite',t,dmg:c.mastery?18:21,bleed:true,chip:'Bleeding bite → '+nm(t),text:'The wolf fixes its eyes on '+nm(t)+': a bleeding bite is coming.',tip:standing(c,'tessa')?'Tessa’s Prepare stops bleeding before it starts; Mend cures it.':'Guard halves the bite.'}}
   else if(c.mastery)f.plan={act:'rake',targets:alive,dmg:12,bleed:true,danger:true,chip:'Frenzy → everyone',text:'The wolf whirls into a frenzy: a bleeding rake at everyone!',tip:standing(c,'tessa')?'Prepare protects the whole party.':'Guard halves it.'};
   else f.plan=lostScent(f);
   return}
  // Behind the wall he is safe to swing harder: breaking it is what the fight asks for. It goes up on his second beat,
  // announced a round ahead, so a hammer blow spent on the first one isn't there when the wall needs it.
  const p=(c.round-1)%3,wall=()=>f.shell?WALL:0;
  c.walled=!!f.shell;f.exposed=false;
  const front=alive[Math.floor((c.round-1)/3)%alive.length];
  if(p===1)f.plan={act:'bash',t:front,dmg:()=>18+wall(),chip:(f.shell?'Shield wall · ':'')+'Bash → '+nm(front),text:'Harrow sets his shield wall'+(f.shell?': your hits are halved and his land +'+WALL+' until it breaks':'')+'. Then a shield bash at '+nm(front)+'.',tip:f.shell?(standing(c,'mara')?'Mara’s skill breaks the wall.':'Without Mara, the wall stays up until Harrow is knocked off balance.'):''};
  else if(p===0){const t=alive.at(-1);f.plan={act:'thrust',t,dmg:()=>(fury()?34:28)+wall(),chip:'Thrust → '+nm(t)+' · Wall next',text:'Harrow plants his rear foot and levels his halberd at '+nm(t)+': a heavy thrust. His free hand is already on the shield: the wall goes up next round.',tip:standing(c,'rowan')&&c.heroes[t].id!=='rowan'?'Rowan’s Cover can take it.':'Guard halves it.',
   dodge(c,f,H,lines){f.shell=false;c.weak=Math.max(1,c.weak);lines.push(H.name+' steps aside. Harrow overreaches. The next strike gains +5.')}}}
  else f.plan={act:'bell',targets:alive,dmg:()=>(fury()?14:10)+wall(),ring:true,windup:true,chip:'Bell → everyone',text:state.v.heardSignal?'Ilyan recognises the high note. Harrow is about to deafen the party.':'Harrow reaches for his signal bell. It will deafen everyone this round.',tip:[standing(c,'ilyan')?'Ilyan’s Gust can knock it away and drop his guard.':'',standing(c,'tessa')?'Tessa’s Prepare plugs ears.':''].filter(Boolean).join(' ')||'Guard softens it.'}},
 intent:c=>c.foes[0].plan.text,
 tip:c=>c.foes[0].plan.tip,
 hint(c,H){const p=c.foes[0].plan;
  if(p.act==='bell')return canSkill(c,H,'ilyan')?'Gust knocks the bell away':canSkill(c,H,'tessa')?'Prepare plugs ears':'Guard halves it';
  if(p.act==='bite'&&canSkill(c,H,'tessa'))return 'Prepare stops the bleed';
  if(p.trail)return canSkill(c,H,'tessa')?'Mend: it loses the scent':skillOpen(c,'tessa')?'Tessa’s Mend throws it off':answerHint(c,H,p);
  if(p.act==='none'&&c.road==='wolf')return 'Open: hit hard (+6)';
  if(p.act==='rake'&&canSkill(c,H,'tessa'))return 'Prepare protects everyone';
  if(p.act==='bash'&&c.foes[0].shell&&canSkill(c,H,'mara'))return 'Mara’s skill breaks the wall';
  return answerHint(c,H,p)},
 afterHit(c,H,cmd,foe,lines){
  if(c.walled&&!foe.shell&&foe.hp>0){c.walled=false;foe.exposed=true;lines.push('The wall comes apart and Harrow stumbles behind it: +6 per hit this round.')}
  if(cmd!=='skill'||H.id!=='ilyan')return;
  if(foe.plan.windup&&!c.interrupted){c.interrupted=true;lines.push('The gust tears the bell from Harrow’s hand'+(foe.shell?' and his shield wall drops!':'!'));foe.shell=false;
   foe.plan={act:'none',danger:false,chip:'Bell knocked away',text:'The signal bell is knocked away. Harrow is off balance.'}}
  else if(foe.k==='wolf')lines.push('The wolf skids back a step.')},
 foeTurn(c,f,lines){if(!c.interrupted)return false;spark(f.uid,'#91ffe8','wind');animateUnit(f.uid,'hurt');lines.push('Harrow grabs for the bell and misses. Nothing rings.');return true},
 foeTags:(c,f)=>c.interrupted?'<em class="tag foe">Off balance</em>':f.k==='harrow'&&f.shell?'<em class="tag foe">+'+WALL+' behind the wall</em>':'',
 endRound(c){c.interrupted=false;const f=c.foes[0];if(f.k==='harrow'&&(c.round-1)%3===1)f.shell=true},
 victory:roadVictory,
 retry:c=>startRoad(c.road,true,c.mastery),
 stepBack:c=>openField('grain',c.mastery?44:c.road==='wolf'?36:48,'You fall back along the road to catch your breath.'),
 defeatText:'The party is restored to full health. Try again, or step back to the road and visit the camp fire.'};
function startRoad(kind,retry=false,mastery=false){startBattle('road',{kind,retry,mastery})}
function startRoadNow(kind,retry=false,mastery=false){startBattleNow('road',{kind,retry,mastery})}
async function roadVictory(c){mode='victory';stats.replaceChildren();
 document.getElementById('unit-enemy')?.animate([{opacity:1},{opacity:0,transform:'translateX(25%)'}],{duration:800,fill:'forwards'});
 await pause(500);await victoryCard(c.road==='wolf'?'The wolf slinks off':'Harrow yields',c.mastery?[['mastery',40,'Mastery spar']]:c.road==='wolf'?[['roadwolf',40,'Drove off the road wolf']]:[['harrow',120,'Captain Harrow yields']]);
 if(c.mastery){const first=!state.steady;state.steady=true;save();return openField('grain',44,first?'Mastered. Steady Hands: every hero’s skill now recharges a turn faster.':'Mastery spar won again.',()=>first&&say([{...MARA,text:'It changed its pattern halfway through. You saw it before I did.'},{...ROWAN,text:'Couriers watch dogs. Same thing, with more teeth.'}],()=>backToField('Steady Hands: every hero’s skill now recharges a turn faster.')))}
 if(c.road==='wolf'){state.wolfDown=true;state.position={area:'grain',x:43,y:69};save();return openField('grain',null,'',()=>say(afterWolf,()=>backToField()))}
 state.harrowWon=true;state.position={area:'grain',x:66,y:70};save();openField('grain',null,'',()=>harrowAftermath(()=>backToField()))}

// ───────── East Gate: the bronze warden, then the sentinel ─────────
// Mara's skill loosens its grip; Ilyan's Gust on a sweep round then breaks the sweep and staggers it (+6 next round).
art.sentinelCourt='assets/sentinelCourt.webp';
art.bronzePlanted='assets/bronzePlanted.webp';
art.bronzeLoose='assets/bronzeLoose.webp';
art.bronzeFalling='assets/bronzeFalling.webp';
function sentinelPose(c){
 if(!c.boss)return;
 const el=document.getElementById('unit-enemy');
 const key=c.delayed||c.staggered?'bronzeFalling':c.loose?'bronzeLoose':'bronzePlanted';
 if(el && el.getAttribute('src')!==art[key])el.src=art[key];
}
function wardenUnit(){const w=unit('warden','sunward-0',66,44,14);w.classList.add('small-foe','bronze-foe');w.animate([{transform:'translate(18%,-30%) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'});return w}
// The bronze warden keeps the size it has on the road beside the party, on every screen.
function sizeWarden(){const h=document.querySelector('#unit-0'),w=document.querySelector('#unit-enemy.bronze-foe');if(!h||!w)return;if(!h.complete){h.addEventListener('load',sizeWarden,{once:true});return}w.style.setProperty('--fh',h.offsetHeight*.85+'px');w.classList.add('sized')}
const enraged=c=>{const f=c.foes[0];return c.boss&&!!c.secondPhase&&f.show>0};
function hammerText(c){
 const dmg=state.upgrade==='Fault Line'?27:19;
 let t=(c.boss?'Break the sentinel’s grip: ':'Pry the warden loose: ')+dmg+' damage.';
 if(state.upgrade==='Sunder')t+=' Your next two hits deal +5.';
 return t
}
function startSentinelTrial(retry=false){
 startBattle('gate',{boss:true,trial:true,retry});
}
FIGHTS.gate={
 assets:o=>[o.boss?'sentinelCourt':'gateCourt',...needs.fight,...needs.bronze,...(o.boss?[]:CombatArt.frames('sunward')),...(o.boss?['bronzePlanted','bronzeLoose','bronzeFalling']:[])],
 party:()=>['rowan','mara','ilyan'],
 setup(c,o){c.trial=!!o.trial;c.boss=!!o.boss;c.warden=!!o.warden;c.loose=c.delayed=c.staggered=false},
 bg:o=>o.boss?'sentinelCourt':'gateCourt',label:o=>o.trial?'Sentinel · Mastery':o.boss?'East Gate':'EAST GATE · WARDEN',
 classes:o=>o.boss?['sentinel-stage']:['warden-stage','arena-grounded'],
 foes:o=>[{...(o.boss?{k:'sentinel',name:'Sentinel',hp:o.trial?300:196,art:'bronzePlanted',x:84,bottom:42,h:60,cls:['sentinel']}:{k:'warden',name:'Bronze warden',hp:110,art:'sunward-0',x:79,bottom:21,h:20,cls:['small-foe','bronze-foe']}),uid:'enemy',aff:'forge',openLabel:'staggered',openTag:'Staggered +6'}],
 // The warden fight stands on the courtyard below the gate steps; the Sentinel's stage places its own heroes.
 heroAt:(i,o)=>[[10,25,41][i],o?.boss?44+(i%2)*2:19+(i%2)*3,36],
 layout:c=>{if(c.warden)sizeWarden()},
 // Planted for a sweep, bronze shrugs off half of everything until Mara's skill loosens its grip.
 halves:(c,f,H,cmd)=>c.foes[0].plan?.act==='sweep'&&!c.loose&&!(H?.id==='mara'&&cmd==='skill')&&'Planted for the sweep, the bronze turns half of it.',
 targetNote:c=>c.foes[0].plan?.act==='sweep'&&!c.loose?'Planted: hits halved until Mara’s skill loosens it.':'',
 plans(c){const f=c.foes[0],fury=()=>c.secondPhase?4:0;f.exposed=c.staggered;
  const living=aliveHeroes(c);
  const sweep=c.trial?c.round%3===0:c.round%2===1;
  const strikes=c.trial?c.round-1-Math.floor((c.round-1)/3):Math.floor((c.round-1)/2);
  const target=living[strikes%living.length];
  f.plan=sweep?{act:'sweep',targets:aliveHeroes(c),dmg:()=>(c.boss?20:16)+fury(),chip:'Sweep → everyone'}:{act:'strike',t:target,dmg:()=>(c.boss?24:14)+fury(),danger:c.boss,chip:(c.warden?'Snap':'Heavy strike')+' → '+c.heroes[target].name}},
 intent(c){const sweeping=c.foes[0].plan.act==='sweep',fury=enraged(c),f=c.foes[0];
  if(c.delayed)return f.plan.text;
  if(compactCombat()&&!selectSkill){
   if(sweeping&&c.loose)return 'The grip is loose. A sweep is coming.';
   if(c.warden&&c.round===1)return 'Mara can loosen its grip. Follow with Ilyan’s Gust to stop the sweep.';
   if(sweeping)return fury?'Blazing sweep at the whole party.':'Incoming sweep at the whole party.';
   return (c.staggered?'Staggered (+6). ':'')+f.plan.chip}
  let t=c.warden?(sweeping?'The warden rears up for a sweep at everyone.':'The warden snaps at Rowan.'):sweeping?(fury?'Its runes blaze: a stronger sweep at everyone!':'The sentinel anchors its hand for a sweep at everyone.'):(fury?'Its runes blaze: a stronger strike at Rowan!':'The sentinel sights Rowan for a heavy strike.');
  if(c.boss&&sweeping&&c.loose)t+=' Its fingers are slipping.';
  if(!sweeping&&f.plan.t!=null)t=t.replace('Rowan',c.heroes[f.plan.t].name);
  if(!sweeping&&c.staggered)t+=' It’s staggered: +6 to every hit.';
  return t},
 hint(c,H){const sweeping=c.foes[0].plan.act==='sweep',p=c.foes[0].plan;
  if(c.delayed)return '';
  if(sweeping&&c.loose&&canSkill(c,H,'ilyan'))return 'Gust flips it now';
  if(sweeping&&!c.loose&&canSkill(c,H,'mara'))return 'Mara’s skill loosens it';
  if(sweeping)return 'Guard halves it';
  if(c.staggered)return 'Staggered: hit hard';
  return answerHint(c,H,p)},
 tip(c){const sweeping=c.foes[0].plan.act==='sweep';if(selectSkill)return '';
  if(c.trial&&c.round===1)return 'Two strikes, then a sweep. Guard the marked hero.';
  if(c.warden&&sweeping&&c.round<4)return 'Planted, it takes half. Mara’s skill pries it loose, then Ilyan’s Gust flips it before the sweep lands.';
  if(!sweeping&&!c.staggered&&(c.warden||c.round===2))return 'Guard to recharge skills for the next sweep.';
  return ''},
 skillText:(c,H)=>c.foes[0].plan.act!=='sweep'?'':H.id==='mara'?hammerText(c):H.id==='ilyan'?'After Mara loosens its grip, breaks the sweep and staggers it. 10 damage.':'',
 afterHit(c,H,cmd,foe,lines){
  if(cmd!=='skill')return;const sweeping=c.foes[0].plan.act==='sweep';
  if(H.id==='mara'&&sweeping){c.loose=true;lines.push(c.boss?'The bronze fingers come loose.':'Its legs come loose from the stones.')}
  if(H.id==='ilyan'&&c.loose&&sweeping&&!c.delayed){c.delayed=true;foe.plan={act:'none',danger:false,chip:'Sweep broken',text:'Sweep interrupted. Its grip is loose.'}}},
 onContact:sentinelPose,onRender:sentinelPose,
 foeTurn(c,f,lines){if(!c.delayed)return false;spark(f.uid,'#91ffe8','wind');animateUnit(f.uid,'hurt');lines.push(c.warden?'Ilyan’s gust flips the warden onto its back. The sweep misses and it staggers!':'Ilyan blows the loosened hand clear. The sweep misses and the sentinel staggers!');return true},
 foeTags:c=>(c.loose?'<em class="tag foe">'+(c.delayed?'Off balance':'Grip loose')+'</em>':c.foes[0].plan?.act==='sweep'?'<em class="tag shield">Planted ½</em>':'')+(enraged(c)?'<em class="tag foe">Runes blaze +4</em>':''),
 onStats:c=>document.getElementById('unit-enemy')?.classList.toggle('enraged',enraged(c)),
 endRound(c){c.staggered=c.delayed;c.loose=c.delayed=false},
 victory:gateVictory,
 retry:c=>c.trial?startSentinelTrial(true):startEncounter(c.boss,c.warden,true),
 stepBack:c=>c.trial?openField('grain',44,'You leave the trial and return to camp.'):retreat(c)};
function startEncounter(boss=false,warden=false,retry=false){startBattle('gate',{boss,warden,retry})}
function startEncounterNow(boss=false,warden=false,retry=false){startBattleNow('gate',{boss,warden,retry})}
async function gateVictory(c){if(c.warden){await victoryCard('The warden is down',[['warden',40,'Bronze warden']]);state.warden=true;state.position={area:'sky',x:74,y:57};save();openField('sky');return say(afterWarden,()=>backToField())}if(c.boss){mode='victory';const s=document.getElementById('unit-enemy');s?.classList.remove('enraged');s?.classList.add('dormant');
 if(s&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  s.src=art.bronzeFalling;
  s.animate([{scale:'1'},{scale:'1 .90'},{scale:'1 .94'}],{duration:620,fill:'forwards'});
  spark('enemy','#ffca79','smash');
 }
 await pause(700);
 if(c.trial){
  await victoryCard('The double beat mastered',[['sentinelTrial',60,'Sentinel mastery']]);
  return openField('grain',44,'The bronze hand rests. You can replay the trial at camp.');
 }
 await victoryCard('The sentinel’s hand opens',[['sentinel',100,'The bronze sentinel']]);if(state.ended)return openField('sky',70,'The sentinel settles back into sleep. Practice complete.');state.bossWon=true;state.scene='beacon';save();return beacon()}}
function retreat(c){
 openField('sky',state.bossWon?90:60,'You fall back from the arch to catch your breath.')
}

// ───────── Units, motion and hit effects ─────────
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Battle speed. On Fast (state.fast), everything timed during a battle runs at double speed: waits, scripted
// animations and CSS animations. Walking, dialogue and the victory card keep their normal pace.
const battlePace=()=>mode==='encounter'&&state.fast?2:1;
{const wait=window.setTimeout.bind(window);window.setTimeout=(f,ms=0,...a)=>wait(f,ms/battlePace(),...a);
 const animate=Element.prototype.animate;Element.prototype.animate=function(...a){const run=animate.apply(this,a);if(battlePace()>1)run.playbackRate=battlePace();return run};
 document.addEventListener('animationstart',e=>{if(battlePace()>1)for(const run of e.target.getAnimations?.()||[])if(run.animationName===e.animationName)run.playbackRate=battlePace()},true)}
function unit(id,asset,x,bottom,height){
 const img=document.createElement('img');img.src=art[asset];img.alt=id;img.className='unit';img.id='unit-'+id;const set=FRAME_OF[asset];if(set){img.dataset.set=set;img.dataset.top=FRAMESETS[set].top}img.style.left=x+'%';img.style.bottom=bottom+'%';img.style.height=height+'%';view.append(img);return img;
}
function animateUnit(id,name){
 const el=document.getElementById('unit-'+id);
 if(el){el.classList.remove('brace','lunge','hurt','pounce','intercept');void el.offsetWidth;el.classList.add(name)}
}
function skipHint(){const t=document.createElement('small');t.className='controls-hint';t.textContent=matchMedia('(pointer:coarse)').matches?'Tap to continue':'Click or press Enter to continue';panel.append(t)}
async function motion(id,frames,ms,easing='cubic-bezier(.28,.02,.22,1)'){
 const el=document.getElementById('unit-'+id);if(!el)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const a=el.animate(frames,{duration:reduced?45:ms,easing});await a.finished.catch(()=>{})
}
function centre(id){const el=document.getElementById('unit-'+id),r=el.getBoundingClientRect(),v=view.getBoundingClientRect(),t=+el.dataset.top||0;return {x:r.left+r.width*.5-v.left,y:r.top+r.height*(t+(1-t)*.53)-v.top}}
// Show frame i of a unit's animation set (0 is its resting pose).
function pose(id,i){const el=typeof id==='object'?id:document.getElementById('unit-'+id),k=el?.dataset.set&&el.dataset.set+'-'+i;if(k&&art[k]&&el.getAttribute('src')!==art[k])el.src=art[k]}
// Ready → anticipation → action (on contact) → recovery → ready.
// Ready → anticipation (frame 1) → strike on contact (2) → recovery as the attacker steps back (3) → ready (0).
async function framed(id,run){
 const el=document.getElementById('unit-'+id);
 pose(el,1);
 try{await run(()=>pose(el,2),()=>pose(el,3))}finally{pose(el,0)}
}
function spark(id,colour,kind='hit',p=centre(id)){
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let i=0;i<(quiet?1:9);i++){
 const e=document.createElement('i');e.className='spark';e.style.background=colour;e.style.color=colour;e.style.left=p.x+'px';e.style.top=p.y+'px';view.append(e);
 const angle=(i/9)*Math.PI*2;const distance=(24+11*(i%3))*clamp(view.clientHeight/490,.62,1.45);
 const fx=e.animate([{transform:'rotate('+angle+'rad) scaleX(.25)',opacity:.9},{transform:'translate('+Math.cos(angle)*distance+'px,'+Math.sin(angle)*distance+'px) rotate('+angle+'rad) scaleX(1.5)',opacity:0}],{duration:quiet?80:380+i*10,easing:'ease-out'});fx.onfinish=()=>e.remove()
 }
 if(kind==='smash'||kind==='ward'||kind==='wind'){
 const r=document.createElement('i');r.className='ripple';r.style.cssText+=';left:'+p.x+'px;top:'+p.y+'px;color:'+colour;view.append(r);
 const a=r.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(1.8)',opacity:0}],{duration:quiet?70:480});a.onfinish=()=>r.remove()
 }
}
// An attack in four beats: anticipation (a lean back), the strike (a short grounded step, a planted slam, or a
// release that sends the gust or line flying), contact with a brief hit-stop, and an eased step back to the ready
// stance. The damage number, the HP change, the spark and the target's flinch all land on contact.
//   ant/go/hold/back: the beats in ms
//   lean: px leaned back · lift: px risen during the wind-up · plant: px dropped on impact · shake: px of screen shake
//   fly: ms the projectile travels (ranged attacks don't step in at all)
const ATTACK_BEATS={
 slash:{ant:120,go:110,hold:110,back:240,lean:6},
 smash:{ant:210,go:95,hold:160,back:270,lean:5,lift:5,plant:3,shake:3},
 wind:{ant:150,go:0,hold:60,back:200,lean:4,fly:190},
 throw:{ant:160,go:0,hold:70,back:210,lean:5,fly:170},
 sweep:{ant:150,go:110,hold:100,back:240,lean:6},
 claw:{ant:150,go:190,hold:90,back:280,lean:6},
 foesmash:{ant:200,go:200,hold:140,back:300,lean:6,lift:4,plant:3,shake:3}};
// Draw in stage-local pixel coordinates, sharing the attack clock with the actor.
function weaponTrace(kind,start,end,dir,ms,ranged){
 const layer=document.createElement('canvas'),scale=Math.max(1,view.clientHeight/225);
 layer.width=Math.round(view.clientWidth/scale);layer.height=Math.round(view.clientHeight/scale);
 layer.className='weapon-trace';layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:905';
 view.append(layer);
 const g=layer.getContext('2d'),dot=(x,y,c,w=1,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const line=(x,y,u,v,c,w=1)=>{const n=Math.ceil(Math.hypot(u-x,v-y))||1;for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w)};
 const ax=start.x/scale,ay=start.y/scale,bx=end.x/scale,by=end.y/scale;
 const clock=layer.animate([{opacity:1},{opacity:1}],{duration:ms,fill:'both'});
 function paint(){
  if(!layer.isConnected)return;
  const t=clamp(clock.currentTime/ms,0,1),x=ax+(bx-ax)*t,y=ay+(by-ay)*t;
  g.clearRect(0,0,layer.width,layer.height);
  if(kind==='pell'){
   const h=y-24*Math.sin(t*Math.PI);
   for(let j=-6;j<=6;j++){
    const r=Math.round(Math.sqrt(36-j*j)*(1+j*.045));
    line(x-r,h+j,x+r,h+j,'#492d1c');
    if(r>1){line(x-r+1,h+j,x+r-1,h+j,j>3?'#ae703c':'#dfad66');dot(x-r+1,h+j,'#ffe7a5',2,1)}
   }
   dot(x-2,h-9,'#9d5d31',5,3);dot(x-1,h-7,'#563522',3,1);
  }else if(kind==='brine'){
   const a=Math.atan2(by-ay,bx-ax),u=Math.cos(a),v=Math.sin(a);
   const shaft=(d,k)=>[x-d*u-k*v,y-d*v+k*u];
   const [l,m]=shaft(26,0);
   if(t>.24)for(let j=0;j<120;j++){const q=j/120;dot(ax+(l-ax)*q,ay+(m-ay)*q+Math.sin(q*Math.PI)*6,'#dda052')}
   line(l,m,x,y,'#472c19',2);line(l,m,x,y,'#f6c164');
   for(const k of [-3,3])line(x,y,...shaft(7,k),'#d9ffff',2);
  }else if(ranged){
   const mint=kind==='ilyan',light=mint?'#abffe9':kind==='tessa'?'#fff3ad':'#ffd18b';
   for(let i=0;i<3;i++)for(let n=0;n<25;n++){
    const a=n*.11+t*7+i*2.09;
    dot(x-dir*n*.72,y+Math.sin(a)*(3+n*.23),n<8?'#ffffee':light,n<13?2:1);
   }
  }else{
   const hammer=kind==='smash',claw=kind==='claw',r=kind==='wenna'?12:hammer?23:18;
   for(let j=0;j<(claw?3:1);j++)for(let i=0;i<36;i++){
    const q=t*1.55-i/64;if(q<0||q>1)continue;
    const angle=(q-.5)*2.7;
    dot(bx+dir*(r*(Math.cos(angle)-1)+j*4),by+(hammer||claw?1:-1)*r*Math.sin(angle)+j*2,
      i<9?'#fffbe0':hammer?'#ffaf47':claw?'#ffac85':'#ffe395',i<12?(hammer?4:2):1);
   }
  }
  if(t<1)requestAnimationFrame(paint);else layer.remove();
 }
 paint();
}
async function strike(from,to,type,onContact,onRecover){
 const hero=typeof from==='number',B=ATTACK_BEATS[!hero&&type==='smash'?'foesmash':type]||ATTACK_BEATS.slash,ranged=B.fly>0||(from==='enemy'&&combat.boss),fly=B.fly||(ranged?180:0);
 const a=centre(from),b=centre(to),dx=b.x-a.x,dir=Math.sign(dx)||1;
 const actor=document.getElementById('unit-'+from),target=document.getElementById('unit-'+to);
 const ar=actor.getBoundingClientRect(),tr=target.getBoundingClientRect(),vr=view.getBoundingClientRect();
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Measure from the leading weapon to the near side of the target. Large bosses
 // have a deep silhouette. Align the feet on the floor, even for raised parts.
 const depth=tr.width*(target.dataset.k==='harrow'?.20:tr.width>vr.width*.30?.35:.26);
 const reach=Math.max(0,Math.abs(dx)-ar.width*(hero?.43:.39)-depth);
 const tx=ranged||quiet?0:clamp(dir*reach,vr.left-ar.left,vr.right-ar.right);
 const raised=hero&&['quell','governor','gulls'].includes(target.dataset.k);
 const landing=raised?clamp(b.y+ar.bottom-vr.top-a.y,vr.height*.445,vr.height*.69):clamp(tr.bottom-vr.top,vr.height*.60,vr.height*.765);
 const ty=ranged||quiet?0:landing-(ar.bottom-vr.top);
 const go=ranged?fly:Math.max(B.go,Math.round(115+240*Math.abs(tx)/vr.width));
 const at=B.ant+go,total=at+B.hold+B.back,o=t=>t/total;
 const move=(x,y)=>{
  if(actor.dataset.k==='sentinel'){
   x=clamp(x,vr.left-ar.left+2,vr.right-ar.right-2);
   y=clamp(y,vr.top-ar.top+2,vr.bottom-ar.bottom-2);
  }
  return 'translate('+x+'px,'+y+'px)';
 },hitAt=move(tx,ty+(B.plant||0));
 const oldZ=actor.style.zIndex,priority=actor.style.getPropertyPriority('z-index');
 if(tx)actor.style.setProperty('z-index','900','important');
 const travel=motion(from,quiet?[{opacity:1},{opacity:1}]:[{transform:'none',easing:'ease-out'},
  {offset:o(B.ant),transform:move(-dir*B.lean,-(B.lift||0)),easing:'ease-in'},
  {offset:o(B.ant+go*.58),transform:move(tx*.56,ty*.56-Math.abs(tx)*(raised?.10:.036)),easing:'ease-out'},
  {offset:o(at),transform:hitAt},{offset:o(at+B.hold),transform:hitAt,easing:'ease-in-out'},
  {transform:'none'}],total,'linear').finally(()=>actor.style.setProperty('z-index',oldZ,priority));
 const contact=ranged||quiet?b:{x:b.x-dir*depth,y:clamp(b.y,a.y+ty-ar.height*.19,a.y+ty+ar.height*.23)};
 const colour={slash:'#fff0a8',smash:'#ffa548',wind:'#91ffe8',throw:'#e7d6b0',claw:'#ffc4aa',sweep:'#ffce78'}[type]||'#fff0a8';
 await pause(quiet?25:ranged?B.ant:at-60);
 const identity=hero?combat?.heroes?.[from]?.id:null;
 const style=ranged?(identity||type):identity==='wenna'?'wenna':type;
 if(ranged)pose(actor,2);
 if(!quiet)weaponTrace(style,{x:a.x+dir*ar.width*.24,y:a.y},contact,dir,ranged?fly:155,ranged);
 await pause(quiet?20:ranged?fly:60);
 if(!actor.isConnected||!target.isConnected)return;
 onContact?.();
 if(hero)CombatArt.impact(to,identity,contact);
 else if(!combat.guards[to])spark(to,colour,type,contact);
 sfx(type);
 // The target flinches away from the blow; a heavy one shakes the ground.
 const blocked=!hero&&combat?.guards?.[to],heavy=type==='smash';
 const recoil=dir*clamp(vr.height*.018,4,12)*(blocked?.25:heavy?1.55:1)*(tr.width>vr.width*.28?.35:1);
 if(!quiet)motion(to,[{filter:'brightness(1.32)'},{offset:.28,transform:move(recoil,heavy?2:0)},{offset:.72,transform:move(-recoil*.12,0)},{transform:'none'}],blocked?145:heavy?265:195,'ease-out');
 if(B.shake&&!matchMedia('(prefers-reduced-motion: reduce)').matches)view.animate([{translate:'0 0'},{translate:'0 '+B.shake+'px'},{translate:'0 -'+Math.round(B.shake/2)+'px'},{translate:'0 0'}],{duration:170});
 await pause(B.hold);onRecover?.();
 await travel}
// Harrow lifts his bell arm and the toll bell rings out over the party.
async function harrowBell(from,to){pose(from,1);animateUnit(from,'brace');setTimeout(()=>pose(from,0),900);await pause(300);spark(to,'#ffe6a8','ward');await pause(260)}
function numberAt(id,text,tag=''){CombatArt.number(id,text,tag)}
// Vale foes leap, charge and snap with their whole body.
async function valeEnemyStrike(id, target, action, onContact, miss = false) {
 const el = document.getElementById('unit-' + id), a = centre(id), b = centre(target);
 const tr=document.getElementById('unit-'+target).getBoundingClientRect(),ar=el.getBoundingClientRect();
 const direction = Math.sign(b.x - a.x), distance = Math.max(0, Math.abs(b.x-a.x) - ar.width*.42 - tr.width*.27);
 const dx = direction * distance, dy = tr.bottom-ar.bottom;
 const leap = action === 'pounce' || action === 'lunge', charge = action === 'charge';
 const set = el.dataset.set, spring=(set==='wolf'||set==='thorn')&&leap||set==='thorn'&&action==='claw'||(set==='milljaw'||set==='roster-reedhorn')&&charge||set==='sluice';
 const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration = quiet ? 120 : leap ? 720 : charge ? 610 : 390;
 const arc = leap ? Math.min(75, view.clientHeight * (action === 'pounce' ? .14 : .07)) : 0;
 const tf = (x,y,sx,sy) => 'translate('+x+'px,'+y+'px) scale('+sx+','+sy+')';
 const oldZ=el.style.zIndex,priority=el.style.getPropertyPriority('z-index');
 el.style.setProperty('z-index','900','important');
 const travel = el.animate(quiet ? [{opacity:.8},{opacity:1}] : [
  {transform:'none'}, {offset:.22,transform:tf(-direction*6,4,1.07,leap ? .8 : .94)},
  {offset:.48,transform:tf(dx*.55,dy*.55-arc,1.06,1)},
  {offset:.65,transform:tf(dx,dy+(miss?16:0),1.09,leap ? .87 : 1)},
  {offset:.76,transform:tf(dx*.96,dy,1,1)}, {transform:'none'}
 ], {duration,easing:'linear'});
 await pause(duration*.22);if(spring)pose(el,set==='sluice'?3:2);
 await pause(duration*.43);
 if (!miss) { onContact?.(); spark(target, charge?'#edb875':'#ffc4aa','claw'); sfx('claw'); if(!quiet)motion(target,[{filter:'brightness(1.65)',transform:'translateX('+direction*5+'px)'},{transform:'none'}],180) }
 else numberAt(target,'Miss');
 await pause(duration*.11);if((set==='wolf'||set==='thorn')&&leap)pose(el,3);
 await travel.finished.catch(()=>{});
 el.style.setProperty('z-index',oldZ,priority);
 if(spring)pose(el,0);
}

// Encounter artwork and readouts. The combat engine owns targets, actions and timing.
const BossView=(()=>{
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const designs={
  engine:['#74e0ee','M9 1h6v3l3 1 2-2 3 5-3 2v4l3 2-3 5-2-2-3 1v3H9v-3l-3-1-2 2-3-5 3-2v-4L1 8l3-5 2 2 3-1z','M12 5C8 11 6 13 8 16Q12 21 16 16C18 13 16 11 12 5'],
  bell:['#ffd47c','M10 1h4v3q6 2 6 11l3 3v2H1v-2l3-3Q4 6 10 4zM9 21h6v2H9z','M12 6l3 6-3 4-3-4zM5 17h14v1H5z'],
  quell:['#90e0ce','M10 2h4v7h5v3h-5v7l5-4-2-2h6v7l-2-2-9 6-9-6-2 2v-7h6l-2 2 5 4v-7H5V9h5z','M11 4h2v2h-2z'],
  harrow:['#ffac79','M2 4l10-3 10 3v9l-10 10L2 13z','M11 4h2v14h-2zM5 7h14v3H5z'],
  sentinel:['#ffbe63','M1 4l7 5 4-8 4 8 7-5-3 13-8 6-8-6z','M5 13l7-3 7 3-7 4z'],
  wolf:['#ebaa88','M1 1l8 6 3-3 3 3 8-6-3 11 2 4-5-1-5 8-5-8-5 1 2-4z','M5 9l5 2v2l-4-1zM19 9l-5 2v2l4-1z'],
  beetle:['#a5dfbb','M5 2l5 3h4l5-3-2 5 5 5-2 8-8 3-8-3-2-8 5-5z','M6 10h12v2H6zM11 12h2v9h-2z']
 };
 designs.frost=designs.engine;
 designs.hunt=designs.sentinel;
 function identity(c){
  if((c.key==='glass'||c.key==='frost')&&c.boss)return 'frost';
  if(c.key==='hunt'&&c.boss)return 'hunt';
  if(c.key==='greyback'||c.key==='vale'&&c.kind==='wolf')return 'wolf';
  if(c.key==='sluiceShell'||c.warden)return 'beetle';
  const k=c.foes[0].k;
  return ['harrow','quell','engine','bell','sentinel'].includes(k)?k:null;
 }
 const crest=k=>'<svg aria-hidden="true" class="boss-seal" viewBox="0 0 24 24"><path fill="'+designs[k][0]+'" d="'+designs[k][1]+'"/><path fill="#171729" d="'+designs[k][2]+'"/></svg>';
 const part=f=>['governor','clapper','crane'].includes(f.k);
 const short=f=>({hale:'Hale',quell:'Quell',harrow:'Harrow',crane:'Crane',engine:'Engine',bell:'Bell'})[f.k]||f.short;
 const cycles={engine:['Intake','Pressure','Discharge'],bell:['Signal','Call wardens','High note'],quell:['Sweep','Hook','Whistle'],harrow:['Bash','Thrust','Bell'],sentinel:['Sweep','Strike']};
 function stage(c,k){
  const f=c.foes[0],p=f.plan,cycle=cycles[k];
  if(!cycle||!p||!f.hp)return null;
  const i=(c.round-1)%cycle.length;
  let label=cycle[i];
  if(Break.on(c))label='Broken';
  else if(c.earlyResolved||c.enemyIndex>0)label='Acted';
  else if(p.counter==='core')label='Crush';
  else if(k==='bell'&&c.silent)label='Muffled';
  else if(k==='bell'&&!i&&c.clapperBroken)label='Signal broken';
  else if(k==='bell'&&i===1&&(c.stairHeld||c.cover>=0)&&p.act==='summon')label='Stair held';
  else if(k==='engine'&&c.jammed&&i)label='Jammed';
  else if(k==='engine'&&c.vented&&i===1)label='Vented';
  else if(k==='engine'&&p.act==='discharge'&&p.dmg>0&&(c.vented||!daceUp(c)))label='Half power';
  else if(k==='engine'&&c.govBroken&&!i)label='Intake off';
  else if(p.act==='none')label=p.chip?.includes('balance')?'Off balance':'Stopped';
  else if(k==='quell'&&p.act==='strike')label='Cutlass';
  else if(k==='quell'&&p.act==='hook'&&c.brineCover)label='Brine ready';
  return {i,label,cycle};
 }
 const risk=(c,f)=>!!f.plan&&willAct(f)&&!f.stunned&&!(f.k==='bell'&&(c.silent||f.plan.act==='signal'&&c.clapperBroken))&&
  (isDanger(f.plan)||f.plan.ring||f.plan.act==='signal'||f.plan.act==='summon'||f.plan.double);
 function note(c,f){
  if(part(f))return ({clapper:'Break to stop Signal and cut High by 8.',governor:'Break to stop intake and add 6 damage to hits on the Engine.',crane:'Break to disable the hook.'})[f.k];
  if(c.earlyResolved||f.i<(c.enemyIndex??0))return 'Already acted';
  if(f.k==='bell'&&c.silent)return 'Muffled this round';
  if(f.k==='bell'&&f.plan?.act==='signal'&&c.clapperBroken)return 'Broken signal';
  return f.plan?intentLabel(c,f):'Waiting';
 }
 function inspect(c){
  if(mode!=='encounter'||combat!==c||busy||document.querySelector('.foe-book'))return;
  const choosing=c.step==='target',box=document.createElement('dialog');
  box.className='road-book foe-book';box.setAttribute('aria-label','Enemy details');
  box.innerHTML='<header><strong>Round '+c.round+' · Enemies</strong><button>Close</button></header><section></section>';
  const list=box.lastChild,s=stage(c,identity(c));
  if(s){
   const path=document.createElement('div');path.className='boss-cycle';
   path.innerHTML=s.cycle.map((t,i)=>'<span'+(i===s.i?' aria-current="step"':'')+'>'+(i+1)+' · '+(i===s.i?s.label:t)+'</span>').join('');
   list.append(path)
  }
  const info=document.createElement('p');
  info.textContent=choosing?'Choose a target, then confirm on the battlefield.':c.earlyResolved?'Enemies have already acted this round.':'Enemy actions follow the order shown. Select an attack to choose a target.';
  if(c.key==='glass')info.textContent=Glass.advice(c);
  else if(c.key==='frost')info.textContent=Frost.advice(c);
  else if(c.key==='hunt')info.textContent=Hunts.advice(c);
  else if(c.advice)info.textContent=c.advice;
  list.append(info);
  for(const f of visibleFoes(c)){
   const row=document.createElement(choosing?'button':'article');
   row.className='foe-entry';row.dataset.uid=f.uid;
   const sub=part(f)?'Weak point':f.shell?'Armoured':f.exposed?'Exposed':f.submerged?'Submerged':f.aff?affName(f.aff):'';
   const warn=!c.earlyResolved&&f.i>=(c.enemyIndex??0)&&risk(c,f);
   const after=choosing?Math.max(0,f.hp-heroDamage(c,c.heroes[c.actor],c.pending,f).dmg):f.hp;
   row.innerHTML='<img alt="" src="'+art[f.art]+'"><b>'+f.name+'</b><small>'+f.hp+(choosing?' → '+after:'')+' HP</small><meter min="0" max="'+f.max+'" value="'+f.hp+'" aria-label="'+f.name+' health"></meter><span>'+(sub?sub+' · ':'')+(warn?'⚠ ':'')+note(c,f)+'</span>';
   row.classList.toggle('danger',!!warn);row.classList.toggle('part',part(f));
   if(choosing){row.setAttribute('aria-pressed',String(f.i===c.sel));row.onclick=()=>{box.close();pickFoe(f.i)}}
   list.append(row)
  }
  box.querySelector('button').onclick=()=>box.close();box.onkeydown=e=>e.stopPropagation();
  box.onclose=()=>box.remove();document.body.append(box);box.showModal()
 }
 function paint(c,hud,focused){
  const k=identity(c),base=c.foes[0],live=visibleFoes(c),card=hud.querySelector('.enemy-plate'),s=stage(c,k);
  hud.classList.toggle('boss-hud',!!k);
  if(!card)return;
  if(k){
   hud.style.setProperty('--accent',designs[k][0]);
   const main=c.quietHUD?(focused||live[0]):base;
   if(main===base){
    if((k==='frost'&&['surveyor','weight'].includes(c.kind))||['hunt','bell','engine','quell','sentinel','harrow'].includes(k)){
     card.classList.add('half-mark');
     const line=document.createElement('i');line.className='half-notch';line.setAttribute('aria-hidden','true');card.append(line);
    }
    card.classList.add('boss-bar');card.insertAdjacentHTML('afterbegin',crest(k));
    if(s){
     const strip=document.createElement('span');strip.className='boss-step';
     strip.innerHTML=s.cycle.map((_,i)=>'<i class="'+(i===s.i?'on':'')+'"></i>').join('')+'<b>'+(c.secondPhase?'II · ':'')+s.label+'</b>';
     strip.setAttribute('aria-label','Cycle '+(s.i+1)+' of '+s.cycle.length+' · '+s.label);
     card.append(strip);
    }
   }
  }
  if(!c.quietHUD||!live.length)return;
  const shown=focused||live[0],other=live.find(f=>f!==shown);
  const btn=document.createElement('button');btn.className='foe-list';btn.disabled=busy;
  btn.setAttribute('aria-label','Inspect enemies · '+live.length+' remaining');
  btn.innerHTML='<b>'+live.length+' '+(live.length===1?'foe':'foes')+' ›</b>'+(other?'<span>'+short(other)+' '+other.show+' HP</span>':'');
  btn.onclick=e=>{e.stopPropagation();inspect(c)};hud.append(btn);
 }
 function marks(c){
  const box=view.getBoundingClientRect();
  for(const f of visibleFoes(c).filter(part)){
   const el=document.getElementById('unit-'+f.uid);if(!el||el.hidden)continue;
   const r=el.getBoundingClientRect(),badge=document.createElement('i');
   badge.className='part-mark'+(c.step==='target'&&c.sel===f.i?' aimed':'');
   badge.setAttribute('aria-hidden','true');
   const size=Math.max(25,Math.min(56,Math.max(r.width,r.height)+5));
   badge.style.cssText='left:'+(r.left+r.width/2-box.left)+'px;top:'+(r.top+r.height/2-box.top)+'px;width:'+size+'px';
   if(f.k==='crane'){
    const ratio=el.naturalWidth/el.naturalHeight||1;
    const w=Math.min(r.width,r.height*ratio),h=w/ratio;
    badge.style.left=(r.left+r.width/2+w*.4-box.left)+'px';
    badge.style.top=(r.bottom-h*.36-box.top)+'px';
    badge.style.width=clamp(w*.21,24,48)+'px';
   }
   view.append(badge)
  }
  const intent=panel.querySelector('.turn-intent');
  if(intent){
   const danger=pendingFoes(c).some(f=>risk(c,f));
   intent.classList.toggle('warning',danger&&c.step!=='target');
  }
 }
 function start(c,phase){
  const k=identity(c);if(!k||(!phase&&(c.retry||c.practice))||quiet.matches)return;
  const tag=document.createElement('div');
  tag.className='boss-entry';tag.setAttribute('aria-hidden','true');
  tag.style.setProperty('--accent',designs[k][0]);
  const entrances={harrow:'Toll Gate',sentinel:'East Gate',quell:'The harbour',engine:'The station',bell:'The tower'};
  tag.innerHTML=crest(k)+'<b>'+(phase?'II · '+phase:c.foes[0].name)+'</b>';view.append(tag);
  if(entrances[k]){
   const detail=document.createElement('small');
   detail.textContent=phase?'Phase change':entrances[k]+' · I';
   tag.lastChild.prepend(detail)
  }
  const anim=tag.animate([{opacity:0,translate:'-50% -8px'},{offset:.16,opacity:1,translate:'-50% 0'},{offset:.77,opacity:1},{opacity:0,translate:'-50% -4px'}],{duration:1550});
  anim.oncancel=anim.onfinish=()=>tag.remove()
 }
 function fall(c,f,el){
  const k=identity(c);
  if(!el||!k||f!==c.foes[0]&&!part(f))return false;
  const machine=part(f)||['engine','bell','sentinel'].includes(k);
  const frames=quiet.matches?[{opacity:1},{opacity:0}]:machine?
   [{opacity:1},{offset:.18,filter:'brightness(1.6)',translate:'-3px 0'},{offset:.34,filter:'brightness(.8)',translate:'3px 1px'},{opacity:0,translate:'0 12%',filter:'brightness(.3)'}]:
   [{opacity:1},{offset:.3,rotate:'6deg',translate:'3% 0'},{opacity:0,translate:'25% 8%'}];
  // Keep the Sentinel visible for the existing hand-opening sequence.
  if(k==='sentinel'){
   if(!quiet.matches)el.animate([{rotate:'0deg'},{rotate:'-4deg',offset:.4},{rotate:'0deg'}],{duration:460})
  }else el.animate(frames,{duration:quiet.matches?160:810,fill:'forwards'});
  if(!quiet.matches){
   const pt=centre(f.uid);
   if(!part(f)&&['harrow','quell'].includes(k)){
    // The shield rim splits or the chain comes apart at the final hit.
    for(let i=0;i<6;i++){
     const piece=document.createElement('i');piece.className='boss-fragment broken-rim';
     piece.style.cssText='left:'+pt.x+'px;top:'+pt.y+'px;border-color:'+designs[k][0];
     view.append(piece);
     const dx=(i-2.5)*20;
     const anim=piece.animate([{opacity:1},{offset:.38,translate:dx*.5+'px -22px'},{opacity:0,translate:dx+'px 48px',rotate:(i%2?180:-180)+'deg'}],{duration:670,delay:30*i,fill:'both'});
     anim.oncancel=anim.onfinish=()=>piece.remove()
    }
   }
   if(!part(f)&&['bell','engine'].includes(k)){
    // The final note travels outwards. Steam escapes upwards from the intake.
    const bell=k==='bell';
    for(let j=0;j<(bell?3:7);j++){
     const puff=document.createElement('i');puff.className='boss-fragment '+(bell?'last-note':'last-steam');
     puff.style.left=pt.x+(bell?0:(j-3)*13)+'px';puff.style.top=pt.y+'px';view.append(puff);
     const run=puff.animate(bell?[{scale:.32,opacity:.93},{scale:1.6,opacity:0}]:
      [{scale:.3,opacity:.8},{scale:1.6,translate:((j-3)*14)+'px -74px',opacity:0}],
      {duration:580,delay:j*(bell?120:45),fill:'both',easing:'ease-out'});
     run.onfinish=run.oncancel=()=>puff.remove()
    }
   }
   for(let j=0;j<18;j++){
    const a=j*2.4,dx=Math.round(Math.cos(a)*(25+j*3)),dy=Math.round(Math.sin(a)*33);
    const chip=document.createElement('i');chip.className='boss-fragment';
    chip.style.cssText='left:'+pt.x+'px;top:'+pt.y+'px;background:'+(j%3?designs[k][0]:'#fff5bc');
    view.append(chip);
    const run=chip.animate([{opacity:1},{offset:.42,translate:dx*.65+'px '+(dy-24)+'px'},{opacity:0,translate:dx+'px '+(machine?dy+60:dy-45)+'px',rotate:'200deg'}],{duration:580+j*17});
    run.oncancel=run.onfinish=()=>chip.remove()
   }
  }
  return true
 }
 return {paint,marks,start,fall,risk,inspect};
})();

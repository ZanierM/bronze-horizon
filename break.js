// The break bar: what reading the enemy pays. A move marked ◆ has an answer. Answer it (block it, stop it, slip it),
// split a shell or smash a weak point, and a notch fills. A full bar breaks the enemy's side: whatever they were doing
// stops, they can't act next round, and every hit on them deals half again until they recover.
const Break=(()=>{
 const POWER=1.5;
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const part=f=>['governor','clapper','crane'].includes(f.k);
 // Machines too heavy to knock off their feet.
 const fixed=f=>['quell','engine','bell','sentinel','cart','drum','drive','pawl'].includes(f.k);
 const living=c=>visibleFoes(c).filter(f=>!part(f));
 const on=c=>!!c?.broken&&c.broken>=c.round;
 // A boss takes three notches, anything else two: those fights are over in four or five rounds.
 const boss=c=>!!(c.boss||c.trial||c.mastery||c.key==='glass'||c.vale&&c.kind==='wolf'||c.road==='harrow'||['quell','engine','gatebell'].includes(c.kind));
 function start(c){c.broken=0;c.bar={n:0,size:c.def.notches?.(c)||(boss(c)?3:2),round:1,seen:new Set(),times:0}}
 // Moves with an answer worth giving. The same test puts the ◆ on the label, so the bar never fills by a hidden rule.
 function worth(f){
  const p=f.plan;
  return !!p&&f.hp>0&&!f.hidden&&!f.stunned&&p.act!=='none'&&!!(isDanger(p)||p.windup||p.dodge||p.open||p.openOnBlock||p.fist||p.pincer||p.counter||p.bleed||p.ring||p.bind||p.double||['latch','drain','pressure','horse'].includes(p.act))
 }
 // One notch for each enemy move answered, and at most one from each hero a round.
 function note(c,f,hero,lines){
  const b=c.bar;
  if(!b||on(c)||!f||c.foes.every(g=>g.hp<=0||part(g)))return false;
  if(b.round!==c.round){b.round=c.round;b.seen.clear()}
  const keys=['f'+f.i,...(hero==null?[]:['h'+hero])];
  if(keys.some(k=>b.seen.has(k)))return false;
  keys.forEach(k=>b.seen.add(k));b.n++;b.fresh=true;
  if(b.n<b.size){
   if(lines&&!c.practice&&!(state.tips||[]).includes('break-bar')){(state.tips??=[]).push('break-bar');lines.push('A good answer fills the Break bar. Fill it and they lose their turn.')}
   return true
  }
  c.broken=c.round+1;c.foesFirst=false;b.n=0;b.times++;b.call=true;
  living(c).forEach(reel);if(c.enemyIndex==null)c.def.onBreak?.(c);
  {const many=living(c).length>1;lines?.push((many?'Their side breaks! They':cap(living(c)[0].the)+' breaks! It')+' can’t act next round, and every hit deals half again.')}
  return true
 }
 // A broken enemy drops its move, its shell and its grip, and stands open.
 function reel(f){
  f.plan={act:'none',danger:false,broken:true,tell:f.plan?.act==='none'?f.plan.tell:undefined,chip:'Broken · can’t act',text:'Broken. '+cap(f.the)+' can’t act, and every hit deals half again.'};
  f.stunned=f.shell=f.submerged=f.hot=false;
  if(f.latch){f.latch=null;f.held=0}
  if(!f.exposed)f.exposed=f.opened=true
 }
 // The enemies have planned a round they won't get to play.
 function hold(c){
  if(!on(c))return;
  living(c).forEach(reel);c.def.onBreak?.(c);c.advice=advice()
 }
 const advice=()=>'Broken. They can’t act, and every hit deals half again. Hit hard.';
 // What the board looks like before a hero acts, and what that action answered.
 const look=c=>({foes:new Map(c.foes.map(f=>[f,{worth:worth(f),late:f.plan?.late,shell:f.shell,hot:f.hot,up:f.hp>0&&!f.hidden,sounded:f.sounded}])),flare:c.flare,secured:c.secured,loose:c.loose,wrong:c.wrongNote});
 function compare(c,was,hero,lines){
  if(on(c))return;
  const lead=living(c)[0];if(!lead)return;
  for(const f of c.foes){
   const w=was.foes.get(f),alive=f.hp>0&&!f.hidden;
   if(part(f)?w.up&&f.hp<=0:alive&&(w.shell&&!f.shell||w.worth&&!worth(f)||w.late&&!f.plan.late||w.hot&&!f.hot))return note(c,part(f)?lead:f,hero,lines)
  }
  // Answers that belong to the whole fight: a flare put out, a load braced, a grip loosened, a chime silenced in order.
  if(was.flare!=null&&c.flare==null&&c.kind==='divers'||!was.secured&&c.secured||!was.loose&&c.loose&&c.key==='gate'||
   c.kind==='chimes'&&!c.wrongNote&&c.foes.some(f=>f.sounded&&!was.foes.get(f).sounded))note(c,lead,hero,lines)
 }
 // The strip under the enemy plates.
 function paint(c,hud){
  const b=c.bar;if(!b||!living(c).length&&!on(c))return;
  const el=document.createElement('div'),broken=on(c);
  el.className='break-bar'+(broken?' broken':'');
  el.innerHTML='<b>'+(broken?'Broken':'Break')+'</b>'+(broken?'<em>×1.5</em>':Array.from({length:b.size},(_,i)=>'<i class="'+(i<b.n?'on'+(b.fresh&&i===b.n-1?' new':''):'')+'"></i>').join(''));
  el.setAttribute('role','img');el.setAttribute('aria-label',broken?'Broken: they can’t act, and hits deal half again':'Break bar, '+b.n+' of '+b.size);
  b.fresh=false;hud.append(el);
  for(const f of c.foes){const u=document.getElementById('unit-'+f.uid);u?.classList.toggle('dimmed',broken&&f.hp>0&&!part(f));u?.classList.toggle('reeling',broken&&f.hp>0&&!part(f)&&!fixed(f))}
 }
 // BREAK, in the game's own pixels.
 const glyphs={
  B:['11110','11011','11011','11110','11011','11011','11110'],R:['11110','11011','11011','11110','11100','11110','11011'],
  E:['11111','11000','11000','11110','11000','11000','11111'],A:['01110','11011','11011','11111','11011','11011','11011'],
  K:['11011','11011','11110','11100','11110','11011','11011']};
 const word=(()=>{
  const tone=['#fff8d6','#ffeaa0','#ffd968','#ffc64a','#ffab3e','#f58a3a','#e06a38'];let ink='',rim='';
  [...'BREAK'].forEach((ch,n)=>glyphs[ch].forEach((row,y)=>[...row].forEach((bit,k)=>{
   if(bit!=='1')return;
   // The word snaps after the third letter, and the far half has dropped a pixel.
   const x=2+n*6+k+(n>2?1:0),dy=n>2?1:0;
   rim+='<rect x="'+(x-1)+'" y="'+(y+1+dy)+'" width="3" height="3"/>';ink+='<rect x="'+x+'" y="'+(y+2+dy)+'" width="1" height="1" fill="'+tone[y]+'"/>'
  })));
  return '<svg viewBox="0 0 34 13" shape-rendering="crispEdges" aria-hidden="true"><g fill="#3b1420">'+rim+'</g>'+ink+'</svg>'
 })();
 // The moment itself: a flash, a jolt, the word, and a breath before play goes on.
 async function call(c){
  if(!c.bar?.call)return;
  c.bar.call=false;battleStats(c);battleMarks(c);
  const foes=living(c),tag=document.createElement('div');tag.className='break-call';tag.setAttribute('aria-hidden','true');tag.innerHTML=word;view.append(tag);
  sfx('smash');setTimeout(()=>sfx('ring'),110);
  if(!quiet.matches){
   view.animate([{translate:'0 0'},{translate:'-6px 3px'},{translate:'5px -3px'},{translate:'-3px 2px'},{translate:'0 0'}],{duration:300});
   for(const f of foes){
    const el=document.getElementById('unit-'+f.uid);
    el?.animate([{filter:'brightness(3.2) saturate(.2)'},{offset:.4,filter:'brightness(1.8)'},{filter:'none'}],{duration:420});
    CombatArt.impact(f.uid,'shatter')
   }
  }
  const run=tag.animate(quiet.matches?[{opacity:0},{offset:.15,opacity:1},{offset:.8,opacity:1},{opacity:0}]:
   [{opacity:0,scale:2.4},{offset:.13,opacity:1,scale:.92},{offset:.2,scale:1.06},{offset:.27,scale:1},{offset:.8,opacity:1,scale:1},{opacity:0,scale:1.05}],{duration:1150,easing:'ease-out'});
  run.onfinish=run.oncancel=()=>tag.remove();
  await pause(780)
 }
 return {POWER,start,on,worth,note,hold,look,compare,paint,call,advice};
})();

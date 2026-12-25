// Presentation only. Damage forecasts share the battle engine's calculation.
const CombatArt=(()=>{
 const frames=id=>Array.from({length:4},(_,i)=>id+'-'+i);
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 // Small, two-tone emblems on a common sixteen pixel grid.
 const gold='#ffcc68',sky='#86d5ff',mint='#87e9bd',fire='#ff9264',violet='#d6acff';
 const shapes={
  guard:[sky,'M2 2H14V9L8 15L2 9Z','M8 3H13V8L8 13Z'],
  cover:[gold,'M1 3H10V10L6 14L1 10ZM11 1H15V8L11 12Z','M3 5H8V7H3Z'],
  heal:[mint,'M5 1H11V5H15V11H11V15H5V11H1V5H5Z','M6 2H8V6H2V8H6Z'],
  bleed:['#ff776d','M8 1L14 10V13L11 15H5L2 12V10Z','M5 8H6V12H8V13H5Z'],
  water:[sky,'M1 6L5 3L10 6L15 3V7L10 10L5 7L1 10ZM1 12L5 9L10 12L15 9V12L10 15L5 12L1 15Z','M3 5H6V6H3Z'],
  bell:[gold,'M7 1H9V3L13 6V10L15 12V13H1V12L3 10V6L7 3ZM6 14H10V16H6Z','M5 6H7V10H5Z'],
  flame:[fire,'M8 0L12 6L14 4V11L10 15H6L2 11V6L5 8Z','M8 7L11 12L8 15L5 12Z'],
  break:[fire,'M1 2H8L4 8H7L4 12L1 9ZM11 2H15V9L8 15L6 13L12 6H9Z','M3 3H6L3 6Z'],
  daze:[violet,'M8 0L10 5H16L11 9L13 15L8 12L3 15L5 9L0 5H6Z','M7 6H10V9H7Z'],
  down:[fire,'M5 1H11V8H15L8 15L1 8H5Z','M7 3H9V10H7Z'],
  bind:[violet,'M1 4H4V12H1ZM12 4H15V12H12ZM5 1H11V6H5ZM5 10H11V15H5Z','M3 7H13V9H3Z'],
  eye:[gold,'M0 8L5 3H11L16 8L11 13H5Z','M6 5H10V11H6Z'],
  sword:[sky,'M2 13L11 2L15 1L14 6L3 15Z','M2 7L9 14L11 12L4 6Z'],
  hammer:[gold,'M2 13L10 5L12 7L4 15ZM5 4L9 0L16 7L12 11Z','M6 4L9 1L10 2L7 5Z'],
  wind:[mint,'M1 5H10V2H14V6H12V7H1ZM3 9H15V11H11V14H8V11H3Z','M1 2H7V3H1Z'],
  bolt:[gold,'M8 1H14L9 7H14L4 16L6 10H2Z','M9 2H12L6 8Z'],
  hook:[sky,'M9 1H14V4H13V11L9 15H5L1 11V6L7 10H4L7 13L10 10V4H9Z','M10 2H13V3H10Z'],
  coat:[violet,'M2 3L6 1L8 5L10 1L14 3L16 8H13V15H3V8H0Z','M7 6H9V14H7Z'],
  sack:[gold,'M4 1H12L10 5L14 9V13L12 15H4L2 13V9L6 5Z','M5 5H11V7H5Z'],
  leaf:[mint,'M2 12V6L7 2H15V9L10 14H5L2 16Z','M3 12L12 4L6 12Z'],
  horn:[gold,'M1 6H6L14 1V15L6 10H5V14H3V10H1Z','M11 5H13V12H11Z']
 };
 const icon=id=>{
  const [c,a,b]=shapes[id];
  return '<svg class="combat-icon" aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="'+c+'" d="'+a+'"/><path fill="#fff3ca" d="'+b+'"/></svg>';
 };
 const statuses={Cover:'cover',Guard:'guard',Prep:'leaf',Down:'down',Bleed:'bleed',Deaf:'bell',Shell:'guard',Dazed:'daze',Cracked:'break',Open:'eye',Opening:'eye',Beaten:'down',Bound:'bind',Burn:'flame',Flare:'flame',Soaked:'water',Latched:'hook',Dormant:'guard',Waking:'eye',Flock:'wind',Off:'daze',Grip:'break',Runes:'flame',Shield:'guard',Raised:'guard',Staggered:'daze',Weak:'eye'};
 const abilities=[
  [/Brace|Shield|Iron Will|Bulwark|Wall|Block|Guard/,'guard'],[/Coat|Satchel|Weathered|Strong Back/,'coat'],
  [/Mend|Heal|Poultice|Salve|Second Chance/,'heal'],[/Quick|Teamster|Flurry|Hand-off/,'bolt'],
  [/Wind|Tempest|Gust|Gale|Breath/,'wind'],[/Reel|Hook|Line|Harpoon/,'hook'],[/Sea|Tide/,'water'],
  [/Hammer|Forge|Temper|Aftershock/,'hammer'],[/Split|Crack|Sunder|Shatter/,'break'],
  [/Ring|Bell/,'bell'],[/Sack|Ration/,'sack'],[/Call|Rally/,'horn'],[/Prepare|Inoculate/,'leaf'],
  [/Cover|Rebuke/,'cover'],[/Daze/,'daze']
 ];
 const skill=name=>icon(abilities.find(([re])=>re.test(name))?.[1]||'sword');
 function plates(c,party,foes,focused){
  for(const root of [party,foes])for(const el of root.querySelectorAll('.battle-statuses .tag,.enemy-plate .tag')){
   const label=el.textContent,id=statuses[label.split(' ')[0]]||'eye';
   el.insertAdjacentHTML('afterbegin',icon(id));el.title=label;
  }
  for(const list of party.querySelectorAll('.battle-statuses')){
   if(list.children.length<2)continue;
   list.classList.add('stacked');
   list.setAttribute('aria-label',[...list.children].map(t=>t.title).join(', '));
  }
  if(!focused||busy||!c.heroes[c.actor]||!c.pending)return;
  const plate=foes.querySelector('.selected'),meter=plate?.querySelector('meter');
  if(!meter)return;
  const hit=heroDamage(c,c.heroes[c.actor],c.pending,focused);
  const after=Math.max(0,focused.hp-hit.dmg),remain=100*after/Math.max(1,focused.hp);
  meter.style.setProperty('--remaining',remain+'%');
  meter.classList.add('forecast');
  const text=focused.short+' · '+focused.hp+' HP → '+after+' HP';
  meter.setAttribute('aria-valuetext',text);plate.title=text;
  plate.classList.toggle('finisher',after===0);
 }
 function number(id,text,tag){
  const p=centre(id),el=document.createElement('b');
  const heal=text.startsWith('+'),block=['Cover','Guard','Saved'].includes(tag);
  const tone=heal?'healing':block?'blocked':/crack|broken|strong/.test(tag)?'powerful':text==='Miss'||/halved|weak/.test(tag)?'soft':typeof id==='number'?'incoming':'strike';
  el.className='damage '+tone;el.textContent=text;
  if(tag){const t=document.createElement('small');t.textContent=tag;el.append(t)}
  view.append(el);
  const half=el.offsetWidth/2+3,rise=quiet.matches?0:Math.min(35,view.clientHeight*.09);
  const x=clamp(p.x,half,view.clientWidth-half);
  let y=clamp(p.y-10,rise+5,view.clientHeight-el.offsetHeight-3);
  for(const other of view.querySelectorAll('.damage')){
   if(other===el)continue;
   if(Math.abs(other.offsetLeft-x)<half+other.offsetWidth/2&&Math.abs(other.offsetTop-y)<other.offsetHeight+2)
    y=clamp(other.offsetTop-el.offsetHeight-4,rise+5,view.clientHeight-el.offsetHeight-3);
  }
  el.style.left=x+'px';el.style.top=y+'px';
  const anim=el.animate([{transform:'translate(-50%,0)',opacity:1},{offset:.24,transform:'translate(-50%,'+(-rise*.45)+'px)',opacity:1},{offset:.76,opacity:1},{transform:'translate(-50%,'+(-rise)+'px)',opacity:0}],{duration:quiet.matches?680:890,easing:'ease-out'});
  anim.onfinish=anim.oncancel=()=>el.remove();
  if(heal&&text!=='+0')impact(id,'heal',p);
  if(block)impact(id,'guard',p);
 }
 // Bounded pixel canvases follow the game's playback rate. No battle state
 // is read back from the effects, and removing the scene stops the redraw.
 function impact(id,kind,point){
  if(quiet.matches||!document.getElementById('unit-'+id))return;
  const pos=point||centre(id),layer=document.createElement('canvas');
  layer.className='impact-art';layer.dataset.kind=kind;layer.width=layer.height=80;
  layer.setAttribute('aria-hidden','true');
  layer.style.left=pos.x+'px';layer.style.top=pos.y+'px';view.append(layer);
  const g=layer.getContext('2d'),ms=kind==='heal'?560:kind==='shatter'?680:kind==='break'?510:380;
  const clock=layer.animate([{opacity:1},{offset:.58,opacity:1},{opacity:0}],{duration:ms});
  clock.onfinish=clock.oncancel=()=>layer.remove();
  const dot=(x,y,c,w=1,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(40+x),Math.round(40+y),w,h)};
  const line=(x,y,u,v,c,w=1)=>{
   const n=Math.ceil(Math.hypot(u-x,v-y))||1;
   for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w)
  };
  function draw(){
   if(!layer.isConnected)return;
   const t=clamp(clock.currentTime/ms,0,1),q=1-(1-t)**3;
   g.clearRect(0,0,80,80);
   if(kind==='guard'){
    const s=9+q*5;
    for(const d of [-1,1]){
     line(0,-s,d*s,-s*.7,sky,2);line(d*s,-s*.7,d*s,s*.36,sky,2);line(d*s,s*.36,0,s,'#fff2ba',2);
     line(0,-s+4,d*(s-3),-s*.7+2,'#fffcee');
    }
   }else if(kind==='heal'||kind==='tessa'){
    for(let j=0;j<5;j++){
     const x=Math.sin(j*4)*16,y=19-42*t-j%3*6;
     dot(x-3,y,mint,7,2);dot(x,y-3,mint,2,7);dot(x,y,'#ffffde',2)
    }
   }else if(kind==='ilyan'||kind==='brine'){
    for(let j=0;j<3;j++)for(let k=0;k<40;k++){
     const a=t*6+j*2.094+k*.044,r=7+23*q;
     dot(Math.cos(a)*r,Math.sin(a)*r*.55-j*4+3,k>33?'#f6fffe':kind==='ilyan'?mint:sky,k>20?2:1)
    }
   }else if(kind==='shatter'){
    // Gold shards thrown wide, turning as they fall.
    for(let j=0;j<18;j++){
     const a=j*2.4,s=20+(j*7)%19,x=Math.cos(a)*s*q,y=Math.sin(a)*s*.7*q+16*t*t,k=(j+Math.floor(t*9))%3;
     dot(x-1,y-1,'#3b1420',k?6:4,k===1?4:6);dot(x,y,j%3?gold:fire,k?4:2,k===1?2:4);dot(x,y,'#fffbe0',k?2:1,1)
    }
   }else if(kind==='break'||kind==='mara'||kind==='pell'){
    for(let j=0;j<11;j++){
     const a=j*2.4,s=13+(j*7)%19,x=Math.cos(a)*s*t,y=-s*t+35*t*t*(j%2?.65:1.1);
     const c=kind==='break'?sky:kind==='mara'?fire:gold;
     if(kind==='break'){dot(x,y,'#354563',5,5);dot(x,y,c,4,3);dot(x,y,'#efffff',3,1)}
     else{line(x*.65,y*.65,x,y,c,2);dot(x,y,'#fffac2',2)}
    }
    if(kind==='mara')for(let i=0;i<50;i++)dot(30*q*Math.cos(i*.126),6*q*Math.sin(i*.126)+9,gold,2,1)
   }else{
    for(const d of [-1,1]){
     const r=4+q*23;
     line(0,0,r*d,-r*d,sky,2);line(0,0,r*d,-r*d-1,'#fff');
     if(kind==='wenna')line(0,0,r*d*.8,r*d*.8,gold,2);
     else line(0,0,r*d*.4,r*d*.4,gold)
    }
   }
   if(t<.34&&kind!=='guard'&&kind!=='heal'){dot(-6,0,'#fff8d1',13,2);dot(0,-6,'#fff8d1',2,13)}
   if(t<1)requestAnimationFrame(draw)
  }
  draw()
 }
 return {frames,skill,plates,impact,number};
})();

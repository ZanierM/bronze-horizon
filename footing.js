// Landscape battle blocking. Coordinates describe contact points, independent of
// the current command, selected target or attack pose. Portrait uses stageDepth.
const Footing=(()=>{
 // Back edge of the walkable strip, as a percentage down each painted scene.
 const decks={haulage:78,cairn:77,winch:77,echoes:76,drift:73,weight:73,surveyor:72,tusk:77,zephyr:66,keel:71,haven:73,socket:64,jaw:70,foil:77,canticle:81,milljaw:77,patrol:69,gate:71,wolf:71,hounds:57,warden:66,sentinel:65,
  road:69,gulls:74,crabs:73,eel:73,cutters:71,quell:69,lampreys:70,
  sentry:70,divers:64,engine:60,stairward:74,slag:77,compact:77,chimes:69,towerward:83,gatebell:81};
 function place(c){
  if(!c)return;
  // Place the deck at 74% in portrait using a 120% crop for Peaks and 150% for hunts.
  if((c.key==='frost'||c.key==='glass'))view.style.setProperty('--peak-y',(6*decks[c.kind]-370)+'%');
  if(c.key==='hunt')view.style.setProperty('--hunt-y',(3*decks[c.kind]-148)+'%');
  if(!matchMedia('(orientation:landscape)').matches)return;
  const scene=view.classList.contains('road-battle')?'road':c.boss&&c.key==='gate'?'sentinel':c.key==='gate'?'warden':c.kind;
  const lip=decks[scene];if(!lip)return;
  const H=view.clientHeight,W=view.clientWidth;
  if(!H||!W)return;
  const short=clamp((425-H)/105,0,1),four=c.heroes.length>=4;
  const edge=(c.key==='frost'||c.key==='glass')?70-12*short:Math.min(lip,(four?65:67)-(four?10:6)*short);
  if((c.key==='frost'||c.key==='glass')){
   // Keep the panorama intact. Align its deck with the rearmost fighter,
   // cropping equally on both sides and keeping the bottom edge covered.
   const scale=Math.max(W/H/ratios[c.def.area(scene)],edge/lip,(100-edge)/(100-lip));
   view.style.setProperty('--peak-height',scale*H+'px');
   view.style.setProperty('--peak-top',(edge-scale*lip)*H/100+'px');
  }else{
   // Split the existing illustration at the deck. Both layers sample exactly the
   // same scanline at the join. The lower section expands into the space behind the HUD.
   const set=(name,n)=>view.style.setProperty('--'+name,n+'%');
   set('deck-start',edge);
   // On wide screens crop spare sky instead of flattening towers and trees.
   const upper=Math.max(edge/lip,Math.min(1,W/H*.51));
   set('upper-scale',100*upper);
   view.style.setProperty('--sky-y',(edge-upper*lip)*H/100+'px');
   set('floor-scale',100*(100-edge)/(100-lip));
  }
  view.classList.add('staged');
  const narrow=scene==='lampreys';
  const front=narrow?70-9*short:scene==='divers'?73-7*short:77-9*short;
  const back=narrow?front-3:front-5;
  const actors=[];
  function stand(id,x,y,shade=true){
   const u=document.getElementById('unit-'+id);
   if(!u)return;
   u.classList.add('planted');
   u.style.setProperty('--ground-x',x+'%');u.style.setProperty('--ground-y',y+'%');
   u.style.setProperty('--ground-order',Math.round(y*2)-90);
   if(shade)actors.push(u)
  }
  const slots=four?[[8,front],[19,back],[30,front],[41,back+1]]:
   c.heroes.length===3?[[10,back+2],[26,front],[42,back+1]]:[[13,front],[32,back+1]];
  if(scene==='gatebell')slots.splice(0,4,[8,front],[19,back+1],[30,front],[40,back+2]);
  if(scene==='hounds')slots.splice(0,2,[30,front],[12,back-2]);
  if(scene==='engine')slots.splice(0,4,[8,front],[18,back-1],[29,front],[39,back]);
  if(scene==='sentinel')slots.splice(0,3,[34,back],[8,back+1],[21,front]);
  for(const [i] of c.heroes.entries())stand(i,...slots[i]);
  const right=narrow?68-10*short:four?71-12*short:73-8*short;
  const positions={
   milljaw:[[77,right]],patrol:[[77,right]],gate:[[77,right]],wolf:[[76,right]],
   hounds:[[54,back],[72,right]],road:[[68,right]],warden:[[78,right]],
   crabs:[[58,front-1],[82,right]],eel:[[78,edge-2]],cutters:[[58,front-1],[82,right]],
   quell:[null,null,[56,front]],lampreys:[[56,back+1],[74,right],[89,right-1]],
   sentry:[[58,front-1],[83,right]],divers:[[58,front-1],[83,right]],
   engine:[null,[52,back],null,[64,front-2],[91,right]],
   stairward:[[58,front-1],[83,right]],slag:[[58,front-1],[83,right]],
   compact:[[55,front],[73,right],[90,right+1]],gatebell:[null,[57,front-1],null,[47,back-3],[91,right]],
   towerward:[[58,front-1],[83,right]]
  };
  if((c.key==='frost'||c.key==='glass'))positions[scene]=c.foes.length===1?[[72,right]]:[[60,front-1],[82,right]];
  if(c.key==='hunt')positions[scene]=[[72,four?right:right+1]];
  if(scene==='hounds')stand('horse',86,59);
  for(const f of c.foes){
   const el=document.getElementById('unit-'+f.uid);
   const pos=el?.classList.contains('pulled-forward')?[61,front]:positions[scene]?.[f.i];
   if(pos)stand(f.uid,...pos,f.hp>0&&!f.hidden&&!f.submerged&&scene!=='eel')
  }
  for(const mark of view.querySelectorAll('.contact'))mark.hidden=true;
  for(const el of actors){
   if(el.hidden||!el.offsetHeight)continue;
   const key='contact-'+el.id;
   let mark=document.getElementById(key);
   if(!mark){mark=document.createElement('i');mark.id=key;mark.className='contact';mark.setAttribute('aria-hidden','true');view.append(mark)}
   mark.hidden=false;
   mark.style.left=el.offsetLeft+(parseFloat(el.style.getPropertyValue('--edge-shift'))||0)+'px';
   mark.style.top=(el.offsetTop+el.offsetHeight-1)+'px';
   mark.style.width=Math.min(el.offsetWidth*.93,el.offsetHeight*1.16)+'px';
   mark.style.height=Math.max(5,el.offsetHeight*.105)+'px';
  }
 }
 return {place}
})();

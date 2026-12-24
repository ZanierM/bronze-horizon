// Painted scenery stays at its natural ratio. All moving pieces share the field coordinate system.
const WindArt=(()=>{
 const paint=RoadProps.paint;
 const S=PropArt.sprite;
 function provisions(family){
  prop('winter-stores',34,84,18,'',780).append(S(family?'stores-boots':'stores-sacks'))
 }
 function kite(sun=false,blue=false){
  return paint(48,84,({r,disk})=>{
   const cloth=blue?'#137690':'#c13932',light=blue?'#63d4cf':'#ff8151',ink='#391e2a';
   for(let y=0;y<52;y++){
    const w=Math.round(22*Math.min(y/18,(51-y)/33));
    r(24-w,y,2*w+1,1,ink);
    if(w>1){r(25-w,y,w-1,1,light);r(25,y,w-1,1,cloth)}
    if(w>3){r(26-w,y,1,1,'#ffea9d');r(22+w,y,1,1,'#faaf39')}
   }
   r(3,18,43,1,ink);r(24,1,1,51,'#6a391f');
   disk(24,20,9,ink);disk(24,20,8,'#ffc54c');disk(24,20,6,'#164461');
   if(sun){disk(24,20,4,'#ffec9c');r(24,15,1,11,ink)}
   else for(let i=0;i<5;i++)r(20+i,20-i,9-i*2,1,'#fff6c2');
   for(let i=0;i<31;i++){
    const x=24+Math.round(Math.sin(i*.17)*4);r(x,52+i,1,1,ink);
    if(i%10===3){r(x-3,51+i,7,3,cloth);r(x,52+i,2,1,'#ffda75')}
   }
  })
 }
 function fly(x,y,w,pattern,blue=false){
  const el=prop('wind-kite',x,y,w,'',180);el.append(kite(pattern,blue));el.style.animationDelay=-x%5+'s';
  return el
 }
 function post(x,pattern){
  const el=prop('wind-post',x,84,5,'',720);
  el.append(S('post'));
  if(pattern){const tag=kite(true);tag.className='sling-tag';el.append(tag)}
  return el
 }
 function reel(x){
  const el=prop('wind-reel',x,84,8,'',755);
  el.append(S('reel'),S('reel-wheel','brass-wheel'),S('reel-tooth','brake-tooth'));return el
 }
 function cart(x){return prop('wind-cart',x,84,16,'<img alt="Provision cart" src="'+art.wagon+'">',722)}
 function field(a,g){
  if(a==='gYard'){
   fly(44,43,6,g.pattern);prop('kite-shadow',33,88,7,'',200,2);
   if(g.warning==='huts'||g.done){fly(55,30,4,true,true);fly(62,48,3,true)}
  }
  if(a==='gTor'&&g.warning==='huts')fly(43,44,6,true);
  if(a==='gRidge'){fly(59,34,3,true,true);prop('wind-sleeve',57,80,5.4,'',640).append(S('sock-pole'),S('sock','sock'))}
  if(g.tested)view.classList.add('teeth-down');
  if(g.warning)view.classList.add('after-dust');
  if(a==='gScale'||a==='gTor')prop('dust-front',50,78,100,'',40,45)
 }
 function waves(){
  const f=fieldRef(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  sfx('bell');
  for(let i=0;i<3;i++){
   const ring=prop('wave-bell',f.x,57,5,'',900);
   ring.style.animationDelay=(reduced?0:i*.75)+'s';ring.style.marginLeft=(i-1)*2+'%';
   ring.addEventListener('animationend',()=>ring.remove(),{once:true})
  }
 }
 const fieldRef=()=>globalThis.document.querySelector('#view .walker')?.homePose||{x:50};
 function lock(){
  view.classList.remove('teeth-down');waves();
  const area=view.dataset.area;
  setTimeout(()=>{if(view.dataset.area===area){view.classList.add('teeth-down');sfx('switch')}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1500)
 }
 function signal(tower){
  if(tower)waves();
  else{const el=fly(69,40,6,true);sfx('wind');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{translate:'0 160%'},{translate:'0 0'}],{duration:1200})}
 }
 return {provisions,kite,field,post,reel,cart,lock,signal}
})();

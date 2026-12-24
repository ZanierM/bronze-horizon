// Painted scenery stays at its natural ratio. All moving pieces share the field coordinate system.
const WindArt=(()=>{
 const paint=RoadProps.paint;
 function provisions(family){
  const shelf=prop('winter-stores',34,84,18,'',780);
  shelf.append(paint(132,42,({r,box,brass})=>{
   const ink='#231529',snow='#f7f6dc';
   box(6,31,6,11);box(118,31,6,11);box(0,28,132,6);
   for(let i=0;i<6;i++){
    const x=3+21*i;
    if(family){
     r(x,35,17,2,'#477090');r(x+4,37,11,1,'#80babc');
     for(const j of [0,9]){
      const b=x+j,y=12+i%3;
      box(b,y,7,28-y,['#a9502f','#416778','#784030'][i%3],'#efa75f','#482739');
      box(b-1,y,9,4,snow,snow,'#aa91a0');box(b,23,10,6,'#783f2d','#cb7543');
      r(b+3,18,3,1,'#e6b761');r(b+3,20,3,1,'#e6b761')
     }
    }else{
     const y=3+i%2*3;
     box(x+6,y,8,6,'#ce9049','#ffdb8c');brass(x+5,y+4,10,3);
     box(x+3,y+7,14,15,'#e0a45c','#ffe9a2','#a5623b');
     box(x+1,y+10,18,19-y,'#dea361','#ffe1a0','#965533');
     r(x+8,y+12,3,6,'#904837');r(x+6,y+12,7,2,'#904837');
     box(x+4,22,12,7,'#3f8493','#9ad8dc','#1a415d');box(x+2,20,16,5,snow,'#fff8d6','#78aabe');r(x+4,22,12,1,'#53364b')
    }
   }
  }))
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
  el.append(paint(32,68,({r,box,brass})=>{
   box(11,1,10,65);brass(8,4,16,8);brass(6,56,20,10);
   for(let j=0;j<11;j++){r(10+j,21+j,3,2,'#3a1822');r(20-j,21+j,3,2,'#f6c36e')}
   for(const y of [14,38,43])brass(7,y,18,5)
  }));
  if(pattern){const tag=kite(true);tag.className='sling-tag';el.append(tag)}
  return el
 }
 function reel(x){
  const el=prop('wind-reel',x,84,8,'',755);
  el.append(paint(56,56,({box,brass,r})=>{
   box(2,45,52,10);for(const u of [6,42]){box(u,23,8,28);brass(u-2,44,12,9)}
   r(10,48,36,2,'#217181');brass(22,42,12,11)
  }));
  const wheel=paint(52,52,({disk,r})=>{
   for(const [rad,c] of [[25,'#341e25'],[24,'#bc6126'],[22,'#ffe795'],[21,'#8a401c'],[18,'#271926'],[16,'#217185']])disk(26,26,rad,c);
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    for(let j=5;j<18;j++)r(24+j*Math.cos(a),24+j*Math.sin(a),4,4,'#daa047');
    disk(Math.round(26+20*Math.cos(a)),Math.round(26+20*Math.sin(a)),1,'#ffdc77')
   }
   disk(26,26,7,'#412436');disk(26,26,5,'#f1b245');disk(25,25,2,'#ffeda9')
  });
  wheel.className='brass-wheel';el.append(wheel);
  const tooth=document.createElement('i');tooth.className='brake-tooth';el.append(tooth);return el
 }
 function cart(x){return prop('wind-cart',x,84,16,'<img alt="Provision cart" src="'+art.wagon+'">',722)}
 function field(a,g){
  if(a==='gYard'){
   fly(44,43,6,g.pattern);prop('kite-shadow',33,88,7,'',200,2);
   if(g.warning==='huts'||g.done){fly(55,30,4,true,true);fly(62,48,3,true)}
  }
  if(a==='gTor'&&g.warning==='huts')fly(43,44,6,true);
  if(a==='gRidge'){fly(59,34,3,true,true);prop('wind-sleeve',37,48,12,'',130,6)}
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

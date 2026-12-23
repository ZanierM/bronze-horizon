// Small pixel sprites. Coordinates are local to each prop, with light from the upper left.
const RoadProps=(()=>{
 const ink='#211525',deep='#382135',oak='#67362b',wood='#a65532',light='#df8c49',
 bronze='#a95825',gold='#eea746',shine='#ffdf86',cream='#fffac7',
 teal='#154454',blue='#21677a',aqua='#51afae',ice='#b3d8f2',snow='#f7ffff';
 function paint(w,h,draw,scale=1){
  const el=document.createElement('canvas');el.width=w*scale;el.height=h*scale;
  el.setAttribute('aria-hidden','true');
  const ctx=el.getContext('2d');ctx.scale(scale,scale);
  function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function box(x,y,w,h,base=wood,hi=light,lo=oak){
   r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,lo);r(x+1,y+1,w-3,h-3,base);
   if(w>12&&h>=6&&base===wood){
    for(let i=2;i<w-6;i+=8){r(x+i,y+2+(i%3),4,1,oak);r(x+i+2,y+2,2,1,light)}
   }
   if(h>14&&w>=6&&base===wood){
    for(let i=3;i<h-5;i+=7){r(x+2+i%2,y+i,1,4,oak);r(x+3,y+i,1,2,light)}
   }
   r(x+1,y+1,w-3,1,hi);r(x+1,y+1,1,h-3,hi)
  }
  const brass=(x,y,w,h)=>box(x,y,w,h,gold,shine,bronze);
  function disk(x,y,rad,c){
   for(let i=-rad;i<=rad;i++){
    const a=Math.round(Math.sqrt(rad*rad-i*i));r(x-a,y+i,2*a+1,1,c)
   }
  }
  function mark(x,y,moon){
   disk(x,y,8,ink);disk(x,y,7,bronze);disk(x,y,6,gold);disk(x,y,5,teal);
   disk(x,y,moon?4:2,shine);
   if(moon)disk(x+2,y-1,3,teal);
   else for(const i of [-1,0,1])for(const j of [-1,0,1])r(x+i*(j?3:4),y+j*(i?3:4),1,1,cream)
  }
  function lamp(x,y){
   brass(x-2,y-3,5,5);box(x-5,y,11,13,gold,shine,bronze);
   for(const rad of [11,9,7])disk(x,y+6,rad,"#ff9b291f");
   r(x-3,y+3,7,7,'#ff8b21');r(x-2,y+3,5,6,shine);r(x-1,y+4,3,4,cream);
   r(x-5,y+2,11,1,oak);r(x-5,y+10,11,1,oak);brass(x-3,y+12,7,4)
  }
  draw({r,box,brass,disk,mark,lamp,fine:(x,y,w,h,col)=>{
   ctx.fillStyle=col;ctx.fillRect(x/scale,y/scale,w/scale,h/scale)
  }});return el
 }
 function deck(){return paint(361,38,({r,box,brass})=>{
  for(let x=8;x<352;x++){
   const u=((x-8)%43)/43,y=6+28*u*(1-u);
   r(x,y,1,3,ink);r(x,y+1,1,1,x%3?bronze:shine)
  }
  for(let x=8;x<=352;x+=43){
   box(x-2,3,6,20);brass(x-3,1,8,6);r(x-2,0,5,2,snow);
   brass(x-3,16,8,5);

  }
  box(0,20,361,10,oak,wood,deep);
  for(let x=1;x<355;x+=9){
   r(x,21,8,3,x%2?light:wood);r(x,24,8,2,x%2?wood:oak);
   r(x+1,21,5,1,shine);r(x+3,25,1,1,deep);
   if(x%5<3){r(x,20,8,2,ice);r(x+1,20,6,1,snow)}
  }
  for(let x=8;x<=352;x+=43){brass(x-3,21,8,10);r(x,24,2,3,oak);r(x,24,1,1,cream)}
 })}
 function ladder(moon){return paint(38,83,({r,box,brass,mark})=>{
  for(let y=21;y<79;y+=7){box(10,y,18,5);r(14,y+1,7,1,shine)}
  for(const x of [8,25]){
   box(x,16,5,66);for(const y of [16,35,56,76])brass(x-1,y,7,5)
  }
  box(16,7,6,15);mark(19,8,moon)
 })}
 function house(){return paint(62,52,({r,box,brass,mark,lamp})=>{
  box(6,17,50,35,oak,wood,deep);
  for(let y=21;y<48;y+=5){r(8,y,46,1,ink);r(8,y+1,44,1,wood)}
  for(const x of [8,48]){box(x,18,6,34);brass(x-1,45,8,6)}
  box(19,21,24,31,teal,aqua,deep);box(22,24,18,27,oak,bronze,deep);
  for(let x=25;x<39;x+=4)r(x,27,1,22,wood);
  for(let x=25;x<38;x+=5)r(x,27,4,7,shine);
  r(24,30,14,1,oak);brass(34,39,5,5);brass(17,49,28,4);
  for(let i=0;i<16;i++){
   const x=28-i*2;
   r(x,i+2,62-x*2,4,ink);r(x+1,i+2,60-x*2,2,blue);r(x+1,i+1,60-x*2,1,teal);r(x+2,i,58-x*2,1,blue);for(const a of [x,60-x]){r(a,i+1,3,2,ice);r(a,i,3,1,snow)}
  }
  for(let row=0;row<4;row++){
   const y=4+row*4;
   for(let x=28-row*8;x<34+row*8;x+=6){
    r(x,y,5,1,aqua);r(x,y+1,6,1,teal);r(x+4,y-2,1,2,teal)
   }
  }
  box(1,17,60,5,teal,aqua,deep);r(3,19,56,1,gold);
  for(const x of [4,13,43,52])r(x,16,5,2,snow);
  brass(26,10,10,9);r(29,12,4,5,teal);r(30,13,2,3,shine);lamp(12,25);lamp(50,25)
 })}
 function room(lit){return paint(174,88,({r,box,brass,disk,mark,lamp})=>{
  box(0,0,174,88,oak,light,deep);
  for(let y=3;y<85;y+=8){
   box(3,y,168,9,oak,wood,deep);
   for(let j=0;j<14;j++)r(5+(j*37+y*3)%151,y+3+j%3,3+j%7,1,j%2?wood:deep)
  }
  for(const x of [5,82,159]){
   box(x,3,10,81,teal,aqua,deep);
   for(const y of [6,68])brass(x-1,y,12,9)
  }
  for(const y of [3,76]){box(2,y,170,9);r(4,y+3,166,1,gold)}
  for(const x of [49,125]){
   const on=lit>(x===49?0:1);
   box(x-23,14,47,60,teal,aqua,deep);
   brass(x-20,17,41,53);
   box(x-18,19,37,49,blue,aqua,teal);
   for(let j=-14;j<=14;j+=7){
    box(x+j-3,26,8,37,on?gold:oak,on?cream:light,on?bronze:deep);
    if(on)r(x+j-1,29,3,30,cream)
   }
   for(const y of [28,55]){
    box(x-17,y,35,6,teal,aqua,deep);
    for(const dx of [-14,13])r(x+dx,y+2,2,2,shine)
   }
   if(on)mark(x,44,x>49);
   else {disk(x,44,7,ink);disk(x,44,6,bronze);disk(x,44,5,gold);disk(x,44,4,teal);r(x-1,41,3,6,shine)}
   brass(x-24,68,49,6);
   for(const dx of [-17,17])disk(x+dx,70,1,oak)
  }
  for(const x of [16,87,157]){r(x,11,1,21,ink);for(let y=12;y<32;y+=4)r(x,y,1,2,gold);lamp(x,33)}
 })}
 function support(){return paint(48,44,({r,box,brass})=>{
  for(let i=0;i<19;i++)for(const x of [i,43-i]){
   r(x,i,5,4,deep);r(x+1,i,3,3,wood);r(x+1,i,2,1,light)
  }
  box(19,0,10,43,oak,wood,deep);box(21,5,6,29,teal,aqua,deep);
  for(const y of [0,17,36]){brass(17,y,14,6);r(23,y+2,2,2,oak)}
  box(15,40,18,4)
 })}
 function jib(){return paint(44,80,({r,box,brass,disk})=>{
  box(1,3,8,77);for(let i=0;i<24;i++){r(6+i,31-i,4,5,deep);r(6+i,31-i,3,2,wood)}
  for(const y of [25,62,73])brass(0,y,10,7);
  box(0,3,44,8);r(2,3,39,1,ice);
  for(const [size,c] of [[7,ink],[6,gold],[5,bronze],[4,teal],[2,shine]])disk(37,8,size,c)
 })}
 function lift(){return paint(38,80,({r,box,brass,disk})=>{
  for(let y=1;y<72;y+=7){
   box(16,y,6,8,bronze,gold,oak);r(18,y+2,2,4,ink);r(18,y+5,2,5,shine)
  }
  for(let i=0;i<15;i++)for(const d of [-1,1])r(18+d*i,54+i,2,3,deep);
  box(0,68,38,10);for(const x of [2,28])brass(x,68,8,10);
  for(const [size,c] of [[7,ink],[6,gold],[5,bronze],[4,teal],[2,shine]])disk(19,53,size,c)
 })}
 function jar(){return paint(38,31,({r,box,brass})=>{
  box(0,24,38,6);brass(5,24,6,6);brass(27,24,6,6);
  box(14,3,10,9);brass(12,6,14,5);
  for(let y=0;y<14;y++){
   const x=9+Math.max(0,3-y,y-10);
   r(x,10+y,38-2*x,1,ink);
   if(y===13)break;
   r(x+1,10+y,36-2*x,1,'#103738');r(x+2,10+y,32-2*x,1,'#197557');
   r(x+3,10+y,6,1,'#52c987')
  }
  r(14,12,2,3,cream);r(13,19,2,2,aqua);brass(9,15,20,5);
  r(17,16,4,3,'#71354a');r(18,16,2,2,'#f2abff')
 })}
 function boat(){return paint(86,23,({r,box,brass,disk})=>{
  for(let i=0;i<86;i++){
   const d=Math.min(i,85-i),y=Math.min(6,Math.floor(d/3));
   const b=Math.min(20,4+d);
   r(i,y,1,b-y,ink);r(i,y+1,1,2,gold);r(i,y+1,1,1,shine);
   for(let j=y+4;j<b-1;j++)r(i,j,1,1,[deep,wood,oak,oak][j%4]);
   if(d>12)r(i,10,1,3,teal);
   if(d>14&&i%12<6)r(i,11,1,1,aqua)
  }
  for(const x of [14,38,65]){brass(x,6,5,13);r(x+2,10,1,4,oak)}
  for(const x of [4,81]){disk(x,4,4,ink);disk(x,4,3,gold);disk(x,4,1,oak)}
  for(let x=0;x<78;x+=8)r(x,19+x%3,7,1,x%3?ice:aqua)
 })}
 function oar(){return paint(7,40,({box,brass})=>{
  box(2,0,4,33);box(0,27,7,13);brass(1,24,6,5)
 })}
 function mount(el,sprite){el.replaceChildren(sprite);return el}
 return {paint,mount,support,jib,deck,ladder,house,room,lift,jar,boat,oar}
})();

// Local coordinates for the workshop sprites. Share the bronze, timber and lamp brushes with the Long Span.
const HearthArt=(()=>{
 const dark='#241526',shade='#482539',oak='#743a2c',wood='#ab5835',rust='#b75325',gold='#efa747',sun='#ffe19a',milk='#fffbdf',
 navy='#12334c',blue='#20567d',sea='#318ba2',foam='#a9f5e1',red='#b33339',rose='#fe7050',green='#39805a',leaf='#95c757',ice='#b7dcf6';
 const paint=RoadProps.paint;
 function scene(a,n,sky){
  const built=n>0,alt=n===2;
  return paint(76,70,({r,box,brass,disk,lamp,fine})=>{
   for(let j=0;j<4;j++)r(4+j*4,65+j,68-j*8,1,'#22132580');
   function studs(x,y,w){
    for(let i=x;i<x+w;i+=6){r(i,y,2,2,shade);r(i,y,1,1,sun)}
   }
   function post(x,y){
    box(x,y,7,66-y);brass(x-1,y,9,6);brass(x-1,59,9,7);
    for(let k=y+8;k<57;k+=8){r(x+3,k,1,4,oak);fine(x*2+5,k*2,1,9,'#f3944f')}
    for(const v of [y,59]){fine(x*2+1,v*2+3,11,1,milk);fine(x*2+3,v*2+6,6,2,rust);fine(x*2+5,v*2+5,2,1,sun)}
   }
   function basin(x,w){
    box(x,49,w,16,oak,wood,shade);box(x-1,47,w+2,6);r(x+2,49,w-4,2,built?sea:shade);
    for(let k=x+3;k<x+w-3;k+=8){r(k,54,1,9,shade);r(k+1,54,1,9,wood);r(k+3,55,1,4,shade)}
    studs(x+5,51,w-8);r(x+1,62,w-2,1,wood);
    for(const k of [x+3,x+w-7])brass(k,51,5,13)
   }
   if(a==='village'){
    post(15,26);box(11,40,15,26,blue,sea,navy);brass(10,37,17,7);
    basin(27,43);
    if(built){
     box(14,20,11,21,sea,foam,navy);brass(12,19,15,6);brass(19,27,alt?39:21,7);
     brass(alt?51:33,30,8,7);box(3,16,22,5);brass(1,15,9,7);
     for(const [size,c] of [[9,dark],[8,rust],[7,gold],[6,navy],[4,sea],[2,sun]])disk(19,29,size,c);
     box(13,44,11,19,sea,foam,navy);brass(10,61,17,5);
     for(let k=0;k<3;k++){r(16,47+k*5,5,2,navy);r(16,47+k*5,4,1,sun)}
     r(19,21,1,6,foam);r(14,26,2,2,milk);r(21,31,2,2,blue);
     studs(23,29,alt?32:13);
     for(let z=0;z<16;z++){
      const u=Math.round(38+Math.cos(z*Math.PI/8)*14),v=Math.round(58+Math.sin(z*Math.PI/8)*14);
      fine(u,v,2,2,oak);fine(u,v,1,1,milk)
     }
     fine(38,57,8,2,sun);fine(37,51,2,8,milk);fine(47,56,alt?64:28,1,milk);
     for(let k=33;k<65;k+=8){fine(k*2,111,1,11,'#cc7142');fine(k*2+2,114,2,4,shade);fine(k*2,106,2,2,gold)}
     for(let x=30;x<=64;x+=6)r(x,48,4,1,foam);
     r(alt?54:36,37,2,12,sea)
    }else{box(6,45,7,20);brass(4,44,12,8)}
   }else if(a==='saltVillage'){
    post(11,22);post(58,22);
    box(5,43,66,8);box(12,51,51,11,navy,sea,navy);brass(32,53,11,6);
    if(built){
     for(let i=0;i<12;i++){
      const x=12-i;r(x,10+i,76-2*x,1,dark);
      for(let j=x+2;j<74-x;j++)r(j,10+i,1,1,Math.floor((j+i/3)/10)%2?blue:sea)
     }
     for(let y=11;y<21;y+=3)r(14,y,48,1,'#92e7ef40');
     for(let x=12;x<69;x+=10)r(x,14,1,6,foam);
     for(let j=0;j<7;j++){
      const u=6+j*20;
      box(3+j*10,20,11,7,j%2?blue:sea,foam,navy);r(5+j*10,25,7,1,gold);
      fine(u+4,43,2,6,navy);fine(u+14,43,2,6,navy);fine(u+9,45,3,3,milk);
      for(let v=0;v<16;v++)fine(u+9+Math.floor((16-v)*.4),24+v,2,1,'#9edacb80')
     }
     for(const x of [19,26,51]){
      r(x,27,1,9,oak);r(x-2,30,5,5,green);r(x-1,31,2,5,leaf);r(x-2,35,3,3,'#bd7cd9')
     }
     for(const x of [32,40]){box(x,36,7,8,alt?blue:green,foam,navy);r(x+2,34,3,3,gold)}
     if(alt)basin(44,28);else for(let y=55;y<66;y+=5)box(3,y,19,6,milk,sun,ice)
     studs(9,46,60);r(24,55,7,1,foam);r(44,55,7,1,foam);
    }else{box(8,19,60,5);box(21,37,25,7,navy,sea,navy)}
   }else if(a==='dGallery'){
    post(15,15);post(53,15);
    box(11,55,53,12,oak,wood,shade);brass(10,53,56,6);
    box(22,13,32,43,blue,sea,navy);
    for(let i=0;i<7;i++)r(26,19+i*5,i%2?4:7,1,sun);
    box(34,17,13,36,navy,foam,dark);
    if(built){
     const level=tide()==='low'?43:25;
     r(36,level,9,51-level,sea);r(37,level+1,2,49-level,foam);
     brass(32,level-2,17,6);r(39,12,2,level-14,gold);
     studs(14,55,50);r(22,61,31,1,gold);r(26,63,18,1,shade);
     for(const [size,c] of [[10,dark],[9,gold],[8,rust],[6,navy],[3,sun]])disk(40,12,size,c);
     for(let i=0;i<5;i++)r(39+i,8+i,2,2,milk);
     for(let j=0;j<12;j++){
      const t=j*Math.PI/6;
      fine(Math.round(80+14*Math.cos(t)),Math.round(24+14*Math.sin(t)),2,2,sun)
     }
     for(let j=0;j<4;j++){fine(52,38+j*20,11,1,milk);fine(89,38+j*16,1,8,ice)}
     if(alt){r(59,10,2,22,oak);for(let j=0;j<10;j++)r(61,11+j,12-j,1,j<2?rose:red)}
     else for(let j=0;j<4;j++)r(6+j*3,47-j*3,5,3,milk)
    }
   }else if(a==='cRow'){
    post(9,13);post(60,13);box(4,10,68,8,oak,wood,shade);brass(28,9,20,9);
    studs(7,13,21);studs(50,13,18);
    for(const x of [19,38,57]){
     const y=x===38?36:28;
     r(x,17,2,y-17,dark);for(let i=18;i<y;i+=4)r(x,i,1,2,gold);
     if(built){
      if(sky.evening)for(let j=16;j>=8;j-=2)disk(x,y+5,j,alt?'#63ffe51a':'#ffac331a');
      lamp(x,y);if(alt){r(x-3,y+3,7,7,sea);r(x-2,y+3,5,6,foam);r(x-1,y+4,3,4,milk)}
     }else brass(x-3,y,7,5)
    }
    for(let j=0;j<10;j++){
     fine(12+j*12,19,9,2,gold);fine(15+j*12,17,5,2,wood)
    }
    for(let j=0;j<6;j++){fine(72+j,18+j,7,1,sun);fine(77-j,24+j,6,1,shade)}
    box(6,57,64,7);for(const x of [24,43]){box(x,51,10,7,red,rose,oak);r(x,51,10,1,sun)}
   }else{
    post(35,7);box(12,54,52,12,blue,sea,navy);
    for(const x of [14,55])brass(x,54,7,12);
    r(12,52,51,3,ice);r(15,51,43,2,milk);
    studs(22,56,32);r(25,63,26,1,sea);r(29,60,18,1,gold);
    if(!built){brass(27,21,23,8);box(18,47,29,6)}
    else{brass(31,39,15,6);r(37,46,3,6,gold)}
   }
   if(!built){
    box(22,56,27,11,wood,gold,oak);brass(32,58,7,7);
    for(let j=0;j<14;j++)r(24+j,56-j,3,2,oak);
    box(32,41,12,7,blue,ice,navy)
   }
  },2)
 }
 function rotor(n){return paint(50,50,({r,disk})=>{
  for(let i=0;i<4;i++)for(let k=3;k<24;k++){
   const pos=(u,v,c)=>r([u,-v,-u,v][i]+25,[v,u,-v,-u][i]+25,1,1,c);
   for(let j=-1;j<Math.min(9,k/2);j++)pos(k,j,j===-1||k===23?dark:j===0||k===21?gold:j===1?milk:n===1?sea:red)
  }
  for(const [size,c] of [[6,dark],[5,rust],[4,gold],[3,navy],[1,sun]])disk(25,25,size,c)
 })}
 function animate(el,a,n,sky){
  if(a==='fPost'){
   const wheel=rotor(n);wheel.className='sail-wheel';el.append(wheel)
  }
  const layer=document.createElement('i');layer.className='work-motion';
  if(a==='village')layer.style.left=n===1?'47%':'71%';
  if(a==='dGallery')layer.style.top=tide()==='low'?'58%':'32%';
  if(a==='cRow')layer.style.color=n===1?'#ffda62':'#6effef';
  el.append(layer)
 }
 function street(a,n,sky,all){
  const points={village:[53,24,32],saltVillage:[52,43,18],dGallery:[72,32,21],cRow:[76,34,30],fPost:[53.2,41,63.2]};
  const [x,y,w]=points[a];
  const line=prop('work-line',x,y,w,'',120);
  line.dataset.town=a;
  const colours={village:[red,gold],saltVillage:[blue,foam],dGallery:[sea,gold],cRow:[red,navy],fPost:[blue,ice]}[a];
  if(a==='fPost'){
   line.style.transform='translate(-50%,-11%)';
   line.append(paint(450,62,({r,brass,disk})=>{
    const sag=x=>5+Math.round(25*Math.sin(x*Math.PI/450));
    for(let x=0;x<450;x++){
     const y=sag(x);
     r(x,y,1,3,dark);r(x,y,1,1,x%4?gold:rust);
     if(x%11<6)r(x,y-1,1,1,ice)
    }
    for(const x of [6,443]){
     disk(x,5,5,dark);disk(x,5,4,gold);disk(x,5,2,oak)
    }
    for(let i=0;i<9;i++){
     const x=25+50*i,y=sag(x),color=all&&i%2===0?[red,sea,gold,green,blue][i/2]:n===1?blue:red;
     for(let j=0;j<23;j++){
      const w=11-Math.floor(j/2);
      r(x-w,y+j,2*w+1,1,dark);
      if(w>0)r(x-w+1,y+j,2*w-1,1,j<3?gold:color);
      if(w>2){r(x-w+2,y+j,1,1,sun);r(x+w-2,y+j,1,1,shade)}
     }
     r(x-4,y+8,9,1,ice);r(x,y+4,1,10,milk);
     for(let k=-2;k<=2;k++){r(x+k,y+8+k,1,1,milk);r(x+k,y+8-k,1,1,milk)}
     brass(x-3,y+20,7,5);r(x,y+25,1,3,rust);
    }
   }));
   return
  }
  const lamps=sky.evening||a==='cRow'||a==='dGallery';
  const cord=paint(180,34,({r,brass,lamp,disk})=>{
   function boxStrip(x,y,w,h){r(x-1,y,w+2,h+1,navy);r(x,y,w,h,ice);r(x,y,w-1,h-2,milk)}
   const sag=i=>3+Math.round(12*Math.sin(i*Math.PI/180));
   for(let i=0;i<180;i++){r(i,sag(i),1,2,dark);r(i,sag(i),1,1,wood)}
   for(const i of [0,173])brass(i,0,7,8);
   for(let i=0;i<9;i++){
    const u=10+i*20,v=sag(u);
    if(all&&i%2===0){
     for(let j=0;j<12;j++){const h=6-Math.floor(j/2);r(u-h,v+j,2*h+1,1,dark);r(u-h+1,v+j,2*h-1,1,[red,sea,gold,green,blue][i/2])}
     disk(u,v+4,1,milk)
    }else if(a==='saltVillage'&&i%2===1){
     brass(u-2,v-2,5,5);
     if(n===1){
      for(const dx of [-5,1]){boxStrip(u+dx,v+2,4,14-(i%3));r(u+dx,v+6,4,1,blue)}
     }else{
      for(let j=0;j<5;j++){r(u-5+j*2,v+3,2,8+j%3,green);r(u-5+j*2,v+6,1,5,leaf);r(u-5+j*2,v+10+j%3,2,3,'#c097e8')}
     }
    }else if(a==='dGallery'&&i%2===0){
     const high=tide()==='high';
     r(u-4,v,9,14,dark);r(u-3,v+1,7,12,navy);r(u-2,high?v+3:v+9,5,high?9:3,sea);
     r(u-1,high?v+3:v+9,2,high?9:3,foam);brass(u-5,v+11,11,5)
    }else if(lamps&&i%2===1){
     lamp(u,v+3);if(n===2){r(u-3,v+6,7,7,sea);r(u-1,v+7,3,5,foam)}
    }else{
     const col=colours[(i+n)%2];
     for(let j=0;j<13;j++){const h=6-Math.floor(j/2);r(u-h,v+j,2*h+1,1,dark);if(h)r(u-h+1,v+j,2*h-1,1,j===1?sun:col)}
     disk(u,v+5,1,milk);r(u-3,v+2,1,4,sun);r(u+3,v+2,1,4,shade)
    }
   }
  });
  line.append(cord)
 }
 function badge(el){
  const pin=paint(20,16,({disk,r})=>{
   for(const x of [6,13]){
    disk(x,8,6,dark);disk(x,8,5,rust);disk(x,8,4,gold);disk(x,8,3,navy);
    r(x-2,4,4,1,milk)
   }
   r(8,7,4,2,sun)
  });
  pin.className='pair-pin';el.append(pin)
 }
 function tool(a){
  const node=paint(27,27,({box,brass,disk,lamp,r})=>{
   if(a==='cRow')lamp(14,8);
   else if(a==='dGallery'){
    for(let j=0;j<3;j++){disk(10+j*3,11+j*3,7,oak);disk(10+j*3,11+j*3,6,gold);disk(10+j*3,11+j*3,4,shade)}
   }else if(a==='saltVillage'){
    box(8,10,12,12,green,foam,navy);brass(10,6,8,6);r(12,4,4,3,wood);r(9,15,10,3,milk);r(12,13,4,7,red)
   }else{box(11,6,5,19);box(3,3,21,10,blue,ice,navy);brass(9,2,8,12)}
  });
  node.className='work-tool';return node
 }
 return {scene,animate,street,badge,tool}
})();

// Small gestures while the party waits, and the wind, water and birds around them.
// The gesture frames in assets/idle.webp are cut from the heroes' painted sprites by tools/art/build-idle.py.
// They share the walk sheets' 112 px anchor, with the feet at row 104.
const TravelLife=(()=>{
 const T=112;
 let idle;
 function actor(el,mara,cold){
  if(!idle){idle=new Image();idle.src='assets/idle.webp'}
  const sheet=new Image(),frame=document.createElement('canvas');
  sheet.src=art[el.dataset.travelSheet];
  frame.width=frame.height=T;frame.setAttribute('aria-hidden','true');
  const ctx=frame.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  // Idle columns: 0 body without its near arm, 1 raised arm and what it holds, 2 seated body, 3 seated head.
  const part=(col,y=0)=>ctx.drawImage(idle,col*T,mara?T:0,T,T,0,y,T,T);
  let since,last;
  function clear(){
   frame.remove();el.classList.remove('travel-idle');since=last=null
  }
  function tick(f,t){
   if(mode!=='field'||el.walking||f.hero.walking||!sheet.naturalWidth||!idle.naturalWidth||!el.homePose)return clearIfActive();
   since??=t;
   const age=t-since;
   if(age<.45)return;
   const near=!!(f.speaker||f.spot),cycle=age%(mara?13:15);
   const u=cycle-(mara?4:2),working=!near&&u>=0&&u<3.6;
   const restAge=cycle-(mara?9.6:7.5);
   const resting=!near&&restAge>0&&restAge<4.4;
   const bend=resting?Math.min(3,1+Math.floor(Math.min(restAge,4.4-restAge)*10)):0,seated=bend===3;
   const row=working||resting?1:el.homePose.heading;
   if(row!==1){if(frame.parentNode){frame.remove();el.classList.remove('travel-idle');last=null}return}
   const lift=working?Math.max(0,3-Math.floor(Math.min(u,3.6-u)*10)):0;
   const blink=(age+(mara?1.1:0))%3.8<.16;
   const nod=near&&cycle%5<.52?2:working?1:seated&&restAge%1.6<.8?1:0;
   const puff=cold&&!state.clearSky?Math.floor(((age+(mara?1:0))%3)*7):20;
   const key=[bend,blink,nod,working,lift,Math.min(10,puff)].join('/');
   if(last===key)return;
   last=key;
   if(!frame.parentNode){el.append(frame);el.classList.add('travel-idle')}
   ctx.clearRect(0,0,T,T);
   // How far the head sits below its place on the walk sheet.
   let drop=nod;
   if(seated){drop+=mara?12:14;part(2);part(3,nod)}
   else if(bend){
    // Two quick frames on the way down and up.
    drop=bend*5;ctx.drawImage(sheet,224,157,T,67,0,45+drop,T,67-drop);ctx.drawImage(sheet,224,T,T,46,0,drop,T,46)
   }else{
    if(working)part(0);else ctx.drawImage(sheet,224,157,T,67,0,45,T,67);
    ctx.drawImage(sheet,224,T,T,46,0,nod,T,46);
    if(working)part(1,lift*2)
   }
   if(blink){
    const x=64,y=(mara?33:35)+drop;
    r(x,y,4,4,'#ffbc7c');r(x-1,y+2,5,1,'#2a1421')
   }
   if(puff<10){
    const x=72+puff*3,y=41+drop-Math.floor(puff*.8);
    ctx.globalAlpha=(10-puff)*.067;
    r(x,y,3+puff,2,'#efffff');r(x+3,y-2,3+puff,3,'#e1f3ff');ctx.globalAlpha=1
   }
  }
  function clearIfActive(){if(since!=null)clear()}
  return {tick,clear}
 }
 function mount(f){
  const cold=PEAKS.includes(f.area)&&!['fBelow','fRopes'].includes(f.area);
  const cast=[actor(f.hero,false,cold)];
  if(f.followers[0]?.dataset.travelSheet==='maraSteps')cast.push(actor(f.followers[0],true,cold));
  return {tick:t=>cast.forEach(a=>a.tick(f,t)),clear:()=>cast.forEach(a=>a.clear())}
 }
 // A small bird flying right, wings up, level and down: o light, s shade, x wing tip, b beak.
 const BIRD=[
  ['x         x',' xs     sx ','  sos sos  ','   ooooob  ','    sss    '],
  ['           ','           ','xxsooooosxx','  ssooossb ','     s     '],
  ['           ','    ooob   ','  ssooooss ',' xs  s  sx ','x         x']];
 // Wind passes through a scene in waves. Water bands follow the shore of each painting.
 function weather(a,{effects,rect,X,Y,W,H,noise,indoors,evening,rain,coast}){
  const band={pond:[16,82,94],riverside:[2,98,95],saltHarbour:[0,100,98],
   saltVillage:[43,100,97],saltFlats:[36,56,49],dChannel:[1,48,55],
   dPipes:[4,94,tideLevel()],dVaults:[4,94,95],dEngine:[8,96,71]}[a];
  function tideLevel(){return a==='dPipes'&&tide()==='high'?66:79}
  if(band)effects.push(t=>{
   const [left,right,base]=band;
   for(let i=0;i<10;i++){
    const u=(t*.39+noise(i+2))%1;
    const x=X(left+(right-left)*noise(i+25)),y=Y(base-2+noise(i)*3)+Math.floor(u*3);
    const w=Math.round(12*Math.sin(u*Math.PI));
    if(w<2)continue;
    const light=evening?'#ffe29aaa':indoors?'#76d7cd99':'#faffffb0';
    rect(x-w,y,2*w,1,light);rect(x-w/2,y+2,w,1,'#15759c86');
    if(u<.6)rect(x+w+2,y-1,3,1,light)
   }
  });
  if(indoors){
   if(a==='cFoundry'||a==='dEngine'||a==='fRopes')effects.push(t=>{
    for(let i=0;i<10;i++){
     const u=(t*.23+noise(i))%1,x=X(28+noise(i+9)*44)+6*Math.sin(t+i);
     rect(x,Y(65-u*39),2,2,u<.36?'#fff4b6b0':'#ffb25162')
    }
   });
   return
  }
  const snow=PEAKS.includes(a),steppe=STEPPE.includes(a);
  if(snow||steppe||a==='grain')effects.push(t=>{
   const wind=t*.078+.023*Math.sin(3*t);
   for(let i=0;i<23;i++){
    const u=(wind+noise(i)*.27+Math.floor(i/8)*.34)%1;
    const x=(snow?1-u:u)*(W+42)-21,y=Y(75+16*noise(i+11))+4*Math.sin(t*4+i);
    if(snow){
     rect(x,y,7+i%9,1,'#ceeaff72');rect(x-2,y-1,4,1,'#fffaffb0')
    }else{
     const dy=Math.round(Math.sin(t*5+i));
     rect(x,y,6,1,'#92521fad');rect(x+3,y+dy,5,2,'#fbc956');rect(x+5,y+dy-1,3,1,'#fff7b7')
    }
   }
  });
  if(!rain&&!evening&&(coast||snow||steppe||a==='sky'||a==='cartroad'||a==='grain')){
   // A leader and two trailing pairs. Each bird alternates flapping and gliding.
   effects.push(t=>{
    const p=t*.032%1;
    const tones=coast||snow?{o:'#fffaf0',s:'#b9c3dc',x:'#40384f',b:'#d9a441'}:{o:'#5d4a5c',s:'#46354a',x:'#2f2236',b:'#d9a441'};
    for(let i=0;i<5;i++){
     const rank=Math.ceil(i/2),x=p*(W+112)-16-rank*22,y=Y(coast?10:14)+6*Math.sin(p*8)+rank*(i%2?8:-8);
     // Two wing beats, then a glide.
     const beat=t*4+i*1.3,shape=BIRD[beat%16<8?[0,1,2,1][Math.floor(beat)%4]:1];
     shape.forEach((line,dy)=>{for(let dx=0;dx<line.length;dx++){
      const c=line[dx]===' '?null:tones[line[dx]];
      if(c)rect(x+dx-5,y+dy-2,1,1,c)
     }})
    }
   })
  }
  if(!coast&&!snow&&!steppe&&!rain&&['village','cartroad','pond','riverside','cRow','cStair'].includes(a)){
   effects.push(t=>{
    for(let i=0;i<12;i++){
     const u=(t*.087+noise(i))%1,x=X(3+89*noise(i+19))+u*35+9*Math.sin(t*2+i),y=Y(15+u*71);
     rect(x,y,4,2,evening?'#e68f46':'#eab34e');rect(x+2,y-1,2,1,'#ffed96');
     rect(x-1,y+Math.round(Math.sin(t*4+i)),2,1,'#96512a')
    }
   })
  }
 }
 return {mount,weather}
})();

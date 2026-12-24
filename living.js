// Field-only animation. All coordinates are fractions of the original scenery,
// independent of the camera, hit testing, navigation and save data.
const LivingWorld=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let frame,active;
 // Time progresses at area crossings. Menus, reloads and retries never advance it.
 function conditions(a){
  if(STEPPE.includes(a))return {evening:a==='gTor',indoors:a==='gScale',rain:false,coast:false};
  if(PEAKS.includes(a))return {evening:a==='fCourt',indoors:a==='fRopes'||a==='fBelow',rain:false,coast:false};
  const step=state.crossings||0,city=CONCORD.includes(a),coast=SALTMERE.includes(a);
  const indoors=['tollhouse','dGallery','dPipes','dVaults','dEngine','cHall','cFoundry'].includes(a);
  const evening=city?curfew():step%6>=3;
  const rain=!indoors&&(coast?[1,2,4]:[2,5]).includes(step%7);
  return {evening,rain,indoors,coast};
 }
 function enter(a){
  if(state.lastRoad&&state.lastRoad!==a)state.crossings=((Number(state.crossings)||0)+1)%42;
  state.lastRoad=a;
 }
 function report(a){
  const {evening,rain,indoors}=conditions(a);
  if(PEAKS.includes(a)&&!indoors)return (evening?'Sunset':'Daylight')+(state.clearSky?' · Clear':' · Light snow');
  const light=evening?'Evening':'Daylight';
  return light+' · '+(indoors?'Sheltered':rain?'Showers':'Fair skies');
 }
 function refresh(){
  if(!active)return;
  const {f,canvas}=active;canvas.remove();view.querySelectorAll('.street-extra').forEach(n=>n.remove());start(f);
 }
 function stop(){cancelAnimationFrame(frame);active?.cast?.clear();active=null}
 function start(f){
  stop();
  const a=f.area,night=CONCORD.includes(a)&&curfew();
  const {evening,rain,indoors,coast}=conditions(a);
  f.sky=report(a);
  const canvas=document.createElement('canvas');
  canvas.className='world-motion';canvas.setAttribute('aria-hidden','true');
  const W=canvas.width=a==='mill'?680:600,H=canvas.height=a==='mill'?363:300;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  view.prepend(canvas);active={f,canvas};
  if(reduced.matches){
   if(a==='village'&&!state.ch3done&&!state.ch3){
    for(const [id,key,x,dir] of [['festival-runner','salt-child-steps',36,1],['festival-friend','pipSteps',42,-1]]){
     const child=walker(id,key,x,60,12);
     child.dataset.scale='.6';child.classList.add('street-extra','resting-child');
     child.setAttribute('aria-hidden','true');place(child,x,60,dir,1,1);
    }
   }
   return;
  }
  const effects=[],people=[];
  const cast=active.cast=TravelLife.mount(f);effects.push(cast.tick);
  const X=x=>Math.round(x*W/100),Y=y=>Math.round(y*H/100);
  const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const noise=i=>{const v=Math.sin(54.23*i+4.1)*5398;return v-Math.floor(v)};
  const foam='#fff9df',gold='#ffce63';
  function glints(x,y,w,h,n=14,col=foam){
   effects.push(t=>{
    for(let i=0;i<n;i++){
     const p=(t*.56+noise(i+3)*4)%1;
     if(p>.87)continue;
     const u=X(x+w*noise(i+36))+p*5,v=Y(y+h*noise(i+91));
     const b=Math.sin(p*3.6);
     ctx.globalAlpha=.75*b;
     rect(u,v,1+Math.floor(b*(2+i%7)),1,col);
     if(b>.92&&i%4===0)rect(u+2,v-1,1,3,col);
    }
    ctx.globalAlpha=1;
   });
  }
  function fall(x,y,h,w=2){
   effects.push(t=>{
    for(let i=0;i<15;i++){
     const p=(noise(i+2)+t*(.75+noise(i)*.6))%1;
     rect(X(x+w*noise(i+70)),Y(y+h*p*p),1,1+Math.floor(p*4),'#e6ffffaa');
    }
    for(let i=0;i<8;i++){
     const p=(t*1.8+noise(i))%1;
     rect(X(x+w/2)+(i-4)*p*2,Y(y+h)-4*p*(1-p)*(i%4),2,1,foam);
    }
   });
  }
  function flame(x,y,size=1){
   const u=X(x),v=Y(y);
   effects.push(t=>{
    const n=Math.floor(t*8);
    for(let i=-size;i<=size;i++){
     const h=2+Math.floor(noise(n+i)*size*2);
     rect(u+i,v-h,1,h,'#ff922cbf');rect(u+i,v-h+2,1,Math.max(1,h-2),'#ffe898');
    }
    for(let i=0;i<size;i++){
     const p=(t*.8+noise(i))%1;
     rect(u+Math.sin(5*p+i)*size,v-4-p*(9+i*2),1,1,gold);
    }
   });
  }
  function vapour(x,y,drift=10,steam=false){
   effects.push(t=>{
    for(let i=0;i<6;i++){
     const q=(t*(steam?.52:.23)+i/6)%1,r=1+Math.floor(q*4);
     const u=X(x)+drift*q*q+Math.sin(8*q+t)*q*3,v=Y(y)-q*27;
     ctx.globalAlpha=(1-q)*.48;
     rect(u-r,v-r,r*2+1,r+1,'#ece3cc');rect(u-r+1,v+1,r*2-1,r,'#c3ced4');
    }
    ctx.globalAlpha=1;
   });
  }
  function birds(x,y,w,white=false){
   effects.push(t=>{
    for(let i=0;i<3;i++){
     const p=((t+i*.78)%23)/17;if(p>1)continue;
     const u=X(x+w*p),v=Y(y)+Math.sin(t*.85+i)*4+i*4;
     const lift=Math.round(Math.sin(t*8+i)*1.5);
     ctx.globalAlpha=Math.min(1,p*12,(1-p)*12);
     for(const s of [-1,1]){
      rect(u+s,v,2,1,'#30445a');rect(u+3*s,v-lift,2,1,white?foam:'#30445a');
      if(white)rect(u+s,v-1,2,1,foam);
     }
    }
    ctx.globalAlpha=1;
   });
  }
  function cloud(x,y,w){
   effects.push(t=>{
    const p=t/56%1,u=X(x+p*w),v=Y(y);
    ctx.globalAlpha=Math.min(.35,p*2,(1-p)*2);
    for(const [dx,dy,l] of [[0,0,34],[6,-1,22],[10,-2,11],[13,-3,6],[29,1,12],[43,1,4]])rect(u+dx,v+dy,l,1,foam);
    ctx.globalAlpha=1;
   });
  }
  function leaves(x,y,w,h,colour='#f8d060'){
   effects.push(t=>{
    for(let i=0;i<7;i++){
     const p=(t*.115+noise(i))%1;
     const u=X(x+w*(noise(i+12)*.6+.4*p))+Math.sin(t*2+i)*4,v=Y(y+h*p);
     ctx.globalAlpha=Math.min(1,(1-p)*6,p*6);
     rect(u,v,3,1,'#70542c');rect(u+1,v-1,2,1,colour);
    }
    ctx.globalAlpha=1;
   });
  }
  function butterfly(x,y){
   effects.push(t=>{
    const u=X(x)+14*Math.cos(t*.9),v=Y(y)+5*Math.sin(t*2)+2*Math.cos(t*3);
    const w=1+Math.round(1+Math.sin(t*12));
    rect(u,v,1,3,'#492f30');rect(u-w,v-1,w,2,gold);rect(u+1,v-1,w,2,'#fff4ca');
   });
  }
  function dust(x,y,w,h){
   effects.push(t=>{
    for(let i=0;i<16;i++)rect(X(x+w*noise(i))+3*Math.sin(i+t),Y(y+h*((noise(i+34)+t*.052)%1)),1,1,'#ffe8a689');
   });
  }
  function banner(x,y,w,h){
   // Small loose ends at the hem of a fixed standard.
   effects.push(t=>{
    for(let i=0;i<2;i++){
     const u=X(x+i*w),v=Y(y);
     for(let j=0;j<h;j++){
      const d=j/h;
      const offset=Math.round(d*(3+3*Math.sin(t*3-d*4+i)));
      rect(u+offset,v+j,2,1,'#872038');rect(u+offset,v+j,1,1,'#d9a441');
     }
    }
   });
  }
  // Model the mill in its painted perspective, keeping the stone bearing and
  // waterfall in front. A single clock drives the spokes and the bucket rims.
  function mill(t){
   if(!view.classList.contains('mill-running'))return;
   ctx.save();ctx.beginPath();ctx.moveTo(255,72);ctx.lineTo(313,72);ctx.lineTo(317,139);
   ctx.lineTo(296,139);ctx.lineTo(296,182);ctx.lineTo(255,182);ctx.closePath();ctx.clip();
   const cx=299,cy=135;
   function line(x,y,u,v,c,r){
    const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
    for(let j=0;j<=steps;j++)rect(x+(u-x)*j/steps-r,y+(v-y)*j/steps-r,2*r+1,2*r+1,c);
   }
   for(let j=-48;j<=48;j++){
    const span=Math.round(27*Math.sqrt(1-(j/48)**2));
    rect(cx-span,cy+j,span*2+1,1,j<0?'#2d1e20':'#342022');
    if(span>6){
     rect(cx-span+1,cy+j,4,1,'#603421');
     rect(cx-span+4,cy+j,2,1,'#764125');
     if(j%3===0)rect(cx-span+7+noise(91+j)*span,cy+j,3,1,'#503122');
    }
   }
   for(let i=0;i<8;i++){
    const angle=t*.5+i*Math.PI/4,dx=Math.cos(angle)*27,dy=Math.sin(angle)*47;
    line(cx-3,cy+3,cx+dx-3,cy+dy+2,'#5c341c',2);
    line(cx,cy,cx+dx,cy+dy,'#281618',3);
    line(cx,cy,cx+dx,cy+dy,'#99502a',2);
    line(cx-1,cy-1,cx+dx-1,cy+dy-1,'#dfa055',1);
    for(let r of [.38,.88]){
     rect(cx+dx*r-1,cy+dy*r-1,3,3,'#59321d');
     rect(cx+dx*r-1,cy+dy*r-1,2,1,'#ffd78b');
    }
   }
   ctx.restore();
   // Paddles emerge from the shaded return side and catch the light.
   ctx.save();ctx.beginPath();ctx.ellipse(272,135,26,48,0,0,2*Math.PI);ctx.clip();
   for(let j=-46;j<=46;j++){
    const edge=270-Math.round(26*Math.sqrt(1-(j/46)**2));
    if(edge>=261)continue;
    rect(edge,135+j,261-edge,1,'#372520');
    for(let x=edge+1;x<261;x+=4)rect(x,135+j,1,1,'#503321');
   }
   for(let i=0;i<14;i++){
    const a=t*.5+i*Math.PI/7;
    if(Math.cos(a)>0)continue;
    const x=270+25*Math.cos(a),y=135+47*Math.sin(a),len=Math.floor(262-x);
    if(len<1)continue;
    rect(x,y,len,4,'#281617');rect(x,y,len,2,'#8d5329');rect(x,y,len,1,'#dfab64');
    rect(x+2,y+1,2,1,'#ffe292');
   }
   ctx.restore();
   rect(294,132,7,8,'#46231b');rect(295,132,6,6,'#b4652e');rect(296,132,4,2,'#ffd176');
  }
  // Background actors have no interaction or collision slots. Hold them when
  // the active party passes, and never move a quest giver away from a marker.
  function stroll(id,sheet,x,end,y,size,period,offset){
   const node=walker(id,sheet,x,y,size);node.classList.add('street-extra');
   node.setAttribute('aria-hidden','true');
   node.style.setProperty('--walk-height',size+'%');snapWalker(node);
   let clock=offset,pass=0,feet=y,lastX,pace=0;
   if(a==='village')node.dataset.scale=String(size/(17.8+(y-40)*.105));
   people.push((dt)=>{
    if(mode==='field')clock+=dt;
    const p=clock%period/period,dir=p<.5?1:-1,k=p% .5;
    const q=Math.min(1,k/.32),pos=x+(end-x)*(dir===1?q:1-q);
    // Choose a passing lane once and keep it until both heroes have cleared us.
    const party=[f,...f.partyMotion].filter(h=>h&&Math.abs(h.x-pos)<10);
    if(!party.length)pass=0;
    if(!pass&&party.some(h=>Math.abs(h.y-y)<13)){
     const candidates=[y+14,y-13,y+23];
     const clearance=n=>Math.min(...party.map(h=>Math.abs(n-h.y)));
     const lane=floorOf(f.area,pos,y);
     pass=candidates.filter(n=>n>=lane.back&&n<=lane.front)
      .sort((l,r)=>Math.min(15,clearance(r))-Math.min(15,clearance(l)))[0]||y;
    }
    const lane=floorOf(f.area,pos,y),goal=Math.max(lane.back,Math.min(lane.front,pass||y));
    feet+=Math.sign(goal-feet)*Math.min(Math.abs(goal-feet),dt*32);
    node.style.setProperty('--walk-y',feet+'%');
    node.style.zIndex=String(Math.round(feet*10));
    node.style.setProperty('--walk-x',pos+'%');
    const distance=Math.hypot(pos-(lastX??pos),(feet-(node.lastFeet??feet))*.5);
    lastX=pos;node.lastFeet=feet;
    pace+=distance/(size*.245);
    const moving=distance>.001,watch=!moving&&Math.abs(f.x-pos)<8&&Math.abs(f.y-feet)<14;
    node.classList.toggle('in-motion',moving);
    node.style.setProperty('--walk-facing',watch?Math.sign(f.x-pos)||dir:dir);
    node.style.backgroundPosition=(moving?Math.floor(pace*8)%8:2)*100/7+'% '+(moving?'33.333%':watch?'100%':'0%');
   });
  }
  const work=Hearth.picked(state,a);
  if(work){
   // A resident makes a round to the new work site. The route follows the local shift.
   if(a==='village'&&state.ch3done)stroll('water-run','salt-child-steps',44,55,62,12,18,2);
   if(a==='saltVillage')stroll('wash-run','city-worker-steps',rain?42:24,44,areas[a].feet,15,29,1);
   if(a==='dGallery')stroll('float-run','salt-netter-steps',44,51,65,15,26,2);
   if(a==='cRow'&&night)stroll('late-run','city-carter-steps',62,82,79,16,24,3);
   if(a==='fPost')stroll('watch-run','city-worker-steps',work===1?52:24,work===1?72:48,84,15,27,7);
  }
  switch(a){
   case 'village':
    flame(72,22,4);butterfly(7,68);leaves(82,12,13,25);
    if(!state.ch3done&&!state.ch3){
     if(evening||rain){
      stroll('festival-runner','salt-child-steps',40,49,56,12,18,3);
     }else{
     stroll('festival-runner','salt-child-steps',31,56,56,12,13,1.2);
     stroll('festival-friend','pipSteps',34,59,60,12,13,.22);
     }
    }
    break;
   case 'cartroad':cloud(28,10,39);birds(23,22,45);leaves(3,17,24,46);butterfly(61,67);break;
   case 'riverside':cloud(36,11,36);birds(34,18,31);glints(1,state.v.wheel?90:95,96,4);leaves(0,6,17,39);break;
   case 'tollhouse':flame(69,34);dust(47,29,19,30);break;
   case 'pond':leaves(1,3,15,37);butterfly(78,62);glints(17,93,71,6);if(state.v.wheel)fall(64,36,9,2);break;
   case 'mill':effects.push(mill);if(state.v.wheel){fall(46,30,21,2);glints(49,52,19,5);glints(48,93,32,6)}butterfly(80,46);break;
   case 'sky':cloud(8,8,56);birds(14,19,54,true);fall(32,29,10,1);fall(49,27,9,1);break;
   case 'grain':cloud(38,7,46);birds(24,16,45);banner(64,49,3,6);butterfly(39,48);break;
   case 'saltCliff':cloud(3,10,40);birds(62,29,32,true);glints(74,44,24,10);leaves(31,14,22,31);break;
   case 'saltVillage':vapour(11,4);vapour(30,3);glints(43,96,56,3);birds(64,10,29,true);break;
   case 'saltFlats':if(!salt().northDry)fall(51,61,10,2);glints(66,46,30,12);glints(32,43,25,8);birds(5,11,38,true);break;
   case 'saltHarbour':glints(1,95,97,4,21,gold);if(salt().quell){glints(53,49,43,14,15,gold);birds(44,25,24,true)}else banner(29,34,4,5);break;
   case 'saltLight':cloud(0,9,39);glints(1,47,36,12,23,gold);birds(3,23,44,true);break;
   case 'dChannel':glints(1,50,48,10);birds(4,18,43,true);break;
   case 'dGallery':flame(26,19);flame(69,19);flame(88,19);dust(25,28,34,22);break;
   case 'dPipes':glints(4,tide()==='high'?64:77,90,9,26,gold);vapour(29,41,-8,true);break;
   case 'dVaults':glints(5,92,89,6);if(tide()==='high')glints(12,78,76,10,12,gold);dust(15,20,36,31);break;
   case 'dEngine':glints(5,69,88,9,18,gold);vapour(27,28,7,true);vapour(73,24,-9,true);flame(39,26);break;
   case 'cStair':fall(49,16,9,4);fall(43,28,8,12);fall(45,39,7,9);glints(40,57,16,9);birds(43,5,20,true);break;
   case 'cRow':if(night){dust(4,35,15,19);dust(27,39,14,20)}else{cloud(47,6,21);birds(52,12,18)}
    if(!night)stroll('shift-walker','city-carter-steps',rain?51:48,rain?59:69,67,14,rain?12:21,5);break;
   case 'cFoundry':for(const x of [33,42,49]){flame(x,43,4);vapour(x,37,-5,true)}break;
   case 'cHall':dust(12,19,40,55);dust(65,16,25,40);break;
   case 'gYard':cloud(24,8,48);birds(44,24,21);leaves(0,51,96,28);break;
   case 'gRidge':cloud(10,14,64);birds(42,16,45);leaves(4,24,93,51);break;
   case 'gCut':dust(7,12,81,65);flame(85,39);break;
   case 'gScale':dust(8,21,84,53);break;
   case 'gTor':leaves(1,20,96,55);birds(15,12,48);break;
   case 'fPost':vapour(10,61,8,true);glints(80,38,8,15,4,gold);break;
   case 'fRopes':dust(24,26,51,47);break;
   case 'fSpan':glints(42,68,16,5,5,gold);break;
   case 'fBelow':glints(78,11,16,32,8,gold);break;
   case 'fCourt':glints(75,21,10,25,6,gold);break;
   case 'cTower':flame(10,53,2);flame(26,53,2);birds(42,14,34);cloud(35,5,32);break;
  }
  if(!state.clearSky){
   TravelLife.weather(a,{effects,rect,X,Y,W,H,noise,indoors,evening,rain,coast});
   if(a==='cFoundry')effects.push(t=>{
    for(let i=0;i<16;i++){
     const u=(noise(i)+t*(.37+.3*noise(i+7)))%1;
     rect(X([33,42,49][i%3])+Math.sin(i+t*3)*5,Y(43)-u*34,2,2,u<.5?'#ffc76dd0':'#ff854355')
    }
   });
   if(a==='dPipes')effects.push(t=>{
    for(const i of [19,47,83]){
     const u=(noise(i)+t*.39)%1,y=Y(tide()==='high'?64:77);
     if(u<.25)rect(X(i),y-68+1088*u*u,1,3,'#b0fffbab');
     else if(u<.58){const w=2+24*(u-.25);rect(X(i)-w,y,w*2,1,u<.41?'#93efe39a':'#93efe345')}
    }
   });
   if(['saltVillage','saltHarbour'].includes(a))effects.push(t=>{
    for(let i=1;i<=15;i++){
     const phase=t*1.4+i;
     rect(X(100*noise(i))+6*Math.cos(phase),Y(94+5*noise(i+4)),6+5*Math.sin(phase),1,'#f7ffff72')
    }
   });
   if(a==='grain'||a==='sky')effects.push(t=>{
    for(let i=0;i<12;i++){
     const x=(noise(i)*W+t*(19+13*noise(i+9)))%W;
     rect(x,Y(16+52*noise(i+7))+6*Math.sin(i+t),a==='sky'?14:3,1,a==='sky'?'#fffffd59':'#ffe997bd')
    }
   });
   if(PEAKS.includes(a)&&!indoors)effects.push(t=>{
    for(let i=0;i<66;i++){
     const p=(noise(i)+t*(.052+.09*noise(i+14)))%1;
     const x=(W*noise(i+11)+W-p*69+Math.sin(i+t)*6)%W;
     rect(x,p*H,1+i%2,1+i%2,p<.85?'#ffffffc2':'#d2ecff75')
    }
   });
   const wash=ctx.createLinearGradient(0,0,0,H);
   wash.addColorStop(0,evening?'#28205b68':rain?'#34447544':'#ffe49c12');
   wash.addColorStop(.56,evening?'#da6a393c':rain?'#4c669332':'#ffd68409');
   wash.addColorStop(1,evening?'#39285452':'#33346608');
   if(!indoors)effects.push(()=>{ctx.fillStyle=wash;ctx.fillRect(0,0,W,H)});
   if(rain)effects.push(t=>{
    const count=55+Math.round(30*Math.sin(t*.24));
    for(let i=0;i<count;i++){
     const p=(noise(i+61)+t*(.69+.23*noise(i+2)))%1;
     const x=(noise(i+3)*W+W-p*42)%W,y=p*H;
     rect(x,y,1,4,'#d0eeff85');rect(x-1,y+4,1,3,'#abccea77');
     if(p>.94)rect(x,Math.round(H*(.72+.24*noise(i+8))),4,1,'#edfaffaa');
    }
   });
   if(!indoors&&!rain&&evening&&!PEAKS.includes(a)){
    effects.push(t=>{
     for(let i=0;i<13;i++){
      const x=W*noise(i+13)+Math.cos(t+i)*10,y=H*(.47+.38*noise(i+6))+Math.sin(t*.7+i)*6;
      ctx.globalAlpha=.55+.45*Math.sin(i+t*2);
      rect(x-1,y-1,4,4,'#ffae293d');rect(x,y,2,2,'#fff094');
     }
     ctx.globalAlpha=1;
    });
   }
   if(!rain&&!evening&&(a==='village'||a==='saltVillage'||a==='grain')){
    // Swallows bank in pairs, folding their wings on the downward arc.
    effects.push(t=>{
     for(let i=0;i<2;i++){
      const p=(t*.046+noise(i+3))%1,x=(W+35)*p-18,y=H*.19+13*Math.sin(p*11)+i*8;
      const lift=Math.round(2*Math.sin(t*14+i));
      rect(x,y,5,2,'#272338');rect(x+2,y+1,2,1,'#fff2b6');
      for(let j=1;j<4;j++)rect(x+2-j,y-lift*j,2,2,'#272338');
     }
    });
   }
   if(a==='village'&&state.ch3done){
    if(state.choice==='grain')stroll('guest-pip-friend','salt-child-steps',32,44,62,12,evening?21:12,2);
    if(state.choice==='family')banner(53,41,3,5);
   }
   if(a==='saltVillage'&&state.saltmere?.quell&&!rain)birds(16,17,31,true);
   if(a==='cRow'&&state.concord?.choice==='open')vapour(67,22,9,true);
  }
  let last=0;
  function paint(now){
   if(!canvas.isConnected||active?.f!==f||reduced.matches)return;
   frame=requestAnimationFrame(paint);
   if(document.hidden||now-last<40)return;
   const dt=Math.min(.14,(now-last)/1000);last=now;
   ctx.clearRect(0,0,W,H);
   for(const effect of effects)effect(now/1000);
   for(const move of people)move(dt);
  }
  if(!reduced.matches)paint(performance.now());
 }
 reduced.addEventListener('change',()=>{
  if(!active)return;
  const {f,canvas}=active;
  cancelAnimationFrame(frame);
  canvas.remove();view.querySelectorAll('.street-extra').forEach(n=>n.remove());start(f);
 });
 return {start,stop,report,refresh,enter,conditions};
})();

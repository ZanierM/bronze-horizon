// The score changes at scene boundaries. No asset load blocks a turn or movement.
const score=(()=>{
 const base='assets/audio/', local=location.protocol==='file:';
 const effects=new Map(), voices=new Set(), offsets=new Map();
 const level={select:.14,step:.10,step2:.10,draw:.29,win:.37,bell:.6,ring:.35,heal:.32,wind:.36,page:.29,guard:.38};
 let ctx,bus,musicBus,pending,wanted='opening',current=null,request=0,loading='',unlocked=false,lastStep=0;
 const musicVolume=()=>state.mute?0:(state.musicVolume??60)/100*.46;
 const effectsVolume=()=>state.mute?0:(state.effectsVolume??80)/100;
 function ramp(param,value,seconds=.12){
  const now=ctx.currentTime;
  param.cancelScheduledValues(now);param.setValueAtTime(param.value,now);
  param.linearRampToValueAtTime(value,now+seconds);
 }
 function gain(parent,value){
  const node=ctx.createGain();node.gain.value=value;node.connect(parent);return node;
 }
 async function loadClip(path,signal){
  const res=await fetch(base+path+'.mp3',{signal});
  if(!res.ok)throw Error(path);
  return ctx.decodeAudioData(await res.arrayBuffer());
 }
 function sample(name){
  if(!effects.has(name))effects.set(name,loadClip(name).catch(()=>{effects.delete(name);return null}));
  return effects.get(name);
 }
 function unlock(){
  if(document.hidden)return;
  const first=!unlocked;
  unlocked=true;
  if(state.mute)return;
  if(!local&&!ctx){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    bus=gain(ctx.destination,effectsVolume());musicBus=gain(ctx.destination,musicVolume());
   }catch{return}
  }
  // iOS treats web audio as ambient: the Ring/Silent switch mutes it entirely. Ask for media playback instead, as a
  // music or video app does (Safari 16.4+), so the game's sound follows the volume buttons and the Mix screen.
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
  if(ctx&&ctx.state!=='running'){
   ctx.resume().catch(()=>{});
   // Older iOS only unlocks a context that starts a sound inside the tap: play one silent sample.
   try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch{}
  }
  if(first&&ctx&&effectsVolume())for(const name of ['bell','step','step2','select'])sample(name);
  if(first||(!current&&!loading))sync();
  else if(current?.audio?.paused)current.audio.play().catch(()=>{});
 }
 for(const event of ['pointerdown','touchend','keydown','click'])addEventListener(event,unlock,{capture:true,passive:true});
 function fadeOut(){
  if(!current)return;
  const prev=current;current=null;
  if(prev.audio){prev.audio.pause();return}
  if(!['battle','danger','boss','defeat','opening'].includes(prev.name))
   offsets.set(prev.name,(prev.offset+ctx.currentTime-prev.start)%prev.src.buffer.duration);
  ramp(prev.volume.gain,0,.32);prev.src.stop(ctx.currentTime+.34);
 }
 async function sync(){
  if(!unlocked||document.hidden)return;
  if(!ctx&&!local&&!state.mute){unlock();return}
  if(ctx){ramp(bus.gain,effectsVolume(),.03);ramp(musicBus.gain,musicVolume())}
  if(!effectsVolume())for(const src of voices)src.pause?src.pause():src.stop();
  const name=musicVolume()?wanted:null;
  if(current?.audio)current.audio.volume=musicVolume();
  if(!name){pending?.abort();request++;loading='';fadeOut();return}
  if(loading===name||(!loading&&current?.name===name))return;
  pending?.abort();
  const token=++request;
  loading=name;
  if(current?.name===name){loading='';return}
  if(local){
   fadeOut();const audio=new Audio(base+'music/'+name+'.mp3');
   audio.loop=true;audio.volume=musicVolume();current={audio,name};loading='';
   audio.play().catch(()=>{});return;
  }
  if(!ctx){loading='';return}
  try{
   pending=new AbortController();
   const buffer=await loadClip('music/'+name,pending.signal);
   if(token!==request)return;
   fadeOut();
   const src=ctx.createBufferSource(),volume=gain(musicBus,0);
   src.buffer=buffer;src.loop=true;
   if(name==='boss')src.loopStart=1.63840625;
   src.connect(volume);const offset=offsets.get(name)||0;
   current={src,volume,name,start:ctx.currentTime,offset};src.start(0,offset);
   ramp(volume.gain,1,.38);
  }catch{if(token===request)fadeOut()}
  finally{if(token===request){loading='';pending=null}}
 }
 function theme(name){wanted=name;sync()}
 // Short, filtered noise and pitched calls on the existing effects bus.
 // Only one ambient timer exists, and it sleeps outside the field.
 let ambienceTimer,air;
 function atmosphere(area){
  clearTimeout(ambienceTimer);
  function pulse(){
   if(!view.classList.contains('field')||field?.area!==area)return;
   ambienceTimer=setTimeout(pulse,4300+Math.random()*3500);
   if(!ctx||document.hidden||mode!=='field'||!effectsVolume()||state.clearSky)return;
   const {evening,rain,coast}=LivingWorld.conditions(area);
   const station=DROWNED.includes(area),city=CONCORD.includes(area);
   const now=ctx.currentTime;
   function sound(freq,end,delay,duration,volume,noise=false){
    const node=noise?ctx.createBufferSource():ctx.createOscillator();
    const env=gain(bus,0),t=now+delay;
    if(noise){
     if(!air){
     air=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);const data=air.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     }
     node.buffer=air;
     const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.7;
     node.connect(filter);filter.connect(env);
    }else{
     node.frequency.setValueAtTime(freq,t);node.frequency.exponentialRampToValueAtTime(end,t+duration);node.connect(env);
    }
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(volume,t+duration*.22);env.gain.linearRampToValueAtTime(0,t+duration);
    node.start(t);node.stop(t+duration);voices.add(node);node.onended=()=>voices.delete(node);
   }
   if(STEPPE.includes(area))return;
   if(rain||coast||area==='sky')sound(rain?3200:coast?470:880,0,0,3.6,.065,true);
   if(station){sound(960,550,.1,.16,.034);sound(550,510,.28,.38,.013)}
   else if(city){sound(392,392,0,1.8,.018);sound(784,784,.02,.8,.009)}
   else if(!rain&&!coast&&area!=='sky'){
    for(let i=0;i<(evening?4:2);i++)sound(evening?3200:1620+i*180,evening?3100:2350,i*(evening?.105:.21),evening?.07:.16,.012);
   }
  }
  ambienceTimer=setTimeout(pulse,900);
 }
 function field(area){
  atmosphere(area);
  if(STEPPE.includes(area)){
   const g=state.glasswind||{};
   return theme(g.warning?(g.warning==='huts'?'hearths':'beacons'):area==='gYard'&&!g.tested?'thread':'steppe')
  }
  theme(PEAKS.includes(area)?({fPost:'town',fSpan:'road',fRopes:'tower',fBelow:'station',fCourt:'tower'})[area]:CONCORD.includes(area)?(area==='cStair'?'town':area==='cTower'?'boss':state.concord?.shift==='curfew'?'coast':area==='cFoundry'?'station':area==='cHall'?'tower':'town'):area==='saltLight'||area==='sky'?'tower':DROWNED.includes(area)?'station':
   SALTMERE.includes(area)?'coast':['village','riverside','tollhouse'].includes(area)?'town':'road');
 }
 function battle(c){
  theme(c.key==='glass'?'tension':c.boss||['harrow','quell','engine'].includes(c.kind)?'boss':
   c.warden||['wolf','sentry','divers','gate','compact','chimes'].includes(c.kind)?'danger':'battle');
  if(ctx&&effectsVolume())for(const id of ['slash','smash','claw','ward','wind','guard','heal','throw','win'])sample(id);
  play('draw');
 }
 async function play(kind){
  if(!unlocked||!effectsVolume()||document.hidden)return;
  const foot=kind==='step'||kind==='step2',now=performance.now();
  if(foot){if(now-lastStep<185)return;lastStep=now}
  const id=kind==='ring'?'bell':kind;
  const vol=level[kind]??.48;
  const notes=kind==='bell'?[[0,1],[.75,1],[1.5,1.5]]:[[0,kind==='ring'?1.68:foot?.96+Math.random()*.08:kind==='smash'?.79:1]];
  if(local){
   for(const [delay,rate] of notes){
    const playOne=()=>{
     if(document.hidden||!effectsVolume())return;
     const a=new Audio(base+id+'.mp3');a.volume=vol*effectsVolume();a.preservesPitch=false;a.playbackRate=rate;
     voices.add(a);a.onended=a.onpause=()=>voices.delete(a);a.play().catch(()=>voices.delete(a));
    };
    if(delay)setTimeout(playOne,delay*1000);else playOne();
   }
   return;
  }
  if(!ctx)return;
  const buffer=await sample(id);
  if(!buffer||!effectsVolume()||document.hidden||performance.now()-now>(foot?130:1250))return;
  for(const [delay,rate] of notes){
   const src=ctx.createBufferSource();src.buffer=buffer;src.playbackRate.value=rate;
   src.connect(gain(bus,vol));voices.add(src);src.onended=()=>voices.delete(src);
   src.start(ctx.currentTime+delay);
  }
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){current?.audio?.pause();ctx?.suspend().catch(()=>{});for(const v of voices)if(v.pause)v.pause()}
  else if(unlocked){unlock();sync()}
 });
 return {theme,field,battle,play,sync,get playing(){return current?.name},get status(){return ctx?.state}};
})();
function sfx(kind){score.play(kind)}
function soundMix(){
 controls('','Settings','',[
  ['Battle speed',()=>{state.fast=!state.fast;save();refresh()}],
  ['Sound',()=>{state.mute=!state.mute;save();score.sync();refresh()}],
  ['Atmosphere',()=>{state.clearSky=!state.clearSky;save();LivingWorld.refresh();refresh()}],
  ['Save backup',()=>Backup.open()],
  ['Back',()=>fieldMenu()]]);
 panel.classList.add('party-menu','settings-menu');
 const buttons=panel.querySelectorAll('button');
 function refresh(){
  buttons[0].textContent='Battle speed · '+(state.fast?'Fast':'Normal');
  buttons[1].textContent='Sound · '+(state.mute?'Off':'On');
  buttons[2].textContent='Atmosphere · '+(state.clearSky?'Off':'On');
  buttons[2].setAttribute('aria-pressed',String(!state.clearSky));
  buttons[1].setAttribute('aria-pressed',String(!state.mute));
 }
 refresh();
 for(const [key,name,fallback] of [['musicVolume','Music',60],['effectsVolume','Effects',80]]){
  const row=document.createElement('label');
  row.innerHTML=name+'<input type="range" min="0" max="100" step="5"><output></output>';
  const input=row.querySelector('input'),value=row.querySelector('output');
  input.value=state[key]??fallback;value.textContent=input.value+'%';
  input.oninput=()=>{state[key]=Number(input.value);value.textContent=input.value+'%';score.sync()};
  input.onchange=()=>{save();if(key==='effectsVolume')sfx('ward')};
  panel.querySelector('.actions').before(row);
 }
 // Offline play: how much of the game is saved on this device.
 if(typeof Offline==='object'&&Offline.enabled){
  const line=document.createElement('small');line.className='offline-note';line.setAttribute('aria-live','polite');line.textContent=Offline.note();
  panel.querySelector('.actions').before(line);
  const stop=Offline.watch(text=>{if(line.isConnected)line.textContent=text;else stop()});
 }
 buttons[0].focus({preventScroll:true});
}

// Offline play: registers sw.js and, once the game has started, asks it to save every file the game can use
// (pictures, sounds, fonts, code) so the game opens and plays in airplane mode after one visit online.
// The list is built from the game itself, so new art from later updates is included without a separate list.
const Offline=(()=>{
 const KEY='bronze-horizon-offline';
 const SOUNDS=['bell','claw','creak','draw','guard','heal','page','reward','select','slash','smash','step','step2','sweep',
  'switch','throw','ward','win','wind'].map(n=>'assets/audio/'+n+'.mp3');
 const MUSIC=['battle','boss','coast','danger','defeat','opening','road','sailing','station','tower','town'].map(n=>'assets/audio/music/'+n+'.mp3');
 const supported='serviceWorker' in navigator&&location.protocol!=='file:';
 // Automated test browsers skip it unless a test asks for it, so test runs stay quick and never see stale files.
 const enabled=supported&&(!navigator.webdriver||window.__offlineTest);
 let status=JSON.parse(localStorage.getItem(KEY)||'null')||{done:0,total:0};
 const listeners=new Set();
 function cssUrls(){
  const out=[];
  for(const sheet of document.styleSheets){
   let rules;try{rules=sheet.cssRules}catch{continue}
   const base=sheet.href||location.href;
   const walk=list=>{for(const r of list){
    if(r.cssRules)walk(r.cssRules);
    const text=r.cssText||'';
    for(const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g))if(!m[1].startsWith('data:'))out.push(new URL(m[1],base).href);
   }};
   walk(rules);
  }
  return out;
 }
 function current(){
  return [...document.querySelectorAll('script[src],link[rel=stylesheet][href],link[rel=preload][href],link[rel=apple-touch-icon][href],link[rel=icon][href]')]
   .map(e=>e.src||e.href);
 }
 function everything(){
  const pictures=typeof art==='object'?Object.values(art).filter(v=>typeof v==='string'&&!v.startsWith('data:')):[];
  // OFFLINE_FILES (offline-files.js) lists every asset, including names the code builds from parts.
  const listed=typeof OFFLINE_FILES==='object'?OFFLINE_FILES:[];
  return [...current(),...pictures,...cssUrls(),...listed,...SOUNDS,...MUSIC,'assets/fonts/Spectral-SemiBold.woff2'];
 }
 // Pictures named directly in the code (charts, props) are found by reading the game's own scripts and styles.
 async function named(){
  const out=[];
  for(const u of current().filter(u=>/\.(js|css)(\?|$)/.test(u))){
   try{const text=await (await fetch(u)).text();for(const m of text.matchAll(/assets\/[\w./-]+?\.(?:webp|png|jpg|mp3|woff2)/g))out.push(m[0])}catch{}
  }
  return out;
 }
 async function save(){
  const reg=await navigator.serviceWorker.ready;
  const urls=[...everything(),...await named()];
  (reg.active||navigator.serviceWorker.controller)?.postMessage({type:'offline-save',urls,current:current()});
 }
 // The full save is about 60 MB, so it waits for play to begin (or half a minute on the title screen).
 let ready=false,wanted=false,begun=false;
 function begin(){if(!begun&&!window.__offlineTest){begun=true;setTimeout(save,6000)}}
 function note(){
  if(!enabled)return '';
  if(!status.total)return 'Offline play · getting ready';
  if(status.done<status.total)return 'Offline play · saving '+Math.floor(100*status.done/status.total)+'%';
  return status.failed?'Offline play · '+status.failed+' files still to save · reopen online':'Offline play · ready';
 }
 if(enabled){
  navigator.serviceWorker.addEventListener('message',e=>{
   if(e.data?.type!=='offline-progress')return;
   status={done:e.data.done,total:e.data.total,failed:e.data.failed||0};localStorage.setItem(KEY,JSON.stringify(status));
   listeners.forEach(f=>f(note()));
  });
  addEventListener('load',()=>{
   navigator.serviceWorker.register('sw.js').then(()=>{ready=true;if(window.__offlineTest)setTimeout(save,500);else if(wanted)begin();else setTimeout(begin,30000)}).catch(()=>{});
  });
 }
 return {note,save,start(){wanted=true;if(ready)begin()},watch:f=>{listeners.add(f);return()=>listeners.delete(f)},get enabled(){return enabled}};
})();

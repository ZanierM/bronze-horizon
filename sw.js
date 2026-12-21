// Offline play. The page itself is fetched from the network first, so a new version arrives as soon as the
// phone is online; when it isn't, the last copy opens instead. Everything else (code, art, music) is served
// from the cache and refreshed in the background. offline.js asks for the rest of the game to be saved after
// the first visit, and lists what is current so old versions of the code can be dropped.
const CACHE='bronze-horizon-offline-1';
const SHELL=['./','./index.html'];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const page=await fetch('./index.html',{cache:'no-cache'});
   if(page.ok){
    const html=await page.clone().text();
    await cache.put('./index.html',page.clone());await cache.put('./',page);
    // Every stylesheet and script the page names, so the title screen opens offline straight away.
    const files=[...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map(m=>m[1]).filter(u=>!u.startsWith('/'));
    await Promise.allSettled(files.map(u=>cache.add(u)));
   }
  }catch{}
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('bronze-horizon-offline-')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
 })());
});

const sameOrigin=url=>url.origin===self.location.origin;

async function fromNetworkFirst(request){
 const cache=await caches.open(CACHE);
 try{
  // A slow mobile connection should not hold the game back when a saved copy exists.
  const net=fetch(request,{cache:'no-cache'});
  const saved=await cache.match('./index.html');
  const response=await (saved?Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]):net);
  if(response.ok){cache.put('./index.html',response.clone());cache.put('./',response.clone())}
  return response;
 }catch{
  return (await cache.match(request,{ignoreSearch:true}))||(await cache.match('./index.html'))||Response.error();
 }
}

async function fromCacheFirst(request,event){
 const cache=await caches.open(CACHE);
 const saved=await cache.match(request);
 const refresh=fetch(request).then(response=>{
  if(response.ok&&response.status===200)return cache.put(request,response.clone()).then(()=>response);
  return response;
 });
 if(saved){event.waitUntil(refresh.catch(()=>{}));return saved}
 return refresh;
}

self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||!sameOrigin(url)||request.headers.has('range'))return;
 if(request.mode==='navigate')return event.respondWith(fromNetworkFirst(request));
 event.respondWith(fromCacheFirst(request,event));
});

// Save the rest of the game in the background, three files at a time, and report progress to open pages.
let saving=null;
async function report(done,total,failed=0){
 for(const client of await self.clients.matchAll())client.postMessage({type:'offline-progress',done,total,failed});
}
async function saveAll(urls,current){
 const cache=await caches.open(CACHE);
 // Drop versions of the code that the current page no longer uses.
 const keep=new Set(current.map(u=>new URL(u,self.registration.scope).href));
 for(const request of await cache.keys()){
  const u=new URL(request.url);
  if(/\.(js|css)$/.test(u.pathname)&&u.search&&!keep.has(u.href))await cache.delete(request);
 }
 const wanted=[...new Set(urls.map(u=>new URL(u,self.registration.scope).href))];
 let done=0,failed=0;const queue=[...wanted];
 const missing=[];for(const u of queue)if(!(await cache.match(u)))missing.push(u);else done++;
 await report(done,wanted.length);
 async function worker(){
  while(missing.length){
   const u=missing.shift();
   // A file that fails (no signal, or storage full) is counted, and tried again on the next visit.
   try{const r=await fetch(u);if(r.ok&&r.status===200)await cache.put(u,r);else failed++}catch{failed++}
   done++;if(done%10===0||!missing.length)await report(done,wanted.length,failed);
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await report(wanted.length,wanted.length,failed);
}
self.addEventListener('message',event=>{
 const data=event.data||{};
 if(data.type==='offline-save'&&!saving)saving=saveAll(data.urls||[],data.current||[]).finally(()=>{saving=null});
 if(data.type==='offline-save'&&event.waitUntil)event.waitUntil(saving);
});

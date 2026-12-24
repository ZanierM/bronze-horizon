// Save backup: Settings › Save backup makes a copy of the adventure (a file, or a code to paste) and brings one back.
// The save a restore replaces is kept, so the player can switch back to it.
// A copy is one line of text: "BH1." then the save as base64. A plain JSON save is accepted too.
const Backup=(()=>{
 const HEAD='BH1.',PREVIOUS=key+'-before-restore';
 function encode(raw){let s='';for(const b of new TextEncoder().encode(raw))s+=String.fromCharCode(b);return HEAD+btoa(s)}
 // Returns the save, or null when the text isn't one.
 function decode(text){
  try{
   text=String(text).trim();
   if(!text.startsWith('{')){
    text=text.replace(/\s+/g,'');if(!text.startsWith(HEAD))return null;
    text=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(text.slice(HEAD.length)),c=>c.charCodeAt(0)));
   }
   const data=readAdventure(text);return data&&describe(data)?data:null;
  }catch{return null}
 }
 // "Act I · Concord, level 8"
 function describe(data){
  const now=state;
  try{state=data;return titleChapter()[0]+', level '+level()}catch{return ''}finally{state=now}
 }
 function code(){persistField();return encode(JSON.stringify(state))}
 function previous(){try{const raw=localStorage.getItem(PREVIOUS);return raw&&readAdventure(raw)}catch{return null}}
 function apply(data){
  const slot=saveBlocked?key:saveSlot,old=localStorage.getItem(slot);
  if(old!==null)localStorage.setItem(PREVIOUS,old);
  localStorage.setItem(slot,JSON.stringify(data));
  // Closing the page saves the running game; it must not write over the restored one.
  saveBlocked=true;location.reload();
 }
 function open(restoreOnly=false){
  const dlg=document.createElement('dialog');dlg.className='road-book restart backup';dlg.setAttribute('aria-labelledby','backup-title');
  dlg.onkeydown=e=>e.stopPropagation();dlg.onclose=()=>dlg.remove();
  document.body.append(dlg);
  const page=(title,html,buttons)=>{
   dlg.innerHTML='<strong id="backup-title">'+title+'</strong>'+html+'<p class="backup-note" role="status"></p><nav></nav>';
   for(const [label,act] of buttons){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=act;dlg.querySelector('nav').append(b)}
   if(!dlg.open)dlg.showModal();dlg.querySelector('nav button').focus({preventScroll:true});
  };
  const note=text=>{dlg.querySelector('.backup-note').textContent=text};
  const home=()=>page('Save backup','<p>Your adventure is stored only on this device. Keep a copy somewhere safe, or use one to carry on elsewhere.</p>',
   [['Save a copy',saveFile],['Copy code',copyCode],['Restore a copy',restore],['Close',()=>dlg.close()]]);
  async function saveFile(){
   const name='bronze-horizon-save-'+new Date().toISOString().slice(0,10)+'.txt',file=new File([code()],name,{type:'text/plain'});
   navigator.storage?.persist?.().catch(()=>{});
   // Phones get the share sheet (Save to Files, Mail…); a home-screen app has no downloads of its own.
   if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file]});return note('Copy saved.')}catch(e){if(e.name==='AbortError')return}
   }
   const a=document.createElement('a'),url=URL.createObjectURL(file);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
   note('Copy saved as '+name+'.');
  }
  async function copyCode(){
   const text=code();
   try{await navigator.clipboard.writeText(text);note('Code copied. Paste it into a note or a message to yourself.')}
   catch{page('Save code','<p>Copy all of this text and keep it safe.</p><textarea readonly aria-label="Save code"></textarea>',[['Back',home]]);const t=dlg.querySelector('textarea');t.value=text;t.focus();t.select()}
  }
  function restore(){
   const before=previous();
   page('Restore a copy','<p>Choose the file you saved, or paste your code.</p><textarea placeholder="BH1…" aria-label="Save code" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><input type="file" hidden>',
    [['Choose file',()=>dlg.querySelector('input').click()],['Use code',()=>check(dlg.querySelector('textarea').value)],
     ...(before?[['Previous save',()=>confirmRestore(before)]]:[]),restoreOnly?['Close',()=>dlg.close()]:['Back',home]]);
   dlg.querySelector('input').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)check(f.size>2e6?'':await f.text().catch(()=>''))};
  }
  function check(text){const data=decode(text);if(!data)return note('That isn’t a Bronze Horizon save. Check that you have the whole code.');confirmRestore(data)}
  function confirmRestore(data){
   const started=state.v?.intro||state.joined;
   page('Restore this adventure?','<p>'+describe(data)+'.'+(started?' It takes the place of the one on this device ('+describe(state)+'), which is kept as your previous save.':'')+'</p>',
    [['Restore',()=>{try{persistField();apply(data)}catch{note('This device has no room to store the save.')}}],['Cancel',restore]]);
  }
  restoreOnly?restore():home();
 }
 return {open,encode,decode,describe};
})();

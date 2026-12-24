// Small painted props. They come from one picture, assets/props.webp, which tools/art/build-props.py cuts and assembles
// from the scenes' own art. Canvases have their size at once and are filled when the picture arrives.
const PropArt=(()=>{
 let sheet,ready=false;const waiting=[];
 function whenReady(draw){
  if(ready)return draw();
  waiting.push(draw);
  if(sheet)return;
  sheet=new Image();sheet.onload=()=>{ready=true;waiting.splice(0).forEach(f=>f())};sheet.onerror=()=>{sheet=null};
  sheet.src='assets/props.webp';
 }
 // draw(put,ctx): put(name,x,y,w) places a sprite by its top left corner, at its own size when w is left out.
 function canvas(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;el.setAttribute('aria-hidden','true');
  const ctx=el.getContext('2d');
  const put=(name,x,y,dw)=>{
   const [sx,sy,sw,sh]=PROP_SPRITES[name];dw??=sw;
   ctx.drawImage(sheet,sx,sy,sw,sh,Math.round(x),Math.round(y),Math.round(dw),Math.round(sh*dw/sw))
  };
  whenReady(()=>draw(put,ctx));return el
 }
 function sprite(name,cls=''){
  const [,,w,h]=PROP_SPRITES[name],el=canvas(w,h,put=>put(name,0,0));
  el.className=('painted '+cls).trim();el.dataset.sprite=name;return el
 }
 return {canvas,sprite}
})();
const RoadProps=(()=>{
 // Flat pixel brushes, for the kites.
 function paint(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;el.setAttribute('aria-hidden','true');
  const ctx=el.getContext('2d');
  function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function disk(x,y,rad,c){
   for(let i=-rad;i<=rad;i++){
    const a=Math.round(Math.sqrt(rad*rad-i*i));r(x-a,y+i,2*a+1,1,c)
   }
  }
  draw({r,disk});return el
 }
 const S=PropArt.sprite;
 function mount(el,sprite){el.replaceChildren(sprite);return el}
 return {paint,mount,support:()=>S('support'),jib:()=>S('jib'),deck:()=>S('deck'),ladder:moon=>S(moon?'ladder-moon':'ladder-sun'),
  house:()=>S('hut'),room:lit=>S('room-'+lit),lift:()=>S('lift'),jar:()=>S('jar'),boat:()=>S('punt'),oar:()=>S('oar'),
  watchfire:dark=>S(dark?'watchfire-dark':'watchfire')}
})();

// Foldable iPhone layout (estimated points: open 960×690 / 690×960, closed 680×480 / 480×680). Usage: node tests/foldable-layout.js
// - The frame fills the whole screen; no dark band above or below it.
// - Field pictures cover the frame top to bottom in every area tried (squarer screens crop the sides instead).
// - Upright and open, the battle panel spans the width and sits at the bottom edge, under the field.
const {chromium}=require('playwright');const URL=process.env.GAME_URL||'http://localhost:8123/index.html';
const SIZES=['960x690','690x960','680x480','480x680'],AREAS=['village','cartroad','mill','sky','saltVillage','dPipes','cStair'];
(async()=>{const fail=[];const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)fail.push(m)};const b=await chromium.launch();
 for(const sz of SIZES){const [w,h]=sz.split('x').map(Number);
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.waitForTimeout(1200);
  const fr=await p.evaluate(()=>{const r=document.querySelector('.frame').getBoundingClientRect();return [r.top,r.bottom]});
  check(fr[0]<=1&&fr[1]>=h-1,sz+' frame fills the screen: '+fr.map(Math.round).join('–'));
  await p.evaluate(()=>{Object.assign(state,{joined:true,mage:true,complete:true,ch2:true,ch3:true,tessa:true,metTessa:true,warden:true,bossWon:true,ended:true});state.v={...state.v,intro:1,milljaw:1,wagon:1,gate:1,wolf:1,wheel:1};
   state.saltmere={arrived:1,mark2:1,gulls:1,recruit:'pell',brineMet:1,flats:1,cutters:1,quell:1,brine:1,cantor:1,mark3:1,done:1};state.drowned={arrived:1,landed:1,tide:'low',done:1};state.concord={arrived:1,landed:1}});
  for(const a of AREAS){await p.evaluate(a=>openField(a,40),a);await p.waitForTimeout(900);
   const g=await p.evaluate(()=>{const F=view.parentElement.clientHeight,top=parseFloat(view.style.getPropertyValue('--stage-top'))||0,sh=parseFloat(view.style.getPropertyValue('--stage-h'))||F;return {top,bottom:top+sh,F}});
   check(g.top<=0.5&&g.bottom>=g.F-0.5,sz+' '+a+' picture covers the frame: '+Math.round(g.top)+'…'+Math.round(g.bottom)+' of '+g.F)}
  if(sz==='690x960'){await p.evaluate(()=>startBattle('road'));await p.waitForFunction(()=>mode==='encounter'&&!busy&&combat?.step==='cmd',null,{timeout:20000});await p.waitForTimeout(400);
   const r=await p.evaluate(()=>{const P=panel.getBoundingClientRect(),F=document.querySelector('.frame').getBoundingClientRect();return {w:P.width/F.width,gap:F.bottom-P.bottom}});
   check(r.w>0.95&&r.gap<=12,sz+' battle panel spans the width ('+Math.round(r.w*100)+'%) and sits at the bottom ('+Math.round(r.gap)+'px)')}
  check(!errs.length,sz+' no errors '+errs.join(' | '));await ctx.close()}
 await b.close();console.log(fail.length?'FAILED '+fail.length:'all passed');process.exit(fail.length?1:0)})();

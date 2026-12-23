// Run with the local server from README.md. Rotate each live scene between sizes.
const assert=require('node:assert/strict');
const {boot}=require('./h');
const {layoutProblems}=require('./salt');
(async()=>{
 const {page,browser,errors}=await boot({save:null,device:{viewport:{width:844,height:390}}});
 try{
  await page.evaluate(()=>Object.assign(state,{joined:true,mage:true,tessa:true,choice:'family',xp:2300,
   party:['rowan','mara','ilyan'],saltmere:{arrived:true,recruit:'wenna',brine:true},concord:{done:true},frostbell:{arrived:true,kit:true}}));
  for(const key of ['fPost','fSpan','fRopes','fBelow','fCourt','cairn','winch','echoes','drift','weight','surveyor']){
   const walking=key.startsWith('f');
   await page.evaluate(k=>k.startsWith('f')?openField(k,50):startBattle('frost',{kind:k,practice:true}),key);
   await page.waitForFunction(k=>k.startsWith('f')?mode==='field'&&field.area===k:
    mode==='encounter'&&combat.kind===k&&!busy&&!!panel.querySelector('.actions button'),key);
   for(const [width,height] of [[844,390],[1280,800],[390,664],[568,320],[1194,834]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(250);
    const result=await page.evaluate(async()=>{
     const s=getComputedStyle(view),img=new Image();
     img.src=s.backgroundImage.match(/url\("([^"]+)"\)/)[1];await img.decode();
     const ratio=img.naturalWidth/img.naturalHeight;
     if(mode==='field')return Math.abs(view.offsetWidth/ratio-view.offsetHeight)<=1;
     const [w,h]=s.backgroundSize.split(' ');
     const actual=h.endsWith('%')?parseFloat(h)*view.clientHeight/100:parseFloat(h);
     return w==='auto'&&actual>=view.clientHeight-1&&actual*ratio>=view.clientWidth-1&&getComputedStyle(view,'::before').backgroundImage==='none';
    });
    assert.ok(result,key+' '+width+' background');
    if(!walking)assert.deepEqual(await layoutProblems(page),[],key+' '+width+' combat bounds');
   }
   console.log(key,'passed');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

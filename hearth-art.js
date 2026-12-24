// The Shared Work benches and the bunting above them. Sprites come from assets/props.webp (see road-props.js).
const HearthArt=(()=>{
 const S=PropArt.sprite;
 function scene(a,n){
  return S('work-'+a+'-'+n+(a==='dGallery'&&n&&tide()==='low'?'-low':''))
 }
 function animate(el,a,n){
  if(a==='fPost')el.append(S('sails-'+n,'sail-wheel'));
  const layer=document.createElement('i');layer.className='work-motion';
  if(a==='dGallery')layer.style.top=tide()==='low'?'62%':'39%';
  if(a==='cRow')layer.style.color=n===1?'#ffda62':'#6effef';
  el.append(layer)
 }
 function street(a,n,sky,all){
  const [x,y,w]={village:[53,24,32],saltVillage:[52,43,18],dGallery:[72,32,21],cRow:[76,34,30],fPost:[53.2,41,63.2]}[a];
  const line=prop('work-line',x,y,w,'',120);line.dataset.town=a;
  const wide=a==='fPost',W=wide?1100:600,H=wide?150:116,flag=wide?58:40;
  if(wide)line.style.transform='translate(-50%,-11%)';
  const colours={village:['red','gold'],saltVillage:['blue','ice'],dGallery:['teal','gold'],cRow:['red','blue'],fPost:['blue','ice']}[a];
  const lamps=sky.evening||a==='cRow'||a==='dGallery';
  line.append(PropArt.canvas(W,H,(put,ctx)=>{
   const sag=i=>10+Math.round((wide?60:36)*Math.sin(i*Math.PI/W));
   for(let i=0;i<W;i+=2){
    const v=sag(i);
    ctx.fillStyle='#1e1410';ctx.fillRect(i,v-1,2,6);
    ctx.fillStyle=i%8<4?'#c98f4c':'#8a5630';ctx.fillRect(i,v+1,2,2)
   }
   for(const i of [0,W-18])put('string-cap',i,0);
   for(let i=0;i<9;i++){
    const u=W/18+i*W/9,v=sag(u),pennant=c=>put('flag-'+c,u-flag/2,v,flag);
    if(all&&i%2===0)pennant(['red','teal','gold','green','blue'][i/2]);
    else if(a==='saltVillage'&&i%2)put(n===1?'string-linen':'string-blue',u-12,v+2,24);
    else if(lamps&&i%2)put(n===2?'string-lamp-teal':'string-lamp',u-16,v,32);
    else pennant(colours[(i+n)%2])
   }
  }))
 }
 function badge(el){el.append(S('pair','pair-pin'))}
 function tool(a){return S('tool-'+({cRow:'lamp',dGallery:'rope',saltVillage:'cloth'}[a]||'hammer'),'work-tool')}
 return {scene,animate,street,badge,tool}
})();

// Optional detours. The XP ledger is also the inventory, so a single save
// records both the find and its reward. Old saves start with an empty ledger.
const Trails=(()=>{
 const regions=['Aster Vale','Eastern roads','Saltmere','Drowned Station','Concord'];
 const sites=[];
 function site(area,x,title,clue,reward,story,extra={}){
  const i=sites.length;
  sites.push({area,x,title,clue,reward,story,region:Math.floor(i/3),kind:i%3,...extra});
 }
 site('cartroad',43,'The wheel rut','Look between the hedge gap and the broken harness.','Amber resin','A wagon wheel has pressed a lump of resin into the clay. There’s a little fly in it, wings still open.');
 site('tollhouse',19,'The counterweight','Check the boards between the west door and the ledger.','Brass plumb bob','A plumb line hangs down into a dry shaft. The same mark is cut into every ninth brick.',{
  puzzle:'A chain holds a stone over a hatch. Take its weight before you free the catch. Let it down gently.',
  moves:['Mara · Release catch','Rowan · Lower stone','Rowan · Brace chain'],order:[2,0,1]});
 site('village',58,'The culvert','Once the mill wheel turns, return to the south side of Aster square.','Carapace pin','Mara files a loose scale into a pin for Rowan’s collar. Rowan gains 2 maximum HP.',{
  ready:()=>state.joined&&state.v?.wheel,y:78,boss:'Sluice Beetle',map:['..K.#','.##..','S.#.G'],key:'Lift the grate',place:'Cold water runs through a channel below the square. A claw scrapes against stone.'});
 site('sky',20,'The rail box','Look along the west end of the bridge.','Cloud glass','A chip of sky-blue glass rattles in the box. Held against the sun, it throws the shadow of a bird.');
 site('grain',25,'The split whistle','After Tessa joins, check the road west of Pell’s cart.','Reed whistle','The whistle answers in two voices. Ilyan says the higher note used to call the millers home.',{
  ready:()=>state.tessa,puzzle:'Air escapes through a split reed. Close the crack before the first breath. Tie it off only when the note is steady.',
  moves:['Ilyan · Blow softly','Tessa · Bind reed','Rowan · Pinch split'],order:[2,0,1]});
 site('grain',73,'The old drove','After Harrow falls, look between the captain and the chalk mark.','Moon fang','Mara threads a shed fang on a cord around her wrist. Mara gains 2 maximum HP.',{
  ready:()=>state.harrowWon,boss:'Greyback',map:['K.#.G','....#','S..##'],key:'Unbar the stile',place:'Behind the wagons, a sheep track dips under the toll wall. A lone wolf circles the stile.'});
 site('saltCliff',34,'The line locker','Search the cliff road west of the milestone.','Sea silk','A bundle of fine golden threads. The label says one pair of gloves took a winter to spin.');
 site('saltLight',26,'The blind lantern','Try the lantern west of the Cantor.','Prism shard','A narrow beam reaches the village roofs. Someone lifts a mirror and flashes back.',{
  puzzle:'The wick is dry and the wind is strong. Fuel first. Shield the flame before you strike a spark.',
  moves:['Mara · Strike flint','Rowan · Pour oil','Ilyan · Still wind'],order:[1,2,0]});
 site('saltVillage',47,'The net loft','Return to the village after Quell. Look between Nessa and Ossin.','Pearl shuttle','A loom stands ready for the next shift. Its last row spells out the names of seven boats, all free again.',{
  ready:()=>state.saltmere?.quell,map:['S.#.K','#....','G..##'],key:'Lower the ladder',place:'The crews have opened the loft above the net sheds. The floor is a patchwork of planks and open air.'});
 site('dChannel',28,'The sounding box','Check the western stretch of the landing plates.','Lead lily','A folded lead flower carries a boat’s depth marks. Brine remembers them hanging from every bow.');
 site('dPipes',24,'The singing joint','West of the listening pipes, follow the hiss.','Copper reed','The hiss fades. Through the joint we hear someone in the next gallery humming the festival tune.',{
  puzzle:'Find the leaking seam by ear. Stop the flow before you wrap the pipe.',
  moves:['Ilyan · Listen','Tessa · Wrap seam','Mara · Shut valve'],order:[0,2,1]});
 site('dGallery',56,'The dry archive','After the engine stops, return between the mess and Abel.','Wax cylinder','A keeper recorded her daughter counting to ten. She gets to seven, starts laughing, and begins again.',{
  ready:()=>state.drowned?.engine,map:['G..#K','##...','S..#.'],key:'Drain the steps',place:'The engine has fallen silent. Water slips through the stone shelves into a little drain.'});
 site('cStair',35,'The rivet chest','Search the steps above Brine at the water gate.','Star iron','An apprentice has struck a little star into the head of every rivet, even the crooked ones.');
 site('cFoundry',36,'The cold mould','Once the slag hounds fall, search west of the casting pit.','Bell bronze','A tiny bell drops from the mould. It has no clapper. The smiths here carried them for luck.',{
  ready:()=>state.concord?.foundry,puzzle:'The mould is too hot to lift. Cool it, clear the steam, then break the casing.',
  moves:['Mara · Tap casing','Ilyan · Clear steam','Rowan · Pour water'],order:[2,1,0]});
 site('cRow',8,'The night kitchen','After copying the shift schedule, return to the west end of Ration Row.','Bread seal','A baker has kept the old stamp. On the underside of every loaf, a little door stands open.',{
  ready:()=>state.concord?.schedule,map:['..S#G','.##..','K....'],key:'Draw the bolt',place:'The shift board folds back to reveal a flour-dusted stair. A warm draught rises from below.'});
 const id=s=>'trail/'+s.area+'/'+s.x;
 const found=s=>state.xpGot?.includes(id(s));
 const regional=i=>sites.filter(s=>s.region===i);
 const complete=i=>regional(i).every(found);
 const bonus=hero=>regions.filter((_,i)=>complete(i)).length+
  (hero==='rowan'&&found(sites[2])||hero==='mara'&&found(sites[5])?2:0);
 const xp=s=>s.boss?30:[5,10,15][s.kind];
 function notes(entry,area){
  entry('Discoveries · '+sites.filter(found).length+' / '+sites.length,'Follow the gold glints. Find all three treasures in a region for +1 maximum HP for every hero. Current party bonus +'+regions.filter((_,i)=>complete(i)).length+' HP.');
  const here=sites.find(s=>s.area===area)?.region;
  for(const i of [...regions.keys()].sort((a,b)=>Number(b===here)-Number(a===here))){
   const list=regional(i),n=list.filter(found).length;
   const line=entry(regions[i]+' · '+Math.round(n*100/3)+'%',n===3?'Complete · +1 HP':'Found '+n+' of 3');line.className='trail-progress';line.style.setProperty('--done',n*100/3+'%');
   for(const s of list)entry(found(s)?'◆ '+s.title+' · '+s.reward:(s.area===area?'Here · ':'')+['Chest','Puzzle','Hidden route'][s.kind],found(s)?s.story:s.clue);
  }
 }
 const icons=[
 '<path fill="#a45028" d="M3 11V7L6 4H24L27 7V11ZM3 12H27V21H3Z"/><path fill="#f3b44d" d="M6 4H9V21H6ZM21 4H24V21H21ZM12 10H18V16H12Z"/><path d="M15 12V14"/>',
 '<path fill="#76665e" d="M6 22L8 6L15 2L22 6L24 22Z"/><path fill="#ffcb60" d="M15 5L21 12L15 19L9 12Z"/><path fill="#3c7176" d="M15 9L18 12L15 15L12 12Z"/>',
 '<path fill="#986338" d="M1 19L7 7H23L29 19Z"/><path fill="#282239" d="M6 16L10 9H20L24 16Z"/><path stroke="#fac461" d="M10 14H20M12 11H18"/>'
 ];
 function mount(f){
  for(const s of sites){
   if(s.area!==f.area||found(s)||s.ready&&!s.ready())continue;
   const lane=floorOf(s.area,s.x,areas[s.area].feet);
   const y=clamp(s.y??lane.back+2,lane.back,lane.front);
   const el=document.createElement('span');
   el.className='prop trail-find';el.setAttribute('aria-hidden','true');
   el.style.cssText='left:'+s.x+'%;top:'+y+'%;z-index:'+Math.round(y*10-1);
   el.innerHTML='<svg viewBox="0 0 30 24" stroke="#361f26" stroke-width="1.5" stroke-linejoin="round">'+icons[s.kind]+'</svg>';
   view.append(el);
   f.spots.push({x:s.x,y,r:3.6,el,label:['Open chest','Inspect carving','Explore passage'][s.kind],when:()=>!found(s),act:()=>visit(s,el)});
  }
 }
 function visit(s,el){
  if(mode!=='field'||found(s))return;
  persistField();cancelAnimationFrame(raf);held.clear();field.drag=null;mode='trail';
  const box=document.createElement('dialog');
  box.className='trail-box';box.setAttribute('aria-labelledby','trail-title');
  box.innerHTML='<div class="trail-head"><small></small><button>Leave</button></div><h2 id="trail-title"></h2><p aria-live="polite"></p><div class="trail-board"></div><div class="trail-actions"></div>';
  const [head,title,msg,board,actions]=box.children;
  head.firstChild.textContent=regions[s.region]+' · '+['Cache','Puzzle','Hidden route'][s.kind];
  title.textContent=s.title;
  function close(){box.close();box.remove()}
  function leave(){close();backToField()}
  head.lastChild.onclick=leave;
  box.oncancel=e=>{e.preventDefault();leave()};
  box.onkeydown=e=>{e.stopPropagation();if(move&&e.key.startsWith('Arrow')){e.preventDefault();move(e.key)}};
  function action(label,fn){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;actions.append(b);return b;
  }
  let move;
  function collect(){
   if(found(s))return;
   move=null;el.remove();board.replaceChildren();actions.replaceChildren();
   const before=level();award(id(s),xp(s),s.reward,false);if(level()>before)pendingLevelUp=level();sfx('reward');
   title.textContent=s.reward+' · +'+xp(s)+' XP';
   msg.textContent=s.story+(complete(s.region)?' Region complete! Every hero gains 1 maximum HP.':'');
   action('Back to the road',leave).focus();
  }
  if(!s.kind){
   msg.textContent='A brass catch gives under your thumb. Inside, wrapped in oilcloth, lies a small treasure.';
   action('Take '+s.reward,collect);
  }else if(s.kind===1){
   let n=0;
   const prompt=prefix=>{msg.textContent=prefix+s.puzzle+'  ('+n+'/3)'};
   prompt('');
   s.moves.forEach((label,i)=>action(label,()=>{
    if(i!==s.order[n]){
     n=0;for(const b of actions.children)b.disabled=false;
     prompt('The mechanism resets. ');return;
    }
    sfx('switch');actions.children[i].disabled=true;
    if(++n===3)return collect();
    prompt('');actions.querySelector(':enabled').focus();
   }));
  }else{
   board.tabIndex=-1;const map=s.map.join('');let at=map.indexOf('S'),unlocked=false;
   const near=i=>Math.abs(i%5-at%5)+Math.abs(Math.floor(i/5)-Math.floor(at/5))===1;
   const names={S:'Entrance',K:s.key,G:s.boss||'Treasure', '.':'Path'};
   function draw(text){
    msg.textContent=text;board.replaceChildren();actions.replaceChildren();
    [...map].forEach((tile,i)=>{
     const b=document.createElement('button');b.type='button';
     b.disabled=tile==='#'||!near(i);b.className=tile==='#'?'rock':i===at?'traveller':tile==='G'?'vault':'';
     if(i===at)b.innerHTML='<span class="trail-rowan"></span>';
     else if(tile==='K'&&!unlocked)b.innerHTML='<svg viewBox="0 0 32 24"><path stroke="#ffcf69" stroke-width="4" fill="none" d="M14 12H29M26 12V18M21 12V16"/><circle cx="9" cy="12" r="6" fill="none" stroke="#ffcf69" stroke-width="4"/></svg>';
     else if(tile==='G')b.innerHTML=unlocked?'◆':'<svg viewBox="0 0 30 24" stroke="#301622">'+icons[0]+'</svg>';
     else b.textContent=tile==='#'?'':tile==='S'?'↩':'·';
     b.setAttribute('aria-label',(i===at?'Rowan':tile==='K'&&unlocked?'Path':names[tile]||'Wall')+' '+(i%5+1)+', '+(1+Math.floor(i/5)));
     b.onclick=()=>step(i);board.append(b);
    });
    if(box.open)board.focus({preventScroll:true});
    if(at===map.indexOf('G')&&unlocked){
     if(s.boss)action('Fight '+s.boss,()=>{close();fight(s)});
     else action('Open the chest',collect);
     actions.firstChild.focus();
    }
   }
   function step(i){
    if(!near(i)||!map[i]||map[i]==='#')return;
    at=i;
    if(map[i]==='K'&&!unlocked){unlocked=true;sfx('switch');return draw('The way is open. Reach the gold diamond.')}
    if(map[i]==='G')return draw(!unlocked?'Locked. Reach the key first.':s.boss?(s.region?'Greyback bites, then rakes the party. Bring Tessa’s Prepare. You can leave safely.':'Rowan and Mara face the Sluice Beetle. Guard its charge and strike the exposed shell. You can leave safely.'):'The last latch slides away.');
    draw(unlocked?'Reach the gold diamond.':'Reach the key to '+s.key.toLowerCase()+'.');
   }
   move=k=>step(at+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[k]||0));
   draw(s.place+' Tap an adjacent square or use arrows to reach the key.');
  }
  document.body.append(box);box.showModal();
  (actions.firstChild||board).focus();
 }
 // Separate fight definitions reuse the campaign's targeting and animation
 // rules without running its story setup or granting its progression flags.
 function fight(s,retry=false){
  startBattle(s.region?'greyback':'sluiceShell',{kind:s.region?'wolf':'gate',retry,mastery:true});
 }
 for(const s of sites.filter(s=>s.boss)){
  const wolf=!!s.region,base=wolf?FIGHTS.road:FIGHTS.vale;
  FIGHTS[wolf?'greyback':'sluiceShell']={...base,
   label:()=>s.title.toUpperCase()+' · '+s.boss.toUpperCase(),
   party:()=>wolf?['rowan','mara','tessa']:['rowan','mara'],
   setup(c,o){base.setup(c,{...o,practice:true,mastery:true})},
   classes:o=>[...base.classes(o),'trail-fight'],
   foes:o=>base.foes(o).map(f=>({...f,name:s.boss,short:s.boss,the:s.boss,hp:wolf?185:115})),
   plans(c){
    base.plans(c);
    const f=c.foes[0],p=f.plan;
    p.text=p.text.replace(/the Gate Beetle|the beetle|the wolf/gi,s.boss);
    if(wolf&&f.hp<=f.max/2&&p.act==='rake'){
     p.dmg=12;p.chip='Last stand → everyone';p.text='Greyback lashes out at everyone for 12 damage and bleeding.';
    }
    if(!wolf&&p.act==='snap'){p.dmg=15;p.chip='Iron shell · '+p.chip;p.text+=' Its iron jaws deal 15 damage.'}
   },
   retry:()=>fight(s,true),stepBack:()=>openField(s.area,null,'You retreat to the road. The passage is still open.'),
   async victory(){
    await victoryCard(s.boss+' retreats',[[id(s),xp(s),s.reward]],['good',s.story+(regional(s.region).every(t=>t===s||found(t))?' Region complete! +1 HP for every hero.':'')]);
    openField(s.area,null,s.reward+' recorded in the journal.');
   }
  };
 }
 return {mount,notes,bonus};
})();

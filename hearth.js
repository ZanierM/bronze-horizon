// Shared work. The same choices drive the field art, journal and return conversations.
const Hearth=(()=>{
 const sites={
  village:{x:57,y:64,w:14,ready:s=>s.joined&&s.v?.wheel,name:'The bakery pump',pair:['Mara','Rowan'],skill:'Fit the pump',task:'Help Mara fit a pump below the bakery.',
   start:'The mill water is running again. Ada still carries every bucket up from the steps.',
   choices:['Fill the trough','Feed the spout'],
   results:['Cart horses drink while their drivers queue for bread.','The bakers fill two pails in the time it takes to knead a loaf.'],
   scene:[['Mara','Hold the collar level. No, with your good hand.'],['Rowan','You remember which wrist I broke?'],['Mara','I signed your splint. You charged me a penny to deliver it back.']],
   reply:['Rowan','I kept that splint. Your first makers’ mark is still on it.']},
  saltVillage:{x:47,w:10.5,ready:s=>s.tessa&&['pell','wenna'].includes(s.saltmere?.recruit),name:'The blue awning',pair:['Tessa','Wenna'],skill:'Mix the wash',task:'Set up a clean dressing table between Nessa and Ossin.',
   start:'The salt gets into every cut. The rakers need a place to wash their hands before they go home.',
   choices:['Bind cut hands','Cool sore feet'],
   results:['Clean strips hang under the awning for the next shift.','The children bring cool water for the rakers’ feet.'],
   scene:[['Tessa','A clean strip for every finger. We’ll run short by noon.'],['Wenna','Take my apron. The blue hem is good linen.'],['Tessa','Then I’m keeping the pocket. You can teach me that stitch.']],
   reply:['Wenna','She sewed my pocket into her bag. Still keeps a biscuit in it for Pip.']},
  dGallery:{x:55,w:9,ready:s=>s.saltmere?.brine&&s.drowned?.ione,name:'Tam’s tide clock',pair:['Brine','Rowan'],skill:'Splice the float',task:'Rig a tide clock between the Mess and Abel.',
   start:'Tam lost a pair of boots to the tide. A float can show the children when the lower stair goes under.',
   choices:['Mark safe steps','Mark deep water'],
   results:['A white stair marks the last dry landing.','A red pennant gives the punters warning before the water falls.'],
   scene:[['Brine','You tie a good knot for a boy who hates boats.'],['Rowan','Wren taught me. We used to lower notes from our window.'],['Brine','Leave a loop at the bottom. Tam might have something to send up.']],
   reply:['Rowan','A note came up this morning. It just said “both boots dry”.']},
  cRow:{x:84,w:11,ready:s=>s.concord?.schedule&&s.saltmere?.brine,name:'The supper signal',pair:['Ilyan','Brine'],skill:'Tune the lamps',task:'Hang a silent signal east of the public stair.',
   start:'The crews can’t hear Marta over the shift bell. A puff of wind could turn the shutters without a sound.',
   choices:['Call the late shift','Call the boat crews'],
   results:['Amber lamps bring the late shift in for hot stew.','Sea-green lamps tell the deckhands a bowl is waiting.'],
   scene:[['Ilyan','Three short breaths. That was the drill.'],['Brine','Try one long one. Nobody here has to stand to attention.'],['Ilyan','One, then. Long enough for the steam to reach the windows.']],
   reply:['Brine','He sits with his back to the bell now. Yesterday he finished a whole bowl while it rang.']},
  fPost:{x:50,w:10,ready:s=>s.frostbell?.kit&&s.mage,name:'Kit’s wind wheel',pair:['Mara','Ilyan'],skill:'Set the sails',task:'Build a wind wheel between Kit and the traveller.',
   start:'Snow hides the far tower. Kit needs to know which way the wind is pulling before he steps onto the span.',
   choices:['Face the bridge','Face the post'],
   results:['Blue sails show the gusts to travellers setting out.','Red sails guide the returning watch through the snow.'],
   scene:[['Mara','I made the axle a hair too tight. Can you keep it turning?'],['Ilyan','I could. Then Kit would need me here every morning.'],['Mara','Pass me the file. You’re learning to say no.']],
   reply:['Ilyan','She left the file with Kit. He’s already taught two watchers to set the axle.']}
 };
 function project(a,s){
  const p=sites[a];
  if(a!=='saltVillage'||s.saltmere?.recruit!=='pell')return p;
  return {...p,pair:['Tessa','Pell'],scene:[['Pell','That strip’s still good. You can turn it over.'],['Tessa','Would you put a dirty sack round fresh grain?'],['Pell','Point taken. I’ve a roll of clean sailcloth under the seat.']],
   reply:['Pell','She keeps the first clean roll for me. I haven’t needed it in weeks.']}
 }
 // A second conversation teaches the pair to switch the installation without more materials.
 const second={
  village:['The horses know the sound already. One came without its driver.','Ada handed me the first loaf. I saved you half.','You signed the handle. Same crooked M you used to scratch into everything.'],
  saltVillage:['Your first knot held through two shifts.','I saw you kneel down and wash that old man’s feet.','I used to think helping meant bringing a whole wagon. Sometimes a clean rag will do.'],
  dGallery:['The children painted the steps white to match.','Even the old hands look for that red flag now.','Tam’s using the loop. There’s a scrap of paper on it.'],
  cRow:['The late shift brought their own spoons this time.','A boat came in without a single oar knocking. They saw our light.','Hear that? A roomful of people eating at their own pace.'],
  fPost:['A woman waited for the blue sails to slow. She made the crossing dry.','Kit spotted the red sails before he could see the roof.','He filed the axle himself this morning. You taught him well.']
 };
 const picked=(s,a)=>[1,2].includes(s.hearth?.[a])?s.hearth[a]:0;
 const count=s=>Object.keys(sites).filter(a=>picked(s,a)).length;
 const sheet={Mara:'maraSteps',Rowan:'townSteps',Tessa:'tessaSteps',Brine:'salt-brine-steps',Ilyan:'ilyanSteps',Pell:'pellSteps',Wenna:'wennaSteps'};
 function needsFor(a){
  if(!sites[a]?.ready(state))return [];
  const local={village:'salt-child-steps',saltVillage:'city-worker-steps',dGallery:'salt-netter-steps',cRow:'city-carter-steps',fPost:'city-worker-steps'};
  return [local[a],...project(a,state).pair.flatMap(h=>[sheet[h],HEROES[h.toLowerCase()].face])].filter(k=>art[k])
 }
 function notes(s,note,job){
  for(const [a,p] of Object.entries(sites)){
   const n=picked(s,a);
   if(n)note(true,p.name,project(a,s).pair.join(' and ')+' · '+p.results[n-1]);
   else if(p.ready(s))job(a,p.task)
  }
 }
 function mount(f){
  const a=f.area,p=project(a,state);
  if(!p?.ready(state))return;
  const n=picked(state,a),y=p.y??areas[a].feet;
  const el=prop('shared-work',p.x,y-3,p.w,'',Math.round((y-5)*10));
  const sky=LivingWorld.conditions(a);
  function paint(choice){
   el.replaceChildren(HearthArt.scene(a,choice,sky));
   el.dataset.site=a;el.dataset.built=String(choice);
   if(choice)HearthArt.animate(el,a,choice,sky)
  }
  paint(n);
  if(n)HearthArt.street(a,n,sky,count(state)===5);
  if(state.friendships?.[a]===true)HearthArt.badge(el);
  const label=n?p.name:p.pair[0]+' · '+p.skill;
  f.spots.push({x:p.x,y,r:4.2,el,label,hint:n?p.results[n-1]:p.task,act:()=>{
   persistField();held.clear();cancelAnimationFrame(raf);f.prompt.hidden=true;
   view.classList.add('work-scene');
   const back=()=>{view.classList.remove('work-scene');backToField()};
   const team=p.pair.join(' & ');
   if(n){
    const lines=[['',p.results[n-1]],p.reply];
    if(a==='dGallery')lines.push(['Brine',tide()==='low'?'The float is down. The engine hatch is clear.':'The float is up. Take the punt to the high shelves.']);
    if(a==='fPost'&&state.frostbell.haul)lines.push(['Kit',state.frostbell.haul==='families'?'The little ones count each turn from the stove.':'I wait for a lull to take the letters down.']);
    const bonded=state.friendships?.[a]===true;
    const finish=()=>{
     if(bonded)return back();
     state.friendships={...state.friendships,[a]:true};save();
     HearthArt.badge(el);sfx('ring');
     view.classList.remove('work-scene');
     backToField(team+' · You can now change the setup together.')
    };
    if(!bonded){
     const memory=second[a];
     lines.splice(1,0,[p.pair[0],memory[n-1]],[p.pair[1],memory[2]]);
     return cityLines(lines,finish)
    }
    mode='dialog';
    return controls(team,p.name,p.results[n-1],[
     [p.choices[2-n],()=>work(3-n)],['Talk',()=>cityLines(lines,back)],['Leave',back]])
   }
   function choose(){
    mode='dialog';controls(team,p.name,p.start,[...p.choices.map((name,i)=>[name,()=>work(i+1)]),['Leave',back]]);
   }
   function work(choice){
    mode='travel';controls(team,p.name,p.skill,[]);
    const people=p.pair.map((h,i)=>{
     const actor=walker('helper-'+i,sheet[h],f.x,f.y,areas[a].size);
     actor.classList.add('workmate');return actor
    });
    const hidden=[f.hero,...f.followers];hidden.forEach(h=>h.style.visibility='hidden');
    const tool=HearthArt.tool(a);el.append(tool);
    const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1450;
    let built=false;
    function frame(now){
     if(field!==f||mode!=='travel')return;
     const t=duration?clamp((now-start)/duration,0,1):1;
     people.forEach((actor,i)=>{
      const side=i?1:-1,u=Math.min(1,t*2.4),end=p.x+side*p.w*.51;
      place(actor,f.x+(end-f.x)*u,y-1+Math.round(1.6*Math.sin(Math.PI*clamp((t-.42)*3,0,1))),u<1?Math.sign(end-f.x)||1:-side,u<1?Math.floor(t*18)%4:1,1)
     });
     if(!built){
      const swing=clamp((t-.38)/.32,0,1);
      tool.style.opacity=String(Math.min(1,swing*5));
      tool.style.transform='rotate('+(-26+62*Math.pow(Math.sin(Math.PI*swing*1.5),2))+'deg)'
     }
     if(!built&&t>=.7){built=true;paint(choice);sfx(a==='village'?'switch':'ring')}
     if(t<1)return requestAnimationFrame(frame);
     state.hearth={...state.hearth,[a]:choice};
     if(!n)award('hearth/'+a,15,p.name,false);
     save();
     cityLines([...(n?[]:p.scene),['',p.results[choice-1]]],()=>{
      openField(a,null,team+(n?' · ':' · +15 XP · ')+count(state)+'/5 projects')
     })
    }
    requestAnimationFrame(frame)
   }
   choose()
  }})
 }
 return {mount,needsFor,notes,count,sites,picked,project}
})();

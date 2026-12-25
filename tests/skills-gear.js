// Every skill and every piece of gear does what its text says. Usage: node tests/skills-gear.js
// Plays single commands in a bare two-foe fight, once with the upgrade and once without, and compares the outcome.
// Fails if a skill or a piece of gear has no check here, so a new one can't be added untested.
const {boot}=require('./h.js');
(async()=>{
 const {browser,page,errors}=await boot({save:null});
 const out=await page.evaluate(async()=>{
  // Waits end at once: only the numbers matter here.
  const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>q.shift()?.();
  window.setTimeout=(f,ms,...a)=>{q.push(()=>f(...a));ch.port2.postMessage(0);return 0};
  window.motion=async()=>{};window.strike=async(from,to,type,contact,recover)=>{contact?.();recover?.()};window.advance=()=>{};
  const DUMMY={act:'none',danger:false,chip:'Waiting'},results=[],seen=new Set();
  FIGHTS.sandbox={...FIGHTS.road,party:()=>[...window.LINE],bench:()=>window.BENCH||[],setup(){},label:()=>'Practice',bg:()=>'grain',heroAt:i=>[10+i*12,24,34],endRound(){},plans(c){c.foes.forEach(f=>f.plan={...DUMMY})},
   foes:()=>[0,1].map(i=>({k:'dummy',uid:'d'+i,name:'Dummy '+i,the:'dummy '+i,short:'Dummy',hp:400,art:'wolf',x:60+i*10,bottom:26,h:30,cls:[],row:'front'})),
   afterHit(c,H,cmd,f,lines){if(cmd==='skill'&&H.id==='ilyan'&&f.plan.windup)interrupt(f)},victory(){},intent:()=>'',tip:()=>'',hint:()=>'',foeTags:()=>'',foeTurn:()=>false,defeatText:'',stepBack(){},retry(){}};
  // on: skills by hero; gear: item indices by hero; line: who fights.
  async function fight({line,on={},gear={},bench=[],tech={},level=8}){
   state=fresh();migrateSave();Object.assign(state,{joined:true,mage:true,tessa:true,ch3done:true,xp:2150});state.saltmere={arrived:1,brine:1,recruit:line.includes('wenna')||bench.includes('wenna')?'wenna':'pell',done:1};state.v.level=level;
   state.tech=tech;for(const h in on)state.skills[h]=on[h];
   for(const h in gear){const i=gear[h],item=Outfitter.kit(h)[i];state.kit={...state.kit,[h]:{stock:{[i]:1},worn:{[item[0]]:i}}};if(item[5])state.xpGot.push(item[5])}
   window.LINE=line;window.BENCH=bench;combat=null;startBattleNow('sandbox',{});const c=combat;
   for(let i=0;i<400&&!(mode==='encounter'&&!busy&&c.step);i++)await new Promise(r=>setTimeout(r,0));
   const who=id=>c.heroes.findIndex(h=>h.id===id);
   return {c,H:id=>c.heroes[who(id)],F:c.foes,
    do:async(id,cmd,t=0)=>{c.actor=who(id);busy=false;mode='encounter';await act(cmd,t);busy=false},
    hit:async(id,dmg,more={},f=0)=>{const lines=[];c.foes[f].plan={act:'strike',t:who(id),dmg,chip:'Strike',...more};await foeAttack(c,c.foes[f],lines);return lines.join(' ')},
    cd:id=>c.cd[who(id)],guard:id=>{c.guards[who(id)]=true}};
  }
  const WIND={act:'sweep',windup:true,danger:true,chip:'Wind-up',t:0,dmg:20};
  // check(kind, name, setup, measure): measure returns a number or a flag; want compares [with, without].
  async function check(name,cfg,run,want){try{
   seen.add(name);const {on,gear,...rest}=cfg,vals=[];
   for(const use of [true,false])vals.push(await run(await fight({...rest,...(use?{on,gear}:{on:cfg.base||{}})})));
   results.push([want(...vals),name,vals])}catch(e){results.push([false,name,e.message])}
  }
  const more=n=>(a,b)=>a-b===n,yes=(a,b)=>!!a&&!b;
  const lost=async(k,fn,f=0)=>{const was=k.F[f].hp;await fn();return was-k.F[f].hp};
  const line=['rowan','mara','ilyan','tessa'],R=(...s)=>({line,on:{rowan:s}}),M=(...s)=>({line,on:{mara:s}}),I=(...s)=>({line,on:{ilyan:s}}),T=(...s)=>({line,on:{tessa:s}});
  const cover=async(k,dmg,o)=>{await k.do('rowan','cover');return k.hit('mara',dmg,o)};
  // Rowan
  await check('Brace',R('Brace'),async k=>{await cover(k,20,{attach:'flat'});return !k.H('rowan').down},yes);
  await check('Bulwark',R('Brace','Bulwark'),async k=>{const w=k.H('rowan').hp;await cover(k,26);return w-k.H('rowan').hp},(a,b)=>a===7&&b===13);
  await check('Shield of the Road',R('Brace','Bulwark','Shield of the Road'),async k=>{await cover(k,20);const w=k.H('mara').hp;await k.hit('mara',20,{},1);return k.H('mara').hp===w},yes);
  await check('Riposte',R('Riposte'),async k=>lost(k,()=>cover(k,10)),(a,b)=>a===14&&b===8);
  await check('Rebuke',R('Riposte','Rebuke'),async k=>{await cover(k,10);return lost(k,()=>k.do('mara','attack'))},more(5));
  await check('Second Wind',R('Riposte','Rebuke','Second Wind'),async k=>{k.H('mara').hp=20;await cover(k,10);return k.H('mara').hp},(a,b)=>a===28&&b===20);
  // Mara
  await check('Split Shell',M('Split Shell'),async k=>{k.F[0].shell=true;const d=await lost(k,()=>k.do('mara','attack'));return [d,k.F[0].shell]},(a,b)=>a[0]>b[0]*1.8&&a[1]&&b[1]);
  await check('Deep Crack',M('Split Shell','Deep Crack'),async k=>{await k.do('mara','skill');k.c.weak=0;return lost(k,()=>k.do('rowan','attack'))},more(3));
  await check('Shatter',M('Split Shell','Deep Crack','Shatter'),async k=>{k.F[0].aff='forge';return lost(k,()=>k.do('mara','skill'))},more(10));
  await check('Ringing Blow',M('Ringing Blow'),async k=>{await k.do('mara','skill');const w=k.H('rowan').hp;await k.hit('rowan',20);return w-k.H('rowan').hp},(a,b)=>a===14&&b===20);
  await check('Aftershock',M('Ringing Blow','Aftershock'),async k=>{await k.do('mara','skill');await k.hit('rowan',20);const w=k.H('rowan').hp;await k.hit('rowan',20);return w-k.H('rowan').hp},(a,b)=>a===14&&b===20);
  await check('Concussion',M('Ringing Blow','Aftershock','Concussion'),async k=>{k.F[0].plan={...WIND};await k.do('mara','skill');return k.F[0].plan.act==='none'},yes);
  // Ilyan
  await check('Cutting Wind',I('Cutting Wind'),async k=>{k.F[0].plan={...WIND};await k.do('ilyan','skill');return lost(k,()=>k.do('rowan','attack'))},more(6));
  await check('Tempest',I('Cutting Wind','Tempest'),async k=>{k.F[0].exposed=true;return lost(k,()=>k.do('ilyan','skill'))},more(10));
  await check('Squall',I('Cutting Wind','Tempest','Squall'),async k=>lost(k,()=>k.do('ilyan','skill'),1),(a,b)=>a>=5&&b===0);
  await check('Quick Breath',I('Quick Breath'),async k=>{k.F[0].plan={...WIND};await k.do('ilyan','skill');return k.cd('ilyan')===0},yes);
  await check('Windward',I('Quick Breath','Windward'),async k=>{k.F[0].plan={act:'strike',t:3,dmg:20,chip:'x'};await k.do('ilyan','skill');const w=k.H('tessa').hp;await k.hit('tessa',20);return w-k.H('tessa').hp},(a,b)=>a===10&&b===20);
  await check('Tailwind',I('Quick Breath','Windward','Tailwind'),async k=>{await k.do('ilyan','skill');return lost(k,()=>k.do('rowan','attack'))},more(6));
  // Tessa
  const kit={tessa:'Field Kit'};
  await check('Strong Mend',{...T('Strong Mend'),tech:kit},async k=>{k.H('mara').hp=10;k.H('rowan').hp=k.H('rowan').max-30;const r=k.H('rowan').hp;await k.do('tessa','skill');return [k.H('mara').hp-10,k.H('rowan').hp-r]},(a,b)=>a[0]-b[0]===10&&a[1]===b[1]);
  await check('Quick Hands',{...T('Strong Mend','Quick Hands'),tech:kit},async k=>{await k.do('tessa','skill');await k.hit('mara',12,{bleed:true});return !k.H('mara').bleed},yes);
  await check('Second Chance',{...T('Strong Mend','Quick Hands','Second Chance'),tech:kit},async k=>{k.H('mara').hp=0;await k.do('tessa','skill');return k.H('mara').hp>0},yes);
  await check('Thick Satchel',T('Thick Satchel'),async k=>{k.H('mara').hp=20;await k.do('tessa','prepare');return k.H('mara').hp},more(4));
  await check('Staff Work',T('Thick Satchel','Staff Work'),async k=>{k.H('mara').hp=20;k.F[0].exposed=true;await k.do('tessa','attack');return k.H('mara').hp},more(8));
  await check('Inoculate',T('Thick Satchel','Staff Work','Inoculate'),async k=>{await k.do('tessa','prepare');await k.hit('mara',12,{bleed:true});await k.hit('mara',12,{bleed:true});return !k.H('mara').bleed},yes);
  // Brine
  const coast=['rowan','brine','pell','tessa'],B=(...s)=>({line:coast,on:{brine:s}}),P=(...s)=>({line:coast,on:{pell:s}});
  await check('Long Line',B('Long Line'),async k=>{k.F[0].exposed=true;return lost(k,()=>k.do('brine','skill'))},more(8));
  await check('Quick Reel',B('Long Line','Quick Reel'),async k=>{k.F[0].plan={...WIND};await k.do('brine','skill');return k.cd('brine')===0},yes);
  await check('Reel In',B('Long Line','Quick Reel','Reel In'),async k=>{await k.do('brine','skill');return k.F[0].stunned},yes);
  await check('Sea Legs',B('Sea Legs'),async k=>{k.guard('brine');await k.hit('brine',20);return lost(k,()=>k.do('brine','attack'))},more(8));
  await check('Boarding Hook',B('Sea Legs','Boarding Hook'),async k=>{k.F[0].plan={...WIND};await k.do('brine','attack');const w=k.H('rowan').hp;await k.hit('rowan',20);return w-k.H('rowan').hp},(a,b)=>a===14&&b===20);
  await check('Anchor',B('Sea Legs','Boarding Hook','Anchor'),async k=>{await k.hit('brine',10,{attach:'flat'});return !k.H('brine').down},yes);
  // Pell
  const sack={tech:{pell:'Grain Sack'}};
  await check('Strong Back',P('Strong Back'),async k=>{k.F[0].dazed=1;return lost(k,()=>k.do('pell','attack'))},more(7));
  await check('Heavy Sack',{...P('Strong Back','Heavy Sack'),...sack},async k=>{k.F[0].plan={...WIND};await k.do('pell','skill');return k.F[0].plan.act==='none'},yes);
  await check('Landslide',{...P('Strong Back','Heavy Sack','Landslide'),...sack},async k=>lost(k,()=>k.do('pell','skill'),1),(a,b)=>a>=14&&b===0);
  await check('Thick Coat',P('Thick Coat'),async k=>{k.H('tessa').hp=20;await k.do('pell','guard');await k.hit('tessa',20);return k.H('tessa').hp},(a,b)=>a===10&&b===0);
  await check('Teamster',P('Thick Coat','Teamster'),async k=>{k.c.cd[2]=2;k.guard('pell');await k.hit('pell',20);return k.c.cd[2]},(a,b)=>a===1&&b===2);
  await check('Iron Axle',{...P('Thick Coat','Teamster','Iron Axle'),tech:{pell:'Cart Shield'}},async k=>{await k.do('pell','skill');await k.hit('rowan',10,{attach:'flat',bleed:true});return !k.H('rowan').down&&!k.H('rowan').bleed},yes);
  // Wenna
  const harbour=['rowan','brine','wenna','tessa'],W=(...s)=>({line:harbour,on:{wenna:s}});
  const knife={tech:{wenna:Object.keys(TECH.wenna).find(t=>!['Rally','Strike Call'].includes(t))}};
  await check('Gutting Stroke',W('Gutting Stroke'),async k=>{k.F[0].exposed=true;return lost(k,()=>k.do('wenna','attack'))},more(7));
  await check('Fillet',W('Gutting Stroke','Fillet'),async k=>{k.F[0].hp=150;return lost(k,()=>k.do('wenna','attack'))},more(6));
  await check('Open Wound',{...W('Gutting Stroke','Fillet','Open Wound'),...knife},async k=>{await k.do('wenna','skill');k.F[0].exposed=false;return lost(k,()=>k.do('rowan','attack'))},more(6));
  await check('Quick Call',{...W('Quick Call'),tech:{wenna:'Rally'}},async k=>{k.F[0].exposed=true;await k.do('wenna','skill');return k.cd('wenna')===0},yes);
  await check('Weathered',W('Quick Call','Weathered'),async k=>{k.guard('wenna');await k.hit('wenna',20);return lost(k,()=>k.do('rowan','attack'))},more(5));
  await check('Quay Call',{...W('Quick Call','Weathered','Quay Call'),tech:{wenna:'Rally'}},async k=>{k.H('rowan').hp=20;await k.do('wenna','skill');return k.H('rowan').hp},more(6));
  // ── Gear ──
  const G=(h,i,more={})=>({line,gear:{[h]:i},...more}),stat=(h,f)=>async k=>k.H(h)[f];
  await check('gear 0',G('rowan',0),async k=>{k.F[0].exposed=true;return lost(k,()=>k.do('rowan','attack'))},more(5));
  await check('gear 2',G('mara',2),async k=>[await lost(k,()=>k.do('mara','skill')),k.H('mara').atk],(a,b)=>a[0]>b[0]&&a[1]===b[1]-3);
  await check('gear 3',G('rowan',3),async k=>{const h=k.H('rowan');h.hp=20;await k.do('rowan','guard');await k.do('rowan','guard');return [h.hp,h.max]},(a,b)=>a[0]===26&&b[0]===20&&a[1]-b[1]===4);
  await check('gear 4',G('rowan',4),async k=>[k.H('rowan').max,k.H('rowan').atk],(a,b)=>a[0]-b[0]===14&&a[1]-b[1]===-2);
  await check('gear 5',G('rowan',5),async k=>{await k.hit('rowan',5,{bleed:true});return !k.H('rowan').bleed},yes);
  await check('gear 6',G('rowan',6),async k=>{k.guard('rowan');await k.hit('rowan',10);return lost(k,()=>k.do('rowan','attack'))},more(5));
  await check('gear 7',G('rowan',7),async k=>{k.F[0].aff='wild';return lost(k,()=>k.do('rowan','attack'))},(a,b)=>a-b>=3);
  await check('gear 8',G('rowan',8),async k=>{const h=k.H('rowan');h.hp=40;await k.hit('rowan',10);const w=h.hp;await k.hit('rowan',10);const x=h.hp;await k.hit('rowan',10);return [w-x,x-h.hp]},(a,b)=>a[0]===5&&a[1]===10&&b[0]===10);
  await check('gear 9',G('rowan',9),async k=>{const w=k.c.focus.points;await k.do('rowan','cover');return k.c.focus.points-w},more(1));
  await check('gear 13',G('rowan',13),async k=>{k.F[0].plan={...WIND};return lost(k,()=>k.do('rowan','attack'))},more(6));
  await check('gear 15',{line,bench:['brine'],gear:{brine:15}},async k=>{k.c.bench[0].hp=30;await k.do('rowan','tag:0');const h=k.H('brine'),hp=h.hp;return [hp,await lost(k,()=>k.do('brine','attack'))]},(a,b)=>a[0]-b[0]===10&&a[1]-b[1]===5);
  await check('gear 23',G('rowan',23),async k=>{k.guard('rowan');const w=k.H('rowan').hp;await k.hit('rowan',20);return w-k.H('rowan').hp},(a,b)=>a===5&&b===10);
  await check('legend rowan',G('rowan',25),async k=>lost(k,()=>cover(k,10)),more(6));
  await check('legend mara',G('mara',25),async k=>{k.F[0].aff='forge';return lost(k,()=>k.do('mara','attack'))},more(6));
  await check('legend ilyan',G('ilyan',25),async k=>{k.F[0].plan={...WIND};return lost(k,()=>k.do('ilyan','skill'))},more(8));
  await check('legend tessa',{...G('tessa',25),tech:kit},async k=>{k.H('mara').hp=10;await k.do('tessa','skill');return k.H('mara').hp},more(5));
  await check('legend brine',{line:coast,gear:{brine:25}},async k=>{k.F[0].hp=300;return lost(k,()=>k.do('brine','skill'))},more(7));
  await check('legend pell',{line:coast,gear:{pell:25}},async k=>{k.H('pell').hp=20;await k.do('pell','guard');await k.do('pell','guard');return k.H('pell').hp},more(8));
  await check('legend wenna',{line:harbour,gear:{wenna:25},tech:{wenna:'Rally'}},async k=>{await k.do('wenna','skill');return lost(k,()=>k.do('rowan','attack'))},more(3));
  const relic=t=>26+Hunts.relics.findIndex(r=>r[7].trait===t);
  await check('ratchet',G('rowan',relic('ratchet')),async k=>{k.H('rowan').hp=20;await k.do('rowan','guard');return k.H('rowan').hp},more(4));
  await check('pin',G('rowan',relic('pin')),async k=>{const atk=k.H('rowan').atk;return await lost(k,()=>k.do('rowan','attack'))-atk},more(4));
  await check('lens',G('rowan',relic('lens')),async k=>{k.F[0].plan={...WIND};return await lost(k,()=>k.do('rowan','attack'))-k.H('rowan').atk},more(4));
  await check('knife',G('rowan',relic('knife')),async k=>{k.F[0].hp=300;return await lost(k,()=>k.do('rowan','attack'))-k.H('rowan').atk},more(3));
  await check('haven',G('rowan',relic('haven')),async k=>{const w=k.H('rowan').hp;await k.hit('rowan',10);return w-k.H('rowan').hp},more(-1));
  await check('bell',G('rowan',relic('bell')),async k=>{k.H('rowan').hp=10;return await lost(k,()=>k.do('rowan','attack'))-k.H('rowan').atk},more(4));
  await check('foil',G('mara',relic('foil')),async k=>{k.F[0].aff=null;return lost(k,()=>k.do('mara','skill'))},(a,b)=>a>b);
  await check('canticle',G('rowan',relic('canticle')),async k=>{k.F[0].exposed=true;return await lost(k,()=>k.do('rowan','attack'))-k.H('rowan').atk},more(5));
  await check('gear 34',G('rowan',34),async k=>{k.H('rowan').hp=20;await k.do('rowan','guard');return k.H('rowan').hp},more(3));
  // Nothing untested.
  const skills=Object.values(TREE).flatMap(t=>t.paths.flatMap(p=>p.tiers.map(n=>n.name)));
  const gear=Outfitter.kit('rowan').flatMap((it,i)=>!it||i===25?[]:i>=26&&i<34?[it[7].trait]:['gear '+i]);
  results.push([[...skills,...gear].every(n=>seen.has(n)),'every skill ('+skills.length+') and piece of gear ('+gear.length+') has a check',[...skills,...gear].filter(n=>!seen.has(n))]);
  return results
 });
 let bad=0;for(const [ok,name,vals] of out){if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+'  '+JSON.stringify(vals))}
 console.log('errors',errors);await browser.close();process.exit(bad||errors.length?1:0)
})();

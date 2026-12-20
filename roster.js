// Distinct field-guide identities can share combat rules. Never key a move or a
// reward on the display name. The frame keys also feed each area's preload list.
for(const [id,poseFor] of Object.entries({
 reedhorn:p=>p.tell==='exposed'?2:p.tell==='shell'?1:0,
 shore:()=>0,boom:p=>p.act==='strike'?1:0,
 grey:p=>p.act==='latch'?1:0,pale:p=>p.act==='latch'?1:0,
 weed:p=>p.act==='strike'?1:0,flare:p=>p.act==='flare'?1:0,
 guard:p=>p.windup?1:0
})){
 const key='roster-'+id;
 FRAMESETS[key]={n:3,top:0};
 FRAME_OF[key]=key;
 FOE_POSE[key]=poseFor;
 for(let i=0;i<3;i++)art[key+'-'+i]='assets/roster/'+id+'-'+i+'.png?v=19a2';
 art[key]=art[key+'-0'];
}

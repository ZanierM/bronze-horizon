// 32-pixel road and 64-pixel inventory tiles, in reading order. Decorative art always accompanies a text label.
const RoadArt=(()=>{
 const names=["box0_0","box0_1","box0_2","box1_0","box1_1","box1_2","box2_0","box2_1","box2_2","box3_0","box3_1","box3_2","box4_0","box4_1","box4_2","spot0","spot1","spot2","spot3","spot4","spot5","spot6","spot7","spot8","spot9","loot0","loot1","loot2","loot3","loot4","loot5","loot6","loot7","loot8","loot9","loot10","loot11","loot12","loot13","loot14","net","bark","gull","stores","cloth","lavender","whistle","hardtack","salve","ration","crewlist","coin","key","rock","beetle","beast","back","talk","glint","left","right","rowan0","rowan1","rowan2","mara0","mara1","mara2","ilyan0","ilyan1","ilyan2","tessa0","tessa1","tessa2","pell0","pell1","pell2","wenna0","wenna1","wenna2","brine0","brine1","brine2","coat0","coat1","coat2","clasp","band","knot","charm","seal0","seal1","seal2","seal3","seal4","seal5","seal6","seal7","seal8","seal9","seal10","seal11","seal12","seal13","seal14","seal15"];
 const treasury=["rowan0","rowan1","rowan2","mara0","mara1","mara2","ilyan0","ilyan1","ilyan2","tessa0","tessa1","tessa2","pell0","pell1","pell2","wenna0","wenna1","wenna2","brine0","brine1","brine2","coat0","coat1","coat2","clasp","band","knot","charm","loot0","loot1","loot2","loot3","loot4","loot5","loot6","loot7","loot8","loot9","loot10","loot11","loot12","loot13","loot14","net","bark","gull","stores","cloth","lavender","whistle","hardtack","salve","ration","coin","crewlist","seal0","seal1","seal2","seal3","seal4","seal5","seal6","seal7","seal8","seal9","seal10","seal11","seal12","seal13","seal14","seal15","plate","shell"];
 const tile=(id,cls='')=>{
  const i=treasury.indexOf(id);
  if(i>=0)return '<i aria-hidden="true" class="road-art treasury '+cls+'" data-art="'+id+'" style="--u:'+((i%8)*100/7)+'%;--v:'+(Math.floor(i/8)*100/9)+'%"></i>';
  // Chests (region, then shut, full or empty) and the finger signs are painted, on their own sheet.
  const box=/^box(\d)_(\d)$/.exec(id),cell=box?[+box[1],+box[2]]:{left:[5,0],right:[5,1]}[id];
  if(cell)return '<i aria-hidden="true" class="road-art chest '+cls+'" data-art="'+id+'" style="--u:'+cell[0]*20+'%;--v:'+cell[1]*50+'%"></i>';
  const n=names.indexOf(id);
  if(n<0)throw Error('Unknown road sprite '+id);
  return '<i aria-hidden="true" class="road-art '+cls+'" data-art="'+id+'" style="--u:'+((n%12)*100/11)+'%;--v:'+(Math.floor(n/12)*100/11)+'%"></i>';
 };
 return {tile};
})();

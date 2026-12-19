'use strict';
// Advanced rematches keep each trainer's last partner. No team generation
// depends on the player's party, random draws, or visit order.
const routeRematch=(()=>{
 // Ordered by trainer number, 20 through 45. Each new lead is local,
 // and each lead/ace pairing is distinct on its island.
 const recruits=[
  [12,55,18,225,146,16,154,222,61,10,14,142,58,58,18,55,225,154,222,16,61,142,10,146,12,10],
  [67,70,170,162,12,7,14,10,234,64,18,26,20,158,231,70,170,231,14,7,10,234,64,18,26,158],
  [34,22,182,178,19,36,240,76,174,243,4,20,73,38,20,182,178,38,36,19,174,243,73,76,22,34],
  [30,194,252,190,42,228,1,14,186,24,21,82,85,252,190,42,1,85,228,24,186,21,30,194,14,82],
  [26,202,237,25,37,249,34,198,91,88,150,46,12,26,202,237,12,25,88,198,37,150,91,46,34,249],
  [37,21,42,27,261,35,166,206,94,97,28,255,40,42,37,27,21,261,35,206,94,28,40,97,255,166],
  [27,41,246,16,264,79,210,100,214,32,47,41,32,246,27,264,79,100,210,47,41,214,214,16,27,264],
  [270,48,9,6,267,273,27,44,103,45,258,218,42,3,106,9,270,267,273,6,106,103,45,44,258,3]
 ];
 const hints=[
  'Quick moves get a lift in the updraft.',
  'Watch the third turn. Tide partners recover a little health.',
  'Below half health, every hit lands harder here.',
  'Use the same attack twice and the roots will soften the second hit.',
  'Guard my heavy hits if you want to keep your charge.',
  'Switch out a slowed partner before the ice makes the next hit hurt.',
  'The first hit on a fresh arrival does half damage in the dusk.',
  'A charged attack can heal its user here. Save one for a close finish.'
 ];
 const milestones={
  3:['brew',1,'Moon nectar'],6:['seed',1,'Wake seed'],
  12:['prism',2,'Prism crystals'],18:['prism',3,'Prism crystals'],26:['prism',5,'Prism crystals']
 };
 const valid=(n,i)=>Number.isInteger(i)&&!!recruits[i]&&Number.isInteger(n)&&n>=roadPatrol.FIRST&&n<roadPatrol.FIRST+roadPatrol.COUNT;
 const key=n=>'trainerElite'+n+'-';
 const won=(n,i=S.i)=>valid(n,i)&&!!S?.flags&&has(key(n),i);
 function count(i=S.i){
  let wins=0;
  for(let j=0;j<roadPatrol.COUNT;j++)if(won(roadPatrol.FIRST+j,i))wins++;
  return wins
 }
 function evolved(id,lv){
  while(ev[id]&&ev[id]<=lv&&id<speciesTotal)id++;
  return id
 }
 function data(n,i=S.i){
  if(!valid(n,i))return null;
  const d=roadPatrol.data(n,i),level=Math.min(60,d.level+2),ace=evolved(d.ids.at(-1),level);
  // startBattle places all but the final partner one level below the ace.
  const lead=evolved(recruits[i][n-roadPatrol.FIRST],level-1),ids=[lead];
  if(d.ids.length===3){
   const other=d.ids.slice(0,2).map(id=>evolved(id,level-1));
   ids.push(other.find(id=>affinity[id]!==affinity[lead]&&affinity[id]!==affinity[ace])??other[0])
  }
  ids.push(ace);
  const line='This time '+names[lead]+' takes the lead. '+hints[i];
  return {...d,ids,level,line}
 }
 // Called from the advanced road win branch. The normal end-of-battle save
 // commits both the prizes and the flag in one game snapshot.
 function claim(n){
  if(!valid(n,S.i)||!has('trainer'+n+'-')||won(n))return '';
  flag(key(n));S.items.tonic++;
  const wins=count(),bonus=milestones[wins];
  let note='1 Nectar. '+wins+'/'+roadPatrol.COUNT+' advanced rematches won on '+areas[S.i].n+'.';
  if(bonus){
   const [item,amount,name]=bonus;
   S.items[item]+=amount;
   note+=' You also earned '+amount+' '+name+'.'
  }
  return note
 }
 return {data,won,count,claim,milestones}
})();

choice=1;newAdventure();pass();S.crests=8;S.ride='';
const coast=[],vault=[];
for(let i=0;i<8;i++){
 travel(i);
 for(let tally of [coast,vault]){
  if(tally===vault)enterVault();
  let points=[[S.x,S.y]],seen=new Set([S.y*W+S.x]);
  for(let [a,b] of points)for(let [u,v]of dirs){
   let x=a+u,y=b+v,j=y*W+x;
   if(passable(x,y)&&!seen.has(j)){seen.add(j);points.push([x,y])}
  }
  tally.push(seen.size)
 }
}
// Compare connected ground after the river opens with the pre-expansion maps.
// Exclude disconnected pockets, water and areas reachable only using a mount.
const oldCoast=[2117,2088,2108,2114,2094,2051,2035,2087];
const oldVault=[452,461,436,456,446,446,450,459];
const sum=a=>a.reduce((v,n)=>v+n,0);
for(let i=0;i<8;i++){
 assert.ok(coast[i]>oldCoast[i]*4);
 assert.ok(vault[i]>oldVault[i]*4)
}
console.log('Reachable on foot across eight islands. Coasts',sum(oldCoast),'to',sum(coast),'Vaults',sum(oldVault),'to',sum(vault));

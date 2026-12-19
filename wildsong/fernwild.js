'use strict';
// The six groves share the original coast, including its terrain, trainer flags and ferry.
const atFern=()=>onMainland()&&S.i===3;
const grove=()=>S.fern??={};
const canopyArt=(k,p='r')=>'fern/'+p+k+'.webp';
const fernHomes=['Fern nursery • Ferns','Raise Niblit to Lv. 27','Suncomb farm • Hives','Raise Bumblet to Lv. 28','Wishing Mill • Falls','Raise Ottle to Lv. 30','Caplight • Mushrooms','Raise Spuddle to Lv. 29','Fernwild • Find four petals in the treetops and return to the Hollow Crown with the Grove Crest.'];
castNames.push('Linn','Bee Marla','Sorrel','Etta','Pipkin','Penn','Little Linn','Little Kit','Linn');
const groves=[
 ['kettle','Kettle House',35,53,6.45,6.1,75],
 ['suncomb','Suncomb farm',18,65,5.6,5.1,76],
 ['nurseryFern','Fern nursery',42,91,6,5.1,77],
 ['wishmill','Wishing Mill',80,79,6.2,5.2,78],
 ['caplight','Caplight',107,61,6.5,5.6,79],
 ['hollowCrown','Hollow Crown',138,49,7.3,6.7,80]
];
const fernPool=(x=S.x,y=S.y)=>nativePool(3,wardAt(x,y)).concat(x<=25&&y>51?[135,135,133]:x<60?[133,133,135]:x<98?[137,135,137]:[139,139,137]);
function loadFern(){
 for(let n=0;n<9;n++){deferArt(townArt,'fern'+n,canopyArt(n,'p'));deferArt(folk,n+75,canopyArt(n,'c'))}
}
const gladeRoads=[
 [[22,42],[22,45],[33,45],[33,54],[35,54],[29,54],[29,60],[18,60],[18,66],[18,74],[26,74],[26,89],[33,89],[33,92],[45,92],[45,93]],
 [[35,54],[46,54],[46,57],[61,57]],
 [[26,74],[33,74],[33,72],[45,72],[45,92]],
 [[42,92],[55,92],[55,85],[69,85],[69,80],[80,80],[87,80],[87,85]],
 [[80,80],[86,80],[86,70],[97,70],[97,62],[107,62],[107,55],[112,55],[112,50],[138,50],[138,35]],
 [[107,62],[112,62],[112,70],[128,70],[128,84]],
 [[107,55],[99,55],[99,42]],[[138,50],[138,62],[138,84]]
];
function plantFern({plaza,routeLine,decor,add}){
 for(const [id,label,x,y] of groves){
  trees=trees.filter(t=>Math.abs(t.x-x)>7||Math.abs(t.y-y)>6);
  for(let a=-7;a<=7;a++)for(let b=-6;b<=5;b++){
   if(a*a+b*b*1.35>52||landmarks.some(p=>Math.abs(x+a-p.x)<=(p.radius||0)&&y+b===p.y))continue;
   setCell(x+a,y+b,Math.abs(a)>4&&b<0?'g':'.')
  }
  plaza(x,y,4,4,1)
 }
 for(const path of gladeRoads)routeLine(path);
 groves.forEach(([id,name,x,y,w,h,actor],k)=>{
  add(id,x,y,name,'fern'+k,w,h,{radius:1});
  add('groveHost'+k,x+(k%2?-2:2),y+1,castNames[actor],actor,1.5,1.87,{who:true});
  for(let sign of [1,-1]){
   decor(x+sign*(w*.5+1.54),y-1.68,'fern'+[8,6,6,8,7,8][k],4.42,4.32);
   decor(x+sign*3.2,y+.35,k===4?'lamp':'fern7',1.47,1.27);
   decor(x+sign*3.98,y+2.15,'flowers',1.31,1.05)
  }
 });
 for(const [x,y,t,size] of [[40,52,6,4.1],[32,57,8,3.2],[37,58,7,1.7],[25,56,8,3],[16,72,6,3.6],[29,81,8,4.1],[36,94,6,3.8],[48,89,8,3.4],[62,81,7,2.4],[83,85,6,3.7],[90,68,7,3],[94,73,8,3.4],[102,65,7,2.3],[108,67,7,3.7],[113,63,8,3.5],[116,47,6,3.8],[131,54,7,2.6],[142,55,8,4.4],[140,42,6,4.3]])decor(x,y,'fern'+t,size,size*.98);
 for(const [n,x,y] of [[14,28,58],[15,27,80],[16,63,84],[17,91,69],[18,120,49]]){
  const d=fernCoach(n);add('coach'+n,x,y,d.title,d.actor,1.55,1.84,{trainer:n,who:true})
 }
}
function fernCoach(n){
 const [actor,title,room,ids,line]=[
  [24,'Pollen scout',1,[135,133],'Marla says I mustn’t bring any more friends to the hives. One of mine ate the roof.'],
  [30,'Seed keeper',2,[133,30,126],'A Niblit put a whole hazelnut in my boot. I took it as a compliment.'],
  [29,'Mill runner',3,[137,118,31],'We race a walnut down the millstream every Saturday. Last week a walnut won.'],
  [21,'Spore painter',4,[139,27,134],'Stand still a second. The light on your partner is perfect.'],
  [28,'Branch warden',5,[136,139,138],'A bridge here once grew by a mile while I crossed it. I brought sandwiches this time.']
 ][n-14];
 return {actor,title,room,ids,line}
}
const fernWins=()=>[14,15,16,17,18].filter(n=>has('trainer'+n+'-',3)).length;
function fernWin(n,d,fresh,dest){
 const f=grove(),wins=fernWins(),resume=dest&&dest!=='coach'+n&&thingsMap.has(dest);
 if(fresh){f.seeds=(f.seeds||0)+3;if(wins===5){f.medal=true;S.items.prism+=3}}
 return {title:d.title+' • Victory',story:wins+'/5 woodland trainers.'+(fresh?' You earned three sunseeds, two nectars and a moon nectar.':'')+(fresh&&wins===5?' You earned the Branch Medal, three Prism crystals and access to the secret fifth trail.':''),button:resume?'Keep walking':'Back to Fernwild',after:resume?()=>go(dest):closeUI}
}
const fernZone=()=>groves.find(([,,x,y])=>Math.hypot(x-S.x,y-S.y)<6)?.[1]||(S.x>=26&&S.x<45&&S.y>46&&S.y<60?'Petal Lane':'');
function fernFolk(t){
 if(motionLow)t=0;
 const walkers=[[31,55,133],[38,55,135],[22,67,135],[16,68,135],[45,93,133],[78,82,137],[104,63,139],[111,63,139],[131,50,133],[142,53,137]];
 if(S.fern?.ending===1)walkers.push([36,56,18],[40,54,20]);else if(S.fern?.ending===2)walkers.push([36,56,138],[39,54,134]);
 return walkers.flatMap(([x,y,id],i)=>{
  if(Math.abs(x-S.x)>21||Math.abs(y-S.y)>23)return [];
  const u=x+Math.sin(.0008*t+i)*1.34,v=y+Math.sin(i*3+t*.0011)*.32;
  if(Math.hypot(S.x-u,S.y-v)<1.55)return [];
  return [{x:u,y:v,mon:id>=133?id:0,who:id<133,obj:id,w:id>=133?1.4:1.56,h:id>=133?1.31:1.72,visitor:true,...(id<133&&typeof wildfrontVisual!=='undefined'?wildfrontVisual.walker(Math.cos(t*.0008+i)*1.072,Math.cos(i*3+t*.0011)*.352,t,id):{})}]
 })
}
function fernStones(z){
 for(const [,,x,y] of groves){
  z.save();z.translate((x+.5)*R,(y+2.5)*R);
  for(const [d,col] of [[1.51,'#574136'],[1.4,'#ffd971'],[1.29,'#19625e'],[1.11,'#2f8880']]){
   z.fillStyle=col;z.beginPath();z.arc(0,0,d*R,0,7);z.fill()
  }
  for(let j=0;j<8;j++){
   z.rotate(Math.PI/4);z.fillStyle=j%2?'#ffbfce':'#ffe5ae';z.beginPath();z.ellipse(0,.64*R,.148*R,.46*R,.23,0,7);z.fill()
  }
  z.restore()
 }
}
function fernLight(t,X,Y,u){
 if(motionLow)t=0;
 const w=innerWidth,h=innerHeight,night=S.fern?.evening;
 c.save();const wash=c.createLinearGradient(w*.1,0,w*.87,h);
 wash.addColorStop(0,night?'#170d5066':'#ffdd6626');wash.addColorStop(.47,'#c7ffe000');wash.addColorStop(1,night?'#18154298':'#06333663');c.fillStyle=wash;c.fillRect(0,0,w,h);
 for(let [,,x,y] of groves){
  if(Math.abs(S.x-x)>22||Math.abs(S.y-y)>20)continue;
  let a=X(x,y),b=Y(y-1.25),r=3.7*u;
  const l=c.createRadialGradient(a,b,0,a,b,r);l.addColorStop(0,night?'#ffae42a1':'#ffc97736');l.addColorStop(1,'#ffb13600');c.fillStyle=l;c.fillRect(a-r,b-r,r*2,r*2)
 }
 for(let i=0;i<48;i++){
  let p=rd(i,76),q=t*(.00003+.00004*p),x=(rd(i,39)*w+Math.sin(10*q+i)*29+t*.007)%w,y=((p+q)%1)*h;
  c.fillStyle=night?'#ffed8e':i%3?'#ffb8d7':'#ffffdb';c.globalAlpha=.54+.35*Math.sin(12*q+i);c.beginPath();c.ellipse(x,y,1.28+1.2*p,2+2*p,7*q+p*4,0,7);c.fill()
 }
 c.restore()
}
function fernAction(id){
 const k=Math.max(groves.findIndex(g=>g[0]===id),groves.findIndex((g,n)=>id==='groveHost'+n));
 if(k<0)return false;fernRoom(k);return true
}
function fernStory(k,rows,after=fernBook,label='Continue',leave=fernBook){
 reelStart('Fernwild   /   The House That Walked',canopyArt(k),rows,after,{ok:label,exit:leave})
}

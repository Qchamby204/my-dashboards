'use strict';
const keyCoast=()=>onMainland()&&S.i===1;
const reefState=()=>S.coral??={};
const keyArt=(i,g='p')=>'coral/'+g+i+'.webp';
const keyHabitats=['Coral Key • Turtle nursery','Evolve Tidelit at Lv. 16','Coral Key • High tide','Evolve Flitfin at Lv. 17','Coral Key • Low tide','Evolve Cupkin at Lv. 19','Coral Key • Starlit reef','Evolve Jellume at Lv. 20','Coral Key • Complete The Borrowed Sea, earn the Shell Crest and find three stars beneath the reef.'];
castNames.push('Tavi','Sol','Miss Pearl','Koa','Odette','Admiral Venn','Reef diver','Tavi','Tavi');
const reefLandmarks=[
 ['divers','Dive club',0,25,48,5.7,5.4,0],
 ['bathys','Glassfin dock',5,32,50,5.4,4.9,0],
 ['nursery','Turtle nursery',1,31,69,6.2,5.8,3],
 ['spices','Floating market',2,82,55,5.6,5.4,2],
 ['shellstage','Shell lookout',3,129,75,6.8,6,4],
 ['beamlamp','Prism light',4,66,77,5.6,7.3,3],
 ['lowpool','Tide pools',8,40,49,3,2.9,0]
];
const keyWaters=['Low tide','High tide','Starlight'];
const tideTurn=()=>Math.floor((S.steps+(S.coral?.phase||0))/135)%3;
const keyPool=(x=S.x,y=S.y)=>nativePool(1,wardAt(x,y)).concat([[119,119,115],[117,117,115],[121,121,119]][tideTurn()]);
function loadCoralArt(){
 for(let k=0;k<9;k++){deferArt(townArt,'atoll'+k,keyArt(k));deferArt(folk,k+57,keyArt(k,'c'))}
}
function growCoralKey({plaza,routeLine,decor,add}){
 // A second quay, salt gardens and a string of old trading posts on the sheltered side of the island.
 for(const [cx,cy,rw,rh] of [[26,48,7,5],[31,69,7,5],[82,55,6,5],[129,75,7,5],[66,77,6,5],[40,49,4,3]]){
  trees=trees.filter(p=>Math.abs(p.x-cx)>rw||Math.abs(p.y-cy)>rh);
  for(let x=cx-rw;x<=cx+rw;x++)for(let y=cy-rh;y<=cy+rh;y++){
   if(((x-cx)/rw)**2+((y-cy)/rh)**2>1.15||landmarks.some(p=>Math.abs(x-p.x)<=(p.radius||0)&&p.y===y))continue;
   setCell(x,y,Math.abs(y-cy)<=1?':':'.')
  }
  plaza(cx,cy,4,3,1)
 }
 for(let x=29;x<=36;x++)for(let y=48;y<=52;y++)setCell(x,y,'=');
 for(let x=26;x<=43;x++)for(let y=53;y<=56;y++)if(y!==55&&terrain(x,y)!=='=')setCell(x,y,'~');
 trees=trees.filter(p=>!(p.x>=28&&p.x<=43&&p.y>=47&&p.y<=56));
 for(const way of [
  [[14,45],[17,45],[17,49],[25,49],[25,51],[32,51],[37,51],[37,50],[40,50]],
  [[25,42],[25,46],[28,46],[28,49]],[[33,51],[33,60],[31,60],[31,70],[42,70],[42,85]],
  [[46,85],[57,85],[57,78],[66,78],[66,67],[75,67],[75,56],[82,56],[93,56]],
  [[124,68],[124,76],[129,76],[136,76],[136,86]],
  [[41,50],[45,50],[45,42],[47,42],[47,36]]
 ])routeLine(way);
 for(const [id,label,p,x,y,w,h,ward] of reefLandmarks){
  add(id,x,y,label,'atoll'+p,w,h,{ward,radius:1});
  if(id==='bathys')continue;
  for(const d of [-1,1]){
   decor(x+d*(w*.54+.69),y-.8,'atoll7',3.36,3.84);
   decor(x+d*(w*.4+.63),y+.28,'flowers',1.47,.94);
   if(id!=='lowpool')decor(x+d*3.8,y+1.78,'lamp',1,2.2)
  }
 }
 for(const [x,y,w] of [[22,44,2.3],[30,45,3.1],[34,46,3.4],[38,46,2.8],[25,52,1.7],[37,52,2.1],[28,66,3.7],[35,66,3.6],[39,69,2.7],[70,75,2.7],[77,55,2],[136,74,3.5],[27,63,2.5],[37,62,2.1]])decor(x,y,'atoll7',w,w);
 for(let [x,y] of [[22,52],[35,53],[31,56],[38,54],[28,55],[42,52],[34,58],[127,80],[72,80],[86,58],[30,73],[131,71]])decor(x,y,'atoll8',1.83,1.62);
 for(let [id,x,y,who,ward] of [['tavi',27,49,57,0],['pearla',29,70,59,3],['odette',132,76,61,4],['koa',79,56,60,2]]){
  add(id,x,y,castNames[who],who,1.58,1.76,{who:true,ward})
 }
 for(const [j,x,y] of [[14,34,59],[15,74,61],[16,125,73]]){
  const d=pearlTrainer(j);add('coach'+j,x,y,d.title,d.actor,1.58,1.73,{who:true,trainer:j})
 }
}
function pearlTrainer(n){
 const [actor,title,ids,line]=[
  [63,'Diver Puff',[119,115],'The first rule of diving is never hold your breath. The second is never let Cupkin see your teapot.'],
  [31,'Marble racer',[117,12,20],'Gusts push us halfway across this bridge. Think you can beat a Flitfin down the straight?'],
  [22,'Reef scout',[121,26,119],'One flash means clear water. Two means a snag. Three means Jellume spotted my lunch.']
 ][n-14];
 return {actor,title,ids,line}
}
const reefWins=()=>[14,15,16].filter(n=>has('trainer'+n+'-',1)).length;
function pearlWin(n,d,fresh,dest){
 const count=reefWins(),s=reefState();
 if(fresh)s.pearls=(s.pearls||0)+3;
 if(fresh&&count===3){s.fins=true;S.items.prism+=2}
 const walk=dest&&thingsMap.has(dest)&&dest!=='coach'+n;
 return {title:d.title+' • Victory',story:(fresh?'Two nectars, a moon nectar and three pearls. ':'')+count+' / 3 reef trainers.'+(fresh&&count===3?' Two Prism crystals and silver fins! Your dive speed is up by 25%.':''),button:walk?'Resume walk':'Return to the coast',after:walk?()=>go(dest):closeUI}
}
function keyZone(){
 for(const [,label,,x,y] of reefLandmarks)if(Math.hypot(S.x-x,S.y-y)<5.6)return label;
 return S.x>=21&&S.x<=44&&S.y>=44&&S.y<57?'Glassfin Quay':''
}
function pearlPaving(z){
 for(const [x,y] of [[25,50],[31,71],[82,57],[66,79],[129,77]]){
  z.save();z.translate((x+.5)*R,(y+.5)*R);
  for(let j of [1.37,1.24,1.09]){
   z.fillStyle=j===1.37?'#995636':j===1.24?'#ffedbd':'#26939b';z.beginPath();z.arc(0,0,R*j,0,7);z.fill()
  }
  for(let j=0;j<12;j++){
   z.rotate(Math.PI/6);z.fillStyle=j%2?'#fff6c9':'#ffc87d';z.beginPath();z.moveTo(-4,6);z.lineTo(0,j%2?24:33);z.lineTo(4,6);z.fill()
  }
  z.restore()
 }
}
function reefWalkers(t){
 const visitors=[[20,44,24],[23,50,115],[31,52,30],[36,50,119],[32,71,115],[34,71,115],[81,57,29],[128,77,117],[68,78,19],[132,78,28]];
 if(S.coral?.ending)visitors.push([S.coral.ending===1?26:127,S.coral.ending===1?51:76,58]);
 return visitors.flatMap(([x,y,k],i)=>{
  if(Math.abs(S.x-x)>20||Math.abs(S.y-y)>21)return [];
  const a=x+Math.sin((motionLow?0:t)*.00067+i*13),b=y+Math.cos((motionLow?0:t)*.001+i*16)*.34;
  if(Math.hypot(S.x-a,S.y-b)<1.42)return [];
  const crit=k>=115||k===19;
  return [{x:a,y:b,mon:crit?k:0,who:!crit,obj:k,w:crit?1.23:1.4,h:crit?1.18:1.52,visitor:true,...(!crit&&typeof wildfrontVisual!=='undefined'?wildfrontVisual.walker(Math.cos(t*.00067+i*13)*.67,-Math.sin(t*.001+i*16)*.34,t,k):{})}]
 })
}
function coralSky(t,X,Y,u){
 if(motionLow)t=0;
 const phase=tideTurn(),w=innerWidth,h=innerHeight;
 c.save();let g=c.createLinearGradient(w*.2,0,w*.8,h);
 g.addColorStop(0,['#ffeebc25','#41e8fa2a','#20187064'][phase]);g.addColorStop(.66,phase===2?'#0c17574a':'#00747503');g.addColorStop(1,phase===2?'#060f5790':'#0c69741c');c.fillStyle=g;c.fillRect(0,0,w,h);
 if(phase===2)for(let p of landmarks){
  if(p.w<3||Math.abs(S.x-p.x)>20||Math.abs(S.y-p.y)>20)continue;
  const x=X(p.x,p.y),y=Y(p.y-1.5),r=u*2.5;g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffd3739c');g.addColorStop(1,'#ffd56f00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 if(!coastlineCamera.active)for(const [x,y,n] of [[21,46,8],[28,46,8],[27,67,8],[78,53,8],[125,72.4,8],[62,74,8]]){
  if(Math.abs(S.x-x)>22||Math.abs(S.y-y)>20)continue;
  const py=i=>Y(y+Math.sin(i*Math.PI/n)*.66);
  c.lineWidth=Math.max(1,.038*u);c.strokeStyle='#66392e';c.beginPath();
  for(let i=0;i<=n;i+=.25)c.lineTo(X(x+i),py(i));c.stroke();
  for(let i=0;i<n;i++){
   c.fillStyle=['#d8434a','#ffbf40','#18a496','#e44972'][i%4];c.strokeStyle='#fff4c3';c.lineWidth=1;
   c.beginPath();c.moveTo(X(x+i+.1),py(i+.1));c.lineTo(X(x+i+.49)+Math.sin(t*.003+i)*u*.08,py(i+.5)+u*.61);c.lineTo(X(x+i+.9),py(i+.9));c.closePath();c.fill();c.stroke()
  }
 }
 if(Math.abs(S.x-66)<28&&Math.abs(S.y-77)<18){
  c.translate(X(66,72),Y(72));c.rotate(Math.sin(t*.00074)*1.9-1.57);
  let ray=c.createLinearGradient(0,0,0,u*15);ray.addColorStop(0,phase===2?'#fff1a9c0':'#ffffff56');ray.addColorStop(1,'#fff0aa00');
  c.fillStyle=ray;c.beginPath();c.moveTo(0,0);c.lineTo(u*2.6,u*15);c.lineTo(-u*2.6,u*15);c.fill()
 }
 c.restore()
}
function keyStep(){
 const badge=$('keyTide');if(badge)badge.innerHTML=ico(['sun','drop','moon'][tideTurn()]);
 if((S.steps+(S.coral?.phase||0))%135===0)toast(keyWaters[tideTurn()]+' • Coral Key')
}
function keyBadge(){
 return '<button id="festivalKey" class="diveKey" aria-label="Dive journal on Coral Key" onclick="keyBook()"><img alt="" src="coral/p5.webp"><span>Dive</span><i id="keyTide">'+ico(['sun','drop','moon'][tideTurn()])+'</i></button>'
}
function keyLink(){
 return '<button class="fieldLink portLink diveLink" onclick="keyBook()"><img alt="" src="coral/p5.webp"><span>Coral Key<small>The Borrowed Sea</small></span><strong>'+keyProgress()+'/9</strong></button>'
}
function keyAction(id){
 const match={divers:0,tavi:0,nursery:1,pearla:1,spices:2,koa:2,shellstage:3,odette:3,beamlamp:4};
 if(Object.hasOwn(match,id))visitKeyRoom(match[id]);
 else if(id==='bathys')diveDesk();
 else if(id==='lowpool')tidePools();
 else return false;
 return true
}


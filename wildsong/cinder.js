'use strict';
// The branch line uses its own save namespace. The Starline and the main quest remain independent.
const cinderCoast=()=>onMainland()&&S.i===2;
const coals=()=>S.cinder??={};
// The last encounter returns to the stained glass bird in the Guild Hall.
const coalArt=(k,kind='p')=>'cinder/'+kind+(kind==='r'&&k===7?4:k)+'.webp';
const coalHabitats=['Clock station • Coalpup at the firebox','Train Coalpup to Lv. 22','Visit the glass studio','Train Shardlet to Lv. 24','Copper mine • Ore cart','Train Wheely to Lv. 23','Cider orchard • Windfalls','Train Pomice to Lv. 21','Cinder Cay • Earn the Forge Crest, finish the Express and find three glass feathers.'];
castNames.push('Jun','Oren','Saffron','Pip','Della','Silas','Jun','Jun','Chef An');
const coalStops=[
 ['clockhouse','Clock station',42,50,6.8,6.3,0],
 ['hotshop','Glass studio',24,50,5.7,5.5,0],
 ['windfall','Cider orchard',36,71,6.3,5.6,3],
 ['orecart','Copper mine',86,76,6.6,5.3,4],
 ['songhouse','Guild Hall',132,83,7.6,6.9,4],
 ['supper','Noodle bar',64,58,5.2,4.7,2]
];
const coalCast=[66,68,69,70,67,74],coalFolk=['junKeeper','saffron','pipFruit','della','oldOren','chefAn'];
const coalPool=(x=S.x,y=S.y)=>nativePool(2,wardAt(x,y)).concat(x<32?[126,124,126]:x<58&&y>=60?[130,130,124]:x>70?[128,126,128]:[124,124,130]);
function loadCinderArt(){
 for(let k=0;k<9;k++){deferArt(townArt,'kiln'+k,coalArt(k));deferArt(folk,k+66,coalArt(k,'c'))}
}
function extendCinder({plaza,routeLine,decor,add}){
 for(const [id,label,x,y,w,h] of coalStops){
  trees=trees.filter(p=>Math.abs(p.x-x)>7||Math.abs(p.y-y)>5);
  for(let a=-7;a<=7;a++)for(let b=-5;b<=5;b++){
   if(a*a+1.6*b*b>50||landmarks.some(p=>Math.abs(p.x-x-a)<=(p.radius||0)&&p.y===y+b))continue;
   setCell(x+a,y+b,Math.abs(b-1)<2?':':(Math.abs(a)>=5&&b<0?'g':'.'))
  }
  plaza(x,y,4,3,1)
 }
 for(const path of [
  [[52,42],[52,46],[50,46],[50,51],[42,51],[24,51],[24,43],[22,43],[22,36]],
  [[40,51],[40,60],[36,60],[36,72],[31,72],[31,81],[28,81],[28,83]],
  [[36,72],[51,72],[51,73],[73,73],[73,77],[86,77],[86,90],[108,90]],
  [[53,48],[53,54],[64,54],[64,59],[72,59],[72,69],[86,69],[86,77]],
  [[86,77],[102,77],[102,74],[120,74],[120,84],[132,84],[139,84],[139,91]],
  [[64,59],[64,73]],[[64,54],[64,45],[73,45]]
 ])routeLine(path);
 coalStops.forEach(([id,label,x,y,w,h,ward],k)=>{
  add(id,x,y,label,'kiln'+k,w,h,{ward,radius:1});
  const a=coalCast[k];
  add(coalFolk[k],x+(k%2?-2:2),y+1,castNames[a],a,1.64,1.83,{who:true,ward});
  for(let side of [-1,1]){
   decor(x+side*(w*.52+1.35),y-1.3,k===3?'kiln8':'kiln7',3.5,3.8);
   decor(x+side*3.45,y+1.2,'lamp',.83,2.13);
   decor(x+side*2.4,y-.02,k===2?'flowers':'kiln8',1.32,1.24)
  }
 });
 for(const [x,y,w] of [[31,48,3],[38,54,2.6],[47,54,3.5],[20,54,2],[38,64,2.8],[33,66,3.7],[42,69,3.2],[46,75,2.8],[45,71,3.1],[51,66,2.7],[61,61,2.9],[125,80,3],[137,87,2.6],[58,59,3]])decor(x,y,'kiln7',w,w);
 for(const [x,y] of [[28,54],[44,55],[37,58],[76,73],[92,74],[84,81],[99,76],[113,77],[135,76],[76,79],[97,81]])decor(x,y,'kiln8',2.26,2.05);
 for(const [n,x,y] of [[14,33,50],[15,39,58],[16,71,74],[17,121,80]]){
  const d=coalTrainer(n);add('coach'+n,x,y,d.title,d.actor,1.54,1.74,{who:true,trainer:n})
 }
}
function coalTrainer(n){
 const [actor,title,room,ids,line]=[
  [28,'Ash courier',1,[124,117],'I carry glass on a bicycle. You’d be surprised how much practice that takes.'],
  [25,'Orchard sprinter',2,[130,22,124],'Last one up the hill has to peel the apples. I’m on my fourth sack.'],
  [36,'Lamp tender',3,[128,126,19],'A Wheely can tell a loaded cart from an empty one by how deep the wheels sink into the ash.'],
  [22,'Switch operator',4,[126,130,125],'Three loaded carts, one junction. Think you can switch faster than I can?']
 ][n-14];
 return {actor,title,ids,line,room}
}
const lineWins=()=>[14,15,16,17].filter(n=>has('trainer'+n+'-',2)).length;
function coalWin(n,d,fresh,dest){
 const f=coals(),count=lineWins(),ride=dest&&thingsMap.has(dest)&&dest!=='coach'+n;
 if(fresh)f.brass=(f.brass||0)+4;
 if(fresh&&count===4){f.lining=true;S.items.prism+=2}
 return {title:d.title+' • Victory',story:count+'/4 railway trainers.'+(fresh?' Four brass tokens, two nectars and one moon nectar.':'')+(fresh&&count===4?' Two prism crystals and a reinforced boiler. Start every run with an extra heart.':''),button:ride?'Keep walking':'Back to town',after:ride?()=>go(dest):closeUI}
}
function coalZone(){
 const spot=coalStops.find(([,,x,y])=>Math.hypot(S.x-x,S.y-y)<6);
 return spot?.[1]||(S.x>22&&S.x<52&&S.y>=46&&S.y<=53?'Station Row':'')
}
function cinderWalkers(t){
 const places=[[46,52,124],[41,53,128],[28,51,126],[37,68,130],[32,73,130],[62,60,124],[88,79,128],[133,85,126],[65,59,27],[123,83,31]];
 if(S.cinder?.ending===1)places.push([40,52,67]);
 return places.flatMap(([x,y,id],i)=>{
  if(Math.abs(x-S.x)>20||Math.abs(y-S.y)>21)return [];
  const u=x+Math.sin(.001*t+i*4)*1.1,v=y+Math.sin(i*3+t*.0006)*.4;
  if(Math.hypot(S.x-u,S.y-v)<1.42)return [];
  const animal=id>=124;
  return [{x:u,y:v,mon:animal?id:0,who:!animal,obj:id,w:animal?1.29:1.49,h:animal?1.24:1.66,visitor:true,...(!animal&&typeof wildfrontVisual!=='undefined'?wildfrontVisual.walker(Math.cos(t*.001+i*4)*1.1,Math.cos(i*3+t*.0006)*.24,t,id):{})}]
 })
}
function cinderPaving(z){
 for(let [,,x,y] of coalStops){
  z.save();z.translate((x+.5)*R,(y+2.5)*R);
  for(let [n,fill] of [[1.52,'#7f3424'],[1.41,'#ffcd7c'],[1.31,'#254759'],[1.17,'#106064']]){
   z.fillStyle=fill;z.beginPath();z.arc(0,0,n*R,0,7);z.fill()
  }
  z.fillStyle='#ffc068';
  for(let j=0;j<12;j++){
   z.rotate(Math.PI/6);z.beginPath();z.moveTo(-.08*R,.66*R);z.lineTo(0,1.22*R);z.lineTo(.08*R,.66*R);z.fill()
  }
  z.restore()
 }
 // The old sidings are set into the pavement. Only the Express runs across the gorge.
 for(const [x,y,len] of [[27,52,11],[40,53,9],[76,78,12],[114,75,6],[125,86,12]]){
  z.save();z.translate(x*R,(y+.5)*R);
  z.fillStyle='#85543e';
  for(let a=0;a<len;a+=.37)z.fillRect(a*R,-.42*R,.17*R,.84*R);
  for(let d of [-.26,.26]){
   z.fillStyle='#492837';z.fillRect(0,d*R,len*R,.14*R);z.fillStyle='#efbd82';z.fillRect(0,d*R,len*R,.06*R)
  }
  z.restore()
 }
}
function emberSky(t,X,Y,u){
 if(motionLow)t=0;
 const w=innerWidth,h=innerHeight,f=S.cinder,night=f?.dusk??!!f?.ending;
 c.save();
 const wash=c.createLinearGradient(0,0,w*.6,h);
 wash.addColorStop(0,night?'#160e5a6a':'#ffc4611a');wash.addColorStop(.58,night?'#110e402a':'#ffd99600');wash.addColorStop(1,night?'#0f0e338c':'#9330521c');
 c.fillStyle=wash;c.fillRect(0,0,w,h);
 for(let [i,[,,x,y]] of coalStops.entries()){
  if(Math.abs(x-S.x)>23||Math.abs(y-S.y)>24)continue;
  const a=X(x,y),b=Y(y-.84);
  const halo=c.createRadialGradient(a,b,1,a,b,u*3.8);halo.addColorStop(0,night?'#ffac45a6':'#ffbf552d');halo.addColorStop(1,'#ff700000');c.fillStyle=halo;c.fillRect(a-4*u,b-4*u,8*u,8*u);
  if([0,1,5].includes(i)){
   for(let k=0;k<7;k++){
    const d=(k/7+t*.00038)%1;
    c.fillStyle='rgba(255,233,194,'+(.41*(1-d))+')';c.beginPath();c.arc(X(x+.94+i*.11+d,y),Y(y-(i===0?4.6:3.4)-d*2.4),u*(.17+.45*d),0,7);c.fill()
   }
  }
 }
 for(let k=0;k<41;k++){
  const tau=rd(k,141),x=(rd(k,23)*w+Math.sin(t*.00064+k*7)*23),y=(h+rd(k,9)*h-t*(.009+.02*tau)%h)%h;
  c.fillStyle=k%5===0?'#f87740':night?'#ffe88b':'#ffcf6b';c.globalAlpha=.5+.42*Math.sin(k+t*.002);
  c.beginPath();c.ellipse(x,y,1+tau,1.5+tau*2,.55,0,7);c.fill()
 }
 c.restore()
}
function cinderBadge(){
 return '<button id="festivalKey" class="coalBadge" aria-label="Glassbird Express" onclick="cinderBook()"><img alt="" src="cinder/p6.webp"><span>Express</span></button>'
}
function cinderLink(){return '<button class="fieldLink portLink coalLink" onclick="cinderBook()"><img alt="" src="cinder/p6.webp"><span>Cinder Cay<small>Glassbird Express</small></span><strong>'+coalProgress()+'/10</strong></button>'}
function coalAction(id){
 const k=Math.max(coalStops.findIndex(q=>q[0]===id),coalFolk.indexOf(id));if(k<0)return false;
 coalRoom(k);return true
}
function coalScene(n,rows,after=cinderBook,label='Continue',leave=closeUI){
 reelStart('Cinder Cay   /   Glassbird Express',coalArt(n,'r'),rows,after,{ok:label,exit:leave})
}
function brass(n){const f=coals();f.brass=(f.brass||0)+n;save();if(n>0)tone(510,.07,.042)}

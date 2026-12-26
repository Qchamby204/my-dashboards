'use strict';
// Keep the harbour, vault entrance and old town in their original coordinates.
// New all-weather roads start at the existing quay and at both ends of the north bank.
const coastW=155,coastH=109,caveW=78,caveH=52;
const onMainland=()=>S?.area==='coast'||!!farSkin;
const islandPlans=[
 // [village, crossing, southern refuge, eastern shore, summit, island names, main road, southern trail, inner lakes]
 [[85,44],102,[34,78],[122,81],[135,12],['Orchard Row','Plover Woods','Kitesail Fen','Rose Heights','Blossom Mill'],[[66,39],[70,44]],[[65,76],[70,67],[102,67],[106,81]],[[95,56,9,5],[46,86,6,6],[129,65,8,7]]],
 [[94,55],118,[45,88],[126,69],[116,10],['Nacre Market','Turtle Banks','Mirror Lagoon','Foam Bastion','Pearl Palace'],[[68,39],[68,52],[82,52],[82,55]],[[61,88],[65,76],[91,76],[100,89],[126,89]],[[88,38,10,5],[54,69,10,6],[111,75,6,6],[141,54,6,9]]],
 [[79,50],92,[28,86],[119,73],[128,13],['Copperbend','Soot Orchard','Magma Flats','Brass Summit','Dragon Kiln'],[[63,39],[63,45],[73,45],[73,50]],[[47,86],[52,73],[72,73],[81,91],[109,91],[109,73]],[[98,53,7,10],[70,86,9,5],[28,67,7,4]]],
 [[99,42],79,[45,72],[128,84],[139,11],['Bookbough','Lily Vale','Spore Gardens','Briar Steps','Elder Archive'],[[66,39],[71,52],[88,52],[92,42]],[[55,72],[56,85],[87,85],[92,75],[107,75],[110,84]],[[76,66,6,10],[38,86,8,4],[122,57,6,6],[113,35,5,4]]],
 [[88,54],114,[32,83],[113,70],[126,10],['Coil Junction','Amber Pasture','Static Marsh','Windspire','Storm Dynamo'],[[65,39],[72,49],[79,49],[79,54]],[[46,83],[58,70],[75,70],[75,82],[113,82]],[[88,39,9,5],[45,68,6,5],[94,87,5,9]]],
 [[91,40],108,[49,85],[129,77],[137,13],['Snowglass','Bluepine Bowl','Seal Narrows','Rime Crown','Polar Lens'],[[65,39],[68,46],[79,46],[79,40]],[[65,85],[65,66],[88,66],[92,81],[114,81],[114,77]],[[106,53,8,10],[43,67,6,5],[101,88,5,6]]],
 [[80,55],115,[29,76],[120,87],[124,13],['Dusklight','Moth Meadow','Ghostlight Bay','Lunar Steps','Moon Theatre'],[[65,39],[65,55]],[[48,76],[52,88],[74,88],[74,71],[98,71],[99,87]],[[98,45,10,9],[43,87,5,6],[90,89,7,5],[126,67,7,6]]],
 [[100,49],90,[40,85],[126,70],[138,10],['Sun Court','Laurel Hills','Saffron Cape','Zenith Road','Solar Orrery'],[[71,39],[76,46],[87,46],[87,49]],[[57,85],[60,73],[87,73],[94,82],[126,82]],[[79,57,6,7],[42,68,9,5],[111,67,6,5]]]
];
const wardNames=i=>[localNames[i],trailNames[i],...islandPlans[i][5].slice(0,4)];
const mainSpire=i=>islandPlans[i][5][4];
const regionalSprite=key=>'reach/'+key+'.webp';
const treeKey=i=>[0,3,5,6,8,10,12,14][i];
function loadFrontier(){
 for(let [group,n] of [['outposts',9],['biomes',16],['regionart',9]])for(let k=0;k<n;k++)deferArt(townArt,group+k,regionalSprite(group+k))
}
function wardAt(x=S.x,y=S.y,i=S.i){
 if(y<25)return x<68?1:5;
 if(x<64&&y<55)return 0;
 const [v,,a,b]=islandPlans[i];
 let d=([u,w])=>Math.hypot(x-u,y-w);
 if(x<65&&y>=55)return 3;
 if(d(v)<=Math.min(d(a),d(b)))return 2;
 return d(a)<d(b)?3:4
}
function nativePool(i,ward){
 const a=areas[i],f=starBases(i);
 const herds=[a.w,a.w,[a.w[1],a.w[2],f[0],a.w[0]],[f[0],f[0],a.w[4],a.w[1],a.w[0]],[f.at(-1),a.w[3],a.w[2],f.at(-1)],[a.w[0],a.w[2],a.w[4],f[1]||f[0]]];
 return herds[ward]
}
// Ask about a remote tile without moving the player or advancing the tide.
function stepPool(x=S.x,y=S.y){
 const base=classicPool(x,y);
 if(!onMainland())return base;
 const roots=longLines.filter(f=>f.isle===S.i),j=wardAt(x,y)%roots.length;
 const visitor=weatherVisitor();
 const guest=harbourGuest();
 const family=has('familySafe')&&wardAt(x,y)===0?familyRoutes[S.i].id:0;
 const guestId=wardAt(x,y)===0?migratingGuest():0;
 return [...base,...(guestId?[guestId,guestId]:[]),...(family?[family,family]:[]),...(guest&&wardAt(x,y)===0?[guest[1],guest[1]]:[]),visitor,visitor,roots[j].first,roots[(j+roots.length-1)%roots.length].first]
}
function classicPool(x=S.x,y=S.y){
 if(atFern())return fernPool(x,y);
 if(cinderCoast())return coalPool(x,y);
 if(keyCoast())return keyPool(x,y);
 if(bellCoast())return havenPool(x,y);
 return railMode()?starBases(S.i):onMainland()?nativePool(S.i,wardAt(x,y)):locationData().w
}
function expandWorld(){
 const oldW=W,oldH=H,i=S.i,v=vaultMode,seed=13*i+7,R=(x,y)=>rd(x+seed,3*y+seed);
 W=v?caveW:coastW;H=v?caveH:coastH;
 const [village,bx,wood,bay,peak,labels,main,southern,pools]=islandPlans[i];
 const [vx,vy]=village,[wx,wy]=wood,[ex,ey]=bay,[hx,hy]=peak;
 const ellipses=[
  [83,13,24,9],[112,12,28,9],[133,13,18,9],
  [vx,vy,22,17],[bx,39,16,13],[123,45,23,14],
  [wx,wy,28,20],[36,70,23,13],[ex,ey,24,18],[ex-6,67,23,16],[78,80,18,17],
  [140,92,8,6],[13,93,9,6],[139,36,9,7]
 ];
 const kept=(x,y)=>x<oldW&&y<oldH;
 for(let y=0;y<H;y++){
  map[y]??=[];
  for(let x=0;x<W;x++){
   if(kept(x,y))continue;
   let k='~';
   const noise=.098*Math.sin(x*.43+y*.3+seed)+.102*Math.cos(x*.17-y*.61)+R(x,y)*.115;
   const inside=([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<1+noise;
   if(v){
    const chambers=[[43,9,9,7],[62,10,11,7],[66,24,10,7],[56,39,16,10],[31,39,14,10],[11,39,9,8]];
    if(chambers.some(inside))k='.'
   }else if((y<23||y>26)&&ellipses.some(inside)&&!pools.some(inside))k='.';
   if(k==='.'&&Math.sin(x*.36+y*.13+seed)+Math.cos(y*.45-x*.07)+R(x,y)>(v?2.12:1.71))k='g';
   map[y][x]=k
  }
 }
 const clear=new Set(),roads=new Set(),placed=new Set();
 function pave(x,y,kind){
  let old=terrain(x,y);
  if(old==='X'&&kept(x,y)){
   if(landmarks.some(p=>!p.mon&&Math.abs(x-p.x)<=(p.radius||0)&&Math.abs(y-p.y)<=0))return;
   trees=trees.filter(p=>p.x!==x||p.y!==y)
  }
  setCell(x,y,kind||(old==='~'||old==='='?'=':':'));
  clear.add(posKey(x,y));roads.add(posKey(x,y))
 }
 function routeLine(vertices,wide=0){
  let [x,y]=vertices[0];
  for(let [a,b] of vertices){
   for(;;){
    for(let yy=-wide;yy<=wide;yy++)for(let xx=-wide;xx<=wide;xx++)pave(x+xx,y+yy);
    if(x===a&&y===b)break;
    if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y)
   }
  }
 }
 function plaza(x,y,w,h,stone=0){
  for(let a=x-w;a<=x+w;a++)for(let b=y-h;b<=y+h;b++){
   if(kept(a,b)&&terrain(a,b)==='X')continue;
   if(terrain(a,b)!==':'&&terrain(a,b)!=='=')setCell(a,b,stone&&Math.abs(b-y)<=1?':':'.');
   clear.add(posKey(a,b))
  }
 }
 function add(id,x,y,label,art,w=2,h=w,more={}){
  const old=thingsMap.get(id),p=old||{id,radius:0};
  if(old&&terrain(old.x,old.y)==='X')setCell(old.x,old.y,':');
  const who=!!(more.who??old?.who),dressing=typeof art==='string'?art:'';
  Object.assign(p,{x,y,label,dressing,w,h,who,obj:dressing?9:art,...more});
  if(!old){landmarks.push(p);thingsMap.set(id,p)}
  if(p.mon)return p;
  for(let a=-Math.floor(w*.45);a<=Math.floor(w*.45);a++)for(let b=-Math.floor(h*.88);b<=1;b++)clear.add(posKey(x+a,y+b));
  placed.add(posKey(x,y));return p
 }
 function roadCoach(n,x,y){
  const d=trainerData(n);
  add('coach'+n,x,y,d.title,d.actor,1.6,1.73,{who:true,trainer:n})
 }
 function decor(x,y,dressing,w,h=w){trees.push({x,y,dressing,obj:9,w,h});clear.add(posKey(Math.round(x),Math.round(y)))}
 function newCache(n,x,y){
  add('satchel'+n,x,y,'Supply cache','chest',1.6,1.36,{cache:n})
 }
 function meadow(x,y,w=2){
  for(let a=x-w;a<=x+w;a++)for(let b=y-1;b<=y+1;b++)
   if(!placed.has(posKey(a,b))&&terrain(a,b)!=='X')setCell(a,b,'g')
 }
 const roam=[];
 if(!v){
  // Leave a signed fast route through both old banks. Districts are connected
  // in loops, with a short way back across the water after opening the locks.
  routeLine([[58,39],...main,village]);
  routeLine([village,[bx,vy],[bx,27]]);
  routeLine([[58,17],[72,17],[72,12],[bx,12],[bx,18],[hx-10,18],[hx-10,hy],peak,[hx+7,hy],[hx+7,17],[hx-10,17]]);
  routeLine([[bx,22],[bx,12]]);
  if(bridgeOpen())for(let x=bx-1;x<=bx+1;x++)for(let y=22;y<=27;y++)pave(x,y,'=');
  routeLine([[58,39],[61,39],[61,57],[wx,57],wood]);
  routeLine([village,[vx,64],[wx+12,64],[wx+12,wy],wood]);
  routeLine([wood,...southern,bay]);
  routeLine([village,[vx,vy+9],[ex,vy+9],bay]);
  routeLine([[bx,35],[138,35],[138,ey],[ex,ey]]);
  routeLine([bay,[ex,92],[140,92]]);
  routeLine([wood,[wx,93],[13,93]]);
  routeLine([[wx-12,wy],[wx-12,wy-9],[wx,wy-9],[wx+12,wy-9],[wx+12,wy],[wx+12,wy+9],[wx-12,wy+9],[wx-12,wy]]);
  routeLine([[ex-10,ey],[ex-10,ey-9],[ex+10,ey-9],[ex+10,ey+9],[ex-10,ey+9],[ex-10,ey]]);
  routeLine([[73,12],[73,7],[88,7],[88,12]]);
  for(let [x,y] of [[vx,vy],[wx,wy],[ex,ey],[hx,hy]]){
   plaza(x,y,10,6,1);routeLine([[x-9,y],[x+9,y]],1);
   routeLine([[x,y-4],[x,y+5]],1);
   for(let d of [-1,1]){decor(x+3.3*d,y-1.6,'lamp',1,1.9);decor(x+3.4*d,y-1.34,'flowers',1.4,.85);decor(x+3.6*d,y+3.95,'flowers',2.1,1.3)}
  }
  // Crossing watch moves out of the old courtyard to the river in the east.
  for(let [src,sign,caption,art] of [['guard','trailpost','Trail board',14],['gym','guild','Map guild','regionart8'],['bridge','lockpost','West lock',14],['camp','oldcamp','Spring','outposts4'],['windgate','oldgate','Windways',14]]){
   const p=thingsMap.get(src);
   add(sign,p.x,p.y,caption,art,sign==='guild'?4.6:sign==='oldcamp'?2.65:1.45,sign==='guild'?4.4:sign==='oldcamp'?2.8:1.67)
  }
  let guard=thingsMap.get('guard');
  add('guard',vx+3,vy+2,guard.label,guard.obj,1.53,1.75);
  plaza(bx,30,4,3);plaza(bx,19,4,3);
  add('bridge',bx+1,28,'Crossing',ch().bridge[0],1.42,1.67);
  add('camp',bx-2,20,'Camp',24,1.4,1.65);
  add('windgate',bx+2,21,'Windways','outposts3',2.6,2.84);
  add('gym',hx,hy-2,locationData().keeper+'’s Hall','hall',5.35,5.15,{radius:1});
  add('worksite',vx,vy-2,labels[4],'regionart'+i,5.8,5.6,{radius:1});
  add('inn',vx-7,vy-2,'Inn','outposts5',4.25,4.4);
  add('bazaar',vx+7,vy-2,'Market','outposts1',3.84,3.5);
  add('station',wx,wy-2,'Ranger lodge','outposts8',4.83,4.8);
  add('campfire',wx-7,wy-2,'Trail kitchen','outposts2',3.77,3.2);
  add('winch',ex,ey-2,fieldCases[i].device,[17,21,24,18,22,23,19,29][i],4.85,4.65);
  add('boathouse',ex-7,ey-2,'Charter','outposts7',4.2,3.8);
  add('highspring',hx-7,hy-2,'Rest spring','outposts4',3.8,3.7);
  add('supply',hx+7,hy-2,'Supplies','outposts1',3.65,3.22);
  const pads=[[south(),42],[layouts[i][4],10],[vx-4,vy+3],[wx+7,wy-2],[ex+7,ey-2],[hx+5,hy+3]];
  for(let j=2;j<=5;j++)add('balloon'+j,...pads[j],'Air stop','outposts0',2.82,3.42,{pad:j});
  const side=wx<40?1:-1;
  let clues=[[wx+side*11,wy-8],[wx-side*11,wy-8],[wx-side*11,wy+8]];
  if(i%2)clues.reverse();
  clues.forEach(([x,y],j)=>{plaza(x,y,2,1);add('print'+j,x,y,fieldCases[i].tracks[j],j===2?'outposts6':j===0?'barrels':'flowers',j===2?3.4:1.7,j===2?3.4:1.4,{print:j})});
  for(let [n,x,y] of [[0,13,93],[1,140,92],[2,138,35],[3,78,7]]){
   plaza(x,y,2,2);newCache(n,x,y-1);
   decor(x+2,y-1,'biomes'+treeKey(i),3.08,3.48)
  }
  const tx=main[0][0];
  roadCoach(8,tx,38);roadCoach(9,wx+1,wy-9);roadCoach(10,ex-9,ey+8);
  roadCoach(11,Math.floor((bx+hx-10)/2),17);
  roadCoach(12,Math.round((wx+vx)/2),63);
  for(let [x,y] of [[tx,39],[wx,wy-9],[ex-9,ey+9],[Math.round((wx+vx)/2),64]])plaza(x,y,2,1);
  for(let [x,y] of [[vx-10,vy+7],[wx-9,wy+4],[wx+8,wy-6],[ex+6,ey+6],[ex-9,ey-7],[hx-15,14],[vx-11,vy-7],[88,10],[115,39],[72,84],[49,71],[24,84]]){
   if(x<67&&y<53||y<27&&y>21||landmarks.some(l=>Math.hypot(l.x-x,l.y-y)<3.1))continue;
   meadow(x,y);roam.push([x,y])
  }
  if(!i)buildHaven({plaza,routeLine,decor,add});
  if(i===5&&voltComplete()){
   const x=83,y=43,actor=voltridgeChoice()===0?31:12;
   plaza(x,y,2,1);routeLine([[x,y+1],[x+3,y+1],[x+3,40]]);
   add('voltWitness',x,y,voltridgeChoice()===0?'Oda':'Ivo',actor,1.45,1.72,{who:true})
  }
  if(i===3)plantFern({plaza,routeLine,decor,add});
  if(i===2)extendCinder({plaza,routeLine,decor,add});
  if(i===1)growCoralKey({plaza,routeLine,decor,add});
  const flight=kiteFlights[i][1],[kx,ky]=flight.at(-1);
  for(let x=kx-4;x<=kx+4;x++)for(let y=ky-3;y<=ky+3;y++){
   if(Math.hypot((x-kx)/4,(y-ky)/3)>1+R(x,y)*.19)continue;
   if(terrain(x,y)==='~')setCell(x,y,'.')
  }
  routeLine(flight);plaza(kx,ky,2,2);
  add('paperKite',kx,ky,'Folded letter',0,1.66,2.26,{kite:true});
  for(const d of [-1,1])decor(kx+2.6*d,ky-1,'biomes'+treeKey(i),2.41,2.76);
  // A handful of habitations along long roads between the towns.
  for(const [x,y,key] of [[55,55,6],[71,62,6],[134,45,5],[102,76,2],[87,7,6],[71,15,3],[32,67,2],[72,85,4]]){
   if(landmarks.some(p=>Math.hypot(p.x-x,p.y-y)<5)||roads.has(posKey(x,y)))continue;
   plaza(x,y,2,2);decor(x,y,'outposts'+key,3.45,3.25);
   setCell(x,y,'X')
  }
 }else{
  const depth=[33,41,32,40,35,43,34,41][i],end=[62,63,65,64,60,66,63,67][i];
  routeLine([[29,5],[43,5],[43,10],[end,10]]);
  routeLine([[29,22],[43,22],[43,10]]);
  routeLine([[29,22],[29,29],[17,29],[17,depth],[31,depth],[31,39],[54,39],[54,depth],[66,depth],[66,24],[end,24],[end,10]]);
  routeLine([[9,39],[17,39],[17,depth]]);routeLine([[43,22],[43,39]]);
  const n=sealOrder().at(-1),a=thingsMap.get('seal'+n);
  add('seal'+n,31,38,a.label,13,1.75,2);
  add('warden',66,23,castNames[ch().warden],ch().warden,1.48,1.76);
  add('heart',end,9,'Guardian',13,2.75,3.2,{boss:ch().boss});
  add('underground',54,depth-1,'Mineral pool','outposts4',3.2,3.2);
  add('mural',43,9,'Wall carving','outposts3',3.5,3.5);
  add('tunnel',17,4,'Lift',19,2.65,2.6);
  add('deepLift',end-5,9,'Lift',19,2.65,2.6);
  roadCoach(13,42,34);
  newCache(4,9,38);newCache(5,70,12);routeLine([[70,12],[end,12]]);
  for(let p of landmarks)if(!kept(p.x,p.y))plaza(p.x,p.y,2,1);
  for(let [x,y] of [[37,39],[62,16],[49,10],[58,40]]){meadow(x,y);roam.push([x,y])}
 }
 for(let p of landmarks){
  if(p.mon||p.kite)continue;
  if(placed.has(posKey(p.x,p.y))){
   if(p.radius===1){for(let offset of [-1,1])setCell(p.x+offset,p.y,'X')}
   setCell(p.x,p.y,'X')
  }
 }
 const biome=treeKey(i),other=biome===2*i?biome+1:biome-1;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(kept(x,y))continue;
  let k=terrain(x,y),r=R(x,y);
  if(k==='g'){trees.push({x,y,obj:8,w:1.09,h:.89});continue}
  if(k!=='.'||clear.has(posKey(x,y)))continue;
  let border=dirs.some(([a,b])=>terrain(x+a,y+b)==='~');
  if(r<(v?.13:.153+.083*Math.sin(.36*x-.33*y+i))||border&&r<.52){
   const canopy=R(y,x)>.28&&!v,w=canopy?2.19+r*1.34:1.25+r*1.2;
   trees.push({x,y,obj:v?10:9,dressing:v?'':'biomes'+(canopy?biome:other),w,h:canopy?w*1.2:w});
   setCell(x,y,'X')
  }else if(r>.92)decor(x,y,'flowers',1.22,.82)
 }
 // Carry the native plant life through to the historic routes.
 if(!v)for(const t of trees)if(!t.dressing&&[4,5,6,7,10].includes(t.obj)&&R(t.y,t.x)>.42)t.dressing='biomes'+(t.obj===10?other:biome);
 for(let [j,[x,y]] of roam.entries()){
  const zone=v?1:wardAt(x,y),herd=nativePool(i,zone);
  if(!dirs.some(([a,b])=>roads.has(posKey(x+a,y+b)))&&!route(v?17:y<23?58:vx,v?23:y<23?17:vy,x,y,true))continue;
  if(terrain(x,y)==='g'&&landmarks.every(p=>Math.hypot(p.x-x,p.y-y)>2))add('roamerF'+j,x,y,'',0,1.62,1.56,{mon:herd[(i+j)%herd.length]})
 }
 if(!v)placeChorus(add,[[south(),42],[vx,vy],[wx,wy],[ex,ey],[vx-7,vy]]);
 if(!v&&!i)placeSightings(add);
 if(!v){
  buildHarbour(add,pave);
  townPlans.build();
  const port=thingsMap.get('port');
  const nestX=port.x-2,nestY=Math.min(48,port.y-4);
  pave(nestX,nestY,'=');pave(nestX+1,nestY,'=');
  add('weatherSong',nestX,nestY,'Wildlife nest',0,1.65,1.56,{mon:sideJobs[i][2],nest:true});
  // The resident can leave their doorstep. Keep the square walkable.
  const neighbour=thingsMap.get('villager');
  setCell(neighbour.x,neighbour.y,':');
  populatePier(add)
 }
 if(!v)flyOver=new Set(trees.filter(p=>terrain(p.x,p.y)==='X'&&!placed.has(posKey(p.x,p.y))).map(p=>p.y*W+p.x));
}


// District centres have stonework, pennants and local vegetation. The quarter
// bell and the old harbour point remain the anchors for every map.
function paintDistricts(z){
 const [v,,w,b,p]=islandPlans[S.i],tint=['#df645a','#00afa7','#ff932e','#a1cf44','#ffd23b','#7bbbf0','#c083ff','#edb843'][S.i];
 for(let [x,y] of [v,w,b,p]){
  z.save();z.translate((x+.5)*R,(y+.5)*R);
  z.strokeStyle='#674326a1';z.lineWidth=4;
  z.beginPath();z.ellipse(0,0,44,39,0,0,Math.PI*2);z.fillStyle='#ffedbe';z.fill();z.stroke();
  for(let j=0;j<8;j++){
   z.rotate(Math.PI/4);z.beginPath();z.moveTo(0,-34);z.lineTo(-7,-8);z.lineTo(0,0);z.lineTo(7,-8);
   z.fillStyle=j%2?tint:'#16435c';z.fill()
  }
  z.restore()
 }
}
function districtLife(t,X,Y,u){
 const i=S.i,[v,,a,b,peak]=islandPlans[i],glow=has('restored');
 const colour=['#ff9198','#8ff3ff','#ff923d','#9bffb6','#ffd752','#caf4ff','#d5a2ff','#ffe59c'][i];
 for(let [idx,[cx,cy]] of [v,a,b,peak].entries()){
  if(Math.abs(cx-S.x)>16||Math.abs(cy-S.y)>17)continue;
  const x=X(cx,cy),y=Y(cy);
  c.save();
  if(!coastlineCamera.active)for(const side of [-1,1]){
   const start=x+side*3.3*u,end=x+side*7*u;
   c.beginPath();c.moveTo(start,y-3.2*u);c.quadraticCurveTo((start+end)/2,y-2.55*u,end,y-3.85*u);c.strokeStyle='#583223';c.lineWidth=1.4;c.stroke();
   for(let j=1;j<7;j++){
    const q=j/7,px=start+(end-start)*q,py=y+u*(-3.2+1.3*q-1.95*q*q);
    c.fillStyle=j%2?colour:'#fff2c9';c.beginPath();c.moveTo(px-.18*u,py);c.lineTo(px+.18*u,py);c.lineTo(px+Math.sin(t*.0031+q*8)*.08*u,py+.49*u);c.fill()
   }
  }
  if(idx===0&&glow){
   const g=c.createRadialGradient(x,y-5*u,0,x,y-5*u,5.5*u);
   g.addColorStop(0,'#fff6ab87');g.addColorStop(.56,colour+'30');g.addColorStop(1,colour+'00');c.fillStyle=g;c.fillRect(x-6*u,y-11*u,u*12,u*12)
  }
  c.restore()
 }
 if(S.x<65&&S.y<53)return;
 c.save();
 const w=innerWidth,h=innerHeight;
 for(let j=0;j<(motionLow?0:36);j++){
  const phase=j*7.65+t*.002;let x=(rd(i+j,84)*w+t*.029)%w,y=(rd(i+j,9)*h+t*(i===2?.09:.024))%h;
  if(i===2||i===6)y=h-y;
  c.fillStyle=j%3?colour:'#fff6b1';c.globalAlpha=.49+.37*Math.cos(phase);c.beginPath();
  c.ellipse(x,y+Math.sin(phase)*6,u*.091,u*(.032+.022*Math.sin(phase)),phase,0,7);c.fill()
 }
 c.restore()
}

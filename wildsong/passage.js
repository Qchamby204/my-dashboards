'use strict';
// The Windways are continuous landscapes. Each one folds three named stretches
// around a landmark. The rescue, trainers, coves and watch posts share the map.
const isPassage=()=>S?.area==='passage';
const pathNames=[
 ['Poppy Downs','Pennant Hill','Turnstone Bluffs'],
 ['Sailcloth Bay','The Broken Boom','Salvage Cut'],
 ['Ember Orchard','First Furnace','The Smoke Stair'],
 ['Mothwood','Canopy Library','The Long Roots'],
 ['Weatherfields','Faraday Mill','Blue Needle Rise'],
 ['Foxglove Pass','Listening Post','Blueglass Inlet'],
 ['Wickfen','House of Lamps','The Quiet Mile'],
 ['The Last Mooring','Solar Lens','Windward Stair']
];
const routeArt=i=>'trailbg/'+i+'.webp';
const iconsByRoute=['Bell tower','Hoist','Kiln','Tree house','Turbine','Ice cave','Shrine','Observatory'];
const routeClear=()=>S.i===4&&voltridgeChoice()!==null&&!has('voltLegacy')?voltComplete()||has('deep')||S.crests>S.i:has('rescue')||has('legacyRoad')||has('deep')||S.crests>S.i;
const ridable=()=>onSounding()?canReachOutcrop():!vaultMode&&!railMode()&&!onVoltridgeRoute()&&S?.area!=='vault'&&!onFar();
const mount=()=>ridable()?S.ride||'':'';
const mountRoster=[['run',41,0,'Run','Race along trails on Rimefang.'],['swim',9,1,'Swim','Cross the water and reach hidden reefs on Tidalis.'],['fly',11,3,'Fly','Soar over water and treetops to high nests on Redgale.']];
const rideFrames={},landmarkArt=[];
let flyOver=new Set();
function loadRides(){
 for(let [key] of mountRoster){
  const frames=rideFrames[key]=[];
  for(let d=0;d<3;d++)deferArt(frames,d,(key==='swim'?'first/':'rides/')+key+'-'+d+'.webp')
 }
 for(let i=0;i<8;i++)deferArt(landmarkArt,i,'landmark/'+i+'.webp')
}
function passable(x,y){
 if(x<0||x>=W||y<0||y>=H)return false;
 const cell=terrain(x,y);
 if(cell!=='~'&&cell!=='X'&&cell!=='^')return true;
 const k=mount();
 if(onSounding())return cell==='~'&&(k==='fly'||k==='swim'&&S.soundings.index===1);
 if(k!=='fly'&&k!=='swim')return false;
 if(!isPassage()&&!bridgeOpen()&&y<27)return false;
 if(cell==='~')return S.i!==2||k==='fly'||isPassage();
 if(k!=='fly')return false;
 if(cell==='^')return true;
 return (isPassage()||onMainland())&&flyOver.has(y*W+x)
}
function mountPanel(){
 if(!ridable())return toast('Meet your mounts outside.');
 let k=mount(),off='~X^'.includes(terrain(S.x,S.y));
 modal('Trail companions','<div class="stack"><div class="rideCards">'+mountRoster.map(([id,n,l,t,d])=>'<button class="rideCard '+(k===id?'on':'')+'" onclick="ride(\''+id+'\')" '+(l>S.crests||id==='run'&&off?'disabled':'')+'><img alt="" src="folk/ride-'+id+'-1.webp"><div><b>'+t+' • '+names[n]+'</b><small>'+(l>S.crests?'Earn the '+areas[l-1].crest+' Crest':d)+'</small></div></button>').join('')+'</div><small>'+(off?'Return to an open patch of land to dismount.':'The rescue crew lends you a mount. Your party keeps all four moves.')+'</small>'+btn('On foot',"ride('')",'small',off)+btn('Call '+name(lead()),'checkIn()','small sea')+'</div>')
}
function ride(id){
 if(!ridable())return;
 let entry=mountRoster.find(a=>a[0]===id);
 if(id&&(!entry||entry[2]>S.crests))return;
 if(onSounding()&&S.x>=34&&S.y<9&&id!=='fly'&&!(id==='swim'&&S.soundings.index===1))return toast('Ride back to the shore before dismounting.');
 let prev=S.ride;S.ride=id;
 if(!passable(S.x,S.y)){S.ride=prev;return toast('Find open ground first.')}
 trailCache=null;closeUI();save();hud();if(id)cry(entry[1]);renderMap(performance.now())
}
function mountButton(){
 if(!ridable())return '';
 return '<button onclick="mountPanel()" aria-label="Choose a mount" class="dark rideKey"><img src="folk/ride-'+(mount()||'run')+'-1.webp" alt="">'+(mountRoster.find(a=>a[0]===mount())?.[3]||'Ride')+'</button>'
}
function rideWake(t,x,y,u){
 const k=mount();if(!k)return;
 c.save();c.lineWidth=2;
 if(k==='swim'&&terrain(S.x,S.y)==='~'){
  for(let j=0;j<3;j++){
   const f=(t/1350+j/3)%1;
   c.strokeStyle='rgba(215,255,255,'+(1-f)+')';c.beginPath();c.ellipse(x,y,u*(.46+.79*f),u*(.13+.32*f),0,0,7);c.stroke()
  }
 }else if(k==='fly'||clock){
  for(let j=0;j<6;j++){
   let f=(t/(k==='fly'?1510:600)+j/6)%1,spread=(j%2?1:-1)*u*.54;
   c.fillStyle=k==='fly'?'#ffe296':'#d8fcff';c.globalAlpha=1-f;
   c.fillRect(x+spread-dirs[dir][0]*f*u,y-(k==='fly'?.67:.09)*u-dirs[dir][1]*f*u-f*u*.28,u*.082,u*.095)
  }
 }
 c.restore()
}
function trailModeName(){
 const x=mirrorX(S.x);
 return pathNames[S.i][x<36?0:x<72?1:2]
}
const mirrorX=x=>S.i%2?108-x:x;
const coastSite=()=>thingsMap.get('vault');
function resetTrailPosition(){S.x=mirrorX(9);S.y=52;S.safe=7}
function startPassage(){
 if(!bridgeOpen())return;
 closeUI();S.area='passage';resetTrailPosition();guiding=false;
 if(has('lookout')){S.x=mirrorX(53);S.y=32}
 showMap();save();
 if(!has('windIntro')){
  flag('windIntro');save();
  fieldScene(trailOpening(),()=>{hud();toast('Follow the pennants • Tap Ride to travel')},'Take the trail',routeArt(S.i),false)
 }
}
function backToCoast(end=false){
 if(!isPassage())return;
 S.area='coast';const pendingVolt=S.i===4&&voltridgeChoice()!==null&&!routeClear();S.x=pendingVolt?114:layouts[S.i][3];S.y=pendingVolt?30:19;S.safe=6;guiding=false;save();showMap();
 if(end)vaultGuide()
}
function trailTarget(){
 const c=chapterState();
 if(!has('fork'))return 'fork';
 if(!has('trailHelp'))return c.track===1?'reeds':'ridge';
 if(!has('lookout'))return 'lookout';
 if(!has('pupil'))return 'coach0';
 if(!has('signalA'))return 'signalA';
 if(!has('signalB'))return 'signalB';
 if(!has('rescue'))return 'rescue';
 return 'far'
}
function windTask(){
 const id=trailTarget(),v=thingsMap?.get(id);
 return ({fork:'Choose a trail',ridge:'Take the high path',reeds:'Follow the reeds',lookout:'Reach the '+iconsByRoute[S.i].toLowerCase(),coach0:'Train with '+trainerData(0).title.split(' ').at(-1),signalA:rescueCases[S.i].a[0],signalB:rescueCases[S.i].b[0],rescue:rescueCases[S.i].goal,far:'Take the vault path'})[id]||v?.label
}
function windHint(){
 return ({fork:'Choose a guide. The ridge offers a coaching match. The low path leads to a wildling. You can return for the other encounter.',ridge:'Beat a local trainer to earn a healing kit.',reeds:'Meet the animal in the reeds. You can battle or leave it a snack.',lookout:'Meet the rescue party under the landmark. Rest by the pool nearby.',coach0:keeperAdvice(S.i),signalA:'Investigate the first signal. Your journal will keep the evidence.',signalB:rescueCases[S.i].a[2],rescue:rescueCases[S.i].b[2],far:'The way is open. Continue to '+ch().vault+' or stay to train.'})[trailTarget()]
}
function buildPassage(){
 vaultMode=false;W=109;H=65;trees=[];landmarks=[];thingsMap=new Map();near=null;water=[];
 const i=S.i,roll=(x,y)=>rd(x+11*i,y+47*i),height=[22,37,13,36,19,37,14,34][i],last=[38,15,42,18,35,17,40,14][i];
 const coords=new Set(),trail=(x,y,v)=>setCell(mirrorX(x),y,v);
 map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,a)=>{
  const x=mirrorX(a);
  let edge=3+Math.sin(x*.25+i)*2.3+Math.cos(y*.29)*1.5;
  if(Math.min(x,y,W-1-x,H-1-y)<edge||((x-53)/9)**2+((y-56)/10)**2<1.29||((x-90)/9)**2+((y-7)/8)**2<1.35)return '~';
  if(Math.abs(x-35-3*Math.sin(y/5+i))<2.8||Math.abs(x-71-4*Math.cos(y/6+i))<3)return '~';
  return Math.sin(x*.37+y*.11+i)+Math.cos(y*.42)+roll(x,y)*.7>1.42?'g':'.'
 }));
 function lane(pts){
  let [x,y]=pts[0];
  for(let [u,v] of pts)for(;;){
   let n=terrain(mirrorX(x),y);
   trail(x,y,n==='~'||n==='='?'=':':');
   if(u===x&&v===y)break;
   if(x!==u)x+=Math.sign(u-x);else y+=Math.sign(v-y)
  }
 }
 function add(id,x,y,label,obj=13,size=1.7,who=false,attrs={}){
  x=mirrorX(x);
  let p={id,x,y,label,obj,w:size,h:size,who,radius:0,...attrs};
  landmarks.push(p);thingsMap.set(id,p);
  for(let xx=x-Math.ceil(size/2);xx<=x+Math.ceil(size/2);xx++)for(let yy=y-Math.ceil(size);yy<=y+1;yy++)coords.add(posKey(xx,yy));
  if(!p.mon){
   if(!attrs.special)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!a&&!b)continue;else if(terrain(x+a,y+b)!=='~')setCell(x+a,y+b,':');
   setCell(x,y,'X');if(!attrs.special)setCell(x,y+1,':')
  }
 }
 const endY=last>30?12:48;
 lane([[8,52],[14,52],[14,43],[18,43],[18,18],[28,18],[28,height],[43,height],[43,32],[53,32]]);
 lane([[14,43],[25,43],[25,52],[41,52],[41,40],[53,40],[53,32]]);
 lane([[46,32],[62,32],[62,20],[57,20],[57,12],[65,12],[65,23],[65,last],[82,last],[82,33],[93,33],[93,endY],[101,endY],[101,32],[102,32]]);
 lane([[47,32],[47,41],[61,41],[61,49],[66,49],[66,56],[83,56],[83,46],[96,46],[96,33],[101,33]]);
 lane([[14,28],[10,28],[10,10],[27,10],[27,18]]);
 lane([[43,height],[43,10],[53,10],[53,32]]);
 lane([[78,last],[78,19],[84,19],[84,11]]);
 for(let [x,y,w,h] of [[18,28,2,3],[25,47,2,2],[53,36,2,2],[65,16,2,1],[82,27,2,1],[93,23,2,2],[86,46,2,2],[45,22,3,2]]){
  for(let u=-w;u<=w;u++)for(let v=-h;v<=h;v++)if(terrain(mirrorX(x+u),y+v)!=='~')trail(x+u,y+v,'g')
 }
 add('base',8,51,'Harbour',19,2.7);
 add('fork',14,42,'Fork',14,1.7);
 add('reeds',25,51,'Reeds',26,1.65);
 add('lookout',53,31,iconsByRoute[i],16,6.8,false,{landmark:true});
 add('heal',47,31,'Rest',20,2.65);add('shop',47,40,'Supplies',1,3.1);
 add('signalA',65,11,rescueCases[i].a[0],[25,23,24,18,17,26,29,30][i],2.8);
 add('signalB',82,last-1,rescueCases[i].b[0],[31,31,21,18,17,16,25,26][i],3);
 add('rescue',93,endY-1,rescueCases[i].goal,rescueCases[i].actor,1.85,true);
 add('far',101,31,'Vault path',19,3.45);
 for(let [n,x,y] of [[0,57,19],[1,18,17],[2,10,9],[3,66,55],[4,84,18]]){
  let d=trainerData(n);add(n===1?'ridge':'coach'+n,x,y,d.title,d.actor,1.72,true,{trainer:n})
 }
 // A swimming-only passage or a flying approach to the high roost.
 for(let x=48;x<=58;x++)for(let y=52;y<=60;y++)trail(x,y,x>=50&&x<=56&&y>=54&&y<=58?'.':'~');
 add('reef',53,55,'Tide pool',20,2.25,false,{special:'swim'});
 for(let x=88;x<=92;x++)for(let y=6;y<=10;y++)trail(x,y,'^');
 add('roost',90,7,'Cloud nest',26,2.4,false,{special:'fly'});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=terrain(x,y),r=roll(x,y);
  if(k==='^'){trees.push({x,y,obj:10,w:1.62,h:1.44});continue}
  if(k==='g'){trees.push({x,y,obj:8,w:1.1,h:.88});continue}
  if(k!=='.'||coords.has(posKey(x,y))||Math.abs(mirrorX(x)-53)<=4&&y>51)continue;
  if(r<.15+.086*Math.sin(.35*x+.41*y)||dirs.some(([a,b])=>terrain(x+a,y+b)==='~')&&r<.4){
   let obj=roll(y,x)<.19?10:pickFrom(i,roll(x+78,y)),w=obj===10?1.4:2.15+roll(x+51,y)*.62;
   trees.push({x,y,obj,w,h:w*(obj===5?1.35:1)});setCell(x,y,'X')
  }else if(r>.95)trees.push({x,y,obj:9,w:1.05,h:.9})
 }
 const pool=locationData().w;
 const grass=trees.filter(v=>v.obj===8&&!coords.has(posKey(v.x,v.y)));
 for(let [j,x,y] of [[0,22,33],[1,24,47],[2,50,38],[3,64,17],[4,80,29],[5,88,42],[6,46,21],[7,99,52]]){
  let dist=p=>Math.abs(mirrorX(x)-p.x)+Math.abs(y-p.y);
  let pos=grass.filter(p=>landmarks.every(l=>Math.abs(l.x-p.x)+Math.abs(l.y-p.y)>3)).sort((p,q)=>dist(p)-dist(q))[0];
  if(pos)add('roamerP'+j,mirrorX(pos.x),pos.y,'',0,1.45,false,{mon:pool[(j+i)%pool.length]})
 }
 for(const t of trees)if([4,5,6,7,10].includes(t.obj)&&terrain(t.x,t.y)!=='^'&&rd(t.x,t.y)>.28)t.dressing='biomes'+(t.obj===10?(treeKey(i)^1):treeKey(i));
 flyOver=new Set(trees.filter(p=>p.obj!==8).map(p=>p.y*W+p.x));
 if(typeof roadPatrol!=='undefined')roadPatrol.place(true);
 if(!passable(S.x,S.y))resetTrailPosition();
 ground=paint(i)
}
function rideTo(id){
 const p=thingsMap.get(id);if(!p)return;
 if(p.special){
  const info=mountRoster.find(m=>m[0]===p.special);
  if(S.crests<info[2])return toast('Earn the '+areas[info[2]-1].crest+' Crest first.');
  if(mount()!==p.special&&mount()!=='fly')ride(p.special)
 }
 go(id)
}
function windJournal(){
 const i=S.i,t=trailTarget();
 modal(trailModeName(),'<div class="stack"><div class="journalArt" style="background-image:linear-gradient(0deg,#07172beb,transparent),url('+routeArt(i)+')"><div class="tiny gold">Windways • '+areas[i].n+'</div><h2>'+windTask()+'</h2></div><p>'+windHint()+'</p>'+btn(ico('star')+' '+windTask(),"go(taskId())",'primary')+'<div class="grid">'+btn('Trail map','islandMap()','small')+btn('Ride','mountPanel()','small sea')+'</div><div class="questList">'+['fork','trailHelp','lookout','pupil','signalA','signalB','rescue'].map((k,n)=>'<div class="'+(has(k)?'done':'')+'">'+ico(has(k)?'check':'star')+['Choose a path','Help at the fork',iconsByRoute[i],'Learn the field rule',rescueCases[i].a[0],rescueCases[i].b[0],rescueCases[i].goal][n]+'</div>').join('')+'</div>'+(has('signalA')?'<p>'+rescueCases[i].a[2]+'</p>':'')+(has('signalB')?'<p>'+rescueCases[i].b[2]+'</p>':'')+trailChecklist()+(typeof trailCircuit==='undefined'?'':trailCircuit.link())+btn('Return to coast','backToCoast()','small')+'</div>')
}
function trailChecklist(){
 return '<h3>Local challengers</h3><div class="waypoints">'+[0,1,2,3,4].map(j=>'<button onclick="go(\''+(j===1?'ridge':'coach'+j)+'\')">'+ico(has('trainer'+j+'-')?'check':'star')+' '+trainerData(j).title+'</button>').join('')+'</div><div class="grid">'+['reef','roost'].map(k=>btn((has(k)?'✓ ':'')+(k==='reef'?'Tide pool':'Cloud nest'),"rideTo('"+k+"')",'small')).join('')+'</div><small>Return on Tidalis or Redgale for new encounters and memories.</small>'
}
function roadLogButton(){
 return btn(ico('wind')+' Windways • '+totalRoad()+'/40','roadLedger()','small sea')
}
function roadLedger(){
 const wins=totalRoad(),complete=areas.filter((_,i)=>has('rescue',i)).length;
 modal('The Windways','<div class="stack"><div class="journalArt" style="background-image:linear-gradient(0deg,#06172cec,transparent),url('+routeArt(S.i)+')"><div class="tiny gold">'+wins+'/40 trainers • '+complete+'/8 rescues</div><h2>'+(wins===40?'Master of the Windways':'The rescue crews')+'</h2></div><p>Cross the bridge on each island to find its Windways. Defeat all 40 challengers for 2,000 coins and 12 Prism crystals. Rematches scale with your lead.</p><p><b>Watch patrol • '+courierCount()+'/20</b> Find two more trainers on the coast of each island and a third in every other vault.</p>'+areas.map((a,i)=>{
  const ok=S.crests>i||has('span',i),present=S.i===i&&!railMode();
  let act=vaultMode?"go('exit')":!present?'travel('+i+')':isPassage()?'windJournal()':"go('windgate')";
  return '<button class="row flex roadRow" '+(ok?'onclick="'+act+'"':'disabled')+'><img src="landmark/'+i+'.webp" alt=""><div class="grow"><b>'+a.n+' • '+roadScore(i)+'/5</b><small>'+(ok?(has('rescue',i)?'Safe':'Rescue')+' • '+(has('reef',i)?'✓ ':'')+'Pool • '+(has('roost',i)?'✓ ':'')+'Nest':'Open the crossing')+'</small></div>'+(ok?(vaultMode?'Exit':present?'Visit':'Sail'):ico('padlock'))+'</button>'
 }).join('')+'</div>',menu)
}
function pinImage(p,j){
 let icoKey=p.id===objective()?'star':({base:'run',heal:'heart',shop:'bag',spring:'heart',gym:'crest',camp:'moon',port:'wind',signalA:'bell',signalB:'bell',windgate:'wind',reef:'drop',roost:'wind',far:'run',lookout:'sun',fork:'map',reeds:'leaf'})[p.id]|| (p.trainer!==undefined?'team':null);
 return icoKey?ico(icoKey):j==null?ico(p.who?'speech':'pin'):j+1
}
function inspectPin(id){
 const p=thingsMap.get(id),d=bestTrail(p),hint=id===objective()?clue():p.special&&onSounding()?survey().clue:p.special==='fly'?'Fly with Redgale after the Forge Crest.':p.special?'Swim with Tidalis after the Breeze Crest.':p.trainer!==undefined?trainerData(p.trainer).line:({heal:'Fully restore your party for free.',shop:'Buy Trail crystals, nectar and other supplies.',camp:'Recover and hear a story by the fire.',gym:'Challenge the Keeper for a crest.',windgate:'Discover the island routes, rescue crews and five trainers.',relic:'A treasure waits off the trail.',chest:'A treasure waits off the trail.'})[id]||'';
 let who=p.who?person(p.obj):p.landmark?'<img src="landmark/'+S.i+'.webp" alt="">':p.boss?img(p.boss):'';
 modal(p.label||'Treasure','<div class="stack"><div class="dialogue">'+who+'<p>'+(hint||zoneName())+'<small class="mt">'+(d?d.length+' steps':p.special?'Ride required':'No path from here')+'</small></p></div>'+btn(p.special?'Ride there':'Walk there',"rideTo('"+id+"')",'primary',!d&&!p.special)+btn('Back to map','islandMap()','small')+'</div>',islandMap)
}
function passageMap(){
 const defs=landmarks.filter(p=>!p.mon).sort((a,b)=>(b.id===objective())-(a.id===objective()));
 const pins=chartPins(defs,300);
 modal(trailModeName(),'<div class="stack"><div class="mapTop">'+btn(ico('star')+windTask(),'go(taskId())','primary small')+btn('Journal','journal()','small')+'</div>'+fastPlaces().replace('</div>','<button onclick="backToCoast()">Coast</button></div>')+'<div class="localMap" style="aspect-ratio:'+W+'/'+H+'"><canvas id="miniTerrain"></canvas>'+defs.map((p,j)=>'<button aria-label="'+p.label+'" title="'+p.label+'" onclick="inspectPin(\''+p.id+'\')" class="pin '+(j?'':'mainpin')+'" style="left:'+100*pins[j][0]/W+'%;top:'+100*pins[j][1]/H+'%">'+pinImage(p,j)+'</button>').join('')+'<i class="you" style="left:'+100*(S.x+.5)/W+'%;top:'+100*(S.y+.5)/H+'%"></i></div><small>Blue marks you. Gold marks your next stop. Tap a pin for details.</small><div class="waypoints">'+defs.map((p,j)=>'<button onclick="rideTo(\''+p.id+'\')"><b>'+pinImage(p,j)+'</b>'+p.label+'</button>').join('')+'</div>'+roadLogButton()+'</div>',closeUI,true);
 let cv=$('miniTerrain');cv.width=W*7;cv.height=H*7;
 let z=cv.getContext('2d');z.fillStyle=climates[S.i][4];z.fillRect(0,0,cv.width,cv.height);z.drawImage(ground,0,0,cv.width,cv.height);
 for(let p of trees){z.fillStyle=p.obj===8?'#51923b':'#235152';z.fillRect(p.x*7,p.y*7,6,6)}
 z.beginPath();let x=S.x+.5,y=S.y+.5;z.moveTo(x*7,y*7);
 for(let d of bestTrail(defs[0])||[]){x+=dirs[d][0];y+=dirs[d][1];z.lineTo(x*7,y*7)}
 z.lineWidth=10;z.strokeStyle='#785624';z.stroke();z.lineWidth=6;z.strokeStyle='#ffeb75';z.stroke()
}
function showTag(p){
 if(p.id===taskId())return true;
 if((p.print!==undefined||p.pad||p.id==='worksite'||p.id==='station'||p.id==='winch'||p.cache!==undefined)&&Math.hypot(p.x-S.x,p.y-S.y)<7.8)return true;
 const d=Math.hypot(p.x-S.x,p.y-S.y);
 return p.trainer!==undefined&&d<8||['heal','shop','camp','port','station','windgate','spring','exit','watch'].includes(p.id)&&d<6||d<3.7
}
function regionalLight(t,X,Y,u){
 if(onSounding())return surveyLight(t,X,Y,u);
 if(vaultMode||railMode()||onVoltridgeRoute())return;
 const i=S.i,restored=S.crests>i||isPassage()&&has('rescue');
 const key=isPassage()?'lookout':'site',site=thingsMap.get(key);
 c.save();
 const w=innerWidth,h=innerHeight;
 const tint=['#ffb653','#5be7fc','#f97730','#1d8753','#f2b164','#4b91d3','#43338b','#ffc34c'][i];
 const grad=c.createLinearGradient(0,0,w*.44,h);grad.addColorStop(0,tint+'25');grad.addColorStop(.53,tint+'00');grad.addColorStop(1,'#0c285c27');c.fillStyle=grad;c.fillRect(0,0,w,h);
 if(i===6){
  c.fillStyle=i===6?'#1d0d432c':'#25223c44';c.fillRect(0,0,w,h);
  for(let p of landmarks.filter(a=>!a.mon&&!a.who)){
   let x=X(p.x,p.y),y=Y(p.y-.7);if(x< -160||x>w+160||y< -160||y>h+160)continue;
   let r=u*(1.95+.12*Math.sin(t*.004+p.x)),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffc57178');g.addColorStop(1,'#ffc57100');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
 }
 // Kite flags and harbour bunting over the village and each trailhead.
 if(!coastlineCamera.active&&!bellCoast()&&(!isPassage()||site)){
  const x=isPassage()?mirrorX(14):south(),y=isPassage()?40.5:37.2;
  const col=['#e0454d','#14b5bd','#ff782c','#76ca54','#f2a820','#3b91ed','#bb6bdf','#feb321'][i];
  for(let a=0;a<2;a++){
   let x0=x-5+5*a;
   c.strokeStyle='#584531';c.lineWidth=Math.max(1,u*.039);
   c.beginPath();c.moveTo(X(x0),Y(y));c.quadraticCurveTo(X(x0+2.5),Y(y+1.12),X(x0+5),Y(y));c.stroke();
   for(let j=0;j<7;j++){
    const n=(j+.5)/7,x1=X(x0+5*n),y1=Y(y+2.23*n*(1-n));
    c.fillStyle=j%2===0?col:restored?'#ffdf62':'#fff5d5';c.beginPath();c.moveTo(x1-.235*u,y1);c.lineTo(x1+.235*u,y1);c.lineTo(x1+u*Math.sin(t*.004+j)*.105,y1+.44*u);c.fill()
   }
  }
 }
 if(restored&&site){
  for(let j=0;j<4;j++){
   let a=t*.00065+1.58*j,x=X(site.x+Math.sin(a)*3.4,site.y),y=Y(site.y-2.75+Math.cos(a)*1.1+j%2*.57);
   let im=wildArt[locationData().w[0]];if(im?.naturalWidth)c.drawImage(im,x,y,u*.67,u*.67)
  }
 }
 c.restore()
}

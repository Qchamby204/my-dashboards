'use strict';
// Route challengers: fixed posts, grounded field actors and a real sightline.
// Their own ID range keeps existing story battles and save flags intact.
const roadPatrol=(()=>{
 const FIRST=20,COAST=14,PASSAGE=8,COUNT=COAST+PASSAGE+4;
 // Avoid using story actors or the two walking villagers as challengers
 // on their own island. Other portraits serve as original trainer archetypes.
 const onDuty=[
  [4,7,16,17,23,24,27,29,32,33,37,40,41,42,48,49,54,55,56],
  [7,17,18,22,23,24,27,28,30,31,32,33,36,40,41,43,44,57,59,60,61,63],
  [4,7,16,17,19,22,24,25,27,28,31,34,35,36,39,42,43,44,47,66,67,68,69,70,74],
  [7,11,17,18,20,21,24,27,28,29,30,34,35,38,42,43,45,46,75,76,77,78,79,80],
  [4,7,12,16,17,24,25,29,30,36,37,41,44,45,46],
  [4,7,17,18,21,24,29,31,33,37,38,40,44,45,47],
  [4,6,7,14,17,22,24,28,31,32,36,38,39,40,43,46,47],
  [7,16,17,18,23,24,25,26,27,31,32,34,35,39,41,46,47]
 ];
 const given=['Aven','Noa','Kellan','Riva','Bex','Tess','Olin','Edda','Cai','Marn','Arlo','Sola','Reeve','Iris','Niko','Tara','Mossan','Veda','Rian','Fia','Kest','Nolan','Sena','Joss','Nara','Tobin','Lysa','Marek','Zia','Bryn','Ansel','Iona','Juna','Verin','Perrin','Hana','Kyr','Mela','Talon','Nessa','Daro','Elsa','Renn','Cleo'];
 const titles=['Trail Scout','Field Researcher','Ridge Runner','Young Tamer','Expedition Guide','Wildlife Ranger','Trail Courier','Warden Cadet','Forager','Pathfinder','Route Captain','Wayfarer','Peak Scout','Veteran Tamer','Hiker','Forest Scout','Creek Ranger','Camp Challenger','Cliff Walker','Pass Tamer','Trail Veteran','Summit Guide','Roaming Ranger','Wildlife Tamer','Expedition Scout','Frontier Captain'];
 const lines=[
  'I’ve been practising out here. Let’s see how far we’ve both come!',
  'A good trainer knows the terrain and their partners. Show me what you’ve learned.',
  'You crossed my trail! My team is ready for a quick match.',
  'I finally taught my partner a new move. I want to try it against you!',
  'The route ahead is long. Let’s sharpen our skills before the next stretch.',
  'I patrol these paths every day. A friendly challenge keeps my partners sharp.',
  'One battle before I deliver the next parcel! Ready?',
  'I’m training for the next crest. Let’s see how our teams compare.',
  'Found some rare wildlings nearby. I’ve been learning how they fight.',
  'Everyone has a favourite trail. Mine is right here. Battle me!',
  'You’ve made it this far. Let’s put your team to the test.',
  'My partners have travelled across the islands with me. Show us your best.',
  'The summit demands more than courage. I want to see your team in action.',
  'I’ve battled along every coastline. Your journey looks promising.',
  'I’ve walked miles to meet a trainer. Perfect timing!',
  'I know every bend in this path. Your team looks like good practice.',
  'The best matches happen out in the wild. Let’s have one.',
  'My party is rested and ready. How about yours?',
  'The climb toughens us up. Let’s test our partners.',
  'I’ve been waiting at this crossing for someone up for a challenge.',
  'The wild trails make strong trainers. Show me yours.',
  'Take a breath before the next stretch. I’m not going easy on you.',
  'I patrol this trail to learn the habits of the wildlings. Ready for a match?',
  'I was on my way to the next settlement. Let’s test our partners!',
  'There are excellent trainers all over this island. Show me what you have learned.',
  'The open trail is our arena. Let’s have a friendly challenge.'
 ];
 function data(n,i=S.i){
  const k=n-FIRST;
  if(k<0||k>=COUNT)return null;
  // Canonical travelling characters, kept distinct on each island.
  const pool=Array.from({length:68},(_,j)=>16+j).filter(j=>!onDuty[i].includes(j)&&![53,64,65,81,82,83].includes(j));
  const actor=pool[(k+i*7)%pool.length];
  const base=areas[i].l,early=k<4||k===22,pass=k>=COAST&&k<COAST+PASSAGE;
  const level=lim(base+(early?(k<2?-1:0):pass?1+(k%3):k<10?1+(k%2):3+(k%2)),3,60);
  const roots=[...new Set([...areas[i].w,...areas[i].extra,...starBases(i),...longLines.filter(f=>f.isle===i).map(f=>f.first)])];
  const teamSize=i===0&&early?1:i<3||early?2:2+(k%3===2?1:0);
  const ids=Array.from({length:teamSize},(_,j)=>{
   let id=roots[(2*k+j*3+i)%roots.length];
   // Use only evolutions actually available at this point in the campaign.
   while(ev[id]&&ev[id]<=level&&id<speciesTotal)id++;
   return id
  });
  return {actor,title:titles[k]+' '+given[(k+i*13)%given.length],ids,level,line:lines[k],patrol:true}
 }
 const land=(x,y)=>['.',':','g','='].includes(terrain(x,y));
 function sight(p,x=S.x,y=S.y){
  if(!p.roadWatch)return false;
  const [dx,dy]=dirs[p.facing],vx=x-p.x,vy=y-p.y;
  const depth=vx*dx+vy*dy,side=Math.abs(vx*dy-vy*dx);
  if(depth<1||depth>p.sightRange||side>0||!land(x,y))return false;
  for(let a=1;a<depth;a++)if(!land(p.x+dx*a,p.y+dy*a))return false;
  return true
 }
 function coastAnchors(){
  const [v,bx,w,b,peak,,main,loop]=islandPlans[S.i];
  const [vx,vy]=v,[wx,wy]=w,[ex,ey]=b,[hx,hy]=peak;
  return [[south()-8,39],[south()+8,40],[Math.round((south()+58)/2),39],[60,42],
   [main[0][0],main[0][1]],[vx-12,vy],[61,52],[wx,57],[wx-9,wy-6],
   [loop[Math.floor(loop.length/2)][0],loop[Math.floor(loop.length/2)][1]],
   [ex-10,ey-9],[138,ey-8],[bx,17],[hx-13,hy]]
 }
 function passageAnchors(){return [[14,47],[18,33],[28,18],[41,51],[43,21],[62,32],[65,44],[93,35]].map(([x,y])=>[mirrorX(x),y])}
 function place(passage=false){
  const anchors=passage?passageAnchors():coastAnchors(),offset=passage?COAST:0;
  const existing=landmarks.filter(p=>!p.mon&&!p.roadWatch&&p.id!=='shrine'&&p.id!=='relic'&&p.id!=='chest');
  // Build a stable catalogue of walkable road-edge positions. Posts only
  // occupy open verge tiles, never the actual path or a quest destination.
  const candidates=[];
  // Reachability must be independent of the currently equipped mount.
  function walkableFrom(sx,sy){
   const seen=new Set(),queue=[[sx,sy]];seen.add(sy*W+sx);
   for(let q=0;q<queue.length;q++){
    const [x,y]=queue[q];
    for(const [dx,dy] of dirs){
     const a=x+dx,b=y+dy,key=b*W+a;
     if(a<0||a>=W||b<0||b>=H||seen.has(key)||!land(a,b))continue;
     seen.add(key);queue.push([a,b])
    }
   }
   return seen
  }
  const southBank=passage?walkableFrom(mirrorX(9),52):walkableFrom(south(),42);
  const northBank=passage?southBank:walkableFrom(58,17);
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   if(terrain(x,y)!=='.'&&terrain(x,y)!=='g')continue;
   if(existing.some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(3.2,(p.w||1)*.58+1.7)))continue;
   for(let f=0;f<4;f++){
    const [dx,dy]=dirs[f],rx=x+dx,ry=y+dy;
    if(terrain(rx,ry)!==':')continue;
    const across=dirs[(f+1)%4],p1=terrain(rx+across[0],ry+across[1]),p2=terrain(rx-across[0],ry-across[1]);
    if(p1!==':'&&p2!==':')continue;
    candidates.push({x,y,facing:f,rx,ry,spread:(p1===':'?1:0)+(p2===':'?1:0)})
   }
  }
  const placed=[];
  anchors.forEach(([ax,ay],k)=>{
   const n=FIRST+offset+k,d=data(n),bank=!passage&&k>=12;
   const list=candidates.filter(p=>(passage||(bank?p.y<21:p.y>29))&&placed.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=6)&&
    (!passage||Math.hypot(p.x-mirrorX(9),p.y-52)>5));
   list.sort((p,q)=>{
    const score=a=>Math.hypot(a.rx-ax,a.ry-ay)*4-a.spread*.8+(a.facing===2?1.3:0)+rd(a.x+S.i*3,a.y)*.25;
    return score(p)-score(q)
   });
   const site=list.find(p=>{
    // Adjacent road must be reachable by foot from a normal entrance,
    // even when swimming/flying or a story crossing is not available.
    return (bank?northBank:southBank).has(p.ry*W+p.rx)
   });
   if(!site)return;
   const p={id:'coach'+n,x:site.x,y:site.y,obj:d.actor,w:1.75,h:1.76,who:true,radius:0,label:d.title,trainer:n,roadWatch:true,facing:site.facing,sightRange:4,roadX:site.rx,roadY:site.ry};
   landmarks.push(p);thingsMap.set(p.id,p);placed.push(p);
   // Keep roads unchanged; the post is a soft stand on a verge and does
   // not obstruct narrow paths, scripted movement or existing routes.
  });
  return placed
 }
 const done=p=>has('trainer'+p.trainer+'-');
 function intercept(t=null){
  if(!S||mode!=='map'||busy||S.intro||railMode()||vaultMode||onSounding()||onVoltridgeRoute()||mount()==='fly')return false;
  const p=landmarks.filter(p=>p.roadWatch&&!done(p)&&p.id!==onArrival&&(sight(p)||S.x===p.x&&S.y===p.y)).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y)||a.trainer-b.trainer)[0];
  if(!p)return false;
  const dest=onArrival,ground=targetTile?.slice()||null;
  remember(p.trainer,dest,ground,true);
  if(typeof trainerStandoff!=='undefined'&&trainerStandoff.begin(p,t,()=>approach(p.trainer,dest,ground,true)))return true;
  approach(p.trainer,dest,ground,true);return true
 }
 function remember(n,destination,ground,spotted){
  chapterState().pendingPatrol={n,area:S.area||null,x:S.x,y:S.y,destination:destination||null,ground:Array.isArray(ground)?ground.slice():null,spotted};
  save()
 }
 function restore(){
  const c=chapterState(),pending=c.pendingPatrol;
  if(!pending)return false;
  const {n,area,x,y,destination,ground,spotted}=pending;
  if((S.area||null)!==area||S.x!==x||S.y!==y||!data(n)||!thingsMap.has('coach'+n)||has('trainer'+n+'-')){
   delete c.pendingPatrol;save();return false
  }
  approach(n,destination,ground,spotted);return true
 }
 function approach(n,destination=null,groundTarget=null,spotted=false){
  const d=data(n),c=chapterState(),rematch=has('trainer'+n+'-'),i=S.i;
  c.challenger=n;c.resumeRoute=destination&&destination!=='coach'+n?destination:null;
  c.resumeGround=Array.isArray(groundTarget)?groundTarget.slice():null;
  const battle=()=>{delete c.pendingPatrol;startBattle('road',d.ids,d.level,d.title)};
  if(rematch)return sceneOnTrail([[d.actor,'Good to see you again! Fancy another practice match?',{by:d.title}],[d.title+' · Lv. '+d.level,()=>'<span class="duelTeam">'+d.ids.map(id=>img(id)).join('')+'</span>',{choices:[['Battle again',()=>{c.agreed=true}],['Keep travelling',()=>{c.agreed=false}]]}]],()=>{if(c.agreed)battle();else closeUI()},'Continue');
  remember(n,destination,groundTarget,spotted);
  sceneOnTrail([[d.actor,(spotted?'Hey, trainer! I spotted you crossing my path. ':'Ready for a challenge? ')+d.line,{mood:1,by:d.title}],[d.title+' · Lv. '+d.level,()=>'<span class="duelTeam">'+d.ids.map(id=>img(id)).join('')+'</span>']],battle,'Accept challenge',false)
 }
 function victory(n){
  const d=data(n),c=chapterState(),first=!has('trainer'+n+'-'),dest=c.resumeRoute,ground=c.resumeGround;
  flag('trainer'+n+'-');delete c.resumeGround;c.resumeRoute=null;
  if(first){S.items.tonic+=n<FIRST+4?2:1;growBond(ally(),2)}
  const wins=count(S.i);
  const invitation=first&&wins===3&&typeof trailCircuit!=='undefined'?' '+trailCircuit.data().name+' invites you to a captain match. Open Trail captain in your journal.':'';
  const resume=()=>{
   closeUI();
   if(dest&&thingsMap.has(dest))return go(dest,true);
   if(Array.isArray(ground)&&ground.length===2){
    const steps=route(S.x,S.y,ground[0],ground[1]);
    if(steps?.length){path=steps;targetTile=ground.slice();onArrival=null;routeFeedback()}
   }
  };
  return {title:d.title+' • Victory',story:(first?(n<FIRST+4?'Two':'One')+' trail nectar'+(n<FIRST+4?'s':'')+'. ':'')+wins+' of '+COUNT+' route challengers defeated on '+areas[S.i].n+'.'+invitation,after:resume,button:dest||ground?'Resume walk':'Return to trail'}
 }
 // A directional marker on the ground and a clearly visible pending
 // challenge above the character. Nothing changes a movement hit target.
 function paint(t,X,Y,u,view){
  if(mount()==='fly')return;
  c.save();
  for(const p of landmarks){
   if(!p.roadWatch||done(p)||(typeof trainerStandoff!=='undefined'&&trainerStandoff.owns(p))||Math.abs(p.x-S.x)>9||Math.abs(p.y-S.y)>9)continue;
   const [dx,dy]=dirs[p.facing];
   for(let j=1;j<=p.sightRange;j++){
    const x=p.x+dx*j,y=p.y+dy*j;
    if(!sight(p,x,y))break;
    if(view&&!view.visible(y))continue;
    const px=X(x,y+.43),py=Y(y+.43),size=(view?view.scale(y+.43):u)*.18;
    c.globalAlpha=.64-j*.085;c.fillStyle='#ffe4a0';c.strokeStyle='#5f401f';c.lineWidth=Math.max(1,size*.19);
    c.beginPath();c.ellipse(px,py,size,.40*size,0,0,Math.PI*2);c.fill();c.stroke()
   }
  }
  c.restore()
 }
 function marker(p,x,y,u){
  if(!p.roadWatch||done(p)||Math.hypot(p.x-S.x,p.y-S.y)>8)return;
  c.save();c.globalAlpha=Math.min(1,c.globalAlpha+.1);const r=Math.max(7,Math.min(p.challenge?17:11,u*(p.challenge?.30:.20)));
  c.translate(x,y-r*1.18-(p.challenge?5*Math.sin(Math.PI*(p.alert||0)):0));c.fillStyle=p.challenge?'#ff7b54':'#f9d77e';c.strokeStyle=p.challenge?'#fff4c7':'#532e22';c.lineWidth=p.challenge?2.4:1.7;
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle=p.challenge?'#fffaf0':'#542d22';c.textAlign='center';c.textBaseline='middle';c.font='900 '+Math.round(r*1.58)+'px Nunito, sans-serif';c.fillText('!',0,.4);
  c.restore()
 }
 function count(i=S.i){return Array.from({length:COUNT},(_,k)=>FIRST+k).filter(k=>has('trainer'+k+'-',i)).length}
 function total(){return areas.reduce((sum,_,i)=>sum+count(i),0)}
 function openJournal(){
  const available=landmarks.filter(p=>p.roadWatch);
  modal('Route challengers','<div class="stack">'+(typeof trailCircuit==='undefined'?'':trailCircuit.link())+'<h3>'+areas[S.i].n+' · '+count()+'/'+COUNT+' defeated</h3><p>Cross an undefeated trainer’s marked line of sight to battle. Roaming trainers patrol short paths. Win once and they will no longer stop you.</p><div class="waypoints">'+available.map(p=>'<button onclick="go(\''+p.id+'\')">'+ico(done(p)?'check':'star')+' '+p.label+' · Lv. '+data(p.trainer).level+'</button>').join('')+'</div><small>'+total()+' / '+(COUNT*8)+' route trainers defeated across all islands.</small></div>',journal);
 }
 return {count,total,journal:openJournal,FIRST,COAST,PASSAGE,COUNT,data,place,sight,intercept,restore,approach,victory,paint,marker}
})();

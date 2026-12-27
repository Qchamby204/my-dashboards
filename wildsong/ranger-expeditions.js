'use strict';
// Field assignments are optional, grounded in the existing world grid,
// and share ordinary interaction, encounter, save and battle systems.
const rangerExpeditions=(()=>{
 // [title, brief, reward encounter, [site, creature, observation, choices,
 // correct index, restoration]]. Every island has its own three tasks.
 const missions=[
  ['Orchard Refuge','The orchard keepers need a safe route between the meadow and the coast for the smaller wildlings.',26,[
   ['Broken orchard gate',10,'Chirrup is circling the gap. A loose length of twine has caught the young branches. The passage below the gate is still clear.',['Clear the twine and leave the gap open','Close the gap with more branches'],0,'The flock can cross beneath the gate again.'],
   ['Dry meadow basin',14,'Morellet has gathered at a shallow basin. A fallen leaf covers the small inlet; the pool is almost dry.',['Cover the basin with stones','Clear the small inlet'],1,'Fresh water trickles into the basin. Morellet settles on the moss.'],
   ['Trampled blossom bed',12,'Zipkin keeps stopping short of the flowers. Footprints cut across a bed of fragile new shoots. The worn path beside it is intact.',['Guide visitors to the worn path','Move the flowers onto the road'],0,'The meadow has its own protected corridor. Zipkin darts through the flowers.']
  ]],
  ['Lagoon Recovery','The coastal wardens are restoring the tidal pools. Help the marine wildlings reach shelter before the next tide.',43,[
   ['Tidepool channel',20,'Bubbler pushes against a bank of sand. Seawater is backing up on the other side of a naturally formed channel.',['Widen the shallow channel','Build a solid dam across it'],0,'Water flows through the pool again.'],
   ['Tangled reef nursery',18,'Craggle is guarding tiny creatures underneath a loop of discarded net. The coral itself is intact.',['Pull the entire coral formation away','Lift the loose net clear of the coral'],1,'The nursery is clear and the baby wildlings return.'],
   ['Shaded shell bank',26,'Lumalip hovers beside a nest of shells. The overhanging fronds have slipped aside, leaving the little pool in direct sun.',['Restore the shade above the pool','Drain the nest to cool it'],0,'The little pool is sheltered again.']
  ]],
  ['Ember Corridor','The furnace crews need a sheltered migration route through the warm rock gardens without interfering with the island’s old vents.',44,[
   ['Ash-covered stone path',36,'Pebblin is testing the exposed stones. A shallow pile of loose ash hides the safe route around the rock face.',['Clear loose ash from the marked stones','Send the wildlings toward the vent'],0,'The stone trail is visible again.'],
   ['Warm-rock refuge',22,'Cindlet is sheltering behind a fallen screen. The wind is carrying embers across the smaller resting alcove.',['Remove the remaining shelter','Stand the fallen screen back in place'],1,'The alcove is protected. Cindlet rests behind the screen.'],
   ['Cracked stepping slab',38,'Sizzletoe is skipping around a crack. A safe broad slab lies beside the damaged crossing.',['Guide the trail around the crack','Force the damaged slab together'],0,'A safer route winds around the fractured rock.']
  ]],
  ['Canopy Corridors','Forest caretakers want to reconnect the sheltered feeding grounds beneath the ancient trees.',15,[
   ['Fallen root crossing',30,'Bambug follows a root that ends at a narrow gap. A sturdy fallen branch lies alongside it.',['Rest the branch across the gap','Cut away the living root'],0,'Bambug tests the new connection.'],
   ['Pollinator clearing',42,'Rosalune visits a cluster of flowering plants. Loose boards from the old footpath are covering much of the patch.',['Spread more boards over the blooms','Move the loose boards to the bare trail'],1,'The flowering plants are clear again.'],
   ['Unprotected seedlings',24,'Fluffog is sleeping beside a row of seedlings. A missing trail marker leaves visitors unsure which way to go.',['Restore the marker on the established trail','Mark a shortcut through the seedlings'],0,'The new growth is protected from passing boots.']
  ]],
  ['Storm Ridge Watch','The field engineers need the wind gardens and observation paths ready before the next migration.',45,[
   ['Loose wind streamer',12,'Zipkin races the loose end of an old wind streamer. Its marker pole is still steady; only the fabric has slipped.',['Secure the fabric to the marked pole','Leave fabric trailing across the road'],0,'The streamer shows the local wind direction again.'],
   ['Insulated lookout',34,'Coilbug is watching a copper reflector behind a protective screen. A fallen observation sign blocks the safe viewing path.',['Move the sign into the equipment','Return the sign to its trail stand'],1,'The viewing path is clear without disturbing the equipment.'],
   ['Shelter at the ridge',25,'Cirrusram is waiting beside a low shelter. Its windbreak has tipped away from the resting side.',['Restore the windbreak from the trail side','Open the shelter to the prevailing wind'],0,'Cirrusram settles into the sheltered hollow.']
  ]],
  ['Winter Passage','Snowcap’s caretakers need marked rest areas and a safe route around the ice for the winter wildlings.',41,[
   ['Snow-covered route post',28,'Chillip has stopped at a half-buried trail post. The next safe marker is visible through the snow.',['Brush snow off the existing post','Plant a marker out on the ice'],0,'The winter trail is visible again.'],
   ['Blocked pine shelter',40,'Flurry is nosing a pile of fallen snow in front of a sheltered pine nook. The side entrance is still open.',['Pack more snow at the entrance','Clear the loose drift from the sheltered side'],1,'The resting nook is accessible once more.'],
   ['Blue ice lookout',27,'Astralace is observing the ice from a dry bank. The old viewing sign points towards a cracked patch.',['Turn the sign towards the dry bank','Direct visitors onto the cracked ice'],0,'The overlook now guides visitors to the firm bank.']
  ]],
  ['Night Refuge','Gloam Isle’s trail wardens are keeping the nocturnal wildlings’ feeding corridors quiet and accessible.',47,[
   ['Dusk lantern cover',32,'Hushlit is waiting in the shadow of a covered path marker. Its hood has slipped, casting a bright beam into the refuge.',['Lower the hood toward the footpath','Aim the light into the sleeping hollow'],0,'The refuge is dark and the walking path is lit.'],
   ['Glowcap hollow',16,'Duskit moves around a small patch of glowing mushrooms. A broken trail rail lies across the feeding area.',['Leave the rail where it fell','Return the loose rail to the trail edge'],1,'The glowcap patch is undisturbed again.'],
   ['Quiet-bank crossing',33,'Masquerune waits on the far side of a muddy bank. The marked stepping stones can still be reached from the dry path.',['Restore the small stepping-stone markers','Make a new track through the soft bank'],0,'The nocturnal route is clear again.']
  ]],
  ['Oasis Stewardship','Sunspire’s keepers want to keep the oasis stopping points open for the last great migration.',48,[
   ['Shaded resting court',42,'Rosalune is waiting beside a collapsed shade cloth. The stone supports are intact.',['Restore the cloth to the existing supports','Remove the shade from the resting court'],0,'The shaded court is cool again.'],
   ['Oasis inlet',44,'Tortower watches water gather behind a drift of leaves. The small stone channel is otherwise undamaged.',['Block the channel with more leaves','Clear the loose leaves from the channel'],1,'Water reaches the lower oasis.'],
   ['Nesting approach',45,'Aerieon circles an old viewing platform. Visitors have been following a faded sign straight through the resting ground.',['Turn the sign toward the raised viewing path','Put the sign beside the nest'],0,'The final resting ground has a quiet approach again.']
  ]]
 ];
 const palettes=[
  ['#345744','#7aa65c','#d9eb9b','#ffd28b'],
  ['#274c57','#2f9e9d','#a7e9de','#ffcfad'],
  ['#4c363c','#a36345','#ff9c52','#ffe2a6'],
  ['#2a4b37','#67a457','#bdda86','#ffc7a4'],
  ['#3b4857','#b28a5a','#7ae8eb','#ffe4ad'],
  ['#456783','#97d4e7','#eafcff','#b7fbf8'],
  ['#323657','#805f9d','#bfa4ef','#90ffd6'],
  ['#795337','#c69859','#ffe1a0','#b8e6a5']
 ];
 const id=j=>'rangerSite'+j, key=j=>'rangerSite'+j+'-';
 const done=(j,i=S.i)=>has(key(j),i),claimed=(i=S.i)=>has('rangerClaim-',i);
 const count=(i=S.i)=>missions[i][3].reduce((n,_,j)=>n+Number(done(j,i)),0);
 const total=()=>missions.reduce((n,_,i)=>n+Number(claimed(i)),0);
 const label=(j,i=S.i)=>missions[i][3][j][0];
 const land=cell=>['.',':','g','='].includes(cell);
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 // Site positions are derived only from the terrain and permanent props,
 // not the player position or quest progress. Use a reachable land region,
 // then prefer open verges near the path rather than changing collision.
 function positions(width,height,home,cell,fixed,vegetation,anchors,sight=()=>false){
  if(!home||!land(cell(...home)))return [];
  const seen=new Uint8Array(width*height),todo=[home];seen[home[1]*width+home[0]]=1;
  const delta=[[0,1],[-1,0],[0,-1],[1,0]];
  for(let q=0;q<todo.length;q++){
   const [x,y]=todo[q];
   for(const [u,v] of delta){
    const a=x+u,b=y+v,k=b*width+a;
    if(a<0||a>=width||b<29||b>=height||seen[k]||!land(cell(a,b)))continue;
    seen[k]=1;todo.push([a,b])
   }
  }
  const clutter=new Map();
  for(const p of vegetation){
   if(p.obj===8||p.h<1.2)continue;
   const bucket=Math.floor(p.x/4)+1000*Math.floor(p.y/4);
   (clutter.get(bucket)||clutter.set(bucket,[]).get(bucket)).push(p)
  }
  const space=(x,y)=>{
   let d=4,k=Math.floor(x/4)+1000*Math.floor(y/4);
   for(const m of [-1001,-1000,-999,-1,0,1,999,1000,1001])
    for(const p of clutter.get(k+m)||[])d=Math.min(d,Math.hypot(p.x-x,p.y-y)-Math.max(.45,(p.w||1)*.37));
   return d
  };
  const candidates=[];
  for(const [x,y] of todo){
   if(x<2||y<31||x>width-3||y>height-3||cell(x,y)!=='.')continue;
   const room=delta.filter(([a,b])=>land(cell(x+a,y+b))).length;
   if(room<2)continue;
   const nearRoad=delta.some(([a,b])=>[':', '='].includes(cell(x+a,y+b))||[':', '='].includes(cell(x+a*2,y+b*2))&&land(cell(x+a,y+b)));
   if(fixed.some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(1.9,(p.w||1)*.43+1.1)))continue;
   candidates.push({x,y,room,nearRoad,space:space(x,y),watched:sight(x,y)})
  }
  const out=[];
  for(let j=0;j<anchors.length;j++){
   const [ax,ay]=anchors[j];
   const score=p=>Math.hypot(p.x-ax,p.y-ay)*2.8+(p.nearRoad?0:6)+Math.max(0,1-p.space)*5-p.room*.5;
   for(const gap of [12,8,5,3]){
    const p=candidates.filter(p=>!p.watched&&p.space>-.15&&out.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=gap)).sort((a,b)=>score(a)-score(b)||a.y-b.y||a.x-b.x)[0];
    if(p){out.push(p);break}
   }
  }
  // At an unusual rebuilt map, choose any remaining reachable site rather
  // than making an optional assignment impossible to complete.
  while(out.length<anchors.length){
   const p=candidates.find(p=>out.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=2.2));
   if(!p)break;out.push(p)
  }
  return out
 }
 function place(){
  if(!onMainland()||!islandPlans[S.i])return [];
  const [v,,woods,bay]=islandPlans[S.i],anchors=[[south()-8,39],[woods[0]+5,woods[1]-5],[bay[0]-8,bay[1]+3]];
  const posts=landmarks.filter(p=>p.roadWatch);
  const spots=positions(W,H,[south(),42],terrain,landmarks,trees,anchors,(x,y)=>posts.some(p=>roadPatrol.sight(p,x,y)));
  return spots.map((q,j)=>{
   const p={id:id(j),rangerSite:j,label:label(j),x:q.x,y:q.y,w:1.65,h:1.48,obj:9,radius:0};
   landmarks.push(p);thingsMap.set(p.id,p);return p
  })
 }
 const ellipse=(x,y,rx,ry,fill,stroke=null,width=.035)=>{
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 };
 function polygon(coords,fill,stroke=null,w=.035){
  c.beginPath();c.moveTo(...coords[0]);for(let k=1;k<coords.length;k++)c.lineTo(...coords[k]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function line(coords,color,w=.035){
  c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...coords[0]);for(let k=1;k<coords.length;k++)c.lineTo(...coords[k]);c.stroke()
 }
 function stalk(x,y,r,lean,shade,light){
  line([[x,y],[x+lean*.4,y-r*.5],[x+lean,y-r]],shade,.045);
  for(let j=0;j<3;j++){
   const px=x+lean*j/3,py=y-r*j/3,sign=j%2?1:-1;
   c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+sign*r*.45,py-r*.5,px+sign*r*.43,py-r*.23);c.quadraticCurveTo(px+sign*r*.24,py-r*.05,px,py);c.fillStyle=j===2?light:shade;c.fill()
  }
 }
 function crystal(x,y,r,main,light,dark){
  polygon([[x-r*.30,y],[x-r*.44,y-r*.70],[x,y-r],[x+r*.37,y-r*.70],[x+r*.27,y]],main,dark,.025);
  polygon([[x,y-r],[x+.07*r,y-r*.52],[x+r*.26,y], [x+r*.37,y-r*.7]],light);
  line([[x-r*.44,y-r*.7],[x,y-r],[x+r*.37,y-r*.7]],light,.025)
 }
 function drawSite(p,t,x,y,u,view){
  const i=S.i,j=p.rangerSite,[deep,base,bright,shine]=palettes[i],fixed=done(j),anim=motionLow||quick?0:t*.001;
  const s=u*.88; c.save();c.translate(x,y);c.scale(s,s);
  // Grounded, biome-specific study points. Three versions vary their
  // silhouette and the detail exposed by the restoration state.
  ellipse(0,-.015,.73,.18,'#101d2b55');ellipse(0,-.095,.69,.23,deep,'#20313e',.04);
  const grad=c.createLinearGradient(0,-.44,0,.12);grad.addColorStop(0,base);grad.addColorStop(.66,deep);grad.addColorStop(1,'#172e3c');
  ellipse(0,-.16,.67,.23,grad);ellipse(0,-.225,.54,.13,base);
  for(let k=0;k<5;k++)ellipse(-.55+k*.25,-.11+(k%2)*.07,.055,.025,bright);
  const r=.46+j*.105;
  if(i===0||i===3||i===7){
   const a=i===7?2:3;
   for(let k=0;k<a;k++){
    const px=-.39+k*.36,py=-.22+.04*(k%2);
    stalk(px,py,r*(.72+.20*k),-.17+.16*k,deep,bright)
   }
   if(i===3){
    for(const k of [-1,1]){line([[k*.27,-.18],[k*.30,-.55]],shine,.075);ellipse(k*.30,-.57,.22,.12,bright,deep)}
   }else if(i===7){polygon([[-.28,-.2],[-.18,-.55],[.19,-.55],[.29,-.2]],base,deep);ellipse(0,-.51,.19,.075,'#74c7cb',shine,.025)}
   else{for(let k=0;k<3;k++)ellipse(-.32+k*.31,-.63-(k%2)*.09,.075,.075,shine,base)}
  }else if(i===1){
   ellipse(0,-.25,.46,.125,'#8dd8d5',shine,.025);
   for(let k=0;k<3;k++){const px=-.32+k*.31;line([[px,-.24],[px,-.56-k*.035],[px-.13,-.67]],bright,.08);line([[px,-.45],[px+.13,-.57]],shine,.055)}
   ellipse(.34,-.21,.11,.09,'#f4ceb6',base)
  }else if(i===2||i===5||i===6){
   for(let k=0;k<3;k++){const px=-.39+k*.37,h=r*(k===1?1.06:.67);crystal(px,-.19,h,base,bright,deep)}
   if(i===6)for(const k of [-1,1])ellipse(k*.48,-.37,.095,.08,shine,bright);
   if(i===2)line([[-.30,-.21],[-.02,-.30],[.14,-.23],[.38,-.29]],shine,.035)
  }else{
   polygon([[-.34,-.22],[-.27,-.37],[.27,-.37],[.34,-.22]],base,deep);line([[0,-.31],[0,-.87]],bright,.07);
   ellipse(0,-.88,.24,.14,deep,shine,.045);ellipse(0,-.88,.16,.085,bright,deep,.025);
   line([[-.36,-.24],[-.31,-.61],[-.21,-.66]],base,.07);line([[.36,-.24],[.31,-.61],[.21,-.66]],base,.07)
  }
  // A real restored landmark changes visually: the field ribbon turns
  // green, and the restored surface gains a clearly readable highlight.
  const pole=.46;line([[pole,-.15],[pole,-.91]],'#273a42',.055);line([[pole,-.90],[pole+.26,-.82+.03*Math.sin(anim*2+j)],[pole,-.73]],fixed?'#b4efaa':'#f3bf78',.07);
  if(fixed){ellipse(-.16,-.15,.29,.055,'#b5f1aa99');ellipse(-.02,-.15,.10,.04,'#e5ffe5')}
  // A second layer gives each study point a distinguishable shape:
  // a disrupted passage, a refuge, or a trail marker, with the restored
  // prop physically reoriented rather than only a colour change.
  if(j===0){
   line([[-.60,-.19],[-.60,-.50]],deep,.065);line([[.56,-.19],[.56,-.50]],deep,.065);
   line([[-.60,-.43],[-.25,fixed?-.47:-.22],[.25,fixed?-.47:-.20],[.56,-.43]],fixed?bright:shine,.055)
  }else if(j===1){
   ellipse(.03,-.19,.28,.075,fixed?'#75c9cc':'#756e60',deep,.025);
   line([[-.30,-.13],[-.08,fixed?-.30:-.13],[.19,fixed?-.31:-.12],[.34,-.17]],fixed?bright:base,.065)
  }else{
   line([[-.48,-.12],[-.48,-.50]],deep,.065);
   c.save();c.translate(-.48,-.48);c.rotate(fixed?0:-.85);
   polygon([[-.23,-.07],[.14,-.07],[.25,0],[.14,.07],[-.23,.07]],fixed?bright:shine,deep,.025);c.restore()
  }
  const marker=.98+(motionLow||quick?0:.035*Math.sin(anim*3+p.x));
  polygon([[0,-marker-.19],[.13,-marker],[0,-marker+.14],[-.13,-marker]],fixed?'#a7e7b4':'#f5d383','#21333d',.035);
  if(fixed)line([[-.068,-marker],[-.015,-marker+.045],[.075,-marker-.067]],'#21333d',.033);
  else{line([[0,-marker-.072],[0,-marker+.015]],'#21333d',.04);ellipse(0,-marker+.075,.021,.021,'#21333d')}
  c.restore();
  touchpoints.mark(p,x,y,u*1.62,u*1.33,null,false);
  return u*1.32
 }
 function animals(t){
  if(!onMainland())return [];
  const a=[];
  for(const p of landmarks){
   if(p.rangerSite===undefined||Math.abs(p.x-tx)>17||Math.abs(p.y-ty)>19)continue;
   const j=p.rangerSite,rare=j===2&&claimed()&&!has('rangerBonus-'),mon=rare?missions[S.i][2]:missions[S.i][3][j][1],resolved=done(j),beat=motionLow||quick?0:t*.001+p.x*.3;
   const near=Math.hypot(tx-p.x,ty-p.y)<2.7;
   const side=near?(tx<p.x?1:-1):1;
   // The wildling notices an approaching explorer, then resumes a
   // small grounded loop after the site has been restored.
   const x=p.x+side*(1.05+(resolved&&!near?.25*Math.sin(beat):0)),y=p.y+.28+(resolved&&!near?.28*Math.cos(beat):0);
   if(!land(terrain(Math.round(x),Math.round(y)))||Math.hypot(tx-x,ty-y)<.65)continue;
   a.push({rangerAnimal:true,site:p,x,y,mon,w:rare?1.48:1.26,h:rare?1.44:1.24,facing:near?tx<x:Math.cos(beat)>0,beat,near,resolved,rare})
  }
  return a
 }
 function drawAnimal(p,t,x,y,u){
  const im=wildArt[p.mon];if(!im?.naturalWidth)return;
  const side=u*wildSpan(p.mon,p.rare?1.6:1.5),n=side/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*n,h=im.naturalHeight*n;
  const hop=motionLow||quick||!p.resolved||p.near?0:Math.max(0,Math.sin(p.beat*2))**6*u*.11;
  c.save();ellipse(x,y-u*.035,u*.34,u*.075,'#142c3d77');
  if(p.rare)ellipse(x,y-u*.025,u*.46,u*.13,'#f6d78a45','#ffeac4',1.2);
  touchpoints.mark(p.site,x,y-hop,side,side,null,false);c.translate(x,y-hop);if(p.facing)c.scale(-1,1);
  if(!fieldCel(p.mon,t,0,0,w,h,p.near&&!p.resolved?1:undefined))c.drawImage(im,-w/2,-h,w,h);
  c.restore()
 }
 function near(p){return !!p&&Math.abs(p.x-S.x)+Math.abs(p.y-S.y)<=1.05}
 function ready(){return mode==='map'&&onMainland()&&!busy&&!S.battle}
 function settlement(){return thingsMap.get('islandLife0')||thingsMap.get('heal')}
 function reward(i=S.i){return 85+20*i}
 function entry(){return btn('Ranger assignments · '+count()+'/3','rangerExpeditions.open()','sea small')}
 function open(){
  if(!ready())return;
  const i=S.i,m=missions[i],complete=count()===3,paid=claimed(),hub=settlement(),atHub=near(hub);
  const rows=m[3].map((d,j)=>{
   const p=thingsMap.get(id(j));return '<button class="rangerRow" onclick="go(\''+id(j)+'\',true)" '+(!p?'disabled':'')+'><span class="rangerIcon '+(done(j)?'solved':'')+'">'+(done(j)?'✓':j+1)+'</span><span><b>'+escape(d[0])+'</b><small>'+(done(j)?'Restored':p?'Investigate':'Site unavailable')+'</small></span>'+ico('arrow')+'</button>'
  }).join('');
  let action=paid?'<div class="rangerComplete">Assignment completed. '+(has('rangerBonus-')?'The rare sighting has been recorded.':'A rare wildling has appeared at the final site.')+'</div>'+(!has('rangerBonus-')&&thingsMap.has(id(2))?btn('Visit rare sighting',"go('"+id(2)+"',true)",'primary wide'):''):
   complete?(atHub?btn('Claim reward','rangerExpeditions.claim()','primary wide'):hub?btn('Return to '+escape(hub.label||'ranger station'),"go('"+hub.id+"',true)",'primary wide'):''):'';
  modal('Ranger assignments','<div class="rangerPanel" style="--ranger-accent:'+palettes[i][2]+'"><header class="rangerHead"><span>'+escape(areas[i].n)+'</span><h3>'+escape(m[0])+'</h3><p>'+escape(m[1])+'</p><div class="rangerProgress"><b>'+count()+'/3 sites restored</b><small>'+total()+'/8 assignments completed</small></div><div class="rangerBar"><i style="width:'+count()/3*100+'%"></i></div></header><div class="rangerRows">'+rows+'</div><div class="rangerReward"><b>Completion reward</b><span>'+reward()+' coins · 2 trail nectars · 1 prism crystal</span></div>'+action+'<small>Choose a site to walk there. The expedition map also shows these sites under Surveys.</small></div>',islandNotes,true)
 }
 function inspect(j,note=''){
  if(!ready()||!Number.isInteger(j)||j<0||j>2||!near(thingsMap.get(id(j))))return;
  const i=S.i,d=missions[i][3][j],solved=done(j),bonus=claimed()&&j===2&&!has('rangerBonus-');
  const choices=solved?'<div class="rangerComplete">'+escape(d[5])+'</div>':(note?'<div class="rangerHint">'+escape(note)+'</div>':'')+'<div class="rangerOptions">'+d[3].map((choice,n)=>btn(escape(choice),'rangerExpeditions.choose('+j+','+n+')','small')).join('')+'</div>';
  const rare=bonus?'<div class="rangerSighting">'+img(missions[i][2])+'<div><b>Rare sighting: '+escape(names[missions[i][2]])+'</b><small>The restored refuge has attracted a new wildling.</small></div></div>'+btn('Meet '+escape(names[missions[i][2]]),'rangerExpeditions.encounter()','primary wide'):'';
  modal(d[0],'<div class="rangerPanel" style="--ranger-accent:'+palettes[i][2]+'"><div class="rangerEvidence">'+img(d[1])+'<div><span>'+escape(missions[i][0])+'</span><h3>'+escape(d[0])+'</h3><p>'+escape(d[2])+'</p></div></div>'+choices+rare+'<div class="rangerActions">'+btn('Assignment log','rangerExpeditions.open()','small')+btn('Back to trail','closeUI()','small sea')+'</div></div>',closeUI);
 }
 function choose(j,n){
  if(!ready()||!near(thingsMap.get(id(j)))||done(j)||!missions[S.i][3][j])return;
  const d=missions[S.i][3][j];
  if(n!==d[4])return inspect(j,'Take another look at the evidence. The best approach restores the existing habitat rather than disturbing it.');
  flag(key(j));register(d[1],false);growBond(lead(),1);save();fieldCue('paper');
  inspect(j)
 }
 function claim(){
  if(!ready()||count()!==3||claimed()||!near(settlement()))return;
  flag('rangerClaim-');S.coins+=reward();S.items.tonic+=2;S.items.prism+=1;growBond(lead(),2);save();fieldCue('water');open()
 }
 function encounter(){
  if(!ready()||!claimed()||has('rangerBonus-')||!near(thingsMap.get(id(2)))||!S.team.some(m=>m.hp>0))return;
  const i=S.i,m=missions[i][2];
  closeUI();startBattle('wild',[m],Math.max(3,areas[i].l+2),'Refuge encounter',true,null,{rangerBonus:i+1})
 }
 return {id,label,done,claimed,count,total,missions,positions,place,drawSite,animals,drawAnimal,entry,open,inspect,choose,claim,encounter}
})();

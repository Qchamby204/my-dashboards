'use strict';
// Optional places to observe the islands' everyday wildlife. These props are
// on open verge tiles, never change the collision grid, encounter RNG or
// story flags, and use the same projection/hit testing as normal landmarks.
const livingWorld=(()=>{
 const sites=[
  [
   ['Blossom Market','Settlement','petals',[10,12],'The stallholders leave the first fruit of the day on the fountain rim. Chirrup carries crumbs to its nest while Zipkin waits for a blossom to fall.'],
   ['Nectar Spring','Wildlife refuge','water',[14,16],'A quiet spring feeds the meadow. Morellet grows beneath the arch; Duskit slips into the shade when people pass.'],
   ['Kitesail Mill','Coastal vista','wind',[10,12],'The millers read the sea wind by the silk sails. Chirrup follows the rising breeze. Zipkin darts after the loose ribbons.']
  ],[
   ['Pearl Exchange','Settlement','water',[20,18],'Divers rinse their finds in the little market wheel. Bubbler circles the basin while Craggle inspects the shining stones.'],
   ['Living Tidepool','Wildlife refuge','water',[7,20],'The coral closes in the heat and opens when the water returns. Pipplash and Bubbler share the tiny pools.'],
   ['Scallop Lookout','Coastal vista','pearl',[26,18],'A giant shell catches the light from the lagoon. Lumalip watches its reflection while Craggle settles into a warm crevice.']
  ],[
   ['Copper Forge','Settlement','embers',[22,38],'The smiths work with the heat rather than against it. Cindlet warms the furnace; Sizzletoe watches the sparks rise.'],
   ['Ember Springs','Wildlife refuge','steam',[36,34],'Mineral water trickles between the black rocks. Pebblin rests beside the warmth while Coilbug noses at the seams.'],
   ['Dragon Vent','Coastal vista','embers',[22,38],'Old pressure valves give the ridge room to breathe. Cindlet and Sizzletoe shelter safely below the brass dragon.']
  ],[
   ['Bookbough Garden','Settlement','petals',[30,14],'Readers trade seedlings under the enormous leaf roof. Bambug pushes a fallen seed toward Morellet.'],
   ['Lily Sanctuary','Wildlife refuge','water',[1,24],'Broad leaves shelter the small life of the pond. Sprigkin tends the stems while Fluffog waits in the cool grass.'],
   ['Living Seed Tree','Coastal vista','seeds',[30,42],'The tree opens its seed pods as warm air reaches the canopy. Bambug and Rosalune gather the seeds that fall.']
  ],[
   ['Coil Workshop','Settlement','spark',[34,12],'Engineers tune the small wind turbine on a quiet workbench. Coilbug inspects the copper joints while Zipkin races the moving shadow.'],
   ['Amber Wind Garden','Wildlife refuge','wind',[25,36],'The meadow measures wind and weather for the farms. Cirrusram floats near the streamers; Pebblin rests at the base.'],
   ['Stormglass Collector','Coastal vista','spark',[46,34],'The insulated rings catch the static before it reaches the path. Arcadder watches the arc from a safe distance, alongside Coilbug.']
  ],[
   ['Snowglass Tea Stop','Settlement','steam',[28,40],'Travellers gather around the warm kettle. Chillip stamps the snow from its feet and Flurry waits near the door.'],
   ['Rime Crystal Pond','Wildlife refuge','snow',[27,37],'Water beneath the ice builds new crystals each cold evening. Astralace admires their shapes while Geodillo warms a nearby stone.'],
   ['Aurora Observatory','Coastal vista','pearl',[28,27],'The brass telescope follows a pale band of light. Chillip and Astralace settle on the viewing platform when the sky clears.']
  ],[
   ['Dusklight Lanterns','Settlement','seeds',[32,16],'Lantern makers trade colored glass after sunset. Hushlit watches the light dance, and Duskit follows its shadow.'],
   ['Glowcap Grotto','Wildlife refuge','seeds',[33,17],'The well releases cool mist into the mushrooms. Masquerune and Vesperyx shelter among the glowing caps.'],
   ['Moonstone Basin','Coastal vista','pearl',[47,16],'The arch catches reflections instead of light itself. Neverwing watches the moonlit pool while Duskit rests under the arch.']
  ],[
   ['Saffron Bazaar','Settlement','wind',[42,27],'The market wind carries the smell of warm spices. Rosalune studies the bright cloth while Astralace rests beneath the awning.'],
   ['Laurel Oasis','Wildlife refuge','water',[42,44],'The spring keeps the palms alive through dry weeks. Rosalune rests beside the water, and Tortower watches the ripples.'],
   ['Solar Court','Coastal vista','pearl',[45,44],'The golden dial tracks the long afternoon shadow. Aerieon and Tortower watch the light move over the inlaid floor.']
  ]
 ];
 const allowed=new Set(['.',':','g','=']);
 const land=(x,y)=>allowed.has(terrain(x,y));
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const colors=['#ff9bb9','#a6f5ff','#ffba69','#b7fd93','#8fefff','#e2f7ff','#cf9dff','#ffdc7e'];
 let owner,board,nearbyTimes=new Map();
 const id=j=>'islandLife'+j;
 const key=j=>'lifeSeen'+j+'-';
 const done=(j,i=S.i)=>has(key(j),i);
 const count=(i=S.i)=>sites[i].reduce((n,_,j)=>n+Number(done(j,i)),0);
 const total=()=>sites.reduce((n,_,i)=>n+count(i),0);
 const art=(i,j,on=false)=>'living/'+i+'-'+j+'-'+Number(on)+'.webp';
 function data(i,j){return sites[i]?.[j]}
 function place(){
  if(!onMainland())return [];
  const i=S.i,[v,,woods,bay]=islandPlans[i];
  // Settlement is on the initial harbour approaches; the other two
  // sites draw players toward the outer regions. The original roads,
  // trainers and quest destinations remain exactly as built.
  const anchors=[[south()+6,52],woods,bay];
  const fixed=landmarks.slice(),watches=fixed.filter(p=>p.roadWatch),sitesPlaced=[];
  const seen=new Set(),queue=[[south(),42]];
  seen.add(42*W+south());
  for(let q=0;q<queue.length;q++){
   const [x,y]=queue[q];
   for(const [dx,dy] of dirs){
    const a=x+dx,b=y+dy,k=b*W+a;
    if(a<0||b<29||a>=W||b>=H||seen.has(k)||!land(a,b))continue;
    seen.add(k);queue.push([a,b])
   }
  }
  // Index tall decoration into small buckets. A new attraction should
  // replace an empty verge, not a building, tree canopy or travel lane.
  const clutter=new Map();
  for(const p of trees){
   if(p.obj===8||p.h<1.35)continue;
   const k=Math.floor(p.x/5)+100*Math.floor(p.y/5);
   if(!clutter.has(k))clutter.set(k,[]);
   clutter.get(k).push(p)
  }
  const density=(x,y)=>{
   let min=5;const k=Math.floor(x/5)+100*Math.floor(y/5);
   for(const offset of [-101,-100,-99,-1,0,1,99,100,101])
    for(const p of clutter.get(k+offset)||[]){
     const d=Math.hypot(p.x-x,(p.y-y)*.9)-Math.max(.5,p.w*.36);
     min=Math.min(min,d)
    }
   return min
  };
  const candidates=[];
  for(let y=32;y<H-3;y++)for(let x=3;x<W-3;x++){
   if(terrain(x,y)!=='.'||!seen.has(y*W+x)||townPlans.clearing(x,y))continue;
   const roadNear=dirs.some(([dx,dy])=>terrain(x+dx,y+dy)===':'||terrain(x+2*dx,y+2*dy)===':'&&land(x+dx,y+dy));
   if(!roadNear)continue;
   const room=dirs.filter(([dx,dy])=>land(x+dx,y+dy)).length;
   if(room<3)continue;
   if(fixed.some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(3.5,(p.w||1)*.59+1.7)))continue;
   if(watches.some(p=>roadPatrol.sight(p,x,y)))continue;
   const space=density(x,y);
   if(space<.8)continue;
   candidates.push({x,y,room,space})
  }
  for(let j=0;j<3;j++){
   const [ax,ay]=anchors[j],d=sites[i][j];
   const score=p=>Math.hypot(p.x-ax,p.y-ay)*3.3-Math.min(4,p.space)*2-p.room*.7+rd(p.x+j*19,p.y)*.3;
   const q=candidates.filter(p=>sitesPlaced.every(a=>Math.hypot(a.x-p.x,a.y-p.y)>12)).sort((a,b)=>score(a)-score(b))[0];
   if(!q)continue;
   const p={id:id(j),living:j,x:q.x,y:q.y,w:3.15,h:2.95,obj:9,label:d[0],radius:0};
   landmarks.push(p);thingsMap.set(p.id,p);sitesPlaced.push(p)
  }
  return sitesPlaced
 }
 function reset(){
  if(board!==map||owner!==S){board=map;owner=S;nearbyTimes=new Map()}
 }
 function phase(p,t){
  if(motionLow||quick)return 0;
  reset();
  let entry=nearbyTimes.get(p.id);
  const near=Math.hypot(tx-p.x,ty-p.y)<4.3;
  if(!entry){entry={near:false,start:-1e6};nearbyTimes.set(p.id,entry)}
  if(near&&(!entry.near&&t-entry.start>450||t-entry.start>10500))entry.start=t;
  entry.near=near;
  if(t-entry.start<3700)return clamp((t-entry.start)/3700);
  return ((t+p.living*2841+S.i*1513)%17000)/17000<.16?.45:0
 }
 function imageFor(p,on){
  const still=islandDrawing(S.i+'-'+p.living+'-0','living');
  return (on?islandDrawing(S.i+'-'+p.living+'-1','living'):null)||still||islandDrawing('nature-'+S.i,'premium')
 }
 function particles(p,t,x,y,w,h,energy){
  if(motionLow||quick)return;
  const type=sites[S.i][p.living][2],color=colors[S.i],hot=type==='embers',spark=type==='spark',water=type==='water',steam=type==='steam',wind=type==='wind',snow=type==='snow';
  const power=energy?.86:.36;
  c.save();
  if(spark&&energy){
   const f=Math.sin(t*.009+p.living*8);
   c.globalAlpha=.48+.36*f*f;c.strokeStyle='#d9fbff';c.lineWidth=Math.max(1,w*.009);
   c.beginPath();c.moveTo(x-w*.23,y-h*.55);
   for(let j=1;j<=8;j++)c.lineTo(x-w*.23+w*.45*j/8,y-h*.55+Math.sin(j*1.9+t*.025)*h*.055);
   c.stroke()
  }
  for(let j=0;j<10;j++){
   const q=(t*(hot?.00065:water?.00075:.00038)+rd(j,p.x+S.i))%1;
   const spread=w*(.10+.27*q),px=x+Math.sin(j*2.4+q*3+t*.0008)*spread;
   const py=water?y-h*.46-h*.19*Math.sin(q*Math.PI)+h*.13*q:wind?y-h*.71+h*.13*Math.sin(q*6+j):y-h*(steam?.48:.27)-(steam||hot?h*.61:h*.55)*q;
   const r=Math.max(.9,w*(steam?.028+.037*q:water?.009+.007*q:.009+.011*Math.sin(Math.PI*q)));
   c.globalAlpha=power*Math.sin(Math.PI*q)*(steam?.50:1);
   c.fillStyle=steam?'#edf7ff':water?'#c8ffff':hot?'#ffbd66':color;
   c.beginPath();c.ellipse(px,py,r*(wind?1.8:1),r*(steam?.77:water?1.35:1),wind?q*4:0,0,Math.PI*2);c.fill()
  }
  if(energy&&(water||type==='pearl'||snow)){
   const q=t*.001%1;c.globalAlpha=.46*(1-q);c.strokeStyle=color;c.lineWidth=Math.max(1,w*.007);
   c.beginPath();c.ellipse(x,y-h*.16,w*(.10+.28*q),h*(.025+.055*q),0,0,2*Math.PI);c.stroke()
  }
  c.restore()
 }
 function drawSite(p,t,x,y,u,view){
  const f=phase(p,t),a=imageFor(p,f>.02&&f<.88);
  // Begin fetching the active state before the traveller reaches the site.
  islandDrawing(S.i+'-'+p.living+'-1','living');
  if(!a?.naturalWidth)return null;
  const scale=Math.min(p.w*u/a.naturalWidth,p.h*u/a.naturalHeight),w=a.naturalWidth*scale,h=a.naturalHeight*scale;
  c.save();
  if(!p.challenge&&p.y>ty&&y-h<Yhero(view,u)+u*.25&&Math.abs(x-Xhero(view,u))<w*.43)c.globalAlpha*=.45;
  view?.shadow(a,x,y,w,h,.18);
  c.drawImage(a,x-w/2,y-h,w,h);
  touchpoints.mark(p,x,y,w,h,a,false);
  particles(p,t,x,y,w,h,f>.02&&f<.88);
  c.restore();
  return h
 }
 function Xhero(view,u){return view?view.X(tx,ty+.43):innerWidth*.5+(tx-camX)*u}
 function Yhero(view,u){return view?view.Y(ty+.43):innerHeight*.5+(ty-camY)*u}
 function roamers(t){
  if(!onMainland())return [];
  const out=[];
  for(const p of landmarks){
   if(p.living===undefined||Math.abs(p.x-tx)>18||Math.abs(p.y-ty)>20)continue;
   const [,,,mons]=sites[S.i][p.living];
   for(let j=0;j<2;j++){
    const side=j?1:-1,beat=(motionLow||quick?0:t*.0012)+p.x*.31+j*2.7;
    // Choose two small ground loops beside the structure. Never let a
    // decorative wildling swim through a rock or cover the player's feet.
    const ax=p.x+side*(1.36+.28*Math.sin(beat)),ay=p.y+.15+.48*Math.cos(beat*.83+j);
    if(!land(Math.round(ax),Math.round(ay))||Math.hypot(ax-tx,ay-ty)<.78)continue;
    out.push({livingAnimal:true,site:p,x:ax,y:ay,mon:mons[j],w:1.25,h:1.24,side:Math.cos(beat)>0?1:-1,phase:beat})
   }
   if(p.living===0){
    // A local attendant uses the same hand-illustrated directional
    // movement as every other character. The stall is the interaction.
    const obj=[58,59,60,61,63,57,65,68][S.i],a=motionLow||quick?0:t*.0011+p.x*.4;
    const greeting=Math.hypot(tx-p.x,ty-p.y)<3.7;
    const vx=p.x-1.04+(greeting?0:.57*Math.sin(a)),vy=p.y+.7;
    if(land(Math.round(vx),Math.round(vy))&&Math.hypot(vx-tx,vy-ty)>1){
     const pace=motionLow||quick||greeting?0:Math.min(.7,Math.abs(Math.cos(a))*.85);
     const facing=greeting?(Math.abs(tx-vx)>Math.abs(ty-vy)?tx<vx?1:3:ty<vy?2:0):Math.cos(a)<0?1:3;
     out.push({livingVendor:true,site:p,x:vx,y:vy,w:1.75,h:1.76,who:true,obj,facing,pace,stride:a*4.2,greeting})
    }
   }
  }
  return out
 }
 function drawVendor(p,t,x,y,u,view){
  const im=wildfrontVisual.fieldPose(p.obj,p.facing,p.pace,p.stride);
  if(!im?.naturalWidth)return;
  const s=(view?1.27:1.09)*Math.min(1.75*u/im.naturalWidth,1.76*u/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
  c.save();c.fillStyle='#13253d55';c.beginPath();c.ellipse(x,y-u*.03,u*.44,u*.105,0,0,2*Math.PI);c.fill();
  touchpoints.mark(p.site,x,y,w,h,im,p.facing===3);
  c.translate(x,y);if(p.facing===3)c.scale(-1,1);
  creatureMotion.person(c,im,0,0,w,h,t,p.obj,p.pace,p.stride);c.restore();
  if(p.greeting&&typeof rangerExpeditions!=='undefined'){
   const n=rangerExpeditions.count(),paid=rangerExpeditions.claimed(),r=Math.max(8,Math.min(12,u*.20));
   c.save();c.translate(x,y-h-r*.85);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=paid?'#a8e3a6':'#f4d080';c.fill();c.strokeStyle='#243442';c.lineWidth=1.7;c.stroke();
   c.fillStyle='#28414a';c.font='900 '+Math.round(r*1.25)+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(paid?'✓':n===3?'!':'?',0,.6);c.restore()
  }
 }
 function drawAnimal(p,t,x,y,u){
  const im=wildArt[p.mon];if(!im?.naturalWidth)return;
  const side=u*wildSpan(p.mon,1.5),scale=side/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;
  const hop=motionLow||quick?0:Math.max(0,Math.sin(p.phase*2.5))**7*u*.14;
  c.save();
  c.fillStyle='#11253c66';c.beginPath();c.ellipse(x,y-u*.03,side*.34,u*.085,0,0,Math.PI*2);c.fill();
  touchpoints.mark(p.site,x,y-hop,side,side,null,false);
  c.translate(x,y-hop);c.scale(p.side,1);
  if(!fieldCel(p.mon,t,0,0,w,h))c.drawImage(im,-w/2,-h,w,h);
  c.restore()
 }
 function observe(j){
  if(!onMainland()||!Number.isInteger(j)||j<0||j>=3||mode!=='map'||busy||S.battle)return false;
  const p=thingsMap.get(id(j));if(!p||Math.abs(p.x-S.x)+Math.abs(p.y-S.y)>1)return false;
  const d=sites[S.i][j],fresh=!done(j);
  if(fresh){flag(key(j));for(const m of d[3])register(m,false);growBond(lead(),1);save()}
  const creatures=d[3].map(m=>'<div>'+img(m)+'<small>'+names[m]+'</small></div>').join('');
  modal(d[0],'<div class="livingDetail"><div class="livingPlate'+(motionLow||quick?' lifeStill':'')+'" style="--life-ink:'+colors[S.i]+'"><img class="livingRest" src="'+art(S.i,j)+'" alt=""><img class="livingActive" src="'+art(S.i,j,true)+'" alt=""><span>'+d[1]+'</span></div><div class="livingSeen">'+creatures+'</div><p>'+d[4]+'</p><div class="livingNote">'+(fresh?'Discovery recorded · +1 companion bond':'Discovery recorded')+' · '+count()+'/3 on '+areas[S.i].n+'</div>'+(typeof enclaves!=='undefined'?enclaves.entry(j):'')+(j===0&&typeof rangerExpeditions!=='undefined'?rangerExpeditions.entry():'')+btn('Return to island','closeUI()','small')+'</div>',closeUI);
  fieldCue('water');return true
 }
 function journal(){
  if(!onMainland())return;
  const i=S.i;
  modal('Living islands','<div class="stack livingJournal"><p>Watch local wildlings, discover the island’s everyday places and keep a record of your discoveries.</p><div class="livingProgress"><b>'+areas[i].n+' · '+count(i)+'/3</b><small>'+total()+'/24 across the archipelago</small></div>'+sites[i].map((d,j)=>'<button class="livingCard" onclick="go(\''+id(j)+'\')" '+(!thingsMap.has(id(j))?'disabled':'')+'><img src="'+art(i,j,done(j,i))+'" alt=""><span><b>'+d[0]+'</b><small>'+d[1]+' · '+(done(j,i)?'Recorded':'Visit')+'</small></span>'+ico(done(j,i)?'check':'arrow')+'</button>').join('')+'</div>',islandNotes)
 }
 return {id,key,done,count,total,art,data,place,phase,roamers,drawVendor,drawAnimal,drawSite,observe,journal}
})();

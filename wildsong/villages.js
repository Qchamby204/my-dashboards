'use strict';
// A pair of visiting travellers per coast. Paths and poses live only on
// this board. The conversation script saves a player's replies separately.
const villages=(()=>{
 // First walk follows the local market road (offsets from south()). The
 // second takes the high road at row 17. Walks stay clear of doorways
 // and foreground trees. The resident has right of way during a shift.
 // [speaker, from, to, row, second speaker, from, to]
 const rounds=[
  [32,-2,-4.5,36,42,32,39],
  [33,2,5.48,42,43,44,53],
  [34,2,3.3,42,44,20,32],
  [35,-3,3,41,45,39,45],
  [36,2,9,42,46,38,44],
  [37,4.75,-1.8,39,47,32,37],
  [38,-2,-4.5,36,40,18,28],
  [34,3.4,-2.5,41,41,31,35]
 ];
 const nestStories=[
  'Chirrup always beats me to the first delivery. I found a letter in its nest once. Addressed to a worm.',
  'A Bubbler blew a bubble right over my chart. For a moment Coral Key had two suns.',
  'I know when Cindlet is awake. It answers every tap of my hammer with a little pop.',
  'Bambug has adopted one of my seedlings. I found a tiny umbrella made from a leaf over its pot.',
  'A Coilbug climbed my kite string. Felt like someone up in the clouds was tugging back.',
  'Chillip left a perfect set of tracks in the snow. Three little prints, then one long slide.',
  'Hushlit waits under my lamp every night. It follows me to the platform, then vanishes into the fog.',
  'I polished the station bell till I could see my face. A Helioryx stood behind me, admiring its horns.'
 ];
 const roadStories=[
  'I came for Bellhaven’s sea glass. The best piece in my pocket is a green boiled sweet.',
  'A wave lifted my tea tray clean off the pier. The cups came back in a neat little line.',
  'That plume above Cinder Cay was the first thing I saw from the air. My scarf still smells of toast.',
  'I set a loaf out to cool in Fernwild. By the time I got back, a vine had tied it up like a present.',
  'I found half a kite tangled in the wires on Voltridge. That little tail has a name stitched into it.',
  'The stars over Snowcap are so bright I tried to count them twice. Half of them were ice on my lens.',
  'I tied bells to my flock so I could find them in the mist. I still lose the littlest one.',
  'Hold this shell to your ear. All the way up here on Sunspire and you can still hear the tide.'
 ];
 let board,team=[],lastTime;
 function actor(obj,a,b,y,road){
  const dir=Math.sign(b-a);
  return {id:'visitor-'+obj,local:true,who:true,obj,w:1.48,h:1.63,road,
   x:a+(b-a)*(road ? .38 : .12),y,lo:Math.min(a,b),hi:Math.max(a,b),
   dir,face:dir,pause:0,stride:0,pace:0,near:false,met:travellerTalk.choiceFor(S.i,{obj})!==undefined}
 }
 function meet(p){
  if(p.road){
   const visitor=names[weatherVisitor()];
   if(p.met)return 'Look for '+visitor+' in the grass. When the weather changes, check the island forecast to see who’s out next.';
   return roadStories[S.i]+' '+visitor+' is easier to spot in the grass just now.'
  }
  const text=p.met?'The wildlife nest is just northwest of the ferry. Listen for '+names[sideJobs[S.i][2]]+'.':nestStories[S.i];
  if(has('nestSong'))return text+' I saw the whole family curled up together this morning.';
  if(stormLocked())return text+' We’ll check the nest once the Lark is safe.';
  return text+' '+(nestOpen()?'Now’s a good time to visit the nest.':hourName(nestHours[S.i])+' is the best time to visit the nest.')
 }
 function greet(p){
  if(board!==map||!team.includes(p)||!coastFree()||over.innerHTML)return;
  const line=meet(p);
  p.met=true;p.pause=1.35;p.face=Math.sign(tx-p.x)||p.face;p.pace=0;
  travellerTalk.greet(p,team[p.road?0:1],line)
 }
 function step(p,dt,palX){
  const d=Math.hypot(p.x-tx,p.y-ty);
  p.near=fieldHands.waitingFor(p)||d<(p.near?2.48:2.1);
  if(p.near||motionLow||p.pause>0){
   p.pace=0;
   if(p.near){
    if(Math.abs(tx-p.x)>.14)p.face=Math.sign(tx-p.x)
   }else p.pause=Math.max(0,p.pause-dt)
  }else if(dt){
   p.face=p.dir;
   const to=p.dir>0?p.hi:p.lo;
   const walk=Math.min(Math.abs(to-p.x),dt*(p.road?1.18:.95));
   p.x+=walk*p.dir;p.stride+=walk*7.8;p.pace=Math.min(1,p.pace+dt*7);
   if(Math.abs(to-p.x)<.001){p.dir*=-1;p.pause=1.2;p.pace=0}
  }
  // Yield to the hero and their partner even on a narrow lane. Keep the
  // actual route completely traversable and the closest taps unambiguous.
  let gap=Math.hypot((p.x-tx)*1.36,p.y-ty);
  if(!mount())gap=Math.min(gap,Math.hypot((p.x-palX)*1.48,p.y-buddyY));
  const resident=thingsMap.get('villager');
  if(resident)gap=Math.min(gap,Math.hypot((p.x-resident.x)*1.45,p.y-resident.y));
  p.opacity=lim((gap-.48)*1.4,.12,1)
 }
 function walkers(t,palX){
  if(!onMainland())return [];
  if(board!==map){
   board=map;lastTime=t;
   const [one,,,,two,c,d]=rounds[S.i],[a,b,y]=townPlans.plan()?.walk||rounds[S.i].slice(1,4);
   team=[actor(one,south()+a,south()+b,y,false),actor(two,c,d,17,true)]
  }
  const dt=coastFree()&&!over.innerHTML?lim((t-lastTime)*.001,0,.08):0;
  lastTime=t;
  const time=motionLow?0:t;
  // Keep harbour wildlife, festival dancers and visitors from local endings.
  const visitors=bellCoast()?portWalkers(time):keyCoast()?reefWalkers(time):
   cinderCoast()?cinderWalkers(time):atFern()?fernFolk(time):[];
  const out=visitors.filter(p=>p.mon||p.obj>=58||atFern()||bellCoast()&&p.y>50);
  for(const p of team){
   if(Math.abs(ty-p.y)>26)continue;
   step(p,dt,palX);out.push(p)
  }
  return out
 }
 // Little pictures in the talk bubble recall the choice on approach. An
 // unread story from the other walker temporarily takes priority.
 const keepsakes=[
  [['letter','apple'],['sweet','marble']],
  [['compass','island'],['bubbles','cup']],
  [['spark','hammer'],['letter','toast']],
  [['leaf','cup'],['jam','toast']],
  [['kite','spark'],['kite','letter']],
  [['tower','sled'],['lamp','star']],
  [['lamp','star'],['bell','leaf']],
  [['bell','cap'],['boat','shell']]
 ];
 function thought(p,t,u,h,x,y){
  const n=travellerTalk.choiceFor(S.i,p);
  if(n===undefined)return;
  const motif=keepsakes[S.i][Number(p.road)][n];
  const ink='#402a41',blue='#49bee1',gold='#ffbc3b',red='#ed5960',leaf='#53c77f',cream='#fff4be';
  const drift=motionLow?0:Math.sin(t*.004+p.obj);
  const size=u*.021;
  const lift=h+u*(.47+.035*drift);
  touchpoints.bubble(p,x,y-lift,18*size,16*size);
  c.translate(0,-lift);c.scale(size*p.face,size);
  c.lineWidth=2.3;c.lineJoin=c.lineCap='round';c.strokeStyle=ink;
  function oval(x,y,w,h,col,angle=0){
   c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=col;c.fill();c.stroke()
  }
  function path(col,...pts){
   c.beginPath();c.moveTo(pts[0],pts[1]);
   for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
   if(col){c.closePath();c.fillStyle=col;c.fill()}c.stroke()
  }
  oval(0,0,18,16,'#fffbea');
  c.rotate(.07*drift);c.lineWidth=2;
  switch(motif){
   case 'letter':
    path(gold,-11,-7,11,-7,11,7,-11,7);path(cream,-11,-7,11,-7,0,2);oval(0,2,2,2,red);break;
   case 'apple':
    oval(0,2,9,8,red);oval(2,-8,6,3,leaf,-.4);break;
   case 'sweet':
    path(leaf,-12,-6,-12,6,0,0,12,6,12,-6,0,0);oval(0,0,7,7,gold);break;
   case 'marble':case 'bubbles':
    oval(-1,1,9,9,motif==='marble'?leaf:blue);oval(-4,-2,2,2,cream);
    if(motif==='bubbles')oval(8,-7,4,4,blue);break;
   case 'compass':
    oval(0,0,10,10,blue);path(red,5,-10,4,4,-5,10,-4,-4);break;
   case 'island':
    path(null,-3,4,1,-5);oval(-4,-6,6,3,leaf,-.5);oval(6,-5,6,3,leaf,.6);oval(0,6,11,4,gold);break;
   case 'cup':
    oval(7,0,5,5,cream);path(blue,-11,-5,6,-5,4,7,-7,7);path(null,-3,-8,-1,-11);break;

   case 'hammer':
    c.rotate(.61);path(gold,-2,-4,2,-4,2,11,-2,11);path(blue,-10,-9,10,-9,10,-1,-10,-1);break;
   case 'toast':
    path(gold,-8,9,-8,0,-11,-3,-10,-8,-5,-10,6,-10,10,-8,11,-3,8,0,8,9);
    path(cream,2,-5,6,0,-1,4,-5,-1);break;
   case 'leaf':
    oval(0,0,12,7,leaf,-.62);path(null,-10,8,2,-1);break;
   case 'jam':
    path(red,-7,-6,7,-6,9,9,-9,9);path(cream,-9,-9,9,-9,9,-4,-9,-4);oval(0,2,4,3,cream);break;
   case 'kite':
    path(null,0,6,6,9,10,6);path(red,-10,-3,0,-11,9,-3,0,8);path(gold,0,-11,9,-3,0,8);break;
   case 'spark':
    path(gold,3,-11,-10,1,-2,1,-4,12,10,-2,2,-2);break;

   case 'tower':
    path(cream,-6,9,-3,-6,4,-6,7,9);path(red,-7,-5,0,-11,7,-5);path(null,-3,1,4,1);break;
   case 'sled':
    path(red,-9,-5,8,-5,8,0,-9,0);path(null,-11,6,9,6,12,2);path(null,-5,0,-5,6);path(null,5,0,5,6);break;
   case 'lamp':
    oval(0,-7,4,4,cream);path(gold,-8,-5,8,-5,6,8,-6,8);path(null,0,-5,0,7);break;
   case 'star':
    path(gold,0,-11,3,-4,11,-3,5,2,7,10,0,6,-7,10,-5,2,-11,-3,-3,-4);break;

   case 'bell':
    oval(0,6,4,4,red);path(gold,-10,6,-7,1,-5,-7,0,-10,5,-7,7,1,10,6);break;
   case 'cap':
    path(red,-10,3,-8,-4,-4,-7,4,-7,7,-1,12,3,7,6,-10,6);path(null,-9,1,6,1);break;
   case 'boat':
    path(red,-12,2,12,2,6,9,-7,9);path(blue,-2,2,-2,-11,9,1);break;
   case 'shell':
    path('#ffa4a0',-5,9,-12,-3,-8,-9,0,-6,7,-9,12,-3,5,9);path(null,-5,-2,0,6,5,-2);break
  }
 }
 function draw(p,t,x,y,u,view){
  const facing=p.face>0?3:1;
  const face=typeof wildfrontVisual!=='undefined'?wildfrontVisual.facing(p,t):facing;
  const premium=typeof wildfrontVisual!=='undefined'&&wildfrontVisual.fieldPose(p.obj,face,p.pace,p.stride,p,t);
  const im=premium||folk[p.obj];
  if(!im?.naturalWidth)return;
  const iw=im.naturalWidth,ih=im.naturalHeight;
  const scale=u*(premium?(view?1.27:1.09):1)*Math.min((premium?1.75:p.w)/iw,(premium?1.76:p.h)/ih),w=iw*scale,h=ih*scale;
  const swing=Math.sin(p.stride)*p.pace;
  // Both soles start on the baseline. On each half stride one heel
  // tucks up into the cuff, keeping the other foot planted.
  c.save();c.globalAlpha*=p.opacity;
  if(c.globalAlpha>.7&&h>=22&&p.opacity>.92)touchpoints.mark(p,x,y,w,h,premium?im:null,premium?face===3:p.face<0);
  view?.shadow(im,x,y,w,h,.28);
  c.save();c.translate(x,y-.062*u);c.scale(1,.25);
  poolLight(0,0,w*.5,'#17213e',.61);c.restore();
  // Keep the existing thought bubble and its touch target fixed while
  // the walker turns and acknowledges the passing player below it.
  const bubble=p.near&&p.opacity>.92&&h>=34,mirror=premium?(face===3?-1:1):p.face;
  if(bubble)c.save();
  if(premium&&p.near)wildfrontVisual.actor(p,t,x,y,w,h,u,face);
  c.translate(x,y);c.scale(mirror,1);
  if(premium&&typeof creatureMotion!=='undefined')creatureMotion.person(c,im,0,0,w,h,t,p.obj,p.pace,p.stride);
  else if(p.pace){
   c.rotate(.02*p.pace+.026*swing);
   const cuff=Math.round(ih*.86),mid=Math.round(iw*.5),rise=Math.abs(swing)*u*.041;
   c.drawImage(im,0,0,iw,cuff,-w*.5,-h-rise,w,cuff*scale+rise+.3);
   for(const side of [-1,1]){
    const left=side<0?0:mid,width=side<0?mid:iw-mid;
    c.drawImage(im,left,cuff,width,ih-cuff,left*scale-w*.5,(cuff-ih)*scale,
     width*scale,(ih-cuff)*scale-u*.069*Math.max(0,side*swing))
   }
  }else{
   const breath=motionLow?0:Math.sin(t*.003+p.obj)*.009*h;
   c.drawImage(im,-w*.5,-h-breath,w,h+breath)
  }
  if(bubble){
   c.restore();c.translate(x,y);c.scale(mirror,1);
   if(p.met)thought(p,t,u,h,x,y);
   else{
    touchpoints.bubble(p,x,y-h-.25*u,.29*u,.19*u);
    c.translate(0,-h-.25*u);c.scale(u,u);
    c.fillStyle='#fff9df';c.strokeStyle='#49334a';c.lineWidth=.037;
    c.beginPath();c.ellipse(0,0,.29,.19,0,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#49334a';
    for(const a of [-.13,0,.13]){c.beginPath();c.arc(a,0,.038,0,Math.PI*2);c.fill()}
   }
  }
  c.restore()
 }
 return {walkers,draw,greet}
})();

'use strict';
// A pair of visiting travellers per coast. They never occupy a grid cell,
// enter thingsMap, redirect a quest, or become part of a save.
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
  'Hushlit knows my whistle. I tried leaving out the last note. It waited, then sang it for me.',
  'I polished the station bell till I could see my face. A Helioryx stood behind me, admiring its horns.'
 ];
 const roadStories=[
  'I came for Bellhaven’s sea glass. The best piece in my pocket is a green boiled sweet.',
  'A wave lifted my tea tray clean off the pier. The cups came back in a neat little line.',
  'That plume above Cinder Cay was the first thing I saw from the air. My scarf still smells of toast.',
  'I set a loaf out to cool in Fernwild. By the time I got back, a vine had tied it up like a present.',
  'I broke a string on Voltridge. The wind in the wires played the rest of the tune for me.',
  'The stars over Snowcap are so bright I tried to count them twice. Half of them were ice on my lens.',
  'I tied bells to my flock so I could find them in the mist. Now I’ve got a whole orchestra following me.',
  'Hold this shell to your ear. All the way up here on Sunspire and you can still hear the tide.'
 ];
 let board,team=[],lastTime;
 function actor(obj,a,b,y,road){
  const dir=Math.sign(b-a);
  return {id:'visitor-'+obj,local:true,who:true,obj,w:1.48,h:1.63,road,
   x:a+(b-a)*(road ? .38 : .12),y,lo:Math.min(a,b),hi:Math.max(a,b),
   dir,face:dir,pause:0,stride:0,pace:0,near:false,met:false}
 }
 function meet(p){
  if(p.road){
   const visitor=names[weatherVisitor()];
   if(p.met)return 'Look for '+visitor+' in the grass. When the weather changes, check the island forecast to see who’s out next.';
   return roadStories[S.i]+' '+visitor+' is easier to spot in the grass just now.'
  }
  const text=p.met?'The song nest is just northwest of the ferry. Listen for '+names[sideJobs[S.i][2]]+'.':nestStories[S.i];
  if(has('nestSong'))return text+' I hear the whole family singing together again.';
  if(stormLocked())return text+' We’ll check the nest once the Lark is safe.';
  return text+' '+(nestOpen()?'Now’s a good time to visit the nest.':hourName(nestHours[S.i])+' is the best time to visit the nest.')
 }
 function greet(p){
  if(board!==map||!team.includes(p)||!coastFree()||over.innerHTML)return;
  const line=meet(p);
  p.met=true;p.pause=1.35;p.face=Math.sign(tx-p.x)||p.face;p.pace=0;
  talk(castNames[p.obj],p.obj,line,'See you',null,closeUI)
 }
 function step(p,dt,palX){
  const d=Math.hypot(p.x-tx,p.y-ty);
  p.near=d<(p.near?2.48:2.1);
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
   const [one,a,b,y,two,c,d]=rounds[S.i];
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
 function draw(p,t,x,y,u,view){
  const im=folk[p.obj];
  if(!im?.naturalWidth)return;
  const iw=im.naturalWidth,ih=im.naturalHeight;
  const scale=u*Math.min(p.w/iw,p.h/ih),w=iw*scale,h=ih*scale;
  const swing=Math.sin(p.stride)*p.pace;
  // Both soles start on the baseline. On each half stride one heel
  // tucks up into the cuff, keeping the other foot planted.
  c.save();c.globalAlpha*=p.opacity;
  if(c.globalAlpha>.7&&h>=22&&p.opacity>.92)touchpoints.mark(p,x,y,w,h);
  view?.shadow(im,x,y,w,h,.28);
  c.save();c.translate(x,y-.062*u);c.scale(1,.25);
  poolLight(0,0,w*.5,'#17213e',.61);c.restore();
  c.translate(x,y);c.scale(p.face,1);
  if(p.pace){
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
  if(p.near&&!p.met&&p.opacity>.92&&h>=34){
   c.translate(0,-h-.25*u);c.scale(u,u);
   c.fillStyle='#fff9df';c.strokeStyle='#49334a';c.lineWidth=.037;
   c.beginPath();c.ellipse(0,0,.29,.19,0,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#49334a';
   for(const a of [-.13,0,.13]){c.beginPath();c.arc(a,0,.038,0,Math.PI*2);c.fill()}
  }
  c.restore()
 }
 return {walkers,draw,greet}
})();

'use strict';
// Wildfront's visual pass is intentionally presentation-only. Regional sprites
// use existing footprints and never change collision, quests, encounter rolls,
// saves or the shared world/screen projection used for taps.
const wildfrontVisual=(()=>{
 const climates=[
  {a:'#ffd4bd',b:'#154643',dust:'#ffd9e9',kind:'petal',ink:'#ffe4ac'},
  {a:'#d7fdf8',b:'#075370',dust:'#c8ffff',kind:'spray',ink:'#9ef6ff'},
  {a:'#ffd0a3',b:'#512439',dust:'#ffb44b',kind:'ember',ink:'#ff9c61'},
  {a:'#dfffaf',b:'#102c27',dust:'#e7ffbc',kind:'seed',ink:'#d9ffa9'},
  {a:'#bde6ff',b:'#182744',dust:'#bedcff',kind:'spark',ink:'#b2d8ff'},
  {a:'#dbfbff',b:'#445682',dust:'#e3fbff',kind:'snow',ink:'#d4f7ff'},
  {a:'#dcb4ff',b:'#251846',dust:'#e9bbff',kind:'spore',ink:'#d4aaff'},
  {a:'#ffe5a0',b:'#624245',dust:'#ffe4b1',kind:'sand',ink:'#ffe393'}
 ];
 const unitRand=(a,b)=>((Math.sin(a*37.7+b*17.27)*41941)%1+1)%1;
 function prop(p,i){
  // Landmark architecture has dedicated visual silhouettes per island.
  // The exact same interactive object and footprint are used for hit tests.
  if(S.area==='rail'||S.area==='soundings'||S.area==='vault')return null;
  if(p.id==='gym'||p.id==='lookout'||p.id==='site')return islandDrawing('landmark-'+i,'premium');
  if(['home','inn','studio'].includes(p.id))
   return islandDrawing('village-'+i,'premium');
  // Large terrain pieces are scarce, anchored to existing non-interactive
  // vegetation/rocks. A sparse, repeatable distribution avoids identical rows.
  if(!p.id&&!p.who&&!p.hero&&!p.mon&&!p.buddy&&p.w>=1.4&&p.h>=1.4&&
    ([4,5,6,7,10,30].includes(p.obj)||/^biomes/.test(p.dressing||''))&&unitRand(p.x,p.y)<.16){
   // Keep miniature cascades at the waterline. Skip the larger waterfall
   // itself and leave inland groves to the regional tree and rock variants.
   const x=Math.round(p.x),y=Math.round(p.y);
   if(i!==0&&i!==1&&i!==5||typeof terrain==='function'&&
     (terrain(x,y+1)==='~'||terrain(x-1,y)==='~'||terrain(x+1,y)==='~'))
    return islandDrawing('nature-'+i,'premium')
  }
  return null
 }
 function warm(i){
  for(const key of ['landmark','nature','village','keeper'])islandDrawing(key+'-'+i,'premium')
 }
 function keeperUrl(id){return Number.isInteger(id)&&id>=8&&id<=15?'premium/keeper-'+(id-8)+'.webp':null}
 function personUrl(id){return keeperUrl(id)||(Number.isInteger(id)&&id>=4&&id<=83?'premium/cast-'+id+'.webp':null)}
 function person(id){const url=personUrl(id);return url?islandDrawing(url.slice(8,-5),'premium'):null}
 // In-world illustrations share the protagonist's compact silhouette,
 // grounded baseline and camera angle; dialogue retains detailed portraits.
 function fieldPersonUrl(id,facing=0){return Number.isInteger(id)&&id>=4&&id<=83?'people-map/'+id+([1,3].includes(facing)?'-side':'')+'.webp':null}
 function fieldPerson(id,facing=0){
  const url=fieldPersonUrl(id,facing);
  return url?(islandDrawing(url.slice(11,-5),'people-map')||([1,3].includes(facing)?islandDrawing(String(id),'people-map'):null)||person(id)):null
 }
 // Direction-specific cels use a shared baseline with the hero. The right
 // view mirrors the left; the front and back retain asymmetric costumes.
 function fieldPoseUrl(id,facing=0,step=false){
  if(!Number.isInteger(id)||id<4||id>83)return null;
  if(facing===2)return 'people-motion/'+id+'-back'+(step?'-step':'')+'.webp';
  if(facing===1||facing===3)return step?fieldPersonUrl(id,facing):'people-motion/'+id+'-side-idle.webp';
  return step?'people-motion/'+id+'-front-step.webp':fieldPersonUrl(id)
 }
 function fieldPose(id,facing=0,pace=0,stride=0,p,t){
  const get=step=>{const url=fieldPoseUrl(id,facing,step);if(!url)return null;
   const [folder,file]=url.split('/');return islandDrawing(file.slice(0,-5),folder)};
  const idle=get(false),animated=!motionLow&&!quick;
  if(animated&&p&&pace<=.035){
   const g=greetings.get(p);
   // A real painted step through the turn. The normal standing view
   // remains available while this particular costume is still loading.
   if(g?.near&&g.step&&t>=g.start&&t<g.start+204){
    const plant=get(true);
    if(plant&&t>=g.start+56)return plant
   }
  }
  const step=pace>.035&&animated?get(true):null;
  return (step&&Math.abs(Math.sin(stride))>.38?step:idle)||step||fieldPerson(id,facing)
 }
 function look(x,y,px,py,fallback=0){
  const dx=px-x,dy=py-y;
  if(Math.hypot(dx,dy)<.09)return fallback;
  return Math.abs(dx)>Math.abs(dy)?dx>0?3:1:dy>0?0:2
 }
 function walker(vx,vy,t,id){
  const pace=motionLow?0:Math.min(1,Math.hypot(vx,vy)*1.15);
  return {facing:look(0,0,vx,vy),pace,stride:t*.008+id*.77}
 }
 // Identity belongs to the current board. Drop a reaction with its actor
 // when sailing, with no timers, saved flags or references to artwork.
 const greetings=new WeakMap();
 function manner(p){
  if(p.trainer!==undefined||p.id==='guard')return 'brace';
  if(p.met||[5,17,23,26,41,43,46,57,71].includes(p.obj))return 'bow';
  if(p.id==='friend'||[18,19,32,35,40,42].includes(p.obj))return 'spring';
  if(p.id==='villager'||p.local)return 'offer';
  return ['bow','brace','offer','spring'][p.obj%4]||'bow'
 }
 function facing(p,t){
  const resting=p.local?(p.face>0?3:1):p.facing??0;
  // Never turn a patrol away from its visible sight line or override
  // an encounter, a moving pedestrian, or a scripted festival dance.
  if(!p.id||p.roadWatch||p.visitor||p.challenge||!p.local&&p.pace>.035)return resting;
  if(!t||motionLow||quick||p.id==='villager'&&S.i===6){
   greetings.delete(p);
   if(p.local)return p.near?look(p.x,p.y,tx,ty,resting):resting;
   return Math.hypot(p.x-S.x,p.y-S.y)<2.1?look(p.x,p.y,S.x,S.y,resting):resting
  }
  const dx=tx-p.x,dy=ty-p.y,d2=dx*dx+dy*dy;
  let g=greetings.get(p);
  if(d2>9){if(g)greetings.delete(p);return resting}
  const near=p.local?p.near:d2<(g?.near?6.25:4.41);
  if(!near){if(g)g.near=false;return resting}
  const face=look(p.x,p.y,tx,ty,g?.face??resting);
  if(!g){
   const style=manner(p);
   g={face,style,start:t,side:dx<0?-1:1,step:face!==resting||style==='spring'};
   greetings.set(p,g);
   // Reverse through the appropriate quarter view, never directly
   // between a front and a back or between opposing profiles.
   if(Math.abs(face-resting)===2)g.via=resting%2?0:dx<0?1:3
  }
  g.near=true;
  // A narrow diagonal dead band stops left/front flicker on turns.
  if(Math.abs(Math.abs(dx)-Math.abs(dy))>.12)g.face=face;
  if(g.via!==undefined&&t-g.start<108)return g.via;
  return g.face
 }
 function hero(k,step){return islandDrawing('hero-'+(k*3+step),'premium')}
 function warmHero(){for(let i=0;i<9;i++)islandDrawing('hero-'+i,'premium')}
 // Lighting is screen-space but kept low-opacity, with depth in the
 // lower corners and a directional highlight away from the interaction HUD.
 let grade=null,gl=null,gradeKey='';
 function atmosphere(t,view){
  if(!view||!onMainland()||!(S.i>=0&&S.i<=7))return;
  const i=S.i,{w,h,edge}=view,theme=climates[i],key=[w,h,edge,i,darkVoltridge()].join(':');
  c.save();c.globalAlpha=1;
  if(gradeKey!==key){
   const v=c.createRadialGradient(w*.5,h*.47,h*.23,w*.5,h*.47,Math.hypot(w,h)*.69);
   v.addColorStop(0,'#00000000');v.addColorStop(.64,'#00000000');v.addColorStop(1,theme.b+'65');
   grade=v;gradeKey=key;
   gl=c.createRadialGradient(w*.14,edge+h*.13,0,w*.14,edge+h*.13,Math.max(w,h)*.68);
   gl.addColorStop(0,theme.a+'28');gl.addColorStop(.35,theme.a+'0b');gl.addColorStop(1,theme.a+'00')
  }
  c.fillStyle=grade;c.fillRect(0,edge,w,h-edge);
  c.fillStyle=gl;c.fillRect(0,edge,w,h-edge);
  // Distinct atmospheric accents, restrained enough not to bury routes.
  // Weather motion follows time only; it cannot affect simulation.
  if(!motionLow&&!quick){
   const count=w<600?9:16,period=i===4?9500:19000;
   for(let j=0;j<count;j++){
    const u=((t/period+unitRand(j,i+5))%1),v=unitRand(i+7,j);
    const x=(v*w+Math.sin(u*6.28+j)*w*.08+w)%w;
    const y=edge+(h-edge)*(i===2||i===6?1-u:u);
    c.globalAlpha=Math.sin(Math.PI*u)*(.2+.29*unitRand(j,7));
    c.fillStyle=theme.dust;
    c.beginPath();
    if(i===0||i===3||i===7)c.ellipse(x,y,2.6+(j%3),1.5,Math.sin(t*.001+j),0,Math.PI*2);
    else if(i===4){c.ellipse(x,y,1.2,3.8,.24,0,Math.PI*2)}
    else c.ellipse(x,y,i===5?2.0:1.35,i===5?2.0:1.35,0,0,Math.PI*2);
    c.fill()
   }
  }
  c.restore()
 }
 function beat(ms,start,peak,end){
  if(ms<=start||ms>=end)return 0;
  const f=ms<peak?(ms-start)/(peak-start):(end-ms)/(end-peak);
  return f*f*(3-2*f)
 }
 function actor(p,t,x,y,w,h,u,face){
  if(!t||motionLow||quick||!p.who||p.hero||h<28)return;
  const g=greetings.get(p);
  if(!g?.near)return;
  const a=t-g.start;
  if(a<0||a>=960)return;
  // Translate weight towards the listener, maintaining the entire sole
  // line. The character rig supplies the breath and sleeve follow-through.
  const side=face===1?-1:face===3?1:g.side;
  let dip=0,lean=0;
  if(g.style==='bow'){
   dip=.102*beat(a,126,392,872);lean=.056*beat(a,154,424,900)
  }else if(g.style==='spring'){
   dip=.058*beat(a,0,93,212)-.05*beat(a,112,252,398)+.049*beat(a,307,438,642);
   lean=.054*beat(a,92,330,724)
  }else if(g.style==='offer'){
   dip=.063*beat(a,94,268,510)+.034*beat(a,473,598,822);
   lean=.067*beat(a,164,368,936)
  }else{
   dip=-.037*beat(a,0,130,263)+.057*beat(a,155,314,608);
   lean=-.031*beat(a,0,98,250)+.042*beat(a,160,292,704)
  }
  if(!dip&&!lean)return;
  c.translate(x,y);c.transform(1+.21*dip,0,-side*lean,1-dip,0,0);c.translate(-x,-y)
 }
 function battleLayers(i){
  // CSS paints static scenery immediately. The old arena remains underneath
  // as fallback and the special indoor, dusk and legendary plates are retained.
  const n=i>=0&&i<8?i:-1;
  const theme=climates[n]||climates[6],parts=Array.from({length:n<0?8:13},(_,j)=>
   '<i style="--x:'+Math.round(unitRand(j+1,i+16)*100)+'%;--y:'+Math.round(unitRand(i+1,j+5)*100)+'%;--dur:'+(7+Math.round(unitRand(j,i)*9))+'s;--delay:-'+Math.round(unitRand(i,j)*15)+'s;--s:'+(1+Math.round(unitRand(j,8)*3))+'px"></i>').join('');
  return (n<0?'':'<div class="cinemaBackplate cinemaIsland'+n+'"></div>')+
   '<div class="cinemaLight" style="--scene-light:'+theme.ink+'"></div>'+
   '<div class="cinemaAir '+theme.kind+'" style="--scene-light:'+theme.dust+'">'+parts+'</div>'+
   '<div class="cinemaImpact"></div>'
 }
 function battlePan(p,final=false){
  if(motionLow||quick||p.gentle)return;
  const field=$('field');if(!field?.querySelector)return;
  const plate=field.querySelector('.cinemaBackplate'),
   air=field.querySelector('.cinemaAir'),impact=field.querySelector('.cinemaImpact');
  const force=(final?1.45:p.heavy?1:.55)*(p.blocked?.47:1),dir=p.d||1,duration=final?1320:battleMotion.duration;
  for(const [el,m] of [[plate,1],[air,-.8]]){
   if(!el?.animate||!el.style)continue;
   el.animate([{transform:'translate3d(0,0,0) scale(1)'},{transform:'translate3d('+(-dir*4*force*m)+'px,0,0) scale('+(1+.035*force)+')',offset:.28},
    {transform:'translate3d('+(dir*9*force*m)+'px,'+(-3*force)+'px,0) scale('+(1+.067*force)+')',offset:.58},
    {transform:'translate3d(0,0,0) scale(1)',offset:1}],{duration,easing:'ease-out'})
  }
  if(impact?.animate&&impact.style){
   const color=climates[S?.i]?.ink||'#d9eaff';
   impact.style.background='radial-gradient(ellipse at '+(dir>0?70:30)+'% 60%, '+color+'93 0%, '+color+'30 30%, transparent 68%)';
   impact.animate([{opacity:0},{opacity:0,offset:.46},{opacity:p.blocked?.16:.58*force,offset:.56},{opacity:0,offset:.88},{opacity:0}],{duration,easing:'linear'})
  }
 }
 return {prop,warm,hero,warmHero,keeperUrl,personUrl,person,fieldPersonUrl,fieldPerson,fieldPoseUrl,fieldPose,look,walker,facing,atmosphere,actor,battleLayers,battlePan}
})();

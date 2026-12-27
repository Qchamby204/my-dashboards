'use strict';
const canvas=$('world'),c=canvas.getContext('2d'),keys=new Set(),dirs=[[0,1],[-1,0],[0,-1],[1,0]];
const objs=[],folk=[],wildArt=[];
let buddyX=0,buddyY=0,fromX=0,fromY=0;
let map,ground,water,thingsMap,trees,landmarks,path=[],onArrival=null,tx=0,ty=0,camX,camY,unit,clock=0,dir=0,oldX,oldY,dpr,frame=0,lively=0,prev,near=null,targetTile=null;
// Keep one animation chain, only while the field can actually draw.
let fieldFramePending=false;
function fieldCanDraw(){return mode==='map'&&!over.firstElementChild&&!document.hidden}
function queueFieldFrame(){
 if(fieldFramePending||!fieldCanDraw()||typeof requestAnimationFrame!=='function')return;
 fieldFramePending=true;requestAnimationFrame(fieldTick)
}
function wakeField(){
 if(!fieldCanDraw())return;
 // A sleeping field must not spend time behind a menu moving the player.
 if(!fieldFramePending)prev=performance.now();
 queueFieldFrame()
}
function fieldTick(t){
 fieldFramePending=false;
 if(!fieldCanDraw())return;
 try{draw(t)}finally{queueFieldFrame()}
}
let W=67,H=53;const R=32,rd=(x,y)=>(Math.sin(x*45.37+y*21.85)*23245%1+1)%1;
// Ask for the picture to be unpacked in the background, so the first time it is
// drawn does not hold up a frame.
const artLoad=src=>{const im=new Image;im.src=src;im.decode?.().catch(()=>{});return im};
// Wait until the player sees a character, landmark or train before fetching its sprite.
function deferArt(list,index,url){
 if(list===folk&&index>=4&&index<=83)url=travellerSrc(index);
 let cached;
 Object.defineProperty(list,index,{get(){
  if(!cached)cached=artLoad(url);
  if(list===folk&&[22,46,54].includes(index)&&cached.naturalWidth&&typeof fieldGear!=='undefined')cached=fieldGear.equip(cached,url);
  return cached
 }})
}
// Title, gallery and exhibition do not draw the overworld. Register its
// lazy sprites at boot, but request the field-only textures on first entry.
let fieldArtReady=false;
function prepareFieldArt(){
 if(fieldArtReady||typeof Image==='undefined')return;
 fieldArtReady=true;
 prepareCoastArt();prepareWalk();
}
function initWorld(){
 loadHaven();loadCoralArt();loadCinderArt();loadFern();loadFrontier();loadHarbourArt();loadRides();
 const objects=['rest','shop','hall','lodge','tree','pine','bloom','palm','meadow','flowers',null,'chest','ship',null,'lamp','beacon'];
 for(let i=0;i<16;i++){
  let fallback;
  Object.defineProperty(objs,i,{get(){return townArt[objects[i]]||(fallback??=artLoad('obj/'+i+'.webp'))}});
  deferArt(folk,i,'p/'+i+'.webp');
  deferArt(objs,i+16,'scenery/'+(i+1)+'.webp');deferArt(folk,i+16,'cast/'+(i+1)+'.webp');
  deferArt(objs,i+32,'rail/'+(i+1)+'.webp');deferArt(folk,i+32,'people/'+(i+1)+'.webp')
 }
 for(let i=1;i<=speciesTotal;i++)deferArt(wildArt,i,wildlingThumb(i))
 window.addEventListener('resize',()=>{stopStick();sizeMap();if(reel)positionCast(reel)});bindStick();
 document.addEventListener('keydown',onKey);document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',fieldHands.pause);document.addEventListener('visibilitychange',()=>{
  if(document.hidden){fieldHands.pause();if(!busy&&(mode==='map'||mode==='battle'))save()}
  else{prev=performance.now();wakeField()}
 });
 wakeField()
}
function sizeMap(){
 dpr=Math.min(devicePixelRatio,typeof fieldSharp==='number'?fieldSharp:2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;
 unit=fieldLens.size(onDeck()&&!wideView?coastlineCamera.measure(innerWidth,innerHeight):Math.min(Math.max(innerWidth/21.5,innerHeight/17.2),innerWidth/12.8,innerHeight/9.6,96)*(wideView?.62:1));
 c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=true
}
const partnerBuild=()=>typeof heft==='undefined'?1:heft.build(lead().id);
// Wild creatures stand as tall as the same creature does as a partner, and
// never outgrow a large one.
const wildSpan=(id,w)=>typeof heft==='undefined'?w:Math.min(Math.max(w,1.55)*heft.build(id),Math.max(w,2.28));
function terrain(x,y){return map[y]?.[x]||'~'}
// Terrain edits invalidate both successful and unreachable weighted routes.
function setCell(x,y,v){if(map[y]&&x>=0&&x<W&&map[y][x]!==v){map[y][x]=v;trailCache=null}}
function pickFrom(i,r){return [[4,4,5],[7,7,4],[6,10,6],[4,5,4],[6,4,6],[5,5,10],[5,6,5],[6,4,6]][i][Math.floor(r*3)]}
const climates=[
['#91d657','#70bf4b','#b6ea6e','#efcb83','#32b7c1'],['#a7db6d','#82be5c','#d7ed8a','#f8d892','#29bece'],['#bc7956','#a15f50','#d78b5e','#efb776','#ce5337'],['#65b956','#499f53','#92da66','#dbb574','#239b96'],['#9eb866','#899852','#d2d680','#ecbf80','#437a94'],['#e1efff','#acd5ea','#fffef9','#bbcee9','#579dc7'],['#7881a7','#636691','#a9a2c2','#c89d91','#454970'],['#ecbb63','#c9954d','#ffda78','#ffe3a6','#679cbc']];
const vaultColours=[
 ['#527884','#426572','#69979e','#b2a58a','#103756'],['#73acb2','#4e929b','#8abec4','#dfc9ae','#175977'],
 ['#8d5047','#6f3b42','#a46a56','#d79861','#c73e21'],['#498759','#367159','#619d62','#b99c67','#163c42'],
 ['#82756c','#655956','#9e8a72','#d89858','#302c47'],['#9dbadd','#7593bf','#bbdeed','#dfe4f8','#254787'],
 ['#636489','#4a486c','#777aa2','#a89aae','#161833'],['#a6897f','#846579','#c79c80','#efc38a','#372350']
];
function paint(i){
 if(onMainland()){islandLandscape.prepare(i);coastlineCamera.prepare(i)}else islandLandscape.release();
 const surface=paintedIsland(i);
 if(onSounding()&&S.soundings.floor)carveChamber(surface.getContext('2d'),S.soundings.index);
 return surface
}
function go(id,direct=false){
 if(mode!=='map')return;
 path=[];onArrival=null;targetTile=null;
 closeUI();let p=thingsMap.get(id);if(!p)return;
 if(bellCoast()&&S.haven?.explore&&p.rangerSite===undefined&&!p.wayhouse&&p.surveySite===undefined&&!p.roaming&&Math.hypot(p.x-S.x,p.y-S.y)>=4)return portGo(id);
 if(p.special&&mount()!=='fly'&&mount()!==p.special)return rideTo(id);
 let r=bestTrail(p);if(!r){toast(!railMode()&&!bridgeOpen()&&!vaultMode?'The crossing is closed. Check your journal.':'Find a path around the water.');return}
 if(!direct&&firstWalk()&&id===taskId()&&r.length>4)return pointToGoal();
 path=r;onArrival=id;targetTile=null;routeFeedback();if(!path.length)arrive()
}
function arrive(){let id=onArrival;onArrival=null;targetTile=null;routeFeedback();if(id)interact(id)}
function mapTap(e){
 if(mode!=='map'||busy||over.innerHTML)return;
 touchpoints.tap(e)
}
function active(p){if(p.surveySite!==undefined)return frontierLife.showSurvey(p);if(onSounding()||onVoltridgeRoute())return true;if(p.sight!==undefined)return ferryOpen(p.sight);if(p.kite)return !has('paperKite');if(p.cache!==undefined)return !has('satchel'+p.cache+'-');if(p.print!==undefined)return p.print===trackStage();if(p.legend)return legendVisible(p);return (!p.mon||!(S.flags[p.id+S.i]>S.steps))&&!(['chest','relic'].includes(p.id)&&S.flags[p.id+S.i])}
function showMap(){
 prepareFieldArt();
 retainIslandIllustrations(S.i);
 stopStick();
 playMode('map');generate();decorateMap();noticeNest();sizeMap();tx=oldX=S.x;ty=oldY=S.y;buddyX=fromX=S.x-1.38*Math.max(1,1+(partnerBuild()-1)*.52);buddyY=fromY=S.y-(passable(S.x-1,S.y)?.22:0);camX=S.x;camY=S.y;dir=onDeck()&&!wideView?2:0;clock=0;onArrival=null;targetTile=null;fieldStride.reset();toolsUI();hud();renderMap(performance.now())
}
function lead(){return party().find(m=>m.hp>0)||party()[0]}
function hpbar(m){return '<div class="hp"><i style="width:'+m.hp/maxhp(m)*100+'%;background:'+(m.hp/maxhp(m)>.5?'#51d799':m.hp/maxhp(m)>.22?'#f7ba49':'#ff6a59')+'"></i></div>'}
function hud(){
 if(mode!=='map')return;
 if(onMainland())moveResident();
 let m=lead();
 screenEl.innerHTML=dawnHud(m);near=null;nearby();routeFeedback()
}
function nearby(){
 let p=landmarks.filter(p=>active(p)&&Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1).sort((a,b)=>(b.id===taskId())-(a.id===taskId()))[0];
 p??=wildMeadow.nearest();
 const changed=near!==p;near=p;fieldHands.refresh();
 if(!changed)return;
 if($('prompt'))$('prompt').innerHTML=p?btn(fieldHands.label(p),p.peek?"wildMeadow.meet()":"go('"+p.id+"')",'primary'):''
}
function onKey(e){
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 if(typeof trainerStandoff!=='undefined'&&trainerStandoff.active()){e.preventDefault();return}
 if(typeof enclaves!=='undefined'&&enclaves.keyPress(e))return;
 if(typeof roomKey==='function'&&roomKey(e))return;
 let k=e.key.toLowerCase();
 if(nestTrip){const d=["arrowdown","arrowleft","arrowup","arrowright"].indexOf(k);if(d>=0){e.preventDefault();if(!e.repeat)sendBreeze(d);return}}
 if(evolutionNext&&['enter',' ','escape'].includes(k)){e.preventDefault();if(!e.repeat)skipRise();return}
 if(crossingRun&&$('seaGrid')){
  const d=[['s','arrowdown'],['a','arrowleft'],['w','arrowup'],['d','arrowright']].findIndex(keys=>keys.includes(k));
  if(d>=0){e.preventDefault();if(!e.repeat)rowBoat(d);return}
 }
 if(reel){if(k==='escape'&&reel.opts.exit){exitReel();return}if((k==='enter'||k===' ')&&!e.repeat&&!e.target.matches('button')&&!(k===' '&&e.target.matches('input'))){e.preventDefault();nextLine()}return}
 if(e.target.matches('input,textarea,select'))return;
 if(mode==='battle'&&!over.innerHTML&&battleHands.cancel(e))return;
 if(k==='escape'){if(over.innerHTML)back();else if(mode==='map'||mode==='title')menu();else if(mode==='choose')titleScreen();return}
 if(busy)return;
 if(k==='enter'&&over.innerHTML&&over.querySelector('.primary:only-child')&&!e.repeat&&e.target===document.body){over.querySelector('.primary:only-child').click();return}
 if(over.innerHTML)return;
 if(e.target.matches('button')&&(k===' '||k==='enter'))return;
 if(mode==='map'){
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();if(!e.repeat)fieldHands.keyDown(k,e.target)}
 else if(!e.repeat){if(k===' '||k==='e'||k==='enter'){e.preventDefault();fieldHands.action()}
 else if(k==='v')mountPanel();else if(k==='z')changeLens();else if(k==='r'&&!vaultMode&&!onVoltridgeRoute())starMap();else if(k==='j')journal();else if(k==='m')mapUI();else if(k==='b')bagUI();else if(k==='p')teamUI();else if(k==='g')guideUI()}
 }else if(mode==='title'&&k==='enter'&&!e.repeat){e.preventDefault();titleAction()}
 else if(mode==='battle')battleHands.key(e)
}
function walk(d){
 let x=S.x+dirs[d][0],y=S.y+dirs[d][1];dir=d;
 if(!passable(x,y)){nearby();return}
 fromX=buddyX;fromY=buddyY;oldX=S.x;oldY=S.y;S.x=x;S.y=y;stepMs=fieldHands.stepTime();clock=stepMs;S.steps++;S.safe=Math.max(0,S.safe-1);if(S.quiet>0&&!--S.quiet)toast('The scent veil faded.');
}
// A deliberate tap can start the same legal step immediately rather than
// waiting for a busy render frame. Tile completion and encounters still
// run only in draw(), and a press during an existing stride redirects it.
function startFieldStep(t,carry=0){
 if(clock||busy||mode!=='map'||over.innerHTML||reel||fieldLens.holding()||threshold.running||
    typeof trainerStandoff!=='undefined'&&trainerStandoff.active())return false;
 const d=fieldHands.next(t);
 if(d<0)return false;
 walk(d);
 if(!clock)return false;
 dir=fieldHands.facing(d);
 if(carry){
  clock-=Math.min(clock*.6,carry);
  if(motionLow){
   tx=S.x+(oldX-S.x)*clock/stepMs;ty=S.y+(oldY-S.y)*clock/stepMs;
   buddyX=oldX+(fromX-oldX)*clock/stepMs;buddyY=oldY+(fromY-oldY)*clock/stepMs
  }
 }
 return true
}
function beginTapRoute(){
 if(path.length&&startFieldStep(performance.now())){
  // The tap starts the clock now, not at the previous animation frame.
  prev=performance.now()
 }
}
function draw(t){
 const dt=Math.max(0,Math.min(stepMs,t-(prev??t)));prev=t;
 if(mode!=='map'||over.firstElementChild)return;
 if(typeof trainerStandoff!=='undefined'&&trainerStandoff.active()){trainerStandoff.advance(t);if(trainerStandoff.active())renderMap(t);return}
 // Keep fractional time on a continuous path. Long frames can finish
 // one step, but never skip a tile, a trigger or an opportunity to turn.
 const carry=clock?Math.min(34,Math.max(0,dt-clock)):0;
 if(clock){
 clock=Math.max(0,clock-dt);tx=S.x+(oldX-S.x)*clock/stepMs;ty=S.y+(oldY-S.y)*clock/stepMs;buddyX=oldX+(fromX-oldX)*clock/stepMs;buddyY=oldY+(fromY-oldY)*clock/stepMs;
 if(!clock){
 if(bellCoast())portWalk();if(keyCoast())keyStep();if(onMainland()){discoverTrail();visitDistrict();coastHourStep()}if(onSounding())driftWildling();travelBond();footstep();if(typeof frontierLife!=='undefined')frontierLife.advance(t);nearby();redrawCompass();pointGuide();save();
 if(firstShoreStep())return;
 if(trainerIntercept(t))return;
 if(wildMeadow.arrive())return;
 if(terrain(S.x,S.y)==='g'&&mount()!=='fly'&&!S.quiet&&!onArrival?.startsWith('roamer')&&!S.safe&&(Math.random()<(isPassage()?.093:.135)||!railMode()&&!S.flags.firstWild)){
 let first=!S.flags.firstWild;if(!railMode())S.flags.firstWild=true;
 const lesson=first&&!railMode()&&S.i===0&&!S.flags.taught;
 if(lesson)chapterState().continueTo=onArrival||null;
 encounter(null,lesson,lesson?null:wildMeadow.preview());return}
 if(!path.length)arrive()
 }}
 startFieldStep(t,carry);
 const settling=mode==='map'&&fieldStride.advance(t);
 // A phone that keeps up while walking also draws a resting island at the full
 // rate. After half a minute without a touch it eases off to save battery.
 const busy=mode==='map'&&(clock||fieldLens.moving()||keys.size||settling||fieldHands.aiming()||fieldHands.preview());if(busy)lively=t;
 if(mode==='map'&&(busy||t-frame>(t-lively<30000&&typeof folkArt!=='undefined'&&folkArt.steady?.()?12:32))){frame=t;renderMap(t)}
}
// Static decorations are generated in world space and never move during a
// board's lifetime. Index by depth once, then only test rows near the camera.
// Stable ordering within equal depths preserves all occlusion and hit priority.
let sceneryIndex;
function visibleScenery(source,view,u,ww,hh){
 if(sceneryIndex?.source!==source||sceneryIndex.size!==source.length)sceneryIndex={source,size:source.length,rows:source.slice().sort((a,b)=>a.y-b.y)};
 const {rows}=sceneryIndex;
 const low=view?view.top-.48:ty-hh/(2*u)-4-1e-8,high=view?view.bottom+6.2:ty+hh/(2*u)+4+1e-8;
 let a=0,b=rows.length;
 while(a<b){const mid=(a+b)>>>1;if(rows[mid].y<low)a=mid+1;else b=mid}
 const out=[];
 for(let j=a;j<rows.length&&rows[j].y<=high;j++){
  const p=rows[j];
  if(view?view.visible(p.y)&&Math.abs(p.x-tx)<ww/(view.scale(p.y)*2)+p.w+1:Math.abs(p.x-tx)*u<ww/2+u*3&&Math.abs(p.y-ty)*u<hh/2+u*4)out.push(p)
 }
 return out
}
// Share of the traveller's body hidden by a drawing in front of them.
function shade({s,x,y},px,py,w,h){
 const across=Math.min(x+s.w*.3,px+w*.36)-Math.max(x-s.w*.3,px-w*.36),down=Math.min(y,py-h*.06)-Math.max(y-s.h,py-h*.92);
 return across<=0||down<=0?0:across*down/(s.w*.6*s.h)
}
function renderMap(t){
 if(motionLow)t=0;
 fieldStride.frameCamera(t);fieldLens.frame(t);const ww=innerWidth,hh=innerHeight,u=unit;
 const view=coastlineCamera.view();touchpoints.begin();
 const X=view?.X||(x=>Math.round(ww*.5+(x-camX)*u)),Y=view?.Y||(y=>Math.round(hh*.5+(y-camY)*u));
 c.imageSmoothingEnabled=true;
 const landscape=onMainland()&&typeof landforms!=='undefined'?landforms:null;
 if(onMainland()||view){
  islandLandscape.draw(t,X,Y,u,ground,view);
  if(landscape)landscape.river(t,X,Y,u,view)
 }
 else{
  seaFloor(t,X,Y,u);
  c.drawImage(ground,X(-.5),Y(-.5),Math.ceil(u*W),Math.ceil(u*H))
 }
 const standoff=typeof trainerStandoff!=='undefined'&&trainerStandoff.active();
 const focus=standoff?null:walkingTarget();
 if(S.area==='vault')vaultFloor(t,X,Y,u,view);

 if(railMode()&&!motionLow)railWeather(t,X,Y,u);
 const trail=fieldHands.preview()||(!onArrival&&targetTile?path:null);
 if(trail?.length){
  c.save();
  if(view){c.beginPath();c.rect(0,view.edge,ww,hh);c.clip()}
  pathLight(t,X,Y,u,trail);c.restore()
 }
 if(focus&&active(focus)&&(!focus.legend||foundLair(focus.legend))&&Math.abs(focus.x-tx)*u<ww/2+u*2&&Math.abs(focus.y-ty)*u<hh/2+u*2)
  trailFocus(focus,t,X(focus.x,focus.y+.43),Y(focus.y+.43),view?view.scale(focus.y+.43):u);
 townAir.under(t,X,Y,u,view);
 fieldNature.begin(t,X,Y,u,view);
 harbourLife.begin();
 trailMotion.ground(t,X,Y,u,view);
 if(typeof frontierLife!=='undefined')frontierLife.weather(t,X,Y,u,view);
 if(typeof roadPatrol!=='undefined')roadPatrol.paint(t,X,Y,u,view);
 const palX=trailMotion.followerX();
 const acting=typeof fieldActing!=='undefined'?fieldActing.sample(t,palX,standoff):null;
 const drawables=[...visibleScenery(trees,view,u,ww,hh),...landmarks.filter(active).map(p=>standoff?trainerStandoff.pose(p,t):typeof frontierLife!=='undefined'?frontierLife.pose(p,t):p),...villages.walkers(t,palX),...(mount()?[]:[{x:palX,y:buddyY,mon:lead().id,buddy:true,w:1.32*partnerBuild(),h:1.29*partnerBuild()}]),{x:tx,y:ty,w:mount()?2.42:1.75,h:mount()?2.48:1.76,who:true,obj:dir,hero:true}];
 wildMeadow.populate(drawables,view,u,ww,hh);
 if(typeof livingWorld!=='undefined')drawables.push(...livingWorld.roamers(t));
 if(typeof rangerExpeditions!=='undefined')drawables.push(...rangerExpeditions.animals(t));
 if(view&&onMainland())drawables.push(...streetBanners());
 const tags=[],baseUnit=u;let traveller=null,covered=0;
 // Challenge actors stay readable when the large scenic overlays cross a
 // walkable lane. Their real ground positions and hit targets are unchanged.
 for(let p of (view?drawables.filter(p=>view.visible(p.y)):drawables).sort((a,b)=>Number(!!a.challenge)-Number(!!b.challenge)||a.y-b.y)){
 if(landscape&&p.y>=21&&p.y<=22&&landscape.onLip(p,S.i))continue;
 if(p.streamer){hangBunting(p,t,view);continue}
 if(p.wall){townscape.wall(p,X,Y,view,baseUnit);continue}
 const u=view?view.scale(p.y+.43):baseUnit;
 let x=X(p.x,p.y+.43),y=Y(p.y+.43),w=p.w*u,h=p.h*u,grass=p.obj===8&&!p.who;
 if(p.mon&&!p.buddy&&!p.nest){const k=wildSpan(p.mon,p.w)/p.w;w*=k;h*=k}
 if(x< -w||x>ww+w||y<0||y>hh+h+28)continue;
 if(view){
  if(y<view.edge+hh*.012)continue;
  // People belong to the walkable ground. None stand in the far haze.
  if(p.who&&!p.hero&&!p.challenge&&y<view.edge+hh*.085)continue;
  c.globalAlpha=lim((y-view.edge-hh*(p.who?.08:.012))/(hh*(p.who?.05:.084)),.01,1);
  if(!p.challenge&&!p.hero&&!p.buddy&&p.id&&p.y<ty-4&&y<view.edge+hh*.08)c.globalAlpha*=.66;
 }
 if(view&&p.y>ty&&(p.wayhouse||p.living!==undefined||p.rangerSite!==undefined||p.surveySite!==undefined||p.livingVendor)&&
  Math.abs(p.x-tx)<(p.w||2)*.5+.35&&p.y-ty<(p.h||2)+.3)c.globalAlpha*=.34;
 if(p.id==='camp'&&onMainland()&&firelight.draw(p,t,x,y,u,palX)){
  if(showTag(p)||p===focus)tags.push([firelight.tag(p),x,y-u*3.4-5]);
  continue
 }
 if(p.surveySite!==undefined){const h=frontierLife.drawSurvey(p,t,x,y,u);if(p===focus||Math.hypot(p.x-S.x,p.y-S.y)<4.6)tags.push([p,x,y-h-6]);continue}
 if(p.wayhouse){const h=frontierLife.drawLodge(p,t,x,y,u);if(h&&traveller)covered=Math.max(covered,shade(traveller,x,y,p.w*u,h));if(h&&(p===focus||Math.hypot(p.x-S.x,p.y-S.y)<4.6))tags.push([p,x,y-h-6]);continue}
 if(p.rangerAnimal){rangerExpeditions.drawAnimal(p,t,x,y,u);continue}
 if(p.rangerSite!==undefined){
  const h=rangerExpeditions.drawSite(p,t,x,y,u,view);
  if(p===focus||Math.hypot(p.x-S.x,p.y-S.y)<4.1)tags.push([p,x,y-h-5]);
  continue
 }
 if(p.livingVendor){livingWorld.drawVendor(p,t,x,y,u,view);continue}
 if(p.livingAnimal){livingWorld.drawAnimal(p,t,x,y,u);continue}
 if(p.living!==undefined){
  const h=livingWorld.drawSite(p,t,x,y,u,view);
  if(h&&(p===focus||Math.hypot(p.x-S.x,p.y-S.y)<4.1))tags.push([p,x,y-h-7]);
  continue
 }
 if(p.local){villages.draw(p,t,x,y,u,view);continue}
 if(p.peek){wildMeadow.draw(p,t,x,y,u);continue}
 if(p.nest||p.kite||p.legend||S.area==='vault'&&/^seal[0-3]$/.test(p.id))touchpoints.mark(p,x,y,w,h);
 if(p.nest){
  paintNest(p,t,x,y,u);
  if(showTag(p)||p===focus)tags.push([p,x,y-h-6]);continue
 }
 if(p.mon&&p.id&&(onMainland()||onVoltridgeRoute()||onSounding()||S.area==='vault')){
  wildPose(p,t,x,y,u);
  if(p.sight!==undefined&&!firstSteps()&&Math.hypot(S.x-p.x,S.y-p.y)<5.7)tags.push([{...p,label:sightName(p.sight)},x,y-h-10]);
  else if(p.label&&showTag(p))tags.push([p,x,y-h-6]);
  continue
 }
 if(S.area==='vault'&&/^seal[0-3]$/.test(p.id)){
  showSeal(p,t,x,y,u);if(showTag(p))tags.push([p,x,y-u*1.94-7]);continue
 }
 if(p.kite){drawKite(t,x,y,u);if(showTag(p))tags.push([p,x,y-h-10]);continue}
 if(p.legend){
 drawRelic(p,x,y,u,t);
 if(foundLair(p.legend))tags.push([p,x,y-1.35*u]);continue
 }
 const garden=landscape&&p.y===38.4&&landscape.garden(p,S.i);
 const illustration=islandArchitecture(p);
 const human=p.who&&!p.hero&&typeof wildfrontVisual!=='undefined';
 const facing=human?wildfrontVisual.facing(p,t):0;
 const character=human&&wildfrontVisual.fieldPose(p.obj,facing,p.pace||0,p.stride||0,p,t);
 const animatedHero=p.hero&&acting?.hero,animPal=p.buddy&&acting?.pal;
 let im=animatedHero||illustration||character||coastalSprite(p)||(p.landmark&&landmarkArt[S.i]?.naturalWidth?landmarkArt[S.i]:p.hero?walkFrame(t):p.boss?wildArt[p.boss]:p.mon?wildArt[p.mon]:(p.who?folk:objs)[p.obj]);if(!im?.naturalWidth)continue;
 if(character&&!illustration){w=1.75*u;h=1.76*u}
 if(p.who||p.buddy){
  c.save();c.translate(x,y-u*.075);c.scale(1,.25);
  poolLight(0,0,w*.49,'#17213e',.63);c.restore()
 }else if(!grass){c.fillStyle='#162d3e3e';c.beginPath();c.ellipse(x,y-u*.08,w*.39,u*.14,0,0,7);c.fill()}
 if(!vaultMode&&!railMode()){
  if(grass){w=u*1.27;h=u*.86}
  if(!p.id&&p.obj===14){w=1.15*u;h=2.15*u;x+=u*.21}
  if(p.hero||p.who||p.mon){
   const lift=view?(p.hero||character?1.27:p.buddy?1.21:1.13):1.09;w*=lift;h*=lift
  }
  if(p.id==='port'){w*=1.17;h*=1.17}
 }
 if(im.src?.includes('/folk/')){w*=1.22;h*=1.22}
 let scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);w=im.naturalWidth*scale;h=im.naturalHeight*scale;
 if(grass){
  x+=(rd(p.x,p.y)-.5)*u*.62+(motionLow?0:Math.sin(t*.003+p.x)*u*.023);y+=(rd(p.y,p.x)-.5)*u*.36;
  const scale=.7+rd(p.x+1,p.y)*.6;w*=1.16*scale;h*=1.35*scale
 }
 // The map plants trees on a grid. Vary size, side and footing so a grove
 // never reads as one drawing stacked in a column. Collision is unchanged.
 const grown=view&&!grass&&!p.id&&!p.who&&!p.mon&&!p.hero&&!p.buddy&&([4,5,6,7].includes(p.obj)||['tree','palm','bloom'].includes(p.dressing));
 if(grown){
  const r=rd(p.x*1.7+3,p.y*2.3+1),k=.78+r*.44;w*=k;h*=k;
  x+=(rd(p.y+9,p.x)-.5)*u*.86;y+=(rd(p.x+4,p.y+8)-.5)*u*.36
 }
 // Move the painted companion, its shadow and the tap target together.
 if(animPal?.nuzzle)x+=(animPal.flip?1:-1)*Math.max(w,h)*animPal.nuzzle;
 if(p.mon||p.boss){y-=p.buddy?(animPal?.lift??companionGait(t))*u:u*(.16+Math.sin(p.x+t*.004)*.086)}
 
 if(p.pad&&!motionLow)y-=u*(.18+Math.sin(t*.0028+p.pad)*.16);
 if(p.id==='port'&&!motionLow)y+=Math.sin(t*.002)*u*.06;
 if(view){
  if(!grass&&!p.pad&&p.id!=='port'&&!p.dressing&&(!p.hero||mount()!=='fly'))view.shadow(im,x,Y(p.y+.43),w,h,(p.hero||p.who||p.buddy)?.32:.19)
 }
 if((p.hero||p.buddy)&&!motionLow)silkTrail(t,x,y,u);
 if(p.hero&&mount()){rideWake(motionLow?0:t,x,y,u);if(mount()==='fly')y-=u*(.58+(motionLow?0:.09*Math.sin(t*.005)))}
 if(p.hero&&!motionLow)y-=(animatedHero?acting.lift:fieldStride.lift(t))*u;
 c.save();
 if(grass||p.hero&&!animatedHero||p.buddy&&!animPal)trailMotion.pose(p,t,x,y,u);
 if(p.who&&p.id&&(!human||p.id==='villager'&&S.i===6))harbourLife.greet(p,t,x,y);
 if(typeof wildfrontVisual!=='undefined')wildfrontVisual.actor(p,t,x,y,w,h,u,facing);
 const mirrored=(p.dressing==='terrace'&&p.x>south())||(p.hero&&(animatedHero?acting.flip:dir===3&&im!==folk[dir]))||(character&&facing===3)||p.mon&&(p.buddy?(animPal?.flip??tx>=p.x):p.x<16)||grown&&rd(p.x+31,p.y+17)>.5;
 if(townAir.rooted(p))townAir.sway(p,t,y);
 let peek=0;
 if(mirrored){c.translate(x*2,0);c.scale(-1,1)}
 if(grass&&!illustration){
  const hue=[0,17,-48,16,-16,77,128,-22][S.i];
  if(hue)c.filter='hue-rotate('+hue+'deg) saturate('+(S.i===5?.68:1.1)+') brightness('+(S.i===5?1.55:1.04)+')'
 }
 if(p.buddy&&lead().glow)c.filter='hue-rotate(105deg)';
 if(!garden&&!illustration&&!p.id&&!p.who&&!grass&&!p.mon&&S.i===5)c.filter='saturate(.4) brightness(1.2)';if(!garden&&!illustration&&!p.id&&!p.who&&!p.mon&&S.i===6)c.filter='hue-rotate(155deg) brightness(.81)';
 if(view){
  const bx=X(palX,buddyY+.43);
  if(!p.challenge&&!p.hero&&!p.buddy&&!grass&&p.y>ty&&y-h<Y(ty)+u*.28&&
   (Math.abs(x-X(tx,ty+.43))<w*.43+baseUnit*.39||!mount()&&Math.abs(x-bx)<w*.42+baseUnit*.28)){
   const veil=lim(.17+.72*((Y(ty)+u*.28-y+h)/u<.32?1-(Y(ty)+u*.28-y+h)/u/.32:0),.17,1);
   if(typeof folkArt!=='undefined'&&!p.id&&!p.who&&!p.mon)peek=1-veil;else c.globalAlpha*=veil
  }
 }else if(!p.challenge&&!p.mon&&p.y>ty&&Math.abs(p.x-tx)<p.w*.5&&p.y-ty<p.h+.25&&!grass)c.globalAlpha=.25;
 if(!p.id&&!p.mon&&!p.who)harbourLife.foreground(x,y,w,h);
 if(p.id||p.buddy||p.hero)touchpoints.mark(p,x,y,w,h,p.mon||p.buddy?null:im,mirrored);
 const drawn=p.buddy?(animPal?fieldActing.paint(animPal,p.mon,t,x,y,w,h):paintPartner(p.mon,t,x,y,w,h)):(p.mon||p.boss)&&fieldCel(p.mon||p.boss,t,x,y,w,h);
 if(garden)landscape.terrace(c,t,x,y,u,S.i);
 else if(!drawn&&character&&im===character&&typeof creatureMotion!=='undefined'){const s=typeof lumen!=='undefined'?lumen.dress(im,w,h):{im,w,h,pad:0};creatureMotion.person(c,s.im,x,y+s.pad,s.w,s.h,t,p.obj,p.pace||0,p.stride||0)}
 else if(!drawn){
  const s=(p.hero||p.who)&&typeof lumen!=='undefined'?lumen.dress(im,w,h,p.hero):{im,w,h,pad:0};
  if(p.hero)traveller={s,x,y,mirrored};
  const lens=peek>.04&&folkArt.peek(s.im,x,y,s.w,s.h,peek,X(tx,ty+.43),Y(ty)-u*.2,u,mirrored);
  if(!lens)c.drawImage(s.im,Math.floor(x-s.w/2),Math.floor(y+s.pad-s.h),Math.ceil(s.w),Math.ceil(s.h))
 }
 c.restore();
 if(traveller&&!p.hero&&!p.buddy&&!grass&&!p.who&&!p.mon)covered=Math.max(covered,shade(traveller,x,y,w,h));
 if(!p.id&&!p.who&&!p.mon)fieldNature.plant(p,t,x,y,w,h,u);
 if(onMainland()&&S.i&&(p.kilnLift||p.id==='heal'||p.id==='shop'))harbourSign(p,x,y,u,t);
 if(p.id==='villager'&&onMainland())harbourLife.resident(p,t,x,y,u,palX);
 if(p.roadWatch&&typeof roadPatrol!=='undefined')roadPatrol.marker(p,x,y-h-4,u);
 if(p.buddy)trailTell(x,y-h,u);
 if(p.hero||p.buddy)trailMotion.blades(p,t,x,y,u);
 if(p.label&&(p===focus||!p.roadWatch&&showTag(p))){
  const tag=p.id==='villager'?harbourLife.tag(p,focus):p;
  tags.push([tag,x,p.roadWatch?y+u*.36:p.id==='watch'?y+u*.97:y-h-6-(p.id==='villager'&&p.shift===2?.46*u:0)])
 }
 }
 c.globalAlpha=1;
 // Never lose the traveller behind a roof. Show a clear figure through it.
 if(traveller&&covered>.34){
  const {s,x,y,mirrored}=traveller;
  c.save();c.globalAlpha=Math.min(.78,covered);if(mirrored){c.translate(x*2,0);c.scale(-1,1)}
  c.drawImage(s.im,x-s.w/2,y+s.pad-s.h,s.w,s.h);c.restore()
 }
 fieldNature.finish(t,X,Y,u,view,palX);
 if(typeof lumen!=='undefined')lumen.soften(!!view);
 if(onMainland()&&!darkVoltridge())districtLife(t,X,Y,u);fieldLife(t,X,Y,u);witnessTrail(t,X,Y,u);regionalLight(motionLow?0:t,X,Y,u);hitSigns=[];if(bellCoast()){threadOnRoof(t,X,Y,u);havenSky(t,X,Y,u)}if(keyCoast())coralSky(t,X,Y,u);if(cinderCoast())emberSky(t,X,Y,u);if(atFern())fernLight(t,X,Y,u);voltLight(t,X,Y,u);
 if(S.area==='vault'||onMainland())eveningMist(t,X,Y,u);
 if((S.area==='vault'||onSounding()&&view&&(S.soundings.floor||notebook().sky))&&typeof lumen!=='undefined')lumen.cave(t,X,Y,u,view);
 if(onMainland()&&!bellCoast())coastAtmosphere(t,X,Y,u);
 if(typeof lumen!=='undefined')lumen.soften(false);
 townAir.over(t,X,Y,u,view);
 if(typeof wildfrontVisual!=='undefined')wildfrontVisual.atmosphere(t,view);
 const showingRoute=targetTile||fieldHands.preview()||fieldHands.aiming()||wayfinder.draw(t,X,Y,u,view,focus);
 drawFieldLabels(tags,focus,t,u);
 harbourLife.badge(t,focus);
 if(!showingRoute&&!standoff)coastBearing(focus,X,Y,u);
 if(!onMainland()&&!vaultMode&&!motionLow&&[2,4,5,6,7].includes(S.i))for(let l=0;l<70;l++){
 c.fillStyle=['','','#ffc477b0','','#b5d2f055','#ffffffbc','#c6b6ff90','#ffe7a0ba'][S.i];
 c.fillRect((rd(l,24)*ww+t*.015)%ww,(rd(l,11)*hh+t*(S.i===4?.43:.037))%hh,3,S.i===4?13:3)}
 fieldHands.lens(t,X,Y,u,view);
 if(standoff)trainerStandoff.frame(t,view);
}

function healAll(){
 for(let m of party()){m.hp=maxhp(m);m.used={}}
 save();hud()
}
function travel(i){
 if(i>S.crests||i<0||i>7)return;
 delete S.platform;S.i=i;S.area='coast';S.x=south();S.y=42;S.safe=3;guiding=false;save();flash();showMap();fieldCue('water');toast(i===3&&!S.fern?.linn?'Fernwild • Tap Grove to find Linn':i===2&&!S.cinder?.jun?'Cinder Cay • Tap Express to meet Jun':i===1&&!S.coral?.permit?'Coral Key • Tap Dive to meet Tavi':'Welcome to '+locationData().n+'!');
}
function interact(id){
 let a=locationData(),i=S.i,won=S.flags[id+i];
 if(busy||mode!=='map'||threshold.running&&!threshold.opening)return;
 if(threshold.asks(id))return threshold.door(id,()=>interact(id));
 path=[];keys.clear();onArrival=null;targetTile=null;
 if(onMainland()&&thingsMap.get(id)?.surveySite!==undefined)return frontierLife.inspect(thingsMap.get(id).surveySite);
 if(onMainland()&&thingsMap.get(id)?.wayhouse)return enclaves.enter(2);
 if(onMainland()&&thingsMap.get(id)?.rangerSite!==undefined)return rangerExpeditions.inspect(thingsMap.get(id).rangerSite);
 if(onMainland()&&thingsMap.get(id)?.living!==undefined)return livingWorld.observe(thingsMap.get(id).living);
 if(vaultMode&&atFamilyStop(id))return familyProblem();
 if(onMainland()&&id==='pierGuest')return talkAtPier();
 if(onMainland()&&id==='weatherSong')return visitNest();
 if(bellCoast()&&thingsMap.get(id)?.sight!==undefined)return visitSight(thingsMap.get(id).sight);
 if(onSounding())return soundAction(id);
 if(onVoltridgeRoute())return voltAction(id);
 if(id==='voltWitness'&&S.i===5&&voltComplete())return voltWitness();
 if(id.startsWith('roamer')){
 let p=thingsMap.get(id);
 if(active(p)){if(S.scent?.spot===id&&S.scent.i===i)delete S.scent;S.flags[id+i]=S.steps+28;if(typeof stalk!=='undefined')stalk.note(p);encounter(p.mon)}
 return
 }
 if(isPassage())return passageAction(id);
 if(id==='windgate')return startPassage();
 if(id.startsWith('coach'))return trainerApproach(Number(id.slice(5)));
 if(railMode())return railAction(id);
 if(bellCoast()&&havenAction(id))return;
 if(keyCoast()&&keyAction(id))return;
 if(cinderCoast()&&thingsMap.get(id)?.kilnLift)return openHoist(id);
 if(cinderCoast()&&coalAction(id))return;
 if(atFern()&&fernAction(id))return;
 if(frontierAction(id))return;
 if(id==='skiff')return coveIntro();
 if(id==='watch')return visitWatch();
 if(id==='diadem')return visitCrown();
 if(id==='shrine')return visitLair();
 if(storyAction(id))return;
 switch(id){
 case 'shop':shopUI();break;
 case 'heal':healAll();fieldCue('water');msg('Rest house','<h3>Fully rested</h3><div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your party recovered all HP and move uses.</p>');break;
 case 'extra':{
 let text=won?'Caught a big one yesterday. Think you can still beat me?':'The best fishing is just before sunrise. Until then, how about a match? I’ll put a Prism crystal on the line.';
 if(localLegend(i))finnTale(i,text);else talk('Fisher Finn',7,text,'Battle • Lv. '+a.l,()=>startBattle(id,a.extra,a.l,'Fisher Finn'),closeUI);break}
 case 'chest':case 'relic':
 if(won)return;
 S.flags[id+i]=1;if(id==='chest'){S.items.chime+=4;S.items.brew+=2}else{S.items.prism+=3;S.items.seed+=2}
 S.coins+=60;decorateMap();save();nearby();renderMap(performance.now());fieldCue('water');
 msg('Hidden treasure','<img src="obj/11.webp" width="94" alt=""><p>You found 60 coins, '+(id==='chest'?'4 Trail crystals and 2 moon nectars.':'3 Prism crystals and 2 wake seeds.')+'</p>');break;
 case 'home':{
 let q=a.w[1];
 if(!won&&S.caught.includes(q)){S.flags[id+i]=1;S.items.prism+=4;S.coins+=110;save();talk('Field researcher',5,'That’s it! Your notes on '+names[q]+' complete my field study. Take these 4 Prism crystals and 110 coins.','Thanks');break}
 talk('Field researcher',5,won?'My field notes are complete. Check the route carved into the Echo stone. It leads to a rare wildling.':'I’m studying '+names[q]+'. Catch one in the grass and come back for a reward. I just need to see your field guide.','Got it');break}
 case 'stone':puzzle('echo');break;
 case 'port':mapUI(true);break;
 case 'light':
 if(i===7)visitLantern();
 else talk('Beacon keeper',5,'At Sunspire, the guardian in the Prism vault opens the way to the Crest League. Its four keys will get you into Vale’s hall.','Got it');
 break
 }
}
// Each hall's chart is a continuous trail from the west arrow to the crest.
// The legacy "tune" flag still marks a hall that has already been opened.
const hallRoutes=[
 [0,3,4,1,2,5], [3,0,1,4,5,2],
 [0,1,2,5,4,3,6,7,8], [6,7,8,5,4,3,0,1,2],
 [0,3,6,7,4,1,2,5,8], [6,3,0,1,4,7,8,5,2],
 [0,1,4,3,6,7,8,5,2], [6,7,4,3,0,1,2,5,8]
];
let routeChart=null;
function puzzle(kind){
 const i=S.i,echo=kind==='echo';
 if(!onMainland()||B||mode!=='map')return;
 if(!echo&&(has('tune')||S.crests<=i&&(!has('deep')||i===7&&S.choir<4)))return;
 const route=hallRoutes[echo?(i+1)%2:i],tiles=[];
 route.forEach((n,j)=>{
  // Endpoints run clockwise from the east. A straight section repeats after two turns.
  const a=j?[1,3,-1,-3].indexOf(route[j-1]-n):2;
  const b=j+1<route.length?[1,3,-1,-3].indexOf(route[j+1]-n):0;
  const straight=Math.abs(a-b)===2;
  const turns=j===1||j>1&&(j+i)%3===0?-1:j>1&&!echo&&i>3&&j%3===1?-2:0;
  tiles[n]={a,b,straight,turns}
 });
 routeChart={route,tiles,i,echo,owner:S};
 const squares=tiles.map(({a,b,straight},n)=>{
  const angle=straight?a:(a+1)%4===b?a:b;
  const d=straight?'M0 24H48':'M48 24Q24 24 24 48';
  return '<button id="chartTile'+n+'" onclick="turnChart('+n+')" style="--base:'+angle*90+'deg"><svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+d+'"/><path d="'+d+'" class="chartTrack"/></svg></button>'
 }).join('');
 const title=echo?'Echo stone':locationData().crest+' Hall';
 modal(title,`<div class="stack center" id="routeChart">
  <p>Tap a tile to turn it. Join every section from the arrow to the ${echo?'paw print to find a rare wildling':'crest to open the hall'}.</p>
  <div class="chartField" style="--land:url(${bgLocal()})">
   <div class="chartGrid"><i style="top:${(route[0]+1.5)*100/route.length}%">${ico('arrow')}</i>
   ${squares}<i style="bottom:${(route.length-route.at(-1)+.5)*100/route.length}%">${ico(echo?'team':'crest')}</i></div>
  </div>
  <small id="chartProgress" role="status"></small>
  ${btn('Hint','chartHint()','small')}
 </div>`,()=>{routeChart=null;closeUI()});
 showChart()
}
function currentChart(){
 return routeChart&&routeChart.owner===S&&routeChart.i===S.i&&mode==='map'&&!B&&onMainland()&&over.innerHTML.includes('id="routeChart"')
}
function chartTurns(n){
 const {straight,turns}=routeChart.tiles[n],period=straight?2:4;
 return (period-turns%period)%period
}
function showChart(hint=-1){
 const {tiles,route}=routeChart;
 const links=tiles.map(({a,b,turns})=>[(a+turns+4)%4,(b+turns+4)%4]);
 const lit=new Set();
 let n=route[0],entry=2,reached=false;
 // Only a physically connected path lights up. Never wrap through a row edge.
 while(links[n]?.includes(entry)&&!lit.has(n)){
  lit.add(n);
  const exit=links[n].find(k=>k!==entry);
  if(exit===0&&n===route.at(-1)){reached=true;break}
  if(exit===0&&n%3===2||exit===2&&n%3===0)break;
  n+=[1,3,-1,-3][exit];entry=(exit+2)%4
 }
 tiles.forEach(({turns},k)=>{
  const el=$('chartTile'+k);
  el.style.setProperty('--turn',turns*90+'deg');
  el.classList.toggle('lit',lit.has(k));el.classList.toggle('chartHint',k===hint);
  el.setAttribute('aria-label','Row '+(1+Math.floor(k/3))+', column '+(1+k%3)+', '+links[k].map(x=>['right','down','left','up'][x]).join(' and ')+(lit.has(k)?', connected':'')+'. Rotate clockwise.')
 });
 const progress=lit.size<tiles.length?lit.size+' of '+tiles.length+' sections connected':'Turn the last tile toward the exit.';
 $('chartProgress').textContent=hint<0?progress:'Row '+(1+Math.floor(hint/3))+', column '+(1+hint%3)+' • Turn '+chartTurns(hint)+'×';
 return reached&&lit.size===tiles.length
}
function chartHint(){
 if(!currentChart())return;
 showChart(routeChart.route.find(n=>chartTurns(n)))
}
function turnChart(n){
 if(!currentChart()||!Number.isInteger(n)||!routeChart.tiles[n])return;
 const {echo,tiles}=routeChart;
 tiles[n].turns++;
 if(!showChart())return;
 routeChart=null;closeUI();flash();
 if(echo)return encounter(locationData().rare);
 flag('tune');save();interact('gym')
}

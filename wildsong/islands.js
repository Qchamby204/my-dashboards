'use strict';
const canvas=$('world'),c=canvas.getContext('2d'),keys=new Set(),dirs=[[0,1],[-1,0],[0,-1],[1,0]];
const objs=[],folk=[],wildArt=[];
let buddyX=0,buddyY=0,fromX=0,fromY=0;
let map,ground,water,thingsMap,trees,landmarks,path=[],onArrival=null,tx=0,ty=0,camX,camY,unit,clock=0,dir=0,oldX,oldY,dpr,frame=0,prev,keysUntil=0,near=null,targetTile=null;
let W=67,H=53;const R=32,rd=(x,y)=>(Math.sin(x*45.37+y*21.85)*23245%1+1)%1;
const artLoad=src=>{const im=new Image;im.src=src;return im};
// Wait until the player sees a character, landmark or train before fetching its sprite.
function deferArt(list,index,url){
 if(list===folk&&index>=4&&index<=83)url=travellerSrc(index);
 let cached;
 Object.defineProperty(list,index,{get(){return cached??=artLoad(url)}})
}
function initWorld(){
 loadHaven();loadCoralArt();loadCinderArt();loadFern();loadFrontier();prepareCoastArt();islandLandscape.prepare(0);loadHarbourArt();prepareWalk();loadRides();
 const objects=['rest','shop','hall','lodge','tree','pine','bloom','palm','meadow','flowers',null,'chest','ship',null,'lamp','beacon'];
 for(let i=0;i<16;i++){
  objs[i]=townArt[objects[i]]||artLoad('obj/'+i+'.webp');
  deferArt(folk,i,'p/'+i+'.webp');
  deferArt(objs,i+16,'scenery/'+(i+1)+'.webp');deferArt(folk,i+16,'cast/'+(i+1)+'.webp');
  deferArt(objs,i+32,'rail/'+(i+1)+'.webp');deferArt(folk,i+32,'people/'+(i+1)+'.webp')
 }
 for(let i=1;i<=speciesTotal;i++)deferArt(wildArt,i,wildlingThumb(i))
 window.addEventListener('resize',()=>{sizeMap();if(reel)positionCast(reel)});bindStick();
 document.addEventListener('keydown',onKey);document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{keys.clear();if(document.hidden&&!busy&&(mode==='map'||mode==='battle'))save()});
 requestAnimationFrame(draw)
}
function sizeMap(){
 dpr=Math.min(devicePixelRatio,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;
 unit=onMainland()&&!wideView?coastlineCamera.measure(innerWidth,innerHeight):Math.min(Math.max(innerWidth/21.5,innerHeight/17.2),innerWidth/12.8,innerHeight/9.6,96)*(wideView?.7:1);
 c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=true
}
function terrain(x,y){return map[y]?.[x]||'~'}
function setCell(x,y,v){if(map[y]&&x>=0&&x<W)map[y][x]=v}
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
 if(bellCoast()&&S.haven?.explore&&Math.hypot(p.x-S.x,p.y-S.y)>=4)return portGo(id);
 if(p.special&&mount()!=='fly'&&mount()!==p.special)return rideTo(id);
 let r=bestTrail(p);if(!r){toast(!railMode()&&!bridgeOpen()&&!vaultMode?'The crossing is closed. Check your journal.':'Find a path around the water.');return}
 if(!direct&&firstWalk()&&id===taskId()&&r.length>4)return pointToGoal();
 path=r;onArrival=id;targetTile=null;routeFeedback();if(!path.length)arrive()
}
function arrive(){let id=onArrival;onArrival=null;targetTile=null;routeFeedback();if(id)interact(id)}
function mapTap(e){
 if(mode!=='map'||busy||over.innerHTML)return;
 let x=(e.clientX-innerWidth/2)/unit+camX,y=(e.clientY-innerHeight/2)/unit+camY;
 const view=coastlineCamera.active;
 if(view)[x,y]=view.inverse(e.clientX,e.clientY);
 const hit=view?.tap(e.clientX,e.clientY);
 const p=findTap(e,x,y,view,hit);
 const buddy=!mount()&&!clock&&(hit?.buddy||Math.abs(x-buddyX)<Math.max(.62,19/unit)&&Math.abs(y-(buddyY-.24))<Math.max(.66,20/unit));
 if(wayfinder.tap(e,p||buddy))return;
 if(p){go(p.id,true);return}
 if(buddy)return checkIn();
 if(view&&e.clientY<view.edge)return;
 if(wildMeadow.tap(e))return;
 onArrival=null;routeFeedback();
 let u=Math.round(x),v=Math.round(y),r=route(S.x,S.y,u,v);if(!r)r=route(S.x,S.y,u,v,true);
 path=r||[];targetTile=path.length?[u,v]:null;
 if(!path.length&&near&&Math.abs(S.x-u)+Math.abs(S.y-v)<=1)near.peek?wildMeadow.meet():go(near.id)
}
function active(p){if(onSounding()||onVoltridgeRoute())return true;if(p.sight!==undefined)return ferryOpen(p.sight);if(p.kite)return !has('paperKite');if(p.cache!==undefined)return !has('satchel'+p.cache+'-');if(p.print!==undefined)return p.print===trackStage();if(p.legend)return legendVisible(p);return (!p.mon||!(S.flags[p.id+S.i]>S.steps))&&!(['chest','relic'].includes(p.id)&&S.flags[p.id+S.i])}
function showMap(){
 stopStick();
 playMode('map');generate();decorateMap();noticeNest();sizeMap();tx=oldX=S.x;ty=oldY=S.y;buddyX=fromX=S.x-1.26;buddyY=fromY=S.y;camX=S.x;camY=S.y;dir=0;clock=0;onArrival=null;targetTile=null;toolsUI();hud();renderMap(performance.now())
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
 if(p===near)return;near=p;
 if($('prompt'))$('prompt').innerHTML=p?btn(p.nest?'Song nest':p.sight!==undefined?sightName(p.sight):p.mon&&!onVoltridgeRoute()&&!onSounding()?'Meet '+names[p.mon]:p.legend&&!foundLair(p.legend)?'Investigate':p.label||'Open chest',p.peek?"wildMeadow.meet()":"go('"+p.id+"')",'primary'):''
}
function onKey(e){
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
 if(k==='escape'){if(over.innerHTML)back();else if(mode==='map'||mode==='title')menu();else if(mode==='choose')titleScreen();return}
 if(busy)return;
 if(k==='enter'&&over.innerHTML&&over.querySelector('.primary:only-child')&&!e.repeat&&e.target===document.body){over.querySelector('.primary:only-child').click();return}
 if(over.innerHTML)return;
 if(e.target.matches('button')&&(k===' '||k==='enter'))return;
 if(mode==='map'){
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){keys.add(k);path=[];onArrival=null;targetTile=null;routeFeedback();e.preventDefault()}
 else if(!e.repeat){if(k===' '||k==='e'||k==='enter'){e.preventDefault();if(near?.peek)wildMeadow.meet();else if(near)go(near.id);else if(terrain(S.x,S.y)==='g')encounter();else toast('Walk up to a person, door or chest.')}
 else if(k==='v')mountPanel();else if(k==='z')changeLens();else if(k==='r'&&!vaultMode&&!onVoltridgeRoute())starMap();else if(k==='j')journal();else if(k==='m')mapUI();else if(k==='b')bagUI();else if(k==='p')teamUI();else if(k==='g')guideUI()}
 }else if(mode==='title'&&k==='enter'&&!e.repeat){e.preventDefault();titleAction()}
 else if(mode==='battle'&&+k>=1&&+k<=4){document.querySelectorAll('.moveBtn')[+k-1]?.click()}
}
function walk(d){
 let x=S.x+dirs[d][0],y=S.y+dirs[d][1];dir=d;
 if(!passable(x,y)){
 let p=landmarks.find(p=>Math.abs(x-p.x)<=p.radius&&y===p.y&&active(p));
 if(p&&performance.now()>keysUntil){keysUntil=performance.now()+430;interact(p.id)}return
 }
 fromX=buddyX;fromY=buddyY;oldX=S.x;oldY=S.y;S.x=x;S.y=y;stepMs=motionLow?116:mount()==='fly'?61:mount()==='run'?68:mount()==='swim'?85:path.length>3?98:134;clock=stepMs;S.steps++;S.safe=Math.max(0,S.safe-1);if(S.quiet>0&&!--S.quiet)toast('The quiet bell faded.');
}
function draw(t){
 requestAnimationFrame(draw);
 const dt=Math.min(stepMs,t-(prev||t));prev=t;
 if(mode!=='map'||over.firstElementChild)return;
 if(clock){
 clock=Math.max(0,clock-dt);tx=S.x+(oldX-S.x)*clock/stepMs;ty=S.y+(oldY-S.y)*clock/stepMs;buddyX=oldX+(fromX-oldX)*clock/stepMs;buddyY=oldY+(fromY-oldY)*clock/stepMs;
 if(!clock){
 if(bellCoast())portWalk();if(keyCoast())keyStep();if(cinderCoast())coalStep();if(onMainland()){discoverTrail();visitDistrict();coastHourStep()}if(onSounding())driftWildling();travelBond();footstep();nearby();redrawCompass();pointGuide();save();
 if(firstShoreStep())return;
 if(trainerIntercept())return;
 if(wildMeadow.arrive())return;
 if(terrain(S.x,S.y)==='g'&&mount()!=='fly'&&!S.quiet&&!onArrival?.startsWith('roamer')&&!S.safe&&(Math.random()<(isPassage()?.093:.135)||!railMode()&&!S.flags.firstWild)){
 let first=!S.flags.firstWild;if(!railMode())S.flags.firstWild=true;
 const lesson=first&&!railMode()&&S.i===0&&!S.flags.taught;
 if(lesson)chapterState().continueTo=onArrival||null;
 encounter(null,lesson,lesson?null:wildMeadow.preview());return}
 if(!path.length)arrive()
 }}
 if(!clock&&!busy&&mode==='map'&&!over.innerHTML){
 let d=stickDirection>=0?stickDirection:[['s','arrowdown'],['a','arrowleft'],['w','arrowup'],['d','arrowright']].findIndex(z=>z.some(k=>keys.has(k)));
 if(d<0&&path.length)d=path.shift();if(d>=0)walk(d)
 }
 if(mode==='map'&&(t-frame>35||clock||keys.size)){frame=t;renderMap(t)}
}
function renderMap(t){
 if(motionLow)t=0;
 camX=tx;camY=ty;const ww=innerWidth,hh=innerHeight,u=unit;
 const view=coastlineCamera.view();
 const X=view?.X||(x=>Math.round(ww*.5+(x-camX)*u)),Y=view?.Y||(y=>Math.round(hh*.5+(y-camY)*u));
 c.imageSmoothingEnabled=true;
 if(onMainland())islandLandscape.draw(t,X,Y,u,ground,view);
 else{
  seaFloor(t,X,Y,u);
  c.drawImage(ground,X(-.5),Y(-.5),Math.ceil(u*W),Math.ceil(u*H))
 }
 const focus=walkingTarget();
 if(S.area==='vault')vaultFloor(t,X,Y,u);
 if(targetTile&&(!view||view.visible(targetTile[1]))){c.beginPath();c.strokeStyle='#fffcc9';c.lineWidth=3;c.ellipse(X(...targetTile),Y(targetTile[1]),u*.32,u*.19,0,0,7);c.stroke()}
 if(railMode()&&!motionLow)railWeather(t,X,Y,u);
 if(!onArrival&&path.length&&targetTile){
  c.save();
  if(view){c.beginPath();c.rect(0,view.edge,ww,hh);c.clip()}
  pathLight(t,X,Y,u,path);c.restore()
 }
 if(focus&&active(focus)&&(!focus.legend||foundLair(focus.legend))&&Math.abs(focus.x-tx)*u<ww/2+u*2&&Math.abs(focus.y-ty)*u<hh/2+u*2)
  trailFocus(focus,t,X(focus.x,focus.y+.43),Y(focus.y+.43),view?view.scale(focus.y+.43):u);
 const drawables=[...trees.filter(p=>view?view.visible(p.y)&&Math.abs(p.x-tx)<ww/(view.scale(p.y)*2)+p.w+1:Math.abs(p.x-tx)*u<ww/2+u*3&&Math.abs(p.y-ty)*u<hh/2+u*4),...landmarks.filter(active),...(bellCoast()?portWalkers(t):keyCoast()?reefWalkers(t):cinderCoast()?cinderWalkers(t):atFern()?fernFolk(t):[]),...(mount()?[]:[{x:buddyX,y:buddyY,mon:lead().id,buddy:true,w:1.32,h:1.29}]),{x:tx,y:ty,w:mount()?2.42:1.75,h:mount()?2.48:1.76,who:true,obj:dir,hero:true}];
 wildMeadow.populate(drawables,view,u,ww,hh);
 if(view)drawables.push(...streetBanners());
 const tags=[],baseUnit=u;
 for(let p of drawables.sort((a,b)=>a.y-b.y)){
 if(view&&!view.visible(p.y))continue;
 if(p.streamer){hangBunting(p,t,view);continue}
 const u=view?view.scale(p.y+.43):baseUnit;
 let x=X(p.x,p.y+.43),y=Y(p.y+.43),w=p.w*u,h=p.h*u,grass=p.obj===8&&!p.who;
 if(x< -w||x>ww+w||y<0||y>hh+h+28)continue;
 if(view){
  if(y<view.edge+hh*.03)continue;
  c.globalAlpha=lim((y-view.edge-hh*.035)/(hh*.107),.01,1);
  if(!p.hero&&!p.buddy&&p.id&&p.y<ty-4&&y<view.edge+hh*.08)c.globalAlpha*=.66;
 }
 if(p.peek){wildMeadow.draw(p,t,x,y,u);continue}
 if(p.nest||p.kite||p.legend||p.mon&&p.id)view?.mark(p,x,y,w,h);
 if(p.nest){
  paintNest(p,t,x,y,u);
  if(showTag(p)||p===focus)tags.push([p,x,y-h-6]);continue
 }
 if(p.mon&&p.id&&(onMainland()||onVoltridgeRoute()||onSounding()||S.area==='vault')){
  wildPose(p,t,x,y,u);
  if(p.sight!==undefined&&Math.hypot(S.x-p.x,S.y-p.y)<5.7)tags.push([{...p,label:sightName(p.sight)},x,y-h-10]);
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
 const illustration=islandArchitecture(p);
 let im=illustration||coastalSprite(p)||(p.landmark&&landmarkArt[S.i]?.naturalWidth?landmarkArt[S.i]:p.hero?walkFrame(t):p.boss?wildArt[p.boss]:p.mon?wildArt[p.mon]:(p.who?folk:objs)[p.obj]);if(!im?.naturalWidth)continue;
 if(p.who||p.buddy){
  c.save();c.translate(x,y-u*.075);c.scale(1,.25);
  poolLight(0,0,w*.49,'#17213e',.63);c.restore()
 }else if(!grass){c.fillStyle='#162d3e3e';c.beginPath();c.ellipse(x,y-u*.08,w*.39,u*.14,0,0,7);c.fill()}
 if(!vaultMode&&!railMode()){
  if(grass){w=u*1.27;h=u*.86}
  if(!p.id&&p.obj===14){w=1.15*u;h=2.15*u;x+=u*.21}
  if(p.hero||p.who||p.mon){
   const lift=view?(p.hero?1.17:p.buddy?1.21:1.05):1.09;w*=lift;h*=lift
  }
  if(p.id==='port'){w*=1.17;h*=1.17}
 }
 let scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);w=im.naturalWidth*scale;h=im.naturalHeight*scale;
 if(grass){
  x+=(rd(p.x,p.y)-.5)*u*.22+(motionLow?0:Math.sin(t*.003+p.x)*u*.023);y-=.11*u*rd(p.y,p.x);
  const scale=.82+rd(p.x+1,p.y)*.35;w*=1.16*scale;h*=1.35*scale
 }
 if(p.mon||p.boss){y-=p.buddy?companionGait(t)*u:u*(.16+Math.sin(p.x+t*.004)*.086)}
 
 if(p.pad&&!motionLow)y-=u*(.18+Math.sin(t*.0028+p.pad)*.16);
 if(p.id==='port'&&!motionLow)y+=Math.sin(t*.002)*u*.06;
 if(view){
  view.mark(p,x,y,w,h);
  if(!grass&&!p.pad&&p.id!=='port'&&!p.dressing&&(!p.hero||mount()!=='fly'))view.shadow(im,x,Y(p.y+.43),w,h,(p.hero||p.who||p.buddy)?.32:.19)
 }
 if((p.hero||p.buddy)&&!motionLow)silkTrail(t,x,y,u);
 if(p.hero&&mount()){rideWake(motionLow?0:t,x,y,u);if(mount()==='fly')y-=u*(.58+(motionLow?0:.09*Math.sin(t*.005)))}
 if(p.hero&&!motionLow)y-=clock?Math.sin(Math.PI*clock/stepMs)*u*.073:Math.sin(t*.004)*u*.018
 c.save();
 if((p.dressing==='terrace'&&p.x>south())||(p.hero&&dir===3&&im!==folk[dir])||p.mon&&(p.buddy?tx>=p.x:p.x<16)){c.translate(x*2,0);c.scale(-1,1)}
 if(grass&&!illustration){
  const hue=[0,17,-48,16,-16,77,128,-22][S.i];
  if(hue)c.filter='hue-rotate('+hue+'deg) saturate('+(S.i===5?.68:1.1)+') brightness('+(S.i===5?1.55:1.04)+')'
 }
 if(p.buddy&&lead().glow)c.filter='hue-rotate(105deg)';
 if(!illustration&&!p.id&&!p.who&&!grass&&!p.mon&&S.i===5)c.filter='saturate(.4) brightness(1.2)';if(!illustration&&!p.id&&!p.who&&!p.mon&&S.i===6)c.filter='hue-rotate(155deg) brightness(.81)';
 if(view){
  const bx=X(buddyX,buddyY+.43);
  if(!p.hero&&!p.buddy&&!grass&&p.y>ty&&y-h<view.centre+u*.28&&
   (Math.abs(x-ww*.5)<w*.43+baseUnit*.39||!mount()&&Math.abs(x-bx)<w*.42+baseUnit*.28)){
   c.globalAlpha*=lim(.17+.72*((view.centre+u*.28-y+h)/u<.32?1-(view.centre+u*.28-y+h)/u/.32:0),.17,1)
  }
 }else if(!p.mon&&p.y>ty&&Math.abs(p.x-tx)<p.w*.5&&p.y-ty<p.h+.25&&!grass)c.globalAlpha=.25;
 const drawn=p.buddy?paintPartner(p.mon,t,x,y,w,h):(p.mon||p.boss)&&fieldCel(p.mon||p.boss,t,x,y,w,h);
 if(!drawn)c.drawImage(im,Math.floor(x-w/2),Math.floor(y-h),Math.ceil(w),Math.ceil(h));
 c.restore();
 if(onMainland()&&S.i&&(p.kilnLift||p.id==='heal'||p.id==='shop'))harbourSign(p,x,y,u,t);
 if(p.id==='villager'&&onMainland())residentProp(p,x,y,u,t);
 if(p.buddy)trailTell(x,y-h,u);
 if(p.hero&&mount()!=='fly'&&terrain(S.x,S.y)==='g'){
  const blades=islandArchitecture({x:S.x,y:S.y,obj:8})||objs[8];
  if(blades.naturalWidth)c.drawImage(blades,x-u*.52,y-u*.32,u*1.04,u*.41)
 }
 if(p.label&&(showTag(p)||p===focus))tags.push([p,x,p.id==='watch'?y+u*.97:y-h-6-(p.id==='villager'&&p.shift===2?.46*u:0)])
 }
 c.globalAlpha=1;
 if(onMainland()&&!darkVoltridge())districtLife(t,X,Y,u);fieldLife(t,X,Y,u);witnessTrail(t,X,Y,u);regionalLight(motionLow?0:t,X,Y,u);hitSigns=[];if(bellCoast()){threadOnRoof(t,X,Y,u);havenSky(t,X,Y,u)}if(keyCoast())coralSky(t,X,Y,u);if(cinderCoast())emberSky(t,X,Y,u);if(atFern())fernLight(t,X,Y,u);voltLight(t,X,Y,u);
 if(S.area==='vault'||onMainland())eveningMist(t,X,Y,u);
 if(onMainland()&&!bellCoast())coastAtmosphere(t,X,Y,u);
 const showingRoute=wayfinder.draw(t,X,Y,u,view,focus);
 drawFieldLabels(tags,focus,t,u);
 if(!showingRoute)coastBearing(focus,X,Y,u);
 if(!onMainland()&&!vaultMode&&!motionLow&&[2,4,5,6,7].includes(S.i))for(let l=0;l<70;l++){
 c.fillStyle=['','','#ffc477b0','','#b5d2f055','#ffffffbc','#c6b6ff90','#ffe7a0ba'][S.i];
 c.fillRect((rd(l,24)*ww+t*.015)%ww,(rd(l,11)*hh+t*(S.i===4?.43:.037))%hh,3,S.i===4?13:3)}
}

function healAll(){
 for(let m of party()){m.hp=maxhp(m);m.used={}}
 save();hud()
}
function travel(i){
 if(i>S.crests||i<0||i>7)return;
 delete S.platform;S.i=i;S.area='coast';S.x=south();S.y=42;S.safe=3;guiding=false;save();flash();showMap();song([392,494,659]);toast(i===3&&!S.fern?.linn?'Fernwild • Tap Grove to find Linn':i===2&&!S.cinder?.jun?'Cinder Cay • Tap Express to meet Jun':i===1&&!S.coral?.permit?'Coral Key • Tap Dive to meet Tavi':'Welcome to '+locationData().n+'!');
}
function interact(id){
 let a=locationData(),i=S.i,won=S.flags[id+i];
 if(busy||mode!=='map')return;
 path=[];keys.clear();onArrival=null;targetTile=null;
 if(vaultMode&&atFamilyStop(id))return familyProblem();
 if(onMainland()&&id==='pierGuest')return talkAtPier();
 if(onMainland()&&id==='weatherSong')return visitNest();
 if(bellCoast()&&thingsMap.get(id)?.sight!==undefined)return visitSight(thingsMap.get(id).sight);
 if(onSounding())return soundAction(id);
 if(onVoltridgeRoute())return voltAction(id);
 if(id==='voltWitness'&&S.i===5&&voltComplete())return voltWitness();
 if(id.startsWith('roamer')){
 let p=thingsMap.get(id);
 if(active(p)){if(S.scent?.spot===id&&S.scent.i===i)delete S.scent;S.flags[id+i]=S.steps+28;encounter(p.mon)}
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
 case 'heal':healAll();song([393,494,587,784]);msg('Rest house','<h3>Fully rested</h3><div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your party recovered all HP and move uses.</p>');break;
 case 'extra':{
 let text=won?'I’ve been working on a new arrangement. How about an encore?':'The best fishing is just before sunrise. Until then, how about a match? I’ll put a prism chime on the line.';
 if(localLegend(i))finnTale(i,text);else talk('Fisher Finn',7,text,'Battle • Lv. '+a.l,()=>startBattle(id,a.extra,a.l,'Fisher Finn'),closeUI);break}
 case 'chest':case 'relic':
 if(won)return;
 S.flags[id+i]=1;if(id==='chest'){S.items.chime+=4;S.items.brew+=2}else{S.items.prism+=3;S.items.seed+=2}
 S.coins+=60;decorateMap();save();nearby();renderMap(performance.now());song([523,659,784]);
 msg('Hidden treasure','<img src="obj/11.webp" width="94" alt=""><p>You found 60 coins, '+(id==='chest'?'4 chimes and 2 moon nectars.':'3 prism chimes and 2 wake seeds.')+'</p>');break;
 case 'home':{
 let q=a.w[1];
 if(!won&&S.caught.includes(q)){S.flags[id+i]=1;S.items.prism+=4;S.coins+=110;save();talk('Field researcher',5,'That’s it! Your notes on '+names[q]+' complete my field study. Take these 4 prism chimes and 110 coins.','Thanks');break}
 talk('Field researcher',5,won?'My field notes are complete. You can find rare wildlings at an echo stone.':'I’m studying '+names[q]+'. Catch one in the grass and come back for a reward. I just need to see your field guide.','Got it');break}
 case 'stone':puzzle('echo');break;
 case 'port':mapUI(true);break;
 case 'light':
 if(i===7)visitLantern();
 else talk('Beacon keeper',5,'At Sunspire, the guardian in the Prism vault opens the way to the Crest League. Its four keys will get you into Vale’s hall.','Got it');
 break
 }
}
let pattern=[],progress=0,tuneKind='',answerOrder=[],riddle='';
const notes=[262,330,392,523],tones=['Dawn','Rain','Leaf','Dusk'];
function puzzle(kind){
 tuneKind=kind;progress=0;
 const echo=kind==='echo',i=S.i;
 pattern=Array.from({length:echo?4:Math.min(6,3+Math.floor(i/2))},(_,j)=>Math.floor(rd(j+3,i+(echo?70:2))*4));
 if(new Set(pattern).size<2)pattern[0]=(pattern[0]+1)%4;
 answerOrder=pattern.map((_,j)=>j);
 riddle='Play the notes from left to right.';
 if(!echo){
 switch(i){
 case 1:riddle='The tide pulls back. Play the notes from right to left.';answerOrder.reverse();break;
 case 2:riddle='The forge echoes twice. Play each note twice before moving right.';answerOrder=answerOrder.flatMap(n=>[n,n]);break;
 case 3:riddle='Follow the tree rings. Start on the left, then the right, and work inwards.';answerOrder=[0,3,1,2];break;
 case 4:riddle='A windmill turns. Start on the third note, play to the right, then finish with the first two.';answerOrder=[2,3,4,0,1];break;
 case 5:riddle='The mirror replies. Play all five notes, then play all five in reverse.';answerOrder=[0,1,2,3,4,4,3,2,1,0];break;
 case 6:riddle='One voice, then the other. Play the odd positions first (1, 3, 5), then the even ones (2, 4, 6).';answerOrder=[0,2,4,1,3,5];break;
 case 7:riddle='Two voices meet. Begin with the middle pair (3, 4), then work outwards (2, 5, 1, 6).';answerOrder=[2,3,1,4,0,5];break;
 }}
 drawNotes();if(sound)playNotes()
}
function playNotes(){
 if(!sound){audioInit();sound=true;answerOrder.forEach((n,j)=>tone(notes[pattern[n]],.36,.064,'triangle',j*.39));sound=false;return}
 answerOrder.forEach((n,j)=>tone(notes[pattern[n]],.36,.064,'triangle',j*.39))
}
function drawNotes(){
 let echo=tuneKind==='echo';
 modal(echo?'Echo stone':'The '+locationData().crest+' Hall','<div class="center stack"><div>'+(echo?'A rare voice answers the stone. ':'')+riddle+'</div><div class="actions notes">'+pattern.map((v,j)=>'<span style="color:'+cols[[2,3,1,8][v]]+'">'+ico(['sun','drop','leaf','moon'][v])+'<small>'+(j+1)+'</small></span>').join('')+'</div><div class="beats">'+answerOrder.map((v,j)=>'<i class="'+(j<progress?'hit':'')+'"></i>').join('')+'</div><div class="grid">'+tones.map((n,j)=>btn(ico(['sun','drop','leaf','moon'][j])+n,'hitNote('+j+')','note'+j)).join('')+'</div><button class="sub" onclick="playNotes()">Listen to the melody</button></div>')
}
function hitNote(n){
 tone(notes[n],.35,.08);
 if(n!==pattern[answerOrder[progress]]){progress=0;toast('Try again from the first note.');drawNotes();return}
 if(++progress<answerOrder.length){drawNotes();return}
 closeUI();flash();if(tuneKind==='echo')encounter(locationData().rare);else{S.flags['tune'+S.i]=1;save();interact('gym')}
}

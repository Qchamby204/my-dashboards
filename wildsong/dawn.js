'use strict';
// A small set of shared symbols keeps the menus, field and theatre in the same visual language.
const jewelIcons=['star','leaf','fire','drop','wind','volt','stone','ice','moon','sun'];
const insignia=n=>'<img class="insignia" alt="" draggable="false" src="dawn/ic-'+n+'.webp">';
const flare='<svg viewBox="0 0 34 34" aria-hidden="true" class="northStar"><path d="M17 0L20 12L26 8L22 14L34 17L22 20L26 26L20 22L17 34L14 22L8 26L12 20L0 17L12 14L8 8L14 12Z"/><path d="M17 9L20 17L17 25L14 17Z" fill="#fff9ce"/></svg>';
const scrollWing='<svg viewBox="0 0 55 24" fill="none" class="scrollWing" aria-hidden="true"><path d="M2 11h50M21 6c13 1 12 12 28 12M29 4c7 2 7 6 19 7" stroke="currentColor" stroke-width="1.2" fill="none"/><path d="M0 11l5-3 5 3-5 3zm9-2Q20 0 27 9Q22 6 9 9zm18 6q-11 8-16-1z" fill="currentColor"/></svg>';
const chapterMark=label=>'<div class="chapterMark">'+scrollWing+'<span>'+label+'</span>'+scrollWing+'</div>';
function theatreTitle(){
 // Three separately painted depths. Keep the title independent of the map,
 // including when the active slot holds a suspended battle.
 const stage=`<img class="openOcean" fetchpriority="high" alt="" src="opening/sky.webp"><div class="openHaze"></div>
 <div class="openFlight" aria-hidden="true">
 <div class="openWake">${Array.from({length:9},(_,k)=>'<i style="--delay:-'+(k*1.72)+'s;--across:'+(8+23*k%85)+'%;--down:'+(8+47*k%84)+'%"></i>').join('')}</div>
 <img class="openDragon" alt="" src="opening/dragon.webp">
 <img class="openBow" fetchpriority="high" alt="" src="opening/bow.webp">
 </div>`;
 const chosen=S?.team.concat(S.reserve||[]).find(m=>m.first&&[3,6,9].includes(m.id))?.id;
 const badge=chosen?'<span class="openBadge">'+img(chosen,'homePartner')+'</span>':'';
 const card=S?'<button class="openProfile" onclick="slotMenu()" aria-label="Manage save '+(slot+1)+'">'+badge+saveRibbon(S,slot)+'</button>':'';
 const hasBackup=readJourney(undoKey(slot)).d;
 const start=S?'Continue':readJourney(key).bad?'Review save':'New adventure';
 const link=(icon,label,act)=>'<button onclick="'+act+'">'+ico(icon)+label+'</button>';
 const place=(icon,label,act)=>'<button onclick="'+act+'"><img alt="" src="'+icon+'"><span>'+label+'</span></button>';
 const second=place('architecture/chest.webp','Save files','slotMenu()')+
  place(wildlingThumb(4),'Starters','starterLook()')+place('dawn/ic-guide.webp','Wildlings','wildlingGallery()')+
  place(islandArt(0),'Islands','islandTour()')+place(wildlingThumb(276),'Arena','arenaDesk()')+
  place('playtime/7-joy.webp','Playtime','wildPlaytime()');
 const more=S?link('newFile','New game','newStory()')+link('restart','Reset game','askSave('+slot+',0)')+link('trash','Delete save','askSave('+slot+',1)'):hasBackup?link('undo','Restore backup','askSave('+slot+',2)'):readJourney(saveKey(1-slot)).d?link('save','Continue save '+(2-slot),'playSlot('+(1-slot)+')'):'';
 return `<div class="fill nightSky openSky${motionLow?' openStill':''}">
 ${stage}
 <div class="openMark"><img class="calligraphy" src="dawn/wildfront.svg" alt="Wildfront" fetchpriority="high">${chapterMark('The Last Crossing')}</div>
 <div class="journeyStart openMenu">
 ${card}<button class="beginStory" onclick="titleAction()">${flare}<span>${start}</span>${flare}</button>
 <nav class="openPorts" aria-label="Explore Wildfront">${second}</nav>
 ${more?'<div class="openOther">'+more+'</div>':''}
 </div></div>`
}
function selectHero(id,roles,desc){
 const j=starters.indexOf(id),a=affinity[id];
 const evolutions=btn('Evolutions','starterLook('+id+')','sea');
 const chooseButton=btn('Pick '+names[id],'newAdventure()','primary');
 const ring=starters.map(m=>'<button class="pickSpirit '+(id===m?'chosen':'')+'" aria-pressed="'+(id===m)+'" onclick="choose('+m+')" style="--gem:'+cols[affinity[m]]+'"><span>'+img(m,'','')+'</span><b>'+names[m]+'</b></button>').join('');
 return '<section class="pickScreen fill" style="--habitat:url('+islandArena([3,2,1][j])+');--gem:'+cols[a]+';--lightGem:'+accents[a]+'">'+
 '<header>'+chapterMark('First light')+'<h1>Choose your companion</h1></header>'+
 '<div class="pickStage"><div class="petSun"></div><div class="petHero">'+img(id,'firstArt')+battlePresence.cels(id,false)+'</div><button class="pickTime" onclick="wildPlaytime('+id+',null,null,true)"><span>'+ico('heart')+' Play together</span></button><button class="sparOpen" onclick="firstClash('+id+')">'+ico('crest')+' Try a battle</button></div>'+
 '<div class="pickDesk"><div class="compassRing">'+ring+'</div><div class="starBio"><div class="bioHead"><h2>'+names[id]+'</h2>'+type(a)+'<span>'+roles[j].split(' • ')[1]+'</span></div><p>'+desc[j]+'</p><div class="firstActions">'+evolutions+chooseButton+'</div></div></div></section>'
}
// The bar fills in as each part becomes useful: nothing but the goal before the
// first wildling, then the everyday buttons, then rides and events after Nell.
function firstSteps(){const f=S.flags;return !S.i&&!S.crests&&!f.firstWild&&!f.taught}
function dawnHud(m){
 const early=firstSteps(),settled=!!(S.i||S.crests||has('meet'));
 const place=onSounding()?survey().name:locationData().n;
 const district=!settled?'':bellCoast()?portBadge():keyCoast()?keyBadge():cinderCoast()?cinderBadge():atFern()?fernBadge():heroTools();
 const ride=mount(),count=S.team.length;
 const rideButton=settled&&ridable()?'<button class="fieldLinkIcon" onclick="mountPanel()" aria-label="Choose a mount">'+
  (ride?'<img alt="" src="folk/ride-'+ride+'-1.webp">':insignia('ride'))+'<span>'+(mountRoster.find(a=>a[0]===ride)?.[3]||'Ride')+'</span></button>':'';
 const links=early?'':[['map','Map','mapUI()'],['bag','Bag','bagUI()'],['guide','Guide','guideUI()']]
  .map(([id,label,action])=>'<button class="fieldLinkIcon" onclick="'+action+'">'+insignia(id)+'<span>'+label+'</span></button>').join('');
 // Keep the live hooks for guidance, the weather survey and nearby interactions
 // even in small-screen layouts. Only their placement changes while walking.
 return `<div class="fill hud" id="expeditionHUD">
  <div class="fieldCompass"><div class="fieldRoute">
   <button class="fieldJournal" onclick="journal()" title="Open journal" aria-label="Open journal, ${place}, ${S.crests} of 8 crests" aria-describedby="zone goalName range">
    <span class="fieldRegion"><img alt="" src="${crestArt(S.i)}"><span><b>${place}</b><span id="zone"></span></span>
     <span class="fieldCrests" title="Crests">${ico('crest')}${S.crests}/8</span></span>
    <span class="fieldMission"><span class="fieldSteps" title="Direction and distance"><i id="compass">➤</i><span id="range"></span></span><span id="goalName">${walkingGoal()}</span></span>
   </button>
   <button id="goKey" onclick="quickGo()" aria-label="Walk to objective">Go</button>
  </div>
  ${guiding?'<button id="trail" onclick="guidePath()" aria-label="Hide trail" title="Hide trail">Hide trail</button>':''}
  </div>
  <button class="fieldLens" aria-label="${wideView?'Zoom in':'Zoom out'}" onclick="changeLens()">${ico(wideView?'closer':'wider')}</button>
  ${onMainland()?early?surveyHud().replace('<button ','<button style="display:none" '):surveyHud():''}
  <div class="fieldBelt">
   <button class="fieldParty" aria-label="Party, ${count} of 6. ${name(m)} level ${m.lv}, ${m.hp} of ${maxhp(m)} HP" onclick="teamUI()">
    <span class="fieldPet" style="--gleam:${accents[affinity[m.id]]}">${img(m.id,'','')}</span>
    <div class="fieldVitals"><span><b>${name(m)}</b><span class="fieldPartyLabel">Party</span><small>Lv. ${m.lv}</small></span>${hpbar(m)}
     <span><small>Party ${count}/6</small><span class="fieldHP">${m.hp}/${maxhp(m)}<span> HP</span></span></span>
    </div>
   </button>
   <div id="prompt" aria-live="polite"></div>
   <nav aria-label="Field actions">${district}${rideButton}${links}</nav>
  </div>
 </div>`
}
function duelStage(){
 if(B?.sight!=null&&ferryStops[B.sight])return ferryStops[B.sight].art;
 if(B.starTide||((legendFight()||B.kind==='wild')&&opponent().id===49))return islandArena(11);
 if(legendFight()&&opponent().id>=276)return lairArt(opponent().id);
 if(B.kind==='choir')return islandArena(10);
 if(B.event||B.kind==='echo')return islandArena(B.field);
 if(B.squall)return inSquall()?canopyArt(6):islandArena(3);
 // Keeper matches use the island stage. Their optional side routes keep
 // the local settings, including the submerged and interior rooms.
 if(B.kind!=='gym'){
  if(B.fernView!=null)return canopyArt(B.fernView);
  if(B.coalView!=null)return coalArt(B.coalView,'r');
  if(B.reefView!=null)return keyArt(B.reefView,'r');
  if(B.vista!=null)return roomPic(B.vista)
 }
 if(legendFight())return lairArt(opponent().id);
 if(bellCoast())return islandArena(!B.shower&&ferryPhase()>=3?8:0);
 if(onVoltridgeRoute())return islandArena(darkVoltridge()?9:4);
 if(railMode())return stopArt(S.i);
 if(vaultMode&&!isPassage())return backdrop(ch().art);
 return islandArena(S.i)
}
function battleAction(icon){
 const key={team:'party',bag:'bag',crest:'guard',note:'tactics',run:'ride'}[icon];
 return key?insignia(key):ico(icon)
}
function paintedTitle(r,bg){
 const scene=r.opts.opening||bg===2&&r.title==='The last crossing';
 return scene&&[1,2,3].includes(bg)?'dawn/'+['','squall','festival','study'][bg]+'.webp':backdrop(bg)
}
function skyWeather(r,bg){
 const pane=$('panorama');
 const weather=(r.opts.opening&&bg===1||bg==='fern/r6.webp')?'rain':r.opts.opening&&bg===2?'sun':bg===7?'snow':'soft';
 if(pane.dataset.weather===weather)return;
 pane.dataset.weather=weather;
 pane.innerHTML=motionLow?'':'<div class="cinematicFX '+weather+'">'+Array.from({length:weather==='rain'?83:23},(_,j)=>'<i style="--u:'+(rd(j,5)*105)+'%;--v:'+(rd(j,83)*95)+'%;--phase:-'+(rd(2,j)*8)+'s;--period:'+(rd(j,41)+.5)+'"></i>').join('')+'</div>'
}

// World art is packed separately from the collision grid. The same materials
// draw the miniature charts, so landmarks and clearings stay aligned.
const townArt={},surfacePatterns={};
function prepareCoastArt(){
 townArt.watch=artLoad('watch.svg');
 const props=['lamp','barrels','camp','beacon','ship','lodge','rest','shop','hall','chest','bloom','tree','palm','pine','flowers','meadow'];
 for(let k of ['arch','terrace','captain','fountain']){
  let im=new Image;im.src='surge/'+k+'.webp';townArt[k]=im
 }
 const groundNames=['grass','water','earth','paving'];
 let pending=groundNames.length;
 for(const k of [...groundNames,...props]){
  const src=new Image;
  src.fetchPriority='low';
  if(groundNames.includes(k))src.onload=src.onerror=()=>{
   if(--pending===0&&mode==='map'&&map){
    if(railMode())return;
    reliefMap=null;ground=paint(S.i)
   }
  };
  townArt[k]=src;src.src='dawn/'+k+'.webp'
 }
}
function townProps(){
 if(vaultMode||isPassage()||railMode())return;
 const camp=thingsMap.get('camp');
 if(camp)trees.push({x:camp.x-1.6,y:camp.y-.38,obj:9,dressing:'camp',w:2.52,h:2.45});
 const base=south(),i=S.i;
 // Two regional silhouettes frame each arrival. Keep the road clear, with
 // the same collision cells as older saves, and the familiar red heal sign.
 const [canopy,accent]=[
  ['bloom','palm'],['biomes3','biomes2'],['biomes5','biomes4'],['biomes6','biomes7'],
  ['biomes8','biomes9'],['biomes10','biomes11'],['biomes12','biomes13'],['biomes14','biomes15']
 ][i];
 const scatter=(name,dx,y,w,h)=>trees.push({x:base+dx,y,obj:9,dressing:name,w,h});
 for(const d of [-1,1]){
  scatter(canopy,d*3.8,38.4,i===3?4.6:3.82,i===6?4.6:3.9);
  scatter(i?canopy:'tree',d*6.4,38,3.2,3.1);
  if(i)scatter(accent,d*(i===7?1.9:2.34),38.4,i===7?1.39:1.87,i===7?3.45:2.18);
  scatter('flowers',d*3.67,38.6,1.68,.9);
  scatter('flowers',d*5.1,38.43,2.1,1);
  scatter('lamp',d*3.01+.25,40.72,1.13,2.29);
  scatter('flowers',d*3.06,40.83,1.02,.75);
  scatter('flowers',d*3.26,44.96,1.83,1);
  scatter('flowers',d*4.41,44.54,1.5,.78);
  scatter('lamp',d*2.22+.19,45.6,1.11,2.34);
  scatter('flowers',d*2.24,45.82,1.41,.8);
  scatter('barrels',d*1.39,47.75,1.03,1.12);
  scatter('flowers',d*7,41,1.16,.8);
 }
 if(i===0)scatter('arch',0,38.35,3.55,3.75);
 for(let d of [-1,1]){
  scatter(i?accent:'terrace',d*5.24,45.46,2.94,2.25);
  scatter('flowers',d*1.87,38.9,.99,.64);
  scatter('flowers',d*3.56,41.06,1.25,.7);
  scatter('flowers',d*2.07,44.4,.95,.56);
  scatter('flowers',d*4.7,43.8,1.3,.63);
  scatter(i?canopy:'palm',d*7.35,47.85,2.93,3.14)
 }
 scatter('fountain',7.88,45.69,2.8,2.91);
 scatter('barrels',3.96,41.1,.86,1);
 scatter(i?canopy:'palm',-4.75,46.41,2.94,3.33)
}
function coastPattern(k,n,ctx){
 if(!townArt[k]?.naturalWidth)return null;
 const key=k+n;
 if(!surfacePatterns[key]){
  // Keep the drawing's own detail. The tiles are painted finer than the
  // world grid, so a pattern cut to grid size would blur every surface.
  const art=townArt[k],fine=typeof DOMMatrix==='function'?Math.max(1,Math.min(3,art.naturalWidth/n)):1,m=Math.round(n*fine),mirror=k!=='landscape-lava';
  const p=document.createElement('canvas');p.width=p.height=(mirror?2:1)*m;const z=p.getContext('2d');
  z.imageSmoothingQuality='high';
  for(let dx of mirror?[1,-1]:[1])for(let dy of mirror?[1,-1]:[1]){
   z.setTransform(dx,0,0,dy,dx<0?2*m:0,dy<0?2*m:0);
   z.drawImage(art,0,0,m,m)
  }
  const made=surfacePatterns[key]=ctx.createPattern(p,'repeat');
  if(fine>1)made?.setTransform?.(new DOMMatrix([n/m,0,0,n/m,0,0]))
 }
 return surfacePatterns[key]
}
// The whole island seen from above. On the coast it only feeds the small
// charts, so it is painted there in short steps after you have arrived.
function paintedIsland(i){
 const coast=onMainland()&&!(typeof onFar==='function'&&onFar()),g=document.createElement('canvas'),size=coast?10:R;g.width=W*size;g.height=H*size;
 const job=islandSteps(g,i,size);
 const all=()=>{while(!job.next().done);g.finish=null};
 if(!coast||typeof requestAnimationFrame!=='function'||typeof performance==='undefined'){all();return g}
 const own=map,save=S;g.finish=all;
 const step=()=>{
  if(!g.finish||map!==own||S!==save||ground!==g)return;
  if(mode!=='map'||clock)return void setTimeout(step,90);
  const stop=performance.now()+4;let done=false;while(!done&&performance.now()<stop)done=job.next().done;
  if(!done)return void setTimeout(step,24);
  g.finish=null;if(typeof updateSurvey==='function')updateSurvey()
 };
 setTimeout(step,260);return g
}
function* islandSteps(g,i,size){
 const z=g.getContext('2d'),[base,sh,hi,road]=vaultMode?vaultColours[i]:climates[i];
 z.scale(size/R,size/R);
 const dark=onVoltridgeRoute()&&darkVoltridge();
 let grass=coastPattern('grass',R*7,z),stone=coastPattern('paving',R*6,z),sand=coastPattern('earth',R*6,z);
 if(vaultMode||onVoltridgeRoute())grass=stone;
 const allLand=[],lanes=[],quays=[],shore=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=terrain(x,y);
  if(k==='='){quays.push([x,y]);continue}
  if(k==='~')continue;
  let p=[x*R,y*R];allLand.push(p);
  if(k===':')lanes.push(p);
  if(dirs.some(([a,b])=>'~='.includes(terrain(x+a,y+b))))shore.push(p)
 }
 const lay=(cells,pad,r,style,alpha=1)=>{
  z.beginPath();z.fillStyle=style;z.globalAlpha=alpha;
  for(const [x,y] of cells)z.roundRect(x-pad,y-pad,R+pad*2,R+pad*2,r);
  z.fill();z.globalAlpha=1
 };
 yield;lay(shore,14,24,'#a5ffff65');yield;lay(shore,10,22,'#e2fff4bd');lay(shore,8,20,'#7f5e4b');lay(shore,6,17,'#fad490');
 yield;lay(allLand,2.4,7,grass||base);
 const wash=onSounding()?(S.soundings.floor?['#416998','#382e63','#785679','#144d68'][S.soundings.index]:S.soundings.index===3?'#448f8a':base):dark?'#25485a':vaultMode?base:['#2a835d','#859943','#ab5345','#195f44','#87733c','#dceeff','#5a588f','#c99537'][i];
 yield;lay(allLand,2.4,7,wash,onSounding()?.89:vaultMode?.86:[.27,.26,.82,.55,.54,.92,.81,.6][i]);
 // Light pools and faint shadows cross tile boundaries.
 z.save();
 for(let y=0;y<H;y+=3){z.restore();yield;z.save();for(let x=0;x<W;x+=3){
  if(terrain(x,y)==='~')continue;
  const v=rd(x,y),a=x*R,b=y*R,r=(2+v*4)*R;
  let col=v>.5?'#fff6a5':'#153b61';let s=z.createRadialGradient(a,b,0,a,b,r);
  s.addColorStop(0,col+'26');s.addColorStop(1,col+'00');z.fillStyle=s;z.fillRect(a-r,b-r,r*2,r*2)
 }}
 z.restore();
 yield;lay(lanes,6,13,'#33472937');yield;lay(lanes,4.2,11,hi);
 yield;lay(lanes,2.9,10,'#aa784ddd');yield;lay(lanes,1.8,8.7,(!vaultMode?sand:stone)||road);
 const tint=dark?'#388b84':vaultMode?road:['#d5955e','#ffdf95','#a65031','#a47450','#eba75d','#cfe8ff','#7172ac','#ffda90'][i];
 yield;lay(lanes,1.8,8.7,tint,vaultMode?.8:[.28,.33,.69,.58,.33,.84,.72,.47][i]);
 if(!isPassage()&&!vaultMode&&!onSounding()){
  const paved=lanes.filter(([x,y])=>railMode()||bellCoast()&&x>=42*R&&x<=58*R&&y>=39*R&&y<=55*R||Math.abs(x/R-south())<=10&&y>=39*R||y<=18*R);
  lay(paved,2,9,stone||road);if(i>1)lay(paved,2,9,tint,.38);
 }
 let laid=0;
 for(let [x,y] of quays){
  if(++laid%40===0)yield;
  const h=terrain(x-1,y)==='='&&terrain(x+1,y)==='='&&(terrain(x,y-1)!=='='&&terrain(x,y+1)!=='=');
  z.save();z.translate(x*R,y*R);if(h){z.translate(R,0);z.rotate(Math.PI/2)}
  z.fillStyle='#55332a';z.fillRect(0,0,R,R);
  for(let j=0;j<4;j++){
   let t=rd(x*j+1,y)>.44;
   z.fillStyle=t?'#ba7345':'#c67b48';z.fillRect(.5,j*R/4,R-1,R/4-1);
   z.fillStyle='#feb873';z.fillRect(.5,j*R/4,R-1,1.7);
   z.fillStyle='#92513e';z.fillRect(5,j*R/4+4,t?18:7,1);z.fillRect(2,j*R/4+3,1.5,1.5)
  }
  z.restore();
  for(let d of [-1,1])if(!h&&terrain(x+d,y)!=='='){
   const px=(x+(d===1?.9:.1))*R;
   z.fillStyle='#61342c';z.fillRect(px-2,y*R,4,R);z.fillStyle='#ffbf7c';z.fillRect(px-1,y*R,2,R);
   for(let [r,col] of [[6,'#693731'],[4,'#ffc688'],[2,'#ae6038']]){z.fillStyle=col;z.beginPath();z.arc(px,y*R+4,r,0,7);z.fill()}
  }
 }
 yield;if(onMainland()){harbourRose(z,(south()+.5)*R,(townPlans.plan()?.medal?.[1]??42)*R+.5*R);paintDistricts(z);harbourPaving(z);if(bellCoast())havenPaving(z);if(keyCoast())pearlPaving(z);if(cinderCoast())cinderPaving(z);if(atFern())fernStones(z)}
 // Soft baking keeps the dark side of rooftops and trees anchored as the camera pans.
 for(let item of [...landmarks,...trees]){
  if(++laid%60===0)yield;
  if(item.mon||item.who||item.obj===8||item.legend)continue;
  z.save();z.translate((item.x+.5)*R,(item.y+.77)*R);
  z.scale(item.w*R*.67,item.h*R*.29);
  let shade=z.createRadialGradient(.13,.1,0,.13,.1,1);
  shade.addColorStop(0,'#17264597');shade.addColorStop(.56,'#17254853');shade.addColorStop(1,'#16244500');z.fillStyle=shade;z.fillRect(-1,-1,2.2,2.2);z.restore()
 }
}
function harbourRose(z,x,y){
 z.save();z.translate(x,y);z.scale(R/32,R/32);z.globalAlpha=.88;
 const ring=(r,w,col)=>{z.beginPath();z.strokeStyle=col;z.lineWidth=w;z.arc(0,0,r,0,7);z.stroke()};
 z.fillStyle='#fce9b8be';z.beginPath();z.arc(0,0,53,0,7);z.fill();
 if(S.i){islandInlay(z,S.i,ring);z.restore();return}
 ring(54,2,'#884f34');ring(52,2,'#ffe4a1');ring(49,4,'#377481');ring(46,1,'#a3583b');
 z.setLineDash([2,5]);ring(44,3,'#b97c44');z.setLineDash([]);ring(33,1.5,'#cc945f');ring(21,2,'#ffeebb');
 for(let j=0;j<8;j++){
  let length=j%2?27:43;
  for(let d of [-1,1]){
   z.fillStyle=d===1?'#22606a':'#d59c4a';z.beginPath();z.moveTo(0,-length);z.lineTo(7*d,-6);z.lineTo(0,0);z.fill()
  }
  z.rotate(Math.PI/4)
 }
 z.restore()
}
function reefWater(t,X,Y,u){
 if(vaultMode||S.i===2&&!isPassage())return;
 const pattern=coastPattern('water',256,c);if(!pattern)return;
 c.save();c.globalAlpha=.43;
 c.translate(X(0)+Math.sin(.0008*t)*6,Y(0)+Math.sin(.0012*t)*3);c.scale(u/39,u/39);
 c.fillStyle=pattern;c.fillRect(-500,-500,39*W+1000,39*H+1000);c.restore()
}
function coastalSprite(p){
 if(p.dressing)return townArt[p.dressing];
 if(p.who||p.hero||p.mon||p.boss||p.landmark)return null;
 if(vaultMode||railMode())return;
 const tag=({studio:'captain',heal:'rest',shop:'shop',gym:'hall',home:'lodge',light:'beacon',port:'ship',relic:'chest',chest:'chest'})[p.id];
 if(tag)return townArt[tag]
}


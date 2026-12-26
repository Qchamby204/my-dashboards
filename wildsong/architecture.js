'use strict';
// Illustrations follow the existing objects, including those moved by harbour
// plans and quest flags. Painting them never writes to the collision grid.
const harbourIllustrations=new Map();
// Scope the decoded field art to the current region. The service worker
// retains full-resolution bytes in persistent storage, not this JS map.
// Do not evict mid-frame: a dense scene might otherwise reload its art.
let illustrationIsland=-1;
function retainIslandIllustrations(i){
 if(illustrationIsland===i)return;
 illustrationIsland=i;
 // Shared props and the hero stay warm; island-specific portraits,
 // scenery and region artwork can be decoded again from disk if revisited.
 for(const url of harbourIllustrations.keys()){
  if(/^architecture\/\d+-/.test(url)&&!url.startsWith('architecture/'+i+'-')||
     /^premium\/(?:nature|landmark|village|keeper)-/.test(url)&&!url.endsWith('-'+i+'.webp')||
     /^premium\/cast-/.test(url)||/^people-(?:map|motion)\//.test(url)||
     /^living\/\d+-/.test(url)&&!url.startsWith('living/'+i+'-'))harbourIllustrations.delete(url)
 }
}
function islandDrawing(key,directory='architecture'){
 if(!key||typeof Image==='undefined')return null;
 const url=directory+'/'+key+'.webp';
 let picture=harbourIllustrations.get(url);
 if(!picture){
  picture=new Image();
  picture.decoding='async';
  picture.src=url;
  // Unpack it before it is offered, so no frame has to stop and do it.
  if(picture.decode){picture.packed=true;const open=()=>{picture.packed=false};picture.decode().then(open,open)}
  harbourIllustrations.set(url,picture)
 }
 // Render the original sprite until the requested pack has arrived.
 return picture.complete&&picture.naturalWidth&&!picture.packed?picture:null
}
// Pictures this screen has asked for and cannot show yet.
function drawingsPending(){let n=0;for(const p of harbourIllustrations.values())if(!p.complete||p.packed)n++;return n}
function regionalArt(i,key){return islandDrawing(i+'-'+key)}
const townDrawings={
 heal:'heal',shop:'shop',home:'home',studio:'studio',gym:'gym',light:'light',
 worksite:'worksite',vault:'vault',site:'site',inn:'home',bazaar:'shop',supply:'shop',
 belfry:'spire',shellstage:'spire',clockhouse:'spire',hollowCrown:'spire',
 beamlamp:'light',far:'vault',nurseryFern:'home',divers:'studio'
};
const sharedDrawings={
 port:'port',windgate:'gate',windfall:'cider',dockLift:'lift',copperLift:'lift',
 trailpost:'sign',lockpost:'sign',oldgate:'sign',base:'sign',fork:'sign',
 station:'station',campfire:'campfire',anglers:'boathouse',boathouse:'boathouse',
 chest:'chest',relic:'chest',stone:'stone',spring:'spring',highspring:'spring',
 underground:'spring',oldcamp:'spring',tunnel:'lift',deepLift:'lift',reef:'spring',
 stage:'stage',lark:'lark',games:'games',cider:'cider',press:'press',
 nursery:'nursery',bathys:'bathys',supper:'supper',orecart:'orecart',
 songhouse:'songhouse',hotshop:'hotshop',kettle:'kettle',suncomb:'suncomb',
 wishmill:'wishmill',caplight:'caplight',voltSignal:'lift',voltUpperLift:'lift'
};
const setDrawings={
 lamp:'lamp',barrels:'barrels',terrace:'terrace',fountain:'fountain',arch:'arch',
 camp:'camp',chest:'chest',hoist:'lift'
};
const passageTowers=['spire','site','site','worksite','worksite','vault','site','worksite'];
function islandArchitecture(p){
 if(p.who||p.hero||p.mon||p.boss||p.buddy||p.legend||p.kite||p.nest)return null;
 const i=S?.i;
 if(!Number.isInteger(i)||i<0||i>7)return null;
 if(p.townArt)return islandDrawing(p.townArt[1],p.townArt[0]);
 const {id,obj,dressing}=p;
 const premium=typeof wildfrontVisual!=='undefined'&&wildfrontVisual.prop(p,i);
 if(premium)return premium;
 if(id){
  // Dedicated stations and expedition sites keep their existing equipment.
  if(S.area==='rail'||S.area==='soundings')return null;
  if(id==='lookout')return regionalArt(i,passageTowers[i]);
  if(id==='light'&&i===7)return regionalArt(i,'spire');
  if(id==='heal'&&S.area==='passage')return islandDrawing('spring');
  if(id==='watch'||id==='dig'||id==='duets'||id==='spices'||id==='lowpool')return islandDrawing(id,'land');
  if(id==='guild')return i===5||i===6?regionalArt(i,'spire'):islandDrawing(id,'land');
  if(id==='print2')return islandDrawing('shed'+i,'land');
  if(id==='winch')return islandDrawing('machine'+i,'land');
  if(townDrawings[id])return regionalArt(i,townDrawings[id]);
  if(p.pad)return islandDrawing('balloon');
  if(sharedDrawings[id])return islandDrawing(sharedDrawings[id])
 }
 if(dressing){
  if(setDrawings[dressing])return islandDrawing(setDrawings[dressing]);
  if(dressing==='flowers')return regionalArt(i,'flowers');
  if(dressing==='tree'||dressing==='palm')return regionalArt(i,'tree2');
  if(dressing==='bloom')return regionalArt(i,'tree');
  if(dressing.startsWith('biomes')){
   if(p.w<=1.6&&p.h<=1.65)return regionalArt(i,'rock');
   return regionalArt(i,+dressing.slice(6)===treeKey(i)?'tree':'tree2')
  }
 }
 if(id)return null;
 switch(obj){
  case 4:case 5:case 6:case 7:case 30:
   return regionalArt(i,rd(p.x+2,p.y+1)<.52?'tree':'tree2');
  case 8:return regionalArt(i,'grass');
  case 9:return regionalArt(i,'flowers');
  case 10:return regionalArt(i,'rock');
  case 14:return islandDrawing('lamp');
  case 29:return islandDrawing('stone')
 }
 return null
}

// Real island generation, projection, sprite placement, taps and routes.
// Fake only the DOM, the artwork and expensive scenery layers.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),nodes={},storage=new Map(),noop=()=>{};
const gradient=()=>({addColorStop:noop});
const alpha=[];
const graphics=new Proxy({globalAlpha:1,save(){alpha.push(this.globalAlpha)},restore(){this.globalAlpha=alpha.pop()},createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??noop});
const element=()=>({value:'Rowan',innerHTML:'',style:{setProperty:noop},dataset:{},classList:{toggle:noop},
 setAttribute(k,v){this[k]=v},append:noop,getContext:()=>graphics,remove:noop,animate:()=>({}),querySelector(){return this}});
const context=vm.createContext({assert,console,performance,innerWidth:390,innerHeight:844,devicePixelRatio:3,
 requestAnimationFrame:noop,setTimeout:f=>f(),clearTimeout:noop,document:{getElementById:id=>nodes[id]??=element(),createElement:element},
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
for(const [,script] of html.matchAll(/<script src="([^"?]+)/g))vm.runInContext(read(script),context,{filename:script});
function check(){
 const frame=renderMap,nothing=()=>{};
 paint=()=>({});renderMap=drawNotes=popup=islandLandscape.draw=nothing;
 districtLife=fieldLife=witnessTrail=regionalLight=eveningMist=coastAtmosphere=threadOnRoof=havenSky=coralSky=emberSky=fernLight=voltLight=coastBearing=nothing;
 const im={naturalWidth:110,naturalHeight:120};
 for(let i=0;i<100;i++)folk[i]=objs[i]=im;
 for(let i=1;i<=speciesTotal;i++)wildArt[i]=im;
 islandArchitecture=coastalSprite=()=>im;
 motionLow=true;Math.random=()=>.61;
 choice=4;newAdventure();while(reel)nextLine(reel.rows[reel.n][2]?.answer??0);
 S.flags.firstWild=S.flags.taught=true;S.crests=8;
 let greeted=0,lastToast='';
 checkIn=()=>{greeted++};toast=message=>{lastToast=message};
 const marks=[],register=touchpoints.mark;
 touchpoints.mark=(p,x,y,w,h)=>{marks.push({p,x,y,w,h});register(p,x,y,w,h)};
 const tap=(clientX,clientY,pointerType='touch')=>mapTap({clientX,clientY,pointerType});
 function place(x,y){
  path=[];onArrival=targetTile=null;hitSigns=[];marks.length=0;
  tx=S.x=x;ty=S.y=buddyY=y;buddyX=x-1.26;clock=0;sizeMap();frame(1234);
  hitSigns=[];
 }
 const at=(x,y)=>{
  const v=coastlineCamera.active;
  return v?[v.X(x,y),v.Y(y)]:[innerWidth/2+(x-camX)*unit,innerHeight/2+(y-camY)*unit]
 };
 for(let i=0;i<8;i++){
  travel(i);
  for(const wide of [false,true]){
   wideView=wide;
   for(const id of ['shop','friend']){
    const p=thingsMap.get(id);
    const d=[3,4,5,2].find(d=>passable(p.x,p.y+d)&&route(p.x,p.y+d,p.x,p.y,true));
    assert(d,'approach '+id+' on '+i);
    place(p.x,p.y+d);
    const body=marks.find(q=>q.p===p);
    assert(body,id+' drawn on '+i);
    tap(body.x,body.y-body.h*.54);
    assert.equal(onArrival,id,'sprite on '+i);
    assert.deepEqual(path,bestTrail(p))
   }
   const roamer=landmarks.find(p=>p.id.startsWith('roamer')&&active(p)&&passable(p.x,p.y+3)&&route(p.x,p.y+3,p.x,p.y,true));
   assert(roamer);
   place(roamer.x,roamer.y+3);
   const animal=marks.find(q=>q.p===roamer);
   assert(animal);
   tap(animal.x,animal.y-animal.h*.5);assert.equal(onArrival,roamer.id,'wildling on '+i);
   const x=south(),y=42;
   place(x,y);
   const buddy=marks.find(q=>q.p.buddy),hero=marks.find(q=>q.p.hero);
   assert(buddy&&hero);
   const before=greeted;tap(buddy.x,buddy.y-buddy.h*.48);
   assert.equal(greeted,before+1);
   const shop=thingsMap.get('shop');
   hitSigns=[{p:shop,left:buddy.x-20,top:buddy.y-buddy.h*.48-10,w:40,h:20}];
   tap(buddy.x,buddy.y-buddy.h*.48);assert.equal(onArrival,'shop');
   hitSigns=[];
   // Seen from behind, the upper body stands over the ground ahead.
   tap(hero.x,hero.y-hero.h*.58);assert.equal(greeted,before+1);assert(path.every(d=>d===2)&&!onArrival);
   path=[];targetTile=null;tap(hero.x,hero.y-hero.h*.1);assert(!path.length&&!onArrival);
   // The visible companion can overlap a destination, and on a narrow
   // display a small target can be close to a second, larger target.
   touchpoints.begin();coastlineCamera.view();
   touchpoints.mark(shop,120,270,50,45);
   touchpoints.mark(thingsMap.get('friend'),155,270,16,20);
   tap(139,260);assert.equal(onArrival,'shop','body beats padding');
   tap(169,258);assert.equal(onArrival,'friend','forgiving small sprite');
   // Tiny overlapping margins should never steal an exact sign or body.
   hitSigns=[{p:shop,left:107,top:221,w:79,h:20},{p:thingsMap.get('friend'),left:111,top:243,w:63,h:24}];
   tap(147,244);assert.equal(onArrival,'friend','lower caption');
   tap(145,240);assert.equal(onArrival,'shop','upper caption');
   hitSigns=[{p:shop,left:110,top:227,w:78,h:27}];
   tap(155,256);assert.equal(onArrival,'friend','speaker below caption rim');
   hitSigns=[];
   touchpoints.begin();coastlineCamera.view();
   touchpoints.mark(hero.p,hero.x,hero.y,hero.w,hero.h);
   touchpoints.mark(buddy.p,hero.x,hero.y,hero.w,hero.h);
   tap(hero.x,hero.y-hero.h*.5);assert.equal(greeted,before+1,'player is protected');
   touchpoints.begin();coastlineCamera.view();
   const tile=[[x-2,y],[x+2,y],[x,y+2]].find(([a,b])=>passable(a,b));
   path=[3,3,0];targetTile=[x+2,y+1];clock=15;
   const [clientX,clientY]=at(...tile);
   const release=touchpoints.capture({clientX,clientY,pointerType:'touch'});
   camX+=1;coastlineCamera.view();
   touchpoints.mark(shop,clientX,clientY+10,40,40);
   release();assert.deepEqual(targetTile,tile);assert.deepEqual(path,route(x,y,...tile));
   clock=0;camX=x;coastlineCamera.view();touchpoints.begin();
   assert.equal(onArrival,null);
   // Requested water or stone ends at the bank. Never point into the obstacle.
   const a=x+2,b=y+1;setCell(a,b,'X');setCell(a-1,b,':');setCell(a-2,b,':');
   tap(...at(a,b));assert(path.length);
   let u=x,v=y;for(const d of path){u+=dirs[d][0];v+=dirs[d][1]}
   assert.deepEqual(targetTile,[u,v]);assert.equal(Math.abs(u-a)+Math.abs(v-b),1);
   for(const [dx,dy] of dirs)setCell(a+dx,b+dy,'~');
   lastToast='';tap(...at(a,b));assert(lastToast);assert(!path.length&&!targetTile&&!onArrival);
   const stale=touchpoints.capture({clientX,clientY});
   over.innerHTML='paused';stale();assert(!path.length);over.innerHTML='';
   const prior=touchpoints.capture({clientX,clientY});
   travel((i+1)%8);prior();assert(!path.length&&!targetTile&&!onArrival);travel(i)
  }
 }
 // Only the right half of this shop drawing is opaque. Verify that a tap
 // on the transparent half falls through to the street in either facing.
 wideView=true;coastlineCamera.view();touchpoints.begin();hitSigns=[];
 const shop=thingsMap.get('shop'),img={naturalWidth:80,naturalHeight:80};
 let reads=0;
 document.createElement=()=>({getContext:()=>({clearRect(){},drawImage(){},getImageData(x,y,w,h){
  reads++;const data=new Uint8Array(w*h*4);
  for(let i=0;i<w*h;i++)if(i%w>=w/2)data[i*4+3]=255;
  return {data}
 }})});
 const subject=clientX=>touchpoints.capture({clientX,clientY:235,pointerType:'touch'}).subject;
 for(const flip of [false,true]){
  touchpoints.begin();coastlineCamera.view();register(shop,120,270,80,80,img,flip);
  assert.equal(subject(flip?97:143),shop);
  assert(!subject(flip?143:97),'transparent street should never select a shop')
 }
 assert.equal(reads,1,'silhouette is cached once per drawing');
 console.log('Tap targets passed on all eight islands with both lenses, sign priority, nearby sprites, silhouette, player, companion and unreachable ground.')
}
vm.runInContext('('+check.toString()+')()',context)

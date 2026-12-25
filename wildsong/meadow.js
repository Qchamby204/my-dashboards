'use strict';

// Small clearings between the fixed roamer encounters. All of this state
// belongs to the rendered island. Looking at a creature never registers it,
// moves a quest marker, edits a save or consumes an encounter roll.
const wildMeadow=(()=>{
 let board,owner,island,spots=[],approach;
 const free=()=>coastFree()&&!S.intro&&!S.quiet&&!S.safe&&!mount()&&!onArrival&&
  !!(S.flags.firstWild||S.crests)&&S.i<=S.crests&&grassFocus()?.i!==S.i&&
  !fieldTracking()&&S.scent?.i!==S.i&&!over.firstElementChild;
 const distance=p=>Math.abs(S.x-p.x)+Math.abs(S.y-p.y);
 function prepare(){
  if(board===map&&owner===S&&island===S.i)return;
  board=map;owner=S;island=S.i;spots=[];approach=null;
  // Draw candidates from ordinary native species only. The intersection
  // with the tile pool excludes weather guests, rescues and local surprises.
  const native=areas[island].w.filter(id=>!starters.includes(id)&&!mythicArt(id)&&!areas.some(a=>a.rare===id));
  const blocks=new Map(),covered=new Set();
  // Reject tall foreground trees and shop roofs at generation time. An
  // unseen sprite must never turn a tap on scenery into a surprise duel.
  for(const a of [...trees,...landmarks]){
   if(a.obj===8||a.h<1.55||a.w<1.4)continue;
   for(let y=Math.ceil(a.y-a.h+.34);y<a.y;y++)
    for(let x=Math.ceil(a.x-a.w*.39);x<=a.x+a.w*.39;x++)covered.add(y*W+x)
  }
  for(const p of trees){
   const {x,y}=p;
   if(p.obj!==8||terrain(x,y)!=='g'||covered.has(y*W+x)||
     covered.has(y*W+x+1)&&covered.has(y*W+x-1))continue;
   const n=Math.floor(x/6)+Math.floor(y/6)*100;
   const weight=rd(x+island*59,y+103)+(terrain(x,y+1)==='g'?0:.43);
   if((blocks.get(n)?.weight||0)>weight)continue;
   if(landmarks.some(a=>Math.abs(a.x-x)<=Math.max(2,a.w*.5)&&Math.abs(a.y-y)<=2))continue;
   blocks.set(n,{x,y,weight})
  }
  for(const {x,y,weight} of blocks.values()){
   if(spots.some(p=>(p.x-x)**2+(p.y-y)**2<24))continue;
   const pool=classicPool(x,y).filter(id=>native.includes(id));
   if(!pool.length)continue;
   const different=pool.filter(id=>!landmarks.some(p=>p.mon===id&&Math.hypot(p.x-x,p.y-y)<6));
   const choices=different.length?different:pool;
   const mon=choices[Math.floor(rd(x+13,y+island*7)*choices.length)];
   const openness=dx=>(terrain(x+dx,y)==='g'?1:0)+(!covered.has(y*W+x+dx)?2:0);
   spots.push({x,y,mon,peek:true,w:1.36,h:1.3,phase:weight*17,rest:0,side:openness(1)>=openness(-1)?1:-1})
  }
 }
 function present(p){
  return p.rest<=S.steps&&terrain(p.x,p.y)==='g'&&
   !landmarks.some(q=>Math.abs(q.x-p.x)<1.9&&Math.abs(q.y-p.y)<1.9)
 }
 function nearest(range=1){
  if(!free())return;
  prepare();
  return spots.find(p=>distance(p)<=range&&present(p))
 }
 // The original grass check still chooses whether a step starts a battle.
 // A deliberate tap chooses the creature. Both paths use standard wild
 // levels and chime odds, and validate the habitat again on arrival.
 function reveal(p){
  if(!p||!free()||board!==map||owner!==S||island!==S.i||!spots.includes(p)||distance(p)>1||
    !present(p)||!stepPool(p.x,p.y).includes(p.mon))return null;
  p.rest=S.steps+24;
  if(typeof stalk!=='undefined')stalk.note(p);
  return p.mon
 }
 function meet(p=near){
  if(clock||!p?.peek)return false;
  const id=reveal(p);
  if(!id)return false;
  path=[];targetTile=null;keys.clear();stopStick();
  encounter(null,false,id);return true
 }
 function arrive(){
  if(!approach||path!==approach.steps||path.length)return false;
  const p=approach.p;approach=null;
  return meet(p)
 }
 function tap(p){
  if(!free()||board!==map||owner!==S||island!==S.i)return false;
  if(!spots.includes(p)||!present(p))return false;
  const steps=route(S.x,S.y,p.x,p.y,true);
  if(!steps||steps.length>Math.max(12,distance(p)*2)){
   toast('Find a path closer to the grass.');return true
  }
  path=steps;onArrival=null;targetTile=steps.length?[p.x,p.y]:null;
  approach={p,steps};routeFeedback();
  if(!steps.length&&!clock)arrive();
  return true
 }
 function populate(list,view,u,w,h){
  if(!free())return;
  prepare();
  for(const p of spots){
   if(view?!view.visible(p.y)||Math.abs(p.x-tx)>w/(2*view.scale(p.y))+2:
      Math.abs(p.x-tx)>w/(2*u)+2||Math.abs(p.y-ty)>h/(2*u)+2)continue;
   if(present(p))list.push(p)
  }
 }
 const stalks=[
  ['#396325','#77ae36','#d9ed72'],['#116451','#36a76c','#affb86'],
  ['#853624','#cd6326','#ffd877'],['#18572d','#5baf2c','#b6ec67'],
  ['#585b26','#a7a92e','#ffd869'],['#34628b','#6daec0','#e2feff'],
  ['#4b3063','#9255ad','#f0b8ec'],['#97652a','#eaa838','#ffed96']
 ];
 function draw(p,t,x,y,u){
  const im=wildArt[p.mon];if(!im?.naturalWidth)return;
  if(motionLow||quick)t=0;
  const beat=t*.0018+p.phase,dist=Math.hypot(tx-p.x,ty-p.y);
  const reaction=wildResponse.sample(p,t,dist);
  const curious=Math.min(1,Math.max(0,(4.5-dist)/2.4)),away=1-curious;
  const hop=reaction?reaction.lift*3:0;
  const paw=!t?0:Math.sin(beat*3.4);
  const gust=!t?0:Math.sin(beat*.88)*.5+hop;
  // Part the grass and edge out of the traveller's way as they approach.
  const dx=p.x-tx,dy=ty-p.y;
  const close=Math.max(0,1-Math.abs(dx))*Math.max(0,Math.min(1,2.6-dy,1+dy));
  const side=dy<.65&&Math.abs(buddyX-p.x)>.42?(buddyX<p.x?1:-1):p.side;
  const reach=(reaction?.reach||0)*(reaction?.facing?1:-1)*(1-close);
  const px=x+u*(side*close*1.13+away*paw*.08+reach),py=y+u*(.07*away-(reaction?.lift||0));

  const size=u*(1.04+.23*curious),k=size/Math.max(im.naturalWidth,im.naturalHeight);
  const w=im.naturalWidth*k,h=im.naturalHeight*k;
  const palette=stalks[S.i];
  c.save();c.translate(px,y);
  c.fillStyle='#14213b69';c.beginPath();c.ellipse(0,-u*.045,size*.44,u*.117,0,0,Math.PI*2);c.fill();
  wildResponse.ripple(reaction,u);
  c.save();if(px<innerWidth/2)c.scale(-1,1);
  if(reaction?.bank)c.rotate?.(reaction.bank);
  if(!fieldCel(p.mon,t,0,py-y,w,h,reaction?.frame))c.drawImage(im,-w*.5,py-y-h,w,h);
  c.restore();
  for(const sign of [-1,1]){
   for(let j=0;j<7;j++){
    const start=u*sign*(.02+j*.098+.11*curious);
    const height=u*(.16+.17*away+.15*rd(j,p.x)+.08*gust);
    const tip=start+u*(sign*(.08+.21*curious+.08*Math.sin(j*2.5))+.068*gust);
    const root=u*.05,lean=start+sign*u*.022;
    c.beginPath();c.moveTo(start-sign*u*.085,root);c.quadraticCurveTo(lean,-height*.74,tip,-height);
    c.quadraticCurveTo(lean+sign*u*.044,-height*.57,start+sign*u*.082,root);
    c.fillStyle=palette[j%2];c.fill();
    c.beginPath();c.moveTo(start,root-u*.04);c.quadraticCurveTo(lean,-height*.59,tip,-height);
    c.strokeStyle=j%2?palette[2]:palette[1];c.lineWidth=Math.max(1,u*.019);c.stroke()
   }
   if(hop>.08){
    c.fillStyle=palette[2];c.beginPath();
    c.ellipse(sign*u*(.47+.19*hop),-u*(.3+hop*.36),u*.087,u*.028,sign*paw,0,Math.PI*2);c.fill()
   }
  }
  c.restore();
  if(typeof stalk!=='undefined')stalk.draw(p,t,px,py-h-u*.16,u,dist);
  if(!(c.globalAlpha<.34))touchpoints.mark(p,px,py,w,h)
 }
 return {populate,draw,tap,nearest,meet,arrive,preview:()=>reveal(nearest(0))}
})();

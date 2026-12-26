'use strict';
// Share the route's actual distance and direction. The renderer never advances
// a tile, changes the party, rolls an encounter or schedules another frame.
const fieldActing=(()=>{
 const tau=Math.PI*2;
 const heroSets=Object.create(null);
 let board,player,partner,species,stopped,lastTime,runArt;
 const loaded=im=>im?.complete&&im.naturalWidth>0;
 function sequence(name,count){
  const pictures=[];
  for(let i=0;i<count;i++){
   const im=new Image();
   im.decoding='async';im.src=(name.startsWith('pal-')?'trail-cels/':'folk/hero-')+name+'-'+i+'.webp';
   pictures.push(im)
  }
  return pictures
 }
 function heroFrame(name,index){
  const list=heroSets[name]||(heroSets[name]=sequence(name,8));
  const im=list[index];
  return loaded(im)?im:null
 }
 // Three quarter views bridge a turn instead of switching profiles for
 // each individual grid step. Draw the right half of the compass mirrored.
 function runPose({dx,dy,phase,effort}){
  const x=Math.abs(dx),y=Math.abs(dy),side=y<.41*x,axial=x<.41*y;
  const beat=Math.floor(phase*4)%8;
  const pose=side?beat:Math.floor(beat/2)+(dy<0?4:0);
  const kind=side?'side':axial?'axial':'angle';
  // Alternate the lead boot on the front contact.
  const flip=axial?pose===2:dx>0;
  const air=Math.max(0,-Math.sin(phase*tau));
  return {hero:heroFrame(kind,pose),flip,lift:effort*(.014+air*(side?.107:.078))}
 }
 // A run has a reach, a grounded catch, a gathered stride and a leap.
 // The three starter families have individual illustrations for each.
 // The wider bestiary uses its own species cels and type of locomotion.
 const movement={
  wing:  {frames:[0,1,2,3,2,1],height:.16,hover:.19},
  tide:  {frames:[0,1,2,1],height:.115,hover:.045},
  drift: {frames:[0,2,3,2],height:.09,hover:.20},
  skip:  {frames:[2,1,0,3],height:.26,hover:0},
  pounce:{frames:[0,1,2,1],height:.15,hover:0},
  weight:{frames:[0,1,2,1],height:.06,hover:0},
  keyed: {frames:[0,1,2,3],height:.14,hover:0}
 };
 function gallop(id,s,trait,tired,east){
  const style=movement[battlePresence.gait(id)]||movement.weight;
  // Give the partner a delayed footfall. A low-health animal keeps its
  // feet close to the trail while a playful one jumps higher.
  const phase=(s.phase*.5+1-.083)%1;
  const frame=style.frames[Math.floor(phase*style.frames.length)];
  const bounce=.5+.5*Math.cos(tau*(phase-.89));
  const energy=tired?.32:trait===1?1.24:trait===2?.78:1;
  const lift=(style.hover+style.height*bounce*bounce*energy)*s.effort;
  const flip=Math.abs(s.dx)>.35?s.dx>0:east;
  const img=runArt?.[frame];
  if(loaded(img))return {img,lift,flip};
  // Never flash the sleeping or roaring cel in place of a missing run.
  const pose=frame===3&&(id<=9||ascendantArt.has(id))?1:frame;
  return {pose,lift,flip}
 }
 function sample(t,palX,standoff){
  if(!t||motionLow||quick||standoff||mount()||typeof Image==='undefined'||typeof battlePresence==='undefined'){
   stopped=null;return null
  }
  const m=lead();
  if(!m)return null;
  if(partner!==m||species!==m.id||board!==map||player!==S||t<lastTime||t-lastTime>1200){
   if(species!==m.id)runArt=m.id>=1&&m.id<=9?sequence('pal-'+m.id,4):null;
   board=map;player=S;partner=m;species=m.id;stopped=t
  }
  lastTime=t;
  const dx=tx-palX,east=dx>=0,trait=m.heart?.trait??0;
  const s=fieldStride.cycle();
  if(clock||path.length||s&&s.effort>.18){
   stopped=null;
   if(!s)return null;
   const act=runPose(s);
   act.pal=gallop(m.id,s,trait,m.hp<maxhp(m)*.3,east);
   return act
  }
  if(stopped==null)stopped=t;
  const time=t-stopped;
  // Prepare a direction at a time after the map has settled. The single
  // compressed hero pack is shared by all four sets of frames.
  if(time>210&&!heroSets.idle)heroFrame('idle',0);
  else if(time>425&&!heroSets.side)heroFrame('side',0);
  else if(time>650&&!heroSets.axial)heroFrame('axial',0);
  else if(time>900&&!heroSets.angle)heroFrame('angle',0);
  // The hands reach for the companion only when it has room to settle
  // beside the hero. Recover the original bearing after the shared pose.
  const age=time%(14900+trait*693)-1450;
  const side=dir===1||dir===3;
  if(age>=0&&age<1420&&Math.abs(dx)>.88&&Math.abs(ty-buddyY)<.66){
   const away=dir===2||side&&(dir===3)===east;
   const quarter=side||dir===2;
   const stage=age<225||age>=1195?1:age<390||age>=1020?2:3;
   const hero=heroFrame('idle',(quarter?4:0)+stage);
   if(!hero)return null;
   if(away&&(age<94||age>=1326)){
    const pivot=wildfrontVisual.hero(dir===2?1:0,1);
    return pivot?{hero:pivot,flip:dir===2&&!east,lift:0}:null
   }
   const bounce=Math.max(0,Math.min(1,(age-430)/670));
   const pulse=Math.sin(Math.PI*bounce);
   const lift=(trait===1?.205:trait===2?.035:.104)*pulse*pulse;
   const pose=age<340||age>1180?0:age<550||age>1010?1:ascendantArt.has(m.id)?2:3;
   return {hero,flip:!east,lift:0,pal:{pose,flip:east,lift,nuzzle:.22*pulse}}
  }
  if(dir!==2&&time%4240>=770&&time%4240<884){
   const hero=heroFrame('idle',side?4:0);
   if(hero)return {hero,flip:dir===3,lift:0}
  }
  return null
 }
 function paint(p,id,t,x,y,w,h){
  const side=Math.max(w,h);
  if(p.img){
   c.drawImage(p.img,x-side*.55,y-side*1.1,side*1.1,side*1.1);
   return true
  }
  return fieldCel(id,t,x,y,w,h,p.pose)
 }
 return {sample,paint}
})();

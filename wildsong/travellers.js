'use strict';
// Towns and indoor scenes share the same full-body illustrations. The hero
// faces down, left, up and right. The canvas mirrors the left-facing frames.
const travellerSrc=id=>'travellers/'+(id<4?'w'+[1,4,7,4][id]:id)+'.webp';
const ridingCycles={
 fly:{ms:124,frames:[0,3,2,3]},
 run:{ms:86,frames:[0,3,2]},
 swim:{ms:174,frames:[0,3,2,3]}
};
const ridingPoses=new Map();

// Load two extra drawings only for mounts and directions actually seen.
// Keep the primary pose while loading so a dropped frame never hides a rider.
// The newer riders have two strides each and share the hero's drawing.
function ridingFrame(kind,facing,t){
 const drawn=typeof islandDrawing==='function'&&islandDrawing('ride-'+kind+'-'+facing,'folk');
 if(drawn){
  const other=islandDrawing('ride-'+kind+'-'+facing+'-b','folk');
  if(!other||motionLow||(!clock&&kind!=='fly'))return drawn;
  return Math.floor(t/({fly:210,run:135,swim:300}[kind]||200))%2?other:drawn
 }
 const rest=rideFrames[kind]?.[facing];
 if(!rest?.naturalWidth||motionLow||(!clock&&kind!=='fly'))return rest;
 const cycle=ridingCycles[kind];
 if(!cycle)return rest;
 const key=kind+'-'+facing;
 let poses=ridingPoses.get(key);
 if(!poses){
  poses=[2,3].map(n=>artLoad(travellerSrc(key+'-'+n)));
  ridingPoses.set(key,poses)
 }
 const phase=Math.floor(t/cycle.ms)%cycle.frames.length;
 const frame=cycle.frames[phase];
 if(!frame)return rest;
 const sprite=poses[frame-2];
 return sprite.naturalWidth?sprite:rest
}

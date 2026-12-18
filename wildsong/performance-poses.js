'use strict';
// Offsets in fractions of the play time, positions in body lengths relative
// to the feet. A held / airborne pose is released before the next command.
const strides={
 // Starter lines grow from quick, uncertain gestures into full movements.
 sprout:[[.16,-4,1,-9],[.33,3,-15,4],[.48,16,-9,10],[.65,17,0,5],[.83,5,-4,-5]],
 bound:[[.12,-6,1,-9],[.27,3,-8,-3],[.46,24,-14,6],[.62,26,0,5],[.8,11,-8,-6]],
 antlers:[[.14,-3,0,-5],[.33,-4,0,-10],[.47,12,-2,12],[.62,13,0,9],[.81,6,0,2]],
 sneeze:[[.13,-3,0,-8],[.26,-7,-4,-16],[.38,6,0,14],[.53,-6,-8,-12],[.67,-10,-2,-4],[.82,-3,0,3]],
 flare:[[.12,-5,0,-8],[.32,-2,-18,-10],[.48,14,-11,14],[.64,9,-5,5],[.79,2,-9,-4]],
 caldera:[[.16,-5,-6,-7],[.31,1,-20,-9],[.43,13,-18,1],[.59,22,-2,11],[.78,14,-7,3]],
 ripple:[[.12,-3,-3,-4],[.27,0,-9,7],[.4,8,0,11],[.52,12,-12,0],[.7,5,-2,-5],[.86,2,-5,-3]],
 surf:[[.15,-7,0,-11],[.34,3,-14,-6],[.55,23,-8,13],[.73,14,0,6],[.88,4,-3,-5]],
 anchor:[[.22,-6,0,-7],[.35,0,-4,-4],[.49,10,0,7],[.65,10,0,7],[.8,3,0,-3]],
 dive:[[.14,-6,-9,-6],[.29,0,-23,-1],[.5,25,-4,15],[.67,17,-6,2],[.85,3,-12,-6]],
 dart:[[.16,-7,0,-12],[.24,-7,0,-12],[.33,25,-5,9],[.51,19,-1,7],[.65,23,-6,11],[.83,3,-2,-4]],
 wisp:[[.15,-6,-4,-4],[.34,-8,-12,-9],[.5,19,-14,3],[.7,11,-10,7],[.86,-3,-5,2]],
 gleam:[[.15,-1,-5,-8],[.36,0,-18,-3],[.5,4,-17,6],[.7,5,-11,3],[.84,1,-7,0]],
 brace:[[.16,2,0,3],[.36,-2,0,-4],[.53,-3,0,-3],[.75,1,0,1]],
 sing:[[.2,0,0,6],[.47,0,-9,-8],[.66,0,-7,-4],[.81,0,-2,3]]
};
const leadStrides=['','sprout','bound','antlers','sneeze','flare','caldera','ripple','surf','anchor'];
function strideFor(id){
 if(leadStrides[id])return leadStrides[id];
 if([10,11,16,58,61,109,110,111,146,147,148,149].includes(id))return 'dive';
 const a=affinity[id],big=tier(id)>=2;
 return [big?'bound':'sprout',big?'antlers':'bound',big?'caldera':'flare',big?'surf':'ripple','dive','dart','anchor',big?'anchor':'gleam','wisp','gleam'][a]
}
function motionFrames(id,dir,style=strideFor(id),power=1){
 const weight=1-.054*tier(id),step=power*(.91+(id*47%13)*.012);
 const home={transform:'translate(0%,0%) rotate(0deg)'};
 return [{...home,offset:0},...strides[style].map(([offset,x,y,turn])=>({
  offset,transform:'translate('+(x*dir*step).toFixed(2)+'%,'+(y*step*weight).toFixed(2)+'%) rotate('+(turn*dir*weight).toFixed(2)+'deg)'
 })),{...home,offset:1}]
}
function recoilFrames(id,dir,heavy,guarded){
 if(guarded)return motionFrames(id,-dir,'brace');
 const planted=['anchor','antlers'].includes(strideFor(id)),light=['dive','wisp','gleam'].includes(strideFor(id));
 const d=dir*(heavy?14:8)*(planted?.48:1)*(1-tier(id)*.09);
 const home={filter:'brightness(1)',transform:'none'};
 return [{...home,offset:0},{filter:'brightness(1.72)',offset:.1},
  {transform:'translate('+d+'%,'+(light?-8:planted?0:-3)+'%) rotate('+d*.8+'deg)',offset:.34},
  {transform:'translate('+d*.41+'%,'+(light?1:0)+'%) rotate('+d*.3+'deg)',offset:.56},
  {transform:'translateX('+(-d*.16)+'%) rotate('+(-d*.16)+'deg)',offset:.78},{...home,offset:1}]
}
function playStride(el,id,d,style,ms,force=1){
 if(!el?.animate||motionLow)return;
 voiceMotion(el,style==='sing'?'sing':'attack',ms);
 return el.animate(motionFrames(id,d,style,force),{easing:'linear',duration:quick?ms*.31:ms})
}
async function guideStride(button,id){
 if(motionLow||button.disabled||!bookSeen(id))return;
 const stage=button.closest('.folioTheatre');
 if(!stage?.isConnected)return;
 if(stage.classList.contains('showPose'))showPose(stage.querySelector('.changePose'),id);
 // The shared preview waits for the strike to decode. Move the entire body
 // on the same clock, with shorter strides to keep wings inside the folio.
 await trialStrike(stage,button,id);
 if(!stage.isConnected||motionLow||!stage.classList.contains('winding'))return;
 stage.querySelector('.folioActor').animate?.(motionFrames(id,-1,strideFor(id),.32),{
  duration:785*(quick?.62:1),easing:'linear'
 })
}
// Seed particles by species. A performance must not change the next hit roll.
function launchTrace(z,id,x,y,r,d,p){
 if(p<=0||p>=1||r<=0)return;
 const kind=affinity[id],colour=accents[kind],t=p*Math.PI;
 z.save();z.translate(x,y);z.scale(d*r,r);z.globalAlpha=Math.sin(t)*.95;
 z.lineWidth=.026;z.strokeStyle=colour;z.lineCap='round';
 if(kind===3||kind===7){
  for(let j=0;j<3;j++){
   const q=p-j*.16;if(q<0)continue;
   z.beginPath();z.ellipse(0,0,.24+q,.08+.17*q,0,0,7);z.strokeStyle=j===1?'#fff9ea':colour;z.stroke()
  }
 }
 for(let j=0;j<9;j++){
  const a=j*2.4+id,v=.34+rd(id,j)*.77,side=Math.cos(a),k=.16+v*p;
  const px=side*k-.38*p,py=kind===2?-.9*v*p:-v*1.95*p+1.1*p*p;
  z.save();z.translate(px,py);z.rotate(a+side*t*1.7);z.beginPath();
  z.fillStyle=j%3?colour:'#fff5c2';z.strokeStyle='#fff9df';z.lineWidth=.012;
  if(kind===1){
   z.moveTo(-.14,0);z.quadraticCurveTo(0,-.126,.14,0);z.quadraticCurveTo(0,.126,-.14,0);z.fill();z.moveTo(-.12,0);z.lineTo(.12,0)
  }else if(kind===3){
   z.arc(0,0,.026+.052*v,0,7)
  }else if(kind===2){
   z.moveTo(0,-.145);z.quadraticCurveTo(-.137,.071,0,.071);z.quadraticCurveTo(.09,.05,0,-.145);z.fill()
  }else if(kind===4||kind===8){
   z.moveTo(-.19,0);z.quadraticCurveTo(0,.094,.19,0);z.lineWidth=.033;z.strokeStyle=colour
  }else{
   z.moveTo(0,-.1);z.lineTo(.044,0);z.lineTo(0,.1);z.lineTo(-.044,0);z.closePath();z.fill()
  }
  z.stroke();z.restore()
 }
 z.restore()
}

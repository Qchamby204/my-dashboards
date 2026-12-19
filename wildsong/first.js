'use strict';
// Explicit art manifest. Only finished illustrations should override earlier poses.
const finalStarter=id=>id===3||id===6||id===9;
// The two guardians share the legendary presentation without changing encounter rules.
const mythicArt=id=>id===49||id===50||secretId(id);
const hasCoilPose=id=>finalStarter(id)||mythicArt(id);
// Final evolutions have their own illustrated anticipation and impact cels.
const ascendantArt=new Set([57,60,63,66,69,72,75,78,81,84,87,90,93,96,99,102,105,108,224,227,230,233,236,239,242,245,248,251,254,257,260,263,266,269,272,275]);
const hasWindupArt=id=>hasCoilPose(id)||ascendantArt.has(id);
const hasStrikePose=id=>Number.isInteger(id)&&id>0&&id<=speciesTotal;
const coilArt=(id,alternate=false)=>alternate&&hasCoilPose(id)?'surge-poses/'+id+'-coil.webp':(finalStarter(id)?'front/':'roster/')+id+'-coil.webp';
const radianceArt=id=>'roster/'+id+'-radiance.webp';
const attackArt=(id,alternate=false)=>alternate&&hasCoilPose(id)?'surge-poses/'+id+'-attack.webp':id>=10?'roster/'+id+'-attack.webp':finalStarter(id)?'front/'+id+'-attack.webp':voiceRedrawn(id)?'voices/'+id+'-attack.webp':'first/'+id+'-pose.webp';
const firstTales=[
 ['A leaf-eared cub that plants acorns in its sleep.','Its striped tail marks the path through the brambles.','The first flower on its antlers opens the day a lost cub finds its way home.'],
 ['The sparks in its sneeze light the workshop lamps.','It curls its burning tail around the eggs in a cold kiln.','When its shoulder blades glow white, even the volcano falls silent.'],
 ['It likes to float on its back with a shell balanced on its nose.','It weaves a lace of bubbles around sleeping shoals.','It catches a breaking wave in the curl of its tail and carries stranded boats out to sea.']
];
function starterLook(id=3){
 const backTo=mode==='map'?()=>entry(id,true):closeUI;
 const root=Math.floor((id-1)/3)*3+1;
 showFirst(root,mode==='choose'?2:id-root,backTo)
}
let leaveFirst=null;
function showFirst(root,j,backTo=leaveFirst){
 leaveFirst=backTo;
 const id=root+Math.min(j,2),final=root+2,t=affinity[id],awake=j===3;
 wildRush.warm(id,awake);
 const all=starters.map(k=>'<button aria-pressed="'+(k===root)+'" onclick="showFirst('+k+','+j+')">'+ico(jewelIcons[affinity[k]])+types[affinity[k]]+'</button>').join('');
 const stages=Array.from({length:4},(_,k)=>{
  const n=root+Math.min(k,2),picture=k===3?awakeImg(final):wildlingSrc(n);
  return `<button aria-pressed="${k===j}" onclick="showFirst(${root},${k})"><img alt="" src="${picture}"><b>${k===3?'Awakened':names[n]}</b><small>${k===3?'3 turns':k?'Lv. '+ev[n-1]:'Starter'}</small></button>`
 }).join('');
 const call=ib('sound','cry('+id+',true)','Hear '+names[id]+'’s cry');
 const select=mode==='choose'?btn('Return with '+names[root],'returnToChoice('+root+')','primary wide'):'';
 const title=awake?awakenedTitle(id):names[id];
 const skill=moves['s'+id];
 const trial=(hasCoilPose(id)?'<img class="firstCoil" src="'+coilArt(id,awake)+'" alt="">':'')+'<canvas class="firstSpark" aria-hidden="true"></canvas>';
 const action='<button onclick="firstStrike(this,'+id+')" '+(motionLow?'aria-pressed="false"':'')+'>'+ico('volt')+' '+(motionLow?'Attack':'Play attack')+'</button>';
 const details=awake?'Win the Last Lantern in Bellhaven. Spend a full Charge for three turns of extra power.':firstTales[(root-1)/3][j];
 const move=awake?names[id]+' · Awakening':skill.name+' · '+fxInfo[skill.fx];
 modal('Starter evolutions',`<article class="firstBook" style="--shine:${accents[t]};--vista:url(first/vista${final}.webp)">
 <div class="firstTabs">${all}</div>
 <section class="firstScene bookMotion celHost">${mode==='title'||mode==='choose'?'<button class="sparOpen" onclick="firstClash('+root+',()=>showFirst('+root+','+j+'))">'+ico('crest')+' First Clash</button>':''}<div class="firstMist"></div>${battlePresence.cels(id,false,awake)} <img src="${awake?awakeImg(id):wildlingSrc(id)}" alt="${title}" class="firstPortrait${awake?' sunfire':''}"${awake?'':voiceTag(id)}>
 <img class="firstStrike" alt="" src="${attackArt(id,awake)}">${trial}
 <div class="firstCaption"><h2>${title}</h2>${action}${call}</div></section>
 <div class="firstRow">${stages}</div>
 <div class="firstWords" aria-live="polite"><b>${move}</b><p>${details}</p></div>${select}</article>`,backTo)
}
function returnToChoice(id){if(mode!=='choose')return;closeUI();choose(id)}
function firstStrike(btn,id){
 const frame=btn.closest('.firstScene');
 if(!motionLow)return trialStrike(frame,btn,id);
 const on=frame.classList.toggle('striking');
 btn.setAttribute('aria-pressed',String(on));
 btn.innerHTML=on?ico('heart')+' Rest':ico('volt')+' Attack';
 if(on)cry(id)
}

// The title gallery has no battle state. Play from the same illustrations
// and element drawing as the match without a turn, a save or a hit roll.
async function trialStrike(frame,btn,id){
 if(btn.disabled||wildRush.preview(frame,btn,id))return;
 const coil=frame.querySelector('.firstCoil')||frame.querySelector('.firstPortrait'),hit=frame.querySelector('.firstStrike');
 const canvas=frame.querySelector('.firstSpark');
 if(!coil||!hit||!canvas)return;
 btn.disabled=true;
 const reset=()=>{
  frame.classList.remove('winding','striking');
  frame.holdPose?.(false);
  btn.disabled=false
 };
 try{
  if(!coil.naturalWidth||!hit.naturalWidth){
   await Promise.all([coil,hit].map(el=>el.decode()))
  }
 }catch{reset();if(frame.isConnected)toast('The attack artwork is unavailable. Check your connection and try again.');return}
 if(!frame.isConnected||motionLow){reset();return}
 const z=canvas.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);
 const w=canvas.width=Math.ceil(canvas.clientWidth*dpr),h=canvas.height=Math.ceil(canvas.clientHeight*dpr);
 const r=Math.min(w,h),speed=quick?0.62:1;
 const x=w*.5-r*.32,y=h*(id===9?.7:.67);
 let start;
 frame.classList.add('winding');
 frame.holdPose?.(true);
 const wind=coil.animate([{translate:'0 0'},{translate:'2% 0'}],{duration:225*speed,easing:'ease-out',fill:'both'});
 let strike,recovery;
 function draw(now){
  if(!frame.isConnected||motionLow){
   wind.cancel();strike?.cancel();recovery?.cancel();
   z?.clearRect(0,0,w,h);reset();return
  }
  start??=now;
  const ms=(now-start)/speed;
  if(ms>=225&&!strike){
   wind.cancel();
   frame.classList.remove('winding');frame.classList.add('striking');
   strike=hit.animate([{translate:'2% 0'},{translate:'-2% -2%',offset:.26},{translate:'-1% 0',offset:.52},{translate:'0 0'}],{duration:445*speed,easing:'ease-out'});
   cry(id)
  }
  if(ms>=670&&!recovery){
   frame.classList.remove('striking');frame.classList.add('winding');
   recovery=coil.animate([{translate:'-1% -1%'},{translate:'0 0'}],{duration:115*speed})
  }
  if(ms>=785){frame.classList.remove('winding');frame.holdPose?.(false)}
  if(z){
   z.clearRect(0,0,w,h);
   battleCoda.preview(z,id,x,y,r*.155,ms,w,h);
   if(ms>=355)signatureStrike(z,id,x,y,r*.155,(ms-355)/670)
  }
  if(ms<1025)requestAnimationFrame(draw);
  else reset()
 }
 requestAnimationFrame(draw)
}

// Each final form has a distinct impact on the same clock as its signature move.
// Local coordinates are normalized to the on-screen size of the target.
function firstImpact(z,id,x,y,size,phase){
 if(phase<=0||phase>=1)return;
 const u=Math.min(1,phase*1.65),p=1-(1-u)**3,tau=2*Math.PI;
 z.save();z.translate(x,y);z.scale(size,size);
 z.globalAlpha=Math.min(1,phase*7,(1-phase)*2.6);
 z.globalCompositeOperation='source-over';z.lineCap='round';z.lineJoin='round';
 function edge(col,width){z.strokeStyle=col;z.lineWidth=width;z.stroke()}
 function loop(rx,ry,rot,ink,width){
  z.beginPath();z.ellipse(0,0,rx,ry,rot,0,tau);edge(ink,width)
 }
 function leaf(cx,cy,r,angle,col){
  z.beginPath();z.ellipse(cx,cy,r,r*.44,angle,0,tau);z.fillStyle=col;z.fill()
 }
 if(id===3){
  // Briar cleave rises in branching pairs. Pink blossom clusters break into petals.
  for(const flip of [-1,1]){
   z.save();z.scale(flip,1);
   for(let j=0;j<3;j++){
    const h=p*(1.5+j*.32),w=(.54+j*.25)*p;
    z.beginPath();z.moveTo(.15,1);z.bezierCurveTo(1.18,1.1-h*.06,w+.3,1-h*.69,w,1-h);
    edge('#124044',.115);edge('#86ce57',.072);edge('#f5ff9e',.022);
    for(let k=0;k<5;k++){
     let a=k*tau/5+phase;
     leaf(w+Math.cos(a)*.11,1-h+Math.sin(a)*.11,.14*p,a,k%2?'#ffc1d6':'#ff79af')
    }
    leaf(w,1-h,.065,0,'#fff3a4');leaf(w+.21,1-h*.8,.22*p,-.8,'#cbff82')
   }
   z.restore()
  }
 }else if(id===6){
  // A ring of molten rock tears open and throws up flame spires.
  z.save();z.translate(0,.69);loop(1.35*p,.32*p,0,'#ff5222',.12);loop(1.23*p,.27*p,0,'#fff5a7',.044);
  for(let j=-4;j<=4;j++){
   const a=j*.6,w=1.19*Math.sin(a)*p,h=(1.11+rd(j+4,36)*1.2)*Math.max(0,p-.04*Math.abs(j)),b=.3*Math.cos(a);
   z.beginPath();z.moveTo(w-.2,b);z.lineTo(w+.06,b-h*.46);z.lineTo(w-.13,b-h*.51);z.lineTo(w*1.19+.13,b-h);z.lineTo(w+.24,b-h*.38);z.lineTo(w+.16,b);
   z.fillStyle=j%2?'#ff5820ce':'#ffac22dd';z.fill();edge('#ffeb88',.026)
  }
  z.restore()
 }else{
  // Riptide surge curls two matching wave crests over the opposing wildling.
  for(const flip of [-1,1]){
   z.save();z.scale(flip,1);z.translate(0,.84);z.scale(.9,p);
   z.beginPath();z.moveTo(-.3,.03);z.bezierCurveTo(1.13,-.12,.35,-1.58,1.42,-1.65);
   z.bezierCurveTo(1.06,-1.41,1.9,-.52,1.15,-.12);z.quadraticCurveTo(.6,.21,-.3,.03);
   z.fillStyle='#1185dfe8';z.fill();edge('#99fdff',.07);
   z.beginPath();z.moveTo(1.4,-1.65);z.bezierCurveTo(.04,-1.84,.1,-.87,.48,-1.1);
   edge('#23ccff',.2);edge('#efffff',.088);
   loop(1.27,.19,.04,'#c4ffff',.053);z.restore()
  }
 }
 for(let n=0;n<24;n++){
  const angle=n*2.4,d=.6+rd(n,7)*.97,r=.05+rd(n,9)*.1;
  const colours=id===3?['#ff9abe','#ffe5ef']:id===6?['#ffd866','#fc4e12']:['#bdfbff','#45ceff'];
  leaf(Math.cos(angle)*d*p,Math.sin(angle)*d*p-.7*phase,r,angle+5*phase,colours[n%2])
 }
 z.restore()
}

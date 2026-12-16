'use strict';
const attackArt=id=>voiceRedrawn(id)?wildlingSrc(id):id<=9?'first/'+id+'-pose.webp':'pose/'+id+'.webp';
const firstTales=[
 ['A leaf-eared cub that plants acorns in its sleep.','Its striped tail marks the path through the brambles.','It lowers a flowering crown so the smallest wildlings can pick fruit.'],
 ['The sparks in its sneeze light the workshop lamps.','The eggs in the kiln hatch to the hum of its glass belly.','Three pipes sound the warning before the mountain wakes.'],
 ['It can hear you whistle from the other side of the sea.','It weaves a lace of bubbles around sleeping shoals.','It digs its claws into the seabed and holds back the tide.']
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
 const all=starters.map(k=>'<button aria-pressed="'+(k===root)+'" onclick="showFirst('+k+','+j+')">'+ico(jewelIcons[affinity[k]])+types[affinity[k]]+'</button>').join('');
 const stages=Array.from({length:4},(_,k)=>{
  const n=root+Math.min(k,2),picture=k===3?awakeImg(final):wildlingSrc(n);
  return `<button aria-pressed="${k===j}" onclick="showFirst(${root},${k})"><img alt="" src="${picture}"><b>${k===3?'Awakened':names[n]}</b><small>${k===3?'3 turns':k?'Lv. '+ev[n-1]:'Starter'}</small></button>`
 }).join('');
 const call=ib('sound','cry('+id+',true)','Hear '+names[id]+' call');
 const select=mode==='choose'?btn('Return with '+names[root],'returnToChoice('+root+')','primary wide'):'';
 const title=awake?awakenedTitle(id):names[id];
 const skill=moves['s'+id];
 const details=awake?'Win the Last Lantern in Bellhaven. Use four Harmony notes for three turns of extra power.':firstTales[(root-1)/3][j];
 const move=awake?names[id]+' · Awakening':skill.name+' · '+fxInfo[skill.fx];
 modal('Starter evolutions',`<article class="firstBook" style="--shine:${accents[t]};--vista:url(first/vista${final}.webp)">
 <div class="firstTabs">${all}</div>
 <section class="firstScene"><div class="firstMist"></div>
 <img src="${awake?awakeImg(id):wildlingSrc(id)}" alt="${title}" class="firstPortrait${awake?' sunfire':''}"${!awake||id===6?voiceTag(id,awake?'sing':'idle'):''}>${!awake?'<img class="firstStrike"'+(voiceRedrawn(id)?voiceTag(id,'attack'):'')+' alt="" src="'+attackArt(id)+'">':''}
 <div class="firstCaption"><h2>${title}</h2>${awake?'':`<button onclick="firstStrike(this,${id})" aria-pressed="false">${ico('volt')} Attack</button>`}${call}</div></section>
 <div class="firstRow">${stages}</div>
 <div class="firstWords" aria-live="polite"><b>${move}</b><p>${details}</p></div>${select}</article>`,backTo)
}
function returnToChoice(id){if(mode!=='choose')return;closeUI();choose(id)}
function firstStrike(btn,id){
 const frame=btn.closest('.firstScene');
 const on=frame.classList.toggle('striking');
 btn.setAttribute('aria-pressed',String(on));
 btn.innerHTML=on?ico('heart')+' Rest':ico('volt')+' Attack';
 if(on){cry(id);if(!motionLow)frame.querySelector('.firstStrike').animate([{scale:.88,translate:'9% 4%'},{scale:1.08,translate:'-3% 0',offset:.53},{scale:1,translate:'0 0'}],{duration:430})}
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
  // Root choir rises in branching pairs. Pink blossom clusters break into petals.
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
  // Ocean hymn curls two matching wave crests over the opposing wildling.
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

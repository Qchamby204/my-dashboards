'use strict';
// The reveal lives inside the existing challenge prompt. Advancing, leaving,
// or loading an active battle never waits on an animation or starts combat twice.
function stageDebut(frame,o,r){
 const i=S.i,duo=!!o.keeper,still=motionLow||quick;
 $('panorama').dataset.shot='debut';
 frame.className='debutShot';
 frame.innerHTML='<canvas id="debutArt" width="1060" height="740" role="img" aria-label="'+(duo?areas[i].keeper+' and ':'Guardian ')+names[o.debut]+'"></canvas>';
 r.face='';r.cast=null;
 const plate=$('debutArt');
 if(!plate?.getBoundingClientRect)return true;
 const pics=[artLoad(wildlingSrc(o.debut)),artLoad(crestArt(i))];
 if(duo)pics.push(artLoad(storyPortrait(o.keeper,'',{expression:'resolved'},r.bg)));
 const line=r.n,valid=()=>r===reel&&r.n===line&&plate.isConnected;
 let began=null,finished=false;
 const act=t=>{
  if(!valid())return;
  if(began===null)began=t;
  const q=still?1:lim((t-began)/1260,0,1);
  paintOverture(plate.getContext('2d'),i,pics,q);
  if(q<1)requestAnimationFrame(act);else finished=true
 };
 function ready(){
  if(!valid())return;
  if(began===null&&pics[0].naturalWidth)act(performance.now());
  else if(finished)paintOverture(plate.getContext('2d'),i,pics,1)
 }
 for(const pic of pics)pic.onload=ready;
 pics[0].onerror=()=>{if(valid())frame.innerHTML=img(o.debut)};
 ready();return true
}
function paintOverture(z,i,[beast,crest,host],q){
 const w=1060,h=740,glint=gladeLight[i],gold='#ffdf87',duo=!!host;
 const smooth=x=>{x=lim(x,0,1);return x*x*(3-2*x)};
 const arrival=smooth((q-.12)/.58),land=smooth((q-.52)/.34),glow=smooth(q/.33);
 const phase=1-(1-q)**3,angle=phase*.43,px=duo?653:530,py=349;
 const spin=[-1,1,-1,1,-1,1,1,-1][i];
 const entry=[[0,-200],[208,65],[0,204],[-166,38],[216,-96],[-176,-40],[22,-232],[0,-120]][i];
 z.clearRect(0,0,w,h);z.save();z.translate(px,py);z.globalAlpha=glow;
 const g=z.createRadialGradient(0,0,20,0,0,475);
 g.addColorStop(0,'#ffffdc');g.addColorStop(.43,glint+'bf');g.addColorStop(.69,glint+'54');g.addColorStop(1,glint+'00');
 z.fillStyle=g;z.fillRect(-490,-490,980,980);
 const r=238+phase*59+Math.sin(q*Math.PI)*18;
 z.save();z.rotate(angle*spin);z.lineJoin='round';
 for(let j=0;j<48;j++){
  z.rotate(Math.PI/24);const big=j%6===0,mid=j%3===0;
  const len=big?74:mid?32:10;
  z.fillStyle=big?gold:mid?glint:'#fffae094';z.beginPath();
  z.moveTo(0,r+len);z.lineTo(big?13:5,r-8);z.lineTo(0,r-(big?38:14));z.lineTo(big?-13:-5,r-8);z.fill();
  if(mid){
   z.strokeStyle='#ffecab95';z.lineWidth=2.3;z.beginPath();z.moveTo(0,r-9);
   z.quadraticCurveTo(34,r-60,106,r-31);z.stroke()
  }
 }
 for(const [offset,width,colour] of [[0,3,'#fff2b7'],[-14,7,glint+'ca'],[-36,2,gold]]){
  z.beginPath();z.arc(0,0,r+offset,0,Math.PI*2);z.strokeStyle=colour;z.lineWidth=width;z.stroke()
 }
 z.restore();
 for(let j=0;j<30;j++){
  const a=rd(j,i+3)*6.28+angle*spin,d=100+rd(i+2,j)*148+phase*179;
  const size=rd(j,15)*11+5;
  z.save();z.translate(Math.cos(a)*d,Math.sin(a)*d*.75);z.scale(size,size);
  z.fillStyle=j%2?'#fffae5':glint;z.beginPath();
  for(let b=0;b<8;b++){const f=.7854*b,v=b%2?.28:1;z.lineTo(Math.sin(f)*v,Math.cos(f)*v*1.47)}
  z.closePath();z.fill();z.restore()
 }
 z.restore();
 function fit(pic,x,y,mw,mh,shadow,alpha=1,flip=false){
  if(!pic?.naturalWidth)return;
  const scale=Math.min(mw/pic.naturalWidth,mh/pic.naturalHeight),u=scale*pic.naturalWidth,v=scale*pic.naturalHeight;
  z.save();z.translate(x,y);if(flip)z.scale(-1,1);z.globalAlpha=alpha;z.shadowColor=shadow;z.shadowBlur=16;z.shadowOffsetY=9;
  z.drawImage(pic,-u*.5,-v,u,v);z.restore()
 }
 z.fillStyle='#0b143359';z.beginPath();z.ellipse(px,637,duo?246:297,39,0,0,Math.PI*2);z.fill();
 if(duo)fit(host,267-133*(1-phase),678,510,615,'#081331db',glow);
 const scale=.58+.42*arrival+.08*Math.sin(Math.PI*land);
 z.save();
 if(q<.72)z.filter='brightness('+(0.16+.84*smooth((q-.3)/.42))+')';
 fit(beast,px+entry[0]*(1-arrival),633+entry[1]*(1-arrival)-Math.sin(Math.PI*arrival)*43,(duo?666:764)*scale,(duo?493:561)*scale,'#071932cc',Math.max(.15,glow));
 z.restore();
 if(duo)fit(crest,270,688,144,144,'#24142cb8',land);
 else{
  z.save();z.translate(530,634);z.scale(1,.21);
  for(let j=0;j<2;j++){
   z.lineWidth=9-j*4;z.strokeStyle=j?'#fff6b4aa':glint;z.globalAlpha=glow;
   z.beginPath();z.ellipse(0,0,(264+94*land+j*30),211+j*28,0,0,Math.PI*2);z.stroke()
  }z.restore()
 }
}

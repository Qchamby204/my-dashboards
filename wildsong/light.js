'use strict';
// Coast light, trail markers and a continuous route on the island grid.
// Use the field's deterministic noise. Drawing must never roll an encounter.
const gladeLight=['#ffdb87','#8effe1','#ff8759','#abff83','#88edff','#aeeaff','#d6b0ff','#ffdf76'];
const sealGlow=['#ffc04b','#64eafa','#adff7e','#d4b2ff'];
function poolLight(x,y,r,col,alpha){
 if(x+r<0||y+r<0||x-r>innerWidth||y-r>innerHeight)return;
 c.save();c.globalAlpha*=alpha;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(.47,col+'68');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function pathLight(t,X,Y,u,steps){
 if(!steps?.length)return;
 c.save();c.lineCap=c.lineJoin='round';
 const points=[[X(tx,ty+.21),Y(ty+.21)]];
 const straight=fieldStride.trail(steps);
 let x=straight?tx:S.x,y=straight?ty:S.y;
 if(clock&&!straight)points.push([X(x,y+.21),Y(y+.21)]);
 const count=straight?Math.max(1,Math.ceil(Math.hypot(straight.x-x,straight.y-y))):steps.length;
 for(let i=0;i<count;i++){
  if(straight){
   x=tx+(straight.x-tx)*(i+1)/count;y=ty+(straight.y-ty)*(i+1)/count
  }else{x+=dirs[steps[i]][0];y+=dirs[steps[i]][1]}
  points.push([X(x,y+.21),Y(y+.21)]);
  if(points.length>Math.max(innerWidth,innerHeight)/u*2+6)break
 }
 // Round each bend so the line follows the path into the next junction.
 c.beginPath();c.moveTo(...points[0]);
 for(let j=1;j<points.length-1;j++){
  const [a,b]=points[j],[e,f]=points[j+1];
  c.quadraticCurveTo(a,b,(a+e)/2,(b+f)/2)
 }
 c.lineTo(...points.at(-1));
 const width=lim(.12*u,3.5,5.5);
 for(let [ink,w] of [['#232749df',width+3],['#de7425',width+1.4],['#ffe495',width]]){
  c.strokeStyle=ink;c.lineWidth=w;c.stroke()
 }
 c.lineWidth=width*.77;c.setLineDash([u*.33,u*.83]);c.lineDashOffset=-(t*.0025%1.16)*u;
 c.strokeStyle='#fffef0';c.stroke();c.setLineDash([]);
 for(let j=1;j<points.length;j++){
  const [a,b]=points[j];
  if(a<0||a>innerWidth||b<0||b>innerHeight)continue;
  if(j===points.length-1||j%3===0||(!straight&&steps[j-1]!==steps[j])){
   const [px,py]=points[j-1];
   c.save();c.translate(a,b);c.rotate(Math.atan2(b-py,a-px));
   const r=lim(u*.2,6,10);
   c.fillStyle='#fffac0';c.lineWidth=1.7;c.strokeStyle='#844c22';
   c.beginPath();c.moveTo(r,0);c.lineTo(-r*.7,r);c.lineTo(-r*.22,0);c.lineTo(-r*.7,-r);c.closePath();c.stroke();c.fill();c.restore()
  }
 }
 c.restore()
}
function trailFocus(p,t,x,y,u){
 const beat=.5+.5*Math.sin(t*.0037),r=u*lim(p.w*.48,.7,1.37);
 c.save();c.translate(x,y-u*.07);
 poolLight(0,0,r*1.32,'#ffd25d',.43);
 c.scale(1,.31);
 for(const [d,col,w] of [[1,'#783d29',4],[1,'#fff7bf',2.45],[1.16,'#ffdc78',1.2]]){
  c.beginPath();c.arc(0,0,r*d,0,7);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 c.restore();
 for(let j=0;j<3;j++){
  const a=t*.0011+j*2.094;
  watchSpark(x+Math.cos(a)*r*1.16,y+Math.sin(a)*r*.35-u*.08,u*(.055+.04*beat),'#fffacc')
 }
}
// The same constellation is carved into each vault. Its lights reflect only
// seals actually earned and stay lit if you leave or load a save.
function vaultFloor(t,X,Y,U,view){
 const hue=gladeLight[S.i],order=sealOrder(),lit=order.filter(k=>has('seal'+k+'-')).length;
 const w=innerWidth,h=innerHeight;
 c.save();
 if(!view){c.fillStyle='#0a183c30';c.fillRect(0,0,w,h)}
 const at=y=>view?view.scale(y):U;
 const reachX=w/U/(view?1:2)+1,reachY=h/U/2+(view?9:1);
 for(let y=Math.max(0,Math.floor(camY-reachY));y<Math.min(H,camY+reachY);y++){
  if(view&&(y<view.top+2||y>view.bottom+1))continue;const u=at(y);
  for(let x=Math.max(0,Math.floor(camX-reachX));x<Math.min(W,camX+reachX);x++){
   let k=terrain(x,y),q=rd(x,y);
   if(k==='~'&&q>.82){
    const pulse=Math.sin(t*.0017+x*1.9+y);
    c.fillStyle=hue+'9e';c.fillRect(X(x,y),Y(y+pulse*.11),u*(.18+.08*pulse),1.2)
   }
   if(k!==':'||q>.16)continue;
   const cx=X(x,y),cy=Y(y),s=u*.15;
   c.save();c.translate(cx,cy);c.scale(1,.62);c.rotate(Math.PI/4);
   c.lineWidth=1.25;c.strokeStyle='#13315072';c.strokeRect(-s,-s,s*2,s*2);
   c.fillStyle=lit?hue+'ba':'#ffedbf66';c.fillRect(-s*.54,-s*.54,s*1.08,s*1.08);c.restore()
  }
 }
 for(const p of landmarks){
  if(!/^seal[0-3]$/.test(p.id)&&!['spring','heart','exit','mural','tunnel','deepLift'].includes(p.id))continue;
  if(view&&!view.visible(p.y))continue;const u=at(p.y);
  const n=Number(p.id.at(-1)),key=Number.isInteger(n),active=key&&has(p.id+'-');
  if(key)sealStone(X(p.x,p.y+.39),Y(p.y+.39),u,n,active);
  poolLight(X(p.x,p.y),Y(p.y-.4),u*(key&&active?3.7:2.6),key?sealGlow[n]:hue,key&&!active?.28:.56)
 }
 // A light for every seal, set into the stone near the entrance.
 const a=X(17,21),b=Y(21),u=at(21);
 c.translate(a,b);
 for(let j=0;j<order.length;j++){
  const n=order[j],lit=has('seal'+n+'-'),r=(j-(order.length-1)/2)*.58;
  c.save();c.translate(u*r,u*r*r*.3);c.rotate(Math.PI/4);
  c.fillStyle='#152440';c.fillRect(-u*.16,-u*.16,u*.32,u*.32);
  c.strokeStyle=lit?'#fffac2':'#ffd490';c.strokeRect(-u*.16,-u*.16,u*.32,u*.32);
  c.fillStyle=sealGlow[n]+(lit?'ff':'60');c.fillRect(-u*.1,-u*.1,u*.2,u*.2);c.restore()
 }
 c.restore()
}
function showSeal(p,t,x,y,u){
 const n=Number(p.id.at(-1)),lit=has(p.id+'-'),now=taskId()===p.id;
 const ink=lit||now?sealGlow[n]:'#bacbd2';
 const r=Math.min(p.w*u*.46,p.h*u*.35),a=t*.0008;
 c.save();c.translate(x,y-u*1.12-(motionLow?0:Math.sin(a*3)*u*.048));
 c.scale(r,r);
 if(lit||now){
  const glass=c.createLinearGradient(0,-3,0,1);
  glass.addColorStop(0,ink+'00');glass.addColorStop(1,ink+'85');c.fillStyle=glass;
  c.beginPath();c.moveTo(-1.12,-3);c.lineTo(1.12,-3);c.lineTo(.53,1.5);c.lineTo(-.53,1.5);c.fill()
 }
 const ring=(r,col,w)=>{c.beginPath();c.arc(0,0,r,0,7);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 c.beginPath();c.arc(0,0,.93,0,7);c.fillStyle='#122440';c.fill();
 ring(.94,'#352537',.18);ring(.94,lit?'#fff3af':'#dcac66',.095);ring(.78,ink,.035);
 c.save();c.rotate(a*.4);c.setLineDash([.03,.15]);ring(.855,ink,.05);c.restore();
 c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=.09;c.lineCap='round';
 if(n===0){
  ring(.28,ink,.12);
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,.44);c.lineTo(0,.6);c.stroke()}
 }else if(n===1){
  c.beginPath();c.moveTo(0,-.61);c.bezierCurveTo(.15,-.36,.49,.04,.39,.3);
  c.bezierCurveTo(.23,.78,-.6,.52,-.37,.02);c.closePath();c.fill();
  c.beginPath();c.arc(0,.16,.24,.55,1.95);c.strokeStyle='#17607c';c.stroke()
 }else if(n===2){
  c.beginPath();c.moveTo(.48,-.49);c.quadraticCurveTo(-.7,-.44,-.38,.38);c.quadraticCurveTo(.5,.63,.48,-.49);c.fill();
  c.beginPath();c.moveTo(-.49,.49);c.lineTo(.19,-.2);c.strokeStyle='#315639';c.stroke()
 }else{
  c.beginPath();c.arc(0,0,.52,-1.55,0.23,true);c.quadraticCurveTo(-.23,.22,0,-.52);c.fill();
  c.beginPath();c.moveTo(.34,-.45);c.lineTo(.34,-.13);c.moveTo(.2,-.29);c.lineTo(.48,-.29);c.stroke()
 }
 c.restore();
 if(lit||now)for(let j=0;j<4;j++){
  const z=a+j*1.57;
  watchSpark(x+Math.cos(z)*r*1.17,y-u*1.12+Math.sin(z)*r*1.15,r*.16,ink)
 }
}
function eveningMist(t,X,Y,u){
 const w=innerWidth,h=innerHeight,accent=gladeLight[S.i],vault=S.area==='vault';
 c.save();
 if(vault||S.i===3||S.i===5||S.i===6){
  const light=c.createLinearGradient(w*.24,0,w*.55,h*.74);
  light.addColorStop(0,accent+(vault?'46':'18'));light.addColorStop(1,accent+'00');
  c.fillStyle=light;
  for(let j=0;j<4;j++){
   const x=w*[.04,.12,.42,.51][j]+u*Math.sin(.00023*t+.4*j)*.36,r=w*(j%2?.033:.072);
   c.beginPath();c.moveTo(x,0);c.lineTo(x+r,0);c.lineTo(x+r*3+w*.22,h*.75);c.lineTo(x+w*.2,h*.75);c.fill()
  }
 }
 if(vault){
  const glow=c.createRadialGradient(w*.5,h*.5,u*1.6,w*.5,h*.5,Math.max(w,h)*.61);
  glow.addColorStop(0,'#09193500');glow.addColorStop(.62,'#0919352e');glow.addColorStop(1,'#051434cd');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  poolLight(w*.5,h*.48,u*3.2,accent,.14);
  for(let j=0;j<28;j++){
   const x=(rd(j,86)*w+t*.008)%w,y=(rd(j,43)*h+h-(t*.014)%h)%h;
   const v=.5+.5*Math.cos(t*.003+j*12);
   if(j%6===0)watchSpark(x,y,v*3.6,accent);
   else{c.beginPath();c.arc(x,y,.65+v*1.7,0,7);c.fillStyle=accent+'ab';c.fill()}
  }
 }
 c.restore()
}
function drawFieldLabels(tags,focus,t,u){
 const dist=p=>Math.hypot(p.x-tx,p.y-ty);
 const rank=p=>p.id===focus?.id?-20:dist(p)-(p.sight!==undefined||p.print!==undefined?2:0);
 const moving=clock||path.length;
 const max=moving?1:innerHeight<=520||innerWidth<620?2:4;
 for(const [p,x,y] of tags.sort((a,b)=>rank(a[0])-rank(b[0]))){
  if(hitSigns.length>=max)break;
  const main=p.id===focus?.id,d=dist(p);
  const important=p.living!==undefined||p.trainer!==undefined||p.sight!==undefined||p.print!==undefined||p.cache!==undefined;
  if(!main&&(moving||d>(important?5.7:3.05)))continue;
  const done=p.living!==undefined&&livingWorld.done(p.living)||p.trainer!==undefined&&has('trainer'+p.trainer+'-')||p.id.startsWith('seal')&&has(p.id+'-');
  const s=(done?'✓ ':'')+p.label;
  const size=lim(Math.round(u*.26),main?15:13,main?18:16);
  c.font='bold '+size+'px Nunito, sans-serif';
  const w=c.measureText(s).width+(main?40:19),h=size+(main?13:10);
  signLabel(p,x,y+(main&&!motionLow?Math.sin(t*.004)*2:0),s,w,h,main)
 }
}
// Pleated paper with a brass collar and a short silk tassel.
function lanternPaper(d,honey,night){
 c.scale(d,d);
 const paper=c.createRadialGradient(-.18,.85,.05,0,1.07,1.07);
 paper.addColorStop(0,honey||night?'#fffccd':'#ffdc79');
 paper.addColorStop(.52,honey?'#ffd458':night?'#ffad37':'#fc6241');
 paper.addColorStop(1,honey?'#bb541d':'#982034');
 c.strokeStyle='#562739';c.lineWidth=.13;c.fillStyle=paper;
 c.beginPath();c.ellipse(0,1.1,.83,1,0,0,7);c.fill();c.stroke();
 c.lineWidth=.065;c.strokeStyle='#80263882';
 for(const a of [.53,.85,1.19,1.51]){
  const x=Math.sqrt(1-(a-1.1)**2)*.83;
  c.beginPath();c.moveTo(-x,a);c.quadraticCurveTo(0,a+.25,x,a);c.stroke()
 }
 c.fillStyle='#a33129';c.fillRect(-.09,2,.18,.64);
 c.fillStyle='#ffcc6c';c.fillRect(-.14,2.32,.28,.12);
 for(const k of [.03,1.92]){
  c.fillStyle='#512632';c.fillRect(-.5,k,1,.25);
  c.fillStyle='#ffbe5b';c.fillRect(-.39,k+.04,.56,.08)
 }
}
// Inlay the tile beneath a seal. Only its central pedestal obstructs travel.
function sealStone(x,y,u,n,active){
 const ink=sealGlow[n],ready=active||taskId()==='seal'+n;
 c.save();c.translate(x,y);c.scale(u,u*.48);
 const disk=(r,fill,stroke,line=.04)=>{
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
 };
 disk(1.46,'#13385062','#f9efb454');
 disk(1.21,ink+'28','#24344893');
 c.save();c.rotate(Math.PI/8);
 for(let j=0;j<12;j++){
  c.rotate(Math.PI/6);
  c.beginPath();c.moveTo(1.2,0);c.lineTo(1.39,-.075);c.lineTo(1.53,0);c.lineTo(1.39,.075);c.closePath();
  c.fillStyle=j%3===0&&ready?'#fffad5':ink+'87';c.fill()
 }
 c.restore();
 c.save();c.translate(0,-.03);
 for(let j=0;j<8;j++){
  c.rotate(Math.PI/4);
  c.beginPath();c.moveTo(.55,0);c.quadraticCurveTo(.76,-.32,1.17,0);c.quadraticCurveTo(.76,.32,.55,0);
  c.fillStyle=active?ink+'ab':'#4d918e';c.fill();c.strokeStyle='#d7f5c4a6';c.lineWidth=.04;c.stroke()
 }
 c.restore();
 disk(.68,'#182c41','#142035',.1);c.translate(0,-.18);
 disk(.65,'#4a626b','#c99555',.07);disk(.51,'#233d53',ready?ink:'#a7aaa5',.06);
 if(ready)disk(.34,ink+'9c','#fff7bc');
 c.restore()
}
// Painted once into the ground canvas. Each port keeps its own motif when
// the camera pulls back or the player opens the map.
function islandInlay(z,i,ring){
 const [dark,gem,num]=[
  [],['#13627a','#79efef',9],['#792e26','#ff982a',8],['#1e593e','#addc5d',5],
  ['#29416d','#ffd252',4],['#365c91','#dbfaff',6],['#351d58','#eab8ff',7],['#a54e1e','#ffeb7b',12]
 ][i];
 ring(49,12,dark);ring(55,2,'#614030');ring(53,2,'#ffd583');ring(44,2,'#ffebbb');
 z.setLineDash([3,Math.PI*98/(num*3)-3]);ring(49,4,gem);z.setLineDash([]);
 z.fillStyle=dark+'ce';z.beginPath();z.arc(0,0,43,0,7);z.fill();
 ring(35,1.6,'#ffedb280');
 for(let j=0;j<num;j++){
  z.rotate(2*Math.PI/num);
  z.strokeStyle=gem;z.lineWidth=3;z.beginPath();z.moveTo(0,-7);
  if(i===1||i===3){
   z.quadraticCurveTo(-20,-26,0,-39);z.quadraticCurveTo(16,-24,0,-7);
   z.fillStyle=gem;z.fill();z.moveTo(0,-10);z.lineTo(0,-28);z.lineWidth=2;z.strokeStyle=dark
  }else if(i===4){
   z.lineTo(15,-25);z.lineTo(5,-22);z.lineTo(13,-37);z.lineTo(-10,-16);z.lineTo(-1,-16);z.closePath();z.fillStyle=gem;z.fill()
  }else if(i===5){
   z.lineTo(0,-40);for(const y of [-28,-16]){z.moveTo(-8,y-6);z.lineTo(0,y);z.lineTo(8,y-6)}
  }else if(i===6){
   z.bezierCurveTo(-13,-14,-12,-38,4,-39);z.bezierCurveTo(-3,-32,-5,-19,4,-16)
  }else{
   z.lineTo(-5,-17);z.lineTo(0,-40);z.lineTo(5,-17);z.closePath();z.fillStyle=gem;z.fill()
  }
  z.stroke()
 }
 ring(12,5,dark);ring(11,2,'#ffe399')
}

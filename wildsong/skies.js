'use strict';
// All effects are painted in existing world space. Simulation, collision,
// encounter rolls and the touch targets are independent of frame rate.
// Gold shafts and a rainbow: what a sunshower looks like from inside it.
function sunShower(t){
  const w=innerWidth,h=innerHeight;if(motionLow)t=0;
  const view=typeof coastlineCamera!=='undefined'?coastlineCamera.active:null,edge=view?view.edge:h*.24;
  c.save();c.globalCompositeOperation='screen';
  // Low gold light comes through the cloud in slow shafts.
  for(let j=0;j<6;j++){
   const v=Math.sin(t*.0005+j*1.7),x=w*(.02+j*.19)+v*10,r=w*(j%2?.075:.045),dx=w*.3;
   const g=c.createLinearGradient(x,0,x+dx,h*.85);
   g.addColorStop(0,'#ffe08a'+(j%2?'38':'2a'));g.addColorStop(.55,'#ffe9b01a');g.addColorStop(1,'#ffe9b000');
   c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+r,0);c.lineTo(x+r+dx,h*.85);c.lineTo(x+dx,h*.85);c.fill()
  }
  // The bow stands behind the island, faint at its feet.
  const R=w*.8,bx=w*.4,by=edge*.72+R,wide=Math.max(12,w*.05);
  c.beginPath();c.rect(0,0,w,edge+h*.05);c.clip();
  const bow=c.createRadialGradient(bx,by,R-wide,bx,by,R+wide);
  [['#8a5cff00',0],['#8a6cff88',.18],['#5fb4ff90',.34],['#7dffb090',.5],['#fff07a9c',.64],['#ffb05c96',.78],['#ff6f6f84',.88],['#ff6f6f00',1]].forEach(([k,n])=>bow.addColorStop(n,k));
  c.globalAlpha=.85+.1*Math.sin(t*.0007);c.fillStyle=bow;c.beginPath();c.arc(bx,by,R+wide,Math.PI,Math.PI*2);c.arc(bx,by,R-wide,Math.PI*2,Math.PI,true);c.fill();
  c.restore()
}
function coastAtmosphere(t,X,Y,u){
 const i=S.i,hour=coastHour(),sky=currentSky(),w=innerWidth,h=innerHeight;
 const dark=darkVoltridge(),cold=i===5,dusk=hour===3,late=hour===4;
 // Rain with the sun still out, except in a real storm.
 const shower=sky==='rain'&&!dark&&!stormLocked()&&i!==6;
 c.save();
 // Avoid double shading the dark village, the high tide and Gloam's lamps.
 const covered=dark||i===6||keyCoast()&&tideTurn()===2;
 const air=c.createLinearGradient(0,0,w*.37,h);
 air.addColorStop(0,shower?'#ffe9a830':sky==='rain'?'#112f66a6':dusk?'#ff85477e':late?'#14165430':hour===0?'#ffefaf46':'#ffefaa2b');
 air.addColorStop(.54,shower?'#fff4cc0c':sky==='rain'?'#1d448139':dusk?'#e252493b':late?'#19156914':'#fffcdf00');
 air.addColorStop(1,late?'#080d4570':dusk?'#4e285670':'#07193722');
 c.globalAlpha=covered?.43:1;c.fillStyle=air;c.fillRect(0,0,w,h);c.globalAlpha=1;
 if((late||dusk||sky==='rain'&&!shower)&&!dark){
  for(const key of ['shop','heal','home','studio','station','inn','worksite','gym','camp','port','bazaar']){
   const p=thingsMap.get(key);if(!p)continue;
   poolLight(X(p.x,p.y),Y(p.y-.77),u*1.83,'#ffb24f',late?.39:.22);
   poolLight(X(p.x,p.y),Y(p.y-.45),u*.44,'#fff0a2',late?.46:.19)
  }
 }
 if(shower)sunShower(t);
 if(sky==='rain'){
  c.lineWidth=1.18;c.strokeStyle=shower?'#fffbe6b8':'#daf6ffa0';c.lineCap='round';
  if(!motionLow){
   c.beginPath();
   for(let k=0;k<74;k++){
    const y=(rd(k,49)*h+t*(.42+.21*rd(k,3)))%(h+30)-15,x=(w*rd(28,k)+w-t*.12%w)%w;
    c.moveTo(x,y);c.lineTo(x-4,y+9+8*rd(41,k))
   }
   c.stroke()
  }
  for(let k=0;k<17;k++){
   const v=(t*.0016+rd(k,35))%1,x=rd(k,15)*w,y=rd(5,k)*h;
   c.globalAlpha=(1-v)*.8;c.beginPath();c.ellipse(x,y,(v+.12)*u*.42,(v+.12)*u*.13,0,0,7);c.stroke()
  }
 }else if(sky==='mist'){
  for(let k=0;k<5;k++){
   const y=(rd(k,51)*h+Math.sin(.0006*t+k)*17);
   c.save();c.translate(((t*.016+rd(k,9)*w*1.8)%(w*1.8))-.4*w,y);
   c.scale(1,.19);
   const f=c.createRadialGradient(0,0,0,0,0,.64*w);
   f.addColorStop(0,'#dfedff27');f.addColorStop(1,'#fff0');c.fillStyle=f;c.fillRect(-w,-w,w*2,w*2);c.restore()
  }
 }else if(sky==='wind'){
  for(let j=0;j<5;j++){
   const v=(t*.00039+rd(28,j))%1,y=(rd(44,j)*.8+.1)*h;
   c.globalAlpha=.58*Math.sin(Math.PI*v);c.strokeStyle='#fffde1';c.lineWidth=1.8;c.beginPath();
   const x=v*(w+230)-140;
   c.moveTo(x,y);c.bezierCurveTo(x+40,y+6,x+70,y-23,x+94,y-19);
   c.bezierCurveTo(x+113,y-16,x+91,y+2,x+88,y-12);c.stroke()
  }
 }else if(sky==='sun'||sky==='night'&&cold){
  const aurora=late&&cold;
  c.save();c.globalCompositeOperation='screen';
  for(let j=0;j<(aurora?24:7);j++){
   const x=aurora?w*j/23:w*rd(j,75),v=Math.sin(t*.00061+j*.33),r=aurora?w*.054:w*(j%2?.047:.026);
   const low=h*(aurora?.256+v*.107:.82),dx=aurora?-w*.095:w*.26;
   const g=c.createLinearGradient(x,0,x+dx,low);
   g.addColorStop(0,aurora?j<12?'#6efbc57b':'#8f9aff7b':'#ffeb9c40');g.addColorStop(1,'#fff0');
   c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+r,0);c.lineTo(x+r+dx+v*18,low);c.lineTo(x+dx+v*18,low);c.fill()
  }
  c.restore()
 }
 if(!motionLow&&['snow','embers','leaves','sparks','night'].includes(sky)){
  const up=['embers','sparks','night'].includes(sky),leaf=sky==='leaves';
  const col={snow:'#fbffff',embers:'#ffb056',leaves:'#c1ff76',sparks:'#fff57c',night:gladeLight[i]}[sky];
  const count=sky==='snow'?66:late?21:34;
  for(let k=0;k<count;k++){
   const rate=.025+.055*rd(k,i+47),x=(rd(k,24)*w+t*rate*.38+Math.sin(t*.001+k*2)*13+w)%w;
   const wave=t*.003+k*12,y=(rd(16,k)*h+t*rate*(late?.3:1))%h,py=up?h-y:y;
   const r=1.3+rd(k,34)*2.2;
   c.globalAlpha=.61+.33*Math.cos(wave);
   if((late||up)&&k%5===0)watchSpark(x,py,r*1.55,col);
   else{c.beginPath();c.ellipse(x,py,r*(leaf?2:1),r*(leaf?.61:up?.45:1),wave*.4,0,7);c.fillStyle=col;c.fill()}
  }
 }
 c.restore()
}
// A small piece of the resident's day follows them across the square.
function residentProp(p,x,y,u,t){
 if(Math.hypot(S.x-p.x,S.y-p.y)<.85)return;
 const n=coastHour(),im=n===1?townArt.barrels:townArt.flowers;
 c.save();c.translate(x,y);c.scale(u,u);
 if(n===2){
  c.lineWidth=.047;c.strokeStyle='#442e36';c.beginPath();c.moveTo(.31,-.58);c.lineTo(.31,-2.06);c.stroke();
  for(let j=0;j<4;j++){
   c.fillStyle=j%2?'#fff4ce':'#de614c';c.beginPath();c.moveTo(.31,-2.12);
   const a=-.66+j*.45;c.quadraticCurveTo(a+.24,-2.11,a,-1.71);
   c.quadraticCurveTo(a+.23,-1.83,a+.45,-1.71);c.quadraticCurveTo(a+.43,-2.04,.31,-2.12);c.fill();c.stroke()
  }
 }else if(n===4){
  c.translate(.44,-1.09);c.rotate(.085*Math.cos(t*.003));lanternPaper(.21,true,true)
 }else if(n===3){
  c.fillStyle='#fff2ce';c.strokeStyle='#683626';c.lineWidth=.03;
  c.translate(.45,-.66+Math.sin(t*.003)*.06);c.rotate(.22);c.fillRect(-.29,-.19,.58,.38);c.strokeRect(-.29,-.19,.58,.38);
  c.beginPath();c.moveTo(-.28,-.19);c.lineTo(0,.04);c.lineTo(.28,-.19);c.stroke();c.fillStyle='#cc3c2e';c.beginPath();c.arc(0,.015,.071,0,7);c.fill()
 }else if(im?.naturalWidth)c.drawImage(im,.11,-.58,.82,.56);
 c.restore()
}
function paintNest(p,t,x,y,u){
 const here=nestOpen(),done=has('nestSong'),creature=wildArt[p.mon];
 const r=motionLow?0:Math.sin(t*.004),ink=gladeLight[S.i];
 if(here)poolLight(x,y-.53*u,u*1.25,ink,.49);
 if(here&&!done){
  const cycle=motionLow?.28:t*.00077%1;
  c.save();c.globalAlpha=1-cycle;c.lineWidth=1.8;c.strokeStyle='#fff7aa';
  c.beginPath();c.ellipse(x,y-.07*u,u*(.77+cycle*.61),u*(.21+cycle*.24),0,0,7);c.stroke();c.restore()
 }
 c.save();c.translate(x,y);c.scale(u,u);
 c.fillStyle='#1c213857';c.beginPath();c.ellipse(0,-.08,.81,.24,0,0,7);c.fill();
 const straw=c.createRadialGradient(0,-.42,.16,0,-.42,.65);
 straw.addColorStop(0,'#452032');straw.addColorStop(.65,'#a25927');straw.addColorStop(1,'#e59a3c');
 c.fillStyle=straw;c.lineWidth=.065;c.strokeStyle='#653528';c.beginPath();c.ellipse(0,-.34,.69,.36,0,0,7);c.fill();c.stroke();
 if(here||done){
  if(creature?.naturalWidth){
   const a=.99/Math.max(creature.naturalWidth,creature.naturalHeight),ww=a*creature.naturalWidth,hh=a*creature.naturalHeight;
   c.drawImage(creature,(done?-.23:0)-ww/2,-hh-.26-r*.043,ww,hh);
   if(done){c.save();c.translate(.34,-.24+r*.037);c.scale(-.66,.66);c.drawImage(creature,-ww/2,-hh,ww,hh);c.restore()}
  }
 }else{
  for(const d of [-1,1]){
   c.fillStyle=d===1?'#ffffce':ink;c.beginPath();c.ellipse(.19*d,-.61,.2,.28,d*.3,0,7);c.fill();c.stroke()
  }
 }
 for(let j=0;j<12;j++){
  const a=j*.25+.1;c.strokeStyle=j%2?'#ffe795':'#bd7637';c.lineWidth=.078;c.beginPath();
  c.moveTo(.61*Math.cos(a),-.31+.15*Math.sin(a));c.lineTo(.74*Math.cos(a+.26),-.36+.22*Math.sin(a));c.stroke()
 }
 c.restore();
 if(here&&!done){
  watchSpark(x+u*.56,y-u*(1.2+r*.13),u*.22,'#fff09a');
  watchSpark(x-u*.52,y-u*(.95-r*.09),u*.12,'#fffef2')
 }
}
// Draw from the creature's own local ground shadow. Feeding, shelter and
// weather reactions stop when the player comes close enough to be noticed.
function forage(p,sky,beat,u,h,flip,looks,doze,featured){
 const type=affinity[p.mon],v=motionLow?.5:Math.sin(beat*2.6)*.5+.5;
 if(has('nestSong')&&p.mon===sideJobs[S.i][2]){
  const pic=wildArt[p.mon],k=.65*u/Math.max(pic.naturalWidth,pic.naturalHeight);
  const w=pic.naturalWidth*k,height=pic.naturalHeight*k;
  c.save();c.translate(u*(flip?-1:1)*(.68+.13*v),0);
  c.fillStyle='#1327475e';c.beginPath();c.ellipse(0,0,w*.42,.07*u,0,0,7);c.fill();
  if(flip)c.scale(-1,1);
  c.drawImage(pic,-w/2,-height-(doze?0:v*v*u*.17),w,height);c.restore()
 }
 if(featured&&!doze)watchSpark(u*.5,-h-.08*u,u*(.1+.09*v),gladeLight[S.i]);
 if(looks||doze)return;
 c.save();c.scale((flip?1:-1)*u,u);
 const water=type===3||sky==='rain';
 if(water){
  for(let j=0;j<2;j++){
   const q=(beat*.54+j*.5+22)%1;c.globalAlpha=.92-.79*q;c.strokeStyle='#b6fbff';c.lineWidth=.043;
   c.beginPath();c.ellipse(.26,-.01,.37+.41*q,.09+.12*q,0,0,7);c.stroke()
  }
 }else if(type===1||sky==='leaves'||sky==='wind'||type===4){
  c.translate(.59+.15*v,-.21-v*.47);c.rotate(-.72+v*.34);c.fillStyle=sky==='wind'?'#ffe279':'#c3f35a';
  c.beginPath();c.ellipse(0,0,.2,.091,0,0,7);c.fill();c.strokeStyle='#4d8127';c.lineWidth=.029;c.beginPath();c.moveTo(-.19,0);c.lineTo(.19,0);c.stroke()
 }else if(sky==='snow'||type===7){
  c.fillStyle='#edfaff';c.beginPath();c.arc(.43+.25*v,-.14,.18,0,7);c.fill()
 }else if(type===2||type===5||sky==='embers'||sky==='sparks'||sky==='night'){
  for(let j=0;j<3;j++){
   const q=(beat*.47+j/3+12)%1;c.fillStyle=type===2?'#ffd072':gladeLight[S.i];c.beginPath();
   c.arc(.43+.34*q,-.12-q*.86,.078*(1-q)+.024,0,7);c.fill()
  }
 }else{
  c.fillStyle='#ee4f4a';c.strokeStyle='#773a32';c.lineWidth=.04;c.beginPath();c.arc(.61,-.12,.131,0,7);c.fill();c.stroke();
  c.fillStyle='#fff6bb';c.beginPath();c.arc(.57,-.15,.038,0,7);c.fill()
 }
 c.restore()
}

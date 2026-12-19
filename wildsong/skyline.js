'use strict';
// Panorama coordinates are taken from the eight 1774 × 439 paintings.
// These accents are purely visual, so a paused frame can also be used in
// a story scene without instantiating the field, player or weather clock.
const skylineMotion=(()=>{
 const {sin,cos,PI}=Math,turn=2*PI;
 const cycle=n=>n-Math.floor(n);
 const envelope=n=>Math.min(1,n*7,(1-n)*7);
 function paint(z,time,i,rect,{hour=1,weather='sun',dark=false,still=false}={}){
  const {x,y,width,height}=rect;
  if(!(width>0&&height>0))return;
  const t=still?3.6:time/1000;
  const sx=width/1774,sy=height/439,ratio=sy/sx;
  const rain=weather==='rain',night=hour===4||weather==='night'&&hour!==3,dusk=hour===3;
  const speed=weather==='wind'?1.32:rain?1.19:1;
  const left=-x/sx,right=left+(z.canvas?.width||width)/sx; // Conservative on HiDPI.
  const seen=(cx,r)=>cx+r>=left&&cx-r<=right;
  z.save();z.translate(x,y);z.scale(sx,sy);
  z.beginPath();z.rect(0,0,1774,439);z.clip();z.lineCap='round';z.lineJoin='round';
  function fill(ink){z.fillStyle=ink;z.fill()}
  function stroke(ink,w){z.strokeStyle=ink;z.lineWidth=w;z.stroke()}
  function oval(x,y,w,h,ink,r=0){
   z.beginPath();z.ellipse(x,y,w,h,r,0,turn);fill(ink)
  }
  function line(x,y,u,v,ink,size){
   z.beginPath();z.moveTo(x,y);z.lineTo(u,v);stroke(ink,size)
  }
  function glow(x,y,size,ink,strength){
   if(strength<=0||!seen(x,size))return;
   const g=z.createRadialGradient(x,y,0,x,y,size);
   g.addColorStop(0,ink);g.addColorStop(1,ink+'00');
   z.save();z.globalAlpha*=strength;z.fillStyle=g;z.fillRect(x-size,y-size,size*2,size*2);z.restore()
  }
  function star(x,y,r,colour){
   if(r<1||!seen(x,r))return;
   z.save();z.translate(x,y);z.scale(r*ratio,r);z.beginPath();
   z.moveTo(0,-1);z.quadraticCurveTo(.04,-.08,.82,0);z.quadraticCurveTo(.06,.07,0,1);
   z.quadraticCurveTo(-.05,.1,-.82,0);z.quadraticCurveTo(-.06,-.06,0,-1);fill(colour);z.restore()
  }
  // Graduated atmospheric colour falls off where the painting meets the
  // playable terrain. The rain and street lights are painted by the field.
  const veil=dark?'#0b153bd1':night&&i!==6?'#0a1658a8':rain?'#19356b83':dusk&&i!==6?'#ee714a43':weather==='mist'?'#dae9ff34':'';
  if(veil){
   const wash=z.createLinearGradient(0,0,0,400);
   wash.addColorStop(0,veil);wash.addColorStop(.6,veil.slice(0,7)+(dark?'b6':'46'));wash.addColorStop(1,veil.slice(0,7)+'00');
   z.fillStyle=wash;z.fillRect(0,0,1774,400)
  }
  // Wing joints lead the tips on a downstroke. The formation also banks
  // during glides so that the silhouettes never flap in lockstep.
  function flock(x,y,n,scale,colour,bat=false){
   for(let k=0;k<n;k++){
    const a=t*speed*(bat?12:6.7)+k*2.3,side=k%2?1:-1;
    const u=x-k*45*ratio,v=y+side*(13+k*6)+9*sin(t*1.3+k*.8);
    if(!seen(u,68))continue;
    const wing=bat?1:Math.max(0,Math.min(1,sin(t*1.65+k*.4)*1.6+.35));
    const lift=wing*sin(a),tip=wing*sin(a-.65);
    const s=scale*(1-k*.105);
    z.save();z.translate(u,v);z.scale(ratio*s,s);z.rotate(.18*cos(t*1.24+k));
    for(const sign of [-1,1]){
     z.save();z.scale(sign,1);z.beginPath();z.moveTo(-1,2);
     z.quadraticCurveTo(7,-6+lift*7,12,-5+lift*8);
     z.quadraticCurveTo(20,-3+tip*9,25,-1+tip*15);
     if(bat){
      z.quadraticCurveTo(15,tip*10,14,4+lift*8);z.quadraticCurveTo(9,1+lift*7,6,5+lift*3)
     }else z.quadraticCurveTo(14,-4+lift*8,9,-1+lift*6);
     z.lineTo(1,4);z.closePath();fill(colour);
     if(!bat)stroke('#26487388',1.2);
     z.restore()
    }
    oval(1,2,5,2.5,colour);z.restore()
   }
  }
  function crossing(period,y,count,size,ink,bat=false){
   const a=cycle(t/period*speed+.51);
   flock(-80+a*(1850+count*45),y+25*sin(a*turn),count,size,ink,bat)
  }
  function sail(x,y,size,colour){
   if(!seen(x,72))return;
   z.save();z.translate(x,y+2*sin(t*2.6));z.scale(size*ratio,size);
   for(let k=0;k<6;k++){
    const a=cycle(t*.6+k/6);
    line(-18-62*a,1+6*a,-10-62*a,1+5*a,'#f9ffffcd',2*(1-a))
   }
   z.rotate(.044*sin(t*2));
   line(0,-56,0,-4,'#56344a',2);
   z.beginPath();z.moveTo(-3,-51);z.quadraticCurveTo(-27,-29,-24,-12);z.lineTo(-3,-10);z.closePath();fill('#fff2c7');stroke('#2e6688',1);
   z.beginPath();z.moveTo(3,-48);z.quadraticCurveTo(26,-27,28,-13);z.lineTo(3,-10);z.closePath();fill(colour);stroke('#fff1b9',1.8);
   z.beginPath();z.moveTo(0,-56);z.lineTo(-15,-51+sin(t*6)*2);z.lineTo(0,-49);fill(colour);
   z.beginPath();z.moveTo(-28,-7);z.quadraticCurveTo(4,-4,33,-10);z.lineTo(22,0);z.lineTo(-16,1);z.closePath();fill('#473658');stroke('#ffdea2',1.5);
   if(night||dusk)glow(5,-8,20,'#ffdd76',.9);
   z.restore()
  }
  function surf(x,y,w){
   for(let k=0;k<13;k++){
    const a=cycle(k*.379+.076*t),u=x+a*w,v=y+10*sin(k*2.46);
    if(!seen(u,30))continue;
    const r=.5+.5*sin(t*2.93+k);
    line(u-9*r,v,u+11*r,v,'#fffdd9b3',.5+r*2);
    if(k%4===0)star(u,v,12*r*r,'#ffffda')
   }
  }
  function lanternTower(){
   const a=t*.743+.12,r=sin(a),glare=Math.pow(Math.max(0,cos(a)),8);
   const x=1047,y=80;
   // Foreshortening and the apparent width of the beam track its yaw.
   if(Math.abs(r)>.04){
    z.save();z.translate(x,y);z.scale(Math.sign(r),1);
    const d=Math.abs(r)*820,h=41+17*cos(a),l=42+cos(a)*49;
    const beam=z.createLinearGradient(0,0,d,0);
    beam.addColorStop(0,'#ffffed');beam.addColorStop(.34,'#fff3aeca');beam.addColorStop(1,'#fff8b400');
    z.globalAlpha*=Math.min(1,Math.abs(r)*5)*(rain||night?.32:.195);
    for(const spread of [1.4,1.17,1,.59]){
     z.beginPath();z.moveTo(0,-9);z.lineTo(d,l-h*spread);z.lineTo(d,l+h*spread);z.lineTo(0,9);z.closePath();fill(beam)
    }
    z.restore()
   }
   glow(x,y,58+56*glare,'#ffd155',.64+.31*glare);
   glow(x,y,22+24*glare,'#fffee0',.98);
   star(x,y,19+37*glare,'#fffff7');
   const aBoat=cycle(.29+t*speed/22);
   z.save();z.globalAlpha*=envelope(aBoat);sail(1244+485*aBoat,311+10*sin(aBoat*5),.82,'#db5446');z.restore();
   surf(1210,306,490);
   crossing(22,128,4,.92,rain?'#284367':'#ffffee')
  }
  function coral(){
   const u=cycle(t*speed/35+.38);
   z.save();z.globalAlpha*=envelope(u);sail(648+590*u,297,.94,'#196bbc');z.restore();
   surf(660,303,540);
   // Pearlescent droplets travel up the reversed tide to the suspended city.
   for(let k=0;k<17;k++){
    const a=cycle(t*.245+k*.618),x=888+(1-a)*66*cos(k*4+5*a),y=293-143*a;
    const size=(2+k%5)*Math.sin(PI*a);
    oval(x,y,size,size,'#a4faff93');oval(x-size*.23,y-size*.4,size*.4,size*.4,'#fffef4')
   }
   glow(888,238,42,'#a0fbff',.54);star(888,245,19+6*sin(4*t),'#fffce8');
   for(let k=0;k<3;k++){
    const a=cycle(t*.092-k*.063+.14);
    if(a>.36)continue;
    const b=a/.36,x=880+203*b-k*21,y=319-(62-k*10)*sin(b*PI);
    z.save();z.translate(x,y);z.scale(ratio*.76,.76);z.rotate(-.92*cos(b*PI));
    z.globalAlpha*=envelope(b);
    z.beginPath();z.moveTo(21,0);z.quadraticCurveTo(13,-7,4,-7);z.lineTo(-7,-15);z.lineTo(-5,-6);
    z.quadraticCurveTo(-15,-3,-18,4);z.lineTo(-30,1);z.lineTo(-27,8);z.lineTo(-19,8);z.lineTo(-12,13);z.lineTo(-15,5);
    z.quadraticCurveTo(-4,0,9,4);z.lineTo(22,1);z.closePath();fill('#1b6682');stroke('#a5f6f4',1.6);
    z.restore()
   }
  }
  function furnace(){
   for(const [x,y] of [[775,128],[790,126],[1057,76],[1098,85]]){
    if(!seen(x,130))continue;
    for(let k=0;k<8;k++){
     const a=cycle(t*.37+k/8),w=6+31*a;
     glow(x+speed*80*a*a+7*sin(a*13+2*t)*a,y-74*a,w,'#ffebd5',.54*(1-a))
    }
    glow(x,y,14,'#ffc371',.72)
   }
   const hot=weather==='embers';
   glow(941,186,116+10*sin(t*2.18),'#ff8e17',hot?.65:.4);
   glow(941,211,48+7*sin(t*3.2),'#ffdf65',.62);
   for(let k=0;k<(hot?35:18);k++){
    const a=cycle(.18*t+k*.6674),x=634+((k*101)%560)+65*a+13*sin(9*a+k),y=300-325*a;
    if(!seen(x,16))continue;
    oval(x,y,1.1+k%3*.5,4*envelope(a)+.01,k%3?'#ffcb54':'#fff6a5',.66)
   }
   // The last carriage clears the viaduct before the next train enters.
   const a=cycle(t*.083+.28);
   z.save();z.globalAlpha*=envelope(a);
   for(let j=0;j<4;j++){
    const u=588+140*a-j*27;
    if(!seen(u,22))continue;
    z.save();z.translate(u,246-(u-558)*.12);z.rotate(-.12);
    z.fillStyle='#48243c';z.fillRect(-13,-15,25,14);
    z.fillStyle='#ffcb60';z.fillRect(-9,-11,6,6);z.fillRect(2,-11,6,6);
    if(!j){line(8,-11,8,-21,'#452939',5);glow(12,-7,16,'#ffdf95',.84)}
    z.restore()
   }
   z.restore()
  }
  function grove(){
   for(const [x,y,len,w] of [[667,297,56,19],[872,257,42,24],[1117,288,61,31],[1209,283,57,16]]){
    if(!seen(x,60))continue;
    for(let k=0;k<8;k++){
     const a=cycle(t*(.73+.04*(k%3))+k*.49);
     const u=x+sin(5*k)*w*.4,v=y+a*a*len;
     line(u,v,u-2,v+a*11+1,k%2?'#bcfaffba':'#ffffff85',2.3)
    }
    glow(x,y+len,41+4*cos(t*2.05+x),'#eaffff',.43)
   }
   // A shaft of light glides across the canopy and the gilded roofs.
   const x=992+103*sin(t*.48);
   z.save();z.translate(x,-3);z.transform(1,0,-.45+.13*cos(t*.56),1,0,0);
   const light=z.createLinearGradient(0,0,0,317);
   light.addColorStop(0,'#ffeaa85c');light.addColorStop(1,'#ffffe500');
   for(const [l,r] of [[-31,38],[63,73],[87,92]]){
    z.beginPath();z.moveTo(l,0);z.lineTo(r,0);z.lineTo(r*1.85,317);z.lineTo(l*1.85,317);fill(light)
   }
   z.restore();
   for(let k=0;k<18;k++){
    const p=cycle(k*.398+.065*t);
    const u=510+820*p,v=70+(k*73)%188+22*sin(k+t*2.29);
    if(!seen(u,30))continue;
    const angle=sin(t*3+k),r=1+Math.abs(cos(t*2.36+k))*2.5;
    oval(u,v,8,r,night?'#fff981':k%2?'#ffdb45':'#bada54',angle)
   }
   crossing(25,155,3,1.07,'#ffe89d')
  }
  function volta(){
   if(dark){
    glow(911,163,176,'#143d64',.42);
    for(let k=0;k<18;k++){
     const a=cycle(t*.12+k*.357),x=560+(k*197)%702+15*sin(7*a+k),y=302-172*a;
     glow(x,y,11,'#68ffdc',.75*envelope(a));star(x,y,5*envelope(a),'#cafff1')
    }
    return
   }
   // The charge follows the lightning rod toward the condenser. A slow
   // pulse in the coil replaces strobing lightning, even during a storm.
   const pulse=.5-.5*cos(t*(weather==='sparks'?2.91:1.92));
   glow(911,69,54+24*pulse,'#b690ff',.65);star(911,69,20+16*pulse,'#fcf7ff');
   for(const side of [-1,1]){
    z.beginPath();z.moveTo(911,69);
    for(let j=1;j<=24;j++){
     const a=j/24;
     z.lineTo(911+side*171*a,69-67*a+sin(19*a+t)*6+sin(t*3+11*j+side)*5)
    }
    stroke('#c799ff6b',6);stroke('#eee6ffae',2)
   }
   const a=cycle(t*speed/37+.26),x=1344-a*794,y=128+20*cos(8*a)+3*sin(2*t);
   if(!seen(x,130))return;
   z.save();z.globalAlpha*=envelope(a);z.translate(x,y);z.scale(ratio*.92,.92);z.rotate(-.04*cos(7*a));
   const body=z.createLinearGradient(0,-26,0,26);
   for(const [p,col] of [[0,'#fff0a6'],[.28,'#e9b06f'],[.61,'#9c5362'],[1,'#413260']])body.addColorStop(p,col);
   for(const d of [-1,1]){
    line(20*d,19,12*d,35,'#432e4c',2);
    z.beginPath();z.moveTo(42,0);z.lineTo(77,d*24);z.lineTo(68,0);z.closePath();
    fill('#b04b54');stroke('#ffc282',1.8)
   }
   oval(0,0,57,22,body);stroke('#422f53',2.4);
   for(const base of [-12,-6,4,11,16]){
    z.beginPath();z.moveTo(-54,base*.28);z.quadraticCurveTo(-3,base*1.92,55,base*.19);
    stroke(base===4?'#fdd88a':base<0?'#fff2c180':'#4d294f87',base===4?2.3:1.2)
   }
   for(const d of [-1,1])line(37*d,3,15*d,29,'#402e56',1.3);
   for(const dx of [-34,-7,21,43]){
    const h=22*Math.sqrt(1-(dx/57)**2);
    z.beginPath();z.moveTo(dx,-h);z.quadraticCurveTo(dx*1.45,0,dx,h);stroke('#472942',2.5)
   }
   oval(0,34,23,7,'#32243d');stroke('#ecba6b',1.8);
   z.fillStyle='#462b4a';z.fillRect(-19,28,38,10);
   z.fillStyle='#ffdf8e';for(let j=0;j<4;j++)z.fillRect(-16+j*9,31,6,5);
   glow(-19,35,14,'#ffd677',.8);oval(23,34,2,9*Math.abs(sin(18*t))+.1,'#ffdaa1');
   z.restore()
  }
  function ice(){
   // Two open curtains of light, parted around the snowflake spires.
   for(const side of [-1,1]){
    const end=side>0?1431:365,start=890+side*151;
    const ribbon=z.createLinearGradient(start,0,end,0);
    ribbon.addColorStop(0,'#40d5ec00');ribbon.addColorStop(.22,night?'#4affef51':'#4affef2b');
    ribbon.addColorStop(.64,night?'#30edd44d':'#55fff92e');ribbon.addColorStop(1,'#8df3ff00');
    for(const offset of [0,-4,-10,-19,-32,-48,-65]){
     z.beginPath();
     for(let j=0;j<=25;j++){
      const a=j/25,y=95-54*a+27*sin(7*a+t*.87+side)+8*cos(19*a-t*1.63);
      z.lineTo(start+(end-start)*a-offset*.24,y+offset)
     }
     stroke(ribbon,6-offset*.47)
    }
   }
   for(const [x,y] of [[743,52],[789,80],[890,31],[1012,79],[1036,59],[890,163],[668,195],[1114,195]]){
    const n=Math.pow(.5+.5*sin(x+y+t*2),3);
    glow(x,y,26,'#d6ffff',n*.8);star(x,y,n*25,'#fff')
   }
   for(let j=0;j<19;j++){
    const a=cycle(.098*t+j*.37),x=417+(j*293)%911+89*a+17*sin(t+j);
    oval(x,a*323,1.1+j%3,1.1+j%3,'#f5ffffac')
   }
  }
  function gloam(){
   const pulse=.6+.4*cos(t*1.8);
   glow(926,163,91,'#e854ff',.51*pulse);
   glow(926,163,37,'#ffd9ff',.45*pulse);
   // Lanterns climb from the bridges in the lower town.
   for(let j=0;j<12;j++){
    const a=cycle(.073*t+.409*j),x=465+(321*j)%800+31*sin(6*a+j),y=292-258*a;
    if(!seen(x,36))continue;
    const size=3+j%4;
    z.save();z.globalAlpha*=envelope(a);
    glow(x,y,size*4.45,'#ff7d59',.77);oval(x,y,size,1.32*size,'#ffbc68');
    oval(x,y-1,size*.67,size,'#fff4c6');line(x-2,y+size,x+2,y+size,'#98506b',1.9);
    z.restore()
   }
   crossing(17,113,5,.82,'#1e153c',true);
   const a=cycle(t*.09+.32);
   if(a<.19){
    z.save();z.globalAlpha*=envelope(a/.19);
    const x=1220-1234*a,y=10+735*a;
    const g=z.createLinearGradient(x,y,x+116,y-70);
    g.addColorStop(0,'#e3faff');g.addColorStop(1,'#8498ff00');
    line(x,y,x+116,y-70,g,2.6);star(x,y,8,'#deecff');z.restore()
   }
  }
  function sunspire(){
   // Each arc terminates behind the spire. Gaps keep the orbits properly
   // occluded instead of drawing a hovering planet through the palace.
   for(const [y,w,h,period] of [[94,376,76,16],[104,184,34,-11]]){
    for(let k=0;k<4;k++){
     const a=t*turn/period+k*PI/2,v=sin(a),x=887+w*cos(a),b=y+h*v;
     if(!seen(x,48)||Math.abs(x-887)<(v>0?(w>300?121:89):11))continue;
     const r=7+3*v;
     glow(x,b,r*4,'#ffe390',.88);oval(x,b,r*1.25,r,'#ffaf1c');stroke('#fdf3c0',2.2);
     star(x,b,r*2.4,'#fffef1')
    }
   }
   const shine=.5+.5*sin(t*2.3);
   glow(887,42,72,'#ffdf75',.68);star(887,42,23+shine*25,'#ffffeb');
   glow(887,237,80,'#fff689',.22+.19*shine);
   crossing(27,113,4,1.02,'#fffbde')
  }
  try{
   [lanternTower,coral,furnace,grove,volta,ice,gloam,sunspire][i]?.()
  }finally{z.restore()}
 }
 return {paint}
})();

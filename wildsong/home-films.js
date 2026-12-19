'use strict';
// The first crossing determines who reaches the far shore in the close-up.
// The other half of the rescue stays with Mira, as in the lantern sequence.
const homeFilm=(_i,shoal=0)=>{
 const title='The Last Crossing';
 const assets={
  home:'horizon/0.webp',sun:'bg/8.webp',prism:'story/8.webp',arch:'architecture/7-site.webp',
  lark:'dawn/ship.webp',pier:'dawn/festival.webp',storm:'dawn/squall.webp',
  bird:'roster/10.webp',flight:'roster/10-attack.webp',fish:'roster/20.webp',leap:'roster/20-attack.webp',
  dawn:'roster/50-radiance.webp',up:'roster/50.webp',down:'roster/50-coil.webp',call:'roster/50-attack.webp',
  dark:'roster/49.webp',moon:'roster/49-radiance.webp',
  mira:'faces/4-1.webp',smile:'faces/4-0.webp'
 };
 const lines=[
  [0,'Sunspire',title],
  [4,'Kit','I’ve got the chain. Let go!'],
  [8,'','For twelve years, Orison held the gate on one wing.'],
  [12,'','For one more heartbeat, it waited.'],
  [16,'Mira',shoal?'See the break in the foam? Guide them through!':'Take them up! I’ll keep the boats clear.'],
  [20,'','A second call rose from below.'],
  [24,'',''],
  [28,'Mira','Mum, look. They waited for each other.'],
  [32,'Bellhaven','The young crossed first.']
 ];
 function paint({c,a,t,w,h,m,narrow,s,still,part,p,f,box,line,fill,poly,dot,orb,grad,stamp,cover,star,seal,unit,ease,mix,noise,fract,sin,cos,pi,tau,rain,swell,sea,spray,ship}){
  const R=Math.min(1,w/760);
  function glints(count=65){
   for(let j=1;j<=count;j++){
    const x=fract(noise(j+31)+t*(.01+.025*noise(j+122)))*w;
    const y=580-620*fract(noise(j+62)+t*(.04+.13*noise(j+888)));
    const r=(1+noise(j+451)*5)*(.5+.5*sin(t*4+j*40));
    if(j%3)dot(x,y,r*.56,'#ffedbeb0');else star(x,y,r,'#fffbd9dc')
   }
  }
  function beams(x,y,k){
   c.save();c.translate(x,y);c.rotate(t*.037);
   for(let j=0;j<23;j++){
    const z=(18+noise(j+81)*85)*k;
    poly([[0,0],[1100,-z],[1280,z]],j%3?'#fff9b622':'#ffefb943');
    c.rotate(tau/23+.014*cos(j))
   }
   c.restore();orb(x,y,320*k,'#ffefaaca')
  }
  function metal(x,y,r,lift=0){
   c.save();c.translate(x,y);c.scale(r,r);
   for(let i=0;i<18;i++){
    const v=i*59-lift,wide=i%2===0?16:7;
    c.beginPath();c.ellipse(0,v,wide,38,0,0,tau);
    line('#211536',18);line('#995535',13);line('#eea750',7);
    c.beginPath();c.ellipse(0,v,wide,38,0,pi,1.66*pi);line('#fff6c5',4)
   }
   c.restore()
  }
  function gear(x,y,r,angle){
   c.save();c.translate(x,y);c.rotate(angle);
   const teeth=Array.from({length:112},(_,i)=>{
    const a=i/112*tau,b=i%4<2?r:r*.9;
    return [cos(a)*b,sin(a)*b]
   });
   poly(teeth,grad(-r,r,'#fde198','#9a4a2e','#572d31','#ebb55f'),'#4c263a',3);
   dot(0,0,.83*r,'#602b33');dot(0,0,.79*r,'#192645');
   seal(0,0,r*.76,-angle*.48);c.restore()
  }
  function fleet(isBird){
   const base=isBird?239:411;
   for(let j=5;j>=0;j--){
    const u=f*1.26-j*.135;
    const x=m+(u-.51)*(w+60)*.83,hop=fract(u*2.65+j*.19);
    const y=base+(isBird?sin(t*2-j)*42-f*72+j*18:54-hop*(1-hop)*(330+95*noise(j)));
    const z=Math.min(w*.42,225)*(1-j*.119);
    const img=isBird?(sin(t*7-j)>.25?a.flight:a.bird):(hop>.36&&hop<.9?a.leap:a.fish);
    if(!isBird)spray(x-z*.4,442,unit(hop*1.66),z*.59);
    stamp(img,x,y,z,z,isBird?.11*sin(t*3+j):.64*(hop-.5),true);
   }
  }
  function horizon(){
   const hh=Math.max(w*439/1774,428+42*f),ww=hh*1774/439;
   const x=m-ww*(.61+.026*f);
   c.drawImage(a.home,x,0,ww,hh);
   if(typeof skylineMotion!=='undefined')skylineMotion.paint(c,t*1000,0,{x,y:0,width:ww,height:hh},{hour:1,weather:'sun',still});
   sea(hh-8,0,6,true);sea(hh+27,2,10,true);return hh
  }
  if(part===0){
   cover(a.sun,1.08+.09*f,.46,.61);
   box(0,0,w,h,grad(0,h,'#130a3a80','#28175645','#00224696'));
   const z=1.05-.18*ease(f);
   orb(m,295,294,'#ffe59aaf');
   stamp(a.arch,m,279,970*z,585*z);
   sea(413,3,20);sea(451,1,17);
   ship(m+(.14-f*.21)*w,457+10*swell(m,1),171,1);
   sea(475,2,24);sea(566,4,26);
   for(const sign of [-1,1])metal(m+sign*(.42*w+f*36),-60,1.15);
   rain(.46*(1-f))
  }
  if(part===1){
   cover(a.prism,1.18-.08*f,.6,.27);
   box(0,0,w,h,'#080d32a3');
   const k=ease((p-.35)/2.26),r=Math.min(188,w*.35),kick=sin(p*21)*(1-ease((p-2.55)*3))*k*4;
   c.save();c.translate(kick,0);
   gear(m-1.4*r,315-r*.8,r*.73,1.9*k);
   gear(m+1.5*r,315+r*.78,r*.79,1.55*k);
   metal(m-r*.87,-40,1,k*183);metal(m+r*.87,-40,1,k*183);
   gear(m,307,r,-k*1.34);
   for(let j=0;j<4;j++){
    const a=j*pi/2-.7-k*1.34,x=m+cos(a)*r*.55,y=307+sin(a)*r*.55;
    dot(x,y,r*.106,'#b77036');dot(x,y,r*.082,'#101e3f');
    const z=ease((p-.49-.52*j)*3);
    orb(x,y,1+z*103,'#fff981c2');star(x,y,z*17)
   }
   c.restore();
   if(k>.87)glints(104);
   orb(m,310,35+280*ease((p-2.77)*.8),'#ffdf9bcd')
  }
  if(part===2){
   cover(a.storm,1.11,.55,.68);box(0,0,w,h,'#0c214b8c');
   const rise=ease((p-1.1)/2.48),y=200-310*rise;
   sea(363,3,22);
   stamp(a.arch,m,238,1160,790);
   for(const sign of [-1,1])metal(m+sign*280*R,-35,.7,rise*238);
   box(-5,y-380,w+10,380,grad(y-390,y,'#061834','#7a5240','#261d31'));
   for(const step of [-32,-11,0])box(0,y+step,w,5,'#ffc879');
   for(let j=-7;j<=7;j++)dot(m+104*j,y-21,5,'#d79856');
   seal(m,y-59,52,p*.5);
   orb(m,270,160+rise*265,'#ffe8b4b4');
   const sz=Math.min(574,w*1.06);
   stamp(p<1.9?a.up:a.down,m,366+22*rise+sin(t*4)*9,sz,sz,-.24*(1-rise));
   sea(451,1,22);spray(m,438,(p-1.1)/2,240);sea(514,3,32);rain(.6*(1-rise))
  }
  if(part===3){
   cover(a.sun,1.2-.15*f,.44,.4);
   const sun=ease((f-.1)*1.35);
   c.save();c.globalAlpha=1-sun;cover(a.storm,1.07,.56,.42);c.restore();
   beams(m,302,.3+sun);
   const size=Math.min(w*1.04,690)*(1.1-.18*f);
   stamp(p<2.4?a.down:a.up,m,324+8*sin(t*1.9)-43*sun,size,size,-.08);
   sea(440,2,14,true);sea(485,3,27,true);
   rain(.8*(1-sun));glints()
  }
  if(part===4){
   cover(a.sun,1.2,.64-.25*f,.51);
   sea(359,3,9,true);
   ship(m-(f-.32)*w*.46,405+9*swell(m,2),223,4);
   sea(406,0,13,true);fleet(!shoal);sea(460,3,13,true);
   sea(527,6,24,true);glints(27)
  }
  if(part===5){
   const u=ease((p-.32)*.51),d=Math.min(459,w*.69);
   box(0,0,w,h,grad(0,568,'#527ed2','#93e8ff','#ffedbb','#0c6595'));
   beams(m,257,.83);
   sea(368,1,10,true);
   const x=m-d*(.83-.44*u),xx=m+d*(.87-.45*u);
   stamp(p>2.25?a.up:a.call,x,223+14*sin(t*2)+46*u,d,d,.16,true);
   stamp(p<1.36?a.dark:a.moon,xx,526-249*u+11*sin(t*2.1),d*.89,d*.89,-.1);
   spray(xx,422,(p-.4)/1.55,197);sea(413,0,15,true);sea(465,3,17,true);
   const ray=ease((p-1.88)/1.6);
   orb(m,266,8+ray*205,'#fff7bfde');star(m,264,ray*34);glints(54)
  }
  if(part===6){
   cover(a.sun,1.29-.26*f,.5,.65-.45*f);
   beams(m,296,1.26);
   const z=Math.min(660,w*.88),x=m+(.32-.6*f)*z;
   stamp(a.dark,m+(.52-.54*f)*z,412-129*f,z*.62,z*.62,.08);
   stamp(a.dawn,x,308-f*123,z*.84,z*.84,.13);
   for(let j=0;j<5;j++){
    const u=fract(t*.26+j*.21),v=m+z*(.69-1.41*u);
    stamp(j%2?a.bird:a.flight,v,380-105*u+23*sin(t*3+j),z*.18,z*.18,.12)
   }
   sea(478,1,14,true);glints(138)
  }
  if(part===7){
   cover(a.pier,1.07,.37+.09*f,.45);box(0,0,w,h,'#51435b55');
   orb(m,278,382,'#ffedaec7');
   const size=Math.min(634,w*1.4)*(.92+.11*f);
   stamp(f<.44?a.mira:a.smile,m,391-19*ease(f),size,size);
   for(let i=0;i<34;i++){
    const x=w*fract(noise(i+21)+.05*t),y=770*fract(noise(i+141)+t*(.09+.036*noise(i)));
    c.save();c.translate(x,y);c.rotate(i+t*2);dot(0,0,4+noise(i)*6,i%2?'#ffadc7':'#fff0c4',3);c.restore()
   }
  }
  if(part===8){
   const hh=horizon();
   for(let j=0;j<5;j++)ship(m+w*(.32-.105*j-.09*f),hh+13+sin(t*1.8+j)*3,85-6*j,j);
   sea(hh+25,1,6,true);
   for(let j=0;j<8;j++){
    const x=w*(.69-f*.78)+j*44*R,y=155+cos(t*1.5+j*.53)*23+j*14;
    stamp(sin(t*6-j)>.16?a.bird:a.flight,x,y,62-j*3,62-j*3)
   }
   beams(m+183*R,155,.41);glints(28);
   sea(hh+86,3,11,true)
  }
 }
 return makeFeature({title,assets,lines,paint,duration:36})
};

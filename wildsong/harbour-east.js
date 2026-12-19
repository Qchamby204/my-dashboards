'use strict';
// The neighbourhood gifts. Both versions use only the film clock, including
// the winding keys, the footprints and the stitches left behind by the needle.
const harbourEastFilm=(i,choice=0)=>{
 const j=i-4,alt=+choice===1,id=[29,31,46,25][j],animal=[34,28,32,48][j];
 const person=['Zev','Orrin','Sonata','Flint'][j];
 const title=['A live wire','Northern lights','A single sigh','The last patrol'][j];
 const assets={
  actor:'travellers/'+id+'.webp',
  friend:'roster/'+animal+'.webp',leap:'roster/'+animal+'-attack.webp',
  garden:'architecture/'+i+'-flowers.webp',
  wide:['dawn/study','bg/6','arena/6','bg/8'][j]+'.webp',
  near:['arena/4','arena/5','bg/7','trailbg/7'][j]+'.webp',
  ...[{face:'faces/29-3.webp'}, {house:'architecture/5-worksite.webp'},{house:'architecture/6-worksite.webp'},{house:'architecture/7-home.webp'}][j]
 };
 const script=[
  alt?
   ['One little music box for the night shift.','Coilbug turns the key again. The tune starts over.','We’ve had eleven encores. I’m staying for twelve.']:
   ['We’ve made a clock small enough for Coilbug.','One little spark. The second hand starts to tick.','First time I’ve ever had a clock bring its friends to work.'],
  alt?
   ['A sail for the sled, stitched with the colours of the sky.','One puff of wind and Chillip is off!','It came all the way back for me. Make room!']:
   ['Five bright points on the ice. Can you join them, Chillip?','A silver line follows every turn.','I’ve been looking up for years. My favourite star was down here.'],
  alt?
   ['Let’s write a waltz. Three beats for every turn.','Hushlit circles once, then waits for a partner.','You lead this time. I know the steps now.']:
   ['Let’s leave one bar of the lullaby empty.','The violin falls quiet. One little sigh fills the silence.','There’s our ending. Sleep well, little one.'],
  alt?
   ['Let’s patch the old sail. A bit of shade by the door.','Helioryx follows the shadow all the way to the step.','I’ll take the next watch. You’ve earned a rest.']:
   ['A blanket for Helioryx, with a sun in every stitch.','One enormous yawn. Then a paw on the blanket.','I made it big enough for two. I’ve got one corner left.']
 ][j];
 const lines=[[0,['Voltridge','Snowcap','Gloam Isle','Sunspire'][j],title],[4,person,script[0]],[8,'',script[1]],[12,person,script[2]]];
 function paint({a,c,t,w,h,m,f,p,part,cover,stamp,orb,box,star,dot,poly,fill,line,grad,unit,fract,mix,noise,ease,sin,cos,pi,tau}){
  const k=Math.min(1,w/572),u=ease(f),gold='#ffcd60',light='#fffae1',blue='#8dffff',ink='#552434';
  function plane(x,y,z,turn,draw){
   c.save();c.translate(x,y);c.rotate(turn);c.scale(z,z);draw();c.restore()
  }
  function fade(alpha,draw){
   if(alpha<=0)return;
   c.save();c.globalAlpha*=unit(alpha);draw();c.restore()
  }
  function ring(x,y,r,col,b,ry=r){
   c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);line(col,b)
  }
  function jewel(x,y,r,col=gold){
   dot(x,y,r,ink);dot(x,y-1,r*.8,col);dot(x-r*.22,y-r*.34,r*.25,light)
  }
  function back(im,shade,zoom=1.02){
   cover(im,zoom+.145*u,.5+.033*sin(pi*f),.44);box(0,0,w,h,shade)
  }
  function atmosphere(){
   const col=['#ffbd54','#c2ffff','#ffb4c7','#ffe172'][j];
   for(let l=0;l<72;l++){
    const q=noise(l+4),x=fract(noise(l+86)+.029*sin(t+l)+t*(j===1?.055:.014))*w;
    const y=fract(noise(l+21)+(j===0?-1:1)*t*(.026+.098*q))*h,r=(1.6+q*2.6)*(.76+.24*cos(3*t+l));
    if(!(l%8))orb(x,y,6*r,col+'8f');
    if(l%5===0)star(x,y,1.45*r,col+'d2');
    else if(j>1)plane(x,y,r*.87,t+l,()=>dot(0,0,2.2,col+'cc',.87));
    else dot(x,y,r,col+'c9')
   }
  }
  function flowers(){
   for(let d of [-1,1])for(let n=0;n<2;n++){
    const z=244+68*n;
    stamp(a.garden,m+d*(w*.38+119*n*k),565-40*n,z*k,z*k,.054*sin(t*2+d+n),d<0)
   }
  }
  function deck(y){
   box(0,y,w,h-y,grad(y,707,'#b96737','#713329','#3b1b27'));
   for(let l=0;l<6;l++){
    const z=y+12*l+6*l*l;
    box(0,z,w,4,'#592639');box(0,z+4,w,2,'#ffa867');
    for(let n=0;n<10;n++)dot(w*noise(n+l*11),z-4-noise(l+n)*(6+5*l),w*noise(l+n)*.16,'#ffd7933d',1.7)
   }
  }
  function music(x,y,q,tilt,col){
   plane(x,y,q,tilt,()=>{
    orb(0,-12,48,col+'62');dot(-5,0,11,col,8);box(1,-42,5,43,col);
    poly([[2,-42],[18,-34],[22,-20],[16,-26],[2,-31]],col)
   })
  }
  function lanterns(y){
   const height=x=>y+33*cos(x*.014+t*.4);
   const cord=[];
   for(let x=-25;x<w+30;x+=7)cord.push([x,height(x)]);
   poly(cord,null,'#321332',7);poly(cord,null,'#ffb761',2);
   for(let n=-1;n<=w/103;n++){
    const x=n*103+52;
    plane(x,height(x),.73,.095*sin(t*2+n),()=>{
     orb(0,37,93,'#ff941ae6');box(-2,-1,4,27,ink);
     dot(0,42,18,'#ffb447',26);dot(0,41,13,'#fff9b0',22);
     box(-13,15,26,6,ink);box(-12,64,24,6,ink);star(0,40,8)
    })
   }
  }
  function watch(x,y,q,tick){
   plane(x,y,q,-.058+.038*sin(t),()=>{
    const brass=grad(-135,141,'#ffefa7','#e3973c','#8a3c2e','#ffe273');
    for(let d of [-1,1]){
     poly([[d*61,86],[d*107,150],[d*54,150]],brass,ink,5);
     plane(d*77,-110,1,d*.51,()=>{
      poly([[-49,0],[-40,-22],[-23,-34],[22,-34],[38,-22],[49,0]],brass,ink,5);jewel(0,-38,10)
     })
    }
    dot(0,0,131,ink);dot(0,0,126,brass);dot(0,0,111,ink);
    dot(0,0,105,grad(-107,102,'#13233c','#0c505c','#173147'));ring(0,0,100,gold,2);
    for(let n=0;n<60;n++){
     const a=n*tau/60;
     if(n%5)dot(91*cos(a),91*sin(a),1.45,'#fff4b5');
     else plane(0,0,1,a,()=>poly([[0,-78],[0,-95]],null,gold,5))
    }
    for(let n=0;n<2;n++)plane(0,0,1,n?.91:-1.12,()=>poly([[0,-(n?69:54)],[6,4],[-6,4]],light));
    plane(0,0,1,2.38+Math.floor(4*tick)*tau/60,()=>poly([[0,-79],[0,17]],null,'#ff6746',4));
    jewel(0,0,11);star(0,46,11);orb(0,46,41,'#ffcf679c')
   })
  }
  function instrument(x,y,q,spin,open){
   plane(x,y,q,0,()=>{
    const rose=grad(-15,124,'#ffa077','#9d344a','#613052','#f49458');
    const base=-34-153*sin(.36+1.06*open);
    poly([[-102,-25],[-113,base],[113,base],[102,-25]],rose,ink,6);
    poly([[-93,-26],[-101,base+10],[101,base+10],[93,-26]],'#294765',gold,4);
    if(open>.3)for(let l=-1;l<2;l++)star(l*62,base+38,10+3*sin(t*3+l));
    box(-109,-34,218,119,rose);box(-116,66,232,15,'#7b3740');
    for(let d of [-1,1]){box(94*d-5,-29,10,93,gold);jewel(81*d,81,14)}
    ring(0,17,32,gold,4,25);star(0,17,11);dot(0,-29,115,ink,20);ring(0,-29,112,gold,6,20);
    dot(0,-35,60,gold,13);dot(0,-38,54,'#f78265',9);
    if(open>.03){
     const turn=cos(spin);
     stamp(a.friend,34*sin(spin),-44-42*open,99*(.63+.37*Math.abs(turn))*open,91*open,-.19*sin(spin),turn<0)
    }
    const lid=1-open;
    if(lid>.03)poly([[-117,-32],[-110,-33-lid*72],[110,-33-lid*72],[117,-32]],rose,gold,5)
   })
  }
  function gift(x,y,q,run){
   if(alt)instrument(x,y+39*q,q,2*run,part===1?ease(f*1.72):1);else watch(x,y,q*.88,run);
   plane(x+109*q,y+27*q,q,0,()=>{
    box(-4,-6,57,13,'#ffac3d');ring(55,0,13,ink,8);ring(55,0,12,gold,5);
    c.scale(1,.18+.82*Math.abs(cos(run*3)));
    for(let d of [-1,1]){ring(54,d*20,17,ink,13);ring(54,d*20,17,gold,8)}
   })
  }
  function workshop(){
   back(part===3?a.near:a.wide,part===3?'#63293626':'#25112d68',part===1?1.34:1.08);
   lanterns(46);
   deck(372);
   if(part===0){
    const eye=m-102*k;
    orb(eye,294,345*k,'#e98d35cf');
    stamp(a.face,eye,391-128*k,387*k,387*k,.038*sin(t));
    deck(372);
    const x=m+(179-80*u)*k;
    dot(x,442,99*k,'#2512356e',12);
    stamp(a.friend,x,442-k*96-6*Math.abs(sin(t*7)),227*k,227*k,-.03);
    if(w>600)for(let d of [-1,1])watch(m+d*(.39*w+26),285+30*d,1.04*k,t)
   }else if(part===1){
    orb(m,305,348*k,'#ffa832aa');
    gift(m-34*k,315,k*(1.22+.075*u),t);
    for(let l=0;l<9;l++){
     const q=fract(t*.48+noise(l));
     star(m+k*(120+98*cos(l)*q),326-q*143,k*(1-q)*14,light)
    }
   }else{
    const finish=part===3,q=k*(finish?.93:1.17),spark=ease((p-.5)*1.73);
    const x=m-(finish?12:124)*k,y=425-130*q;
    const turn=(finish?3:0)+p*spark;
    gift(x,y,q,turn);
    const count=finish?(alt?2:3):1;
    for(let l=0;l<count;l++){
     const d=l%2?-1:1,r=(finish?137:222)*k;
     const bx=finish?m+d*(l===2?66:181)*k:m+k*(218-73*spark);
     const by=(l===2?474:440)-.4*r-(finish?Math.abs(sin(t*5+l))*26:7*sin(t*4));
     dot(bx,by+.38*r,.49*r,'#34163180',.062*r);
     stamp(l||p<.44?a.leap:a.friend,bx,by,r,r,.07*sin(t*4+l),d<0)
    }
    if(!finish){
     fade(spark,()=>{
      const z=x+164*q;
      orb(z,y+29*q,96*k,'#83ffffe2');star(z,y+29*q,18*k,blue);
      poly([[z,y+28*q],[z+60*k,y-17*q],[z+48*k,y+7*q],[m+123*k,340]],null,blue,4)
     })
    }
    if(alt)for(let n=0;n<7;n++){
     const q=fract(p*.43+n/7);
     fade(sin(q*pi),()=>music(x+114*k*sin(q*5+n),y-(76+134*q)*k,k,.24*sin(t+n),n%2?light:gold))
    }
   }
  }
  function aurora(){
   for(let l=0;l<3;l++){
    const rim=[],col=['#63ffd1','#99c7ff','#ffadf9'][l];
    for(let n=-1;n<96;n++){
     const x=n*w/94,y=146+23*l+45*cos(n*.079+t*.7)+22*sin(n*.155-t);
     rim.push([x,y])
    }
    poly([[-w,0],...rim,[w*2,0]],grad(0,249,col+'00',col+'65'));
    poly(rim,null,col+'83',4)
   }
  }
  function sled(x,y,q,rider,guest){
   plane(x,y,q,.038*sin(t*2),()=>{
    for(let d of [-1,1])box(d*91-7,-12,14,41,ink);
    poly([[-132,-30],[145,-30],[131,-4],[-130,-6]],'#ab372b',ink,5);
    poly([[-130,22],[134,22],[155,12],[168,-8]],null,ink,15);
    poly([[-130,19],[134,19],[155,9],[168,-11]],null,gold,8);
    for(let d=0;d<8;d++)dot(33*d-113,-18,4,gold);
    poly([[-37,-28],[-37,-331]],null,ink,12);poly([[-39,-28],[-39,-331]],null,gold,5);jewel(-37,-334,12);
    const billow=18*sin(t*4),edge=[];
    for(let n=0;n<=24;n++){
     const q=n/24;
     edge.push([-34-q*118-(52+billow)*sin(pi*q),-318+234*q])
    }
    poly([[-34,-64],...edge],grad(-325,-83,'#63fdc1','#509eeb','#5e399e'),light,5);
    c.save();c.setLineDash([6,8]);poly(edge.map(([x,y])=>[x+6,y+1]),null,'#fffec2',3);c.restore();
    star(-94-billow*.43,-167,34,gold);star(-94-billow*.43,-167,21,light);
    for(let d of [-1,1])star(-85+d*31,-135,8,light);
    poly([[-37,-321],[-125,-322+billow*.58],[-102,-304+billow*.46],[-127,-286+billow*.31],[-37,-293]],'#fb4860',gold,2);
    if(guest)stamp(a.actor,-67,-129,210,210,-.1);
    if(rider)stamp(guest?a.friend:a.leap,60,-81+6*cos(t*7),158,140,.03*sin(t*6),true);
    else{
     const done=ease(p*.57),[x,yy]=edge[Math.floor(24*done)];
     poly([[x-15,yy-64],[x+4,yy+5]],null,light,5);
     star(x+4,yy,15)
    }
   })
  }
  function icePath(x,y,r,progress,skater){
   const marks=Array.from({length:6},(_,n)=>{
    const a=4*pi*n/5-pi/2;return [x+r*cos(a),y+r*.73*sin(a)]
   });
   for(let n=0;n<5;n++){
    const [x0,b]=marks[n];orb(x0,b,r*.25,'#5deeffae');star(x0,b,r*.058,light)
   }
   for(let n=0;n<Math.ceil(progress*5);n++){
    const q=unit(progress*5-n),[x0,b]=marks[n],[d,e]=marks[n+1],z=mix(x0,d,q),v=mix(b,e,q);
    for(const [col,width] of [['#81ffff76',26],['#c4fbff',9],['#ffffff',3]])poly([[x0,b],[z,v]],null,col,width*r/230);
    if(n===Math.ceil(progress*5)-1){
     orb(z,v,67*k,'#ffffbabc');star(z,v,26*k);
     if(skater){
      dot(z,v,r*.29,'#15276878',8);
      stamp(progress>.965?a.friend:a.leap,z,v-r*.12,r*.63,r*.6,.15*sin(t*8),d>x0)
     }
    }
   }
  }
  function snowcap(){
   back(part===0?a.wide:a.near,'#1725592e');aurora();
   if(!alt&&(part===1||part===2)){
    // Tilt down until only the reflected sky and the edge of the ice
    // are visible. The skating line can cross itself without hiding a point.
    box(0,0,w,h,grad(0,h,'#10326dc7','#114d7ef7','#4084c3ea','#246dacfa'));
    for(let n=0;n<66;n++){
     const b=n*tau/66,r=.75+noise(n)*.54,x=m+.56*w*cos(b),y=336+349*sin(b);
     poly([[x,y],[x-96*r*cos(b-.43),y-77*r*sin(b-.4)],[x-39*r*cos(b+.13),y-18*r*sin(b)]],'#bbebff6a');
     const vx=w*noise(n+111),vy=h*noise(n+156)+5*sin(t+n);
     dot(vx,vy,16+64*noise(n+13),'#c1feff35',.86)
    }
    orb(m,332,324*k,'#5dd4ff66',204*k)
   }
   if(!part){
    const x=m-92*k;
    stamp(a.house,m+85*k,280,361*k,361*k);orb(x,293,298*k,'#b7faff87');
    stamp(a.actor,x,430-174*k,368*k,368*k,.04*sin(t));
    const z=m+k*(224-137*u);dot(z,438,91*k,'#3d5f9f6b',10);
    stamp(p<1.93?a.leap:a.friend,z,435-79*k-34*sin(pi*u),194*k,178*k,-.06+.12*sin(t*4))
   }else if(alt){
    const distance=part===1?0:(part===3?-.2+1.77*f:-.32+1.2*f);
    const x=m+k*(part===1?0:117*distance-89),y=441+5*sin(t*5);
    const q=k*(part===1?1.22:1.19+.12*u);
    dot(x,y+21*q,196*k,'#13275480',16);
    if(part>1){
     for(let n=0;n<80;n++){
      const d=fract(t*1.24+noise(n));
      dot(x-(126+d*344)*k,y+19-d*(1-d)*k*(72+228*noise(n+8)),1+3*noise(n),'#d9ffffca')
     }
     for(let l=0;l<15;l++){
      const z=fract(noise(l+5)-t*.85)*w,b=385+102*noise(l+77);
      poly([[z,b],[z-149,b+2]],null,'#dcffff9a',2)
     }
    }
    sled(x,y,q,part>1,part===3)
   }else if(part===1){
    icePath(m,321,245*k,ease(p*.67)*.18,false);
    for(let n=0;n<14;n++){
     const z=fract(noise(n)+t*.42);
     star(m+231*k*cos(n*1.256),315+173*k*sin(n*1.256)-72*z,4*k,light)
    }
   }else if(part===2)icePath(m,330,224*k,Math.min(1,.02+f*1.13),true);
   else{
    icePath(m,264,217*k,1,false);
    orb(m,222,260*k,'#abffde94');
    for(let d of [-1,1]){
     const x=m+108*d*k,size=k*(d===1?190:286);
     dot(x,466,.43*size,'#182d6687',12);
     stamp(d===1?a.friend:a.actor,x,466-size*.47-(d===1?26*Math.abs(sin(t*4)):0),size,size,.06*sin(t*4))
    }
   }
  }
  function staff(){
   // Leave a full measure untouched in the lullaby. A small blue note
   // appears in the blank space as the singer answers the violin.
   const count=alt?12:9;
   const x=n=>(n-(count-1)/2)*420/(count-1),y=n=>-14+16*(n%3)+22*cos(n*1.53);
   poly([[-244,-147],[229,-155],[238,-118],[247,126],[-226,147],[-246,104]],grad(-157,153,'#efbf80','#fffac7','#edb86e'),ink,7);
   for(let d of [-1,1]){
    poly([[-225,113*d],[212,113*d]],null,'#b76b3d',2);star(-210,d*113,13,ink);star(202,d*113,13,ink)
   }
   for(let n=-2;n<=2;n++)poly([[-219,n*22],[216,n*22]],null,'#925545',3);
   const progress=(count-1)*ease((p+.23)*.45);
   for(let n=0;n<count;n++){
    if(n>progress)continue;
    if(n%3===2)poly([[x(n)+17,-44],[x(n)+17,44]],null,'#904238',3);
    if(!alt&&n>=3&&n<6)continue;
    music(x(n),y(n)+12,.93,-.13,n%3?ink:'#a72c54')
   }
   const nib=x(progress),b=y(progress)+14;
   plane(nib,b,1,.45,()=>{
    poly([[0,0],[-26,-104],[-19,-177],[0,-198],[21,-158],[23,-94],[0,-26]],grad(-191,-10,'#feadf5','#c23570','#662361'),gold,4);
    for(let n=1;n<6;n++)poly([[-15,-36-20*n],[0,-21-20*n],[16,-35-20*n]],null,'#fff8bf88',2);
    poly([[0,0],[0,-163]],null,light,4);star(0,2,9)
   })
  }
  function hush(x,y,size,turn=0,mirror=false,fast=false){
   orb(x,y,size*.83,'#4eefffc0');
   stamp(fast?a.leap:a.friend,x,y,size,size,turn,mirror)
  }
  function violin(x,y,q,sway,playing){
   plane(x,y,q,sway,()=>{
    stamp(a.actor,0,0,224,240);
    if(playing){
     const pull=sin(t*(alt?6:2.4))*17;
     poly([[15+pull,27+pull],[90+pull,86+pull]],null,'#5f2228',8);
     poly([[17+pull,25+pull],[92+pull,84+pull]],null,'#ffdd9d',3)
    }
   })
  }
  function gloam(){
   back(part<2?a.wide:a.near,part===1?'#300b3e74':'#240d4141');
   lanterns(44);
   if(part!==1){
    const y=320+(part?169:158)*k;
    dot(m,y+10,286*k,'#371438',42*k);dot(m,y,286*k,'#673466',42*k);
    ring(m,y,283*k,gold,3,41*k);ring(m,y,247*k,'#eaa0aba8',2,34*k);
    for(let n=0;n<18;n++)dot(m+268*k*cos(n*pi/9),y+37*k*sin(n*pi/9),3*k,light)
   }
   if(!part){
    stamp(a.house,m+101*k,299,k*391,k*391);
    violin(m-89*k,320,k*1.37,.061*sin(t*3),true);
    hush(m+(175-68*u)*k,316+19*sin(t*3),166*k,.15*sin(t*4));
    for(let l=0;l<5;l++){
     const z=fract(t*.61+noise(l));
     fade(sin(pi*z),()=>music(m+k*(6+102*z),331-131*z+.12*sin(t),.82*k,.18,light))
    }
   }else if(part===1)plane(m-8*k,320,k,-.093+.15*u,staff);
   else if(alt){
    const dance=part===3,phase=dance?p*2.6:tau*ease(p/2.76);
    const x=m+(dance?116:151)*k*cos(phase),y=309+k*(sin(phase)<0?172:54)*sin(phase);
    const z=m+k*(dance?-99*cos(phase):-82);
    if(sin(phase)<0)hush(x,y,161*k,cos(phase)*.37,x<z,true);
    violin(z,321-21*Math.abs(sin(t*5)),k*1.49,.124*cos(t*5),true);
    if(sin(phase)>=0)hush(x,y,174*k,cos(phase)*.37,x<z,true);
    for(let l=0;l<15;l++){
     const d=phase-l*.41;music(m+235*k*cos(d),307+125*k*sin(d),k,.31*cos(d),l%3?gold:'#ffacd1')
    }
   }else{
    const quiet=part===3,exhale=ease((p-1.22)*1.2);
    violin(m-69*k,323,1.56*k,.04*sin(t*2),!quiet&&p<1.32);
    const x=m+k*(quiet?66:157-36*exhale),y=(quiet?272:308)+(quiet?5:23)*sin(t*2);
    const z=k*(quiet?120:147+32*sin(pi*exhale));
    for(let l=0;l<4;l++){
     const q=fract(t*.54+l*.25);
     fade((quiet?.58:exhale)*(1-q),()=>ring(x,y,z*(.23+q*.83),blue,3))
    }
    hush(x,y,z,(quiet?-.21:0)+.09*sin(t*3));
    if(!quiet)fade(exhale,()=>music(x-62*k,y-86*k,k*1.42,-.17,blue));
    else for(let l=0;l<3;l++){
     const q=fract(t*.22+l/3);
     fade(sin(pi*q),()=>music(x+58*q*k,y-41-112*q,k*(1-q*.4),.13,light))
    }
   }
   flowers()
  }
  function sun(x,y,q){
   plane(x,y,q,0,()=>{
    for(let n=0;n<12;n++){
     poly([[-7,-33],[1,-59],[8,-34]],light);c.rotate(pi/6)
    }
    dot(0,0,29,light);dot(0,0,24,'#fc9935');dot(0,0,18,gold)
   })
  }
  function cloth(x,y,q,awning){
   plane(x,y,q,0,()=>{
    const breeze=awning?5*sin(t*3):0;
    const patches=['#e14d44','#4fafac','#ffc04a','#624f99','#ee7e4a','#268495','#ec4956'];
    box(-223,-100,446,210,ink);
    for(let l=0;l<5;l++){
     const x=-220+88*l;
     for(let row=0;row<2;row++){
      const y=-96+101*row;
      const col=alt?patches[(l+row*3)%7]:(l+row)%2?'#e6852d':'#ffbc44';
      box(x,y,88,102,col);box(x,y,88,102,grad(y,y+102,'#ffffff30','#89062d29'));
      c.save();c.setLineDash([5,5]);c.strokeStyle=light;c.lineWidth=2;c.strokeRect(x+5,y+5,78,91);c.restore();
      if(!alt||l===2) sun(x+44,y+50,.61);
      else star(x+44,y+48,18,light)
     }
     if(awning){
      c.beginPath();c.moveTo(x,97);c.lineTo(x+88,97);c.quadraticCurveTo(x+44+breeze,151+7*sin(t*3+l),x,97);
      fill(patches[(l+3)%7]);line(light,2)
     }
    }
    ring(-208,-82,5,gold,3);ring(207,-82,5,gold,3)
   })
  }
  function shelter(){
   const q=Math.min(1.32,w/473);
   for(let d of [-1,1]){
    const x=m+d*206*q;
    box(x-7,84,14,449,ink);box(x-3,84,5,449,gold);jewel(x,82,12)
   }
   c.save();c.translate(m,131);c.scale(1,.58);cloth(0,0,q,true);c.restore();
   dot(m,434,233*q,'#31133259',52)
  }
  // The regular Helioryx poses both roar. Paint a sleeping expression,
  // tucked paws and curved mane here instead of freezing the battle pose.
  function nap(x,y,q){
   plane(x,y,q,0,()=>{
    const fur=grad(-88,87,'#fff5a1','#ffbe28','#e66a1d','#b54119');
    const dark='#702e25',pale='#fff6cd';
    function tuft(path,col){
     c.beginPath();c.moveTo(path[0],path[1]);
     for(let n=2;n<path.length;n+=6)c.bezierCurveTo(...path.slice(n,n+6));
     c.closePath();fill(col);line(dark,2.7)
    }
    dot(110,48,148,dark,83);dot(110,47,144,fur,80);
    c.beginPath();c.moveTo(223,53);c.bezierCurveTo(356,85,213,-48,285,-55+8*sin(t*2));line(dark,21);line(gold,14);
    plane(279,-52+8*sin(t*2),.7,.31*sin(t*2),()=>tuft([-20,0,-32,-27,7,-54,15,-78,11,-51,39,-24,21,-5,11,11,-10,15,-20,0],fur));
    if(!alt){
     c.save();
     c.beginPath();c.moveTo(-6,29);c.bezierCurveTo(35,-83,226,-78,253,31);
     c.lineTo(260,100);c.quadraticCurveTo(130,139,-4,94);c.closePath();
     line(dark,8);line(gold,5);c.clip();
     cloth(124,27,.85,false);
     box(-9,-74,303,220,grad(-61,136,'#ffe69180','#ffa23900','#7021306d'));
     c.restore()
    }
    for(let d of [-1,1])plane(d*59,111,1,.07*d,()=>{
     dot(0,0,54,dark,28);dot(0,-3,51,pale,25);
     for(let l=0;l<2;l++){
      c.beginPath();c.moveTo(-13+23*l,20);c.quadraticCurveTo(-17+l*23,8,-11+23*l,2);line('#b35a28',2)
     }
    });
    plane(0,3+4*sin(2.3*t),1,.045,()=>{
     dot(0,0,114,dark,108);dot(0,-3,111,fur,107);
     for(let n=0;n<16;n++){
      const a=tau*n/16;
      plane(0,0,.93+.069*cos(a*3),a,()=>{
       tuft([-34,-74,-65,-108,3,-115,31,-145,25,-110,43,-82,11,-72,-3,-68,-18,-65,-34,-74],grad(-147,-68,pale,'#ffb521','#ec5e15'));
       poly([[-11,-104],[17,-127],[4,-106]],pale)
      })
     }
     for(let d of [-1,1]){
      dot(62*d,-55,31,dark);dot(62*d,-56,27,gold);dot(62*d,-56,18,'#d15f32')
     }
     dot(0,7,87,dark,83);dot(0,8,84,grad(-63,76,'#ffb72d','#fff8c7','#ffe393'),79);
     for(let d of [-1,1])plane(0,0,1,0,()=>{
      c.scale(d,1);
      tuft([5,-41,48,-55,69,-55,87,-78,78,-46,57,-31,17,-26,9,-25,1,-35,5,-41],pale);
      c.beginPath();c.moveTo(16,7);c.bezierCurveTo(24,21,40,21,54,5);line('#552035',5);
      poly([[17,6],[48,-4],[59,1],[36,0]],'#e9972f');
      dot(53,29,16,'#ffae56',7);star(66,14,7,gold);
      dot(20,48,29,pale,24);
      c.beginPath();c.moveTo(0,45);c.quadraticCurveTo(9,69,30,55);line(dark,3);
      for(let n=0;n<3;n++)dot(21+n*6,42+(n%2)*4,1.9,'#b35327')
     });
     tuft([-16,37,-22,28,22,28,16,37,7,51,-7,51,-16,37],dark);
     dot(-5,35,6,'#ffb486',2.6);
     tuft([-29,-58,-22,-96,12,-66,39,-107,44,-77,20,-43,-11,-33,-6,-46,-13,-56,-29,-58],gold);
     star(0,-16,10,light)
    })
   })
  }
  function doorstep(){
   back(part===1?a.near:a.wide,part===1?'#2a143985':'#5024212b',1.17);
   if(part===1){
    deck(153);
    const q=k*(1+.11*u);
    plane(m,297,q,.088-.16*u,()=>{
     cloth(0,0,1,false);
     for(let l=0;l<3;l++){
      const x=-132+l*56;
      box(x-16,127,32,55,l===1?'#e95543':gold);
      for(let d of [129,181])dot(x,d,21,'#713635',5)
     }
     const x=-187+374*ease(f*1.15),y=89+9*sin(41*t);
     c.beginPath();c.moveTo(-119,144);c.bezierCurveTo(-54,221,x-77,106,x,y);line(light,3);
     poly([[x,y],[x+39,y-101]],null,'#3e2836',6);poly([[x,y],[x+39,y-101]],null,'#fffded',4);
     ring(x+41,y-103,4,light,2,7);star(x,y,12)
    })
   }else{
    const z=part===0?453:614;
    stamp(a.house,m-31*k,437-z*.43,z,z);
    deck(421);
    if(!part||part===2){
     if(part===2){
      if(alt)shelter();
      else{c.save();c.translate(m,436);c.scale(1,.45);cloth(0,0,1.03*k,false);c.restore()}
     }
     const d=part===0?1:.78,x=m-139*k;
     stamp(a.actor,x,441-135*k*d,250*k*d,284*k*d,-.035*sin(t*3));
     const size=k*(part===0?246:333),lion=m+k*(195-122*u),reach=ease((p-1.6)*.87);
     dot(lion,449,.48*size,'#51183e65',12);
     stamp(p<1.36?a.leap:a.friend,lion,438-size*.408-17*sin(reach*pi),size,size,.03-.11*reach)
    }else{
     if(alt)shelter();
     stamp(a.actor,m-174*k,444-118*k,233*k,247*k,.035*sin(t*2));
     nap(m-45*k,455-110*k,k*(.82+.055*u));
     for(let n=0;n<3;n++){
      const r=fract(t*.32+n*.32);fade(sin(r*pi),()=>{
       const x=m-(124+52*r)*k,y=320-130*r;
       orb(x,y,29*k,'#ffdf7866');star(x,y,k*(6+r*8),light)
      })
     }
    }
    flowers()
   }
  }
  [workshop,snowcap,gloam,doorstep][j]();atmosphere()
 }
 return makeFeature({title,assets,lines,paint,duration:16})
};

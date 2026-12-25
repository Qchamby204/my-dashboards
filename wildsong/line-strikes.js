'use strict';
// The movement, release point and impact share one clock. No turn state,
// random rolls or additional images are needed for these 257 signatures.
const lineStrikes=(()=>{
 const {PI:pi,sin,cos}=Math,tau=2*pi,cap=x=>Math.max(0,Math.min(x,1));
 const ramp=x=>cap(x)**2*(3-2*cap(x)),arc=x=>4*x*(1-x),profiles=[];
 const white='#fffde7';
 const eligible=id=>Number.isInteger(id)&&id>=10&&id<=speciesTotal&&!mythicArt(id);
 // Families can change their way of fighting as they evolve. For example
 // Dracinder sends a torrent from the air after Searscale's leaping attack.
 const routes=[];
 for(const [key,ids] of Object.entries({
  scythe:[11,31,68,74,118,136,144,147,149,174,176,186,188,189,203,233,247,248,256,269],
  pursuit:[13,21,23,58,86,104,151,175,184,191,199,200,201,220,226,242,252,273],
  roll:[28,36,67,77,98,113,120,128,167,179,237,255],
  fault:[19,29,37,44,69,78,84,112,129,163,164,165,180,181,207,238,239,257,263,271],
  shower:[14,26,75,80,95,96,125,131,135,140,145,150,169,190,209,212,217,245],
  squall:[25,33,39,60,63,81,93,99,105,122,153,168,177,185,193,205,216,221,251,260,275],
  carousel:[15,20,27,35,42,46,57,65,72,87,90,101,102,111,138,152,157,161,173,195,197,213,224,236,266,272,274]
 }))for(const id of ids)routes[id]=key;
 function profile(id){
  if(profiles[id])return profiles[id];
  const gait=battlePresence.gait(id),move=moves['s'+id].name.toLowerCase(),t=affinity[id];
  const family=ancestry(id),stage=family.indexOf(id);
  // A standalone wildling can already have an adult build.
  const rank=family.length===1&&tier(id)>0?1:stage;
  const route=routes[id]||(/step|leap|tumble|hop|dash|bite|nip|peck|jab|clasp|bump|knock|sprint|hug|hoof|paw/.test(move)?'pursuit':
   /snip|claw|swipe|parry|nick|cut|fang|kick|lash/.test(move)?'scythe':
   /coil|crossing|braid|dance|veil|loom|curl|screen|snare|twirl|loop|ring|well|spiral|waltz|procession|ribbon|fan|howl/.test(move)?'carousel':
   /parade|rain|cloud|dust|spores|cascade|avalanche|canopy|curtain|shower|puff/.test(move)?'shower':
   /dawn|moon|sun|ray|roar|decree|undercurrent|surge|cry|bronze charge|bellow/.test(move)?'squall':'cast');
  const shape=/lotus|bloom|waltz|petal|rose|garden|orchid|flower/.test(move)?'flower':
   /apple|pip toss|cider|orchard|harvest|bough parade/.test(move)?'fruit':
   /honey|amber sting|pulse comb|hive/.test(move)?'comb':
   /ink|twilight|eclipse|moon|night|lunar|phantom|veil/.test(move)?'crescent':
   /star|jubilee|glass wing|soft down|bronze charge|sunrise|dawn|festival/.test(move)?'star':
   /crystal|prism|quartz|gem/.test(move)?'gem':
   ['star','leaf','flare','bubble','feather','spark','gem','ice','crescent','star'][t];
  const phase=(id*2.399963)%tau;
  return profiles[id]={gait,route,shape,rank,phase,melee:['scythe','pursuit','roll'].includes(route)}
 }
 function pose(s,v){
  const {a,b,id,d,w,blocked}=s,{gait,route,rank,phase,melee}=profile(id);
  const r=a.size,wind=.11+.021*sin(phase);
  const coil=ramp((v-.018)/.16)*(1-ramp((v-.20)/.13)),go=ramp((v-.235)/.355),home=ramp((v-.64)/.308);
  const launch=cap((v-.20)/.39),back=cap((v-.644)/.30);
  const glide=go-home,roll=route==='roll',sweep=route==='scythe';
  const space=Math.abs(a.x-b.x)-r*(sweep?.37:.295)-b.size*(blocked?.54:.318);
  const lunge=melee?Math.max(0,space):Math.min(r*(.075+.025*rank),Math.max(0,space*.55));
  const step=melee?glide:ramp((v-.21)/.185)-ramp((v-.59)/.31);
  const x=a.x+d*(lunge*step-r*coil*(.046+.013*cos(phase)));
  const ground=a.floor+(melee?glide*(b.floor-a.floor):0);
  const leap=arc(launch),bounce=arc(back),air=arc(cap((v-.13)/.78));
  let lift,turn;
  if(gait==='wing'){
   const bank=arc(cap((v-.06)/.51));
   lift=.19*bank+.09*air+.148*bounce;turn=-.21*coil+.236*glide-.155*bounce
  }else if(gait==='tide'){
   lift=.065*air+.093*leap+.045*bounce;turn=-.26*leap+.17*glide-.1*bounce
  }else if(gait==='drift'){
   lift=.18*air+.065*cos(v*13+phase)*air;turn=-.105*coil+.13*sin(v*12)*air
  }else if(gait==='skip'||gait==='pounce'){
   const hop=gait==='skip';
   lift=(hop?.248:.128)*leap+(hop?.116:.16)*bounce;turn=-.17*coil+(hop?.22:.095)*glide-.13*bounce
  }else{
   const stamp=arc(cap((v-.14)/.196));
   lift=route==='fault'?.087*stamp:.043*leap+.023*bounce;
   turn=-.118*coil+.105*step
  }
  const rollAngle=roll?tau*(go-home):0;
  if(roll)lift=.068*leap+.111*bounce;
  const n=v<wind||v>.932?0:v<.302+cos(phase)*.026||v>.767+.036*sin(phase)?1:3;
  const size=1+(.034+rank*.013)*step;
  // Long rolls need clearance on portrait fields. Ease the height constraint
  // near the top edge instead of clamping the feet to a new baseline.
  const room=Math.max(0,ground-r*size-.035*s.h);
  const y=ground-Math.min(lift*r,room);
  return {x:Math.max(.385*r,Math.min(w-r*.385,x)),y,ground,rot:(turn+rollAngle)*d,n,scale:size}
 }
 // Painted matter when the textures are ready, inked shapes otherwise.
 const matter=()=>typeof tempest!=='undefined'&&!tempest.broken?tempest:null;
 // Silhouettes repeat in the wind-up, in flight and in the debris.
 function mote(z,shape,x,y,r,angle,dark,mid,lit){
  if(!(r>.003))return;
  if(matter())return tempest.mote(z,shape,x,y,r*1.12,angle,Math.max(0,cols.indexOf(dark)));
  z.save();z.translate(x,y);z.rotate(angle);z.scale(r,r);
  const fill=ink=>{z.fillStyle=ink;z.fill()};
  const stroke=(ink,weight)=>{z.strokeStyle=ink;z.lineWidth=weight;z.stroke()};
  const poly=(ink,...points)=>{
   z.beginPath();z.moveTo(points[0],points[1]);
   for(let j=2;j<points.length;j+=2)z.lineTo(points[j],points[j+1]);
   z.closePath();fill(ink)
  };
  const disc=(x,y,w,h,c)=>{z.beginPath();z.ellipse(x,y,w,h,0,0,tau);fill(c)};
  if(shape==='fruit'){
   disc(-.17,.05,.58,.72,'#cb2937');disc(.18,.07,.56,.72,'#ff5440');
   disc(-.31,-.26,.135,.21,'#ffdf96');z.rotate(-.52);disc(.4,-.70,.47,.19,lit)
  }else if(shape==='flower'){
   for(let j=0;j<5;j++){z.rotate(tau/5);disc(.5,0,.52,.265,j%2?'#ff84be':'#ffcfde')}
   disc(0,0,.274,.274,'#fff05e');disc(.028,-.04,.135,.135,white)
  }else if(shape==='leaf'||shape==='feather'||shape==='flare'){
   z.beginPath();z.moveTo(-1,.11);z.bezierCurveTo(-.43,-.72,.32,-.23,1.13,-.51);
   if(shape==='flare'){z.lineTo(.61,.06);z.lineTo(.95,.13)}
   if(shape==='feather'){z.lineTo(.47,-.02);z.lineTo(.055,.05);z.lineTo(.32,.14)}
   z.quadraticCurveTo(-.56,.88,-1,.11);fill(mid);stroke(dark,.07);
   z.beginPath();z.moveTo(-1,.11);z.quadraticCurveTo(-.26,.11,.78,-.28);stroke(lit,.133)
  }else if(shape==='bubble'){
   disc(0,0,.79,.79,mid+'a0');stroke(lit,.11);disc(-.225,-.36,.3,.145,white);disc(.39,.34,.114,.113,lit)
  }else if(shape==='comb'){
   z.beginPath();for(let j=0;j<6;j++)z.lineTo(cos(j*pi/3),sin(j*pi/3));z.closePath();
   fill('#f88117a0');stroke(lit,.164);disc(0,0,.242,.242,white)
  }else if(shape==='crescent'){
   z.beginPath();z.moveTo(.67,-.74);z.bezierCurveTo(-1.36,-1.11,-1.44,1.22,.68,.84);
   z.bezierCurveTo(-.39,.40,-.27,-.45,.67,-.74);fill(mid);stroke(lit,.078)
  }else if(shape==='gem'){
   poly(dark,-.66,-.23,-.09,-1,.64,-.1,.21,.96);
   poly(mid,-.66,-.23,-.09,-1,.03,.02,.21,.96);poly(lit,-.66,-.23,-.09,-1,.03,.02)
  }else if(shape==='ice'){
   for(let j=0;j<6;j++){z.rotate(pi/3);poly(mid,-.17,0,0,-1,.17,0);poly(lit,-.17,0,0,-1,0,-.07)}
   disc(0,0,.23,.23,white)
  }else if(shape==='spark'){
   poly(lit,.16,-1,-.68,.18,-.09,.1,-.27,1,.74,-.26,.092,-.16);
   poly(white,.16,-1,-.28,.02,-.09,.1)
  }else songStar(z,0,0,1,0,lit);
  z.restore()
 }
 function paint(z,s,v,actor,layer){
  if(v<=0||v>=1)return;
  const {a,b,d,id,blocked}=s,{route,shape,rank,phase,melee}=profile(id);
  const t=affinity[id],R=Math.min(b.size*.445,s.h*.256),front=layer==='front';
  if(!(R>0))return;
  const fx=matter(),clock=v*2.1;
  const dark=cols[t],lit=accents[t],mid=['#fbc050','#62c638','#ff4a10','#178ffa','#42d7bc','#f59f08','#da7334','#6eb9fc','#9555ed','#ff93ac'][t];
  const spawn=pose(s,.32),power=.655+rank*.139;
  const X=(b.x-a.x)*d/R-(blocked?.37:.022)*b.size/R,Y=(b.y-a.floor)/R;
  const A=(actor.x-a.x)*d/R,B=(actor.y-a.floor-a.size*.41)/R;
  const U=(spawn.x-a.x)*d/R+a.size*.26/R,V=(spawn.y-a.floor-a.size*.466)/R;
  const u=cap((v-.31)/.28),p=cap((v-.59)/.41),rise=1-(1-p)**3;
  const charge=cap(v/.28),beam=cap(u*5)*cap(1-p*4.2),turn=id%2?1:-1;
  if(front&&blocked)battleCoda.barrier(z,s,(v-.59)/.41,.88*R);
  z.save();z.translate(a.x,a.floor);z.scale(R*d,R);
  z.lineCap='round';z.lineJoin='round';
  function ring(x,y,rx,ry,col,width,rot=0){
   if(rx<=0||ry<=0||width<=0)return;
   if(fx)return fx.halo(z,x,y,rx,ry,fx.inks[t][col===white?2:1],Math.min(1,width*18),rot);
   z.strokeStyle=col;z.lineWidth=width;z.beginPath();z.ellipse(x,y,rx,ry,rot,0,tau);z.stroke()
  }
  function ribbon(points,width,c1=mid,c2=lit){
   if(width<=0)return;
   if(fx){
    const row=[];for(let j=0;j<points.length;j+=2)row.push([points[j],points[j+1]]);
    return fx.stream(z,row,width*2.7,t,clock,id,.62)
   }
   z.beginPath();z.moveTo(points[0],points[1]);
   for(let j=2;j<points.length;j+=2)z.lineTo(points[j],points[j+1]);
   z.lineWidth=width;z.strokeStyle=c1;z.stroke();
   z.lineWidth=.46*width;z.strokeStyle=c2;z.stroke();
   z.lineWidth=.144*width;z.strokeStyle=white;z.stroke()
  }
  // The orbit starts behind each beast and crosses in front of its feet.
  // A pitch change with each family line separates the successive forms.
  if(v<.43){
   const k=cap(v*10)*cap((.43-v)*6);
   z.save();z.globalAlpha*=k;
   const wide=(a.size/R)*(.63-.22*charge),N=4+rank*2;
   if(!front){
    if(fx)fx.gather(z,A,B,wide*.95,t,cap(v/.43),id);
    else{glowDisc(z,A,B,wide*1.4,lit);ring(A,B,wide,wide,lit,.023)}
    if(rank>=2)ring(A,B,wide*1.128,wide*.85,white,.018,phase+charge*1.6)
   }
   for(let j=0;j<N;j++){
    const ang=phase+j*tau/N+turn*3.12*charge;
    if((sin(ang)>.73)!==front)continue;
    mote(z,shape,A+wide*cos(ang),B+wide*sin(ang),(.084+.067*charge)*power,ang+v*6,dark,mid,lit)
   }
   z.restore()
  }
  if(!front&&melee&&v>.225&&v<.732){
   const progress=cap((v-.225)/.365);
   z.save();z.globalAlpha*=cap(progress*5)*cap((.732-v)*8);
   for(const side of rank>=2?[-1,0,1]:[-1,1]){
    const row=[];
    for(let j=0;j<=12;j++){
     const k=j/12,prev=pose(s,.225+.365*progress*k);
     row.push((prev.x-a.x)*d/R,(prev.y-a.floor-a.size*.4)/R+side*(.22+.15*sin(pi*k))+.075*sin(9*k+phase+17*v))
    }
    ribbon(row,(side?.074:.19)*power,dark,lit);
    for(let k=1;k<12;k+=4)mote(z,shape,row[k*2],row[k*2+1],.118*power,phase+k+v*7,dark,mid,lit)
   }
   z.restore()
  }
  if(front&&melee&&v>.432&&v<.829){
   const k=cap((v-.432)/.206),swing=route==='scythe';
   z.save();z.globalAlpha*=cap((.829-v)*6);
   for(let j=0;j<(swing?rank+1:1);j++){
    const pts=[],length=swing?3.46:pi*1.51;
    for(let i=0;i<=15;i++){
     const angle=(j%2?-turn:turn)*(-length*.5+length*k*i/15),r=(swing?.96:.69)*power;
     pts.push(X+(.11-j*.23)-(1-cos(angle))*r,Y+sin(angle)*r-.18*j)
    }
    ribbon(pts,(swing?.155:.098)*power,j%2?dark:mid,lit);
    if(swing)mote(z,shape,pts.at(-2),pts.at(-1),.274*power,j+phase+v*5,dark,mid,lit)
   }
   z.restore()
  }
  if(front&&!melee&&beam>0){
   z.save();z.globalAlpha*=beam;
   if(route==='fault'){
    // Each shard splits where the next one breaks through the floor.
    const N=5+rank,land=(b.floor-a.floor)/R;
    for(let j=0;j<N;j++){
     const f=j/(N-1),q=cap((v-.31-.23*f)/.105);
     if(!q)continue;
     const x=U+(X-U)*f,y=land*f,h=(.485+1.03*f)*power*q*(j%2?.77:1),w=.258*power;
     z.save();z.translate(x,y);
     ring(0,0,w*1.87,w*.29,lit,.038);
     z.rotate(.139*sin(id*3+j*1.8));
     if(id===181||id===271||id===238){
      z.fillStyle=dark;z.fillRect(-w*.85,-h,1.7*w,h);
      z.fillStyle=mid;z.fillRect(-w*.64,-h,w,h);
      z.fillStyle=lit;z.fillRect(-w*.89,-h,1.77*w,.104);
      z.fillRect(-w*.89,-h-.124,.14,.124);z.fillRect(w*.89-.14,-h-.124,.14,.124);
      z.fillStyle=dark;z.fillRect(-.064,-h*.76,.083,.149);
      z.restore();continue
     }
     if(fx){
      fx.spike(z,0,0,w*1.5,h*1.12,t,id+j);mote(z,shape,w,-h-.106,.151*power,phase+j+v*12,dark,mid,lit);
      z.restore();continue
     }
     z.beginPath();z.moveTo(-w,0);z.lineTo(-w*.9,-.55*h);z.lineTo(.58*w,-h);z.lineTo(w,-.68*h);z.lineTo(.47*w,0);z.closePath();
     z.fillStyle=dark;z.fill();z.strokeStyle=mid;z.lineWidth=.034;z.stroke();
     z.beginPath();z.moveTo(-w*.9,-.55*h);z.lineTo(.58*w,-h);z.lineTo(-.14*w,-.07*h);z.closePath();z.fillStyle=lit;z.fill();
     mote(z,shape,w,-h-.106,.151*power,phase+j+v*12,dark,mid,lit);z.restore()
    }
   }else if(route==='shower'){
    const count=3+rank;
    for(let j=0;j<count;j++){
     const f=j/(count-1),q=cap(u-(1-u)*u*f*1.63),trail=cap(q-.164);
     const h=Math.min(1.77-1.8*f+.32*(j%2),(a.floor/R+Math.min(V,Y))*.87),end=X-(blocked?.34:.16)*f;
     const x=U+(end-U)*q,y=V+(Y-V)*q-h*arc(q);
     const x0=U+(end-U)*trail,y0=V+(Y-V)*trail-h*arc(trail);
     ribbon([x0,y0,x,y],.139*power);
     mote(z,shape,x,y,(.246-.145*f)*power,phase+j+v*10,dark,mid,white)
    }
   }else{
    const coil=route==='carousel',fork=id===221||id===153||id===185||id===177||id===251;
    const N=route==='cast'?1:id===221?6:fork?5:rank>=2?3:2;
    for(let j=0;j<N;j++){
     const track=[],base=phase+tau*j/N;
     for(let k=0;k<=18;k++){
      const q=u*k/18,a=arc(q),angle=base+turn*(8*q-17*v);
      const offset=coil?.76*cos(angle):
      fork?(j-(N-1)/2)*.324+(id===221?.049*sin(6*q+v*10):
       id===185?.143*(k%3===1?1:-1):id===251?.196*sin(k*2.44+v*19):
       id===177?.18*cos(12*q+v*22+base):.13*sin(1.06*k+base+v*21)):
      t===5?.293*sin(k*2.43+base):
      t===3?.226*cos(angle*1.51)+.35*sin(base):
      t===8?.52*sin(angle):
      t===4?.382*cos(4*q+base)+.28*cos(angle*1.82):
      .177*sin(1.7*angle)+.219*cos(base);
      track.push(U+(X-U)*q,V+(Y-V)*q+a*power*(offset-.238))
     }
     ribbon(track,(fork?.098:route==='squall'&&!j?.364:coil?.094:.154)*power,j?dark:mid,lit);
     for(let k=fork?6+j:4;k<=18;k+=fork?19:7){
      mote(z,shape,track[2*k],track[2*k+1],(k===18?.242:.124)*power,base+k+v*9,dark,mid,k===18?white:lit)
     }
    }
    if(route==='squall'){
     if(!fx)glowDisc(z,U,V,.56*power,lit);
     if(!fork)for(let j=0;j<2;j++){
      const q=cap(u-j*.33-.13);
      ring(U+(X-U)*q,V+(Y-V)*q,.131*q,.609*q,white,.025,Math.atan2(Y-V,X-U))
     }
    }
   }
   z.restore()
  }
  if(front&&p>0){
   // The rim flies out first, chips tumble after it. A block reflects the
   // debris back on the attacker rather than sending it through the guard.
   const H=blocked?.57:power;
   z.save();z.globalAlpha*=cap(p*19)*cap((1-p)*3);
   if(fx){
    if(blocked)fx.glance(z,X,Y,.95,p,1,id);
    else fx.burst(z,X,Y,.98*H,t,p,{seed:id,floor:Math.max(.4,(b.floor-a.floor)/R-Y),power:.95+.06*rank})
   }else if(!blocked){
    glowDisc(z,X,Y,1.57*H*(1-p),lit);
    ring(X,Y,1.26*rise*H,1.26*rise*H,white,.067*(1-p));
    if(rank>=2){
     ring(X,Y,1.61*rise*H,.416*rise*H,lit,.053*(1-p),phase+p*.93);
     ring(X,Y,1.72*rise*H,.35*rise*H,white,.032*(1-p),-phase-p*.93)
    }
   }
   // The species' own shapes still tumble out of the elemental burst.
   const n=fx?(blocked?0:4+2*rank):blocked?9:10+4*rank;
   for(let j=0;j<n;j++){
    const a0=phase+2.4*j,angle=blocked?pi+1.46*sin(a0):a0;
    const speed=(.76+.755*(sin(j*37+phase)*.5+.5))*H,drift=rise*speed;
    const x=X+cos(angle)*drift,y=Y+sin(angle)*drift+.47*p*p;
    const r=(.132+.061*cos(phase+3*j))*H*sin(pi*Math.sqrt(p));
    if(!fx&&(j%3===0||blocked))songStar(z,x,y,r*1.51,p*3+angle,blocked?'#b1faff':white);
    else mote(z,shape,x,y,r,angle+p*(j%2?4:-6),dark,mid,j%4?lit:white)
   }
   z.restore()
  }
  z.restore()
 }
 return {eligible,pose,paint,melee:id=>eligible(id)&&profile(id).melee}
})();

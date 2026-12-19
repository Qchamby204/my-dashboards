'use strict';
// Read the arena once. Motion belongs to the scene, never the save. All
// timing is in normal-speed milliseconds so damage lands on the contact pose.
const battleMotion=(()=>{
 const duration=670,hit=305;
 const rate=()=>quick?.31:1;
 const styleByKey=new Map();
 // Keys stay stable across renames. An inherited signature keeps its action
 // even if the performer has since evolved or changed affinity.
 for(const [style,keys] of Object.entries({
  rush:'tap last dash v8 lesson_ember s13 s21 s22 s23 s34 s38 s52 s86 s91 s106 s117 s124 s133 s136 s143 s155 s166 s184 s199 s201 s218 s220 s226 s248 s261 s263',
  vault:'lesson_vault s4 s11 s28 s82 s98 s104 s137 s139 s146 s151 s175 s191 s196 s214 s252 s258 s273',
  slash:'lesson_mirror lesson_root s5 s16 s18 s19 s30 s31 s95 s118 s142 s144 s147 s163 s164 s174 s176 s178 s183 s186 s187 s188 s198 s200 s203 s231 s233 s239 s247 s253 s256 s270',
  roll:'b6 s15 s36 s113 s120 s128 s167 s179 s237 s255',
  tap:'soft',
  lob:'a1 a6 a7 s14 s20 s79 s130 s135 s158 s170 s190 s222',
  wave:'b3 c3 c6 v3 o3 o6 lesson_drift lesson_current s2 s29 s37 s44 s49 s112 s116 s129 s165 s180 s193 s232 s257 s277',
  roots:'s3',fault:'s6',breaker:'s9',
  beam:'a3 b7 b9 c2 o2 o4 o9 s7 s48 s99 s105 s127 s202 s219 s242',
  spiral:'b1 b2 b4 a4 a8 b8 v1 v2 v4 v7 o8 lesson_slip s8 s35 s87 s101 s138 s160 s172 s195 s205 s224 s251 s274 s279'
 })){
  for(const key of keys.split(' '))styleByKey.set(key,style)
 }
 function style(m){
  if(!m.p)return m.fx;
  return styleByKey.get(m.key)||(m.t===5?'bolt':m.fx==='swift'?'rush':m.fx==='bold'?'wave':m.fx==='lucky'?'slash':m.t===7||m.t===9?'lob':m.t===8?'spiral':'cast')
 }
 function anchor(rect,field){
  // Images use object-fit:contain, aligned to the floor. The centre of a
  // tall box is too high for the sprite on a portrait phone.
  const size=Math.min(rect.width,rect.height),floor=rect.bottom-field.top-.04*size;
  return {x:rect.left-field.left+rect.width*.5,y:floor-size*.455,size,floor}
 }
 function plan(id,m,own,heavy,blocked,field,a,b){
  const w=field.width,h=field.height,d=own?1:-1,kind=style(m),s=a.size;
  const melee=['rush','vault','slash','roll','tap'].includes(kind);
  const gentle=kind==='tap',charge=kind==='roll'?100:kind==='vault'?80:melee?126:kind==='beam'?173:kind==='bolt'?182:123;
  const reach=Math.min(.31*b.size,Math.abs(b.x-a.x)*.24);
  const x1=b.x-d*(blocked?reach*1.32:melee?reach:.12*b.size),y1=b.y;
  const x0=a.x+d*Math.min(s*.31,Math.abs(x1-a.x)*.38),y0=a.y-s*.058;
  const lift=kind==='vault'?.39:kind==='roll'?.125:kind==='slash'?.17:kind==='tap'?.05:.10;
  // Front feet, claws or shoulder reach the near side of the target. At
  // short range only move as far as necessary to make contact.
  const dx=d*Math.max(.10*s,d*(x1-a.x)-s*(kind==='slash'?.32:.26));
  const dy=y1-a.y;
  const planted=['antlers','anchor'].includes(strideFor(id));
  const high=['dive','wisp','gleam'].includes(strideFor(id));
  const wind=(planted?.043:high?.08:.065)*s,tilt=d*(planted?5:9);
  const frames=[];
  function add(ms,x,y,turn,shadow=1){
   // Clamp to spare space, including when the fighter already touches an edge.
   x=lim(x,Math.min(0,s*.52-a.x),Math.max(0,w-a.x-s*.52));
   y=lim(y,Math.min(0,s*1.04-a.floor),Math.max(0,h-a.floor-s*.04));
   frames.push({ms,x,y,turn,shadow});
  }
  add(0,0,0,0);
  add(charge*.62,-wind*d*.77,-s*(high?.055:.012),-tilt*.60);
  add(charge,-wind*d,-s*(high?.071:0),-tilt);
  if(melee){
   const spin=kind==='roll'?360*d:0;
   const angle=kind==='slash'?tilt*1.35:tilt*.72;
   for(const q of [.18,.40,.62,.80,.94,1]){
    const p=q*q*(2-q),flight=4*q*(1-q),arc=s*lift*flight;
    add(charge+(hit-charge)*q,-wind*d*(1-p)+dx*p,dy*p-arc,
     spin*q+tilt*(q-1)+angle*p,1-flight*lift)
   }
   // A short hold gives the impact weight. The recoil is much sharper if
   // the defender meets the attack with a shield.
   add(hit+(blocked?18:46),dx,dy,spin+angle);
   add(416,dx*(blocked?.5:.79)-d*wind*.55,dy*.74-s*(blocked?.14:.075),spin-tilt*.78,.85);
   add(494,dx*.34,dy*.34-s*(gentle?.015:.13),spin-tilt*.68,.77);
   add(571,dx*.07,dy*.07-s*.041,spin-tilt*.14,.94);
   add(609,0,0,spin+tilt*.24);
   add(duration,0,0,spin)
  }else{
   const jump=high?.17:planted?.036:.084;
   add(charge+41,wind*d,-s*jump,tilt*.77,.89);
   add(charge+91,-wind*d*.37,-s*jump*.87,-tilt*.33,.93);
   add(hit,wind*d*.34,-s*jump*.61,tilt*.27,.96);
   add(414,wind*d*.22,-s*jump*.26,tilt*.25);
   add(508,0,0,-tilt*.12);
   add(duration,0,0,0)
  }
  return {kind,id,m,d,w,h,a,b,x0,y0,x1,y1,heavy,blocked,melee,gentle,charge,frames}
 }
 // Hand-drawn key poses take precedence when loaded. Never hide a resting
 // sprite for an undecoded image, or swap an awakened creature for a normal one.
 function pose(src,release,end,id){
  const actor=src.querySelector?.('.actor');
  if(!actor?.classList||motionLow)return;
  const alt=surgeActive(actor),ready=cls=>actor.querySelector?.(cls)?.naturalWidth>0;
  const hitPose=alt?'.surgeAttack':'.attackPose',coilPose=alt?'.surgeCoil':'.coilPose';
  const token=seq,ms=rate(),stamp=Symbol();
  // A late decode can still make the release. Keep the correct resting
  // form until its own drawing is ready, even on the first attack.
  actor.poseStamp=stamp;
  function show(coil,strike){
   if(actor.poseStamp!==stamp)return;
   const live=seq===token&&!motionLow&&surgeActive(actor)===alt;
   const brace=live&&coil&&ready(coilPose);
   actor.classList.toggle('surgeMove',alt&&live&&(coil||strike));
   actor.classList.toggle('anticipate',live&&coil&&!brace&&!alt&&!!actor.classList.contains?.('restDrawn'));
   actor.classList.toggle('coiling',brace);
   actor.classList.toggle('strike',live&&strike&&ready(hitPose));
   if(typeof creatureMotion!=='undefined'&&live){
    if(brace)creatureMotion.accent(actor.querySelector(coilPose),id,release*ms,true);
    if(strike&&ready(hitPose))creatureMotion.accent(actor.querySelector(hitPose),id,(end-release)*ms)
   }
  }
  show(true,false);
  setTimeout(()=>show(false,true),release*ms);
  setTimeout(()=>show(false,false),end*ms)
 }
 function windup(src,dst,id,m,own,heavy,blocked){
  if(motionLow||typeof requestAnimationFrame!=='function'||!src.getBoundingClientRect)return;
  const host=src.querySelector('.fightTravel'),target=dst.querySelector('.fightTravel');
  if(!host?.animate||!target?.animate)return;
  const field=$('field').getBoundingClientRect(),a=anchor(src.getBoundingClientRect(),field),b=anchor(dst.getBoundingClientRect(),field);
  if(!(a.size>0&&b.size>0&&field.width>0&&field.height>0))return;
  const p=plan(id,m,own,heavy,blocked,field,a,b),options={duration:duration*rate(),easing:'linear'};
  const shadow=src.querySelector('.fightShadow');
  src.classList.toggle('onStrike',true);
  const anim=host.animate(p.frames.map(f=>({
   offset:f.ms/duration,transform:'translate('+f.x+'px,'+f.y+'px) rotate('+f.turn+'deg)'
  })),options);
  if(shadow?.animate)shadow.animate(p.frames.map(f=>({
   offset:f.ms/duration,transform:'translate('+f.x+'px,'+Math.max(f.y,Math.min(0,b.floor-a.floor)*Math.abs(f.x)/Math.max(1,Math.abs(b.x-a.x)))+'px) scale('+f.shadow+')',
   opacity:f.shadow*.9
  })),options);
  anim.onfinish=anim.oncancel=()=>src.classList.toggle('onStrike',false);
  battleCoda.pan(p);
  if(p.melee&&!p.gentle)battlePresence.print(src,id,-p.d,heavy,p.charge-20);
  pose(src,p.charge*.88,p.melee?448:402,id);
  voiceMotion(src,'attack',486);
  return p
 }
 function respond(dst,id,p){
  const target=dst.querySelector('.fightTravel');
  if(!target?.animate||motionLow)return;
  const {blocked,d,heavy,b,w,gentle,kind}=p;
  const planted=['anchor','antlers'].includes(strideFor(id));
  const force=(blocked?.027:gentle?.036:heavy?.172:.102)*(planted?.69:1);
  const room=Math.max(0,(d>0?w-b.x:b.x)-b.size*.51);
  const sweep=d*Math.min(room,b.size*force),turn=d*force*58;
  const lift=b.size*force*(blocked||planted?.09:kind==='vault'?.88:.41);
  const banks=kind==='roll'||kind==='vault'||kind==='wave';
  const rebound=blocked?-.91:planted?-.05:-.22;
  const frame=(offset,n,h,rot)=>({offset,transform:'translate('+sweep*n+'px,'+(-lift*h)+'px) rotate('+turn*rot+'deg)'});
  const ms=blocked?252:heavy?366:306;
  target.animate([
   frame(0,0,0,0),frame(.09,.58,.49,.53),frame(.20,1,.94,1),
   frame(.29,1,1,1),frame(.45,.79,.71,.64),frame(.63,.21,0,rebound),
   frame(.71,rebound,banks?.22:.09,rebound*.58),frame(.87,.05,.025,.065),frame(1,0,0,0)
  ],{duration:ms*rate(),easing:'linear'});
  const relief=dst.querySelector(blocked?'.guardShell':'.actor');
  if(relief?.animate)relief.animate([{filter:'brightness(1)'},{filter:'brightness('+(blocked?1.95:1.58)+')',offset:.2},{filter:'brightness(1)'}],{duration:Math.min(ms,178)*rate()});
  if(!blocked)voiceMotion(dst,'hit',ms);
  if(blocked||heavy||p.melee)battlePresence.print(dst,id,d,heavy,blocked?8:Math.round(ms*.61));
 }
 function brace(){
  if(motionLow)return;
  const el=$('friend').querySelector('.fightTravel');
  el?.animate?.([{transform:'none'},{transform:'translate(-2%,-1%) rotate(-4deg)',offset:.28},{transform:'translate(2%,0) rotate(3deg)',offset:.58},{transform:'none'}],{duration:382*rate(),easing:'ease-out'})
 }
 function assist(src,id,d,kind){
  if(motionLow)return;
  const host=src.querySelector?.('.fightTravel');
  if(!host?.animate)return playStride(src,id,d,'sing',480);
  const sign=kind==='ward'?1:kind==='focus'?-1:0;
  const lift=kind==='ward'?0:kind==='focus'?-3:kind==='clean'?-7:-4;
  const frames=[[0,0,0,0],[.24,-2,0,-4],[.52,sign*4,lift,sign*5],[.76,sign,lift*.6,-1],[1,0,0,0]];
  host.animate(frames.map(([offset,x,y,a])=>({offset,transform:'translate('+x*d+'%,'+y+'%) rotate('+a*d+'deg)'})),
   {duration:480*rate(),easing:'ease-in-out'});
  voiceMotion(src,'sing',480)
 }
 // Canvas paths and actor movement share a clock. Sample actual keyframes
 // for the streaks so they never run ahead of a body during a leap.
 function sample(p,ms){
  const frames=p.frames;
  let i=1;while(i<frames.length-1&&frames[i].ms<ms)i++;
  const a=frames[i-1],b=frames[i],k=phrase((ms-a.ms)/(b.ms-a.ms));
  return [p.a.x+a.x+(b.x-a.x)*k,p.a.y+a.y+(b.y-a.y)*k]
 }
 function position(p,f,n=0){
  const {x0,x1,y0,y1,kind,h,d,a,b}=p;
  const bell=Math.sin(Math.PI*f),line=y0+(y1-y0)*f;
  const arc=Math.min(h*.14,Math.min(a.size,b.size)*.43,Math.min(y0,y1)*.7);
  let height=-arc*.33;
  if(kind==='lob')height=-arc;
  else if(kind==='spiral')height=Math.sin(f*9.42)*arc*.67;
  else if(kind==='wave')height=arc*.46;
  else if(kind==='beam'||kind==='bolt')height=0;
  return [x0+(x1-x0)*f+n*d*bell*.19,line+(n+height)*bell]
 }
 function paintLaunch(z,p,v,r,ink,shade,stroke,ring){
  const {d,x0,y0,charge,melee,kind}=p,ms=v*duration;
  if(ms<charge+59){
   const f=phrase(ms/charge),size=r*(.10+.34*f*f);
   z.save();z.globalAlpha=Math.min(.95,f*2.3,phrase((charge+59-ms)/59));
   if(!melee){
    for(let i=0;i<5;i++){
     const phi=i*circleTurn/5+d*f*1.41,dx=Math.cos(phi)*r,dy=Math.sin(phi)*r;
     const gap=.55*(1-f)+.28;
     stroke([[x0+dx*(gap+.22),y0+dy*(gap+.22)],[x0+dx*gap,y0+dy*gap]],i%2?ink:'#fff',Math.max(1,r*.038))
    }
    glowDisc(z,x0,y0,size*1.6,ink);
    ring(x0,y0,size,ink,r*.046);songStar(z,x0,y0,size*.93,d*f*2,'#ffffea')
   }else{
    const x=p.a.x-d*p.a.size*.19,y=p.a.floor;
    for(let i=0;i<5;i++){
     const t=f*(.5+i*.11),xx=x-r*d*t*(.43+rd(p.id,i)*.55),yy=y-r*t*(1-t)*.85;
     stroke([[xx,y],[xx-r*d*.095,yy]],i%2?'#fff2c7':ink,r*.032)
    }
   }
   z.restore()
  }
  if(!melee||ms<charge||ms>=hit+85)return;
  z.save();z.globalAlpha=phrase((ms-charge)/45)*phrase((hit+85-ms)/85)*.86;
  battleCoda.trail(z,p,phrase((ms-charge)/(hit-charge)),phrase((ms-hit)/(duration-hit)),r);
  if(kind==='roll'){
   const [x,y]=sample(p,ms);
   ring(x,y,p.a.size*.49,ink,r*.054,.88,v*10);
   ring(x,y,p.a.size*.47,'#ffffef',r*.021,.88,v*10)
  }
  z.restore()
 }
 function paintHit(z,p,q,r,ink,shade,stroke,ring){
  const {x1:x,y1:y,kind,d,heavy,blocked,m}=p;
  const t=1-(1-q)**3;
  z.save();z.translate(x,y);z.scale(r*d,r);
  z.globalAlpha=phrase((1-q)*1.6);
  if(blocked){
   // The barrier stays between the two fighters. Shards ricochet toward
   // the source rather than flying through the guarded creature.
   z.beginPath();z.moveTo(.75,-1.06);z.quadraticCurveTo(-.73,-.12,.68,1.08);
   z.strokeStyle='#126baf';z.lineWidth=.15;z.stroke();
   z.strokeStyle='#95fffe';z.lineWidth=.106;z.stroke();
   z.strokeStyle='#fff';z.lineWidth=.052;z.stroke();
   for(let i=0;i<8;i++){
    const a=-1.24+i*.355,l=t*(.8+rd(p.id,i)*1.04);
    const xx=-Math.cos(a)*l,yy=Math.sin(a)*l+q*q*.28;
    stroke([[xx*.71,yy*.71],[xx,yy]],i%2?'#8effff':'#fff6a3',.048)
   }
   songStar(z,0,0,.55*(1-q),q,'#f1feff')
  }else if(kind==='slash'||kind==='vault'){
   z.rotate(kind==='vault'?.53:-.82);
   for(let i=-1;i<=1;i++){
    const line=i*.29,travel=t*2.58-1.19;
    z.beginPath();z.moveTo(line,-1.14+t*.33);
    z.quadraticCurveTo(line-.18,.04,line+.25,travel);
    z.quadraticCurveTo(line+.07,0,line,-1.14+t*.33);
    z.fillStyle='#ffffe8';z.strokeStyle=shade;z.lineWidth=.067;z.stroke();
    z.strokeStyle=ink;z.lineWidth=.04;z.stroke();z.fill()
   }
  }else if(kind==='wave'){
   for(let i=0;i<3;i++){
    const f=phrase(q*1.7-.16*i);
    if(f>0&&f<1)ring(0,.74,(.28+f*1.16),i===1?'#fffbe8':ink,.07*(1-f),.24)
   }
  }else if(kind==='rush'||kind==='roll'){
   ring(.13,0,.23+t*.94,ink,.087*(1-q),.44,-.29);
   ring(.17,0,.18+t*.90,'#ffffdc',.035*(1-q),.44,-.29)
  }
  z.restore();
  if(!blocked&&(m.fx==='mend'||m.fx==='drain')){
   z.save();
   for(let j=0;j<3;j++){
    const f=phrase(q*1.37-j*.145);
    if(f<=0||f>=1)continue;
    const xx=x+(p.a.x-x)*f,yy=y+(p.a.y-y)*f-r*(.42+j*.36)*Math.sin(Math.PI*f);
    glowDisc(z,xx,yy,r*.26,'#54ffac');songStar(z,xx,yy,r*.109,f*3,'#ecfff3')
   }
   z.restore()
  }
 }
 // Express each starter's signature along the whole route. The gesture
 // starts at the caster's feet and arrives just as firstImpact takes over.
 function terra(z,p,f,q,r,stroke){
  if(!['roots','fault','breaker'].includes(p.kind))return false;
  const x0=p.x0,y0=p.a.floor-.10*p.a.size,x1=p.x1,y1=p.y1;
  const at=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u+Math.sin(Math.PI*u)*r*.22];
  const far=f*Math.min(.99,1-q*.025);
  const [x,y]=at(far);
  z.save();z.globalAlpha=phrase(1-q*3.1);
  if(p.kind==='breaker'){
   // A rolling curl, with spindrift thrown back from the lip.
   const body=Math.min(r,Math.max(1,Math.abs(x1-x0)*.42))*Math.sqrt(f);
   z.translate(x,y);z.scale(body*p.d,body);
   z.beginPath();z.moveTo(-1.8,.12);z.bezierCurveTo(-.8,.17,-.9,-1.11,.11,-.91);
   z.quadraticCurveTo(.81,-.8,.47,-.19);z.quadraticCurveTo(.47,-.69,.07,-.46);
   z.bezierCurveTo(-.4,-.11,.18,.15,.52,.34);z.quadraticCurveTo(-.79,.48,-1.8,.12);
   const sea=z.createLinearGradient(0,-.82,0,.39);
   sea.addColorStop(0,'#cffcff');sea.addColorStop(.23,'#18eaff');sea.addColorStop(.55,'#077ffd');sea.addColorStop(1,'#082297');
   z.fillStyle=sea;z.fill();z.strokeStyle='#bafbff';z.lineWidth=.062;z.stroke();
   z.beginPath();z.moveTo(.46,-.18);z.bezierCurveTo(.44,-1.17,-.89,-.99,-1.17,-.26);
   z.bezierCurveTo(-.65,-1.34,.77,-1.23,.46,-.18);z.fillStyle='#f7ffff';z.fill();
   for(let j=0;j<4;j++){
    z.beginPath();z.moveTo(-1.55+j*.27,.14);
    z.quadraticCurveTo(-.49,-.03-j*.23,.25,-.65-j*.065);
    z.strokeStyle=j===3?'#fff':'#6cfaff';z.lineWidth=.048;z.stroke()
   }
   for(let i=0;i<12;i++){
    const u=(f*.75+rd(i,p.id))%1;
    battleCoda.shard(z,3,.05-u*(1.23+rd(i,4)*.73),-.86-u*(.27+rd(i,7))+.93*u*u,.03+rd(i,12)*.051,3.62-1.21*u)
   }
  }else{
   const roots=p.kind==='roots',trace=[];
   for(let i=0;i<=15;i++){
    const u=Math.min(far,i/15),[xx,yy]=at(u);
    trace.push([xx,yy+(roots?Math.sin(u*14):i%2?1:-1)*r*.091*Math.sin(u*Math.PI)]);
    if(u===far)break
   }
   stroke(trace,roots?'#16382a':'#531338',r*.16);
   stroke(trace,roots?'#78d931':'#ff521a',r*.109);
   stroke(trace,roots?'#f3ff9c':'#fff589',r*.039);
   for(let i=0;i<7;i++){
    const u=(i+.5)/7,age=phrase((far-u)*3);
    if(!age)continue;
    const [xx,yy]=at(u),rise=r*Math.sin(age*2.24)*(.51+.29*rd(i,p.id));
    if(roots){
     const angle=(i%2?.74:-.52)*p.d;
     z.save();z.translate(xx,yy);z.rotate(angle);
     z.beginPath();z.moveTo(-rise*.084,0);z.quadraticCurveTo(rise*.27,-rise*.41,0,-rise);
     z.quadraticCurveTo(rise*.41,-rise*.51,rise*.075,0);z.fillStyle='#105439';z.fill();
     z.lineWidth=r*.032;z.strokeStyle='#bcff6d';z.stroke();
     for(const side of [-1,1])battleCoda.shard(z,1,rise*side*.20,-rise*(side>0?.75:.46),rise*.45,-1.56+side*.71,side);
     songStar(z,0,-rise,.12*rise,age,'#fff3ad');z.restore()
    }else{
     z.save();z.translate(xx,yy);z.scale(p.d*rise,rise);
     z.beginPath();z.moveTo(-.3,.035);z.lineTo(-.19,-.53);z.lineTo(.33,-.93);
     z.lineTo(.23,-.25);z.lineTo(.37,.05);z.closePath();z.fillStyle='#6d2037';z.fill();
     z.lineWidth=.08;z.strokeStyle='#eb3219';z.stroke();
     z.beginPath();z.moveTo(-.28,.02);z.lineTo(-.18,-.51);z.lineTo(.29,-.91);z.lineTo(.04,-.39);
     z.fillStyle='#ff7523';z.fill();z.lineWidth=.042;z.strokeStyle='#fff686';z.stroke();
     battleCoda.shard(z,2,.19,-.94,.38+rd(i,p.id)*.23,-1.12);
     battleCoda.shard(z,6,-age*.58,-.52-Math.sin(age*2.5)*.83,.14,age*5);
     z.restore()
    }
   }
   glowDisc(z,x,y,r*.44,roots?'#b2fc52':'#ff7338')
  }
  z.restore();return true
 }
 return {duration,hit,style,anchor,plan,position,sample,windup,pose,respond,brace,assist,paintLaunch,paintHit,terra}
})();

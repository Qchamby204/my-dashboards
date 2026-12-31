// The way into each dungeon past Sunvale, carved in its own town's materials. lairs.js
// raises these with the lairs, and gates.js keeps the colliders, the lamps and the
// plain version that shows until the town loads.
// Local axes: x to the right, z towards the town. Every door opens at z = -0.4.
import * as T from './three.js'
import {horn,slab,sheet,carve,moving} from './carve.js'
import {calm} from './settings.js'
const {PI,sin,cos,abs,min,max}=Math,TAU=PI*2
const ball=(r,x,y,z,sx=1,sy=1,sz=1,w=10,v=7)=>new T.SphereGeometry(r,w,v).scale(sx,sy,sz).translate(x,y,z)
const turn=(rows,x=0,z=0,n=16)=>new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),n).translate(x,0,z)
const hoop=(r,w,x,y,z,n=24,s=6)=>new T.TorusGeometry(r,w,s,n).translate(x,y,z)
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
// A dark doorway with a round head, and the light that waits a long way in.
const maw=(g,w,h,z,dark,light,m)=>{
 const s=new T.Shape(),r=w/2;s.moveTo(-r,-.5);s.lineTo(r,-.5);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,PI,false);s.lineTo(-r,-.5)
 g.push([new T.ShapeGeometry(s,8).translate(0,0,z),'Trim_Metal',3,dark],[ball(1,0,h*.36,z,w*.27,h*.3,.12,12,8),m,3,light])
}
// An arch of cut stones round a doorway.
const stones=(g,w,h,z,m,tint,{d=1.5,t=.9,n=9,key}={})=>{
 const r=w/2,y0=h-r
 for(const e of [-1,1])for(let k=0;k*.95<y0;k++)g.push([box(t+.14*(k%2),.88,d,e*(r+t/2),k*.95+.2,z),m,3,k%2?tint[0]:tint[1]])
 for(let k=0;k<n;k++){const a=((k+.5)/n-.5)*PI,big=k===(n-1)/2;g.push([box(PI*(r+t/2)/n*.96,t*(big?1.5:1),d*(big?1.2:1),0,0,0).translate(0,r+t/2+(big?.2:0),0).rotateZ(-a).translate(0,y0,z),big&&key||m,3,k%2?tint[0]:tint[1]])}
}
const feather=(l,w,d=.16)=>slab([[-.12*w,0],[.3*w,l*.12],[w*.55,l*.45],[w*.5,l*.8],[.05*w,l],[-w*.4,l*.78],[-w*.42,l*.3]],d,.05)
const flame=(g,x,y,z,s,tints)=>{for(let k=0;k<6;k++){const a=k*TAU/6;g.push([horn([[x+sin(a)*.55*s,y,z+cos(a)*.55*s],[x+sin(a+.6)*.5*s,y+.9*s,z+cos(a+.6)*.5*s],[x,y+(1.5+.7*(k%2))*s,z]],.36*s,.02,{rings:4,sides:5}),'Flame',3,tints[k%2]])}}

export const doors={
 // The Red Kilns. Three bottle kilns bound in copper, the tallest still burning, and two
 // picks crossed over the door by the last shift to leave.
 1:{parts(kit){
  const B='UnevenBrick',C='Copper',g=[],red=['#c8643e','#a84c32'],kiln=(x,z,s,lit)=>{
   g.push([turn([[-.8,4.7],[1,4.75],[3.2,4.6],[5.2,4],[7.2,3],[9.2,2],[11.4,1.45],[14,1.25],[14.6,1.7],[15.2,1.7],[15.2,1.2],[14.2,.9]].map(([y,r])=>[y*s,r*s]),x,z,18),B,3,red[s<1?1:0]])
   for(const [y,r] of [[1.2,4.85],[5.2,4.1],[9.2,2.12],[14.5,1.75]])g.push([hoop(r*s,.2*s+.04,0,0,0,22).rotateX(PI/2).translate(x,y*s,z),C,3,'#ffb890'])
   for(let k=0;k<8;k++){const a=k*TAU/8+.4;g.push([horn([[1.3,4.74],[3.2,4.7],[5.2,4.1],[7.2,3.1],[9.2,2.1]].map(([y,r])=>[x+sin(a)*r*s,y*s,z+cos(a)*r*s]),.16*s,.12*s,{rings:8,sides:4}),C,3,'#e08a60'])}
   for(let k=0;k<7;k++){const a=(k-3)*.42;if(s===1&&abs(k-3)<2)continue;g.push([ball(.42*s,x+sin(a)*4.3*s,4.1*s,z+cos(a)*4.3*s,1,1.5,.6,7,5),lit?'Flame':'Trim_Metal',3,lit?'#ffa040':'#3a2a30'])}
   if(lit)flame(g,x,14.6*s,z,1.5,['#ff7a1e','#ffc04a'])
  }
  kiln(0,-5,1,true);kiln(-7.4,-6.6,.6,false);kiln(7,-7.4,.72,true)
  stones(g,3.4,4.9,.2,B,['#e09468','#b85c3c'],{d:2.6,t:1.05,key:C});maw(g,3.4,4.9,.1,'#3a1614','#ff8a30','Flame')
  // Crossed picks, each as long as a cart.
  for(const e of [-1,1]){
   g.push([horn([[e*-3.6,5.4,1.5],[0,8,1.9],[e*3.2,10.3,1.5]],.24,.2,{rings:6,sides:7}),'WoodTrim',3,'#a06a48'])
   g.push([horn([[e*1.2,11.6,1.5],[e*2.6,11.2,1.7],[e*3.5,10.4,1.7],[e*4.1,9.3,1.7],[e*4.2,7.9,1.5]],t=>.1+.42*sin(t*PI),0,{rings:14,sides:7}),C,3,'#ffd0a8'],[ball(.55,e*3.25,10.35,1.6,1,1,1,8,6),'Gold',3])
  }
  g.push([ball(.95,0,7.95,2.1,1,1,.5,8,6),'Gold',3],[ball(.6,0,7.95,2.5,1,1,.5,6,4),'Flame',3,'#ffb04a'])
  // Fired pots stacked to cool, and a spill of coals.
  for(const [x,z,s] of [[-4.4,2,1],[-5.7,1.2,1.3],[-3.5,2.9,.7],[4.4,2.9,.9]])g.push([turn([[-.2,.3],[.2,.62],[.8,.75],[1.3,.5],[1.5,.42],[1.7,.55]].map(([y,r])=>[y*s,r*s]),x,z,10),C,3,s>1?'#d9966a':'#ffc090'])
  carve(kit,'Door',g)
 }},
 // Stillwater Vault. Something came up the lake for what was behind the round door, and
 // the frost took it with its arms still round the ring.
 2:{parts(kit){
  const R='RockTrim',I='Ice',g=[],M='Trim_Metal'
  g.push([turn([[-1,9.6],[1.6,9],[4,8],[6.6,6.2],[8.6,3.8],[9.6,0]],0,-8.4,14).scale(1.15,1,.72).translate(0,0,-2.4),R,4,'#9fb6cc'],[turn([[5.6,7.3],[6.8,6.5],[8.8,4],[9.9,0]],0,-8.4,14).scale(1.15,1,.72).translate(0,.15,-2.4),'Snow',3])
  g.push([hoop(3.5,.75,0,3.2,-1,30,8),R,3,'#8fa8c4'],[hoop(2.75,.3,0,3.2,-.4,28),'Gold',3],[hoop(4.3,.26,0,3.2,-.7,30),'Gold',3],[new T.CircleGeometry(2.75,24).translate(0,3.2,-.9),M,3,'#16263e'],[ball(1.5,0,2.7,-.85,1,1.1,.1,12,8),I,3,'#8fe0ff'])
  for(let k=0;k<12;k++){const a=k*TAU/12;g.push([ball(.3,sin(a)*3.55,3.2+cos(a)*3.55,-.25,1,1,.7,6,4),'Gold',3])}
  // The door, rolled aside.
  g.push([new T.CylinderGeometry(2.6,2.6,.7,24).rotateX(PI/2).translate(6.4,2.5,1.5),R,3,'#7f9ab8'],[hoop(2.5,.28,6.4,2.5,1.85,26),'Gold',3],[hoop(1.1,.2,6.4,2.5,2,16),'Gold',3],[ball(.6,6.4,2.5,2,1,1,.6,8,6),I,3,'#a8ecff'])
  for(let k=0;k<4;k++){const a=k*PI/4;g.push([box(.26,4.8,.26,0,0,0).rotateZ(a).translate(6.4,2.5,1.95),'Gold',3])}
  // The kraken: a hooded head over the ring, and arms that curl round it.
  g.push([sheet((t,u)=>{const a=(u-.5)*TAU,r=[2.7,3.2,3.1,2.6,1.7,.7,.05][Math.round(t*6)],y=8.1+t*7.6;return [sin(a)*r*(1+.05*cos(a*6)),y,-4.6-t*2.4+cos(a)*r*.9]},6,18),I,3,'#5fa8dc'])
  for(const e of [-1,1]){
   g.push([ball(.95,e*1.7,9.7,-2.15,1.25,.62,.6,10,7),'Gold',3,'#ffe27a'],[ball(.6,e*1.62,9.7,-1.68,.24,.95,.4,7,6),M,3,'#140a22'],[horn([[e*.25,9.6,-1.2],[e*1.5,10.45,-1.35],[e*3.1,11.5,-2.2],[e*4.4,13,-3]],t=>.62*(1-t)**.6+.05,0,{rings:9,sides:7}),I,3,'#3f7fbe'],[horn([[e*.7,8.9,-1.7],[e*1.8,8.85,-1.6],[e*2.8,9.3,-2.2]],.3,.1,{rings:5,sides:6}),I,3,'#3f7fbe'])
   for(const [p,r] of [
    [[[e*1.6,8.6,-3],[e*4.6,8.8,-1.2],[e*6.1,6.2,.1],[e*4.9,3.4,.5],[e*3.4,2.2,.6],[e*3.1,.9,.9],[e*4.1,.2,1.6]],.95],
    [[[e*2.1,9,-3.6],[e*6.4,11,-2.6],[e*9.2,8.6,-1.6],[e*9,4.4,-.8],[e*7.8,1,.6],[e*9,-.1,2.4],[e*10.6,.6,3.2],[e*10.4,1.8,3]],1.05],
    [[[e*2.2,10,-4.6],[e*5.8,13.6,-4.8],[e*8.6,14.6,-4],[e*10.4,12.8,-3.2],[e*9.8,11.2,-2.8],[e*8.6,11.6,-2.8]],.8]]){
    g.push([horn(p,t=>r*(1-t)**.75+.1,0,{rings:24,sides:8}),I,3,'#74bcec'])
    const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));for(let k=2;k<9;k++){const t=k/10,q=c.getPoint(t),w=r*(1-t)**.75+.1;g.push([ball(w*.36,q.x-e*w*.35,q.y-w*.2,q.z+w*.86,1,1,.5,7,4),'Snow',3,'#e4f4ff'])}
   }
  }
  for(let k=0;k<11;k++){const a=(k-5)*.27,l=.7+.9*abs(sin(k*2.7));g.push([new T.ConeGeometry(.2,l,5).rotateX(PI).translate(sin(a)*2.5,3.2+cos(a)*2.6-l/2,-.2),I,3,'#d4f4ff'])}
  carve(kit,'Door',g)
 }},
 // Observatory of Glass. A dome of night sky, a telescope as tall as a tower, and rings
 // that still follow a star nobody else can find.
 3:{parts(kit){
  const N='Night',M='Moonstone',S='Star',g=[],z=-5.4
  g.push([turn([[-1,6.2],[.6,6.1],[.8,5.7],[3.8,5.5],[4,5.9],[4.5,5.9]],0,z,20),M,3,'#e4dcff'],[hoop(5.85,.24,0,0,0,30).rotateX(PI/2).translate(0,4.5,z),'Gold',3],[ball(5.6,0,4.5,z,1,.98,1,20,12),N,4])
  for(let k=0;k<10;k++){const a=k*TAU/10+.31,p=[];for(let t=0;t<=6;t++){const b=t/6*1.35;p.push([sin(a)*cos(b)*5.65,4.5+sin(b)*5.55,z+cos(a)*cos(b)*5.65])}g.push([horn(p,.17,.12,{rings:9,sides:5}),'Gold',3])}
  // The telescope, in three drawn tubes.
  const tube=(y0,y1,r)=>new T.CylinderGeometry(r,r,y1-y0,16).translate(0,(y0+y1)/2,0),tip=q=>q.rotateX(.5).rotateZ(-.42).translate(0,8.4,z+.4)
  g.push([tip(tube(-1,4.6,1.55)),N,3],[tip(tube(4.4,8,1.2)),M,3,'#d8ccff'],[tip(tube(7.8,10.4,1.5)),N,3])
  for(const [y,r] of [[.8,1.66],[4.5,1.66],[7.9,1.6],[10.4,1.62]])g.push([tip(hoop(r,.2,0,0,0,20).rotateX(PI/2).translate(0,y,0)),'Gold',3])
  g.push([tip(ball(1.42,0,10.3,0,1,.42,1,14,6)),S,3,'#e8d0ff'])
  stones(g,3.4,4.9,.1,M,['#ffffff','#cfc4f4'],{d:2.2,t:.95,key:'Gold'});maw(g,3.4,4.9,0,'#1c1040','#cda4ff',S)
  // A gold moon rests on the door, horns up, with a star between them.
  {const c=[];for(let k=0;k<=20;k++){const a=PI*(1.12+.76*k/20);c.push([cos(a)*2.3,7.9+sin(a)*2.1,1])}g.push([horn(c,t=>.08+.62*sin(t*PI),0,{rings:20,sides:8}),'Gold',3])}
  for(let k=0;k<8;k++)g.push([slab([[-.2,0],[0,k%2?.9:1.7],[.2,0]],.14,.04).rotateZ(k*TAU/8).translate(0,7.7,1.1),S,3,'#ffffff'])
  for(const e of [-1,1]){
   g.push([turn([[-.5,.95],[.4,.85],[.6,.5],[5,.42],[5.2,.8],[5.6,.85],[5.7,.4]],e*3.6,1.4,10),N,3],[hoop(.7,.13,0,0,0,14).rotateX(PI/2).translate(e*3.6,5.4,1.4),'Gold',3])
   for(let k=0;k<5;k++){const a=k*TAU/5;g.push([new T.ConeGeometry(.42,k?1.8:2.9,5).rotateX(k?.5:0).rotateY(a).translate(e*3.6+sin(a)*(k?.35:0),k?6.4:7,1.4+cos(a)*(k?.35:0)),S,3,k%2?'#ffc8ff':'#c4b0ff'])}
  }
  carve(kit,'Door',g)
  const r=[];for(const [q,w,a,b] of [[8.6,.24,.3,.1],[7.7,.2,1.2,.6],[6.9,.18,-.7,-.4]]){const place=f=>f.rotateX(a).rotateY(b);r.push([place(hoop(q,w,0,0,0,44,5)),'Gold',3]);for(let k=0;k<6;k++){const s=k*TAU/6;r.push([place(ball(.42,sin(s)*q,cos(s)*q,0,1,1,1,7,5)),k?M:S,3,'#ffffff'])}}
  carve(kit,'SkyRings',r)
 },live({b,kit,group}){const s=moving(kit,'SkyRings');s.position.set(...b.at(0,8.6,-5.4));group.add(s);return t=>{if(!calm())s.rotation.set(.12*sin(t*.11),t*.06,0)}}},
 // The Gilded Well. Two cobras were raised to guard the water. Now they guard the gold
 // that somebody poured in after it.
 4:{parts(kit){
  const P='Plaster',B='UnevenBrick',g=[],z=-3.6,jade='#2fa596',deep='#1d7f7c'
  for(let k=0;k<18;k++){if(k<2||k===17)continue;const a=k*TAU/18;g.push([box(1.5,2.3,1.1,0,.45,4.5).rotateY(a).translate(0,0,z),B,3,k%2?'#f4d49a':'#dcb074'],[box(1.62,.34,1.35,0,1.74,4.5).rotateY(a).translate(0,0,z),'Gold',3])}
  g.push([new T.CircleGeometry(4.1,24).rotateX(-PI/2).translate(0,.12,z),'Trim_Metal',3,'#2a1626'],[ball(2.6,0,.1,z-.7,1,.16,.8,14,5),'Gold',3,'#ffe08a'])
  for(let k=0;k<6;k++)g.push([box(3.2-k*.16,.16,.66,0,.24-.02*k,z+3.7-k*.75),B,3,['#f4d49a','#d8b078','#b08a60','#8a6448','#604236','#402a2a'][k]])
  for(const e of [-1,1]){
   // Coils on the ground, a neck that rises and bends over the well.
   const c=[];for(let k=0;k<=22;k++){const a=k/22*TAU*1.6+(e>0?0:PI),r=2.5-.045*k;c.push([e*7.1+cos(a)*r,.35+k*.085,-3.2+sin(a)*r])}
   g.push([horn(c,.95,.95,{rings:44,sides:9}),P,3,deep])
   const neck=[[e*7.1,1.4,-4],[e*8,4.4,-5.6],[e*7.6,8.4,-5.2],[e*6.4,11.6,-3.2],[e*5.2,13,-1.2]]
   g.push([horn(neck,1.25,.95,{rings:18,sides:11}),P,3,jade])
   // Gold scutes down the throat.
   {const q=new T.CatmullRomCurve3(neck.map(v=>new T.Vector3(...v)));for(let k=1;k<13;k++){const s=q.getPoint(k/14),d=q.getTangent(k/14),w=1.3-.02*k;g.push([new T.CylinderGeometry(w*.86,w*.86,.42,9,1,false,-1.15,2.3).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d)).translate(s.x-e*.12,s.y-.06,s.z+.36),'Gold',3,k%2?'#ffe6a0':'#e0ac48'])}}
   // The hood: a wide cupped shield, ribbed in gold.
   const hood=(u,t,o=0)=>{const w=3.1*sin(PI*min(1,.12+t*.9))**.8,s=(u-.5)*2;return [e*7+s*w-e*t*1.5,7+t*6.6,-5.1+t*3.4+abs(s)**2*1.3+o]}
   g.push([sheet((t,u)=>hood(u,t),10,12,{both:true}),P,3,jade])
   for(const s of [.02,.2,.36,.64,.8,.98]){const p=[];for(let k=0;k<=8;k++)p.push(hood(s,k/8,.12));g.push([horn(p,.17,.08,{rings:12,sides:5}),'Gold',3])}
   for(const s of [.24,.76]){const [x,y,q]=hood(s,.6,.3);g.push([ball(.62,x,y,q,1,1.3,.4,8,6),'Ruby',3,'#ff6a7a'],[hoop(.68,.13,x,y,q,14),'Gold',3])}
   // The head, jaws parted.
   g.push([ball(1.5,e*4.9,13.4,-.6,1,.62,1.35,12,8),P,3,jade],[horn([[e*4.9,13.6,-.6],[e*4.4,13.4,1.1],[e*4,12.8,2.5]],1.15,.55,{rings:7,sides:10,flat:.62}),P,3,jade],[horn([[e*5,12.6,-.4],[e*4.6,11.9,.9],[e*4.4,11.3,1.9]],.8,.35,{rings:6,sides:8,flat:.5}),'Gold',3,'#f0c060'])
   for(const s of [-1,1])g.push([horn([[e*4.05+s*.5,12.6,2.1],[e*4.05+s*.5,11.9,2.35],[e*4.1+s*.48,11.1,2.1]],.2,.02,{rings:4,sides:5}),'RockTrim',3,'#ffffff'],[ball(.4,e*4.75+s*1.02,13.85,.55,.7,.9,1,7,5),'Ruby',3,'#ff4058'],[horn([[e*4.6+s*.7,14.2,1.2],[e*4.8+s*1.15,14.5,.4],[e*5+s*1.2,14.3,-.7]],.24,.08,{rings:5,sides:5}),'Gold',3])
   g.push([slab([[-.7,0],[-.5,1.2],[0,2],[.5,1.2],[.7,0]],.4,.08).rotateX(-.3).translate(e*4.9,14.2,-.6),'Gold',3],[ball(.4,e*4.9,14.9,-.5,1,1.4,.7,7,5),'Ruby',3,'#ff6a7a'])
  }
  for(let k=0;k<16;k++){const a=k*2.4,r=2+k*.17;g.push([new T.CylinderGeometry(.28,.28,.08,8).rotateX(.3*sin(k)).translate(sin(a)*r,.12,2+cos(a)*r*.45),'Gold',3])}
  carve(kit,'Door',g)
 }},
 // Briar Court. Two old briars grew into a gate and never stopped growing.
 5:{parts(kit){
  const K='Bark',L='Leaf',P='Bloom',g=[]
  for(const e of [-1,1]){
   for(let s=0;s<4;s++){const p=[];for(let k=0;k<=14;k++){const q=k/14,W=q*6+s*TAU/4,r=1.05*(1-.55*q);p.push([e*(3.7+1.9*sin(q*PI)-3.9*q*q)+sin(W)*r,-.8+12.4*sin(q*PI*.52),-1-.6*sin(q*PI)+cos(W)*r])}g.push([horn(p,.68,.26,{rings:24,sides:7}),K,3,s%2?'#8a5a48':'#6f7a4c'])}
   // Thorns as long as spears, all pointing out.
   for(let k=0;k<9;k++){const q=.1+k*.095,x=e*(3.7+1.9*sin(q*PI)-3.9*q*q),y=-.8+12.4*sin(q*PI*.52),l=2.9-.16*k,a=.25+q*.9;g.push([horn([[x+e*.6,y,-.8],[x+e*(.6+l*.55*cos(a)),y+l*.4*sin(a),-.6],[x+e*(.6+l*cos(a)),y+l*sin(a)+.3,-.1]],.36,.02,{rings:5,sides:6}),'RockTrim',3,'#f0c8b8'])}
   // A lesser briar runs out along the ground and rears up.
   g.push([horn([[e*4,.4,-1.6],[e*6.4,1.6,-2.4],[e*8.6,.2,-3.4],[e*10.4,1.4,-4.6],[e*10.8,4.4,-4.4],[e*9.6,6.6,-3.4],[e*8.4,6.4,-2.8]],.75,.12,{rings:22,sides:7}),K,3,'#6f7a4c'])
   for(const [x,y,q,r] of [[6.4,2.2,-2.6,1.7],[8.7,1.2,-3.6,1.9],[5.6,4.6,-2.4,1.3],[10.7,3,-4.8,1.2]])for(let k=0;k<7;k++){const a=k*TAU/7;g.push([slab([[-.05,0],[.42*r,.5*r],[0,1.35*r],[-.42*r,.5*r]],.05,.02).rotateX(.8).rotateY(a).translate(e*x,y,q),L,3,k%2?'#4aa848':'#2f8a48'])}
  }
  // Roses for a crown: petals wound round a bud.
  const rose=(x,y,z,s,tint)=>{for(let r=0;r<3;r++)for(let k=0;k<5+r;k++){const a=k*TAU/(5+r)+r*.5;g.push([sheet((t,u)=>{const b=(u-.5)*1.25*sin(PI*(.18+t*.72)),R=(.25+r*.42)*(.5+t*.9);return [sin(b)*R*1.7,cos(b)*R+t*.25*r,.9-r*.42+t*(.95-r*.42)-abs(u-.5)*.3*r]},4,4,{both:false}).scale(s,s,s).rotateZ(a).translate(x,y,z),P,3,tint[r]])}g.push([ball(.5*s,x,y,z+.9*s,1,1,1,8,6),'Gold',3,'#ffe08a'])}
  const hot=['#ff9ab8','#f0507c','#c42a5c'],pale=['#fff0f4','#ffb8cc','#f07ca0']
  rose(0,11.7,.2,2.1,hot);rose(-3,10.6,.1,1.35,pale);rose(3,10.6,.1,1.35,pale);rose(-5.1,8.2,0,1,hot);rose(5.1,8.2,0,1,hot)
  for(let k=0;k<14;k++){const a=(k/13-.5)*2.6,x=sin(a)*4.6,y=6.9+cos(a)*4;g.push([slab([[-.05,0],[.7,.9],[0,2.4],[-.7,.9]],.06,.02).rotateX(-.35).rotateZ(-a*1.1).translate(x,y,-.7),L,3,k%2?'#57b84e':'#2f8a48'])}
  // Green dark behind, hung with creepers.
  g.push([ball(5.2,0,3.4,-4.8,1.1,1.05,.62,14,9),L,3,'#1f6a40']);maw(g,4.4,6.4,-1.5,'#0c2a22','#a4ff8c','Sap')
  for(const [x,l] of [[-1.7,2.2],[-.9,1.2],[.1,1.7],[1,1],[1.7,2.5]])g.push([horn([[x,7.6,-.9],[x+.15,7.4-l*.5,-.8],[x,7.4-l,-.9]],.1,.03,{rings:4,sides:4}),K,3,'#5a8a3c'],[ball(.24,x,7.3-l,-.9,1,1.3,1,6,5),'Sap',3,'#d8ff90'])
  carve(kit,'Door',g)
 }},
 // Furnace Below. An iron warlord's helm, buried to the chin. The way in is its mouth.
 6:{parts(kit){
  const I='Iron',S='Steel',V='Lava',g=[]
  // Skull of the helm, cheek plates, brow and crest.
  g.push([sheet((t,u)=>{const a=(u-.5)*PI*1.5,b=t*PI*.5,r=5.6*cos(b)**.55;return [sin(a)*r,5.4+sin(b)*7.6,-4.2+cos(a)*r*.86]},9,18),I,4,'#8a8496'])
  for(const e of [-1,1]){
   g.push([slab([[1.95,-1],[5,-1],[5.7,3],[5.5,7.4],[3.4,7.2],[2.5,5.6],[1.95,4.6]].map(([x,y])=>[e*x,y]),2.6,.16).translate(0,0,-1.3),I,3,'#9a92a6'],[slab([[3,-.4],[4.3,-.4],[4.8,3],[4.4,5.6],[3.3,4.6]].map(([x,y])=>[e*x,y]),.4,.12).translate(0,0,.35),S,3,'#d8c8c0'])
   // Slit eyes with the fire behind them.
   g.push([slab([[.9,7],[4.4,8.3],[4.7,9.4],[1.2,8.1]].map(([x,y])=>[e*x,y]),.3,.05).translate(0,0,.62),V,3,'#ffd080'],[slab([[.4,8.1],[4.9,9.9],[5.6,11.4],[.5,9.5]].map(([x,y])=>[e*x,y]),1.5,.14).translate(0,0,.7),S,3,'#e0d0c8'],[slab([[.8,6],[4.6,6.9],[4.7,7.8],[.9,6.8]].map(([x,y])=>[e*x,y]),1.2,.1).translate(0,0,.6),I,3,'#9a92a6'])
   // Horns that sweep out, forward and up.
   const H=[[e*4.6,10.4,-3.6],[e*8.4,10.6,-3],[e*11.2,13,-1.2],[e*11.4,17,.6],[e*9.4,20,1.4]];g.push([horn(H,t=>1.5*(1-t)**.72+.05,0,{rings:24,sides:10,bands:4}),'RockTrim',3,'#d0a488'],[hoop(1.55,.34,0,0,0,16).rotateY(PI/2).translate(e*5.2,10.4,-3.5),S,3])
   for(const [q,h] of [[.18,1.5],[.34,1.2],[.5,.9]]){const p=new T.CatmullRomCurve3(H.map(v=>new T.Vector3(...v))).getPoint(q);g.push([horn([[p.x,p.y+.6,p.z],[p.x+e*.3,p.y+1.2+h*.5,p.z],[p.x+e*.2,p.y+1.2+h*1.3,p.z]],.4,.02,{rings:4,sides:6}),S,3])}
   // Stacks behind, breathing.
   g.push([turn([[-1,1.7],[.8,1.5],[1,1.15],[7,1.05],[7.3,1.4],[10.6,1],[11,1.5],[11.8,1.5],[11.8,1]],e*6.6,-4.8,12),I,3,'#7c7688']);for(const y of [3,5.4,9])g.push([hoop(1.22,.18,0,0,0,14).rotateX(PI/2).translate(e*6.6,y,-4.8),V,3,'#ff9a50']);flame(g,e*6.6,11.6,-4.8,1.1,['#ff6a1e','#ffc04a'])
   g.push([horn([[e*3.6,.4,2.4],[e*4.3,1.5,2.7],[e*4,3.2,2.4]],.5,.03,{rings:6,sides:7}),'RockTrim',3,'#f0d8c0'])
  }
  g.push([slab([[-.8,4.9],[.8,4.9],[.95,9.4],[0,11],[-.95,9.4]],1.7,.16).translate(0,0,1),S,3,'#e0d0c8'])
  // A ridge of blades from brow to nape.
  for(let k=0;k<7;k++){const a=.42+k*.2,h=2.6-.12*abs(k-2)*2;g.push([slab([[-.9,0],[.9,0],[.5,h*.7],[-.3,h]],.42,.08).rotateY(PI/2).rotateX(-a*.6).translate(0,5+7.9*sin(PI/2-(a-.42)*.3),1.2-k*1.35-(k>4?.3:0)),S,3,'#d88a68'])}
  // Teeth, throat, and the chin plate for a doorstep.
  maw(g,4.1,5.6,-.9,'#3a1014','#ffb040',V)
  for(let k=0;k<5;k++)g.push([new T.ConeGeometry(.44,1.5+.3*(k%2),6).rotateX(PI).translate((k-2)*.86,4.75,.15),'RockTrim',3,'#f4e0cc'])
  g.push([box(4.6,.7,1.2,0,5.4,0),I,3,'#9a92a6'],[slab([[-3.8,-.2],[3.8,-.2],[3.1,2.6],[0,3.4],[-3.1,2.6]],.5,.1).rotateX(PI/2).translate(0,.22,-.2),I,3,'#8a8496'])
  for(let k=0;k<5;k++)g.push([horn([[(k-2)*1.1,.2,2.4-abs(k-2)*.14],[(k-2)*1.1,.18,1.2],[(k-2)*.9,.2,-.6]],.12,.16,{rings:4,sides:4}),V,3,'#ff9040'])
  carve(kit,'Door',g)
 }},
 // Crown of Morning. White stairs, two wings, and the crown they were raised to carry.
 7:{parts(kit){
  const M='Marble',D='Dawn',g=[]
  for(let k=0;k<5;k++)g.push([box(9.6-k*.5,.5,.8,0,.98-k*.25-.12,-.6+k*.62),M,3,k%2?'#e4ecf6':'#ffffff'],[box(9.6-k*.5,.1,.14,0,1.2-k*.25,-.2+k*.62),'Gold',3])
  g.push([box(10.4,2,5.6,0,.2,-3.8),M,3])
  stones(g,4,8.2,-1.6,M,['#ffffff','#dfe8f4'],{d:1.8,t:1,n:11,key:'Gold'})
  {const s=new T.Shape();s.moveTo(-2,1);s.lineTo(2,1);s.lineTo(2,6.2);s.absarc(0,6.2,2,0,PI,false);s.lineTo(-2,1);g.push([new T.ShapeGeometry(s,10).translate(0,0,-1.9),D,3,'#fff4d0'])}
  g.push([new T.TorusGeometry(2.1,.14,6,20,PI).translate(0,6.2,-.65),'Gold',3])
  for(const e of [-1,1]){
   // Each wing springs from a gold shoulder in three ranks, longest behind.
   for(const [r,n,L,W,tint] of [[0,9,11.4,2,'#ffffff'],[1,8,7.8,1.7,'#e8f0fa'],[2,6,4.8,1.4,'#ffd878']])for(let k=0;k<n;k++){const q=k/(n-1),a=.12+q*1.5,l=L*(1-.42*q*q);g.push([feather(l,W).scale(e,1,1).rotateX(-.08+.05*r).rotateZ(-e*a).translate(e*(3.5+q*.9),3.6-q*1.3,-3.6+r*.55+.05*k),r===2?'Gold':'Plaster',3,tint])}
   g.push([horn([[e*2.9,1.2,-2.2],[e*3.7,3,-1.7],[e*4.3,5.4,-1.6],[e*4,7.6,-1.8],[e*3.1,8.6,-1.8],[e*2.9,7.8,-1.6]],t=>.2+.42*sin(PI*min(1,.2+t*.75)),0,{rings:16,sides:8}),'Gold',3],[ball(.85,e*3.75,4.6,-1.15,1,1.25,.6,10,7),D,3,'#ffffff'],[hoop(.95,.16,e*3.75,4.6,-1.1,16),'Gold',3])
   g.push([turn([[-.5,.95],[.5,.85],[.7,.5],[2,.42],[2.3,.95],[2.7,1],[2.7,.7]],e*5.6,2.2,12),M,3]);flame(g,e*5.6,2.5,2.2,.9,['#fff0b0','#ffc45a'])
  }
  carve(kit,'Door',g)
  // Feathers are white at the tip and cooler towards the shoulder.
  for(const q of kit.parts.get('Door'))if(q.m==='Plaster')for(let k=0;k<q.p.length;k+=3){const d=Math.hypot(abs(q.p[k])-3.6,q.p[k+1]-3.2),t=min(1,d/10),v=.62+.5*t;q.c[k]*=1.35*v;q.c[k+1]*=1.62*v;q.c[k+2]*=2.35*v*(1.08-.1*t)}
  const c=[[hoop(3.3,.32,0,0,0,36).rotateX(PI/2),'Gold',3],[new T.CylinderGeometry(3.5,3.2,1.2,32,1,true).translate(0,.7,0),'Gold',3],[new T.CylinderGeometry(3.3,3,1.2,32,1,true).scale(-1,1,1).translate(0,.7,0),'Gold',3,'#c89030'],[hoop(3.5,.2,0,0,0,36).rotateX(PI/2).translate(0,1.3,0),'Gold',3]]
  for(let k=0;k<12;k++){const a=k*TAU/12,b=k%2,h=b?2.2:4;c.push([slab([[-.72,0],[.72,0],[.28,h*.5],[0,h],[-.28,h*.5]],.2,.05).rotateX(.1).translate(0,1.2,3.4).rotateY(a),'Gold',3],[ball(b?.3:.5,0,1.4+h,3.8+h*.02,1,1.3,1,8,6).rotateY(a),D,3,'#ffffff'],[ball(.36,0,.7,3.48,1,1.3,.5,7,5).rotateY(a),b?D:'Scale',3,b?'#ffffff':'#8fd8ff'])}
  carve(kit,'Crown',c)
 },live({b,kit,group}){const s=moving(kit,'Crown');s.rotation.order='YXZ';group.add(s);const at=b.at(0,11.4,-2.4);s.position.set(...at);return t=>{if(calm())return;s.position.y=at[1]+.3*sin(t*.7);s.rotation.y=t*.16}}}
}

// The Banner Fields: a green valley between two camps, with an old mill, a broken tower and
// a ring of standing stones. strife.js decides who fights where. Everything a hero can
// bump into is listed in `blocks`, and drawn here in the same place.
import * as T from './three.js'
import {Hall,metal,wood,cloth} from './halls.js'
import {brazier,ball,pebble,hoop,tube} from './crypts.js'
import {ROCK,TIMBER,METAL,GLOW,LEAF} from './vault.js'
const {PI,sin,cos,abs,max,min,hypot,round}=Math,TAU=PI*2,Y=[0,1,0],gold='#e0a848',ours='#2f6ad0',theirs='#c23a34'
export const flags=[{x:-10.5,z:3,name:'the Old Mill'},{x:0,z:-1,name:'the Broken Tower'},{x:10.5,z:-5,name:'the Standing Stones'}]
export const field={x:16,z:24}
// Ruined walls round the middle flag, stones round the east one, carts and rocks between.
export const blocks=[
 ...[.62,1.05,2.1,3.7,4.15,5.25].map(a=>[sin(a)*6,-1+cos(a)*6,.95,'wall',a]),
 ...[.3,1.5,2.7,3.9,5.1].map(a=>[10.5+sin(a)*4.9,-5+cos(a)*4.9,.7,'stone',a]),
 [-14.2,-1.2,1.5,'mill',0],[-6.6,9.6,.95,'cart',.6],[6.8,8.4,1,'rock',1],[-7.4,-10.4,1,'rock',2],[4.2,-14.2,.95,'cart',2.4],[13.4,6.2,1.1,'rock',3],[-12.4,-14.2,1,'rock',4],[12.6,15,1,'rock',5],[-13,14.6,.9,'hay',1],[-3.6,-9.4,.9,'hay',2],[8.4,3.2,.9,'hay',0]
]
export async function raiseField({hue,plain=false}){
 const X=field.x,Z=field.z,h=new Hall({box:[-26,26,-34,34],hold:(x,z)=>abs(x)<25&&abs(z)<33,seed:4001,gloss:.2,moss:'#5e8a3c',grown:-.04,alt:'#b4ac98',dim:[.70,.70,.66],
  lamps:[...flags.map(f=>[f.x,3,f.z,'#fff0b0',.5,8]),[-5,2,21,'#ffb45a',.9,7],[5,2,21,'#ffb45a',.9,7],[-5,2,-21,'#ff8a4a',.9,7],[5,2,-21,'#ff8a4a',.9,7]]},plain),{q}=h
 const green=['#74a046','#78a449','#709c44','#7ca84c'],stone=['#a8a08c','#b6ae9a','#98907e','#c2baa6']
 // Meadow, laid in broad soft squares, with worn paths between the flags and camps.
 for(let x=-26;x<26;x+=4)for(let z=-34;z<34;z+=4)q.slab([x+2,0,z+2],[1,0,0],[0,0,-1],Y,4.02,4.02,h.pick(green),{kind:LEAF,bevel:.01,sink:0,edge:1,joint:1})
 const path=(a,b)=>{const L=hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=.6){const f=s/L,u=a[0]+(b[0]-a[0])*f+sin(s*.7)*.4,w=a[1]+(b[1]-a[1])*f+cos(s*.6)*.3;q.add(ball,[u,-.12,w],h.rnd()<.5?'#b39a68':'#ad9462',{kind:LEAF,s:[h.r(.85,1.2),.15,h.r(.8,1.1)],ry:s})}}
 const S=[0,20],N=[0,-20],P=flags.map(f=>[f.x,f.z]);for(const [a,b] of [[S,P[0]],[S,P[1]],[S,P[2]],[N,P[0]],[N,P[1]],[N,P[2]]])path(a,b);await h.pour()
 for(let k=0;k<420;k++){const x=h.r(-X-5,X+5),z=h.r(-Z-6,Z+6);if(flags.some(f=>hypot(x-f.x,z-f.z)<3.4))continue;const s=h.r(.25,.6),t=h.pick(green);for(let j=0;j<2;j++)q.gem(x+j*.16,0,z,.07,s*1.5,'#a8d060',{kind:LEAF,rx:h.r(-.35,.35),rz:h.r(-.35,.35),sides:3,root:.7});if(k%6===0)q.gem(x,.3+s*.6,z,.1,.14,h.pick(['#ffffff','#ffd86a','#e07ad0','#ff8a6a']),{kind:LEAF,sides:4,root:.9})}
 await h.pour()
 // Banks and hedges close the valley on both sides.
 for(const s of [-1,1])for(let k=0;k<17;k++){const z=-32+k*4;q.add(ball,[s*(X+4.6+h.r(0,1.4)),-.4,z],h.pick(green),{kind:LEAF,s:[h.r(3.2,4.4),h.r(1.8,3),h.r(2.8,3.8)],ry:k});for(let j=0;j<3;j++)q.add(pebble,[s*(X+2+h.r(0,1.2)),.45,z+j*1.3],h.pick(['#4f8638','#5d9640','#457a32']),{kind:LEAF,s:[h.r(.7,1.1),h.r(.6,1.1),h.r(.7,1.1)],ry:j+k});if(k%3===1){const x=s*(X+5.4),t=2.6+h.r(0,1);h.limb([[x,0,z],[x+.2,t,z],[x-.1,t+1.8,z+.2]],.42,.2,'#7a5a3c',TIMBER,{rings:5,sides:6});for(let j=0;j<6;j++){const a=j*2.4,r=j?1.5:0;q.add(ball,[x+sin(a)*r,t+2.6+h.r(-.5,1),z+cos(a)*r],h.pick(['#5a9a3e','#6cae48','#4a8636']),{kind:LEAF,s:[h.r(1.2,1.8),h.r(.9,1.3),h.r(1.2,1.8)],ry:j})}}}
 await h.pour()
 // --- What stands in the way --------------------------------------------------------------
 for(const [x,z,r,kind,a] of blocks){
  if(kind==='wall'){const U=[cos(a),0,-sin(a)],n=[sin(a),0,cos(a)],top=[3.2,4.6,2.2,3.8,5.4,2.6][round(a*7)%6];let y=0,row=0;while(y<top){const w=2.4-(y/top)*.9*(row%2);for(let u=-w/2;u<w/2-.1;u+=.8)q.block([x+U[0]*(u+.4),y+.3,z+U[2]*(u+.4)],U,Y,n,.78,.58,1.1,h.pick(stone),'fbtlr',{bevel:.07,sink:.07,rough:.02});y+=.6;row++}for(let k=0;k<4;k++)q.box(x+h.r(-1.4,1.4),.2,z+h.r(-1.2,1.2),h.r(.4,.8),h.r(.3,.5),h.r(.4,.7),h.pick(stone),k,{bevel:.07})}
  if(kind==='stone'){const t=3.4+(round(a*10)%3)*.6;q.block([x,t/2-.2,z],[cos(a),0,-sin(a)],Y,[sin(a),0,cos(a)],1.15,t,.75,'#8f97a4','fbtlr',{bevel:.16,sink:.14,rough:.05});q.slab([x-sin(a)*.42,t*.56,z-cos(a)*.42],[cos(a),0,-sin(a)],Y,[-sin(a),0,-cos(a)],.32,1.5,hue,{kind:GLOW,glow:.9,bevel:.1,sink:.05})}
  if(kind==='rock')for(let k=0;k<3;k++)q.add(pebble,[x+(k-1)*.6,k===1?.5:.2,z+(k%2)*.4],h.pick(['#8d8a80','#9c988c','#7f7c74']),{s:[h.r(.7,1.1),h.r(.7,1.2),h.r(.7,1)],ry:k*2+a})
  if(kind==='hay'){for(let k=0;k<3;k++){q.add(tube,[x+(k-1)*.72*(k<2?1:0)+(k===2?-.35:0),k===2?1.5:.6,z],'#d8b04c',{kind:LEAF,s:[.62,1.3,.62],rx:PI/2,ry:0});q.add(hoop,[x+(k-1)*.72*(k<2?1:0)+(k===2?-.35:0),k===2?1.5:.6,z+.2],'#a07a34',{kind:TIMBER,s:[.63,.63,.6]})}}
  if(kind==='cart'){const c=cos(a),s=sin(a),at=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c];q.box(...at(0,.95,0),2.2,.16,1.3,'#8a5e3a',a,wood);for(const v of [-.65,.65])q.box(...at(0,1.25,v),2.2,.5,.1,'#9a6a42',a,wood);for(const u of [-.6,.7])for(const v of [-.8,.8]){q.add(hoop,at(u,.55,v),'#5e4028',{kind:TIMBER,s:[.55,.55,1.1],ry:a});for(let k=0;k<4;k++)q.block(at(u,.55,v),[c*cos(k*PI/4),sin(k*PI/4),-s*cos(k*PI/4)],[-c*sin(k*PI/4),cos(k*PI/4),s*sin(k*PI/4)],[s,0,c],.08,1,.06,'#7a5634','fb',wood)}for(let k=0;k<5;k++)q.add(ball,at(h.r(-.8,.8),1.35,h.r(-.4,.4)),k%2?'#c8a874':'#b6925c',{kind:LEAF,s:[.42,.36,.4]})}
  if(kind==='mill'){
   q.turn(x,0,z,[[0,2.2,'#98907e'],[.4,2.1,stone[1]],[3.6,1.75,stone[0]],[3.75,1.95,gold,METAL],[3.95,1.7,'#d8ccb0'],[7.4,1.35,'#d8ccb0'],[7.5,1.8,'#8a5e3a',TIMBER],[7.8,1.75,'#8c4a34',TIMBER],[10.4,.1,gold,METAL],[11.2,0]],{sides:12});q.box(x+1.9,1.2,z+.5,.3,2.3,1.3,'#6e4a30',0,wood);for(const y of [3,5.6])q.box(x+1.55,y,z+.5,.3,.8,.6,'#ffd27a',0,{kind:GLOW,glow:.8})
   const hub=h.part(p=>{p.add(ball,[0,0,0],gold,{kind:METAL,s:.4});for(let k=0;k<4;k++){const b=k*PI/2,u=[0,cos(b),-sin(b)],v=[0,sin(b),cos(b)];p.block(v.map(e=>e*2.6),u,v,[1,0,0],.16,5.2,.16,'#7a5634','fblr',wood);p.block(v.map((e,j)=>e*3+u[j]*.62),u,v,[1,0,0],1.1,3.9,.05,k%2?'#efe2c4':'#e0cfa8','fb',cloth);for(let j=0;j<6;j++)p.block(v.map((e,n)=>e*(1.3+j*.68)+u[n]*.6),u,v,[1,0,0],1.2,.07,.1,'#7a5634','fb',wood)}});hub.position.set(x+2,7.2,z);h.turning.push([hub,.3,'x'])
  }
 }
 await h.pour()
 // --- The two camps ----------------------------------------------------------------------------
 for(const [s,c,c2] of [[1,ours,'#8fc0ff'],[-1,theirs,'#ffb08a']]){
  const z=s*(Z+4.5)
  for(const e of [-1,1]){
   q.turn(e*6.4,0,z,[[0,2.3,'#98907e'],[.6,2.1,stone[0]],[6.4,1.9,stone[1]],[6.7,2.3,stone[3]],[7.6,2.3,stone[0]],[7.7,1.9,'#4a4252'],[7.6,0]],{sides:12});for(let k=0;k<8;k++){const a=k*TAU/8;q.box(e*6.4+sin(a)*2.1,8,z+cos(a)*2.1,.8,.8,.5,stone[k%4],a,{bevel:.07})}
   q.turn(e*6.4,7.6,z,[[0,1.7,c,LEAF],[3.6,.08,gold,METAL],[4.6,0]],{sides:10});h.banner(e*6.4,6.2,z-s*2.15,s>0?PI:0,3.4,1.5,c,gold,c2)
   for(let k=0;k<4;k++)for(let y=0;y<5;y++)q.block([e*(9.4+k*2.4),.5+y*.98,z+(y%2)*.05],[1,0,0],Y,[0,0,-s],2.36,.96,1.4,h.pick(stone),y===4?'ft':'f',{bevel:.08,sink:.08,rough:.02})
   for(let k=0;k<8;k+=2)q.block([e*(8.8+k*1.2),5.3,z],[1,0,0],Y,[0,0,-s],1.1,.9,1.3,h.pick(stone),'ftlrb',{bevel:.08})
   // Tents with striped roofs, and a fire in front of each.
   const tx=e*11.5,tz=s*(Z-1.4);q.turn(tx,0,tz,[[0,1.9,'#efe2c4',LEAF],[1.7,1.8,c,LEAF],[1.8,2.1,c,LEAF],[3.9,.12,gold,METAL],[4.5,0]],{sides:9});q.slab([tx,1,tz-s*1.85],[1,0,0],Y,[0,0,-s],1,1.9,'#3a2a34',{kind:LEAF,bevel:.1,sink:.02});brazier(q,e*5,s*21,s>0?'#ffb45a':'#ff7a3a',h.out,{h:1.4,r:.45})
  }
  h.arch([-4.4,z],[4.4,z],4.6,2.4,{tone:stone[1],key:c,n:13,w:1,d:1.6});q.box(0,6.1,z+s*.3,9.4,2.2,1.2,stone[0],0,{bevel:.1});q.box(0,2.6,z+s*1,8.4,5.2,.3,'#3a2c28',0,{kind:TIMBER,bevel:.05});for(let k=-3;k<4;k++)q.box(k*1.2,2.6,z+s*.8,.14,5.2,.14,'#5a6178',0,metal)
  // A siege engine beside each camp.
  const kx=-s*13,kz=s*(Z-7);for(const v of [-.8,.8]){q.box(kx+v,.5,kz,.24,.3,3.2,'#7a5634',0,wood);h.limb([[kx+v,.6,kz-.9],[kx+v,2.4,kz]],.12,.12,'#7a5634',TIMBER,{rings:2,sides:4});h.limb([[kx+v,.6,kz+.9],[kx+v,2.4,kz]],.12,.12,'#7a5634',TIMBER,{rings:2,sides:4});for(const w of [-1.2,1.2])q.add(hoop,[kx+v*1.2,.45,kz+w],'#5e4028',{kind:TIMBER,s:[.45,.45,1.2],ry:PI/2})}h.limb([[kx,.9,kz+s*1.9],[kx,2.4,kz],[kx,4.6,kz-s*2]],.16,.1,'#8a5e3a',TIMBER,{rings:4,sides:4});q.add(pebble,[kx,.9,kz+s*2],'#8d8a80',{s:.42})
 }
 await h.pour()
 // Far hills and an old castle, so the valley has somewhere to be.
 for(let k=0;k<26;k++){const a=k*TAU/26,r=88+(k%3)*12;q.add(ball,[sin(a)*r,-8,cos(a)*r],['#7fae78','#78a880','#8ab87a'][k%3],{kind:GLOW,glow:.92,shade:(x,y)=>.72+.3*y,s:[h.r(18,28),h.r(12,22),h.r(16,24)],ry:k})}
 for(let k=0;k<14;k++){const a=k*TAU/14+.2,r=125;q.gem(sin(a)*r,-10,cos(a)*r,h.r(16,26),h.r(34,58),k%2?'#8fa9cf':'#9db6d8',{kind:GLOW,glow:.95,ry:k,sides:5,neck:.12,root:.7})}
 // The flags themselves: a post and two cloths, one for each side. strife.js raises whichever is winning.
 h.flags=flags.map(f=>{q.turn(f.x,0,f.z,[[0,1.3,stone[2]],[.3,1.2,gold,METAL],[.42,.9,stone[1]],[.8,.5,gold,METAL],[.95,.16,'#7a5634',TIMBER],[7.6,.1,gold,METAL],[7.7,.3,gold,METAL],[8,.22,gold,METAL],[8.3,0]],{sides:12})
  return [ours,theirs].map((c,n)=>{const o=h.part(p=>{for(let k=0;k<9;k++){const y=.16*sin(k*.9),u=.2+k*.36;p.block([u+.18,0,y],[1,0,0],Y,[0,0,1],.37,1.9-k*.07,.05,k===4?'#ffe6a0':c,'fb',cloth)}});o.position.set(f.x,1.4,f.z);o.visible=false;return o})})
 h.ticks.push(t=>{for(const [a,b] of h.flags){a.rotation.y=.25*sin(t*1.3+a.position.x);b.rotation.y=.25*sin(t*1.3+b.position.x)}})
 return h.finish({dust:'#fff0c0',sky:{top:'#2f74c8',haze:'#a8cce8',low:'#7fae6a',cloud:1,sun:'#ffe6b0'}})
}

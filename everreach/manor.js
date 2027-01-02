// Lady Amaranth's house for one evening: five rooms, six masks and a bell. Words, rules and endings are in masks.js.
// main.js lends the running game as `g`, as it does for the Tower, with: person(q), over(end, guest), save, sound.
import * as T from './three.js'
import {Hall,metal,wood,cloth} from './halls.js'
import {brazier,lantern,ball} from './crypts.js'
import {ROCK,TIMBER,METAL,GLOW,CRYSTAL,LEAF} from './vault.js'
import {build} from './props.js'
import {guests,hostess,asks,traces,records,topics,deal,hear,asked,claim,look,seen,catches,offended,notes,advice,whisper,slip,caught,pears} from './masks.js'
const {PI,sin,cos,abs,hypot,atan2,min,max,round}=Math,TAU=PI*2,Y=[0,1,0],gold='#d8a548'
// Every room as [x0,x1,z0,z1], and the doorways between them.
export const rooms={
 dining:{n:'The dining room',at:[-7,7,-7,7]},hall:{n:'The hall',at:[-4,4,8,15]},study:{n:'The study',at:[-16,-8,-5,5]},kitchen:{n:'The kitchen',at:[8,16,-5,5]},glass:{n:'The conservatory',at:[-7,7,-16,-8]}
}
export const doorways=[[-1.3,1.3,6.4,8.6],[-8.6,-6.4,-1.3,1.3],[6.4,8.6,-1.3,1.3],[-1.3,1.3,-8.6,-6.4]]
// Furniture that stands in the way.
export const solids=[
 [-1.5,1.5,-3.6,3.6],[3.6,6.4,-7,-6.1],[-7,-6,2.6,5.6],[6,7,2.6,5.6],
 [-16,-15,-4.4,4.4],[-14,-10.4,-5,-4],[-12.9,-10.9,-1.6,-.2],[-15,-12,4.3,5],
 [10.4,13.8,-.9,.9],[14.9,16,-4.4,4.4],[8.9,13.6,-5,-4.1],[9,11.4,4.2,5],
 [-4,-3.1,9,11.6],[3.1,4,12,14.4],
 [-7,-5.6,-15.4,-8.9],[5.6,7,-15.4,-8.9],[-1,1,-13.2,-11.2],[-5,-2,-16,-14.9],[2,5,-16,-14.9]
]
export const spots={t0:[-12.3,-3.3],t1:[9.9,3.5],t2:[1.5,-14.5],r0:[-2.3,.2],r1:[11.3,-3.4],r2:[2.5,13.1],bell:[0,4.5],pears:[12.1,1.6],books:[-14.2,3]}
export const entry={x:0,z:13.8,angle:PI,yaw:0}
export const roomAt=(x,z)=>Object.keys(rooms).find(k=>(({0:a,1:b,2:c,3:d})=>x>=a&&x<=b&&z>=c&&z<=d)(rooms[k].at))
const within=(r,x,z,m=0)=>x>r[0]+m&&x<r[1]-m&&z>r[2]+m&&z<r[3]-m
export const open=(x,z)=>(Object.values(rooms).some(r=>within(r.at,x,z,.55))||doorways.some(r=>within(r,x,z,.0)))&&!solids.some(r=>within(r,x,z,-.3))

// --- Masks ---------------------------------------------------------------------------------
// Each is drawn in front of a face that looks along z, with the eyes at nought.
const eyes=(c,x=.062,y=0,z=.045)=>[-1,1].map(s=>['ball',c,s*x,y,z,.05,.034,.03])
const shapes=[
 ()=>[['ball','#8fa9bf',0,.01,0,.27,.24,.12],['cone','#e2b04a',0,-.12,.37,.085,.72,.085,1.82],['cone','#f4ece0',0,-.03,.1,.13,.2,.1,1.7],['box','#26384c',0,.06,.03,.24,.045,.09],['cone','#26384c',-.02,.17,-.1,.05,.34,.04,-1.1],['cone','#dfe8ee',.03,.16,-.1,.04,.26,.04,-1.2],...eyes('#10151c')],
 ()=>[['ball','#e8dccb',0,0,0,.27,.25,.12],['ball','#f7efe4',0,-.09,.05,.15,.1,.1],['ball','#d98a8a',0,-.055,.1,.04,.03,.03],['ball','#e8dccb',-.075,.33,-.03,.095,.46,.05,-.1,0,.12],['ball','#e7a9a4',-.075,.33,-.008,.05,.36,.03,-.1,0,.12],['ball','#e8dccb',.085,.25,-.03,.095,.3,.05,-.1,0,-.16],['ball','#e8dccb',.18,.345,.03,.085,.24,.05,.5,0,-1.1],...eyes('#1c1210')],
 ()=>[['ball','#8a5a34',0,.01,0,.27,.27,.13],['ball','#a87448',0,-.1,.07,.13,.15,.13],['ball','#2b1a12',0,-.08,.14,.06,.045,.04],...[-1,1].flatMap(s=>[['tube','#d9c39a',s*.15,.24,-.03,.035,.28,.035,0,0,-s*.75],['tube','#d9c39a',s*.28,.4,-.03,.03,.26,.03,0,0,-s*.12],['cone','#d9c39a',s*.19,.36,-.03,.03,.18,.03,0,0,s*.3],['cone','#d9c39a',s*.36,.46,-.03,.03,.18,.03,0,0,-s*.8],['cone','#8a5a34',s*.17,.09,-.03,.07,.13,.04,0,0,-s*1.35]]),...eyes('#120b07')],
 ()=>[['ball','#a79fb4',0,-.02,0,.25,.26,.12],...[-1,1].flatMap(s=>[['gem','#8c839d',s*.25,.13,-.05,.36,.3,.03,0,0,s*.55],['gem','#cfc7da',s*.25,.13,-.03,.25,.19,.03,0,0,s*.55],['gem','#4a4258',s*.27,.14,-.012,.09,.09,.03],['gem','#8c839d',s*.2,-.1,-.05,.24,.22,.03,0,0,-s*.6],['gem','#e0b48a',s*.2,-.1,-.03,.11,.11,.03,0,0,-s*.6],['cone','#e6dff0',s*.08,.25,.03,.022,.3,.022,.35,0,-s*.45],...[0,1,2].map(k=>['cone','#e6dff0',s*(.1+k*.035),.25+k*.06,.05+k*.02,.014,.11,.014,.3,0,-s*1.5])]),['ball','#8c839d',0,.09,.03,.17,.08,.08],...eyes('#1a1524',.065,.01,.05)],
 ()=>[['ball','#5d7f54',0,.01,0,.27,.25,.13],['box','#6f9460',0,-.06,.13,.2,.06,.24],['box','#4b6a46',0,-.125,.11,.18,.035,.2],...[-3,-1,1,3].map(k=>['cone','#f2eddc',k*.028,-.1,.24,.024,.055,.024,PI]),...[-1,1].map(s=>['cone','#f2eddc',s*.09,-.1,.16,.024,.05,.024,PI]),['cone','#7fa86c',0,.2,-.04,.05,.18,.12],...[-1,1].map(s=>['ball','#f0c63a',s*.075,.03,.05,.07,.07,.04]),...eyes('#0e1410',.075,.03,.075)],
 ()=>[['ball','#15181f',0,.02,0,.27,.25,.12],['ball','#eef1f4',0,-.085,.03,.19,.09,.09],['cone','#23262e',0,-.05,.17,.075,.24,.075,1.75],...[0,1,2].map(k=>['box',['#2b6fc2','#3a8fd0','#15181f'][k],.1+k*.045,.17+k*.01,-.05,.045,.26-k*.04,.02,-.3,0,-.5-k*.22]),['ball','#f2c64e',-.08,.08,.05,.03,.03,.03],...eyes('#f4f0e0')]
]
export const mask=k=>{const m=build(shapes[k]());m.name='mask';return m}
// A head bone carries the mask, once the sculpted figure has taken the place of the plain one. People of different builds wear it at their own size.
export function wear(model,k){
 const head=model?.userData?.rig?.head;if(!head||!model.userData.figure||model.userData.mask)return model
 const m=mask(k);m.position.set(0,.03,.165);m.scale.setScalar(1.12);head.add(m);model.userData.mask=m;return model
}

// --- The house -----------------------------------------------------------------------------
const walls={dining:['#8c2f3e','#7d2836'],hall:['#2f5d62','#2a5459'],study:['#3b5a3c','#34523a'],kitchen:['#d9c7a2','#cdb991'],glass:['#dfe6dc','#d2dbd0']}
const oak=['#6f4228','#7c4b2e','#633a24'],linen='#f4ece0'
const books=['#8c3b32','#2f5c7a','#4e7a48','#b07a2c','#6a3f78','#d6c49a']
async function raise(hue,plain){
 const lamps=[[0,3.4,0,'#ffcf86',2,11],[5,1.6,-5.4,'#ff8a3c',1.5,8],[-5.6,2.6,5,'#ffc070',1,7],[5.6,2.6,5,'#ffc070',1,7],[-5.6,2.6,-5,'#ffc070',1,7],[0,3,11.5,'#ffd08a',1.6,9],[-12,3,0,'#ffc878',1.5,9],[-12.2,1,-4,'#ff8a3c',1,5],[12,3,0,'#ffd59a',1.8,9],[11.2,1,-4,'#ff8a3c',1.2,6],[-4.6,2.2,-12,'#bfe0ff',1.1,8],[4.6,2.2,-12,'#bfe0ff',1.1,8],[3.3,2.2,-13.6,'#ffd08a',1.1,6]]
 const hold=(x,z)=>!!roomAt(x,z)||doorways.some(r=>within(r,x,z))
 const h=new Hall({box:[-18,18,-18,17],hold,lamps,seed:59,gloss:.5,alt:'#7c4b2e',dim:[.5,.43,.44]},plain),{q}=h,view={value:new T.Vector4(0,0,0,0)},room={value:new T.Vector4(...rooms.hall.at)}
 // Anything tall that stands outside the hero's own room, on the camera's side of them, is left undrawn.
 const m=h.stone;if(!plain){const was=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m)
  m.onBeforeCompile=s=>{was.call(m,s);s.uniforms.view=view;s.uniforms.room=room
   s.fragmentShader='uniform vec4 view,room;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(vAt.y>.12&&(vAt.x<room.x+.16||vAt.x>room.y-.16||vAt.z<room.z+.16||vAt.z>room.w-.16)&&dot(vAt.xz-view.xy,view.zw)>.2)discard;\n if(vAt.y>3.9&&vAt.y>view.y*0.+4.4&&dot(vAt.xz-view.xy,view.zw)>-1.)discard;')}
  m.customProgramCacheKey=()=>key()+'|manor'}
 q.slab([0,-.09,-1],[1,0,0],[0,0,-1],Y,60,60,'#171420',{bevel:.01,sink:0})
 // Boards in the warm rooms, tiles where things get spilled.
 for(const k in rooms){const [a,b,c,d]=rooms[k].at;if(k==='kitchen'||k==='glass'||k==='hall'){const s=1,two=k==='kitchen'?['#b9a78c','#8f6f58']:k==='hall'?['#e6ddcf','#3c4a56']:['#6f7f80','#84938f'];for(let x=a;x<b-.1;x+=s)for(let z=c;z<d-.1;z+=s)q.slab([x+s/2,0,z+s/2],[1,0,0],[0,0,-1],Y,s-.02,s-.02,two[(Math.round(x-a)+Math.round(z-c))%2],{bevel:.02,sink:.02})}
  else for(let x=a;x<b-.05;x+=.5){let z=c;while(z<d-.1){const n=min(h.r(1.6,3.4),d-z);q.slab([x+.25,0,z+n/2],[0,0,1],[1,0,0],Y,n-.01,.49,h.pick(oak),{kind:TIMBER,bevel:.02,sink:.03});z+=n}}}
 for(const [a,b,c,d] of doorways)q.slab([(a+b)/2,.012,(c+d)/2],[1,0,0],[0,0,-1],Y,b-a+.1,d-c-1,oak[0],{kind:TIMBER,bevel:.03,sink:.02})
 await h.pour()
 const H=4.6
 for(const k in rooms){
  const [a,b,c,d]=rooms[k].at,glass=k==='glass'
  for(const [p,r] of [[[a,c],[b,c]],[[b,c],[b,d]],[[b,d],[a,d]],[[a,d],[a,c]]]){
   const L=hypot(r[0]-p[0],r[1]-p[1]),U=[(r[0]-p[0])/L,0,(r[1]-p[1])/L],N=[-U[2],0,U[0]],at=(u,y,n=0)=>[p[0]+U[0]*u+N[0]*n,y,p[1]+U[2]*u+N[2]*n]
   const gate=u=>{const {0:x,2:z}=at(u,0,-.5);return doorways.some(o=>within(o,x,z,-.02))},outer=!Array.from({length:9},(_,j)=>gate(L*(j+.5)/9)).some(Boolean)
   const n=Math.round(L),w=L/n
   for(let j=0;j<n;j++){const u=(j+.5)*w,hole=gate(u)||gate(u-w*.4)||gate(u+w*.4)
    if(glass&&outer){q.block(at(u,.45,.05),U,Y,N,w,.9,.14,'#cfd8cc','ft',{bevel:.03});q.slab(at(u,2.7,-.02),U,Y,N,w-.1,3.5,['#3d5f86','#35557c','#46688e'][j%3],{kind:GLOW,glow:.5,bevel:.02,sink:.02});for(const y of [1.9,3.1,4.2])q.block(at(u,y,.03),U,Y,N,w,.07,.07,'#eef3ec','ftu',metal);q.block(at(u-w/2,2.7,.04),U,Y,N,.09,3.6,.1,'#eef3ec','flr',metal);continue}
    if(!hole){q.slab(at(u,.62,.05),U,Y,N,w-.02,1.1,glass?'#cfd8cc':oak[j%3],{kind:TIMBER,bevel:.09,sink:.05});q.slab(at(u,.62,.08),U,Y,N,w-.36,.74,glass?'#dbe3d8':oak[(j+1)%3],{kind:TIMBER,bevel:.05,sink:.04})}
    const lo=hole?3.1:1.26;q.slab(at(u,(lo+H)/2,0),U,Y,N,w,H-lo,walls[k][j%2],{kind:LEAF,bevel:.004,sink:.01})
    if(!hole&&!glass)for(let y=1.75;y<4.3;y+=.72)q.gem(...at(u+(round(y/.72)%2?.25:-.25)*w,y,.012),.07,.2,k==='kitchen'?'#b59a6c':gold,{kind:METAL,sides:4,root:.8})
   }
   for(const [y,s,o] of [[1.22,.1,.1],[H-.1,.22,.14],[.1,.2,.12]]){let from=0;for(let j=0;j<=n;j++){const u=(j+.5)*w,stop=j===n||(y<3&&(gate(u)||gate(u-w*.4)||gate(u+w*.4)));if(stop){const to=j*w;if(to-from>.1)q.block(at((from+to)/2,y,o/2),U,Y,N,to-from,s,o,glass?'#eef3ec':y>3?gold:oak[2],'ftu',y>3?metal:wood);from=(j+1)*w}}}
  }
  await h.pour()
 }
 // Door frames, and the thickness of the wall between two rooms.
 for(const [a,b,c,d] of doorways){const along=d-c>b-a-.5&&b-a<2.7&&abs(a)<2,x=(a+b)/2,z=(c+d)/2
  for(const s of [-1,1]){if(along){q.box(x+s*1.42,1.6,z,.26,3.2,1.16,oak[2],0,wood)}else q.box(x,1.6,z+s*1.42,1.16,3.2,.26,oak[2],0,wood)}
  q.box(x,3.16,z,along?3.1:1.16,.3,along?1.16:3.1,oak[2],0,wood);if(along)for(const s of [-1,1])q.gem(x,3.3,z+s*.6,.14,.4,gold,{kind:METAL,sides:4});else for(const s of [-1,1])q.gem(x+s*.6,3.3,z,.14,.4,gold,{kind:METAL,sides:4})}
 const rug=(x,z,w,d,a,b)=>{q.slab([x,.02,z],[1,0,0],[0,0,-1],Y,w,d,b,{...cloth,sink:0});q.slab([x,.03,z],[1,0,0],[0,0,-1],Y,w-.4,d-.4,a,{...cloth,sink:0});q.slab([x,.036,z],[1,0,0],[0,0,-1],Y,w-.9,d-.9,b,{...cloth,sink:0});q.slab([x,.042,z],[1,0,0],[0,0,-1],Y,w-1.1,d-1.1,a,{...cloth,sink:0})}
 rug(0,0,6.4,9.4,'#5a1f33',gold);rug(0,11.5,3,6,'#7a2b38',gold);rug(-11.6,.6,5,5.4,'#254a4c','#c98f4a')
 const chair=(x,z,a,c='#7a2b38')=>{const s=sin(a),k=cos(a),at=(u,v)=>[x+u*k+v*s,z-u*s+v*k];for(const [u,v] of [[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]]){const [X,Z]=at(u,v);q.box(X,.25,Z,.07,.5,.07,oak[2],a,wood)}q.box(x,.52,z,.56,.1,.56,c,a,{...cloth});const [X,Z]=at(0,-.27);q.box(X,1.05,Z,.56,1,.07,oak[0],a,wood);const [A,B]=at(0,-.225);q.box(A,1.06,B,.42,.74,.06,c,a,{...cloth});for(const e of [-1,1]){const [I,J]=at(e*.25,-.27);q.add(ball,[I,1.6,J],gold,{kind:METAL,s:.05})}}
 const candle=(x,y,z,n=1)=>{q.turn(x,y,z,[[0,.13,gold,METAL],[.03,.13,gold,METAL],[.06,.03,gold,METAL],[.3,.03,gold,METAL],[.33,.07,gold,METAL],[.35,0]],{sides:8});for(let j=0;j<n;j++){const u=n>1?(j-(n-1)/2)*.17:0;q.box(x+u,y+.42,z,.05,.18,.05,'#fff3d8',0,{bevel:.01});q.gem(x+u,y+.56,z,.035,.13,'#ffdf8a',{kind:GLOW,glow:1.6,sides:6})}if(n>1)q.box(x,y+.33,z,.17*n,.03,.04,gold,0,metal)}
 // The table, laid for seven.
 q.box(0,.84,0,2.5,.1,6.7,linen,0,{...cloth});for(const s of [-1,1]){q.box(s*1.25,.62,0,.03,.44,6.7,'#e6dccb',0,{...cloth});q.box(0,.62,s*3.35,2.5,.44,.03,'#e6dccb',0,{...cloth});for(const z of [-2.8,2.8])q.box(s*.95,.4,z,.16,.8,.16,oak[2],0,wood)}
 for(const s of [-1,1])for(const z of [-2.2,0,2.2]){chair(s*1.85,z,-s*PI/2);q.turn(s*.86,.895,z,[[0,.2,'#f4f1ea'],[.02,.24,gold,METAL],[.03,.2,'#f4f1ea'],[.031,0]],{sides:14});q.turn(s*.6,.895,z+(z?.3:-.3),[[0,.055,'#dfeaf2',CRYSTAL],[.02,.02,'#dfeaf2',CRYSTAL],[.13,.02,'#dfeaf2',CRYSTAL],[.16,.07,'#8c1f34',CRYSTAL],[.26,.075,'#dfeaf2',CRYSTAL],[.27,0]],{sides:8});for(const e of [-.3,.3])q.box(s*.86,.905,z+e,.26,.012,.03,'#dfe3ea',0,metal)}
 chair(0,-3.9,0,'#3a2c5c');for(const z of [-2,0,2])candle(0,.89,z,3);for(const z of [-1,1]){q.turn(0,.89,z,[[0,.2,gold,METAL],[.05,.08,gold,METAL],[.12,.3,gold,METAL],[.17,.33,gold,METAL],[.175,0]],{sides:12});for(let j=0;j<6;j++)q.add(ball,[sin(j)*.17,1.12+(j%2)*.06,z+cos(j)*.17],['#c8402f','#8fae3c','#e2a23a'][j%3],{kind:LEAF,s:.085})}
 // A wheel of candles over it.
 h.limb([[0,4.7,0],[0,3.75,0]],.03,.03,'#3b3540',METAL,{rings:2,sides:4});for(let j=0;j<10;j++){const a=j*TAU/10,b=(j+1)*TAU/10;h.limb([[sin(a)*1.1,3.5,cos(a)*1.1],[sin(b)*1.1,3.5,cos(b)*1.1]],.045,.045,gold,METAL,{rings:2,sides:5});q.box(sin(a)*1.1,3.63,cos(a)*1.1,.06,.2,.06,'#fff3d8',a,{bevel:.01});q.gem(sin(a)*1.1,3.79,cos(a)*1.1,.045,.16,'#ffdf8a',{kind:GLOW,glow:1.6,sides:6});if(j%2)h.limb([[0,3.85,0],[sin(a)*1.1,3.5,cos(a)*1.1]],.02,.02,gold,METAL,{rings:2,sides:4})}
 h.out.lights.push([0,3.7,0,'#ffcf86',2.2])
 await h.pour()
 // Fireplaces in the dining room, the study and the kitchen.
 const hearth=(x,z,w,tone,trim)=>{for(const s of [-1,1])q.box(x+s*(w/2-.22),.75,z+.35,.44,1.5,.7,tone,0,{bevel:.06});q.box(x,1.62,z+.4,w+.3,.28,.9,trim,0,{bevel:.06});q.box(x,3.1,z+.2,w-.2,2.7,.4,tone,0,{bevel:.08});q.slab([x,.72,z+.06],[1,0,0],Y,[0,0,1],w-.8,1.45,'#1c1418',{bevel:.01});for(let j=0;j<3;j++)h.limb([[x-.4,.1+j*.09,z+.25+j*.08],[x+.4,.14+j*.09,z+.42-j*.07]],.08,.07,'#3a2418',TIMBER,{rings:2,sides:6});for(let j=0;j<7;j++)q.gem(x-.36+j*.12,.22,z+.36,.09,.34+(j*5%3)*.16,j%2?'#ffb13a':'#ff7a2a',{kind:GLOW,glow:1.5,sides:5});h.out.lights.push([x,.9,z+.8,'#ff8a3c',1.9])}
 hearth(5,-7,2.5,'#8d8792','#d9d3cc');hearth(-12.2,-5,2.3,'#6d5a4c','#3d2a20');hearth(11.2,-5,3.2,'#9a7a62','#6b4a36')
 q.turn(11.2,.5,-4.45,[[0,.1,'#2c2a30',METAL],[.05,.3,'#2c2a30',METAL],[.35,.38,'#38363e',METAL],[.5,.33,'#38363e',METAL],[.52,.28,'#b5713a']],{sides:12})
 // A picture over each fire, with somebody's ancestor in it.
 const picture=(x,y,z,face,w,k,c)=>{const U=[cos(face),0,-sin(face)],N=[sin(face),0,cos(face)],at=(u,v,n)=>[x+U[0]*u+N[0]*n,y+v,z+U[2]*u+N[2]*n];q.block(at(0,0,.05),U,Y,N,w+.2,k+.2,.1,gold,'flrtu',metal);q.slab(at(0,0,.11),U,Y,N,w,k,c,{kind:LEAF,bevel:.01,sink:0});q.slab(at(0,-k*.2,.13),U,Y,N,w*.55,k*.5,'#2b2436',{kind:LEAF,bevel:.08,sink:.01});q.slab(at(0,k*.17,.14),U,Y,N,w*.24,k*.28,'#e2b995',{kind:LEAF,bevel:.06,sink:.01})}
 picture(5,3.05,-6.58,0,1.3,1.5,'#4a3a2c');picture(-12.2,3.05,-4.58,0,1.1,1.3,'#3a4a4c');picture(-6.98,2.7,-4.2,PI/2,1.3,1.6,'#54402c');picture(6.98,2.7,-4.2,-PI/2,1.3,1.6,'#2c4454');picture(-3.98,2.7,13.2,PI/2,1.2,1.5,'#3c2c4a');picture(3.98,2.7,10,-PI/2,1.2,1.5,'#4a3a2c')
 // Sideboards, and a place where the spoons used to be.
 for(const s of [-1,1]){q.box(s*6.5,.5,4.1,.9,1,3,oak[1],0,wood);q.box(s*6.5,1.03,4.1,1.05,.08,3.2,oak[2],0,wood);for(const z of [3.3,4.1,4.9])q.box(s*6.03,.55,z,.04,.7,.66,oak[0],0,wood);candle(s*6.5,1.07,5.3,3);if(s>0)for(let j=0;j<4;j++)q.turn(6.5,1.07,3+j*.45,[[0,.1,['#3f7a4c','#7a2b38'][j%2],CRYSTAL],[.3,.1,['#3f7a4c','#7a2b38'][j%2],CRYSTAL],[.42,.03,['#3f7a4c','#7a2b38'][j%2],CRYSTAL],[.56,.035,'#c9a26a'],[.57,0]],{sides:8});else q.box(-6.4,1.09,3.8,.5,.04,1,'#3a2c5c',0,cloth)}
 await h.pour()
 // The study: books to the ceiling, a desk, a globe.
 for(let b=0;b<4;b++){const z=-3.3+b*2.2;for(const e of [-1.08,1.08])q.box(-15.55,1.95,z+e,.8,3.9,.1,oak[2],0,wood);for(let r=0;r<6;r++){const y=.25+r*.68;q.box(-15.55,y-.06,z,.78,.08,2.1,oak[1],0,wood);let u=-1;while(u<.9){const w=h.r(.1,.24),l=h.r(.36,.54);if(h.rnd()<.92)q.block([-15.45,y+l/2,z+u+w/2],[0,0,-1],Y,[1,0,0],w-.015,l,.4,h.pick(books),'ft',{...cloth,bevel:.02});u+=w}}}
 q.box(-11.9,.92,-.9,2,.1,1.4,oak[1],0,wood);for(const s of [-1,1])q.box(-11.9+s*.72,.44,-.9,.46,.88,1.2,oak[2],0,wood);q.box(-11.9,.985,-.8,.9,.02,.6,'#2f5c48',0,cloth);for(const [x,a] of [[-11.9,.1],[-11.6,-.3]])q.box(x,1,-.8,.26,.012,.34,'#f3ead2',a,cloth);candle(-12.6,.97,-1.2);chair(-11.9,.35,PI,'#254a4c')
 q.turn(-13.5,0,4.6,[[0,.3,oak[2],TIMBER],[.06,.08,oak[2],TIMBER],[.8,.06,gold,METAL],[.82,0]],{sides:10});q.add(ball,[-13.5,1.15,4.6],'#3f7c9a',{kind:CRYSTAL,s:.36});q.add(ball,[-13.42,1.22,4.5],'#7a9a52',{kind:LEAF,s:[.3,.24,.3]})
 // The kitchen: a block, a dresser, and everything hanging up.
 q.box(12.1,.9,0,3.3,.14,1.7,'#c79a68',0,wood);q.box(12.1,.42,0,3,.84,1.4,oak[1],0,wood)
 for(let j=0;j<6;j++){const x=11.2+j*.36;q.add(ball,[x,1.1,.52],'#c9a83e',{kind:LEAF,s:[.1,.11,.1]});q.gem(x,1.2,.52,.07,.17,'#d6b64a',{kind:LEAF,sides:6});q.box(x,1.3,.52,.015,.1,.015,j===3?'#101014':'#5a3d22')}
 q.turn(11,.97,-.3,[[0,.34,'#d9a05a'],[.1,.42,'#e0b06a'],[.16,.36,'#d09048'],[.22,.1,'#e8c07c'],[.23,0]],{sides:14});for(const [x,z] of [[12.4,-.4],[12.8,-.2],[12.6,-.6]])q.add(ball,[x,1.06,z],'#c8452f',{kind:LEAF,s:.1})
 q.box(15.5,.5,0,.9,1,8.4,oak[1],0,wood);q.box(15.5,1.03,0,1,.07,8.5,'#c79a68',0,wood);for(const y of [1.9,2.6,3.3]){q.box(15.7,y,0,.5,.06,8.2,oak[2],0,wood);for(let j=0;j<12;j++){const z=-3.7+j*.66;if((j+round(y))%3)q.turn(15.7,y+.03,z,[[0,.13,['#c9d3da','#b8743c','#5b7fa0'][j%3]],[.24,.15,['#c9d3da','#b8743c','#5b7fa0'][j%3]],[.3,.1,'#e8dcc4'],[.31,0]],{sides:9})}}
 h.limb([[10.3,3.3,0],[13.9,3.3,0]],.04,.04,'#3b3540',METAL,{rings:2,sides:5});for(let j=0;j<6;j++){const x=10.6+j*.6;q.turn(x,2.6,0,[[0,.05,'#c07a42',METAL],[.03,.2,'#c07a42',METAL],[.18,.22,'#d08a50',METAL],[.19,.18,'#5a3a24',METAL]],{sides:10});q.box(x,3.03,0,.03,.5,.03,'#3b3540',0,metal)}
 q.box(10.2,.45,4.6,2.2,.9,.7,'#d8cdb8',0,{bevel:.08});for(let j=0;j<4;j++)q.turn(9.5+j*.5,.9,4.6,[[0,.2,'#e6dcc2',LEAF],[.3,.24,'#e6dcc2',LEAF],[.42,.1,'#d6caa8',LEAF],[.5,.14,'#e6dcc2',LEAF],[.51,0]],{sides:9})
 await h.pour()
 // The hall: a coat stand with too many coats, and a desk for the coachman's book.
 q.turn(-3.5,0,10.3,[[0,.35,oak[2],TIMBER],[.06,.06,oak[2],TIMBER],[2.1,.05,oak[2],TIMBER],[2.15,0]],{sides:8});for(let j=0;j<6;j++){const a=j*TAU/6,x=-3.5+sin(a)*.2,z=10.3+cos(a)*.2;q.turn(x,.55,z,[[0,.2,['#3a2c5c','#5a1f33','#22323c','#4c4030','#274a3c','#6b4a36'][j],LEAF],[.9,.15,['#3a2c5c','#5a1f33','#22323c','#4c4030','#274a3c','#6b4a36'][j],LEAF],[1.3,.05,'#2b2436',LEAF],[1.31,0]],{sides:7})}
 q.box(3.55,.95,13.2,.8,.09,2.2,oak[1],0,wood);for(const z of [12.3,14.1])q.box(3.55,.46,z,.6,.9,.1,oak[2],0,wood);q.box(3.5,1.03,13.1,.46,.06,.62,'#5a1f33',0,cloth);q.box(3.49,1.07,13.1,.42,.03,.56,'#f3ead2',0,cloth);candle(3.6,1,13.9)
 q.box(0,1.6,14.93,2.5,3.2,.12,oak[0],0,wood);q.box(0,1.6,14.86,.05,3.1,.05,oak[2],0,wood);for(const s of [-1,1])q.add(ball,[s*.16,1.5,14.8],gold,{kind:METAL,s:.07})
 for(const [x,z] of [[-3.5,8.6],[3.5,8.6]])lantern(q,x*.94,2.6,z+.2,'#ffc468',h.out,1)
 // The conservatory: ferns, a small fountain, and the night on the other side of the glass.
 for(const s of [-1,1])for(let j=0;j<7;j++){const z=-15+j*1;q.box(s*6.3,.3,z,1.2,.6,.98,'#b06a44',0,{bevel:.05});q.slab([s*6.3,.61,z],[1,0,0],[0,0,-1],Y,1.05,.86,'#4a3424',{bevel:.03,sink:.02});for(let f=0;f<9;f++){const a=f*2.4+j,r=.3+f*.06,tall=1+((j*3+f)%4)*.3;h.limb([[s*6.3,.6,z],[s*6.3+sin(a)*r*.7,.6+tall*.75,z+cos(a)*r*.7],[s*6.3+sin(a)*r*1.7,.6+tall*.7,z+cos(a)*r*1.7]],.06,.015,['#3f7a3c','#5a9a4a','#2f6238'][f%3],LEAF,{rings:5,sides:4})}if(j%2)for(let f=0;f<3;f++)q.add(ball,[s*6.3+sin(f*2)*.4,1.5+f*.2,z+cos(f*2)*.35],['#ff9acb','#ffd86a','#f4f1ea'][(j+f)%3],{kind:LEAF,s:.11})}
 for(const x of [-3.5,3.5]){q.box(x,.3,-15.45,2.8,.6,.9,'#b06a44',0,{bevel:.05});for(let f=0;f<12;f++){const u=x-1.2+f*.22;h.limb([[u,.6,-15.45],[u+.1,1.6+(f%3)*.35,-15.4],[u+.35*(f%2?1:-1),1.9+(f%3)*.35,-15.1]],.05,.015,['#3f7a3c','#5a9a4a'][f%2],LEAF,{rings:4,sides:4})}}
 q.turn(0,0,-12.2,[[0,1.05,'#cfd3cc'],[.45,1.0,'#dfe3dc'],[.5,1.1,'#dfe3dc'],[.55,.92,'#dfe3dc'],[.42,.9,'#4f9ac0',CRYSTAL],[.43,.18,'#dfe3dc'],[1.1,.12,'#cfd3cc'],[1.2,.5,'#dfe3dc'],[1.28,.5,'#4f9ac0',CRYSTAL],[1.3,.1,'#dfe3dc'],[1.6,.1,'#dfe3dc'],[1.7,0]],{sides:18})
 q.box(1.5,1.5,-15.93,1.3,3,.1,'#dfe6dc',0,metal);lantern(q,3.3,2.5,-13.6,'#ffc468',h.out,.9);for(const s of [-1,1])lantern(q,s*4.6,2.7,-9,'#cfe6ff',h.out,.8)
 h.out.shafts.push([-5,5,-15.5,1.2,-1,-11,2,'#a8c8ff',.22],[5,5,-15.5,1.2,2,-11,2,'#a8c8ff',.2])
 // The bell.
 const bell=h.part(p=>{p.turn(0,0,0,[[0,.16,gold,METAL],[.03,.17,gold,METAL],[.16,.11,gold,METAL],[.2,.04,gold,METAL],[.21,0]],{sides:14});p.turn(0,.2,0,[[0,.03,oak[2],TIMBER],[.16,.045,oak[2],TIMBER],[.18,0]],{sides:8})});bell.position.set(.55,.9,3.05)
 await h.finish({dust:'#ffe2b8'})
 h.bell=bell;h.see=(p,camera,now)=>{const u=camera.position.x-p.x,v=camera.position.z-p.z,d=hypot(u,v)||1;view.value.set(p.x,p.z,u/d,v/d);room.value.set(...rooms[now].at)}
 return h
}

// --- The evening ---------------------------------------------------------------------------
const places=[[-2.55,-2.2],[-2.55,0],[-2.55,2.2],[2.55,-2.2],[2.55,0],[2.55,2.2]]
export function manor(scene,g){
 scene.background=new T.Color('#120f1c');scene.fog=new T.FogExp2('#2a2030',.004)
 const hemi=new T.HemisphereLight(0xfff0dc,0x6a4a52,2),key=new T.DirectionalLight(0xffdcb0,1.7),rim=new T.DirectionalLight(0xbfd0ff,.7);key.position.set(-4,10,6);rim.position.set(5,6,-8);scene.add(hemi,key,rim)
 const d=deal(g.p),her={x:1.9,z:10.6,unit:null},units=[],glints={}
 let hall=null,now='hall',time=g.t,cine=null,phase='evening',ring=0,dim=1,focus=null
 raise(g.hue,g.plain).then(h=>{if(phase==='left')return h.clear();hall=h;scene.add(h.group)
  for(const c of [...traces,...records]){const o=h.part(p=>p.gem(0,0,0,.07,.24,c.id[0]==='t'?'#d9b4ff':'#ffe08a',{kind:GLOW,glow:1.7,sides:4,root:.5}));const [x,z]=spots[c.id];o.position.set(x,1.5,z);o.visible=!seen(d,c.id);glints[c.id]=o}
 }).catch(e=>console.error(e))
 const say=(e,lines,choices,name)=>g.speak(e,{name,lines:[].concat(lines),choices}),bye=['Excuse me',()=>{}],cap=s=>s[0].toUpperCase()+s.slice(1)
 function greet(){say(her.unit,['“There you are. You’ve come with your own face on. How brave.”','“One of my six guests serves the Long Shadow. I had a letter. I don’t know which one, and I have paid for the pears.”','“Talk to them. Look in my rooms. When you are certain, tell that person so. If you would rather not know, ring the bell and we’ll all eat.”'],[['I’ll look around',()=>{d.met=1;g.save()}],['What if I am wrong?',()=>{d.met=1;g.save();g.later(()=>say(her.unit,['“Then you’ll have been very rude to somebody at a party. People live through it.”','“Nobody is going to fight you here. It’s a good carpet.”'],[['I’ll look around',()=>{}]],hostess),90)}]],hostess)}
 function host(){if(!d.met)return greet();say(her.unit,['“'+advice(d)+'”'],[['Thank you',()=>{}]],hostess)}
 function meet(k,more=[]){
  const q=guests[k],e=units[k],name=cap(q.n),again=lines=>g.later(()=>meet(k,lines),90)
  if(offended(d,k))return say(e,[...more,q.cold],[['You are the servant',()=>sure(k)],bye],name)
  const choices=topics.map((_,n)=>asked(d,k,n)?null:[asks[n],()=>{const line=hear(d,k,n);g.save();again([line])}]).filter(Boolean),c=catches(d,k)
  if(c>=0&&!d.pressed)choices.push(['That isn’t what is written down',()=>{d.pressed=1;g.save();again(caught)}])
  if(d.dared==null)choices.push(['Whisper: '+whisper,()=>{d.dared=k;g.save();g.play(k===d.who?'stone':'hurt',e);again([k===d.who?slip:q.hurt])}])
  say(e,more.length?more:[q.look,q.hail],[...choices,['You are the servant',()=>sure(k)],bye],name)
 }
 function sure(k){g.later(()=>say(units[k],'You are about to say it in front of everybody. There is no taking it back.',[['Say it: '+guests[k].n+' serves the Shadow',()=>finale('named',k)],['Not yet',()=>{}]],cap(guests[k].n)),90)}
 function bell(){say({x:.55,z:3},['A small brass bell. If you ring it, everybody sits down to eat, and you will have accused nobody.'],[['Ring it, and let them finish dessert',()=>finale('spared')],['Leave it alone',()=>{}]],'The dinner bell')}
 function finale(end,k=null){
  phase='over';g.select(null);ring=time;g.play('bell',{x:0,z:3,pitch:1.9})
  guests.forEach((_,n)=>{const e=units[n],{0:x,1:z}=places[n];e.x=e.baseX=x;e.z=e.baseZ=z;e.aim=x<0?PI/2:-PI/2});her.unit.x=her.unit.baseX=0;her.unit.z=her.unit.baseZ=-4.7;her.unit.aim=0
  g.p.x=0;g.p.z=4.7;g.p.angle=PI;now='dining'
  const e=k==null?null:units[k],servant=units[d.who],right=k===d.who;let gone=false
  cine={start:time,len:end==='spared'?5.2:5.6,letter:true,update(q){
   const a=(g.reduced?.5:.2+q*.7)*(k!=null&&places[k][0]>0?-1:1)
   focus=e&&q<.5?e:{x:0,z:0};if(e&&q<.5)g.camera(e.x*.1,1.95,e.z+.9*Math.sign(e.z||1),e.x,1.75,e.z);else g.camera(sin(a)*6.6,4.1,cos(a)*6.6,0,1,-.4)
   if(end==='spared')return
   const at=right?.3:.5;dim=right?1-.55*max(0,1-abs(q-at)*6):q>at&&q<at+.14?.04:1
   if(q>at&&!gone){gone=true;g.pulse(servant,0x8a5cff);g.play('wind',servant);if(servant.m)servant.m.visible=false;servant.left=true}
  },end(){dim=1;phase='done';g.over(end,k)}}
 }
 const uses=()=>{
  const p=g.p,out=[]
  for(const [k,e] of units.entries())out.push([gap(e,p),{x:e.x,z:e.z,prompt:'Talk to '+guests[k].n,act:()=>meet(k)}])
  out.push([gap(her.unit,p),{x:her.unit.x,z:her.unit.z,prompt:'Talk to '+hostess,act:host}])
  const near=(id,prompt,act)=>{const [x,z]=spots[id];out.push([hypot(x-p.x,z-p.z)+.35,{x,z,prompt,act}])}
  for(const c of [...traces,...records])near(c.id,'Look at '+c.n.replace(/^(A|The) /,w=>w.toLowerCase()),()=>{const first=!seen(d,c.id),text=look(d,c.id);if(glints[c.id])glints[c.id].visible=false;if(first){g.sting('discover');g.save()}say({x:spots[c.id][0],z:spots[c.id][1]},text,[['Remember that',()=>{}]],c.n)})
  near('bell','Ring the dinner bell',bell);near('pears','Look at the pears',()=>g.say('',pears,5200));near('books','Look at the books',()=>g.say('','“How to Give a Party.” “How to Leave a Party.” The second one has been read.',4600))
  return out.filter(o=>o[0]<2.5).sort((a,b)=>a[0]-b[0])[0]?.[1]||null
 }
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const turnTo=(e,a,dt)=>{if(!e.m)return;const q=atan2(sin(a-e.m.rotation.y),cos(a-e.m.rotation.y));e.m.rotation.y+=q*min(1,dt*5)}
 return {
  title:'The masked dinner',entry,free:open,ground:()=>0,steer:()=>null,clear:()=>true,get cine(){return cine},get phase(){return phase},get hall(){return hall},get state(){return d},label:()=>rooms[now].n,
  map:{rects:[...Object.values(rooms).map(r=>r.at),...doorways],den:{x:0,z:0,r:0}},braces:[],units,finale,meet,
  populate(){
   guests.forEach((q,k)=>units.push(g.unit({x:q.at[0],z:q.at[1],i:7,poi:'guest',guest:k,cls:q.cls,race:q.race,name:cap(q.n),seed:k,aim:atan2(-q.at[0],(k===1||k===3?-12:0)-q.at[1]),build:()=>g.person({race:q.race,name:q.name,trade:q.trade,town:[7,5,3,2,4,1][k],cls:q.cls,bare:true})})))
   her.unit=g.unit({x:her.x,z:her.z,i:7,poi:'guest',host:true,cls:6,race:0,name:hostess,aim:0,build:()=>g.person({race:0,name:'Sera',trade:'keeper',town:3,cls:6,chief:true})})
   g.later(()=>{if(phase==='evening'&&!d.met)greet()},900)
  },
  close(){phase=phase==='done'?phase:'left'},slain(){},step(dt){time=g.t},
  scene(dt=0){time=g.t;if(!cine)return false;const c=cine,q=min(1,(time-c.start)/c.len);c.update(q);if(q>=1&&cine===c){cine=null;c.end()}return true},
  skip(){if(cine)cine.start=min(cine.start,time-cine.len+.05)},
  tick(t,camera){
   const dt=min(.12,max(0,t-(this.last??t)));this.last=t;time=t;now=roomAt(g.p.x,g.p.z)||now
   hemi.intensity=2*dim;key.intensity=1.7*dim;if(hall){hall.group.visible=dim>.1;if(!g.plain&&camera)hall.see(cine&&focus||g.p,camera,now);hall.tick(t,g.p,camera,g.detail);hall.bell.rotation.z=ring&&t-ring<2.4?sin(t*22)*.5*(1-(t-ring)/2.4):0;for(const id in glints){glints[id].rotation.y=t*1.8;glints[id].position.y=1.5+sin(t*2.2)*.07}}
   const u=camera?camera.position.x-g.p.x:0,v=camera?camera.position.z-g.p.z:0,l=hypot(u,v)||1
   for(const e of [...units,her.unit]){if(!e?.m)continue;if(e.guest!=null)wear(e.m,e.guest);const close=gap(e,g.p)<4.2&&phase==='evening',same=roomAt(e.x,e.z)===now
    // Nobody in the next room stands between the camera and the hero.
    e.m.visible=!e.left&&dim>.1&&(same||((e.x-g.p.x)*u+(e.z-g.p.z)*v)/l<.5);if(!g.speaking(e))turnTo(e,close?atan2(g.p.x-e.x,g.p.z-e.z):e.aim,dt)}
  },
  use:()=>cine||phase!=='evening'||g.dead()?null:uses(),exposed:()=>false,warning:()=>'',pull:()=>1,notes:()=>notes(d),
  objective(){const n=traces.filter(c=>seen(d,c.id)).length;return phase!=='evening'?'Dinner is served':n<3?'Find out who serves the Shadow · '+n+' of 3 traces':'You know enough. Name the servant, or ring the bell'},
  target:()=>null
 }
}
// The coach that waits outside Dawnspire.
export function coach(){
 const w='#1d1a26',t='#3a3348',b=gold
 return build([['box',w,0,1.45,0,1.5,1.35,2.2],['box',t,0,2.2,0,1.62,.16,2.34],['box',w,0,.95,1.55,1.1,.5,.9],['box',t,0,1.4,1.35,1.2,.12,.6],['box','#5a1f33',0,1.52,1.35,1.1,.14,.5],
  ...[-1,1].flatMap(s=>[['box',t,s*.77,1.35,0,.05,1.05,.9],['box','#ffd58a',s*.79,1.68,0,.04,.42,.6],['box',b,s*.8,1.28,.34,.05,.05,.12],['wheel',w,s*.86,.62,-.85,1.24,1.24,1.24,0,1.57],['wheel',w,s*.86,.5,1.35,1,1,1,0,1.57],['tube',b,s*.9,.62,-.85,.16,.1,.16,0,0,1.57],['tube',b,s*.9,.5,1.35,.16,.1,.16,0,0,1.57],['box','#ffc46a',s*.86,2,1.12,.16,.24,.16],['cone',b,s*.86,2.2,1.12,.24,.16,.24],['box',w,s*.45,.62,2.6,.07,.08,2,.06]]),
  ...[-1,1].flatMap(s=>[-1,1].map(e=>['ball',b,s*.74,2.34,e*1.08,.14,.2,.14])),['box',b,0,2.3,0,1.3,.05,1.9]])
}

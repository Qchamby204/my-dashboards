// Workplaces, a pedlar's cart and event scenery. Each prop is one merged mesh.
import * as T from './three.js'
import {lightShader} from './light.js'
const {sin,cos,floor}=Math
const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});material.userData.shared=true
// Pure bright colours glow after dark: coals, lanterns and star metal.
material.onBeforeCompile=shader=>lightShader(shader,'step(.97,max(vColor.r,vColor.b))*.85')
const box=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(.5,.5,1,10),cone=new T.ConeGeometry(.5,1,10),gem=new T.OctahedronGeometry(.5),ball=new T.IcosahedronGeometry(.5,1),nut=new T.IcosahedronGeometry(.5),wheel=new T.TorusGeometry(.5,.09,5,14)
const shapes={box,tube,cone,gem,ball,nut,wheel}
const matrix=new T.Matrix4(),quat=new T.Quaternion(),turn=new T.Euler(),v=new T.Vector3(),colour=new T.Color(),normal=new T.Matrix3()
// Rows: [shape, colour, x, y, z, width, height, depth, rx, ry, rz]
export function build(rows){
 const at=[],up=[],paint=[]
 for(const {0:shape,1:hue,2:x,3:y,4:z,5:w,6:h,7:d,8:rx=0,9:ry=0,10:rz=0} of rows){
  const g=shapes[shape],p=g.attributes.position,n=g.attributes.normal,index=g.index,count=index?index.count:p.count
  matrix.compose(new T.Vector3(x,y,z),quat.setFromEuler(turn.set(rx,ry,rz)),v.set(w,h,d).clone());normal.getNormalMatrix(matrix);colour.set(hue)
  for(let i=0;i<count;i++){
   const k=index?index.getX(i):i
   v.fromBufferAttribute(p,k).applyMatrix4(matrix);at.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,k).applyMatrix3(normal).normalize();up.push(v.x,v.y,v.z);paint.push(colour.r,colour.g,colour.b)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setAttribute('color',new T.Float32BufferAttribute(paint,3));g.computeBoundingSphere()
 const root=new T.Group();root.add(new T.Mesh(g,material));return root
}
const wood='#7c4a2c',dark='#4d2f22',iron='#48505f',brass='#c99340',stone='#79808e',pale='#a3a9b4',coal='#ff8a1c',cloth=['#2867b8','#c8482c','#3fa3bd','#7c55c4','#cf4a2a','#2f9a7a','#a8302c','#2f8fc4']
const fruit=['#d8452e','#e9a53a','#7fae3c']
export const props={
 forge:i=>build([
  ['box',stone,-.9,.55,-.3,1.5,1.1,1.3],['box',pale,-.9,1.14,-.3,1.64,.12,1.44],['box',coal,-.9,1.21,-.3,1.05,.08,.86],['box',stone,-.9,1.9,-.86,1.4,1.5,.3],['cone',iron,-.9,2.7,-.55,1.7,1.1,1.3],['tube',iron,-.9,3.5,-.6,.4,1.1,.4],
  ['tube',dark,.85,.3,.1,.62,.6,.62],['box',iron,.85,.7,.1,.34,.22,.44],['box',iron,.85,.88,.1,.92,.18,.4],['cone',iron,1.42,.88,.1,.2,.42,.3,0,0,-1.57],
  ['tube',wood,.3,.34,-1.1,.62,.68,.62],['tube','#5fb4d8',.3,.66,-1.1,.52,.05,.52]]),
 stall:i=>build([
  ...[-1.25,1.25].flatMap(x=>[-.55,.6].map(z=>['box',wood,x,1.15,z,.11,2.3,.11])),
  ['box',wood,0,.86,.36,2.7,.1,.86],['box',dark,0,.45,.36,2.5,.72,.7],
  ...[0,1,2,3,4].map(k=>['box',k%2?'#f1e3c2':cloth[i],-1.12+k*.56,2.4,.12,.57,.07,1.66,.24]),...[0,1,2,3,4].map(k=>['box',k%2?'#f1e3c2':cloth[i],-1.12+k*.56,2.1,.93,.5,.26,.05]),
  ...Array.from({length:12},(_,k)=>['ball',fruit[Math.floor(k/4)],-1.05+k%4*.17+Math.floor(k/4)*.76,.99+(k%2)*.05,.3+(k%3)*.13,.2,.2,.2]),
  ['tube','#b98a52',1.75,.36,.3,.6,.72,.6],['tube','#d7b26d',1.75,.73,.3,.5,.06,.5]]),
 well:i=>build([
  ...Array.from({length:9},(_,k)=>['box',k%2?stone:pale,Math.sin(k*.698)*.86,.42,Math.cos(k*.698)*.86,.66,.84,.32,0,k*.698]),
  ['tube','#256a8f',0,.56,0,1.5,.04,1.5],...[-1,1].map(s=>['box',wood,s*.94,1.35,0,.13,1.9,.13]),['tube',dark,0,1.85,0,.13,1.9,.13,0,0,1.57],
  ...[-1,1].map(s=>['box',cloth[i],0,2.5,s*.42,2.3,.08,1.06,s*.62]),['tube',wood,0,1.35,0,.3,.3,.3],['tube','#d8c39a',0,1.65,0,.03,.4,.03]]),
 bench:i=>build([['box',wood,0,.5,0,1.9,.1,.5],['box',wood,0,.86,-.26,1.9,.34,.07,-.16],...[-.75,.75].map(x=>['box',dark,x,.25,0,.12,.5,.44]),
  ['tube',iron,1.35,1,-.1,.07,2,.07],['box',coal,1.35,2.05,-.1,.2,.26,.2],['cone',brass,1.35,2.28,-.1,.36,.2,.36]]),
 cart:i=>build([
  ['box',wood,0,.86,0,1.5,.12,2.5],...[-1,1].map(s=>['box',dark,s*.74,1.12,0,.08,.42,2.5]),['box',dark,0,1.12,-1.22,1.5,.42,.08],
  ...[-1,1].map(s=>['wheel',dark,s*.9,.55,-.35,1.1,1.1,1.1,0,1.57]),...[-1,1].map(s=>['box',wood,s*.45,.72,1.9,.08,.09,1.6,.12]),
  ['ball',cloth[i],0,1.6,-.25,1.46,1.3,2.1],['box',brass,.32,1.2,.92,.5,.4,.4],['tube','#b98a52',-.36,1.22,.9,.44,.5,.44],['box',coal,.82,1.7,1.12,.17,.22,.17]]),
 star:()=>build([['gem','#9fdcff',0,.66,0,.7,1.3,.7,.2,.4,.3],['gem','#c8ecff',.38,.36,.2,.34,.7,.34,.6,0,-.5],['gem','#8fc4ff',-.36,.3,-.1,.3,.6,.3,-.3,0,.7],
  ...Array.from({length:9},(_,k)=>['ball','#4d4a63',Math.sin(k*.7)*1.25,.06,Math.cos(k*.7)*1.25,.56,.3,.5,0,k])]),
 pen:()=>build(Array.from({length:14},(_,k)=>k*.449).flatMap((a,k)=>{const x=sin(a)*3.4,z=cos(a)*3.4;return k<2||k>12?k===2?[]:[['box',dark,x,.55,z,.13,1.1,.13]]:[['box',dark,x,.55,z,.13,1.1,.13],['box',wood,sin(a+.224)*3.32,.8,cos(a+.224)*3.32,1.5,.1,.06,0,a+.224],['box',wood,sin(a+.224)*3.32,.42,cos(a+.224)*3.32,1.5,.1,.06,0,a+.224]]}).concat([['ball','#d8b25a',-1.4,.18,-1.6,.9,.4,.8],['box',dark,1.4,.2,-1.8,1.1,.3,.4],['box','#5fb4d8',1.4,.33,-1.8,.95,.06,.28]])),
 flag:()=>build([['tube',wood,0,2.1,0,.12,4.2,.12],['ball',brass,0,4.3,0,.24,.24,.24],...Array.from({length:12},(_,k)=>['box',(k%4+floor(k/4))%2?'#f6f1e4':'#26304a',.24+k%4*.36,3.95-floor(k/4)*.34,.03*(k%4),.36,.34,.05]),['ball',stone,0,.1,0,.8,.3,.8]]),
 paper:()=>build([['box',wood,0,.4,0,1.3,.08,.7],...[-.55,.55].map(x=>['box',dark,x,.2,0,.08,.4,.6]),...[0,1,2,3,4].map(k=>['tube',k%2?'#fff0c8':'#ffc070',-.44+k*.22,.62,(k%2)*.2-.1,.2,.32,.2])]),
 cache:()=>build([['box',wood,0,.34,0,1.05,.56,.66],['tube',wood,0,.62,0,.62,1.05,.62,0,0,1.57],...[-.36,.36].map(x=>['box',brass,x,.48,0,.09,.92,.7]),['box','#ffd76a',0,.56,.35,.18,.22,.07]]),
 wisp:()=>build([['ball','#d8ffff',0,1.3,0,.3,.3,.3],['ball','#8fffe9',.2,1.05,-.1,.13,.13,.13],['ball','#8fffe9',-.16,1.6,.08,.11,.11,.11]])
}
// Small things carried in the hand or on the back. x, y and z follow the rig.
export const lantern=()=>build([['box','#ffb13a',0,-.2,.04,.15,.19,.15],['cone',brass,0,-.05,.04,.26,.14,.26],['box',iron,0,-.32,.04,.2,.04,.2]])
export const hammer=()=>build([['box',wood,0,.18,0,.06,.6,.06],['box',iron,0,.5,0,.17,.17,.34]])
export const lute=()=>build([['ball','#b06a34',0,-.1,0,.34,.42,.17],['ball','#d9a25e',0,-.1,.045,.29,.36,.11],['box',wood,0,.33,.02,.055,.56,.05],['box','#3b2418',0,-.08,.1,.09,.09,.02],['box','#2b1a12',0,.63,-.02,.09,.13,.05],['box','#f2e2b8',0,.12,.065,.022,.72,.008]])
export const broom=()=>build([['box','#a5713e',0,.1,0,.05,1.5,.05],['cone','#d9b063',0,-.78,0,.36,.42,.2]])
export const basket=()=>build([['tube','#b98546',0,-.2,.06,.42,.24,.42],...[0,1,2].map(k=>['ball',fruit[k],-.1+k*.1,-.06,.06+(k%2)*.07,.15,.15,.15])])
export const pack=()=>build([['box','#8a5a34',0,.05,-.32,.62,.72,.34],['tube','#c7a46b',0,.5,-.34,.26,.8,.26,0,0,1.57],['box',brass,.18,.1,-.52,.09,.12,.05]])
// Split logs to sit on, one for each seat around a fire.
export const logs=seats=>build(seats.flatMap(([a,r])=>{const x=sin(a)*(r+.06),z=cos(a)*(r+.06);return [['tube','#6a4128',x,.2,z,.42,1.15,.42,0,a,1.5708],['tube','#c99a62',x+.58*cos(a),.2,z-.58*sin(a),.36,.03,.36,0,a,1.5708],['tube','#c99a62',x-.58*cos(a),.2,z+.58*sin(a),.36,.03,.36,0,a,1.5708]]}))

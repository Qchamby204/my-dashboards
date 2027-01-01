// The tools of the five gathering skills: eight tiers from bronze to dragon, each with its own shape.
// Haft along +Y with the grip at the origin, edge towards -X. One merged mesh each, drawn in one go.
// tools/toolsheet.mjs photographs them for the Skills screen (tooltiers.webp?v=4057b5e310ea), so run it after a change here.
import * as T from './three.js'
const {sin,cos,PI,max,min,hypot}=Math
// face, edge, fittings, haft, wrap, accent. lit: how much the edge and accent shine by themselves.
const kit=[
 {face:'#a8642e',edge:'#eab070',iron:'#6e4422',haft:'#a8794a',wrap:'#7a5030',gem:'#eab070',lit:0},
 {face:'#565d68',edge:'#b9c2cc',iron:'#33383f',haft:'#7a5230',wrap:'#3a2a20',gem:'#b9c2cc',lit:0},
 {face:'#8296ad',edge:'#f2f8ff',iron:'#3a4658',haft:'#4a3020',wrap:'#2c4f86',gem:'#6fb4ff',lit:.1},
 {face:'#8f86c8',edge:'#f6f1ff',iron:'#3b3566',haft:'#2e2a44',wrap:'#6a58b8',gem:'#c9a4ff',lit:.5},
 {face:'#d18a1c',edge:'#fff0a8',iron:'#7a4a10',haft:'#2a1c16',wrap:'#8a2a20',gem:'#ffe27a',lit:.4},
 {face:'#14503a',edge:'#4fe89a',iron:'#0c2c22',haft:'#26382a',wrap:'#3f7a3a',gem:'#a8ff6a',lit:.55},
 {face:'#2b2024',edge:'#ff6a14',iron:'#171114',haft:'#1f1719',wrap:'#5a2416',gem:'#ff9a2a',lit:1},
 {face:'#1d1018',edge:'#f01030',iron:'#0d070b',haft:'#190d12',wrap:'#5c0f1e',gem:'#ff2a40',lit:1}
]
const tone=h=>{const c=new T.Color(h);return [c.r,c.g,c.b]}
function work(){
 const p=[],c=[],u=[]
 const tri=(a,b,d,col,lit=0,metal=.7)=>{p.push(...a,...b,...d);for(let k=0;k<3;k++){c.push(...col);u.push(lit,metal)}}
 const blend=(a,b,d,ca,cb,cd,la,lb,ld,metal)=>{p.push(...a,...b,...d);c.push(...ca,...cb,...cd);u.push(la,metal,lb,metal,ld,metal)}
 const quad=(a,b,d,e,col,lit,metal)=>{tri(a,b,d,col,lit,metal);tri(a,d,e,col,lit,metal)}
 const s={
  // A flat piece with ground edges. The outline is the sharp rim; inside it lie the ground bevel, a band
  // that fades from the edge's colour, and the face. `from` and `to` say which part is sharpened.
  slab(line,{thick=.04,grind=.03,face,edge=face,lit=0,x=0,y=0,z=0,from=0,to=1}){
   const n=line.length;let area=0;for(let i=0;i<n;i++){const a=line[i],b=line[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}
   const pts=area<0?[...line].reverse():line,F=tone(face),E=tone(edge),mid=F.map((v,i)=>v+(E[i]-v)*(lit>.9?.5:.3)),deep=F.map(v=>v*.72)
   const inward=pts.map((q,i)=>{
    const a=pts[(i+n-1)%n],b=pts[(i+1)%n],l=hypot(q[0]-a[0],q[1]-a[1])||1,m=hypot(b[0]-q[0],b[1]-q[1])||1,nx=-((q[1]-a[1])/l+(b[1]-q[1])/m),ny=(q[0]-a[0])/l+(b[0]-q[0])/m,d=hypot(nx,ny)||1,u=nx/d,v=ny/d
    // How far across the piece is from here, so that the bands never cross in a narrow part.
    let far=.4;for(let k=0;k<n;k++){const e=(k+1)%n;if(k===i||e===i)continue;const A=pts[k],B=pts[e],rx=B[0]-A[0],ry=B[1]-A[1],det=u*ry-v*rx;if(Math.abs(det)<1e-9)continue;const t=((A[0]-q[0])*ry-(A[1]-q[1])*rx)/det,w=((A[0]-q[0])*v-(A[1]-q[1])*u)/det;if(t>1e-5&&w>=0&&w<=1)far=min(far,t)}
    return [u,v,far]
   })
   const ring=(g,share)=>pts.map((q,i)=>{const d=min(g,inward[i][2]*share);return [q[0]+inward[i][0]*d,q[1]+inward[i][1]*d]}),one=ring(grind,.24),two=ring(grind*2.6,.44)
   const at=(q,h)=>[q[0]+x,q[1]+y,z+h],tris=T.ShapeUtils.triangulateShape(two.map(q=>new T.Vector2(q[0],q[1])),[])
   for(const f of [1,-1]){
    const H=thick/2*f,face3=(A,B,C,ca,cb,cc,la,lb,lc,m)=>f>0?blend(A,B,C,ca,cb,cc,la,lb,lc,m):blend(A,C,B,ca,cc,cb,la,lc,lb,m)
    for(const t of tris)face3(at(two[t[0]],H),at(two[t[1]],H),at(two[t[2]],H),deep,deep,deep,0,0,0,.8)
    for(let i=0;i<n;i++){
     const j=(i+1)%n,k=i/n,keen=k>=from&&k<to,e=keen?E:F,l=keen?lit:0,m=keen?mid:F
     face3(at(pts[i],0),at(pts[j],0),at(one[j],H*.8),e,e,e,l,l,l,.95);face3(at(pts[i],0),at(one[j],H*.8),at(one[i],H*.8),e,e,e,l,l,l,.95)
     face3(at(one[i],H*.8),at(one[j],H*.8),at(two[j],H),m,m,deep,l*.55,l*.55,0,.8);face3(at(one[i],H*.8),at(two[j],H),at(two[i],H),m,deep,deep,l*.55,0,0,.8)
    }
   }
   return s
  },
  // A round bar along points, with a radius at each.
  bar(line,radii,hue,{sides=7,lit=0,metal=.05}={}){
   const col=tone(hue),v=line.map(a=>new T.Vector3(a[0],a[1],a[2]||0)),rings=[],side=new T.Vector3(),up=new T.Vector3(),way=new T.Vector3()
   v.forEach((q,i)=>{way.copy(v[min(i+1,v.length-1)]).sub(v[max(0,i-1)]).normalize();side.set(0,0,1);if(Math.abs(way.z)>.9)side.set(1,0,0);side.addScaledVector(way,-side.dot(way)).normalize();up.crossVectors(way,side);const r=Array.isArray(radii)?radii[i]:radii;rings.push(Array.from({length:sides},(_,k)=>{const a=k/sides*PI*2;return [q.x+(side.x*cos(a)+up.x*sin(a))*r,q.y+(side.y*cos(a)+up.y*sin(a))*r,q.z+(side.z*cos(a)+up.z*sin(a))*r]}))})
   for(let i=0;i+1<rings.length;i++)for(let k=0;k<sides;k++){const m=(k+1)%sides,h=.86+.28*((k*5+i*3)%4)/4;quad(rings[i][k],rings[i][m],rings[i+1][m],rings[i+1][k],col.map(n=>n*h),lit,metal)}
   for(const i of [0,rings.length-1]){const o=[v[i].x,v[i].y,v[i].z];for(let k=0;k<sides;k++)tri(o,rings[i][k],rings[i][(k+1)%sides],col,lit,metal)}
   return s
  },
  gem(x,y,z,w,h,d,hue,lit=0){
   const col=tone(hue),P=[[w,0,0],[0,0,d],[-w,0,0],[0,0,-d]].map(q=>[q[0]+x,q[1]+y,q[2]+z]),A=[x,y+h,z],B=[x,y-h,z]
   for(let k=0;k<4;k++){const a=P[k],b=P[(k+1)%4],f=.8+.12*k;tri(A,b,a,col.map(n=>n*f),lit,.2);tri(B,a,b,col.map(n=>n*f*.85),lit,.2)}
   return s
  },
  // A box, leaning by rx, ry and rz. `top` narrows or widens its upper side.
  block(x,y,z,w,h,d,hue,{lit=0,metal=.05,rx=0,ry=0,rz=0,top=1}={}){
   const col=tone(hue),turn=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)),v=new T.Vector3(),at=(a,b,c)=>{const k=b>0?top:1;v.set(a*w/2*k,b*h/2,c*d/2*k).applyMatrix4(turn);return [v.x+x,v.y+y,v.z+z]}
   const A=at(-1,-1,1),B=at(1,-1,1),C=at(1,1,1),D=at(-1,1,1),E=at(-1,-1,-1),F=at(1,-1,-1),G=at(1,1,-1),H=at(-1,1,-1),dim=n=>col.map(q=>q*n)
   quad(A,B,C,D,dim(1),lit,metal);quad(F,E,H,G,dim(.92),lit,metal);quad(D,C,G,H,dim(1.1),lit,metal);quad(E,F,B,A,dim(.7),lit,metal);quad(B,F,G,C,dim(.96),lit,metal);quad(E,A,D,H,dim(.96),lit,metal)
   return s
  },
  // Turned on a wheel: [radius, height] from the bottom to the top.
  lathe(line,hue,{x=0,y=0,z=0,sides=16,lit=0,metal=.05}={}){
   const col=tone(hue),at=(q,k)=>{const a=k/sides*PI*2;return [x+sin(a)*q[0],y+q[1],z+cos(a)*q[0]]}
   for(let i=0;i+1<line.length;i++)for(let k=0;k<sides;k++)quad(at(line[i],k),at(line[i],k+1),at(line[i+1],k+1),at(line[i+1],k),col.map(n=>n*(.94+.12*((k*7+i*3)%4)/4)),lit,metal)
   return s
  },
  done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('make',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();g.computeBoundingSphere();return g}
 }
 return s
}
// A smooth curve through the points given. The first and last stay where they are.
const round=(line,n)=>{
 const out=[],at=i=>line[max(0,min(line.length-1,i))]
 for(let i=0;i+1<line.length;i++)for(let k=0;k<n;k++){const t=k/n,a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);out.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}
 out.push(line.at(-1));return out
}
// The outline of a blade that follows a curve: [x, y, half width] at each point.
const sweep=raw=>{
 const line=round(raw,3),l=[],r=[];line.forEach((q,i)=>{const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;l.push([q[0]+nx*q[2],q[1]+ny*q[2]]);if(q[2]>.002)r.unshift([q[0]-nx*q[2],q[1]-ny*q[2]])});return [...l,...r]
}
const flip=line=>line.map(q=>[-q[0],...q.slice(1)])
// A wrapped haft with a pommel. Later tiers bend it, bind it in metal and set it with spines.
function haft(s,k,g,top=.78,low=-.3){
 const bend=g>4?.018:0,line=[low,-.12,.12,.34,.56,top].map((y,i)=>[bend*sin(i*1.7),y,0])
 s.bar(line,[.026,.022,.021,.021,.023,.025],k.haft,{sides:8})
 for(const y of g>1?[-.17,-.1,-.03,.04,.11]:[-.1,0,.1])s.bar([[0,y-.022,0],[0,y+.022,0]],.029,k.wrap,{sides:8})
 if(g>0)s.bar([[0,low-.03,0],[0,low+.03,0]],[.022,.034],k.iron,{metal:.8})
 if(g>2)for(const y of [.22,.48])s.bar([[0,y-.014,0],[0,y+.014,0]],.031,k.edge,{metal:.9,lit:k.lit*.35})
 if(g===5)for(const q of [[.3,1],[.38,-1],[.55,1],[.45,-1]])s.bar([[0,q[0],0],[.07*q[1],q[0]+.05,0]],[.014,.001],k.wrap)
 if(g===7)for(let i=0;i<5;i++)s.bar([[.02,.2+i*.085,0],[.085-.006*i,.25+i*.085,0]],[.016,.001],k.iron,{metal:.6})
 if(g>2)s.gem(0,low-.06,0,.026,.045,.026,k.gem,k.lit)
}
const axes=[
 [[.03,.05],[-.06,.055],[-.19,.12],[-.235,.06],[-.242,-.03],[-.215,-.11],[-.06,-.05],[.03,-.05]],
 [[.04,.06],[-.08,.065],[-.2,.14],[-.25,.05],[-.258,-.08],[-.225,-.22],[-.15,-.15],[-.09,-.055],[.04,-.06]],
 [[.05,.06],[-.06,.07],[-.15,.21],[-.24,.16],[-.288,.05],[-.29,-.06],[-.245,-.18],[-.15,-.23],[-.07,-.07],[.05,-.06]],
 [[.05,.05],[-.08,.055],[-.13,.15],[-.1,.3],[-.21,.25],[-.29,.13],[-.315,0],[-.29,-.13],[-.21,-.25],[-.1,-.3],[-.13,-.15],[-.08,-.055],[.05,-.05]],
 [[.05,.07],[-.07,.08],[-.1,.2],[-.06,.3],[-.17,.27],[-.21,.33],[-.27,.2],[-.335,.16],[-.33,.05],[-.37,0],[-.33,-.05],[-.335,-.16],[-.27,-.2],[-.21,-.33],[-.17,-.27],[-.06,-.3],[-.1,-.2],[-.07,-.08],[.05,-.07]],
 [[.05,.06],[-.07,.07],[-.12,.19],[-.06,.34],[-.2,.27],[-.24,.17],[-.34,.2],[-.3,.07],[-.37,0],[-.3,-.07],[-.33,-.2],[-.235,-.18],[-.22,-.34],[-.13,-.24],[-.09,-.07],[.05,-.06]],
 [[.06,.08],[-.06,.08],[-.1,.25],[-.17,.36],[-.2,.23],[-.3,.27],[-.29,.12],[-.37,.06],[-.33,-.05],[-.36,-.17],[-.26,-.19],[-.25,-.33],[-.15,-.24],[-.08,-.08],[.06,-.08]],
 [[.06,.08],[-.05,.09],[-.07,.24],[-.01,.42],[-.16,.35],[-.235,.24],[-.38,.27],[-.335,.13],[-.43,.03],[-.335,-.03],[-.37,-.17],[-.27,-.14],[-.26,-.3],[-.18,-.22],[-.12,-.37],[-.09,-.18],[-.06,-.08],[.06,-.08]]
]
const arms=[
 [[0,0,.045],[-.16,.0,.036],[-.3,-.035,.004]],
 [[0,.01,.05],[-.16,.015,.042],[-.27,-.015,.03],[-.36,-.07,.003]],
 [[0,.02,.05],[-.14,.03,.046],[-.28,-.005,.035],[-.4,-.09,.002]],
 [[0,.02,.05],[-.13,.055,.044],[-.27,.05,.038],[-.38,-.01,.027],[-.45,-.11,.002]],
 [[0,.03,.06],[-.13,.06,.055],[-.26,.05,.05],[-.38,.0,.034],[-.47,-.1,.002]],
 [[0,.02,.05],[-.12,.08,.042],[-.26,.09,.045],[-.38,.03,.034],[-.46,-.07,.02],[-.48,-.17,.001]],
 [[0,.02,.065],[-.12,.05,.05],[-.22,.075,.062],[-.33,.03,.042],[-.43,.0,.036],[-.52,-.12,.001]],
 [[0,.03,.06],[-.12,.1,.052],[-.25,.135,.05],[-.38,.1,.042],[-.48,.01,.028],[-.53,-.11,.014],[-.53,-.2,.001]]
]
const hooks=[
 [[0,.12,.02],[-.03,.24,.03],[-.11,.34,.028],[-.22,.36,.016],[-.28,.33,.001]],
 [[0,.12,.02],[-.01,.25,.032],[-.09,.38,.034],[-.22,.42,.024],[-.32,.37,.001]],
 [[0,.12,.02],[.02,.26,.034],[-.05,.41,.038],[-.19,.48,.032],[-.32,.43,.018],[-.38,.35,.001]],
 [[0,.12,.02],[.05,.27,.034],[0,.44,.042],[-.14,.54,.04],[-.29,.5,.026],[-.38,.39,.001]],
 [[0,.12,.022],[.06,.27,.038],[.02,.46,.05],[-.13,.57,.05],[-.3,.53,.034],[-.4,.41,.001]],
 [[0,.12,.02],[.06,.28,.036],[.03,.47,.042],[-.11,.6,.045],[-.28,.58,.034],[-.4,.47,.02],[-.42,.34,.001]],
 [[0,.12,.026],[.06,.27,.05],[.04,.46,.04],[-.08,.6,.056],[-.25,.6,.036],[-.38,.51,.03],[-.44,.36,.001]],
 [[0,.12,.024],[.08,.28,.04],[.06,.5,.05],[-.08,.66,.056],[-.27,.66,.044],[-.42,.54,.028],[-.47,.36,.001]]
]
const knives=[
 [[-.02,.1],[.02,.1],[.022,.3],[-.01,.39],[-.035,.3]],
 [[-.025,.1],[.022,.1],[.024,.32],[-.005,.44],[-.05,.34],[-.045,.2]],
 [[-.025,.1],[.024,.1],[.028,.36],[.015,.5],[-.05,.4],[-.06,.26],[-.035,.16]],
 [[-.02,.1],[.025,.1],[.05,.28],[.03,.44],[-.05,.56],[-.05,.44],[-.03,.3],[-.05,.18]],
 [[-.03,.1],[.03,.1],[.045,.2],[.03,.32],[.045,.44],[0,.58],[-.06,.46],[-.045,.32],[-.065,.2]],
 [[-.025,.1],[.025,.1],[.03,.24],[.075,.26],[.035,.36],[.06,.46],[-.03,.6],[-.07,.46],[-.045,.38],[-.08,.3],[-.04,.2]],
 [[-.03,.1],[.035,.1],[.05,.26],[.025,.3],[.055,.42],[.02,.5],[-.01,.63],[-.05,.5],[-.085,.44],[-.055,.34],[-.08,.22]],
 [[-.03,.1],[.035,.1],[.06,.24],[.1,.3],[.055,.36],[.06,.48],[-.03,.68],[-.07,.55],[-.12,.52],[-.075,.42],[-.11,.32],[-.055,.22]]
]
const make={
 // The five crafts. Their edge, or whatever does the work, is towards -X as well.
 smith(s,k,g){
  const big=1+g*.035,y=.42
  s.bar([[0,-.15,0],[0,0,0],[0,.16,0],[0,.5,0]],[.026,.023,.021,.023],k.haft,{sides:8});for(const h of g>1?[-.09,-.03,.03,.09]:[-.05,.04])s.bar([[0,h-.02,0],[0,h+.02,0]],.029,k.wrap,{sides:8})
  s.block(-.02,y,0,.15*big,.105*big,.1*big,k.face,{metal:.85});s.block(-.115*big,y,0,.05,.13*big,.125*big,k.edge,{metal:.9,lit:k.lit*.5});s.bar([[.05,y,0],[.14*big,y,0]],[.05*big,g>4?.008:.03],k.iron,{sides:6,metal:.8})
  s.bar([[0,y+.05,0],[0,y+.09,0]],[.03,.018],k.iron,{metal:.8});s.bar([[0,-.17,0],[0,-.13,0]],[.02,.032],k.iron,{metal:.8})
  if(g>1)for(const z of [.053*big,-.053*big])s.gem(-.02,y,z,.022,.032,.012,k.gem,k.lit+.15)
  if(g>4)for(const z of [.04,-.04])s.bar([[.06,y+.04,z],[.1,y+.12,z*1.6]],[.018,.001],k.edge,{metal:.7,lit:k.lit*.6})
 },
 carve(s,k,g){
  // A plane: the grip stands on its back, the knob in front.
  const y=-.13
  s.block(-.13,y,0,.52,.07,.13,g?k.wrap:k.haft);s.block(-.13,y-.034,0,.525,.014,.134,k.edge,{metal:.9,lit:k.lit*.35});s.bar([[0,y+.02,0],[.012,0,0],[-.012,.1,0]],[.034,.024,.032],k.wrap,{sides:8})
  s.bar([[-.25,y+.03,0],[-.25,y+.1,0],[-.25,y+.14,0]],[.02,.022,.032],k.wrap,{sides:8});s.slab([[-.16,-.02],[-.1,-.02],[-.03,.15],[-.06,.16]],{y:y+.05,thick:.085,grind:.012,face:k.face,edge:k.edge,lit:k.lit})
  if(g>1)for(const z of [.067,-.067])s.gem(-.3,y,z,.03,.02,.01,k.gem,k.lit+.15)
  if(g>4)s.bar([[-.39,y,0],[-.45,y+.07,0]],[.03,.002],k.edge,{metal:.7,lit:k.lit*.6})
 },
 sew(s,k,g){
  s.bar([[0,-.05,0],[0,.02,0],[0,.12,0],[0,.2,0]],[.008,.0095,.008,.001],k.edge,{sides:6,metal:.9,lit:.25+k.lit*.6});s.bar([[-.012,-.04,0],[0,-.075,0],[.012,-.04,0]],.0045,k.edge,{sides:4,metal:.9,lit:.25+k.lit*.6})
  if(g>1)s.gem(0,-.085,0,.011,.016,.011,k.gem,k.lit+.3)
 },
 cook(s,k,g){
  s.bar([[0,-.56,0],[0,-.2,0],[0,.05,0],[0,.2,0]],[.016,.017,.019,.023],k.haft,{sides:8});for(const h of [-.05,.05])s.bar([[0,h-.02,0],[0,h+.02,0]],.026,k.wrap,{sides:8})
  s.slab([[-.07,-.6],[-.055,-.53],[0,-.5],[.055,-.53],[.07,-.6],[.05,-.68],[0,-.71],[-.05,-.68]],{thick:.034,grind:.014,face:k.face,edge:k.edge,lit:k.lit*.4})
  s.bar([[0,.18,0],[0,.24,0]],[.026,.014],k.iron,{metal:.8});if(g>1)s.gem(0,.27,0,.02,.032,.02,k.gem,k.lit+.15)
 },
 brew(s,k,g){
  s.lathe([[.001,-.13],[.045,-.125],[.066,-.085],[.066,-.05],[.03,.03],[.022,.07],[.022,.16],[.034,.18],[.03,.19],[.016,.17]],'#a9d8e8',{sides:12,lit:.16,metal:.3})
  s.lathe([[.001,-.122],[.05,-.115],[.07,-.08],[.066,-.046],[.001,-.045]],k.gem,{sides:12,lit:.9});s.bar([[0,.052,0],[0,.07,0]],.027,k.iron,{metal:.8})
  if(g>1)for(let i=0;i<3;i++)s.bar([[sin(i*2.1)*.07,-.1,cos(i*2.1)*.07],[sin(i*2.1)*.05,0,cos(i*2.1)*.05],[sin(i*2.1)*.026,.055,cos(i*2.1)*.026]],.007,k.edge,{sides:4,metal:.9,lit:k.lit*.4})
 },
 wood(s,k,g){
  haft(s,k,g)
  s.slab(g<4?round(axes[g],2):axes[g],{thick:.05+.004*g,grind:.028+.002*g,face:k.face,edge:k.edge,lit:k.lit,y:.64,from:.18,to:.82})
  s.bar([[0,.56,0],[0,.72,0]],.036,k.iron,{metal:.8})
  if(g===1||g===2)s.slab([[.02,.045],[.11,.035],[.12,0],[.11,-.035],[.02,-.045]],{thick:.06,grind:.01,face:k.iron,y:.64})
  if(g===3)s.slab([[.03,.05],[.2,0],[.03,-.05]],{thick:.05,face:k.face,edge:k.edge,lit:k.lit,y:.64})
  if(g===4)for(const a of [-.7,-.25,.2,.65])s.bar([[.02,.64,0],[.02+.17*cos(a),.64+.17*sin(a),0]],[.02,.001],k.edge,{metal:.9,lit:.25})
  if(g===5)for(const y of [-.05,.02,.09])s.bar([[.02,.64+y,0],[.15,.68+y*1.8,0]],[.018,.001],k.edge,{metal:.6,lit:k.lit*.6})
  if(g===6){s.slab([[.03,.09],[.17,.13],[.1,.03],[.2,-.03],[.09,-.05],[.03,-.09]],{thick:.06,face:k.face,edge:k.edge,lit:k.lit,y:.64});for(const q of [[[-.06,.02],[-.14,.07],[-.17,.03],[-.27,.08]],[[-.06,-.03],[-.13,-.07],[-.18,-.05],[-.24,-.14]]])for(const z of [.03,-.03])s.bar(q.map(a=>[a[0],a[1]+.64,z]),.008,k.gem,{sides:4,lit:1.3})}
  if(g===7){
   s.slab(flip([[-.02,.07],[-.1,.1],[-.24,.3],[-.2,.1],[-.13,0],[-.19,-.1],[-.02,-.07]]),{thick:.05,face:k.face,edge:k.edge,lit:k.lit*.8,y:.64})
   for(const z of [-1,1])s.bar([[0,.72,.02*z],[.03,.84,.06*z],[.1,.95,.08*z]],[.022,.016,.001],'#4a3038',{metal:.4})
   for(const q of [[-.3,.2],[-.34,.03],[-.27,-.12]])for(const z of [.028,-.028])s.bar([[-.05,.64,z],[q[0]*.9,.64+q[1]*.9,z*.5]],[.011,.004],k.edge,{sides:4,lit:.7})
  }
  if(g>2)for(const z of [.045,-.045])s.gem(0,.64,z,.028,.042,.02,k.gem,k.lit+.2)
 },
 mine(s,k,g){
  haft(s,k,g)
  const L=sweep(arms[g]),o={thick:.055,grind:.022,face:k.face,edge:k.edge,lit:k.lit,y:.68}
  s.slab(L,o).slab(flip(L),o);s.slab([[-.06,-.06],[-.07,.07],[.07,.07],[.06,-.06]],{thick:.09,grind:.012,face:k.iron,y:.69})
  if(g===3)s.gem(0,.84,0,.04,.1,.03,k.gem,.6)
  if(g===4)for(const a of [.5,1,1.57,2.14,2.64])s.bar([[.05*cos(a),.73+.04*sin(a),0],[.16*cos(a),.73+.17*sin(a),0]],[.018,.001],k.edge,{metal:.9,lit:.25})
  if(g===5)for(const h of [-1,1])for(const q of [[.14,.8],[.27,.82],[.38,.76]])s.bar([[q[0]*h,q[1]-.04,0],[(q[0]+.03)*h,q[1]+.07,0]],[.016,.001],k.edge,{metal:.6,lit:k.lit*.6})
  if(g===6)for(const h of [-1,1])for(const z of [.032,-.032])s.bar([[.06,.7],[.15,.75],[.2,.72],[.3,.72],[.42,.67]].map(a=>[a[0]*h,a[1],z]),[.009,.01,.009,.008,.004],k.gem,{sides:4,lit:1.3})
  if(g===7){for(const h of [-1,1]){for(const q of [[.12,.82,.1],[.24,.86,.12],[.36,.82,.1]])s.slab([[q[0]*h-.03,q[1]-.05],[(q[0]+.05)*h,q[1]+q[2]],[q[0]*h+.03,q[1]-.05]],{thick:.03,grind:.012,face:k.face,edge:k.edge,lit:k.lit*.7});for(const z of [-1,1])s.bar([[.04*h,.75,.03*z],[.05*h,.88,.06*z],[.02*h,.97,.07*z]],[.018,.013,.001],'#4a3038',{metal:.4})}}
  if(g>1)for(const z of [.055,-.055])s.gem(0,.69,z,.03,.04,.018,k.gem,k.lit+.2)
 },
 herb(s,k,g){
  s.bar([[0,-.13,0],[.008,-.05,0],[0,.05,0],[0,.12,0]],[.026,.021,.022,.02],k.haft,{sides:8})
  for(const y of [-.07,0,.07])s.bar([[0,y-.018,0],[0,y+.018,0]],.027,k.wrap,{sides:8})
  s.bar([[0,.105,0],[0,.14,0]],g>2?.036:.03,k.iron,{metal:.8})
  s.slab(sweep(hooks[g]),{thick:.026,grind:.016,face:k.face,edge:k.edge,lit:k.lit})
  if(g>1)s.gem(0,-.16,0,.022,.036,.022,k.gem,k.lit)
  if(g===4)for(const q of [[.05,.35,.12],[.03,.5,.1],[-.08,.6,.3]])s.bar([[q[0],q[1],0],[q[0]+.09,q[1]+q[2]*.5,0]],[.014,.001],k.edge,{metal:.9,lit:.25})
  if(g===5)for(const q of [[.07,.3],[.06,.46],[-.03,.58]])s.bar([[q[0],q[1],0],[q[0]+.08,q[1]+.05,0]],[.014,.001],k.edge,{lit:k.lit*.6})
  if(g===6)for(const z of [.016,-.016])s.bar([[.03,.18],[.06,.28],[.03,.4],[-.02,.53],[-.16,.61],[-.33,.54]].map(a=>[a[0],a[1],z]),.006,k.gem,{sides:4,lit:1.3})
  if(g===7)for(const q of [[.1,.26,.1],[.1,.44,.13],[.03,.6,.15],[-.12,.69,.12]])s.slab([[q[0]-.04,q[1]-.04],[q[0]+.07,q[1]+q[2]],[q[0]+.01,q[1]-.05]],{thick:.02,grind:.01,face:k.face,edge:k.edge,lit:k.lit*.7})
 },
 fish(s,k,g){
  const thick=1+.09*g
  s.bar([[0,-.24,0],[0,.1,0],[0,.38,0]],[.024,.02,.017],k.haft,{sides:8})
  for(const y of [-.16,-.06,.04])s.bar([[0,y-.035,0],[0,y+.035,0]],.027,k.wrap,{sides:8})
  s.bar([[0,.36,0],[0,.8,0],[0,1.3,.005],[0,1.92,.02]],[.0165*thick,.0135*thick,.0095*thick,.005],g<2?k.haft:k.face,{metal:g<2?.05:.6})
  for(const y of [.38,.78,1.16,1.5,1.9]){s.bar([[0,y-.014,0],[0,y+.014,0]],.021-.007*y/1.9+.001*g,k.edge,{metal:.9,lit:k.lit*.6});s.bar([[0,y,.015],[0,y+.018,.045],[0,y-.018,.045],[0,y,.015]],.005,k.edge,{sides:4,metal:.9})}
  // The reel grows from a plain drum to a spoked wheel.
  const R=.045+.007*g;s.bar([[-.02,.16,.05],[.02,.16,.05]],R,k.iron,{sides:12,metal:.8});for(const x of [-.03,.03])s.bar([[x-.006,.16,.05],[x+.006,.16,.05]],R*1.22,k.face,{sides:12,metal:.85});s.bar([[.035,.16,.05],[.07,.16,.05]],.008,k.edge,{metal:.9});s.bar([[.07,.16,.05],[.07,.16+R,.05]],.01,k.edge,{metal:.9})
  if(g>1)s.gem(0,-.28,0,.026,.045,.026,k.gem,k.lit)
  if(g>2)s.gem(-.045,.16,.05,.012,.03,.03,k.gem,k.lit+.2)
  if(g===4)for(const a of [.4,1.2,2,2.8,3.6,4.4,5.2,6])s.bar([[0,.16+R*cos(a),.05+R*sin(a)],[0,.16+(R+.06)*cos(a),.05+(R+.06)*sin(a)]],[.012,.001],k.edge,{metal:.9,lit:.25})
  if(g===5)for(const y of [.5,.66,.9,1.04,1.3])s.bar([[0,y,0],[y*50%2>1?.06:-.06,y+.05,0]],[.011,.001],k.edge,{lit:k.lit*.6})
  if(g===6)for(let i=0;i<5;i++)s.bar([[.014,.44+i*.15,0],[-.014,.52+i*.15,.012]],.008,k.gem,{sides:4,lit:1.3})
  if(g===7){for(let i=0;i<8;i++)s.slab([[.01,.44+i*.115],[.085-.007*i,.53+i*.115],[.01,.53+i*.115]],{thick:.018,grind:.008,face:k.face,edge:k.edge,lit:k.lit*.8});for(const h of [-1,1])s.bar([[.02*h,-.2,0],[.06*h,-.3,0],[.03*h,-.38,0]],[.016,.012,.001],'#4a3038',{metal:.4})}
 },
 hunt(s,k,g){
  s.bar([[0,-.14,0],[.01,-.05,0],[0,.03,0],[0,.09,0]],[.025,.021,.023,.02],k.haft,{sides:8})
  for(const y of [-.08,-.02,.04])s.bar([[0,y-.016,0],[0,y+.016,0]],.027,k.wrap,{sides:8})
  s.slab(g<2?[[-.05,.08],[.05,.08],[.05,.105],[-.05,.105]]:g<5?[[-.09,.11],[-.06,.075],[.06,.075],[.09,.11],[.05,.11],[-.05,.11]]:[[-.12,.15],[-.07,.07],[.07,.07],[.12,.15],[.05,.11],[-.05,.11]],{thick:.05,grind:.01,face:k.iron,edge:k.iron})
  s.slab(knives[g],{thick:.028,grind:.017,face:k.face,edge:k.edge,lit:k.lit,from:.15,to:1})
  s.bar([[0,-.17,0],[0,-.13,0]],[.02,.032],k.iron,{metal:.8});if(g>1)s.gem(0,-.19,0,.022,.036,.022,k.gem,k.lit)
  if(g>2)for(const z of [.03,-.03])s.gem(0,.09,z,.02,.028,.014,k.gem,k.lit+.2)
  if(g===6)for(const z of [.017,-.017])s.bar([[0,.14],[.015,.24],[-.02,.33],[.01,.44],[-.01,.55]].map(a=>[a[0],a[1],z]),.006,k.gem,{sides:4,lit:1.3})
 }
}
export const shaped=Object.keys(make)
const shapes=new Map();let coat
// Anything else made with the same hands: `draw` gets the builder. Shares the look of the tools.
export function crafted(draw){const s=work();draw(s);const own=toolModel('sew').material,m=new T.Mesh(s.done(),own);m.castShadow=m.receiveShadow=true;return m}
// Puts a tool in the working hand, for as long as hands.js says where it goes (`held`), and hides what is usually
// carried. A bow on the back stays there. Call it after the hero is posed; `putBack` ends it.
export function takeUp(model,tool){
 const f=model.userData.rig,l=f.limbs[0];(l.held?l.elbow:l.weapon.parent).add(tool)
 return {tool,model,away:f.limbs.filter(q=>q.weapon).map(q=>[q.weapon,q.weapon.scale.clone()])}
}
export function settleTool({tool,model,away}){
 const f=model.userData.rig,at=f.limbs[0].held||f.limbs[0].weapon;tool.position.copy(at.position);tool.quaternion.copy(at.quaternion);tool.scale.setScalar(.92)
 if(!(f.slung>=1))for(const q of away)q[0].scale.setScalar(1e-4)
}
export function putBack({tool,away}){
 tool.parent?.remove(tool);tool.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})
 for(const q of away)q[0].scale.copy(q[1])
}
// How far the edge reaches from the haft, and how high up it is.
const edges=new Map()
export function edgeOf(skill,g=0){
 const key=skill+g;if(edges.has(key))return edges.get(key)
 const best=[0,0];toolModel(skill,g).traverse(o=>{const p=o.geometry?.attributes.position;if(p)for(let i=0;i<p.count;i++)if(-p.getX(i)>best[0]){best[0]=-p.getX(i);best[1]=p.getY(i)}})
 edges.set(key,best);return best
}
// One shape for each tool is kept, and every hero shares it.
export function toolModel(skill,g=0){
 g=max(0,min(7,g));const key=skill+g
 if(!shapes.has(key)){const s=work();make[skill](s,kit[g],g);const q=s.done();q.dispose=()=>{};q.userData.shared=true;shapes.set(key,q)}
 if(!coat){
  coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:1,side:T.DoubleSide});coat.userData.shared=true;coat.dispose=()=>{}
  coat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec2 make;varying vec2 vMake;varying vec3 vSpot;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMake=make;vSpot=position;')
   s.fragmentShader='varying vec2 vMake;varying vec3 vSpot;\nfloat grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=vec4(0.,57.,113.,170.);h=fract(sin(vec4(dot(i,vec3(1.,57.,113.)))+h)*43758.5);vec4 k=fract(sin(vec4(dot(i,vec3(1.,57.,113.))+1.)+vec4(0.,57.,113.,170.))*43758.5);vec4 m=mix(h,k,f.x);return mix(mix(m.x,m.y,f.y),mix(m.z,m.w,f.y),f.z);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float worn_=grain(vSpot*38.)*.6+grain(vSpot*vec3(150.,24.,90.))*.4;diffuseColor.rgb*=mix(1.,.62+.72*worn_,1.-.7*min(1.,vMake.x));').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMake.y*.7*(1.-.8*min(1.,vMake.x));').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.85,.26+.3*worn_,vMake.y);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*(vMake.x*.95+.08);')
  }
  coat.customProgramCacheKey=()=>'tools'
 }
 const m=new T.Mesh(shapes.get(key),coat);m.castShadow=true;return m
}

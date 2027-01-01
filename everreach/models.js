// Everreach characters. Each joint carries an indexed mesh with shaped profiles,
// warm edge catches, cooler occlusion and continuous curved normals.
// All profiles are points along Y, with radius X, radius Z and optional offsets.
import {tints} from './tints.js';
import {troves} from './troves.js';
import {levels} from './lore.js'
import {armed,forge} from './arms.js';
import * as T from './three.js';
import {faceOf} from './expression.js';
import {figureMaterial,settle,struck,dye,shade,METAL,SATIN,GLOW,CLOTH,HIDE,FUR,ink,belt,bone,bronze,gold} from './finish.js';
import {briarwolf,cairnmaw,growth} from './creatures.js';
import {dress,trades} from './villagers.js';
import {keeperKinds} from './keepers.js';
import {crownOf,mantleOf,backOf,sway} from './armoury.js';

const tones = [
  ['#bb7451','#46202b','#36b3ce'],['#e6a87e','#e8a342','#20cfbb'],
  ['#795586','#c8c8f5','#ff6fd8'],['#c57643','#8b2c26','#ffcc50'],
  ['#6a9d4e','#361b2d','#ffac21'],['#91afaa','#35394e','#5cfff1'],
  ['#a54636','#4e2e45','#ffdf4a'],['#bd5367','#382846','#fff367'],
  ['#53a5d4','#32316c','#85ffff']
];
// Enamel, textile, trim and luminous inset.
const orders=[
  // Main, cloth, trim and glow for Wayfarer to Firstlight. The names and ideas are in tier-sets.md.
  null,['#7a5238','#2f5d7a','#d0a964','#7fe3ff'],['#a4552f','#4a2438','#6fb09a','#b8ff4a'],
  ['#3f5f9c','#2a3c6e','#dfe9f5','#7fe0ff'],['#44378c','#231a52','#c7b8ff','#ff7be5'],
  ['#d98925','#ae213b','#ffe380','#ff9b18'],['#5e452a','#7a2d52','#8fb066','#ffd35a'],
  ['#3d3547','#641e33','#de6935','#ff4c0c'],['#fff1d7','#277dc8','#ffbb37','#6deaff']
];
const classes=[
 ['#587193','#a93435','#e5a04f','#ff633d'],['#f2b948','#36478b','#ffeaa1','#fff467'],
 ['#517747','#633d2b','#d6af67','#c2ff6d'],['#40384f','#682544','#b3a5dd','#f455ae'],
 ['#4365b6','#2f296c','#eeb657','#40e5ff'],['#6b428c','#341e49','#c896de','#80ff70'],
 ['#ffefcc','#4691c3','#e2a439','#82faff'],['#698348','#277462','#bf8144','#6bff8c'],
 ['#317595','#543952','#ffc479','#5cf3ff']
];
const mat=figureMaterial();
mat.userData.shared=true;
// The open fabric and wing surfaces need two sides. Reuse the exact same
// geometry for the underside so we only upload one set of vertices.
const fabricMat=mat.clone();
fabricMat.side=T.DoubleSide;fabricMat.onBeforeCompile=mat.onBeforeCompile;fabricMat.customProgramCacheKey=mat.customProgramCacheKey;
fabricMat.userData={shared:true,jolt:mat.userData.jolt};
let haloTexture;
const haloByRank=new Map();
// A radial light knot follows the inset in a rare weapon. This is a small
// additive sprite, avoiding a full-screen bloom pass on mobile GPUs.
function lightKnot(parent,rank,x,y,z){
  if(!haloTexture){
    const data=new Uint8Array(32*32*4);
    for(let i=0;i<1024;i++){
      const r=Math.hypot((i%32)-15.5,Math.floor(i/32)-15.5)/15.5;
      data.set([255,255,255,Math.round(237*Math.pow(Math.max(0,1-r),2.65))],i*4);
    }
    haloTexture=new T.DataTexture(data,32,32,T.RGBAFormat);
    haloTexture.minFilter=T.LinearFilter;haloTexture.magFilter=T.LinearFilter;
    haloTexture.needsUpdate=true;
  }
  if(!haloByRank.has(rank))haloByRank.set(rank,new T.SpriteMaterial({
    color:glowDye[rank],map:haloTexture,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,opacity:.87
  }));
  haloByRank.get(rank).userData.shared=true;
  const halo=new T.Sprite(haloByRank.get(rank));
  halo.position.set(x,y,z);halo.scale.setScalar(.29+rank*.093);parent.add(halo);
  return halo;
}
const PI=Math.PI, tau=2*PI, signs=[-1,1];
// Cloth of the eight regions, from Sunvale to Dawnspire.
const road=['#3f7d3a','#b8541f','#3d86c9','#6b3cb4','#cf9a26','#1c7468','#9fb3c4','#efe5cf'];
const glowDye=['#f5c579','#8fff74','#50baff','#e282ff','#ffba19'];
function part(parent,name,x=0,y=0,z=0){
  const node=new T.Group();node.position.set(x,y,z);node.name=name;parent.add(node);
  const detail=node.userData.detail=parent.userData.detail||0;
  const xyz=[],colors=[],normals=[],indices=[],finishes=[];
  const unit=v=>{let len=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/len,v[1]/len,v[2]/len]};
  const cross=(a,b)=>unit([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
  function vert(point,normal,c,f=1){
    const nx=normal[0],ny=normal[1],nz=normal[2];
    // Directional paint is attached to the silhouette and therefore stable in motion.
    const wash=f*(.88+.21*ny+.06*Math.sin(point[0]*23+point[1]*7+point[2]*10));
    colors.push(c.r*wash*(1+ny*.113),c.g*wash*(1+ny*.04),c.b*wash*(1-ny*.145)+.003);
    const id=xyz.length/3,k=c.finish;
    if(k)finishes.push(k[0]*255,k[1]*255,k[2]*255,255);else finishes.push(0,0,0,255);
    xyz.push(...point);normals.push(nx,ny,nz);
    return id;
  }
  function tri(a,b,c,co){
    const u=cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]);
    const fill=shade(co);indices.push(vert(a,u,fill),vert(b,u,fill),vert(c,u,fill));
  }
  // Ring normals are averaged along the profile except across sharp bevels.
  // Flat blades and crystal facets retain hard edges.
  function solid(profiles,color,n=8,transform=null,phase=.5){
    const rings=[],smooth=n>=6;
    const count=profiles.length;
    for(let j=0;j<count;j++){
      // Read by position. Safari on an iPhone once refused to unpack a good row here in the middle of play.
      const row=profiles[j],h=row[0],w=row[1],d=row[2]??w,dx=row[3]??0,dz=row[4]??0,ring=[];
      for(let i=0;i<n;i++){
        const theta=(i+phase)*tau/n;
        let p=[dx+w*Math.sin(theta),h,dz+d*Math.cos(theta)];
        if(transform)p=transform(...p);
        ring.push(p);
      }
      rings.push(ring);
    }
    let prev=null,following=null;
    const band=j=>{
      if(j>=count-1)return null;
      const ring=rings[profiles[j][1]?j:j+1],list=[];
      for(let i=0;i<n;i++){
        const a=ring[(i+n-1)%n],b=ring[(i+1)%n],c=rings[j][i],d=rings[j+1][i];
        list.push(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[d[0]-c[0],d[1]-c[1],d[2]-c[2]]));
      }
      return list;
    };
    const join=(a,b)=>b&&a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.56
      ?unit([a[0]+b[0],a[1]+b[1],a[2]+b[2]]):a;
    for(let j=1;j<count;j++){
      const before=rings[j-1],ring=rings[j],col=shade(Array.isArray(color)?color[Math.min(j-1,color.length-1)]:color);
      if(!smooth){
        for(let i=0;i<n;i++){
          const k=(i+1)%n;
          if(profiles[j-1][1])tri(before[i],before[k],ring[k],col);
          if(profiles[j][1])tri(before[i],ring[k],ring[i],col);
        }
      }else{
        const here=following||band(0);following=band(j);
        const off=xyz.length/3;
        const a=profiles[j-1][1],b=profiles[j][1];
        for(let i=0;i<n;i++){
          const k=(i+1)%n,u=off+i*2,v=off+k*2;
          const f0=join(here[i],prev?.[i]),f1=join(here[i],following?.[i]);
          vert(before[i],f0,col,detail? .94:1);vert(ring[i],f1,col,detail?1.04:1);
          if(a)indices.push(u,v,v+1);
          if(b)indices.push(u,v+1,u+1);
        }
        prev=here;
      }
    }
  }
  // A swept profile follows an arbitrary spatial centreline. Reproject the
  // previous section's width vector into each new plane to prevent twists.
  function sweep(path,col,n=6){
    const rings=[];let side;
    const make=j=>new T.Vector3(...path[j].slice(0,3));
    for(let j=0;j<path.length;j++){
      const axis=make(Math.min(path.length-1,j+1)).sub(make(Math.max(0,j-1))).normalize();
      if(!side)side=Math.hypot(axis.x,axis.y)>.05?new T.Vector3(axis.y,-axis.x,0).normalize():new T.Vector3(1,0,0);
      side.addScaledVector(axis,-side.dot(axis)).normalize();
      const dz=new T.Vector3().crossVectors(side,axis);
      rings.push([side.clone(),dz]);
    }
    solid(path.map((q,j)=>[j,q[3],q[4]??q[3]]),col,n,(a,j,b)=>{
      const at=path[j],x=at[0],y=at[1],z=at[2],s=rings[j][0],t=rings[j][1];
      return [x+s.x*a+t.x*b,y+s.y*a+t.y*b,z+s.z*a+t.z*b];
    },0);
  }
  function loft(x,y,z,profiles,color,n=8,phase=.5){
    solid(profiles,color,n,(a,b,c)=>[a+x,b+y,c+z],phase);
  }
  function oval(x,y,z,w,h,d,col,n=8){
    if(detail&&(w+h+d)>.29){
      const cuts=detail===2?8:5;
      const sections=[];
      for(let j=0;j<=cuts;j++){
        const theta=j*PI/cuts,r=(j===0||j===cuts)?0:Math.sin(theta);
        sections.push([-h*Math.cos(theta),w*r,d*r]);
      }
      loft(x,y,z,sections,col,detail===2?Math.max(n,12):Math.max(n,8));
      return;
    }
    loft(x,y,z,[[-h,0,0],[-h*.46,w*.91,d*.91],[h*.3,w,d],[h*.78,w*.72,d*.72],[h,0,0]],col,n);
  }
  function spike(x,y,z,X,Y,Z,w,col,d=w,n=5){
    beam(x,y,z,X,Y,Z,w,0,col,d,n);
  }
  // Build a taper between arbitrary points. Width is in the XY plane.
  function beam(x,y,z,X,Y,Z,w,u,col,d=w,n=6){
    const axis=new T.Vector3(X-x,Y-y,Z-z),len=axis.length();
    axis.normalize();
    const ax=Math.hypot(axis.x,axis.y)>.001?new T.Vector3(axis.y,-axis.x,0).normalize():new T.Vector3(1,0,0);
    const az=new T.Vector3().crossVectors(ax,axis);
    const path=[[0,0,0],[0,w,d],[len,u,d*u/w]];
    if(u)path.push([len,0,0]);
    solid(path,col,n,(a,b,c)=>[x+ax.x*a+axis.x*b+az.x*c,y+ax.y*a+axis.y*b+az.y*c,z+ax.z*a+axis.z*b+az.z*c],0);
  }
  function gem(x,y,z,w,h,col,d=w*.72){
    loft(x,y,z,[[-h,0,0],[0,w,d],[h,0,0]],col,5,0);
  }
  // Parametric patches let the painted anatomy share one continuous surface.
  // Neighbouring rows supply normals, even across a seam on a closed profile.
  function patch(cols,rows,point,paint,wrap=false){
    const stride=cols+1,grid=[],start=xyz.length/3;
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++)grid.push(point(x/cols,y/rows));
    const delta=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]];
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
      const id=y*stride+x,p=grid[id];
      const a=grid[id-(x?1:wrap?1-cols:0)],b=grid[id+(x<cols?1:wrap?1-cols:0)];
      const c=grid[id-(y?stride:0)],d=grid[id+(y<rows?stride:0)];
      const normal=cross(delta(b,a),delta(d,c));
      const color=typeof paint==='function'?paint(x/cols,y/rows,p):paint;
      vert(p,normal,shade(color));
      if(y<rows&&x<cols){
        const k=id+start;
        indices.push(k,k+1,k+stride+1,k,k+stride+1,k+stride);
      }
    }
  }
  function clothPanel(point,u,v,fill){
    const du=.001,dv=.001;
    for(let j=1;j<v.length;j++)for(let i=1;i<u.length;i++){
      const col=shade(fill(i,j));
      const corner=(x,y)=>{
        const a=point(x,y),b=point(x+du,y),c=point(x,y+dv);
        const normal=cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]);
        const light=1+.135*Math.cos(x*11+y*2)-.24*y+.16*Math.sin(y*4.5);
        return vert(a,normal,col,light);
      };
      const a=corner(u[i-1],v[j-1]),b=corner(u[i],v[j-1]),c=corner(u[i],v[j]),d=corner(u[i-1],v[j]);
      indices.push(a,b,c,a,c,d);
    }
  }
  // An enchantment is a hue number carried in the last finish channel.
  let magic=0;
  function enchant(k){magic=k}
  function finish(){
    if(!xyz.length)return;
    if(magic)for(let i=3;i<finishes.length;i+=4)finishes[i]=255-20*magic;
    // Taper armour toward the waist and ankle without stretching weapon grips.
    if(name==='torso'||name==='shin'||name==='boot'||name==='leg'){
      const heavy=[0,1,8].includes(parent.userData.cls);
      for(let i=0;i<xyz.length;i+=3){
        const y=xyz[i+1];
        const waist=1-(heavy? .139:.231)*Math.exp(-((y-.153)**2)/.072);
        const taper=name==='torso'?waist:name==='boot'? .837:name==='shin'? .761+.187*Math.min(1,Math.abs(y+.313)*4.4):.936;
        xyz[i]*=taper;
        if(name!=='torso')xyz[i+2]*=.942;
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setAttribute('finish',new T.Uint8BufferAttribute(finishes,4,true));
    g.setIndex(indices);
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    const mesh=new T.Mesh(g,name==='wing'||name==='cape'?fabricMat:mat);mesh.castShadow=true;mesh.receiveShadow=true;node.add(mesh);
    // None of the arrays or primitive builders are kept by the finished node.
  }
  // Name the vertices a builder adds, so that a face can move them later.
  const marks=[];
  function mark(kind,side,build){const from=xyz.length/3;build();marks.push([kind,side,from,xyz.length/3])}
  return {node,solid,loft,oval,beam,spike,gem,finish,tri,sweep,clothPanel,patch,mark,marks,enchant};
}
// Plate for the front line, hide for scouts, woven cloth for casters.
const cut=[METAL,METAL,HIDE,HIDE,CLOTH,CLOTH,CLOTH,HIDE,[.5,0,.1]];
function style(cls,item){
  const [base,fabric,edging,light]=classes[cls],t=item?.tier||0,r=item?.rarity||0;
  const body=cut[cls],own=troves[item?.suit]?.colours||t&&orders[t];
  if(own){
    const [m,c,e,g]=own;
    return [dye(m,body),dye(item.dye!=null?tints[item.dye].hex:c,CLOTH),dye(e,METAL),dye(g,GLOW),t,r,false];
  }
  const rank=Math.min(1,(item?.level||0)/62),plain=r===0;
  // Common kit is iron, hide and undyed wool. Colour and gilding are earned.
  const main=shade(base).lerp(shade(['#6c6258','#367c69','#3974cf','#ad42c9','#ffb94a'][r]),plain?.56-rank*.3:.16+rank*.23);
  const weave=shade(fabric).lerp(shade(plain?'#75604c':glowDye[r]),plain?.38-rank*.2:.12);
  const trim=plain?shade('#83796d').lerp(shade(edging),rank*.4):r===1?shade('#b58a5c'):shade(r>=3?gold:'#cce6f8');
  if(r>0&&r<4){
    // Better kit wears the colours of the region it comes from, so the look changes along the road.
    const from=shade(road[Math.max(0,levels.findLastIndex(l=>l<=Math.min(60,item?.level||1)))]);
    main.lerp(from,.78);weave.lerp(from,.88);
  }
  if(item?.dye!=null){main.set(tints[item.dye].hex);weave.copy(main)}
  main.finish=body;weave.finish=CLOTH;trim.finish=plain?SATIN:METAL;
  const inset=plain?shade(trim,.62):dye(glowDye[r],GLOW);
  if(plain)inset.finish=SATIN;
  return [main,weave,trim,inset,0,r,plain];
}
// The same colours for the painted item pictures: body, cloth, trim and glow.
export const finery=(cls,item)=>style(cls,item).slice(0,4).map(c=>'#'+c.getHexString());
// People written as women or children go without the beard their kin wear.
const beardless=new Set('Sera,Miriel,Noor,Ysolde,Morven,Dessa,Edda,Maren,Nyra,Cedra,Talvi,Kora,Ysra,Eira,Odile,Pip,Snorri,Tam'.split(','));
let shaven=false;
const shave=(on,fn)=>{const was=shaven;shaven=on;try{return fn()}finally{shaven=was}};
function sculptFace(p,race,cls,simple){
  const [skin,hair,eye]=tones[race],{oval,patch,sweep,spike,gem,loft,mark}=p;
  const graceful=[1,2,7,8].includes(race),pointed=graceful||race===4;
  const broad=[3,4,6].includes(race),glowing=[2,5,6,7,8].includes(race);
  const tint=shade(skin),shadow=shade(skin,.57),blush=shade(skin).lerp(shade('#a83035'),.166);
  const jaw=graceful? .813:broad?1.092:1;
  // Brow shelf, temple, cheekbones, jaw angle and projecting chin.
  const skull=[
    [-.218,.013,.025,.132],[-.204,.078*jaw,.092,.099],[-.182,.121*jaw,.134,.065],
    [-.141,.167*jaw,.166,.033],[-.101,.177*jaw,.186,.021],[-.074,.187*jaw,.19,.015],
    [-.041,.187*jaw+.008,.198,.007],[-.011,.211,.212,-.003],[.021,.211,.213,-.007],
    [.048,.214,.222,-.009],[.079,.216,.227,-.011],[.12,.221,.224,-.012],
    [.163,.214,.217,-.016],[.215,.195,.195,-.019],[.256,.138,.148,-.031],
    [.284,.071,.074,-.04],[.291,.007,.009,-.053]
  ];
  const bump=(t,r)=>Math.exp(-t*t/(r*r));
  const relief=(u,y)=>{
    const x=Math.abs(u);
    return .022*bump(x-.114,.056)*bump(y+.024,.03)
      +.014*bump(x-.099,.093)*bump(y-.071,.027)
      -.014*bump(x-.097,.057)*bump(y-.019,.027)
      +.011*bump(x,.062)*bump(y+.164,.039)
      +.014*bump(x,.103)*bump(y+.093,.029)
      +.018*bump(x,.035)*bump(y-.025,.071);
  };
  function land(x,y,above=0){
    let k=1;
    while(k<skull.length-1&&skull[k][0]<y)k++;
    const [h,w,d,off]=skull[k-1],next=skull[k],v=(y-h)/(next[0]-h);
    const radius=w+v*(next[1]-w),front=d+v*(next[2]-d);
    return [x,y,off+v*(next[3]-off)+front*Math.sqrt(Math.max(0,1-(x/radius)**2))+relief(x,y)+above];
  }
  if(simple){
    loft(0,0,0,skull.filter((a,i)=>i%3===0||i===16).map(q=>[q[0],q[1],q[2],0,q[3]]),skin,8);
    spike(0,.055,.196,0,-.044,.26,.035,skin);
    gem(0,-.093,.213,.063,.008,shade(skin,.211),.008);
  }else{
    patch(30,16,(u,v)=>{
      const [y,w,d,o]=skull[Math.round(16*v)],a=tau*u-PI,x=w*Math.sin(a);
      return [x,y,o+d*Math.cos(a)+(Math.cos(a)>0?relief(x,y):0)];
    },(u,v,[x,y])=>{
      const q=Math.abs(x),socket=bump(q-.094,.075)*bump(y-.023,.039);
      const cheeks=bump(q-.119,.079)*bump(y+.032,.051);
      const f=.9+.081*Math.cos((u-.5)*tau)+.19*cheeks-.446*socket-.29*bump(y-.149,.052);
      const value=shade(tint,f).lerp(blush,.47*cheeks);
      if(race===0&&!shaven&&y<-.045)value.lerp(shade(hair,.73),Math.min(.88,Math.max(0,(-y-.092+Math.max(0,q-.09)*.614)*10)));
      if(race===5)value.lerp(shade('#402a4b'),socket*.71+.29*cheeks);
      return value;
    },true);
  }
  for(const side of signs){
    // Fine dark lash, inset sclera and iris sit just above the eye socket.
    const s=side;
    if(pointed){
      const tip=race===4? .347:.483,high=race===4? .135:.228;
      sweep([[.17*s,-.011,-.023,.057,.049],[.235*s,.018,-.024,.072,.041],[.308*s,.085,-.065,.043,.03],[tip*s,high,-.156,0]],skin,simple?5:8);
      if(!simple){
        sweep([[.204*s,-.007,.02,.023,.014],[.243*s,.032,.013,.036,.014],[.307*s,.088,-.033,.015,.012],[tip*.939*s,high*.926,-.129,0]],shade(skin,.43));
        sweep([[.211*s,.05,.031,.011],[.269*s,.094,-.006,.012],[tip*s,high,-.156,0]],shade(skin,1.27));
        gem(.239*s,-.048,.008,.023,.041,gold);
        gem(.236*s,-.091,.014,.015,.037,eye);
      }
    }else if(race!==6){
      oval(.207*s,-.003,-.026,.038,.066,.055,skin,6);
      if(!simple)oval(.219*s,.006,.014,.022,.046,.012,shadow,6);
    }
    const eyeY=.019,tilt=graceful? .017:.009;
    if(simple){
      gem(s*.089,.021,.201,.048,.026,ink);
      gem(s*.089,.021,.219,.042,.019,glowing?shade(eye,1.8):bone);
      gem(s*.087,.022,.238,.014,.017,glowing?eye:shade(eye,.321));
      spike(s*.041,.051,.211,s*.175,.072,.148,.017,shade(hair,.5));continue;
    }
    const eyelid=(u,v,layer)=>{
      const t=s>0?u:1-u,bulge=Math.sin(t*PI);
      const x=s*(.039+.107*t),center=eyeY+(t-.5)*tilt;
      const h=(.013+.005*t)*bulge;
      const y=center+(2*v-1)*(.001+h+(layer? .005:0))+.004*bulge+(layer? .002:0);
      return land(x,y,.008+.013*bulge*(1-.73*(v*2-1)**2)+(layer?0:.005));
    };
    mark('eye',s,()=>{patch(8,3,(u,v)=>eyelid(u,v,1),shade(ink,.46));
    patch(8,4,(u,v)=>eyelid(u,v,0),(u,v)=>shade(glowing?eye:'#f3e4d7',(glowing?2.1:1)*(.94-.44*v+.27*Math.sin(PI*u))))});
    const eyeX=.088*s;
    function disc(radius,z,tint){
      patch(10,1,(u,v)=>{
        const a=u*tau,r=radius*(.014+.986*v);
        return land(eyeX+r*Math.sin(a),eyeY+.002+r*Math.cos(a),z-.009*v);
      },tint,true);
    }
    mark('iris',s,()=>{
    if(!glowing){
      disc(.018,.038,shade(ink,.47));disc(.015,.041,shade(eye,.482));disc(.01,.045,ink);
    }else disc(.017,.037,shade(eye,2.492));
    gem(...land(eyeX-.006,.028,.046),.005,.006,'#fffdf0',.003)});
    const brow=shade(hair,race===1? .217:race===2? .14:.355);
    const stroke=(path,col,thick=0)=>sweep(path.map(([x,y,r])=>[...land(s*x,y,.009+thick),r,r*.67]),col,6);
    mark('brow',s,()=>{stroke([[.016,.057,.002],[.049,.063,.016],[.091,.078,.018],[.14,.079,.013],[.181,.066,0]],brow);
    stroke([[.025,.072,0],[.081,.09,.004],[.134,.09,.003],[.179,.069,0]],shade(hair,.739))});
    stroke([[.054,-.003,0],[.096,-.009,.003],[.139,-.002,0]],shade(skin,.6));
    if(graceful)stroke([[.098,.037,0],[.128,.039,.004],[.169,.057,0]],ink,.006);
    if([2,8].includes(race)){
      stroke([[.101,-.018,0],[.132,-.032,.008],[.168,-.009,0]],shade(eye,.634));
      stroke([[.132,-.033,.006],[.137,-.048,.004],[.123,-.077,0]],shade(eye,.691));
    }
    if([4,6].includes(race)){
      sweep([[.091*s,-.125,.181,.027],[.113*s,-.079,.214,.026],[.129*s,-.018,.252,0]],bone);
    }
    if(race===5)for(let j=0;j<3;j++)spike(.022*s*j,-.085,.216,.022*s*j,-.109,.216,.012,bone);
  }
  if(simple)return;
  if(race===6){
    sweep([[0,-.028,.149,.134,.089],[0,-.063,.264,.129,.078],[0,-.054,.328,.091,.065],[0,-.052,.362,0]],skin,10);
    for(const s of signs)oval(s*.051,-.014,.331,.019,.016,.012,ink,6);
    return;
  }
  // Nose bridge merges into the brow. The underside falls into warm shadow.
  const nose=broad?1.27:graceful? .784:1;
  patch(8,7,(u,v)=>{
    const [y,w,h]=[[-.058,.031,0],[-.051,.044,.018],[-.042,.047,.049],[-.033,.042,.058],[-.013,.032,.051],[.017,.027,.026],[.054,.032,.01],[.079,.053,0]][Math.round(7*v)];
    return land((u*2-1)*w*nose,y,.003+h*Math.sin(PI*u)**1.7);
  },(u,v)=>shade(skin,.56+.52*v+.242*Math.sin(u*PI)));
  for(const s of signs){
    oval(...land(.028*nose*s,-.043,.01),.016*nose,.011,.013,skin,7);
    oval(...land(.025*nose*s,-.048,.022),.009,.004,.004,shade(skin,.195),5);
  }
  const lips=graceful?shade(skin).lerp(shade('#a72e51'),.616):blush;
  const cupid=t=>-.096+(graceful? .004:-.004)*t*t+.003*bump(Math.abs(t)-.21,.206);
  const lip=(up,down,z,col)=>patch(10,2,(u,v)=>{
    const t=u*2-1,h=.046+Math.cos(t*PI*.5);
    return land(.077*t,cupid(t)+h*(down+(up-down)*v),z+.007*h*Math.sin(PI*v));
  },col);
  mark('lips',0,()=>{lip(.008,-.014,.006,lips);
  lip(.0025,-.003,.014,shade(lips,.196));
  if(graceful)lip(-.006,-.011,.012,shade(lips,1.45))});
}
// A smooth bundle of locks or a thick tuft of fur. The profile is flatter
// toward the tip, with broad painted streaks following its local tangent.
function lock(p,path,tint,sides=6){
  const frames=[];
  let lateral;
  const point=j=>new T.Vector3(...path[Math.min(path.length-1,Math.max(0,j))].slice(0,3));
  for(let i=0;i<path.length;i++){
    const center=point(i),tangent=point(i+1).sub(point(i-1)).normalize();
    if(!lateral)lateral=Math.abs(tangent.z)>.83?new T.Vector3(1,0,0):new T.Vector3(tangent.y,-tangent.x,0).normalize();
    lateral.addScaledVector(tangent,-lateral.dot(tangent)).normalize();
    const depth=new T.Vector3().crossVectors(lateral,tangent);
    frames.push([center,lateral.clone().multiplyScalar(path[i][3]||.0004),depth.multiplyScalar(path[i][4]||path[i][3]*.787||.0003)]);
  }
  const n=path.length-1;
  if(p.node.userData.detail<2)sides=Math.min(sides,4);
  p.patch(sides,n,(u,v)=>{
    const [o,x,z]=frames[Math.round(v*n)],a=tau*u;
    return o.clone().addScaledVector(x,Math.sin(a)).addScaledVector(z,Math.cos(a)).toArray();
  },(u,v)=>shade(tint,(.769+.263*Math.cos(u*tau*2-.45)+.138*Math.cos(u*tau*3-.761))*(.653+.643*Math.sin(v*PI)+.269*v)),true);
}
function coif(p,race,cls,simple,crown,e){
  const [skin,hair,eye]=tones[race],{oval,loft,sweep,spike,gem}=p;
  const elf=[1,2,8].includes(race),full=elf||race===7,mystic=[4,5,6].includes(cls);
  const tint=race===0&&mystic?'#bdc6ca':hair;
  const shadow=shade(tint,.583);
  const tuft=(pts,f=1,n=6)=>lock(p,pts,shade(tint,f),n);
  if(race!==4&&race!==6){
    loft(0,0,-.041,[[-.161,0,0,0,-.113],[-.089,.189,.139,0,-.087],[.021,.234,.198,0,-.051],[.135,.241,.232],[.192,.239,.236],[.261,.171,.198],[.317,.106,.121],[.351,0,0,0,-.065]],shadow,simple?7:13);
  }
  for(const s of signs){
    if(race===6||race===7){
      const red=race===7;
      sweep([[s*.132,.129,-.043,.081],[s*.192,.22,-.094,.083],[s*.264,.272,-.139,.077],[s*.294,.3,-.138,.07],[s*.329,.383,-.096,.049],[s*.304,.483,red? .034:-.206,.029],[s*.237,.555,red? .082:-.328,0]], [shadow,'#643535',gold,'#9a503c','#d29353',bone],simple?5:9);
      if(!simple)for(let j=0;j<3;j++)spike(.182*s,.093-j*.057,-.096,s*(.323-j*.03),.237-j*.107,-.243,.066,shade(hair,.87+j*.2));
    }
    if(race===8)gem(s*.162,.215,-.109,.078,.197,eye);
    if(!simple&&race!==6&&race!==4){
      const length=full? .287:.081;
      tuft([[.145*s,.194,.099,.046],[.186*s,.136,.118,.049],[.22*s,.058,.084,.03],[.209*s,-.033,.064,.024],[.182*s,-length,.084,0]],.771);
      tuft([[.164*s,.196,.09,.061],[.215*s,.151,.109,.061],[.246*s,.113,.043,.055],[.22*s,.066,-.086,.044],[.236*s,-.064,-.199,0]],.92);
    }
  }
  if((race===0||race===3)&&!shaven){
    const braided=race===3||mystic;
    if(!simple){
      for(const s of signs){
        const pts=[[.198,.041,.061,.021],[.199,-.032,.077,.025],[.167,-.124,.083,.036],[.113,-.176,.122,.034],[.051,-.211,.161,.024],[0,-.213,.176,0]];
        tuft(pts.map(([x,y,z,r])=>[x*s,y,z,r]),.852);
        tuft([[0,-.063,.211,.014],[.032*s,-.07,.22,.016],[.074*s,-.081,.208,.017],[.115*s,-.106,.181,.014],[.136*s,-.113,.157,0]],.862);
      }
      for(let j=-3;j<=3;j++){
        const x=j*.031,q=Math.abs(j)/3,z=.197-.036*q*q,h=braided? .462:.261;
        tuft([[x,-.132,z-.018,.018],[x,-.169,z+.012,.031],[x*.879,-.211,z+.013,.032],[x*.513,-.112-h*.41,z+.036,.02],[x*.21,-h+q*(braided? .126:.037),z+.054,0]],.793+.234*Math.cos(3*j));
      }
      if(braided){
        loft(0,-.323,.23,[[-.041,0],[-.026,.047,.057],[.021,.057,.059],[.039,0]], [bronze,gold,bronze],9);
        gem(0,-.323,.285,.02,.035,tones[race][2]);
      }
    }else spike(0,-.111,.133,0,braided?-.39:-.239,.193,.124,hair,.088);
  }
  if(simple){
    if(!crown)for(let j=-1;j<=1;j++)spike(.084*j,.211,.059,.143*j,.355-j*j*.034,-.166,.107,hair,.196);
    if(elf)for(const s of signs)spike(.153*s,.149,-.088,s*.201,-.353,-.222,.111,hair,.124);
    return;
  }
  if(race===4||race===6){
    if(!crown)for(let j=0;j<5;j++){
      const z=.176-j*.089,h=.347+.032*Math.sin(j*1.4);
      tuft([[0,.183,z,.072],[0,.261,z-.071,.088],[0,h,z-.094,.057],[0,h+.039,z-.193,.023],[0,h+.007,z-.291,0]],1.12+.167*(j%2),7);
    }
    if(race===6&&!simple){
      for(let j=0;j<4;j++)gem(0,.116+.041*j,.204-.021*j,.044,.041,j%2?gold:'#df612d');
      for(const s of signs)for(let i=0;i<4;i++)gem(.159*s,.074-i*.031,.144,.023,.034,i%2?shade(skin,.71):skin);
    }
    return;
  }
  if(!crown){
    // Parted front crest, arcing over the temples and tapering at the nape.
    const fringe=elf?-.049:.073;
    for(let i=-3;i<=3;i++){
      const x=i*.056,q=i/3,r=q*q,delta=Math.cos(i*1.92)*.012;
      tuft([[x+.037,.128+.021*q,.17-r*.061,.047],[x+.019,.224-r*.057,.185-r*.041,.069],[x-.017,.302-r*.062+delta,.112,.073],[x-.027,.332-r*.091+delta,-.019,.071],[x-.047,.314-r*.108,-.147,.063],[x-.059,.211-r*.063,-.258,.038],[x-.046,.159-r*.112,-.319,0]],.996+.161*Math.sin(i*2),7);
    }
    if(!simple){
      for(let j=0;j<4;j++){
        const x=-.17+j*.054;
        tuft([[x,.191,.07,.042],[x+.027,.237+j*.009,.147,.057],[x+.112,.247+j*.011,.208,.045],[x+.179,.202,.201,.038],[x+.195,.149,.211-j*.019,.019],[x+.147,fringe+j*.024,.229-j*.018,0]],1.12+.144*j,7);
      }
      if(full)for(const s of signs){
        tuft([[.089*s,.186,.136,.04],[.173*s,.147,.158,.04],[.209*s,.053,.146,.021],[.207*s,-.082,.115,.016],[.232*s,-.16,.154,.011],[.201*s,-.239,.176,0]],1.271);
      }
    }
  }
  const length=full? .564:race===5? .373:.156;
  for(let j=-4;j<=4;j++){
    const x=j*.052,r=Math.abs(j)/4,z=-.267+.104*r*r,len=length*(1-r*.356)+.027*Math.cos(4*j);
    tuft([[x,.263-.091*r,z+.109,.044],[x,.143,z,.065],[x*1.156,.036,z-.018,.061],[x*1.087,-len*.51,z+.004,.051],[x*.892,-len*.818,z-.053,.043],[x*.693-.063,-len,z-.122,0]],.877+.188*Math.cos(2.62*j));
  }
  if(full){
    // Twist the upper locks into a tied half braid, leaving the rest loose.
    for(const s of signs)for(let j=0;j<2;j++){
      const y=.168-j*.076;
      tuft([[.208*s,y,.026,.036],[.249*s,y-.014,-.104,.042],[.196*s,y-.037,-.221,.044],[.101*s,y-.075,-.311,.036],[.006*s,y-.083,-.318,.021]],1.329-.21*j);
    }
    for(let j=0;j<6;j++){
      const x=j%2? .038:-.038,y=.038-j*.069,z=-.332-.013*j;
      tuft([[-x,y+.034,z,.031],[x,y,z-.006,.052],[x,y-.032,z-.003,.04],[-x,y-.076,z-.011,0]],1.162-.038*j);
    }
    loft(0,.071,-.322,[[-.055,0],[-.03,.073,.051],[.021,.061,.054],[.036,0]],[e,gold,e]);
    gem(0,.063,-.377,.036,.054,eye);
  }
}
function mask(p,race,cls,gear,simple){
  const [skin,hair,eye]=tones[race], [m,c,e,g,t,r,plain]=style(cls,gear.head);
  const {loft,oval,beam,spike,gem,sweep}=p,crown=gear.head;
  const glint=shade(g,1.8),dark=shade(hair,.45);
  sculptFace(p,race,cls,simple);
  coif(p,race,cls,simple,crown,e);
  if(!simple&&cls===3){
    loft(0,-.088,.041,[[-.14,0,0,0,.101],[-.076,.197,.201],[-.011,.203,.217],[.031,.21,.196],[.036,0]],[ink,shade(c,.53),e,c],12);
    gem(0,-.079,.264,.031,.047,m,.017);
  }
  if(!crown)return;
  if(simple){
    loft(0,0,-.022,[[.109,0],[.115,.27,.301],[.152,.291,.308],[.273,.227,.256],[.354,0]], [m,e,m,m],7);
    for(const s of signs)spike(s*.166,.154,.02,.338*s,.357,-.101,.092,e);
    gem(0,.157,.27,.057,.092,glint);return;
  }
  const hood=[2,3,4,5,7].includes(cls),scout=cls===2||cls===3,mystic=cls===4||cls===5;
  // A cheek plate wraps from the temple and hooks forward under the eye.
  const cheek=(s,tint,drop,reach=.6)=>{
    const face=(u,v,out)=>{
      const a=reach+u*(1.86-reach),h=drop*(1-.42*u*u)-.055*Math.cos(u*PI*2);
      return [s*(.262+out)*Math.sin(a),.145-v*h,-.02+(.296+out)*Math.cos(a)-.03*v*(1-u)];
    };
    p.patch(6,5,(u,v)=>face(s>0?1-u:u,v,.018+.012*Math.sin(v*PI)),tint);
    p.patch(6,4,(u,v)=>face(s>0?u:1-u,v,-.006),shade(tint,.34));
    const edge=[];
    for(let i=0;i<=4;i++)edge.push([...face(0,i/4,.018),i?.013:.006]);
    for(let i=1;i<=5;i++)edge.push([...face(i/5,1,.018),i===5?0:.012]);
    sweep(edge,e,5);
  };
  if(plain&&!scout&&!mystic){
    // A dented iron cap over a leather coif.
    loft(0,0,-.022,[[.1,0],[.1,.268,.3],[.137,.278,.308],[.22,.262,.275],[.31,.168,.19],[.345,0]],[ink,e,m,shade(m,1.12),m],14);
    sweep([[0,.155,.292,.02],[0,.26,.21,.022],[0,.345,.03,.02],[0,.26,-.25,.016],[0,.13,-.32,0]],e,5);
    if(cls===0||cls===1)sweep([[0,.18,.285,.03],[0,.08,.297,.026],[0,.012,.292,.022],[0,-.02,.284,0]],e,5);
    for(const s of signs)cheek(s,cls===6?c:belt,.24,.95);
    for(let i=0;i<8;i++){const q=(i+.5)*PI/4;gem(.279*Math.sin(q),.119,.309*Math.cos(q)-.022,.013,.013,shade(e,1.2),.012);}
    return;
  }
  if(!scout&&!mystic){
    // The band, dome and raised central rib wrap the whole helm.
    loft(0,.137,-.021,[[-.042,0],[-.034,.282,.316],[-.016,.294,.322],[.017,.296,.322],[.035,.287,.316],[.04,0]],[ink,e,shade(m,.75),e,m],18);
    loft(0,0,-.022,[[.113,0],[.113,.281,.311],[.153,.291,.317],[.24,.277,.278],[.312,.198,.217],[.352,.09,.1],[.366,0]],[m,e,m,m,shade(m,1.1),m],18);
    sweep([[0,.164,.282,.022],[0,.274,.194,.03],[0,.366,.043,.034],[0,.358,-.149,.026],[0,.237,-.301,.02],[0,.125,-.34,0]],e,7);
    const visored=cls===0||cls===1||cls===8;
    for(const s of signs){
      cheek(s,hood?c:m,visored?.345:.22,visored?.64:1);
      // Brow ridge, sweeping up toward the temple.
      sweep([[.012*s,.108,.302,.018],[.1*s,.122,.292,.026],[.19*s,.165,.236,.024],[.27*s,.232,.12,0]],e,6);
      if(r>1||t)gem(.262*s,.141,.125,.028,.034,glint,.028);
    }
    loft(0,-.02,-.1,[[-.09,0],[-.08,.262,.235],[-.05,.268,.24],[.1,.272,.232],[.12,0]],[e,m,shade(m,.8),m],12);
  }else if(scout){
    // A deep cowl with a peak that shades the eyes.
    const cowl=(u,v,out)=>{
      const a=.62+u*(tau-1.24),y=.355-v*.55,open=Math.cos((u-.5)*PI);
      const w=v<.42?Math.sin(.32+v*2.95)*.302:.3-.03*(v-.42);
      return [(w+out)*Math.sin(a)*(1+.05*open),y+.05*(1-open)*(1-v),-.035+(w+.035+out)*Math.cos(a)-.05*open*(1-v)];
    };
    p.patch(22,9,(u,v)=>cowl(1-u,v,.012),(u,v)=>shade(u<.03||u>.97?e:v>.92?m:c,.86+.2*Math.cos(u*PI*14)*v+.2*(1-v)));
    p.patch(22,6,(u,v)=>cowl(u,v,-.012),shade(c,.3));
    sweep([[-.17,.262,.14,.03],[-.1,.3,.2,.036],[0,.31,.236,.04],[.1,.3,.2,.036],[.17,.262,.14,.03]],plain?c:e,6);
    loft(0,.31,-.05,[[-.06,.24,.27],[.02,.19,.21],[.07,.09,.11,0,-.05],[.09,0,0,0,-.07]],[c,shade(c,1.1),c],12);
  }else if(cls===5){
    // Bound circlet over a high, collared hood.
    loft(0,.0,-.05,[[-.2,.255,.2,0,-.05],[.0,.288,.24,0,-.03],[.16,.272,.26],[.27,.2,.21],[.34,.08,.11,0,-.03],[.36,0,0,0,-.04]],[c,c,shade(c,1.1),c,c],14);
    loft(0,.15,-.02,[[-.022,0],[-.018,.284,.3],[.016,.286,.3],[.02,0]],[ink,e,e],16);
  }
  if(plain&&cls!==4)return;
  if(t)crownOf(p,t,[m,c,e,glint]);
  else if(r>=2)for(const s of signs)spike(.226*s,.197,0,.345*s,.33+.03*r,-.15,.07,e,.07);
  if(cls===7)for(const s of signs)for(let j=0;j<3;j++)spike(s*(.219+.045*j),.271+.045*j,-.055,s*(.276+.073*j),.509+.068*j,-.07,.028,bronze);
  if(cls===0&&!t){
    for(let a=-2;a<=2;a++)spike(0,.3,a*.061,0,.42+.03*r-.031*a*a,a*.14-.1,.05,a%2?e:c,.1);
  }
  if(cls===6)for(let i=-2;i<=2;i++)spike(i*.086,.25,.082,i*.13,.52+.04*r-.051*i*i,-.024,.036,i%2?e:glint,.026);
  if(cls===8)for(const s of signs)spike(s*.153,.212,.047,s*.362,.306,-.385,.084,m);
  if(cls===1&&!t)for(const s of signs)for(let i=0;i<3;i++)spike(.215*s,.177,.05,(.312+.06*i)*s,.46-.077*i,-.12-.063*i,.045,i%2?e:m);
  if(cls===4){
    // Soft brim, slouched crown and a buckled band.
    loft(0,.17,-.02,[[-.012,0],[-.006,.44,.43],[.012,.445,.435],[.026,.31,.31],[.07,.262,.27],[.17,.2,.21,.0,-.02],[.29,.13,.14,.03,-.07],[.37,.075,.08,.08,-.15],[.42,.03,.035,.15,-.22],[.425,0,0,.17,-.24]],[shade(c,.6),plain?shade(c,.8):e,c,plain?belt:e,c,shade(c,1.1),c,shade(c,.9),c],16);
    if(plain)return;
  }
  if(cls===5)for(const s of signs)spike(.2*s,.2,0,.23*s,.5,.063,.07,bone);
  gem(0,.17,.292,.05,.075,e,.03);
  gem(0,.17,.314,.03,.05,glint,.026);
}
function weapon(parent,cls,gear,s,simple){
  if(s>0&&cls!==0&&cls!==1&&cls!==3&&cls!==8)return null;
  const offhand=s>0&&cls!==3;
  const p=part(parent,'weapon',0,-.566,.171);
  const {loft,beam,spike,gem,oval,sweep}=p;
  const [m,c,e,g,t,r]=style(cls,gear.weapon),glow=shade(g,2.1);
  const etched=!!t||r>=2, legendary=r===4||t===8;
  if(armed()){
    // Only the string is built here, so that each archer can draw their own.
    if(cls===2){for(const k of signs)beam(0,(k>0?.76:.80)*k,-.262,0,0,-.282,.007,.007,etched?glow:bone,.007,4);if(etched)p.enchant(t||r)}
    p.finish();p.node.add(forge(cls,offhand,gear.weapon,finery(cls,gear.weapon)));
    return p.node;
  }
  const silver=dye(legendary?'#fff4bb':r>=2?'#d1f3ff':'#b8ccdf',METAL);
  if(offhand){
    // Kite shield with a gilded rim and a raised boss.
    const radius=cls===8 ? .318:.36;
    const board=(z,scale,color)=>loft(0,.121,z,[[-.541*scale,0,0],[-.26*scale,radius*.77*scale,.05],[.188*scale,radius*scale,.07],[.313*scale,radius*.75*scale,.06],[.381*scale,0]],color,simple?8:14);
    board(.094,1.02,e);board(.132,.924,m);board(.158,.75,c);
    gem(0,.133,.217,.101,.298,e,.046);
    gem(0,.121,.241,.127,.127,ink,.06);
    gem(0,.121,.27,.087,.108,etched?glow:e);
    if(!simple)for(const i of signs){
      // Crown scallops and scrolls on the outer face, ribs on the arm side.
      for(let j=0;j<3;j++){
        sweep([[.041*i,.089+j*.059,.245,.021],[.139*i,.121+j*.059,.221,.032],[.214*i,.207+j*.053,.188,.021],[.261*i,.307+j*.042,.168,0]],j===0?shade(e,.73):e);
      }
      sweep([[0,-.362,.101,.015],[.21*i,-.127,.128,.021],[.301*i,.226,.142,.024],[.26*i,.378,.141,.022],[0,.483,.139,.022]],e);
      sweep([[0,-.35,.077,.012],[.201*i,-.147,.072,.021],[.265*i,.267,.049,.021],[0,.479,.086,.013]],shade(e,.64));
      for(let j=0;j<4;j++)gem(i*(.219+.021*j),-.095+.111*j,.154,.023,.024,gold);
      if(etched)spike(.164*i,.314,.149,.217*i,.542,.104,.077,e,.057);
    }
  }else if(cls===0||cls===3){
    // The edge is a second taper, slightly wider than the central fuller.
    const L=(cls===3 ? .672:1.224)*(1+.035*r),w=cls===3 ? .093:.123;
    beam(0,-.17,0,0,.212,0,.038,.037,belt);
    gem(0,-.183,0,.061,.079,e);
    for(const k of signs)beam(0,.18,0,k*w*1.95,.222,0,.058,.025,e);
    loft(0,0,0,[[.16,0],[.188,w*.52,.031],[.278,w,.043],[L*.81,w*.91,.04],[L,0]],silver,4,0);
    loft(0,0,0,[[.18,0],[.246,w*.577,.053],[L*.74,w*.46,.046],[L*.92,0]],etched?glow:shade(m,.69),4,0);
    gem(0,.218,.042,w*.69,.113,e);
    gem(0,.219,.084,w*.381,.052,glow);
    if(!simple){
      // Bright spine, tapering blade inlay and folded, swept guard.
      for(const k of signs){
        sweep([[0,.198,0,.054],[k*.129,.193,0,.054],[k*.213,.227,0,.04],[k*.25,.313,0,.025],[k*.223,.378,0,0]],[e,e,shade(e,1.13),bone],7);
        gem(0,.219,k*.087,.051,.061,glow);
        gem(0,.228,k*.064,.081,.106,e);
        for(let j=0;j<4;j++)gem(0,L*(.352+j*.092),k*.052,.019-j*.002,.031,etched?bone:e,.009);
        sweep([[0,L*.524,k*.051,0],[0,L*.801,k*.036,.008],[0,L*.96,k*.01,0]],bone,5);
      }
      for(let j=0;j<5;j++)beam(0,-.14+j*.059,0,0,-.13+j*.059,0,.042,.042,bronze);
    }
    if(legendary)for(const k of signs)spike(0,.224,0,k*.217,.489,0,.054,e);
  }else if(cls===1||cls===8){
    beam(0,-.292,0,0,.713,0,.042,.044,belt);gem(0,-.292,0,.072,.088,e);
    if(cls===1){
      beam(-.221,.623,0,.221,.623,0,.202,.202,m,.196,8);
      for(const k of signs)beam(.17*k,.623,0,.247*k,.623,0,.219,.221,e,.207,8);
      if(!simple)for(const k of signs){
        for(let j=0;j<6;j++){
          const q=j*PI/3;
          gem(.287*k,.623+.112*Math.cos(q),.112*Math.sin(q),.018,.029,e,.028);
        }
        for(const side of signs)sweep([[.02*k,.801,0,.037],[.115*k,.843,.077*side,.029],[.174*k,.841,.153*side,.017],[.227*k,.741,.188*side,0]],silver);
      }
      for(const k of signs){
        gem(0,.623,k*.178,.124,.141,ink,.031);gem(0,.623,k*.21,.082,.091,glow,.022);
        if(!simple){
          beam(.236*k,.623,0,.263*k,.623,0,.188,.164,silver,.192,10);
          beam(.126*k,.623,0,.14*k,.623,0,.207,.21,e,.199,10);
          gem(.26*k,.623,0,.047,.115,m,.129);
        }
      }
      if(etched)for(const k of signs)spike(.024*k,.731,0,.114*k,1.011,0,.081,gold);
    }else{
      for(const k of signs){
        const edge=(u,v)=>{
          const a=(u-.5)*1.92;
          const rad=.198+.163*v;
          return [k*rad*Math.cos(a),.581+rad*Math.sin(a),(1-v)*.071];
        };
        const paint=(u,v)=>v>.868?silver:v>.682?e:v>.309?m:shade(m,.651);
        for(const side of signs)p.patch(10,5,(u,v)=>{
          const [x,y,z]=edge(k===side?1-u:u,v);
          return [x,y,z*side];
        },paint);
        beam(.018*k,.581,0,.198*k,.581,0,.049,.117,m,.041,6);
        sweep([[.093*k,.488,0,.026],[.176*k,.525,0,.039],[.245*k,.581,0,.045],[.278*k,.643,0,0]],e,6);
      }
      gem(0,.617,.036,.115,.155,glow);
    }
  }else if(cls===2){
    // Recurved bow and taut string.
    for(const k of signs){
      sweep([[0,0,0,.034],[0,.158*k,.009,.037],[0,.292*k,-.024,.056],[0,.423*k,-.133,.049],[0,.552*k,-.251,.04],[0,.66*k,-.296,.026],[0,.723*k,-.28,.021],[0,.807*k,-.19,0]], [belt,e,m,m,e,e,m],simple?5:9);
      if(!simple)for(const s of signs)sweep([[s*.028,.146*k,0,.008],[s*.061,.291*k,-.023,.014],[s*.051,.434*k,-.138,.009],[s*.038,.552*k,-.244,0]],gold);
      beam(0,.668*k,-.282,0,0,-.282,.008,.008,etched?glow:bone,.008,4);
      gem(0,.34*k,-.05,.044,.077,glow,.081);
      if(etched)for(let i=0;i<3;i++)spike(0,(.31+.074*i)*k,-.03-.073*i,0,(.553+.094*i)*k,.142-.065*i,.059,i===1?glow:e);
    }
  }else{
    beam(0,-.962,0,0,.872,0,.028,.041,cls===7?belt:m);
    if(!simple){
      for(const side of signs){
        const l=.049*side;
        sweep([[0,-.923,0,.027],[l,-.651,l*.51,.014],[-l,-.359,-l*.62,.016],[0,-.036,0,0]],cls===7?bronze:e);
      }
      if(cls===6||cls===4){
        const n=16,q=cls===6? .231:.201;
        sweep(Array.from({length:n+1},(_,j)=>[Math.cos(j*tau/n)*q,1.039+Math.sin(j*tau/n)*q,-.051,.015]),e,5);
        for(let j=0;j<8;j++)gem(Math.cos(j*PI/4)*q,1.039+Math.sin(j*PI/4)*q,-.043,.023,.041,j%2?e:glow);
      }else if(cls===5){
        for(const s of signs)sweep([[s*.067,.857,0,.034],[.221*s,.969,0,.063],[.267*s,1.119,-.011,.044],[.197*s,1.271,.032,.029],[.078*s,1.347,.06,0]], [m,e,bone,glow],7);
      }else for(const s of signs)for(let j=0;j<3;j++){
        lock(p,[[s*.112,.848,.002,.029],[s*.198,.948+j*.069,.013,.055],[s*(.226+j*.045),1.026+j*.047,-.044,.043],[s*(.304+j*.05),1.111+j*.043,-.071,0]],j%2?g:m);
      }
    }
    gem(0,-.944,0,.051,.078,e);
    beam(0,.727,0,0,.876,0,.073,.098,e);
    for(const k of signs){
      const v=cls===6 ? .233:cls===7 ? .177:.151;
      sweep([[0,.787,0,.046],[.099*k,.848,0,.063],[v*k,.954,0,.043],[v*1.135*k,1.066,0,.024],[v*.746*k,1.197,0,0]],[e,cls===7?bronze:e,e,m],simple?5:8);
      if(!simple){
        sweep([[.018*k,.613,0,.016],[.047*k,.718,.021,.024],[.16*k,.833,.028,.028],[v*1.227*k,.995,.046,0]],gold);
        for(let j=0;j<4;j++)beam(0,(.17+j*.18)*k,0,0,(.19+j*.18)*k,0,.048,.048,e);
        gem(.078*k,1.063,.081,.031,.129,shade(glow,1.57));
      }
      if(cls===6)spike(.083*k,.936,0,.357*k,1.095,0,.074,e);
      if(cls===7)spike(.101*k,.883,0,.291*k,.939,-.058,.061,g);
      spike(v*k,.945,0,(cls===5 ? .218:.105)*k,1.17,0,.05,e);
    }
    if(cls===5)oval(0,1.008,0,.12,.133,.12,glow);
    else gem(0,1.041,0,.121,.217,glow,.105);
    if(etched)for(let i=0;i<3;i++)gem(0,.436+i*.091,.038,.034,.051,glow);
    if(legendary)for(let i=0;i<6;i++)gem(.219*Math.sin(tau*i/6),1.034+.221*Math.cos(tau*i/6),0,.033,.052,glow);
  }
  if(!simple&&etched&&!offhand){
    const y=[.29,.626,.334,.272,1.04,1.02,1.04,1.04,.626][cls];
    const z=[.126,.236,.081,.123,.132,.141,.138,.133,.112][cls];
    const rank=legendary?4:Math.max(2,r);
    p.enchant(t||[0,0,3,4,5][r]||5);
    lightKnot(p.node,rank,0,y,z);
    if(legendary)lightKnot(p.node,rank,0,y,-z);
  }
  p.finish();
  return p.node;
}

function pauldron(a,cls,s,st,equipped,simple){
  const [m,c,e,g,t,r,plain]=st,lit=shade(g,t||r?1.627:.927),shadow=shade(m,.397);
  const {loft,oval,gem,sweep,spike}=a;
  const radius=(equipped? .222:.194)*[1.194,1.139,.932,.894,.912,.961,.914,1.048,1.09][cls]*(1+.018*t);
  const x=.029*s,L=t*.011,w=radius;
  const foliage=cls===2||cls===7;
  if(simple){
    loft(x,0,0,[[-.176,0],[-.105,w,.193],[-.077,w*1.028,.215],[.076,w*.94,.19],[.174,0]], [ink,e,m,m],7);
    gem(x,.018,.196,.07,.09,e);
    if(cls!==3)spike(x,.097,0,x+s*.173,.284,-.069,.081,lit);
    return;
  }
  if(plain){
    // Issue kit: two riveted lames, or a stitched pad, and a strap.
    const soft=cls>=4&&cls<=7,w=radius*.9;
    loft(.012*s,0,0,[[-.17,0],[-.16,w*.72,.15],[-.09,w*.83,.172],[-.075,w*.93,.188],[.0,w*.92,.187],[.02,w*.99,.2],[.09,w*.84,.17],[.145,w*.45,.105],[.16,0]],soft?[ink,c,shade(c,.7),c,shade(c,.7),c,c,c]:[ink,m,e,m,e,m,shade(m,1.1),m],12);
    for(const z of signs)gem(.02*s,-.03,.196*z,.02,.02,e,.014);
    return;
  }
  // Segment the mantle beneath the large top shell. The lower leaves follow
  // the deltoid into the elbow instead of terminating in a cylinder.
  loft(.014*s,0,0,[[-.233,0],[-.175,w*.674,.16],[-.145,w*.709,.176],[-.097,w*.805,.19],[-.066,w*.937,.207],[-.043,w*.942,.205],[.054,w*.877,.193],[.142,w*.579,.139],[.166,0]], [ink,e,m,shadow,e,m,m,e],simple?7:12);
  const rise=[.182,.171,.125,.113,.107,.137,.147,.106,.151][cls]+t*.004;
  loft(x,0,0,[[-.068,0],[-.052,w,.211],[-.029,w*1.043,.218],[.007,w,.213],[rise*.526,w*.916,.199],[rise*.871,w*.606,.144],[rise,w*.345,.116],[rise+.018,0]], [ink,e,shade(e,.626),m,shade(m,1.14),shade(m,.814),e],14);
  const roll=(path,col,n=6)=>sweep(path.map(({0:xx,1:y,2:z,3:w,4:d})=>[xx*s,y,z,w,d]),col,n);
  for(const side of signs){
    const z=.213*side;
    // Borders rise to a point toward the nape and dip at the brooch.
    roll([[-w*.739,.016,z*.49,.009],[-w*.47,-.013,z*.818,.017],[.043,-.077,z*1.019,.022],[w*.79,-.04,z*.746,.02],[w*.993,.037,z*.417,.018],[w*1.035,.108,0,0]],e);
    if(!foliage)for(let j=0;j<2;j++)gem((.153-.014*j)*s,-.093-j*.058,.134*side,.019,.022,e);
    if(cls===4||cls===6){
      roll([[-.003,.154,side*.109,0],[-.05,.125,side*.169,.012],[-.057,.069,z,.019],[.019,.006,side*.239,.024],[.091,.036,z,.017],[.156,.123,z*.619,0]],e);
      gem(.023*s,.086,.223*side,.041,.068,lit);
    }else if(!foliage&&cls!==3){
      gem(x,.032,.208*side,.076,.115,shadow,.031);
      gem(x,.033,.231*side,.065,.097,e,.026);
      gem(x,.033,.252*side,.043,.057,lit,.023);
    }
  }
  if(t){
    mantleOf(a,t,s,[m,c,e,dye(lit,GLOW)]);
    return;
  }
  if(cls===0){
    // Bladed crown with forward and rear ridges, swept back at the tips.
    const count=t?[0,2,3,3,2,3,4,3,4][t]:2;
    for(let j=0;j<count;j++){
      const a=(j-(count-1)*.5)*.962,z=.149*Math.sin(a),h=.251+L+.079*Math.cos(a);
      roll([[.061,.056,z,.095],[.111,.134,z*1.12,.09],[.151,.169,z*1.15,.081],[.211,.227,z*1.16,.052],[.26+L*.38,h,z*1.37-.047,0]], [m,e,m,j%2&&t?lit:e],7);
    }
    for(const side of signs)roll([[.063,-.034,.212*side,.012],[.132,.081,.185*side,.027],[.194,.137,.168*side,.016],[.241,.238,.167*side,0]],e);
  }else if(cls===1||cls===6){
    // Fanned, overlapping wing vanes. The priest has a wider, softer fan.
    for(let j=0;j<4;j++){
      const u=j*.051,z=.108-j*.077,h=(cls===1? .359:.293)+L-j*.049;
      roll([[.003,.083,z,.034,.071],[.101,.124-u*.423,z,.062,.082],[.193+u*.443,.16-u*.48,z-.026,.053,.059],[.228+u*.657,h*.818,z-.072,.03,.033],[.211+u*.824,h,z-.162,0]], [shadow,e,j%2?m:e,cls===1?bone:lit],7);
    }
    if(t>2)gem(.069*s,.227,-.026,.062,.107,lit);
  }else if(foliage){
    const leaf=cls===7?shade(m).lerp(shade('#67a45c'),.48):shade(c).lerp(shade('#bf9160'),.34);
    for(let j=0;j<8;j++){
      const q=j*.634-.54,d=Math.sin(q),u=Math.cos(q),z=d*.17;
      lock(a,[[.021*s,.138,z*.488,.06],[(.077+u*.13)*s,.129,z,.084],[(.115+u*.155)*s,.078,z*1.18,.076],[(.143+u*.159)*s,.016,z*1.209,.048],[(.18+u*.145)*s,-.127+.064*Math.sin(j*1.54),z*1.223,0]], j%3===1?m:shade(leaf,.813+j*.064),6);
    }
    if(cls===7){
      roll([[.118,.101,-.049,.046],[.189,.189,-.045,.038],[.224,.293,-.037,.029],[.218,.422+L,-.139,0]], [bronze,e,bone]);
      roll([[.203,.237,-.044,.03],[.299,.274,-.049,.022],[.345,.353+L,-.1,0]],e);
    }
    for(const side of signs)gem(.055*s,.018,.22*side,.032,.058,lit);
  }else if(cls===3){
    for(let j=0;j<4;j++){
      const z=.15-j*.097;
      roll([[.035,.03,z,.024],[.103,.097,z,.037],[.206,.128,z-.061,.027],[.302,.113+L,z-.181,0]], [shadow,m,j%2?e:lit],7);
      roll([[.048,.064,z,.045],[.141,.025,z-.048,.067],[.219,-.076,z-.09,.039],[.267,-.192,z-.191,0]], [e,shadow,m]);
    }
  }else if(cls===4){
    for(const z of signs)roll([[.067,.056,z*.097,.057],[.189,.154,z*.09,.045],[.203,.259,z*.048,.026],[.106,.351+L,z*.025,0]], [shadow,e,bone],7);
    gem(.062*s,.237,0,.096,.168+L*.6,lit,.093);
    for(const side of signs)gem(.057*s,.211,.082*side,.036,.092,bone,.021);
  }else if(cls===5){
    for(const side of signs){
      const z=side*.117;
      roll([[.037,.037,z,.09],[.196,.129,z,.073],[.249,.158,z,.065],[.293,.227,z*.903,.046],[.28,.318+L,z*.771,.024],[.221,.393+L,z*.547,0]], [shadow,e,'#ab6d51',bone,bone],8);
      for(let j=0;j<2;j++)roll([[.145,-.019,z,.056],[.243,-.056-j*.058,z-.081,.039],[.35+j*.068,-.131-j*.089,z-.149,0]], [shadow,m]);
    }
  }else if(cls===8){
    // A carved spirit mask framed by two ivory tusks.
    oval(.205*s,.074,0,.1,.118,.16,m,7);
    for(const side of signs){
      const z=side*.129;
      roll([[.179,.118,z,.071],[.235,.23,z,.056],[.289,.293,z,.03],[.376,.318+L,z,0]], [bronze,bone,e]);
      roll([[.092,-.02,z,.042],[.151,-.081,z*1.42,.027],[.179,-.237,z,0]],bone);
      gem(.296*s,.077,.048*side,.018,.034,lit,.028);
    }
  }
}
function makeArm(body,cls,gear,s,simple){
  const a=part(body,'arm',s*.402,.624,0), {loft,oval}=a;
  const st=style(cls,gear.shoulders),c=st[1],[hand,wrap,rim,glove,ht,hr]=style(cls,gear.hands);
  loft(0,0,0,[[-.337,0],[-.3,.092,.108,0,.03],[-.24,.112,.12,0,.02],[-.16,.134,.145,0,.014],[-.09,.139,.142],[.029,.123,.126],[.051,0]], [ink,c,shade(c,.82),c,shade(c,1.08),c],simple?6:12);
  pauldron(a,cls,s,st,gear.shoulders,simple);
  const hinge=simple?null:new T.Group();
  if(hinge){
    hinge.name='elbow';hinge.position.set(0,-.292,.04);hinge.userData.detail=2;
    a.node.add(hinge);
    oval(0,-.267,.032,.125,.111,.124,shade(wrap,.58),8);
  }
  const f=hinge?part(hinge,'bracer',0,.292,-.04):a;
  if(simple)f.loft(0,-.29,.044,[[-.212,.104,.101,0,.084],[-.186,.11,.103,0,.078],[-.026,.139,.131,0,.022],[.007,.145,.14]],[rim,hand,rim],6);
  else f.loft(0,-.29,.044,[[-.218,0,0,0,.094],[-.214,.102,.096,0,.085],[-.175,.109,.102,0,.079],[-.147,.104,.102,0,.074],[-.071,.139,.13,0,.04],[-.031,.144,.131,0,.016],[0,.145,.138,0,.01],[.019,0]], [ink,rim,wrap,hand,shade(hand,.74),rim,hand],simple?6:12);
  f.oval(0,-.546,.163,.111,.113,.119,shade(wrap,.52),6);
  if(!simple){
    f.oval(-.079*s,-.505,.224,.047,.054,.069,hand,7);
    for(let j=0;j<4;j++)f.oval(.026*s,-.489-j*.038,.222,.079,.032,.061,shade(hand,1.21-j*.119),6);
    f.sweep([[s*.134,-.313,.071,.024],[s*.141,-.377,.09,.022],[s*.126,-.441,.123,.018],[s*.093,-.483,.139,.01]],rim);
    f.gem(.129*s,-.359,.092,.034,.059,shade(rim,1.23),.078);
    f.gem(.146*s,-.361,.092,.025,.043,ht||hr>1?shade(glove,1.5):wrap,.05);
  }
  if(gear.hands)f.beam(0,-.514,.138,0,-.461,.119,.129,.123,hand,.121,8);
  a.finish();if(hinge){f.finish();f.node.scale.x=.879;f.node.scale.z=.936;}
  return {arm:a.node,elbow:hinge,weapon:weapon(f.node,cls,gear,s,simple)};
}
function makeLeg(root,cls,gear,s,simple){
  const a=part(root,'leg',s*.142,.97,0);
  a.node.scale.y=.97/.837;
  const [m,c,e,g,t,r,plain]=style(cls,gear.legs),[boot,leather,trim,gem,ft,fr,worn]=style(cls,gear.feet);
  a.loft(0,0,0,[[-.446,0],[-.421,.108,.116],[-.36,.116,.13,0,.008],[-.29,.128,.145,0,.012],[-.2,.146,.162,0,.012],[-.1,.163,.174,0,.004],[.032,.158,.156],[.043,0]],[ink,c,shade(c,.75),c,m,m,m],simple?6:12);
  if(!simple){
    a.loft(0,-.381,.09,[[-.121,0],[-.061,.127,.093],[-.043,.139,.101],[.043,.149,.108],[.062,.146,.103],[.105,0]], [shade(m,.77),e,m,e,m],12);
    a.sweep([[0,-.466,.143,0],[0,-.394,.203,.023],[0,-.354,.201,.02],[0,-.286,.141,0]],e);
    if(!plain)for(const k of signs){
      a.sweep([[0,-.241,.171,.009],[.088*k,-.19,.148,.018],[.152*k,-.143,.048,.011],[.143*k,-.104,-.089,0]],e);
      a.gem(.135*k,-.377,.116,.028,.031,e,.033);
    }
  }
  if(simple)a.gem(0,-.387,.121,.12,.14,m);
  if(t||r>1){a.gem(0,-.385,.176,.075,.12,e,.045);a.gem(0,-.385,.205,.04,.066,t?dye(g,GLOW):m,.03)}
  const b=simple?a:part(a.node,'shin',0,-.393,0),off=simple?-.393:0;
  b.loft(0,off,0,[[-.366,0],[-.341,.112,.116],[-.27,.106,.108],[-.2,.127,.134,0,-.012],[-.126,.144,.156,0,-.018],[-.078,.138,.146,0,-.006],[-.048,0]],[ink,shade(leather,.62),boot,boot,trim,leather],simple?7:12);
  let ankle=null,foot=b;
  if(!simple){
    ankle=new T.Group();ankle.name='ankle';ankle.position.set(0,-.311,0);
    ankle.userData.detail=2;b.node.add(ankle);
    foot=part(ankle,'boot',0,.311,0);
  }
  foot.loft(0,off,.055,[[-.444,0],[-.444,.154,.225],[-.393,.159,.225],[-.321,.147,.19],[-.258,.126,.128,0,-.047],[-.257,0]],[ink,ink,boot,boot,boot],8);
  if(!simple){
    // Recessed ankles, flared greaves, blunt toe caps and segmented heel.
    const hi=shade(trim,1.23),low=shade(boot,.541);
    b.loft(0,-.181,0,[[-.115,0],[-.107,.114,.12],[-.092,.112,.114],[-.02,.132,.142,0,-.01],[.05,.15,.164,0,-.02],[.094,.15,.153],[.111,.166,.164],[.132,.15,.152],[.134,0]], [low,trim,boot,boot,shade(boot,1.14),low,trim,low],12);
    b.sweep([[0,-.296,-.106,.011],[0,-.244,-.131,.017],[0,-.147,-.168,.016],[0,-.068,-.162,0]],trim);
    b.gem(0,-.181,-.173,.044,.064,low,.015);
    b.gem(0,-.179,-.18,.029,.043,trim,.015);
    b.sweep([[0,-.296,.101,.014],[0,-.233,.133,.021],[0,-.115,.149,.022],[0,-.062,.154,0]],trim);
    if(!worn)for(const k of signs){
      b.sweep([[0,-.252,.138,.015],[k*.101,-.226,.09,.012],[k*.143,-.19,.019,.011],[k*.127,-.138,-.088,.009],[0,-.117,-.166,.015]],trim);
      b.gem(k*.146,-.142,.008,.022,.044,hi,.056);
      foot.sweep([[0,-.333,.212,.012],[.089*k,-.343,.184,.019],[.143*k,-.373,.132,.017],[.143*k,-.406,.074,.012]],trim);
    }
    foot.loft(0,0,.191,[[-.409,0],[-.395,.13,.097],[-.368,.134,.097],[-.334,.09,.071],[-.317,0]], [low,trim,boot,boot],12);
    foot.loft(0,0,-.092,[[-.443,0],[-.437,.129,.086],[-.396,.138,.089],[-.383,.14,.089],[-.362,0]], [ink,low,trim,boot],10);
  }
  if(ft||fr>1)b.gem(0,off-.182,.15,.036,.075,shade(gem,1.4),.026);
  a.finish();if(!simple){b.finish();foot.finish()}
  return {leg:a.node,shin:simple?null:b.node,ankle};
}

// A figure seen across the square has a plain head. Step close and a full,
// living face takes its place, built once and kept.
function acquaint(root,f,sculpt){
  const plain=f.head.children.filter(n=>n.isMesh);
  let fine=null,near=false;
  root.userData.meet=close=>{
    if(close===near)return false;
    near=close;let built=false;
    if(close&&!fine){
      f.head.userData.detail=2;
      const p=part(f.head,'face');sculpt(p);p.finish();
      fine=p.node;built=true;
      settle(fine,.5);
      f.portrait=faceOf(fine.children.find(n=>n.isMesh),p.marks);
      // Cool any flash first, or the hot copy would be taken for the real one.
      root.userData.flash?.(0);struck(root);
    }
    if(fine)fine.visible=close;
    for(const n of plain)n.visible=!close;
    f.face=close?f.portrait:null;
    return built;
  };
}
function proportion(rig,head,race){
  if(race===3)rig.scale.set(1.13,.818,1.1);
  if(race===4||race===6)rig.scale.set(1.15,1.067,1.125);
  if([1,2,8].includes(race))rig.scale.set(.929,1.025,.964);
  rig.scale.x*=.835;rig.scale.z*=.866;
  if(race===3)head.scale.multiplyScalar(1.131);
}
function makeVillager(race,trade,town){
  const root=new T.Group(),rig=new T.Group(),cls=trade==='scribe'||trade==='keeper'?6:0;root.add(rig);
  rig.userData.cls=cls;
  const {body,cape,limbs,top}=dress({part,lock},rig,trade,shade(tones[race][0]),shade(tones[race][1]),town);
  body.userData.detail=0;
  const head=part(body,'head',0,.935,.012),covered=!['scribe','herbalist','smith','lenser','child'].includes(trade);
  sculptFace(head,race,cls,true);coif(head,race,cls,true,covered,gold);top(head,false);head.finish();
  proportion(rig,head.node,race);
  const f={rig,cls,body,head:head.node,cape,limbs,trade};
  Object.defineProperty(root.userData,'rig',{value:f});
  animateModel(root,0,false,0);
  settle(root,.56);struck(root);
  acquaint(root,f,p=>{sculptFace(p,race,cls,false);coif(p,race,cls,false,covered,gold);top(p,true)});
  return root;
}

export function makeHero(o={}){
  const clean=beardless.has(String(o.name||'').split(' ')[0]);
  const root=shave(clean,()=>build(o)),{meet}=root.userData;
  if(clean&&meet)root.userData.meet=close=>shave(true,()=>meet(close));
  return root;
}
function build({race=0,cls=0,gear={},simple=false,trade='',town=0}){
  race=Math.min(8,Math.max(0,race|0));cls=Math.min(8,Math.max(0,cls|0));
  if(trades.includes(trade))return makeVillager(race,trade,town);
  const root=new T.Group(),rig=new T.Group();root.add(rig);
  rig.userData.detail=simple?0:2;
  rig.userData.cls=cls;
  const b=part(rig,'torso',0,.97,0),{loft,gem,beam,spike}=b;
  const [m,c,e,g,t,r,plain]=style(cls,gear.chest),[waist,wc,we,wg,wt,wr,wp]=style(cls,gear.waist);
  const robe=cls>=4&&cls<=7,scout=cls===2||cls===3;
  const bright=shade(g,t||r?1.64:1.02),clasp=shade(e,1.16);
  loft(0,0,0,[[-.119,0],[-.093,.335,.222],[.05,.298,.204],[.163,.268,.19],[.307,.302,.222],[.43,.372,.258,0,.008],[.53,.408,.268,0,.01],[.64,.39,.222],[.702,.214,.159],[.708,0]],[ink,c,m,m,m,m,m,m,m],simple?8:16);
  beam(0,.66,0,0,.899,0,.13,.116,tones[race][0]);
  if(simple)loft(0,.135,0,[[-.059,0],[-.057,.312,.224],[.054,.315,.228],[.058,0]],[ink,shade(waist,.54),we]);
  if(simple&&gear.waist){
    gem(0,.135,.209,.122,.108,we);gem(0,.135,.244,.069,.063,(wt||wr)?shade(wg,1.8):wc);
    for(const s of signs)gem(.184*s,.131,.161,.058,.071,we);
  }else if(simple)gem(0,.136,.208,.069,.064,e);
  loft(0,.602,0,[[-.029,0],[-.023,.351,.268],[.025,.374,.26],[.116,.302,.216],[.132,0]],[c,e,c,c]);
  if(simple){
    for(const s of signs){
      b.sweep([[0,.311,.246,.012],[s*.157,.412,.227,.025],[s*.293,.634,.151,.036]],e,5);
      spike(s*.249,.58,.184,s*.027,.439,.263,.031,e);
    }
    gem(0,.481,.243,.126,.161,e,.039);
    gem(0,.481,.27,.083,.116,bright,.044);
    loft(0,.221,0,[[-.016,.305,.219],[.014,.307,.223],[.051,.293,.214]],[e,shade(m,.472)],7);
  }
  if(!simple){
    // Overlapping lames, a folded gorget and an inset sunstone buckle.
    const dark=shade(m,.52);
    loft(0,.135,0,[[-.073,0],[-.07,.324,.232],[-.055,.336,.237],[.042,.325,.237],[.056,.333,.239],[.069,.303,.223],[.072,0]],[ink,we,shade(wc,.665),we,shade(we,.71),dark],16);
    gem(0,.135,.237,.114,.092,we,.036);
    gem(0,.135,.26,.071,.063,(wt||wr)?shade(wg,1.64):waist,.027);
    loft(0,.661,-.018,[[-.045,0],[-.043,.292,.258],[-.024,.316,.261],[.016,.288,.226],[.067,.253,.205],[.091,.247,.193],[.101,0]], [ink,e,c,shade(c,1.19),e,c],16);
    for(let j=0;j<3;j++){
      const w=.29+j*.036,z=.211+j*.022;
      loft(0,.243+j*.079,0,[[-.051,0],[-.044,w,z],[-.027,w+.009,z+.011],[.05,w+.019,z+.011],[.052,0]], [dark,j===2?e:shade(m,1.27),m,dark],14);
    }
    if(plain){
      // One worn strap, a plain buckle and a row of stitches.
      b.sweep([[.22*(1),.63,.17,.034,.016],[.15,.54,.25,.04,.016],[0,.42,.268,.042,.016],[-.17,.29,.215,.04,.016],[-.25,.17,.15,.034,.014]],belt,6);
      gem(.06,.468,.292,.05,.05,e,.018);gem(.06,.468,.302,.026,.026,ink,.014);
      if(!robe)for(const s of signs){
        const x=s*.2;
        loft(x,0,.12,[[-.15,0,0,.03*s],[-.14,.115,.07,.03*s],[.0,.125,.082,.008*s],[.077,.127,.085],[.096,0]],[ink,cut[cls]===METAL?m:c,shade(c,.86),c],10);
      }
    }else for(const s of signs){
      if(scout||cls===7){
        // Flexible leather doublet and a curved crossed baldrick.
        b.sweep([[.194*s,.614,.184,.035],[.136*s,.53,.233,.043],[0,.427,.268,.047],[-.158*s,.325,.213,.038],[-.237*s,.214,.176,.024]],cls===7?shade(m,.65):belt);
        for(let j=0;j<3;j++)gem(s*(.064+.052*j),.51+j*.034,.273-j*.018,.016,.017,e);
      }else b.sweep([[0,.31,.248,.012],[s*.101,.353,.253,.023],[s*.216,.429,.212,.031],[s*.256,.552,.189,.029],[s*.297,.666,.138,.009]],e,8);
      if(!scout&&cls!==7)b.sweep([[0,.425,.264,.011],[s*.134,.481,.26,.019],[s*.241,.557,.227,.018],[s*.272,.637,.168,0]],shade(e,1.2));
      b.sweep([[0,.591,.277,.016],[s*.128,.612,.261,.024],[s*.204,.677,.202,.016],[s*.222,.748,.132,.009]],e);
      for(let j=0;j<4;j++){
        const q=.395+j*.285;
        gem(.329*s*Math.sin(q),.132,.234*Math.cos(q),.023,.03,we,.023);
      }
      // Split tassets curve out over the thighs.
      if(robe)continue;
      const x=s*.215;
      loft(x,0,.136,[[-.218,0,0,.042*s],[-.188,.119,.071,.039*s],[-.159,.137,.081,.027*s],[-.112,.132,.079,.023*s],[-.019,.127,.082,.006*s],[.077,.129,.087],[.096,0]], [dark,e,m,m,m,e],12);
      b.sweep([[x+s*.041,-.177,.216,0],[x+s*.025,-.091,.221,.017],[x,.059,.227,.012]],e);
      gem(x,.021,.228,.031,.036,shade(e,1.13));
      if(cls===3||cls===2)beam(s*.286,.13,.094,s*.34,-.071,.063,.071,.081,belt);
    }
    if(plain);
    else if(cls===0){
      // Sunburst comb on the knight's breastplate.
      b.oval(0,.524,.258,.121,.148,.072,shade(e,.69),10);
      b.oval(0,.524,.308,.093,.111,.038,c,10);
      for(let i=0;i<8;i++){
        const q=PI*i*.25,d=i%2? .141:.189;
        spike(.069*Math.sin(q),.524+.069*Math.cos(q),.323,d*Math.sin(q),.524+d*Math.cos(q),.281,.027,e,.019);
      }
      gem(0,.524,.339,.063,.096,bright,.033);
    }else if(cls===4||cls===1||cls===6){
      const w=cls===4? .079:.121;
      gem(0,.51,.269,w+.016,.168,dark,.036);
      gem(0,.511,.291,w,.146,e,.038);
      gem(0,.514,.311,w*.721,.109,(t||r>1||cls===4)?bright:c,.035);
      gem(0,.538,.344,.023,.053,bright,.009);
      if(cls===4)for(const side of signs)b.sweep([[0,.337,.258,.015],[.097*side,.362,.268,.021],[.152*side,.479,.268,.023],[.139*side,.566,.268,.014],[.074*side,.624,.279,0]],clasp);
    }else if(cls===5){
      b.oval(0,.509,.254,.108,.114,.079,bone,10);
      for(const s of signs){
        gem(.038*s,.498,.323,.043,.037,ink,.013);
        gem(.038*s,.498,.337,.03,.019,bright,.009);
        b.sweep([[.073*s,.545,.28,.043],[.121*s,.577,.267,.035],[.169*s,.68,.249,0]],e);
      }
      for(let j=-2;j<=2;j++)spike(j*.023,.462,.296,j*.021,.398,.291,.02,bone);
    }else if(cls===8){
      loft(0,.493,.258,[[-.143,0],[-.102,.072,.069],[-.05,.101,.073],[.062,.146,.062],[.139,.103,.038],[.142,0]], [bronze,e,shade(m,.524),m,bright],7);
      for(const s of signs){
        gem(s*.056,.51,.322,.031,.022,bright);
        spike(.068*s,.479,.316,.095*s,.376,.332,.019,bone);
      }
    }else{
      gem(0,.441,.293,.082,.097,e,.033);
      gem(0,.443,.313,.056,.067,cls===3?m:bright,.021);
      if(cls===7)for(let j=-3;j<=3;j++){
        const q=j*.618;
        lock(b,[[0,.42,.293,.021],[.118*Math.sin(q),.414+.086*Math.cos(q),.284,.045],[.234*Math.sin(q),.425+.176*Math.cos(q),.234,0]],j%2?e:m);
      }
    }
  }
  if(robe){
    if(simple)loft(0,0,0,[[-.623,0],[-.596,.411,.279,0,-.062],[-.542,.402,.274,0,-.053],[.044,.289,.192],[.077,0]],[ink,e,c,c],7);
    else{
      // Open-front overdress with alternating silk pleats and a woven border.
      const L=cls===7? .557:cls===5? .711:.746,cloth=shade(c).lerp(shade(m),.193);
      const hem=(u,v)=>{
        const depth=1-v,angle=.314+u*(tau-.628),pleat=Math.cos(angle*13)*.023;
        const w=.294+(.08+.089*depth)*depth+pleat,d=.201+.098*depth+pleat;
        const drop=L+.055*Math.sin(4*angle)+.081*Math.cos(angle*2.9);
        return [Math.sin(angle)*w,.079-depth*drop,Math.cos(angle)*d-.048*depth];
      };
      b.patch(32,8,hem,(u,v)=>{
        const edge=v<.04||u<.026||u>.974;
        const f=.872+.236*Math.cos(u*PI*24)+.208*Math.cos(v*PI*4);
        return shade(edge?e:(v<.15?m:cloth),f);
      });
      for(const s of signs)for(let j=0;j<3;j++){
        const q=j*.061;
        b.sweep(Array.from({length:6},(_,i)=>[...hem(s>0?q:1-q,i/5),j===0? .015:j===1? .008:.021]),j===2?m:e);
        if(j<2)gem(...hem(s>0?q:1-q,.121),.031,.057,bright,.033);
      }
    }
  }
  if(robe||cls===1||t){
    // Tabard or stole.
    loft(0,0,.193,[[robe?-.759:-.329,0,0,0,.057],[robe?-.564:-.23,.132,.044,0,.048],[.086,.124,.043],[.086,0]],[e,c,c],6);
    gem(0,robe?-.413:-.14,.283,.061,.102,e,.011);
    if(robe&&!simple){
      gem(0,-.412,.297,.037,.071,bright,.014);
      for(const s of signs)b.sweep([[0,-.361,.286,.011],[.066*s,-.28,.278,.009],[.089*s,-.166,.264,0]],clasp);
    }
    if(!simple)for(const s of signs)b.sweep([[s*.114,.061,.235,.008],[s*.121,robe?-.221:-.118,.25,.011],[s*.118,robe?-.556:-.221,.259,.011],[0,robe?-.72:-.311,.253,.009]],e);
  }
  if(cls===2){
    beam(.186,.144,-.303,-.304,.658,-.348,.093,.123,belt);
    beam(-.236,.591,-.33,-.316,.67,-.351,.131,.13,e);
    for(let j=0;j<3;j++){
      const x=-.484-j*.047,y=.967-j*.033;
      beam(-.251,.606,-.344,x,y,-.35,.012,.014,gold,.013,4);
      spike(x+.083,y-.088,-.35,x,y,-.35,.036,c);
    }
  }
  if(!simple){
    if(cls===3){
      loft(0,.676,0,[[-.094,0],[-.07,.304,.246],[-.007,.341,.265],[.054,.285,.219],[.096,.214,.204],[.106,0]], [ink,c,shade(c,.73),c,shade(c,.912)],12);
      for(const s of signs)b.sweep([[s*.264,.63,.146,.019],[0,.64,.253,.029],[-s*.262,.718,.151,.016]],shade(c,1.48));
    }
    if(!plain&&(cls===5||cls===7||cls===8)){
      for(let i=-3;i<=3;i++)gem(i*.079,.419+i*i*.013,.257-.008*i*i,.043,.046,i%2===0?e:g);
    }
    if(!plain&&(cls===1||cls===6)){
      for(const s of signs)for(let j=0;j<3;j++){
        spike(.023*s,.45+j*.043,.277,(.23+.046*j)*s,.514+j*.047,.225,.027,e,.016);
      }
    }
  }
  b.finish();
  const head=part(b.node,'head',0,.927,.017);
  head.node.scale.set(.792,.707,.801);
  mask(head,race,cls,gear,simple);head.finish();
  const face=simple?null:faceOf(head.node.children.find(n=>n.isMesh),head.marks);
  const back=part(b.node,'cape',0,.626,-.224);
  const [bm,bc,be,bg,bt,br]=style(cls,gear.back);
  const len=gear.back?[1.145,1.25,.942,.987,1.16,1.22,1.239,1.02,1.118][cls]:cls===3||cls===2? .823:.974;
  const point=(u,v,rise=0)=>{
    const spread=.331+.051*v+.023*Math.cos(v*5);
    const folds=Math.cos(u*11+.37*Math.sin(4*v))*(.012+.024*v);
    const edge=1-.111*u*u+.065*Math.cos(PI*2*u)+.04*Math.cos(PI*3*u);
    return [u*spread,.046-len*v*(1+(edge-1)*v*v),-.048-.045*Math.sin(v*PI)-v*.122-folds+.065*u*u-rise];
  };
  if(simple){
    back.loft(0,0,0,[[-len,0,0,0,-.17],[-len+.108,.315,.056,0,-.166],[-len+.15,.348,.057,0,-.154],[-.292,.327,.067,0,-.067],[-.144,.389,.081,0,-.013],[.028,.348,.073],[.061,0]],[be,be,bc,bc,bm,be],8);
    back.gem(0,-.334,-.153,.142,.212,be,.018);
    back.gem(0,-.333,-.169,.096,.152,br||bt?shade(bg,1.6):bm,.017);
  }else{
    // Pleats, velvet lining and woven trim. All appliqué and seam vertices
    // are sampled in the same cloth frame so they follow the folds in motion.
    const u=[-1,-.931,-.87,-.84,...Array.from({length:15},(_,i)=>(i-7)*.103),.84,.87,.931,1];
    const v=[0,.055,.151,.218,.299,.377,.451,.52,.598,.68,.75,.807,.86,.882,.939,.974,1];
    const shadow=shade(bc,.47),golden=shade(be,1.25),gemstone=shade(bg,br||bt?1.73:1.02);
    back.clothPanel(point,u,v,(i,j)=>{
      const edge=Math.min(i,u.length-i);
      if(edge===1||j===15)return be;
      if(edge===2||j===16||j===14)return shadow;
      if(edge===3||j===13)return shade(be,.762);
      return bc;
    });
    const cord=(list,col=be,offset=.012)=>back.sweep(list.map(([x,y,r])=>[...point(x,y,offset),r,r*.72]),col,6);
    const stud=(x,y,w,h,col,z=.021)=>back.gem(...point(x,y,z),w,h,col,.014);
    const crest=cls===0||cls===3, leaf=cls===2||cls===7, wing=cls===1||cls===6;
    for(const s of signs){
      // Linked clasps and hem filigree.
      cord([[0,.172,.009],[s*.216,.146,.013],[s*.46,.106,.015],[s*.77,.041,.014]],golden);
      stud(s*.63,.102,.046,.049,be);stud(s*.63,.102,.022,.032,bm,.039);
      cord([[s*.81,.656,0],[s*.77,.737,.008],[s*.553,.797,.014],[s*.364,.76,.008],[s*.18,.812,0]],be);
      stud(s*.659,.752,.018,.033,be);
      if(crest){
        cord([[s*.49,.295,.012],[s*.28,.387,.032],[s*.085,.493,.027],[-s*.18,.569,.021],[-s*.454,.654,0]],golden,.019);
        cord([[s*.22,.246,.011],[s*.302,.331,.015],[s*.47,.393,.014],[s*.59,.391,0]],be,.034);
        stud(s*.49,.256,.024,.033,golden);
      }
      if(leaf||wing)for(let j=0;j<3;j++){
        const y=.311+j*.083, reach=(wing? .737:.659)-j*.103;
        cord([[s*.036,y+.117,.01],[s*reach*.367,y+.092,.028],[s*reach*.724,y+.053,.024],[s*reach,y-(leaf? .093:.04),0]],j===1?golden:be);
      }
      if(!crest&&!leaf&&!wing){
        cord([[0,.19,.01],[s*.294,.237,.019],[s*.52,.406,.018],[s*.303,.543,.016],[0,.652,.01]],be);
        stud(.496*s,.406,.043,.083,be);stud(.496*s,.406,.024,.056,gemstone,.037);
      }
      cord([[s*.416,.497,0],[s*.299,.583,.011],[s*.117,.632,.014],[0,.74,0]],golden,.018);
    }
    stud(0,.423,.116,.199,shadow,.024);
    stud(0,.408,.097,.18,be,.041);
    stud(0,.401,.063,.119,bm,.058);
    stud(0,.398,.037,.072,gemstone,.072);
    stud(0,.648,.024,.047,gemstone);
  }
  back.finish();
  let cloth;
  if(!simple){
    const attr=back.node.children[0].geometry.attributes.position;
    attr.setUsage(T.DynamicDrawUsage);
    const base=attr.array.slice(),wave=new Float32Array(base.length);
    for(let i=0;i<base.length;i+=3){
      const t=Math.max(0,-base[i+1]/len),phase=6.5*t-4.1*base[i];
      wave[i]=t*t;wave[i+1]=Math.cos(phase)*t*t;wave[i+2]=Math.sin(phase)*t*t;
    }
    cloth={attr,base,wave};
    back.node.children[0].geometry.computeBoundingSphere();
    back.node.children[0].geometry.boundingSphere.radius+=.204;
  }
  const banner=gear.back,charms=simple||!banner?null:banner.look==='shardclasp'||banner.shards!=null?backOf(part,b.node,0,[],Math.max(1,Math.min(8,banner.shards||1))):bt?backOf(part,b.node,bt,[bm,bc,be,dye(bg,GLOW)]):null;
  const limbs=signs.map(s=>({...makeLeg(rig,cls,gear,s,simple),...makeArm(b.node,cls,gear,s,simple)}));
  proportion(rig,head.node,race);
  if(gear.back?.hidden)back.node.visible=false;
  Object.defineProperty(root.userData,'rig',{value:{rig,cls,body:b.node,head:head.node,cape:back.node,cloth,charms,limbs,face}});
  animateModel(root,0,false,0);
  settle(root,simple?.5:.64);
  struck(root);
  if(simple)acquaint(root,root.userData.rig,p=>mask(p,race,cls,gear,false));
  return root;
}

const hides=[
 ['#5b6080','#302943','#eac998','#f9af54'],['#a84b24','#552135','#ffdf90','#ff903e'],
 ['#99bed8','#384e77','#f1fdff','#5bf4ff'],['#7254ae','#30244e','#b7a3ff','#ec6cff'],
 ['#c2823e','#713433','#ffe7a1','#fed24a'],['#57936d','#1f4853','#c5da80','#99ff4b'],
 ['#69404a','#281c31','#de6536','#ff5b00'],['#dec186','#32659f','#ffedb0','#50e8ff']
];

function golem(body,head,rig,boss,main,dark,pale,lit){
  const stone=shade(main,.633),crack=shade(dark,.7);
  body.oval(0,.033,0,.402,.343,.24,crack,6);
  body.loft(0,.151,0,[[-.032,0],[.049,.377,.254],[.23,.481,.334],[.437,.651,.319],[.551,.459,.302],[.571,0]],[crack,stone,main,main,stone],7);
  body.gem(0,.462,.272,.203,.252,dark);
  for(const s of signs)for(let j=0;j<3;j++){
    const h=.319+j*.098;
    body.sweep([[.202*s,h-.049,.289,.014],[.334*s,h-.009,.309,.028],[.412*s,h+.053,.209,.019],[.551*s,h+.073,.074,0]],j===1?pale:stone);
  }
  body.gem(0,.462,.359,.141,.178,lit);
  // The buried sentinel has a stone harness around its exposed core.
  const brass=boss?gold:pale;
  for(const s of signs){
    body.sweep([[0,.219,.278,.021],[.156*s,.249,.295,.039],[.266*s,.423,.28,.047],[.321*s,.593,.28,.04],[.516*s,.699,.112,0]],brass,6);
    body.sweep([[0,.644,.31,.018],[.186*s,.616,.326,.031],[.334*s,.581,.297,.024],[.514*s,.489,.21,0]],stone,6);
    body.gem(.288*s,.497,.338,.068,.087,lit);
    body.gem(.152*s,.14,.241,.06,.09,main);
    if(boss){
      for(let j=0;j<3;j++){
        const x=.309+.068*j,z=-.192+j*.092;
        body.sweep([[x*s,.49,z,.12],[s*(x+.032),.713,z-.097,.09],[s*(x+.138),.998-j*.084,z-.178,0]], [stone,j===1?lit:pale],6);
      }
      for(let j=0;j<5;j++)body.gem(.416*Math.sin((j+1)*.299)*s,.06,.237*Math.cos((j+1)*.299),.041,.086,j===2?brass:lit);
    }
  }
  if(boss){
    for(let j=0;j<14;j++){
      const q=j*PI/7;
      body.gem(.199*Math.cos(q),.464+.221*Math.sin(q),.374,.022,.032,j%2?lit:brass);
    }
    body.loft(0,.009,0,[[-.145,0],[-.138,.4,.25],[-.099,.429,.261],[-.026,.422,.26],[.015,.432,.264],[.039,0]], [crack,brass,main,brass,stone],12);
  }
  head.oval(0,0,0,.293,.266,.225,dark,6);
  head.loft(0,.092,0,[[-.099,0],[-.051,.291,.278],[.083,.328,.289],[.23,.173,.182],[.248,0]],main,7);
  head.gem(0,-.036,.235,.247,.109,ink,.044);
  head.gem(0,-.046,.269,.077,.132,stone,.047);
  head.gem(0,.141,.277,.054,.078,lit,.02);
  for(const s of signs){
    head.sweep([[0,.004,.288,.015],[s*.139,.044,.271,.035],[s*.262,.144,.157,.062],[s*.413,.251,-.086,0]],brass,6);
    head.gem(s*.214,-.066,.17,.062,.123,stone);
    head.sweep([[.023*s,-.038,.269,.011],[.092*s,-.028,.276,.031],[.149*s,-.003,.243,.02],[.216*s,.037,.171,0]],lit);
    head.sweep([[.048*s,-.04,.239,.021],[.111*s,-.084,.207,.048],[.124*s,-.128,.193,.029],[.095*s,-.197,.186,0]],brass);
    head.gem(.088*s,.086,.265,.024,.047,brass,.019);
    if(boss){
      head.sweep([[s*.176,.18,.079,.107],[s*.253,.293,.071,.077],[s*.314,.391,-.087,.046],[s*.314,.521,-.239,0]], [brass,pale,lit],7);
      for(let j=0;j<3;j++)head.gem(s*(.038+.052*j),-.128,.224-.021*j,.029,.096-.012*j,brass,.04);
    }
  }
  if(boss){
    head.gem(0,.154,.271,.091,.137,stone);
    head.gem(0,.154,.298,.051,.092,lit);
    head.gem(0,.297,.134,.103,.197,brass);
  }
  const limbs=signs.map(s=>{
    const leg=part(rig,'rock leg',s*.232,.747,0);
    leg.beam(0,0,0,.064*s,-.458,-.051,.173,.152,dark);
    leg.loft(.062*s,0,.037,[[-.747,0],[-.747,.234,.275],[-.613,.253,.307],[-.314,.207,.19],[-.215,.145,.159],[-.213,0]],[crack,stone,main,stone,crack],6);
    leg.gem(.06*s,-.306,.142,.187,.204,main);
    leg.gem(.06*s,-.322,.209,.083,.116,lit);
    if(boss){
      leg.loft(.061*s,-.462,0,[[-.072,0],[-.05,.246,.253],[-.024,.252,.261],[.037,.243,.253],[.069,.241,.251],[.074,0]], [stone,brass,main,brass,dark],9);
      for(let i=-1;i<=1;i++)leg.gem(.063*s+.114*i,-.637,.29,.086,.105,stone);
    }
    leg.finish();
    const arm=part(body.node,'rock fist',s*.59,.424,0);
    arm.beam(0,0,0,.207*s,-.452,0,.157,.14,dark);
    arm.oval(.054*s,.034,0,.329,.264,.301,main,6);
    arm.spike(.063*s,.164,-.065,.266*s,.466,-.196,.114,boss?gold:pale);
    for(let j=0;j<3;j++){
      const z=.157-.121*j;
      arm.sweep([[.11*s,.068,z,.116],[.279*s,.121,z,.091],[.412*s,.218-j*.027,z-.089,0]], [stone,j===1?brass:main],6);
    }
    arm.gem(.241*s,-.486,.294,.15,.173,crack,.043);
    arm.gem(.241*s,-.492,.337,.092,.109,lit,.032);
    arm.loft(.21*s,-.438,.034,[[-.388,0],[-.346,.224,.217],[-.207,.264,.291],[-.178,.26,.276],[.052,.207,.21],[.101,0]],[stone,main,lit,stone,dark],6);
    for(let j=0;j<3;j++){
      const xx=(.103+.103*j)*s;
      arm.loft(xx,-.699,.151,[[-.145,0],[-.112,.069,.088],[-.04,.076,.116],[.056,.07,.083],[.078,0]], [crack,stone,main,dark],5);
    }
    arm.gem(.083*s,.075,.264,.113,.158,brass);
    arm.gem(.083*s,.077,.308,.068,.112,lit);
    if(boss){
      arm.loft(.226*s,-.39,.035,[[-.159,0],[-.137,.26,.265],[-.096,.273,.267],[.039,.218,.235],[.058,.223,.247],[.071,0]], [dark,brass,main,brass,dark],10);
      arm.gem(.218*s,-.484,.295,.092,.157,lit);
      for(let j=0;j<4;j++){
        const z=.183-j*.115;
        arm.sweep([[.087*s,.047,z,.107],[.235*s,.183,z-.032,.075],[.409*s,.337-j*.047,z-.074,0]], [main,j===1?lit:pale],7);
      }
    }
    arm.finish();
    return {leg:leg.node,arm:arm.node};
  });
  return limbs;
}

// A continuous animal outline runs from rump to neck, with a raised
// shoulder blade, tucked abdomen, dark saddle and light countershading.
function pelt(p,sections,m,d,c,sides){
  m=dye(m,FUR);const rows=sections.length-1,upper=shade(m).lerp(shade(d),.482),lower=shade(c,.734);
  p.patch(sides,rows,(u,v)=>{
    const [z,y,w,h]=sections[Math.round(v*rows)],q=tau*u;
    return [-w*Math.sin(q),y+h*Math.cos(q),z];
  },(u,v)=>{
    const h=Math.cos(tau*u)+.103*Math.sin(v*9+u*15),fur=shade(m);
    if(h>.24)fur.lerp(upper,(h-.24)*1.07);
    if(h<-.231)fur.lerp(lower,Math.min(1,(-h-.231)*1.55));
    return fur.multiplyScalar(.892+.112*Math.cos(u*25-v*11));
  },true);
}
function beastHead(p,kind,boss,m,d,c,g){
  const {oval,spike,sweep,gem,loft}=p,boar=kind===1,reptile=kind===2||kind===4;
  const u=boar? .312:reptile? .247:.256,n=boss?14:9;
  pelt(p,[[-.291,.006,.006,.007],[-.213,.012,u*.771,.188],[-.099,.017,u*.978,.251],[.013,.011,u,.266],[.125,-.008,u*.924,.25],[.198,-.019,u*.841,.194],[.258,-.028,u*.721,.129],[.325,-.031,u*.542,.093],[.409,-.034,u*.483,.082],[.472,-.034,u*.402,.061],[.505,-.049,.024,.027]],m,d,boar?m:c,n);
  pelt(p,[[.078,-.141,u*.503,.044],[.201,-.163,u*.696,.083],[.339,-.172,u*.495,.059],[.444,-.152,u*.347,.044],[.464,-.144,.011,.016]],d,ink,c,boss?12:7);
  if(boar){
    oval(0,-.042,.463,.163,.115,.077,'#ba615a',7);
    for(const s of signs)oval(s*.063,-.032,.519,.038,.047,.021,ink,5);
  }else if(!reptile){
    loft(0,-.002,.47,[[-.053,0],[-.012,.087,.057],[.029,.092,.057],[.054,.043,.037],[.061,0]],ink,7);
    for(const s of signs)gem(.04*s,.013,.521,.019,.009,'#42425c',.008);
  }
  for(const s of signs){
    const x=u*.627*s,z=.238;
    // Eyeballs face out along the wedge of the muzzle.
    gem(x,.054,z,.057,.057,ink,.061);
    gem(x,.052,z+.029,.044,.034,g,.043);
    gem(x+s*.013,.053,z+.062,.013,.027,ink,.014);
    gem(x+s*.002,.067,z+.067,.008,.009,bone);
    lock(p,[[x*.49,.081,.279,.009],[x*.92,.092,.232,.034],[x*1.239,.128,.143,.045],[u*1.043*s,.133,.023,.013],[u*1.128*s,.173,-.061,0]],d);
    if(reptile){
      sweep([[s*.127,.15,.069,.091],[s*.165,.247,-.034,.082],[s*.203,.337,-.178,.053],[s*.253,.386,-.371,0]],[m,d,c],boss?10:6);
      spike(s*.175,.019,-.054,s*.324,.148,-.322,.112,m,.079);
      for(let i=0;i<4;i++)spike(s*(.114+.014*i),-.082,.399-i*.062,s*(.122+.019*i),-.181-(i%2)*.038,.391-i*.062,.031,bone);
      gem(s*.078,.005,.402,.025,.021,d,.036);
      lock(p,[[.063*s,.042,.272,.026],[.076*s,.053,.336,.024],[.084*s,.043,.418,.017],[.063*s,.012,.447,0]],d);
    }else{
      const tip=boar? .417:.287,top=boar? .289:.459;
      lock(p,[[x*.62,.129,-.066,.114],[x*.986,.197,-.054,.107],[s*tip*.864,top*.752,-.069,.067],[s*tip,top,-.111,0]],d,7);
      lock(p,[[x*.83,.172,.03,.021],[x*1.083,.234,.017,.059,.022],[s*tip*.853,top*.736,-.016,.034,.022],[s*tip*.964,top*.918,-.072,0]],boar?'#c28678':shade(c,.591),6);
      // Flared back-swept cheek guards and jaw ruff.
      for(let j=0;j<(boar?2:3);j++){
        const y=.113-j*.066,w=u+j*.016;
        lock(p,[[x*.869,y,.179,.049],[w*.86*s,y-.021,.089,.075],[w*s,y-.063,-.004,.073],[s*(w+.035),y-.089,-.106,.047],[s*(w+.067),y-.162,-.213,0]],j===1?shade(c,.736):j===2?shade(m,1.196):m,boss?8:5);
      }
      if(boar){
        sweep([[s*.154,-.163,.228,.067],[s*.224,-.152,.354,.067],[s*.276,-.102,.41,.058],[s*.31,.012,.461,.039],[s*.283,.141,.501,.022],[s*.224,.207,.501,0]], [bronze,'#d4a369',bone,bone,bone],boss?9:7);
      }else{
        spike(s*.118,-.086,.362,s*.126,-.218,.38,.029,bone);
        spike(s*.128,-.097,.299,s*.137,-.164,.309,.019,bone);
      }
    }
    if(boss){
      // Ridged crown horns and side gills.
      sweep([[x,.14,.109,.086],[s*.307,.217,.063,.088],[s*.362,.296,-.015,.071],[s*.376,.347,-.061,.074],[s*.384,.431,-.183,.058],[s*.368,.46,-.216,.05],[s*.342,.557,-.368,0]], [d,gold,bronze,gold,bronze,bone],10);
      for(let j=0;j<3;j++){
        const y=.108-j*.081;
        sweep([[s*.181,y,.038,.07],[s*.295,y+.032,.016,.068],[s*.401,y+.059,-.092,.039],[s*.511,y+.136,-.24,0]], [d,j===1?gold:m,j===1?bone:c],7);
      }
      for(let j=0;j<3;j++)gem(x*(.541+.236*j),.181+.018*j,.224-.041*j,.044,.059,j%2?g:gold);
    }
  }
  if(boss){
    gem(0,.193,.218,.126,.175,gold);
    gem(0,.195,.255,.084,.141,g);
    for(let j=0;j<3;j++)gem(0,.104-j*.043,.264+j*.057,.038-j*.008,.045,gold);
  }
}
function beastLegs(body,rig,kind,boss,m,d,c,g){
  const legs=[],boar=kind===1,reptile=kind===2,dragon=kind===4;
  const h=body.node.position.y;
  for(const x of signs)for(const z of signs){
    const arm=reptile&&z===1;
    const y=arm?h+.141:h-.012;
    const leg=part(rig,arm?'talon':'paw',x*(boar ? .259:reptile ? .182:.217),y,z*(reptile ? .256:.391));
    if(arm){
      leg.beam(0,0,0,.096*x,-.249,-.09,.081,.052,m);
      leg.beam(.096*x,-.249,-.09,.112*x,-.321,.136,.052,.036,d);
      leg.spike(.112*x,-.321,.136,.127*x,-.471,.179,.049,bone);
    }else{
      const hind=z<0,knee=hind? .106:-.052,ankle=hind?-.098:.023;
      const w=dragon? .171:boar? .122:hind? .131:.109;
      // Stationary pads, powerful haunches and a narrow canine hock.
      leg.loft(0,0,0,[[-y+.058,0,0,x*.023,.054],[-y+.104,w*.539,w*.68,x*.028,.043],[-y*.748,w*.537,w*.622,x*.03,ankle*.76],[-y*.629,w*.636,w*.76,x*.034,ankle],[-y*.484,w*.627,w*.741,x*.038,knee*.32],[-y*.397,w*.856,w*.923,x*.041,knee],[-y*.278,w*1.094,w*1.316,x*.038,knee*.865],[-y*.103,w*1.2,w*1.479,x*.024,knee*.482],[.065,w*1.093,w*1.301,0,0],[.136,w*.683,w*.841],[.184,0]], [ink,d,d,shade(m,.516),shade(m,.671),shade(m,.838),m,m,m,m],boss?10:7);
      leg.loft(.023*x,-y,.066,[[.002,0],[.004,w,.124,0,.037],[.045,w*1.037,.143,0,.023],[.111,w*.769,.111,0,.006],[.163,0]], [ink,boar?ink:d,boar?d:shade(m,.663),d],boss?10:7);
      if(!boar)for(let i=-1;i<=1;i++){
        const xx=.023*x+i*w*.55;
        leg.spike(xx,-y+.053,.153,xx+i*.019,-y+.011,i===0? .253:.229,.031,reptile||dragon||boss?bone:ink);
      }
      if(!hind&&!boar){
        lock(leg,[[.071*x,.05,.032,.078],[.127*x,-.081,.012,.091],[.136*x,-.16,-.039,.074],[.157*x,-.257,-.102,0]],shade(m,.847),5);
      }
      if(boss){
        leg.loft(.036*x,-y*.69,ankle,[[-.077,0],[-.06,w*.748,w*.819],[-.034,w*.8,w*.861],[.036,w*.823,w*.872],[.063,w*.803,w*.831],[.071,0]], [d,gold,m,gold,d],10);
        leg.gem(.036*x,-y*.69,ankle+.111,.049,.071,g);
        leg.gem(.046*x,-y*.401,knee+.122,.087,.122,c);
        for(let i=-1;i<=1;i++)leg.oval(.043*x+i*w*.546,-y+.068,.166,w*.406,.068,.091,shade(m,.68),7);
      }
    }
    leg.finish();legs.push(leg.node);
  }
  return legs;
}
function wing(body,s,main,dark,lit,boss){
  const b=part(body,'wing',.207*s,.242,-.021);
  const elbow=[.662*s,.56,-.129],tip=[1.388*s,.726,-.825];
  b.sweep([[0,0,0,.105],[.249*s,.217,-.098,.086],[.481*s,.4,-.114,.074],[...elbow,.087],[.89*s,.641,-.291,.064],[1.161*s,.706,-.53,.051],[...tip,.026]],dark,boss?10:7);
  b.sweep([[...elbow,.064],[.73*s,.701,-.098,.051],[.702*s,.85,.01,0]],bone,7);
  const fan=[tip,[1.246*s,.189,-1.122],[.929*s,.021,-1.274],[.521*s,-.163,-1.019],[.034*s,-.157,-.593],[0,0,0]];
  for(let i=0;i<fan.length-1;i++){
    const A=fan[i],B=fan[i+1],col=shade(main,i%2? .83:1.13);
    // A flexible fan, scalloped toward each wing finger.
    function web(t,r){
      const q=4*t*(1-t),v=r*(1-.162*q*r);
      const p=elbow.map((x,j)=>x*(1-v)+v*((1-t)*A[j]+t*B[j]));
      p[0]+=s*.037*r*(1-r);
      p[1]+=.172*r*(1-r)*(1-q*.74);
      p[2]-=.106*q*(1-r)*r;
      return p;
    }
    const n=boss?8:4,rows=boss?5:3;
    const membrane=(a,c,d,color)=>s>0?b.tri(a,c,d,color):b.tri(d,c,a,color);
    for(let j=1;j<=rows;j++)for(let k=1;k<=n;k++){
      const u=(k-1)/n,v=k/n,r=(j-1)/rows,q=j/rows;
      const a=web(u,r),c=web(v,r),d=web(v,q),e=web(u,q);
      const fill=shade(col,(.521+.584*q)*(.733+.29*Math.sin(PI*(u+v)*.5)));
      if(j>1)membrane(a,c,d,fill);
      membrane(a,d,e,fill);
    }
    if(i>0)b.sweep([[...elbow,.047],[...web(0,.49),.032],[...web(0,.88),.021],[...A,.012]],dark,boss?8:5);
    if(boss){
      b.sweep(Array.from({length:n+1},(_,j)=>[...web(j/n,1),.012]),lit,5);
      b.spike(...web(0,.94),...web(0,1.119),.033,bone);
    }
  }
  b.finish();
  return b.node;
}
// Pack animals share one set of buffers. A clone keeps its own joints, so
// twenty wolves cost the memory of one and appear without a build pause.
const litters=new Map();
export function makeBeast(kind=0,region=0,boss=false,name=''){
  kind=Math.max(0,Math.min(4,kind|0));region=Math.max(0,Math.min(7,region|0));
  const signature=boss&&keeperKinds[name]?name:name==='Cairnmaw'&&boss?'cairnmaw':kind===0&&!boss&&(region===0||region===4)?region?'goldmane':'briarwolf':'';
  const key=signature||kind+'/'+region+'/'+!!boss;
  let mould=litters.get(key);
  if(!mould){
    mould=buildBeast(kind,region,boss,signature);
    settle(mould.root);
    mould.root.traverse(o=>{if(o.isMesh)o.geometry.dispose=()=>{}});
    litters.set(key,mould);
  }
  const twin=new Map(),copy=node=>{
    const c=node.clone(false);twin.set(node,c);
    for(const child of node.children)c.add(copy(child));
    return c;
  };
  const root=copy(mould.root),f={};
  for(const [k,v] of Object.entries(mould.rig))f[k]=Array.isArray(v)?v.map(n=>n.isObject3D?twin.get(n):Object.fromEntries(Object.entries(n).map(([a,b])=>[a,twin.get(b)]))):v?.isObject3D?twin.get(v):v;
  // The mould has already been posed. Each animal keeps its own stride.
  for(const k of ['flow','lastTime','gait','beat'])delete f[k];
  Object.defineProperty(root.userData,'rig',{value:f});
  animateModel(root,0,false,0);
  struck(root);
  return root;
}
function buildBeast(kind,region,boss,signature){
  const root=new T.Group(),rig=new T.Group();root.add(rig);
  if(signature){
    rig.userData.detail=boss?2:1;
    const [m,d,c,hue]=hides[region],tools={part,lock,pelt,legs:beastLegs};
    const f=keeperKinds[signature]?keeperKinds[signature](tools,rig):signature==='cairnmaw'?cairnmaw(tools,rig):briarwolf(tools,rig,m,d,c,shade(dye(hue,GLOW),1.5),signature==='goldmane');
    const made={root,rig:{kind:signature==='cairnmaw'?4:kind,...f,rig,beast:true,signature,body:f.body.node,head:f.head.node}};
    Object.defineProperty(root.userData,'rig',{value:made.rig});
    animateModel(root,0,false,0);
    return made;
  }
  const [m,d,c,hue]=hides[region].map((v,i)=>i<3?dye(v,kind===3?[.16,0,0]:kind===2||kind===4?[.3,0,.1]:FUR):v),g=shade(dye(hue,GLOW),1.6);
  const k=+kind||0,boar=k===1,raptor=k===2,stone=k===3,dragon=k===4;
  const y=stone ? .772:raptor ? .969:dragon ? .854:boar ? .676:.729;
  rig.userData.detail=boss?2:1;
  const body=part(rig,'body',0,y,0);
  const head=part(body.node,'head',0,stone ? .847:raptor ? .493:dragon ? .432:boar ? .074:.238,stone ? .141:boar ? .54:.642);
  let limbs=null,legs=null,tail=null,wings=null;
  if(stone)limbs=golem(body,head,rig,boss,m,d,c,g);
  else{
    const bulk=boar?1.23:dragon?1.159:1, neck=head.node.position.y;
    const lift=neck*.282;
    pelt(body,[[-.754,.066,.012,.012],[-.697,.052,.156*bulk,.162*bulk],[-.568,.041,.254*bulk,.239*bulk],[-.416,.041,.288*bulk,.278*bulk],[-.293,.091,.257*bulk,.231*bulk],[-.146,.098,.241*bulk,.221*bulk],[.036,.064,.267*bulk,.266*bulk],[.196,.035,.306*bulk,.327*bulk],[.356,.042,.327*bulk,.351*bulk],[.469,lift,.301*bulk,.313*bulk],[.552,neck*.611,.242*bulk,.273*bulk],[.677,neck*.837,.161*bulk,.201*bulk],[.739,neck,.017,.021]],m,d,c,boss?14:9);
    if(raptor||dragon){
      body.sweep([[0,.071,.287,.26*bulk],[0,neck*.511,.453,.251*bulk],[0,neck*.871,.512,.236*bulk],[0,neck,.665,.157*bulk]],m,boss?10:7);
      for(let j=0;j<(boss?7:4);j++){
        const f=(j+1)/(boss?8:5),z=.452+f*.207;
        body.loft(0,neck*(f-.32),z,[[-.082,0],[-.041,.147,.086],[.038,.191,.089],[.061,.173,.073],[.073,0]], [d,shade(c,.814),c,d],boss?8:5);
      }
    }
    beastHead(head,k,boss,m,d,c,g);
    const count=boar?4:raptor||dragon?5:3;
    for(let j=0;j<count;j++){
      const z=.421-j*.139,top=.374-(.202*z*z)+(boar? .084:0)+(raptor||dragon? .446*z:0);
      if(raptor||dragon){
        body.sweep([[0,top-.142,z,.077,.143],[0,top-.02,z-.042,.082,.102],[0,top+.077,z-.116,.046,.071],[0,top+.17,z-.236,0]], [m,j%2&&dragon?g:d,j%2&&dragon?c:d],boss?9:5);
      }else{
        const h=top+(boar? .161:.081)-.013*j;
        lock(body,[[0,top-.134,z,.14],[0,top-.032,z-.063,.131],[0,h-.076,z-.191,.087],[0,h-.021,z-.273,.038],[0,h,z-.389,0]],shade(d,.834+.126*(j%3)),5);
      }
    }
    if(k===0||dragon||boar)for(const s of signs)for(let i=0;i<(boar?2:3);i++){
      const y=.274-.095*i,z=.493-.013*i,f=boar?1.158:1;
      lock(body,[[.085*s*f,y,z,.087],[.179*s*f,y+.009,z-.084,.108],[.256*s*f,y-.034,z-.182,.122],[.309*s*f,y-.083,z-.321,.087],[.35*s*f,y-.148,z-.461,0]],i===2?shade(c,.636):i===1?m:shade(m,.846),boss?8:5);
    }
    if(k===0)for(const s of signs){
      lock(body,[[s*.14,.182,.561,.054],[s*.18,.089,.548,.106],[s*.151,-.028,.564,.117],[s*.123,-.231,.487,.061],[s*.069,-.366,.41,0]],shade(c,.86),6);
    }
    const a=part(body.node,'tail',0,.008,-.541);tail=a.node;
    if(boar){
      a.beam(0,.098,0,.054,.153,-.261,.041,.022,d);
      a.gem(.054,.127,-.261,.045,.081,m);
    }else if(dragon||raptor){
      a.sweep([[0,0,0,.197],[.037,-.069,-.32,.146],[.056,-.088,-.567,.107],[.026,-.064,-.778,.072],[-.044,.012,-.977,.045],[-.178,.188,-1.176,0]], [m,m,m,d,c],boss?10:7);
      for(let i=0;i<3;i++)a.spike(0,.067-i*.031,-.169-i*.199,0,.216-i*.043,-.327-i*.202,.062,dragon?g:c);
    }else{
      lock(a,[[0,.047,-.032,.091],[0,.067,-.179,.106],[0,.027,-.323,.135],[0,-.017,-.477,.158],[0,-.051,-.632,.134],[0,-.039,-.791,.089],[0,.023,-.923,0]],m,8);
      lock(a,[[0,-.07,-.505,.089],[0,-.062,-.649,.116],[0,-.047,-.796,.103],[0,.013,-.957,.062],[0,.121,-1.095,0]],c,7);
      for(const s of signs)lock(a,[[s*.035,.056,-.223,.076],[s*.073,.014,-.414,.088],[s*.092,-.061,-.511,.071],[s*.147,-.137,-.692,0]],shade(d,1.31),5);
    }
    a.finish();
    legs=beastLegs(body,rig,k,boss,m,d,c,g);
    if(dragon)wings=signs.map(s=>wing(body.node,s,m,d,g,boss));
  }
  if(k===0){rig.scale.set(.869,1,.992);head.node.scale.set(.961,.942,1.073)}
  if(boar)head.node.scale.set(1.06,1.049,1.112);
  if(boss){
    for(const s of signs){
      body.gem(.281*s,.237,.333,.169,.243,gold);
      body.gem(.318*s,.237,.371,.137,.186,g);
    }
    rig.scale.setScalar(stone?2.49:dragon||raptor?2.35:3.05);
  }
  if(!boss)growth({part,lock},body,head,region,k);
  body.finish();head.finish();
  const made={root,rig:{rig,beast:true,kind:k,body:body.node,head:head.node,legs,limbs,tail,wings}};
  Object.defineProperty(root.userData,'rig',{value:made.rig});
  animateModel(root,0,false,0);
  return made;
}

// How the figure is really moving. Speed comes from the ground it covers, so
// cadence follows a stroll, a jog or a charge and feet keep pace with the road.
// Turning banks the body, setting off throws the weight forward, and stopping
// rocks it back. A pause or jump in time clears everything.
const running=speed=>Math.min(1,Math.max(0,(speed-1.6)/2.2));
function flow(f,model,time,dt,moving){
  const s=f.flow??={phase:0,speed:0,bank:0,bankV:0,surge:0,surgeV:0,x:0,y:0,z:0,yaw:0,ready:0,side:0,way:1,climb:0};
  const p=model.position,usual=f.beast?3.4:7.6;
  if(dt<=0||dt>.25){
    if(dt!==0){s.phase=time*(f.beast?9.1:11.31)}
    s.speed=moving?usual:0;s.bank=s.bankV=s.surge=s.surgeV=0;s.ready=s.side=s.climb=0;s.way=1;
  }else{
    const gone=Math.hypot(p.x-s.x,p.z-s.z)/dt,turned=model.rotation.y-s.yaw;
    // A preview runs on the spot. A teleport is not a sprint.
    const seen=!moving?0:gone<.05||gone>14?usual:gone;
    const pushed=(seen-s.speed)/usual;
    s.speed+=(seen-s.speed)*(1-Math.exp(-dt*12));
    const yawRate=Math.atan2(Math.sin(turned),Math.cos(turned))/dt;
    const n=dt>.04?2:1,h=dt/n;
    for(let i=0;i<n;i++){
      const bank=moving?Math.max(-.3,Math.min(.3,-yawRate*.045)):0;
      s.bankV+=((bank-s.bank)*130-s.bankV*17)*h;s.bank+=s.bankV*h;
      const surge=Math.max(-1,Math.min(1,pushed*1.6))*.2;
      s.surgeV+=((surge-s.surge)*150-s.surgeV*15)*h;s.surge+=s.surgeV*h;
    }
    const boss=f.beast&&f.rig.scale.y>1.9;
    let rate=f.ridden?3.8+s.speed*.84:f.beast?(boss?3.2+s.speed*.95:4.6+s.speed*2.05):4.4+s.speed*1.06;
    // A run turns over faster than a walk, so that no stride is longer than the leg.
    if(!f.beast&&model.userData.figure)rate+=(7+s.speed*.92-rate)*running(s.speed);
    // How far the ground passes under the hips, in leg lengths' own units, for each radian of the gait.
    s.pass=s.speed/(rate*f.rig.scale.z*model.scale.z);
    // Legs go where the hero is going, even while the shoulders stay on the enemy. Past side-on they step backwards.
    let side=0,way=1,climb=0;
    if(!f.beast&&moving&&gone>1&&gone<14){
      side=Math.atan2(p.x-s.x,p.z-s.z)-model.rotation.y;side=Math.atan2(Math.sin(side),Math.cos(side));
      if(Math.abs(side)>(s.way<0?1.45:1.85)){side-=Math.sign(side)*PI;way=-1}
      side=Math.max(-1.15,Math.min(1.15,side));climb=Math.max(-.55,Math.min(.55,(p.y-s.y)/dt/gone));
    }
    s.side+=(side-s.side)*(1-Math.exp(-dt*15));s.way+=(way-s.way)*(1-Math.exp(-dt*18));s.climb+=(climb-s.climb)*(1-Math.exp(-dt*9));
    s.phase+=dt*rate*s.way;
    s.ready+=((model.userData.ready?1:0)-s.ready)*(1-Math.exp(-dt*7));
  }
  s.x=p.x;s.y=p.y;s.z=p.z;s.yaw=model.rotation.y;
  return s;
}
// Where one foot is in a run. While it is down it moves back exactly as fast as the ground does,
// so it never slides. In the air it trails, tucks under the hips and reaches for the next step.
const landed={aft:0,up:0,toe:0};
function footfall(step,side,now){
  const quick=Math.min(1,Math.max(0,(now.speed-3.8)/3.8)),down=.44-.12*quick,turn=step/(2*PI)+(side>0?0:.5),u=turn-Math.floor(turn+.5);
  const travel=Math.min(1.04,2*PI*down*(now.pass||0)),front=travel*.42,rear=travel*.58;
  if(Math.abs(u)<=down/2){
    const q=u/down+.5;
    landed.aft=-front+travel*q;landed.up=0;landed.toe=-.14*(1-q)**3+.62*Math.max(0,(q-.55)/.45)**2;
  }else{
    const air=1-down,q=(u<0?u+1-down/2:u-down/2)/air,q2=q*q,q3=q2*q,pull=travel/down*air;
    landed.aft=(2*q3-3*q2+1)*rear+(q3-2*q2+q)*pull*.4-(-2*q3+3*q2)*front+(q3-q2)*pull*.5;
    const high=Math.sin(PI*q**.8);
    landed.up=(.2+.24*quick)*high*high**.25;landed.toe=(.62+.75*quick*Math.sin(PI*Math.min(1,q*1.5)))*(1-q)-.14*q;
  }
  return landed;
}
export function animateModel(model,time=0,moving=false,attack=0){
  const f=model?.userData?.rig;if(!f)return;
  const {rig,body,head,cape,limbs,legs,wings,tail,cls}=f;
  // Ease into the gait. Keep phase continuous when the joystick is released.
  const dt=time-(f.lastTime??0);f.lastTime=time;
  const goal=moving?1:0;
  const gait=f.gait=dt<=0||dt>.25?goal:goal+((f.gait??0)-goal)*Math.exp(-dt*(moving?19:11));
  const now=flow(f,model,time,dt,moving),pace=f.beast?Math.min(1,.42+now.speed*.2):Math.min(1,.34+now.speed*.092);
  const step=now.phase,stride=gait*pace*Math.sin(step),ready=now.ready*(1-gait*.7);
  const breath=Math.sin(time*2.398),a=Math.sin(Math.min(1,Math.max(0,attack))*PI);
  // A short wind-up, accelerating contact and slower recovery.
  const wind=Math.sin(PI*Math.min(1,Math.max(0,attack/.435)));
  const snap=Math.sin(PI*Math.min(1,Math.max(0,(attack-.268)/.732)));
  const lean=snap*snap-.317*wind*wind;
  // Sculpted people have longer legs than the old shapes, and a run of their own:
  // the hips sink over the planted foot and rise between steps.
  const tall=!f.beast&&!!model.userData.figure,go=tall?gait*Math.min(1,pace*1.1)*running(now.speed):0;
  const bob=(.092*stride*stride-.038*gait)*(1-go)+go*(.055*Math.sin(step)**2-.075)+.006*breath*(1-gait);
  rig.position.y=(bob-(f.beast?0:.036*a+.052*ready))*rig.scale.y;
  if(f.beast){
    body.rotation.x=.055*gait*Math.sin(step*2)+.025*breath*(1-gait)+lean*.267;
    head.rotation.x=.051*Math.cos(time*2.398)+lean*.211;
    head.rotation.y=stride*.043+Math.sin(time*1.479)*.116*(1-gait);
    if(tail){
      tail.rotation.y=.291*Math.sin(time*4.12)+.113*stride;
      tail.rotation.x=.114*Math.sin(time*2.91)-.17*lean;
    }
    body.rotation.z=.031*stride;
    body.rotation.y=.058*stride+.079*a;
    head.rotation.z=-body.rotation.z-.063*breath;
    // Past a trot, four-legged runners gather and stretch in a true bound.
    const gallop=legs&&!wings&&f.kind!==2?gait*Math.max(0,Math.min(1,(now.speed-1.9)/1.1)):0;
    if(gallop){
      const flex=Math.sin(step),air=Math.max(0,Math.sin(step+.9));
      rig.position.y+=gallop*(.105*air-.02)*rig.scale.y;
      body.rotation.x+=gallop*(.15*Math.cos(step+.5));
      body.rotation.y*=1-gallop;body.rotation.z*=1-gallop*.7;
      head.rotation.x-=gallop*.17*Math.cos(step+.25);
      if(tail)tail.rotation.x+=gallop*(.2+.2*flex);
    }
    body.rotation.z+=now.bank*.8;body.rotation.x+=now.surge*.35;
    if(f.jaw)f.jaw.rotation.x=.05+.035*breath+.1*gallop+.42*Math.max(0,a);
    if(f.shard)f.shard.scale.setScalar(1+.05*Math.sin(time*2.6));
    if(legs)for(let i=0;i<4;i++){
      const leg=legs[i],sign=(i===0||i===3)?1:-1;
      let lift=gait*pace*Math.max(0,-Math.cos(step)*sign),reach=.44*stride*sign;
      if(gallop){
        // Hind pair drives, fore pair reaches, each a little out of step.
        const q=step+(i%2===1?0:2.35)+(i<2?.42:0);
        reach+=(-.74*Math.sin(q)*gait-reach)*gallop;
        lift+=(gait*Math.max(0,-Math.cos(q))-lift)*gallop;
      }
      leg.rotation.x=reach-.07*lift+(i%2===1?-lean*.46:0);
      leg.position.y=body.position.y+(leg.name==='talon'? .141:-.012)+.115*lift;
      leg.rotation.z=(i<2?-1:1)*.117*lift;
    }
    if(wings)for(let i=0;i<2;i++){
      const beat=time*3.166;
      wings[i].rotation.z=signs[i]*((.165+.142*gait)*Math.sin(beat)+.275*a);
      wings[i].rotation.y=signs[i]*(.151+.072*Math.cos(beat)-.25*a);
      wings[i].rotation.x=.077*Math.cos(beat+.236)+.13*a;
    }
    if(limbs)for(let i=0;i<2;i++){
      limbs[i].leg.rotation.x=.451*stride*signs[i];
      limbs[i].arm.rotation.x=-.436*stride*signs[i]-lean*1.191;
    }
    f.flex?.(time);
    return;
  }
  const swing=(cls===3 ? .81:cls===2 ? .474:cls===1 ? .286:.51);
  const twist=swing*(cls===2?a:lean);
  const archer=cls===2, mage=cls>=4&&cls<=7, heavy=cls===1||cls===8;
  const windup=wind*wind, contact=snap*snap;
  body.rotation.y=-(.17+.13*go)*stride+twist-(archer?-.5:.34)*ready;
  body.rotation.x=.025*breath+(.2+.13*go)*gait*pace*now.way+lean*.15+now.surge+.085*ready+.42*now.climb*gait;
  body.rotation.z=.049*stride-.078*lean+now.bank;
  head.rotation.z=.019*Math.cos(time*1.739)-body.rotation.z*.71;
  const calm=(1-gait)*(1-ready);
  // At rest, look about. On guard, keep the eyes on the enemy.
  head.rotation.y=calm*(.071*Math.sin(1.23*time)+.34*Math.sin(time*.37)*Math.max(0,Math.sin(time*.61))**2)+(.09+.13*go)*stride-twist*.72+(archer?-.42:.3)*ready;
  head.rotation.x=-.019*breath-(.14+.13*go)*gait*pace-a*.074-now.surge*.6-.06*ready;
  cape.rotation.x=.118+.039*Math.sin(3*time)+gait*(.416+.078*Math.cos(step*2))+.123*contact;
  if(f.cloth){
    const {attr,base,wave}=f.cloth,dst=attr.array;
    const wind=.077*gait,flutter=.031*(1-gait);
    const sin=wind*Math.sin(8.1*time)+flutter*Math.sin(2.8*time);
    const cos=wind*Math.cos(8.1*time)+flutter*Math.cos(2.8*time);
    const sway=Math.sin(time*2.971)*.04+twist*.094;
    for(let i=0;i<dst.length;i+=3){
      const q=wave[i+1]*sin-wave[i+2]*cos;
      dst[i]=base[i]+wave[i]*sway+.284*q;
      dst[i+1]=base[i+1]+.342*q;
      dst[i+2]=base[i+2]+q;
    }
    attr.needsUpdate=true;
  }
  cape.rotation.y=.083*Math.sin(time*3.07)-.21*twist;
  if(f.charms)sway(f.charms,time,gait,stride);
  for(let i=0;i<2;i++){
    const {arm,weapon,leg,shin,ankle,elbow}=limbs[i],s=signs[i];
    const run=s*stride,lift=gait*pace*Math.max(0,-Math.cos(step)*s);
    leg.rotation.y=0;leg.rotation.z=s*(.086-.049*gait)+s*a*.044;
    if(shin){
      // Solve the two-link leg toward a gait target. A separate ankle lets
      // the sole stay level through contact, then roll over the toe on lift.
      const thigh=.393,calf=.311;
      const back=run*.47+lift*.12+(1-gait)*s*(.067+.125*ready)+(i===0?-.171:.055)*a;
      const drop=.698+bob-.31*lift-.036*a-.052*ready;
      // Ease into full extension. A hard stop would snap the knee.
      const span=Math.hypot(back,drop),firm=Math.min(.703,span),reach=span<.64?span:firm+gait*(.7-.06*Math.exp((.64-span)/.06)-firm);
      const knee=Math.acos((reach*reach-thigh*thigh-calf*calf)/(2*thigh*calf));
      leg.rotation.x=Math.atan2(back,drop)-Math.atan2(calf*Math.sin(knee),thigh+calf*Math.cos(knee));
      shin.rotation.x=knee;
      ankle.rotation.x=-leg.rotation.x-knee+.48*lift+.133*run;
      if(tall){
        const upper=-shin.position.y,lower=-ankle.position.y,full=upper+lower,k=full/.704;
        const foot=go?footfall(step,s,now):null;
        const kick=go*(foot?.up||0),aft=back*k*(1-go)+go*(foot?.aft||0),fall=full-.006+bob-.36*(1-go)*lift-kick+now.climb*gait*now.way*aft-(.036*a+.052*ready)*k;
        const far=Math.hypot(aft,fall),soft=full*.90,cap=full*.998;
        const len=far<soft?far:cap-(cap-soft)*Math.exp(-(far-soft)/(cap-soft));
        const fold=PI-Math.acos(Math.max(-1,Math.min(1,(upper*upper+lower*lower-len*len)/(2*upper*lower))));
        leg.rotation.x=Math.atan2(aft,fall)-Math.atan2(lower*Math.sin(fold),upper+lower*Math.cos(fold));
        shin.rotation.x=fold;
        ankle.rotation.x=-leg.rotation.x-fold+(.48*lift+.133*run)*(1-go)+go*(foot?.toe||0);
      }
      ankle.rotation.z=-leg.rotation.z;
      ankle.rotation.y=-s*(.151-.112*gait);
    }else leg.rotation.x=.534*run-.143*lift-.045*s+(i===0?-a*.24:0);
    const sweep=i===0 ? (archer ? 1.15*a : mage ? .86*a : heavy ? .87*contact+1.04*windup : .984*contact+.49*windup) :
      archer ? 1.18*a : cls===3 ? .68*windup-.31*contact : .238*a;
    arm.rotation.x=-run*(.62+(mage&&!i?0:.24)*go)*(1-a)-.077-sweep-ready*(i===0?.34:.52);
    arm.rotation.z=s*((cls===2&&i===0 ? .252:cls===3 ? .161:.099)+.025*breath+.161*a);
    arm.rotation.y=-s*(.032+.127*a);
    if(archer){
      if(i===1){arm.rotation.z=-.85*a+.099*(1-a);arm.rotation.y=-.28*a}
      else arm.rotation.z+=.516*a;
    }else if(!i&&!mage){
      arm.rotation.z+=.311*contact-.29*windup;
    }
    const bend=i===1&&archer?1.39*a:i===0? .51*windup-.138*contact:.242*a;
    const elbowPitch=elbow ? .188+.044*breath+(.55+(mage&&!i?0:.42)*go)*gait*pace+.22*run*s+bend+.5*ready : 0;
    if(elbow){
      elbow.rotation.x=-elbowPitch;
      elbow.rotation.z=-s*(.045+.061*a);
    }
    if(weapon){
      weapon.rotation.y=s>0&&cls!==3 ? .513:cls===2?1.38-1.29*a:0;
      weapon.rotation.z=archer ? .251*(1-a) : mage ? .167 : i===0 ? .491-.428*contact+.43*windup : -.491;
      weapon.rotation.x=archer ? .271+.79*a : (i===1&&cls!==3) ? .084+.229*a : mage ? .104+contact*1.947+.326*windup :
        i===1 ? .413+1.765*windup : .413+contact*2.135+(heavy ? .297:0)*windup;
      weapon.rotation.x+=elbowPitch*.87;
      weapon.rotation.x+=run*(mage? .299:.131)*(1-a);
      if(mage&&i===0)weapon.rotation.y=.156*Math.sin(time*1.17)-.116*a;
      // Wide robes and shoulders would swallow the shaft, so it is held clear of them.
      if(mage&&i===0&&model.userData.figure){const w=1-a;arm.rotation.z-=.36*w;arm.rotation.x-=.42*w;weapon.rotation.z+=.30*w;weapon.rotation.x+=.42*w}
      if(weapon.children[0]?.isSprite)for(const halo of weapon.children){
        if(halo.isSprite)halo.scale.setScalar(.59+.069*Math.sin(time*4.2)+.24*a);
      }
    }
  }
  if(tall)steer(f,now.side*gait);
}
// Swing both legs, and most of the belt, round to the way of travel.
const upright=new T.Vector3(0,1,0),round=new T.Quaternion();
function steer(f,side){
  if(!side&&!f.steered)return;
  f.steered=side;round.setFromAxisAngle(upright,side);
  for(const {leg} of f.limbs){leg.userData.home??=leg.position.clone();leg.position.copy(leg.userData.home).applyQuaternion(round);leg.quaternion.premultiply(round)}
  if(f.hips)f.hips.rotation.y=side*.7;
}

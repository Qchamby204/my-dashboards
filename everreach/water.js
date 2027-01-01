// Painted water: the sea, eight plunge pools and the falls that feed them.
// One small tile of cells, strokes and glints is drawn here at start and shared by all of it.
import * as T from './three.js'
import {dayTint,nightGlow} from './light.js'
const {sin,cos,min,max,floor,round,PI,hypot}=Math,TAU=PI*2
let tile
export function paintTile(){
 if(tile)return tile
 const S=256,data=new Uint8Array(S*S*4),G=7
 let s=4711;const rnd=()=>((s=Math.imul(s,48271)%2147483647)<0?s+=2147483647:s)/2147483647
 const cells=Array.from({length:G*G},()=>[rnd(),rnd()]),grid=n=>Array.from({length:n*n},rnd),L=[4,8,16,32].map(n=>[n,grid(n)])
 const soft=(x,y,[n,g])=>{const a=x*n,b=y*n,i=floor(a),j=floor(b),u=a-i,v=b-j,U=u*u*(3-2*u),V=v*v*(3-2*v),q=(p,r)=>g[(p%n)+(r%n)*n];return (q(i,j)*(1-U)+q(i+1,j)*U)*(1-V)+(q(i,j+1)*(1-U)+q(i+1,j+1)*U)*V}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const n=soft(x/S,y/S,L[0])*.5+soft(x/S,y/S,L[1])*.27+soft(x/S,y/S,L[2])*.15+soft(x/S,y/S,L[3])*.08
  // Bend the cells a little, so their borders read as brush lines and not as a net.
  const gx=x/S*G+(soft(x/S,y/S,L[1])-.5)*.9,gy=y/S*G+(soft(y/S,x/S,L[1])-.5)*.9,ci=floor(gx),cj=floor(gy);let one=9,two=9
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=cells[(ci+i+G)%G+((cj+j+G)%G)*G],d=hypot(ci+i+c[0]-gx,cj+j+c[1]-gy);if(d<one){two=one;one=d}else if(d<two)two=d}
  const k=(y*S+x)*4;data[k]=255*min(1,(two-one)*1.5);data[k+1]=255*n;data[k+2]=255*min(1,one);data[k+3]=255
 }
 tile=new T.DataTexture(data,S,S);tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;tile.generateMipmaps=true;tile.anisotropy=4;tile.needsUpdate=true
 return tile
}
// How deep the sea is, every two metres.
const W=406,H=206
function soundings(height,level){
 const data=new Uint8Array(W*H*4)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=level-height((i-W/2+.5)*2,(j-H/2+.5)*2),k=(j*W+i)*4;data[k]=255*min(1,max(0,.25+d*.25));data[k+3]=255}
 const t=new T.DataTexture(data,W,H);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
}
const haze='c=mix(c,mist,1.-exp(-far*far*.0000757));'
export function makeSea(scene,height,level=.095){
 const u={clock:{value:0},mist:{value:scene.fog.color},dayTint:{value:dayTint},strokes:{value:paintTile()},depths:{value:soundings(height,level)}}
 const sea=new T.Mesh(new T.PlaneGeometry(1700,1300),new T.ShaderMaterial({uniforms:u,
  vertexShader:'varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform float clock;uniform vec3 mist,dayTint;uniform sampler2D strokes,depths;varying vec3 at;
  void main(){
   vec3 eye=cameraPosition-at;float far=length(eye);vec2 q=at.xz;eye/=far;
   vec2 span=vec2(812.,412.),cell=(q+span*.5)/span;
   float d=(texture2D(depths,clamp(cell,.003,.997)).r-.25)*4.;
   float broad=texture2D(strokes,q*.0085+clock*.0016).g,drift=texture2D(strokes,q*.031-vec2(clock*.006,clock*.0043)).g;
   // Two layers of brush lines slide across each other. Where they meet, a crest forms.
   vec2 bend=vec2(drift,broad)*.22;
   float a=texture2D(strokes,q*vec2(.052,.083)+bend+vec2(clock*.011,-clock*.006)).r;
   float b=texture2D(strokes,q*vec2(.081,.061)-bend.yx-vec2(clock*.008,clock*.013)).r;
   float fade=1.-smoothstep(26.,95.,far),line=(1.-smoothstep(.03,.2,a))*.65+(1.-smoothstep(.02,.16,b))*.5;
   float deep=smoothstep(.1,2.5,d+(broad-.5)*1.5);
   vec3 c=mix(vec3(.105,.60,.60),vec3(.018,.235,.40),deep);
   c=mix(c,vec3(.02,.15,.31),smoothstep(.45,.72,broad)*deep*.6);
   c*=.86+.34*drift;
   c+=vec3(.05,.16,.17)*smoothstep(.25,.85,a*b*1.6)*fade;
   c=mix(c,vec3(.34,.80,.80),line*fade*(.2+.34*(1.-deep))*smoothstep(.25,.6,drift+.12));
   // The sky lies on the water at a low angle.
   float skim=pow(1.-clamp(eye.y,0.,1.),4.);
   c=mix(c,mist*1.04+.03,skim*(.62+.2*drift)*(1.-line*.5*fade));
   // Surf: a ragged edge that breathes, and a thinner line following it out.
   float swell=.5+.5*sin(clock*.85+broad*9.+q.y*.05),rag=(drift-.5)*.5+(a-.5)*.16;
   float edge=1.-smoothstep(.16,.24,d+rag-.17*swell);
   float back=smoothstep(.0,.05,d+rag-.44-.34*swell)*(1.-smoothstep(.05,.11,d+rag-.44-.34*swell))*step(.24,b);
   c=mix(c,vec3(.90,.985,.97),clamp(edge*(.8+.2*b)+back*.75,0.,1.)*(1.-smoothstep(70.,150.,far)*.5));
   float glint=texture2D(strokes,q*.21+vec2(clock*.03,-clock*.021)).b*texture2D(strokes,q*.17-vec2(clock*.024,clock*.017)).b;
   c+=vec3(1.,.96,.82)*smoothstep(.60,.72,glint)*fade*(.35+.9*skim)*(1.-edge);
   c*=dayTint;${haze}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}))
 sea.rotation.x=-PI/2;sea.position.y=level;scene.add(sea)
 return time=>{u.clock.value=time}
}
// [deep, body, froth, own light, speed] in map order. Frostmere's fall is half ice and hardly moves.
const pour=[['#0c5f86','#2fb4cf','#effdff',0,1],['#1e6a62','#58b79b','#f3fff0',0,1],['#5b93b4','#a9dcea','#ffffff',0,.16],['#4a2f96','#9a78e6','#f3e6ff',.35,.8],['#11696c','#3cbdb6','#fbfff0',0,1],['#0f6a55','#35b592','#efffe9',0,1],['#5c1206','#ff5a12','#ffe07a',1,.34],['#a8741e','#f2c552','#fffbe4',.45,.8]]
const lin=h=>new T.Color(h)
// 1 while the hero stands behind a fall: the water near the camera thins so they can still be seen.
export const veil={value:0}
export function makeFalls(scene,springs){
 let at=[],uv=[],deep=[],body=[],froth=[],how=[],index=[],n=0;const pieces=[]
 const put=(p,a,k,c)=>{at.push(...p);uv.push(a[0],a[1]);deep.push(...c[0]);body.push(...c[1]);froth.push(...c[2]);how.push(...k);return n++}
 springs.forEach(({x,y,z,lip},k)=>{
  const [A,B,C,glow,speed]=pour[k],c=[A,B,C].map(h=>lin(h).toArray()),cz=z-7.23,drop=y+.5-lip
  // Pool: a disc a little wider than the ring of stones, so no gap shows.
  const R=40,rings=[0,.35,.7,1],rows=rings.map(r=>Array.from({length:R+1},(_,j)=>{const a=j/R*TAU;return put([x+4.86*r*sin(a),lip+.05,z+3.86*r*cos(a)],[r*sin(a),r*cos(a)],[0,glow,speed,k],c)}))
  for(let i=0;i<3;i++)for(let j=0;j<R;j++)index.push(rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j],rows[i+1][j+1],rows[i][j+1])
  // Three sheets hang one behind the other. The back one is widest and darkest.
  for(const [sheet,wide,off] of [[1,1.16,-.34],[2,1,0],[3,.62,.26]]){
   const N=14,M=8,net=[]
   for(let j=0;j<=N;j++){const t=j/N,row=[];for(let i=0;i<=M;i++){const u=i/M*2-1,w=wide*(1.34+.16*sin(t*5+sheet*2)+.62*t*t);row.push(put([x+u*w+.12*sin(t*7+sheet),y+.51-drop*t*t,cz+4.8+2.67*t+off+.36*cos(u*1.5)-.2],[u,t],[sheet,glow,speed,drop],c))}net.push(row)}
   for(let j=0;j<N;j++)for(let i=0;i<M;i++)index.push(net[j][i],net[j+1][i],net[j+1][i+1],net[j][i],net[j+1][i+1],net[j][i+1])
  }
  // Spray hangs over the plunge.
  for(let q=0;q<7;q++){const a=q*2.4,p=[x+1.5*sin(a),lip+.35+.5*(q%3)*.5,z+.2+1.0*cos(a)],v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(e=>put(p,e,[4+q*.01,glow,speed,1.5+.5*(q%3)],c));index.push(v[0],v[1],v[2],v[0],v[2],v[3])}
  const g=new T.BufferGeometry();g.setIndex(index)
  for(const [name,list,size] of [['position',at,3],['uv',uv,2],['deep',deep,3],['body',body,3],['froth',froth,3],['how',how,4]])g.setAttribute(name,new T.Float32BufferAttribute(list,size))
  pieces.push([g,x,z]);at=[];uv=[];deep=[];body=[];froth=[];how=[];index=[];n=0
 })
 const u={veil,clock:{value:0},mist:{value:scene.fog.color},dayTint:{value:dayTint},nightGlow,strokes:{value:paintTile()}}
 const paint=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`attribute vec3 deep,body,froth;attribute vec4 how;varying vec3 vd,vb,vf,at;varying vec4 vh;varying vec2 st;uniform float clock;
  void main(){
   vd=deep;vb=body;vf=froth;vh=how;st=uv;vec4 p=vec4(position,1.);
   if(how.x>3.5){float n=fract((how.x-4.)*37.+clock*.16*how.z);p.y+=n*1.5;at=p.xyz;vec4 v=viewMatrix*p;v.xy+=uv*how.w*(.55+n*.9);vh.w=n;gl_Position=projectionMatrix*v;return;}
   at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`uniform float clock,nightGlow,veil;uniform vec3 mist,dayTint;uniform sampler2D strokes;varying vec3 vd,vb,vf,at;varying vec4 vh;varying vec2 st;
  void main(){
   float t=clock*vh.z,far=length(cameraPosition-at),alpha=1.;vec3 c;
   if(vh.x<.5){
    // The pool. Rings leave the plunge and break up on the way to the stones.
    vec2 q=st*vec2(4.86,3.86);float r=length(q-vec2(0.,-.2)),n=texture2D(strokes,q*.07+t*.012).g;
    float a=texture2D(strokes,q*.12+n*.3+vec2(t*.02,-t*.013)).r,b=texture2D(strokes,q*.19-n*.2-vec2(t*.017,t*.022)).r;
    c=mix(vd,vb,smoothstep(.2,.85,length(st)*.75+(n-.5)*.9));
    c=mix(c,vb*1.25+.04,smoothstep(.3,.9,a*b*1.7)*.5);
    float lines=(1.-smoothstep(.03,.19,a))*.6+(1.-smoothstep(.02,.13,b))*.35;
    float ring=smoothstep(.72,.95,sin(r*4.6-t*2.6+n*7.))*smoothstep(4.4,1.6,r)*step(.2,a);
    float churn=1.-smoothstep(1.15,2.1,r+(n-.5)*1.7+(b-.5)*.5),rim=smoothstep(.86,.93,length(st)+(n-.5)*.22+.018*sin(t*1.3));
    c=mix(c,vf,clamp(lines*.5+ring*.55+churn*(.55+.45*b)+rim*.85,0.,1.));
   }else if(vh.x<3.5){
    // A sheet of falling water. Strokes stretch as they speed up.
    float v=sqrt(st.y+.012)*vh.w*.115,run=v-t*.44,s=vh.x*.37;
    float n=texture2D(strokes,vec2(st.x*.16+s,run*.34)).g,a=texture2D(strokes,vec2(st.x*.42+s+n*.06,run*.42)).r,b=texture2D(strokes,vec2(st.x*.9-s+n*.05,run*.8+s)).g;
    float side=abs(st.x),fray=side+(n-.5)*1.5+(b-.5)*.6+.08;
    alpha=1.-smoothstep(.78,.90,fray);if(vh.x>2.5)alpha*=smoothstep(.58,.68,b+n*.35-.12);
    float body=smoothstep(.30,.72,n+(b-.5)*.6);
    c=mix(vd,vb,body);c=mix(c,vb*1.22+.05,smoothstep(.56,.74,b)*.7);
    float white=smoothstep(.66,.75,b*.66+n*.44)*(vh.x>2.5?.55:.8)+(1.-smoothstep(.0,.11,a))*.3+smoothstep(.66,.82,fray)*.4;
    white+=smoothstep(.90,1.02,st.y+(n-.5)*.2)*.9+(1.-smoothstep(.0,.05,st.y+(n-.5)*.03))*.45;
    if(vh.x<1.5){c*=.72;white*=.5;}
    c=mix(c,vf,clamp(white,0.,1.));
   }else{
    float r=dot(st,st),n=texture2D(strokes,st*.13+vec2(vh.x*7.,-t*.05)).g;
    c=mix(vb,vf,.8);alpha=(1.-smoothstep(.05,1.,r+(n-.5)*.9))*.5*sin(vh.w*3.1416)*(1.-vh.y*.55);
   }
   if(vh.x>.5)alpha*=1.-veil*(1.-.85*smoothstep(7.,16.,far));
   if(alpha<.02)discard;
   c*=mix(dayTint,vec3(1.12),clamp(vh.y,0.,1.)*max(.35,nightGlow));
   ${haze}
   gl_FragColor=vec4(c,alpha);
   #include <colorspace_fragment>
  }`})
 const falls=pieces.map(([g,x,z])=>{const m=new T.Mesh(g,paint);m.renderOrder=1;m.name='falls';scene.add(m);return [m,x,z]})
 return (time,x,z)=>{u.clock.value=time;for(const [m,a,b] of falls)m.visible=hypot(a-x,b-z)<170}
}

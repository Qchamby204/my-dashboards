'use strict';
// Battles on a 3D set. The island painting is rebuilt as sky, scenery, railing
// and floor at their true distances, so one camera can move through it.
// Rules, timing rings, HP and every existing move effect are untouched: the
// effect canvas is steered by the same camera and stays on both fighters.
// Creatures with a film clip play it. Everyone else is posed from their art.
const setpiece=(()=>{
 // Films and sets load from beside this script, whichever page opened the game.
 const home=typeof document!=='undefined'&&document.currentScript?.src?new URL('.',document.currentScript.src).href:'';
 const fid=600,midX=443.5,eye=2.2,cap=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mixN=(a,b,k)=>a+(b-a)*k;
 const smooth=(a,b,v)=>{v=cap((v-a)/(b-a));return v*v*(3-2*v)},mix3=(a,b,k)=>a.map((v,i)=>mixN(v,b[i],k));
 const hash=(i,j=1)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const nativeRect=typeof Element!=='undefined'?Element.prototype.getBoundingClientRect:null;
 const VS=`#version 300 es
 in vec3 p;in vec2 uv;in vec4 col;uniform mat4 M;uniform vec4 sway;out vec2 v;out vec4 c;out vec3 w;
 void main(){vec3 q=p;v=uv;c=col;float k=(1.-uv.y);q.x+=sway.x*k*k;q.y+=sway.y*k;w=q;gl_Position=M*vec4(q,1.);}`;
 const SCENE=`#version 300 es
 precision highp float;in vec2 v;in vec4 c;in vec3 w;uniform sampler2D t;uniform vec4 rg,lite,lite2,wash;uniform vec3 lp,lp2,sky;uniform float blur,cut,hz;out vec4 o;
 vec3 glow(vec3 a,vec4 L,vec3 p,float fl){float d=length((w-p)*vec3(1.,1.6,1.));a*=1.+L.rgb*L.a/(1.+d*d*.75);return a+fl*L.rgb*L.a*.09/(1.+d*d*.55);}
 void main(){vec2 u=vec2((443.5+600.*w.x/w.z)/887.,((hz+600.*(2.2-w.y)/w.z)-rg.x)/(rg.y-rg.x));
  if(cut>.5&&(u.y<0.||u.y>1.||u.x<0.||u.x>1.))discard;
  float up=max(0.,-u.y),soft=cut<.5&&rg.z<.5?smoothstep(-.16*rg.w,.14,-u.y)*6.:0.;if(cut<.5&&rg.z<.5&&up>0.)u.y=up*.1;
  vec4 a=texture(t,u,blur+soft);if(cut<.5)a.a=1.;else if(rg.x<1.)a.a*=mix(1.,smoothstep(0.,.07,u.y),rg.w);
  // Above the painting the air takes the set's own sky colour and deepens.
  if(cut<.5&&rg.z<.5&&sky.r>=0.)a.rgb=mix(a.rgb,sky*mix(1.,.62,smoothstep(.1,1.6,up)),smoothstep(0.,.30,up));
  a.rgb=mix(a.rgb,vec3(dot(a.rgb,vec3(.3,.59,.11))),wash.a)*wash.rgb;
  a.rgb=glow(glow(a.rgb,lite,lp,rg.z),lite2,lp2,rg.z);
  if(rg.z>.5)a.rgb*=smoothstep(2.2,5.2,w.z)*.55+.45;
  o=vec4(a.rgb*a.a,a.a);}`;
 const SPRITE=`#version 300 es
 precision highp float;in vec2 v;in vec4 c;in vec3 w;uniform sampler2D t;uniform float refl,blur,film,sink,melt;uniform vec4 flash,fa,ta,fb,tb;uniform vec3 amb;out vec4 o;
 // A film frame is a trimmed piece of its sheet, set back in place here.
 vec4 cell(vec4 f,vec4 u){vec2 q=(v-f.xy)/f.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0.);return texture(t,u.xy+q*u.zw);}
 void main(){vec4 a;if(w.y<sink)discard;
  if(film>.5){a=cell(fa,ta);if(melt>0.)a=mix(a,cell(fb,tb),melt);}
  else a=texture(t,v,blur);
  a.rgb*=refl<0.?vec3(1.):amb;a.rgb=mix(a.rgb,flash.rgb*a.a,flash.a);
  float k=c.a;if(refl>.5)k*=smoothstep(.35,1.,v.y);o=a*vec4(c.rgb,1.)*k;if(refl<-.5)o.a=0.;}`;
 const QUAD=`#version 300 es
 in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
 const BLUR=`#version 300 es
 precision mediump float;in vec2 v;uniform sampler2D t;uniform vec2 d;uniform float cut;out vec4 o;
 void main(){vec3 s=vec3(0.);float n=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)/7.);vec3 a=texture(t,v+d*float(i)*1.4).rgb;if(cut>0.)a*=smoothstep(cut,cut+.3,max(a.r,max(a.g,a.b)));s+=a*g;n+=g;}o=vec4(s/n,1.);}`;
 const FINAL=`#version 300 es
 precision highp float;in vec2 v;uniform sampler2D t,b1,b2;uniform float ab,fl,zoom,bars,seed,drain,bloom;uniform vec2 hp;uniform vec3 fc;out vec4 o;
 float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 d=v-hp;vec3 a;
  if(zoom>.002||ab>.001){a=vec3(0.);for(int i=0;i<6;i++){float k=1.-zoom*float(i)/6.;vec2 u=hp+d*k;a+=vec3(texture(t,u+d*ab).r,texture(t,u).g,texture(t,u-d*ab).b);}a/=6.;}else a=texture(t,v).rgb;
  a=min(a,vec3(1.));a+=(texture(b1,v).rgb*.3+texture(b2,v).rgb*.32)*bloom;a=min(a/(1.+max(vec3(0.),a-.8)*.55),vec3(1.));
  vec2 q=v-.5;a*=1.-dot(q,q)*.72;a=mix(a,a*a*(3.-2.*a),.26);a=mix(a,vec3(dot(a,vec3(.3,.59,.11))),drain);a=mix(a,fc,fl);
  a+=(n(v+seed)-.5)*.016;if(v.y<bars||v.y>1.-bars)a=vec3(.012,.015,.04);o=vec4(a,1.);}`;

 let spare=null;                // the graphics board between battles
 let trial=null,settled=false,calm_=0;
 let pace=2;                    // the sharpness this phone can hold
 let index=null,L=null;          // clip manifest, live stage
 const support=(()=>{let v=null;return()=>{if(v===null){try{const c=document.createElement('canvas');const g=c.getContext('webgl2');v=!!g;g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{v=false}}return v}})();
 const wanted=()=>typeof WebGL2RenderingContext!=='undefined'&&!motionLow&&api.on&&support();
 // index.json maps each painting in the game to its set.
 const setFor=()=>api.venues[duelStage()]??api.lair?.(duelStage())??null;

 // Keep the two latest sets in memory. The map asks for its island early,
 // so a battle can open directly on it.
 const stock=new Map();
 function supply(venue){
  if(stock.has(venue))return stock.get(venue);
  const dir=home+'stage/'+venue+'/',job=(async()=>{
   const r=await fetch(dir+'set.json');if(!r.ok)throw Error('set');const plan=await r.json();
   const pic=n=>(n==='veil'?plan.veil:plan.rows[n])?new Promise((ok,no)=>{const i=new Image;i.decoding='async';i.onload=()=>{const go=()=>ok(i);i.decode?i.decode().then(go,go):go()};i.onerror=()=>n==='tall'||n==='veil'?ok(null):no(Error(n));i.src=dir+n+(n==='far'||n==='floor'?'.jpg':'.webp')}):null;
   return {plan,pics:await Promise.all(['far','floor','mid','tall','veil'].map(pic))}})();
  stock.set(venue,job);job.catch(()=>stock.delete(venue));while(stock.size>2)stock.delete(stock.keys().next().value);return job
 }
 // ---- drawing helpers, all bound to one stage
 function Stage(field,venue){
  // Building the painters takes a phone a good part of a second, so the last
  // battle's graphics board is kept and handed to the next one.
  const old=spare&&!spare.gl.isContextLost()?spare:null;spare=null;
  const canvas=old?.canvas||document.createElement('canvas');canvas.id='setpiece';canvas.setAttribute('aria-hidden','true');
  const gl=old?.gl||canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl');
  const s=this;Object.assign(s,{field,canvas,gl,venue,parts:[],born:performance.now(),last:0,ready:false,hitAt:-9,act:null,dead:false,slow:0,skip:0});
  const prog=(v,f)=>{const p=gl.createProgram();for(const [k,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(k);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
   ['p','uv','col'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
  const P=old?.P||{scene:prog(VS,SCENE),sprite:prog(VS,SPRITE),blur:prog(QUAD,BLUR),final:prog(QUAD,FINAL)};
  const T={},mesh={},dyn=old?.dyn||gl.createBuffer(),tri=old?.tri||gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  s.texture=(src,{pre=true,mirror=false,mips=true}={})=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);
   if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mips&&src)gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   const w=mirror?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);return t};
  // An upload the chip refused draws as a solid black shape. Shrink the picture
  // to a few pixels and look at it before anyone is allowed to wear it.
  let tiny=null;const peek=gl.createFramebuffer();
  // The answer is collected a frame or two later: asking for it at once would
  // stop the game until the chip had caught up.
  const looks=[];
  s.sound=(t,w,h)=>new Promise(ok=>looks.push({t,w,h,ok}));
  s.check=()=>{const q=looks[0];if(!q)return;
   if(!q.fence){
    tiny||=fbo(16,16);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,peek);gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q.t,0);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,tiny.f);
    if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);looks.shift();q.ok(false);return}
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blitFramebuffer(0,0,q.w,q.h,0,0,16,16,gl.COLOR_BUFFER_BIT,gl.LINEAR);
    q.pack=gl.createBuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,tiny.f);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,q.pack);gl.bufferData(gl.PIXEL_PACK_BUFFER,1024,gl.STREAM_READ);gl.readPixels(0,0,16,16,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    q.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();return}
   if(gl.clientWaitSync(q.fence,0,0)===gl.TIMEOUT_EXPIRED)return;
   gl.deleteSync(q.fence);const d=new Uint8Array(1024);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,q.pack);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,d);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteBuffer(q.pack);looks.shift();
   let solid=0,lit=0;for(let i=0;i<1024;i+=4){if(d[i+3]>40)solid++;if(Math.max(d[i],d[i+1],d[i+2])>14)lit++}
   q.ok(solid>8&&lit>4)};
  // The same look at the finished picture, read back a frame later so the
  // game never waits for it.
  const slip=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slip);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  let asked=0,fence=null,blind=0;
  s.glance=t=>{
   if(fence){const q=gl.clientWaitSync(fence,0,0);if(q===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(fence);fence=null;const d=new Uint8Array(1024);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slip);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,d);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    let sum=0;for(let i=0;i<1024;i+=4)sum+=Math.max(d[i],d[i+1],d[i+2]);blind=sum/256<4?blind+1:0;if(blind>1)throw Error('black picture');return}
   if(t-asked<.6||s.director||s.act)return;asked=t;tiny||=fbo(16,16);
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,F.main.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,tiny.f);gl.blitFramebuffer(0,0,W,H,0,0,16,16,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   gl.bindFramebuffer(gl.FRAMEBUFFER,tiny.f);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slip);gl.bufferData(gl.PIXEL_PACK_BUFFER,1024,gl.STREAM_READ);gl.readPixels(0,0,16,16,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)};
  function dab(kind){const c=document.createElement('canvas');c.width=c.height=128;const z=c.getContext('2d');z.translate(64,64);
   const g=(r,st)=>{const q=z.createRadialGradient(0,0,0,0,0,r);st.forEach(([o,k])=>q.addColorStop(o,k));z.fillStyle=q};
   if(kind==='dot'){g(62,[[0,'#ffffffff'],[.18,'#ffffffd0'],[.45,'#ffffff40'],[1,'#ffffff00']]);z.fillRect(-64,-64,128,128)}
   if(kind==='petal'||kind==='leaf'){g(60,[[0,'#ffffff'],[1,'#c8c8c8']]);z.beginPath();z.moveTo(0,50);z.bezierCurveTo(-52,18,-34,-44,kind==='leaf'?0:-8,kind==='leaf'?-56:-46);if(kind==='petal'){z.lineTo(0,-34);z.lineTo(8,-46)}z.bezierCurveTo(34,-44,52,18,0,50);z.fill()}
   if(kind==='puff')for(let i=0;i<9;i++){z.save();z.translate(Math.cos(i*2.4)*26*hash(i),Math.sin(i*2.4)*22);g(34,[[0,'#ffffff55'],[1,'#ffffff00']]);z.fillRect(-64,-64,128,128);z.restore()}
   if(kind==='ring'){z.lineWidth=5;z.strokeStyle='#fff';z.shadowColor='#fff';z.shadowBlur=12;z.beginPath();z.arc(0,0,50,0,7);z.stroke()}
   if(kind==='bubble'){z.lineWidth=4;z.strokeStyle='#ffffffc0';z.beginPath();z.arc(0,0,46,0,7);z.stroke();z.fillStyle='#ffffff22';z.fill();z.fillStyle='#fff';z.beginPath();z.arc(-16,-18,8,0,7);z.fill()}
   if(kind==='streak'){z.scale(1,.07);g(62,[[0,'#ffffffff'],[.5,'#ffffffa0'],[1,'#ffffff00']]);z.fillRect(-64,-900,128,1800)}
   if(kind==='chip'){z.fillStyle='#4a3b55';z.beginPath();z.moveTo(-40,10);z.lineTo(-10,-42);z.lineTo(38,-16);z.lineTo(24,36);z.closePath();z.fill();z.fillStyle='#8d7690';z.beginPath();z.moveTo(-10,-42);z.lineTo(38,-16);z.lineTo(0,0);z.closePath();z.fill()}
   if(kind==='star'){g(60,[[0,'#ffffffff'],[.12,'#ffffffcc'],[.3,'#ffffff18'],[1,'#ffffff00']]);z.fillRect(-64,-64,128,128);z.fillStyle='#fff';for(let i=0;i<4;i++){z.rotate(Math.PI/2);z.beginPath();z.moveTo(0,-4);z.lineTo(58,0);z.lineTo(0,4);z.fill()}}
   return s.texture(c)}
  const DABS=['dot','petal','leaf','puff','ring','bubble','streak','chip','star'];for(const k of DABS)T[k]=old?.dabs[k]||dab(k);
  const grid=(name,nx,ny,f)=>{const d=[],v=(i,j)=>[...f(i/nx,j/ny),0,0,1,1,1,1];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(const [a,b] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]])d.push(...v(i+a,j+b));
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);mesh[name]={b,n:d.length/9}};
  const fbo=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
  let F=null,W=0,H=0;
  s.scale=Math.min(pace,window.devicePixelRatio||1);
  let look=true,size=null;const watch=typeof ResizeObserver==='function'?new ResizeObserver(e=>{const q=e[e.length-1],b=q.borderBoxSize?.[0];size=b?{width:b.inlineSize,height:b.blockSize}:null;look=true}):null;watch?.observe(field);
  // Measuring the page costs a full layout, so only do it when it changed.
  s.resize=force=>{if(!force&&!look&&watch)return;look=false;const r=size||nativeRect.call(field),w=Math.max(2,Math.round(r.width*s.scale)),h=Math.max(2,Math.round(r.height*s.scale));s.cssW=r.width;s.cssH=r.height;if(w===W&&h===H)return;
   if(F)for(const k of ['main','a','b','c','d']){gl.deleteTexture(F[k].t);gl.deleteFramebuffer(F[k].f)}
   W=canvas.width=w;H=canvas.height=h;F={main:fbo(W,H),a:fbo(W>>2||1,H>>2||1),b:fbo(W>>2||1,H>>2||1),c:fbo(W>>4||1,H>>4||1),d:fbo(W>>4||1,H>>4||1)};
   s.spread=cap(s.cssW/s.cssH/.675,.9,2.7)};
  // ---- camera
  let MV;
  const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o};
  const matrix=c=>{const p=c.p,d=c.l.map((v,i)=>v-p[i]),n=Math.hypot(...d),f=d.map(v=>v/n);let r=[f[2],0,-f[0]];const rn=Math.hypot(...r);r=r.map(v=>v/rn);const u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]],cr=Math.cos(c.r),sr=Math.sin(c.r),R=r.map((v,i)=>v*cr+u[i]*sr),U=u.map((v,i)=>v*cr-r[i]*sr),t=a=>-(a[0]*p[0]+a[1]*p[1]+a[2]*p[2]);
   const V=new Float32Array([R[0],U[0],f[0],0,R[1],U[1],f[1],0,R[2],U[2],f[2],0,t(R),t(U),t(f),1]),k=1/Math.tan(c.f*Math.PI/360),A=W/H,n0=.1,f0=120;
   return mul(new Float32Array([k/A,0,0,0,0,k,0,0,0,0,(f0+n0)/(f0-n0),1,0,0,-2*f0*n0/(f0-n0),0]),V)};
  const project=(m,p)=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return [((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*s.cssW,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*s.cssH]};
  s.home=()=>({p:[.12,2.02,-.25],l:[.12,s.spread>1.5?1.05:1.28,8],f:s.spread>1.5?33:39,r:0});
  s.at=(p,m=MV)=>project(m,p);
  s.through=(cam,p)=>project(matrix(cam),p);
  s.homeAt=p=>project(s.homeM||(s.homeM=matrix(s.home())),p);
  // ---- drawing
  const use=(m,pr)=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.M,false,MV);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);for(let i=0,o=0;i<3;i++){const n=[3,2,4][i];gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o*4);o+=n}};
  const scratch=new Float32Array(54);
  const quad=(t,cs,o={})=>{const c=o.col||[1,1,1,1],uv=o.uv||[0,0,1,1];let n=0;for(const [i,j] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){const q=cs[j*2+i];scratch.set(q,n);scratch[n+3]=mixN(uv[0],uv[2],i);scratch[n+4]=mixN(uv[1],uv[3],j);scratch.set(c,n+5);n+=9}
   gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,scratch,gl.DYNAMIC_DRAW);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);use({b:dyn},P.sprite);const u=P.sprite.u;
   gl.uniform1f(u.refl,o.refl??0);gl.uniform1f(u.blur,o.blur||0);gl.uniform1f(u.film,o.film?1:0);if(o.film){gl.uniform4fv(u.fa,o.film.a.on);gl.uniform4fv(u.ta,o.film.a.uv);gl.uniform1f(u.melt,o.film.k||0);if(o.film.k){gl.uniform4fv(u.fb,o.film.b.on);gl.uniform4fv(u.tb,o.film.b.uv)}}gl.uniform1f(u.sink,o.sink??-99);gl.uniform4fv(u.flash,o.flash||[0,0,0,0]);gl.uniform3fv(u.amb,o.amb||[1,1,1]);gl.uniform4fv(u.sway,o.sway||[0,0,0,0]);gl.drawArrays(gl.TRIANGLES,0,6)};
  // x, y is the pivot; ax, ay say where the pivot sits inside the picture.
  s.board=(t,x,y,z,w,h,o={})=>{const a=o.rot||0,c=Math.cos(a),n=Math.sin(a),ax=o.ax??.5,ay=o.ay??.5,q=s.turn||0,tc=Math.cos(q),ts=Math.sin(q),R=(i,j)=>{const X=(i-ax)*w,Y=(ay-j)*h,W=X*c-Y*n;return [x+W*tc,y+X*n+Y*c,z+W*ts]};quad(t,[R(0,0),R(1,0),R(0,1),R(1,1)],o)};
  s.flat=(t,x,z,w,d,o={})=>quad(t,[[x-w/2,.012,z+d/2],[x+w/2,.012,z+d/2],[x-w/2,.012,z-d/2],[x+w/2,.012,z-d/2]],o);
  s.emit=o=>{if(s.parts.length<260)s.parts.push({v:[0,0,0],g:0,life:1,s:.05,s1:0,col:[1,1,1],t:'dot',refl:-1,a:1,rot:0,vr:0,drag:0,wob:0,born:s.now(),...o})};
  // Everything drawn in one frame shares the screen's own tick. Reading the
  // clock partway through made steady camera moves tremble.
  s.tick=null;s.now=()=>s.tick??(performance.now()-s.born)/1000;
  // ---- the set
  const un=(px,py,z)=>[(px-midX)*z/fid,eye-(py-s.set.horizon)*z/fid,z];
  const edge=x=>{const b=s.set.bot;for(let i=1;i<b.length;i++)if(x<=b[i][0]){const p=b[i-1],q=b[i];return mixN(p[1],q[1],(x-p[0])/(q[0]-p[0]||1))}return b[b.length-1][1]};
  s.load=async()=>{
   const {plan,pics}=typeof venue==='object'?{plan:venue.set,pics:await artReady(venue.src).then(i=>[i,i])}:await supply(venue);if(s.dead)return;
   const set=s.set=structuredClone(plan),[far,floor,mid,tall,veil]=pics,b=set.bot,slope=(p,q,x)=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]||1);
   b.unshift([-300,cap(slope(b[0],b[1],-300),b[0][1]-6,b[0][1]+34)]);b.push([1190,cap(slope(b[b.length-2],b[b.length-1],1190),b[b.length-1][1]-6,b[b.length-1][1]+34)]);
   // Each layer is checked too. A refused backdrop would stand behind the
   // opponent as a black wall, so it goes again smaller, or the set steps aside.
   const lay=async(n,im,o)=>{if(!im||s.dead)return;for(const c of [()=>im,()=>small(im)]){const p=c(),t=s.texture(p,o),ok=await s.sound(t,p.naturalWidth||p.width,p.naturalHeight||p.height);if(s.dead)return;if(ok){T[n]=t;return}gl.deleteTexture(t)}
    note('layer '+n);if(n==='far'||n==='floor')throw Error('layer '+n)};
   for(const [n,im,o] of [['far',far,{mirror:true,pre:false}],['floor',floor,{mirror:true,pre:false}],['mid',mid,{pre:false}],['tall',tall,{pre:false}],['veil',veil,{}]])await lay(n,im,o);
   if(s.dead)return;if(T.veil)s.veil=veil.width/veil.height;
   const Z=x=>eye*fid/Math.max(8,edge(x)-set.horizon);
   // Below the ramp the view leans in to meet the floor, so water and stairs
   // never slide against the edge when the camera moves.
   grid('far',90,60,(i,j)=>{const px=-3600+i*8100,py=-1100+j*1400,e=edge(cap(px,-300,1190)),k=set.ramp?cap((py-set.ramp)/(e-set.ramp)):0;return un(px,py,1/((1-k)/38+k/Z(cap(px,-300,1190))))});
   grid('floor',60,24,(i,j)=>{const px=-300+i*1490,z1=Z(px);return [(px-midX)*z1/fid,0,mixN(1.2,z1+.05,j)]});
   if(mid)grid('mid',80,1,(i,j)=>{const px=i*887;return un(px,mixN(set.rows.mid[0],set.rows.mid[1],j),Z(px))});
   if(tall){const [n,f]=set.tallDepth||[8.6,13.6],[y0,y1]=set.rows.tall;grid('tall',20,12,(i,j)=>{const px=i*887,py=mixN(y0,y1,j);return un(px,py,mixN(n,f,smooth(0,170,py)))})}
   s.ready=true};
  const HZ=()=>s.set.horizon;
  s.render=(t,dt)=>{
   const set=s.set,K=s.camera(t,dt);MV=s.M=matrix(K.cam);if(!s.homeM)s.homeM=matrix(s.home());
   const hero=s.hero,foe=s.foe;hero.pose(t,dt);foe.pose(t,dt);
   const {sh,wind,dof}=K,flick=.86+.1*Math.sin(t*9.3)+.06*Math.sin(t*23);
   gl.bindFramebuffer(gl.FRAMEBUFFER,F.main.f);gl.viewport(0,0,W,H);gl.clearColor(.03,.04,.12,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   const layer=(n,cut,blur,L)=>{if(!mesh[n]||!T[n])return;const rg=set.rows[n]||[0,300];gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[n]);use(mesh[n],P.scene);const u=P.scene.u;gl.uniform4f(u.rg,rg[0],rg[1],n==='floor'?1:0,n!=='floor'&&s.director?1:0);gl.uniform1f(u.hz,HZ());gl.uniform3f(u.sky,...(set.sky||[-1,-1,-1]));gl.uniform1f(u.cut,cut);gl.uniform1f(u.blur,blur);gl.uniform4f(u.sway,0,0,0,0);const q=s.wash||[1,1,1,0],lift=Math.max(q[0],q[1],q[2]);gl.uniform4fv(u.wash,lift<.34?[...q.slice(0,3).map(v=>v+(.34-lift)*(v===lift?1:.8)),q[3]]:q);
    gl.uniform4f(u.lite,...hero.ink,hero.light*L*flick);gl.uniform3f(u.lp,hero.bx,hero.by*.6+.2,hero.z);gl.uniform4f(u.lite2,...foe.ink,foe.light*L*flick);gl.uniform3f(u.lp2,foe.bx,foe.by*.6+.2,foe.z);gl.drawArrays(gl.TRIANGLES,0,mesh[n].n)};
   layer('far',0,.3+dof*1.9,0);layer('tall',1,.2+dof*2,.25);layer('floor',0,-.4+dof*.4,.8);layer('mid',1,dof*2,.5);
   gl.blendFunc(gl.ONE,gl.ONE);
   for(const [px,py,k,c] of set.lamps||[]){const q=un(px,py,Math.min(30,Z0(px,py))-.1),f=(.78+.12*Math.sin(t*5+px)+.08*Math.sin(t*13+px))*k;s.board(T.dot,...q,3,3,{refl:-1,col:[...c,.42*f]});if(q[2]<14)s.flat(T.dot,q[0],q[2]-1.1,1.5,3.4,{refl:-1,col:[...c,.24*f*(set.wet??.6)]})}
   for(const f of [hero,foe])if(f.show>.05)s.flat(T.dot,f.bx,f.z-.1,f.size*2.7,f.size*1.7,{refl:-1,col:[...f.ink,.2*f.light*flick*f.show]});
   gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   for(const f of [hero,foe]){const up=Math.max(0,f.lift),k=f.show;s.flat(T.dot,f.bx+.04,f.z,f.size*1.45/(1+up*.25),f.size*.56/(1+up*.2),{col:[1,1,1,.88*k/(1+up*1.3)],flash:[.02,.01,.06,1]})}
   s.under?.(t,dt);
   const order=[hero,foe].sort((a,b)=>b.z-a.z),wet=set.wet??.6;
   for(const f of order)f.draw(-1,wet);for(const f of order)f.draw(1,wet);
   weather(t,dt,set,K);
   s.parts=s.parts.filter(p=>t-p.born<p.life);
   for(const p of s.parts.sort((a,b)=>b.p[2]-a.p[2])){const u=(t-p.born)/p.life,dr=Math.exp(-p.drag*dt);p.v[1]-=p.g*dt;p.v=p.v.map(v=>v*dr);const wx=p.wob?Math.sin(p.born*50+t*(p.wob===2?1.7:5))*(p.wob===2?.5:.35):0;p.p=[p.p[0]+(p.v[0]+wx)*dt,p.p[1]+p.v[1]*dt,p.p[2]+p.v[2]*dt];if(p.g&&p.p[1]<.03){p.p[1]=.03;p.v=[p.v[0]*.5,Math.abs(p.v[1])*.35,p.v[2]*.5]}p.rot+=p.vr*dt;
    if(p.p[2]<K.cam.p[2]+.6)continue;
    const z=mixN(p.s,p.s1,p.t==='puff'?Math.sqrt(u):u*u),a=p.a*(p.t==='puff'?(1-u)**1.5:Math.min(1,u*12,(1-u)*4)),tumble=p.t==='petal'||p.t==='leaf'?.4+.6*Math.abs(Math.sin(p.rot*1.7)):1;
    if(p.flat)s.flat(T[p.t],p.p[0],p.p[2],z*2,z*1.4,{refl:-1,col:[...p.col,a]});else s.board(T[p.t],...p.p,z*2,z*2*tumble,{refl:p.refl,rot:p.rot,col:[...p.col,a],blur:p.p[2]<K.cam.p[2]+2.5?2:0})}
   s.over?.(t,dt);
   if(T.veil&&K.calm>.02&&s.spread<1.5){const c=K.cam.p;s.board(T.veil,c[0]-.52+Math.sin(t*.8)*.012-(1-K.calm)*.5,c[1]+.5+(1-K.calm)*.3,c[2]+1.35,.92,.92/s.veil,{blur:3.2,col:[.86,.82,.95,K.calm],rot:Math.sin(t*.7)*.02})}
   gl.disable(gl.BLEND);
   const pass=(to,from,pr,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:W,to?to.h:H);gl.useProgram(pr.p);from.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t)});set(pr.u);gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3)};
   const bl=(to,from,dx,dy,cut)=>pass(to,[from],P.blur,u=>{gl.uniform1i(u.t,0);gl.uniform2f(u.d,dx/to.w,dy/to.h);gl.uniform1f(u.cut,cut)});
   bl(F.a,F.main,1,0,.78);bl(F.b,F.a,0,1,0);bl(F.c,F.b,1.6,0,0);bl(F.d,F.c,0,1.6,0);
   const v=s.act?.own===false?hero:foe,hp=project(MV,[v.bx,v.by,v.z]),since=t-s.hitAt,flash=since>=0&&since<.08?.2*s.power*(1-since/.1):0;
   pass(null,[F.main,F.b,F.d],P.final,u=>{gl.uniform1i(u.t,0);gl.uniform1i(u.b1,1);gl.uniform1i(u.b2,2);gl.uniform1f(u.bloom,set.bloom??1);gl.uniform1f(u.ab,.016*sh+.003*wind);gl.uniform1f(u.zoom,.05*sh+K.rush);gl.uniform1f(u.fl,flash);gl.uniform3f(u.fc,1,.9,.75);gl.uniform1f(u.bars,.04*K.bars);gl.uniform2f(u.hp,hp[0]/s.cssW,1-hp[1]/s.cssH);gl.uniform1f(u.seed,t%1);gl.uniform1f(u.drain,s.drain||0)});
  };
  // One sheet at a time, so four never land in the same moment.
  s.line=Promise.resolve();
  const Z0=(px,py)=>{const m=s.set.rows.mid;return m&&py>=m[0]-4?eye*fid/Math.max(8,edge(px)-HZ()):30};
  const MOTES={petal:['petal',2],ember:['dot',1],snow:['dot',2],spark:['dot',1],leaf:['leaf',2],bubble:['bubble',1],dust:['dot',2],star:['star',1]};
  function weather(t,dt,set,K){const kind=typeof set.motes==='string'?set.motes:set.motes?.kind||'dust',col=set.motes?.colour||set.moteColour||[1,.9,1],[tx,wob]=MOTES[kind]||MOTES.dust;
   s.mote=(s.mote||0)+dt*3.6;while(s.mote>1){s.mote--;const a=Math.random(),b=Math.random(),rise=['ember','bubble','spark','star'].includes(kind);
    s.emit({t:tx,p:[-3.4*s.spread+a*7*s.spread,rise?.1:3.6,3.2+b*7],v:[.2+a*.4,rise?.3+b*.3:-.42,-.12],life:rise?5:8,s:tx==='dot'?.028:.055,s1:tx==='dot'?.02:.055,col:col.map?.(v=>v>1?v/255:v)||[1,.9,1],refl:tx==='dot'||tx==='star'?-1:0,rot:t*3,vr:1.4,wob,a:tx==='dot'?.7:.95})}}
  s.free=()=>{if(s.dead)return;s.dead=true;watch?.disconnect();for(const f of [s.hero,s.foe])f?.drop();canvas.remove();
   if(gl.isContextLost()||s.sick){gl.getExtension('WEBGL_lose_context')?.loseContext();return}
   for(const k in T)if(!DABS.includes(k))gl.deleteTexture(T[k]);for(const k in mesh)gl.deleteBuffer(mesh[k].b);
   if(F)for(const k in F){gl.deleteTexture(F[k].t);gl.deleteFramebuffer(F[k].f)}if(tiny){gl.deleteTexture(tiny.t);gl.deleteFramebuffer(tiny.f)}gl.deleteFramebuffer(peek);gl.deleteBuffer(slip);
   canvas.width=canvas.height=2;const dabs={};for(const k of DABS)dabs[k]=T[k];spare={canvas,gl,P,dyn,tri,dabs}};
  s.T=T;s.resize()
 }

 // ---- fighters
 const pics=new Map();
 // The painting a plain set is made from, once it has arrived.
 const artReady=url=>new Promise((ok,no)=>{const i=image(url);if(i.naturalWidth)return ok(i);i.addEventListener('load',()=>ok(i),{once:true});i.addEventListener('error',()=>no(Error('painting')),{once:true})});
 const image=url=>{let p=pics.get(url);if(!p){p=artLoad(url);pics.set(url,p);if(pics.size>24)pics.delete(pics.keys().next().value)}return p};
 // The opaque part of a picture, so feet stand on the floor whatever the padding.
 const boxes=new Map();
 function bounds(img,key){let b=boxes.get(key);if(b)return b;try{const n=96,c=document.createElement('canvas');c.width=c.height=n;const z=c.getContext('2d',{willReadFrequently:true});z.drawImage(img,0,0,n,n);const d=z.getImageData(0,0,n,n).data;let x0=n,x1=0,y0=n,y1=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(d[(y*n+x)*4+3]>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}b={x0:x0/n,x1:(x1+1)/n,y0:y0/n,y1:(y1+1)/n}}catch{b={x0:.04,x1:.96,y0:.04,y1:.98}}boxes.set(key,b);return b}
 // What went wrong last, kept on the phone and shown in Settings.
 let trips=0;const note=what=>{try{const a=JSON.parse(localStorage.getItem('ws.stageNotes')||'[]');a.unshift(what.slice(0,80)+' · '+new Date().toLocaleString());localStorage.setItem('ws.stageNotes',JSON.stringify(a.slice(0,5)))}catch{}};
 const small=im=>{const k=Math.min(1,768/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
 const sheet=async url=>{const r=await fetch(url);if(!r.ok)throw Error('sheet');const b=await r.blob();if(typeof createImageBitmap==='function')try{return await createImageBitmap(b)}catch{}
  const i=new Image,u=URL.createObjectURL(b);try{i.src=u;await i.decode();return i}finally{setTimeout(()=>URL.revokeObjectURL(u),2000)}};
 class Fighter{
  constructor(s,own){this.s=s;this.own=own;this.show=0;this.ink=[1,.6,.3];this.light=.5;this.bx=this.by=this.z=0;this.lift=0;this.size=1.5;this.tex={};this.key='';this.film={}}
  rest(){const k=this.s.spread;return this.own?[-.7*k**1.15,0,6.5]:[1.18*k**.9,0,9.2]}
  wear(id,alt){const key=id+(alt?'+':'');if(key===this.key)return;this.drop();this.key=key;this.id=id;this.alt=alt;this.since=this.s.now();this.fell=0;this.show=0;
   const t=affinity[id];this.type=t;this.ink=rgb(accents[t]);this.warm=[2,5,0].includes(t)?1:.45;
   const gait=battlePresence.gait(id);this.float=['wing','drift','tide'].includes(gait);this.gait=gait;
   this.span=(this.own?1.62:2.2)*heft.stature(id)*(this.own?1:.98);
   const rest=alt?(finalStarter(id)?awakeImg(id):radianceArt(id)):wildlingSrc(id),q=(n,url,go_=0)=>{if(!url)return;const im=image(url),gone=()=>this.key!==key||this.s.dead,again=()=>{if(go_<4)setTimeout(()=>{if(!gone())q(n,url,go_+1)},250+go_*400);else note('picture '+n+' '+key)},
    go=async()=>{try{await im.decode?.()}catch{}if(gone())return;const b=bounds(im,url),w=im.naturalWidth,h=im.naturalHeight;
     // A refused upload is tried again smaller, through a different road.
     let t=null;try{const c=go_?small(im):im;t=this.s.texture(c,{mips:!go_});const ok=await this.s.sound(t,c.naturalWidth||c.width,c.naturalHeight||c.height);if(gone()){if(!this.s.dead)this.s.gl.deleteTexture(t);return}if(!ok){this.s.gl.deleteTexture(t);t=null}}catch{t=null}
     if(t)this.tex[n]={t,b,w,h};else again()};
    if(im.naturalWidth)go();else{im.addEventListener('load',go,{once:true});im.addEventListener('error',()=>{pics.delete(url);again()},{once:true})}};
   q('rest',rest);if(hasCoilPose(id)||ascendantArt.has(id))q('coil',coilArt(id,alt));q('hit',attackArt(id,alt));
   const c=index?.[id+(alt?'-crown':'')];if(c)for(const n of ['idle','attack'])if(c[n])this.reel(n,c[n],key)}
  // A film is a sheet of trimmed frames. Until every pixel has arrived and been
  // checked, the drawn pose stays on stage, so there is never an empty frame.
  reel(n,m,key){const u=m.sheet;if(!u)return;const s=this.s,gone=()=>this.key!==key||s.dead,rest=ms=>new Promise(r=>setTimeout(r,ms));
   s.line=s.line.then(async()=>{if(gone())return;
    for(let i=0;i<2;i++)try{const im=await sheet(home+'clips/'+u.file);await rest(60);while(!gone()&&(s.act||s.director))await rest(120);if(gone()){im.close?.();return}
     const t=s.texture(im,{mips:false}),ok=await s.sound(t,u.sw,u.sh);im.close?.();if(gone()){if(!s.dead)s.gl.deleteTexture(t);return}if(!ok){s.gl.deleteTexture(t);note('film '+u.file);continue}
     const frames=u.f.map(([at,x,y,w,h,ox,oy,ow,oh])=>({at,on:[ox/m.w,oy/m.h,ow/m.w,oh/m.h],uv:[x/u.sw,y/u.sh,w/u.sw,h/u.sh]}));
     this.film[n]={m,t,frames,live:true,at:0,from:s.now()};await rest(90);return}catch{await rest(400)}})}
  // Which piece of the sheet to show. At rest the pieces are far apart, so each
  // one melts into the next; an attack keeps its crisp frames.
  roll(f){const {frames:F,m}=f;if(!f.on)f.at=((this.s.now()-f.from)*m.fps)%m.n;let i=0;while(i<F.length-1&&F[i+1].at<=f.at)i++;const a=F[i],last=i===F.length-1,b=last?F[0]:F[i+1],gap=b.at-a.at;
   if(!f.on&&F.length>3){const span=last?m.n-a.at:gap;return {a,b,k:cap((f.at-a.at)/(span||1))}}
   return {a:!last&&f.at-a.at>gap/2?b:a}}
  lost(t){return t-this.since>7&&!this.tex.rest&&!this.film.idle?.live&&!this.s.director}
  drop(){for(const k in this.tex)this.s.gl.deleteTexture(this.tex[k].t);for(const k in this.film)this.s.gl.deleteTexture(this.film[k].t);this.tex={};this.film={}}
  pose(t,dt){
   const s=this.s,a=s.act,mine=a&&a.own===this.own,A=a?t-a.t:-1,C=a?.contact||1,R=this.rest(),face=this.own?1:-1,o=this;
   let x=R[0],y=0,z=R[2],rot=0,sx=1,sy=1,pic='rest',film=null,flash=0,light=.5*this.warm,sway=0;
   const breath=Math.sin(t*(2.1+this.id%5*.13)+(this.own?0:2));
   if(this.float){y=.2+Math.sin(t*1.7+(this.own?0:1.4))*.09}
   if(mine&&A<a.end){
    const k=a.kind,wind=smooth(.12*C,.6*C,A)*(1-smooth(.62*C,.72*C,A)),go=smooth(.6*C,C*.97,A)*(1-smooth(C+a.dwell,C+a.dwell+.62,A)),T=s.other(this).rest();
    light+=wind*.75*Math.max(.6,this.warm)+(A>.6*C&&A<C+.2?.5:0);
    const F=this.film.attack;
    if(k==='melee'){const near=T[0]-face*(this.size*.5+s.other(this).size*.36);x=mixN(R[0],near,go);z=mixN(R[2],T[2]+(this.own?-.45:.45),go);y+=Math.sin(Math.PI*cap((A-.6*C)/(.4*C)))*(this.float?.5:.42)}
    else{x+=face*.25*go;y+=go*.08}
    if(F?.live&&k!=='support'){film=F;this.play(F,A,C,a);if(k==='melee')x-=face*.18*this.size*go}
    else{ // Drawn poses, pushed with weight.
     x-=face*wind*.16;sy=1-wind*.1+(A>.6*C&&A<C?.05:0);sx=1+wind*.07;rot=-face*wind*.07+face*go*.1;
     if(wind>.35&&this.tex.coil)pic='coil';if(A>.62*C&&A<C+a.dwell*.9&&this.tex.hit&&k!=='support')pic='hit';
     const land=A-C-a.dwell-.55;if(land>0&&land<.25){const q=Math.sin(Math.PI*land/.25);sy=1-q*.08;sx=1+q*.06}}
   }
   const hurt=a&&!mine&&a.power>0?t-s.hitAt:-1;
   if(hurt>=0&&hurt<1.7&&s.hitFoe===this){const p=s.power*(a.blocked?.35:1);x-=face*.42*p*Math.exp(-Math.max(0,hurt-.4)*2.4)*smooth(0,.2,hurt);y+=Math.sin(Math.PI*cap(hurt/.42))*.26*p;rot+=face*.36*p*Math.exp(-hurt*2.8)*smooth(0,.07,hurt);flash=hurt<.05?.55:hurt<.24?.28*(1-(hurt-.05)/.19):0;if(hurt<.5&&this.tex.coil&&p>.5&&!this.film.idle?.live)pic='coil'}
   if(!film&&this.film.idle?.live&&pic==='rest')film=this.film.idle;
   const m=mirrored(this);x+=m.x;y+=m.y;rot+=m.rot;sx*=m.s;sy*=m.s;
   if(!film){sy*=1+breath*.014;sway=breath*.045+Math.sin(t*3.3+this.id)*.012}
   const down=B&&(this.own?ally():opponent())?.hp<=0;this.fell=cap(this.fell+(down?dt*1.5:-dt*3));if(this.fell>0){const f=this.fell;y-=f*f*.35;rot-=face*f*.5;sy*=1-f*.2}
   if(down&&this.fell>.1&&this.fell<.9)for(let i=0;i<2;i++)s.emit({t:'star',p:[this.bx+(Math.random()-.5)*this.size,this.by+(Math.random()-.5)*this.size*.8,z-.05],v:[0,.5+Math.random()*.6,0],life:.9,s:.05,s1:.01,col:this.ink,a:1});
   const entry=smooth(0,.5,t-this.since);if(entry<1){sy*=.6+.4*entry;sx*=.6+.4*entry;flash=Math.max(flash,1-entry)}
   this.show=(film||this.tex.rest?1:0)*entry*(1-smooth(.35,1,this.fell))*m.a;
   Object.assign(this,{x,y,z,rot,sx,sy,pic,film_:film,flash,sway,light:light*this.show,lift:Math.max(0,y)});this.drive?.(t,dt);
   // One bad number would black out the whole set, so stand still instead.
   for(const [n,d] of [['x',R[0]],['y',0],['z',R[2]],['rot',0],['sx',1],['sy',1],['flash',0],['light',.5],['lift',0],['show',1],['sway',0]])if(!Number.isFinite(this[n])){this[n]=d;note('number '+n)}
   const v=this.frame();this.bx=this.x+(v.cx||0)*face*this.sizeOf(v);this.by=this.y+v.cy*this.sizeOf(v)*this.sy;
   this.spark(t,dt)
  }
  // World size of the picture on show, from the creature's own span.
  frame(){const f=this.film_;if(f){const m=f.m,film=this.roll(f),i=cap(Math.floor(f.at),0,m.n-1),b=m.box?.[i]||[m.ax,m.ay-.3];return {t:f.t,film,w:m.w,h:m.h,ax:m.ax,ay:m.ay,unit:1/m.rest,cx:-(b[0]-m.ax)*m.w/m.rest,cy:(m.ay-b[1])*m.h/m.rest}}
   const p=this.tex[this.pic]||this.tex.rest||this.tex.hit;if(!p)return {t:null,cx:0,cy:.45,unit:1,w:1,h:1,ax:.5,ay:1};
   const b=p.b,bw=(b.x1-b.x0)*p.w,bh=(b.y1-b.y0)*p.h;return {t:p.t,w:p.w,h:p.h,ax:(b.x0+b.x1)/2,ay:b.y1-.006,unit:1/Math.max(bw,bh),cx:0,cy:.5*bh/Math.max(bw,bh)}}
  sizeOf(){return this.span}
  draw(way,wet){if(this.show<.01)return;const v=this.frame();if(!v.t)return;const k=this.span*v.unit,w=v.w*k*this.sx,h=v.h*k*this.sy,flip=this.own,o={film:v.film,ax:flip?1-v.ax:v.ax,ay:v.ay,uv:flip?[1,0,0,1]:[0,0,1,1],sway:[this.sway*(this.span*.6),0,0,0]},amb=this.s.set.ambient||[1,1,1];this.size=this.span;
   if(way<0){if(wet<.05||this.sink!=null)return;this.s.board(v.t,this.x,-this.y,this.z,w,-h,{...o,rot:-this.rot,refl:1,blur:v.film?0:2,col:[.8,.75,.92,.5*wet*this.show]})}
   else this.s.board(v.t,this.x,this.y,this.z,w,h,{...o,rot:this.rot,amb:amb.map(q=>mixN(1,q,.6)),sink:this.sink,flash:[...(this.tint||[1,.92,.7]),this.flash],col:[1,1,1,this.show]})}
  play(f,A,C,a){ // Match the clip's own beats to the moment the hit must land.
   const {m}=f,b=m.beats,T=[[0,b.windup],[.6*C,b.launch],[C,b.contact],[C+.09*a.power,b.contact+.2],[C+.09+.24,b.land],[C+a.dwell+.05,b.land+6],[C+a.dwell+.7,b.home],[C+a.dwell+1.2,m.n-1]];
   let want=b.windup;for(let i=1;i<T.length;i++)if(A<=T[i][0]){want=mixN(T[i-1][1],T[i][1],(A-T[i-1][0])/(T[i][0]-T[i-1][0]||1));break}else want=T[i][1];
   f.on=true;f.at=cap(want,0,m.n-1)}
  rested(){const f=this.film.attack;if(f)f.on=false}
  spark(t,dt){if(this.show<.5)return;const hot=this.type===2,rate=(hot?9:4)*(.5+this.light);this.puff=(this.puff||0)+dt*rate;while(this.puff>1){this.puff--;const a=Math.random(),b=Math.random(),k=this.size;this.s.emit({t:this.type===3?'bubble':this.type===1?'leaf':[7,8,9,0].includes(this.type)?'star':'dot',p:[this.bx+(a-.5)*k*.8,this.by+(b-.35)*k*.5,this.z-.05],v:[(a-.5)*.4,.35+b*.7,(b-.5)*.3],life:.9+b*.9,s:.016+a*.022,col:this.ink,refl:-1,a:hot?1.2:.75,wob:1,rot:a*6,vr:2})}}
 }
 // Older scenes still move the page elements (entrances, bonding, capture).
 // Read those gestures and hand them to the figure on the set.
 function mirrored(f){const el=$(f.own?'friend':'enemy'),z={x:0,y:0,rot:0,s:1,a:1};if(!el?.getAnimations||!el.getAnimations().length)return z;const c=getComputedStyle(el),u=f.span/Math.max(60,el.offsetWidth);
  z.a=+c.opacity;if(c.scale!=='none')z.s=parseFloat(c.scale)||1;if(c.translate!=='none'){const [a,b=0]=c.translate.split(' ').map(v=>v.endsWith('%')?parseFloat(v)/100*el.offsetWidth:parseFloat(v)||0);z.x=a*u;z.y=-b*u}
  if(c.transform!=='none'){const m=new DOMMatrixReadOnly(c.transform);z.x+=m.e*u;z.y-=m.f*u;z.s*=Math.hypot(m.a,m.b)||1;z.rot=-Math.atan2(m.b,m.a)}if(c.rotate!=='none')z.rot-=parseFloat(c.rotate)*Math.PI/180;return z}

 // ---- camera work
 const blend=(a,b,k)=>({p:mix3(a.p,b.p,k),l:mix3(a.l,b.l,k),f:mixN(a.f,b.f,k),r:mixN(a.r,b.r,k)});
 function shots(s,a){
  const H=s.home(),C=a.contact,h=s.hero.rest(),f=s.foe.rest(),k=s.spread,W=k>1.5,wide=W?.82:1,E=C+a.dwell;
  const v=(px,py,pz,lx,ly,lz,fv,r=0)=>({p:[px,py,pz],l:[lx,ly,lz],f:fv*wide,r});
  const far=a.own?s.foe:s.hero;
  if(a.kind==='support')return [[0,H],[.5*C,v(f[0]*.1+h[0]*.6+(a.own?0:1.1),1.3,a.own?1.7:4.2,a.own?h[0]:f[0],1.0,a.own?h[2]:f[2],42)],[E+.1,v(h[0]*.5,1.6,1.4,a.own?h[0]:f[0],1.0,a.own?h[2]:f[2],42)],[E+.8,H]];
  if(a.own){
   const w=v(h[0]-.8,.72,2.5,h[0]+.18,.98,h[2]+.2,45,-.03),w2=v(h[0]-.92,.58,2.95,h[0]+.2,1,h[2]+.2,42,-.055);
   return a.kind==='melee'?[[0,H],[.37*C,w],[.6*C,w2],[.76*C,v(h[0]*.3-.55,.5,4,mixN(h[0],f[0],.6),1.42,8.6,52,.05)],[.97*C,v(-.2,.62,4.6,mixN(h[0],f[0],.72),1.32,9.1,46,.02)],[C+.12,v(.42,.82,4.7,f[0]-.32,1.12,9.1,46,-.035)],[E+.3,v(f[0]*.95,1.25,3.7,f[0]-.4,1.05,9,46,.01)],[E+1.3,H]]
    :[[0,H],[.42*C,w],[.62*C,w2],[.97*C,v(h[0]*.35,.95,2.7,mixN(h[0],f[0],.8),1.2,8.8,46,.03)],[C+.14,v(.3,1,3.9,f[0]-.1,1.12,9.2,42,-.03)],[E+.25,v(.42,1.3,3.1,f[0]-.2,1.08,9,42,.01)],[E+1.2,H]]}
  // The rival comes at you: low behind your partner, then the blow lands close.
  const w=v(h[0]+.05,.95,3.1,f[0]*.8,1.25,f[2],38,.03),w2=v(h[0]+.2,.8,3.5,f[0]*.8,1.3,f[2],33,.05);
  return a.kind==='melee'?[[0,H],[.42*C,w],[.6*C,w2],[.95*C,v(h[0]+1.0,.62,2.9,h[0]+.35,1.15,7.4,50,-.04)],[C+.12,v(h[0]+1.05,.85,2.5,h[0]+.05,.95,6.7,46,.04)],[E+.35,v(h[0]+.8,1.25,1.9,h[0]+.15,1,6.8,46,0)],[E+1.25,H]]
   :[[0,H],[.42*C,w],[.64*C,w2],[.98*C,v(h[0]+1.2,.9,2.2,h[0]+.3,1.1,7,48,-.03)],[C+.14,v(h[0]+1.1,1,2,h[0]+.1,.95,6.7,45,.035)],[E+.3,v(h[0]+.7,1.35,1.4,h[0]+.2,1.02,6.9,44,0)],[E+1.15,H]]}
 // Where an attack's camera stands at A seconds.
 const along=(R,A,rest)=>{let p=R[0];for(const q of R){if(A<q[0]){let k=cap((A-p[0])/(q[0]-p[0]));k=k*k*(3-2*k);return blend(p[1],q[1],k)}p=q}return rest};
 Stage.prototype.other=function(f){return f===this.hero?this.foe:this.hero};
 Stage.prototype.camera=function(t,dt){
  const a=this.act,A=a?t-a.t:-1,H=this.home();let cam=H,force=0,calm=1,bars=0,rush=0,dof=0,wind=0;
  if(a){const R=a.shots,end=R[R.length-1][0];cam=along(R,A,H);
   force=a.zeal;cam=blend(H,cam,force);const C=a.contact;calm=1-force*(1-(1-smooth(0,.4,A)+smooth(end-.7,end,A)));bars=a.big?smooth(0,.35,A)*(1-smooth(end-.8,end-.2,A)):0;wind=smooth(.1*C,.58*C,A)*(1-smooth(C,C+.6,A));rush=A>.62*C&&A<.8*C?Math.sin(Math.PI*(A/C-.62)/.18)*.08*force:0;dof=force*smooth(.1,.4*C,A)*(1-smooth(.68*C,.95*C,A));
   if(A>end){this.act=null;this.hero.rested();this.foe.rested()}}
  const n=this.spread>1.5?.6:1;cam={p:[cam.p[0]+Math.sin(t*.42)*.34*calm*n,cam.p[1]+Math.sin(t*.31+1)*.07*calm,cam.p[2]+Math.sin(t*.27)*.16*calm],l:[cam.l[0]+Math.sin(t*.42)*.05*calm,cam.l[1],cam.l[2]],f:cam.f,r:cam.r+Math.sin(t*.35)*.004};
  // First sight of the opponent: a slow push in from high and far.
  const intro=1-smooth(0,1.5,t-(this.open||0));if(intro>0&&!a)cam=blend(cam,{p:[1.3,2.9,-1.6],l:[.7,1.7,10],f:46,r:.03},intro);
  const q=t-this.hitAt,sh=q>=0&&q<.5?(1-q/.5)**2*this.power:0;cam.p[0]+=Math.sin(t*71)*.07*sh;cam.p[1]+=Math.sin(t*89+2)*.08*sh;cam.r+=Math.sin(t*63)*.022*sh;cam.f-=3*sh;
  const K={cam,sh,wind,dof,rush,bars,calm};return this.director?.(K,t,dt)||K};

 // ---- one attack, timed so the blow lands exactly when the rules say it does
 Stage.prototype.begin=function(own,m,contact,o){
  const id=(own?ally():opponent()).id,kind=!m.p?'support':o.melee?'melee':'ranged',big=o.big;
  this.hero.rested();this.foe.rested();
  this.act={own,id,kind,big,blocked:o.blocked,power:m.p?(big?1:.6):0,t:this.now(),contact,dwell:kind==='melee'?(big?.55:.34):.3,zeal:big?1:kind==='support'?.5:.62,type:m.t};
  this.act.end=contact+this.act.dwell+1.2;this.act.shots=shots(this,this.act)};
 Stage.prototype.blow=function(type,heavy,blocked){
  const a=this.act,t=this.now();this.hitAt=t;this.power=(heavy?1:.6)*(blocked?.55:1);const v=a&&!a.own?this.hero:this.foe;this.hitFoe=v;const face=v.own?-1:1,X=v.bx-face*v.size*.2,Y=v.by,Z=v.z-.25,col=rgb(accents[type]||'#ffffff'),k=heavy?1:.6;
  const hot=c=>c.map(q=>mixN(q,1,.35));
  for(let i=0;i<34*k;i++){const an=i*2.4,r=hash(i,8),sp=2+r*4.5;this.emit({t:'streak',p:[X,Y,Z],v:[Math.cos(an)*sp+face,Math.sin(an)*sp*.8+.8,-.8*r],g:3,life:.28+r*.42,s:.1+r*.16,s1:.02,rot:Math.atan2(Math.sin(an)*sp*.8+.8,Math.cos(an)*sp+face),col:hot(col),a:.9})}
  for(let i=0;i<28*k;i++){const r=hash(i,2),an=i*2.4;this.emit({p:[X+Math.cos(an)*.3,Y+Math.sin(an)*.4,Z],v:[Math.cos(an)*r*2.4+face*.5,1+r*2.4,-r*.8],g:2.2,life:.7+r*1.1,s:.03+r*.035,col,a:1.1,drag:1})}
  if(!v.float||heavy){for(let i=0;i<14*k;i++){const r=hash(i,4),an=i*.45;this.emit({t:'puff',p:[X+r-.5,.1,Z],v:[Math.cos(an)*2,.3+r*.6,Math.sin(an)*.8-.4],life:.7+r*.6,s:.3,s1:1,col:[.72,.6,.62],refl:0,a:.2,drag:2})}
   if(heavy)for(let i=0;i<14;i++)this.emit({t:'chip',p:[X,.1,Z],v:[(hash(i)-.5+face*.15)*4,2+hash(i,3)*2.8,-hash(i,5)*1.6],g:8,life:1.1,s:.06,s1:.05,refl:0,vr:8})}
  this.emit({t:'ring',flat:1,p:[X,.02,Z],life:.55,s:.3,s1:3.6*k,col,a:.8});this.emit({p:[X,Y,Z-.1],life:.2,s:1.1,s1:1.9,col:hot(col),a:.7*k+.1})};
 Stage.prototype.loop=function(at){
  if(this.dead)return;if(!this.canvas.isConnected||L!==this){api.leave(this);return}
  requestAnimationFrame(at=>this.loop(at));
  const t=at===undefined?this.now():Math.max(this.last||0,this.act?.t||0,(at-this.born)/1000),dt=Math.min(.05,t-this.last);
  if(!document.hidden)this.check();
  if(document.hidden||!this.ready){this.last=t;return}
  if(motionLow){api.leave(this);return}
  this.last=t;
  try{this.tick=t;this.resize();this.render(t,dt);this.glance(t);this.steer(t);this.tick=null}catch(err){this.tick=null;console.warn('Wildfront set skipped',err);note(String(err?.message||err));this.sick=true;if(++trips>2)api.on=false;api.leave(this);return}
  // Never leave an opponent missing: the painted scene underneath still has it.
  if(this.foe.key&&this.foe.lost(t)||this.hero.key&&this.hero.lost(t)){note('missing '+(this.foe.lost(t)?this.foe.key:this.hero.key));api.leave(this);return}
  // Drop resolution, never smoothness, on a phone that cannot keep up. If a
  // step down does not make frames shorter, sharpness was not the trouble (a
  // phone saving battery runs at half rate whatever we draw), so take it back.
  if(t-(this.open||t)>2.5&&dt<.25&&!settled&&!this.act&&!this.director){(this.beat||=[]).push(dt);if(this.beat.length>=50){
   const m=this.beat.sort((a,b)=>a-b)[25];this.beat=[];globalThis.speedNotes?.frame('battle',m*1000,this.scale);
   // Resizing empties the canvas to black. Draw this frame again before it is shown.
   const set=v=>{this.scale=pace=v;this.homeM=null;this.resize(true);this.render(t,0)};
   if(trial){if(m>trial.m*.9){set(trial.scale);settled=true}trial=null}
   else if(m>.0205&&this.scale>1){trial={m,scale:this.scale};set(Math.max(1,this.scale-.4))}
   else if(m<=.0205)calm_++,calm_>6&&(settled=true)}}
  if(!this.shown){this.shown=true;this.open=t;this.field.classList.add('onSet')}};
 // Two points fix a turn, a zoom and a shift. Using one point on each fighter,
 // drawn effects follow the camera and still start and land on the creatures.
 Stage.prototype.steer=function(t){
  const plane=$('duelPlane');if(!plane)return;const a=this.anchor(this.hero),b=this.anchor(this.foe),A=this.homeAt(a),B_=this.homeAt(b),P=this.at(a),Q=this.at(b);
  const dx=B_[0]-A[0],dy=B_[1]-A[1],ex=Q[0]-P[0],ey=Q[1]-P[1],n=dx*dx+dy*dy||1,c=(ex*dx+ey*dy)/n,s=(ey*dx-ex*dy)/n;
  plane.style.transform='matrix('+[c,s,-s,c,P[0]-c*A[0]+s*A[1],P[1]-s*A[0]-c*A[1]].map(v=>v.toFixed(4)).join()+')';
  const f=this.act&&this.act.kind!=='support'&&(this.act.own?this.hero:this.foe).film.attack;this.field.classList.toggle('filmed',!!f?.live);
  this.field.classList.toggle('inShot',!!(this.act?.big&&t-this.act.t>.05&&t-this.act.t<this.act.end-.7));
  };
 // The timing ring waits where the camera will show the blow landing. It used
 // to ride on the fighter, and the swing of a big shot carried it off screen.
 Stage.prototype.mark=function(ring){
  const a=this.act,H=this.home(),cam=blend(H,along(a.shots,a.contact,H),a.zeal);
  pulse.place(ring,...this.through(cam,this.anchor(a.own?this.foe:this.hero)))};
 Stage.prototype.anchor=function(f){const r=f.rest();return [r[0],f.span*.45+(f.float?.2:0),r[2]]};
 Stage.prototype.rect=function(f){const box=nativeRect.call(this.field),r=f.rest(),k=f.span,a=this.homeAt([r[0]-k/2,k*.98,r[2]]),b=this.homeAt([r[0]+k/2,0,r[2]]);return new DOMRect(box.x+a[0],box.y+a[1],b[0]-a[0],b[1]-a[1])};

 // A phone can take the graphics chip back at any time. Return to the painting.
 const guard=s=>s.canvas.addEventListener('webglcontextlost',()=>{if(!s.dead)api.leave(s)});
 // ---- public
 const api={on:true,venues:{},get live(){return !!L?.shown},get stage(){return L},
  leave(s=L){if(!s)return;if(L===s)L=null;s.field.classList.remove('onSet','inShot','filmed');const p=$('duelPlane');if(p)p.style.transform='';for(const id of ['friend','enemy']){const el=$(id);if(el&&el.setRect){delete el.setRect;delete el.getBoundingClientRect;delete el.dataset.stature}}s.free();try{if(B&&mode==='battle')heft.size(ally().id,opponent().id)}catch{}},
  open(field,venue){
   if(L)api.leave();const s=new Stage(field,venue);L=s;s.power=0;s.hero=new Fighter(s,true);s.foe=new Fighter(s,false);field.prepend(s.canvas);guard(s);s.arrived=s.load();s.loop();return s},
  enter(){
   if(L)api.leave();const field=$('field');if(!field||!B||!wanted())return;const venue=setFor();if(venue===null)return;
   let s;try{s=new Stage(field,venue)}catch(err){console.warn('Wildfront set unavailable',err);api.on=false;return}
   L=s;s.power=0;s.hero=new Fighter(s,true);s.foe=new Fighter(s,false);api.cast();guard(s);
   field.prepend(s.canvas);for(const [id,f] of [['friend',s.hero],['enemy',s.foe]]){const el=$(id);el.setRect=true;el.getBoundingClientRect=()=>s.rect(f)}
   s.arrived=s.load().catch(err=>{console.warn('Wildfront set missing',err);api.leave(s)});s.loop()},
  cast(){if(!L||!B)return;const a=ally(),e=opponent();L.hero.wear(a.id,!!(isAscended(a)||finalStarter(a.id)&&surgeActive($('friend')?.querySelector?.('.actor'))));L.foe.wear(e.id,!!(mythicArt(e.id)&&B.lowCall))},
  prepare(own,m,ms,o={}){if(!api.live)return false;api.cast();L.begin(own,m,ms/1000,o);return true},
  blow(...a){if(api.live)L.blow(...a)},
  warm(){const v=api.venues['arena/'+S?.i+'.webp'];if(v&&wanted())supply(v).catch(()=>{})}};

 // ---- hooks into the ordinary battle
 const boot=async()=>{try{const r=await fetch(home+'stage/index.json');if(!r.ok)return;const j=await r.json();api.venues=j.venues||{};index=j.clips||{}}catch{}};
 api.ready=typeof fetch==='function'&&typeof document!=='undefined'&&document.createElement?boot():Promise.resolve();
 if(typeof showBattle==='function'){
  const open=showBattle,refresh=updateBattle,cast=fx,ring=pulse.open,boom=battleSfx.impact,pan=battleCoda.pan,follow=followMove,plate=wildfrontVisual.battlePan;
  showBattle=function(...a){const r=open.apply(this,a);try{api.enter()}catch(err){console.warn('Wildfront set skipped',err)}return r};
  const chart=showMap;showMap=function(...a){const r=chart.apply(this,a);setTimeout(()=>{try{api.warm()}catch{}},1500);return r};
  updateBattle=function(...a){const r=refresh.apply(this,a);if(L)try{api.cast()}catch{}return r};
  const traits=(own,m)=>{const id=(own?ally():opponent()).id,sig=m.key==='s'+id,heavy=!!(own?B.powered:heavyTurn()),style=m.p?battleMotion.style(m):'';
   const melee=!!m.p&&(sig?starters.includes(id)?[4,5,6].includes(id):lineStrikes.melee(id)||[2,3,5,6,8,9,52,53,276,278,280,282].includes(id):['rush','vault','slash','roll','tap'].includes(style));
   const film=api.live&&(own?L.hero:L.foe).film.attack?.m;
  return {melee:m.p&&film?film.reach!=='ranged':melee,big:!!(m.finale||sig||heavy||m.p>=75),blocked:!own&&!!B.guarding}};
  let armed=false;
  pulse.open=function(o){const r=ring.call(this,o);if(r&&api.live&&B&&mode==='battle'){const own=o.own,k=B.powered,m=api.next||{p:1,t:o.type,key:''};armed=api.prepare(own,m,r.land-performance.now(),traits(own,m));if(armed)L.mark(r)}return r};
  const strike=battleStrikeFx;battleStrikeFx=async function(own,m){api.next=m;armed=false;try{return await strike.call(this,own,m)}finally{api.next=null;armed=false}};
  fx=async function(own,m){
   if(!api.live)return cast(own,m);
   if(!armed){const lead=quick?120:m.p?760:260,o=traits(own,m),sig=m.key==='s'+(own?ally():opponent()).id,hit=m.p?pulse.contact(own,m,(own?ally():opponent()).id,o.big,!!m.finale,sig):200;if(!quick)api.prepare(own,m,lead+hit,o);await wait(quick?lead/.31:lead)}
   armed=false;return cast(own,m)};
  battleSfx.impact=(t,heavy,blocked)=>{boom(t,heavy,blocked);if(api.live&&L.act)L.blow(t,!!heavy||L.act.big,!!blocked)};
  battleCoda.pan=(...a)=>api.live?undefined:pan(...a);
  followMove=(...a)=>api.live?undefined:follow(...a);
  wildfrontVisual.battlePan=(...a)=>api.live?undefined:plate(...a);
 }
 return api
})();

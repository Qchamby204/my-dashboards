'use strict';
// The moments players remember, staged on the 3D set: an evolution, making a
// friend, a legend arriving, a face-off and the win. Each one only borrows the
// camera, the light and the two figures. Outcomes, odds, saves and rewards are
// settled by the ordinary game before or after. If the set or a picture is
// missing, or motion is reduced or the pace is fast, the older scene plays.
const moments=(()=>{
 const cap=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,{PI,sin,cos,abs,random:rnd}=Math,tau=PI*2;
 const sm=(a,b,v)=>{v=cap((v-a)/(b-a));return v*v*(3-2*v)},bell=v=>sin(PI*cap(v)),out=v=>1-(1-cap(v))**3,into=v=>cap(v)**3;
 const mixc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),ink=t=>[1,3,5].map(i=>parseInt(accents[t].slice(i,i+2),16)/255),pale=(c,k=.5)=>mixc(c,[1,1,1],k);
 const hash=(i,j=1)=>{const s=sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
 const calm=()=>typeof motionLow!=='undefined'&&motionLow||quick||typeof requestAnimationFrame!=='function'||typeof document==='undefined'||!document.body?.animate;
 const able=()=>!calm()&&typeof setpiece!=='undefined'&&!!setpiece.open&&setpiece.on&&typeof WebGL2RenderingContext!=='undefined';
 const fx=(...a)=>{try{seaScore.fx(...a)}catch{}},duck=s=>{try{seaScore.duck(s)}catch{}},call=id=>{try{voice(id)}catch{}};
 const drum=(v=.1,bend=-6,delay=0)=>fx('drum',0,.3,v,delay,bend),air=(v=.06,bend=8,delay=0,d=.4)=>fx('sand',0,d,v,delay,bend);
 const chime=(hz,v=.05,delay=0,d=.9)=>fx('bell',hz,d,v,delay);
 let scene=null,hush=false,voice=typeof cry==='function'?cry:()=>{};

 // ---- pictures drawn once for each stage
 function kit(s){
  const T=s.T;if(T.shock)return T;
  const draw=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const z=c.getContext('2d');z.translate(w/2,h/2);z.fillStyle=z.strokeStyle='#fff';z.lineCap=z.lineJoin='round';f(z,w,h);return s.texture(c)};
  const radial=(z,r,st)=>{const g=z.createRadialGradient(0,0,0,0,0,r);st.forEach(([o,a])=>g.addColorStop(o,'rgba(255,255,255,'+a+')'));z.fillStyle=g};
  T.white=draw(8,8,(z)=>z.fillRect(-9,-9,18,18));
  T.shock=draw(512,512,z=>{radial(z,250,[[0,0],[.5,0],[.78,.16],[.9,.5],[.955,1],[.975,.7],[1,0]]);z.fillRect(-256,-256,512,512);z.globalCompositeOperation='destination-out';for(let i=0;i<70;i++){z.save();z.rotate(i*.0898+hash(i)*.05);z.fillStyle='rgba(0,0,0,'+hash(i,2)*.6+')';z.fillRect(120,-1.6,112,3+hash(i,4)*3);z.restore()}});
  T.beam=draw(128,512,(z,w,h)=>{const g=z.createLinearGradient(-w/2,0,w/2,0);[[0,0],[.3,.12],[.42,.55],[.5,1],[.58,.55],[.7,.12],[1,0]].forEach(([o,a])=>g.addColorStop(o,'rgba(255,255,255,'+a+')'));z.fillStyle=g;z.fillRect(-w/2,-h/2,w,h);const v=z.createLinearGradient(0,-h/2,0,h/2);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.35,'rgba(0,0,0,.25)');v.addColorStop(.9,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');z.globalCompositeOperation='destination-out';z.fillStyle=v;z.fillRect(-w/2,-h/2,w,h)});
  T.rays=draw(512,512,z=>{for(let i=0;i<26;i++){z.save();z.rotate(i*tau/26+hash(i)*.13);const r=150+hash(i,3)*104,w=.02+hash(i,5)*.05;const g=z.createLinearGradient(40,0,r,0);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');z.fillStyle=g;z.beginPath();z.moveTo(20,0);z.lineTo(r,-r*w);z.lineTo(r,r*w);z.fill();z.restore()}});
  T.sun=draw(512,512,z=>{radial(z,250,[[0,1],[.36,1],[.42,.62],[.6,.2],[1,0]]);z.fillRect(-256,-256,512,512)});
  T.disc=draw(256,256,z=>{z.beginPath();z.arc(0,0,122,0,tau);z.fill()});
  T.heart=draw(128,128,z=>{z.beginPath();z.moveTo(0,48);z.bezierCurveTo(-70,2,-50,-52,-22,-46);z.bezierCurveTo(-8,-43,0,-32,0,-24);z.bezierCurveTo(0,-32,8,-43,22,-46);z.bezierCurveTo(50,-52,70,2,0,48);z.fill()});
  T.flake=draw(128,128,z=>{z.lineWidth=6;for(let i=0;i<6;i++){z.rotate(tau/6);z.beginPath();z.moveTo(0,0);z.lineTo(0,-56);z.moveTo(0,-28);z.lineTo(-15,-42);z.moveTo(0,-28);z.lineTo(15,-42);z.stroke()}});
  T.flower=draw(192,192,z=>{for(let i=0;i<6;i++){z.save();z.rotate(i*tau/6);const g=z.createLinearGradient(0,-90,0,0);g.addColorStop(0,'#fff');g.addColorStop(.45,'#dcc3cd');g.addColorStop(1,'#6b3f55');z.fillStyle=g;z.beginPath();z.moveTo(0,0);z.bezierCurveTo(-50,-30,-38,-92,0,-82);z.bezierCurveTo(38,-92,50,-30,0,0);z.fill();z.strokeStyle='#5a2c44';z.lineWidth=3;z.stroke();z.restore()}z.fillStyle='#ffd968';z.beginPath();z.arc(0,0,17,0,tau);z.fill()});
  T.feather=draw(128,320,z=>{const g=z.createLinearGradient(-40,0,40,0);g.addColorStop(0,'#fff');g.addColorStop(.5,'#cfe3f5');g.addColorStop(1,'#fff');z.fillStyle=g;z.beginPath();z.moveTo(4,150);z.bezierCurveTo(-60,60,-46,-90,8,-152);z.bezierCurveTo(56,-70,46,70,4,150);z.fill();z.globalCompositeOperation='destination-out';z.lineWidth=5;for(const y of [-40,30,74]){z.beginPath();z.moveTo(6,y);z.lineTo(-52,y+34);z.stroke()}z.globalCompositeOperation='source-over';z.strokeStyle='#8fa9c8';z.lineWidth=4;z.beginPath();z.moveTo(4,158);z.quadraticCurveTo(-4,0,8,-138);z.stroke()});
  T.eye=draw(256,128,z=>{radial(z,120,[[0,.5],[.3,.2],[1,0]]);z.save();z.scale(1,.5);z.fillRect(-128,-128,256,256);z.restore();z.fillStyle='#fff';z.beginPath();z.moveTo(-74,8);z.quadraticCurveTo(-10,-44,76,-12);z.quadraticCurveTo(12,34,-74,8);z.fill();z.globalCompositeOperation='destination-out';z.beginPath();z.ellipse(4,-5,5,20,.1,0,tau);z.fill()});
  T.crack=draw(512,512,z=>{z.shadowColor='#fff';z.shadowBlur=16;for(let k=0;k<11;k++){let a=k*tau/11+hash(k)*.4,x=0,y=0;z.lineWidth=11*(1-hash(k,3)*.4);for(let j=0;j<9;j++){a+=(hash(k*9+j,7)-.5)*1.15;const l=17+hash(j,k+2)*17;z.beginPath();z.moveTo(x,y);x+=cos(a)*l;y+=sin(a)*l;z.lineTo(x,y);z.stroke();z.lineWidth*=.8;if(j===3){z.save();z.lineWidth=4;z.beginPath();z.moveTo(x,y);z.lineTo(x+cos(a+.9)*34,y+sin(a+.9)*34);z.stroke();z.restore()}}}});
  T.paw=draw(128,128,z=>{z.beginPath();z.ellipse(0,20,30,24,0,0,tau);z.fill();for(const [x,y] of [[-34,-10],[-13,-32],[13,-32],[34,-10]]){z.beginPath();z.ellipse(x,y,10,14,x*.01,0,tau);z.fill()}});
  T.hoof=draw(128,128,z=>{for(const k of [-1,1]){z.beginPath();z.ellipse(k*20,0,16,36,k*.18,0,tau);z.fill()}});
  T.pearl=draw(128,128,z=>{const g=z.createRadialGradient(-18,-20,4,0,0,56);g.addColorStop(0,'#fff');g.addColorStop(.5,'#fdeef6');g.addColorStop(.85,'#b7c7e6');g.addColorStop(1,'#8aa0cf');z.fillStyle=g;z.beginPath();z.arc(0,0,55,0,tau);z.fill()});
  T.curtain=draw(512,256,(z,w,h)=>{for(let i=0;i<170;i++){const x=-w/2+20+i*2.8,y=60+sin(i*.07)*28+sin(i*.19)*9,l=110+hash(i)*70,a=.09+.16*hash(i,4),e=sin(PI*i/170);const g=z.createLinearGradient(0,y-l,0,y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.85,'rgba(255,255,255,'+a*e+')');g.addColorStop(1,'rgba(255,255,255,0)');z.fillStyle=g;z.fillRect(x,y-l,5,l)}});
  T.crystal=draw(192,256,z=>{const face=(p,c)=>{z.fillStyle=c;z.beginPath();p.forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));z.closePath();z.fill()};face([[0,-118],[-62,-34],[0,-18]],'#f4f8ff');face([[0,-118],[62,-34],[0,-18]],'#c8d6f2');face([[-62,-34],[0,-18],[0,118]],'#aebfe6');face([[62,-34],[0,-18],[0,118]],'#e6eeff');z.strokeStyle='#ffffff';z.lineWidth=5;z.beginPath();z.moveTo(0,-118);z.lineTo(-62,-34);z.lineTo(0,118);z.lineTo(62,-34);z.closePath();z.stroke()});
  for(let k=0;k<3;k++)T['bolt'+k]=draw(256,512,z=>{const go=(x,y,w,n,s,d)=>{for(let j=0;j<n;j++){const X=x+(hash(j+s,k+1)-.5)*62+d,Y=y+504/12;z.shadowColor='#fff';z.shadowBlur=20;z.lineWidth=w;z.beginPath();z.moveTo(x,y);z.lineTo(X,Y);z.stroke();if(w>5&&(j===3||j===7))go(X,Y,3.4,4,s+j*7,(k+j)%2?22:-22);x=X;y=Y}};z.beginPath();let x=0;go(x,-254,8.5,12,k*13,0)});
  return T}

 // ---- camera: smooth paths through marked positions, with real cuts
 const at=(t,px,py,pz,lx,ly,lz,f,r=0)=>({t,v:[px,py,pz,lx,ly,lz,f,r]}),cut=k=>({...k,cut:true});
 // Marked by angle around a point on the floor: a turn, a distance, a height.
 const orb=(t,deg,R,h,ly,f,r=0,o=[0,8.4])=>{const a=deg*PI/180;return at(t,o[0]+sin(a)*R,h,o[1]-cos(a)*R,o[0],ly,o[1],f,r)};
 const track=keys=>T=>{let i=0;while(i<keys.length-1&&T>=keys[i+1].t)i++;const a=keys[i],b=keys[i+1];if(!b||b.cut)return a.v;
  const p=keys[i-1],n=keys[i+2],h=b.t-a.t,k=cap((T-a.t)/h),k2=k*k,k3=k2*k;
  return a.v.map((A,j)=>{const B_=b.v[j],m0=!p?0:a.cut?B_-A:(B_-p.v[j])/(b.t-p.t)*h,m1=!n?0:n.cut?B_-A:(n.v[j]-A)/(n.t-a.t)*h;return (2*k3-3*k2+1)*A+(k3-2*k2+k)*m0+(3*k2-2*k3)*B_+(k3-k2)*m1})};
 const lens=(f,s)=>{const a=s.cssW/s.cssH,k=a<.675?(.675/a)**.97:a>1.1?.84:1;return 2*Math.atan(Math.tan(f*PI/360)*k)*180/PI};

 // ---- one running scene
 function run(s,o){
  scene?.finish();const T=kit(s),hero=s.hero,foe=s.foe;
  return new Promise(ok=>{
   const g={s,hero,foe,T:0,dt:0,t0:null,done:false,quake:[],wash:[1,1,1,0],wind:0,rush:0,dof:0,bars:0,cues:(o.cues||[]).slice().sort((a,b)=>a[0]-b[0]),
    shake:(p=1,d=.5)=>g.quake.push([g.T,p,d]),
    glow:(t,x,y,z,w,h,c,a=1,rot=0)=>a>.003&&s.board(T[t],x,y,z,w,h,{refl:-1,col:[...c,a],rot}),
    paint:(t,x,y,z,w,h,c,a=1,rot=0,blur=0)=>a>.003&&s.board(T[t],x,y,z,w,h,{refl:0,col:[...c,a],rot,blur}),
    floor:(t,x,z,w,d,c,a=1)=>a>.003&&s.flat(T[t],x,z,w,d,{refl:-1,col:[...c,a]}),
    dark:(x,z,w,d,a)=>a>.003&&s.flat(T.dot,x,z,w,d,{col:[1,1,1,a],flash:[.01,.01,.05,1]}),
    emit:p=>s.emit(p)};
   scene=g;s.homeM=null;s.power=Math.min(s.power||0,0);if(o.wide)wide(true);
   const cam=typeof o.cam==='function'?o.cam:track(o.cam),free=s.free;
   const clean=()=>{if(scene===g)scene=null;s.free=free;clearTimeout(guard);tap?.remove();removeEventListener('keydown',key,true);
    if(!s.dead){s.director=s.under=s.over=s.wash=null;s.turn=0;s.mote=0;s.homeM=null;for(const f of [hero,foe]){f.drive=f.tint=f.sink=null;delete f.rest;f.rested()}}
    if(o.wide)wide(false)};
   g.finish=skipped=>{if(g.done)return;g.done=true;if(!o.keep||s.dead)clean();else{clearTimeout(guard);tap?.remove();removeEventListener('keydown',key,true);g.release=clean}
    try{o.end?.(!!skipped,g)}catch(err){console.warn('Wildfront scene ending skipped',err)}ok(!!skipped)};
   s.free=()=>{free();g.done?clean():g.finish(true)};
   const guard=setTimeout(()=>g.finish(true),(o.len+2.4)*1000);
   let tap=null;const key=e=>{if(!['Enter',' ','Escape'].includes(e.key))return;e.preventDefault();e.stopPropagation();skip()};
   const skip=()=>{if(g.T>=(o.skip??.4))g.finish(true)};
   if(o.skip!==false){tap=document.createElement('button');tap.className='momentTap';tap.type='button';tap.setAttribute('aria-label','Skip');tap.innerHTML='<span>Skip</span>';tap.addEventListener('click',e=>{e.stopPropagation();skip()});(o.host||$('game')).append(tap);addEventListener('keydown',key,true)}
   const draw=f=>f&&((t,dt)=>{try{f(g.T,g)}catch(err){console.warn('Wildfront scene drawing skipped',err);f=()=>{}}});
   s.under=draw(o.under);s.over=draw(o.over);
   s.director=(K,t,dt)=>{
    if(g.done&&!o.keep)return K;
    g.t0??=t;g.dt=dt;g.T=t-g.t0;const T=g.T;
    if(T>=o.len&&!g.done){g.finish(false);if(!o.keep)return K}
    try{while(g.cues.length&&T>=g.cues[0][0])g.cues.shift()[1](g);o.step?.(T,g)}catch(err){console.warn('Wildfront scene skipped',err);g.finish(true);return K}
    if(tap&&T>=(o.skip??.4))tap.classList.add('open');
    let v=cam(T,g).slice(),sh=0;g.quake=g.quake.filter(([a,,d])=>T-a<d);for(const [a,p,d] of g.quake)sh+=(1-(T-a)/d)**2*p;
    const back=o.back?sm(o.len-o.back,o.len-.02,T):0;v[6]=lens(v[6],s);
    // Whoever is watching breathes a little.
    v[0]+=sin(t*.9)*.025;v[1]+=sin(t*1.27+1)*.018;v[7]+=sin(t*.8)*.004;
    if(back){const H=K.cam,q=[...H.p,...H.l,H.f,H.r];v=v.map((a,i)=>mix(a,q[i],back))}
    v[0]+=sin(t*71)*.075*sh;v[1]+=sin(t*89+2)*.085*sh;v[7]+=sin(t*63)*.024*sh;v[6]-=2.6*sh;
    s.wash=mixc(g.wash,[1,1,1,0],back);s.turn=Math.atan2(v[0]-v[3],v[5]-v[2])*(1-back);
    return {cam:{p:v.slice(0,3),l:v.slice(3,6),f:cap(v[6],14,86),r:v[7]},sh:cap(sh,0,1.2)*.7,wind:g.wind,dof:g.dof,rush:g.rush,bars:g.bars,calm:0}};
   try{o.start?.(g)}catch(err){console.warn('Wildfront scene skipped',err);g.finish(true)}
  })}
 function wide(on){const f=document.querySelector('.campaignDuel');f?.classList.toggle('momentWide',on);f?.classList.toggle('momentOn',on)}
 // A big name, set one letter at a time.
 function title(host,small,name_,t,cls=''){
  host.querySelectorAll(':scope>.momentTitle').forEach(e=>e.remove());
  const e=document.createElement('div');e.className='momentTitle '+cls;e.setAttribute('aria-hidden','true');e.style.setProperty('--ink',accents[t]);e.style.setProperty('--n',Math.max(6,name_.length));
  if(small){const q=document.createElement('small');q.textContent=small;e.append(q)}
  const b=document.createElement('b');[...name_].forEach((c,i)=>{const l=document.createElement('i');l.style.setProperty('--i',i);l.textContent=c===' '?'\u00a0':c;b.append(l)});e.append(b);host.append(e);
  return {el:e,leave(){e.classList.add('out');setTimeout(()=>e.remove(),240)}}}

 // ---- shared pieces
 const ready=f=>f.film_||f.tex.rest?1:0;
 // Any figure can strike: its film if it has one, its drawn poses if not.
 function strike(f,A,C,dwell=.35){
  const F=f.film.attack,m=F?.m;if(A<0||A>C+dwell+.5)return false;
  if(F?.live&&m){f.film_=F;f.play(F,A,C,{power:1,dwell});f.x+=(f.frame().cx||0)*(f.own?-1:1)*f.span*.86*sm(0,.2,A)*(1-sm(C+dwell+.2,C+dwell+.45,A));if(A>C+dwell+.45)f.rested();return true}
  const w=sm(0,.55*C,A)*(1-sm(.68*C,.9*C,A)),go=sm(.68*C,C,A)*(1-sm(C+dwell,C+dwell+.45,A));
  if(w>.3&&f.tex.coil){f.pic='coil';f.film_=null}if(A>.78*C&&A<C+dwell&&f.tex.hit){f.pic='hit';f.film_=null}
  f.sy*=1-w*.12+go*.03;f.sx*=1+w*.08+go*.03;return true}
 function dust(g,x,z,k=1,col=[.72,.64,.66]){for(let i=0;i<16*k;i++){const a=i*tau/(16*k);g.emit({t:'puff',p:[x+cos(a)*.35,.1,z+sin(a)*.18],v:[cos(a)*2.4*k,.25+hash(i)*.5,sin(a)*1.1],life:.6+hash(i,2)*.5,s:.2*k,s1:.75*k,col,refl:0,a:.13,drag:2.2})}}
 function chips(g,x,z,n=12,k=1){for(let i=0;i<n;i++)g.emit({t:'chip',p:[x+(hash(i)-.5)*.5,.12,z-.1],v:[(hash(i,2)-.5)*4.4*k,1.8+hash(i,3)*3*k,-hash(i,5)*1.8],g:8,life:1.1,s:.055,s1:.05,refl:0,vr:8})}
 function spray(g,x,y,z,n,c,o={}){for(let i=0;i<n;i++){const a=i*2.4,r=hash(i,o.seed||8),v=(o.v||3)*(.35+r*.8);g.emit({t:o.t||'streak',p:[x+cos(a)*(o.r||.1),y+sin(a)*(o.r||.1),z],v:[cos(a)*v+(o.vx||0),sin(a)*v*.85+(o.vy??.5),-r*.7],g:o.g??2.4,life:(o.life||.45)*(.6+r*.7),s:(o.s||.13)*(.6+r*.8),s1:o.s1??.02,rot:o.t&&o.t!=='streak'?r*6:Math.atan2(sin(a)*v*.85+(o.vy??.5),cos(a)*v+(o.vx||0)),vr:o.vr||0,col:c,a:o.a??.9,refl:o.refl??-1,drag:o.drag||0,wob:o.wob||0})}}
 const ring=(g,x,z,c,s1=4,life=.7,a=.9)=>g.emit({t:'shock',flat:1,p:[x,.02,z],life,s:.3,s1,col:c,a});
 const spot=(f,u,v)=>{const q=f.frame();if(!q.t)return [f.x,f.y+1,f.z];const k=f.span*q.unit;return [f.x+(u-q.ax)*q.w*k*f.sx,f.y+(q.ay-v)*q.h*k*f.sy,f.z-.02]};

 // ================= evolution =================
 // What gathers from the floor, for each element: sprite, rise, sway, turn.
 const matter=[['dot',.7,1,0],['petal',.8,1,3],['dot',1.7,1,0],['bubble',1,1,0],['leaf',1.3,1,5],['star',2.2,1,8],['chip',.9,0,2],['flake',.6,2,1],['star',.7,2,1],['star',1,1,2]];
 function venue(){
  try{const i=Number.isInteger(S?.i)?S.i:0,v=setpiece.venues;return v[islandArena(i)]??v[islandArena(0)]??null}catch{return null}}
 function evolve(stage,e,family,reveal,classic){
  let old=null,over_=false,s=null,wait_=0;const home=venue();
  const fallback=()=>{if(over_||old)return;clearTimeout(wait_);stage.classList.remove('riseSet');try{s?.canvas.isConnected&&setpiece.leave(s)}catch{}old=classic(stage,e,family,reveal)};
  if(home===null)return classic(stage,e,family,reveal);
  const t=affinity[e.id],c=ink(t),hot=pale(c,.55),live=()=>finishRise===reveal&&stage.isConnected!==false,[mt,rise,wob,vr]=matter[t];
  stage.classList.add('riseSet');
  try{s=setpiece.open(stage,home);s.hero.own=false;s.hero.wear(e.from,false);s.foe.wear(e.id,false);s.hero.rest=s.foe.rest=()=>[0,0,8.4]}catch(err){console.warn('Wildfront evolution set skipped',err);fallback();return ()=>{over_=true;old?.()}}
  wait_=setTimeout(fallback,2800);
  const float=s.foe.float,P0=2.35,gaps=[.5,.42,.35,.28,.22,.17,.14,.11,.09,.08,.07],beats=[P0];for(const q of gaps)beats.push(beats.at(-1)+q);
  const END=beats.at(-1)+.1,BANG=END+.24,LAND=BANG+.36,HIT=LAND+1.12,NAME=HIT+.16,LEN=NAME+1.05;let label=null,seal=null;
  const cam=[orb(0,-7,5.7,1.35,.98,40),orb(1.15,-13,5.1,.95,.95,40),orb(P0,-25,5.3,.62,1.02,42,-.03),orb(P0+1.15,2,5.5,1.25,1.05,43),orb(END-.05,33,5.9,2.7,.92,45,.07),orb(BANG-.01,38,4.4,2.2,1.1,41,.09),
   cut(orb(BANG,-3,4.9,.42,1.35,47)),orb(LAND,-4,4.9,.4,1.05,47),orb(LAND+.5,-8,5,.6,1,45),orb(HIT-.12,2,5.2,.62,1,45),orb(HIT+.2,5,5.6,.8,1,47,.02),orb(LEN,0,6.6,1.2,.32,42),orb(LEN+1,0,6.7,1.25,.26,42)];
  const begin=()=>run(s,{len:LEN,skip:false,keep:true,cam:(T,g)=>{const v=track(cam)(T).slice();if(T>LEN){const k=T-LEN,wideish=s.cssW>s.cssH*1.45;v[0]+=sin(k*.32)*.7;if(wideish){v[0]+=1.5*sm(0,.5,k);v[3]+=1.5*sm(0,.5,k);v[4]=mix(v[4],.95,sm(0,.5,k))}}return v},
   start(g){try{const m=evolutionMarks[t][1],q=document.createElement('canvas');q.width=q.height=512;const z=q.getContext('2d');z.translate(256,256);z.strokeStyle='#fff';z.shadowColor='#fff';z.shadowBlur=14;z.lineWidth=3;for(const r of [236,204]){z.beginPath();z.arc(0,0,r,0,tau);z.stroke()}for(let i=0;i<9;i++){z.save();z.rotate(i*tau/9);z.translate(0,-220);z.scale(.85,.85);z.fillStyle='#fff';z.fill(new Path2D(m),'evenodd');z.restore()}z.scale(8.4,8.4);z.lineWidth=.9;z.fillStyle='#ffffff55';z.fill(new Path2D(m),'evenodd');z.stroke(new Path2D(m));seal=s.texture(q)}catch{}
    const shape=(f,mine)=>{f.drive=(t_,dt)=>{const T=g.T,on=ready(f);f.x=0;f.z=8.4;f.rot=0;
     let k=0;for(const b of beats)if(T>=b)k++;const newer=T>=END?1:k%2,u=k?T-beats[k-1]:9;
     f.flash=0;f.tint=mixc(c,[1,1,1],.5);
     if(T<BANG){ // The old shape glows, then the two shapes trade places.
      const lit=sm(1.25,P0-.1,T);f.flash=lit*.98;f.tint=mixc(c,[1,1,1],cap(.02+.8*Math.exp(-u*8)));f.y=(f.float&&!lit?f.y:mix(f.y,.12,lit))+.34*sm(1.1,2.2,T);
      const p=T>=P0?Math.exp(-u*9):0,grow=mix(1,1.05,sm(P0,END,T));f.sx=grow*(1-.24*p);f.sy=grow*(1+.2*p);
      f.show=(mine===!!newer?1:0)*on;if(T>END){const q=1-into((T-END)/.24);f.sx*=q;f.sy*=q;f.y+=(1-q)*1.1}
      if(f.film_&&lit>.6)f.film_=null;f.light=.5+3.4*sm(.9,2.3,T)+2*p}
     else{f.show=mine?on:0;const fall=cap((T-BANG)/(LAND-BANG));if(!float||f.id<0){f.y=T<LAND?1.7*(1-fall*fall):0}else f.y=mix(1.9,f.y,out((T-BANG)/1));
      const q=T-LAND,sq=q>0&&!float?bell(q/.26)*.16*Math.exp(-q*2):0;f.sy=(T<LAND?1.08:1-sq)*mix(.7,1,out((T-BANG)/.2));f.sx=(T<LAND?.95:1+sq*.8)*mix(.7,1,out((T-BANG)/.2));f.flash=T<LAND?1-.45*fall:.55*(1-sm(0,.45,q));f.light=2.2*(1-sm(LAND,LAND+1.1,T))+.6;
      const A=T-(HIT-.72);if(mine&&strike(f,A,.72,.34)){const go=sm(.5,.72,A)*(1-sm(1.02,1.6,A)),w=sm(0,.4,A)*(1-sm(.44,.6,A));f.z=8.4-1.25*go+.25*w;f.y+=.16*bell(cap((A-.44)/.36));f.light+=2.4*go}}
     f.lift=Math.max(0,f.y)}};
    shape(s.hero,false);shape(s.foe,true);s.parts=[];stage.classList.add('setLit')},
   cues:[[.05,()=>call(e.from)],[.55,g=>{duck(5);air(.05,-6,0,1.2)}],[1,()=>stage.classList.add('mayskip')],[1.2,()=>chime(196,.05,0,1.6)],[1.75,()=>chime(246.9,.05,0,1.6)],
    ...beats.map((b,i)=>[b,g=>{g.shake(.12+.03*i,.2);ring(g,0,8.4,c,2.4+i*.35,.5,.75);if(i<9||i%2){fx('drum',0,.16,.045+i*.004,0,i-5);chime(196*2**(i*1.6/12),.04,0,.4)}}]),
    [END,()=>air(.07,14,0,.3)],
    [BANG,g=>{s.hitAt=s.now();s.power=1;g.shake(1.1,.6);battleSfx.rise();fx('clash',0,.7,.08,0,-8);for(const [r,l] of [[9,1],[6,1.3],[3.4,.7]])ring(g,0,8.4,r===6?[1,1,1]:c,r,l,1);spray(g,0,1.2,8.2,60,hot,{v:6,life:.75,s:.2});spray(g,0,1.1,8.2,40,c,{t:mt,v:3.4,life:1.6,s:mt==='dot'?.05:.1,s1:.03,g:1,drag:1,vr:4,refl:['petal','leaf','chip'].includes(mt)?0:-1})}],
    [LAND,g=>{if(float){air(.07,-6,0,.6);ring(g,0,8.4,[1,1,1],3,.8,.5)}else{g.shake(.95,.5);battleSfx.impact(6,true,false);dust(g,0,8.4,1.5);chips(g,0,8.4,12,.9);ring(g,0,8.4,c,4.4,.6,.8)}}],
    [HIT-.6,()=>air(.05,8)],[HIT-.02,g=>{call(e.id);drum(.1);g.shake(.7,.45);const [x,y,z]=[-.35,1,6.4];spray(g,x,y,z,30,hot,{v:4.6,life:.5,s:.16});ring(g,0,7.2,c,5,.6,.7)}],
    [NAME,()=>{label=title(stage,types[t]+' · Evolved',names[e.id],t);chime(523,.05);chime(784,.045,.09);chime(1046,.04,.18,1.4)}]],
   step(T,g){
    if(!live()&&!g.done){g.finish(true);return}
    const dim=sm(.15,1.3,T)*(1-sm(BANG,BANG+.5,T)),after=T>BANG?1:0,flare=after*Math.exp(-(T-BANG)*2.2);
    g.wash=[mix(1,.17,dim)+flare*.6,mix(1,.18,dim)+flare*.55,mix(1,.26,dim)+flare*.6,.92*dim*(1-after)];s.mote=dim>.1?-1e6:Math.max(0,s.mote||0);
    g.wind=sm(P0,END,T)*(1-after);g.rush=T>END&&T<BANG+.2?.07:T>HIT-.12&&T<HIT+.12?.05:0;g.dof=.35*dim;
    // Light runs in along the floor and climbs.
    if(T>.75&&T<END-.1){const rate=mix(16,74,sm(.8,P0+1,T));g.pool=(g.pool||0)+rate*g.dt;while(g.pool>1){g.pool--;const a=rnd()*tau,r=2.2+rnd()*2.6,l=.62+rnd()*.5;
     g.emit({t:'streak',flat:0,p:[cos(a)*r,.05+rnd()*.1,8.4+sin(a)*r*.75],v:[-cos(a)*r/l,.12,-sin(a)*r*.75/l],life:l,s:.12,s1:.05,rot:Math.atan2(.12,-cos(a)),col:hot,a:.8});
     if(rnd()<.55){const b=rnd()*tau,q=.35+rnd()*.8;g.emit({t:mt,p:[cos(b)*q,.05,8.4+sin(b)*q*.6],v:[-cos(b)*.25,rise*(.8+rnd()),0],life:1.2+rnd()*.6,s:mt==='dot'?.045:.09,s1:.02,col:mt==='chip'?[1,.9,.75]:c,a:1,wob,vr,rot:rnd()*6,refl:['petal','leaf','chip'].includes(mt)?0:-1})}}}},
   under(T,g){
    const k=sm(.7,2.2,T)*(T<BANG?1:Math.exp(-(T-BANG)*2.6)),beat=T>=P0&&T<BANG?Math.exp(-((T-beats.filter(b=>b<=T).at(-1)))*8):0;
    if(seal){const w=(4.6+beat*.7)*mix(.5,1,out((T-.7)/1.4))*(T>BANG?1+(T-BANG)*2.2:1);s.flat(seal,0,8.4,w,w*.92,{refl:-1,col:[...c,.8*k]})}
    g.floor('dot',0,8.4,7,5.4,c,.24*k+.2*beat);
    g.glow('beam',0,2.4,8.6,2.3+beat*1.4,5.4,c,(.5+.35*beat)*k);g.glow('rays',0,1.3,8.75,5.5+beat*1.2,5.5+beat*1.2,c,.55*sm(P0-.4,P0+.8,T)*k,T*.5);g.glow('dot',0,1.15,8.7,4.6+beat,4.6+beat,c,.5*k+.35*beat);
    if(T>BANG){const q=T-BANG;g.glow('rays',0,1.4,8.9,7+q*3,7+q*3,hot,.95*Math.exp(-q*1.9),q*.35);g.glow('dot',0,1.3,8.8,6.5,6.5,c,.8*Math.exp(-q*2.4))}},
   over(T,g){if(T>END&&T<BANG+.12){const q=cap((T-END)/.24),r=mix(1.5,.16,q);g.glow('dot',0,1.42,8.2,r*2,r*2,[1,1,1],1.2);g.glow('star',0,1.42,8.1,1.1+q*2.6,1.1+q*2.6,hot,1,T*3);if(T>BANG-.03)g.glow('dot',0,1.4,8,12,12,[1,1,1],1.1)}},
   end(skipped,g){label?.leave();
    if(over_)return;
    if(skipped&&!s.dead){g.t0=s.now()-LEN;g.T=LEN;g.cues.length=0;s.parts=[];g.quake=[]}
    if(live())reveal()}});
  const look=()=>{if(over_||!live())return;if(s.dead||setpiece.stage!==s)return fallback();if(s.ready&&s.hero.tex.rest&&s.foe.tex.rest&&(s.foe.tex.hit||s.now()>1.6)){clearTimeout(wait_);begin();return}setTimeout(look,60)};
  const drop=s.free;s.free=()=>{stage.classList.remove('riseSet');drop()};
  s.arrived.catch(fallback);look();
  // Leave the new form standing on the set behind the result.
  return ()=>{over_=true;clearTimeout(wait_);if(old)return old();label?.leave();stage.classList.add('setLit');if(scene?.s===s&&!scene.done)scene.finish(true);else if(!scene||scene.s!==s){ // Skipped before the scene began.
    if(!s.dead){for(const f of [s.hero,s.foe])f.drive=()=>{f.show=f===s.foe?ready(f):0};s.director=K=>({...K,calm:0,cam:{p:[0,1.2,1.8],l:[0,.3,8.4],f:lens(42,s),r:0}})}}}}

 // ================= befriending =================
 // Each element says yes in its own way.
 const joys=[
  {say:'warm hay and sunlight',wash:[1.12,1.04,.88,0],go(g,x,z,i){g.emit({t:'dot',p:[x+(rnd()-.5)*2.6,.1,z+(rnd()-.5)],v:[0,.5+rnd()*.7,0],life:1.6,s:.05,s1:.02,col:[1,.86,.5],a:1,wob:1})}},
  {wash:[1.02,1.1,.94,0],go(g,x,z,i){if(i<26){const a=i*2.4,r=.4+i*.075;g.emit({t:'flower',flat:0,p:[x+cos(a)*r,.13,z+sin(a)*r*.55],life:2.6,s:.02,s1:.16,col:i%3?[1,.72,.84]:[1,.96,.8],refl:0,a:1,rot:a,vr:.3})}g.emit({t:'petal',p:[x+(rnd()-.5)*2.4,2.6,z-.3],v:[-.2,-.7,0],life:2.2,s:.075,s1:.07,col:[1,.72,.86],refl:0,vr:2,wob:2,rot:rnd()*6})}},
  {wash:[1.16,.96,.8,0],go(g,x,z,i){g.emit({p:[x+(rnd()-.5)*2.8,.1,z+(rnd()-.5)],v:[0,.9+rnd(),0],life:2,s:.09+rnd()*.06,s1:.05,col:[1,.5+rnd()*.25,.14],a:1.3,wob:1});if(i%4===0)g.emit({t:'star',p:[x+(rnd()-.5)*2,.2,z-.2],v:[0,1.6,0],life:1.2,s:.06,s1:.01,col:[1,.9,.5]})}},
  {wash:[.86,1.04,1.14,0],go(g,x,z,i){g.emit({t:'bubble',p:[x+(rnd()-.5)*2.8,.1,z+(rnd()-.5)*.8],v:[0,.7+rnd()*.8,0],life:2.4,s:.05+rnd()*.1,s1:.11,col:[.8,1,1],refl:-1,a:1,wob:1});if(i%7===0)ring(g,x+(rnd()-.5)*2,z-rnd()*.6,[.6,.95,1],1.1,.9,.7)}},
  {wash:[1,1.08,1.04,0],go(g,x,z,i){const a=i*.5;g.emit({t:i%3?'leaf':'feather',p:[x+cos(a)*1.4,.2+(i%20)*.09,z+sin(a)*.6],v:[-sin(a)*2.2,.7,cos(a)*.8],life:1.7,s:.08,s1:.07,col:i%3?[.7,1,.62]:[1,1,1],refl:0,vr:3,rot:a})}},
  {wash:[1.1,1.08,.9,0],go(g,x,z,i){g.emit({t:'star',p:[x+(rnd()-.5)*2.6,.2+rnd()*1.7,z-.2],v:[(rnd()-.5)*3,(rnd()-.3)*3,0],life:.45,s:.13,s1:.01,col:[1,.93,.35],a:1.2,vr:9});if(i%6===0)g.emit({t:'bolt'+i%3,p:[x+(rnd()-.5)*2.4,.7,z+.2],life:.13,s:.45,s1:.45,col:[1,.95,.6],a:.8})}},
  {wash:[1.1,1.02,.9,0],go(g,x,z,i){g.emit({t:i%3?'star':'crystal',p:[x+(rnd()-.5)*2.7,.05,z+(rnd()-.5)],v:[0,.5+rnd()*.6,0],life:2.1,s:.07+rnd()*.05,s1:.05,col:i%3?[1,.8,.42]:[1,.86,.66],refl:i%3?-1:0,vr:1.2})}},
  {wash:[.9,1,1.16,0],go(g,x,z,i){g.emit({t:'flake',p:[x+(rnd()-.5)*3,2.7,z-.4+rnd()*.7],v:[0,-.75,0],life:2.4,s:.05+rnd()*.07,s1:.06,col:[.9,.97,1],refl:-1,a:.95,vr:1,wob:2});if(i<3)ring(g,x,z,[.75,.95,1],3+i,1.3,.7)}},
  {wash:[.72,.68,.98,.1],go(g,x,z,i){const a=i*.42;g.emit({t:i%5?'star':'heart',p:[x+cos(a)*1.3,.25+(i%26)*.075,z+sin(a)*.5],v:[-sin(a)*.7,.25,0],life:1.9,s:.08,s1:.03,col:i%5?[.83,.66,1]:[1,.6,.9],vr:1,rot:0})}},
  {wash:[1.12,1.08,1.02,0],go(g,x,z,i){g.emit({t:'star',p:[x+(rnd()-.5)*2.8,2.5,z-.2],v:[0,-.9,0],life:2,s:.1,s1:.05,col:[[1,.95,.75],[1,.76,.84],[.62,.95,1],[1,.85,.5]][i%4],a:1,vr:2,wob:1})}}];
 const words=['Best of friends','In full bloom','A warm welcome','Go with the tide','A second wind','A bright spark','Solid as rock','Snow day','Under the same moon','Written in the stars'];
 // The answer is already known here. The scene only decides how to tell you.
 // prop: a crystal or the thing you offered. beats: how long it thinks.
 async function offer({prop,caught,beats=3,tint=[1,1,1],say}){
  if(!able()||!setpiece.live||!B)return false;
  const s=setpiece.stage,fight=B,m=opponent(),t=affinity[m.id],c=ink(t),grand=legendFight()||proud(m.id);if(!s.foe.tex.rest&&!s.foe.film.idle?.live)return false;
  const H=s.hero.rest(),F=s.foe.rest(),face=[F[0]-s.foe.span*.28,s.foe.span*.62+(s.foe.float?.2:0),F[2]],drop=[F[0]-s.foe.span*.6,.42,F[2]-.55],host=$('field');
  const kitT=kit(s),art=prop&&await picture(s,prop);if(B!==fight||s.dead)return false;
  // The moment of truth moves about, so nobody can read it from the clock.
  const seed=(m.id*7+fight.turn*13+Math.round(m.hp))%3,n=caught?beats:beats===1?1:1+seed%beats,ON=1.28,pace_=[0,.7,1.42,2.2],WHEN=ON+(beats===1?.7:pace_[n]+(n===3?.32:0))+.1;
  const gag=grand?'glare':['bonk','sneeze','turn'][(m.id+fight.turn)%3],LEN=caught?WHEN+3.35:WHEN+(gag==='bonk'?1.75:1.6);let label=null,met=0;
  const E=WHEN,mid=mix(H[0],F[0],.62);
  const base=[at(0,.05,1.6,.9,.3,1.2,8.4,40),at(.62,-.12,.92,3.9,F[0]*.62,.86,9,38,-.015),at(ON,.02,.8,4.6,drop[0]+.28,.74,9,36,-.01),at(E-.12,.12,.78,5.6,drop[0]+.3,.8,9,30+(beats===1?5:0),.012)];
  const gap_=Math.max(1.05,(s.hero.span+s.foe.span*.86)*.41),mid_=H[0]+gap_*.53,near=2.6-(gap_-1.05)*2.4;
  const good=[at(E+.16,.1,.7,5.3,F[0]-.35,.98,9,38,-.02),at(E+.7,.02,.8,3.7,mix(H[0],F[0],.4),1,8,43),at(E+1.45,mid_-.2,.72,near+.2,mid_,.88,7.2,44,.015),at(LEN-.35,mid_+.08,.8,near,mid_+.02,.8,7.2,43),at(LEN,mid_+.1,.8,near,mid_+.02,.8,7.2,43)];
  const bad=[at(E+.12,.2,.7,5,F[0]-.4,.92,9,40,.05),at(E+.7,.1,1,3.9,F[0]*.75,1,9,41,-.01),at(LEN,.12,1.6,1.4,.2,1.25,8.4,40)];
  const gap=Math.max(1.05,(s.hero.span+s.foe.span*.86)*.41),spotHero=H[0]+gap,J0=E+.5,J1=E+1.35; // It comes over in hops and settles beside your partner.
  tell(say);
  const skipped=await run(s,{len:LEN,skip:.5,back:caught?0:.55,cam:[...base,...(caught?good:bad)],
   start(g){host.parentElement?.classList.add('momentOn');
    s.foe.drive=(t_,dt)=>{const f=s.foe,T=g.T;let lean=sm(.95,ON,T);
     const nod=T>ON&&T<E?sin((T-ON)*8)*.5+.5:0;
     if(T<E){f.x-=lean*.2;f.rot+=lean*.07+nod*.022;f.sy*=1-lean*.05;f.sx*=1+lean*.03;if(beats>1&&T>E-.32){const q=sm(E-.32,E-.1,T);f.sy*=1-q*.05}
      f.light+=.7*lean;f.flash=Math.max(f.flash,.16*g.pulse||0);f.tint=c;return}
     const u=T-E;
     if(caught){const k=cap((T-J0)/(J1-J0)),e=k*k*(3-2*k);f.x=mix(f.x-.2*(1-e),spotHero,e);f.z=mix(f.z,H[2]+.55,e);const hop=k>0&&k<1?abs(sin(k*PI*3))*.42:0,joy=u<.5?bell(u/.5)*.5:0,after=T>J1?abs(sin((T-J1)*6.5))*.16*Math.exp(-(T-J1)*1.6):0;
      f.y+=hop+joy+after;const sq=(1-Math.min(1,(hop+joy+after)*8))*(u<.62||T>J0&&T<J1+.7?.07:0);f.sy*=1-sq+.04*(hop>0);f.sx*=1+sq;f.rot+=k>0&&k<1?-.07*sin(k*PI*3):0;const sc=mix(1,.86,e);f.sx*=sc;f.sy*=sc;f.flash=.7*Math.exp(-u*6);f.tint=pale(c,.6);f.light+=1.6*Math.exp(-u*.9);f.lift=f.y}
     else if(gag==='glare'){f.flash=.4*Math.exp(-u*7);f.tint=[1,.35,.3];strike(f,u+.34,.34,.5);f.x+=-.35*bell(u/.9)}
     else if(gag==='bonk'){strike(f,u+.26,.26,.16);f.x-=.24*bell(u/.4);if(u>.7){f.y+=abs(sin((u-.7)*9))*.13*(1-sm(1.2,1.5,u))}}
     else if(gag==='sneeze'){const q=u<.08?1:Math.exp(-(u-.08)*5);f.x+=.62*out(u/.3)*(1-sm(.8,1.5,u));f.y+=.3*bell(u/.36);f.rot+=-.2*q;f.sy*=1-.1*q}
     else{const q=sm(0,.18,u)*(1-sm(.9,1.4,u));f.sx*=1-2*q;f.y+=.1*abs(sin(u*10))*(1-sm(0,.5,u))}};
    s.hero.drive=()=>{const f=s.hero,T=g.T;f.light*=.7;const aside=sm(.45,1.05,T)*(1-sm(E+.15,E+.75,T));f.x-=1.15*aside;if(caught&&T>J1-.1){const u=T-J1;f.y+=abs(sin(u*7))*.13*Math.exp(-u*1.3);f.lift=f.y}else if(T<.5)f.x+=.08*bell(T/.5)}},
   cues:[[.08,()=>{air(.05,6);duck(caught?5:3.4)}],[.62,g=>{fx('block',0,.08,.05);ring(g,drop[0],drop[2],tint,1.1,.5,.7)}],
    ...(beats===1?[[ON+.1,()=>drum(.05,-3)]]:pace_.slice(0,3).flatMap((p,i)=>[[ON+p+.02,g=>{if(ON+p<E-.1){g.beat=g.T;drum(.07+i*.018,-4-i);drum(.05+i*.015,-7-i,.16);chime([262,294,330][i],.05,.02,.7);ring(g,drop[0],drop[2],mixc(tint,c,i/3),1.3+i*.4,.8,.85)}}]])),
    [E,g=>{if(caught){g.beat=-9;battleSfx.rise();[523,659,784,1046].forEach((f,i)=>chime(f,.055,i*.07,1.2));call(m.id);g.shake(.28,.3);ring(g,drop[0],drop[2],c,5,1,1);ring(g,drop[0],drop[2],[1,1,1],3,.7,.8);spray(g,...drop,46,pale(c,.4),{v:4,life:.8,s:.15});spray(g,...drop,16,[1,.36,.5],{t:'heart',refl:0,v:1.7,life:1.5,s:.09,s1:.06,g:-.35,drag:1.6,vy:.9});tell(name(m)+' likes you!')}
     else{battleSfx.impact(t,grand,true);call(m.id);
      if(gag==='glare'){g.shake(.9,.5);ring(g,F[0],F[2],[1,.4,.3],4,.6,.8);dust(g,F[0],F[2],1);spray(g,...drop,26,[1,.8,.7],{v:4.4,life:.6})}
      else if(gag==='bonk'){g.shake(.5,.3);spray(g,...drop,14,[1,.95,.7],{t:'star',v:2.6,life:.6,s:.08})}
      else if(gag==='sneeze'){air(.1,-9,0,.3);for(let i=0;i<16;i++)g.emit({t:'puff',p:[face[0]-.1,face[1]-.15,face[2]-.2],v:[-2.6-rnd()*2,(rnd()-.4)*1.2,-1],life:.7,s:.1,s1:.55,col:[.95,.97,1],refl:0,a:.17,drag:3})}
      tell(name(m)+({glare:' stands its ground.',bonk:' knocked it back at you!',sneeze:' sneezed!',turn:' looked the other way.'})[gag])}}],
    ...(caught?[[J0,()=>battleSfx.settle()],[J0+.28,()=>fx('block',0,.08,.05)],[J0+.57,()=>fx('block',0,.08,.05)],[J1,g=>{fx('block',0,.1,.06);ring(g,spotHero,H[2]+.5,c,3,1,.8);spray(g,(H[0]+spotHero)/2,1.1,H[2]-.1,14,[1,.36,.5],{t:'heart',refl:0,v:1.2,life:1.7,s:.1,s1:.07,g:-.3,drag:1.4,vy:.8})}],
     [J1+.12,()=>{label=title(host,words[t],names[m.id],t,'field');chime(784,.05);chime(1175,.04,.1,1.5)}]]:gag==='bonk'?[[E+.42,g=>{g.shake(.8,.35);fx('block',0,.12,.1,0,-6);fx('anvil',0,.2,.04,.02,-3)}]]:[])],
   step(T,g){
    const hush_=sm(.3,1.1,T)*(1-sm(E,E+.35,T)),k=beats===1?.5:1;g.pulse=Math.exp(-Math.max(0,T-(g.beat??-9))*4.5);
    const J=joys[t].wash,q=caught?sm(E,E+.8,T):0;g.wash=[mix(1,.5,hush_*k),mix(1,.5,hush_*k),mix(1,.62,hush_*k),.45*hush_*k].map((v,i)=>mix(v,J[i],q));g.dof=.85*sm(.4,1,T)*(1-sm(E,E+.3,T));
    if(caught&&T>E+.2){g.joy=(g.joy||0)+g.dt*24;met??=0;while(g.joy>1){g.joy--;joys[t].go(g,mix(F[0],(H[0]+spotHero)/2,sm(J0,J1,T)),mix(F[2],H[2]+.3,sm(J0,J1,T)),met++)}}},
   under(T,g){const k=sm(.7,1.1,T)*(1-sm(E,E+.4,T));g.floor('dot',drop[0],drop[2],2.6+g.pulse,1.8,tint,.4*k+.4*g.pulse*k);if(caught&&T>E)g.glow('rays',s.foe.bx,s.foe.by,s.foe.z+.3,4.6,4.6,pale(c,.3),.55*Math.exp(-(T-E)*.9),T*.4)},
   over(T,g){ // The gift, on its way and waiting.
    const u=T-E;let x,y,z,sc=1,rot=0,a=1;const fly=cap((T-.1)/.52);
    if(T<.1)return;if(T<.62){x=mix(H[0]+.35,drop[0],fly);y=mix(.9,drop[1]-.2,fly)+sin(PI*fly)*1.05;z=mix(H[2]-.2,drop[2],fly);rot=(1-fly)*9}
    else{const b=T-.62;[x,,z]=drop;y=drop[1]-.2+abs(sin(b*7.5))*.3*Math.exp(-b*4.2)+.2*sm(.3,.8,b)+sin(T*2.6)*.035*sm(.4,1,b);sc=1+.22*g.pulse}
    if(u>0){if(caught){sc=1+out(u/.25)*.5;a=1-sm(.05,.3,u);y+=u*.7}
     else if(gag==='bonk'){const k=cap(u/.42),K=[.12,.86,3.2];if(u<.42){x=mix(x,K[0],k);y=mix(y,K[1],k)+.35*bell(k);z=mix(z,K[2],k*k)}else{const q=u-.42;[x,y,z]=K;x+=q*.5;y+=q*.9-q*q*4.6;a=1-sm(.4,.6,q)}rot=u*17}
     else if(gag==='glare'){a=1-sm(0,.07,u)}else if(gag==='sneeze'){x-=out(u/.8)*2.2;y=Math.max(.17,y-u*.8);rot=-u*13;a=1-sm(.7,1,u)}else a=1-sm(.6,1.1,u)}
    const w=art?.w??.4,h=art?.h??.5;g.glow('dot',x,y,z-.02,1.15*sc+g.pulse*.8,1.15*sc+g.pulse*.8,mixc(tint,c,.35),(.55+.5*g.pulse)*a);s.board(art?.t||kitT.crystal,x,y,z-.04,w*sc,h*sc,{refl:0,col:[...(art?[1,1,1]:tint),a],rot});if(!art)g.glow('star',x-.06,y+.1,z-.06,.5*(.6+g.pulse),.5*(.6+g.pulse),[1,1,1],.8*a,T)},
   end(){host.parentElement?.classList.remove('momentOn');label?.leave()}});
  if(art)try{s.gl.deleteTexture(art.t)}catch{}
  if(s.canvas.isConnected&&!s.dead&&caught)s.foe.drive=()=>{const f=s.foe;f.x=spotHero;f.z=H[2]+.55;f.sx*=.86;f.sy*=.86};
  return true}
 const proud=id=>id>=276||id>=49&&id<=54||[123,132,141].includes(id);
 function picture(s,svg){return new Promise(ok=>{const i=new Image,done=setTimeout(()=>ok(null),350);i.onload=()=>{clearTimeout(done);try{const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(i,0,0,192,192);ok(s.dead?null:{t:s.texture(c),w:.52,h:.52})}catch{ok(null)}};i.onerror=()=>{clearTimeout(done);ok(null)};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-3 -3 54 54" stroke="#452d33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg>')})}

 // ================= legends =================
 const C=[0,8.4]; // where a legend comes to stand
 // Four steps shared by every arrival: roar, name, dust, and the camera kick.
 function roar(g,id,o={}){const t=affinity[id],c=ink(t),f=g.foe;call(id);call(id);drum(.13,-9);fx('clash',0,.9,.075,0,-12);air(.08,-10,.03,.8);
  g.shake(o.shake??1.25,.95);s_flash(g,.8);const [x,y,z]=o.mouth?spot(f,...o.mouth):[f.x-f.span*.32,f.y+f.span*.62,f.z-.1];
  for(const [r,l] of [[7.5,.9],[4.5,.7],[11,1.2]])ring(g,f.x,f.z,r===4.5?pale(c,.6):c,r,l,.5);
  for(let i=0;i<38;i++){const a=PI+(hash(i)-.5)*1.7,v=4+hash(i,3)*5;g.emit({t:'streak',p:[x,y,z-.1],v:[cos(a)*v,sin(a)*v*.8,-2-hash(i,6)*3],life:.35+hash(i,2)*.35,s:.2,s1:.04,rot:Math.atan2(sin(a)*.8,cos(a)),col:pale(c,.4),a:.85})}
  o.after?.(x,y,z)}
 const s_flash=(g,p)=>{g.s.hitAt=g.s.now();g.s.power=p};
 // One entry per legend. T is seconds. body() poses it, over() and under()
 // paint light around it, step() sets the weather. None share an idea.
 const arrivals={
  // Night is swallowed first. Two eyes, then the ring of the eclipse.
  49:{len:4.5,roar:3.05,cam:[orb(0,-6,5.6,.7,2.1,40),orb(1.2,-2,4.9,.62,1.75,38),orb(2.1,4,4.4,.55,1.6,38,.02),orb(3,-3,5.4,.5,1.3,44),orb(3.35,-5,5,.45,1.4,46,-.03),orb(4.5,-8,5.9,.8,1.15,43)],
   cues:[[.1,()=>{duck(3.2);air(.05,-12,0,1.6)}],[1.05,()=>chime(155,.06,0,1.4)],[1.72,()=>chime(147,.05,0,1)],[2.05,g=>{drum(.09);g.shake(.4,.5)}]],
   step(T,g){const d=sm(.05,.95,T),k=sm(2.3,3,T);g.wash=[mix(1,.05,d)+k*.62,mix(1,.045,d)+k*.5,mix(1,.1,d)+k*.8,.75*d*(1-k)];g.s.mote=-1e6},
   body(T,f){f.show*=sm(1.95,2.1,T);f.tint=[.01,.005,.03];f.flash=1-sm(2.35,3,T);f.x+=sin(T*1.7)*.06;f.light=.4+2*sm(2.3,3,T)},
   under(T,g){const k=sm(1.95,2.5,T),e=1-.55*sm(3.2,4.2,T);g.glow('sun',.1,1.75,9.2,6.4*k,6.4*k,[1,.62,.2],.95*k*e);g.glow('rays',.1,1.75,9.25,9*k,9*k,[.75,.4,1],.85*k*e,T*.2);g.paint('disc',.1,1.75,9.1,2.55*k,2.55*k,[.01,.005,.03],k*(1-sm(2.7,3.2,T)));
    if(T<2.3){const q=sm(0,.9,T);g.glow('sun',mix(2.6,-.1,q),3.6,12.1,4.4,4.4,[1,.6,.25],.55*q*(1-sm(1.9,2.3,T)));g.paint('disc',mix(2.6,-.1,q),3.6,12,1.75,1.75,[.012,.01,.03],q*(1-sm(1.9,2.3,T)))}},
   over(T,g){const o=sm(1.05,1.2,T)*(1-sm(2.6,3,T))*(T>1.66&&T<1.82?abs(T-1.74)/.08:1);if(o<=0)return;const [x,y,z]=spot(g.foe,.31,.285);g.glow('eye',x+.02,y,z-.05,.62,.31*o,[1,.7,.25],1.2,-.12);g.glow('eye',x-.3,y+.02,z-.05,.42,.24*o,[1,.7,.25],.9,.18);g.glow('dot',x-.1,y,z-.06,1.6,1.1,[1,.45,.2],.4*o)}},
  // A shadow the size of a ship crosses the floor before you think to look up.
  50:{len:4.5,roar:3.15,cam:[at(0,0,2.6,1.6,0,0,7,42),at(.95,0,1.5,2,0,.4,8,42),at(1.6,.2,.7,2.6,0,3.1,8.4,46,.03),orb(2.6,6,5.6,.5,2,46,.02),orb(3.1,-2,5.6,.55,1.45,46),orb(4.5,-6,6,.9,1.15,43)],
   cues:[[.1,()=>{duck(3);chime(130,.07,0,2)}],[1.2,()=>chime(110,.07,0,2)],[2.5,g=>{air(.08,-8,0,.9);ring(g,0,8.4,[1,.8,.4],6,1.2,.7)}]],
   step(T,g){const k=sm(2.3,3,T);g.wash=[mix(.42,.95,k),mix(.4,.88,k),mix(.72,1.08,k),.2*(1-k)]},
   body(T,f){const k=out((T-1.25)/1.6),q=1-k;f.x=2.6*q-.1;f.y=.3+3.3*q;f.z=8.4-1.6*q;f.rot=.32*q;f.sx=f.sy=1.12+.25*q;f.tint=[.05,.04,.14];f.flash=.92*(1-sm(1.9,2.8,T));f.show*=sm(1.15,1.35,T);f.lift=f.y},
   under(T,g){if(T<1.9){const k=T/1.5,z=mix(3.6,11.5,k);g.dark(sin(k*3)*.4,z,5.4,3.2,.85);g.dark(.6+sin(k*3)*.4,z-1.6,2.2,2.2,.7)}},
   over(T,g){if(T>1.3&&T<3.1&&rnd()<.7)g.emit({t:'star',p:[g.foe.x+(rnd()-.3)*2.4,g.foe.y+.3+rnd()*1.2,g.foe.z],v:[.5,-.5,0],life:1.3,s:.08,s1:.01,col:[1,.85,.5],vr:2})}},
  // Pearls rise one note at a time, and the fins unfold around them.
  51:{len:4.4,roar:3,cam:[at(0,-.3,.4,4,0,.3,8.4,38),at(1.6,.2,.95,3.4,0,1.35,8.4,40),orb(2.5,5,5,1.1,1.45,44),orb(3.1,-3,4.8,.7,1.2,47,-.03),orb(4.4,-8,5.9,.95,1.05,43)],
   cues:[[.1,()=>{duck(2.8);fx('water',0,2,.07)}],...[0,1,2,3,4,5,6].map(i=>[.3+i*.19,g=>{chime([392,440,523,587,659,784,880][i],.05,0,1.1);const [x]=pearl(i);ring(g,x,8.3,[.7,1,1],1,.7,.8)}]),[1.95,g=>{fx('water',0,1,.09,0,6);ring(g,0,8.4,[.6,1,1],7,1.1,.9);spray(g,0,.6,8.3,34,[.75,1,1],{t:'bubble',v:3,life:1.5,s:.07,s1:.05,g:-.6,drag:1.2})}]],
   step(T,g){const k=sm(1.9,2.6,T);g.wash=[mix(.42,.8,k),mix(.62,.86,k),mix(.74,.92,k),.1*(1-k)]},
   body(T,f){const k=out((T-1.9)/.75),o=sm(1.9,2.05,T);f.show*=o;f.sx*=mix(.08,1,k)+.1*bell((T-2.4)/.5);f.sy*=mix(1.25,1,k);f.y=.35+sin(T*2)*.08;f.tint=[.75,1,1];f.flash=1-sm(2,2.6,T);f.light=.7+.8*(1-sm(2.4,3.4,T))},
   under(T,g){for(let i=0;i<3;i++)g.glow('beam',-1.4+i*1.5,3,9.6+i*.3,1.4,7,[.5,1,.95],.2+.07*sin(T*1.4+i*2),.12-i*.1);if(T>1.8)g.glow('rays',0,1.3,8.9,6,6,[.5,1,.95],.7*bell((T-1.8)/1.8),T*.3)},
   over(T,g){for(let i=0;i<7;i++){const b=.3+i*.19;if(T<b)continue;const [px,py]=pearl(i),k=out((T-b)/.7),q=sm(1.7,1.98,T);if(q>=1)continue;const x=mix(px,0,q),y=mix(.1,py,k)*(1-q)+1.2*q+sin(T*3+i)*.03;g.glow('dot',x,y,8.2,.7,.7,[.7,1,1],.7);g.paint('pearl',x,y,8.18,.2,.2,[1,1,1],1)}}},
  // You feel the hooves long before the horns come out of the heat.
  52:{len:4.4,roar:3,cam:[at(0,.3,.34,5.1,0,.5,11,36),at(1.8,.1,.36,4.5,0,.95,11,40),at(2.3,-.2,.42,3.5,0,1.1,9.4,48,.03),orb(2.75,-5,5,.42,1.2,45,-.02),orb(3.05,-3,4.7,.5,1.2,47),orb(4.4,8,5.8,.9,1.05,43)],
   cues:[[.05,()=>duck(3)],...[.35,.9,1.35,1.68,1.92,2.1,2.24].map((b,i)=>[b,g=>{const [x,z]=[(i%2?.35:-.35),mix(11.8,9,i/6)];drum(.07+i*.012,-9);fx('anvil',0,.3,.025+i*.004,.01,-7);g.shake(.35+i*.1,.32);g.prints.push([x,z,g.T]);spray(g,x,.1,z,12,[1,.5,.15],{t:'dot',v:2.2,life:.8,s:.045,g:3,vy:1.8})}]),
    [2.42,g=>{g.shake(1,.5);chips(g,-.4,8.2,20,1.1);dust(g,-.3,8.3,1.5,[.5,.3,.25]);battleSfx.impact(6,true,false);ring(g,0,8.4,[1,.5,.15],6,.8,.9)}]],
   start(g){g.prints=[]},step(T,g){const k=sm(2.2,2.8,T);g.wash=[mix(.46,1.05,k),mix(.2,.95,k),mix(.2,.92,k),.25*(1-k)]},
   body(T,f){const far=T<2?mix(16,13.4,T/2):mix(13.4,8.2,out((T-2)/.44));f.z=far+(.2)*sm(2.44,2.8,T);f.x=T<2.44?.25:.25*(1-sm(2.44,2.9,T));f.y=T<2.44?abs(sin(T*7))*.1:0;f.rot=T>2.4?-.12*bell((T-2.4)/.4):0;f.show*=sm(.7,1.5,T);f.tint=[.16,.02,.01];f.flash=1-sm(2.1,2.7,T);f.light=1.2+2*sm(2,2.5,T)},
   under(T,g){for(const [x,z,b] of g.prints||[]){const k=1-sm(.9,2.6,T-b);g.floor('hoof',x,z,.62,.5,[1,.5,.12],1.1*k);g.floor('dot',x,z,1.5,1,[1,.36,.08],.7*k)}g.glow('dot',0,1.6,14,9,6,[1,.32,.08],.45*(1-sm(2.2,2.8,T)))},
   over(T,g){if(rnd()<.5)g.emit({p:[(rnd()-.5)*4,.1,7+rnd()*3],v:[.2,1+rnd(),0],life:1.6,s:.04,s1:.02,col:[1,.5,.15],wob:1})}},
  // Paw prints cross the ice with nobody in them. Then silence. Then the leap.
  53:{len:4.4,roar:3.1,cam:[at(0,.4,3,6.2,.15,0,9.4,40),at(1.3,.1,2.3,4,0,.05,7.7,40),at(1.9,0,.55,3.3,.3,1.6,8.4,43,.04),orb(2.45,-2,4.8,.4,1,46),orb(3.1,3,4.4,.55,1.2,45,.02),orb(4.4,-7,5.8,.9,1.05,43)],
   cues:[[.05,()=>duck(3)],...[0,1,2,3,4,5,6].map(i=>[.25+i*.19,g=>{fx('block',0,.06,.03+i*.003,0,3);g.prints.push([(i%2?.17:-.17)+.45*(1-i/6),mix(10.6,6.6,i/6),g.T]);const p=g.prints.at(-1);for(let j=0;j<5;j++)g.emit({t:'flake',p:[p[0],.08,p[1]],v:[(rnd()-.5)*.8,.6+rnd()*.5,0],life:.8,s:.04,s1:.02,col:[.8,.95,1],vr:3,g:1})}]),
    [1.95,()=>air(.05,9,0,.3)],[2.42,g=>{g.shake(.45,.35);fx('block',0,.12,.07,0,-6);dust(g,0,8.3,1.3,[.9,.96,1]);ring(g,0,8.4,[.7,.95,1],5,1,.9)}]],
   start(g){g.prints=[]},step(T,g){const k=sm(2.3,3,T);g.wash=[mix(.42,.96,k),mix(.54,1,k),mix(.86,1.1,k),.3*(1-k)]},
   body(T,f){const k=cap((T-1.98)/.44),l=T-2.42;f.show*=T>1.98?1:0;f.x=2.5*(1-k);f.y=k<1?3.1*(1-k*k)+.35*bell(k):0;f.z=mix(7.2,8.4,k);f.rot=-.28*(1-k);const q=l>0?bell(l/.3)*.15:0;f.sy*=1-q;f.sx*=1+q*.8;if(k<1&&f.tex.hit){f.pic='hit';f.film_=null}f.lift=f.y},
   under(T,g){const k=.55+.45*sm(2.3,3,T);for(let i=0;i<4;i++)g.glow('curtain',-2.6+i*1.9+sin(T*.5+i)*.4,3.5+sin(T*.7+i*2)*.2,12.4+i*.3,6.5,3.6,i%2?[.45,1,.75]:[.55,.7,1],k,sin(T*.4+i)*.06);for(const [x,z,b] of g.prints){const a=1-sm(1.4,3,T-b);g.floor('paw',x,z,.42,.5,[.75,.97,1],1.6*a*sm(0,.1,T-b));g.floor('dot',x,z,.8,.8,[.3,.7,1],.35*a)}},
   over(T,g){if(rnd()<.45)g.emit({t:'flake',p:[(rnd()-.5)*4,3.2,5+rnd()*4],v:[-.15,-.55,0],life:4,s:.035+rnd()*.03,s1:.04,col:[.9,.97,1],vr:1,wob:2,a:.9})},
   breath:'flake'},
  // The whole sky breathes in. Lightning shows where it is hiding.
  54:{len:4.6,roar:3.2,cam:[at(0,-.4,.6,3.6,0,2.9,11,46),at(1.7,.3,.5,3.2,.2,3.3,11,46,.03),at(2.25,.2,.45,2.9,0,2.5,8.4,50,-.04),orb(2.75,-2,5.2,.45,1.35,47),orb(3.2,2,4.9,.5,1.35,47,.02),orb(4.6,-8,6,1,1.1,43)],
   cues:[[.05,()=>{duck(3);air(.07,14,0,2)}],[.55,g=>{g.lit=g.T;g.side=-1.5;fx('clash',0,.4,.05,.1,-10);drum(.07,-10,.12)}],[1.35,g=>{g.lit=g.T;g.side=1.3;fx('clash',0,.4,.06,.1,-10);drum(.09,-10,.12)}],[2.05,()=>air(.1,-10,0,.6)],[2.62,g=>{g.shake(.7,.5);for(let i=0;i<26;i++){const a=i*tau/26;g.emit({t:'puff',p:[cos(a)*.5,.3+hash(i),8.3],v:[cos(a)*4.4,.4,sin(a)*1.6],life:1.3,s:.5,s1:1.5,col:[.93,.94,1],refl:0,a:.4,drag:1.7})}ring(g,0,8.4,[.75,1,1],7,1,.8)}]],
   step(T,g){const k=sm(2.4,3.1,T),L=Math.exp(-(T-(g.lit??-9))*7);g.wash=[mix(.36,1,k)+L*.75,mix(.38,1,k)+L*.75,mix(.62,1.04,k)+L*.8,.4*(1-k)];g.s.mote=-1e6;
    if(T<1.95&&T>.1){g.in=(g.in||0)+g.dt*34;while(g.in>1){g.in--;const a=rnd()*tau,r=1.5+rnd()*2.4;g.emit({t:'streak',p:[cos(a)*r,.2+rnd(),7.5+rnd()*2],v:[-cos(a)*r*.9,2.6+rnd()*2,1.4],life:1,s:.16,s1:.03,rot:Math.atan2(3.4,-cos(a)*r*.9),col:[.8,1,1],a:.55})}}},
   body(T,f,g){const k=cap((T-2.05)/.6),L=Math.exp(-(T-(g.lit??-9))*6);if(T<2.05){f.x=g.side||0;f.y=3;f.z=12.6;f.sx=f.sy=1.15;f.tint=[.05,.07,.16];f.flash=1;f.show*=cap(L*1.5)}else{f.x=1.2*(1-out(k));f.y=mix(4.6,.08,out(k));f.z=mix(11.4,8.4,k);f.rot=.42*(1-k);f.flash=.85*(1-sm(.5,1,k));f.tint=[.12,.16,.32];if(k<.8&&f.tex.hit){f.pic='hit';f.film_=null}}f.lift=f.y},
   under(T,g){const L=Math.exp(-(T-(g.lit??-9))*6);if(T<2.05&&L>.02){g.glow('dot',g.side,3.9,13.4,7,5,[.8,.9,1],L);g.glow('bolt'+(g.side>0?1:0),g.side+1.1,4,13.2,1.6,5,[.85,.95,1],cap(L*1.8))}},
   over(T,g){const o=1-sm(2.1,2.7,T);for(let i=0;i<11;i++){const x=-3.4+i*.68+sin(T*.6+i)*.16,sp=sm(2.05,2.6,T)*(x<0?-2.4:2.4);g.paint('puff',x+sp,3.4+hash(i)*1.5,11.6-hash(i,2)*.6,2+hash(i,3)*2.6,1.3+hash(i,4)*1.6,[.62,.65,.8],.95*o)}},breath:'streak'},
  // Its stars come up through the water first. Then you see what they are on.
  123:{len:4.6,roar:3.2,cam:[orb(0,8,4.6,.9,1.25,40),orb(1.7,-4,5.4,.95,1.3,42),orb(2.6,-8,5.6,.7,1.3,44),orb(3.2,0,5,.6,1.25,47,-.02),orb(4.6,7,6,1,1.05,43)],
   cues:[[.05,()=>{duck(3.2);fx('water',0,2,.05,0,-6)}],...[0,1,2,3,4,5,6,7,8].map(i=>[.3+i*.19,()=>chime(523*2**([0,3,7,10,12,15,7,3,0][i]/12),.034,0,1)]),[2.25,g=>{drum(.08);fx('water',0,1.4,.08,0,-9);ring(g,0,8.4,[.7,.6,1],7,1.3,.8)}]],
   start(g){g.stars=outline(g.foe,34)},
   step(T,g){const k=sm(2.3,3.1,T);g.wash=[mix(.12,.92,k),mix(.15,.95,k),mix(.34,1.08,k),.45*(1-k)];g.s.mote=-1e6;if(rnd()<.6)g.emit({t:rnd()<.4?'bubble':'star',p:[(rnd()-.5)*4.4,.05,7+rnd()*3.4],v:[0,1.1+rnd(),0],life:2.4,s:.045,s1:.03,col:[.75,.75,1],wob:1,a:.9})},
   body(T,f){f.show*=sm(2.1,2.5,T);f.tint=mixc([.85,.8,1],[.1,.08,.3],sm(2.2,2.5,T));f.flash=1-sm(2.45,3.05,T);f.y=.28+sin(T*1.5)*.07;f.light=1.5},
   over(T,g){const P=g.stars||[],n=cap((T-.25)/1.75)*P.length,a=1-sm(2.6,3.3,T);if(a<=0)return;for(let i=0;i<Math.min(P.length,n);i++){const [x,y,z]=spot(g.foe,...P[i]),b=cap(n-i),tw=.75+.25*sin(T*9+i*3);g.glow('star',x,y,z-.05,.3*b*tw+.16*(i%5===0),.3*b*tw+.16*(i%5===0),i%3?[.86,.84,1]:[1,.88,.55],a*1.15,i);
     if(i&&i<=n){const [X,Y]=spot(g.foe,...P[i-1]),dx=x-X,dy=y-Y,l=Math.hypot(dx,dy);g.glow('streak',(x+X)/2,(y+Y)/2,z-.03,l*b*1.1,.12,[.6,.6,1],.55*a,Math.atan2(dy,dx))}}}},
  // Colour has burned out of the world. One ember still has some.
  132:{len:4.6,roar:3.15,cam:[at(0,.25,2,4.9,.1,2.3,8.4,40),at(1.15,.05,.55,5.2,0,.3,8.4,38),at(1.95,0,.42,5,0,.35,8.4,34),orb(2.35,0,4.8,.4,1.7,48),orb(3.15,4,5,.6,1.45,47,.02),orb(4.6,-7,6.1,1,1.15,43)],
   cues:[[.05,()=>{duck(3);air(.03,-6,0,2)}],[1.18,g=>{fx('block',0,.05,.03);ring(g,0,8.4,[1,.6,.3],1.4,.8,.8)}],[1.45,()=>drum(.05,-6)],[1.8,()=>drum(.065,-6)],[2.05,g=>{battleSfx.rise();fx('clash',0,.8,.08,0,-3);g.shake(.9,.6);[[1,.3,.25],[1,.7,.2],[.6,1,.4],[.3,.85,1],[.75,.45,1]].forEach((c,i)=>g.emit({t:'shock',flat:1,p:[0,.02,8.4],life:.7+i*.22,s:.2,s1:9-i*.9,col:c,a:1}));for(let i=0;i<70;i++){const a=rnd()*tau;g.emit({t:i%3?'feather':'dot',p:[cos(a)*.3,.3,8.3],v:[cos(a)*(1+rnd()*2.4),2+rnd()*3,sin(a)],life:1.7,s:.08,s1:.05,col:[[1,.35,.25],[1,.75,.2],[.5,1,.45],[.35,.8,1],[.85,.5,1]][i%5],refl:i%3?0:-1,vr:4,drag:.8,g:.8,a:1})}}]],
   step(T,g){const k=sm(2.05,2.7,T);g.wash=[mix(.4,1.05,k)-.38*sm(2.8,3.4,T),mix(.4,1,k)-.38*sm(2.8,3.4,T),mix(.42,1.02,k)-.32*sm(2.8,3.4,T),1-k];g.s.mote=-1e6;if(T<2&&rnd()<.6)g.emit({t:'dot',p:[(rnd()-.5)*4.4,3.4,5+rnd()*5],v:[-.2,-.7,0],life:4,s:.035,s1:.03,col:[.6,.6,.62],refl:0,wob:2,a:.8})},
   body(T,f){const k=out((T-2.1)/.6);f.show*=T>2.08?1:0;f.y=mix(-1.5,.16,k)+.25*bell((T-2.3)/.7)+sin(T*3)*.04;f.sink=k<1?.02:null;f.tint=[1,.8,.4];f.flash=1-sm(2.25,2.85,T);f.sx*=mix(.5,1,k);f.light=1.6-.9*sm(2.6,3.4,T);f.lift=Math.max(0,f.y)},
   under(T,g){const k=sm(1.2,1.6,T)*(1-sm(2.05,2.3,T)),b=.7+.3*sin(T*10);g.floor('dot',0,8.4,2.2,1.5,[1,.45,.15],1.1*k*b);if(T>2)g.glow('beam',0,2.6,8.6,2.6*bell((T-2)/1.5),6.4,[1,.6,.25],1.2*bell((T-2)/1.5)),g.glow('rays',0,1.5,8.8,7,7,[1,.75,.4],.5*bell((T-2)/2),T*.4)},
   over(T,g){if(T<2.1){const q=cap(T/1.18),x=sin(q*5)*.35*(1-q),y=mix(3.6,.09,q*q*.35+q*.65),p=T>1.2?1+.5*bell((T-1.4)/.25)+.7*bell((T-1.75)/.25):1;g.glow('dot',x,y,8.3,.7*p,.7*p,[1,.42,.12],1);g.glow('star',x,y,8.28,.34*p,.34*p,[1,.85,.5],1.1,T*2);if(rnd()<.4)g.emit({p:[x,y,8.3],v:[0,.3,0],life:.8,s:.03,s1:.01,col:[1,.5,.15]})}}},
  // Petals stop in mid air. Flowers open where it is about to step.
  141:{len:4.6,roar:3.25,cam:[at(0,.5,.5,4.8,.5,.75,8.6,38),at(1.2,.45,.34,5.4,.55,.24,8.4,33),at(2.1,.2,.42,5.2,.15,.45,8.4,34),at(2.75,-.05,1,4.5,-.1,1.75,8.4,38),orb(3.25,-2,5,.8,1.35,45),orb(4.6,8,6,1,1.15,43)],
   cues:[[.05,()=>duck(3.2)],[.95,g=>{chime(1318,.03,0,1.6);g.held=true;for(const p of g.s.parts){p.v=[0,0,0];p.wob=0;p.vr=0;p.life+=2.4}}],...[0,1,2,3,4,5].map(i=>[1.15+i*.22,g=>{const x=mix(1.75,-.2,i/5);fx('marimba',[330,392,440,494,587,659][i],.7,.055);for(let j=0;j<3;j++)g.blooms.push([x+(j-1)*.24,8.25-(j%2)*.32+hash(i,j)*.2,g.T+j*.05,.2+hash(j,i)*.12,j]);ring(g,x,8.3,[1,.75,.88],1.1,.7,.7)}]),
    [3.2,g=>{g.held=false;for(const p of g.s.parts)if(p.t==='petal'){const a=rnd()*tau;p.v=[cos(a)*3.4,1+rnd()*2,-1];p.drag=1.2;p.g=.7;p.vr=4;p.life=g.s.now()-p.born+1.6}}]],
   start(g){g.blooms=[];for(let i=0;i<40;i++)g.emit({t:'petal',p:[(hash(i)-.5)*2.6,.3+hash(i,2)*2.6,6.2+hash(i,3)*2.6],v:[-.25,-.5,0],life:4,s:.1,s1:.1,col:[1,.72,.86],refl:0,vr:2,wob:2,rot:hash(i,5)*6})},
   step(T,g){const k=sm(2.6,3.3,T),h=sm(.8,1.1,T)*(1-k);g.wash=[mix(.76,.5,h),mix(.76,.57,h),mix(.82,.76,h),.45*h];g.s.mote=-1e6},
   body(T,f){const k=cap((T-1.2)/1.35);f.x=mix(3.1,0,k);const st=k<1?abs(sin(k*PI*5)):0;f.y=st*.14;f.rot+=k<1?sin(k*PI*5)*.03:0;f.light=.6;f.lift=f.y},
   under(T,g){for(const [x,z,b,r,j] of g.blooms||[]){const q=cap((T-b)/.4),k=1+1.6*(q-1)**3+.6*(q-1)**2;if(q>0){g.floor('dot',x,z,r*4,r*3,[1,.45,.7],.22*q);g.paint('flower',x,r*.42*k,z,r*1.5*k,r*1.1*k,j===1?[1,.96,.85]:[1,.68,.84],1,x*3+j)}}g.glow('rays',.1,2,9.2,6,6,[1,.8,.9],.5*sm(2.7,3.3,T),T*.2)},breath:'petal'},
  // Sunrise, except the sun is standing on your side of the sea.
  276:{len:4.5,roar:3.1,cam:[at(0,.2,.45,2.9,0,1.3,11,42),at(1.6,0,.4,3.1,0,1.55,9.5,43),orb(2.6,-4,4.9,.42,1.45,45),orb(3.1,0,4.5,.48,1.35,48,.02),orb(4.5,7,5.9,.95,1.1,43)],
   cues:[[.05,()=>duck(3)],[.4,()=>[196,294,392,494,587].forEach((f,i)=>fx('strings',f,2.6-i*.3,.045,i*.36))],[2.4,()=>air(.06,10,0,.7)]],
   step(T,g){const n=1,k=sm(1.5,3,T);g.wash=[mix(1,mix(.13,1,k),n),mix(1,mix(.14,.94,k),n),mix(1,mix(.34,.88,k),n),.4*n*(1-k)]},
   body(T,f){f.show*=sm(.5,1.1,T);f.tint=mixc([.02,.02,.08],[.35,.12,.02],sm(1.2,2.4,T));f.flash=1-sm(2.35,3.05,T);f.light=.4+.5*sm(2,3,T)},
   under(T,g){const y=mix(-1.4,1.75,out((T-.35)/2.3)),k=sm(.35,.9,T)*(1-.72*sm(2.3,3.1,T));g.glow('rays',0,y,10.4,9.5,9.5,[1,.62,.22],1.1*k,T*.18);g.glow('rays',0,y,10.35,6.6,6.6,[1,.9,.5],.8*k,-T*.24);g.glow('sun',0,y,10.3,5.2,5.2,[1,.7,.3],1.1*k);g.floor('dot',0,9,3.2,8,[1,.6,.22],.75*k)},
   over(T,g){if(T>2.3&&rnd()<.5)g.emit({p:[(rnd()-.5)*3,.1,8],v:[0,1,0],life:1.6,s:.05,s1:.02,col:[1,.8,.4],wob:1})}},
  // Something large lets out its ink. It was behind the glass all along.
  277:{len:4.6,roar:3.25,cam:[at(0,.3,2.3,3.4,0,.1,8.4,42),at(1.4,-.1,1.3,3,0,.35,8.4,42,-.03),at(2.05,0,.7,2.9,0,1.1,8.4,45,.02),orb(2.8,3,4.6,.5,1.4,46),orb(3.25,-2,4.7,.55,1.3,48,-.02),orb(4.6,-8,6,1,1.1,43)],
   cues:[[.05,()=>{duck(3.2);fx('water',0,2.4,.06,0,-12)}],...[.3,.72,1.08,1.38].map((b,i)=>[b,g=>{const x=[.9,-.8,.4,-.1][i],z=[9.4,8.9,7.8,8.4][i];ring(g,x,z,[.35,.9,1],2+i*.6,1,.9);drum(.045+i*.012,-12);g.shake(.15+i*.08,.3);g.humps.push([x,z,g.T])}]),
    [1.75,g=>{fx('water',0,1.2,.12,0,-4);g.shake(.9,.8);for(let i=0;i<46;i++){const a=i*2.4;g.emit({t:i%3?'streak':'bubble',p:[cos(a)*.9,.05,8.4+sin(a)*.4],v:[cos(a)*1.5,3.4+rnd()*3.4,sin(a)*.6],g:6.4,life:1.2,s:.17,s1:.06,rot:PI/2,col:[.6,.95,1],a:.9})}ring(g,0,8.4,[.6,1,1],7,1.1,1)}],
    [2.3,g=>{air(.09,-12,0,.8);for(let i=0;i<30;i++){const a=hash(i)*tau,r=hash(i,2)*1.3;g.ink.push([cos(a)*r*.8,.9+sin(a)*r*.8,hash(i,4),hash(i,6)])}}]],
   start(g){g.humps=[];g.ink=[]},step(T,g){const k=sm(2.7,3.3,T);g.wash=[mix(.2,.95,k),mix(.3,1,k),mix(.56,1.08,k),.3*(1-k)];g.s.mote=-1e6},
   body(T,f){const k=out((T-1.75)/.75);f.show*=T>1.75?1:0;f.y=mix(-2.7,.02,k);f.sink=k<1?.02:null;f.x+=sin(T*9)*.03*(1-k);f.rot=sin(T*5)*.05*(1-k);f.tint=[.02,.05,.2];f.flash=.94*(1-sm(2.75,3.2,T));f.light=1.4;f.lift=Math.max(0,f.y)},
   under(T,g){for(const [x,z,b] of g.humps){const u=T-b;g.dark(x,z,2.2*out(u*2),1.1,.7*bell(u/1.1));for(let j=0;j<5;j++)g.floor('dot',x-.7+j*.34+sin(u*3+j)*.08,z+.06*j,.32,.2,[.3,.95,1],1.2*bell((u-j*.06)/.8))}},
   over(T,g){
    for(const [x,y,r,l] of g.ink){const u=T-2.3-l*.12,k=out(u/.35),a=(1-sm(.42+l*.25,.95+l*.25,u));if(u>0&&a>0)g.paint('puff',x*(1+u*.9),y+u*.2,4.4+r*.6,(1.1+r)*k,(1+r)*k,[.015,.02,.09],a,r*6);}const e=sm(1.95,2.15,T)*(1-sm(3.1,3.5,T));for(const [u,v,w] of [[.375,.375,.36],[.47,.365,.4]]){const [x,y,z]=spot(g.foe,u,v);g.glow('eye',x,y,z-.05,w,.2*e,[.4,.95,1],1.2*e)}},breath:'bubble'},
  // Cracks run toward you. The ground gives way, and it climbs out.
  278:{len:4.6,roar:3.25,cam:[at(0,-.3,2.7,5,0,0,9.8,42),at(1.7,.1,2.1,3.6,0,.1,8.5,43,.02),at(2.1,0,.5,3,0,1,8.4,48,-.03),orb(2.75,-4,4.9,.42,1.45,48),orb(3.25,1,4.6,.5,1.4,48,.02),orb(4.6,8,6.1,.95,1.15,44)],
   cues:[[.05,()=>duck(3.2)],...[0,1,2,3,4,5].map(i=>[.2+i*.27,g=>{g.cracks.push([(hash(i,3)-.5)*1.5*(1-i/6),mix(11.2,8.4,i/5),g.T,.9+i*.3]);fx('clash',0,.2,.03+i*.006,0,-12);drum(.05+i*.01,-12);g.shake(.4+i*.09,.5);chips(g,(hash(i,3)-.5)*1.4,mix(11,8.4,i/5),5,.6)}]),
    [2.02,g=>{g.shake(1.5,1);battleSfx.impact(2,true,false);drum(.13,-12);fx('clash',0,1,.09,0,-12);chips(g,0,8.3,26,1.5);for(let i=0;i<54;i++){const a=rnd()*tau;g.emit({t:i%2?'dot':'streak',p:[cos(a)*.6,.2,8.4],v:[cos(a)*2.4,3+rnd()*4.6,sin(a)],g:5,life:1.4,s:.08+rnd()*.1,s1:.02,rot:PI/2,col:[1,.45+rnd()*.3,.12],a:1.2})}for(let i=0;i<20;i++)g.emit({t:'puff',p:[(rnd()-.5)*2.4,.3,9.6],v:[(rnd()-.5)*2,1.4+rnd()*1.6,0],life:1.9,s:.5,s1:1.7,col:[.16,.09,.1],refl:0,a:.3,drag:.9});ring(g,0,8.4,[1,.45,.12],8,1,1)}]],
   start(g){g.cracks=[]},step(T,g){const k=sm(2,3,T),b=sin(T*30)*.03;g.wash=[mix(.5,1.02,k)+b,mix(.3,.94,k)+b,mix(.3,.92,k),.3*(1-k)];if(T<2)g.wind=.4*T/2;else g.wind=0},
   body(T,f){const k=out((T-2.06)/.7);f.show*=T>2.05?1:0;f.y=mix(-2.6,.02,k);f.sink=k<1?.02:null;f.rot=.13*(1-k)+sin(T*22)*.012*(1-k);f.tint=mixc([1,.75,.3],[.3,.05,.01],sm(2.2,2.7,T));f.flash=1-sm(2.55,3.1,T);f.light=3-1.5*sm(3,4,T);f.lift=Math.max(0,f.y)},
   under(T,g){for(const [x,z,b,r] of g.cracks){const u=T-b,k=out(u/.35),a=1-.75*sm(3,4.4,T);g.floor('crack',x,z,2.3*r*k,1.6*r*k,[1,.42,.1],1.25*a);g.floor('dot',x,z,2.4*r,1.6*r,[1,.25,.05],(.35+.2*sin(T*17+x))*a)}if(T>2)g.glow('beam',0,2.7,8.7,3.6*bell((T-2)/1.2),7,[1,.45,.12],1.4*bell((T-2)/1.2))},
   over(T,g){if(rnd()<.6)g.emit({p:[(rnd()-.5)*4.4,.1,6.5+rnd()*3.5],v:[.2,1.2+rnd()*1.3,0],life:1.6,s:.045,s1:.015,col:[1,.5,.14],wob:1})},breath:'dot'},
  // The undergrowth moves. It passes twice, closer the second time.
  279:{len:4.6,roar:3.3,cam:[at(0,-.5,.75,3.4,.2,1,9.5,41),at(1.3,.35,.75,3.2,-.1,1,9.4,41,.02),at(2.1,.05,.62,3,0,.8,8.4,43,-.02),orb(2.85,-3,4.8,.45,1.4,46),orb(3.3,2,4.7,.55,1.3,47,.02),orb(4.6,-7,6,1,1.1,43)],
   cues:[[.05,()=>duck(3.2)],[.3,()=>air(.05,4,0,.8)],[1.25,g=>{air(.09,-4,0,.6);g.shake(.3,.5)}],...[0,1,2,3,4,5,6].map(i=>[1.75+i*.1,g=>{const a=i*2.4;g.blooms.push([cos(a)*(.5+i*.13),8.4+sin(a)*(.4+i*.07),g.T,.3+hash(i)*.14]);fx('marimba',[262,330,392,440,523,659,784][i],.5,.045)}]),
    [2.35,g=>{g.shake(.6,.6);battleSfx.rise();ring(g,0,8.4,[.6,1,.4],6,1,.8);for(let i=0;i<50;i++){const a=rnd()*tau;g.emit({t:i%4?'leaf':'petal',p:[cos(a)*.5,.2+rnd(),8.3],v:[cos(a)*(2+rnd()*2.6),1.6+rnd()*2.6,sin(a)*1.2],life:1.7,s:.1,s1:.08,col:i%4?[.45+rnd()*.3,.95,.35]:[1,.35,.45],refl:0,vr:5,drag:1.1,g:1.2})}}]],
   start(g){g.blooms=[]},step(T,g){const k=sm(2.3,3.1,T);g.wash=[mix(.36,1,k),mix(.52,1.02,k),mix(.38,.96,k),.2*(1-k)];g.s.mote=-1e6;if(rnd()<.35)g.emit({t:'leaf',p:[2.4,1+rnd()*2.4,6+rnd()*3],v:[-1.6,-.3,0],life:2.6,s:.07,s1:.07,col:[.5,.9,.4],refl:0,vr:3,wob:2})},
   body(T,f){f.tint=[.015,.09,.04];if(T<1.25){const k=cap((T-.25)/.95);f.x=mix(3.4,-3.4,k);f.z=11;f.y=sin(k*14)*.07;f.sx=f.sy=1;f.flash=.94;f.show*=bell(k)>.02?1:0}else if(T<2.3){const k=cap((T-1.3)/.62);f.x=mix(-3,3,k);f.z=6.3;f.sx=-1;f.sy=1;f.y=-.25;f.flash=.97;f.show*=k>0&&k<1?1:0}else{const k=out((T-2.35)/.65);f.y=mix(-2.4,0,k);f.sink=k<1?.02:null;f.sx=1+.12*(1-k);f.rot=sin(T*8)*.09*(1-k);f.flash=.9*(1-sm(2.6,3.1,T))}f.lift=Math.max(0,f.y)},
   under(T,g){for(const [x,z,b,r] of g.blooms){const q=cap((T-b)/.45),k=1+2.7*(q-1)**3+1.7*(q-1)**2;if(q>0)g.paint('flower',x,r*.4*k,z,r*1.7*k,r*1.25*k,[1,.32,.4],1,x*4)}},
   over(T,g){const o=1-sm(2.2,2.7,T);for(let i=0;i<10;i++){const l=i%2?1:-1,sw=sin(T*2.2+i)*.1+(T>1.2&&T<2?.35*bell((T-1.2)/.8):0);g.paint('leaf',l*(.46+hash(i)*.2)+(1-o)*l*1.4,.2+i*.17,4.8+hash(i,2)*.4,.4+hash(i,3)*.2,.62,[.03,.13,.07],.95*o,l*(.9+sw)+hash(i,5),2.5)}},breath:'leaf'},
  // Every flash finds it nearer. The dark in between is worse.
  280:{len:4.5,roar:3.1,cam:[at(0,.2,.8,3.2,0,1.6,11,42),at(1.6,-.1,.6,3.2,0,1.4,10,43),at(2.25,0,.5,3.2,0,1.3,8.4,46),orb(2.6,-5,4.9,.42,1.35,46,-.02),orb(3.1,0,4.6,.5,1.3,48),orb(4.5,8,6,1,1.1,43)],
   cues:[[.05,()=>duck(3)],...[[.38,-.75,12.4,0],[1.02,.62,10.6,1],[1.68,-.3,9.4,2],[2.3,0,8.4,0]].map(([b,x,z,k],i)=>[b,g=>{g.hit=[x,z,g.T,k];fx('clash',0,.5,.06+i*.012,0,-6);drum(.07+i*.02,-10,.06);g.shake(.5+i*.25,.45);spray(g,x,.1,z,14,[1,.92,.4],{t:'star',v:2.6,life:.6,s:.07});ring(g,x,z,[1,.92,.45],2+i*1.3,.6,.9);if(i===3)chips(g,0,8.3,14,1)}])],
   step(T,g){const h=g.hit,L=h?Math.exp(-(T-h[2])*(h[1]<9?2.6:8)):0,k=sm(2.3,3,T);g.wash=[mix(.12,1,k)+L*.6,mix(.13,.98,k)+L*.58,mix(.27,1.04,k)+L*.62,.35*(1-k)];g.s.mote=-1e6},
   body(T,f,g){const h=g.hit;if(!h){f.show=0;return}const u=T-h[2];f.x=h[0];f.z=h[1];if(h[1]>9){f.tint=[.03,.03,.08];f.flash=.9;f.show*=u<.24?1:1-sm(.24,.34,u);if(h[3]===1&&f.tex.hit){f.pic='hit';f.film_=null}}else{f.tint=[1,.96,.7];f.flash=1-sm(.05,.5,u);f.light=1+3*Math.exp(-u*2)}},
   under(T,g){const h=g.hit;if(!h)return;const u=T-h[2],L=Math.exp(-u*7);g.glow('dot',h[0],1.6,h[1]+.6,7,6,[.75,.75,1],.8*L);g.floor('dot',h[0],h[1],5,3,[1,.95,.6],L)},
   over(T,g){const h=g.hit;if(!h)return;const u=T-h[2],a=u<.05?1:u<.09?.25:cap(1-(u-.09)/.2);if(a>0){g.glow('bolt'+h[3],h[0]+.2,2.9,h[1]+.3,2.1,6,[1,.96,.7],1.5*a);g.glow('dot',h[0]+.2,.4,h[1],2,1.6,[1,.95,.6],a)}},breath:'star'},
  // A single feather. Then the quiet comes down after it.
  281:{len:4.7,roar:3.35,cam:[at(0,.35,2.1,3.7,.35,2.6,6.6,37),at(1.1,.12,1.15,3.9,.05,1.05,6.6,38),at(1.65,0,.62,3.9,0,.25,6.9,38),at(2.2,0,.5,3.2,0,1.9,8.4,45),orb(2.95,4,5.2,.55,1.6,47),orb(3.35,0,4.9,.6,1.4,47,-.02),orb(4.7,-8,6.1,1.05,1.15,43)],
   cues:[[.05,()=>{duck(3.6);chime(988,.03,0,1.6)}],[.85,()=>chime(784,.03,0,1.6)],[1.66,g=>{chime(1318,.05,0,2);ring(g,0,6.9,[.85,.97,1],9,1.5,1);ring(g,0,6.9,[1,1,1],4,1,.8);for(let i=0;i<34;i++){const a=i*tau/34;g.emit({t:'flake',p:[cos(a)*.3,.08,6.9+sin(a)*.2],v:[cos(a)*2.6,.5+rnd()*.7,sin(a)*1.8],life:1.6,s:.07,s1:.03,col:[.85,.97,1],vr:3,drag:1})}}],[2.1,()=>air(.035,-3,0,1.2)]],
   step(T,g){const w=sm(1.66,2.3,T),k=sm(2.8,3.4,T);g.wash=[mix(.52,mix(.62,.78,k),w),mix(.6,mix(.72,.82,k),w),mix(.84,.94,w),mix(.55,.25*(1-k),w)];g.s.mote=-1e6;if(rnd()<.3)g.emit({t:'flake',p:[(rnd()-.5)*4.4,3.3,5+rnd()*5],v:[0,T<1.66?-.12:-.6,0],life:4,s:.04,s1:.04,col:[.9,.97,1],vr:.6,wob:2,a:.8})},
   body(T,f){const k=out((T-1.95)/1.05);f.show*=sm(1.95,2.2,T);f.y=mix(3.9,.2,k)+sin(T*2.2)*.04;f.sx=1+.12*sin((T-1.95)*7)*(1-k);f.sy=1-.1*sin((T-1.95)*7)*(1-k);f.tint=[.6,.8,1];f.flash=.8*(1-sm(2.4,3.05,T));f.light=1.4;f.lift=f.y},
   under(T,g){for(let i=0;i<3;i++)g.glow('curtain',-2+i*2+sin(T*.5+i)*.3,3.8,12.6+i*.2,7,3.6,[.45,1,.85],.7*sm(1.7,2.6,T),sin(T*.4+i)*.05);g.glow('beam',0,3,8.8,3.4,7,[.6,.85,1],.3*bell((T-1.8)/2.2));g.floor('dot',0,8.4,5,4,[.7,.95,1],.25*bell((T-2)/2))},
   over(T,g){if(T<1.8){const q=cap(T/1.66),sw=sin(q*9);g.paint('feather',.35*(1-q)+sw*.3*(1-q*.6),mix(3,.07,q),6.6+.3*q,.24,.6,[.72,.84,1],1-sm(1.68,1.8,T),sw*.9+1.2*q);g.glow('dot',.35*(1-q)+sw*.3*(1-q*.6),mix(3,.07,q),6.62,.8,.8,[.5,.75,1],.14)}},breath:'flake'},
  // You take it for a statue. The statue has been watching.
  282:{len:4.7,roar:3.25,cam:[orb(0,-30,5,.7,1.1,40,-.02),orb(1.25,-12,4.5,1,1.35,38),at(1.8,-.5,1.7,5.2,-.42,1.86,8.4,27),at(2.2,-.48,1.72,5.35,-.42,1.86,8.4,24),cut(orb(2.32,8,4.9,.45,1.4,48,.03)),orb(3.25,2,4.6,.5,1.35,48),orb(4.7,-8,6,1,1.15,43)],
   cues:[[.05,()=>{duck(3.4);air(.03,-9,0,2.4)}],[1.62,()=>{chime(185,.08,0,1.6);drum(.06,-9)}],[1.95,g=>{fx('block',0,.08,.06,0,-6);g.shake(.2,.3)}],[2.12,()=>fx('block',0,.1,.08,0,-9)],
    [2.32,g=>{g.shake(1.1,.7);battleSfx.impact(6,true,false);const f=g.foe;for(let i=0;i<54;i++){const u=.1+hash(i)*.8,v=.12+hash(i,2)*.8,[x,y,z]=spot(f,u,v),a=Math.atan2(y-1.2,x);g.emit({t:'chip',p:[x,y,z-.1],v:[cos(a)*(1+hash(i,4)*3),sin(a)*2+1.4,-1-hash(i,5)*2],g:7,life:1.3,s:.07+hash(i,6)*.09,s1:.06,refl:0,vr:9,col:[1.1,1,1.2]})}dust(g,0,8.4,1.6,[.5,.45,.6]);ring(g,0,8.4,[.75,.5,1],7,1,1)}]],
   step(T,g){const k=sm(2.32,3,T),n=sm(0,.35,T);g.wash=[mix(1,mix(.34,.95,k),n),mix(1,mix(.27,.9,k),n),mix(1,mix(.52,1.08,k),n),.45*n*(1-k)];g.s.mote=-1e6;g.dof=.6*sm(1.2,1.8,T)*(T<2.32?1:0)},
   body(T,f){if(T<2.32){f.sx=f.sy=1;f.sway=0;f.film_=null;f.pic='rest';f.y=0;f.rot=0}f.tint=[.33,.32,.36];f.flash=T<2.32?.86:.0;if(T>=2.32){f.tint=[.9,.7,1];f.flash=.8*(1-sm(2.32,2.75,T))}f.light=T<2.32?.15:.7+.8*(1-sm(2.4,3.6,T))},
   under(T,g){const k=sm(2.3,2.7,T)*(1-.5*sm(3.6,4.6,T));g.glow('dot',0,1.5,9.6,5.4,5.4,[.6,.25,1],.5*k);g.glow('rays',0,1.7,9.65,9,9,[.8,.5,1],.9*k,T*.2)},
   over(T,g){const o=sm(1.6,1.72,T)*(1-sm(2.9,3.3,T));if(o>0){const [x,y,z]=spot(g.foe,.312,.222);g.glow('eye',x,y,z-.04,.24,.12,[1,.72,.25],1.3*o,-.1);g.glow('dot',x,y,z-.05,.8,.6,[1,.55,.15],.7*o);g.glow('star',x,y,z-.06,.7*bell((T-1.6)/.5),.7*bell((T-1.6)/.5),[1,.85,.5],1)}},breath:'star'}
 };
 const pearl=i=>[(i-3)*.42,.62+1.2*sin(PI*(i+.5)/7)];
 // Points along the edge of a picture, in order around its middle.
 function outline(f,n){const p=f.tex.rest;if(!p)return [];try{const im=artLoad(wildlingSrc(f.id));if(!im.naturalWidth)return ring_(n);const q=64,c=document.createElement('canvas');c.width=c.height=q;const z=c.getContext('2d',{willReadFrequently:true});z.drawImage(im,0,0,q,q);const d=z.getImageData(0,0,q,q).data,on=(x,y)=>x>=0&&y>=0&&x<q&&y<q&&d[(y*q+x)*4+3]>90,best=Array(n).fill(null);
   for(let y=0;y<q;y++)for(let x=0;x<q;x++)if(on(x,y)){const a=Math.atan2(y-q*.5,x-q*.5),k=Math.floor((a+PI)/tau*n)%n,r=Math.hypot(x-q*.5,y-q*.5);if(!best[k]||r>best[k][2])best[k]=[(x+.5)/q,(y+.5)/q,r]}
   return best.filter(Boolean).map(v=>v.slice(0,2))}catch{return ring_(n)}}
 const ring_=n=>Array.from({length:n},(_,i)=>[.5+.4*cos(i*tau/n),.5+.4*sin(i*tau/n)]);
 const isLegend=id=>!!arrivals[id];
 const placeOf=id=>{try{const p=legendById(id)?.place;return p?p[0].toUpperCase()+p.slice(1):''}catch{return ''}};
 // Paintings with a clean, level floor can stand as a set by themselves.
 const floors={'cinder/r4.webp':[1,.535,.9],'coral/r7.webp':[1,.462,.9],'fern/r7.webp':[1,.585,1]};
 function lair(url){const q=floors[url];if(!q)return null;const h=887*q[0],e=260-q[1]*h,m=url[0]==='f'?['petal',[1,.8,.9]]:url[1]==='i'?['ember',[1,.7,.3]]:['star',[.85,.8,1]];
  return {src:url,set:{horizon:157,bot:[[0,261],[220,260],[443,260],[660,260],[887,261]],rows:{far:[e,e+h],floor:[e,e+h]},ramp:226,ambient:[.98,.97,1.02],motes:{kind:m[0],colour:m[1]},wet:q[2],bloom:.6}}}

 // Black, the name of the place, then the arrival, then a cut to the battle.
 async function arrive(id,fallback){
  const s=setpiece.stage,fight=B,a=arrivals[id],game=$('game'),t=affinity[id],began=performance.now();
  try{if(mythicArt(id))for(const q of [radianceArt(id),coilArt(id,true),attackArt(id,true)])artLoad(q)}catch{}
  const shade=document.createElement('div');shade.className='momentPlace';shade.setAttribute('aria-hidden','true');shade.innerHTML='<p></p>';shade.firstChild.textContent=placeOf(id);game.append(shade);
  const lock=document.createElement('div');lock.className='momentTap';game.append(lock);wide(true);
  const gone=()=>{lock.remove();shade.classList.add('out');setTimeout(()=>shade.remove(),340)};
  const okay=await settled(s,()=>s.ready&&s.foe.tex.rest&&s.foe.tex.hit,3000);
  const left=620-(performance.now()-began);if(okay&&left>0)await new Promise(k=>setTimeout(k,left));
  if(!okay||B!==fight||s.dead||setpiece.stage!==s){wide(false);gone();if(B===fight)fallback();return}
  const f=s.foe,H=s.hero,R=a.roar;let label=null;s.parts=[];
  const scene_=run(s,{len:a.len,skip:.35,wide:true,cam:a.cam,step:a.step,under:a.under,over:a.over,
   cues:[...a.cues,[R,g=>{roar(g,id);const b=a.breath;if(b){const [x,y,z]=[f.x-f.span*.34,f.y+f.span*.6,f.z-.2];for(let i=0;i<26;i++){const q=(hash(i,9)-.5)*1.1;g.emit({t:b,p:[x,y,z],v:[-2.4-hash(i)*2.5,q*3,-3.4*hash(i,3)],life:1+hash(i,2)*.5,s:.07,s1:.12,col:pale(ink(t),.35),refl:['petal','leaf'].includes(b)?0:-1,vr:5,drag:1.1,rot:i,a:.95})}}}],[R+.16,()=>{label=title($('field'),'Legendary · '+types[t],names[id],t)}]],
   start(g){for(const q of [f,H])q.since=-9;H.drive=()=>{H.show=0;H.light=0};f.rest=()=>[C[0],0,C[1]];
    f.drive=()=>{const T=g.T,on=ready(f);f.show=on;f.flash=0;f.x=0;f.z=C[1];a.body?.(T,f,g);f.light*=cap(f.show*1.2);
     const u=T-R;if(u>-.42&&u<1.05){const w=sm(-.42,-.08,u)*(1-sm(-.08,.04,u)),go=sm(-.07,.05,u)*(1-sm(.72,1.05,u));if(!f.film.attack?.live){if(u>-.06&&u<.86&&f.tex.hit){f.pic='hit';f.film_=null}else if(w>.3&&f.tex.coil){f.pic='coil';f.film_=null}}else strike(f,u+.7,.7,.4);
      f.sx*=1+.06*w+go*(.09+.012*sin(u*70));f.sy*=1-.09*w+go*(.07+.012*sin(u*70));f.z-=.35*go;f.light+=.5*go}};
    a.start?.(g);gone()},
   end(){label?.el.remove();flashCut(mixc(ink(t),[0,0,0],.45));if(!s.dead){s.open=s.now()-.75;s.parts=[];for(const q of [f,H])q.since=-9;}}});
  await scene_}
 function flashCut(c){const e=document.createElement('i');e.className='momentCut';e.style.setProperty('--ink','rgb('+c.map(v=>Math.round(v*255)).join()+')');$('game').append(e);e.animate([{opacity:.7},{opacity:0}],{duration:300,easing:'ease-out'});setTimeout(()=>e.remove(),380)}
 // Wait for the set, but never for long.
 const settled=(s,test,ms)=>new Promise(ok=>{const end=performance.now()+ms,look=()=>{if(s.dead||setpiece.stage!==s)return ok(false);let fine=false;try{fine=!!test()}catch{}if(fine)return ok(true);if(performance.now()>end)return ok(false);setTimeout(look,50)};look()});

 // The second phase: the camera drops to its feet while the light turns.
 function phase(){
  const s=setpiece.stage,m=opponent(),t=affinity[m.id],c=ink(t),f=s.foe,F=f.rest(),x=F[0],z=F[2],k=s.spread>1.5?.7:1;
  run(s,{len:2.05,skip:false,back:.6,cam:[at(0,.12,1.9,1,.4,1.2,8.6,40),at(.42,x-.9*k,.5,4.6,x-.05,1.25,z,40,-.04),at(.62,x-.8*k,.46,4.9,x-.05,1.3,z,37,-.05),at(.85,x-.65*k,.5,4.2,x-.1,1.3,z,45,.03),at(1.4,x-.3*k,.7,3.7,x-.1,1.2,z,44,.01),at(2.05,.12,1.9,1,.4,1.2,8.6,40)],
   cues:[[.02,()=>{duck(1.6);air(.07,12,0,.5)}],[.62,g=>{g.awake=true;roar(g,m.id,{shake:1.1});for(let i=0;i<34;i++){const a=i*2.4;g.emit({t:matter[t][0],p:[x+cos(a)*.7,.1,z+sin(a)*.4],v:[cos(a)*.7,1.8+rnd()*2.4,0],life:1.4,s:.09,s1:.03,col:c,refl:['petal','leaf','chip'].includes(matter[t][0])?0:-1,vr:4,a:1.1})}}]],
   end(){s.field.parentElement?.classList.remove('momentOn')},start(){s.field.parentElement?.classList.add('momentOn');f.drive=()=>{const T=scene?.s===s?scene.T:9,w=sm(0,.4,T)*(1-sm(.52,.62,T)),go=sm(.56,.66,T)*(1-sm(1.3,1.6,T));f.sy*=1-.1*w+.08*go;f.sx*=1+.07*w+.08*go;f.tint=pale(c,.2);f.flash=Math.max(f.flash,.85*sm(.2,.58,T)*(1-sm(.62,.95,T)));f.light+=4*go+1.5*w;if(T>.58&&T<1.3&&f.tex.hit&&!f.film.attack?.live){f.pic='hit';f.film_=null}}},
   step(T,g){const d=sm(0,.4,T)*(1-sm(.62,1.05,T));g.wash=[mix(1,.2,d),mix(1,.19,d),mix(1,.3,d),.7*d];g.wind=d},
   under(T,g){const q=sm(.1,.6,T)*(1-sm(1,1.7,T));g.floor('dot',x,z,5,3.4,c,.9*q);g.glow('beam',x,2.4,z+.2,2.6*q,5.6,c,.75*q);g.glow('rays',x,1.3,z+.3,5.4,5.4,c,.8*q,T*.6)}})}

 // ================= face-off, send-outs and the win =================
 async function faceoff(kind,intro){
  const s=setpiece.stage,fight=B,e=opponent(),a=ally(),long=['gym','returnHall','choir','trailCaptain','deep','spectre'].includes(kind)||B.rival!=null,game=$('game');
  let passed=false;const lock=document.createElement('div');lock.className='momentTap';lock.onclick=()=>{passed=true;document.querySelectorAll('#field>.versus').forEach(v=>v.remove())};game.append(lock);
  // The challenger's banner covers the moment it takes to raise the set.
  intro();const okay=await settled(s,()=>s.ready&&s.foe.tex.rest&&s.hero.tex.rest,2400),began=1180;
  for(const f of [s.hero,s.foe])if(!s.dead)f.drive=()=>{f.show=0;f.light=0};
  for(let k=0;okay&&!passed&&k<began;k+=60)await new Promise(q=>setTimeout(q,60));lock.remove();
  if(!okay||passed||B!==fight||s.dead||setpiece.stage!==s){if(!s.dead)for(const f of [s.hero,s.foe])f.drive=null;return}
  const F=s.foe.rest(),H=s.hero.rest(),X=long?1.28:.98,Y=X+(long?1.18:.9),LEN=Y+.72,host=$('field');let label=null;
  const land=(g,f,t)=>{const c=ink(t),R=f.rest();ring(g,R[0],R[2],c,3.6,.7,1);ring(g,R[0],R[2],[1,1,1],2,.5,.7);spray(g,R[0],f.span*.45,R[2]-.1,30,pale(c,.4),{v:3.6,life:.55,s:.13});if(!f.float){dust(g,R[0],R[2],.9);drum(.08,-6)}else air(.05,-5);g.shake(.45,.35)};
  const drop=(f,when,g)=>{const T=g.T-when;f.show=T>0&&!(f===s.foe&&g.T>X-.02&&g.T<Y)?ready(f):0;if(T<=0){f.light=0;return}const k=cap(T/.17);f.y=(f.float?f.y:0)+1.5*(1-k*k)*(k<1?1:0);const q=T-.17,sq=q>0?bell(q/.24)*.13:0;f.sy=(k<1?1.25:1-sq);f.sx=(k<1?.7:1+sq*.8);f.flash=k<1?1:.85*Math.exp(-q*6);f.tint=pale(ink(affinity[f.id]),.5);f.light=.5+3*Math.exp(-T*2.2);f.lift=f.y;
   // It squares up once it has found its feet.
   const A=T-.42;if(long&&A>0&&A<.62&&!f.film.attack?.live){const w=sm(0,.2,A)*(1-sm(.42,.6,A));if(w>.5&&f.tex.coil){f.pic='coil';f.film_=null}f.sy*=1-.05*w}};
  document.querySelectorAll('#field>.versus').forEach(v=>v.remove());
  await run(s,{len:LEN,skip:.3,wide:true,
   cam:[at(0,F[0]-.75,.62,4.7,F[0]-.02,1.05,F[2],41,-.03),at(X-.08,F[0]-.35,.72,4.35,F[0]-.05,1.05,F[2],40,.0),
    cut(at(X,H[0]+.85,.55,3.0,H[0]+.05,.8,H[2],41,.03)),at(Y-.05,H[0]+.45,.62,2.6,H[0]+.08,.8,H[2],40,0),
    cut(at(Y,-.55,.6,1.9,.24,1,8,44,-.02)),at(LEN,.05,1.35,.4,.24,1.1,8.2,43,0)],
   start(g){for(const f of [s.hero,s.foe])f.since=-9;s.foe.drive=()=>drop(s.foe,.16,g);s.hero.drive=()=>drop(s.hero,X+.1,g)},
   cues:[[.02,()=>air(.05,10,0,.2)],[.3,g=>{land(g,s.foe,affinity[e.id]);call(e.id);label=title(host,B.title,name(e),affinity[e.id],'west')}],[X-.06,()=>{label?.leave();air(.05,12,0,.2)}],[X+.24,g=>{land(g,s.hero,affinity[a.id]);call(a.id);label=title(host,'You',name(a),affinity[a.id],'east')}],[Y-.04,()=>{label?.leave();drum(.1);air(.05,8,0,.3)}]],
   step(T,g){const d=.55;g.wash=[mix(1,d,T<Y?1:1-sm(Y,LEN,T)),mix(1,d,T<Y?1:1-sm(Y,LEN,T)),mix(1,.7,T<Y?1:1-sm(Y,LEN,T)),.25*(T<Y?1:1-sm(Y,LEN,T))];g.rush=abs(T-X)<.09||abs(T-Y)<.09?.09:0;g.dof=T<Y?.7:0},
   under(T,g){for(const [f,w] of [[s.foe,.16],[s.hero,X+.1]]){const u=T-w+.14;if(u<0||u>1.3)continue;const c=ink(affinity[f.id]),R=f.rest(),q=u<.14?u/.14:Math.exp(-(u-.14)*3.4);g.glow('beam',R[0],2.6,R[2]+.1,1.7*q+.2,6,c,1.2*q);g.floor('dot',R[0],R[2],4,2.6,c,q);g.glow('rays',R[0],1,R[2]+.25,4.4,4.4,c,.75*q,T)}},
   end(){label?.leave();flashCut([.03,.04,.1]);if(!s.dead){s.open=s.now()-.75;for(const f of [s.hero,s.foe])f.since=-9}}})}
 // A new partner arrives in the middle of a fight. The camera finds it and
 // comes back, and gives way at once if somebody attacks.
 function sent(own){
  const s=setpiece.stage,f=own?s.hero:s.foe,R=f.rest(),t=affinity[f.id],c=ink(t);if(s.act||scene)return;
  run(s,{len:1.5,skip:false,back:.62,cam:own?[at(0,.12,2.02,-.25,.12,1.28,8,39),at(.36,R[0]+.7,.8,2.7,R[0]+.12,.85,R[2],42,.02),at(.9,R[0]+.45,.85,2.6,R[0]+.12,.85,R[2],41),at(1.5,.12,2,-.2,.12,1.28,8,39)]:[at(0,.12,2.02,-.25,.12,1.28,8,39),at(.36,R[0]-.6,.75,4.6,R[0]-.04,1.05,R[2],42,-.02),at(.9,R[0]-.35,.8,4.4,R[0]-.04,1.05,R[2],41),at(1.5,.12,2,-.2,.12,1.28,8,39)],
   start(g){f.drive=()=>{const T=g.T-.2,k=cap(T/.16);if(T<0){f.show=0;return}const q=T-.16,sq=q>0?bell(q/.24)*.13:0;f.y+=k<1?1.3*(1-k*k):0;f.sy=k<1?1.2:f.sy*(1-sq);f.sx=k<1?.75:f.sx*(1+sq);f.show=ready(f);f.tint=pale(c,.5);f.flash=k<1?1:.8*Math.exp(-q*6);f.light+=2.4*Math.exp(-T*2.4);f.lift=f.y}},
   cues:[[.36,g=>{ring(g,R[0],R[2],c,3.4,.7,.95);spray(g,R[0],f.span*.45,R[2]-.1,24,pale(c,.4),{v:3.4,life:.5,s:.12});if(!f.float)dust(g,R[0],R[2],.8);g.shake(.35,.3);drum(.06)}]],
   step(T,g){if(s.act)g.finish(true)},
   under(T,g){const q=T<.2?T/.2:Math.exp(-(T-.2)*3.2);g.glow('beam',R[0],2.5,R[2]+.1,1.6*q+.1,5.6,c,1.1*q);g.floor('dot',R[0],R[2],3.6,2.4,c,.9*q)}})}
 async function victory(){
  const s=setpiece.stage,m=ally(),t=affinity[m.id],c=ink(t),f=s.hero,H=f.rest(),host=$('field');if(!ready(f)||f.show<.5&&!f.tex.rest)return;let label=null;
  const x=H[0],z=H[2],big=B.kind==='gym'||B.kind==='choir'||legendFight(),LEN=big?3:2.3,A0=.42;
  await run(s,{len:LEN,skip:.3,wide:true,cam:[at(0,x+1.15,.4,3.5,x+.12,.92,z,40,.045),at(A0+.45,x+.75,.36,3.3,x+.14,.95,z,43,.02),at(A0+.75,x+.6,.4,3.15,x+.14,.92,z,45),at(LEN,x-.35,.62,2.75,x+.06,.72,z,43,-.02)],
   start(g){s.act=null;s.parts=[];s.foe.drive=()=>{s.foe.show=0;s.foe.light=0};f.drive=()=>{const A=g.T-A0;f.x=x+(f.x-x)*.3;strike(f,A,.42,.42);const go=sm(.3,.45,A)*(1-sm(.8,1.2,A));f.y+=.12*bell((A-.25)/.35);f.light+=1.4+2*go;f.lift=Math.max(0,f.y);f.flash=Math.max(f.flash,.0)}},
   cues:[[.02,()=>battleSfx.rise()],[A0+.4,g=>{call(m.id);g.shake(.55,.45);ring(g,x,z,c,5.5,.9,1);ring(g,x,z,[1,1,1],3,.6,.7);spray(g,x+.3,1,z-.2,36,pale(c,.4),{v:4.4,life:.7,s:.15});const [k,,w,v]=matter[t];spray(g,x,1.1,z-.1,30,k==='chip'?[1,.85,.6]:c,{t:k==='chip'?'star':k,v:2.8,life:1.9,s:k==='dot'?.05:.1,s1:.05,g:.9,drag:1.3,vr:v,wob:w,refl:['petal','leaf'].includes(k)?0:-1})}],[A0+.5,()=>{label=title(host,big?names[m.id]+' stands tall':names[m.id],'Victory',t);[523,659,784,1046].forEach((q,i)=>chime(q,.05,i*.09,1.1))}]],
   step(T,g){const k=sm(0,.4,T);g.wash=[mix(1,.74,k),mix(1,.7,k),mix(1,.82,k),.12*k].map((v,i)=>i<3?v+.22*Math.exp(-abs(T-A0-.45)*4):v);g.dof=.75},
   under(T,g){const k=sm(A0+.1,A0+.6,T);g.glow('rays',x+.05,1.05,z+.4,5.4,5.4,c,.75*k,T*.35);g.glow('dot',x,1,z+.35,3.6,3.6,c,.45*k);g.floor('dot',x,z,4.4,3,c,.6*k)},
   end(){label?.leave()}})}

 // ================= hooks =================
 const guardFight=(f,...a)=>{try{return f(...a)}catch(err){console.warn('Wildfront moment skipped',err);return undefined}};
 if(typeof setpiece!=='undefined'&&typeof showBattle==='function'){
  setpiece.lair=url=>calm()?null:lair(url);
  const classic=playEvolution;
  playEvolution=function(stage,e,family,reveal){if(!able()||!stage?.prepend)return classic(stage,e,family,reveal);return evolve(stage,e,family,reveal,classic)};
  cry=function(id,...a){if(hush)return;return voice(id,...a)};
  const music=entranceMusic;entranceMusic=function(...a){if(hush)return;return music(...a)};
  const mute=()=>{hush=true;Promise.resolve().then(()=>{hush=false})};
  const enter=duelStageArt.enter;
  duelStageArt.enter=function(kind){
   const intro=()=>enter.call(this,kind);if(!able()||!B||!setpiece.stage)return intro();
   const id=opponent().id;
   if(wild()){if(!isLegend(id))return intro();mute();arrive(id,()=>{intro();voice(id)}).catch(err=>{console.warn('Wildfront entrance skipped',err);wide(false)});return}
   faceoff(kind,intro).catch(err=>{console.warn('Wildfront face-off skipped',err);wide(false)})};
  const old=legendBreak;legendBreak=function(){if(able()&&setpiece.live&&!scene){battleSfx.rise();return guardFight(phase)}return old()};
  const cast=setpiece.cast,seen=new WeakMap();
  setpiece.cast=function(...a){const r=cast.apply(this,a),s=setpiece.stage;if(!s||!B)return r;const key=[s.hero.id,s.foe.id,B.ally,B.index].join(),was=seen.get(s);seen.set(s,[s.hero.id+':'+B.ally,s.foe.id+':'+B.index]);
   if(was&&able()&&setpiece.live&&!scene&&mode==='battle'){const own=was[0]!==s.hero.id+':'+B.ally,other=was[1]!==s.foe.id+':'+B.index;if(own&&ally().hp>0)guardFight(sent,true);else if(other&&opponent().hp>0)guardFight(sent,false)}return r};
  // Rewards are settled only after the hero shot, exactly as before.
  const end=finish;
  finish=function(result,paid=false){
   const fight=B;if(result!=='win'||paid||!able()||!setpiece.live||scene||!fight||fight.kind==='echo')return end.call(this,result,paid);
   busy=true;setTimeout(()=>{if(B!==fight)return;victory().catch(err=>console.warn('Wildfront hero shot skipped',err)).finally(()=>{wide(false);if(B===fight)end(result,paid)})},260)};
  // Befriending with an answer. The correct one was decided by the player.
  const settle=resolveDuet;
  resolveDuet=async function(reply){
   if(!able()||!setpiece.live||!reply?.choice)return settle(reply);
   const m=opponent(),{success,choice,answer}=reply;let shown=false;
   try{shown=await offer({prop:choice.art,caught:success,beats:success?1:1,tint:[1,.92,.7],say:choice.act})}catch(err){console.warn('Wildfront befriending skipped',err)}
   if(!shown)return settle(reply);
   if(success){m.firstTrust=choice.id;return true}
   tell(answer.hint);await wait(720);return false}}
 return {able,arrivals,lair,offer:async(value,caught)=>{try{return await offer({caught,beats:3,tint:value==='prism'?[1,.88,.96]:[.72,.95,1],say:'You offer a '+things[value][0].toLowerCase()+'…'})}catch(err){console.warn('Wildfront befriending skipped',err);return false}},get running(){return !!scene}}
})();

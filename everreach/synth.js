// Every sound in Everreach is written here as arithmetic. Recipes return mono
// samples at RATE. Nothing in this file touches the browser, so a worker can
// render sounds off the main thread and Node can measure them in tests.
export const RATE=32000
const {PI,sin,cos,exp,abs,min,max,pow,tanh,floor,round,sqrt}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t
export const hz=midi=>440*pow(2,(midi-69)/12)

function dice(seed){
 let s=(seed*2654435761>>>0)||1
 return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}
}
export const seconds=s=>new Float32Array(Math.ceil(s*RATE))
// Fill a buffer from a function of time and sample index.
function draw(length,fn){
 const a=seconds(length)
 for(let i=0;i<a.length;i++)a[i]=fn(i/RATE,i)
 return a
}
function white(length,rnd){return draw(length,()=>rnd()*2-1)}
function pink(length,rnd){
 let a=0,b=0,c=0
 return draw(length,()=>{
  const w=rnd()*2-1
  a=.99765*a+w*.099;b=.963*b+w*.2965;c=.57*c+w*1.0527
  return (a+b+c+w*.1848)*.24
 })
}
// Zero-delay state variable filter. Cutoff may be a number or a function of time.
function filter(a,mode,freq,q=.71){
 const moving=typeof freq==='function',out=new Float32Array(a.length)
 let s1=0,s2=0,g=0,k=1/q,d=1
 for(let i=0;i<a.length;i++){
  if(i===0||moving&&i%16===0){
   g=Math.tan(PI*clamp(moving?freq(i/RATE):freq,12,RATE*.46)/RATE);d=1/(1+g*(g+k))
  }
  const hp=(a[i]-(g+k)*s1-s2)*d,bp=g*hp+s1,lp=g*bp+s2
  s1=g*hp+bp;s2=g*bp+lp
  out[i]=mode==='low'?lp:mode==='high'?hp:bp*k
 }
 return out
}
const low=(a,f,q)=>filter(a,'low',f,q),high=(a,f,q)=>filter(a,'high',f,q),band=(a,f,q)=>filter(a,'band',f,q)
function shape(a,fn){for(let i=0;i<a.length;i++)a[i]*=fn(i/RATE);return a}
function add(a,b,gain=1,at=0){
 const o=round(at*RATE)
 for(let i=0;i<b.length&&i+o<a.length;i++)a[i+o]+=b[i]*gain
 return a
}
const drive=(a,k)=>{for(let i=0;i<a.length;i++)a[i]=tanh(a[i]*k);return a}
const pluckEnv=(t,attack,decay)=>min(1,t/attack)*exp(-max(0,t-attack)/decay)
const hump=(t,length,power=1)=>t<0||t>length?0:pow(sin(PI*t/length),power)
// Set the peak, remove DC and guarantee silent edges.
export function finish(a,peak=.8,tail=.03){
 let mean=0,top=0
 for(const v of a)mean+=v
 mean/=a.length
 for(let i=0;i<a.length;i++){a[i]-=mean;top=max(top,abs(a[i]))}
 const k=top>1e-7?peak/top:0,edge=min(48,a.length),end=min(a.length,round(tail*RATE))
 for(let i=0;i<a.length;i++){
  let g=k
  if(i<edge)g*=i/edge
  if(i>=a.length-end)g*=(a.length-1-i)/end
  a[i]*=g
 }
 return a
}
// Fold the tail into the head with equal power, so a bed repeats without a seam.
function loop(a,peak=.6,fade=.9){
 const n=round(fade*RATE),length=a.length-n,out=a.slice(0,length)
 for(let i=0;i<n;i++){const u=i/n;out[i]=a[i]*sqrt(u)+a[length+i]*sqrt(1-u)}
 let top=0,mean=0
 for(const v of out)mean+=v/length
 for(let i=0;i<length;i++){out[i]-=mean;top=max(top,abs(out[i]))}
 for(let i=0;i<length;i++)out[i]*=peak/top
 return out
}
// Struck object: each mode is [frequency ratio, level, decay seconds].
function modal(length,f,modes,attack=.0008){
 const out=seconds(length)
 for(const [ratio,level,decay] of modes){
  const w=TAU*f*ratio/RATE
  if(w>PI*.93)continue
  // A rotating phasor replaces a sine call for every sample.
  let x=1,y=0;const c=cos(w),s=sin(w),fall=exp(-1/(decay*RATE));let e=level
  for(let i=0;i<out.length&&e>1e-5;i++){
   out[i]+=y*e*min(1,i/(attack*RATE));e*=fall
   const n=x*c-y*s;y=x*s+y*c;x=n
  }
 }
 return out
}
// Band-limited saw through a slowly drifting group of players.
function ensemble(length,f,voices,spread,rnd,bright=1){
 const out=seconds(length)
 for(let v=0;v<voices;v++){
  const cents=(voices>1?v/(voices-1)*2-1:0)*spread+(rnd()-.5)*2,rate=4.3+rnd()*1.6,depth=.0022+.0016*rnd(),off=rnd()*TAU
  const base=f*pow(2,cents/1200);let ph=rnd()
  for(let i=0;i<out.length;i++){
   const t=i/RATE,step=base*(1+depth*min(1,t*1.4)*sin(TAU*rate*t+off))/RATE
   ph+=step;if(ph>=1)ph-=1
   let s=2*ph-1
   // PolyBLEP at the wrap removes the harsh digital edge.
   if(ph<step){const u=ph/step;s-=u+u-u*u-1}else if(ph>1-step){const u=(ph-1)/step;s-=u*u+u+u+1}
   out[i]+=s*bright/voices
  }
 }
 return out
}
function string(length,f,rnd,{bright=.5,decay=.996,pick=.18,soft=0}={}){
 const n=RATE/f,size=floor(n-.5),frac=n-.5-size,line=new Float32Array(size+2),out=seconds(length)
 let prior=0
 for(let i=0;i<size+2;i++){prior=mix(rnd()*2-1,prior,1-bright);line[i]=prior}
 const shift=max(1,round(size*pick)),body=line.slice()
 for(let i=0;i<size+2;i++)line[i]=body[i]-body[(i+shift)%(size+2)]*.86
 let p=0,last=0,ap=0,px=0
 const c=(1-frac)/(1+frac)
 for(let i=0;i<out.length;i++){
  const x=line[p],damp=(x+last)*.5*decay;last=x
  const y=c*damp+px-c*ap;px=damp;ap=y
  line[p]=y;if(++p>=size)p=0
  out[i]=x*(soft?min(1,i/(soft*RATE)):1)
 }
 return out
}
function formants(a,rows){
 const out=new Float32Array(a.length)
 for(const [f,q,g] of rows)add(out,band(a,f,q),g)
 return out
}

// --- Instruments. Each takes a MIDI note and returns one sustained sample. ---
const sustain=(length,attack,release)=>t=>min(1,t/attack)*min(1,(length-t)/release)
export const instruments={
 harp:{step:4,release:.5,make(m,r){
  const f=hz(m),a=string(2.9,f,r,{bright:.43,decay:.9984-.0012*clamp((m-45)/45),pick:.31})
  return add(low(a,min(5200,f*9)),modal(.5,f,[[1,.35,.32]]),.3)
 }},
 lute:{step:4,release:.22,make(m,r){
  const f=hz(m),a=string(1.7,f,r,{bright:.72,decay:.9948,pick:.13}),b=add(low(a,4300),band(a,230,1.4),.7)
  return add(b,shape(band(white(.05,r),1700,1.2),t=>exp(-t/.009)),.35)
 }},
 oud:{step:4,release:.16,make(m,r){
  const f=hz(m),a=string(1.4,f,r,{bright:.55,decay:.9925,pick:.1}),b=string(1.4,f*1.0035,r,{bright:.6,decay:.992,pick:.12})
  add(a,b,.8);const c=add(low(a,3000),band(a,310,2),1.1)
  return add(c,shape(band(white(.04,r),900,1),t=>exp(-t/.007)),.6)
 }},
 bass:{step:5,release:.2,make(m,r){
  const f=hz(m),a=string(2.2,f,r,{bright:.2,decay:.9965,pick:.28,soft:.004})
  return add(low(a,680),modal(1.8,f,[[1,.8,.7],[2,.18,.3]],.006),.7)
 }},
 flute:{step:4,release:.16,make(m,r){
  const f=hz(m),n=3.6,breath=band(white(n,r),f*2,1.6);let ph=0
  const a=draw(n,t=>{
   const v=min(1,max(0,t-.28)*2.1),slide=1-.012*exp(-t/.035)
   ph+=TAU*f*slide*(1+.0052*v*sin(TAU*5.1*t))/RATE
   const b=.8+.13*v*sin(TAU*5.1*t+.6)
   return b*(sin(ph)+.24*b*sin(2*ph+.3)+.13*b*b*sin(3*ph)+.03*sin(4*ph))
  })
  add(a,breath,.12);add(a,shape(band(white(.12,r),f*3,.8),t=>pluckEnv(t,.012,.03)),.34)
  return shape(a,sustain(n,.055,.4))
 }},
 reed:{step:4,release:.15,make(m,r){
  const f=hz(m),n=3.2;let ph=0
  const a=draw(n,t=>{
   const v=min(1,max(0,t-.32)*2);ph+=TAU*f*(1-.02*exp(-t/.05))*(1+.0066*v*sin(TAU*5.4*t))/RATE
   return sin(ph)+.10*sin(2*ph)+.46*sin(3*ph)+.08*sin(4*ph)+.2*sin(5*ph)+.09*sin(7*ph)
  })
  add(a,band(white(n,r),f*3,1),.07)
  return shape(low(a,t=>f*(2.4+2.5*min(1,t*5))),sustain(n,.07,.35))
 }},
 strings:{step:5,release:.7,make(m,r){
  const f=hz(m),n=5.4,a=ensemble(n,f,6,11,r),b=low(a,t=>min(4200,f*3.4+620*min(1,t*1.1)),.6)
  add(b,band(b,420,1.2),.3)
  return shape(b,sustain(n,.42,.9))
 }},
 cello:{step:5,release:.3,make(m,r){
  const f=hz(m),n=3.4,a=ensemble(n,f,2,4,r),b=add(low(a,t=>f*4+900*exp(-t*2),.7),band(a,260,1.6),.55)
  add(b,band(b,540,2),.35);add(b,band(white(n,r),1900,.7),.012)
  return shape(b,sustain(n,.085,.5))
 }},
 spiccato:{step:5,release:.1,make(m,r){
  const f=hz(m),a=ensemble(.46,f,4,9,r),b=low(a,t=>f*3+2600*exp(-t/.05),.8)
  add(b,band(white(.46,r),2300,.9),.09)
  return shape(b,t=>pluckEnv(t,.011,.115))
 }},
 choir:{step:5,release:.9,make(m,r){
  const f=hz(m),n=5.6,a=ensemble(n,f,7,15,r),v=formants(low(a,3600),[[610,5,1],[1040,7,.55],[2500,8,.2],[f,2,.35]])
  add(v,formants(white(n,r),[[1100,3,.5],[2700,3,.4]]),.028)
  return shape(v,sustain(n,.62,1.1))
 }},
 horn:{step:5,release:.3,make(m,r){
  const f=hz(m),n=3.6;let p=0,q=r()*TAU
  const a=draw(n,t=>{
   const w=1+.0021*sin(TAU*4.6*t)*min(1,t);p+=TAU*f*w/RATE;q+=TAU*f*1.003*w/RATE
   const b=clamp(t/.11)*(.74+.26*exp(-t*1.7));let s=0
   for(let k=1;k<9;k++)s+=(sin(p*k)+sin(q*k)*.7)*pow(b*.61,k-1)*(k===2?1.15:1)
   return s*b
  })
  return shape(low(a,3300),sustain(n,.05,.5))
 }},
 bell:{step:5,release:1.6,make(m,r){
  const f=hz(m);return modal(3.6,f,[[1,.8,1.3],[1.003,.4,1.1],[2.756,.31,.62],[5.404,.15,.24],[8.93,.055,.09],[2,.1,.8]],.0015)
 }},
 glass:{step:5,release:1.5,make(m,r){
  const f=hz(m),n=4.6,a=draw(n,t=>{
   const e=pluckEnv(t,.07,1.7);return e*(sin(TAU*f*t)*(1+.09*sin(TAU*3.1*t))+.42*sin(TAU*f*2.001*t+.4)*exp(-t*.5)+.13*sin(TAU*f*3.01*t)+.05*sin(TAU*f*5.02*t)*exp(-t*3))
  })
  return a
 }},
 kalimba:{step:5,release:.5,make(m,r){
  const f=hz(m),a=modal(1.6,f,[[1,1,.55],[2.0,.06,.3],[5.42,.19,.05],[9.1,.07,.02]],.001)
  return add(a,shape(band(white(.03,r),520,2),t=>exp(-t/.006)),.7)
 }},
 marimba:{step:5,release:.4,make(m,r){
  const f=hz(m);return add(modal(1.1,f,[[1,1,.3],[3.98,.21,.075],[9.9,.05,.025]],.0012),shape(low(white(.03,r),900),t=>exp(-t/.005)),.4)
 }},
 drone:{step:7,release:1.4,make(m,r){
  const f=hz(m),n=6.4,a=ensemble(n,f,4,7,r),b=low(a,t=>f*3.5+f*2.6*sin(TAU*t/6.4)**2,1.1)
  add(b,draw(n,t=>sin(TAU*f*t)),.5)
  return shape(b,sustain(n,.9,1.5))
 }}
}
const drum=(length,from,to,fall,decay,click,r,tone=1)=>{
 let ph=0
 const a=draw(length,t=>{ph+=TAU*(to+(from-to)*exp(-t/fall))/RATE;return tone*sin(ph)*pluckEnv(t,.0015,decay)})
 return add(a,shape(low(white(.08,r),2200),t=>exp(-t/.007)),click)
}
export const drums={
 frame:r=>drum(.62,150,84,.03,.17,.4,r),
 edge:r=>add(modal(.24,410,[[1,.6,.05],[1.6,.4,.035],[2.43,.3,.02]]),shape(high(white(.24,r),1700),t=>exp(-t/.022)),.34),
 taiko:r=>add(drum(1.35,128,54,.045,.36,.7,r),shape(band(white(.5,r),300,.8),t=>exp(-t/.05)),.4),
 timpani:r=>modal(1.9,82,[[1,1,.65],[1.504,.55,.42],[1.99,.36,.3],[2.44,.2,.2]],.003),
 shaker:r=>shape(band(white(.13,r),6400,1.1),t=>hump(t,.11,1.6)),
 dum:r=>drum(.5,118,78,.02,.13,.25,r),
 tek:r=>add(modal(.17,760,[[1,.5,.026],[1.52,.35,.02],[2.31,.25,.012]]),shape(high(white(.17,r),2600),t=>exp(-t/.012)),.45),
 clang:r=>modal(1.5,438,[[1,.5,.5],[1.47,.42,.36],[2.09,.35,.3],[2.56,.3,.2],[3.91,.2,.12],[5.2,.12,.07]]),
 cymbal:r=>shape(add(high(white(2.6,r),4200),high(white(2.6,r),7600),.6),t=>min(1,t/.7)**2*exp(-max(0,t-.7)/.55)),
 rim:r=>modal(.1,1240,[[1,.7,.016],[1.71,.4,.01]])
}

// --- One-shot effects. A function of a random source, so variants differ. ---
const whoosh=(n,lo,hi,r,q=1.1,body=.3)=>{
 const a=band(white(n,r),t=>lo+(hi-lo)*hump(t,n,1.4),q)
 add(a,low(pink(n,r),lo*.6),body)
 return shape(a,t=>hump(t,n,1.7))
}
const metal=(f,n,r,ring=1)=>modal(n,f,[[1,.45,.16*ring],[1.34,.4,.13*ring],[1.83,.5,.2*ring],[2.41,.36,.1*ring],[3.17,.3,.075*ring],[4.29,.21,.05*ring],[5.6,.14,.03*ring]])
const thud=(n,f,r,snap=.5)=>{
 const a=drum(n,f*2.1,f,.018,n*.24,0,r)
 return add(a,shape(low(white(n,r),1300),t=>exp(-t/.018)),snap)
}
const crackle=(n,rate,r,lo=1200,hi=5200,decay=.004)=>{
 const a=seconds(n)
 for(let i=0,k=n*rate;i<k;i++){
  const f=lo+(hi-lo)*r(),at=r()*(n-.03),g=.15+.85*r()**3,d=decay*(.4+r())
  add(a,modal(.024,f,[[1,g,d],[1.6,g*.5,d*.6]]),1,at)
 }
 return a
}
// A voice made of a buzzing throat. pitch and mouth are functions of 0..1.
function throat(n,pitch,mouth,r,{rasp=.3,growl=0,rate=26,q=3.4,breath=.15,envelope}={}){
 let ph=r(),wobble=0
 const src=draw(n,t=>{
  const u=t/n;wobble+=((r()*2-1)-wobble)*.04
  ph+=pitch(u)*(1+wobble*rasp)/RATE;ph-=floor(ph)
  const pulse=pow(1-ph,3)*2-.5
  return pulse*(1-growl*.5*(1+sin(TAU*rate*t+3*wobble)))+(r()*2-1)*breath
 })
 const out=seconds(n)
 for(const [ratio,g] of [[1,1],[2.35,.55],[4.4,.24]])add(out,band(src,t=>mouth(t/n)*ratio,q),g)
 add(out,low(src,mouth(0)*.7),.25)
 return shape(out,envelope?t=>envelope(t/n):t=>min(1,t/.02)*pow(1-t/n,.7))
}
// Speech with the words left out: syllables that open, glide and settle.
const mouths=[[730,1240,2500],[530,1840,2480],[300,2250,3000],[570,880,2410],[330,900,2240],[640,1650,2450],[440,1020,2300]]
function mutter(base,r,{size=1,pace=.17,lilt=.16,rough=.1}={}){
 const count=4+floor(r()*4),out=seconds(count*pace*1.35+.35),question=r()<.3
 let at=.02,from=mouths[floor(r()*7)]
 for(let k=0;k<count;k++){
  const last=k===count-1,n=pace*(last?1.7:.75+.6*r()),to=mouths[floor(r()*7)],f=base*(1.12-.22*k/count+lilt*(r()-.4)),rise=last?(question?.32:-.2):.06*(r()-.5)
  let ph=0,shake=0
  const src=draw(n,t=>{shake+=((r()*2-1)-shake)*.05;ph+=f*(1+rise*t/n+.012*sin(TAU*5.4*t)+shake*rough)/RATE;ph-=floor(ph);return pow(1-ph,4)*2-.42+(r()*2-1)*.035})
  const word=seconds(n)
  for(let j=0;j<3;j++)add(word,band(src,t=>mix(from[j],to[j],min(1,t/n*1.8))*size,[7,10,11][j]),[1,.62,.3][j])
  add(word,low(src,f*1.7),.3)
  add(out,shape(word,t=>min(1,t/.022)*pow(hump(t+n*.12,n*1.13),.6)),.8+.3*r()-(last?.2:0),at)
  // A soft consonant between some of the syllables.
  if(r()<.5){const c=.05+.03*r();add(out,shape(band(white(c,r),(r()<.5?2600:4300)*size,1.6),t=>hump(t,c)),.13,max(0,at-c*.6))}
  from=to;at+=n*(r()<.2?1.25:.94)
 }
 return out
}
// A whistled bird phrase from [start, length, from Hz, to Hz, trill] notes.
function whistle(notes,trail=.05){
 const last=notes[notes.length-1],a=seconds(last[0]+last[1]+trail)
 for(const {0:at,1:n,2:f0,3:f1,4:trill=0} of notes){
  let ph=0
  add(a,draw(n,t=>{
   const u=t/n;ph+=TAU*(mix(f0,f1,u*u*(3-2*u))*(1+trill*sin(TAU*31*t)))/RATE
   return hump(t,n,.8)*(sin(ph)+.09*sin(2*ph))
  }),1,at)
 }
 return a
}
const chord=(notes,gap,n,modes,r)=>{
 const a=seconds(n+gap*notes.length)
 notes.forEach((m,i)=>add(a,modal(n,hz(m),modes,.002),1-.04*i,i*gap))
 return a
}
const chime=[[1,.7,.5],[2,.22,.3],[2.76,.24,.2],[5.4,.1,.07]],coin=[[1,.6,.11],[1.51,.5,.09],[2.67,.4,.06],[4.1,.2,.03]]
const gritty=(n,lo,hi,r,grain)=>add(shape(band(white(n,r),mix(lo,hi,r()),.9),t=>hump(t,n,1.2)*exp(-t*9)),crackle(n,grain,r,lo,hi*1.7,.0026),.6)

export const effects={
 // Interface
 tap:r=>add(modal(.09,1180,[[1,.5,.018],[2.4,.2,.008]]),shape(low(white(.09,r),2600),t=>exp(-t/.004)),.3),
 open:r=>add(whoosh(.24,500,2100,r,.8,.1),modal(.24,620,[[1,.2,.06],[1.5,.16,.05]]),.8),
 close:r=>whoosh(.18,1500,420,r,.8,.1),
 page:r=>add(shape(band(white(.32,r),t=>1600+4200*t,.8),t=>hump(t,.3,2)*(.6+.4*sin(t*160))),crackle(.32,42,r,2400,6200,.002),.35),
 deny:r=>add(modal(.24,196,[[1,.6,.06],[1.06,.5,.06]]),modal(.14,175,[[1,.5,.05]]),.8,.09),
 equip:r=>add(add(shape(band(pink(.36,r),900,.8),t=>hump(t,.2,2)),metal(1240,.3,r,.5),.35,.05),thud(.2,150,r,.3),.7,.1),
 coin:r=>add(add(modal(.4,2350,coin),modal(.36,2840,coin),.8,.055),modal(.34,2540,coin),.6,.12),
 // Rewards
 loot0:r=>chord([72,76,79],.06,.7,chime,r),loot1:r=>chord([72,76,79,84],.06,.8,chime,r),
 loot2:r=>chord([69,74,78,81,86],.062,1,chime,r),loot3:r=>chord([65,69,72,77,81,84,89],.064,1.3,chime,r),
 gather:r=>chord([79,86],.075,.6,chime,r),
 // Work in the open, and the chimes for a level in a skill
 pick:r=>add(add(metal(1180+160*r(),.34,r,.8),thud(.16,190,r,.7),.6),crackle(.28,60,r,1200,4200,.004),.4,.01),
 snip:r=>add(shape(band(white(.16,r),t=>2600+3000*t,.9),t=>hump(t,.14,1.6)),crackle(.2,60,r,1800,5200,.003),.5,.03),
 plop:r=>{let ph=0;return add(draw(.24,t=>{ph+=TAU*(260+620*t*4)/RATE;return sin(ph)*hump(t,.2,1.5)}),shape(band(white(.3,r),1500,.8),t=>exp(-t/.06)),.3,.03)},
 timber:r=>add(crackle(1.1,46,r,300,1500,.012),shape(band(pink(1.2,r),t=>500-180*t,.9),t=>hump(t,1.2,2)),.7),
 skillup:r=>add(chord([67,71,74,79,83,86],.085,1.5,chime,r),modal(1.6,98,[[1,.5,.9],[2,.3,.6],[3,.14,.4]]),.5),
 mastery:r=>add(add(chord([55,62,67,71,74,79,83,86,91],.13,3,[[1,.7,1.5],[2,.22,.8],[2.76,.18,.5],[5.4,.06,.14]],r),modal(3.6,98,[[1,.6,2],[1.5,.3,1.4],[2,.34,1.2]]),.7),whoosh(1.2,500,4200,r,.6,0),.14),
 discover:r=>chord([62,69,74,78,81],.13,1.9,[[1,.7,1.1],[2.76,.2,.4],[5.4,.07,.12]],r),
 bell:r=>modal(4.2,196,[[.5,.35,2.6],[1,.7,1.9],[1.19,.36,1.3],[1.5,.24,.9],[2,.45,.9],[2.52,.2,.5],[3.01,.16,.36],[4.17,.1,.2]],.002),
 potion:r=>{
  const a=seconds(.75)
  for(let i=0;i<5;i++){const f=310+i*55+r()*60;let ph=0;add(a,draw(.1,t=>{ph+=TAU*f*(1+3*t)/RATE;return sin(ph)*hump(t,.1,1.4)}),.8,.04+i*.085)}
  return add(a,chord([79,84],.07,.35,chime,r),.24,.38)
 },
 heal:r=>add(chord([74,78,81,86],.055,1,[[1,.6,.6],[2,.2,.3],[3,.08,.2]],r),whoosh(.8,900,3400,r,.7,0),.12),
 // Weapon motion and contact
 swing:r=>whoosh(.23+.03*r(),380,1900+500*r(),r,1.3,.35),
 swingHeavy:r=>whoosh(.4,190,1150,r,1,.7),
 stab:r=>whoosh(.13,900,3600,r,1.6,.1),
 bow:r=>add(add(modal(.3,196,[[1,.5,.05],[2.01,.4,.04],[3.03,.22,.025]]),whoosh(.18,1200,4100,r,1.2,0),.5),shape(low(white(.05,r),1600),t=>exp(-t/.006)),.5),
 arrowHit:r=>add(thud(.2,170,r,.9),modal(.26,330,[[1,.4,.05],[2.6,.3,.03]]),.5,.01),
 flesh:r=>add(thud(.26,92+20*r(),r,.75),shape(band(pink(.26,r),t=>1500-3600*t,1),t=>exp(-t/.036)),.9),
 armour:r=>add(thud(.4,120,r,.55),metal(690+160*r(),.42,r,.75),.62),
 stone:r=>add(add(thud(.36,108,r,.8),shape(band(white(.3,r),2100,.7),t=>exp(-t/.03)),.5),crackle(.36,70,r,800,3400,.004),.5),
 crit:r=>add(add(thud(.6,70,r,1),metal(980,.6,r,1.4),.5),whoosh(.3,600,3800,r,1,0),.4),
 guard:r=>add(add(thud(.55,140,r,.7),metal(410,.62,r,1.9),.7),metal(1310,.3,r,.6),.25),
 hurt:r=>add(thud(.3,78,r,.9),shape(low(pink(.3,r),700),t=>exp(-t/.06)),.9),
 shield:r=>add(add(shape(low(ensemble(.9,110,4,10,r),t=>300+1500*hump(t,.9)),t=>hump(t,.9,1.3)),metal(520,.8,r,2.4),.35),thud(.3,90,r,.4),.6),
 fall:r=>add(thud(.5,64,r,1),shape(band(pink(.6,r),340,.8),t=>hump(t,.5,1.4)),.7,.05),
 fallBig:r=>add(add(thud(1.5,38,r,.9),shape(low(pink(1.5,r),420),t=>exp(-t/.4)),1),crackle(1.4,70,r,260,1500,.01),.5,.08),
 // Magic, by element
 fire:r=>add(shape(low(pink(.75,r),t=>400+3400*exp(-t*5)),t=>pluckEnv(t,.03,.22)),crackle(.75,48,r,700,3600,.005),.5),
 frost:r=>add(chord([91,96,99,103],.026,.6,[[1,.5,.16],[2.76,.4,.1],[5.4,.2,.04]],r),shape(high(white(.5,r),4200),t=>hump(t,.4,2)),.22),
 holy:r=>add(chord([74,81,86,90],.02,1.1,[[1,.6,.5],[2,.3,.3],[3.01,.1,.2]],r),shape(band(white(.7,r),2600,.8),t=>hump(t,.6,1.5)),.18),
 shadow:r=>shape(add(low(ensemble(.85,73,5,34,r),t=>240+1300*hump(t,.85,2),2.4),band(pink(.85,r),t=>900-700*t,3),.9),t=>min(1,t/.09)*pow(1-t/.86,1.2)),
 nature:r=>add(add(shape(band(pink(.7,r),t=>700+2400*t,.8),t=>hump(t,.6,1.2)*(.6+.4*sin(t*74))),chord([69,76,81],.05,.5,[[1,.6,.2],[4,.14,.05]],r),.45),crackle(.6,26,r,500,2100,.006),.6),
 storm:r=>{
  const a=white(.62,r);let g=0
  for(let i=0;i<a.length;i++){if(i%90===0)g=r()<.42?1:.12;a[i]*=g*exp(-i/RATE/.13)}
  return add(high(a,900),shape(low(pink(.62,r),260),t=>exp(-t/.16)),1.4)
 },
 arcane:r=>{let p=0;return shape(draw(.7,t=>{p+=TAU*(420+900*t)/RATE;return sin(p+2.4*sin(p*1.41)*exp(-t*4))+.3*sin(p*2.5)}),t=>pluckEnv(t,.02,.2))},
 burst:r=>add(add(thud(1,46,r,1),shape(low(pink(1,r),t=>300+3800*exp(-t*7)),t=>pluckEnv(t,.008,.24)),1.2),crackle(.9,46,r,500,2600,.006),.35,.05),
 warn:r=>shape(add(draw(.8,t=>sin(TAU*98*t)+.7*sin(TAU*147*t)+.45*sin(TAU*104*t)),band(pink(.8,r),500,1),.4),t=>hump(t,.8,.7)*(.6+.4*sin(TAU*7*t))),
 // Creatures. Kinds follow makeBeast: wolf, boar, raptor, stone, dragon.
 call0:r=>{const f=88+18*r();return throat(.75,u=>f*(1+.2*sin(u*5)),u=>430+260*u,r,{rasp:.9,growl:.85,rate:29,breath:.34})},
 call1:r=>{const a=seconds(.72),f=74+16*r();for(const at of [0,.24,.43])add(a,throat(.22,u=>f*(1.3-.5*u),u=>560-180*u,r,{rasp:1.4,growl:.6,rate:42,breath:.5}),at?.8:1,at);return a},
 call2:r=>{const f=640+180*r();return throat(.52,u=>f*(1+.75*hump(u,1,.6)),u=>1500+900*hump(u,1),r,{rasp:.5,growl:.5,rate:38,q:2.6,breath:.3})},
 call3:r=>add(shape(band(pink(1,r),t=>210+90*sin(t*9),2.2),t=>hump(t,1,.7)*(.5+.5*sin(TAU*13*t)**2)),crackle(1,60,r,240,1300,.011),.7),
 call4:r=>{const f=102+20*r();return add(throat(.95,u=>f*(1.5-.7*u),u=>520+640*hump(u,1),r,{rasp:1.1,growl:.55,rate:33,breath:.5}),shape(high(white(.95,r),2600),t=>hump(t,.95,2)),.11)},
 talk0:r=>mutter(92+12*r(),r,{size:.92,pace:.19,rough:.2}),talk1:r=>mutter(124+16*r(),r,{pace:.165}),talk2:r=>mutter(204+22*r(),r,{size:1.14,pace:.16,lilt:.2}),talk3:r=>mutter(300+36*r(),r,{size:1.32,pace:.145,lilt:.3}),
 pain0:r=>{const f=520+110*r();return throat(.24,u=>f*(1.35-.6*u),u=>1100-300*u,r,{rasp:.2,breath:.1})},
 pain1:r=>{const f=300+60*r();return throat(.34,u=>f*(1+.9*hump(u,1)),u=>1300-200*u,r,{rasp:1.2,growl:.4,rate:55,breath:.35})},
 pain2:r=>{const f=940+160*r();return throat(.26,u=>f*(1.4-.7*u),u=>2100-700*u,r,{rasp:.4,q:2.2,breath:.2})},
 pain3:r=>add(thud(.4,96,r,.5),crackle(.4,140,r,500,2600,.006),1),
 pain4:r=>{const f=230+40*r();return throat(.4,u=>f*(1.6-.9*u),u=>1250-500*u,r,{rasp:1,growl:.5,rate:46,breath:.4})},
 howl:r=>{const f=338+34*r();return throat(2.5,u=>f*(u<.18?.72+1.55*u:1-.2*max(0,u-.62)),u=>520+130*sin(u*3),r,{rasp:.05,q:5,breath:.05,envelope:u=>min(1,u/.12)*pow(1-u,.75)})},
 growlBig:r=>{const f=46+6*r();return drive(throat(1.7,u=>f*(1+.25*sin(u*4)),u=>250+180*hump(u,1),r,{rasp:1,growl:.8,rate:19,breath:.5,envelope:u=>hump(u,1,.7)}),1.5)},
 roar:r=>{
  const f=70+8*r(),a=throat(2,u=>f*(1.1+.9*hump(u,1,.5)-.4*u),u=>330+640*hump(u,1,.8),r,{rasp:1.3,growl:.6,rate:31,q:2.4,breath:.75,envelope:u=>min(1,u/.07)*pow(1-u,.8)})
  return drive(add(a,draw(2,t=>sin(TAU*43*t)*hump(t,2)),.35),1.8)
 },
 // The seven keepers beyond Sunvale each have a voice of their own.
 keep1:r=>{ // A stag's bugle, then three grunts.
  const a=seconds(3);add(a,throat(1.9,u=>210+430*hump(min(1,u*1.25),1,.6),u=>900+500*hump(u,1),r,{rasp:.12,growl:.18,rate:33,q:5,breath:.12,envelope:u=>min(1,u/.16)*pow(1-u,.5)}))
  for(let i=0;i<3;i++)add(a,throat(.3,u=>96-24*u,u=>420,r,{rasp:.9,growl:.6,rate:30,breath:.4}),1.1,1.85+i*.33)
  return a
 },
 keep2:r=>{ // Ice under strain, with something breathing behind it.
  const a=throat(2.8,u=>41+9*sin(u*5),u=>210+130*hump(u,1),r,{rasp:.7,growl:.9,rate:11,q:2.6,breath:.6,envelope:u=>hump(u,1,.6)});add(a,effects.iceCreak(r),.7,.2);add(a,effects.iceCreak(r),.5,1.1)
  return add(a,shape(high(white(2.8,r),3800),t=>hump(t,2.8,2)),.16)
 },
 keep3:r=>{ // Wings, and a cry that falls through a chord.
  const a=shape(band(pink(2.6,r),t=>300+140*sin(TAU*9*t),1.6),t=>hump(t,1.6,.8)*(.35+.65*sin(TAU*4.5*t)**2))
  ;[82,79,75,70].forEach((n,i)=>{let p=0;add(a,draw(1.5,t=>{p+=TAU*hz(n)*(1.03-.05*t+.006*sin(TAU*7*t))/RATE;return hump(t,1.5,.7)*(sin(p)+.3*sin(2.01*p)+.18*sin(3.98*p))}),.3,.12+i*.2)})
  return a
 },
 keep4:r=>{ // A lion: one long roar and the short ones that follow.
  const a=seconds(3.3);[[0,1.5,1],[1.5,.5,.8],[2.05,.42,.62],[2.55,.36,.45]].forEach(([at,n,g])=>add(a,throat(n,u=>92+70*hump(u,1,.6),u=>380+420*hump(u,1,.7),r,{rasp:1.5,growl:.75,rate:26,q:2.1,breath:.9,envelope:u=>min(1,u/.12)*pow(1-u,.6)}),g,at))
  return drive(a,1.5)
 },
 keep5:r=>{ // Timber bending round a sigh.
  const a=seconds(2.9);add(a,effects.doorCreak(r),.9);add(a,effects.doorCreak(r),.6,.9)
  add(a,throat(2.6,u=>172*(1.15-.4*u),u=>620+500*hump(u,1),r,{rasp:.1,q:6,breath:.5,envelope:u=>hump(u,1,1.2)}),1.5,.2);return add(a,crackle(2.4,34,r,300,1500,.008),.6,.2)
 },
 keep6:r=>{ // A furnace drawing breath, then letting it go.
  const a=shape(band(pink(3.2,r),t=>t<1.1?260+900*t:1250-420*(t-1.1),.8),t=>t<1.1?pow(t/1.1,2)*.6:exp(-(t-1.1)*1.3));add(a,metal(92,2,r,5),.5,1.05)
  return drive(add(a,throat(2,u=>38+6*sin(u*9),u=>180,r,{rasp:.5,growl:.9,rate:17,breath:.3}),.9,1.1),1.4)
 },
 keep7:r=>{ // A bull, close, in a stone hall.
  const n=2.7,a=throat(n,u=>74+46*hump(min(1,u*1.4),1,.7)-10*u,u=>300+300*hump(u,1,.7),r,{rasp:.5,growl:.35,rate:23,q:3,breath:.35,envelope:u=>min(1,u/.1)*pow(1-u,.55)}),b=seconds(n);add(b,a);add(b,a.slice(),.34,.19);return drive(add(b,a.slice(),.16,.41),1.7)
 },
 // Scenery and weather
 thunder:r=>{
  const n=5.2,a=low(pink(n,r),t=>90+900*exp(-t*2.4)),bumps=[[0,1],[.32,.7],[.9,.85],[1.7,.5],[2.6,.42],[3.4,.2]]
  return shape(a,t=>bumps.reduce((s,[at,g])=>s+(t>at?g*pluckEnv(t-at,.05,.42):0),0))
 },
 thunderNear:r=>add(shape(high(white(3.4,r),700),t=>exp(-t/.06)*(r()<.5?1:.4)),shape(low(pink(3.4,r),t=>120+2200*exp(-t*3)),t=>pluckEnv(t,.01,.8)),1.5),
 rumble:r=>shape(low(pink(2.8,r),t=>110+50*sin(t*5)),t=>hump(t,2.8,.8)*(.75+.25*sin(t*31))),
 beamCrack:r=>{const a=add(crackle(.9,56,r,240,1700,.012),thud(.6,82,r,1),.9,.12);return add(a,shape(band(white(.5,r),900,.7),t=>exp(-t/.05)),.7,.12)},
 dustfall:r=>add(shape(high(pink(1.6,r),1500),t=>hump(t,1.5,1.4)),crackle(1.6,38,r,1200,4200,.003),.5),
 drip:r=>{const f=900+700*r();let p=0;return add(draw(.3,t=>{p+=TAU*f*(1+2.4*t)/RATE;return sin(p)*pluckEnv(t,.002,.035)}),modal(.2,f*1.9,[[1,.2,.03]]),1,.05)},
 splash:r=>{const a=shape(band(white(.65,r),t=>2600-2300*t,.7),t=>pluckEnv(t,.012,.13));for(let i=0;i<5;i++)add(a,effects.drip(r),.25,.1+r()*.22);return a},
 doorCreak:r=>{let ph=0;const a=draw(1.3,t=>{const s=.5+.5*sin(t*7.3+2*sin(t*2.6));ph+=(38+66*s)/RATE;ph-=floor(ph);return (ph<.09?1:-.1)*(.45+.55*s)});return add(shape(add(band(a,760,3),band(a,1720,4),.6),t=>hump(t,1.25,.6)),thud(.3,95,r,.6),.4,.99)},
 chest:r=>add(shape(effects.doorCreak(r),t=>exp(-t/.5)),add(thud(.4,120,r,.7),metal(1500,.3,r,.5),.4),1,.02),
 anvil:r=>modal(1.1,1010,[[1,.5,.24],[1.52,.45,.3],[2.31,.4,.17],[3.4,.3,.12],[4.9,.16,.06]]),
 chop:r=>add(thud(.3,190,r,1),modal(.22,520,[[1,.4,.03],[1.9,.3,.02]]),.7),
 broom:r=>shape(high(white(.42,r),2300),t=>hump(t,.4,1.6)),
 wagon:r=>add(shape(low(pink(1.3,r),340),t=>hump(t,1.3,.5)*(.55+.45*sin(t*19))),crackle(1.3,16,r,260,900,.014),1),
 cattle:r=>{const f=128+20*r();return throat(1.3,u=>f*(.82+.32*hump(u,1,.6)),u=>420+260*hump(u,1),r,{rasp:.12,q:4,breath:.06})},
 star:r=>{let p=0;const a=draw(1.9,t=>{p+=TAU*(2600*exp(-t*1.1))/RATE;return sin(p)*min(1,t*3)*exp(-max(0,t-1.2)*6)});add(a,shape(high(white(1.9,r),2500),t=>min(1,t)*exp(-max(0,t-1.3)*7)),.5);return a},
 // Wild voices
 bark:r=>{const a=seconds(.75),f=250+50*r();for(const at of r()<.5?[0]:[0,.27])add(a,throat(.2,u=>f*(1.5-.8*u),u=>760+500*hump(u,1),r,{rasp:.7,growl:.3,rate:40,q:2.6,breath:.35,envelope:u=>min(1,u/.05)*pow(1-u,1.2)}),1,at);return a},
 meow:r=>{const f=470+90*r();return throat(.72,u=>f*(1+.42*hump(min(1,u*1.3),1)-.25*u),u=>700+900*hump(u,1,.8),r,{rasp:.08,q:5,breath:.05,envelope:u=>min(1,u/.12)*pow(1-u,.6)})},
 bleat:r=>{const f=330+90*r();return throat(.75,u=>f*(1.08-.16*u)*(1+.07*sin(u*62)),u=>820+300*hump(u,1),r,{rasp:.25,growl:.55,rate:13,q:3.6,breath:.12,envelope:u=>min(1,u/.07)*pow(1-u,.5)})},
 // Dungeon mechanisms, one for each region, then the hazards between them.
 kilnLight:r=>add(add(shape(low(pink(2.2,r),t=>240+1900*hump(t,2.2,.6)),t=>hump(t,2.2,.45)),thud(.9,48,r,1),.9),crackle(2.1,40,r,400,2400,.008),.4),
 chainWheel:r=>{const a=seconds(2);add(a,effects.doorCreak(r),.5);for(let i=0;i<13;i++)add(a,metal(820+260*r(),.22,r,.5),.22+.16*r(),.08+i*.125+.03*r());return add(a,thud(.6,62,r,.9),.9,1.45-.1)},
 lensTurn:r=>{const a=seconds(2.1);add(a,effects.stone(r),.6);return add(a,chord([76,83,88,95],.05,1.7,[[1,.5,.8],[2.76,.2,.35],[5.4,.06,.12]],r),1,.18)},
 thornCut:r=>{const a=seconds(1.7);add(a,effects.swing(r),.5);add(a,crackle(.6,130,r,500,2600,.008),.9,.12);return add(a,drum(1.2,78,31,.09,.4,.12,r),1,.2)},
 quench:r=>{const a=seconds(2.6);add(a,metal(560,.5,r,.7),.35);add(a,shape(high(white(2.4,r),t=>1500+3200*exp(-t*1.4)),t=>pluckEnv(t,.05,.75)),.55,.18);return add(a,shape(low(pink(2.4,r),640),t=>hump(t,2.4,.7)),.8,.18)},
 dawnFlare:r=>{const a=seconds(2.2);add(a,shape(low(pink(1.3,r),t=>300+2600*hump(t,1.3)),t=>hump(t,1.3,.7)),.7);return add(a,chord([69,76,81,85],.07,1.9,[[1,.5,.7],[2,.2,.4],[3.01,.08,.2]],r),.8,.1)},
 steam:r=>add(shape(high(white(1.3,r),2600),t=>hump(t,1.3,.55)),shape(band(white(1.3,r),t=>900+700*hump(t,1.3),1.4),t=>hump(t,1.3,.6)),.6),
 sandPour:r=>add(shape(band(pink(1.6,r),t=>2300-700*t,.6),t=>hump(t,1.6,.5)),crackle(1.5,200,r,1800,5200,.002),.3),
 starfall:r=>{const a=seconds(1.5),s=[100,97,93,90,86,83];for(let i=0;i<6;i++)add(a,modal(.9,hz(s[i]),chime),.4,i*.075);return add(a,thud(.6,70,r,.8),.6,.5)},
 lightBeam:r=>shape(add(draw(1.5,t=>sin(TAU*440*t+1.4*sin(TAU*221*t))*.4+sin(TAU*661*t)*.25+sin(TAU*882*t+sin(TAU*5*t))*.18),low(pink(1.5,r),900),.4),t=>hump(t,1.5,.6)),
 firework:r=>{const a=seconds(3.2);let p=0;add(a,draw(1.05,t=>{p+=TAU*(900+1100*t)/RATE;return sin(p+.6*sin(p*.5))*hump(t,1.05,.8)*(.6+.4*sin(t*140))}),.16);add(a,add(thud(1.4,52,r,1),shape(low(pink(1.4,r),900),t=>exp(-t/.25)),.9),1,1.1);return add(a,shape(crackle(1.7,90,r,1800,6500,.003),t=>hump(t,1.7,.7)),.4,1.4)},
 leavesStir:r=>shape(add(band(white(1.6,r),2600,.7),crackle(1.6,40,r,1800,5200,.003),.4),t=>hump(t,1.6,1.6)*(.6+.4*sin(t*11))),
 purr:r=>shape(low(pink(2.2,r),t=>330+90*sin(TAU*t*.9)),t=>hump(t,2.2,.5)*pow(.5+.5*sin(TAU*25*t),2)*(.65+.35*sin(TAU*.9*t))),
 flutter:r=>{const a=seconds(1.3);for(let i=0;i<26;i++){const at=.02+i*.042+r()*.03;add(a,shape(band(white(.06,r),900+1500*r(),.9),t=>hump(t,.055,1.3)),(1-i/30)*(.5+.5*r()),at)}return add(a,shape(low(pink(1.3,r),600),t=>hump(t,1.1,1.5)),.3)},
 bird0:r=>{const f=2500+500*r();return whistle([[0,.09,f,f*1.35],[.12,.08,f*1.4,f*1.1],[.24,.16,f*1.05,f*1.5,.03],[.44,.1,f*1.3,f*.95]])},
 bird1:r=>{const f=3300+600*r(),n=[];for(let i=0;i<5+r()*4;i++)n.push([i*.085,.055,f*(1+.1*(i%2)),f*.82]);return whistle(n)},
 bird2:r=>{const f=1500+240*r();return whistle([[0,.32,f,f*1.12],[.42,.46,f*.84,f*.8]])},
 bird3:r=>{const f=2050+300*r();return whistle([[0,.18,f,f*1.02,.045],[.23,.1,f*1.33,f*1.3],[.35,.28,f*1.12,f*1.5,.05]])},
 owl:r=>{const f=352+26*r();return whistle([[0,.26,f*.98,f],[.52,.12,f,f],[.7,.5,f*1.02,f*.93]],.1)},
 crow:r=>{const a=seconds(.95),f=390+70*r();for(const at of [0,.42])add(a,throat(.3,u=>f*(1.1-.25*u),u=>1250+200*u,r,{rasp:1.3,growl:.7,rate:71,q:2.4,breath:.35}),1,at);return a},
 gull:r=>{const f=820+90*r(),a=seconds(1.5);for(const [at,n] of [[0,.5],[.55,.26],[.85,.24],[1.13,.24]])add(a,throat(n,u=>f*(.8+.5*hump(u,1,.7)),u=>1700+500*hump(u,1),r,{rasp:.3,breath:.12}),at?.75:1,at);return a},
 frog:r=>{const a=seconds(.55),f=520+120*r();for(let i=0;i<9;i++)add(a,modal(.05,f,[[1,.8,.012],[2.2,.4,.008]]),hump(i+1,11),i*.044);return a},
 insect:r=>{const f=5200+700*r();return draw(1.3,t=>sin(TAU*f*t)*hump(t,1.3,.7)*pow(.5+.5*sin(TAU*52*t),3))},
 iceCreak:r=>{let p=0;const f=190+130*r();return add(shape(draw(1.5,t=>{p+=TAU*(f*(1+1.8*exp(-t*3)))/RATE;return sin(p+1.6*sin(p*.5))}),t=>pluckEnv(t,.02,.35)),crackle(1.5,18,r,900,4200,.006),.35)},
 crystal:r=>chord([88,95,93,100].slice(0,2+floor(r()*3)).map(n=>n-floor(r()*3)*5),.17+.1*r(),1.6,[[1,.5,.7],[2.76,.2,.3],[5.4,.06,.1]],r),
 ember:r=>add(crackle(.8,30,r,500,2600,.007),shape(low(pink(.8,r),700),t=>hump(t,.8,2)),.7),
 windchime:r=>{const s=[86,88,91,93,98],a=seconds(2.4);for(let i=0;i<5;i++)add(a,modal(1.5,hz(s[floor(r()*5)]),chime),.4+.5*r(),r()*.85);return a},
 // Footfalls: gritty(length, low, high, random, grains per second)
 grass:r=>add(gritty(.17,1300,3300,r,70),thud(.12,85,r,.2),.35),
 dirt:r=>add(gritty(.15,700,1900,r,90),thud(.13,96,r,.4),.65),
 cobble:r=>add(add(thud(.12,190,r,.8),modal(.07,940+300*r(),[[1,.3,.011],[1.7,.2,.008]]),.8),gritty(.1,1400,3600,r,50),.35),
 plank:r=>add(add(thud(.2,118+24*r(),r,.6),modal(.22,246+40*r(),[[1,.5,.045],[2.4,.25,.025]]),.7),gritty(.1,900,2100,r,20),.2),
 snow:r=>add(gritty(.24,900,2600,r,210),shape(low(pink(.24,r),520),t=>hump(t,.2)),.5),
 sand:r=>shape(band(white(.22,r),t=>2300-3800*t,.7),t=>hump(t,.2,1.5)),
 ash:r=>add(gritty(.2,600,1700,r,130),thud(.12,80,r,.3),.4),
 wade:r=>add(shape(band(white(.36,r),t=>1700-1900*t,.8),t=>hump(t,.32,1.3)),effects.drip(r),.4,.12),
 paw:r=>add(thud(.1,120,r,.3),gritty(.09,1300,2700,r,40),.4),
 mail:r=>add(modal(.12,3300+900*r(),[[1,.4,.013],[1.42,.35,.016],[1.93,.2,.01]]),shape(high(white(.12,r),5000),t=>hump(t,.07,2)),.35),
 heart:r=>{const a=drum(.55,74,48,.03,.07,.05,r);return add(a,drum(.3,66,44,.03,.06,.03,r),.7,.21)},
 stomp:r=>add(thud(.7,44,r,.8),crackle(.5,40,r,300,1500,.008),.35,.03)
}
export const variants={talk0:4,talk1:5,talk2:5,talk3:4,tap:1,open:1,close:1,page:2,deny:1,equip:2,coin:2,loot0:1,loot1:1,loot2:1,loot3:1,discover:1,bell:1,swing:4,flesh:4,armour:3,stone:3,hurt:3,arrowHit:3,grass:5,dirt:5,cobble:5,plank:5,snow:5,sand:5,ash:5,wade:4,paw:4,bark:4,meow:4,purr:1,leavesStir:4,firework:4,bleat:5,flutter:3,bird0:5,bird1:5,bird2:4,bird3:5,owl:3,crow:4,gull:4,frog:4,insect:3,howl:3,iceCreak:3,ember:3,crystal:4,thunder:2,thunderNear:1,roar:1,keep1:1,keep2:1,keep3:1,keep4:1,keep5:1,keep6:1,keep7:1,growlBig:2,heal:1,potion:1,fallBig:1,warn:1,windchime:2,heart:1,mail:4}

// --- Looping beds ---
export const beds={
 breeze:r=>loop(shape(low(pink(9,r),t=>520+240*sin(TAU*t/4.05)+130*sin(TAU*t/2.7)),t=>.62+.25*sin(TAU*t/8.1)+.13*sin(TAU*t/2.7))),
 gale:r=>{const n=pink(9,r);return loop(add(shape(band(n,t=>430+210*sin(TAU*t/8.1)+90*sin(TAU*t/2.7+1),5),t=>.6+.4*sin(TAU*t/4.05)),low(n,300),.45))},
 leaves:r=>loop(shape(add(band(white(9,r),3400,.6),crackle(9,30,r,2200,6000,.003),.35),t=>.35+.3*sin(TAU*t/4.05)**2+.35*sin(TAU*t/2.7+2)**4)),
 water:r=>{const a=add(band(white(7,r),900,.5),low(pink(7,r),380),1.2);return loop(add(a,crackle(7,60,r,420,1900,.012),.35))},
 falls:r=>loop(add(low(white(7,r),2600),low(pink(7,r),240),1.6)),
 sea:r=>loop(shape(add(low(pink(12.9,r),t=>380+1500*(.5+.5*sin(TAU*t/6))**2),high(white(12.9,r),3600),.06),t=>.25+.75*pow(.5+.5*sin(TAU*t/6-.5),1.6))),
 rain:r=>{const a=add(high(white(7,r),1800),band(white(7,r),900,.6),.5);return loop(add(a,crackle(7,150,r,1500,6500,.0028),.75))},
 hearth:r=>loop(add(low(pink(7,r),t=>260+90*sin(TAU*t/2.03)),crackle(7,15,r,700,3400,.005),.9)),
 night:r=>{
  const a=seconds(9)
  for(const [f,rate,pan,g] of [[4350,3.7,0,.5],[4720,2.96,1.7,.35],[3980,2.22,4,.3]])add(a,draw(9,t=>{
   const u=(t*rate/3+pan)%1;return u<.42?sin(TAU*f*t)*pow(.5+.5*sin(TAU*u/.14-1.57),2)*hump(u,.42,.5):0
  }),g)
  return loop(add(a,high(pink(9,r),2600),.05))
 },
 cave:r=>loop(add(low(pink(9,r),t=>120+40*sin(TAU*t/8.1)),band(pink(9,r),t=>310+60*sin(TAU*t/4.05),7),.35)),
 lava:r=>{const a=low(pink(9,r),130);for(let i=0;i<34;i++){const f=60+80*r();let p=0;add(a,draw(.28,t=>{p+=TAU*f*(1+3*t)/RATE;return sin(p)*hump(t,.28,1.3)}),.12+.2*r(),r()*8.6)}return loop(a)},
 hum:r=>loop(draw(9,t=>{let s=0;for(const [k,f] of [[0,110],[1,165],[2,220.5],[3,277.7],[4,330]])s+=sin(TAU*round(f*8.1)/8.1*t)*(.5+.5*sin(TAU*t*(k%3+1)/8.1+k))/(1+k*.4);return s})),
 crowd:r=>{
  // Unintelligible market murmur from short vowels at several distances.
  const a=seconds(9.9)
  for(let i=0;i<72;i++){const f=(r()<.5?112:196)*(.86+.3*r()),v=[[620,1100],[420,1900],[480,860]][floor(r()*3)],n=.12+.2*r(),q=band(ensemble(n,f,1,0,r),v[0],4);add(q,band(q,v[1],4),.5);add(a,shape(q,t=>hump(t,n)),.12+.5*r()**2,r()*9.5)}
  return loop(add(low(a,1900),low(pink(9.9,r),300),.12))
 }
}
export function render(id){
 const {0:kind,1:name,2:n='0'}=id.split(':'),r=dice([...id].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261))
 for(let i=0;i<8;i++)r()
 if(kind==='note')return finish(instruments[name].make(+n,r),.72,.05)
 if(kind==='drum')return finish(drums[name](r),.8)
 if(kind==='bed')return beds[name](r)
 return finish(effects[name](r),.8)
}
// A decaying stereo room for the convolver.
export function room(rate,length=2.1,decay=.55,tone=.34){
 return [3,8].map(seed=>{
  const r=dice(seed),a=new Float32Array(Math.ceil(length*rate));let y=0
  for(let i=0;i<a.length;i++){
   const t=i/rate,k=tone*exp(-t*1.1)+.05;y+=((r()*2-1)-y)*k
   a[i]=y*exp(-t/decay)*min(1,max(0,t-.011)*90)
  }
  return a
 })
}

// The Words of Dawn. One black wall in each land holds the first part of a word. The second part is in that
// land's hidden vault, and the third is on another wall, far away, for a hero who has come a long way since.
// A hero carries one word and shouts it by holding the attack button. main.js lends the running game as `g`.
//   p.words = {known: [parts of each word, 0..3], on: word carried, or nothing}
import {gate,opensAt} from './opens.js'
import * as T from './three.js'
import {build} from './props.js'
import {land,levels,rare} from './lore.js'
import {heading} from './places.js'
const {sin,cos,PI,min,max,floor,hypot,abs,atan2}=Math
export const wordLevel=gate.word,holdFor=.38
// `at` is the first wall, in its own land. `far` is the wall with the third part, which stands in land (i+4)%8.
export const words=[
 {n:'Push',parts:['Var','Endu','Rahl'],mean:['Back','Further back','Out of my sight'],tint:'#ffc65a',hue:1,at:[54,-72],far:[-56,-70],wait:40,does:n=>'Throws every enemy within '+[8,10,13][n]+' metres away from you for '+[120,180,260][n]+'% damage and leaves them reeling. It breaks a heavy blow before it lands.'},
 {n:'Hush',parts:['Tel','Oma','Sund'],mean:['Wait','The hour waits','Every hour waits'],tint:'#9fd0ff',hue:8,at:[-70,56],far:[-52,-74],wait:75,does:n=>'The world moves at less than half speed for '+[4,6,8][n]+' seconds. You do not.'},
 {n:'Winter',parts:['Isk','Arda','Veln'],mean:['Cold','Cold that stays','Cold with no spring'],tint:'#8ff2ff',hue:4,at:[74,52],far:[-62,-66],wait:60,does:n=>'Freezes every enemy within '+[8,10,13][n]+' metres for '+[2,3,4][n]+' seconds, for '+[80,120,180][n]+'% damage.'},
 {n:'Gather',parts:['Oru','Nim','Astra'],mean:['Come','Come down','Come down, all of you'],tint:'#d79aff',hue:13,at:[-60,68],far:[-74,-50],wait:50,does:n=>'Drags every enemy within '+[12,15,19][n]+' metres into one heap. They take '+[12,16,20][n]+'% more damage for 8 seconds.'},
 {n:'Storm',parts:['Khem','Tarr','Oldun'],mean:['Sky','Sky, listen','Sky, do as I say'],tint:'#7fb8ff',hue:8,at:[-54,72],far:[-74,20],wait:75,does:n=>'Calls the weather down. Lightning strikes '+[6,9,12][n]+' times over eight seconds, for '+[60,70,80][n]+'% damage each.'},
 {n:'Root',parts:['Syl','Bree','Hollin'],mean:['Hold','Hold on','Hold on to me'],tint:'#9dff9a',hue:7,at:[56,68],far:[-72,-54],wait:75,does:n=>'Thorn and bark close over you: a shield worth '+[14,20,28][n]+'% of your health, and '+[2,3,4][n]+'% healed every second for 10 seconds.'},
 {n:'Fire',parts:['Dras','Kai','Morrow'],mean:['Burn','Burn bright','Burn until morning'],tint:'#ff7a3a',hue:9,at:[52,-74],far:[-34,-74],wait:55,does:n=>'A breath of fire '+[10,12,15][n]+' metres long for '+[150,220,300][n]+'% damage. What it touches burns for six seconds more.'},
 {n:'Morning',parts:['Aur','Elen','Dawn'],mean:['Light','Light comes back','Light always comes back'],tint:'#fff0b0',hue:6,at:[74,50],far:[60,-68],wait:90,does:n=>'Heals '+[20,28,40][n]+'% of your health, gives '+[15,20,30][n]+'% haste for 8 seconds and brings every skill back '+[2,4,6][n]+' seconds sooner.'}]
export const farLand=w=>(w+4)%8
// The last parts open one after another on the long road from 36 to 60.
export const farLevel=[36,40,46,53,48,51,55,58]
const whole=(v,a,b)=>min(b,max(a,floor(Number(v)||0)))
export const known=(p,w)=>whole(p.words?.known?.[w],0,3)
export const allParts=p=>words.reduce((n,_,w)=>n+known(p,w),0)
export const carried=p=>{const w=p.words?.on;return Number.isInteger(w)&&known(p,w)?w:null}
export const spoken=(p,w,n=known(p,w))=>words[w].parts.slice(0,n).join(' ')
export function mendWords(h){
 if(h.words==null)return
 const q=h.words&&typeof h.words==='object'&&!Array.isArray(h.words)?h.words:{};h.words={known:words.map((_,w)=>whole(Array.isArray(q.known)?q.known[w]:0,0,3))}
 if(Number.isInteger(q.on)&&h.words.known[q.on])h.words.on=q.on
}
export function learnWord(p,w,part){
 if(known(p,w)!==part-1)return false
 const q=p.words??={known:words.map(()=>0)};q.known=words.map((_,k)=>known(p,k)+(k===w?1:0));if(part===1&&carried(p)==null)q.on=w
 return true
}
// What a wall has to say to this hero: 'read' when its part can be learned now.
export function wallState(p,w,far){
 const n=known(p,w)
 if(!far)return n?'done':p.level<max(opensAt(p,'word'),levels[w])?'young':'read'
 return n>2?'done':n<2?'blank':p.level<farLevel[w]?'young':'read'
}
// Where the next part of a word is, in words, and whether the hero could fetch it now.
export function nextPart(p,w){
 const n=known(p,w),s=words[w]
 if(n===3)return null
 if(n===0)return {open:p.level>=max(opensAt(p,'word'),levels[w]),i:w,at:s.at,t:'On a black wall in the far '+heading(...s.at)+' of '+land[w]+(p.level<max(opensAt(p,'word'),levels[w])?', from level '+max(opensAt(p,'word'),levels[w]):'')+'.'}
 if(n===1)return {open:p.level>=levels[w],vault:true,i:w,t:'In the hidden Vault of '+land[w]+', which opens once '+rare[w]+' is beaten.'}
 const i=farLand(w);return {open:p.level>=farLevel[w],i,at:s.far,t:'On a black wall in the far '+heading(...s.far)+' of '+land[i]+(p.level<farLevel[w]?', from level '+farLevel[w]:'')+'. Something is sitting in front of it.'}
}
// --- The shout ---
// g: fight, foes(), p, shove(e,metres), time(), slowTime(seconds,share), storm(seconds), breakHeavy(e), strike(e)
export function utter(g,w,n){
 const {p,fight}=g,k=n-1,close=r=>g.foes().filter(e=>hypot(e.x-p.x,e.z-p.z)<=r),big=e=>e.boss||e.grand,hit=(e,m)=>{g.strike(e,w);fight.deal(e,m,{proc:true})}
 if(w===0)for(const e of close([8,10,13][k])){g.breakHeavy(e);if(!big(e))g.shove(e,[5,7,10][k]);fight.stun(e,[1,1.5,2][k]);hit(e,[1.2,1.8,2.6][k])}
 if(w===1)g.slowTime([4,6,8][k],.58)
 if(w===2)for(const e of close([8,10,13][k])){fight.stun(e,[2,3,4][k]);fight.slow(e,.4,[5,6,8][k]);hit(e,[.8,1.2,1.8][k])}
 if(w===3){const a=p.angle||0,c={x:p.x+sin(a)*4,z:p.z+cos(a)*4};for(const e of close([12,15,19][k])){const d=hypot(e.x-c.x,e.z-c.z);if(!big(e)&&d>1.4)g.shove(e,-(d-1.2),c);fight.mark(e,[.12,.16,.2][k],8);hit(e,.6)}}
 if(w===4)g.storm(8,[6,9,12][k],[.6,.7,.8][k])
 if(w===5){fight.guardWith([.14,.2,.28][k]);fight.hots.push({v:[.02,.03,.04][k],end:g.time()+10})}
 if(w===6){const a=p.angle||0;for(const e of close([10,12,15][k])){const q=atan2(e.x-p.x,e.z-p.z)-a;if(abs(atan2(sin(q),cos(q)))>.62&&hypot(e.x-p.x,e.z-p.z)>2.5)continue;hit(e,[1.5,2.2,3][k]);if(!e.wait)fight.addDot(e,'word',[.2,.25,.3][k],6)}}
 if(w===7){fight.heal([.2,.28,.4][k]);fight.addBuff('word','haste',[.15,.2,.3][k],8);for(let c=1;c<9;c++)if(c!==4)p.cooldown?.(c,[2,4,6][k])}
 return words[w].wait
}
// --- The wall ---
const grey='#454b5a',dark='#333844',pale='#5b6273',moss='#3f5237'
// Strokes for the letters, made from the sound of each part, so a word looks the same every time it is seen.
function runes(c,text,x,y,s){
 for(let i=0;i<text.length;i++){
  const k=text.toLowerCase().charCodeAt(i)-96,X=x+i*s*1.05,dot=(u,v)=>{c.moveTo(X+u*s+s*.05,y+v*s);c.lineTo(X+u*s-s*.05,y+v*s+s*.1)}
  c.beginPath();c.moveTo(X,y);c.lineTo(X+(k%3-1)*s*.08,y+s)
  for(const b of [1,2,4,8])if(k&b){const v=[.05,.3,.55,.8][Math.log2(b)];c.moveTo(X,y+v*s);c.lineTo(X+s*.52,y+v*s+(k%2?.2:-.06)*s)}
  if(k&16)dot(.7,.5);c.stroke()
 }
}
const W=1024,H=640,sheets=new Map(),clock={value:0}
function sheet(w,part){
 const key=w+'-'+part;if(sheets.has(key))return sheets.get(key)
 const pair=[0,1].map(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c}),ctx=pair.map(c=>c.getContext('2d'));if(!ctx[0])return null
 const say=words.flatMap(o=>o.mean).join('').replace(/[^a-z]/gi,'');ctx.forEach((c,k)=>{c.fillStyle='#000';c.fillRect(0,0,W,H);c.strokeStyle='#fff';c.lineCap='round'
  // Small writing above and below, and the word itself across the middle.
  if(!k)for(const r of [0,1,5,6]){c.lineWidth=4.5;runes(c,say.slice((w*31+part*17+r*23)%90,(w*31+part*17+r*23)%90+22),44,32+r*86,40)}
  else{const t=words[w].parts[part-1],s=min(184,840/t.length/1.05);c.lineWidth=17;c.shadowColor='#fff';c.shadowBlur=6;runes(c,t,(W-t.length*s*1.05)/2+12,H/2-s/2,s)}})
 const out=pair.map(c=>{const t=new T.CanvasTexture(c);t.anisotropy=4;return t});sheets.set(key,out);return out
}
// Letters that answer to `heat`: 0 barely there, 1 glowing at somebody's approach, 2 and more on fire.
function letters(w,part,heat){
 const s=sheet(w,part);if(!s)return null
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{small:{value:s[0]},big:{value:s[1]},air:clock,heat,tint:{value:new T.Color(words[w].tint)}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D small,big;uniform float air,heat;uniform vec3 tint;varying vec2 u;
   float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
   float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){float a=texture2D(small,u).r,b=texture2D(big,u).r,f=n(u*vec2(14.,9.)-vec2(0.,air*1.8)),lick=0.;
    for(int i=1;i<6;i++){float k=float(i);lick+=texture2D(big,u+vec2((f-.5)*.02*k,-.016*k)).r*(1.-k/6.);}
    float low=min(1.,heat),fire=max(0.,heat-1.);
    vec3 c=tint*(a*(.1+.25*low*(.5+.5*sin(air*1.4+u.x*9.)))+b*(.22+.9*low+.35*min(1.,fire))+lick*min(1.6,fire)*(.1+.45*f*f))+mix(tint,vec3(1.),.5)*b*min(1.,fire)*.35*f;
    gl_FragColor=vec4(c,1.);}`})
 m.userData={shared:true};return m
}
export function wallModel(w,part,heat={value:0}){
 const rows=[['nut',moss,-2.9,.1,.5,2.2,.6,1.4],['nut',dark,2.7,.15,.6,2,.7,1.5],['box',dark,0,.1,.7,5.6,.5,2.4]]
 for(let k=-3;k<4;k++){const a=k*.2,x=sin(a)*6.4,z=6.4-cos(a)*6.4,h=[3.1,3.7,4.3,4.5,4.2,3.9,2.7][k+3];rows.push(['box',k%2?grey:dark,x,h/2-.5,z-.1,1.36,h+1,.7,-.05,-a,0],['nut',pale,x,h-.1,z-.1,1.34,.5+.2*abs(k%2),.8,0,k,0])}
 for(const s of [-1,1])rows.push(['box',grey,s*4.3,1.2,1.9,.7,3.4,.7,0,s*.3,s*.06],['gem',pale,s*4.33,3.1,1.9,.6,1.1,.6])
 const g=build(rows),m=typeof document==='undefined'?null:letters(w,part,heat)
 if(m){const c=new T.CylinderGeometry(6,6,2.7,24,1,true,PI-.62,1.24);c.scale(-1,1,1);const o=new T.Mesh(c,m);o.position.set(0,1.75,6.4);o.userData.shadow=true;o.name='letters';g.add(o)}
 return g
}
let round=null
const soft=()=>{if(round)return round;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');if(!x)return null;const f=x.createRadialGradient(16,16,0,16,16,16);f.addColorStop(0,'#fff');f.addColorStop(.35,'#ffffff90');f.addColorStop(1,'#ffffff00');x.fillStyle=f;x.fillRect(0,0,32,32);round=new T.CanvasTexture(c);round.userData={shared:true};return round}
// Light pulled out of the stone and into whoever is reading it.
class Stream{
 constructor(scene,from,to,tint){
  const n=this.n=130,g=new T.BufferGeometry();this.scene=scene;this.from=from;this.to=to;this.at=new Float32Array(n*3);this.seed=Array.from({length:n},()=>[Math.random(),(Math.random()-.5)*4.6,Math.random()*2.4+.6,Math.random()*PI*2,.5+Math.random()*.9])
  g.setAttribute('position',new T.BufferAttribute(this.at,3));this.mesh=new T.Points(g,new T.PointsMaterial({color:tint,map:soft(),size:.24,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));this.mesh.frustumCulled=false;this.mesh.userData.shadow=true;scene.add(this.mesh);this.tick(0)
 }
 tick(age){
  const {from:f,to}=this,t=to(),c=cos(f.a),s=sin(f.a)
  this.seed.forEach(({0:o,1:x,2:y,3:a,4:v},i)=>{const q=(age*v*.55+o)%1,w=q*q*(3-2*q),r=sin(q*PI)*1.1,wx=f.x+x*c,wz=f.z-x*s
   this.at[i*3]=wx+(t.x-wx)*w+cos(a+q*7)*r*.5;this.at[i*3+1]=f.y+y+(t.y+1.1-f.y-y)*w+sin(a+q*5)*r*.6;this.at[i*3+2]=wz+(t.z-wz)*w+sin(a+q*7)*r*.5})
  this.mesh.geometry.attributes.position.needsUpdate=true;this.mesh.material.opacity=min(1,age*2)*max(0,min(1,(4.4-age)*1.4))
 }
 end(){this.scene.remove(this.mesh);this.mesh.geometry.dispose();this.mesh.material.dispose()}
}
export class Words{
 constructor(g){this.g=g;this.heats={};this.ready=0;this.slowEnd=0;this.hold=null;this.moment=null;this.bolts=null;this.told=new Set();this.solid=new Set()}
 reset(){this.ready=0;this.slowEnd=0;this.bolts=null;this.hold=null;this.finish()}
 heat(w,far){return this.heats[w+(far?'f':'')]??={value:0}}
 populate(i){for(let w=0;w<8;w++){if(w===i)this.wall(w,false);if(farLand(w)===i)this.wall(w,true)}}
 wall(w,far){
  const {g}=this,i=far?farLand(w):w,own=far?words[w].far:words[w].at,at=g.pos(i,...own),a=atan2(-own[0],-own[1]),id=w+(far?'f':'')
  if(!this.solid.has(id)){this.solid.add(id);for(const s of [-1.9,0,1.9])g.block(at.x+cos(a)*s-sin(a)*.2,at.z-sin(a)*s-cos(a)*.2,1)}
  g.unit({...at,i,poi:'word',word:w,far:70,part:far?3:1,name:'Black wall',prompt:'Read the wall',turned:a,build:()=>wallModel(w,far?3:1,this.heat(w,far)),use:()=>this.read(w,far)})
 }
 read(w,far){
  const {g}=this,{p}=g,s=wallState(p,w,far),e=g.entities().find(e=>e.word===w&&e.part===(far?3:1)),o=words[w]
  if(s==='done')return this.offer(w,far)
  if(s==='young')return g.remark('','The letters slide away when you look straight at them. Come back at level '+(far?farLevel[w]:max(opensAt(p,'word'),levels[w]))+'.',4600)
  if(s==='blank')return g.remark('',known(p,w)?'You know how this word begins, and this is how it ends. The middle is missing. '+nextPart(p,w).t:'This is the end of a word you have never heard. It begins on a black wall in '+land[w]+'.',6200)
  if(far&&this.freed!==w){
   if(g.entities().some(e=>e.listener&&!e.dead&&!e.wait))return g.notify('Deal with the one who is listening first.')
   const a=atan2(-o.far[0],-o.far[1]),q=g.valid({x:e.x+sin(a)*6,z:e.z+cos(a)*6});g.rouse({...q,i:farLand(w),echo:true,rival:true,listener:true,shade:1,name:'The One Who Listens',cls:(w*2+1)%9,race:(w+5)%9,factor:5,force:1.15});g.quake(.7);g.sound('wolf')
   return g.announce('It heard you first','Somebody has been sitting here, waiting to be told the last of it.',3400)
  }
  this.learn(w,far?3:1,e)
 }
 // Something has sat in front of the last part for a long time. Once it is down, the wall can be read.
 slain(e){if(!e.listener)return;this.freed=words.findIndex((_,w)=>farLand(w)===e.i);const w=this.freed,at=this.g.entities().find(o=>o.word===w&&o.part===3);if(at)this.g.later(()=>this.g.notify('The wall is yours to read.',2600),900)}
 offer(w){
  const {g}=this,{p}=g,on=carried(p)===w
  g.speak(p,{name:spoken(p,w),lines:[words[w].does(known(p,w)-1)],choices:on?[['You carry it already',()=>{}]]:[['Carry this word',()=>this.carry(w)],['Leave it',()=>{}]]})
 }
 carry(w){const {p}=this.g;if(!known(p,w))return;p.words.on=w;this.g.save();this.g.sound('open');this.g.notify('You carry '+spoken(p,w)+'. Hold the attack button to shout it.',3200)}
 // The moment itself: music falls away, the letters burn, the ground moves, and the light comes to you.
 learn(w,part,e){
  const {g}=this,{p}=g;if(!learnWord(p,w,part))return false
  if(part!==2)this.freed=null
  g.save();const o=words[w],first=allParts(p)===1
  const tell=()=>{g.shine(o.tint,o.hue);g.sting('level');this.cry(o.parts[part-1]);g.announce(part===1?'A Word of Dawn: '+o.n:'“'+o.mean[part-1]+'”',spoken(p,w)+'. '+o.does(part-1)+(first?' Hold the attack button to shout it.':part===1&&carried(p)!==w?' Carry it from your journal.':''),7000);g.save()}
  if(!e||g.calm()){tell();return true}
  g.silence(4.6);g.behold(e);e.mute=true;this.moment={w,e,start:g.time(),heat:this.heat(w,part===3),shaken:0,tell,stream:new Stream(g.scene(),{x:e.x,y:g.ground(e.x,e.z),z:e.z,a:e.turned||0},()=>({x:p.x,y:g.ground(p.x,p.z),z:p.z}),o.tint)}
  return true
 }
 finish(){const m=this.moment;if(!m)return;this.moment=null;m.stream.end();m.heat.value=1;m.e.mute=false;this.g.behold(null);return m}
 // The word across the middle of the screen, for a breath.
 cry(text){this.g.banner(text,words[this.moment?.w??carried(this.g.p)??0].tint)}
 // --- Holding the button ---
 left(){return max(0,this.ready-this.g.time())}
 begin(){this.hold={at:performance.now(),done:false}}
 // True when the finger was down long enough to be a shout, so the press is not an attack as well.
 release(){const h=this.hold;this.hold=null;return !!h?.done}
 // The finger is up. A click may still follow, and it asks release() what it was.
 lift(lost){const h=this.hold;if(!h)return;if(lost||!h.done)this.hold=null}
 shout(){
  const {g}=this,{p}=g,w=carried(p);if(w==null||!g.can())return false
  if(this.left()>0){g.notify(words[w].parts[0]+' comes back in '+Math.ceil(this.left())+' seconds.',1400);return false}
  const n=known(p,w),o=words[w];g.face?.();this.cry(spoken(p,w));g.gesture();g.quake(.35+.2*n);g.roar(w,n);g.glow(o.tint,5+3*n)
  this.ready=g.time()+utter({p:{get x(){return p.x},get z(){return p.z},get angle(){return p.angle},cooldown:g.sooner},fight:g.fight,foes:g.foes,time:g.time,shove:g.shove,breakHeavy:g.breakHeavy,strike:g.strike,slowTime:(s,k)=>{this.slowEnd=g.time()+s;this.slowBy=k;g.still(true)},storm:(s,k,m)=>{this.bolts={left:k,every:s/k,next:g.time()+.35,m};g.brew()}},w,n)
  g.told();return true
 }
 tick(dt){
  const {g}=this,{p}=g,now=g.time();clock.value=now%1000
  const h=this.hold;if(h&&!h.done&&performance.now()-h.at>holdFor*1000&&carried(p)!=null){h.done=true;this.shout()}
  if(this.slowEnd){
   if(now>=this.slowEnd){this.slowEnd=0;g.still(false)}
   else for(const e of g.foes()){for(const k of ['next','resolve','bigAt','roarAt'])if(e[k]>now-1&&e[k]<1e8)e[k]+=dt*this.slowBy;g.fight.slow(e,e.boss||e.grand?1:.5,.3)}
  }
  const b=this.bolts;if(b&&now>=b.next){b.next+=b.every;b.left--;const list=g.foes().filter(e=>hypot(e.x-p.x,e.z-p.z)<17);if(list.length){const e=list[floor(Math.random()*list.length)];g.bolt(e);g.fight.deal(e,b.m,{proc:true})}if(b.left<1)this.bolts=null}
  const m=this.moment;if(m){
   const age=now-m.start;m.heat.value=1+min(2.2,age*.9);m.stream.tick(age)
   if(age>m.shaken){m.shaken+=.55;g.quake(.25+.12*age)}
   if(age>4.3){this.finish();m.tell()}
  }
 }
 // Once a second: the letters wake as somebody comes near, and the wind carries a sound.
 watch(){
  const {g}=this,{p}=g
  for(const e of g.near())if(e.word!=null){
   const d=hypot(e.x-p.x,e.z-p.z),far=e.part===3,s=wallState(p,e.word,far),heat=this.heat(e.word,far);if(!this.moment)heat.value=s==='read'?min(1,max(0,(40-d)/26)):s==='done'?.3:0
   if(s==='read'&&d<46&&!this.told.has(e.word+e.part)&&g.quiet()){this.told.add(e.word+e.part);g.remark('','Somebody is saying one word, over and over, somewhere to the '+heading(e.x-p.x,e.z-p.z)+'.',5200)}
  }
 }
 card(){
  const {p}=this.g;if(p.level<opensAt(p,'word')||p.trial)return ''
  const n=allParts(p),w=carried(p),next=words.map((_,w)=>({w,q:nextPart(p,w)})).filter(o=>o.q?.open&&(known(p,o.w)||p.zones?.includes(o.q.i)))[0]
  return '<div class="tile trail" style="--tone:'+(w==null?'#9fb4cc':words[w].tint)+'"><b>Words of Dawn · '+n+' of 24 parts</b><p>'+(w==null?'Old words with power in them are carved on black walls, one in each land.':'You carry '+spoken(p,w)+'. Hold the attack button to shout it. '+words[w].does(known(p,w)-1))+'</p>'+(next?'<small>Next: '+next.q.t+'</small>':'')+'<div class="row">'+this.g.button('word-list','All the words')+(next?this.g.button('word-find'+next.w,'Show me'):'')+'</div></div>'
 }
 list(){
  const {g}=this,{p}=g,on=carried(p)
  g.dialog('Words of Dawn','<p>Hold the attack button to shout the word you carry. You can carry one at a time.</p><div class="wordList">'+words.map((o,w)=>{const n=known(p,w),q=nextPart(p,w);return '<div class="tile" style="--tone:'+o.tint+'"><b>'+(n?o.n+' · '+spoken(p,w):'A word from '+land[w])+'</b>'+(n?'<p>'+o.does(n-1)+'</p>':'')+(q?'<small>'+(n?'Part '+(n+1)+' of 3. ':'')+q.t+'</small>':'<small>You know all of it.</small>')+'<div class="row">'+(n?on===w?'<small>You carry this one</small>':g.button('word-on'+w,'Carry it','btn'):'')+(q?.open?g.button('word-find'+w,'Show me'):'')+'</div></div>'}).join('')+'</div><div class="row">'+g.button('close','Done','btn')+'</div>')
 }
 next(w){return !!nextPart(this.g.p,w)?.open}
 act(a){
  const {g}=this,{p}=g,w=+a.at(-1)
  if(a==='list')return this.list()
  if(a.startsWith('on')){this.carry(w);return this.list()}
  if(a.startsWith('find')){const q=nextPart(p,w);if(!q?.open)return;const at=q.vault?g.vault(q.i):g.pos(q.i,...q.at);if(at)g.pin({...at,n:q.vault?'Hidden Vault':'Black wall',say:q.t});g.close()}
 }
}

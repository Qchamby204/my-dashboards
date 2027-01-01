// Playback: buses, positional voices, the music player and the volume mix.
// Sounds come from synth.js and music from score.js. Nothing is downloaded.
import {render,room,variants,instruments,drums,RATE} from './synth.js'
import {Reading,voiceFor,stings} from './score.js'
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),KEY='er.mix'
const defaults={music:.7,ambience:.8,effects:.9}
// Loudness trims, relative to a standard effect.
const trim={talk0:.34,talk1:.32,talk2:.28,talk3:.26,tap:.22,open:.3,close:.26,page:.42,deny:.3,equip:.6,coin:.34,loot0:.3,loot1:.32,loot2:.36,loot3:.42,gather:.36,pick:.34,snip:.26,plop:.34,timber:.5,skillup:.42,mastery:.6,discover:.42,bell:.5,potion:.4,heal:.3,
 swing:.3,swingHeavy:.42,stab:.3,bow:.46,arrowHit:.5,flesh:.55,armour:.5,stone:.55,crit:.62,guard:.62,hurt:.6,shield:.44,fall:.5,fallBig:.9,
 fire:.5,frost:.4,holy:.36,shadow:.46,nature:.42,storm:.56,arcane:.34,burst:.6,warn:.5,
 call0:.5,call1:.55,call2:.36,call3:.6,call4:.5,pain0:.36,pain1:.42,pain2:.3,pain3:.5,pain4:.42,howl:.3,growlBig:.75,roar:.85,keep1:.7,keep2:.8,keep3:.62,keep4:.85,keep5:.75,keep6:.85,keep7:.85,
 thunder:.9,thunderNear:1,grass:.17,dirt:.2,cobble:.2,plank:.26,snow:.22,sand:.16,ash:.2,wade:.26,paw:.12,stomp:.5,mail:.07,heart:.6,
 flutter:.3,bark:.3,meow:.22,purr:.5,leavesStir:.16,firework:.6,kilnLight:.55,chainWheel:.45,lensTurn:.4,thornCut:.5,quench:.42,dawnFlare:.42,steam:.3,sandPour:.32,starfall:.3,lightBeam:.24,bleat:.26,bird0:.09,bird1:.075,bird2:.08,bird3:.085,owl:.13,crow:.16,gull:.12,frog:.14,insect:.05,crystal:.14,iceCreak:.24,ember:.2,windchime:.1,cattle:.26,anvil:.2,chop:.3,broom:.1,wagon:.3,star:.4}
const beds={breeze:.42,gale:.34,leaves:.26,water:.34,falls:.42,sea:.4,rain:.42,hearth:.4,night:.2,cave:.42,lava:.5,hum:.16,crowd:.34}
const castSound=['swingHeavy','holy','bow','stab','fire','shadow','holy','nature','storm']

export class Soundstage{
 constructor(){
  this.ctx=null;this.muted=false;this.mix={...defaults};this.store=new Map();this.waiting=new Set();this.voices=0;this.recent=new Map()
  this.ear={x:0,z:0,yaw:0};this.channels=new Map();this.decks=[];this.battle=0;this.fight=0;this.fury=0;this.takes=new Map();this.rest=0;this.wanted=null;this.space=.05;this.queue=[]
  try{const m=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in defaults)if(Number.isFinite(m[k]))this.mix[k]=clamp(m[k])}catch{}
 }
 get live(){return !!this.ctx&&!this.muted}
 get time(){return this.ctx?.currentTime??0}
 // Browsers allow sound only after a tap. Safe to call on every tap.
 unlock(){
  if(this.muted)return
  try{
   if(!this.ctx){
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Context)return
    // Respect the phone's silent switch and leave other apps' audio alone.
    try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
    this.build(new Context({latencyHint:'interactive'}))
   }
   if(this.ctx.state!=='running')this.ctx.resume()?.catch?.(()=>{})
  }catch{}
 }
 build(ctx){
  this.ctx=ctx
  const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g}
  const guard=ctx.createDynamicsCompressor();guard.threshold.value=-11;guard.knee.value=9;guard.ratio.value=9;guard.attack.value=.004;guard.release.value=.18
  this.master=gain(1.45,guard);guard.connect(ctx.destination);this.out=guard
  this.tone=ctx.createBiquadFilter();this.tone.type='lowpass';this.tone.frequency.value=16000;this.tone.connect(this.master)
  this.duck=gain(1,this.tone)
  this.bus={music:gain(0,this.duck),ambience:gain(0,this.master),effects:gain(0,this.master)}
  const echo=ctx.createConvolver(),rate=ctx.sampleRate,pair=room(rate),ir=ctx.createBuffer(2,pair[0].length,rate)
  pair.forEach((a,i)=>ir.getChannelData(i).set(a));echo.normalize=true;echo.buffer=ir
  const back=gain(.9,this.master);echo.connect(back)
  this.send={music:gain(.3,echo),effects:gain(.05,echo),ambience:gain(.05,echo)}
  for(const k in this.send)this.bus[k].connect(this.send[k])
  this.applyMix()
  this.need(['tap','open','close','page','hurt','flesh','swing','loot1','gather','potion'].flatMap(n=>this.ids(n)))
 }
 applyMix(){
  if(!this.ctx)return
  const level={music:.95,ambience:.8,effects:1}
  for(const k in this.bus)this.bus[k].gain.setTargetAtTime(this.mix[k]**1.6*level[k],this.time,.06)
 }
 setMix(name,value){
  this.mix[name]=clamp(value);this.applyMix()
  try{localStorage.setItem(KEY,JSON.stringify(this.mix))}catch{}
 }
 setMuted(on){
  this.muted=on
  if(on){this.ctx?.suspend?.();return}
  this.unlock()
 }
 // The page went to the background, or came back.
 pause(on){
  if(!this.ctx||this.muted)return
  if(on)this.ctx.suspend();else this.ctx.resume()?.catch?.(()=>{})
 }

 // --- Samples ---
 ids(name){return Array.from({length:variants[name]||2},(_,i)=>'fx:'+name+':'+i)}
 need(list){
  const fresh=list.filter(id=>!this.store.has(id)&&!this.waiting.has(id))
  if(!fresh.length||!this.ctx)return
  fresh.forEach(id=>this.waiting.add(id))
  if(this.worker===undefined)try{
   this.worker=new Worker(new URL('./synth-worker.js',import.meta.url),{type:'module'})
   this.worker.onmessage=({data})=>this.keep(data.id,data.samples)
   // Older browsers cannot run a module worker. Render in short turns instead.
   this.worker.onerror=()=>{this.worker=null;this.queue.push(...this.waiting)}
  }catch{this.worker=null}
  if(this.worker)this.worker.postMessage(fresh);else this.queue.push(...fresh)
 }
 keep(id,samples){
  this.waiting.delete(id)
  if(!this.ctx||this.store.has(id))return
  const b=this.ctx.createBuffer(1,samples.length,RATE);b.getChannelData(0).set(samples);this.store.set(id,b)
 }
 sample(id){
  const b=this.store.get(id)
  if(!b)this.need([id])
  return b
 }

 // --- Effects ---
 // x and z place a sound in the world. Leave them out for the interface.
 play(name,{x,z,gain=1,pitch=1,delay=0,bus='effects',reach=9,priority=false}={}){
  if(!this.live||this.ctx.state!=='running')return
  const now=this.time,key=name+(x==null?'':'@'),count=variants[name]||2
  if(!delay&&now-(this.recent.get(key)??-1)<.04)return
  if(this.voices>26&&!priority)return
  let level=(trim[name]??.4)*gain,pan=0,far=0
  if(x!=null){
   const dx=x-this.ear.x,dz=z-this.ear.z;far=Math.hypot(dx,dz);level/=1+(far/reach)**2
   if(level<.004)return
   pan=clamp((dx*Math.cos(this.ear.yaw)+dz*Math.sin(this.ear.yaw))/Math.max(4,far),-1,1)*.82
  }
  const buffer=this.sample('fx:'+name+':'+Math.floor(Math.random()*count))
  if(!buffer)return
  this.recent.set(key,now)
  this.voice(buffer,{at:now+delay,level,pan,rate:pitch*(.96+Math.random()*.08),bus,muffle:far>14?Math.max(700,15000/(1+(far-14)*.22)):0})
 }
 voice(buffer,{at,level,pan=0,rate=1,bus='effects',muffle=0,hold=0,release=0}){
  const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=buffer;s.playbackRate.value=rate
  g.gain.setValueAtTime(level,at)
  if(hold){g.gain.setValueAtTime(level,at+hold);g.gain.setTargetAtTime(0,at+hold,release*.34)}
  let end=s.connect(g)
  if(muffle){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=muffle;end=end.connect(f)}
  if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;end=end.connect(p)}
  end.connect(typeof bus==='string'?this.bus[bus]:bus);s.start(at);if(hold)s.stop(at+hold+release*2.4)
  // Music plays into its own node. Only effects count toward the limit in play().
  const n=typeof bus==='string'?1:0;this.voices+=n;s.onended=()=>{this.voices-=n;end.disconnect()}
 }

 // --- Beds. Set a level each frame and the channel follows it. ---
 bed(name,level,pan=0,id=name){
  if(!this.live)return
  let ch=this.channels.get(id)
  if(!ch){
   if(level<.01)return
   const buffer=this.sample('bed:'+name)
   if(!buffer)return
   const c=this.ctx,g=c.createGain();g.gain.value=0;g.connect(this.bus.ambience)
   ch={g,pan:null,sources:[],level:0}
   // Two offset readings of one loop make a wide bed. A source in the world uses one.
   for(const side of id===name?[-.75,.75]:[0]){
    const s=c.createBufferSource(),p=c.createStereoPanner?.();s.buffer=buffer;s.loop=true;s.playbackRate.value=side<0?.965:1.02
    if(p){p.pan.value=side;s.connect(p).connect(g);if(!side)ch.pan=p}else s.connect(g)
    s.start(0,side<0?buffer.duration*.47:0);ch.sources.push(s)
   }
   this.channels.set(id,ch)
  }
  ch.seen=this.time
  if(Math.abs(level-ch.level)>.004||level===0&&ch.level){ch.level=level;ch.g.gain.setTargetAtTime(level*(beds[name]??.3)*(ch.sources.length>1?.75:1),this.time,.7)}
  if(ch.pan)ch.pan.pan.setTargetAtTime(clamp(pan,-.9,.9),this.time,.12)
 }
 sweep(){
  for(const [id,ch] of this.channels){
   if(this.time-ch.seen>.5&&ch.level){ch.level=0;ch.g.gain.setTargetAtTime(0,this.time,.7);ch.quiet=this.time}
   if(ch.level<.004){ch.quiet??=this.time;if(this.time-ch.quiet>5){ch.sources.forEach(s=>s.stop());ch.g.disconnect();this.channels.delete(id)}}
   else ch.quiet=null
  }
 }

 // --- Music ---
 // Ask for a piece. A change of piece crossfades. Repeating the ask is free.
 music(name,{night=false,transpose=0,fade=2.4,rest=true}={}){
  const key=name&&name+transpose
  if(this.wanted===key){this.night=night;return}
  this.wanted=key;this.night=night;this.spec={name,transpose,rest};this.rest=0
  for(const d of this.decks)if(!d.ending)this.retire(d,fade)
  if(name)this.cueNext=this.time+(this.decks.length?fade*.4:.1)
 }
 retire(d,fade){d.ending=this.time+fade*1.6;d.g.gain.cancelScheduledValues(this.time);d.g.gain.setTargetAtTime(0,this.time,fade*.36)}
 startDeck(){
  const {name,transpose}=this.spec,take=this.takes.get(name)??0,reading=new Reading(name,{night:this.night,transpose,take}),g=this.ctx.createGain()
  this.takes.set(name,take+1);g.gain.value=reading.gain;g.connect(this.bus.music)
  const ids=new Set()
  // Read it a few times, because decorations differ from one reading to the next.
  for(let n=take?4:1;n--;)for(let i=0;i<reading.bars;i++)for(const e of reading.bar(i,1))ids.add(this.noteOf(e).id)
  // Let go of notes that no deck will use again.
  for(const id of this.store.keys())if(id.startsWith('note:')&&!ids.has(id)&&!this.decks.some(d=>d.ids.has(id))&&!this.kept?.has(id)&&!this.solo?.store.has(id))this.store.delete(id)
  this.need([...ids])
  const deck={reading,g,ids,index:0,events:[],next:null,bar:0}
  this.decks.push(deck);return deck
 }
 noteOf(e){return instruments[e.inst]?voiceFor(e.inst,e.note,instruments[e.inst].step):{id:'drum:'+e.inst,rate:1}}
 sound(e,at,level,seconds,out){
  const v=this.noteOf(e),buffer=this.sample(v.id)
  if(!buffer)return
  const inst=instruments[e.inst],late=this.time-at
  if(late>.12)return
  this.voice(buffer,{at:Math.max(at,this.time),level:level*.6,rate:v.rate,bus:out,pan:e.role==='arp'?.28:e.role==='lead'?-.1:e.role==='battle'?-.24:0,hold:inst?Math.min(seconds,buffer.duration/v.rate*.9):0,release:inst?.release??0})
 }
 runMusic(){
  const now=this.time
  if(this.spec?.name&&!this.decks.some(d=>!d.ending)&&now>=(this.cueNext??0))this.startDeck()
  for(let n=this.decks.length-1;n>=0;n--){
   const d=this.decks[n]
   if(d.ending&&now>d.ending){d.g.disconnect();this.decks.splice(n,1);continue}
   if(d.ending&&!d.events.length)continue
   // Wait until the opening notes exist, then start on time.
   if(d.next===null){
    const first=d.reading.bar(0,0).map(e=>this.noteOf(e).id)
    if(!first.every(id=>this.store.has(id)))continue
    d.next=now+.15
   }
   if(!d.events.length||now+.4>d.next){
    if(d.index>=d.reading.bars){
     if(!d.ending&&now>d.next){
      if(this.spec.rest){this.retire(d,1);d.ending=now+5;this.cueNext=now+14+Math.random()*22}
      else d.index=0
     }
     if(d.index)continue
    }
    if(now>d.next+.3)d.next=now+.05
    const beat=60/d.reading.bpm
    for(const e of d.reading.bar(d.index,1))d.events.push({...e,when:d.next+e.at*beat+(e.role==='pad'?0:Math.random()*.012),span:e.beats*beat})
    d.events.sort((a,b)=>a.when-b.when);d.index++;d.next+=d.reading.seconds
   }
   while(d.events.length&&d.events[0].when<now+.22){
    const e=d.events.shift(),amount=e.fight?this.battle:e.fury?this.fury:1
    if(amount>.06&&!d.ending)this.sound(e,e.when,e.level*amount,e.span,d.g)
   }
  }
 }
 // --- A musician in the world. Call each frame while they play. ---
 // band adds the drums and the second player, for a festival.
 perform(name,inst,x,z,night,band=false){
  if(!this.live||this.ctx.state!=='running')return
  const now=this.time,dx=x-this.ear.x,dz=z-this.ear.z,far=Math.hypot(dx,dz)
  let s=this.solo
  // Two tunes take turns.
  const list=[].concat(name);name=list[(this.set??=0)%list.length]
  if(!s||s.key!==name+inst+band){
   s?.g.disconnect();const g=this.ctx.createGain(),pan=this.ctx.createStereoPanner?.();g.gain.value=0
   if(pan){g.connect(pan);pan.connect(this.bus.music)}else g.connect(this.bus.music)
   s=this.solo={key:name+inst+band,g,pan,inst,band,reading:new Reading(name,{night:night&&!band}),index:0,next:now+2.2,events:[],store:new Set()}
   // Pick the tune up where it stopped.
   if(this.encore?.key===s.key)s.index=this.encore.index
   for(let i=0;i<s.reading.bars;i++)for(const e of this.part(s,i))s.store.add(this.noteOf(e).id)
   this.need([...s.store])
  }
  s.seen=now;s.near=clamp(1.25-far/20);s.g.gain.setTargetAtTime(2.3*s.near**1.3,now,.2)
  s.pan?.pan.setTargetAtTime(clamp((dx*Math.cos(this.ear.yaw)+dz*Math.sin(this.ear.yaw))/Math.max(4,far),-1,1)*.6,now,.1)
 }
 // The tune, the bass and every other note of the figure fit under one hand.
 part(s,i){
  const crowd=s.band?s.reading.bar(i,0).filter(e=>e.role==='drum').map(e=>({...e,level:e.level*.8})):[]
  return crowd.concat(s.reading.bar(i,0).filter(e=>['lead','bass','arp'].includes(e.role)&&instruments[e.inst]).map(e=>({...e,inst:s.inst,level:e.level*(e.role==='lead'?1.5:e.role==='bass'?.85:.6),role:'solo'})))
 }
 // Starts within 18 metres and lasts until 23, so a stroll nearby does not swap the music back and forth.
 get performing(){return this.stage=!!this.solo&&this.solo.near>(this.stage?.1:.35)&&this.time-this.solo.seen<.6}
 runSolo(){
  const s=this.solo,now=this.time
  if(!s)return
  if(this.menu||this.hold)s.seen=now
  if(now-s.seen>.6){this.encore={key:s.key,index:Math.max(0,s.index-1)};s.g.gain.setTargetAtTime(0,now,.3);if(now-s.seen>2.4){s.g.disconnect();this.solo=null}return}
  // The last notes ring out before the other tune is chosen.
  if(s.over&&now>s.over+2){s.over=0;this.set++;this.encore=null}
  if(now+.4>s.next){
   if(now>s.next+.3)s.next=now+.1
   const beat=60/s.reading.bpm
   for(const e of this.part(s,s.index))s.events.push({...e,when:s.next+e.at*beat+Math.random()*.018,span:e.beats*beat})
   s.events.sort((a,b)=>a.when-b.when);s.next+=s.reading.seconds
   // Applause, then a breath before the tune comes round again.
   if(++s.index>=s.reading.bars){s.index=0;s.next+=7;s.over=s.next-6.2}
  }
  while(s.events.length&&s.events[0].when<now+.22){const e=s.events.shift();this.sound(e,e.when,e.level,e.span,s.g)}
 }
 // The music falls away for a few seconds and comes back slowly.
 silence(seconds){
  if(!this.live)return
  const at=this.time;this.duck.gain.cancelScheduledValues(at);this.duck.gain.setTargetAtTime(0,at,.22);this.duck.gain.setTargetAtTime(1,at+seconds,1.1)
 }
 sting(name){
  const notes=stings[name]
  if(!this.live||!notes)return
  const at=this.time+.05
  this.duck.gain.cancelScheduledValues(at);this.duck.gain.setTargetAtTime(.3,at,.06);this.duck.gain.setTargetAtTime(1,at+2.6,.7)
  for(const [inst,note,start,seconds,level] of notes)this.sound({inst,note,role:'sting'},at+start,level*1.25,seconds,this.bus.effects)
 }
 // Fanfares play without warning, so their notes stay ready.
 prepareStings(){
  this.kept=new Set(Object.values(stings).flat().map(([inst,note])=>this.noteOf({inst,note}).id));this.need([...this.kept])
 }
 // Call once per frame, including while a menu is open.
 update(dt,{menu=false,hold=false,fighting=0,fury=0,space=.05}={}){
  if(!this.live||this.ctx.state!=='running')return
  if(this.queue.length&&!this.worker){const id=this.queue.shift();if(!this.store.has(id))this.keep(id,render(id))}
  if(!this.kept&&this.time>1.5)this.prepareStings()
  // Drums rise quickly and leave slowly, so a run of small fights feels joined.
  this.fight=fighting?Math.max(fighting,this.fight-dt*.2):Math.max(0,this.fight-dt*.16)
  this.battle+=(clamp(this.fight)-this.battle)*Math.min(1,dt*(this.fight>this.battle?2.6:.5))
  this.fury+=(fury-this.fury)*Math.min(1,dt*2)
  if(this.menu!==menu){this.menu=menu;this.tone.frequency.setTargetAtTime(menu?1500:16000,this.time,.14)}
  if(this.space!==space){this.space=space;this.send.effects.gain.setTargetAtTime(space,this.time,.3);this.send.ambience.gain.setTargetAtTime(space*.6,this.time,.3)}
  this.hold=hold;this.runMusic();this.runSolo();this.sweep()
 }
}
export const audio=new Soundstage()
export const play=(name,options)=>audio.play(name,options)
export {castSound}

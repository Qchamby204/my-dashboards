// The Proving: nine trials, one for each class. Everybody is lent the same gear, so what is left is how you play.
// Each trial asks for the one thing its class is supposed to be good at. main.js lends the running game as `g`.
//   p.proving = {tries, wins, best}   best: the fastest win in seconds
import * as T from './three.js'
import {beasts,kinds,seconds,secondKinds} from './lore.js'
import {build} from './props.js'
const {PI,sin,cos,min,max,floor,hypot,atan2,abs}=Math
export const provingLevel=60,provenId='weapon-4-0-proven'
const callings=['Warrior','Paladin','Hunter','Rogue','Mage','Warlock','Priest','Druid','Shaman']
export const glowOf=['#ff4a2a','#ffc22e','#6dff8a','#8aff3c','#5ab4ff','#c04aff','#fff0a8','#3cffb4','#39d8ff']
// n: its name. rule: what is asked. lose: what ends it. court: which of the ten courts it is held in. waves: how many come.
export const trials=[
 {n:'Hold the Gate',court:8,hue:'#ff8a5a',region:4,waves:5,rule:'They don’t want you. They want the gate behind you. Hit them or stand in their way, and they will turn and fight.',lose:'Four of them may not get through.',by:'“A wall doesn’t have to win. It has to be there.”',fail:'The gate is broken. Get in front of them early, and turn two at once.'},
 {n:'The Lamplighter',court:7,hue:'#ffe08a',region:7,waves:5,rule:'An old man crosses the court with a lamp, and everything here wants it out. Stand close to him and your light covers him.',lose:'He must live.',by:'“Anybody can kill something. Who did you bring home?”',fail:'The lamp has gone out. Stay within a few steps of him, and let them come to you.'},
 {n:'Untouched',court:2,hue:'#9fe8ff',region:2,waves:5,rule:'You have all the health in the world and it doesn’t matter. What counts is being hit at all.',lose:'Twelve blows and it is over.',by:'“If it is close enough to bite, you have already made the mistake.”',fail:'Ten blows. Keep moving between shots, and roll before they arrive.'},
 {n:'Nobody Was Here',court:1,hue:'#b58aff',region:3,waves:3,rule:'Sentries walk the court with lanterns. Strike one from outside the light and it falls at once.',lose:'Three of them may not see you.',by:'“The best ones never find out there was a fight.”',fail:'Three of them saw you. Watch which way a lantern turns, then walk in behind it.'},
 {n:'Inside the Lines',court:3,hue:'#8a9dff',region:3,waves:4,rule:'Spells only bite while you stand in the lit circle, and the circle moves. Be there before it is.',lose:'Only falling ends this one.',by:'“Power is easy. Standing in the right place is the whole of magic.”',fail:'Go to the next circle while it is still pale, and cast when it fills.'},
 {n:'The Bargain',court:6,hue:'#ff6a3c',region:6,waves:5,rule:'Your life runs out by itself. Every kill buys some of it back.',lose:'There is no other way to stay alive.',by:'“It always wants paying. Make sure it isn’t you who pays.”',fail:'The bargain came due. Start on the weakest, and have the next one nearly dead before this one falls.'},
 {n:'Three Beds',court:4,hue:'#fff0b0',region:4,waves:4,rule:'Three people are bleeding. Stand beside one and you hold their wound closed, if you have enough life left yourself.',lose:'Nobody may die.',by:'“You can’t be everywhere. You have to choose, and then choose again.”',fail:'You lost one of them. Never let a bed fall under half before you go to it.'},
 {n:'Four Saplings',court:5,hue:'#8dffb0',region:5,waves:99,rule:'Four saplings grow while you stand near them. What comes out of the wood eats them.',lose:'They must all be grown before the light goes.',by:'“Nobody ever won a forest. They waited for it, and they kept the goats off.”',fail:'The light has gone. Pull the beasts to one tree and fight them while it grows.'},
 {n:'Call It Down',court:0,hue:'#7ae0ff',region:1,waves:4,rule:'Nothing you do hurts them until lightning has struck them. The lightning is looking for you.',lose:'Only falling ends this one.',by:'“You don’t throw the storm. You stand where you want it, and then you leave.”',fail:'Wait among them until the ring appears, then roll out of it.'}
]
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},whole=(v,a,b)=>Number.isFinite(v)?min(b,max(a,floor(v))):a
export const provingOf=p=>p.proving=obj(p.proving)
export const proven=p=>(p.proving?.wins||0)>0
export function mendProving(h){if(h.proving==null)return;const q=obj(h.proving);h.proving={tries:whole(q.tries,0,1e5),wins:whole(q.wins,0,1e5),best:whole(q.best,0,3600)}}
export const clockText=s=>floor(s/60)+':'+String(floor(s%60)).padStart(2,'0')
// The gear everybody is lent: nine plain pieces of the same strength, with nothing clever about them.
export const lentLevel=132
export const evenGear=p=>({...p,gear:Object.fromEntries(['head','shoulders','chest','hands','waist','legs','feet','back','weapon'].map(slot=>[slot,{slot,tier:0,rarity:2,level:60,ilvl:lentLevel,name:'Lent'}]))})
// What a win gives. The first one also gives the new form of the legendary weapon.
export function provingWon(p,seconds){
 const q=provingOf(p),first=!q.wins,best=!q.best||seconds<q.best
 q.wins=(q.wins||0)+1;if(best)q.best=max(1,floor(seconds));const gold=first?3000:500;p.gold+=gold
 return {first,best,gold}
}
export const provenItem=(p,name)=>({slot:'weapon',tier:0,rarity:4,level:60,ilvl:190,look:'proven',note:'A new look for any weapon you carry',name:name+', Proven'})
export function provingCard(p,btn){
 const c=trials[p.cls],q=p.proving||{},open=p.level>=provingLevel
 return '<div class="tile arenaCard provingCard"><span class="eyebrow">'+(open?'The '+callings[p.cls]+'’s trial · Alone':'Opens at level '+provingLevel)+'</span><b>The Proving · '+c.n+'</b><p>'+c.by+'</p><p>'+c.rule+' '+c.lose+'</p><p>'+(q.wins?'You have done this '+(q.wins>1?q.wins+' times.':'once.')+' Your best time is '+clockText(q.best||0)+'.':'Everybody is lent the same gear. Win, and your legendary weapon takes a form nobody else can wear.')+'</p>'+(open?btn('proving',q.wins?'Do it again':'Begin','btn'):'')+'</div>'
}

// --- Things that stand in a court --------------------------------------------------------------
const bed=()=>build([['box','#6b4a30',0,.3,0,1,.16,2],['box','#e9e2d2',0,.42,0,.9,.14,1.9],['box','#a8383a',0,.52,.25,.94,.1,1.3],['box','#f6f1e4',0,.54,-.72,.6,.16,.36],['ball','#d9a07c',0,.68,-.66,.26,.26,.26],['ball','#4a3020',0,.75,-.74,.27,.2,.25],['box','#d9a07c',.3,.6,0,.12,.1,.6],...[-.42,.42].flatMap(x=>[-.9,.9].map(z=>['box','#4d2f22',x,.15,z,.1,.3,.1])),['tube','#48505f',.75,.7,-.8,.06,1.4,.06],['ball','#ffd98a',.75,1.5,-.8,.2,.24,.2]])
const sapling=()=>build([['tube','#7c5a3a',0,.7,0,.1,1.4,.1],['cone','#6b4a30',0,.1,0,.3,.24,.3],...[0,1,2,3,4,5,6].map(k=>['ball',['#6fbf5a','#8ad86e','#58a84c'][k%3],sin(k*2.4)*.34,1.35+k%3*.2,cos(k*2.4)*.34,.5,.42,.5]),['ball','#9ce87e',0,1.95,0,.46,.44,.46],...[0,1,2].map(k=>['ball','#ffe9a0',sin(k*2.1)*.42,1.6+k*.12,cos(k*2.1)*.42,.1,.1,.1])])
const gate=()=>build([...[-1,1].flatMap(s=>[['box','#8d8792',s*2.7,2,0,1.1,4,1.2],['box','#b7b1bc',s*2.7,4.1,0,1.4,.4,1.5],['box','#c8452f',s*2.05,1.6,-.1,.1,3,.2]]),['box','#8d8792',0,4.1,0,5.6,.8,1],...[-1,1].flatMap(s=>[['box','#5a3d28',s*2.5,1.7,1.5,.2,3.4,2.2],['ball','#ffb14a',s*2.7,4.6,0,.5,.6,.5]])])
const lampman=()=>build([['tube','#48505f',0,-.1,0,.05,.5,.05],['ball','#ffdf8a',0,.25,0,.34,.4,.34],['cone','#c99340',0,.52,0,.4,.2,.4]])
// A wedge of light on the floor in front of a sentry.
const wedge=(hue,r,half)=>{const n=14,p=[0,0,0],c=[1,1,1],ix=[];for(let k=0;k<=n;k++){const a=-half+2*half*k/n;p.push(sin(a)*r,0,cos(a)*r);c.push(.12,.12,.12);if(k)ix.push(0,k,k+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:hue,vertexColors:true,transparent:true,opacity:.75,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.userData.shadow=true;return m}
const beam=()=>{const m=new T.Mesh(new T.CylinderGeometry(.16,.5,26,7,1,true),new T.MeshBasicMaterial({color:0xcff4ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.position.y=13;m.userData.shadow=true;return m}

// --- The trials themselves -----------------------------------------------------------------------
export const reach=4.6,sight={r:7.5,half:.56,time:.55},drain=.034,price=.15,bolt={every:3.4,wait:1.5,r:3.3},daylight=270
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),arc=(n,r,turn=0,wide=2.2)=>Array.from({length:n},(_,k)=>{const a=PI+turn+(n>1?(k/(n-1)-.5)*wide:0);return {x:sin(a)*r,z:cos(a)*r}})
export const seesHero=(e,facing,p)=>{const d=gap(e,p);return d<1.1||d<sight.r&&abs(atan2(sin(atan2(p.x-e.x,p.z-e.z)-facing),cos(atan2(p.x-e.x,p.z-e.z)-facing)))<sight.half}
export function provingRun(g,cls=g.p.cls){
 const {p,run}=g,c=trials[cls],put=[];run.total=c.waves;run.wave=0
 let began=g.time(),over=false,now=began
 const add=(m,x=0,z=0,y=0)=>{m.position.set(x,y,z);g.add(m);put.push(m);return m}
 const mark=(hue,r,a=.4,solid=true,x=0,z=0,y=.07)=>add(g.ring(hue,r,a,solid),x,z,y)
 const foe=(o,k,more={})=>{const i=c.region,two=k%3===2,e=g.unit({x:o.x,z:o.z,i,enemy:true,level:60,kind:two?secondKinds[i]:kinds[i],name:two?seconds[i]:beasts[i],factor:.62,force:.36,...more});e.grip=1;return e}
 const foes=()=>g.foes().filter(e=>e.enemy&&!e.wait&&!e.dead&&e.hp>0)
 const lose=why=>{if(over||g.dead())return;over=true;g.lose(why||c.fail)}
 // Goes for something other than the hero until it is hit or the hero stands in its way.
 const toward=(e,dt,goal,stop,blow,near=2.6,pace=3)=>{
  if(!e.turned&&(e.hp<e.max||gap(e,p)<near)){e.turned=true;e.active=true}
  if(e.turned||e.afraid>now)return undefined
  const at=goal(e);if(!at)return undefined
  if(g.chase(e,at,pace*(e.slow?.end>now?1-e.slow.v:1),dt,stop))return true
  if(e.m)e.m.rotation.y=atan2(at.x-e.x,at.z-e.z)
  if(now>=e.next){e.next=now+1.8;blow(e,at)}
  return false
 }
 const make=[
  function(){ // Warrior
   let through=0;add(gate(),0,13.6);mark(0xff5a3c,2.6,.16,true,0,12)
   return {spawn:w=>arc(4+w,11.5,w*.5-.9,2.3+w*.15).map((o,k)=>{const e=foe(o,k,{factor:.72+.05*w,force:.44});e.script=(e,dt)=>toward(e,dt,()=>({x:(k-1)*.4,z:12.1}),.8,e=>{through++;g.sound('hurt');g.shake();g.slip(e);if(through>=4)lose();else g.say('','Something gets through the gate behind you. '+(4-through)+' more and it falls.',3200)},2.4,3.5+.12*w)}),
    line:()=>through+' of 4 have got through'}
  },
  function(){ // Paladin
   const old=g.guest({x:0,z:2,name:'Old Wick',race:0,trade:'keeper',stroll:()=>!!old.walking});let hp=1,dir=1,hit=0;const halo=mark(0xffe08a,reach,.2),lamp=add(lampman(),0,0);
   return {spawn:w=>arc(4+(w>1?1:0)+(w>2?1:0)+(w>3?1:0),12,w*1.4,3.8).map((o,k)=>{const e=foe(o,k,{factor:.84+.05*w,force:.46});e.script=(e,dt)=>toward(e,dt,()=>old,2.1,(e,at)=>g.attack(e,at,0,()=>{if(over)return;const safe=gap(p,old)<reach;hp=max(0,hp-(safe?.02:.075));hit=now;g.float(old,'−'+(safe?2:8),safe?'#ffe9a0':'#ff8b79');if(hp<=0)lose()}),2.2,3.4)}),
    tick(dt){const safe=gap(p,old)<reach,blocked=foes().some(e=>gap(e,old)<2.6);if(!blocked&&!over){old.z+=dir*dt*.9;if(abs(old.z)>9.5)dir=-dir}old.walking=!blocked;if(old.m){const a=dir>0?0:PI,q=atan2(sin(a-old.m.rotation.y),cos(a-old.m.rotation.y));old.m.rotation.y+=q*min(1,dt*4)}
     if(safe&&now-hit>2&&hp<1)hp=min(1,hp+dt*.03);halo.position.x=old.x;halo.position.z=old.z;halo.material.opacity=safe?.34:.12;lamp.position.set(old.x+.55,1.35+sin(now*3)*.04,old.z+.1)},
    warning:()=>hp<.4?'The lamp is going out':'',line:()=>'Old Wick '+Math.ceil(hp*100)+'%',goal:()=>old}
  },
  function(){ // Hunter
   let hits=0,was=0,again=0
   return {spawn:w=>arc(3+(w>0?1:0)+(w>3?1:0),12.5,w*1.7,2.6).map((o,k)=>{const e=foe(o,k,{factor:.62,force:.2});e.active=true}),
    tick(){if(p.hp<was-1&&now>again){again=now+.9;hits++;g.shake();g.float(p,hits+' of 12','#ff8b79');if(hits>=12)lose()}p.hp=g.max();was=p.hp},line:()=>'Hit '+hits+' of 12 times'}
  },
  function(){ // Rogue
   let seen=0
   return {spawn:w=>{const n=5+w;for(let k=0;k<n;k++){const a=k*2*PI/n+w*.6,r=k%2?9:4.6,turn=k%2?1:-1,o={x:sin(a)*r,z:-1.5+cos(a)*r};if(gap(o,p)<6.5){o.x*=-.9;o.z=-abs(o.z)-3}
     const e=g.unit({x:o.x,z:o.z,i:c.region,enemy:true,bg:true,level:60,cls:[0,3,1,2,0][k%5],race:[0,2,4,1,3][k%5],name:'Sentry',factor:1.1,force:.55});e.grip=1;e.soak=60;let face=a+PI,eye=0,rest=0;const cone=add(wedge(0xffc46a,sight.r,sight.half),o.x,o.z,.09);e.cone=cone
     const from={...o},walk=k%2?2.6:0
     e.script=(e,dt)=>{
      if(e.spotted)return undefined
      face+=dt*turn*(rest>now?0:.62+w*.1);if(now>rest+2.6)rest=now+1.1
      if(walk){const s=now*.32+k;e.x=from.x+sin(s)*walk;e.z=from.z+cos(s)*walk*.5}
      if(e.m)e.m.rotation.y=face;cone.position.set(e.x,.09,e.z);cone.rotation.y=face
      const sees=seesHero(e,face,p)&&!g.hidden();eye=sees?eye+dt:max(0,eye-dt*1.5);cone.material.color.setHex(eye>0?0xff5a3c:0xffc46a)
      if(eye>sight.time){e.spotted=true;e.soak=1;e.active=true;cone.visible=false;seen++;g.sound('hurt');g.shake();g.float(e,'!','#ff5a3c');if(seen>=3)lose();else g.say('A sentry','“Who’s there? WHO’S THERE?”',2600)}
      return !!walk
     }}},
    tick(){for(const e of g.foes())if(e.cone&&(e.wait||e.dead||e.hp<=0))e.cone.visible=false},line:()=>'Seen '+seen+' of 3 times'}
  },
  function(){ // Mage
   const at=[[0,2],[-7,-3],[7,-3],[-4.5,7],[4.5,7],[0,-8]],lit=mark(0x8ab4ff,2.7,.5),edge=mark(0xdfeaff,2.7,.9,false,0,0,.09),pale=mark(0x8ab4ff,2.7,0,false);let k=0,next=3,turn=now+11,inside=false
   const place=(m,n)=>{m.position.x=at[n][0];m.position.z=at[n][1]};place(lit,k);place(edge,k);place(pale,next)
   return {spawn:w=>arc(4+(w>1?1:0),12,w*1.9,3).map((o,j)=>{const e=foe(o,j,{factor:1+.1*w,force:.42});e.active=true;e.soak=.08}),
    tick(){if(now>turn){turn=now+9.5;k=next;do next=floor(g.random()*at.length);while(next===k);place(lit,k);place(edge,k);place(pale,next);g.sound('discover')}
     inside=hypot(p.x-at[k][0],p.z-at[k][1])<2.75;const left=turn-now;pale.material.opacity=left<3.6?.5+.4*sin(now*8):0;lit.material.opacity=inside?.6:.32;edge.material.opacity=left<2?.4+.5*abs(sin(now*7)):.9;for(const e of foes())e.soak=inside?1.15:.08},
    warning:()=>turn-now<2.2?'The circle is moving':inside?'':'Your spells have no bite out here',line:()=>inside?'In the circle':'Get into the circle',goal:()=>{const {0:x,1:z}=at[turn-now<2?next:k];return {x,z}}}
  },
  function(){ // Warlock
   let was=new Set()
   return {spawn:w=>{for(const [k,o] of arc(5,11,w*1.3,4).entries()){const e=foe(o,k,{factor:k===0?.45:.5+.13*k+.05*w,force:.24});e.active=true}},
    tick(dt){const live=new Set(foes());for(const e of was)if(!live.has(e)){const n=g.max()*price;p.hp=min(g.max(),p.hp+n);g.float(p,'+'+Math.round(n),'#c9a2ff')}was=live
     if(over||g.dead())return;const n=g.max()*drain*dt*(live.size?1:.15);if(p.hp-n<=1){p.hp=1;g.damage({x:p.x,z:p.z,name:'The bargain',level:60},1e7)}else p.hp-=n},
    warning:()=>p.hp<g.max()*.35?'Kill something':'',line:()=>'The bargain is running'}
  },
  function(){ // Priest
   const beds=[[-7,1],[7,1],[0,-7.5]].map(([x,z],k)=>({x,z,n:['Anders','Mother Hale','The boy'][k],hp:.85-.1*k,o:add(bed(),x,z),halo:mark(0xfff0a8,3.1,.16,true,x,z),bar:add(build([['box','#ffe9a0',0,0,0,1.6,.14,.08]]),x,z,2.5),told:false}));for(const b of beds)b.o.rotation.y=atan2(-b.x,-b.z)+PI
   return {spawn:w=>{for(const [k,o] of arc(3+(w>2?1:0),12,w*2.1,3).entries()){const e=foe(o,k,{factor:.58+.05*w,force:.3});e.active=true}},
    tick(dt){if(over)return;for(const b of beds){const by=gap(b,p)<3.2,can=p.hp>g.max()*.3;b.hp=min(1,b.hp-dt*.0115+(by&&can?dt*.115:0));b.halo.material.opacity=by?.5:b.hp<.45?.2+.25*abs(sin(now*5)):.14;b.bar.scale.x=max(.01,b.hp);b.bar.rotation.y=g.yaw();if(b.hp<.35&&!b.told){b.told=true;g.say(b.n,['“I can’t feel my hands.”','“Is somebody there, dear?”','“I’m not crying.”'][beds.indexOf(b)],3200)}else if(b.hp>.6)b.told=false;if(b.hp<=0)return lose()}},
    warning:()=>{const b=beds.reduce((a,b)=>b.hp<a.hp?b:a);return b.hp<.4?b.n+' is slipping away':''},line:()=>beds.map(b=>Math.ceil(b.hp*100)+'%').join(' · '),goal:()=>beds.reduce((a,b)=>b.hp<a.hp?b:a)}
  },
  function(){ // Druid
   const trees=[[-7,-5],[7,-5],[-6.5,6],[6.5,6]].map(([x,z])=>({x,z,grown:0,o:add(sapling(),x,z),halo:mark(0x8dffb0,3.3,.16,true,x,z)}));let next=0,sent=0;const live=()=>trees.filter(o=>o.grown<1)
   return {spawn(){next=now+2},
    tick(dt){if(over)return
     if(now>next&&foes().length<6){next=now+7.5;const n=sent++<2?2:3;for(const [k,o] of arc(n,13,g.random()*6.28,1).entries()){const e=foe(o,k+sent,{factor:.46,force:.28});e.script=(e,dt)=>toward(e,dt,e=>live().sort((a,b)=>gap(a,e)-gap(b,e))[0],1.9,(e,at)=>g.attack(e,at,0,()=>{if(at.grown<1){at.grown=max(0,at.grown-.04);g.float(at,'crunch','#ff9a7a')}}),2.4,3.2)}g.update()}
     for(const o of trees){const by=gap(o,p)<3.4;if(o.grown<1&&by){o.grown=min(1,o.grown+dt/16);if(o.grown>=1){g.sound('chest');g.burst(o);g.say('',live().length?'One is tall enough to look after itself.':'The last of them opens its leaves.',2600)}}const s=.3+.3*o.grown+(o.grown>=1?.9:0),q=o.o.scale.x+(s*1.5-o.o.scale.x)*min(1,dt*3);o.o.scale.setScalar(q);o.halo.material.opacity=o.grown>=1?.05:by?.45:.16}
     if(!live().length){over=true;g.win();return}if(now-began>daylight)lose()},
    warning:()=>daylight-(now-began)<45?'The light is going':'',line:()=>trees.map(o=>floor(o.grown*100)+'%').join(' · ')+' · '+clockText(max(0,daylight-(now-began))),goal:()=>live()[0]}
  },
  function(){ // Shaman
   let at=now+4,down=null;const spot=mark(0x7ae0ff,bolt.r,0),edge=mark(0xdff8ff,bolt.r,0,false,0,0,.09),flash=add(beam())
   flash.position.y=13
   return {spawn:w=>arc(4+(w>1?1:0),11.5,w*1.6,3).map((o,j)=>{const e=foe(o,j,{factor:1+.1*w,force:.42});e.active=true;e.soak=.03;e.halo=mark(0x9fb4cc,1,.5,false,o.x,o.z,.1)}),
    tick(dt){
     if(!down&&now>at){down={x:p.x,z:p.z,at:now+bolt.wait};for(const m of [spot,edge]){m.position.x=p.x;m.position.z=p.z}g.sound('discover')}
     if(down){const q=1-(down.at-now)/bolt.wait;spot.material.opacity=.15+.4*q;edge.material.opacity=.9
      if(now>=down.at){flash.position.x=down.x;flash.position.z=down.z;flash.material.opacity=1;g.sound('starfall');g.shake();let n=0
       for(const e of foes())if(gap(e,down)<bolt.r+.4){if(e.soak<1){e.soak=1;n++;g.float(e,'Struck','#bff0ff')}g.hurt(e,e.max*.16)}
       if(gap(p,down)<bolt.r)g.damage({x:down.x,z:down.z,name:'The lightning',level:60},g.max()*.2,true)
       if(n>1)g.say('',n+' of them in one stroke.',1800);down=null;at=now+bolt.every-bolt.wait;spot.material.opacity=edge.material.opacity=0}}
     flash.material.opacity=max(0,flash.material.opacity-dt*4)
     for(const e of g.foes())if(e.halo){const on=!e.wait&&!e.dead&&e.hp>0&&e.soak<1;e.halo.visible=on;e.halo.position.x=e.x;e.halo.position.z=e.z}},
    warning:()=>down?gap(p,down)<bolt.r?'Lightning · Lead them in, then get out':'Lightning':'',line:()=>{const n=foes().filter(e=>e.soak<1).length,all=foes().length;return n+' of '+all+' struck'}}
  }
 ][cls]()
 return {position:()=>undefined,focus:()=>null,warning:()=>over?'':make.warning?.()||'',finish:()=>'',seconds:()=>g.time()-began,
  checkpoint(){g.save()},
  spawn(){now=g.time();make.spawn(run.wave);run.between=0;g.update();if(run.wave===0){began=now;g.announce(c.n,c.lose,3200);g.later(()=>g.say('',c.rule,7000),2200)}else if(c.waves<9)g.announce(c.n,run.wave+1===c.waves?'The last of them':'Wave '+(run.wave+1)+' of '+c.waves,2000)},
  tick(t,dt){now=t;if(run.done||over)return;make.tick?.(dt)},
  objective:()=>[c.n,run.between?'Catch your breath':make.line()+(c.waves<9?' · Wave '+min(run.wave+1,c.waves)+' of '+c.waves:''),make.goal?.()||null]}
}

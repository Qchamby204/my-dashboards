// Eight doors that talk. One stands in the wild of each land, and each wants something silly before it will open.
// Behind every one is a small room under the open sky with one good thing in it. The rules and the words are here,
// with the shape of a door at the end; strange.js puts them in the world.
//   p.doors = {open: [land], met: [land], took: [land], fell: time played at the last defeat, fed: meals given to
//              the hungry one, held: gold left with the one in Goldsteppe}
import {gate,opensAt} from './opens.js'
import * as T from './three.js'
import {build} from './props.js'
import {land} from './lore.js'
import {heading} from './places.js'
const {min,max,floor,hypot,atan2,sin,cos,PI}=Math
export const doorLevel=gate.door
export const meals=6,hushFor=20,sorry=1440
// at = metres from the middle of town. want = the line in the journal. ask, no and yes are said by the door.
export const doors=[
 {n:'Old Fuss',at:[51,-10],want:'Wear gear of three different qualities at the same time.',
  hail:['“Halt. Turn around once. Oh, no. You match.”','“Everything you have on is the same sort of nice. I have looked at sensible people for four hundred years, and I am so tired.”'],
  ask:'“Come back in a mess. Something shabby, something decent and something splendid, all at once. Then we will talk.”',no:'“Still tidy. I can see it from here.”',
  yes:['“Oh, that is horrible. Those boots, with THAT? Come in, come in, before somebody helps you.”'],
  room:'A coat stand, nine odd gloves, and one very good thing that goes with nothing you own.',gift:'gear'},
 {n:'Sister Creak',at:[-12,-45],want:'Lose a fight, then come back while it still hurts.',
  hail:['“You smell of winning.”','“I don’t let winners in. They tell you about it.”'],
  ask:'“Lose a fight. A real one, flat on your back. Then come here while it still hurts.”',no:'“No bruises. No leaves in your hair. Somebody has been careful.”',
  yes:['“There it is. Grass on your back. Somebody has sat on you.”','“Come in and lie down, you poor thing.”'],
  room:'A made bed, a cold cloth for your head, and a pot of something the exact colour of a bruise.',gift:'dye',dye:40},
 {n:'Gullet',at:[-31,-52],want:'Bring it six cooked meals.',
  hail:['“Is that food? It is not food. It is a person. I have made this mistake before.”'],
  ask:'“Six hot meals. I have no stomach, so I won’t be full, but I like to be asked.”',no:'“You came to a hungry door with empty hands.”',
  yes:['“That was lovely. I have been a door since the ice came, and nobody ever said: have you eaten?”'],
  room:'A larder. Somebody has labelled every shelf “NOT FOR THE DOOR”.',gift:'stock'},
 {n:'Hush',at:[-51,45],want:'Stand in front of it for '+hushFor+' seconds without moving or doing anything.',
  hail:['“Sh.”','“They all talk. The stars, the wind, you. Your boots are the worst.”'],
  ask:'“Stand there. Don’t walk. Don’t fight. Don’t touch anything. I would like to hear nothing for a little while.”',no:'“I can still hear you thinking.”',
  yes:['“Thank you. That was the nicest thing I have ever not heard.”'],
  room:'There is no echo in here. A small jar on the shelf is labelled “breath, held”.',gift:'dye',dye:41},
 {n:'Honest Abna',at:[-15,71],want:'Hand over every coin you have.',
  hail:['“A customer! Come closer. Closer. I can’t come to you, I’m a door.”'],
  ask:'“The price to go in is all of it. Every coin you have. I am very honest. Everybody says so, on the way in.”',no:'“That is all you have? Come back when it would hurt.”',
  yes:['“All of it? Really?”','“Nobody ever has. Your purse is on the table inside, you lovely fool, and there is something extra in it.”'],
  room:'A table, a chair, and your own purse, sitting up straight and much fatter.',gift:'gold'},
 {n:'Wallow',at:[-25,-50],want:'Bring a pet or a companion with you.',
  hail:['“Go away. Stay. No, go.”','“Everybody comes alone. ‘I walk alone,’ they say. That is very hard to listen to when you are a door in a wood.”'],
  ask:'“Bring a friend. I don’t mind if it has two legs or four.”',no:'“Nobody? Not even a cat? Oh, you poor thing. You are worse off than me.”',
  yes:['“Who is THIS? Who is this? Yes. Yes, you are.”','“Oh, come in, both of you.”'],
  room:'Two cushions, two bowls and two hooks by the door. It has been ready for a long time.',gift:'gear'},
 {n:'Blush',at:[65,19],want:'Come back between ten at night and four in the morning.',
  hail:['“Don’t look at me!”','“The light here is awful. Everything glows. I have a crack right across my nose.”'],
  ask:'“Come when it’s properly dark. After ten. And don’t say ‘oh’.”',no:'“It is broad daylight. I can see you seeing me.”',
  yes:['“You didn’t say ‘oh’.”','“You can come in. Mind the step. It’s shy as well.”'],
  room:'Every mirror in here faces the wall. On the shelf stands a pot of rouge, hardly used.',gift:'dye',dye:42},
 {n:'The Radiant',at:[52,30],want:'Be honest with it, three times.',
  hail:['“You may admire me.”','“Poets come. Kings come. They say I am a sunrise with hinges. I have not had an honest word in nine hundred years.”'],
  ask:'“Well? Say something about me.”',no:'“Yes, yes. They all say that. Begin again.”',
  yes:['“HA! A door! With MOSS in its EARS!”','“Oh, I feel ten tons lighter. In you go.”'],
  room:'The walls are covered in poems about the door. Somebody has gone through them all with a red pencil.',gift:'gear'}]
// What the vain one hears. In each round the honest answer comes in a different place.
export const flattery=[
 {q:'“Well? Say something about me.”',say:['You outshine the sun.','You are a door.'],true:1,hear:'“I beg your pardon?”'},
 {q:'“I… go on. Say something else.”',say:['There is moss in your ears.','Your hinges are like music.'],true:0,hear:'“There is WHAT in my ears?”'},
 {q:'“Nobody has ever spoken to me like this. One more.”',say:['Your poets were too kind.','Your poets did not say enough.'],true:0,hear:''}]
const list=v=>(Array.isArray(v)?v:[]).filter((k,j,a)=>Number.isInteger(k)&&k>=0&&k<8&&a.indexOf(k)===j)
export function doorsOf(p){
 if(!p.doors||typeof p.doors!=='object'||Array.isArray(p.doors))p.doors={}
 for(const k of ['open','met','took'])if(!Array.isArray(p.doors[k]))p.doors[k]=[]
 return p.doors
}
export function mendDoors(h){
 if(h.doors==null)return
 const d=h.doors&&typeof h.doors==='object'&&!Array.isArray(h.doors)?h.doors:{},num=v=>Number.isFinite(+v)?max(0,+v):0
 h.doors={open:list(d.open),met:list(d.met),took:list(d.took)};h.doors.took=h.doors.took.filter(k=>h.doors.open.includes(k))
 if(d.fell!=null)h.doors.fell=num(d.fell);if(d.fed!=null)h.doors.fed=min(meals,floor(num(d.fed)));if(d.held!=null)h.doors.held=min(1e9,floor(num(d.held)))
}
export const opened=(p,i)=>!!p.doors?.open?.includes?.(i)
export const emptied=(p,i)=>!!p.doors?.took?.includes?.(i)
export const allDoors=p=>p.doors?.open?.length===8
export const beaten=p=>{const f=p.doors?.fell;return f!=null&&(p.played||0)-f<sorry}
export const qualities=p=>new Set(Object.values(p.gear||{}).filter(Boolean).map(i=>i.rarity)).size
export const enough=p=>p.gold>=10*p.level
// Does the hero please this door right now? `friend`: somebody came along. `hour`: of the day. `still`: seconds stood quiet.
export function pleased(p,i,{friend=false,hour=12,still=0}={}){
 return [()=>qualities(p)>=3,()=>beaten(p),()=>(p.doors?.fed||0)>=meals,()=>still>=hushFor,()=>false,()=>friend,()=>hour>=22||hour<4,()=>false][i]()
}
export function openDoor(p,i){const d=doorsOf(p);if(d.open.includes(i))return false;d.open.push(i);return true}
// The purse in Goldsteppe: everything comes back with a little more.
export const thanks=p=>40*p.level
export function handOver(p){const d=doorsOf(p);d.held=p.gold;p.gold=0;return d.held}
export function takeBack(p){const d=doorsOf(p),n=(d.held||0)+thanks(p);delete d.held;p.gold+=n;return n}
// What the journal says about the door of this land.
export function doorHint(p,i){
 if(p.level<opensAt(p,'door')||opened(p,i))return ''
 return p.doors?.met?.includes?.(i)?doors[i].n+', '+heading(...doors[i].at)+' of '+land[i]+'. '+doors[i].want+(i===2&&p.doors.fed?' '+p.doors.fed+' of '+meals+' so far.':''):'People in '+land[i]+' say somebody is shouting at the hill '+heading(...doors[i].at)+' of town. They say the hill shouts back.'
}
export const doorSlip=(p,i)=>p.level>=opensAt(p,'door')&&!p.doors?.met?.includes?.(i)?['There’s a door '+heading(...doors[i].at)+' of town. It was rude about my hat.','Don’t go '+heading(...doors[i].at)+' unless you like being talked to by a wall.'][i%2]:null

// --- The shape ---
// Rows are [shape, colour, x, y, z, width, height, depth, rx, ry, rz], with the face toward +Z.
const looks=[
 {rock:'#8a8f86',pale:'#b3b7aa',dark:'#50564e',growth:'#6f9a45',brow:-.12,eye:'#f4efe0',lid:.35,mouth:-.16,nose:1.15},
 {rock:'#8d6650',pale:'#b98a68',dark:'#4d3429',growth:'#c98a3c',brow:.3,eye:'#f1e6cf',lid:.5,mouth:.16,nose:.9},
 {rock:'#8fa3b5',pale:'#c9dbe8',dark:'#4c5d70',growth:'#eef6fb',brow:.12,eye:'#ffffff',lid:.05,mouth:0,nose:.8,wide:1.5},
 {rock:'#5f5d7c',pale:'#8d8ab0',dark:'#322f4b',growth:'#b9aef5',brow:.02,eye:'#e9e6ff',lid:.62,mouth:-.04,nose:.9,wide:.6},
 {rock:'#c39a61',pale:'#e6c48c',dark:'#735331',growth:'#e9b94c',brow:-.3,eye:'#fff4d8',lid:.15,mouth:.24,nose:1.25},
 {rock:'#5d6f58',pale:'#8ba07a',dark:'#33412f',growth:'#4f8f3e',brow:.42,eye:'#eaf3d8',lid:.3,mouth:-.24,nose:1},
 {rock:'#4d4247',pale:'#7a646a',dark:'#241c21',growth:'#e0543a',brow:.34,eye:'#ffe3d2',lid:.25,mouth:-.1,nose:.85,wide:.7},
 {rock:'#e3d9c2',pale:'#fbf6e8',dark:'#9c8a68',growth:'#e0b64a',brow:-.22,eye:'#fffdf2',lid:.45,mouth:.2,nose:1.1}]
export const sink=3.75
const halo=(n,r,f)=>Array.from({length:n},(_,k)=>f(k*PI*2/n,k,r)).flat()
// The wall, the mound around it and the little room behind. Nothing here moves.
function house(i){
 const c=looks[i],stones=[]
 for(const s of [-1,1]){
  stones.push(['box',c.rock,s*1.98,1.5,-.1,1.1,3,1.1,0,s*.05],['box',c.pale,s*1.9,3.05,-.06,1.15,.5,1.2,0,0,s*.1],['nut',c.rock,s*2.95,.9,-.5,1.9,2.5,1.9,0,s],['nut',c.dark,s*3.35,.35,.35,1.3,1.1,1.2,.4,s],['ball',c.growth,s*2.95,2.05,-.4,1.5,.5,1.4],['nut',c.rock,s*1.3,3.62,-.15,1.5,.95,1.15,0,0,s*-.35])
  for(let k=0;k<4;k++)stones.push(['nut',k%2?c.rock:c.dark,s*(2.75+.12*(k%2)),1.15,-1.6-k*1.15,1.35,2.75-.25*(k%3),1.55,k,k*2+s])
  stones.push(['ball',c.growth,s*3.1,.35,-3,2.3,.95,5.2])
 }
 for(let k=-2;k<3;k++)stones.push(['nut',k%2?c.dark:c.rock,k*.98,1.2,-5.75,1.4,2.9-.22*(k*k%3),1.3,k,k])
 stones.push(['ball',c.growth,0,.3,-6.3,5.6,1,1.9],['nut',c.pale,0,3.92,-.1,1.35,.95,1.15,0,.4],['ball',c.growth,-.5,4.18,-.15,1.7,.42,1],['box',c.pale,0,.05,.55,2.5,.12,.9],
  // The floor, a shelf and a candle that never goes out.
  ['box',c.dark,0,.02,-2.9,4.3,.08,5.2],['box',c.pale,0,.05,-3.6,1.7,.1,1.5],['tube',c.pale,0,.38,-3.7,.95,.62,.95],['box',c.pale,-1.75,1.15,-4.6,.55,.09,1.2],['tube','#f4ead2',-1.75,1.31,-4.4,.11,.24,.11],['gem','#ffd35a',-1.75,1.53,-4.4,.09,.22,.09],['tube','#f4ead2',1.75,.16,-4.9,.13,.32,.13],['gem','#ffd35a',1.75,.42,-4.9,.09,.22,.09])
 if(i===2)for(let k=0;k<7;k++)stones.push(['cone','#dff2fb',-1.2+k*.4,3.02-.12*(k%3),.42,.13,.5+.16*(k%3),.13,PI])
 if(i===3)stones.push(...halo(7,2.3,(a,k,r)=>a>2&&a<4.3?[]:[['gem','#cfc2ff',sin(a)*r,2.2+cos(a)*r,.45,.16,.28,.12,0,0,-a]]))
 if(i===6)stones.push(...[[-1.9,1.4,.6],[2.02,2.1,-.5],[-2.7,.7,-.4]].map(({0:x,1:y,2:r})=>['box','#ff7a2a',x,y,.47,.05,.8,.03,0,0,r]))
 if(i===7)stones.push(...halo(13,2.35,(a,k,r)=>cos(a)<-.35?[]:[['cone','#e6bd52',sin(a)*r,2.25+cos(a)*r,-.25,.34,k%2?1.25:.85,.16,0,0,-a]]))
 if(i===0||i===5||i===1)for(let k=0;k<6;k++){const near=k>0&&k<5;stones.push(['box',c.growth,-1.9+k*.72,near?3.2:3.05-.3*(k%3),.5,.12,near?.42+.12*(k%2):.75+.3*((k*2)%3),.05,0,0,.12*(k%2?1:-1)])}
 const m=build(stones);m.name='door-house';return m
}
function slab(i){
 const c=looks[i],g=new T.Group(),w=c.wide||1,rows=[['box',c.rock,0,1.35,0,2.72,2.75,.5],['tube',c.rock,0,2.5,0,2.72,.5,1.9,PI/2],['box',c.pale,0,.16,.16,2.5,.28,.32],
  // Brow, sockets, nose, cheeks, and a chin with something growing on it.
  ...[-1,1].flatMap(s=>[['box',c.pale,s*.58,2.56,.36,.92,.24,.36,.15,0,-s*c.brow],['ball',c.dark,s*.58,2.14,.24,.78,.66,.2],['ball',c.eye,s*.58,2.13,.27,.6,.5,.3],['nut',c.rock,s*.98,1.5,.25,.62,.7,.42,0,s]]),
  ['nut',c.pale,0,1.78,.42,.42*c.nose,.98,.6,.12],['ball',c.pale,-.17*c.nose,1.42,.42,.28,.24,.34],['ball',c.pale,.17*c.nose,1.42,.42,.28,.24,.34],
  ...[-.62,-.3,0,.3,.62].map((x,k)=>['ball',c.growth,x,.34-.1*(k%2),.32,.46,.5+.16*(k%2),.28])]
 if(i===6)rows.push(['box','#ff7a2a',.02,1.86,.74,.05,.62,.03,0,0,.7],['box','#ff7a2a',.2,1.55,.66,.04,.3,.03,0,0,-.5])
 if(i===7)rows.push(...[-1,1].map(s=>['ball','#6f9a45',s*1.3,2.02,.1,.34,.42,.4]),['tube','#e6bd52',0,2.98,.28,.4,.08,.4,PI/2])
 if(i===4)rows.push(...[-1,1].map(s=>['cone','#8a5a2c',s*.42,1.27,.5,.2,.85,.14,0,0,s*1.25]))
 g.add(build(rows))
 const eyes=build([-1,1].flatMap(s=>[['ball','#201a1e',s*.58,2.12,.395,.25,.27,.13],['ball','#ffffff',s*.58+.05,2.19,.455,.07,.07,.04]])),lids=build([-1,1].map(s=>['ball',c.rock,s*.58,2.16,.29,.66,.54,.33]))
 const mouth=build([['ball','#1b1216',0,0,0,1.02*w,.3,.16],['box',c.pale,0,.13,.05,1.06*w,.1,.16,0,0,0],['box',c.pale,0,-.13,.05,.86*w,.1,.16],...[-1,1].map(s=>['box',c.pale,s*.56*w,c.mouth*.5,.05,.3,.1,.15,0,0,s*c.mouth*3])])
 mouth.position.set(0,.98,.3);lids.userData.at=c.lid
 g.add(eyes,lids,mouth);Object.assign(g.userData,{eyes,lids,mouth});return g
}
// shown(): 1 = shut, 0 = gone into the ground. talking(): is it speaking now. seen(): where the hero is, in the door's own frame.
export function doorModel(i,{shown=()=>1,talking=()=>false,seen=()=>null}={}){
 const root=new T.Group(),face=slab(i),{eyes,lids,mouth}=face.userData,lid=looks[i].lid;root.add(house(i),face);root.name='door-'+i
 const stir=()=>{
  const s=performance.now()/1000,k=shown(),q=seen();face.visible=k>.01;face.position.set(k<1&&k>0?.03*sin(s*47):0,-sink*(1-k),0)
  const blink=(s+i*1.7)%4.6<.13?1:0,to=q?max(-.13,min(.13,q.x*.035)):0
  eyes.position.x=to;eyes.position.y=q?-.03:0
  // The lid comes down from above, and shuts for a blink.
  lids.scale.y=.25+.78*max(lid,blink);lids.position.y=(1-lids.scale.y)*2.43
  mouth.scale.y=talking()?.75+.75*Math.abs(sin(s*9)+.5*sin(s*14.3)):.8
 }
 // Drawn by itself, so the face also moves while the two of you talk and everything else stands still.
 const sign=root.children[0].children[0];sign.onBeforeRender=stir;root.userData.stir=stir;stir();return root
}
// A very small door, for somebody who got on with all eight.
export function littleDoor(){
 const c=looks[0],o=new T.Group(),m=build([['box','#8a5a34',0,.42,0,.56,.78,.12],['tube','#8a5a34',0,.81,0,.56,.12,.4,PI/2],['box','#5d3a22',-.3,.42,0,.07,.84,.17],['box','#5d3a22',.3,.42,0,.07,.84,.17],['box','#5d3a22',0,.03,0,.68,.07,.2],...[-.13,.13].map(x=>['ball','#fff6e0',x,.7,.07,.14,.14,.06]),...[-.13,.13].map(x=>['ball','#201a1e',x,.7,.105,.06,.07,.03]),['ball','#ffcf5a',.17,.42,.09,.07,.07,.07],['box','#3a2416',0,.53,.07,.16,.03,.02],['box',c.growth,0,.13,.075,.34,.14,.03],...[-.16,.16].map(x=>['ball','#4a2f1c',x,-.01,.05,.16,.1,.24])])
 o.add(m);o.name='latch';return o
}
// Which ground is solid around a door standing at x, z and turned by a: [x, z, radius] in world metres.
export function walls(x,z,a){
 const out=[],put=(u,v,r)=>out.push([x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a),r])
 for(const s of [-1,1]){put(s*2.25,-.1,.95);for(let k=0;k<4;k++)put(s*2.95,-1.5-k*1.15,.9)}
 for(const u of [-2,-.7,.7,2])put(u,-5.9,.9)
 return out
}
// A point in the door's own frame, as metres to its right and in front of it.
export const inside=(x,z,a,q)=>{const u=q.x-x,v=q.z-z;return {x:u*cos(a)-v*sin(a),z:u*sin(a)+v*cos(a)}}

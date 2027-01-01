// The Battleground at level 60: three flags between two camps. Stand by a flag to raise it.
// Every flag held earns points, and the first side to a hundred wins the field.
// Three soldiers fight beside the hero, solo or with a party. Rivals come back from their
// camp, so holding ground matters more than chasing. field.js draws the valley.
import * as T from './three.js'
import {flags,field,blocks,raiseField} from './field.js'
const {PI,sin,cos,abs,max,min,hypot,round,atan2}=Math,gap=(a,b)=>hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>min(b,max(a,v))
export const goal=100,reach=4.4
// Points a second for each flag, and for each rival felled.
export const pay=.3,bounty=2
const rivals=[['Silverblade',3,4],['Ashwalker',0,2],['Night Arrow',2,2],['Oathkeeper',1,4],['Redmantle',8,6],['Thornhand',7,8]]
const guards=[['Marrec',0,1],['Isolde',1,3],['Tobin',2,0]]
const blue=0x5aa0ff,red=0xff5a48,plain=0xe8dcc0

export function muster(scene,g,{tier=1}={}){
 scene.background=new T.Color('#a8cce8');scene.fog=new T.FogExp2('#b8d4e4',.0035)
 const hemi=new T.HemisphereLight(0xf4fbff,0x8aa060,2),key=new T.DirectionalLight(0xffedc8,2),rim=new T.DirectionalLight(0xbfd8ff,.6);key.position.set(-7,13,6);rim.position.set(5,6,-9);scene.add(hemi,key,rim)
 let hall=null,time=g.t,phase='fight',us=0,them=0,wins=0,said=0,count=0
 const party=g.party,hp=(1+(tier-1)*.175)*(party?1.3:1),hit=1+(tier-1)*.16
 // state runs from -1, theirs, to 1, ours. owner changes only at either end, or when it falls through the middle.
 const posts=flags.map((f,n)=>{const disc=g.ring(plain,reach,.14,true),edge=g.ring(plain,reach,.9);for(const m of [disc,edge]){m.position.set(f.x,.09,f.z);scene.add(m)}return {...f,n,state:0,owner:0,disc,edge,fight:false,side:0}})
 raiseField({hue:g.hue,plain:g.plain}).then(h=>{hall=h;scene.add(h.group)}).catch(e=>console.error(e))
 const free=(x,z)=>{if(abs(x)>field.x||abs(z)>field.z)return false;for(const [u,v,r] of blocks)if((x-u)**2+(z-v)**2<r*r)return false;for(const f of flags)if((x-f.x)**2+(z-f.z)**2<.8)return false;return true}
 const spot=(x,z)=>{for(let q=0;q<5;q+=.6)for(let a=0;a<8;a++){const u=x+sin(a*PI/4)*q,v=z+cos(a*PI/4)*q;if(free(u,v))return {x:u,z:v}}return {x,z}}
 // --- Both sides -----------------------------------------------------------------------
 const squad=[],foes=[]
 function rival(j,first=false){
  const [name,cls,race]=rivals[count++%rivals.length],at=spot((j-1.5)*3,-field.z+(first?3:1.2))
  const e=g.unit({...at,i:g.region,enemy:true,bg:true,name,cls,race,level:60,factor:1.7*hp,force:.8*hit,script:think});e.grip=party?1.5:1;e.lane=j;e.seen=-9;foes[j]=e;e.back=0;return e
 }
 // Where a unit is wanted. A side sends one to each flag, and the spare one where help is needed.
 function post(j,side){
  const wanted=posts.map(q=>({q,need:(q.owner!==side?2:0)+(q.fight?1.5:0)+(q.n===j%3?1.2:0)}));wanted.sort((a,b)=>b.need-a.need);return wanted[0].q
 }
 const place=(q,j)=>({x:q.x+sin(j*2.1+q.n)*2.4,z:q.z+cos(j*2.1+q.n)*2.4})
 function strike(e,foe,harm){if(time<e.next)return;e.next=time+1.9;if(e.m)e.m.rotation.y=atan2(foe.x-e.x,foe.z-e.z);g.attack(e,foe,0,harm)}
 function think(e,dt){
  if(phase!=='fight')return false
  // They fight for flags, not for kills: nobody follows a hero into camp, and a lone hero never faces all four.
  const ground=flags.some(f=>gap(f,e)<9),near=ground&&[g.p,...g.friends().filter(f=>!f.down)].some(o=>gap(e,o)<7.5)&&(e.active||foes.filter(f=>f!==e&&!f.wait&&f.active).length<(party?3:2))
  if(near||ground&&e.hp<(e.lastHp??e.max))e.seen=time;e.lastHp=e.hp
  if(time-e.seen<3.5){e.active=true;return}
  e.active=false
  if(e.hp<e.max)e.hp=min(e.max,e.hp+e.max*.02*dt)
  const foe=squad.filter(s=>!s.wait&&flags.some(f=>gap(f,s)<6)).sort((a,b)=>gap(a,e)-gap(b,e))[0]
  if(foe&&gap(foe,e)<6.5){if(g.chase(e,foe,3.6,dt,e.cls===2?6:2.3))return true;strike(e,foe,()=>{if(foe.wait)return;foe.hp-=foe.max*.15;if(foe.hp<=0)fallen(foe)});return false}
  return g.chase(e,place(post(e.lane,-1),e.lane),3.9,dt,.7)
 }
 function recruit(j,first){const [name,cls,race]=guards[j],at=spot((j-1)*3.2,field.z-(first?5:1.5)),e=g.unit({...at,i:g.region,squad:true,name,cls,race,level:60});e.max=e.hp=1000;e.lane=j;squad[j]=e}
 function fallen(e){e.hp=0;e.wait=1e9;e.back=time+9;g.retire(e)}
 // Allied soldiers. main.js calls this once a frame for each.
 function drive(e,dt){
  if(phase!=='fight')return false
  const foe=foes.filter(f=>f&&!f.wait&&f.hp>0&&flags.some(q=>gap(f,q)<6)).sort((a,b)=>gap(a,e)-gap(b,e))[0]
  if(foe&&gap(foe,e)<6.5){if(e.m)e.m.userData.ready=true;if(g.chase(e,foe,4,dt,e.cls===2?7:2.3))return true;strike(e,foe,()=>{if(!foe.wait&&foe.hp>foe.max*.25){foe.hp-=foe.max*.02;foe.lastHp=foe.hp}});return false}
  e.hp=min(e.max,e.hp+30*dt)
  const q=post(e.lane,1);return g.chase(e,place(q,e.lane+4),4.3,dt,.7)
 }
 const held=side=>posts.filter(q=>q.owner===side).length
 function step(dt){
  time=g.t;if(phase!=='fight'){if(wins&&time>wins){wins=0;us>=goal?g.win():g.lose()}return}
  for(let j=0;j<foes.length;j++)if(foes[j].wait&&foes[j].back&&time>foes[j].back){g.drop(foes[j]);rival(j);g.arrive()}
  for(let j=0;j<squad.length;j++)if(squad[j].back&&time>squad[j].back){g.drop(squad[j]);recruit(j);g.arrive()}
  const mine=[g.dead()?null:g.p,...g.friends().filter(f=>!f.down&&!f.pet),...squad.filter(s=>!s.wait)].filter(Boolean),yours=foes.filter(f=>!f.wait)
  for(const q of posts){
   const a=mine.filter(o=>gap(o,q)<reach),b=yours.filter(o=>gap(o,q)<reach);q.fight=!!a.length&&!!b.length;q.side=q.fight?0:a.length?1:b.length?-1:0
   // The hero raises a flag faster than anyone, even with a rival close by.
   const hero=a.includes(g.p),push=(a.length?min(.2,.1+.05*a.length)+(hero?.12:0):0)-(b.length?min(.2,.1+.05*b.length):0),was=q.state
   if(push)q.state=clamp(q.state+push*dt,-1,1)
   const owner=q.state>=1?1:q.state<=-1?-1:q.owner&&q.state*q.owner<=0?0:q.owner
   if(owner!==q.owner){q.owner=owner;if(owner){g.play(owner>0?'dawnFlare':'warn',q);g.pulse(q,owner>0?blue:red);g.announce(owner>0?'You hold '+q.name:'They hold '+q.name,held(1)+' of 3 flags are yours',2000)}}
   const hue=q.owner>0?blue:q.owner<0?red:plain;if(hue!==q.hue){q.hue=hue;for(const {material:m} of [q.disc,q.edge])(m.color||m.uniforms.tint.value).setHex(hue)}q.disc.material.opacity=.12+.12*abs(q.state)+(q.fight?.08*sin(time*8):0)
   if(hall?.flags){const [A,B]=hall.flags[q.n],v=abs(q.state);A.visible=q.state>.04;B.visible=q.state<-.04;A.position.y=B.position.y=1.7+4.7*v}
  }
  us=min(goal,us+pay*dt*held(1));them=min(goal,them+pay*dt*held(-1))
  for(const mark of [50,80])if(said<mark&&(us>=mark||them>=mark)){said=mark;g.announce(us>=them?'You lead '+Math.floor(us)+' to '+Math.floor(them):'They lead '+Math.floor(them)+' to '+Math.floor(us),mark===80?'First to 100':'',2000)}
  if(us>=goal||them>=goal){phase='gone';wins=time+1.4;g.select(null);for(const f of foes)if(!f.wait){f.active=false;if(us>=goal){f.hp=0;f.wait=1e9;g.retire(f)}}}
 }
 return {
  title:'The Banner Fields',posts,free,ground:()=>0,steer:()=>null,clear:()=>true,drive,step,squad,rivals:foes,
  entry:{x:0,z:21,angle:PI,yaw:0},get phase(){return phase},get beast(){return null},cine:null,
  get score(){return [us,them]},set score([a,b]){us=a;them=b},
  populate(){for(let j=0;j<4;j++)rival(j,true);for(let j=0;j<3;j++)recruit(j,true);g.say('','Raise the flags and hold them. Rivals come back, so guard what you take.')},
  slain(e){if(phase!=='fight')return;const j=foes.indexOf(e);if(j<0)return;e.back=time+12;e.wait=1e9;us=min(goal,us+bounty)},
  rejoin:()=>undefined,scene:()=>false,skip(){},use:()=>null,exposed:()=>false,pull:()=>1,
  tick(t,camera){hall?.tick(t,g.p,camera,g.detail)},
  warning:()=>'',
  // The place name under the round map keeps the score, so nothing more covers the field.
  label:()=>Math.floor(us)+' : '+Math.floor(them),
  map:{rects:[[-field.x,field.x,-field.z,field.z]],den:{x:0,z:0,r:0}},
  get braces(){return posts.map(q=>({x:q.x,z:q.z,broken:q.owner===1}))},
  objective(){const n=held(1);return phase==='gone'?(us>=goal?'The field is yours':'The field is lost'):n===3?'Hold all three flags':'Raise the flags · '+n+' of 3 held'},
  target(){if(phase!=='fight')return null;return posts.filter(q=>q.owner!==1||q.fight).sort((a,b)=>gap(a,g.p)-gap(b,g.p))[0]||null}
 }
}

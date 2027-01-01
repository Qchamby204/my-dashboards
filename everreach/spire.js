// The Tower at level 60: five floors to a climb and eight climbs, one for each armour tier.
// Every floor changes the room, the enemies and one rule. A warden holds the fifth.
// main.js lends its combat through `g`, as it does for the dungeons in delve.js, and
// spires.js draws the rooms. The highest floor ever cleared is saved as `spire`.
import * as T from './three.js'
import {rooms,raiseRoom} from './spires.js'
const {PI,sin,cos,abs,max,min,hypot,atan2,floor,ceil}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const floors=5,summit=40
export const floorNumber=(tier,f)=>(tier-1)*floors+f+1
// What each rule asks of the hero, on the banner as they arrive and again when it bites.
export const rules=[
 {name:'Keep to the light',say:'Only two lamps stay lit. The dark drains you.',warn:'Step into the lamplight'},
 {name:'The great bell',say:'When it tolls, stand behind a pillar or roll through the ring.',warn:'The bell is swinging · Find a pillar'},
 {name:'Falling stars',say:'They land where you stand. Keep moving.',warn:'Falling star · Move'},
 {name:'Mending blooms',say:'The blooms heal your enemies. Cut them down.',warn:''},
 {name:'Crosswind',say:'Shelter behind a pillar when the wind rises. Keep off the far edge.',warn:'Wind rising · Shelter behind a pillar'}
]
// Rooms and rules turn at different speeds, so each tier climbs a different tower.
export const planOf=(tier,f)=>f===floors-1?{room:5,rule:(tier*2)%5}:{room:(tier-1+f)%5,rule:(tier-1+f+floor((tier-1)/3))%5}
const casts=['pack','brute','rivals','mixed','warden']

// Two rules on one floor, for the week's goal. They share one warning line, the more urgent first.
const both=(a,b)=>({a,b,get buds(){return a.buds||b.buds},dress(h){a.dress?.(h);b.dress?.(h)},warning:()=>a.warning()||b.warning(),use:()=>a.use?.()||b.use?.()||null,step(dt){a.step(dt);b.step(dt)},end(){a.end();b.end()}})

export function climb(scene,g,{tier=1,start=0,twist=null}={}){
 scene.background=new T.Color('#1a1636');scene.fog=new T.FogExp2('#4a4478',.004)
 const hemi=new T.HemisphereLight(0xeef2ff,0x8a7ab0,1.9),key=new T.DirectionalLight(0xffe8cc,1.8),rim=new T.DirectionalLight(g.hue,.9);key.position.set(-6,12,5);rim.position.set(4,5,-9);scene.add(hemi,key,rim)
 let f=clamp(floor(start)||0,0,floors-1),time=g.t,phase='fight',cine=null,hall=null,next=null,rule=null,boss=null,until=0,wins=0,shake=0,seen=new Set(),hurtAt=0,flash=0
 const ruleName=()=>{const own=here().rule;return rules[own].name+(twist?.f===f&&twist.rule!==own?' + '+rules[twist.rule].name.toLowerCase():'')}
 const here=()=>planOf(tier,f),room=()=>rooms[here().room]
 // --- Rooms -----------------------------------------------------------------------
 // The floor above is laid while this one is still being fought over, a few stones a frame.
 function prepare(k){const n=planOf(tier,k).room,o={k,hall:null};raiseRoom(n,{hue:g.hue,tier,plain:g.plain}).then(h=>{if(o.gone)h.clear();else{o.hall=h;if(k===f&&(phase!=='lift'||o.wanted))show(o)}}).catch(e=>{o.failed=true;console.error(e)});return o}
 function show(o){hall?.clear();hall=o.hall;scene.add(hall.group);rule?.dress?.(hall)}
 next=prepare(f)
 // --- The lift: a shaft of stone closes round the hero, and opens a floor higher ---------
 const shaft=(()=>{
  const p=[],c=[],R=8.6,n=28,rows=26,a=new T.Color('#4e4a72'),b=new T.Color(g.hue)
  for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const off=(j%2)*.5,u=(k+off+.03)*TAU/n,v=(k+off+.97)*TAU/n,y0=j+.04,y1=j+.96,w=[[u,y0],[v,y1],[u,y1],[u,y0],[v,y0],[v,y1]],lit=j%6===5,s=lit?1:.6+.5*(((j*7+k*13)%11)/11);for(const [q,y] of w){p.push(sin(q)*R,y,cos(q)*R);const e=lit?b:a;c.push(e.r*s,e.g*s,e.b*s)}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals()
  const wall=new T.Mesh(q,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})),lid=new T.Mesh(new T.CircleGeometry(R,28).rotateX(PI/2),new T.MeshBasicMaterial({color:g.hue,fog:false,side:T.DoubleSide})),plate=new T.Mesh(new T.RingGeometry(1.5,1.8,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:g.hue,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}))
  const o=new T.Group();const back=new T.Mesh(new T.CylinderGeometry(R+.12,R+.12,rows,28,1,true),new T.MeshBasicMaterial({color:'#1c1834',side:T.BackSide,fog:false}));back.position.y=rows/2;const flags=new T.Mesh(new T.CircleGeometry(R,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#3a365c',fog:false}));flags.position.y=.03;flags.visible=false;o.add(wall,lid,back);scene.add(flags);o.name='lift';o.visible=false;lid.position.y=rows;plate.visible=false;for(const m of [wall,lid,plate,back,flags])m.userData.shadow=true;scene.add(o,plate);return {o,wall,plate,flags,rows}
 })()
 function lift(){
  phase='lift';until=0;const p=g.p,x=p.x,z=p.z;g.select(null);rule?.end();rule=null;f++;if(!next||next.k!==f)next=prepare(f);next.wanted=true
  g.play('stone',p);shaft.o.position.set(x,-shaft.rows,z);shaft.o.visible=true;shaft.plate.visible=false
  let moved=false,waited=0
  cine={start:time,len:g.reduced?2.2:3.4,letter:true,
   // The room above is nearly always ready. If not, the climb goes on until it is.
   hold(dt){return this.start+this.len*.5<time&&!moved&&!next.hall&&!next.failed&&(waited+=dt)<8},update(q,s){
   if(q>.5&&!moved){moved=true;p.x=0;p.z=entry().z;p.angle=PI;g.turn(0);shaft.o.position.x=0;shaft.o.position.z=p.z;for(const o of g.friends()){o.x=1.6;o.z=p.z+.5}if(next.hall)show(next);next=null}
   look(q,s)
  },end(){if(next?.hall)show(next);next=null;shaft.o.visible=shaft.flags.visible=false;if(hall)hall.group.visible=true;phase='fight';begin()}}
  const look=(q,s)=>{const h=q<.22?ease(q/.22):q>.8?1-ease((q-.8)/.2):1;shaft.o.position.y=-shaft.rows+(shaft.rows-1)*h;const shut=q>.23&&q<.79;if(hall)hall.group.visible=!shut;shaft.flags.visible=shut;shaft.flags.position.x=shaft.o.position.x;shaft.flags.position.z=shaft.o.position.z;shaft.wall.position.y=q>.2&&q<.82?-((s*(g.reduced?1:6))%2):0
   const far=6.4,yaw=g.reduced?.3:.3+q*.7;g.camera(p.x+sin(yaw)*far,1.5+.8*q,p.z+cos(yaw)*far,p.x,2+(q>.2&&q<.8&&!g.reduced?.5:0),p.z)}
 }
 const entry=()=>{const n=here().room;return {x:0,z:[10,10.5,12,10.8,12,12][n]}}
 // --- Who waits on each floor --------------------------------------------------------
 const hp=(1+(tier-1)*.175)*(g.omen?.hp||1),hit=(1+(tier-1)*.16)*(g.omen?.hit||1)
 function foe(x,z,o){let q=0;while(!free(x,z)&&q++<20){x*=.9;z*=.86}const e=g.unit({x,z,i:g.region(tier-1+f),enemy:true,level:60,affix:g.omen?g.guard:undefined,...o,factor:o.factor*hp*(twist?.f===f?1.8:1),force:o.force*hit});e.grip=1;return e}
 function begin(){
  const n=floorNumber(tier,f),kind=casts[f],i=g.region(tier-1+f),b=g.beast(i),R=room(),pack='spire'+n
  boss=null
  if(kind==='pack')for(let k=0;k<3;k++)foe((k-1)*3.1,-5-(k===1?1.6:0),{i,kind:b.kind,name:b.name,factor:k===1?1.05:.72,force:k===1?.5:.38,mates:pack,leader:k===1})
  if(kind==='brute'){foe(0,-6.5,{i,kind:b.kind,name:'Spire guard',factor:1.75,force:.8});const s=g.second?.(i);foe(3.6,-7.5,{i,kind:b.kind,name:b.name,...s,factor:.7,force:.36,mates:pack})}
  if(kind==='rivals')for(let k=0;k<2;k++)foe(k?3.2:-3.2,-6,{bg:true,cls:[3,2][k],race:[2,4][k],name:['Ashwalker','Night Arrow'][k],kind:undefined,factor:1.15,force:.6})
  if(kind==='mixed'){foe(-2.6,-6,{i,kind:b.kind,name:b.name,factor:1.05,force:.52,mates:pack,leader:true});foe(3.2,-6.6,{bg:true,cls:1,race:4,name:'Oathkeeper',factor:1.2,force:.6})}
  if(kind==='warden')boss=foe(0,-7,{i,boss:true,kind:tier%2?4:3,name:'Warden of '+g.order,factor:7.4,force:1.35,affix:g.omen?g.boss:undefined})
  const own=here().rule,extra=twist?.f===f&&twist.rule!==own?twist.rule:-1;rule=extra<0?make[own]():both(make[own](),make[extra]());if(hall)rule.dress?.(hall)
  g.rest();g.arrive();g.announce('Floor '+n+' · '+R.name,ruleName(),3400)
  const fresh=[own,extra].filter(k=>k>=0&&!seen.has(k));for(const k of fresh)seen.add(k);if(fresh.length)g.say('',fresh.map(k=>rules[k].say).join(' '))
 }
 function cleared(){
  const n=floorNumber(tier,f),last=f===floors-1;rule?.end();rule=null;g.floor(n,f)
  if(last){phase='gone';wins=time+1.6;return}
  phase='clear';until=time+6;next=prepare(f+1);shaft.plate.visible=true;g.play('chest',g.p)
 }
 // --- Rules ---------------------------------------------------------------------------
 // A blow from the room itself: a share of the hero's health, dodged with a roll.
 function sting(share,label){if(time<hurtAt||g.dead()||phase!=='fight')return false;hurtAt=time+.7;if(!g.evading())g.damage({x:g.p.x,z:g.p.z,name:label,level:60},g.max()*share,true);shake=max(shake,.35);return true}
 const mark=(hue,r,a=.5,solid=true)=>{const m=g.ring(hue,r,a,solid);m.position.y=.1;scene.add(m);return m}
 // A pillar between the hero and where the danger comes from.
 const sheltered=(x,z)=>room().posts.some(([u,v,r])=>{const p=g.p,dx=p.x-x,dz=p.z-z,l=hypot(dx,dz)||1,t=((u-x)*dx+(v-z)*dz)/l;return t>0&&t<l&&abs((u-x)*dz-(v-z)*dx)/l<r+.45&&l-t<4.2})
 const make=[
  function lamps(){
   const spots=[[-6.5,-3.4],[6.5,-3.4],[-3.4,4.4],[3.4,4.4]].map(([x,z])=>{for(const [u,v,r] of room().posts){const d=hypot(x-u,z-v);if(d<r+1){x=u+(x-u)/(d||1)*(r+1.4);z=v+(z-v)/(d||1)*(r+1.4)}}return {x,z,ring:mark(0xffd27a,4.7,.0),edge:mark(0xffe3a0,4.7,0,false),glow:0}})
   let lit=[2,0],turn=time+9,dark=0,k=0;const parts=[]
   return {dress(h){for(const s of spots)s.lamp=h.part(p=>{p.turn(0,0,0,[[0,.5,'#e0a848',2],[.12,.42,'#5a6178',2],[.3,.16,'#5a6178',2],[1.5,.12,'#e0a848',2],[1.6,.4,'#e0a848',2],[1.75,.44,'#e0a848',2],[1.8,.1]],{sides:10});p.gem(0,1.7,0,.24,1.1,'#ffe08a',{kind:3,glow:1.5,root:.8})}),s.lamp.position.set(s.x,0,s.z),parts.push(s.lamp)},
    warning:()=>dark>.5?rules[0].warn:turn-time<2.6?'A lamp is failing · Find the other':'',
    step(dt){
     if(time>turn){turn=time+8.5;k++;const out=lit.shift();lit.push([0,3,1,2].filter(n=>n!==out&&!lit.includes(n))[k%2]);g.play('kilnLight',spots[lit[1]])}
     spots.forEach((s,n)=>{const on=lit.includes(n),fail=n===lit[0]&&turn-time<2.6;s.glow+=((on?fail?.45+.4*(sin(time*17)>0):1:0)-s.glow)*min(1,dt*6);s.ring.material.opacity=.2*s.glow;s.edge.material.opacity=.95*s.glow})
     const safe=spots.some((s,n)=>lit.includes(n)&&gap(s,g.p)<4.8);dark=safe?max(0,dark-dt*3):dark+dt
     if(dark>1.4){dark=.4;sting(.055,'The dark')}
    },end(){for(const s of spots){g.remove(s.ring);g.remove(s.edge)}for(const o of parts)g.remove(o)}}
  },
  function bell(){
   let at=time+6,wave=0,r=0,struck=false,swing=0;const ringA=mark(0xffd27a,1,0,false),ringB=mark(0xffffff,1,0,false);let bell=null,own=null
   return {dress(h){bell=h.bell;if(!bell){own=bell=new T.Object3D();h.group.add(own);own.position.set(0,10.5,0);h.part(p=>p.turn(0,-3.4,0,[[0,1.7,'#e0a848',2],[.1,1.85,'#d89a4a',2],[.4,1.6,'#e0a848',2],[1,1.3,'#c88a44',2],[2.2,1,'#e0a848',2],[2.8,.4,'#e0a848',2],[3.4,.1]],{sides:18}),own)}},
    warning:()=>at-time<2.2&&!wave?rules[1].warn:wave&&!struck?'Roll through the ring':'',
    step(dt){
     if(!wave&&time>at){wave=1;r=.5;struck=false;shake=.6;g.play('bell',{x:0,z:0,pitch:.5})}
     if(at-time<2.2&&!wave)swing=min(1,swing+dt*.6);else swing=max(0,swing-dt*.12)
     if(bell&&!g.reduced)bell.rotation.z=.34*swing*sin(time*2.9)
     if(wave){r+=dt*8.2;const d=hypot(g.p.x,g.p.z);if(!struck&&abs(r-d)<.7){struck=true;if(!sheltered(0,0)){if(g.evading())g.damage({x:0,z:0,name:'The great bell',level:60},1);else sting(.2,'The great bell')}}for(const [m,k] of [[ringA,1],[ringB,.94]]){m.scale.setScalar(r*k);m.material.opacity=.9*clamp((17-r)/6)}if(r>18){wave=0;at=time+7.5}}
    },end(){g.remove(ringA);g.remove(ringB);if(own)g.remove(own);if(bell)bell.rotation.z=0}}
  },
  function stars(){
   const live=[];let at=time+5,n=0
   const gem=new T.OctahedronGeometry(.7,0)
   return {warning:()=>live.some(s=>!s.done&&gap(s,g.p)<s.r+.4)?rules[2].warn:'',
    step(dt){
     if(time>at){at=time+3.1;n++;const p=g.p;for(let k=0;k<3;k++){const a=g.random()*TAU,d=k?3.4+g.random()*4.4:0;let x=p.x+sin(a)*d,z=p.z+cos(a)*d;if(k&&!room().walk(x,z))continue;const r=k?2:2.4,star=new T.Mesh(gem,new T.MeshBasicMaterial({color:k?0xbfe0ff:0xffe08a}));star.userData.shadow=true;star.position.set(x+3,16,z-4);scene.add(star);live.push({x,z,r,at:time+1.55+k*.14,from:time,star,ring:mark(0xff5a3c,r,.2),edge:mark(0xffb08a,r,.9,false)})}}
     for(const s of live){if(s.done)continue;const q=clamp((time-s.from)/(s.at-s.from));s.ring.material.opacity=.14+.36*q;s.star.position.set(s.x+3*(1-q),.4+15.6*(1-q*q),s.z-4*(1-q));s.star.rotation.y=time*7
      if(q>=1){s.done=true;g.burst(s.x,s.z,s.r*.55,6);g.play('starfall',{x:s.x,z:s.z,gain:.5});if(gap(s,g.p)<s.r)sting(.15,'A falling star');g.remove(s.ring);g.remove(s.edge);s.star.removeFromParent();s.star.material.dispose()}}
     for(let k=live.length;k--;)if(live[k].done)live.splice(k,1)
    },end(){for(const s of live)if(!s.done){g.remove(s.ring);g.remove(s.edge);s.star.removeFromParent();s.star.material.dispose()}live.length=0;gem.dispose()}}
  },
  function blooms(){
   const buds=[[-7.6,-1.5],[7.6,-2.5],[0,-9.4]].map(([x,z],n)=>{let q=0;while((!room().walk(x,z)||room().posts.some(([u,v,r])=>hypot(x-u,z-v)<r+1.3))&&q++<12){x*=.88;z*=.88}return {x,z,n,alive:true,ring:mark(0x7dff9a,1.5,.35),shown:0}});let tick=0
   return {buds,dress(h){for(const b of buds){b.o=h.part(p=>{for(let k=0;k<7;k++){const a=k*TAU/7;p.gem(sin(a)*.28,.5,cos(a)*.28,.34,1.35,k%2?'#ff5aa8':'#ff9acb',{kind:5,rx:cos(a)*.75,rz:-sin(a)*.75,root:.6})}p.gem(0,.7,0,.3,1.1,'#fff08a',{kind:3,glow:1.5,root:.8});p.turn(0,0,0,[[0,.3,'#4c7a34',5],[.7,.16]],{sides:7});for(let k=0;k<5;k++){const a=k*TAU/5+.4;p.gem(sin(a)*.3,.05,cos(a)*.3,.24,1.3,'#5f9a40',{kind:5,rx:cos(a)*1.2,rz:-sin(a)*1.2,root:.8})}});b.o.position.set(b.x,0,b.z)}},
    warning:()=>'',use:()=>buds.filter(b=>b.alive&&gap(b,g.p)<2.9).map(b=>({x:b.x,z:b.z,prompt:'Cut the bloom',act(){b.alive=false;g.remove(b.ring);b.ring=null;g.play('thornCut',b);g.pulse(b,0xff6ab0);b.cut=time;const left=buds.filter(q=>q.alive).length;if(!left)g.say('','The last bloom falls. Nothing mends them now.')}}))[0]||null,
    step(dt){
     tick+=dt;const n=buds.filter(b=>b.alive).length
     if(tick>1){tick=0;if(n)for(const e of g.foes())if(e.enemy&&!e.wait&&e.active&&e.hp<e.max){e.hp=min(e.max,e.hp+e.max*.0045*n*(e.boss?.6:1));g.float(e,'+','#9dffb0')}}
     for(const b of buds){if(b.ring)b.ring.material.opacity=.25+.12*sin(time*3+b.n);if(b.o){const s=b.alive?1+.05*sin(time*2.4+b.n):max(0,1-(time-b.cut)*2.5);b.o.scale.setScalar(max(.001,s))}}
    },end(){for(const b of buds){g.remove(b.ring);g.remove(b.o)}}}
  },
  function wind(){
   let at=time+6,side=1,blow=0,pushed=0;const lee=room().lee,N=46,streaks=new T.InstancedMesh(new T.BoxGeometry(1,.03,.03),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),N),d=new T.Object3D();streaks.frustumCulled=false;streaks.userData.shadow=true;streaks.count=0;scene.add(streaks)
   const strip=new T.Mesh(new T.PlaneGeometry(2.4,20).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x7fd0ff,transparent:true,opacity:0,depthWrite:false}));strip.userData.shadow=true;scene.add(strip)
   return {warning:()=>at-time<1.9&&!blow?rules[4].warn:blow&&!pushed?'':blow?'Hold behind a pillar':'',
    step(dt){
     if(!blow&&time>at){blow=time+2.6;g.play('storm',g.p);g.play('starfall',{x:side*lee,z:0,gain:.4})}
     const on=!!blow,soon=!on&&at-time<1.9;strip.position.set(side*(lee-1.2),.07,0);strip.material.opacity=on?.4+.2*sin(time*22):soon?.16+.1*sin(time*9):0
     if(on){pushed=sheltered(-side*40,g.p.z)?0:1;if(pushed&&!g.evading())g.move(g.p,side*dt*3.7,0);if(g.p.x*side>lee-2.5)sting(.13,'The storm');if(time>blow){blow=0;pushed=0;side=-side;at=time+7}}
     streaks.count=on||soon?N:0;for(let k=0;k<streaks.count;k++){const v=((k*.618+time*(on?1.5:.5))%1)*2-1,s=on?2.6:1;d.position.set(side*v*lee,.4+(k*.37%1)*3.6,((k*.754)%1*2-1)*11);d.scale.set(s,1,1);d.updateMatrix();streaks.setMatrixAt(k,d.matrix)}streaks.instanceMatrix.needsUpdate=true
    },end(){streaks.removeFromParent();streaks.geometry.dispose();streaks.material.dispose();streaks.dispose();g.remove(strip)}}
  }
 ]
 // --- Space ------------------------------------------------------------------------------
 function free(x,z){const r=room();if(!r.walk(x,z))return false;for(const [u,v,q] of r.posts)if((x-u)**2+(z-v)**2<q*q)return false;return true}
 const uses=()=>phase==='clear'?{x:g.p.x,z:g.p.z,prompt:'Climb to floor '+(floorNumber(tier,f)+1),act(){lift()}}:phase==='fight'?rule?.use?.()||null:null
 return {
  title:'The Tower',rooms,free,ground:()=>0,steer:()=>null,clear:()=>true,begin,prepare,
  get entry(){return {...entry(),angle:PI,yaw:0}},get floor(){return f},get rule(){return rule},get hall(){return hall},
  get cine(){return cine},get phase(){return phase},get beast(){return boss},
  // For the round map: this room's floor, and any blooms still to cut.
  get map(){const k=here().room;return {rects:[[[-12.4,12.4,-12.4,12.4],0,[-9.4,9.4,-14.6,14.6],0,[-9.4,9.4,-14.2,14.2]][k]].filter(Boolean),den:{x:0,z:0,r:[0,13.6,0,13.8,0,15.4][k]}}},
  get braces(){return (rule?.buds||[]).map(b=>({x:b.x,z:b.z,broken:!b.alive}))},
  populate:begin,
  // After a fall the climb starts again on the floor the hero had reached.
  rejoin:()=>phase==='gone'?undefined:{floor:f+(phase==='clear'?1:0)},
  slain(){if(phase==='fight'&&!g.foes().some(e=>e.enemy&&!e.wait&&!e.dead&&e.hp>0))cleared()},
  step(dt){time=g.t;if(phase==='fight')rule?.step(dt);if(phase==='clear'){shaft.plate.position.set(g.p.x,.09,g.p.z);shaft.plate.scale.setScalar(1+.06*sin(time*5));if(time>until&&!g.dead())lift()}if(wins&&time>wins){wins=0;g.win()}},
  scene(dt=0){time=g.t;if(!cine)return false;const c=cine;if(c.hold(dt))c.start+=dt;const s=time-c.start;c.update(clamp(s/c.len),s);if(cine&&time-c.start>=c.len){cine=null;c.end()}return true},
  skip(){},
  tick(t,camera){
   const dt=clamp(t-(this.last??t),0,.12);this.last=t;time=t;hall?.tick(t,g.p,camera,g.detail)
   if(shake>0){shake=max(0,shake-dt*1.7);if(!g.reduced&&camera){const k=shake*shake*.16;camera.position.x+=sin(t*71)*k;camera.position.y+=sin(t*83)*k}}
  },
  use:()=>cine||g.dead()?null:uses(),exposed:()=>false,warning:()=>phase==='fight'?rule?.warning()||'':'',
  pull(from,x,z){const w=room().back||room().wall,d=hypot(x-from.x,z-from.z);if(d<.01)return 1;for(let s=.6;s<d;s+=.25)if(!w(from.x+(x-from.x)*s/d,from.z+(z-from.z)*s/d))return max(.24,(s-.5)/d);return 1},
  objective(){const n=floorNumber(tier,f);return phase==='gone'?'Floor '+n+' cleared':phase==='clear'?'Floor '+n+' cleared · Next in '+max(1,ceil(until-time))+' s':'Floor '+n+' of '+tier*floors+' · '+ruleName()},
  target:()=>null
 }
}

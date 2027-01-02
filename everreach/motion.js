// Poses are expressed in the rig's space, +Z forward, relative to the hips.
// The simulation owns model.position and facing. All strikes land at phase .48.
import {Euler,Matrix4,Quaternion,Vector3} from './three.js'
import {animateModel} from './models.js'
import {feel} from './feel.js'
import {express} from './expression.js'
import {grasp,fingers,fletch,palmAt} from './hands.js'

const {abs,sin,cos,acos,atan2,hypot,min,max,PI}=Math
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,x){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
// Gathers speed all the way to contact, so the blow lands at its fastest.
const lash=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(1.36-.36*t)}
// Leaves contact at full speed and spends it slowly.
const carry=(a,b,x)=>1-(1-clamp((x-a)/(b-a)))**3
const pulse=(a,b,c,p)=>ease(a,b,p)*(1-ease(b,c,p))
const axisZ=new Vector3(0,0,1),axisX=new Vector3(1,0,0),angle=new Euler(),basis=new Matrix4()
const rot=new Quaternion(),inv=new Quaternion(),tool=new Quaternion()
const chest=new Quaternion(),restTool=[new Quaternion(),new Quaternion()]
const x=new Vector3(),y=new Vector3(),z=new Vector3(),dir=new Vector3(),pole=new Vector3()
function turn(bone,weight,pitch,yaw,roll,order='XYZ'){
  if(!bone)return
  rot.setFromEuler(angle.set(pitch,yaw,roll,order))
  bone.quaternion.slerp(rot,weight)
}

// The upper arm and forearm have built-in offsets at rest. Construct the
// shoulder frame from the requested hand location and an outward elbow pole,
// then subtract those rest angles. Far NPCs have a single rigid arm instead.
let bare=false   // arms that work with a tool leave the weapon alone
function reach(f,index,w,hx,hy,hz,pitch=0,yaw=0,bank=0,open=.56){
  const {arm,elbow,weapon}=f.limbs[index],side=index?1:-1
  const parent=chest
  x.copy(arm.position).applyQuaternion(parent)
  dir.set(hx,hy,hz).sub(x)
  const dist=max(.001,dir.length())
  dir.multiplyScalar(1/dist)
  // Carry the pole with the reach direction so it cannot flip when a
  // hand passes directly above or below the shoulder.
  pole.set(side*open,-1,0).normalize().applyQuaternion(rot.setFromUnitVectors(axisZ,dir))
  x.crossVectors(dir,pole)
  let bend=0,raise=0,rest=.294
  if(elbow){
    const upper=elbow.position.length(),lower=.3037
    rest=atan2(elbow.position.z,-elbow.position.y)
    // Soften the final eight centimetres to avoid snapping the elbow straight.
    const end=upper+lower-.002,start=end-.081
    const reach=dist<start?max(.176,dist):end-.081*Math.exp((start-dist)/.081)
    bend=acos(clamp((reach*reach-upper*upper-lower*lower)/(2*upper*lower),-1,1))
    raise=atan2(lower*sin(bend),upper+lower*cos(bend))
    turn(elbow,w,-bend+.446-rest,0,0)
  }
  y.copy(dir).multiplyScalar(-cos(raise)).addScaledVector(pole,-sin(raise))
  z.crossVectors(x,y)
  inv.copy(parent).invert()
  basis.makeBasis(x,y,z)
  rot.setFromRotationMatrix(basis).premultiply(inv)
  rot.multiply(tool.setFromAxisAngle(axisX,rest))
  arm.quaternion.slerp(rot,w)
  if(weapon&&!bare){
    // The blade arc is independent of elbow flexion. Keep the edge on its
    // intended line and the face of a shield towards the opposing weapon.
    inv.copy(f.body.quaternion).multiply(arm.quaternion)
    if(elbow)inv.multiply(elbow.quaternion)
    if(pitch.isQuaternion)tool.copy(pitch)
    else tool.setFromEuler(angle.set(pitch,yaw,bank,'YXZ'))
    weapon.quaternion.copy(restTool[index]).slerp(tool,w).premultiply(inv.invert())
    for(const light of weapon.children)if(light.isSprite)light.scale.multiplyScalar(1+.28*w)
  }
}

// Holds a blade along `to` with its edge turned towards `lead`.
const held=new Quaternion(),along=new Vector3(),keen=new Vector3(),flat=new Vector3()
function edged(f,to,lead){
  along.copy(to).normalize()
  keen.copy(lead).addScaledVector(along,-lead.dot(along)).normalize().multiplyScalar(f.keen||-1)
  return held.setFromRotationMatrix(basis.makeBasis(keen,along,flat.crossVectors(keen,along)))
}
// A cut turns in one plane, so the edge always leads and the point draws a clean arc.
// `hands` is where the fist is drawn back, lands and finishes. At contact the blade
// points along `at` and travels along `way`; `back` and `on` are the turn before and after.
const bladeAt=new Vector3(),bladeWay=new Vector3(),leading=new Vector3(),pointing=new Vector3()
const through=(a,b,c,u)=>a*(u-1)*(u-2)/2-b*u*(u-2)+c*u*(u-1)/2
function cut(f,index,w,u,s,mirror=1){
  const [a,b,c]=s.hands,t=through(-s.back,0,s.on,u)
  bladeAt.set(s.at[0]*mirror,s.at[1],s.at[2]).normalize()
  bladeWay.set(s.way[0]*mirror,s.way[1],s.way[2]);bladeWay.addScaledVector(bladeAt,-bladeWay.dot(bladeAt)).normalize()
  pointing.copy(bladeAt).multiplyScalar(cos(t)).addScaledVector(bladeWay,sin(t))
  leading.copy(bladeWay).multiplyScalar(cos(t)).addScaledVector(bladeAt,-sin(t))
  // Once the blow is spent the wrist rolls the edge down again, ready to be brought back.
  const spent=ease(1.15,1.95,u);leading.multiplyScalar(1-spent).y-=spent
  reach(f,index,w,mirror*through(a[0],b[0],c[0],u),through(a[1],b[1],c[1],u),through(a[2],b[2],c[2],u),edged(f,pointing,leading),0,0,s.open??.9)
}
const cuts={
  // from over the right shoulder down across the body
  fore:{hands:[[-.60,.74,-.10],[-.06,.46,.50],[.46,.36,.16]],at:[.05,.12,1],way:[.92,-.34,0],back:2.2,on:1.75},
  // and back again, rising out to the right
  back:{hands:[[.26,.46,.34],[-.12,.46,.52],[-.62,.66,.06]],at:[-.05,.12,1],way:[-.90,.40,0],back:1.75,on:1.75},
  // level and wide, for the turning finish
  wide:{hands:[[-.62,.52,-.06],[-.08,.42,.54],[.42,.36,.24]],at:[0,.06,1],way:[1,-.10,0],back:2.1,on:1.6},
  // straight down from overhead
  down:{hands:[[-.34,1.06,-.06],[-.20,.46,.52],[-.32,.00,.34]],at:[-.04,.02,1],way:[-.12,-1,0],back:2.45,on:1.0},
  // a knife cuts close and quick
  knife:{hands:[[-.50,.66,.10],[-.02,.46,.52],[.34,.32,.32]],at:[.02,.08,1],way:[.88,-.36,0],back:1.7,on:1.5},
  // the other shoulder is already forward, so this one starts further out in front
  second:{hands:[[-.54,.60,.34],[-.02,.44,.54],[.32,.30,.36]],at:[.02,.08,1],way:[.88,-.36,0],back:1.5,on:1.5},
  cross:{hands:[[-.66,.98,-.04],[-.08,.52,.56],[.34,.24,.34]],at:[.02,.05,1],way:[.72,-.68,0],back:2.1,on:1.3}
}

// A small set of string vertices at the nock are pulled back as one. They
// belong to this particular bow, so different archers can draw independently.
const strings=new WeakMap()
function drawString(weapon,amount,at){
  if(!weapon)return
  let data=strings.get(weapon)
  if(!data){
    if(!amount)return
    const attr=weapon.children.find(c=>c.isMesh)?.geometry.attributes.position
    if(!attr)return
    const knots=[]
    for(let i=0;i<attr.count;i++){
      const z=attr.getZ(i)
      if(Math.abs(attr.getY(i))<.016&&Math.abs(z+.282)<.014)knots.push([i,z])
    }
    data={attr,knots,amount:0}
    strings.set(weapon,data)
  }
  if(amount===data.amount&&!at)return
  if(at){data.rest??=data.knots.map(([i])=>[data.attr.getX(i),data.attr.getY(i)]);data.knots.forEach(([i,z],n)=>data.attr.setXYZ(i,data.rest[n][0]+at.x,data.rest[n][1]+at.y,z+.282+at.z))}
  else for(const [n,[i,z]] of data.knots.entries())data.rest?data.attr.setXYZ(i,...data.rest[n],z-amount):data.attr.setZ(i,z-amount)
  data.attr.needsUpdate=true
  data.amount=amount
}

// Height of the planted sole. The boot bottom is an ellipse, allowing its
// support point to be found analytically even when the ankle is rolling.
function sole({leg,shin,ankle}){
  leg.updateMatrix()
  shin.updateMatrix()
  ankle.updateMatrix()
  const e=basis.multiplyMatrices(leg.matrix,shin.matrix).multiply(ankle.matrix).elements
  return e[13]-.133*e[5]+.055*e[9]-hypot(.154*e[1],.225*e[9])
}

// Recover both ankle targets after displacing the hips. Rear heel lift frees
// the last part of a lunge. Preserve active gait as a character runs through it.
function plant(f,w,step,lift,width,lead,dx,dz,sink){
  for(let i=0;i<2;i++){
    const front=i===lead,side=i?1:-1
    const {leg,shin,ankle}=f.limbs[i]
    const up=front?lift:max(0,dz)*.24
    const across=side*(.056+width)-dx
    const forward=-side*.066+(front?step:-.036)-dz
    if(!shin||!ankle){
      turn(leg,w,-forward*.97-up*.8,0,across*1.15)
      continue
    }
    const thigh=-shin.position.y,calf=-ankle.position.y
    // The leg has non-uniform scale above the knee. Its ankle traces an
    // ellipse in the upper leg's coordinates. Solve for cos(knee) directly.
    const sy=leg.scale.y
    const drop=leg.position.y-sink-up-.133*sy
    const roll=atan2(across,drop),fall=hypot(across,drop)
    const span=clamp(hypot(forward,fall),.16,(thigh+calf)*sy-.0004)
    const a=calf*calf*(sy*sy-1),b=2*sy*sy*thigh*calf
    const c=thigh*thigh*sy*sy+calf*calf-span*span
    const knee=acos(clamp(-2*c/(b+Math.sqrt(max(0,b*b-4*a*c))),-1,1))
    const pitch=atan2(-forward,fall)-atan2(calf*sin(knee),sy*(thigh+calf*cos(knee)))
    turn(leg,w,pitch,0,roll,'ZXY')
    turn(shin,w,knee,0,0)
    inv.copy(leg.quaternion).multiply(shin.quaternion).invert()
    rot.setFromEuler(angle.set(front?-up*.64:up*3,-side*(front ? .095:.32),0,'YXZ'))
    ankle.quaternion.slerp(rot.premultiply(inv),w)
  }
}

// Remember how each weapon hangs, before the arms are moved.
function grip({body,limbs}){
  for(let i=0;i<2;i++){
    const {weapon,arm,elbow}=limbs[i]
    if(!weapon)continue
    const held=restTool[i].copy(body.quaternion).multiply(arm.quaternion)
    if(elbow)held.multiply(elbow.quaternion)
    held.multiply(weapon.quaternion)
  }
}

function hero(f,p,action,variant,move){
  const finisher=variant===2;variant&=1
  const {rig,body,head,cape,cls}=f
  const bow=cls===2,rogue=cls===3,staff=cls>=4&&cls<=7
  const guard=action===3,heal=action===4,area=action===2,power=action===1
  const reverse=rogue&&variant===1,sign=reverse?-1:1
  const fire=bow||guard||heal?ease(bow?.37:.247,.49,p):lash(cls===1||cls===8?.31:cls===0?.29:.25,.485,p),sweep=bow||guard||heal?ease(.485,.73,p):carry(.485,.86,p)
  const w=ease(0,.257,p)*(1-ease(.673,1,p))
  const melee=cls<2||cls===8,settle=melee&&!guard&&!heal?pulse(.465,.54,.86,p):0
  const track=(wind,strike,end)=>mix(mix(wind,strike,fire),end,sweep)
  const blow=melee&&!guard&&!heal
  const push=guard||heal ? .05:staff||bow ? .09:rogue ? .3:power||area ? .36:.28
  const drive=track(melee?-.15:-.1,push,push*.72)
  const stand=w*(1-.87*f.gait)
  const crouch=guard ? .149:heal ? .04:rogue ? .184:staff||bow ? .057:.117
  // A blow is stepped into: the lead foot lifts with the wind-up and lands
  // just ahead of the weapon.
  const step=ease(blow ? .235:.135,blow ? .45:.412,p)*(1-ease(.72,.991,p))
  const lift=pulse(blow ? .15:.129,blow ? .33:.27,blow ? .46:.424,p)*(blow?1.7:1)+pulse(.705,.83,1,p)
  const lead=reverse?1:0
  rig.position.z=drive*stand*rig.scale.z
  const slide=sign*track(-.058,.039,.027)
  const sink=crouch*track(melee ? .7:.92,1,.82)+.05*settle
  rig.position.x=slide*stand*rig.scale.x
  // Height loss follows the cosine of the joint bend, not the rotation
  // weight itself. Single-piece NPC legs get the step but very little drop.
  const bend=f.limbs[0].shin ? .22+.78*stand : .13
  rig.position.y-=sink*stand*bend*rig.scale.y
  plant(f,stand,step*push*(blow?1.7:1.3)-(blow ? .04*lift:0),.106*lift,guard ? .115:area ? .094:.055,lead,slide,drive,sink)

  const u=fire+sweep,turning=cls===0&&variant===1&&!power&&!area&&!finisher&&!move
  let twist=sign*track(melee?-.86:-.62,.6,area?1.2:melee?1.02:.88)
  if(turning)twist=through(.72,-.12,-.86,u)
  let lean=track(melee?-.2:-.133,.27,.206)+.1*settle,roll=sign*track(-.076,-.018,-.148)
  if(guard){twist=rogue ? .18:-.46;lean=.21;roll=-.043}
  else if(heal){twist=.072;lean=track(.165,-.157,-.093);roll=.048}
  else if(bow){twist=track(.75,.98,.714);lean=area?-.17:variant&&action===0?.1:-.07;roll=variant&&action===0?-.1:.046}
  else if(staff){
    twist=track(.34,-.412,-.59)
    lean=track(-.13,area?-.098:.14,.044)
    roll=track(.087,-.054,-.073)
  }else if(rogue){lean+=.198;twist*=1.12}
  else if(cls===1){twist*=.81;lean+=.05}
  grip(f)
  turn(body,w,lean,twist,roll,'YXZ')
  chest.copy(rot)
  turn(head,w,-lean*.81-(heal||area&&bow ? .184:0),-twist*.81,-roll*.65)
  turn(cape,w,.26+.34*fire+.16*lift,-twist*.44,-twist*.18)
  if(guard||heal){
    if(heal){
      // Gather at the sternum, then open up above the brow.
      reach(f,0,w,track(-.43,-.72,-.77),track(.328,.921,.74),.345,
        staff||bow ? .074:.46,bow ? .234:-.483,staff ? .083:.48)
      reach(f,1,w,track(.091,.37,.56),track(.505,1.09,.91),.384,
        rogue ? .29:0,.31,rogue?-.47:-.08)
    }else if(rogue){
      reach(f,0,w,-.236,.404,.69,.385,.42,-.94)
      reach(f,1,w,.246,.442,.576,.288,-.29,1.07)
    }else{
      reach(f,0,w,-.681,.411,.025,staff||bow ? .076:.48,-.45,.376)
      // A shield is braced against impact, a caster's palm thrown forward.
      reach(f,1,w,track(.28,.068,.14),.47,track(.454,.76,.683),-.126,.063,.076)
    }
    return
  }
  if(bow){
    // Side-on draw, then the string springs clear and the pulling elbow folds.
    const draw=ease(.075,.372,p),release=ease(.445,.513,p)
    const pull=draw*(1-release)
    const elevation=area ? .318:power ? .105:.036
    const bx=variant?-.144:-.104,by=.68+elevation*.58,bz=.892-elevation*.22
    const distance=.282+.438*draw
    reach(f,0,w,bx,by,bz,-elevation,0,variant&&action===0?-.66:variant ? .068:-.042,.19)
    reach(f,1,w,bx+release*.487,by-distance*sin(elevation)-.054+release*.14,
      bz-distance*cos(elevation)-.125*release,0,0,0,2.6)
    f.pulling=.438*pull*w;drawString(f.limbs[0].weapon,f.pulling)
    return
  }
  if(staff){
    // Distinct silhouettes for the elemental, occult, radiant and wild paths.
    const high=area||cls===6&&!power
    const occult=cls===5,wild=cls===7
    if(variant){
      // The off beat is led by the staff: its head dips at the target while
      // the free hand draws back.
      reach(f,0,w,track(-.5,-.2,-.34),track(high?.86:.62,high?.8:.56,.46),track(.02,.72,.5),
        track(-.34,wild?1.32:1.08,.72),track(-.5,wild ? .3:-.02,occult ? .7:.24),occult?-.3:.06)
      reach(f,1,w,track(.3,.62,.6),track(.52,.36,.34),track(.6,-.12,-.02),0,0,0,.8)
      return
    }
    const tilt=-.13
    const height=high?1.09:occult ? .412:wild ? .354:power ? .947:.735
    reach(f,0,w,track(-.59,-.687,-.76),track(.56,height,height-.144),
      track(.31,.043,-.058),track(.14,high ? .08:wild ? .65:.29,.21),
      track(-.28,-.64,-.69),.186+tilt)
    reach(f,1,w,track(power ? .61:.32,high ? .39:.059,occult ? .144:wild?-.33:.18),track(occult ? .91:power ? .812:.377,high?1.097:wild ? .295:.706,high ? .876:wild ? .683:.498),
      track(power ? .209:.314,high ? .539:.79,high ? .342:occult ? .291:.586),0,0,0,occult ? .87:.43)
    return
  }
  if(rogue){
    // The hands trade lead on successive cuts. Twin Cut follows with the other blade at once.
    const a=reverse?1:0,b=1-a,twin=area||power
    cut(f,a,w,u,cuts.knife,sign)
    if(twin){
      const late=lash(.33,.56,p)+carry(.56,.88,p)
      cut(f,b,w,late,cuts.second,-sign)
    }else{
      // The other blade waits by the ribs, point towards the foe.
      pointing.set(sign*track(-.10,.10,.18),.42,.9);leading.set(sign*.5,-.8,0)
      reach(f,b,w,sign*track(.24,.36,.40),track(.40,.28,.26),track(.38,.10,.04),edged(f,pointing,leading),0,0,.8)
    }
    return
  }
  // Shield arm counterbalances a descending hammer, a sword cut or an axe cast.
  const hammer=cls===1,axe=cls===8
  const high=(hammer?!(variant&&action===0):area&&cls===0||axe&&variant&&!power)||move==='slam'||move==='leap'
  const wide=power||axe&&area||finisher
  cut(f,0,w,u,high?cuts.down:turning?cuts.back:wide?cuts.wide:cuts.fore)
  if(turning)reach(f,1,w,through(.52,.60,.44,u),through(.16,.26,.34,u),through(.02,-.08,.34,u),-.05,through(.9,1.0,.5,u),-.1)
  // The shield swings low and behind, out of the way of the blade that follows it.
  else reach(f,1,w,track(.134,.60,.56),track(.463,.22,.12),
    track(.574,-.05,-.30),-.082,track(.22,.98,1.30),-.128)
}

// Whole-body flourishes layered over a weapon's own strike. A chain ends on
// one, and the bigger abilities ask for one by name.
function flourish(f,p,move){
  const {rig,body,head,cape}=f,sy=rig.scale.y
  if(move==='spin'){
    const turned=ease(.1,.66,p),a=-2*PI*turned,low=pulse(.04,.3,.86,p)
    rig.rotation.y=a
    // Turn about the body, not the lunge.
    const x0=rig.position.x,z0=rig.position.z
    rig.position.x=x0*cos(a)+z0*sin(a);rig.position.z=z0*cos(a)-x0*sin(a)
    body.rotation.z+=.12*low
    if(cape)cape.rotation.x+=.62*low
  }else if(move==='leap'||move==='slam'){
    const air=pulse(.1,.31,.5,p),rise=move==='leap'?.86:.34
    rig.position.y+=sy*rise*air
    body.rotation.x+=-.3*pulse(.06,.27,.46,p)+.3*pulse(.4,.52,.86,p)
    head.rotation.x-=.16*pulse(.4,.52,.86,p)
    for(let i=0;i<2;i++){
      const {leg,shin,ankle}=f.limbs[i],k=air*(i?1:.62)
      leg.rotation.x-=.95*k
      if(shin)shin.rotation.x+=1.5*k
      if(ankle)ankle.rotation.x-=.3*k
    }
    if(cape)cape.rotation.x+=.75*air
  }else if(move==='channel'){
    // Both hands gather overhead, heels leave the ground.
    const w=ease(0,.24,p)*(1-ease(.72,1,p)),shake=.03*sin(p*90)*w
    turn(body,w,-.24+shake,.05,0);turn(head,w,-.34,0,0);chest.copy(body.quaternion)
    reach(f,0,w,-.42,1.08,.2,.1,0,-.3,.8)
    reach(f,1,w,.42,1.12,.2,0,0,0,.8)
    rig.position.y+=sy*.16*w
    if(cape)cape.rotation.x+=.4*w
  }else if(move==='power'){
    // A deep draw with one knee low, that rocks the archer back.
    const w=ease(0,.22,p)*(1-ease(.72,1,p)),kick=pulse(.46,.53,.82,p),still=w*(1-f.gait)
    rig.position.z-=.1*rig.scale.z*kick
    if(f.limbs[0].shin){
      rig.position.y-=sy*.2*still
      plant(f,still,.34,0,.05,1,rig.position.x/rig.scale.x,rig.position.z/rig.scale.z,-rig.position.y/sy)
    }
    body.rotation.x-=.12*w+.16*kick;head.rotation.x+=.06*w
    if(cape)cape.rotation.x+=.45*kick
  }else if(move==='cross'){
    // Both blades start wide and high, then scissor through the same point.
    const w=ease(0,.257,p)*(1-ease(.673,1,p)),go=lash(.26,.485,p),out=carry(.485,.84,p)
    const t=(a,b,c)=>mix(mix(a,b,go),c,out),hop=pulse(.12,.3,.47,p)
    turn(body,w,t(-.2,.42,.5),0,0);turn(head,w,t(.1,-.34,-.4),0,0);chest.copy(body.quaternion)
    for(let i=0;i<2;i++){
      const s=i?1:-1
      cut(f,i,w,go+out,cuts.cross,-s)
    }
    rig.position.y+=sy*.3*hop
    for(let i=0;i<2;i++){const {leg,shin}=f.limbs[i];leg.rotation.x-=.7*hop;if(shin)shin.rotation.x+=1.2*hop}
    if(cape)cape.rotation.x+=.6*hop
  }else if(move==='burst'){
    // Gather power overhead in both hands, then drive the staff at the foe.
    const w=ease(0,.257,p)*(1-ease(.673,1,p)),go=lash(.29,.485,p),out=carry(.485,.86,p)
    const t=(a,b,c)=>mix(mix(a,b,go),c,out),rise=pulse(.1,.32,.52,p),radiant=f.cls===6
    turn(body,w,t(-.26,radiant?-.06:.3,.12),t(-.3,.24,.1),0)
    turn(head,w,t(-.1,-.2,-.08),t(.24,-.2,-.08),0);chest.copy(body.quaternion)
    const pitch=radiant?t(-.2,.1,.05):t(-.7,1.42,1.1)
    reach(f,0,w,t(-.26,radiant?-.2:-.12,-.2),t(1.06,radiant?1.16:.6,.5),t(.24,radiant ? .42:.82,.6),pitch,0,0,.8)
    reach(f,1,w,t(.26,radiant ? .5:.16,.24),t(1.0,radiant?1.12:.46,.4),t(.3,radiant ? .4:.56,.42),0,0,0,.8)
    rig.position.y+=sy*(radiant ? .3:.14)*rise
    if(cape)cape.rotation.x+=.5*rise+.4*pulse(.42,.52,.85,p)
  }
}
const endings=['spin','slam','power','cross','burst','burst','burst','spin','slam']

// A tucked shoulder roll. The hips stay near the ground and the feet come
// round in time to run out of it.
export function roll(model,p){
  const f=model.userData.rig,{rig,body,head,limbs,cape}=f
  layered.add(f)
  const tuck=pulse(0,.24,.98,p),a=2*PI*ease(.04,.88,p)
  turn(body,tuck,.95,0,0);turn(head,tuck,.62,0,0)
  if(cape)turn(cape,tuck,.25,0,0)
  for(let i=0;i<2;i++){
    const {leg,shin,ankle,arm,elbow}=limbs[i],s=i?1:-1
    turn(leg,tuck,-1.7-.2*i,0,s*.12);turn(shin,tuck,2.05,0,0);turn(ankle,tuck,.3,0,0)
    turn(arm,tuck,-1.0,0,s*.35);turn(elbow,tuck,-1.2,0,0)
  }
  // Pivot at the middle of the tucked body.
  const c=.97*rig.scale.y,drop=.53*tuck*rig.scale.y,y0=rig.position.y
  rig.rotation.x=a
  rig.position.y=y0+c-c*cos(a)-drop
  rig.position.z=-c*sin(a)
}

// Tells a player can read with the sound off. Each eases in and out by itself.
export const slamLead=.2
function bearing(f,stance,time,share=1){
  const {kind,start,length}=stance,q=(time-start)/(length||1)
  if(q<0||q>=1)return
  const {rig,body,head,tail,legs,jaw,shard,limbs}=f,sy=rig.scale.y,sz=rig.scale.z,age=time-start
  const w=share*ease(0,.16,q)*(1-ease(kind==='brace'?.95:.86,1,q))
  if(kind==='slam'){
    // Rears up and comes down. The blow lands `slamLead` seconds in.
    const up=share*pulse(0,.55*slamLead,slamLead,age),down=share*ease(.55*slamLead,slamLead,age)*(1-ease(.45,1,q))
    body.rotation.x+=-.34*up+.36*down;head.rotation.x+=-.26*up+.24*down
    rig.position.y+=sy*(.12*up-.075*down);rig.position.z+=sz*(-.08*up+.16*down)
    if(jaw)jaw.rotation.x+=.5*up+.3*down
    if(tail)tail.rotation.x+=-.3*up+.35*down
    if(legs)for(const i of [1,3]){legs[i].rotation.x+=-.85*up+.2*down;legs[i].position.y+=.2*up}
    else if(limbs)for(let i=0;i<2;i++){limbs[i].arm.rotation.x+=-2.2*up-.95*down;limbs[i].arm.rotation.z+=(i?1:-1)*(.3*up-.12*down)}
    return
  }
  if(!legs){
    // Two-legged keepers use the same four words.
    if(kind==='brace'){body.rotation.x+=.34*w;body.rotation.y-=.5*w}
    else if(kind==='charge'){body.rotation.x+=.42*w}
    else if(kind==='stunned'){body.rotation.x+=.5*w;head.rotation.x+=.4*w;head.rotation.z+=.16*sin(age*3)*w;rig.position.y-=.1*sy*w}
    else if(kind==='roar'){body.rotation.x-=.34*w;head.rotation.x-=.5*w;if(limbs)for(let i=0;i<2;i++)limbs[i].arm.rotation.z+=(i?1:-1)*.8*w}
    return
  }
  if(kind==='brace'){
    // Near shoulder drops, haunches rise, one paw rakes the ground.
    const paw=Math.max(0,sin(age*7.2)),tremble=.012*sin(age*41)*ease(.5,1,q)
    body.rotation.x+=(.3+tremble)*w;body.rotation.z+=.24*w
    rig.position.y-=.1*sy*w;rig.position.z-=.2*sz*ease(.1,.9,q)*w
    head.rotation.x+=.12*w;head.rotation.z-=.18*w
    if(jaw)jaw.rotation.x+=.2*w
    legs[1].rotation.x+=(-.55*paw+.3)*w;legs[1].position.y+=.12*paw*w
    legs[3].rotation.x-=.36*w;legs[0].rotation.x-=.3*w;legs[2].rotation.x-=.3*w
    if(tail)tail.rotation.x-=.3*w
  }else if(kind==='charge'){
    body.rotation.x+=.16*w;head.rotation.x+=.34*w;head.rotation.z+=.08*sin(age*9)*w
    if(jaw)jaw.rotation.x+=.12*w
  }else if(kind==='stunned'){
    // Down on the haunches, chest open, head rolling. The shard beats.
    const loll=sin(age*2.6)
    body.rotation.x-=.36*w;body.rotation.z+=.09*loll*w
    rig.position.y-=.15*sy*w
    head.rotation.x+=(.18+.07*sin(age*3.7))*w;head.rotation.z+=.34*loll*w;head.rotation.y+=.2*sin(age*1.9)*w
    if(jaw)jaw.rotation.x+=.42*w
    legs[0].rotation.x-=.85*w;legs[2].rotation.x-=.85*w
    legs[1].rotation.x+=.18*w;legs[3].rotation.x+=.18*w
    legs[1].rotation.z-=.2*w;legs[3].rotation.z+=.2*w
    if(shard)shard.scale.setScalar(1+(.32+.24*sin(age*8))*w)
  }else if(kind==='roar'){
    const up=ease(.04,.36,q)*(1-ease(.78,1,q)),blast=pulse(.3,.46,.88,q),shake=.022*sin(age*52)*blast
    body.rotation.x-=.5*up;rig.position.y+=.17*sy*up
    head.rotation.x+=-.24*up+shake;head.rotation.y+=.2*sin(age*5)*blast
    if(jaw)jaw.rotation.x+=.62*blast+shake
    legs[0].rotation.x+=.48*up;legs[2].rotation.x+=.48*up
    legs[1].rotation.x-=.5*up;legs[3].rotation.x-=.24*up
    if(tail)tail.rotation.x+=.5*up
    if(shard)shard.scale.setScalar(1+.3*blast)
  }
}

// Wolves leap for the throat, boars hook upwards, raptors rake with the
// leading claws. A drake folds and drives both wings as its head comes down.
function creature(f,p,variant){
  const {rig,body,head,tail,legs,limbs,wings,kind}=f
  variant&=1
  const boar=kind===1,raptor=kind===2,dragon=kind===4
  const side=variant?-1:1
  const w=ease(0,.274,p)*(1-ease(.65,1,p))
  const strike=lash(.24,.49,p),follow=carry(.485,.8,p)
  const track=(a,b,c)=>mix(mix(a,b,strike),c,follow)
  const size=rig.scale.z>1.9 ? .65:1
  rig.position.z=rig.scale.z*size*w*track(-.136,boar ? .386:.291,.197)
  rig.position.x=rig.scale.x*w*side*track(-.06,.047,.082)
  if(limbs){
    // A stone sentinel leads with the shoulder. The other hand anchors it.
    const a=variant?1:0,b=1-a
    turn(body,w,track(-.22,.324,.281),side*track(-.54,.584,.742),-.112*side)
    turn(head,w,-.08,-side*track(-.398,.467,.531),.059*side)
    turn(limbs[a].arm,w,track(-2.38,-1.478,-.813),side*track(-.64,.06,.13),-side*.159,'YXZ')
    turn(limbs[b].arm,w,track(-.91,.29,.27),side*.18,.24*side)
    turn(limbs[a].leg,w,-.32,-side*.126,-side*.097)
    turn(limbs[b].leg,w,.286,side*.121,side*.066)
    rig.position.y+=rig.scale.y*w*track(.035,-.092,-.052)
    return
  }
  const leap=pulse(.186,.419,.674,p)*(boar ? .044:dragon ? .152:raptor ? .205:.162)
  const crouch=.088*pulse(0,.172,.332,p)+.084*pulse(.501,.669,1,p)
  rig.position.y+=rig.scale.y*(leap-crouch)
  const tilt=boar?track(.276,-.194,-.088):track(-.221,raptor ? .369:.231,.157)
  turn(body,w,tilt,side*track(-.22,.073,.206),side*track(.145,-.058,-.124))
  turn(head,w,boar?track(.327,-.324,-.157):track(-.159,.187,-.11),
       side*track(.329,-.102,-.315),side*track(.135,-.16,-.229))
  turn(tail,w,track(.143,-.187,-.046),side*track(.273,-.411,-.684),0)
  for(let i=0;i<4;i++){
    const front=i%2===1,s=i<2?-1:1
    const rake=raptor&&front
    const pitch=rake?track(-1.81,-1.152,.293):front?track(.17,-.638,.327):track(-.174,.57,.182)
    turn(legs[i],w,pitch+s*.088*side,s*.074,s*(rake ? .35:.126))
    if(front&&!boar)legs[i].position.y+=w*(.114*strike-.098*follow)
  }
  // Open for the bite, and shut on it.
  if(f.jaw)f.jaw.rotation.x+=.72*pulse(.1,.38,.5,p)+.1*pulse(.5,.6,.8,p)
  if(wings)for(let i=0;i<2;i++){
    const s=i?1:-1
    turn(wings[i],w,track(.08,.259,.061),s*track(.633,-.38,.21),s*track(.674,-.642,-.273))
  }
}

function recoil(f,h,variant,power=1){
  const {rig,head,body}=f,s=variant&1?1:-1
  const jolt=pulse(0,.174,.794,h),rebound=pulse(.302,.692,1,h)
  const shock=(jolt-.23*rebound)*(rig.scale.y>2 ? .5:1)*power
  rig.position.z-=rig.scale.z*.185*shock
  rig.position.x+=rig.scale.x*.041*s*shock
  rig.position.y-=rig.scale.y*.063*rebound
  body.rotation.x-=.35*shock
  body.rotation.z+=.103*s*shock
  body.rotation.y-=.26*s*shock
  head.rotation.x-=.202*(pulse(.025,.245,.74,h)-.72*rebound)
  head.rotation.y+=.17*s*shock
  if(f.cape)f.cape.rotation.x+=.231*rebound
  if(f.jaw)f.jaw.rotation.x+=.4*jolt
  if(f.wings)for(let i=0;i<2;i++)f.wings[i].rotation.z+=(i?1:-1)*.367*shock
}

// Ground a fall using actual mesh vertices. Only falling actors pay for this
// support query. Work in model-local space so slopes, boss scales and the
// surrounding scene's transform never feed back into the next frame.
const matrices=[new Matrix4()]
// A sculpted body bends with its joints, so a few hundred of its points are
// posed and measured. The caller has brought the joints up to date.
const spot=new Vector3(),stand=new Vector3(),grown=new Vector3()
let ground0=0,tall0=1
function lowest(mesh){
  const n=mesh.geometry.attributes.position.count,step=Math.max(1,Math.floor(n/240));let low=Infinity
  for(let j=0;j<n;j+=step){mesh.getVertexPosition(j,spot).applyMatrix4(mesh.matrixWorld);low=min(low,spot.y)}
  return (low-ground0)/tall0
}
function bottom(node,level=1){
  if(node.isSprite||node.name==='cape')return Infinity
  if(node.isSkinnedMesh)return node.visible?lowest(node):Infinity
  const matrix=matrices[level]??=new Matrix4()
  node.updateMatrix()
  const e=matrix.multiplyMatrices(matrices[level-1],node.matrix).elements
  let low=Infinity
  const place=node.geometry?.attributes.position,a=place?.array
  if(a&&!(node.isMesh&&!node.visible)){if(place.normalized||place.isInterleavedBufferAttribute)for(let j=0;j<place.count;j++)low=min(low,e[1]*place.getX(j)+e[5]*place.getY(j)+e[9]*place.getZ(j)+e[13])
  else for(let j=0;j<a.length;j+=3){
    const y=e[1]*a[j]+e[5]*a[j+1]+e[9]*a[j+2]+e[13]
    if(y<low)low=y
  }}
  for(const child of node.children)low=min(low,bottom(child,level+1))
  return low
}

function fall(f,d,variant){
  const {rig,body,head,legs,limbs,tail,wings,cape}=f
  const s=variant&1?1:-1,beast=f.beast
  const wind=pulse(0,.154,.47,d),buckling=pulse(.114,.418,.741,d)
  const rest=ease(.151,.758,d),bounce=pulse(.758,.824,.976,d)
  const down=rest-.047*bounce
  const w=ease(0,.47,d)
  turn(body,w,.42*buckling+.049,s*.073,s*.062)
  turn(head,w,.229+wind*.233,s*.403,-s*.16)
  body.rotation.x-=.279*wind
  if(legs){
    // Fold paws beneath the chest as the flank meets the ground.
    rig.rotation.z=s*(1.431*down+.132*wind)*(wings ? .38:1)
    rig.rotation.x=down*.109
    for(let i=0;i<4;i++){
      const side=i<2?-1:1
      turn(legs[i],w,i%2===1?-1.079:1.089,.154*side,.176*side)
    }
    turn(tail,w,.151,s*.54,.24)
    if(wings)for(let i=0;i<2;i++){
      const side=i?1:-1
      turn(wings[i],w,-.066,side*1.076,-side*.342)
    }
  }else{
    rig.rotation.x=-1.599*down-.115*wind
    rig.rotation.z=s*(.104*down+.073*wind)
    if(cape)turn(cape,w,-.131,0,0)
    for(let i=0;i<2;i++){
      const {leg,shin,ankle,arm,elbow,weapon}=limbs[i],side=i?1:-1
      const bend=(i ? .298:.072)+.924*buckling
      turn(leg,w,-bend,.082*side,.173*side)
      turn(shin,w,1.72*bend,0,0)
      turn(ankle,w,-.74*bend,-.31*side,0)
      turn(arm,w,-.226-.311*wind,0,side*(i ? .827:.651))
      turn(elbow,w,-.114,0,-side*.157)
      if(weapon){
        inv.copy(body.quaternion).multiply(arm.quaternion)
        if(elbow)inv.multiply(elbow.quaternion)
        tool.setFromEuler(angle.set(.122,.041*side,-.354*side)).premultiply(inv.invert())
        weapon.quaternion.slerp(tool,w)
      }
    }
  }
  rig.position.z=mix(rig.position.z,-rig.scale.z*(legs ? .08:.737)*down,w)
  rig.position.x=mix(rig.position.x,-s*rig.scale.x*(legs ? .399:.161)*down,w)
  if(rig.parent){rig.parent.updateWorldMatrix(true,false);rig.updateMatrixWorld(true);ground0=stand.setFromMatrixPosition(rig.parent.matrixWorld).y;tall0=grown.setFromMatrixScale(rig.parent.matrixWorld).y||1}
  const low=bottom(rig)
  if(Number.isFinite(low))rig.position.y+=(-low+.063*rig.scale.y*bounce)*ease(0,.29,d)
}

// Most joint channels are authored by animateModel on every frame. Clear the
// extra channels we touch before sampling it, including after interrupted casts.
// Between fights. Heroes marked `idles` fall into small habits after standing a
// while, and `userData.gesture={kind:'triumph',start,length}` asks for a cheer.
// The weight eases, so walking off or striking never cuts one short with a jump.
const habits=['heft','stretch','gaze']
// Work with a tool, asked for by `userData.toil={kind,start,pace,...}` and repeated until it is taken away.
// harvest.js says how far off the work is (`gap`, from the hero to its face) and how the tool is made (`edge`:
// how far it cuts beside the haft, and how high up). The path of the tool is drawn first, so that the edge lands
// on the work at .46 of every `pace`. Both arms then follow the haft.
const S=.92   // the size of a tool in the hand
const armWas=new Quaternion(),elbowWas=new Quaternion(),want=new Vector3(),place=new Vector3(),miss=new Vector3(),lies=new Vector3()
// Brings a hand to a place on the haft, `along` pointing up it. The closed fingers sit off to one side of the
// wrist, and by how much depends on the arm, so it is found by trying, starting from where it was last time.
function take(f,i,w,to,axis,open){
  const l=f.limbs[i],p=l.palm,by=p.by||=new Vector3();armWas.copy(l.arm.quaternion);elbowWas.copy(l.elbow.quaternion);bare=true
  if(!p.busy)by.set(0,0,0)
  for(let n=p.busy?4:14;n>=0;n--){want.copy(to).add(by);reach(f,i,1,want.x,want.y,want.z,0,0,0,open);miss.copy(to).sub(palmAt(f,l,axis,lies));if(n)by.addScaledVector(miss,.6).clampLength(0,.2)}
  bare=false
  // As the haft swings past the line of the arm the wrist rolls over quickly, but never in one jump.
  if(p.turned&&p.busy)p.turned.rotateTowards(p.hand.quaternion,.38);else(p.turned??=new Quaternion()).copy(p.hand.quaternion)
  if(w<1){l.arm.quaternion.copy(armWas.slerp(l.arm.quaternion,w));l.elbow.quaternion.copy(elbowWas.slerp(l.elbow.quaternion,w))}
}
// `grip` is where the origin of the tool is, `right` and `left` how far up the haft each hand sits.
const gripAt=new Vector3(),up_=new Vector3(),lead_=new Vector3()
function wield(f,w,right,left,open=.9,open2=.8){
  const keen=f.keen;f.keen=-1;const q=edged(f,up_,lead_);f.keen=keen;up_.normalize()
  f.using=w;const t=f.tool??={turn:new Quaternion(),at:0};t.turn.copy(q);t.at=right*S
  take(f,0,w,place.copy(gripAt).addScaledVector(up_,right*S),up_,open)
  if(left!=null){f.limbs[1].palm.loose=false;take(f,1,w,place.copy(gripAt).addScaledVector(up_,left*S),up_,open2)}
}
// A curve through where the hands are drawn back, a point on the way, and where the blow lands.
const bend=(a,b,c,u)=>a*(1-u)*(1-u)+2*b*u*(1-u)+c*u*u
const strokes={
  // Felling: from over the right shoulder round into the trunk, a little downwards.
  chop:{at:[-.84,.02,.52],way:[.52,-.26,.84],back:1.75,lift:.6,from:[-.28,.52,.2],by:[-.30,.44,.42],slide:[.30,.02],low:-.21,z:[.2,.62],high:1.1},
  // A pick goes up over the head and comes straight down.
  mine:{at:[-.38,-.1,.95],way:[.02,-1,-.1],back:2.1,lift:0,from:[-.2,.84,.2],by:[-.16,.96,.58],slide:[.24,.04],low:-.19,z:[.24,.66],high:.72},
  // A smith's hammer: up beside the ear and down flat on the glowing bar. The other hand holds the tongs.
  smith:{at:[.3,-.04,.95],way:[.02,-1,-.06],back:1.72,lift:.12,from:[-.46,.68,.3],by:[-.46,.5,.66],slide:[0,0],low:null,z:[.16,.6],high:1}
}
// The crafts and the skinning knife. Heights are for a hero of the usual build; the stands in stations.js
// are made to the same measure and grow with the hero. `o.phase` counts the strokes, one for each whole number.
const other=(f,w,x,y,z,ax,ay,az,open=.8,loose=false)=>{f.limbs[1].palm.loose=loose;take(f,1,w,place.set(x,y,z),up_.set(ax,ay,az).normalize(),open)}
const crafts={
  // A plane driven along the plank, both hands on it, then drawn back with its nose lifted.
  carve(f,w,q,level,age){
    const push=ease(.1,.52,q),back=ease(.6,1,q),u=push*(1-back),lift=pulse(.56,.76,1,q),x=mix(-.38,.06,u)
    plant(f,w,.26,0,.1,1,.06-.12*u,0,.09);f.rig.position.y-=f.rig.scale.y*.09*w;f.rig.position.x+=(.06*u-.03)*f.rig.scale.x*w
    turn(f.body,w,.34,mix(-.34,.2,u),mix(.05,-.05,u),'YXZ');turn(f.head,w,.1,mix(.1,.02,u),0);chest.copy(f.body.quaternion)
    const y=level(1.1)+.05*lift
    up_.set(-.24*lift,1,0);lead_.set(1,.24*lift,0);gripAt.set(x,y+.146,.47)
    wield(f,w,0,null,1.2)
    other(f,w,x+.235,y+.156+.05*lift,.48,-.1,.1,1,1.1)
  },
  // The needle goes down through the cloth, and the thread is drawn out in one long pull.
  sew(f,w,q,level,age,o){
    const dip=pulse(.04,.16,.3,q),pull=ease(.28,.6,q)*(1-ease(.76,1,q)),n=Math.floor(o.phase||0)%5,x=-.06+.035*(n-2)*(1-pull)
    plant(f,w,.2,0,.06,1,0,0,.07);f.rig.position.y-=f.rig.scale.y*.07*w
    turn(f.body,w,.36-.12*pull,-.16*pull,0,'YXZ');turn(f.head,w,.2-.1*pull,-.12*pull,0);chest.copy(f.body.quaternion)
    const y=level(1.08)
    up_.set(mix(.2,-.62,pull),mix(-1,.5,pull),mix(.3,.5,pull)+.2*pull*(1-pull)*4);lead_.set(-1,0,-.2)
    gripAt.set(mix(x,-.46,pull),y+mix(.2,.66,pull)-.07*dip+.1*pull*(1-pull)*4,mix(.45,.32,pull)+.14*pull*(1-pull)*4)
    wield(f,w,0,null,mix(1,1.3,pull))
    other(f,w,.2-.02*pull,y+.055,.46,1,.05,-.35,1.1,true)
  },
  // Round and round with a long spoon. Now and then a pinch of something goes in.
  cook(f,w,q,level,age,o){
    const a=q*PI*2,cx=sin(a),cz=cos(a),pinch=pulse(.04,.3,.62,((o.phase||0)/4)%1),rub=sin(age*21)*.012*ease(.7,1,pinch)
    plant(f,w,.22,0,.08,1,-.02*cx,.02*cz,.06);f.rig.position.y-=f.rig.scale.y*.06*w
    turn(f.body,w,.26+.03*cz,.05+.07*cx,.02*cx,'YXZ');turn(f.head,w,.16-.05*pinch,.06*cx+.16*pinch,0);chest.copy(f.body.quaternion)
    // From the bowl of the spoon, deep in the pot, up to the hand.
    gripAt.set(-.13+.075*cx,level(1.34)+.012*sin(a*2),.5+.06*cz)
    up_.set(gripAt.x-(.02+.15*cx),gripAt.y-level(.8),gripAt.z-(.66+.12*cz)).normalize();lead_.set(-1,0,0)
    wield(f,w,0,null,1.1)
    other(f,w,mix(.36,.2,pinch)+rub,mix(level(1.06),level(1.42),pinch),mix(.34,.56,pinch),1,-.1,-.25,.9)
  },
  // A flask tipped over the neck of a bigger one, a slow count, and back upright.
  brew(f,w,q,level,age){
    const near_=ease(.06,.26,q)*(1-ease(.7,.94,q)),tip=ease(.2,.42,q)*(1-ease(.58,.84,q)),stir=(1-near_)*.016
    plant(f,w,.18,0,.05,1,0,0,.05);f.rig.position.y-=f.rig.scale.y*.05*w
    turn(f.body,w,.24+.04*near_,mix(-.1,.06,near_),0,'YXZ');turn(f.head,w,.12,mix(-.12,.08,near_),.05*tip);chest.copy(f.body.quaternion)
    const t=mix(.02,1.95,tip);up_.set(sin(t),cos(t),-.35);lead_.set(-cos(t),sin(t),0)
    // The mouth of the flask is .2 up from the hand, and it pours over the middle of the neck.
    want.set(.1,level(1.5)+.02,.53).addScaledVector(up_,-.2*S)
    gripAt.set(mix(-.3,want.x-.02,near_)+stir*cos(age*5),mix(level(1.46),want.y,near_)+.07*near_*(1-tip),mix(.44,want.z,near_)+stir*sin(age*5))
    wield(f,w,0,null,mix(.9,1.3,tip))
    other(f,w,.1,level(1.35),.53,0,1,0,1)
  },
  // On one knee beside the beast: one hand lifts the hide, the other draws the blade along under it.
  skin(f,w,q,level,age,o){
    const draw=ease(.1,.56,q)*(1-ease(.62,1,q)),back=pulse(.56,.8,1,q),pull=.05*draw
    plant(f,w,.34,0,.07,1,0,0,.46);f.rig.position.y-=f.rig.scale.y*.46*w
    turn(f.body,w,.6-.05*draw,mix(.1,-.2,draw),0,'YXZ');turn(f.head,w,.02,mix(-.04,.06,draw),0);chest.copy(f.body.quaternion)
    const y=level(o.high||.5)
    up_.set(mix(.5,.1,draw),-.34,.86);lead_.set(-.8,-.5,-.3)
    gripAt.set(mix(.0,-.34,draw),y+.1*back+.03*draw,mix(.5,.38,draw)-.05*back)
    wield(f,w,0,null,1)
    other(f,w,.24+.03*draw,y+.1+pull,.44-.4*pull,1,.25,-.5,1)
    if(f.cape)f.cape.rotation.x+=.42*w
  }
}
const at_=new Vector3(),way_=new Vector3()
function toil(f,w,time,o){
  const {rig,body,head,cape}=f,age=max(0,time-o.start),q=(o.phase??age/o.pace)%1,sy=rig.scale.y,sz=rig.scale.z
  const level=y=>(y-rig.position.y)/sy-body.position.y
  if(!f.limbs[0].palm)return
  if(o.kind==='fish'){
    // The cast: the rod goes back over the shoulder, whips forward and settles low over the water.
    const back=pulse(.02,.42,.66,age),whip=pulse(.5,.68,1.15,age),tug=pulse(0,.16,.8,time-(o.tug??-9)),sway=.025*sin(age*1.3)
    plant(f,w,.22,0,.05,1,0,-.03*tug,.04+.03*tug);rig.position.y-=sy*(.04+.03*tug)*w;rig.position.z=-.03*tug*sz*w
    turn(body,w,.05-.1*back+.1*whip-.16*tug,-.2-.25*back+.16*whip+sway,0,'YXZ');turn(head,w,.1+.08*tug,.14+.2*back,0);chest.copy(body.quaternion)
    const tilt=.98-1.25*back+.34*whip-.5*tug+sway          // from upright towards the water
    up_.set(.06-.1*back,cos(tilt),sin(tilt));lead_.set(-1,0,0)
    gripAt.set(-.15-.12*back,.1+.3*back+.1*tug,.3-.06*back+.03*whip-.03*tug)
    wield(f,w,-.03,.27,.8,.7)
    return
  }
  if(crafts[o.kind])return crafts[o.kind](f,w,q,y=>level(y*sy),age,o)
  const go=lash(.2,.46,q),off=ease(.6,1,q)
  if(o.kind==='forage'){
    // Down on one knee. The left hand gathers the stems, the sickle hooks round them and is drawn home.
    const sink=.44,z=clamp(o.gap/sz,.66,.9),aside=-sin(o.aside||0)*z,hook=go*(1-off),draw=ease(.42,.56,q)*(1-off),lift=pulse(.56,.72,.98,q)
    plant(f,w,.34,0,.07,1,0,0,sink);rig.position.y-=sy*sink*w
    turn(body,w,.62+.05*hook,-.12+.14*hook,0,'YXZ');turn(head,w,-.16,.06,0);chest.copy(body.quaternion)
    const y=level(.42)
    up_.set(mix(-.55,.12,hook),mix(.25,-.05,hook),1);lead_.set(1,-.1,-.2*hook)
    gripAt.set(aside+mix(-.44,-.1,hook)-.06*draw,y+mix(.16,0,hook),mix(z-.42,z-.36,hook)-.12*draw)
    wield(f,w,0,null,.9)
    // The gathering hand opens as it goes back for the next stems.
    f.limbs[1].palm.loose=q>.68||q<.1
    take(f,1,w,place.set(aside+.07+.1*lift,y+.2+.12*lift,z-.03-.14*lift),up_.set(0,1,.15).normalize(),.9)
    if(cape)cape.rotation.x+=.42*w
    return
  }
  // Drawn back, driven in, held for a moment while the edge bites, then pulled free and lifted away.
  const s=strokes[o.kind],deep=o.kind==='mine',forge=o.kind==='smith',u=go*(1-off),wind=1-u,free=go*off*(1-off)*4,jar=pulse(.455,.475,.56,q),E=(o.edge?.[0]??.27)*S,Y=(o.edge?.[1]??.64)*S
  const sink=forge?mix(.03,.08,u):deep?mix(.03,.14,u):mix(.06,.12,u),dz=mix(-.05,.09,u)
  plant(f,w,.3,.05*pulse(.16,.3,.46,q),.09,1,0,dz,sink);rig.position.y-=sy*sink*w;rig.position.z=dz*sz*w
  if(forge){turn(body,w,mix(.06,.34,u),mix(-.3,.04,u),mix(.05,-.03,u),'YXZ');turn(head,w,mix(.14,.06,u),mix(.24,.02,u),0)}
  else{turn(body,w,deep?mix(-.16,.42,u):mix(-.02,.2,u),deep?mix(-.16,.04,u):mix(-.82,.2,u),deep?0:mix(.06,-.05,u),'YXZ');turn(head,w,deep?mix(.12,-.16,u):mix(.04,-.08,u),deep?mix(.1,-.02,u):mix(.6,-.3,u),0)}
  chest.copy(body.quaternion)
  at_.fromArray(s.at).normalize();way_.fromArray(s.way);way_.addScaledVector(at_,-way_.dot(at_)).normalize()
  const t=-s.back*wind
  up_.copy(at_).multiplyScalar(cos(t)).addScaledVector(way_,sin(t));lead_.copy(way_).multiplyScalar(cos(t)).addScaledVector(at_,-sin(t))
  up_.y+=s.lift*wind*wind
  // Where the grip has to be for the edge to meet the work.
  const far=(o.gap+.05)/sz;want.set(-sin(o.aside||0)*far,level(o.high??s.high),cos(o.aside||0)*far-dz).addScaledVector(at_,-Y).addScaledVector(way_,-E);want.z=clamp(want.z,s.z[0],s.z[1])
  const {from:a,by:b}=s
  gripAt.set(bend(a[0],b[0],want.x,u),bend(a[1],b[1],want.y,u)+.1*free+.012*jar,bend(a[2],b[2],want.z,u)-.05*free)
  wield(f,w,mix(s.slide[0],s.slide[1],u),s.low)
  if(forge)other(f,w,.27,level(1.1*sy)+.008*jar,.455,1,.28,-.5,1)
  if(cape)cape.rotation.x+=(.12+.16*wind)*w
}
function between(model,f,time,busy){
  const data=model.userData,s=f.rest??={since:time,next:0,turn:0,w:0,time,kind:'',start:0,length:1}
  const dt=time-s.time;s.time=time
  if(dt<0||dt>.5){s.since=time;s.w=0;s.kind=''}
  if(busy||f.gait>.2||data.ready)s.since=time
  const asked=data.gesture
  // A new request lets the current gesture settle before it begins.
  let waiting=asked&&asked!==s.asked
  if(waiting&&!s.kind){waiting=false;s.asked=asked;s.kind=asked.kind;s.start=max(asked.start,time);s.length=asked.length;s.since=time;s.w=0}
  else if(data.idles&&!s.kind&&time-s.since>6&&time>s.next){
    s.kind=habits[s.turn++%habits.length];if(f.slung>0&&s.kind==='heft')s.kind='gaze';s.start=time;s.length=3.4;s.next=time+12
  }
  if(!s.kind)return 0
  const q=(time-s.start)/s.length,cheer=s.kind==='triumph'
  const open=!busy&&!waiting&&(cheer?data.gesture:data.idles)&&(cheer?f.gait<.6:f.gait<.2&&!data.ready)&&q<1
  s.w+=((open?1:0)-s.w)*(1-Math.exp(-max(0,min(dt,.1))*(open?9:16)))
  // A cheer may wait for the winning blow to finish.
  if(!open&&s.w<.004&&!(cheer&&data.gesture&&!waiting&&q<.3)){s.kind='';s.w=0}
  return s.w*ease(0,cheer?.12:.18,q)*(1-ease(cheer?.72:.78,1,q))
}
function gesture(f,w,time){
  const {rig,body,head,cape,cls,limbs}=f,{kind,start,length}=f.rest,q=clamp((time-start)/length),age=time-start
  const bow=cls===2,rogue=cls===3,staff=cls>=4&&cls<=7,sy=rig.scale.y
  grip(f)
  if(kind==='triumph'){
    // Weapon to the sky, chest open, a breath held at the top.
    const pump=.5+.5*sin(age*7.5)*(1-q)
    turn(body,w,-.2,-.12,0);turn(head,w,-.3,.08,0);chest.copy(body.quaternion)
    reach(f,0,w,-.3,1.16+.06*pump,.16,bow?-.1:.04,0,bow ? .1:-.12,.8)
    if(rogue)reach(f,1,w,.42,1.12+.06*pump,.14,.04,0,.2,.8)
    else reach(f,1,w,staff ? .52:.6,staff ? .74:.52,.34,-.1,.4,.1,.8)
    if(cape)cape.rotation.x+=.3*w
    return
  }
  if(kind==='heft'){
    // Look the weapon over: lift it across the body and turn it to the light.
    const roll=sin((q-.2)*PI*2.4)*.7
    turn(body,w,.04,.16,0);turn(head,w,.26,-.12+.1*roll,0);chest.copy(body.quaternion)
    if(staff){
      reach(f,0,w,-.26,.62,.46,.18,.1*roll,.08);reach(f,1,w,.16,.72,.5,0,0,0)
    }else if(bow){
      // Test the string with two fingers.
      reach(f,0,w,-.16,.5,.62,.1,0,-.5,.5);reach(f,1,w,.14,.5,.42+.05*sin(age*9)*pulse(.3,.5,.7,q),0,0,0,1.2)
    }else{
      reach(f,0,w,-.2,.46,.54,.34,roll,-.52,.7)
      if(rogue)reach(f,1,w,.26,.4,.5,.5,-roll,.6,.7)
    }
  }else if(kind==='stretch'){
    // Roll the shoulders and let the weight settle on the other foot.
    const lean=sin(q*PI*2)
    turn(body,w,-.1,.1*lean,.09*lean);turn(head,w,-.12,-.1*lean,-.24*lean)
    for(let i=0;i<2;i++){const s=i?1:-1;limbs[i].arm.rotation.z+=s*(.2+.12*sin(age*3.6))*w;limbs[i].arm.rotation.x+=(.24*cos(age*3.6))*w}
    if(cape)cape.rotation.z+=.06*lean*w
  }else{
    // Shade the eyes and look along the road.
    const look=sin(q*PI*2)*.5
    turn(body,w,.05,look*.4,0);turn(head,w,-.04,look,0);chest.copy(body.quaternion)
    if(bow||staff)reach(f,1,w,.12+.12*look,1.0,.3,0,0,0,1)
    else limbs[1].arm.rotation.x-=.18*w
  }
  rig.position.y-=sy*.012*w
}

// How each class stands when nothing is happening. Sculpted heroes only.
// Body: turn, lean, tilt. Feet: step, width, sink, which one leads. Then each hand:
// place (x, y, z from the hips), blade pitch, yaw and bank, and how far the elbow stands out.
// The player sees all of this from behind. Keep a full hand well out to the side, where hand and haft
// both show: in front of the chest the body hides them, and the head of a hammer seems to float.
const stands=[
  // warrior: planted, blade low, shield out
  {body:[.26,.02,.02],feet:[.14,.06,.004,1],hands:[{at:[-.43,.10,.04],to:[-.34,-.90,.20],lead:[-.55,-.3,-.6],open:1.7},[.47,.17,.15,.06,.62,-.16,.7]]},
  // paladin: upright, hammer hanging by the side
  {body:[.14,-.05,.0],feet:[.10,.06,.002,1],hands:[{at:[-.44,.12,.02],to:[-.34,-.90,.18],lead:[-.8,.5,.2],open:1.7},[.46,.14,.17,.04,.42,-.10,.7]]},
  // hunter: weight on one leg, bow on the back, a hand on the belt
  {body:[.34,-.02,.05],feet:[.15,.045,.006,1],hands:[[-.37,.02,.07,0,0,0,.9],[.27,.05,.07,0,0,0,1.5]]},
  // rogue: low and coiled, one knife forward, one turned back
  {body:[.42,.26,.03],feet:[.26,.09,.055,1],hands:[{at:[-.44,.10,.20],to:[-.50,-.42,.76],lead:[-.4,-.9,0],open:.9},{at:[.42,.20,.28],to:[.46,.34,.82],lead:[.3,-.8,.3],open:.8}]},
  // mage: staff planted wide, the other palm lifted
  {body:[.16,-.03,-.02],feet:[.08,.02,0,1],hands:[[-.50,.24,.14,.03,0,.10,.6],[.40,.36,.34,0,0,0,.6]]},
  // warlock: hunched over the staff, fingers raised
  {body:[-.18,.12,-.03],feet:[.12,.03,.012,1],hands:[[-.52,.26,.16,.08,0,.12,.9],[.40,.37,.30,0,0,0,1.1]]},
  // priest: staff upright at the side, the other hand over the heart
  {body:[.05,-.01,.02],feet:[.05,.01,0,1],hands:[[-.50,.28,.14,.02,0,.08,.7],[.10,.36,.34,0,0,0,.8]]},
  // druid: bent forward, staff ahead, free hand low like a paw
  {body:[-.24,.20,.02],feet:[.20,.07,.035,0],hands:[[-.50,.24,.22,.08,0,.10,.7],[.43,.08,.16,0,0,0,1.0]]},
  // shaman: broad and heavy, axe hanging ready
  {body:[.22,.08,-.02],feet:[.16,.09,.018,1],hands:[{at:[-.45,.10,.04],to:[-.34,-.90,.20],lead:[-.7,.2,.7],open:1.7},[.47,.15,.17,.05,.50,-.14,.7]]}
]
function hold(f,i,w,h,x,y,z,to=h.to){
  pointing.set(...to)
  // A bow is turned by where its back faces; the string is on the other side.
  if(h.face)leading.set(...h.face).cross(pointing)
  else leading.set(...h.lead)
  reach(f,i,w,h.at[0]+x,h.at[1]+y,h.at[2]+z,edged(f,pointing,leading),0,0,h.open)
}
// On guard and on the run a blade is carried, not swung about by the arm.
const sword={
  guard:{at:[-.50,.30,.22],to:[-.44,.80,.42],lead:[.35,-.3,.85],open:.9},
  run:{at:[-.42,.24,.14],to:[-.60,.44,.64],lead:[.2,-.8,.5],open:.8}
}
// In a fight the bow stands upright beside the archer, string inwards, ready to be drawn.
const bowed={at:[-.40,.26,.36],to:[-.16,.97,.16],face:[-.45,-.1,.88],open:.8}
// A staff leans forward with its foot near the ground.
const staff={
  guard:{at:[-.50,.32,.24],to:[-.16,.94,.30],lead:[-1,0,0],open:.9},
  run:{at:[-.48,.14,.12],to:[-.20,.84,.50],lead:[-1,0,0],open:.8}
}
const carries={0:[sword],1:[sword],8:[sword],4:[staff],5:[staff],6:[staff],7:[staff],3:[
  {guard:{at:[-.46,.32,.30],to:[-.38,.50,.78],lead:[.3,-.8,.2],open:.9},run:{at:[-.40,.24,.12],to:[-.42,.10,.90],lead:[0,-1,0],open:.8}},
  {guard:{at:[.44,.26,.30],to:[.34,.50,.80],lead:[.3,-.8,.2],open:.9},run:{at:[.40,.24,.12],to:[.42,.10,.90],lead:[0,-1,0],open:.8}}]}
const way=[0,0,0]
function carryArms(f,time){
  const list=carries[f.cls],g=f.gait||0,q=f.flow?.ready||0,w=1-(1-g)*(1-q);if(w<.004)return
  grip(f);chest.copy(f.body.quaternion)
  const fast=min(1,(f.flow?.speed||0)/5),swing=sin(f.flow?.phase||0)*g*(.09+.07*fast),breath=sin(time*1.9)*(1-g)
  list.forEach((c,i)=>{
    const b=c.run,a=c.guard,s=i?1:-1
    for(let k=0;k<3;k++)way[k]=mix(a.to[k],b.to[k],g)
    way[1]+=s*swing*.5
    held_.at=a.at.map((v,k)=>mix(v,b.at[k],g));held_.lead=a.lead.map((v,k)=>mix(v,b.lead[k],g));held_.open=mix(a.open,b.open,g)
    hold(f,i,w,held_,0,.012*breath+abs(swing)*.12,s*swing,way)
  })
}
const held_={}
// Away from a fight the bow hangs on the back. The hand goes up over the shoulder to
// fetch it or put it away. `f.slung` runs from 0, in the hand, to 1, on the back.
const fetch={at:[-.38,.90,.07],to:[-.45,.88,-.1],face:[-.8,-.5,-.2],open:1.1}
function shoulder(f,model,time,busy,hurry){
  const data=model.userData,to=busy||data.ready||data.inHand?0:1,dt=clamp(time-(f.slungAt??time),0,.1)
  f.slungAt=time;f.slung??=to
  f.slung=to>f.slung?min(to,f.slung+dt/.55):max(to,f.slung-dt/(hurry?.16:.4))
}
function bowArm(f,time){
  const k=f.slung,g=f.gait||0;if(k>=1)return
  const swing=sin(f.flow?.phase||0)*g*.07,up=sin(PI*k)**2
  grip(f);chest.copy(f.body.quaternion)
  hold(f,0,1-ease(.3,1,k),bowed,0,.010*sin(time*1.9)*(1-g)+abs(swing)*.15,-swing)
  if(up>.004)hold(f,0,up,fetch,0,0,0)
}
function atEase(f,w,time){
  const s=stands[f.cls];if(!s)return
  const {rig,body,head,cape}=f,[yaw,lean,tilt]=s.body,[step,width,sink,lead]=s.feet,breath=sin(time*1.9)
  grip(f)
  turn(body,w,lean+.018*breath,yaw,tilt)
  head.rotation.y-=yaw*.86*w;head.rotation.z-=tilt*1.5*w
  chest.copy(body.quaternion)
  plant(f,w,step,0,width,lead,0,0,sink)
  s.hands.forEach((h,i)=>h.to?hold(f,i,w,h,0,.010*breath,0):reach(f,i,w,h[0],h[1]+.010*breath,h[2],h[3],h[4],h[5],h[6]))
  rig.position.y-=(sink-.004*breath)*rig.scale.y*w
  if(cape)cape.rotation.y-=yaw*.3*w
}
const layered=new WeakSet()
function restore(f){
  const {rig,legs,limbs,tail,cape}=f
  rig.position.x=rig.position.z=0
  rig.rotation.set(0,0,0)
  if(tail)tail.rotation.z=0
  if(cape)cape.rotation.z=0
  if(legs)for(const leg of legs)leg.rotation.y=0
  if(limbs)for(const l of limbs){
    l.leg.rotation.y=0
    if(l.elbow)l.elbow.rotation.y=0
    if(f.beast){
      l.leg.rotation.z=0
      l.arm.rotation.z=l.arm.rotation.y=0
    }
  }
}

// Announce each footfall at the bottom of the stride. The gait phase is the
// same clock that animateModel reads, so sound and dust meet the ground.
function tread(model,f,time,move){
  const beat=Math.floor((f.flow?.phase||0)/PI)
  if(move&&f.gait>.6&&f.beat!=null&&beat!==f.beat&&beat-f.beat<3){
    const p=model.position
    feel.emit('step',{model,x:p.x,y:p.y,z:p.z,foot:beat&1,run:f.flow.speed>(f.beast?2.4:4.5),heavy:f.rig.scale.y>1.9})
  }
  f.beat=beat
}

export function pose(model,...how){
  const f=model?.userData?.rig
  if(!f)return
  act(model,f,...how)
  grasp(f)
  if(f.cls===2)nock(f)
}
// The string follows the fingers that pull it, with an arrow on it until it is loosed.
const pinch=new Vector3()
function nock(f){
  const weapon=f.limbs[0].weapon,pull=f.pulling||0;if(!weapon)return
  const at=pull>.02&&f.limbs[1].palm?fingers(f,f.limbs[1],weapon,pinch):null
  if(at)drawString(weapon,pull,at)
  let arrow=f.arrow;if(!arrow&&!at)return
  if(!arrow){arrow=f.arrow=fletch();weapon.add(arrow)}
  arrow.visible=!!at&&pull>.1
  if(arrow.visible){arrow.position.copy(at);dir.set(0,at.y*.12+.02,.02).sub(at).normalize();arrow.quaternion.setFromUnitVectors(axisZ,dir)}
}
function act(model,f,time,move,phase=0,action=-1,hit=0,death=0,variant=0,extra={}){
  if(layered.has(f))restore(f)
  // `offset` keeps a crowd from breathing as one. Everything with a start time
  // reads the shared clock.
  const own=time+(extra.offset||0)
  animateModel(model,own,move,0)
  tread(model,f,time,move)
  const attacking=phase>0&&phase<1&&action>=0&&death<=0
  const reacting=hit>0&&hit<1&&death<=0
  if(f.cls===2&&(!attacking||action>=3)){f.pulling=0;drawString(f.limbs[0].weapon,0)}
  const stance=death>0?null:model.userData.stance||null
  if(f.face)express(f.face,own,{ready:model.userData.ready?1:0,strike:attacking?phase:0,power:action>0||variant===2?1:0,cast:action>2||f.cls>3&&f.cls<8,
    pain:reacting?hit:0,death,effort:extra.roll>0?1:0,friendly:!!f.trade||f.rest?.kind==='triumph'&&f.rest.w>.3,talk:model.userData.talk>time})
  // A tell that is replaced or dropped fades out from where it stood.
  if(stance!==(f.tell??null)){f.told=f.tell;f.toldAt=time;f.tell=stance}
  const fading=f.told&&!(death>0)&&time>=f.toldAt?1-ease(0,.16,time-f.toldAt):0
  if(!fading)f.told=null
  const quiet=!fading&&!attacking&&!reacting&&!(death>0)&&!stance&&!(extra.roll>0)
  const easing=!f.beast&&(model.userData.idles||model.userData.gesture||f.rest?.kind)?between(model,f,time,!quiet):0
  // Standing at ease comes and goes with the gait, and melts away as a blow begins.
  const rested=quiet&&model.userData.figure&&!f.trade&&!f.beast&&stands[f.cls]?(1-f.gait)*(1-(f.flow?.ready||0)):0,dt=clamp(time-(f.stoodAt??time-1),0,1);f.stoodAt=time
  f.stood=(f.stood||0)+(rested-(f.stood||0))*(1-Math.exp(-dt*(quiet?9:18)))
  const standing=f.stood>.004&&!(death>0)&&!(extra.roll>0)
  const job=model.userData.toil,step_=clamp(time-(f.toiledAt??time),0,.1);f.toiledAt=time
  if(job)f.job=job
  f.using=0
  // An archer puts the bow away before taking up a tool.
  f.toiling=job&&!attacking&&!(death>0)&&!(f.cls===2&&f.slung<1)?min(1,(f.toiling||0)+step_/.22):max(0,(f.toiling||0)-step_/.16)
  const working=f.toiling>.002&&f.job&&!(death>0)&&!(extra.roll>0)
  const archer=f.cls===2&&model.userData.figure&&f.limbs[0].palm&&!f.trade
  if(archer&&!(death>0)&&!(extra.roll>0))shoulder(f,model,time,attacking||model.userData.gesture&&f.rest?.kind==='triumph',attacking)
  const carrying=model.userData.figure&&!f.trade&&!f.beast&&!(death>0)&&!(extra.roll>0)&&(archer?f.slung<1:carries[f.cls]&&(f.gait>.004||f.flow?.ready>.004))
  if(quiet&&!standing&&!carrying&&!working&&!(easing>.002)){layered.delete(f);return}
  layered.add(f)
  if(carrying&&!archer)carryArms(f,own)
  if(standing)atEase(f,f.stood,own)
  if(carrying&&archer)bowArm(f,own)
  if(easing>.002&&!(death>0)&&!(extra.roll>0))gesture(f,easing,time)
  if(working)toil(f,ease(0,1,f.toiling)*(1-f.gait),time,f.job)
  if(quiet)return
  if(death>0)fall(f,clamp(death),variant)
  else{
    if(attacking){
      if(f.beast)creature(f,phase,variant)
      else{
        const move=extra.move||(variant===2&&action===0?endings[f.cls]:'')
        hero(f,phase,action,variant,move)
        if(move)flourish(f,phase,move)
      }
    }
    if(fading)bearing(f,f.told,f.toldAt,fading)
    if(stance)bearing(f,stance,time)
    if(reacting)recoil(f,hit,variant,(extra.power||1)*(attacking?extra.move?.2:.55:1))   // a blow already under way carries on through
    if(extra.roll>0){roll(model,extra.roll);return}
    if(!f.beast&&f.limbs[0].ankle&&f.gait<.96&&!(attacking&&(extra.move||variant===2))){
      const ground=min(sole(f.limbs[0]),sole(f.limbs[1]))*f.rig.scale.y
      f.rig.position.y+=max(0,-ground-f.rig.position.y)*(1-f.gait)
    }
  }
}

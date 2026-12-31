// Sunvale's signature creatures. The Briarwolf is a lean pack hunter grown
// through with thorns. Cairnmaw is what one becomes after an age beside a
// shard: a hill of standing stones with a mouth.
import {dye,shade,METAL,GLOW,HIDE,FUR,CLOTH,ink,bone} from './finish.js'

const PI=Math.PI,tau=PI*2,signs=[-1,1],{sin,cos}=Math
const rock=[.16,0,0]
const thorn=dye('#5a4330',HIDE),bramble=dye('#5b7038',HIDE),leaf=dye('#7d8f3a',CLOTH),rust=dye('#9a5a2c',CLOTH)
const gold2=dye('#eebb52',FUR)
const amber=dye('#ffb42c',GLOW),gum=dye('#7c2d38',HIDE),tongue=dye('#b5505a',HIDE)

// A thorned runner. Barbs alternate around the stem and hook backward.
function briar(p,path,r,barbs){
  p.sweep(path.map((q,i)=>[...q,i===path.length-1?0:r*(1-.4*i/path.length)]),[thorn,bramble,thorn],5)
  for(let i=1;i<path.length-1;i++)for(let k=0;k<barbs;k++){
    const [x,y,z]=path[i],a=i*2.1+k*tau/barbs
    p.spike(x,y,z,x+.085*cos(a),y+.07*sin(a)+.03,z-.05,r*.55,bone,r*.5,4)
  }
}

export function briarwolf(tools,rig,m,d,c,g,lion=false){
  const {part,lock,pelt,legs:makeLegs}=tools
  // The Goldmane of the steppe shares the frame and wears a lion's crown.
  if(lion){m=dye('#c98f48',FUR);d=dye('#7a3a1e',FUR);c=dye('#f2d7a0',FUR)}
  else{m=dye('#6d6672',FUR);d=dye('#2d2935',FUR);c=dye('#cdb48e',FUR)}
  const body=part(rig,'body',0,.76,0),head=part(body.node,'head',0,.27,.66)
  pelt(body,[[-.74,.05,.012,.012],[-.69,.045,.13,.14],[-.57,.05,.212,.215],[-.42,.055,.232,.235],[-.27,.1,.194,.178],[-.12,.105,.19,.176],[.04,.07,.225,.235],[.2,.035,.262,.315],[.36,.045,.272,.332],[.48,.1,.245,.29],[.58,.19,.196,.23],[.7,.27,.14,.16],[.74,.28,.02,.02]],m,d,c,12)
  // Shaggy ruff in three overlapping falls, longest at the throat.
  for(let r=0;r<3;r++)for(let j=0;j<9;j++){
    const q=(j-4)*.62+(r%2)*.3,low=(1-cos(q))*.5,z=.6-r*.15,R=(lion?.29:.2)+r*.045,L=(lion?.27:.2)+.13*low
    const X=sin(q),Y=cos(q),cy=.19-r*.055
    lock(body,[[X*R*.6,cy+Y*R*.7,z,.05],[X*R*1.08,cy+Y*R*1.1,z-.07,.082],[X*R*1.32,cy+Y*R*1.2-.05,z-.07-L*.55,.062],[X*R*1.36,cy+Y*R*1.12-.1*low-.05,z-.1-L,0]],low>.7&&!lion?shade(c,.75+.1*r):lion?shade(r===0?gold2:j%2?m:d,.95+.2*((j+r)%3)):shade(j%2?m:d,.95+.16*((j+r)%3)),4)
  }
  // Raised hackles, withers to rump.
  for(let j=0;j<6;j++){
    const z=.36-j*.16,y=.36-.05*j+(j>3?.03:0)
    lock(body,[[0,y-.09,z+.03,.055],[0,y+.02,z-.05,.075,.03],[0,y+.1-.008*j,z-.16,.045,.02],[0,y+.115-.012*j,z-.26,0]],shade(d,.9+.25*(j%2)),4)
  }
  for(const s of signs){
    lock(body,[[.17*s,.0,-.42,.1],[.235*s,-.05,-.5,.1],[.24*s,-.17,-.6,.055],[.23*s,-.27,-.68,0]],shade(m,.9),4)
    if(!lion)briar(body,[[.1*s,.33,.22],[.25*s,.24,.12],[.31*s,.06,.06],[.26*s,-.13,.12],[.1*s,-.27,.2]],.026,1)
    if(!lion)briar(body,[[.05*s,.37,.05],[.19*s,.36,-.06],[.27*s,.2,-.2],[.24*s,.02,-.34],[.2*s,.12,-.5],[.08*s,.27,-.6]],.022,1)
  }
  if(!lion)for(let j=0;j<7;j++){
    const s=j%2?1:-1,z=.2-j*.12,y=.32-.03*j
    body.sweep([[.1*s,y,z,.006],[.17*s,y+.07,z-.03,.045,.012],[.22*s,y+.08,z-.09,0]],j%3?leaf:rust,4)
  }
  body.finish()

  // Broad brow, clear stop, narrow muzzle. The jaw is its own joint.
  pelt(head,[[-.24,.03,.01,.01],[-.18,.035,.17,.17],[-.06,.05,.208,.195],[.05,.055,.194,.17],[.115,.03,.15,.132],[.18,-.002,.112,.094],[.3,-.022,.09,.072],[.41,-.03,.074,.06],[.465,-.034,.05,.045],[.48,-.034,.01,.01]],m,d,shade(m,1.15),12)
  head.loft(0,-.004,.465,[[-.04,0],[-.012,.05,.034],[.02,.055,.036],[.036,.026,.02],[.04,0]],dye('#17151d',[.5,0,0]),7)
  head.beam(0,-.065,.05,0,-.06,.42,.07,.045,gum,.018,6)
  for(const s of signs){
    // Deep-set eye beneath a scowling ridge.
    head.gem(.112*s,.052,.128,.036,.026,ink,.045)
    head.gem(.12*s,.052,.146,.026,.017,g,.034)
    lock(head,[[.03*s,.09,.17,.012],[.085*s,.102,.155,.034],[.15*s,.112,.085,.04],[.21*s,.15,-.01,0]],shade(d,.9),5)
    // Pricked ears with a pale, notched lining.
    lock(head,[[.1*s,.16,-.05,.075,.04],[.15*s,.235,-.06,.075,.03],[.188*s,.31,-.085,.042,.018],[.21*s,.37,-.115,0]],d,6)
    lock(head,[[.108*s,.17,-.012,.045,.012],[.154*s,.235,-.022,.048,.012],[.188*s,.3,-.058,.024,.008],[.206*s,.35,-.095,0]],shade(c,.62),4)
    for(let j=0;j<3;j++)lock(head,[[.13*s,.03-j*.055,.06-j*.01,.04],[.2*s,.02-j*.075,-.02,.066],[.245*s,-.02-j*.09,-.12,.045],[.27*s,-.08-j*.1,-.22,0]],j===2?shade(c,.85):j?m:shade(d,1.35),4)
    head.sweep([[.035*s,-.052,.44,0],[.078*s,-.058,.37,.013],[.09*s,-.062,.24,.014],[.11*s,-.05,.12,0]],ink,5)
    head.spike(.052*s,-.055,.41,.055*s,-.155,.415,.018,bone,.018,5)
    for(let j=0;j<3;j++)head.spike(.07*s,-.058,.34-j*.06,.07*s,-.1,.335-j*.06,.013,bone,.013,4)
  }
  // A splinter of the first shard, lodged beside the fang.
  if(!lion)head.beam(.075,-.02,.39,.14,.075,.44,.02,.0,amber,.014,5)
  head.finish()
  const jaw=part(head.node,'jaw',0,-.07,.06)
  pelt(jaw,[[-.06,.0,.02,.02],[-.01,-.005,.1,.045],[.1,-.012,.082,.036],[.25,-.016,.062,.03],[.34,-.014,.046,.026],[.365,-.01,.008,.008]],d,ink,c,8)
  jaw.beam(0,.02,.0,0,.028,.29,.045,.03,tongue,.012,6)
  for(const s of signs){
    jaw.spike(.042*s,.005,.33,.045*s,.085,.34,.014,bone,.014,5)
    for(let j=0;j<3;j++)jaw.spike(.055*s,.008,.26-j*.06,.056*s,.045,.26-j*.06,.011,bone,.011,4)
  }
  jaw.finish()
  const tail=part(body.node,'tail',0,.03,-.62)
  lock(tail,[[0,.02,.02,.06],[0,.0,-.14,.085],[0,-.07,-.3,.12],[0,-.15,-.46,.125],[0,-.2,-.62,.085],[0,-.2,-.78,0]],m,7)
  for(const s of signs)lock(tail,[[.03*s,-.01,-.16,.05],[.08*s,-.09,-.34,.075],[.09*s,-.19,-.5,.055],[.1*s,-.27,-.68,0]],shade(d,1.2),4)
  lock(tail,[[0,-.16,-.46,.075],[0,-.22,-.6,.08],[0,-.23,-.76,.04],[0,-.21,-.9,0]],c,5)
  tail.finish()
  const legs=makeLegs(body,rig,0,false,m,d,c,g)
  rig.scale.set(.94,1.02,1)
  return {body,head,jaw:jaw.node,tail:tail.node,legs}
}

const granite=dye('#7b7a80',rock),slate=dye('#4d4d58',rock),pale=dye('#a9a596',rock),moss=dye('#66793a',CLOTH),pelted=dye('#3d3540',FUR),molten=dye('#ff8a1e',GLOW)
// A menhir: rough hewn faces, leaning, chipped at the head, mossed at the foot.
function menhir(p,x,y,z,X,Y,Z,w,d,tint){
  const at=t=>[x+(X-x)*t,y+(Y-y)*t,z+(Z-z)*t]
  const [a,b]=[at(.42),at(.86)]
  p.beam(x,y,z,...a,w,w*1.08,shade(tint,.82),d,5)
  p.beam(...a,...b,w*1.06,w*.86,tint,d,5)
  p.beam(...b,X+w*.2,Y,Z,w*.84,w*.3,shade(tint,1.18),d*.9,5)
  p.beam(x,y,z,...at(.16),w*1.16,w*.98,moss,d*1.18,6)
}
function flatstone(p,x,y,z,w,h,d,tint,turn=0){
  p.solid([[-h,0,0],[-h*.86,w*.8,d*.8],[-h*.1,w,d],[h*.6,w*.9,d*.88],[h,w*.6,d*.6],[h,0,0]].map(r=>[...r]),[shade(tint,.6),shade(tint,.86),tint,shade(tint,1.12),shade(tint,1.16)],7,(a,b,e)=>[x+a*cos(turn)-e*sin(turn),y+b,z+a*sin(turn)+e*cos(turn)])
}
export function cairnmaw(tools,rig){
  const {part,lock,pelt}=tools
  const body=part(rig,'body',0,.86,0),head=part(body.node,'head',0,.09,.72)
  // A mountain of shoulder falling away to a low rump.
  pelt(body,[[-.82,-.07,.015,.015],[-.76,-.07,.2,.19],[-.6,-.05,.3,.29],[-.4,-.01,.32,.31],[-.18,.05,.34,.33],[.06,.13,.42,.42],[.28,.17,.49,.49],[.48,.15,.47,.47],[.63,.1,.38,.37],[.76,.06,.27,.27],[.8,.05,.03,.03]],pelted,ink,shade(pelted,1.5),16)
  // Standing stones along the spine, tallest over the withers.
  ;[[0,.48,.36,.03,1.05,.22,.12,.085],[-.05,.5,.13,-.13,1.2,-.05,.135,.09],[.09,.42,-.09,.2,.98,-.24,.115,.08],[-.07,.3,-.28,-.15,.78,-.45,.105,.075],[.05,.22,-.47,.1,.58,-.64,.09,.065],[-.03,.14,-.64,-.05,.38,-.8,.07,.055]].forEach(([x,y,z,X,Y,Z,w,d],i)=>menhir(body,x,y,z,X,Y,Z,w,d,i%2?granite:pale))
  for(const s of signs){
    menhir(body,.27*s,.43,.27,.46*s,.88,.14,.1,.075,granite)
    menhir(body,.31*s,.32,.02,.53*s,.66,-.12,.085,.065,slate)
    menhir(body,.24*s,.18,-.3,.4*s,.46,-.44,.07,.055,pale)
    // Cairns heaped on the shoulders, plates down the flank.
    flatstone(body,.4*s,.3,.38,.2,.085,.24,slate,.3*s)
    flatstone(body,.41*s,.42,.37,.155,.06,.18,granite,-.4*s)
    flatstone(body,.4*s,.51,.36,.105,.05,.12,pale,.8*s)
    for(let j=0;j<4;j++)body.beam(.33*s,.2-j*.02,.04-j*.18,(.39-j*.015)*s,-.1,.02-j*.17,.09,.06,j%2?granite:slate,.06,5)
    // Ribs of rock frame the open chest.
    for(let j=0;j<3;j++)body.sweep([[.33*s,.2-j*.11,.6,.06],[.24*s,.15-j*.11,.75-j*.02,.052],[.11*s,.08-j*.1,.81-j*.03,.03],[.085*s,.05-j*.1,.8-j*.03,0]],j%2?granite:slate,5)
    for(let j=0;j<5;j++)lock(body,[[(.2+.05*j)*s,.45-j*.06,.58,.09],[(.3+.04*j)*s,.42-j*.1,.5,.1],[(.4+.03*j)*s,.3-j*.12,.38,.07],[(.45+.03*j)*s,.14-j*.13,.24,0]],shade(pelted,.9+.22*(j%3)),5)
  }
  body.finish()
  // The shard itself. It is a separate joint so it can flare when exposed.
  const shard=part(body.node,'shard',0,-.13,.7)
  shard.gem(0,.02,.07,.1,.23,amber,.085)
  for(const s of signs)shard.gem(.1*s,.03,.02,.045,.13,molten,.04)
  shard.finish()

  // More mouth than head.
  pelt(head,[[-.24,.1,.02,.02],[-.16,.1,.28,.23],[0,.12,.325,.235],[.14,.12,.315,.2],[.28,.09,.285,.16],[.42,.05,.25,.125],[.54,.02,.2,.1],[.6,.01,.11,.065],[.615,0,.01,.01]],pelted,ink,ink,14)
  head.loft(0,-.03,.2,[[-.035,.25,.36],[.03,.27,.38]],molten,12)
  // Overlapping skull plates and a cleft capstone.
  flatstone(head,0,.3,.0,.24,.06,.2,granite)
  flatstone(head,.02,.37,-.03,.17,.05,.15,pale,.5)
  head.beam(0,.24,.12,0,.12,.52,.15,.09,slate,.05,5)
  head.beam(-.01,.15,.44,0,.06,.63,.11,.07,granite,.06,5)
  for(const s of signs){
    head.gem(.2*s,.135,.34,.075,.05,ink,.075);head.gem(.215*s,.135,.375,.045,.026,amber,.055)
    head.beam(.08*s,.22,.42,.33*s,.25,.16,.05,.07,granite,.045,5)
    // Horns of split stone sweep forward beside the jaw.
    head.sweep([[.24*s,.2,.0,.1],[.4*s,.26,.02,.095],[.5*s,.2,.16,.075],[.5*s,.08,.33,.05],[.43*s,.03,.48,0]],[slate,granite,pale,bone],6)
    head.sweep([[.2*s,.26,-.08,.075],[.33*s,.4,-.14,.06],[.38*s,.54,-.26,0]],[slate,granite],5)
    for(let j=0;j<6;j++){
      const z=.55-j*.095,x=(.13+.03*Math.min(4,j))*s,L=j===1?.24:.12+.03*(j%2)
      head.spike(x,-.02,z,x*1.02,-.02-L,z+.02,j===1?.045:.032,bone,j===1?.04:.03,5)
    }
    for(let j=0;j<3;j++)lock(head,[[.25*s,.12-j*.07,-.02,.08],[.33*s,.06-j*.09,-.1,.1],[.39*s,-.04-j*.1,-.24,.06],[.4*s,-.14-j*.1,-.38,0]],shade(pelted,1+.25*j),5)
  }
  for(let j=-1;j<=1;j++)head.spike(.055*j,-.02,.59,.055*j,-.12,.6,.024,bone,.022,5)
  head.finish()
  const jaw=part(head.node,'jaw',0,-.09,.02)
  pelt(jaw,[[-.14,.0,.03,.03],[-.05,-.03,.25,.1],[.12,-.06,.27,.1],[.32,-.07,.24,.09],[.48,-.06,.17,.075],[.55,-.05,.02,.02]],pelted,ink,ink,12)
  jaw.loft(0,.03,.2,[[-.03,.21,.3],[.025,.2,.29],[.026,0]],molten,12)
  jaw.beam(0,-.09,.5,0,-.2,.38,.1,.05,granite,.08,5)
  for(const s of signs){
    jaw.beam(.27*s,-.03,-.02,.2*s,-.09,.46,.07,.05,slate,.06,5)
    for(let j=0;j<5;j++){
      const z=.47-j*.1,x=(.12+.03*Math.min(3,j))*s
      jaw.spike(x,.0,z,x*1.08,.1+(j===1?.11:.02*(j%2)),z+.03,j===1?.042:.03,bone,.03,5)
    }
  }
  jaw.finish()

  const legs=[]
  for(const x of signs)for(const z of signs){
    const fore=z>0,y=.848,leg=part(rig,'paw',x*(fore?.4:.27),y,fore?.4:-.5),k=fore?1.35:1
    leg.loft(0,0,0,[[-.7,0,0,0,.03],[-.62,.1*k,.12*k,.02*x,.03],[-.44,.1*k,.125*k,.03*x,fore?.0:-.1],[-.3,.125*k,.15*k,.03*x,fore?-.03:-.02],[-.12,.165*k,.2*k,.02*x,fore?.0:.05],[.06,.17*k,.21*k],[.2,.1*k,.13*k],[.26,0]],[ink,shade(pelted,.8),pelted,pelted,shade(pelted,1.12),pelted,pelted],10)
    // Boulder fists. The front pair carry banded stone gauntlets.
    leg.loft(.02*x,-y,.07,[[.002,0],[.004,.17*k,.19*k],[.09,.175*k,.2*k],[.17,.13*k,.15*k],[.21,0]],[ink,slate,granite,pale],7)
    for(let i=-1;i<=1;i++)leg.beam(.02*x+i*.1*k,-y+.09,.17*k,.02*x+i*.115*k,-y+.015,.31*k,.05*k,.016,i?slate:pale,.05*k,5)
    if(fore){
      for(let i=0;i<3;i++){const q=(i-1)*.85;leg.beam(.03*x+.13*sin(q),-.28,.15*cos(q)-.01,.03*x+.17*sin(q),-.56,.19*cos(q),.085,.065,i===1?granite:slate,.05,5)}
      menhir(leg,.15*x,-.22,-.02,.3*x,.06,-.12,.07,.055,pale)
      leg.sweep([[.16*x,-.4,.12,.012],[.07*x,-.44,.225,.02],[-.05*x,-.41,.22,.014],[-.13*x,-.45,.1,0]],molten,4)
    }else flatstone(leg,.06*x,-.08,.02,.13,.07,.16,granite,.5*x)
    leg.finish();legs.push(leg.node)
  }
  const tail=part(body.node,'tail',0,.0,-.74)
  for(let i=0;i<5;i++)flatstone(tail,0,-.05-i*.045,-.06-i*.13,.105-i*.013,.075,.09,i%2?granite:slate,i)
  menhir(tail,0,-.22,-.66,.02,-.1,-.98,.11,.08,pale)
  tail.finish()
  rig.scale.setScalar(2.36)
  return {body,head,jaw:jaw.node,tail:tail.node,legs,shard:shard.node,stone:true}
}

// What each land does to the animals that live on it. Grown onto the shared
// frames, so a boar from the copper hills never passes for one from the rift.
export function growth({part,lock},body,head,region,kind){
  const many=(n,f)=>{for(let j=0;j<n;j++)for(const s of signs)f(j,s)}
  if(region===1){
    const wire=dye('#e08a45',METAL),green=dye('#58a892',HIDE)
    many(5,(j,s)=>{const z=.36-j*.15,y=.33-.02*j;body.sweep([[.09*s,y,z,.022],[.2*s,y+.16,z-.05,.017],[.23*s,y+.3+.05*(j%2),z-.17,.011],[.17*s,y+.36,z-.3,0]],[green,wire,wire],5)})
    many(3,(j,s)=>body.sweep([[.05*s,.34,.32-j*.24,.02],[.27*s,.2,.3-j*.24,.028],[.33*s,-.02,.29-j*.24,.024],[.24*s,-.2,.3-j*.24,0]],j%2?green:wire,5))
    for(const s of signs)head.loft(.0,0,0,[[-.03,.05],[.03,.05]].map(q=>[q[0]+.02,q[1],q[1],.17*s,.33]),wire,7)
  }else if(region===2){
    const ice=dye('#a9e4ff',[.6,0,.1]),snow=dye('#eef8ff',FUR)
    many(5,(j,s)=>{const z=.36-j*.19,y=.3-.02*j,L=.34-.03*j;body.beam(.07*s,y,z,(.11+.02*j)*s,y+L*.55,z-.1,.055,.045,shade(ice,.72),.05,5);body.spike((.105+.02*j)*s,y+L*.52,z-.095,(.15+.03*j)*s,y+L*1.15,z-.24,.05,snow,.045,5)})
    many(4,(j,s)=>lock(body,[[.12*s,.29,.3-j*.2,.09],[.25*s,.22,.26-j*.2,.11],[.31*s,.06,.2-j*.2,.06],[.31*s,-.08,.15-j*.2,0]],shade(snow,.8+.08*j),5))
    many(3,(j,s)=>head.spike(.1*s,-.17,.36-j*.09,.105*s,-.3-.03*(j%2),.35-j*.09,.018,ice,.018,4))
  }else if(region===5){
    const vine=dye('#4f7a34',HIDE),cap=dye('#57c7c0',CLOTH),pale=dye('#e9e3c4',CLOTH),bud=dye('#d5578f',CLOTH),lit=dye('#b7ff6a',GLOW)
    many(2,(j,s)=>briar(body,[[.06*s,.33,.4-j*.5],[.24*s,.24,.28-j*.5],[.3*s,.02,.18-j*.45],[.22*s,-.18,.05-j*.4]],.026,1))
    many(4,(j,s)=>body.sweep([[.08*s,.3,.3-j*.2,.01],[.24*s,.42,.24-j*.2,.075,.014],[.38*s,.36,.14-j*.2,0]],shade(vine,1+.25*(j%2)),4))
    for(let j=0;j<4;j++){const x=(j%2?1:-1)*.1,z=.18-j*.18,h=.12+.05*(j%3);body.beam(x,.24,z,x*1.3,.32+h,z-.04,.026,.02,pale,.026,6);body.loft(x*1.3,.32+h,z-.04,[[-.02,.03,.03],[-.012,.1,.1],[.03,.085,.085],[.065,0]],[lit,cap,shade(cap,1.2)],8)}
    for(const s of signs)head.gem(.16*s,.17,.02,.055,.055,bud,.05)
  }else if(region===6){
    const crust=dye('#2b2228',rock),lava=dye('#ff6a14',GLOW)
    many(5,(j,s)=>{const z=.36-j*.19;body.beam(.05*s,.33-.02*j,z,.27*s,.2,z-.03,.09,.075,shade(crust,1+.3*(j%2)),.075,5);body.sweep([[.03*s,.36-.02*j,z-.09,.012],[.2*s,.3,z-.1,.02],[.31*s,.1,z-.09,.016],[.3*s,-.06,z-.06,0]],lava,4)})
    for(let j=0;j<4;j++){const z=.3-j*.2;body.beam(0,.3,z,(j%2?.05:-.05),.52-.03*j,z-.08,.075,.05,crust,.07,6);body.gem(j%2?.05:-.05,.53-.03*j,z-.08,.045,.03,lava,.045)}
    for(const s of signs)head.sweep([[.05*s,.13,.2,.0],[.13*s,.1,.17,.016],[.2*s,.0,.06,.014],[.2*s,-.1,.0,0]],lava,4)
  }else if(region===3&&kind===3){
    const shard=dye('#f07cff',GLOW),deep=dye('#7a3fd0',[.5,0,.05])
    many(3,(j,s)=>{body.beam((.12+.12*j)*s,.5,-.2,(.2+.2*j)*s,.86-.1*j,-.36,.085,.07,deep,.08,5);body.spike((.19+.19*j)*s,.84-.1*j,-.35,(.26+.26*j)*s,1.14-.16*j,-.48,.075,shard,.07,5)})
  }else if(region===7&&kind===3){
    // Overlapping scales of brass and a small sun carried on the back.
    const brass=dye('#f3bd48',METAL),sun=dye('#6af0ff',GLOW),blue=dye('#2f68b5',[.5,0,.05])
    for(let r=0;r<3;r++)for(let j=-3;j<=3;j++)body.sweep([[j*.12+(r%2)*.06,.62-r*.12,.27-abs2(j)*.03,.03],[j*.125+(r%2)*.06,.53-r*.12,.35-abs2(j)*.035,.07,.02],[j*.125+(r%2)*.06,.43-r*.12,.34-abs2(j)*.035,0]],(r+j)%2?brass:blue,5)
    body.gem(0,.37,.41,.09,.11,sun,.04)
    for(let i=0;i<12;i++){const q=i*tau/12,L=i%2?.5:.66;body.spike(.27*sin(q),.62+.27*cos(q),-.33,L*sin(q),.62+L*cos(q),-.38,.06,i%2?sun:brass,.025,4)}
    body.sweep(Array.from({length:13},(_,i)=>[.29*sin(i*tau/12),.62+.29*cos(i*tau/12),-.33,.035]),brass,5)
  }
}
const abs2=j=>j*j*.35

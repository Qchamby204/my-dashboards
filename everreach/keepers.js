// The seven keepers beyond Sunvale. Each has its own frame, stance and
// silhouette: a stag, a jarl of ice, an owl of the evening, a lion king,
// a walking thicket, a furnace and the bull of the last tower.
import {dye,shade,METAL,SATIN,GLOW,CLOTH,HIDE,FUR,ink,bone} from './finish.js'

const {sin,cos,PI,abs}=Math,tau=PI*2,signs=[-1,1]
const stone=[.16,0,0],frost=[.62,0,.12]
const gold=dye('#f0b840',METAL),copper=dye('#d0713a',METAL),patina=dye('#4fa08c',SATIN),iron=dye('#565b6a',METAL)

// Four legs. Each foot lands at the ground however long the leg is drawn.
function paws(part,rig,y,at,build){
  const legs=[]
  for(const x of signs)for(const z of signs){
    const leg=part(rig,'paw',x*at[z>0?0:2],y-.012,at[z>0?1:3])
    build(leg,x,z>0,y-.012);leg.finish();legs.push(leg.node)
  }
  return legs
}
// Two legs and two heavy arms for a keeper that stands upright.
function stand(part,rig,body,hip,shoulder,leg,arm){
  return signs.map(s=>{
    const l=part(rig,'leg',s*hip[0],hip[1],0);leg(l,s,hip[1]);l.finish()
    const a=part(body.node,'arm',s*shoulder[0],shoulder[1],shoulder[2]||0);arm(a,s);a.finish()
    return {leg:l.node,arm:a.node}
  })
}
const eye=(p,x,y,z,w,h,c)=>{p.gem(x,y,z-.02,w*1.5,h*1.8,ink,w*.9);p.gem(x,y,z+.012,w,h,c,w*.8)}
function leaf(p,x,y,z,X,Y,Z,w,c){p.sweep([[x,y,z,.006],[(x+X)/2,(y+Y)/2+w*.3,(z+Z)/2,w,.012],[X,Y,Z,0]],c,4)}

function hart(t,rig){
  const {part,lock,pelt}=t,m=dye('#9a4a26',FUR),d=dye('#4a2230',FUR),c=dye('#e9c795',FUR),ember=dye('#ff8f2e',GLOW)
  const autumn=['#d9822b','#b8442a','#e2b13c'].map(v=>dye(v,CLOTH))
  const body=part(rig,'body',0,1.06,0),head=part(body.node,'head',0,.62,.72)
  pelt(body,[[-.7,.04,.01,.01],[-.66,.04,.15,.15],[-.52,.05,.23,.25],[-.3,.04,.235,.25],[-.05,.02,.23,.25],[.2,.03,.265,.31],[.4,.09,.255,.31],[.52,.2,.2,.25],[.61,.34,.15,.18],[.67,.48,.12,.145],[.74,.6,.1,.11],[.76,.62,.01,.01]],m,d,c,14)
  // A deep winter ruff hangs from throat to brisket.
  for(let r=0;r<4;r++)for(let j=-2;j<=2;j++){
    const y=.5-r*.15,z=.76-r*.07,x=j*.07
    lock(body,[[x*.6,y,z-.06,.06],[x,y-.08,z,.075],[x*1.1,y-.2,z-.015,.05],[x*1.05,y-.32,z-.07,0]],shade(r%2?c:m,.85+.1*((j+r+4)%3)),5)
  }
  for(let j=0;j<7;j++){const z=.6-j*.2,y=j<2?.72-j*.24:.33-(j>5?.03:0);lock(body,[[0,y-.09,z+.04,.05],[0,y+.04,z-.05,.07,.03],[0,y+.08,z-.2,0]],d,4)}
  // The kiln still burns behind its ribs.
  for(const s of signs){
    for(let j=0;j<4;j++)body.sweep([[.17*s,.2,.24-j*.13,.0],[.262*s,.06,.2-j*.13,.022],[.245*s,-.1,.17-j*.13,.018],[.15*s,-.2,.16-j*.13,0]],ember,5)
    for(let j=0;j<5;j++)body.sweep([[.15*s,.23,.31-j*.13,.02],[.27*s,.07,.27-j*.13,.028],[.25*s,-.11,.24-j*.13,.024],[.13*s,-.22,.23-j*.13,0]],j%2?copper:patina,5)
    body.sweep([[.1*s,.36,.46,.03],[.24*s,.26,.4,.075],[.32*s,.12,.36,.085],[.3*s,-.04,.36,.05],[.22*s,-.12,.4,0]],copper,7)
    body.gem(.33*s,.14,.4,.05,.075,ember,.04)
    for(let j=0;j<6;j++)leaf(body,.1*s,.3,.2-j*.13,(.24+.05*(j%2))*s,.38-.02*j,.12-j*.13,.05,autumn[j%3])
  }
  body.finish()
  pelt(head,[[-.17,.05,.01,.01],[-.13,.05,.12,.13],[-.02,.05,.135,.135],[.1,.025,.115,.115],[.24,-.02,.082,.08],[.36,-.045,.068,.06],[.42,-.05,.045,.04],[.435,-.05,.01,.01]],m,d,c,12)
  head.oval(0,-.035,.415,.05,.036,.03,ink,7)
  for(const s of signs){
    eye(head,.105*s,.055,.12,.03,.022,ember)
    head.sweep([[.03*s,.1,.17,.01],[.09*s,.115,.12,.03],[.14*s,.1,.02,0]],copper,5)
    lock(head,[[.1*s,.1,-.06,.04],[.2*s,.13,-.09,.062,.025],[.3*s,.12,-.14,.035,.014],[.36*s,.09,-.17,0]],d,5)
    // Antlers of raw copper. Six tines a side, gone green toward the skull.
    const beam=[[.06*s,.14,-.02,.05],[.15*s,.29,-.12,.046],[.33*s,.45,-.2,.042],[.5*s,.66,-.18,.036],[.56*s,.88,-.06,.028],[.5*s,1.08,.08,0]]
    head.sweep(beam,[patina,patina,copper,copper,gold],7)
    for(const [i,X,Y,Z,w] of [[1,.12,.42,.24,.03],[1,.32,.3,.12,.026],[2,.5,.42,.12,.03],[3,.74,.72,-.02,.028],[3,.46,.9,-.34,.028],[4,.78,1.02,.02,.024],[4,.4,1.12,-.12,.02]]){
      const [x,y,z]=beam[i];head.sweep([[x,y,z,w],[(x+X*s)/2+.03*s,(y+Y)/2-.02,(z+Z)/2,w*.85],[X*s,Y,Z,0]],[copper,gold],5)
    }
    for(let i=0;i<7;i++){const [x,y,z]=beam[1+i%4];leaf(head,x,y,z,x+(.1+.03*(i%3))*s*(i%2?1:-.6),y-.05-.03*(i%2),z+.1*(i%3-1),.045,autumn[i%3])}
  }
  head.sweep([[0,.13,.15,.0],[0,.12,.22,.022],[0,.04,.31,.016],[0,-.01,.38,0]],copper,5);head.gem(0,.13,.14,.04,.06,ember,.03)
  head.finish()
  const tail=part(body.node,'tail',0,.12,-.64);lock(tail,[[0,0,.02,.05],[0,.0,-.08,.075],[0,-.1,-.15,.06],[0,-.2,-.17,0]],c,6);tail.finish()
  const legs=paws(part,rig,1.06,[.17,.36,.17,-.46],(l,x,fore,y)=>{
    l.loft(0,0,0,[[-y+.1,.045,.05,0,fore?.0:-.05],[-y+.3,.045,.05,0,fore?.0:-.09],[-y+.47,.06,.07,0,fore?.03:-.1],[-.38,.08,.1,0,fore?.02:.02],[-.2,.115,.15,0,fore?-.01:.05],[0,.13,.17],[.12,.08,.11],[.16,0]],[d,d,shade(m,.8),m,m,m,m],9)
    l.loft(0,-y,.02,[[.001,0],[.002,.075,.095],[.09,.055,.065,0,-.02],[.12,.05,.055,0,-.02],[.121,0]],[ink,copper,patina],8)
    lock(l,[[0,-y+.2,.0,.06],[0,-y+.12,-.06,.05],[0,-y+.06,-.11,0]],c,5)
    l.sweep([[.06*x,-.24,.13,0],[.115*x,-.31,.05,.016],[.09*x,-.42,-.03,.014],[.04*x,-.48,.05,0]],ember,4)
  })
  rig.scale.setScalar(2.1)
  return {kind:1,body,head,tail:tail.node,legs}
}

function skeld(t,rig){
  const {part,lock}=t,ice=dye('#a8d8ee',frost),deep=dye('#3f6f9c',frost),pale=dye('#e8f8ff',frost),glow=dye('#7ff0ff',GLOW)
  const fur=dye('#c9d3da',FUR),dark=dye('#33415c',CLOTH),skin=dye('#7fa6bd',HIDE)
  const body=part(rig,'body',0,.98,0),head=part(body.node,'head',0,.76,.12)
  body.loft(0,0,0,[[-.16,0],[-.13,.3,.23],[.04,.29,.22],[.2,.33,.26],[.4,.44,.31],[.56,.46,.3],[.68,.32,.24],[.74,.15,.14],[.76,0]],[dark,dark,skin,skin,skin,shade(skin,1.1),skin,skin],14)
  // A drowned ship's mail and a belt of its anchor chain.
  body.loft(0,.02,0,[[-.36,.4,.32],[-.32,.41,.33],[.02,.31,.245],[.05,.3,.24]],[iron,dark,shade(dark,1.3)],14)
  for(let j=0;j<12;j++){const q=j*tau/12;body.gem(.315*sin(q),.04,.25*cos(q),.045,.03,j%2?iron:shade(iron,1.3),.03)}
  body.gem(0,.04,.27,.09,.085,ice,.05);body.gem(0,.04,.3,.05,.05,glow,.04)
  // The breastplate is one frozen wave.
  for(let j=0;j<5;j++)for(const s of signs)body.sweep([[0,.18+j*.1,.28+.01*j,.0],[.14*s,.21+j*.1,.29+.01*j,.05,.03],[.29*s,.28+j*.095,.22,.045,.025],[.4*s,.38+j*.07,.1,0]],shade(j%2?ice:deep,1+.05*j),5)
  // Icebergs calve from the shoulders and back.
  for(const s of signs){
    for(const [x,y,z,X,Y,Z,w] of [[.36,.58,-.04,.62,1.02,-.16,.12],[.3,.62,-.14,.4,1.22,-.34,.12],[.44,.52,.06,.78,.78,.04,.09],[.18,.6,-.2,.2,1.08,-.44,.1],[.46,.48,-.08,.84,.62,-.22,.08]])
      {body.beam(x*s,y,z,(x+(X-x)*.6)*s,y+(Y-y)*.6,z+(Z-z)*.6,w,w*.8,deep,w*.8,5);body.spike((x+(X-x)*.58)*s,y+(Y-y)*.58,z+(Z-z)*.58,X*s,Y,Z,w*.8,pale,w*.65,5)}
    for(let j=0;j<6;j++){const q=.3+j*.42;lock(body,[[.26*s*sin(q),.7,.2*cos(q),.07],[.42*s*sin(q),.66,.32*cos(q),.1],[.52*s*sin(q),.52,.36*cos(q),.07],[.54*s*sin(q),.4,.36*cos(q),0]],shade(fur,.85+.1*(j%3)),5)}
  }
  body.finish()
  head.loft(0,0,0,[[-.15,.05,.06,0,.07],[-.1,.13,.13,0,.05],[0,.165,.17,0,.02],[.1,.16,.165],[.2,.12,.13],[.26,0]],skin,12)
  // Helm of a longship's prow, and a beard that has never thawed.
  head.loft(0,.09,-.01,[[-.02,.185,.19],[.0,.19,.195],[.12,.16,.165],[.2,.09,.1],[.23,0]],[iron,shade(iron,1.2),iron,iron],12)
  head.beam(0,.09,.19,0,-.05,.215,.025,.018,iron)
  head.sweep([[0,.1,.2,.03],[0,.3,.2,.04],[0,.46,.05,.03],[0,.5,-.1,0]],ice,5)
  for(const s of signs){
    eye(head,.07*s,.035,.165,.034,.02,glow);head.sweep([[.0,.07,.2,.012],[.08*s,.085,.18,.026],[.16*s,.08,.08,0]],pale,5)
    head.sweep([[.16*s,.14,-.02,.055],[.34*s,.18,-.02,.055],[.46*s,.34,.04,.04],[.45*s,.54,.12,0]],[iron,ice,ice,pale],7)
    for(let j=0;j<3;j++)head.spike((.04+.05*j)*s,-.06-.01*j,.17-.035*j,(.03+.06*j)*s,-.46+.09*j,.2-.03*j,.05,j%2?ice:pale,.04,5)
  }
  head.spike(0,-.08,.19,0,-.6,.24,.06,ice,.045,5);head.oval(0,-.02,.195,.03,.04,.035,skin,7);head.finish()
  const limbs=stand(part,rig,body,[.2,.86],[.47,.5],(l,s,h)=>{
    l.loft(.02*s,0,0,[[-h+.12,.13,.15],[-.5,.13,.15],[-.38,.14,.16,0,.02],[-.2,.18,.19],[.02,.19,.2],[.08,0]],[dark,skin,skin,dark,dark],10)
    l.loft(.02*s,-h,.05,[[.001,0],[.002,.17,.25],[.09,.17,.24],[.17,.15,.17,0,-.05],[.3,.16,.17,0,-.05],[.32,0]],[ink,iron,fur,fur,shade(fur,1.1)],10)
    for(let j=0;j<4;j++)l.spike((.02+.09*(j-1.5))*s,-h+.34,.12,(.02+.13*(j-1.5))*s,-h+.56-.05*abs(j-1.5),.16,.05,j%2?pale:ice,.04,5)
  },(a,s)=>{
    a.loft(.08*s,0,0,[[-.86,.09,.1,.06*s,.12],[-.62,.13,.14,.05*s,.08],[-.46,.12,.13,.04*s,.03],[-.3,.14,.15,.02*s],[-.06,.18,.18],[.1,.14,.15],[.15,0]],[skin,skin,shade(skin,.85),skin,skin,skin],10)
    a.loft(.13*s,-.6,.07,[[-.14,.12,.13,0,.03],[-.12,.15,.155,0,.03],[.1,.165,.17],[.13,.14,.15]],[iron,ice,iron],9)
    for(let i=0;i<3;i++)a.spike((.27)*s,-.66+.1*i,.04,(.46)*s,-.5+.11*i,-.02,.05,pale,.04,5)
    if(s>0){
      // The shield he is named for: a round of black ice with a sun trapped in it.
      a.solid([[-.05,0],[-.045,.46],[.0,.5],[.04,.44],[.075,.2],[.09,0]],[iron,iron,deep,ice,pale],14,(x,y,z)=>[.3+y*.75,-.62-x,.22+z*.95])
      a.gem(.39,-.62,.22,.09,.09,glow,.12);for(let i=0;i<8;i++){const q=i*tau/8;a.spike(.31,-.62+.44*sin(q),.22+.42*cos(q),.31,-.62+.62*sin(q),.22+.6*cos(q),.055,pale,.04,5)}
    }else{
      a.oval(.15*s,-.92,.14,.12,.12,.12,skin,8)
      // A mast, broken off and frozen into an axe.
      a.beam(.15*s,-1.02,-.5,.15*s,-.84,.95,.045,.04,dye('#5b4a48',stone),.045,7)
      for(const k of signs){a.beam(.15*s,-.87,.66,.15*s,-.87+k*.24,.68,.04,.05,k>0?ice:deep,.13,6);a.beam(.15*s,-.87+k*.22,.68,.15*s,-.87+k*.36,.7,.05,.012,pale,.17,6);a.spike(.15*s,-.87+k*.24,.76,.15*s,-.87+k*.4,.96,.04,ice,.07,5);a.spike(.15*s,-.87+k*.24,.6,.15*s,-.87+k*.38,.42,.04,ice,.07,5)}
      a.spike(.15*s,-.84,.92,.15*s,-.8,1.24,.05,glow,.04,5)
    }
  })
  rig.scale.set(2.2,2.2,2.2)
  return {kind:3,body,head,limbs}
}

function feathers(p,n,at,c){for(let i=0;i<n;i++){const [x,y,z,X,Y,Z,w]=at(i);p.sweep([[x,y,z,w*.4,.012],[x+(X-x)*.45,y+(Y-y)*.45,z+(Z-z)*.45,w,.014],[x+(X-x)*.85,y+(Y-y)*.85,z+(Z-z)*.85,w*.8,.01],[X,Y,Z,0]],c(i),4)}}
function vesper(t,rig){
  const {part,lock,pelt}=t,m=dye('#5b459c',FUR),d=dye('#241c48',FUR),c=dye('#d9c9ff',FUR),star=dye('#ffd9fb',GLOW),lens=dye('#ff8df2',GLOW),silver=dye('#c6c2e6',METAL)
  const body=part(rig,'body',0,.86,0),head=part(body.node,'head',0,.5,.5)
  pelt(body,[[-.7,.02,.01,.01],[-.64,.02,.13,.13],[-.48,.03,.215,.21],[-.25,.04,.21,.2],[0,.06,.23,.235],[.2,.1,.275,.31],[.36,.18,.25,.31],[.46,.32,.2,.24],[.54,.44,.15,.17],[.56,.46,.01,.01]],m,d,c,14)
  // Breast feathers in rows, each tipped like a night sky.
  for(let r=0;r<5;r++)feathers(body,5,j=>{const x=(j-2)*.095,y=.36-r*.11,z=.53-r*.045-abs(j-2)*.05;return [x*.8,y,z-.04,x*1.15,y-.2,z+.02,.055]},j=>shade((j+r)%2?c:m,.8+.1*r))
  body.finish()
  // A wide face of two dishes, each with a ground glass eye.
  head.oval(0,.05,-.02,.27,.23,.2,d,12)
  for(const s of signs){
    for(let r=0;r<3;r++)head.sweep(Array.from({length:10},(_,i)=>{const q=i*tau/9;return [.115*s+(.15-r*.03)*sin(q),.05+(.165-r*.03)*cos(q),.12+r*.028,.026,.02]}),r===1?m:shade(c,.8+.12*r),5)
    head.oval(.115*s,.05,.185,.068,.068,.035,silver,12);head.oval(.115*s,.05,.208,.052,.052,.026,lens,12);head.gem(.115*s,.05,.235,.012,.04,ink,.01)
    lock(head,[[.05*s,.17,.12,.03],[.16*s,.25,.08,.06],[.27*s,.36,-.02,.045],[.34*s,.5,-.1,0]],d,5);lock(head,[[.03*s,.16,.15,.02],[.14*s,.22,.13,.035],[.24*s,.31,.05,0]],c,4)
    // Orbits, still turning about her head.
    head.sweep(Array.from({length:8},(_,i)=>{const q=-.5+i*.6;return [.42*s*sin(q),.28+.2*cos(q),-.14-.1*sin(q),.012]}),silver,5)
    head.gem(.42*s,.3,-.23,.045,.06,star,.04)
  }
  head.sweep([[0,.08,.2,.03],[0,.03,.27,.04],[0,-.05,.28,.026],[0,-.11,.24,0]],gold,6);head.gem(0,.27,.11,.05,.11,star,.03)
  head.finish()
  const wings=signs.map(s=>{
    const w=part(body.node,'wing',.2*s,.22,.12),arm=[[0,0,0,.1],[.3*s,.26,-.06,.085],[.66*s,.48,-.12,.07],[1.08*s,.56,-.3,.05],[1.42*s,.5,-.56,.0]]
    w.sweep(arm,[m,m,d,d],7)
    const along=u=>{const k=Math.min(3,Math.floor(u*4)),f=u*4-k;return arm[k].slice(0,3).map((v,i)=>v+(arm[k+1][i]-v)*f)}
    feathers(w,11,i=>{const u=.12+i*.084,[x,y,z]=along(u);return [x,y,z,x+(.05+.5*u*u)*s,y-.42-.2*sin(u*PI)+.22*u,z-.55-.35*sin(u*2.4),.085]},i=>shade(i%2?m:d,1.05+.2*(i%3)))
    feathers(w,9,i=>{const u=.08+i*.1,[x,y,z]=along(u);return [x,y+.03,z+.02,x+.2*u*s,y-.24,z-.32,.07]},i=>shade(i%2?c:m,.85))
    for(let i=0;i<6;i++){const [x,y,z]=along(.2+i*.14);w.gem(x,y+.06,z+.04,.024,.036,star,.02)}
    w.finish();return w.node
  })
  const tail=part(body.node,'tail',0,.04,-.6)
  feathers(tail,7,i=>{const x=(i-3)*.12;return [x*.3,0,0,x*2.1,-.08+.06*cos(i-3),-.85+abs(x)*.5,.09]},i=>shade(i%2?m:d,1.2));for(let i=0;i<7;i++){const x=(i-3)*.12;tail.gem(x*1.7,-.02,-.68+abs(x)*.4,.03,.04,star,.012)};tail.finish()
  const legs=paws(part,rig,.86,[.18,.24,.18,-.42],(l,x,fore,y)=>{
    l.loft(0,0,0,[[-y+.06,.05,.06,0,fore?.03:.0],[-.55,.05,.06,0,fore?.0:-.08],[-.4,.08,.1,0,fore?-.02:-.03],[-.2,.13,.17,0,.02],[0,.14,.18],[.1,.08,.1],[.13,0]],[gold,gold,m,m,d,d],9)
    for(let i=-1;i<=1;i++){l.beam(i*.03,-y+.06,.04,i*.1,-y+.03,.19,.035,.03,gold,.03,6);l.spike(i*.1,-y+.035,.18,i*.12,-y+.005,.3,.03,ink,.03,5)}
    l.spike(0,-y+.05,-.0,0,-y+.01,-.13,.03,ink,.03,5)
    feathers(l,3,i=>[(i-1)*.06,-.12,.1,(i-1)*.1,-.4,.03,.06],i=>i%2?c:d)
  })
  rig.scale.setScalar(2.2)
  return {kind:4,body,head,tail:tail.node,legs,wings}
}

function aurum(t,rig){
  const {part,lock,pelt}=t,m=dye('#d79a45',FUR),d=dye('#8a3f1c',FUR),c=dye('#f8e3b0',FUR),sun=dye('#ffcf3a',GLOW),flame=dye('#e8842a',FUR),ruby=dye('#c22f3a',SATIN)
  const body=part(rig,'body',0,.9,0),head=part(body.node,'head',0,.36,.7)
  pelt(body,[[-.8,.05,.01,.01],[-.74,.05,.18,.18],[-.58,.06,.28,.29],[-.36,.04,.27,.27],[-.1,.03,.26,.26],[.14,.05,.33,.35],[.36,.09,.36,.4],[.52,.16,.31,.34],[.66,.26,.2,.24],[.7,.28,.01,.01]],m,shade(m,.7),c,14)
  // Three tides of mane. The outermost lifts like the rays of a noon sun.
  for(let r=0;r<4;r++)for(let j=0;j<13;j++){
    const q=j*tau/13+r*.24,up=(1+cos(q))/2,R=.24+r*.055,L=.2+.09*r+.1*(1-up),z=.68-r*.12,cy=.3-r*.045,X=sin(q),Y=cos(q)
    lock(body,[[X*R*.6,cy+Y*R*.65,z,.07],[X*R*1.15,cy+Y*R*1.15,z-.03,.11],[X*(R+L*.7),cy+Y*(R+L*.62)-.04,z-.14-.05*r,.08],[X*(R+L*1.15),cy+Y*(R+L)-.02,z-.3-.07*r,0]],r===3?shade(d,1+.2*(j%2)):r===2?shade(flame,.9+.15*(j%2)):shade(m,1.05+.14*((j+r)%3)),5)
  }
  for(let j=0;j<11;j++){const q=(j-5)*.36;body.spike(.42*sin(q),.27+.42*cos(q),.4,.8*sin(q),.3+.78*cos(q)+(j%2?.0:.1),.18,.055,j%2?sun:gold,.025,4)}
  for(const s of signs){
    // Broken barding from an older king's reign.
    body.sweep([[.1*s,.42,.1,.05],[.31*s,.34,.06,.11,.03],[.42*s,.1,.05,.12,.03],[.38*s,-.14,.08,.07,.02],[.28*s,-.24,.1,0]],gold,7)
    body.sweep([[.1*s,.38,-.16,.04],[.27*s,.3,-.2,.09,.03],[.35*s,.08,-.22,.1,.03],[.3*s,-.12,-.2,0]],gold,7);body.gem(.41*s,.14,.1,.06,.09,ruby,.04)
    body.sweep([[.36*s,.3,.13,.012],[.44*s,.1,.14,.014],[.4*s,-.12,.16,0]],sun,4)
  }
  body.finish()
  pelt(head,[[-.2,.06,.01,.01],[-.15,.06,.17,.18],[-.02,.05,.21,.2],[.1,.03,.19,.17],[.2,-.02,.145,.125],[.31,-.045,.125,.1],[.4,-.055,.1,.08],[.43,-.055,.01,.01]],m,shade(m,.8),c,14)
  // The mask of office. It covers the brow and nose, and it never blinks.
  head.sweep([[0,.25,-.02,.0],[0,.25,.06,.13,.03],[0,.17,.17,.12,.03],[0,.07,.26,.07,.025],[0,.0,.38,.05,.02],[0,-.03,.44,0]],gold,8)
  head.gem(0,.19,.17,.045,.07,ruby,.03);head.oval(0,-.03,.42,.065,.04,.035,d,7)
  for(const s of signs){
    eye(head,.115*s,.065,.165,.042,.022,sun);head.sweep([[.03*s,.12,.2,.015],[.11*s,.13,.17,.04],[.2*s,.17,.06,.03],[.27*s,.26,-.06,0]],gold,6)
    lock(head,[[.15*s,.18,-.06,.05],[.22*s,.26,-.08,.07,.03],[.27*s,.31,-.12,0]],d,6)
    head.oval(.06*s,-.075,.37,.06,.05,.06,c,8);head.spike(.065*s,-.09,.39,.075*s,-.24,.4,.026,bone,.024,6);for(let j=0;j<3;j++)head.sweep([[.08*s,-.06-.015*j,.4,.004],[.2*s,-.04-.04*j,.38,.004],[.32*s,-.05-.07*j,.3,0]],bone,3)
    lock(head,[[.14*s,-.02,.08,.06],[.2*s,-.12,.06,.08],[.2*s,-.26,.02,.05],[.16*s,-.38,0,0]],flame,5)
  }
  head.finish()
  const jaw=part(head.node,'jaw',0,-.09,.06);pelt(jaw,[[-.06,0,.02,.02],[0,-.01,.13,.05],[.14,-.02,.105,.045],[.26,-.02,.08,.045],[.31,-.015,.01,.01]],m,ink,c,10)
  for(const s of signs)jaw.spike(.055*s,.0,.27,.058*s,.09,.28,.018,bone,.016,5);lock(jaw,[[0,-.03,.24,.06],[0,-.12,.23,.075],[0,-.24,.17,.05],[0,-.34,.1,0]],d,6);jaw.finish()
  const tail=part(body.node,'tail',0,.06,-.72);tail.sweep([[0,0,0,.06],[0,-.12,-.2,.045],[0,-.2,-.44,.036],[0,-.08,-.68,.034],[0,.06,-.8,.02]],m,7);for(let j=0;j<5;j++){const q=j*tau/5;lock(tail,[[0,.02,-.74,.05],[.07*sin(q),.1+.05*cos(q),-.86,.06],[.05*sin(q),.2,-1.0,0]],j%2?flame:d,4)};tail.finish()
  const legs=paws(part,rig,.9,[.27,.34,.22,-.52],(l,x,fore,y)=>{
    const k=fore?1.12:1
    l.loft(0,0,0,[[-y+.1,.09*k,.1*k,0,.02],[-.6,.085*k,.1*k,0,fore?0:-.07],[-.42,.11*k,.13*k,0,fore?0:-.02],[-.2,.15*k,.2*k,0,.03],[.02,.15*k,.2*k],[.13,.09,.12],[.17,0]],[m,m,m,m,m,m],10)
    l.loft(.01*x,-y,.07,[[.001,0],[.002,.13*k,.17*k],[.08,.13*k,.16*k],[.15,.09*k,.1*k,0,-.05],[.16,0]],[ink,c,m,m],9)
    for(let i=-1;i<=1;i++)l.spike(.01*x+i*.075,-y+.05,.21,.01*x+i*.085,-y+.005,.32,.03,gold,.028,5)
    if(fore){l.loft(0,-.56,0,[[-.12,.115,.125],[-.1,.135,.145],[.08,.15,.16],[.11,.13,.14]],[shade(gold,.7),gold,shade(gold,1.1)],10);l.gem(0,-.55,.165,.05,.07,ruby,.03)}
  })
  rig.scale.setScalar(2.3)
  return {kind:0,body,head,jaw:jaw.node,tail:tail.node,legs}
}

function thorn(t,rig){
  const {part,lock}=t,bark=dye('#5a4438',stone),pith=dye('#8b6a4c',stone),moss=dye('#4e7a3c',CLOTH),leafy=dye('#79a53f',CLOTH),rose=dye('#c42c56',CLOTH),bloom=dye('#ff6f94',CLOTH),sap=dye('#b8ff52',GLOW)
  const body=part(rig,'body',0,1.02,0),head=part(body.node,'head',0,.88,.1)
  const vine=(p,path,w,barbs=1)=>{p.sweep(path.map((q,i)=>[...q,i===path.length-1?0:w*(1-.45*i/path.length)]),[bark,pith,bark],6);if(barbs)for(let i=1;i<path.length-1;i++)p.spike(...path[i],path[i][0]+.07*sin(i*2.3),path[i][1]+.08,path[i][2]+.07*cos(i*2.3),w*.5,bone,w*.45,4)}
  const flower=(p,x,y,z,r,X=0,Y=0,Z=1)=>{for(let k=0;k<2;k++)for(let i=0;i<5;i++){const q=i*tau/5+k*.6,a=r*(1-.4*k),ux=cos(q),uy=sin(q);p.sweep([[x,y,z,r*.2],[x+a*.7*ux+X*r*.2,y+a*.7*uy*(1-abs(Y)*.6)+Y*r*.2,z-a*.7*uy*Y+Z*r*(.2+.2*k),r*.42,.02],[x+a*1.15*ux+X*r*.5,y+a*1.15*uy*(1-abs(Y)*.6)+Y*r*.5,z-a*1.1*uy*Y+Z*r*(.35+.3*k),0]],k?bloom:rose,4)}p.gem(x+X*r*.4,y+Y*r*.4,z+Z*r*.5,r*.24,r*.24,sap,r*.2)}
  // A narrow waist of plaited trunks rising out of a skirt of roots.
  body.loft(0,0,0,[[-.12,.2,.19],[.06,.155,.14],[.24,.19,.165],[.42,.29,.215],[.58,.33,.21],[.7,.2,.16],[.82,.085,.085],[.94,.08,.08]],[bark,pith,bark,bark,shade(bark,1.15),bark,pith],11)
  for(let j=0;j<6;j++){const q=j*tau/6;vine(body,[[.2*sin(q),-.1,.18*cos(q)],[.19*sin(q+.6),.1,.17*cos(q+.6)],[.21*sin(q+1.2),.28,.19*cos(q+1.2)],[.31*sin(q+1.7),.46,.24*cos(q+1.7)],[.3*sin(q+2.1),.64,.2*cos(q+2.1)]],.042,j%2)}
  for(let j=0;j<15;j++){
    const q=j*tau/15+.1,r=j%3===0?1.15:.9,h=.98-.06*(j%4)
    if(abs(sin(q))<.35&&cos(q)>0&&j%2)continue
    body.sweep([[.12*sin(q),.0,.12*cos(q),.07],[.27*sin(q)*r,-.2,.26*cos(q)*r,.075],[.4*sin(q+.15)*r,-.52,.38*cos(q+.15)*r,.055],[.5*sin(q+.05)*r,-h+.06,.48*cos(q+.05)*r,.035],[.66*sin(q-.1)*r,-h,.64*cos(q-.1)*r,0]],shade(j%2?bark:pith,.85+.1*(j%3)),6)
  }
  for(let j=0;j<16;j++){const q=j*.93,y=-.12-.05*(j%5);leaf(body,.2*sin(q),y+.1,.2*cos(q),.42*sin(q),y-.14,.4*cos(q),.075,j%3?leafy:moss)}
  // The cradle in her chest, where the missing keeper sleeps.
  body.oval(0,.45,.2,.115,.14,.07,ink,10);body.oval(0,.44,.225,.07,.1,.05,sap,9)
  for(const s of signs)for(let j=0;j<3;j++)body.sweep([[.05*s,.6-j*.02,.24,.012],[(.1+.02*j)*s,.5-j*.03,.29,.02],[(.08-.02*j)*s,.36-j*.02,.29,.018],[.0,.28,.24,0]],j%2?pith:bark,5)
  flower(body,.2,.62,.17,.1);flower(body,-.23,.53,.17,.075);flower(body,.1,.2,.17,.06)
  for(const s of signs){vine(body,[[.2*s,.62,-.1],[.36*s,.86,-.26],[.6*s,1.12,-.24],[.74*s,1.36,-.08],[.66*s,1.52,.06]],.06);vine(body,[[.12*s,.6,-.14],[.2*s,.9,-.36],[.44*s,1.26,-.46],[.5*s,1.62,-.34],[.36*s,1.82,-.2]],.055)
    flower(body,.7*s,1.4,-.02,.1,.3*s,.3);flower(body,.42*s,1.66,-.3,.09,0,.5);for(let j=0;j<8;j++){const u=j/8;leaf(body,(.3+.4*u)*s,.8+.6*u,-.26+.1*u,(.42+.5*u)*s,.7+.66*u+.12*(j%2),-.36+.2*(j%3)*.5,.08,j%2?leafy:moss)}}
  body.finish()
  // A calm face carved in pale wood beneath a crown of briars.
  head.loft(0,0,0,[[-.18,.025,.03,0,.1],[-.13,.075,.075,0,.075],[-.04,.115,.12,0,.035],[.06,.125,.14],[.15,.115,.13],[.22,.06,.07],[.24,0]],[pith,pith,shade(pith,1.15),shade(pith,1.15),pith,bark],12)
  head.sweep([[0,.08,.135,.012],[0,.0,.165,.02],[0,-.035,.155,0]],shade(pith,1.25),5);head.sweep([[-.05,-.085,.135,0],[0,-.092,.15,.012],[.05,-.085,.135,0]],rose,5)
  for(const s of signs){
    eye(head,.052*s,.03,.128,.032,.014,sap);head.sweep([[.015*s,.065,.145,.006],[.06*s,.08,.135,.013],[.11*s,.06,.09,0]],bark,5)
    for(let j=0;j<4;j++)vine(head,[[.05*s+.03*j*s,.19-.02*j,.02-.05*j],[(.14+.07*j)*s,.36-.02*j,-.0-.07*j],[(.17+.12*j)*s,.54-.05*j,.05-.08*j],[(.12+.16*j)*s,.7-.09*j,.02-.06*j]],.034)
    for(let j=0;j<4;j++)lock(head,[[.09*s,.16,-.02-.04*j,.05],[(.17+.02*j)*s,.04,-.05-.05*j,.055],[(.2+.03*j)*s,-.2,-.06-.06*j,.045],[(.18+.05*j)*s,-.48-.06*(j%2),-.04-.07*j,0]],shade(j%2?moss:leafy,.8+.12*j),5)
  }
  flower(head,0,.24,.09,.085,0,.4,.8);flower(head,.13,.2,.06,.055,.4,.2,.7);flower(head,-.13,.2,.06,.055,-.4,.2,.7);head.finish()
  const limbs=stand(part,rig,body,[.15,.92],[.34,.6],(l,s,h)=>{
    l.sweep([[0,0,0,.1],[.03*s,-.32,.03,.09],[.02*s,-.62,-.03,.065],[.03*s,-h+.08,.02,.075],[.04*s,-h+.02,.1,.03]],[bark,pith,bark,bark],8)
    for(let i=-2;i<=2;i++)l.sweep([[.03*s,-h+.09,.02,.04],[.03*s+.07*i,-h+.04,.14,.035],[.03*s+.11*i,-h+.002,.27-.03*i*i,0]],i%2?pith:bark,5)
  },(a,s)=>{
    vine(a,[[0,.02,0],[.12*s,-.2,.0],[.13*s,-.46,.06],[.18*s,-.74,.2],[.2*s,-.86,.27]],.095,0);vine(a,[[.03*s,.05,-.05],[.19*s,-.18,-.06],[.09*s,-.42,-.02],[.24*s,-.62,.1],[.17*s,-.8,.22]],.045);vine(a,[[0,.04,.06],[.05*s,-.2,.09],[.21*s,-.4,.12],[.12*s,-.62,.2],[.22*s,-.8,.26]],.04)
    // Long, hooked fingers.
    for(let i=0;i<5;i++){const q=(i-2)*.34;a.sweep([[.2*s,-.8,.24,.04],[.2*s+.13*sin(q),-.95,.31+.05*cos(q),.034],[.2*s+.2*sin(q),-1.1,.35,.024],[.2*s+.19*sin(q),-1.24,.29,0]],[bark,pith,bone],5)}
    flower(a,.1*s,.1,.04,.12,.3*s,.6,.5);for(let j=0;j<6;j++)leaf(a,.05*s,.06-.06*j,-.02,(.24+.03*(j%2))*s,.0-.1*j,-.12+.08*(j%3),.07,j%2?leafy:moss)
  })
  rig.scale.setScalar(2.05)
  return {kind:3,body,head,limbs}
}

function bellows(t,rig){
  const {part}=t,plate=dye('#4a4650',METAL),soot=dye('#262329',SATIN),brass=dye('#b87b34',METAL),fire=dye('#ff7418',GLOW),white=dye('#ffd27a',GLOW),hide=dye('#7a4634',HIDE)
  const body=part(rig,'body',0,.86,0),head=part(body.node,'head',0,.8,.24)
  // A boiler with a grate for a heart.
  body.loft(0,.36,0,[[-.46,0],[-.44,.24,.22],[-.3,.42,.38],[-.05,.5,.45],[.2,.48,.42],[.38,.34,.3],[.45,0]],[soot,plate,plate,shade(plate,1.15),plate,soot],16)
  for(const y of [.07,.32,.57])body.loft(0,y,0,[[-.03,y===.32?.505:.45,y===.32?.455:.4],[0,y===.32?.525:.47,y===.32?.475:.42],[.03,y===.32?.505:.45,y===.32?.455:.4]],brass,16)
  for(let j=0;j<16;j++){const q=j*tau/16;body.gem(.53*sin(q),.32,.48*cos(q),.024,.024,shade(brass,1.3),.024)}
  const ring=(p,x,y,z,r,w,c)=>p.sweep(Array.from({length:13},(_,i)=>[x+r*sin(i*tau/12),y+r*cos(i*tau/12),z,w]),c,6)
  body.solid([[0,.215],[.015,.215],[.016,0]],[fire,white],14,(x,y,z)=>[x,.33-z,.43+y]);ring(body,0,.33,.465,.225,.04,brass)
  for(let j=-2;j<=2;j++){const h=Math.sqrt(1-(j*.4)**2)*.21;body.beam(j*.085,.33-h,.475,j*.085,.33+h,.475,.018,.018,soot)}
  body.beam(-.2,.33,.485,.2,.33,.485,.016,.016,soot)
  for(let j=0;j<5;j++)body.sweep([[(j-2)*.08,.1,.43,.02],[(j-2)*.1,.02,.42,.03],[(j-2)*.09,-.06-.02*(j%2),.36,0]],j%2?fire:white,5)
  body.loft(0,-.06,0,[[-.16,.2,.18],[-.13,.27,.24],[.06,.25,.23]],[soot,hide],12)
  for(const s of signs){
    // Chimneys over the shoulders, leather lungs behind them.
    body.beam(.22*s,.6,-.2,.27*s,1.18,-.32,.1,.085,plate,.1,10);body.loft(.27*s,1.18,-.32,[[-.03,.1,.1],[0,.13,.13],[.07,.125,.125],[.071,.085,.085],[.03,0]],[brass,brass,soot,fire],10);body.loft(.245*s,.88,-.26,[[-.03,.115,.115],[.03,.115,.115]],brass,10)
    for(let j=0;j<5;j++)body.solid([[-.035,.15+.02*(j%2),.19],[0,.21,.25],[.035,.15,.19]],j%2?hide:shade(hide,.75),9,(x,y,z)=>[.24*s+x,.2-z,-.46-j*.07+y])
    body.beam(.24*s,.2,-.76,.24*s,.2,-.84,.22,.2,brass,.26,8);body.sweep([[.24*s,.42,-.5,.035],[.4*s,.56,-.42,.035],[.44*s,.58,-.2,.035],[.36*s,.5,.0,.03]],brass,7)
  }
  body.finish()
  // An anvil-browed helm with a furnace door for a jaw.
  head.loft(0,0,0,[[-.17,.14,.14,0,.05],[-.12,.19,.2,0,.04],[.05,.21,.21],[.14,.18,.18],[.19,0]],[soot,plate,plate,shade(plate,1.2)],8)
  head.loft(0,.12,.05,[[-.04,.19,.2],[0,.27,.27],[.07,.25,.25],[.09,.1,.1],[.091,0]],[soot,iron,shade(iron,1.3),iron],4)
  head.beam(-.13,.045,.2,.13,.045,.2,.022,.022,white,.02,6);for(const s of signs){head.gem(.085*s,.045,.225,.05,.026,white,.02);head.sweep([[.23*s,.13,.0,.06],[.4*s,.17,.04,.055],[.52*s,.28,.12,.035],[.55*s,.42,.2,0]],[iron,brass,brass],6);head.beam(.12*s,-.03,.21,.1*s,-.16,.23,.022,.022,brass)}
  for(let i=0;i<4;i++)head.beam(-.08+i*.053,-.045,.23,-.08+i*.053,-.145,.24,.012,.012,soot);head.gem(0,-.095,.215,.1,.055,fire,.02);head.finish()
  const limbs=stand(part,rig,body,[.24,.74],[.52,.5],(l,s,h)=>{
    l.beam(0,.02,0,.03*s,-.4,.02,.1,.09,soot,.1,8);l.loft(.03*s,-h,.03,[[.001,0],[.002,.2,.27],[.1,.2,.26],[.2,.15,.18,0,-.03],[.4,.17,.18,0,-.02],[.45,.12,.13]],[ink,plate,brass,plate,plate],9)
    l.oval(.02*s,-.3,.1,.1,.1,.09,brass,8);l.beam(.12*s,-.1,-.08,.12*s,-.5,-.1,.03,.03,brass);l.sweep([[-.08,-h+.24,.17,.0],[.0,-h+.28,.195,.02],[.08,-h+.24,.17,0]],fire,4)
  },(a,s)=>{
    a.loft(.04*s,.02,0,[[-.2,.14,.15],[-.17,.24,.25],[.04,.25,.26],[.16,.16,.17],[.19,0]],[soot,brass,plate,shade(plate,1.2)],10);for(let i=0;i<3;i++)a.spike((.14+.05*i)*s,.12-.07*i,.0,(.26+.09*i)*s,.32-.13*i,-.04,.045,iron,.04,5)
    a.beam(.07*s,-.12,0,.13*s,-.46,.04,.09,.08,soot,.09,8);a.beam(.0,-.14,.1,.06*s,-.46,.13,.03,.03,brass)
    if(s<0){
      // The right hand is the hammer that shaped the mountain.
      a.beam(.13*s,-.42,.04,.15*s,-.82,.12,.11,.12,plate,.11,9);a.beam(.15*s,-.98,-.22,.15*s,-.98,.52,.23,.25,iron,.21,8);for(const z of [-.2,.46])a.beam(.15*s,-.98,z,.15*s,-.98,z+.07,.27,.27,brass,.25,8);a.beam(.15*s,-.98,.53,.15*s,-.98,.56,.17,.17,fire,.15,8)
    }else{
      a.loft(.15*s,-.72,.1,[[-.22,.14,.15],[-.18,.19,.2],[.16,.17,.18],[.28,.12,.13]],[brass,plate,plate],9);a.gem(.15*s,-.74,.31,.07,.1,fire,.03)
      for(let i=0;i<3;i++)a.sweep([[.15*s+(i-1)*.12,-.9,.16,.06],[.15*s+(i-1)*.15,-1.06,.28,.055],[.15*s+(i-1)*.13,-1.2,.24,.02]],[iron,brass,iron],6);a.sweep([[.04*s,-.86,.02,.06],[-.04*s,-.98,.12,.05],[.02*s,-1.12,.2,0]],iron,6)
    }
  })
  rig.scale.setScalar(2.35)
  return {kind:3,body,head,limbs}
}

function asterion(t,rig){
  const {part,lock,pelt}=t,m=dye('#e9dcc0',FUR),d=dye('#2f4f92',FUR),blue=dye('#27468c',CLOTH),night=dye('#1b2a5c',CLOTH),star=dye('#7ff0ff',GLOW),skin=dye('#d9c49c',HIDE)
  const body=part(rig,'body',0,1.02,0),head=part(body.node,'head',0,.74,.24)
  body.loft(0,0,0,[[-.14,.24,.2],[.06,.235,.19],[.2,.29,.235],[.38,.42,.31],[.54,.47,.31],[.68,.36,.27],[.8,.2,.2,0,.06],[.84,0]],[skin,skin,skin,shade(skin,1.08),shade(skin,1.1),m,m],15)
  for(const s of signs){
    body.oval(.17*s,.45,.24,.17,.11,.09,shade(skin,1.12),10);for(let j=0;j<3;j++)body.oval(.075*s,.27-j*.1,.205-.012*j,.066,.045,.04,shade(skin,1.06),7)
    // A harness of gold, and the night sky for a mantle.
    body.sweep([[0,.34,.31,.03,.015],[.17*s,.5,.33,.045,.018],[.35*s,.66,.18,.055,.02],[.36*s,.68,-.06,.05,.02],[.2*s,.5,-.29,.03]],gold,6)
    for(let j=0;j<7;j++){const q=.35+j*.38;lock(body,[[.2*s*sin(q),.8,.1+.16*cos(q),.08],[.36*s*sin(q),.76,.26*cos(q),.12],[.5*s*sin(q),.6,.33*cos(q),.08],[.54*s*sin(q),.42,.35*cos(q),0]],shade(j%2?d:blue,.9+.25*(j%3)),5)}
  }
  body.gem(0,.36,.33,.11,.13,gold,.05);body.gem(0,.36,.365,.06,.085,star,.04);for(let i=0;i<8;i++){const q=i*tau/8;body.spike(.09*sin(q),.36+.1*cos(q),.34,.19*sin(q),.36+.2*cos(q),.32,.025,gold,.012,4)}
  body.loft(0,-.05,0,[[-.05,.25,.21],[0,.275,.235],[.06,.25,.205]],gold,14);body.gem(0,-.04,.25,.07,.07,star,.03)
  for(const z of [1,-1])body.patch(6,6,(u,v)=>{const x=(u-.5)*z*(.36+.1*(1-v)),y=-.05-.55*(1-v);return [x,y,z*(.22+.11*(1-v)-.6*x*x)]},(u,v)=>shade(v<.12?gold:night,.9+.2*sin(u*9)))
  for(const z of [1,-1])body.patch(10,9,(u,v)=>{const x=(u-.5)*z*(.7+.5*(1-v));return [x,.66-1.25*(1-v),-.3-.28*(1-v)+.35*x*x*v-.04*cos(x*16)*(1-v)]},(u,v)=>v<.08?gold:shade(blue,.7+.2*sin(u*24)+.2*v))
  // Stars stitched where the bull stands in the summer sky.
  for(const [x,y,w] of [[0,.4,.05],[-.14,.28,.03],[.13,.24,.035],[-.04,.08,.03],[-.27,.02,.045],[.25,-.04,.03],[.06,-.16,.05],[-.16,-.3,.03],[.3,-.32,.04],[-.34,-.4,.03]])
    {const v=1-(.66-y)/1.25;body.gem(x,y,-.315-.28*(1-v)+.35*x*x*v,w,w*1.3,star,.02)}
  for(const [x,y,w] of [[-.08,-.2,.03],[.07,-.32,.04],[-.05,-.46,.03]])body.gem(x,y,.235+.11*((-.05-y)/.55),w,w*1.3,star,.02)
  body.finish()
  pelt(head,[[-.2,.08,.01,.01],[-.15,.08,.16,.18],[-.02,.06,.195,.19],[.12,.02,.165,.155],[.26,-.05,.12,.115],[.38,-.095,.115,.1],[.46,-.105,.085,.07],[.48,-.105,.01,.01]],m,d,skin,14)
  head.oval(0,-.09,.45,.1,.07,.045,dye('#54433f',HIDE),9);for(let i=0;i<10;i++){const q=(i/9-.5)*4.6;head.gem(.052*sin(q),-.155-.052*cos(q)+.03,.485,.014,.014,gold,.014)}
  for(let j=0;j<5;j++)lock(head,[[(j-2)*.05,.2,.02,.05],[(j-2)*.07,.2,.14,.055],[(j-2)*.06,.08,.21,.035],[(j-2)*.05,-.01,.21,0]],shade(d,.9+.2*(j%2)),5);head.gem(0,.12,.215,.045,.075,star,.03)
  for(const s of signs){
    eye(head,.13*s,.05,.17,.034,.024,star);head.sweep([[.05*s,.11,.21,.012],[.13*s,.115,.17,.03],[.2*s,.08,.08,0]],d,5);head.oval(.045*s,-.075,.485,.02,.022,.012,ink,6)
    lock(head,[[.17*s,.09,-.04,.05],[.3*s,.06,-.06,.07,.03],[.4*s,-.01,-.08,0]],m,6)
    // Horns wide enough to carry a constellation.
    const horn=[[.13*s,.19,-.02,.085],[.34*s,.27,-.04,.082],[.56*s,.3,.04,.068],[.7*s,.42,.17,.05],[.72*s,.62,.26,.028],[.66*s,.78,.28,0]]
    head.sweep(horn,[gold,bone,bone,gold,gold],9);for(let i=1;i<5;i++)head.gem(horn[i][0],horn[i][1]+horn[i][3]*.9,horn[i][2]+.03,.022,.04,star,.02)
    head.loft(.17*s,.21,-.02,[[-.04,.09,.09],[.0,.105,.105],[.04,.09,.09]],gold,9)
  }
  head.finish()
  const limbs=stand(part,rig,body,[.18,.94],[.45,.54],(l,s,h)=>{
    l.loft(.01*s,0,0,[[-h+.12,.06,.07,0,-.02],[-h+.3,.065,.075,0,-.09],[-h+.42,.085,.1,0,-.07],[-.34,.13,.15,0,.05],[-.14,.17,.19,0,.03],[.04,.17,.17],[.1,0]],[m,m,m,m,skin,skin],10)
    l.loft(.01*s,-h,.0,[[.001,0],[.002,.115,.14],[.12,.08,.095],[.14,0]],[ink,gold,shade(gold,1.2)],9);for(let j=0;j<5;j++){const q=j*tau/5;lock(l,[[.05*sin(q),-h+.32,-.05+.05*cos(q),.05],[.1*sin(q),-h+.2,-.03+.1*cos(q),.055],[.12*sin(q),-h+.08,.12*cos(q),0]],j%2?d:m,4)}
    l.sweep([[-.1,-.26,.17,.02],[0,-.22,.21,.04],[.1,-.26,.17,.02]],gold,6)
  },(a,s)=>{
    a.loft(.05*s,0,0,[[-.8,.085,.09,.08*s,.12],[-.6,.12,.125,.07*s,.08],[-.44,.1,.11,.05*s,.03],[-.24,.145,.15,.02*s],[-.04,.175,.18],[.1,.13,.14],[.15,0]],[skin,skin,skin,skin,shade(skin,1.08),skin],11)
    a.loft(.03*s,.06,0,[[-.14,.21,.22],[-.11,.23,.24],[.02,.21,.22],[.11,.11,.12],[.13,0]],[gold,blue,gold,gold],11);a.gem(.18*s,.02,.14,.06,.08,star,.04)
    a.loft(.125*s,-.62,.085,[[-.12,.1,.105,0,.02],[-.1,.125,.13,0,.02],[.1,.14,.145],[.13,.115,.12]],[gold,blue,gold],10);a.oval(.135*s,-.88,.14,.1,.1,.1,skin,8)
    if(s<0){
      // The labrys: two crescent moons on a pole of brass.
      a.beam(.135*s,-1.0,-.55,.135*s,-.74,1.12,.036,.036,gold,.036,8)
      for(const k of signs){const pts=Array.from({length:9},(_,i)=>{const q=(i/8-.5)*2.3;return [q,k*(.16+.3*cos(q)),.36*sin(q)]});a.patch(8,2,(u,v)=>{const [q,y,z]=pts[Math.round(u*8)],w=.3+.7*v;return [.135*s+(v===.5?.03:0),-.77+y*w,.86+z*(.35+.65*v)]},(u,v)=>v>.9?star:shade(gold,.8+.3*v));a.patch(8,2,(u,v)=>{const [q,y,z]=pts[8-Math.round(u*8)],w=.3+.7*v;return [.135*s-(v===.5?.03:0),-.77+y*w,.86+z*(.35+.65*v)]},(u,v)=>v>.9?star:shade(gold,.8+.3*v))}
      a.gem(.135*s,-.77,.86,.07,.09,star,.09);a.spike(.135*s,-.745,1.08,.135*s,-.7,1.34,.045,gold,.04,5)
    }
  })
  rig.scale.setScalar(2.2)
  return {kind:3,body,head,limbs}
}

// `kind` picks how each one attacks: hook, pounce, wingbeat or fist.
export const keeperKinds={'The Copper Hart':hart,'Skeld the Pale':skeld,Vesper:vesper,Aurum:aurum,'Mother Thorn':thorn,'The Bellows':bellows,Asterion:asterion,
 'Orra, the Footfall':bellows,'Cantor Venn':thorn,'Mara of the Chorus':thorn,'The Borrowed King':asterion}

// The eight orders. Each has one idea that reads from behind at arm's length
// on a phone: feathers, thorns, ice, orbits, mane, antlers, furnace, wings.
// Builders come from models.js. Coordinates are local to the joint they join.
import * as T from './three.js'
import {dye,shade,METAL,GLOW,HIDE,FUR,CLOTH,ink,bone,bronze,gold} from './finish.js'

const PI=Math.PI,tau=PI*2,signs=[-1,1],{sin,cos}=Math
const frost=dye('#bfeaff',[.55,.42,0]),hide=dye('#8a6a4a',FUR),bark=dye('#5d4231',HIDE),leaf=dye('#5f9a4c',CLOTH)
const obsidian=dye('#2b2530',METAL),ember=dye('#ff6a1c',GLOW),dawn=dye('#ffe9ae',GLOW)
const star=dye('#a88cff',GLOW)

// A cut crystal from a point along a direction. Six edges, one bright facet.
function crystal(p,x,y,z,dx,dy,dz,w,tint){
  const mx=x+dx*.68,my=y+dy*.68,mz=z+dz*.68
  p.beam(x,y,z,mx,my,mz,w*.74,w,tint,w*.6,5)
  p.beam(mx,my,mz,x+dx,y+dy,z+dz,w,0,shade(tint,1.2),w*.8,5)
}
function feather(p,x,y,z,dx,dy,dz,w,tint){
  const q=(t,lift=0)=>[x+dx*t,y+dy*t+lift*sin(t*PI),z+dz*t]
  p.sweep([[...q(0),.008],[...q(.2,.02),w*.62,.012],[...q(.52,.04),w,.013],[...q(.82,.03),w*.7,.01],[...q(1),0]],[shade(tint,.55),tint,shade(tint,1.18),ink],5)
}
const hoop=(r,n,f)=>Array.from({length:n+1},(_,i)=>f(i*tau/n,r))
// A floating ornament keeps its own node so that it can turn or beat.
function charm(make,body,list,name,x,y,z,kind,extra){
  const p=make(body,name,x,y,z)
  list.push({node:p.node,kind,home:[x,y,z],...extra})
  return p
}

export function mantleOf(a,t,s,[m,c,e,g]){
  const {sweep,gem,spike,loft}=a
  const roll=(path,col,n=6)=>sweep(path.map(([x,...r])=>[x*s,...r]),col,n)
  if(t===1){
    // Travel furs, thrown over the plate, with a guide's quills on one side.
    for(let j=0;j<11;j++){
      const q=j*tau/11,X=.03+.2*cos(q),Z=.19*sin(q)
      roll([[X*.55,.17,Z*.55,.05],[X,.142,Z,.074],[X*1.2,.06,Z*1.22,.05],[X*1.28,-.035,Z*1.3,0]],shade(hide,.82+.3*((j*7)%5)/5),5)
    }
    if(s>0)for(let j=0;j<3;j++)feather(a,.09,.15,-.03-j*.05,.13+j*.06,.36-j*.075,-.12-j*.06,.045,j===1?e:c)
  }else if(t===2){
    for(let j=0;j<4;j++){
      const z=.15-j*.1,h=.33-Math.abs(j-1.2)*.05
      roll([[.05,.09,z,.062],[.19,.15,z*1.1,.056],[.31,.24,z*1.15-.02,.041],[.33,.24+h*.55,z*1.1-.05,.024],[.24,.24+h,z-.08,0]],[bronze,e,bronze,bone],6)
      roll([[.14,.0,z,.04],[.29,-.02,z*1.2,.03],[.4,.04,z*1.3-.03,0]],[bronze,e],5)
    }
  }else if(t===3){
    [[.0,.1,.1,.1,.42,.06,.075],[.1,.1,.02,.24,.44,-.02,.09],[.12,.08,-.1,.3,.3,-.16,.07],[.14,.03,.11,.34,.2,.1,.058],[-.02,.1,-.12,.06,.34,-.2,.062],[.16,-.02,.0,.36,.05,-.03,.05]]
      .forEach(([x,y,z,X,Y,Z,w],j)=>crystal(a,x*s,y,z,X*s,Y,Z,w,j%3===1?g:frost))
  }else if(t===4){
    // A crescent rises off each shoulder, with a captive star between its horns.
    const arc=Array.from({length:12},(_,i)=>{const q=-.55*PI+i*1.42*PI/11;return [(.2+.235*cos(q)),.26+.235*sin(q),-.02,.052*sin(PI*(i+.02)/11.04)**.7,.03]})
    roll(arc,e,6)
    roll(arc.map(([x,y,z,w])=>[x-.012,y,z+.024,w*.4]),star,5)
    gem(.21*s,.28,-.01,.055,.085,star,.05)
  }else if(t===5){
    // Lion masks in a mane of beaten gold.
    for(let j=0;j<11;j++){
      const q=j*tau/11+.2,r=.34+.05*(j%2)
      roll([[.2+.1*cos(q)*.4,.09+.1*sin(q),.1*cos(q),.055],[.17,.09+.22*sin(q),.24*cos(q),.06,.03],[.09,.09+r*sin(q),r*cos(q),0]],[e,j%2?gold:e],5)
    }
    a.oval(.235*s,.08,0,.1,.13,.13,m,9)
    a.oval(.32*s,.035,0,.06,.06,.075,shade(e,1.1),8)
    for(const k of signs){gem(.315*s,.12,.058*k,.02,.024,g,.03);spike(.2*s,.2,.09*k,.2*s,.29,.11*k,.04,m)}
    roll([[.34,.09,0,.03],[.36,.03,0,.03],[.35,.0,0,0]],ink,5)
  }else if(t===6){
    for(let j=0;j<5;j++){
      const q=j*1.24,z=.15*sin(q)
      roll([[-.08,.13,z,.035],[.06,.2,z*1.3,.05],[.19,.13+.05*cos(q*2),z*1.1,.045],[.26,.24+.05*j%.1,z*.8,.03],[.34,.36+.05*cos(q),z*1.4-.04,0]],[bark,shade(bark,1.3),bark,shade(leaf,.8)],6)
    }
    for(let j=0;j<9;j++){
      const q=j*tau/9,X=.09+.2*cos(q),Z=.2*sin(q)
      roll([[X*.7,.14,Z*.7,.012],[X,.13,Z,.07,.016],[X*1.35,.05,Z*1.35,.05,.014],[X*1.55,-.05,Z*1.6,0]],shade(leaf,.8+.4*((j*5)%4)/4),4)
    }
    for(const k of signs)gem((.2+.03*k)*s,.27,.08*k,.04,.055,g,.04)
  }else if(t===7){
    // Broken slabs with the forge still burning between them.
    [[.06,.1,.12,.12,.33,.06,.11],[.13,.08,-.02,.24,.4,-.05,.13],[.06,.09,-.15,.1,.29,-.13,.1],[.2,-.0,.06,.24,.16,.05,.1]].forEach(([x,y,z,X,Y,Z,w])=>{
      a.beam(x*s,y,z,(x+X*.5)*s,y+Y*.55,z+Z*.5,w,w*.8,obsidian,w*.7,4)
      a.beam((x+X*.5)*s,y+Y*.52,z+Z*.5,(x+X*.53)*s,y+Y*.6,z+Z*.53,w*.86,w*.7,ember,w*.62,4)
      a.beam((x+X*.53)*s,y+Y*.6,z+Z*.53,(x+X)*s,y+Y,z+Z,w*.82,.012,obsidian,w*.6,4)
    })
    for(const k of signs)roll([[-.1,.09,k*.17,0],[.02,.06,k*.22,.013],[.1,.1,k*.21,.01],[.2,.03,k*.18,0]],ember,4)
  }else if(t===8){
    for(let j=0;j<5;j++){
      const z=.1-j*.055,h=.5-j*.075
      roll([[.03,.1,z,.03,.05],[.14,.2-j*.02,z,.06,.03],[.23+j*.05,.1+h*.62,z-.05,.052,.02],[.2+j*.075,.1+h,z-.11,0]],[e,m,j%2?m:dawn],5)
    }
    gem(.1*s,.13,.17,.05,.09,g,.05)
  }
}

export function crownOf(p,t,[m,c,e,g]){
  const {sweep,gem,spike}=p
  for(const s of signs){
    const roll=(path,col,n=6)=>sweep(path.map(([x,...r])=>[x*s,...r]),col,n)
    if(t===1&&s>0)for(let j=0;j<2;j++)feather(p,.24,.2,-.02-j*.06,.12+j*.05,.34-j*.1,-.26,.044,j?e:c)
    if(t===2){
      roll([[.2,.27,.0,.05],[.33,.36,-.04,.042],[.42,.49,-.06,.034],[.4,.66,-.1,.02],[.33,.78,-.12,0]],[bronze,e,bronze,bone],7)
      roll([[.34,.38,-.04,.03],[.47,.4,.05,.022],[.53,.5,.1,0]],[e,bone],5)
      roll([[.42,.5,-.06,.026],[.55,.57,-.1,.018],[.58,.69,-.13,0]],[bronze,bone],5)
    }
    if(t===3)for(let j=0;j<3;j++)crystal(p,(.07+j*.09)*s,.26-j*.03,.13-j*.1,(.03+j*.07)*s,.33-j*.075,-.05-j*.04,.046,j===1?g:frost)
    if(t===5)for(let j=0;j<6;j++){
      const q=.18+j*.42,r=.31
      roll([[r*.82*sin(q),.09+r*.8*cos(q),-.05,.045],[r*1.15*sin(q),.08+r*1.13*cos(q),-.13,.055,.025],[r*1.62*sin(q),.07+(r+.02*(j%2))*1.62*cos(q),-.24,0]],[e,j%2?gold:e],5)
    }
    if(t===6){
      roll([[.17,.28,.02,.05],[.29,.4,-.02,.045],[.33,.55,-.08,.034],[.45,.68,-.1,.024],[.46,.86,-.14,0]],[bark,shade(bark,1.25),bark,shade(bark,1.35)],6)
      roll([[.31,.47,-.05,.03],[.46,.5,.04,.022],[.56,.6,.06,0]],bark,5)
      roll([[.33,.57,-.08,.026],[.25,.68,-.1,.018],[.26,.8,-.08,0]],bark,5)
      for(const [x,y,z] of [[.47,.55,.05],[.4,.68,-.1],[.26,.74,-.09],[.5,.78,-.13]])roll([[x,y,z,.008],[x+.05,y+.03,z,.045,.012],[x+.11,y-.02,z-.02,0]],leaf,4)
      gem(.33*s,.6,-.04,.028,.045,g,.028)
    }
    if(t===7){
      roll([[.2,.22,.0,.085],[.36,.3,-.03,.078],[.47,.43,.02,.062],[.45,.58,.12,.04],[.36,.66,.23,0]],[obsidian,obsidian,shade(obsidian,1.3),ember],7)
      for(let j=0;j<2;j++)roll([[.23+j*.06,.24+j*.05,.07,.012],[.3+j*.06,.3+j*.06,.055,.014],[.34+j*.06,.38+j*.05,.07,0]],ember,4)
    }
    if(t===8){
      for(let j=0;j<3;j++)roll([[.26,.14+j*.045,.03,.03],[.34+j*.02,.26+j*.06,-.05,.045,.016],[.4-j*.015,.42+j*.09,-.17,0]],[e,j===1?dawn:m],5)
    }
  }
  if(t===3)crystal(p,0,.3,.1,0,.42,-.06,.056,frost)
  if(t===4){
    // An upturned moon behind the brow.
    sweep(Array.from({length:14},(_,i)=>{const q=-1.18*PI+i*1.36*PI/13;return [.33*cos(q),.43+.33*sin(q),-.09,.05*sin(PI*(i+.02)/13.04)**.7,.026]}),e,6)
    gem(0,.5,-.08,.06,.1,star,.05)
  }
}

export function backOf(make,body,t,[m,c,e,g],shards){
  const list=[]
  if(shards!=null){sunRing(make,body,list,shards);return list}
  if(t===1){
    // Bedroll, straps and a small lantern that swings with the stride.
    const p=make(body,'pack',0,.62,-.36)
    p.beam(-.33,0,0,.33,0,0,.1,.1,hide,.1,9)
    for(const s of signs){p.beam(.17*s,0,0,.21*s,0,0,.112,.112,bark,.112,9);p.gem(.335*s,0,0,.012,.06,shade(hide,.6),.06)}
    p.beam(-.3,.115,.02,.3,.115,.02,.055,.055,c,.055,7)
    p.finish()
    const l=charm(make,body,list,'lantern',.36,.55,-.36,'swing')
    l.beam(0,0,0,0,-.07,0,.008,.008,bronze,.008,4)
    l.loft(0,-.17,0,[[-.075,0],[-.07,.05,.05],[-.05,.056,.056],[-.049,.036,.036],[.045,.036,.036],[.05,.056,.056],[.085,.02,.02],[.09,0]],[bronze,e,bronze,g,bronze,e,bronze],6)
    l.finish()
  }else if(t===2){
    const p=make(body,'thorns',0,0,-.27)
    for(let j=0;j<4;j++)p.sweep([[0,.62-j*.15,0,.055],[0,.7-j*.15,-.14,.045],[0,.84-j*.16,-.27+j*.02,.026],[0,1.0-j*.17,-.31+j*.03,0]],[bronze,e,bone],6)
    p.finish()
  }else if(t===3){
    for(const s of signs){
      const p=charm(make,body,list,'icewing',.13*s,.56,-.3,'beat',{s,amp:.05})
      ;[[.3,.5,-.18,.06],[.44,.32,-.22,.062],[.46,.1,-.2,.052],[.36,-.1,-.16,.042]].forEach(([x,y,z,w],j)=>crystal(p,.02*s,.03-j*.03,0,x*s,y,z,w,j===1?g:frost))
      p.finish()
    }
  }else if(t===4){
    for(let k=0;k<2;k++){
      const p=charm(make,body,list,'orbit',0,.62,-.42,'orbit',{rate:k?-.5:.36,tilt:k?1.05:.52})
      const R=k?.36:.52
      p.sweep(hoop(R,28,(q,r)=>[r*cos(q),r*sin(q),0,.013]),e,5)
      for(let j=0;j<(k?2:3);j++){const q=j*tau/(k?2:3);p.gem(R*cos(q),R*sin(q),0,.045,.06,j?star:g,.045)}
      p.finish()
    }
  }else if(t===5){
    const p=make(body,'mane',0,.7,-.24)
    for(let j=-5;j<=5;j++){
      const q=j*.29,r=.5+.06*(j&1)
      p.sweep([[.17*sin(q),.0+.06*cos(q),0,.05],[.36*sin(q),.27*cos(q),-.11,.062,.026],[r*1.12*sin(q),r*cos(q),-.2,0]],[e,j&1?gold:c],5)
    }
    p.finish()
  }else if(t===6){
    const p=make(body,'roots',0,.5,-.3)
    for(const s of signs)for(let j=0;j<3;j++){
      const f=1-j*.2
      p.sweep([[.05*s,-.12-j*.08,0,.04],[.22*s*f,.05,-.12,.05],[.4*s*f,.26*f,-.2,.038],[.5*s*f,.5*f,-.18,.022],[.42*s*f,.72*f,-.12,0]],[bark,shade(bark,1.3),bark,shade(leaf,.8)],6)
      for(let i=0;i<2;i++)p.sweep([[(.4+.08*i)*s*f,(.28+.2*i)*f,-.2,.01],[(.47+.09*i)*s*f,(.24+.2*i)*f,-.23,.06,.014],[(.52+.1*i)*s*f,(.13+.2*i)*f,-.26,0]],shade(leaf,.9+.2*i),4)
      p.gem(.43*s*f,.62*f,-.15,.03,.045,g,.03)
    }
    p.finish()
  }else if(t===7){
    const p=make(body,'furnace',0,0,-.3)
    for(const s of signs)for(let j=0;j<3;j++){
      const y=.62-j*.17,L=.4-j*.07
      p.beam(.07*s,y,-.02,(.12+L*.25)*s,y+L*.42,-.12,.085,.075,obsidian,.075,6)
      p.beam((.12+L*.25)*s,y+L*.42,-.12,(.13+L*.27)*s,y+L*.47,-.127,.06,.05,ember,.055,6)
      p.beam((.12+L*.3)*s,y+L*.36,-.1,(.12+L*.72)*s,y+L*.98,-.2,.062,0,obsidian,.05,4)
    }
    p.sweep([[0,.74,-.02,0],[0,.5,-.07,.028],[0,.24,-.07,.022],[0,.06,-.02,0]],ember,5)
    p.finish()
  }else if(t===8){
    for(const s of signs)for(let k=0;k<2;k++){
      const p=charm(make,body,list,'lightwing',.1*s,.6-k*.14,-.31,'beat',{s,amp:.13-k*.03,lag:k*.7})
      for(let j=0;j<5;j++){
        const a=.98-j*.27-k*.62,L=(.86-j*.1)*(k?.68:1),X=cos(a)*L,Y=sin(a)*L
        p.sweep([[.03*s,0,-j*.012,.014],[X*.36*s,Y*.36+.03,-.05-j*.015,.052,.012],[X*.74*s,Y*.74+.03,-.1-j*.02,.046,.01],[X*s,Y,-.17-j*.025,0]],[e,j%2?m:dawn,dawn],5)
      }
      p.finish()
    }
    const h=charm(make,body,list,'halo',0,1.02,-.3,'halo',{rate:.22})
    h.sweep(hoop(.35,30,(q,r)=>[r*cos(q),r*sin(q),0,.014]),dawn,5)
    for(let j=0;j<12;j++){const q=j*tau/12;h.spike(.38*cos(q),.38*sin(q),0,(j%3?.46:.55)*cos(q),(j%3?.46:.55)*sin(q),0,.022,e,.012,4)}
    h.finish()
  }
  return list
}

// The Dawnbroken Mantle. Eight rays of a broken sun stand off the cloak.
// Each recovered shard relights one. The rest stay cracked and dark.
function sunRing(make,body,list,shards){
  const p=make(body,'sun ring',0,.68,-.46);p.node.scale.setScalar(1.3)
  const dark=dye('#54392c',[.6,0,0]),lit=dye('#ffc23d',GLOW)
  for(let j=0;j<8;j++){
    // First ray stands at the top, the rest are recovered sunwise.
    const q=PI/2-j*tau/8,on=j<shards,tone=on?gold:dark
    p.sweep(Array.from({length:6},(_,i)=>{const a=q-.3+i*.6/5;return [.33*cos(a),.33*sin(a),0,i===0||i===5?.024:.034,.026]}),tone,6)
    const r=on?.55:.43+.035*(j%3)
    p.beam(.36*cos(q),.36*sin(q),0,.42*cos(q),.42*sin(q),-.01,.036,.056,tone,.028,4)
    p.beam(.42*cos(q),.42*sin(q),-.01,r*cos(q),r*sin(q),-.03,.056,on?0:.03,tone,.028,4)
    if(on){
      p.gem(.335*cos(q),.335*sin(q),-.03,.036,.05,lit,.03)
      p.beam(.4*cos(q),.4*sin(q),-.034,.5*cos(q),.5*sin(q),-.044,.02,0,lit,.012,4)
    }
  }
  p.gem(0,0,-.05,.1,.15,gold,.05)
  p.gem(0,0,-.09,.066,.115,lit,.05)
  for(const s of signs)p.sweep([[.05*s,.08,.0,.022],[.16*s,.14,.05,.026],[.27*s,.13,.17,.02],[.32*s,.08,.3,0]],gold,6)
  p.finish()
  list.push({node:p.node,kind:'sun',home:[0,.68,-.46]})
}

export function sway(list,time,gait,stride){
  for(const c of list){
    const {node,kind,home}=c
    if(kind==='orbit'){node.rotation.set(c.tilt+.08*sin(time*.7),.5*sin(time*.31),time*c.rate,'YXZ');node.position.y=home[1]+.03*sin(time*1.3)}
    else if(kind==='halo'){node.rotation.z=time*c.rate;node.position.y=home[1]+.018*sin(time*1.7)}
    else if(kind==='beat'){
      const b=sin(time*(1.5+gait*2.2)-(c.lag||0))
      node.rotation.y=c.s*(c.amp*b*(1+gait)-.1+.3*gait);node.rotation.z=c.s*c.amp*.6*b
    }else if(kind==='swing'){node.rotation.x=.12*sin(time*2.1)+.34*gait*sin(time*11.31);node.rotation.z=.1*sin(time*1.7)+.2*stride}
    else if(kind==='sun')node.position.y=home[1]+.008*sin(time*1.9)
  }
}

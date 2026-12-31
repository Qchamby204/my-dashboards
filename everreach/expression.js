// Living faces. The head stays one mesh: lids, brows and lips are ranges of
// its vertices, nudged from their sculpted places only when a look changes.
const {sin,abs,min,max,floor,exp}=Math

// What the sculptor hands over: named vertex ranges, by side.
export function faceOf(mesh,marks){
  if(!marks.length)return null
  const attr=mesh.geometry.attributes.position,parts=[]
  for(const [kind,side,from,to] of marks){
    const base=attr.array.slice(from*3,to*3)
    let low=9,high=-9
    for(let i=1;i<base.length;i+=3){low=min(low,base[i]);high=max(high,base[i])}
    parts.push({kind,side,from:from*3,base,low,high})
  }
  const first=min(...parts.map(q=>q.from)),last=max(...parts.map(q=>q.from+q.base.length))
  return {attr,parts,first,last,now:[0,0,0,0,0],goal:[0,0,0,0,0],drawn:[0,0,0,0,0],time:0,seed:Math.random()*40}
}

// How far each row drops as the mouth opens: lips, the dark between, the shine.
const parting=[[1,.5,0],[.76,.38,0],[1,1,1]]

// Weights: lids shut, brows (down and in below zero, raised above), mouth
// open, mouth corners (snarl below zero, smile above), gaze to one side.
function shape(face){
  const [shut,brow,open,curl,gaze]=face.now,dst=face.attr.array
  for(const {kind,side,from,base,low,high} of face.parts){
    for(let i=0;i<base.length;i+=3){
      let x=base[i],y=base[i+1],z=base[i+2]
      if(kind==='eye'||kind==='iris'){
        if(kind==='iris')x+=gaze*.011
        const line=low+(high-low)*(kind==='iris'?.18:.24)
        y+=(line-y)*shut*.93;z-=.011*shut
      }else if(kind==='brow'){
        const inner=1-min(1,max(0,(abs(x)-.02)/.15))
        y+=brow<0?brow*(.007+.02*inner):brow*(.006+.022*inner)
        x+=brow<0?side*brow*.008*inner:0
        z+=brow<0?-brow*.004:0
      }else{
        const u=min(1,abs(x)/.077),fall=1-u*u,at=i/3,row=floor(at%33/11)
        y+=open*fall*(.007-.043*parting[floor(at/33)][row])
        y+=curl*.013*u*u;x*=1-open*.1+max(0,curl)*.09
        z-=open*.004*u
      }
      dst[from+i]=x;dst[from+i+1]=y;dst[from+i+2]=z
    }
  }
  // Send only the stretch of the head that holds the face.
  face.attr.clearUpdateRanges();face.attr.addUpdateRange(face.first,face.last-face.first)
  face.attr.needsUpdate=true
}

export function express(face,time,{ready=0,strike=0,power=0,pain=0,death=0,cast=false,effort=0,friendly=false,talk=false}={}){
  const g=face.goal,s=time+face.seed
  // Two blinks in a row now and then, never on a clock.
  const beat=s/3.7,n=floor(beat),q=(beat-n)*3.7,twice=sin(n*12.9)>.55
  const blink=max(0,1-abs(q-.09)/.09,twice?1-abs(q-.36)/.09:0)
  g[0]=.1*ready;g[1]=-.55*ready;g[2]=0;g[3]=.12*(1-ready)*max(0,sin(s*.31));
  g[4]=(1-ready)*.8*max(-1,min(1,sin(floor(s/2.3)*7.1)*1.6))*(sin(floor(s/2.3)*3.3)>.1?1:0)
  if(friendly&&!ready){g[1]=.55+.3*max(0,sin(s*.43));g[3]=.4+.25*max(0,sin(s*.31))}
  if(talk){g[2]=max(0,.2+.34*sin(time*15.3)*sin(time*5.7)+.16*sin(time*22.1));g[4]=0}
  if(strike>0){
    // Teeth set through the wind-up, a shout on the blow.
    const shout=exp(-(((strike-.52)/.17)**2))
    g[1]=cast?.5*shout-.3:-1;g[0]=cast?.3*(1-shout):.22;g[2]=shout*(.45+.55*power);g[3]=cast?0:-.6
  }
  if(effort){g[0]=.4;g[1]=-.8;g[3]=-.4}
  if(pain>0){const k=1-pain;g[0]=max(g[0],k*1.1);g[1]=-1;g[2]=max(g[2],.7*k);g[3]=-.9*k}
  if(death>0){g[0]=min(1,death*3);g[1]=.25;g[2]=.35*(1-death*.5);g[3]=0;g[4]=0}
  const dt=time-face.time;face.time=time
  const jump=dt<=0||dt>.25,slow=jump?1:1-exp(-dt*20)
  let moved=0
  for(let i=0;i<5;i++){
    face.now[i]+=(g[i]-face.now[i])*slow
    if(i===0&&!death)face.now[0]=max(face.now[0],blink)
    face.now[0]=min(1,face.now[0])
    moved=max(moved,abs(face.now[i]-face.drawn[i]))
  }
  if(moved>.02){shape(face);for(let i=0;i<5;i++)face.drawn[i]=face.now[i]}
}

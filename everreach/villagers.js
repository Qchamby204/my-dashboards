// The people who live here. They share a hero's joints, so every pose works,
// but they dress for a trade and carry its tools, not a sword.
import {dye,shade,METAL,GLOW,CLOTH,HIDE,FUR,ink,belt} from './finish.js'

const {sin,cos,PI}=Math,signs=[-1,1]
const wool=c=>dye(c,CLOTH),skinny=c=>dye(c,HIDE),iron=dye('#8b929c',METAL),brass=dye('#d9a648',METAL)
const straw=wool('#d8b25e'),linen=wool('#e8dcc2'),oak=dye('#7a4f30',[.12,0,0]),paper=dye('#f3e6c4',[.1,0,0])

// coat, shirt, trousers, accent, then what sets the figure apart.
const wardrobe={
  warden:{coat:'#a5452f',shirt:'#e2d3b0',legs:'#4c4654',mark:'#f0b440',hat:'kettle',top:'tabard',tool:'spear',belt:1,pads:1},
  courier:{coat:'#b8322d',shirt:'#eadbbd',legs:'#54422f',mark:'#f2c14e',hat:'cap',top:'jacket',back:'cloak',bag:1,tool:'letter',belt:1},
  scribe:{coat:'#3f6a78',shirt:'#efe3c8',legs:'#3d3547',mark:'#e0a44a',hat:'bun',top:'shawl',skirt:1,bag:1,tool:'quill',glasses:1},
  miner:{coat:'#a35a2c',shirt:'#d9c7a0',legs:'#4a3a34',mark:'#ff9b3d',hat:'lamp',top:'braces',tool:'pick',belt:1,sleeves:0},
  fisher:{coat:'#4d7896',shirt:'#dfe6e4',legs:'#3a4a60',mark:'#9fe7ff',hat:'hood',top:'fur',tool:'gaff',belt:1},
  lenser:{coat:'#5a4590',shirt:'#e9e0f0',legs:'#332d50',mark:'#e6b8ff',hat:'goggles',top:'coat',skirt:1,tool:'spyglass',belt:1},
  drover:{coat:'#c08a3e',shirt:'#f0e2bd',legs:'#6b4a34',mark:'#d14f35',hat:'wrap',top:'sash',tool:'crook',belt:1},
  herbalist:{coat:'#4f7f4a',shirt:'#eee4c4',legs:'#4a4330',mark:'#d8719a',hat:'wreath',top:'apron',skirt:1,tool:'basket'},
  smith:{coat:'#6b3b30',shirt:'#c9b592',legs:'#3b3138',mark:'#ff7a2c',hat:'band',top:'apron',hide:1,tool:'hammer',sleeves:0,belt:1},
  keeper:{coat:'#e6dcc0',shirt:'#fff6dc',legs:'#7a6a55',mark:'#58c4e6',hat:'veil',top:'shawl',skirt:1,back:'cloak',tool:'lantern'},
  farmer:{coat:'#77834a',shirt:'#e8d7ae',legs:'#5c4736',mark:'#d8b25e',hat:'straw',top:'braces',tool:'fork',belt:1,sleeves:0},
  child:{coat:'#4f86b5',shirt:'#f0dcae',legs:'#6a4f3c',mark:'#e8a33a',top:'braces',sleeves:0},
  baker:{coat:'#c98f7a',shirt:'#f4ead2',legs:'#6a4c44',mark:'#c0503c',hat:'kerchief',top:'apron',skirt:1,tool:'loaf',sleeves:0}
}
export const trades=Object.keys(wardrobe)
const known={Talan:'warden',Pell:'courier',Odile:'scribe',Sera:'miner',Nym:'fisher',Corin:'lenser',Fen:'drover',Ashra:'herbalist',Bryn:'smith',Miriel:'keeper'}
export const tradeOf=name=>known[name]||''

function hat(p,kind,mark,coat,hair){
  if(kind==='straw'||kind==='kettle'){
    const c=kind==='straw'?straw:iron,w=kind==='straw'?.44:.33
    p.loft(0,.185,-.02,[[-.035,w*.96,w*.94],[-.01,w,w*.98],[.03,.27,.27],[.06,.262,.262],[.16,.22,.22],[.21,.12,.12],[.225,0]],[shade(c,.7),c,shade(mark,.9),c,c,shade(c,1.1)],14)
    if(kind==='kettle'){p.gem(0,.42,-.02,.035,.06,brass)}
  }else if(kind==='cap'){
    p.loft(0,.17,-.03,[[0,.25,.255],[.04,.262,.265],[.1,.27,.27,.02,-.02],[.17,.2,.21,.05,-.05],[.2,0,0,.05,-.05]],[belt,coat,coat,shade(coat,1.12)],12)
    p.sweep([[0,.185,.2,.13,.02],[0,.18,.33,.11,.014],[0,.165,.37,0]],shade(coat,.7),6)
    p.sweep([[.24,.23,0,.01],[.3,.37,-.09,.05,.012],[.31,.5,-.24,.035,.01],[.27,.56,-.36,0]],mark,5)
  }else if(kind==='lamp'){
    p.loft(0,.17,-.02,[[-.02,.27,.27],[.02,.29,.29],[.04,.25,.25],[.13,.22,.22],[.2,.1,.1],[.21,0]],[belt,belt,skinny('#6b4a30'),skinny('#7d5838'),skinny('#7d5838')],12)
    p.loft(0,.26,.24,[[-.05,0],[-.045,.05,.05],[.045,.05,.05],[.07,0]],brass,7);p.gem(0,.26,.29,.034,.045,dye('#ffd76a',GLOW),.02)
  }else if(kind==='hood'){
    p.loft(0,0,-.05,[[-.2,.22,.17,0,-.06],[-.05,.265,.2,0,-.075],[.12,.28,.23,0,-.05],[.25,.23,.23,0,-.02],[.34,.12,.14,0,-.04],[.37,0,0,0,-.07]],coat,14)
    for(let i=0;i<17;i++){const a=(i/16-.5)*PI*1.62,x=.245*sin(a),y=.05+.265*cos(a);p.oval(x,y,.12-.03*cos(a),.052,.05,.06,shade(linen,.86+.08*(i%2)),6)}
  }else if(kind==='goggles'||kind==='band'){
    p.loft(0,.165,-.025,[[-.03,.272,.27],[.03,.276,.272]],kind==='band'?mark:belt,14)
    if(kind==='goggles')for(const s of signs){p.oval(.085*s,.175,.235,.062,.062,.035,brass,9);p.oval(.085*s,.175,.262,.044,.044,.02,dye('#9fe9ff',GLOW),8)}
    else p.sweep([[-.2,.17,-.14,.03,.012],[-.25,.08,-.22,.035,.01],[-.24,-.04,-.27,0]],mark,5)
  }else if(kind==='wrap'){
    for(let i=0;i<4;i++)p.loft(0,.15+i*.052,-.02,[[-.036,.255-i*.026,.25-i*.026,0,-.005*i],[0,.283-i*.032,.278-i*.03,(i%2?.012:-.012)],[.036,.25-i*.034,.245-i*.032]],shade(i%2?mark:linen,1-.05*i),12)
    p.oval(0,.34,-.03,.13,.05,.13,linen,8);p.gem(0,.21,.26,.036,.05,brass,.02)
    p.sweep([[.14,.17,-.2,.06,.025],[.17,.0,-.27,.07,.02],[.13,-.2,-.26,.05,.015],[.12,-.3,-.22,0]],mark,6)
  }else if(kind==='wreath'){
    for(let i=0;i<14;i++){const a=i*PI/7,x=.262*sin(a),z=.255*cos(a)-.025,y=.17+.025*cos(a*2)
      if(i%3)p.sweep([[x,y,z,.012],[x*1.12,y+.05,z*1.12,.04,.012],[x*1.2,y+.11,z*1.16,0]],wool(i%2?'#5d8a42':'#83a850'),4)
      else{p.oval(x,y+.03,z,.05,.04,.05,mark,6);p.gem(x*1.09,y+.04,z*1.09,.02,.02,straw)}}
  }else if(kind==='kerchief'||kind==='veil'){
    const c=kind==='veil'?linen:mark
    p.loft(0,.02,-.05,[[kind==='veil'?-.36:-.06,.24,.12,0,-.13],[.05,.27,.19,0,-.075],[.16,.27,.25,0,-.01],[.25,.215,.21],[.32,.1,.11],[.34,0]],[c,c,c,shade(c,1.05),c],14)
    if(kind==='veil'){p.loft(0,.185,-.02,[[-.018,.268,.262],[.018,.272,.264]],brass,14);p.gem(0,.2,.26,.03,.05,dye('#74e4ff',GLOW),.018)}
    else p.oval(0,.0,-.27,.07,.05,.05,c,6)
  }else if(kind==='bun'){
    p.oval(0,.27,-.23,.12,.11,.11,hair,9);p.beam(-.17,.33,-.22,.17,.22,-.25,.012,.008,brass)
  }
}

function tool(part,hand,kind,mark){
  const w=part(hand,'weapon',0,-.566,.171),pole=(low,high,r=.024)=>w.loft(0,0,0,[[low,0],[low+.01,r,r],[high,r*.85,r*.85],[high+.01,0]],oak,7)
  if(kind==='spear'){pole(-.75,1.15);w.loft(0,1.15,0,[[-.03,.03,.03],[.05,.075,.02],[.3,0]],iron,4,0);w.sweep([[0,1.1,.01,.02],[.1,1.05,0,.08,.012],[.32,.98,-.02,.07,.01],[.42,1.02,-.03,0]],mark,5)}
  else if(kind==='pick'){pole(-.25,.62,.03);w.sweep([[-.36,.5,0,0],[-.18,.62,0,.035,.03],[0,.65,0,.05,.045],[.18,.62,0,.035,.03],[.36,.5,0,0]],iron,5)}
  else if(kind==='gaff'){pole(-.75,1.0);w.sweep([[0,.98,0,.022],[0,1.16,.02,.02],[.09,1.24,.03,.018],[.17,1.17,.03,.013],[.15,1.06,.03,0]],iron,6);w.oval(0,.72,0,.05,.09,.05,linen,6)}
  else if(kind==='crook'){pole(-.75,.95);w.sweep([[0,.94,0,.022],[.02,1.13,0,.022],[.13,1.24,0,.021],[.24,1.15,0,.019],[.2,1.03,0,.014],[.15,1.03,0,0]],oak,6);w.gem(0,.86,.02,.03,.05,mark)}
  else if(kind==='fork'){pole(-.6,.8);w.beam(-.12,.8,0,.12,.8,0,.018,.018,iron);for(let i=-1;i<=1;i++)w.beam(i*.1,.8,0,i*.12,1.1,.03,.016,.004,iron)}
  else if(kind==='hammer'){pole(-.18,.4,.028);w.beam(-.16,.42,0,.17,.42,0,.07,.075,iron,.07,6)}
  else if(kind==='lantern'){w.beam(0,-.02,0,0,-.16,.03,.01,.01,iron);w.loft(0,-.33,.03,[[-.13,.075,.075],[-.1,.09,.09],[-.09,.07,.07],[.08,.07,.07],[.09,.09,.09],[.16,.02,.02],[.17,0]],[brass,brass,brass,dye('#ffd98a',GLOW),brass,brass],8)}
  else if(kind==='basket'){w.loft(0,-.2,.05,[[-.09,0],[-.085,.13,.11],[.05,.18,.15],[.075,.19,.16],[.076,0]],[straw,straw,shade(straw,.7),wool('#5b4a30')],10);w.sweep([[-.17,-.13,.05,.014],[-.1,.0,.05,.014],[.1,.0,.05,.014],[.17,-.13,.05,.014]],straw,5)
    for(let i=0;i<7;i++){const a=i*2.4,r=.04+.015*i;w.oval(r*sin(a),-.1+.02*(i%2),.05+r*cos(a)*.8,.045,.05,.045,[mark,linen,wool('#7fa24b')][i%3],5)}}
  else if(kind==='loaf'){w.sweep([[-.02,-.16,.02,.02],[0,-.06,.05,.065],[.02,.12,.09,.07],[.03,.24,.1,.02]],dye('#c98a45',CLOTH),8);for(let i=0;i<3;i++)w.beam(-.04,-.04+i*.09,.1+.018*i,.07,.0+i*.09,.12+.018*i,.012,.006,linen)}
  else if(kind==='letter'){w.solid([[-.09,.13,.012],[.09,.13,.012]],paper,4,(a,b,c)=>[a*.9,b,c+.05],.5);w.oval(0,0,.065,.026,.026,.012,mark,7)}
  else if(kind==='quill')w.sweep([[0,-.1,.04,0],[0,.04,.05,.01],[.03,.17,.05,.04,.008],[.08,.3,.03,.035,.006],[.14,.38,.0,0]],linen,5)
  else if(kind==='spyglass'){w.beam(0,-.12,.02,0,.12,.06,.05,.05,oak,.05,9);w.beam(0,.12,.06,0,.28,.085,.04,.04,brass,.04,9);w.beam(0,-.16,.013,0,-.11,.022,.06,.06,brass,.06,9)}
  w.finish();return w.node
}

// Neighbours in one trade differ by town. `town` turns the dye a little.
export function dress({part,lock},rig,trade,skin,hair,town=0){
  const a=wardrobe[trade]||wardrobe.farmer
  const turn=c=>{const d=wool(c);if(town){d.offsetHSL(((town*.37)%1-.5)*.34,-.04,((town*.61)%1-.5)*.07)}return d}
  const coat=turn(a.coat),shirt=wool(a.shirt),legs=wool(a.legs),mark=turn(a.mark),hide=skinny('#5a3b2c')
  rig.userData.detail=1
  const b=part(rig,'body',0,.97,0),{loft,sweep,gem,beam,oval,patch}=b
  const jerkin=a.top==='braces'?shirt:a.top==='apron'||a.top==='shawl'?coat:coat
  loft(0,0,0,[[-.12,0],[-.1,.27,.2],[.04,.262,.19],[.15,.244,.178],[.3,.275,.2],[.43,.325,.228,0,.008],[.54,.352,.225,0,.006],[.63,.3,.19],[.7,.165,.14],[.72,0]],[ink,jerkin,jerkin,shade(jerkin,.88),jerkin,jerkin,shade(jerkin,1.06),jerkin,shirt],14)
  beam(0,.64,0,0,.9,0,.115,.105,skin)
  // An open collar over the shirt.
  if(a.top==='shawl'||a.top==='tabard');
  else if(a.top!=='braces'){
    sweep([[0,.36,.222,.0],[0,.5,.243,.06,.012],[0,.67,.165,.085,.012],[0,.71,.12,0]],shirt,6)
    for(const s of signs)sweep([[.02*s,.38,.238,.0],[.09*s,.52,.238,.034,.016],[.15*s,.66,.16,.045,.018],[.12*s,.74,.02,.03,.018],[0,.76,-.09,.02]],shade(coat,1.16),6)
    for(let j=0;j<3;j++)gem(0,.17+j*.075,.205+j*.012,.014,.014,brass,.012)
  }else for(const s of signs){sweep([[.11*s,.09,.19,.026,.01],[.15*s,.35,.226,.028,.01],[.17*s,.6,.18,.03,.01],[.15*s,.68,0,.03,.01],[.12*s,.5,-.21,.026,.01],[.1*s,.09,-.19,.024,.01]],hide,5);gem(.115*s,.14,.21,.026,.026,brass,.012)}
  if(a.belt){loft(0,.09,0,[[-.036,.272,.205],[.036,.268,.2]],belt,14);gem(0,.09,.21,.05,.045,brass,.02);oval(-.23,.0,.12,.065,.075,.055,hide,7)}
  if(a.skirt)loft(0,0,0,[[-.7,.36,.31],[-.68,.375,.325],[-.45,.33,.285],[-.2,.29,.235],[.07,.262,.196],[.09,0]],[mark,coat,coat,coat,coat],16)
  else if(a.top==='jacket'||a.top==='coat'||a.top==='tabard')for(const s of signs)loft(.13*s,0,0,[[-.28,.165,.2],[-.26,.17,.205],[.06,.142,.188]],[mark,coat],9)
  if(a.top==='apron'){
    const c=a.hide?skinny('#7b5236'):linen
    patch(6,6,(u,v)=>{const y=-.52+v*1.0,w=v>.62?.15:.21+.05*(1-v),x=(u-.5)*2*w,round=1-(x/.42)**2;return [x,y,(a.skirt?.205+.24*Math.max(0,.07-y):.212)*Math.sqrt(round)+.02+(y>.25?.018:0)]},(u,v)=>shade(c,.84+.16*sin(u*9+v*2)+(v<.1?-.15:0)))
    for(const s of signs)sweep([[.13*s,.46,.24,.014],[.15*s,.62,.16,.016],[.09*s,.72,-.04,.014]],c,5)
    beam(-.12,.0,.255,.12,.0,.255,.012,.012,shade(c,.6))
  }else if(a.top==='tabard'){
    for(const z of [1,-1])patch(5,6,(u,v)=>{const y=-.36+v*.98,x=(u-.5)*z*.32;return [x,y,z*(.236+.03*(y>.3)-.05*(y>.55)-.16*x*x*4)]},(u,v)=>shade(mark,.86+.14*sin(u*7+v*3)))
    gem(0,.36,.27,.075,.075,coat,.02);for(let i=0;i<8;i++){const q=i*PI/4;b.spike(.07*sin(q),.36+.07*cos(q),.277,.13*sin(q),.36+.13*cos(q),.267,.02,coat,.01,4)}
  }else if(a.top==='shawl'){
    loft(0,.42,0,[[-.17,.43,.29,0,.01],[-.14,.445,.305,0,.01],[.06,.45,.29],[.19,.4,.235],[.26,.22,.18],[.31,.14,.13],[.311,0]],[mark,shade(mark,.72),mark,shade(mark,1.1),mark],14)
    gem(0,.56,.275,.04,.05,brass,.025)
  }else if(a.top==='fur')for(let i=0;i<13;i++){const q=i*PI/6.5;lock(b,[[.17*sin(q),.7,.15*cos(q),.07],[.29*sin(q),.66,.22*cos(q),.09],[.37*sin(q),.55,.27*cos(q),.07],[.38*sin(q),.46,.28*cos(q),0]],dye(i%2?'#d9d3c4':'#b9b0a0',FUR),5)}
  else if(a.top==='sash')sweep([[.24,.62,.14,.05,.014],[.12,.45,.24,.055,.014],[-.06,.25,.23,.055,.014],[-.2,.08,.17,.05,.014],[-.27,-.12,.14,.06,.012],[-.29,-.3,.13,0]],mark,6)
  if(a.bag){
    sweep([[.2,.66,.1,.02,.01],[.05,.46,.25,.022,.01],[-.15,.22,.22,.022,.01],[-.29,.0,.08,.02,.01]],hide,5)
    loft(-.33,-.13,.02,[[-.13,.06,.13],[-.12,.075,.145],[.08,.08,.145],[.1,.06,.13],[.101,0]],[shade(hide,.7),hide,shade(hide,1.25),hide],6)
    gem(-.41,-.08,.02,.02,.03,brass,.03)
    if(trade==='courier'){b.beam(-.33,-.02,.07,-.36,.16,.1,.028,.028,paper,.028,7);b.beam(-.32,-.02,-.05,-.31,.12,-.07,.025,.025,paper,.025,7)}
  }
  b.finish()

  const cape=part(b.node,'cape',0,.62,-.2)
  if(a.back==='cloak')cape.patch(8,6,(u,v)=>{const x=(u-.5)*2,w=.2+.17*(1-v);return [x*w,-.92*(1-v),-.05-.05*(1-v)+.05*x*x*(v>.7?1.6:.5)-.03*cos(x*7)*(1-v)]},(u,v)=>shade(coat,(v<.08?.6:.82)+.12*cos(u*21)))
  cape.finish()

  const limbs=signs.map(s=>{
    const leg=part(rig,'leg',s*.128,.97,0)
    leg.loft(0,0,0,[[-.62,0],[-.6,.095,.1,0,-.01],[-.42,.1,.11],[-.25,.118,.13,0,.006],[-.08,.14,.15],[.04,.135,.14],[.05,0]],[legs,shade(legs,.8),legs,shade(legs,.92),legs,legs],9)
    leg.loft(0,-.62,0,[[-.24,.1,.105,0,-.01],[-.05,.112,.118,0,-.012],[.05,.125,.135,0,-.01],[.075,.12,.13,0,-.01],[.076,0]],[hide,hide,shade(hide,1.35),shade(hide,.7)],9)
    leg.loft(0,-.837,.05,[[-.001,0],[0,.115,.19],[.05,.12,.192],[.11,.108,.155,0,-.01],[.17,.1,.11,0,-.045],[.171,0]],[ink,shade(hide,.6),hide,hide,hide],10)
    leg.node.scale.y=.97/.837
    leg.finish()
    const arm=part(b.node,'arm',s*.345,.6,0),bare=a.sleeves===0
    arm.loft(0,0,0,[[-.32,0],[-.3,.088,.095,0,.03],[-.2,.1,.108,0,.018],[-.08,.118,.122],[.02,.105,.11],[.055,.04,.05],[.06,0]],[shirt,bare?shade(shirt,.8):jerkin,bare?shirt:jerkin,bare?shirt:jerkin,bare?shirt:jerkin,bare?shirt:jerkin,bare?shirt:jerkin],10)
    arm.loft(0,-.29,.044,[[-.205,.062,.062,0,.09],[-.17,.068,.068,0,.078],[-.05,.09,.09,0,.03],[.01,.092,.092]],bare?skin:[shade(mark,.9),shade(jerkin,.9),jerkin],9)
    // A closed hand with a thumb across the grip.
    arm.oval(0,-.545,.163,.062,.075,.07,skin,8);arm.oval(-.045*s,-.525,.212,.025,.034,.036,skin,6)
    for(let j=0;j<3;j++)arm.oval(.012*s,-.518-j*.034,.215,.05,.021,.033,shade(skin,1.08-j*.08),6)
    if(a.pads){arm.loft(0,.01,0,[[-.13,.15,.155],[-.11,.158,.163],[.03,.14,.145],[.09,.06,.07],[.1,0]],[brass,iron,iron,shade(iron,1.15)],10)}
    arm.finish()
    return {leg:leg.node,shin:null,ankle:null,arm:arm.node,elbow:null,weapon:s<0&&a.tool?tool(part,arm.node,a.tool,mark):null}
  })
  return {body:b.node,cape:cape.node,limbs,top:(p,fine)=>{
    hat(p,a.hat,mark,coat,wool(hair))
    if(a.glasses&&fine)for(const s of signs){
      p.sweep(Array.from({length:9},(_,i)=>[.088*s+.044*sin(i*PI/4),.018+.038*cos(i*PI/4),.262-.02*Math.abs(.088+s*.044*sin(i*PI/4)-.06),.0055]),brass,4)
      p.beam(.13*s,.03,.245,.215*s,.04,.03,.005,.005,brass);if(s>0)p.beam(-.045,.025,.268,.045,.025,.268,.005,.005,brass)
    }
  }}
}

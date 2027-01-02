// Hall of Echoes shares the short raid's arena, kit, party and drop table.
// Only intermission progress is durable. A retry creates fresh enemies.
export const hall=[
 ['Orra, the Footfall','Leave the red circle before the floor gives way.'],
 ['Cantor Venn','Interrupt the hymn with skill 6. Watch for the next footfall.'],
 ['Mara of the Chorus','Gather with two allies in green. Break the hymn between gatherings.'],
 ['The Borrowed King','Defeat the Loose Voice to break the shield. Then gather in green.']
]
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
function page(p,difficulty,tier){
 const log=p.echoes=dict(p.echoes),key=difficulty+tier
 const entry=log[key]=dict(log[key])
 if(!Number.isInteger(entry.next)||entry.next<0||entry.next>3)entry.next=0
 if(!Number.isSafeInteger(entry.clears)||entry.clears<0)entry.clears=0
 return entry
}
export function hallMenu(p,tier,btn){
 if(p.level!==60)return ''
 return '<section class="tile stackUp"><span class="eyebrow">Four-boss raid · Tier '+tier+'</span><h3>Hall of Echoes</h3><p>The keepers have fallen silent. Free their voices before the hall learns to speak with all eight. Four bosses with an AI party. Each victory saves a checkpoint for this tier. The last one always gives a piece of the Hollow Choir armour.</p>'+
 ['normal','hard'].map(mode=>{
  const {next,clears}=page(p,mode,tier)
  return btn('echo-'+mode,(mode==='hard'?'Hard · +2 marks':'Normal')+' · '+(next?'Resume ':'Start ')+(next+1)+'/4 · '+clears+' clears')+'<small>'+hall[next].join(' · ')+'</small>'
 }).join('')+'<small>Hard shortens warnings and increases damage. Both use the raid loot table. Weekly omens apply only to the short raid.</small></section>'
}
export function mechanic(index,turn){return index&&turn%2?index-1:index}
export function hallRun(g){
 const {p,run,mode}=g,hard=mode==='hard',entry=page(p,mode,run.tier)
 run.route=mode;run.wave=entry.next;run.total=4;run.omen=0
 let boss,voice,cast,turn,next,settled=false
 const speed=hard?.78:1
 const active=()=>g.friends().filter(f=>!f.down&&!f.pet)
 const close=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<=r
 function clear(){
  g.remove(boss.zone);g.remove(boss.safe)
  boss.zone=boss.safe=boss.cast=null;boss.unbreakable=false;boss.soak=1
  cast=null;next=g.time()+5.5*speed
 }
 function call(e){
  const type=mechanic(run.wave,turn++),point={x:p.x,z:p.z}
  const radius=[4,16,3,1.6][type]
  cast={type,point,until:g.time()+[3,4,4,11][type]*speed}
  e.pattern=type===2?2:0;e.unbreakable=type!==1;e.resolve=cast.until
  e.warn=['Move out of red','Break the hymn','Gather in green with two allies','Target the Loose Voice'][type]
  e.cast={n:['Footfall','The hymn','The gathering','Borrowed voice'][type],say:e.warn,from:g.time(),to:cast.until,fixed:type!==1,hits:type===0?o=>close(o,point,4):null}
  if(type===3){
   const x=p.x+(p.x>0?-3:3),z=p.z*.85
   voice=g.unit({x,z,i:run.i,name:'Loose Voice',kind:3,enemy:true,level:60,factor:.83*(1+(run.tier-1)*.16),force:.4})
   voice.active=true;e.soak=.08;g.update();g.select(voice,false)
  }
  const at=type===3?voice:type===1?e:point
  e.zone=g.ring(type===2?0x42fcbd:0xff3924,radius,.58,true)
  e.zone.position.set(at.x,.12,at.z)
  g.add(e.zone)
 }
 function script(e){
  if(!e.active)return
  e.bigAt=e.roarAt=Infinity
  if(!cast){
   if(g.time()<next)return
   call(e);return false
  }
  if(!e.zone||cast.type===3&&voice.wait){
   clear();e.winded=g.time()+2.5
   return false
  }
  if(g.time()>=cast.until){
   const {type,point}=cast
   const miss=type===0?close(p,point,4):type===2?!close(p,point,3)||active().filter(f=>close(f,point,3)).length<2:true
   if(type===3&&voice&&!voice.wait){voice.wait=Infinity;g.retire(voice);g.select(e,false)}
   clear()
   if(miss){
    for(const f of active())g.hurtAlly(e,f,f.max*(hard?.32:.18))
    g.damage(e,g.max()*(hard?.76:.5),true)
   }else{e.winded=g.time()+2;g.heal(g.max()*.06)}
  }
  return false
 }
 function spawn(){
  const j=run.wave,[name,hint]=hall[j]
  cast=voice=null;turn=0;next=g.time()+3
  for(const f of g.friends())g.raise(f,1)
  p.hp=g.max()
  boss=g.unit({i:run.i,x:0,z:-5,level:60,enemy:true,boss:true,kind:3,name,script,
   factor:(12+2*j)*(1+(run.tier-1)*.175)*(hard?1.27:1),force:(1+(run.tier-1)*.16)*(hard?1.28:1),grip:2.2})
  boss.active=true;run.between=0;g.update();g.select(boss,false)
  g.announce(name,hint,4200)
 }
 function position(f,dt){
  if(!cast||!boss?.zone)return
  if(cast.type===2)return g.chase(f,cast.point,9,dt,1.1)
  if(cast.type!==0)return
  if(!close(f,cast.point,4.5))return false
  // Take a radial step out. Near the arena edge, prefer the centre.
  const a=Math.atan2(f.z-cast.point.z,f.x-cast.point.x)
  for(const angle of [a,a+Math.PI,a+1.57,a-1.57]){
   const x=cast.point.x+5*Math.cos(angle),z=cast.point.z+5*Math.sin(angle)
   if(Math.hypot(x,z)<16.9)return g.chase(f,{x,z},9,dt,.2)
  }
 }
 return {spawn,position,
  focus:f=>cast?.type===3&&!voice.wait&&f.ally==='Damage'?voice:null,
  checkpoint(){if(run.wave>0&&run.wave<4){entry.next=run.wave;g.save()}},
  finish(){
   if(settled||run.wave!==4)return ''
   settled=true;entry.next=0;entry.clears++
   if(hard)p.marks+=2
   return ' The eight voices leave the hall. '+(hard?'Two extra marks earned.':'')
  },
  objective:()=>['Hall of Echoes · '+mode+' · '+Math.min(run.wave+1,4)+'/4',run.between?'Voices returning…':boss?.name,null],
  warning:()=>cast&&boss.zone?boss.warn+' · '+Math.max(1,Math.ceil(cast.until-g.time()))+'s':''
 }
}

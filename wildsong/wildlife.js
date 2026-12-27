'use strict';
// The Star Ferry. The coast keeps all six anchors, even when their visitors
// leave. This lets a route survive a change of light or a trainer encounter.
const ferryStops=[
 {id:55,x:30,y:40,title:'Morning dew',place:'Bell Square',mark:'drop',art:'arena/0.webp',
  hint:'Tiny wet footprints run from the rest house into the daisies. Look for a pair of whiskers.',
  action:'Tip the leaves from fewest drops to most. Petip is washing its whiskers.',
  note:'Petip saves the fullest leaf for its little sister. In the last drop I saw a star.'},
 {id:142,x:80,y:82,title:'The rolling apple',place:'Cider farm',mark:'leaf',art:'fern/r1.webp',
  hint:'Bea swears an apple rolled uphill past the cider press. It stopped when she called out.',
  action:'One apple has ears. Find Piplet three times before it settles down for a nap.',
  note:'Piplet pushed a windfall uphill to share with the lambs. There was a star inside the core.'},
 {id:20,x:16,y:53,title:'A pocket of air',place:'Sal’s pier',mark:'wind',art:'stops/2.webp',
  hint:'In the rain, bubbles drift against the tide at the west end of Sal’s pier.',
  action:'Tap arrows to turn the current. Carry the bubble from the bottom left to the star.',
  note:'Bubbler sent a pocket of air under the planks. A little crab came up wearing it like a helmet.'},
 {id:61,x:50,y:48,title:'The lamplighter',place:'Lantern Walk',mark:'volt',art:'haven/r7.webp',
  hint:'Watch the lanterns north of the stage. Something flashes a heartbeat before they light.',
  action:'Light all five lamps. Tap a lamp to switch it and its neighbours on or off.',
  note:'Wickbit lights the street before the lamplighter gets here. He still climbs the ladder to say goodnight.'},
 {id:109,x:45,y:39,title:'The ticket thief',place:'Belfry garden',mark:'moon',art:'haven/r3.webp',
  hint:'An owl west of the belfry has been lining its nest with old ferry tickets.',
  action:'Tollit has three torn tickets. Find the stamp that fits each hole.',
  note:'Tollit tucked a ticket under my sleeve. A second hole appeared in it as the empty ferry drew alongside.'},
 {id:26,x:32,y:47,title:'The Star Ferry',place:'Ferry steps',mark:'star',art:'haven/r4.webp',
  hint:'Five little stars make a trail to the ferry. Mira is waiting on the steps after dark.',
  action:'Trace the lights in the order they wake, from morning dew to the midnight bell.',
  note:'Lumalip traced a boat on the boards. When we stepped inside the outline, the whole harbour lit up.'}
];
const sightName=n=>n===5&&!ferryDone(n)?'Follow the lights':(ferryDone(n)?'Visit ':'Watch ')+names[ferryStops[n].id];
const ferryAt=n=>thingsMap.get('sight'+n);
const ferryDone=n=>!!((S.haven?.stars||0)&(1<<n));
const ferryCaught=n=>!!((S.haven?.friends||0)&(1<<n));
const ferryCount=()=>[0,1,2,3,4].filter(ferryDone).length;
const ferryPhase=()=>S.haven?.storm?2:portTime();
const ferryLeft=()=>165-(S.steps+(S.haven?.offset||0))%165;
const ferryOpen=n=>bellCoast()&&ferryPhase()===Math.min(4,n)&&(n!==5||ferryCount()===5);
const ferryReady=n=>mode==='map'&&!busy&&!B&&ferryOpen(n)&&Math.abs(S.x-ferryAt(n).x)+Math.abs(S.y-ferryAt(n).y)<=1;
const ferryTime=n=>tideHours[Math.min(4,n)];
const ferryGlow=n=>n===5&&ferryDone(n);
function placeSightings(add){
 ferryStops.forEach(({id,x,y,place},sight)=>add('sight'+sight,x,y,place,0,1.8,1.62,{mon:id,sight}))
}
function ferryPick(){
 if(ferryCount()===5&&!ferryCaught(5)&&!S.haven?.storm)return 5;
 const now=ferryPhase();
 if(!ferryDone(now)||S.haven?.storm)return now;
 for(let j=1;j<5;j++)if(!ferryDone((now+j)%5))return (now+j)%5;
 return now
}
function ferryLink(){
 if(!bellCoast())return '';
 const n=ferryPick(),p=ferryStops[n],ready=ferryOpen(n);
 return '<button class="ferryLink" onclick="fieldNotes()">'+
  (n===5&&!ferryDone(n)?ico('star'):img(p.id,ferryGlow(n)?'starTint':'',''))+
  '<span><b>'+(n===5?'The Star Ferry':'Wildlife · '+ferryTime(n))+'</b><small>'+(ready?'Out now · ':S.haven?.storm?'After the storm · ':'Look near ')+p.place+'</small></span><strong>'+ferryCount()+'/5</strong></button>'
}
function fieldNotes(n=ferryPick()){
 if(!bellCoast()||mode!=='map'||B||!ferryStops[n])return;
 const p=ferryStops[n],ph=ferryPhase(),open=ferryOpen(n),count=ferryCount(),squall=!!S.haven?.storm;
 const route=bestTrail(ferryAt(n)),steps=route?.length,hidden=n===5&&!ferryDone(5),locked=n===5&&count<5;
 const label=locked?'Five lights on the water':p.title;
 const forecast=squall?'Squall · Rain until the Lark is safe':tideHours[ph]+' · '+ferryLeft()+' steps to '+tideHours[(ph+1)%5].toLowerCase();
 const pick=ferryStops.slice(0,5).map((a,j)=>'<button aria-label="'+tideHours[j]+', '+names[a.id]+(ferryDone(j)?', recorded':'')+'" aria-pressed="'+(n===j)+'" onclick="fieldNotes('+j+')">'+img(a.id,'','')+'<i>'+ico(ferryDone(j)?'check':a.mark)+'</i></button>').join('');
 const near=steps===0,needTime=!open||!squall&&steps<165&&steps>=ferryLeft();
 const goLabel=near?(ferryDone(n)?'Visit ':'Watch ')+(hidden?'the ferry':names[p.id]):(portState().explore?'Show direction':'Walk there')+(Number.isInteger(steps)?' · '+steps+' steps':'');
 const link=locked?btn('Find the next light','fieldNotes()','primary'):squall&&!open?btn('Follow the squall story','portBoard()','primary'):needTime?btn((open?'Restart ':'Rest until ')+ferryTime(n).toLowerCase(),'restForSight('+n+')','primary'):btn(goLabel,'portGo(\'sight'+n+'\')','primary');
 const ticket=n===5?'<button class="ferryTicket" onclick="fieldNotes('+ph+')">'+ico('book')+'<span>Wildlife<small>Back to '+tideHours[ph].toLowerCase()+' sightings</small></span><strong>'+count+' / 5</strong></button>':
  '<button class="ferryTicket" onclick="fieldNotes(5)">'+ico(count===5?'star':'padlock')+'<span>The Star Ferry<small>'+(count===5?(ferryDone(5)?'Return to the ferry steps':'Follow the lights at starlight'):'Collect all five lights')+'</small></span><strong>'+count+' / 5</strong></button>';
 const words=locked?'Mira’s old ferry ticket has five pinholes. Help a wildling in each kind of light to see what shines through.':ferryDone(n)?p.note:p.hint;
 modal('Field notes','<div class="starBook"><div class="wildForecast">'+ico(squall?'volt':['sun','sun','drop','moon','moon'][ph])+forecast+'</div>'+
  '<div class="wildTabs">'+pick+'</div>'+starVista(n,hidden,locked?'Bellhaven':ferryTime(n)+' · '+p.place)+
  '<div class="wildBody"><h3>'+label+'</h3><p>'+words+'</p>'+
  (needTime&&open&&!squall?'<small>The light will change on the way. Rest here to get a full 165 steps.</small>':'')+
  (ferryCaught(n)?'<small>Recorded and befriended · You can replay the scene.</small>':'')+
  link+'</div>'+ticket+'</div>',closeUI)
}
function restForSight(n){
 if(!bellCoast()||B||mode!=='map'||!ferryStops[n]||n===5&&ferryCount()<5)return;
 if(!S.haven?.storm){setHavenHour(Math.min(n,4));save();hud();fieldCue('paper')}
 fieldNotes(n)
}
function starVista(n,mystery,caption){
 const p=ferryStops[n];
 const sparks=Array.from({length:10},(_,i)=>'<i style="left:'+(3+rd(i,20)*92)+'%;top:'+(6+rd(i,11)*70)+'%;animation-delay:-'+(i*.62)+'s"></i>').join('');
 return '<div class="sightVista light'+n+'" style="background-image:url('+p.art+')"><div class="sightAir">'+sparks+'</div>'+
  (mystery?'<div class="ferrySky">'+ferryLine(5)+'</div>':img(p.id,'sightHero'+(ferryGlow(n)?' starTint':'')))+
  '<span>'+caption+'</span></div>'
}
function visitSight(n){
 if(!bellCoast()||!ferryStops[n]||B)return;
 if(!ferryReady(n))return fieldNotes(n);
 if(ferryDone(n))return sightResult(n);
 if(n===5)return fieldScene([[4,'Mum punched these five holes in my ticket so I could hold it up to the sky. I thought she was showing me a constellation.',{mood:2}],
 [4,'Look down. Every light we found is shining between the planks. Can you join them up?',{mood:3}]],()=>beginSight(5),'Hold up the ticket',ferryStops[5].art);
 beginSight(n)
}
let watching=null;
function beginSight(n){
 if(!ferryReady(n))return;
 watching={n,step:0,mistakes:0,message:'',lamps:14,turns:[1,2,2,3,1,2,1,3,3],seed:S.steps%3};
 renderSight()
}
function sightResult(n,fresh=false){
 const p=ferryStops[n],caught=ferryCaught(n);
 const next=ferryPick();
 modal(n===5?'The Star Ferry':'Field notes','<div class="starBook">'+starVista(n,false,p.place+' · '+ferryTime(n))+
 '<div class="wildBody"><h3>'+(n===5?'A glowing Lumalip':names[p.id])+'</h3><p>'+p.note+'</p>'+
 (fresh?'<div class="lightReward">'+ico('star')+(n===5?'Star Ferry ticket':ferryCount()+' / 5 lights')+' · +1 '+things.prism[0]+'</div>':'')+
 (!caught?btn('Befriend '+names[p.id],'meetSight('+n+')','primary'):'')+
 (n===5?btn('Mira’s ticket','ticketStory()','sea'):btn(next===5?'Follow the ferry lights':'Field notes · '+ferryCount()+'/5','fieldNotes()','sea'))+
 '<div class="replaySight">'+btn('Play again','beginSight('+n+')','small')+btn('Return to the trail','closeUI()','small')+'</div></div></div>')
}
function ticketStory(fresh=false){
 if(!ferryReady(5)||!ferryDone(5))return;
 fieldScene([[4,'We used to play ferry on these steps. Mum would stamp my hand. One trip round the moon, please.',{partner:26,mood:2}],
 [4,'I always thought she lit those little lights herself. You’ve been coming back every night, haven’t you?',{partner:26}],
 [4,()=>name(lead())+' gets the window seat. You can steer. I’ll do the voices for all the fish.',{mood:3}]],()=>sightResult(5,fresh),'One trip round the moon',ferryStops[5].art,false)
}
function meetSight(n){
 if(!ferryReady(n)||!ferryDone(n)||ferryCaught(n))return;
 closeUI();const p=ferryStops[n];
 startBattle('wild',[p.id],Math.max(3,Math.min(n===5?12:8,lead().lv)),p.title,true,n)
}
// Metadata goes into the battle before its first save and render.
function sightBattle(n){
 if(!ferryStops[n]||B.kind!=='wild')return;
 B.sight=n;B.h=Math.max(B.h,2);
 if(n===5)opponent().glow=true;
 B.log=names[ferryStops[n].id]+' remembers you. Start with 2 Charge.'
}
function settleSight(n,m,result){
 if(result!=='caught')return ' Your field note is safe. You can try again in the same light.';
 const s=portState();s.friends=(s.friends||0)|(1<<n);
 m.origin=ferryStops[n].place+' · '+ferryTime(n);growBond(m,5);
 return ' Your new friend starts with 5 extra bond.'
}

// Each little encounter is turn based. Movement and colour are hints,
// never the only way through. No timers or changes to the combat RNG.
const ferryStamps=['moon','star','sun','leaf'];
const ticketStamp=k=>[2,0,1][k];
const dewLeaves=[3,1,4,2];
const appleSeat=s=>(s.seed+[0,2,1][s.step])%3;
const lightFlip=i=>((7<<i)>>1)&31;
const starPoints=[[11,63],[39,65],[39,14],[68,51],[88,65]];
function ferryLine(step){
 const points=starPoints.slice(0,step).map(p=>p.join(',')).join(' ');
 return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M11 63 L24 85 L75 85 L88 65 M39 14 L17 53 L39 52 M39 56 L68 51 M11 63 L88 65" class="ghostHull"/><polyline points="'+points+'"/>'+
  starPoints.slice(0,step).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.6"/>').join('')+'</svg>'
}
function bubblePath(turns){
 const cells=[];let pos=6;
 while(pos>=0&&pos<9&&!cells.includes(pos)){
  cells.push(pos);
  if(pos===2)break;
  const d=turns[pos];
  if(d===1&&pos%3===2||d===3&&pos%3===0)break;
  pos+=[-3,1,3,-1][d]
 }
 return cells
}
function lampSolve(mask){
 for(let weight=1;weight<=5;weight++)for(let i=1;i<32;i++){
  if(i.toString(2).replace(/0/g,'').length!==weight)continue;
  let lit=mask;
  for(let j=0;j<5;j++)if(i>>j&1)lit^=lightFlip(j);
  if(lit===31)return Math.log2(i&-i)
 }
}
function bubbleHint(s){
 // The cost to leave a tile is the number of clockwise turns required.
 // A shortest route never has to visit a tile twice.
 const open=[{pos:6,cost:0}],seen=new Set();
 while(open.length){
  open.sort((a,b)=>a.cost-b.cost);
  const {pos,cost,first}=open.shift();
  if(seen.has(pos))continue;
  if(pos===2)return first;
  seen.add(pos);
  for(let d=0;d<4;d++){
   const next=pos+[-3,1,3,-1][d];
   if(next<0||next>8||d===1&&pos%3===2||d===3&&pos%3===0)continue;
   const steps=(d-s.turns[pos]+4)%4;
   open.push({pos:next,cost:cost+steps,first:first??(steps?pos:undefined)})
  }
 }
}
function sightHint(){
 const s=watching;if(!s)return;
 const i=[()=>dewLeaves.indexOf(s.step+1),()=>appleSeat(s),()=>bubbleHint(s),()=>lampSolve(s.lamps),()=>ticketStamp(s.step),()=>s.step][s.n]();
 s.hint=i;
 s.message=s.n===2?'Turn the marked arrow clockwise.':s.n===3?'Try lamp '+(i+1)+' from the left.':s.n===4?'Use the '+ferryStamps[i]+' stamp.':'Try the gold ring.';
 renderSight()
}
function sightPlay(i){
 const s=watching;if(!s||!ferryReady(s.n))return;
 s.message='';delete s.hint;
 let solved=false;
 if(s.n===2){
  if(i===2)return;
  s.turns[i]=(s.turns[i]+1)%4;
  const flow=bubblePath(s.turns);
  solved=flow.includes(2);s.message='Water reaches '+flow.length+' tiles.';tone(290,.076,.02)
 }else if(s.n===3){
  s.lamps^=lightFlip(i);solved=s.lamps===31;tone(420,.068,.02);
  s.message=s.lamps.toString(2).replace(/0/g,'').length+' of 5 lamps lit.'
 }else{
  const k=s.step;
  const next=[dewLeaves.indexOf(k+1),appleSeat(s),0,0,ticketStamp(k),k][s.n];
  if(i!==next){
   s.mistakes++;s.message=['Look for '+(k+1)+(k?' drops.':' drop.'),'Just a stem. Look for two ears.','','','Check the shape of the hole.','Follow the row below from the left.'][s.n];
   fieldCue('wood');if(s.mistakes>=2)return sightHint()
  }else{
   s.mistakes=0;s.step++;
   tone(360,.075,.02);solved=s.step===[4,3,0,0,3,5][s.n];
   s.message=['One clean whisker at a time.','A little sneeze! Piplet rolled away.','','','Tollit passes you another ticket.','A star stirs in the water.'][s.n]
  }
 }
 if(!solved)return renderSight();
 const n=s.n;watching=null;
 const fresh=!ferryDone(n);
 if(fresh){
  const h=portState();h.stars=(h.stars||0)|(1<<n);
  S.items.prism++;register(ferryStops[n].id,false);growBond(lead(),2);save();hud()
 }
 fieldCue('paper');
 if(n===5&&fresh)return ticketStory(true);
 sightResult(n,fresh)
}
function sightControls(s){
 const k=s.step;
 function key(i,label,html,cls='',disabled=false,style=''){
  return '<button class="'+cls+(i===s.hint?' aim':'')+'" aria-label="'+label+'" onclick="sightPlay('+i+')" '+(disabled?'disabled':'')+' style="'+style+'">'+html+'</button>'
 }
 if(s.n===0)return '<div class="dewLeaves">'+dewLeaves.map((v,i)=>key(i,v+(v>1?' drops':' drop'),'<span>'+Array.from({length:v},()=>'<i></i>').join('')+'</span>',v<=k?'dry':'',v<=k)).join('')+'</div>';
 if(s.n===1)return '<div class="orchardHunt">'+[0,1,2].map(i=>{
  const lit=appleSeat(s)===i;
  return key(i,'Apple '+(i+1)+(lit?' with ears':''),'<span><i></i></span>',lit?'peeking':'')
 }).join('')+'</div>';
 if(s.n===2){
  const flow=bubblePath(s.turns);
  return '<div class="driftGrid">'+s.turns.map((d,i)=>key(i,i===2?'Star':'Tile '+(i+1)+', '+['up','right','down','left'][d]+(flow.includes(i)?', flowing':''),i===2?ico('star'):(i===6?'<i></i>':'')+'<span style="rotate:'+(d*90-90)+'deg">'+ico('arrow')+'</span>',i===2?'fin':flow.includes(i)?'flow':'',i===2)).join('')+'</div>'
 }
 if(s.n===3)return '<div class="lampRow">'+[0,1,2,3,4].map(i=>{
  const lit=!!(s.lamps>>i&1);
  return key(i,'Lamp '+(i+1)+(lit?' lit':' dark'),'<span>'+ico(lit?'sun':'moon')+'</span>',lit?'lit':'')
 }).join('')+'</div>';
 if(s.n===4){
  const stamp=ferryStamps[ticketStamp(k)];
  return '<div class="owlTicket">'+ico('pin')+'<b>Star Ferry</b><span aria-label="'+stamp+' shaped hole" role="img">'+ico(stamp)+'</span></div>'+
   '<div class="owlStamps">'+ferryStamps.map((mark,i)=>key(i,mark+' stamp',ico(mark)+mark)).join('')+'</div>'
 }
 return '<div class="traceStar">'+ferryLine(k)+starPoints.map(([x,y],i)=>key(i,names[ferryStops[i].id],img(ferryStops[i].id,'',''),i<k?'sung':'',i<k,'left:'+x+'%;top:'+y+'%')).join('')+'</div><div class="starOrder">'+ferryStops.slice(0,5).map((p,i)=>img(p.id,i<k?'traced':'','')).join('')+'</div>'
}
function renderSight(){
 const s=watching,p=ferryStops[s.n],max=[4,3,0,0,3,5][s.n];
 const header=s.n===5?'Mira’s ticket':names[p.id]+' · '+p.place;
 const steps=max?'<div class="sightPips">'+Array.from({length:max},(_,j)=>'<i class="'+(s.step>j?'glint':'')+'"></i>').join('')+'</div>':'';
 festivalPanel(p.title,'<div class="starBook starGame puzzle'+s.n+'">'+(s.n===5?'':starVista(s.n,false,header))+
 '<div class="wildBody"><p>'+p.action+'</p>'+steps+'<div class="sightBoard">'+sightControls(s)+'</div>'+
 '<div class="sightTip" role="status">'+(s.message||['Start with one drop.','Look above the leaves.','Each tap turns clockwise.','The moons are dark.','Look at the hole on the right.','Start with Petip.'][s.n])+'</div>'+
 '<div class="sightChoices">'+btn(ico('help')+' Hint','sightHint()','sea small')+btn(ico('restart')+' Reset','beginSight('+s.n+')','small')+
 '</div></div></div>',()=>{watching=null;closeUI()})
}

// Visual memory belongs to the actual sighting object, so a change of
// island, meadow or visitor cannot carry an old response into a new one.
// A wider exit radius keeps small direction changes from replaying a call.
const wildResponse=(()=>{
 const seen=new WeakMap();
 const arch=q=>q<=0||q>=1?0:4*q*(1-q);
 // Time from compression to landing, arc height, forward reach and bank.
 const actions={
  wing:[92,585,.30,.085,.10],tide:[130,565,.16,.16,.15],
  drift:[168,740,.23,-.11,-.10],skip:[148,345,.24,.095,.059],
  pounce:[236,278,.076,.15,.054],weight:[217,258,.038,.035,.017],
  keyed:[192,357,.14,.09,.055]
 };
 function sample(p,t,dist,shy=false,doze=false){
  if(!t||motionLow||quick||doze||dist>5||typeof battlePresence==='undefined'){
   seen.delete(p);return null
  }
  let a=seen.get(p);
  if(a&&(p.mon!==a.id||t<a.last||t-a.last>2000)){seen.delete(p);a=null}
  if(!a){
   if(dist>3.18)return null;
   const gait=battlePresence.gait(p.mon);
   a={id:p.mon,gait,since:t,last:t,leave:0,facing:tx>=p.x,shy,
    blink:3900+(p.mon*83)%1600};
   seen.set(p,a)
  }
  a.last=t;
  if(!a.leave&&dist>3.92)a.leave=t;
  if(a.leave&&dist<3.18){
   if(t-a.leave>780)a.since=t;
   a.leave=0
  }
  // Avoid flipping every frame when the traveller passes straight overhead.
  if(Math.abs(tx-p.x)>.23)a.facing=tx>p.x;
  if(shy!==a.shy){a.shy=shy;a.since=t}
  const elapsed=t-a.since;
  a.lift=a.reach=a.bank=a.wake=0;a.frame=0;
  if(a.leave){
   const f=(t-a.leave)/580;
   if(f>=1){seen.delete(p);return null}
   // Watch the departing traveller, turn, then relax.
   a.frame=f<.27?2:f<.56?1:0;
   a.reach=-.068*arch(f);a.bank=-.045*arch(f)
  }else if(shy){
   a.frame=1;a.reach=-.15*arch(elapsed/570)
  }else if(elapsed<1190){
   const [start,duration,height,reach,bank]=actions[a.gait]||actions.weight;
   const q=(elapsed-start)/duration,rise=arch(q),landing=arch((q-1)/.43);
   a.lift=height*rise;
   a.reach=reach*rise;
   a.bank=bank*(rise*(2*q-1)-.47*landing);
   a.frame=q<0?1:q<.22?2:q<.77?3:q<1?2:landing>.2?1:0;
   if(a.gait==='wing'&&q>.39&&q<.55)a.frame=2;
   if(a.gait==='tide'&&q>0&&q<1.65)a.wake=q/1.65
  }else{
   // A quiet animal blinks and looks up between long holds.
   const time=(elapsed-1190)%a.blink;
   a.frame=time<1500?0:time<1650?1:time<2530?0:time<2910?2:0
  }
  // Frame three is reserved for a full attack on the alternate art sheets.
  if(a.frame===3&&typeof ascendantArt!=='undefined'&&ascendantArt.has(p.mon))a.frame=2;
  return a
 }
 function ripple(a,u){
  if(!a?.wake)return;
  const f=a.wake;
  c.save();c.globalAlpha*=.85*arch(f);
  c.strokeStyle='#bdfaff';c.lineWidth=Math.max(1,u*.034);
  c.beginPath();c.ellipse(0,-u*.024,u*(.25+.54*f),u*(.08+.15*f),0,0,Math.PI*2);c.stroke();
  c.restore()
 }
 return {sample,ripple}
})();

// Draw close to the pathfinding anchor, keeping the visible sprite inside its
// tap target. A party walking up gets a different response from a rider.
function wildPose(p,t,x,y,u){
 const n=p.sight,spot=n!==undefined,phase=ferryPhase();
 const live=!!t&&!motionLow&&!quick;
 if(!live)t=0;
 const beat=t*.001+p.x*.62+p.y,dist=Math.hypot(p.x-tx,p.y-ty);
 const shy=!!mount()&&dist<3;
 const roaming=onMainland()&&!spot&&p.id?.startsWith('roamer');
 const sky=roaming?currentSky():'',awakened=roaming&&weatherVisitor()===p.mon;
 const doze=roaming&&!awakened&&(bellCoast()?((phase===4&&![16,61,109].includes(p.mon))||(phase<2&&[16,109].includes(p.mon))):coastHour()===4&&![4,8].includes(affinity[p.mon]));
 const reaction=wildResponse.sample(p,t,dist,shy,doze);
 const looks=!!reaction||dist<2.6;
 const flying=spot?n>=3:affinity[p.mon]===4||[10,16,58,61,109,146].includes(p.mon);
 const feeding=roaming&&!looks&&!doze&&live&&!flying;
 const dip=feeding?Math.max(0,Math.cos(beat*1.34))**6:0;
 const drift=!live||looks||doze?0:Math.min(1,(dist-2.6)*.57)*Math.sin(beat*.84);
 const lift=reaction?.lift||(!live||doze||looks?0:flying?.09+.07*Math.sin(beat*2.5):n===2?.06*Math.sin(beat*2):0);
 const flip=reaction?.facing??(looks?tx>=p.x:Math.cos(beat*.84)>0);
 const dx=(shy?.18*Math.sign(p.x-tx):drift*(spot?.42:.27))+(reaction?.reach||0)*(flip?1:-1);
 const bounce=spot&&n===1?.26*drift:doze?.18:0;
 if(spot&&n===5&&!ferryDone(5)){
  touchpoints.mark(p,x,y,p.w*u,p.h*u);
  const flick=!live?0:Math.sin(beat*2.2);
  for(let j=0;j<5;j++)watchSpark(x+(j-2)*u*.48,y-u*(.43+.39*Math.sin(j*.85)+.062*flick),u*.23,'#fff3b2');
  return
 }
 const im=wildArt[p.mon];if(!im?.naturalWidth)return;
 const scale=Math.min(p.w/im.naturalWidth,p.h/im.naturalHeight)*u*wildSpan(p.mon,p.w)/p.w;
 const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
 const px=x+dx*u,py=y-u*(.06+lift);
 touchpoints.mark(p,px,py,w,doze?h*.81:h);
 if(roaming&&typeof stalk!=='undefined'){p.dozing=doze;stalk.draw(p,t,px,py-h-u*.12,u,dist)}
 c.save();c.translate(px,y-u*.09);
 c.beginPath();c.ellipse(0,0,w*.37,u*.134,0,0,7);c.fillStyle='#16274159';c.fill();
 wildResponse.ripple(reaction,u);
 if(roaming)forage(p,sky,beat,u,h,flip,looks,doze,awakened);
 if(spot){
  const bright=['#beffbf','#ffdc64','#94f7ff','#ffab3b','#95cdfc','#fff0a2'][n];
  const glow=c.createRadialGradient(0,-h*.4,0,0,-h*.4,u*1.26);
  glow.addColorStop(0,bright+'e0');glow.addColorStop(1,bright+'00');c.fillStyle=glow;c.fillRect(-u*1.3,-h*.4-u*1.3,u*2.6,u*2.6);
  c.strokeStyle=bright;c.lineWidth=1.8;
  for(let j=0;j<2;j++){
   const wave=!live?j*.48:(t*.0006+1+j*.5)%1;
   c.globalAlpha=1-wave;c.beginPath();c.ellipse(0,0,u*(.65+.67*wave),u*(.21+.2*wave),0,0,7);c.stroke()
  }
  c.globalAlpha=1;
  if(n===0||n===1||n===2){
   for(const d of [-1,1]){
    const x=d*u*.86,y=-u*(.3+.12*d+.09*Math.cos(beat*2.1+d));
    c.beginPath();c.arc(x,y,u*(n===1?.16:.128),0,7);c.fillStyle=n===1?'#db4a29':'#76e4ffc0';c.fill();c.strokeStyle='#fff4d9';c.lineWidth=1.2;c.stroke();
    c.fillStyle=n===1?'#567f30':'#fff';c.beginPath();c.ellipse(x+.03*u,y-u*(n===1?.19:.056),u*.08,u*.04,-.51,0,7);c.fill()
   }
  }
  for(let j=0;j<4;j++){
   const a=beat*.64+j*1.57;watchSpark(Math.cos(a)*u*.97,-u*(.8+Math.sin(a)*.61),u*(.09+.05*Math.cos(3*a)),bright)
  }
 }
 c.restore();
 c.save();c.translate(px,py);
 if(flip)c.scale(-1,1);
 c.rotate(bounce*(flip?-1:1)-dip*.245+(reaction?.bank||0));if(doze)c.scale(1,.81);else if(feeding)c.scale(1+.03*dip,1-.105*dip);
 if(ferryGlow(n))c.filter='hue-rotate(105deg)';
 // The animal keeps its own cadence. Its shy and sleeping behaviours
 // retain priority over a raised head, even in the middle of a cycle.
 const rest=doze||shy?1:reaction?.frame;
 if(Math.max(w,h)<21||!fieldCel(p.mon,t?t+Math.abs(p.x*113+p.y*47):0,0,0,w,h,rest))c.drawImage(im,-w/2,-h,w,h);
 c.restore();
 if(doze||!spot&&(shy||looks&&(!reaction||t-reaction.since<780))){
  c.save();c.fillStyle='#fffae2';c.strokeStyle='#132747';c.lineWidth=2.6;c.font='bold '+Math.max(13,u*.48)+'px Nunito, sans-serif';
  const mark=doze?'z':shy?'!':'?',bx=px+w*.4,by=py-h*.9;
  c.strokeText(mark,bx,by);c.fillText(mark,bx,by);c.restore()
 }
}
function watchSpark(x,y,r,col){
 c.save();c.translate(x,y);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=r*1.45;c.beginPath();
 for(let j=0;j<8;j++){const a=j*Math.PI/4,d=j%2?r*.31:r;c.lineTo(Math.cos(a)*d,Math.sin(a)*d*1.33)}
 c.closePath();c.fill();c.restore()
}
// Small families move through the scenery, with no added collision boxes.
// Dawn flock, tumbling apples, a shoal, evening sparks and a passing owl.
function skyVisitors(t,X,Y,u){
 const k=ferryPhase(),x=S.x,y=S.y;
 const pool=[10,142,20,61,109],im=wildArt[pool[k]];
 if(!im?.naturalWidth)return;
 const cx=Math.floor((x+9)/21)*21+2,cy=Math.floor((y+8)/17)*17;
 c.save();
 for(let ix=cx-21;ix<=cx+21;ix+=21)for(let iy=cy-17;iy<=cy+17;iy+=17){
  const f=(t/15500+rd(ix,iy))%1;
  const xx=ix+f*21,yy=iy+rd(iy,ix+2)*8-4;
  if(Math.abs(xx-x)>16||Math.abs(yy-y)>18)continue;
  for(let j=0;j<[3,2,3,3,1][k];j++){
   const a=f*16-j*.74,px=xx-j*1.17,py=yy+Math.sin(a*1.3)*.52+j*.42;
   if(Math.hypot(px-x,py-y)<2.8||Math.hypot(px-ferryStops[k].x,py-ferryStops[k].y)<3)continue;
   const ground=terrain(Math.round(px),Math.round(py));
   if(k===2&&ground!=='~'||k===1&&ground!=='g'&&ground!=='.'||ground==='X')continue;
   const w=u*(j?.68:.92),h=w*im.naturalHeight/im.naturalWidth;
   const ox=X(px,py),oy=Y(py)-(k===1?Math.max(0,Math.sin(a*5))*u*.3:0);
   if(ox< -w||ox>innerWidth+w||oy< -h||oy>innerHeight+h)continue;
   c.globalAlpha=Math.min(1,f*8,(1-f)*8)*.85;
   if(k>=3)watchSpark(ox-w*.6,oy,u*.13,'#ffdd6a');
   c.save();c.translate(ox,oy);c.scale(-1,1);if(k===1)c.rotate(-Math.sin(a*2)*.58);c.drawImage(im,-w*.5,-h*.5,w,h);c.restore()
  }
 }
 c.restore()
}

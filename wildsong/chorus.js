'use strict';
const linePlace=f=>f.slot===0?localNames[f.isle]:islandPlans[f.isle][5][f.slot===4?0:f.slot-1];
const linePoint=f=>'roamerLine'+f.first;
function placeChorus(add,anchors){
 // Place only on open ground reachable on foot from this island's ferry.
 const open=new Set(),queue=[anchors[0]];
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i],key=y*W+x;
  if(open.has(key))continue;
  open.add(key);
  for(const [dx,dy] of dirs){
   let a=x+dx,b=y+dy;
   if(a>0&&b>26&&a<W-1&&b<H-1&&!open.has(b*W+a)&&!['X','~','^'].includes(terrain(a,b)))queue.push([a,b])
  }
 }
 function findSpot([cx,cy],radius){
  for(let d=0;d<25;d++)for(let dx=-d;dx<=d;dx++)for(const sign of [1,-1]){
   const x=cx+dx,y=cy+(d-Math.abs(dx))*sign;
   if(!open.has(y*W+x)||!['.',':','g'].includes(terrain(x,y)))continue;
   if(landmarks.every(p=>Math.hypot(p.x-x,p.y-y)>radius))return [x,y]
  }
  throw Error('No clear ground at '+cx+','+cy)
 }
 const z=crowns[S.i];
 if(z){
  const [x,y]=anchors[z.anchor],point=findSpot([x+(S.i%2?-7:7),y-5],3);
  add('diadem',...point,z.place,13,1.38,1.5,{legend:z.id})
 }
 for(const f of longLines.filter(f=>f.isle===S.i)){
  const [x,y]=anchors[f.slot],point=findSpot([x+(f.slot?3:5),y+3],2);
  add(linePoint(f),...point,'',0,1.56,1.55,{mon:f.first})
 }
}
function crownStrike(){
 const z=legendById(opponent().id),s=B.them,t=B.us;
 switch(z.isle){
  case 0:s.atk=Math.min(2,s.atk+1);break;
  case 1:if(S.charm!==5)t.slow=true;else return ' Charm blocked the slow.';break;
  case 2:t.burn=3;break;
  case 3:{const m=opponent();m.hp=Math.min(Math.floor(maxhp(m)/2),m.hp+Math.ceil(maxhp(m)*.06));break}
  case 4:t.atk=Math.min(t.atk,0);t.def=Math.min(t.def,0);break;
  case 5:s.def=Math.min(2,s.def+1);break;
  case 6:t.def=Math.max(-2,t.def-1);break
 }
 return ' '+z.n+' '+z.threat+'.'
}
function crownFigure(m,own,alternate){
 const id=m.id,[ink,shade,crowned]=mythSeals[id];
 const raised=alternate??(own&&mythicRaised(id,B?.us?.prior));
 const actor='actor soar ccActor'+(raised?' mythRaised':'')+(m.starTide?' starTide':'')+(m.glow?' shiny':'');
 return `<div class="${actor}" style="--spark:${ink};--shade:${shade};--speed:2.7s">
 ${mythicHalo(id)}${battleCels(id,own)}${surgeCels(id,own)}
 <img class="mythRadiance${own?' mirror':''}" style="--spark:${crowned}" alt="${names[id]}, Crowned form" onload="this.parentElement?.classList.add('mythDecoded')" src="${radianceArt(id)}">
 <div class="guardShell"></div></div>`
}

function longStrip(id,clickable=true,preview=false,selected=true){
 const f=bloomIndex[id];
 return '<div class="ccLine" style="--stages:'+f.count+'">'+ancestry(id).map((n,j)=>{
  const shown=preview||bookSeen(n),label=shown?names[n]:bookId(n);
  return '<button class="'+(selected&&n===id?'ccSelected ':'')+(shown?'':'ccHidden')+'" '+(clickable?'onclick="entry('+n+',true)"':'disabled')+'><span>'+(j?'Lv. '+ev[n-1]:'Start')+'</span>'+img(n,'',label)+'<small>'+label+'</small></button>'
 }).join('')+'</div>'
}
function familyGuide(i=S.i,focus=0,preview=false){
 const list=longLines.filter(f=>f.isle===i),local=onMainland()&&i===S.i;
 if(focus)list.sort((a,b)=>Number(b===bloomIndex[focus])-Number(a===bloomIndex[focus]));
 const picker=areas.map((a,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+a.n+'</option>').join('');
 const toggle='<button class="ccFlip" aria-pressed="'+preview+'" onclick="familyGuide('+i+','+focus+','+!preview+')">'+(preview?'Hide spoilers':'Reveal artwork')+'</button>';
 const nav='<div class="ccPicker"><select aria-label="Island" onchange="familyGuide(+this.value,0,'+preview+')">'+picker+'</select>'+toggle+'</div>';
 const rows=list.map(f=>{
  const point=linePoint(f),away=Math.max(0,(S.flags[point+i]||0)-S.steps);
  const tracker=local?btn(away?'Back in '+away+' steps':ico('pin')+' Track',"go('"+point+"')",'sea small',!!away):'';
  return '<article class="ccFamily"><header>'+type(f.t)+'<b>'+linePlace(f)+'</b>'+tracker+'</header>'+longStrip(focus&&f===bloomIndex[focus]?focus:f.first,true,preview,f===bloomIndex[focus])+'</article>'
 }).join('');
 const sail=local?'':i>S.crests?'<small>Earn the '+areas[i-1].crest+' Crest to reach this island.</small>':onMainland()?btn('Sail to '+areas[i].n,'travel('+i+');familyGuide('+i+',0,'+preview+')','sea'):'<small>Return to the coast to track these wildlings.</small>';
 modal('Families','<div class="stack ccIndex">'+nav+sail+rows+crownBanner()+btn('Field guide','guideUI(true)','small')+'</div>',()=>guideUI(true),true)
}
function crownBanner(){
 return '<button class="ccBanner" onclick="crownBook()"><small>'+ico('star')+' '+crownCount()+' / 7 bonded</small><b>The Seven Crowns</b><span>Follow the lost signal</span></button>'
}
function crownBook(){
 const cards=crowns.map(z=>{
  const id=z.id,own=pact(id),seen=bookSeen(id),ready=eligible(z);
  const sub=own?z.place:awakened(id)?'Ready for battle':foundLair(id)?'Return to the seal':ready?'New clue':'Earn the '+areas[z.isle].crest+' Crest';
  return '<button class="ccTale '+(ready?'':'ccLocked')+'" onclick="crownPage('+id+')" style="--ink:'+z.ink+';--view:url('+lairArt(id)+')">'+(seen?img(id):'<i>'+ico(ready?'star':'crest')+'</i>')+'<span><small>'+areas[z.isle].n+'</small><b>'+(seen?z.n:z.title)+'</b><small>'+sub+'</small></span>'+(own?ico('check'):'')+'</button>'
 }).join('');
 const finale=crownCount()===7?btn('Sunspire • The eighth light','signalEnd()','primary'):'<small>Restore all seven signals to hear the last message at Sunspire.</small>';
 modal('The Seven Crowns','<div class="stack ccJournal"><p>Seven lights crossed the sea the night the Lark went down. Each island keeper has a piece of the story.</p>'+cards+finale+btn('All legends','tales()','small')+'</div>',tales)
}
function crownPicture(id,show=true,tag=''){
 const view=secretId(id)?lairArt(id):guideBackdrop(id);
 const portrait=show?mythicHalo(id)+'<img alt="'+names[id]+'" src="'+wildlingSrc(id)+'">':'';
 return '<div class="ccPortrait" style="--view:url('+view+')">'+portrait+(tag?'<b>'+tag+'</b>':'')+'</div>'
}
function crownedView(id){
 if(!mythicArt(id)||!bookOwn(id))return;
 wildRush.warm(id,true);
 const view=secretId(id)?lairArt(id):guideBackdrop(id);
 const action=motionLow?`<button aria-pressed="false" onclick="firstStrike(this,${id})">${ico('volt')} Attack</button>`
  :`<button onclick="trialStrike(this.closest('.firstScene'),this,${id})">${ico('volt')} Play attack</button>`;
 modal(names[id],`<div class="stack">
 <section class="firstScene mythBook bookMotion celHost" style="--vista:url(${view})">
 ${mythicHalo(id)}${battlePresence.cels(id,false,true)}
 <img class="firstPortrait" src="${radianceArt(id)}" alt="${names[id]}">
 <img class="firstCoil" src="${coilArt(id,true)}" alt="">
 <img class="firstStrike" src="${attackArt(id,true)}" alt="">
 <canvas class="firstSpark" aria-hidden="true"></canvas>
 <div class="firstCaption"><h2>Crowned form</h2>${action}${ib('sound','cry('+id+',true)','Hear '+names[id]+' call')}</div>
 </section>
 <h3>${moves['s'+id].name}</h3><p>${lore[id]}</p>
 ${btn('Field guide','entry('+id+',true)','small')}</div>`,()=>entry(id,true))
}
function crownPage(id,hint=false){
 const z=legendById(id),own=pact(id),known=foundLair(id),local=onMainland()&&z.isle===S.i;
 const district=islandPlans[z.isle][5][z.anchor-1];
 let text=own?'“'+z.memory+'”':known?z.power:legendHabitat(id);
 let action='';
 if(own)action=btn('Crowned form','crownedView('+id+')','primary');
 else if(eligible(z)){
  if(!onMainland())text+=' Return to the coast to follow this clue.';
  else if(!local)action=btn('Sail to '+areas[z.isle].n,'travel('+z.isle+');crownPage('+id+')','sea');
  else if(!known&&!hint)action=btn('Narrow the search','crownPage('+id+',true)','sea');
  else{
   if(!known)text+=' Look for a floating diamond in '+district+'.';
   action=btn(known?'Return to '+z.place:ico('pin')+' Follow the signal',"go('diadem')",'primary')
  }
 }
 modal(bookSeen(id)?z.n:z.title,'<div class="stack">'+(eligible(z)?crownPicture(id,bookSeen(id),known?z.place:areas[z.isle].n):'')+'<p>'+text+'</p>'+action+btn('Seven Crowns','crownBook()','small')+'</div>',crownBook)
}
function atCrown(z){
 const p=thingsMap.get('diadem');
 return mode==='map'&&!B&&onMainland()&&S.i===z.isle&&eligible(z)&&p?.legend===z.id&&Math.abs(p.x-S.x)+Math.abs(p.y-S.y)<=1
}
function visitCrown(){
 const z=crowns[S.i];if(!z||!atCrown(z))return;
 if(pact(z.id))return crownPage(z.id);
 if(awakened(z.id))return crownReady(z);
 if(foundLair(z.id))return ringBoard(z.id);
 S.flags['lair'+z.id]=1;save();hud();
 reelStart(z.place,lairArt(z.id),[[8+z.isle,z.voice],['The signal','A ring of lamps rises out of the earth. Some still burn. A single note makes three lamps change.']],()=>ringBoard(z.id),{ok:'Tune the lamps',exit:closeUI})
}
// The seal is a binary chord. Each note switches three lights and is its own inverse.
// Generate a reachable start from a solved ring. Search from the current chord for hints.
function ringScore(z){
 const [n,step,sequence]=[[5,1,[0,2]],[7,1,[1,2,4]],[7,2,[0,3,5]],[8,1,[2,3,5,7]],[8,3,[0,2,5,7]],[9,2,[0,4,6,7]],[10,3,[0,2,3,5,8]]][z.isle];
 const full=(1<<n)-1,notes=Array.from({length:n},(_,j)=>1<<j|1<<((j+step)%n)|1<<((j+n-step)%n));
 const start=sequence.reduce((m,j)=>m^notes[j],full);
 return {n,step,full,notes,start,current:S.flags['lights'+z.id]??start}
}
function ringHint({full,notes,current}){
 const seen=new Set([current]),q=[[current,-1]];
 for(let i=0;i<q.length;i++){
  let [m,first]=q[i];
  for(const [j,n] of notes.entries()){
   const k=m^n,next=i===0?j:first;
   if(k===full)return next;
   if(!seen.has(k)){q.push([k,next]);seen.add(k)}
  }
 }
 return -1
}
function ringBoard(id,help=false){
 const z=legendById(id);
 if(!atCrown(z)||!foundLair(id)||awakened(id))return;
 const score=ringScore(z),{n,step,full,notes,current}=score,hint=help?ringHint(score):-1;
 const coords=notes.map((_,j)=>[50+38*Math.sin(j*2*Math.PI/n),50-38*Math.cos(j*2*Math.PI/n)]);
 const beams=coords.map(([x,y],j)=>'<line x1="'+x+'" y1="'+y+'" x2="'+coords[(j+step)%n][0]+'" y2="'+coords[(j+step)%n][1]+'"/>').join('');
 const lamps=coords.map(([x,y],j)=>{
  const lit=!!(current&1<<j);
  return '<button onclick="ringTap('+id+','+j+')" class="'+(lit?'on ':'')+(j===hint?'next':'')+'" style="left:'+x+'%;top:'+y+'%" aria-pressed="'+lit+'" aria-label="Lamp '+(j+1)+(lit?' lit':' dark')+'">'+(j+1)+'</button>'
 }).join('');
 const board='<div class="ccRing" style="--view:url('+lairArt(id)+');--ink:'+z.ink+'"><svg viewBox="0 0 100 100" aria-hidden="true">'+beams+'</svg>'+lamps+'</div>';
 modal(z.place,'<div class="stack center"><p>Light every lamp. Tapping one switches it and both lamps connected to it.</p>'+board+'<b aria-live="polite">'+(help?'Try lamp '+(hint+1):current.toString(2).replace(/0/g,'').length+' of '+n+' lit')+'</b><div class="line">'+btn('Reset','ringTap('+id+',-1)','small')+btn('Hint','ringBoard('+id+',true)','small sea')+'</div></div>')
}
function ringTap(id,j){
 const z=legendById(id);
 if(!atCrown(z)||!foundLair(id)||awakened(id))return;
 const {start,full,notes,current}=ringScore(z),m=j<0?start:current^notes[j];
 S.flags['lights'+id]=m;
 if(m!==full){save();tone(262*2**((j+z.isle)/12));return ringBoard(id)}
 S.flags['awake'+id]=1;save();song([392,523,659,784,988]);flash();
 reelStart(z.place,lairArt(id),[[z.title,z.reveal,{partner:id,shake:true}]],()=>crownReady(z),{ok:'Approach'})
}
function crownReady(z){
 if(!atCrown(z)||!awakened(z.id)||pact(z.id))return;
 modal(z.n,'<div class="stack">'+crownPicture(z.id,true,z.move)+'<div class="line">'+type(z.t)+'<b>Lv. '+legendLevel(z)+'</b></div><p>'+z.power+' Guard a heavy hit or reach half HP to sing together.</p>'+btn('Challenge '+z.n,'fightCrown('+z.id+')','primary')+btn('Come back later','closeUI()','small')+'</div>')
}
function fightCrown(id){
 const z=legendById(id);if(!atCrown(z)||!awakened(id)||pact(id))return;
 startBattle('legend',[id],legendLevel(z),z.n,true)
}
function crownMemory(id){
 const z=legendById(id);
 reelStart('Signal '+(z.isle+1)+' of 7',lairArt(id),[[z.n,z.memory,{partner:id,notes:[330,494,659]}]],crownCount()===7?signalEnd:crownBook,{ok:crownCount()===7?'The last light':'Trace the signal'})
}
function signalEnd(){
 if(crownCount()!==7)return;
 const first=!S.flags.sevenLights;
 reelStart('Sunspire  /  The eighth light',lairArt(283),[
  ['The logbook','Seven marks on the chart. You lay the page over the lantern glass. A pinhole between them spills a tiny light onto the wall.'],
  [4,'There was a name scratched under the seat of that little boat. I always thought it belonged to the builder.'],
  ['A child’s handwriting','“If you see a light, shine yours back.”'],
  [0,'I think somebody was trying to tell them the boat made it home.'],
  ['Across the Wildfront Isles','You shade the lantern with your hand. One long flash. Seven lights answer, all the way back to Bellhaven.',{notes:[294,330,370,440,494,554,659,880]}]
 ],()=>{if(!S.flags.sevenLights){S.flags.sevenLights=1;S.items.prism+=7;save();toast('Seven prism chimes received')}crownBook()},{ok:first?'Collect 7 prism chimes':'Back to the Crowns'})
}

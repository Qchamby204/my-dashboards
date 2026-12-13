'use strict';
// Each channel has a bounded state space of 64 cells × 8 possible lantern sets.
// A hint finds a route from the current position, even after an unplanned detour.
const channels=[{"start":59,"lights":[19,22,54],"rocks":[9,11,15,23,24,34,36,40,45,47,50,53,62],"port":[]},
{"start":53,"lights":[20,37,7],"rocks":[35,50,60,29,52,47,14,55,42,62,11,59,15],"port":[]},
{"start":58,"lights":[28,37,34],"rocks":[19,46,13,33,3,62,23,39,5,51,2,16,22,25],"port":[]},
{"start":62,"lights":[28,31,24],"rocks":[14,43,22,36,25,49,15,17,44,48,42,21],"port":[12,32]},
{"start":54,"lights":[1,11,10],"rocks":[60,32,55,35,20,31,22,33,26,59,61,0,7],"port":[25,41]},
{"start":58,"lights":[4,21,31],"rocks":[39,57,28,32,25,33,60,19,44,0,51,17,52,26],"port":[2,49]},
{"start":56,"lights":[36,32,23],"rocks":[38,15,25,5,14,11,63,21,44,7,0,29],"port":[57,4]},
{"start":52,"lights":[36,14,15],"rocks":[27,11,34,56,39,20,10,37,43,38,0,16,31],"port":[29,17]}];
const headings=['south','west','north','east'];
function drift(c,pos,mask,d){
 let now=pos,warp=false,trace=[];
 const dest=n=>n+[8,-1,-8,1][d];
 while(true){
  if(d===1&&now%8===0||d===3&&now%8===7)break;
  let to=dest(now);if(to<0||to>=64||c.rocks.includes(to))break;
  now=to;trace.push(to);
  const j=c.lights.indexOf(to);
  if(j>=0)mask|=1<<j;
  if(mask===7)break;
  if(!warp&&c.port.includes(now)){
   now=c.port[c.port[0]===now?1:0];trace.push(now);warp=true
  }
 }
 return {pos:now,mask,trace}
}
function wayHome(c,pos,mask){
 let seen=new Set(),queue=[[pos,mask,[]]];
 for(let at=0;at<queue.length;at++){
  const [cell,m,ds]=queue[at];
  if(m===7)return ds;
  if(seen.has(m*64+cell))continue;seen.add(m*64+cell);
  for(let k=0;k<4;k++){
   const next=drift(c,cell,m,k);
   if(next.trace.length)queue.push([next.pos,next.mask,[...ds,k]])
  }
 }
 return null
}
const tideNames=['Wickwater','Coral Steps','Cinder Shelf','The Root Maze','Copper Narrows','Mirror Floes','Midnight Reach','Last Light'];
const tideStory=[
 [4,'The night Mum went missing, eight lights came on along the coast. Everyone says it was the tower. But the tower was dark. Help me put the old lanterns back?', 'A little tin boat knocks against the pier. On its keel someone has scratched two letters. M.V. “I made that,” says Mira. “I was five.”'],
 [17,'Every boat in port used to carry a lantern for the ship behind it. The last one in line carried a spare. Nobody ever asked why.', 'Inez fishes the spare out of the surf. Inside the glass is a tightly rolled list of boats. Each has a child’s name beside it.'],
 [19,'Dad keeps a box of old glass under the stairs. Eight round holes in the lid. He’ll tell you it’s a very bad flute.', 'Lio slides a lens into the box. On the wall, pinpricks of light make a little sea. “That one’s our house! And the tiny one’s me.”'],
 [20,'I can hear the tide under the roots. Something comes in on it every night, and every morning it goes back out.', 'Eight bits of cork come sailing through the roots. Each has a mast made from a matchstick. One flies a red scrap of ribbon.'],
 [16,'A storm snapped every wire on this headland twelve years ago. Yet all the lights came on in order, starting with the smallest. How?', 'Nell turns a brass key under the lamp. A spring unwinds. “Clockwork! A child could have set the whole thing off with a tug on a string.”'],
 [21,'We cut a window in the ice to watch the stars below our boots. Come closer. One of the stars is moving.', 'A tiny wooden hull breaks the surface, trailing a line of bells. Wren grins. “On the night of the Squall we heard those from three miles out.”'],
 [22,'I remember the children coming up the hill in the dark, each carrying a toy boat. They wouldn’t tell me where they were going.', 'Rhea draws a curve in the sand. “We followed the little red sails home. All this time I thought the tower had sent them.”'],
 [4,'I remember how cross I was. Orlo said I was too little to help. So I lined up every toy boat in town, tied the string round my wrist and pulled.', 'Mira holds the lantern up. A hundred little sails shine through the glass. “I spent twelve years wishing I’d done something that night.” She has to start again. “I did, didn’t I?”']
];
const shoals=[[58,61],[67,70],[76,73],[82,85],[88,91],[94,97],[79,100],[103,106]];
const tideCount=()=>channels.filter((_,i)=>has('lantern',i)).length;
art.skiff='M12 2v15M10 4 3 14h7zM14 7l6 7h-6zM2 17h20l-3 4H5z';
function lanternLink(){
 return '<button class="channelLink" onclick="coveIntro()">'+ico('skiff')+'<span>Lantern Run<small>'+tideNames[S.i]+' • '+(has('lantern')?'Light restored':'Find a keepsake')+'</small></span><span>'+tideCount()+'/8 '+ico('arrow')+'</span></button>'
}
function coveIntro(){
 if(vaultMode||railMode()||mode!=='map')return;
 clearTimeout(tipTimer);$('toast').className='';
 const i=S.i,[who,story,after]=tideStory[i],done=has('lantern'),best=S.flags['par'+i],score=wayHome(channels[i],channels[i].start,0).length;
 const blurb=done?after:story;
 const result=done?'<div class="tideReward">'+medal(i)+'<div><b>'+keepsakes[i][0]+'</b><small>'+keepsakes[i][2]+'</small></div>'+btn('Equip','gearMenu(S.team.indexOf(lead()))','small sea')+'</div>':'';
 const catchers=done?'<div class="line"><h3>Wild visitors</h3><small>Pick a tide to call</small></div><div class="grid">'+shoals[i].map((id,j)=>{
  let locked=j&&S.crests<=i;
  return '<button class="tideCatch" onclick="fishAt('+j+')" '+(locked?'disabled':'')+'>'+img(id,bookSeen(id)?'':'silhouette','')+'<div><b>'+ico(j?'moon':'sun')+(j?' Dusk':' Dawn')+'</b><small>'+(locked?areas[i].crest+' Crest needed':(bookSeen(id)?names[id]:'Unknown')+' • Lv. '+(areas[i].l+1+j))+'</small></div></button>'
 }).join('')+'</div>':'';
 modal('Lantern Run','<div class="stack"><div class="coveArt" style="--water:url('+bgLocal()+')">'+person(who)+'<div><small>'+areas[i].n+' • '+tideCount()+'/8 lit</small><h2>'+tideNames[i]+'</h2></div></div><p>'+blurb+'</p>'+result+catchers+'<div class="line"><small>'+(done?'Best • '+best+' moves':'Reward • '+keepsakes[i][0])+'</small><small>Par '+score+'</small></div>'+btn(ico('skiff')+(done?' Sail again':' Cast off'),'launchSkiff()',done?'small':'primary')+'</div>')
}
function fishAt(j){
 if(!has('lantern')||j&&S.crests<=S.i||!shoals[S.i][j]||mode!=='map'||vaultMode||railMode())return;
 if(!S.items.chime&&!S.items.prism)return toast('Stock up on chimes at the shop first.');
 const id=shoals[S.i][j];
 startBattle('wild',[id],areas[S.i].l+1+j,j?'Dusk tide':'Dawn tide',true);
 B.cove=true;B.dusk=!!j;
 if(has('perfect')&&!has('gleam'+j+'-')){
  B.foes[0].glow=true;B.log='A glistening '+names[id]+' answered the lantern!';
 }
 save();showBattle()
}
let crossingRun=null;
const cellAt=p=>'left:'+((p%8+.5)*12.5)+'%;top:'+((Math.floor(p/8)+.5)*12.5)+'%';
const tideColours=[
 ['#2fc7c4','#13699b','#137970','#a0e06b'],['#49dfd4','#1973af','#b44468','#ffac87'],
 ['#3999aa','#333874','#72304c','#ff9847'],['#4db99e','#0b5576','#16735d','#91db57'],
 ['#44b3cf','#2d548e','#a05535','#ffce6d'],['#75dcf5','#2968b7','#4d80bb','#e5faff'],
 ['#697ccd','#2a2357','#6c498f','#ce98ec'],['#51b9dd','#644699','#d57539','#ffeec4']
];
// Pixel reefs are drawn in layers to place the cliffs above the moving shallows.
function reefArt(i,k){
 let tree=(i===0||i===3||i===6)&&k%3===0;
 let cols=tideColours[i];
 return '<svg viewBox="0 0 40 40" class="reef"><path fill="#11496677" d="M1 24h5v-7h27v5h6v10h-7v4H10v-3H1z"/><path fill="#b6ffee" d="M1 22h4v-6h30v6h4v7h-5v4H8v-3H2z"/><path fill="#252844" d="M4 17h5v-6h6V7h10v3h6v5h4v5h2v8h-5v3H10v-3H4z"/><path fill="#aa6a59" d="M6 20h26v-2h2v9h-7v2H11v-3H6z"/><path fill="#f2ba71" d="M8 21h5v6H8zM16 20h4v9h-4z"/><path fill="'+cols[2]+'" d="M5 16h5v-5h6V8h8v3h6v4h4v8h-6v2H12v-3H5z"/><path fill="'+cols[3]+'" d="M6 16h5v-4h6V9h7v3h5v4h3v4h-6v2h-9v-3H6z"/><path fill="#fff5c5" d="M11 14h5v2h-5zM19 11h4v2h-4z"/>'+(tree?'<path fill="#443345" d="M18 19h4v-8h-4z"/><path fill="#173949" d="M11 13h3V7h3V1h6v5h3v5h3v5H11z"/><path fill="'+cols[2]+'" d="M13 12h4V5h2V2h3v4h2v5h3v3H13z"/><path fill="'+cols[3]+'" d="M17 7h2V2h3v5h-2v4h-5V9h2z"/>':'')+'</svg>'
}
function flareArt(){
 return '<svg class="beaconLamp" viewBox="0 0 36 40"><path fill="#ffe38a" d="M17 0h2v5h-2zm10 6h3v3h-3zM5 8h4v2H5z"/><path fill="#442c3b" d="M15 6h6v4h5v3h3v5h-3v10h2v5H9v-5h2V18H8v-5h3v-3h4z"/><path fill="#ef6b35" d="M11 14h4v-3h7v3h4v2H11zm1 15h13v2H12z"/><path fill="#ffbe3d" d="M13 18h11v10H13z"/><path fill="#fff9b4" d="M15 17h6v9h-6z"/><path fill="white" d="M15 18h4v6h-4z"/></svg>'
}
function seaBoard(c,i){
 let html='';
 for(let k=0;k<64;k++){
  const j=c.lights.indexOf(k),rock=c.rocks.includes(k),swirl=c.port.includes(k);
  html+='<div class="oceanCell" style="'+cellAt(k)+';--delay:-'+(rd(k,7)*4)+'s">'+(rock?reefArt(i,k):swirl?'<div class="swirl"></div>':j>=0?'<div class="beacon" id="beacon'+j+'">'+flareArt()+'</div>':k%5===0?'<i class="whitecap"></i>':'')+'</div>'
 }
 return html+'<div class="boat" id="boat" style="'+cellAt(c.start)+'"><img alt="" src="obj/12.webp"></div>'
}
function launchSkiff(){
 clearTimeout(tipTimer);$('toast').className='';
 const i=S.i,c=channels[i],water=tideColours[i];
 const r=crossingRun={c,pos:c.start,mask:0,history:[],moving:false};
 let par=wayHome(c,c.start,0).length;
 const controls=[1,2,0,3].map(k=>'<button class="rudder" id="rudder'+k+'" aria-label="Sail '+headings[k]+'" onclick="rowBoat('+k+')"><span style="transform:rotate('+[90,180,270,0][k]+'deg)">'+ico('arrow')+'</span></button>').join('');
 modal(tideNames[i],'<div class="sailLayout"><div class="seaGrid" id="seaGrid" style="--water1:'+water[0]+';--water2:'+water[1]+'">'+seaBoard(c,i)+'</div><div class="sailSide"><div class="line"><div class="lights" id="litBuoys"></div><b id="tackCount"></b></div><p class="sailHelp" id="sailHelp" aria-live="polite"></p><div class="rudders">'+controls+'</div><div class="utility">'+btn('Undo','undoTack()','small')+btn('Hint','hintTack()','small sea')+btn('Reset','launchSkiff()','small')+'</div><small>Par '+par+' • Match par for a glistening visitor at each tide.</small></div></div>',()=>{crossingRun=null;coveIntro()},true);
 let grid=$('seaGrid'),origin=null;
 grid.onpointerdown=e=>{origin=e;grid.setPointerCapture?.(e.pointerId)};
 grid.onpointerup=e=>{if(!origin)return;let x=e.clientX-origin.clientX,y=e.clientY-origin.clientY;origin=null;if(Math.hypot(x,y)>18)rowBoat(Math.abs(x)>Math.abs(y)?x>0?3:1:y>0?0:2)};
 drawTack()
}
function drawTack(message=''){
 const r=crossingRun;
 if(!r||!$('seaGrid'))return;
 $('boat').style.cssText=cellAt(r.pos);
 $('litBuoys').innerHTML=r.c.lights.map((k,j)=>{
  const lit=!!(r.mask&(1<<j));$('beacon'+j).classList.toggle('collected',lit);
  return '<span class="'+(lit?'collected':'')+'">'+flareArt()+'</span>'
 }).join('');
 $('tackCount').textContent=r.history.length+(r.history.length===1?' move':' moves');
 $('sailHelp').textContent=message||('Swipe or steer. Sail until a reef or edge. Collect all three lights.'+(r.c.port.length?' Whirlpools connect.':''));
 for(let d=0;d<4;d++)$('rudder'+d).disabled=r.moving||!drift(r.c,r.pos,r.mask,d).trace.length;
}
function undoTack(){
 const r=crossingRun;if(!r||r.moving)return;
 if(!r.history.length)return drawTack('You’re at the start. Try a direction or ask for a hint.');
 Object.assign(r,r.history.pop());drawTack();tone(262)
}
function hintTack(){
 const r=crossingRun;if(!r||r.moving)return;
 const answer=wayHome(r.c,r.pos,r.mask);
 if(!answer?.length)return drawTack('This current leads to a dead end. Try Undo or Reset.');
 drawTack('Head '+headings[answer[0]]+' next. '+answer.length+(answer.length===1?' move':' moves')+' to the last light.');
 $('rudder'+answer[0]).animate?.([{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:540,iterations:2})
}
async function rowBoat(d){
 const r=crossingRun;if(!r||r.moving||!$('seaGrid'))return;
 const step=drift(r.c,r.pos,r.mask,d);if(!step.trace.length)return;
 r.moving=true;r.history.push({pos:r.pos,mask:r.mask});
 tone(269,.14,.016);
 for(let n of step.trace){
  if(crossingRun!==r||!$('seaGrid'))return;
  r.pos=n;const j=r.c.lights.indexOf(n);
  if(j>=0&&!(r.mask&(1<<j))){r.mask|=1<<j;tone(whistlePitch(r.mask),.38,.065,'sine')}
  if(!motionLow){drawTack();await wait(86)}
 }
 if(crossingRun!==r||!$('seaGrid'))return;
 if(r.mask===7){
  drawTack('All three lanterns lit!');whistle();await wait(570);
  if(crossingRun===r&&$('seaGrid'))finishRun(r)
 }else{r.moving=false;drawTack(wayHome(r.c,r.pos,r.mask)?'':'Trapped by the current. Undo a move to find another way.')}
}
function whistlePitch(mask){return pipes[motif()[mask.toString(2).split('1').length-2]]}
function finishRun(r){
 crossingRun=null;
 const i=S.i,first=!has('lantern'),par=wayHome(r.c,r.c.start,0).length,score=r.history.length,perfect=score<=par,bonus=perfect&&!has('perfect');
 S.flags['par'+i]=Math.min(S.flags['par'+i]||9999,score);
 if(perfect)flag('perfect');
 if(first){flag('lantern');lead().sails=(lead().sails||0)+1;growBond(lead(),8);S.items.chime+=3}
 if(first&&tideCount()===8){S.items.prism+=8;S.flags.flotilla=true}
 save();song([392,523,659,784,1047]);
 function land(){
  modal(perfect?'Perfect crossing':'Lights restored','<div class="stack"><div class="coveArt" style="--water:url('+bgLocal()+')">'+img(lead().id)+'<div><small>'+score+' moves • Par '+par+'</small><h2>'+tideCount()+' / 8 lit</h2></div></div>'+(first?'<div class="tideReward">'+medal(i)+'<div><b>'+keepsakes[i][0]+'</b><small>'+keepsakes[i][2]+'</small></div></div><p>Three chimes and a keepsake. Equip it from Party.</p>':'')+(bonus?'<p>A glistening visitor will answer at dawn and dusk until caught.</p>':'')+(first&&tideCount()===8?'<p>All eight lights are shining. Mira left eight prism chimes in your bag.</p>':'')+btn('Meet the visitors','coveIntro()','primary')+btn('Return to shore','closeUI()','small')+'</div>')
 }
 if(first)fieldScene([[tideNames[i],tideStory[i][2]],...(tideCount()===8?[[4,'Do you see the line they make? Each little boat carries just enough light for the one behind it. Here, come stand where I’m standing. The whole sea is gold.']]:[])],land,'Open the parcel',bgLocal(),false);else land()
}


function trackShore(id){
 if(vaultMode||railMode()||!locationData().w.includes(id))return;
 const targets=landmarks.filter(p=>p.mon&&active(p)&&p.id.startsWith('roamer')).map(p=>({p,r:bestTrail(p)})).filter(t=>t.r);
 const match=targets.filter(t=>t.p.mon===id).sort((a,b)=>a.r.length-b.r.length)[0];
 if(match)return go(match.p.id);
 if(!targets.length)return toast('The grass is quiet. Walk a little and check back.');
 if(!S.items.lure)return toast('No tracks yet. Pick up a whistle at the shop.');
 const closest=targets.sort((a,b)=>a.r.length-b.r.length)[0].p;
 modal('Follow the tracks','<div class="stack"><p>Use one whistle to attract '+(bookSeen(id)?names[id]:'this wildling')+' to a nearby patch of grass?</p>'+btn('Whistle ×'+S.items.lure,'whistleSpot('+id+',&quot;'+closest.id+'&quot;)','primary')+btn('Back','entry('+id+',true)','small')+'</div>',()=>entry(id,true))
}
function whistleSpot(id,spot){
 const p=thingsMap.get(spot);if(!p?.mon||!S.items.lure||!locationData().w.includes(id))return;
 if(S.scent)delete S.scent;
 S.items.lure--;S.scent={i:S.i,id,spot};decorateMap();save();whistle();go(spot)
}


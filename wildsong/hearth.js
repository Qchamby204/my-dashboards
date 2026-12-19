'use strict';
const rooms=[
 ['Kip’s bakery',50,[[19,29,'Oven'],[54,35,'Baker Kip'],[85,29,'Upstairs']]],
 ['The attic',48,[[27,36,'Telescope'],[62,21,'Wall map'],[86,47,'Rest']]],
 ['Cider barn',49,[[15,43,'Nursery'],[49,28,'Orchard'],[82,36,'Press']]],
 ['Bell tower',51,[[17,34,'Owl nest'],[50,31,'Brass tags'],[83,34,'Tolliver']]],
 ['The Lark',48,[[20,38,'Logbook'],[51,19,'Helm'],[77,54,'Hatch']]],
 ['Flooded hold',52,[[17,25,'Bilge pump'],[78,39,'Collectors'],[50,15,'Cabin']]],
 ['Captain’s cabin',53,[[15,36,'Ledger'],[52,20,'Mirror'],[79,47,'Lantern']]]
];
let inside;
function visitRoom(n){
 const s=portState();
 if(n>=7)return visitKeyRoom(n-7);
 if(!bellCoast()||!rooms[n]||n>=4&&!s.tower||n===5&&!s.deck||n===6&&!s.defended)return;
 const [label,who,spots]=rooms[n],guest=n===1&&s.choice===1?53:n===5&&s.defended?48:n===6&&s.choice?null:who;
 const prompts=['Kip keeps a bun in the window for a ship that never came home.','One lens points straight at the bell tower.','Bea needs a hand in the orchard. The nursery is open to visiting crews.','Three bronze bells hang above a locked panel. A silver glint shines through the crack.',s.deck?'A ladder leads into the flooded hold.':'Something has jammed the wheel. A page flutters at the rail.',s.defended?'The cabin is open.':s.hold?'Nix has your back. Challenge the Collectors.':'Water sweeps across the planks. Reach the pump to drain the hold.',s.choice?'A pale fin glides past the glass.':s.boss?'Ivo has left a choice in your hands.':'Someone knocks from the other side of the mirror.'];
 inside={n,x:46,y:88};
 const pins=spots.map(([x,y,title],j)=>'<button class="brassPin" style="left:'+x+'%;top:'+y+'%" onclick="event.stopPropagation();walkSpot('+j+')" aria-label="'+title+'">'+(j+1)+'</button>').join('');
 const actions=spots.map((spot,j)=>'<button onclick="walkSpot('+j+')"><i>'+(j+1)+'</i>'+spot[2]+'</button>').join('');
 const backTo=n===1?0:n>4?n-1:null;
 modal(label,'<div class="roomGrid"><div id="chamber" class="chamber" style="background-image:url('+roomPic(n)+')" onclick="roomPoint(event)">'+
 (n===1&&s.decor?'<div class="loftRug rug'+s.decor+'">'+ico(['','leaf','moon','fire'][s.decor])+'</div>':'')+
 (guest?'<button class="hostFig" aria-label="'+castNames[guest]+'" onclick="event.stopPropagation();walkSpot('+[1,0,1,2,0,1,2][n]+')">'+roomFigure(guest)+'</button>':'')+
 '<img alt="You" id="insideHero" src="walk/1.webp">'+pins+'</div><div class="stack roomActs">'+(n===0?roofLink(true):'')+'<p>'+prompts[n]+'</p><div class="roomKeys">'+actions+'</div><small>Tap to walk or pick a numbered spot.</small>'+
 (backTo!==null?btn('Back to '+rooms[backTo][0],'visitRoom('+backTo+')','small'):'')+
 btn('Return outside','closeUI()','sea small')+'</div></div>',closeUI,true)
}
function roomStep(x,y){
 const hero=$('insideHero');if(!hero||!inside)return;
 const side=Math.abs(inside.x-x)>Math.abs(inside.y-y);
 hero.src='walk/'+(side?4:y>inside.y?1:7)+'.webp';hero.style.scale=side&&x>inside.x?'-1 1':'1';
 inside.x=lim(x,19,81);inside.y=lim(y,63,93);
 hero.style.left=inside.x+'%';hero.style.top=inside.y+'%';
 if(!motionLow)hero.animate([{translate:'0 0'},{translate:'0 -5px'},{translate:'0 0'}],{duration:135,iterations:2})
}
function roomPoint(e){
 const r=e.currentTarget.getBoundingClientRect();roomStep(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)
}
function roomKey(e){
 if(branchKey(e)||workKey(e)||expressKey(e)||diveKeyPress(e))return true;
 if(!inside||!over.innerHTML.includes('insideHero')||reel)return false;
 const k=e.key.toLowerCase(),d=['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'].indexOf(k)%4;
 if(d>=0)roomStep(inside.x+[-6,0,6,0][d],inside.y+[0,-6,0,6][d]);
 else if(/^[1-3]$/.test(k)){if(!e.repeat)walkSpot(+k-1)}
 else if((k===' '||k==='enter')&&!e.target.matches('button')){
  const dist=rooms[inside.n][2].map(([x,y])=>Math.hypot(x-inside.x,Math.max(y+15,63)-inside.y));
  if(!e.repeat)walkSpot(dist.indexOf(Math.min(...dist)))
 }else return false;
 e.preventDefault();return true
}
function walkSpot(j){
 const here=inside,hero=$('insideHero');if(!here||here.busy)return;
 const [x,y]=rooms[here.n][2][j];roomStep(x,Math.max(y+15,63));here.busy=true;
 setTimeout(()=>{if(inside===here&&hero===$('insideHero')&&over.innerHTML.includes('insideHero'))enterSpot(here.n,j)},motionLow?0:315)
}
function roomMsg(n,title,text){
 msg(title,text,()=>visitRoom(n),'Back to '+rooms[n][0])
}
function portWild(id,n){
 closeUI();encounter(id);
 if(B&&n!=null){B.vista=n;$('field').style.backgroundImage='url('+roomPic(n)+')';save()}
}
function enterSpot(n,j){
 if(n>=18)return fernSpot(n-18,j);
 if(n>=12)return coalSpot(n-12,j);
 if(n>=7)return keySpot(n-7,j);
 const s=portState();
 if(n>=4)return wreckAction(n,j);
 if(n===0){
  if(j===2)return visitRoom(1);
  if(j===1)return festivalSceneAt(0,[[50,s.ending?'Ivo wants his bun with apples now. It’s the first time in twelve years I’ve had to ask him.':'I baked twelve buns the night the Lark sailed. Orlo came back for eleven. For twelve years I’ve left the last one in the window.'],[50,s.star?'Look for a blue bottle in each vault. Bring all eight messages to my friend at the beacon.':'Nix left the telescope upstairs. Stand on the old sea chest if you need a little height.']],()=>visitRoom(0),'Back to the bakery');
  healAll();
  if(!s.bun){s.bun=true;S.items.tonic+=2;save();return roomMsg(0,'A dozen hot buns','Kip splits one six ways for your party. Everyone has full health and moves again. Two nectars are tucked in the bag.')}
  return roomMsg(0,'Warm by the fire','Hot apple buns and a nap by the oven restored your whole party.')
 }
 if(n===1){
  if(j===2)return loftRest();
  if(j===1)return coastChart();
  if(s.choice===1)return festivalSceneAt(1,[[53,'Nix drew a star beside every little boat. See that one by the light? That’s us.'],[48,'He’s started naming the gulls. Apparently the big one’s called Kip.']],()=>visitRoom(1),'Step back');
  if(s.star)return roomMsg(1,'Through the lens','The top bell faces east to catch the sunrise. That’s where the sun tag belongs.');
  return giveClue('star',[[50,'Turn the brass ring. Easy now. See that little figure in the tower?'],['A childhood game','A boy holds a paper sun over his head. Below it he has traced a single line in the dust.'],[48,'There’s a brass sun under the lens. One dent. That means the top bell. Ivo always picked that one.']],1)
 }
 if(n===2){
  if(!j)return nursery();
  if(j===2)return festivalSceneAt(2,[[49,s.farm?'That brass leaf is from the middle bell. Keep it safe.':'I found a bell cord tangled up in the apple press. Then my littlest Pomwool ran off with the brass tag.'],[49,'She’ll go straight for a windfall. Lay a trail from the orchard to the pen, would you?']],()=>visitRoom(2),'Back to the barn');
  if(s.farm)return portWild(113,2);
  if(!s.race)return roomMsg(2,'A shuttered gate','Bea is hanging lanterns for the festival. Meet Lumi and challenge Nix to bring the family home.');
  herd={at:20,apples:0,moves:0};return orchard()
 }
 if(j===0)return portWild(109,3);
 if(j===1)return bellRopes();
 festivalSceneAt(3,[[51,'I made that silver bell for the boy. He used to ring it when he heard the other three. All the families down on the quay would look up and wave.'],[51,'The high one catches the sky. The middle one looks to the orchard. The low one hangs over the water.']],()=>visitRoom(3),'Back to the tags')
}
function loftRest(){
 const s=portState();
 modal('The window seat','<div class="stack"><p>Choose a rug for the loft, then sleep until the tide turns. Your party will recover all its strength.</p><div class="padRow">'+['Fern','Night','Flame'].map((t,j)=>btn(t,'loftRug('+(j+1)+')',s.decor===j+1?'primary':'')).join('')+'</div>'+tideHours.map((t,j)=>btn('Rest until '+t.toLowerCase(),'loftSleep('+j+')','sea small')).join('')+'</div>',()=>visitRoom(1))
}
function loftRug(k){portState().decor=k;save();visitRoom(1)}
function loftSleep(k){portState().offset=(k*165-S.steps%825+825)%825;healAll();visitRoom(1)}
let herd;
const nearCell=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
function orchard(step=-1){
 const trees=[1,3,6,13,15,16,18,23],fruit=[2,14,21],h=herd;
 if(!h)return;
 if(step>=0){
  if(trees.includes(step)||!nearCell(step,h.at,5))return;
  h.at=step;h.moves++;const n=fruit.indexOf(step);if(n>=0)h.apples|=1<<n;
  tone(n<0?392:740,.13,.04,'sine');
  if(h.apples===7&&step===4){
   herd=null;
   return giveClue('farm',[[49,'There you are! And look at your coat. That’s a whole summer’s worth of burrs.',{partner:113}],['A brass tag','A leaf stamped with two dots falls out of the wool.'],[49,'The second bell. There was a child here yesterday asking for an apple. I gave him two. I can’t think why I did that.']],2)
  }
 }
 const tiles=Array.from({length:25},(_,k)=>{
  const ok=nearCell(h.at,k,5)&&!trees.includes(k),j=fruit.indexOf(k);
  return '<button aria-label="Plot '+(k+1)+'" '+(ok?'class="open" onclick="orchard('+k+')"':'disabled')+'>'+(h.at===k?img(113):trees.includes(k)?'<img src="reach/biomes0.webp" alt="Tree">':j>=0&&!(h.apples&(1<<j))?'<i class="apple"></i>':k===4?ico('bell'):ok?'•':'')+'</button>'
 }).join('');
 festivalPanel('Orchard run','<div class="stack"><div class="line"><b>'+fruit.filter((_,j)=>h.apples&(1<<j)).length+' / 3 apples</b><small>'+h.moves+' paces</small></div><div class="puzzleTiles orchard">'+tiles+'</div><p>Tap a neighbouring patch to lead Pomwool to all three apples. Finish at the bell in the upper right.</p>'+btn('Start over','enterSpot(2,1)','small')+'</div>',()=>visitRoom(2))
}
function nursery(a=-1,b=-1){
 const s=portState(),e=s.egg,parents=S.team;
 if(e){
  const n=Math.max(0,e.ready-S.steps);
  return modal('Nursery','<div class="stack"><div class="eggNest">'+ico('leaf')+'</div><h3>'+names[e.id]+' • '+instincts[e.instinct][0]+'</h3><p>'+(n?'Walk '+n+' more steps anywhere, then come back to the barn.':'The shell is beginning to crack!')+'</p>'+btn(n?'Keep walking':'Hatch egg',n?'closeUI()':'hatchEgg()','primary')+'</div>',()=>visitRoom(2))
 }
 modal('Nursery','<div class="stack"><p>Pick two different party members. The first passes on its family, the second its instinct. Both stay with you. Ancient and legendary partners cannot nest.</p>'+
 parents.map((m,j)=>'<button class="caseLine" onclick="nursery('+(a<0||b>=0?j+ ', -1':a+','+j)+')" '+(secretId(m.id)||[49,50,112,114,123,132].includes(m.id)||a===j&&b<0?'disabled':'')+'>'+img(m.id)+'<span>'+name(m)+'<small>'+names[ancestry(m.id)[0]]+' • '+instincts[m.instinct??0][0]+'</small></span><b>'+(a===j?'1':b===j?'2':'')+'</b></button>').join('')+
 (b<0?'<small>Choose '+(a<0?'a family':'an instinct')+'.</small>':btn('Nest • '+names[ancestry(parents[a].id)[0]]+' • '+instincts[parents[b].instinct??0][0],'makeEgg('+a+','+b+')','primary'))+btn('Reset','nursery()','small')+'</div>',()=>visitRoom(2))
}
function makeEgg(a,b){
 const s=portState();if(s.egg||a===b||![a,b].every(n=>S.team[n]&&!secretId(S.team[n].id)&&![49,50,112,114,123,132].includes(S.team[n].id)))return;
 s.egg={id:ancestry(S.team[a].id)[0],instinct:S.team[b].instinct??0,ready:S.steps+100};save();nursery()
}
function hatchEgg(){
 const s=portState(),e=s.egg;if(!e||S.steps<e.ready)return;
 const m=make(e.id,5);m.instinct=e.instinct;joinCrew(m,'Cider farm');register(m.id);delete s.egg;
 const room=S.team.length<6;(room?S.team:S.reserve).push(m);save();hud();song([392,494,587,784,1175]);
 festivalSceneAt(2,[[49,'Keep still. The first sound it hears is the one it’ll come running to.',{partner:m.id}],['A new voice',names[m.id]+' hatched with the '+instincts[m.instinct][0]+' instinct and joined your '+(room?'party':'reserve')+'.',{partner:m.id}]],()=>visitRoom(2),'Welcome home')
}
// The three witnesses identify a tag by its stamp and its number of dents.
// Match each tag to the physical bell. A wrong answer never loses a tag.
function bellRopes(placed=0,hint=''){
 const s=portState();
 if(s.tower)return msg('A silver bell','The fourth bell is aboard the Lark.',()=>go('lark'),'Visit the ship');
 if(!(s.star&&s.farm&&s.hook))return festivalPanel('The fourth bell','<div class="stack"><p>Find the three witnesses to recover the missing tags. Pick a clue to visit its location.</p><div class="witness">'+clueStamps()+'</div>'+btn('Festival journal','portBoard()','sea')+'</div>',()=>visitRoom(3));
 const marks=['sun','leaf','moon'],names=['Sun','Leaf','Moon'],bells=['Top • Sky','Middle • Orchard','Bottom • Sea'];
 const tag=[1,2,0].find(i=>!(placed&(1<<i)));
 const slots=bells.map((v,i)=>{
  const matched=placed&(1<<i);
  return btn(ico('bell')+v+' '+ico(matched?marks[i]:'help')+(matched?names[i]:''),'fitBellTag('+placed+','+i+')',matched?'small':'sea',!!matched)
 }).join('');
 festivalPanel('The fourth bell','<div class="stack"><div class="playbill"><small>Return the brass tag</small><h2>'+ico(marks[tag])+names[tag]+' • '+'◆'.repeat(tag+1)+'</h2></div>'+
  '<p>Count the diamonds from the top down. Which bell takes this tag?</p>'+slots+
  '<small role="status">'+(hint||'Tolliver kept a place for Ivo’s silver bell.')+'</small></div>',()=>visitRoom(3))
}
function fitBellTag(placed,n){
 const s=portState();
 if(s.tower||!s.star||!s.farm||!s.hook||![0,2,6].includes(placed))return;
 const tag=[1,2,0].find(i=>!(placed&(1<<i)));
 if(n!==tag)return bellRopes(placed,['Look up towards the sky.','Leaves grow beside the orchard.','The moon reflects in the water.'][tag]);
 placed|=1<<tag;
 if(placed!==7)return bellRopes(placed,'The tag fits. Try the next one.');
 s.tower=true;s.storm=true;giveTickets(5);hud();
 festivalSceneAt(3,[['The last tag','The latch slides open. Behind the bells, a little silver hook hangs empty.'],[53,'You’re missing one!',{shake:true}],[48,'That silver flash on the water… The Lark! Get to the ship before the Collectors. I’ll meet you below deck.']],()=>go('lark'),'Board the Lark')
}

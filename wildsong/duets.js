'use strict';
// Doubles battles use snapshots. A suspended doubles match never mutates the player's regular party.
const pairHome=()=>cinderCoast()?coals():keyCoast()?reefState():portState();
const pairLeave=()=>cinderCoast()?cinderBook():keyCoast()?openDive():closeUI();
const rounds=[['Kip & Bea',22,113],['Tolliver & Sal',109,21],['Nix & Lumi',110,111]];
function duetDesk(){
 const s=pairHome(),open=s.ending&&S.crests>=1;
 modal('Doubles court','<div class="stack"><header class="playbill"><small>Two against two</small><h2>Crest Cup</h2></header><p>Pick both orders before the turn plays out. Partners borrow level 15 for the match and leave with their original HP and moves.</p>'+
 (s.pair?btn('Resume • '+safeText(s.pair.title),'duetBoard()','primary'):'')+
 (open?'<div class="cupRounds">'+rounds.map(([name],j)=>'<span class="'+(j<(s.cup||0)?'won':'')+'">'+(j<(s.cup||0)?ico('check'):j+1)+' '+name+'</span>').join('')+'</div>'+btn('Cup round '+((s.cup||0)+1)+' • '+rounds[s.cup||0][0],"duetSetup('cup')",'primary')+'<small>Win three matches to earn a prism crystal and 15 tickets. Cups won • '+(s.cups||0)+'</small>':'<small>Finish The Last Lantern and earn Piper’s Breeze Crest to enter the cup.</small>')+
 btn('Practice against Bea & Kip',"duetSetup('practice')",'sea')+'</div>')
}
function duetSetup(kind,a=-1){
 const s=pairHome();if(kind==='cup'&&(!s.ending||!S.crests))return;
 if(s.pair&&s.pair.kind===kind)return duetBoard();
 if(s.pair)return modal('A match is paused','<div class="stack"><p>Starting another match will end your match against '+safeText(s.pair.title)+'. Your cup round is safe.</p>'+btn('Resume match','duetBoard()','sea')+btn('End it and continue',"retirePair('"+kind+"')",'primary')+'</div>',duetDesk);
 const coach=kind==='coach',under=kind==='archive',nix=kind==='wreck'||under||coach,caption=coach?'Jun brings Hearthound. Pick one partner for a level 15 doubles match in the dining car.':under?'Tavi brings Marisail. Pick a partner to face Venn and his diver.':nix?'Nix brings Aurifal. Choose your partner.':a<0?'Choose your lead.':'Choose a partner for '+name(S.team[a])+'.';
 modal(coach?'Jun & '+player():under?'Tavi & '+player():nix?'Nix & '+player():'Choose your duo','<div class="stack"><p>'+caption+'</p>'+S.team.map((m,j)=>'<button class="caseLine" '+(a===j?'disabled':'')+' onclick="'+(nix||a>=0?"startPair('"+kind+"',"+(nix?j:a)+','+(nix?-1:j)+")":"duetSetup('"+kind+"',"+j+")")+'">'+img(m.id)+'<span>'+name(m)+'<small>'+moves['s'+m.id].name+'</small></span>'+type(affinity[m.id])+'</button>').join('')+
 (a>=0?btn('Borrow Pomwool',"startPair('"+kind+"',"+a+",-1)",'sea'):'')+'</div>',()=>coach?cinderBook():under?openDive():nix?visitRoom(5):a<0?duetDesk():duetSetup(kind))
}
function retirePair(kind){delete pairHome().pair;save();duetSetup(kind)}
function startPair(kind,a,b){
 const s=pairHome(),coach=kind==='coach',cup=kind==='cup',wreck=kind==='wreck',under=kind==='archive';
 if(coach&&(!cinderCoast()||!s.second||s.duo))return;
 if(under&&(!s.sub||s.archive||!keyCoast()))return;
 if(s.pair||a===b||!S.team[a]||b>=0&&!S.team[b]||wreck&&(!s.hold||s.defended)||cup&&(!s.ending||!S.crests))return;
 const stage=cup?s.cup||0:0,[title,u,v]=coach?['Collectors • Night shift',126,130]:under?['Venn & Diver',119,121]:wreck?['Rusk & Pax',17,20]:rounds[stage];
 const member=(id,n,them=false)=>{
  const hp=Math.round(stats(id,15).hp*(them?(wreck?.92:.91+stage*.09)*(S.veteran?1.17:S.standard?1.08:1):1.13));
  return {id,name:n||names[id],max:hp,hp}
 };
 const partyMember=i=>member(S.team[i].id,name(S.team[i]));
 s.pair={kind,stage,title,us:[partyMember(a),b<0?member(coach?125:under?118:wreck?110:113,coach?'Jun’s Hearthound':under?'Tavi’s Marisail':wreck?'Nix’s Aurifal':'Bea’s Pomwool'):partyMember(b)],them:[member(cup&&stage===2?nixCounter(S.team[a].id):u,null,true),member(v,null,true)],turn:1,orders:[],target:0,charge:0,report:'Tap a rival to target them. Choose one order for each partner.'};
 for(const m of s.pair.them)register(m.id,false);save();duetBoard()
}
function enemyPlan(p,n){
 const foe=p.them[n],live=p.us.map((m,i)=>m.hp?i:-1).filter(i=>i>=0);
 if(!foe.hp||!live.length)return null;
 const best=live.sort((a,b)=>pairPower(foe,p.us[b])-pairPower(foe,p.us[a]))[0];
 return {target:live.length===1||p.stage===2||S.veteran?best:(p.turn+n)%2,heavy:(p.turn+n)%3===0}
}
function pairPower(a,b){
 return Math.max(11,Math.round((21+stats(a.id,15).atk*.18-stats(b.id,15).def*.13+(moves['s'+a.id].p-45)*.11)*strong(affinity[a.id],affinity[b.id])))
}
const currentSinger=p=>p.us.findIndex((m,j)=>m.hp&&!p.orders[j]);
function aimPair(j){const p=pairHome().pair;if(!p?.them[j]?.hp)return;p.target=j;duetBoard()}
function duetBoard(changes=null){
 const p=pairHome().pair;if(!p)return duetDesk();
 const idx=currentSinger(p),a=p.us[idx],b=p.them[p.target];
 const member=(m,j,them)=>{
  const plan=them&&enemyPlan(p,j),current=them?j===p.target:idx===j;
  const loss=changes?.[them?0:1][j];
  const caption=!m.hp?'Resting':them?(plan.heavy?'Heavy':'Hit')+' → '+p.us[plan.target].name:p.orders[j]?['Strike','Quickstep','Cover','Sweep'][p.orders[j].move]+' ✓':current?'Your order':'Waiting';
  return '<button class="pairMember '+(current?'ring ':'')+(m.hp?'':'down')+'" '+(them&&m.hp?'onclick="aimPair('+j+')"':'disabled')+'>'+(loss?'<i class="duetHit">−'+loss+'</i>':'')+'<span><b>'+safeText(m.name)+'</b><div class="pairMeter"><i style="width:'+100*m.hp/m.max+'%"></i></div><small>'+m.hp+' / '+m.max+' HP</small></span>'+img(m.id)+'<strong class="'+(plan?.heavy?'red':'')+'">'+safeText(caption)+'</strong></button>'
 };
 const rule=p.charge>=3?'Sweep ready • Hit both rivals':'Both hit one rival for a bonus. Cover protects both.';
 const action=(n,t,x,locked=false)=>'<button onclick="orderPair('+n+')" '+(locked?'disabled':'')+'><b>'+t+'</b><small>'+x+'</small></button>';
 festivalPanel(safeText(p.title),'<div class="pairLayout"><section class="pairArena" style="--duobg:url('+(p.kind==='coach'?coalArt(6,'r'):p.kind==='archive'?keyArt(6,'r'):roomPic(p.kind==='wreck'?5:7))+')"><div class="pairRow">'+p.them.map((m,j)=>member(m,j,true)).join('')+'</div><div class="pairBanner">Turn '+p.turn+' &nbsp; • &nbsp; '+ico('volt')+' Charge '+p.charge+'/3</div><div class="pairRow allies">'+p.us.map((m,j)=>member(m,j,false)).join('')+'</div></section><div class="pairPlan stack"><div class="pairReport" role="status">'+safeText((p.report||'').replace(/^Duet!/, 'Sweep!'))+'</div>'+
 '<div class="line"><b>'+safeText(a.name)+'</b>'+type(affinity[a.id])+'</div><div class="pairOrders">'+
 action(0,moves['s'+a.id].name,pairPower(a,b)+' damage')+action(1,'Quickstep','18 • Hits first')+action(2,'Cover','Block 65% • +1 charge')+action(3,'Sweep','48 to both • 3 charge',p.charge<3||p.orders.some(o=>o?.move===3))+'</div><small>'+rule+'</small>'+
 '<div class="grid">'+btn('Undo order','undoPair()','small',!p.orders.some(Boolean))+btn('Pause','pairLeave()','small sea')+'</div></div></div>',pairLeave,true)
}
function undoPair(){const p=pairHome().pair;if(p){p.orders=[];save();duetBoard()}}
function orderPair(move){
 const s=pairHome(),p=s.pair;
 if(!p||move===3&&(p.charge<3||p.orders.some(o=>o?.move===3)))return;
 const i=currentSinger(p);if(i<0)return;
 p.orders[i]={move,target:p.target};battleSfx.settle();
 if(currentSinger(p)>=0){save();return duetBoard()}
 const cover=p.orders.some(o=>o?.move===2),combo=p.orders.filter(o=>o&&o.move<2).length===2&&p.orders[0].target===p.orders[1].target;
 const before=[p.them,p.us].map(side=>side.map(m=>m.hp));
 const queue=[],notes=[];let dealt=0,taken=0;
 const hit=(m,x)=>{const y=Math.min(m.hp,x);m.hp-=y;return y};
 p.orders.forEach((o,j)=>{
  if(o)queue.push({j,foe:false,order:o,speed:[0,100,200,140][o.move]+stats(p.us[j].id,15).spd})
 });
 p.them.forEach((m,j)=>{if(m.hp)queue.push({j,foe:true,order:enemyPlan(p,j),speed:stats(m.id,15).spd})});
 for(const q of queue.sort((a,b)=>b.speed-a.speed)){
  const team=q.foe?p.them:p.us,rivals=q.foe?p.us:p.them,o=q.order,a=team[q.j],b=rivals[o.target].hp?rivals[o.target]:rivals.find(m=>m.hp);
  if(!a.hp||!b)continue;
  if(q.foe)taken+=hit(b,Math.round(pairPower(a,b)*(o.heavy?1.55:.83)*(cover?.35:1)));
  else if(o.move===3){notes.push('Sweep!');p.charge=0;for(let m of rivals)dealt+=hit(m,48)}
  else if(o.move!==2)dealt+=hit(b,(o.move===1?18:pairPower(a,b))+(combo?4:0))
 }
 if(combo)notes.push('Chain +8');if(cover)notes.push('Covered');
 p.charge=Math.min(3,p.charge+1+(cover?1:0));p.report=[...notes,dealt+' dealt',taken+' taken'].join(' • ');
 p.orders=[];p.turn++;p.target=p.them.findIndex(m=>m.hp);
 const won=p.target<0,loss=!p.us.some(m=>m.hp);
 if(!won&&!loss){
  const losses=[p.them,p.us].map((side,j)=>side.map((m,k)=>before[j][k]-m.hp));
  tone(combo?148:cover?240:181,.07,.038);save();return duetBoard(losses)
 }
 const kind=p.kind;delete s.pair;
 if(loss){save();return msg('Another round?','Cover before a heavy hit. Use Quickstep to finish a weakened rival before it can attack.',()=>duetSetup(kind),'Try again')}
 if(kind==='coach')return diningVictory();
 if(kind==='archive')return freeArchive();
 if(kind==='wreck'){
  s.defended=1;giveTickets(6);healAll();
  return festivalSceneAt(5,[[56,'I knew that boy. You said nobody was on the ship!'],[52,'Pax. Hand me the bell.'],[56,'Catch!'],[48,'He threw it to us. The cabin is open. Hold on to my scarf. Six tickets say we get back before midnight.']],()=>visitRoom(6),'Open the cabin')
 }
 const cup=kind==='cup';if(cup)s.cup=(p.stage+1)%3;
 const champ=cup&&!s.cup;
 if(champ){s.cups=(s.cups||0)+1;S.items.prism++}
 giveTickets(champ?15:cup?5:2);
 msg(champ?'Crest Cup':'Team victory',champ?'The square goes wild. Nix presents your cup, 15 tickets and a prism crystal.':cup?'Five tickets. Your next rivals are '+rounds[s.cup][0]+'.':'You won two tickets. Your party is ready to go.',duetDesk,'Doubles court')
}


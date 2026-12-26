'use strict';
// Friendly challenges never write the island's guard or Keeper flags.
const rivals=[
 {name:'Nix',kind:'raceMeet',face:48,role:'Childhood friend',style:'Speed and pressure',step:185,
  opener:'Remember racing the tide home? I gave you a head start then. Today I’m keeping it.',
  lost:'You got past me last time. I’ve been running the steps at dawn with my fastest partner.',
  won:'You waited for the perfect opening last time. This time, make me chase you.',
  plan:'Fast openers. Quickstep finishes a tired partner. Guard the heavy hits.',
  reports:['Nix races the Bellhaven ferry down the pier.','Nix beat the signal train to its first stop.','Nix left a fresh pair of running shoes at the summit.']},
 {name:'Kit',kind:'counterMeet',face:18,role:'Former Collector',style:'Counters and switches',step:224,
  opener:'I used to know who would win before the first whistle. Then you came along.',
  lost:'I drew your last opener in the margin of my notebook. There’s a new name beside it.',
  won:'You can see my switches coming. If I reach for the blue ribbon, bring out a counter.',
  plan:'Kit studies your last move and spends a turn switching into a better matchup. Watch the forecast.',
  reports:['Kit colour-codes the type chart.','Kit is timing handoffs under the bridge.','Kit has a page for every Keeper, with room for you.']},
 {name:'Eira',kind:'fieldMeet',face:null,role:'Field researcher',style:'Rare pairs and combinations',step:159,
  opener:'Two calls came from a hollow tree. Only one wildling came out. Help me hear the difference.',
  lost:'My crew scattered when your last partner charged. This time we practised standing our ground.',
  won:'Hear that pause? Switch before the answering call and the pattern falls apart.',
  plan:'Eira lowers defence, then follows with a signature. Switch to clear the opening effect.',
  reports:['Eira maps an echo beneath the glassworks.','Eira found matching tracks on opposite shores.','Eira recorded a ninth voice under the ice.']}
];
function rivalIdFor(kind){
 if(kind==='nix')return 0;
 if(kind==='guard'&&locationData().person!==4&&S.i!==7)return 1;
 return rivals.findIndex(r=>r.kind===kind)
}
function rivalRecord(i){
 const old=S.rivalLog?.[i];
 if(old&&Number.isInteger(old.wins)&&Number.isInteger(old.losses))return old;
 const wins=i===0?Number(S.haven?.race)||0:i===1?areas.filter((a,j)=>j!==7&&a.person!==4&&S.flags['guard'+j]).length:0;
 return {wins,losses:0,last:wins?'win':'',level:0,stars:0}
}
function rivalRoster(i){
 const r=rivals[i],rec=rivalRecord(i),top=Math.max(...S.team.map(m=>m.lv));
 const road=Math.floor(S.steps/r.step),rounds=rec.wins+rec.losses;
 const training=5+Math.floor(road/2)+Math.min(12,rounds)+Math.max(0,S.crests-i)*5;
 const level=Math.min(levelCap(),Math.max(rec.level||0,Math.min(top+2,Math.max(training,top-2+(rec.last==='win'?3:rec.last==='loss'?0:1)))));
 const size=Math.min(6,2+Math.floor((Math.max(0,S.crests-i)+Math.min(3,rec.wins))/2));
 const team=[[10,12,4,117,135,34],[18,14,7,126,26,38],[43,44,40,45,49,48]][i].slice(0,size);
 if(i===1&&rec.last==='win'&&names[rec.lead]){
  const counter=[20,22,16,34,26,12,14,28].find(id=>strong(affinity[id],affinity[rec.lead])>1&&!team.includes(id));
  if(counter)team[0]=counter
 }
 if(i===2&&rec.last==='win')team.unshift(team.pop());
 const ids=team.map((id,k)=>{while(ev[id]&&ev[id]<=level-(k===size-1?0:1))id++;return id});
 return {level,ids,rec,report:r.reports[(road+rounds+i)%3],unlocked:S.crests>=i}
}
const rivalImage=i=>'<img alt="" src="'+(i===2?playerArt(49):storyPortrait(rivals[i].face,'',{expression:'open'}))+'">';
function rivalBoard(){
 if(B||mode!=='map'||busy)return;
 modal('Rivals','<div class="stack"><p>Challenge a rival on any island coast. Their teams train while you travel.</p>'+rivals.map((r,i)=>{
  const {rec,level,ids,unlocked}=rivalRoster(i);
  return '<button class="rivalCard" onclick="meetRival('+i+')" '+(unlocked?'':'disabled')+'>'+rivalImage(i)+'<span><b>'+r.name+(unlocked?' · Lv. '+level:'')+'</b><small>'+r.style+'</small><small>'+(unlocked?rec.wins+' wins · '+rec.losses+' losses · '+ids.length+' partners':'Earn the '+areas[i-1].crest+' Crest')+'</small></span>'+ico('arrow')+'</button>'
 }).join('')+inviteLink()+lettersFromRivals()+(!onMainland()?'<small>Return to the coast for a match. You can still check each team here.</small>':'')+btn('Back to trail','closeUI()','small')+'</div>')
}
function meetRival(i){
 if(B||mode!=='map'||busy||!rivals[i])return;
 const r=rivals[i],{rec,level,ids,unlocked,report}=rivalRoster(i);if(!unlocked)return;
 const first=!(rec.stars&1<<S.i);
 modal(r.name,'<div class="stack"><div class="rivalMeet" style="--view:url('+routeArt(S.i)+')">'+rivalImage(i)+'<div><small>'+r.role+'</small><b>'+r.style+'</b></div></div>'+
 '<p>“'+(rec.last==='win'?r.lost:rec.last==='loss'?r.won:r.opener)+'”</p>'+
 rivalRecall(i,rec)+invitePanel(i)+'<small>'+report+'</small><div class="rivalTeam">'+ids.map(id=>img(id,'',names[id])).join('')+'</div>'+
 '<b>'+ids.map(id=>names[id]).join(' · ')+'</b><p>'+r.plan+'</p><small>'+rec.wins+' wins · '+rec.losses+' losses'+(rec.last&&areas[rec.island]?' · Last met on '+areas[rec.island].n:'')+'</small>'+
 '<small>'+(first?'First win here earns a Prism crystal.':'You have won here.')+' Each side gets a full rest before the match.</small>'+
 btn(onMainland()?'Challenge '+r.name+' · Lv. '+level:'Return to the coast to battle','startRival('+i+')','primary',!onMainland())+
 btn('All rivals','rivalBoard()','small')+'</div>',rivalBoard)
}
function startRival(i){
 if(B||busy||mode!=='map'||!onMainland()||!rivals[i])return;
 const {level,ids,unlocked}=rivalRoster(i);if(!unlocked)return;
 closeUI();healAll();startBattle(rivals[i].kind,ids,level,rivals[i].name)
}
function prepareRival(){
 const i=rivalIdFor(B.kind);if(i<0)return;
 B.rival=i;B.openingId=ally().id;
 if(B.kind!==rivals[i].kind)return;
 B.log=[ 'Nix opens at full speed.','Watch for Kit’s switch.','Eira pairs a defence drop with a signature.' ][i];
 for(const m of B.foes){
  const sig='s'+m.id,t=affinity[m.id],stronger=m.lv>=18?'c':'b';
  m.skills=[sig,...[['tap','v4',stronger+t],['v6','b'+cross(m.id),stronger+t],['v1','v5',stronger+t]][i]];
  if(i===0) m.instinct=2
 }
}
function rivalMove(hits){
 const i=B.rival;if(i==null||B.kind!==rivals[i]?.kind)return;
 const a=opponent(),b=ally(),power=k=>damage(a,b,moves[k],B.them,B.us);
 const best=hits.slice().sort((x,y)=>power(y)-power(x))[0];
 if(i===0){
  const fast=hits.filter(k=>moves[k].fx==='swift').sort((x,y)=>power(y)-power(x))[0];
  return fast&&(!B.them.prior||power(fast)>=b.hp)?fast:best
 }
 if(i===1){
  if(B.us.atk>0&&hits.includes('v6'))return 'v6';
  return best
 }
 if(B.us.def>=0&&hits.includes('v1')&&!heavyTurn())return 'v1';
 return hits.includes('s'+a.id)?'s'+a.id:best
}
// Telegraph Kit's move before the player chooses. Reorder only the living suffix,
// so the ordinary knockout cursor and a saved mid-turn forecast remain valid.
function kitForecast(){
 if(B.kind!=='counterMeet'||!B.last||B.turn<(B.switchAfter||2)||B.them.stun||!ally().hp||!opponent().hp||heavyTurn())return;
 const t=moves[B.last]?.t;if(!t)return;
 const value=m=>strong(affinity[m.id],affinity[ally().id])/strong(t,affinity[m.id]);
 let best=B.index;
 for(let j=B.index+1;j<B.foes.length;j++)if(B.foes[j].hp&&value(B.foes[j])>value(B.foes[best]))best=j;
 if(best!==B.index&&value(B.foes[best])>value(opponent())*1.3)B.switchTo=best
}
function kitSwitch(){
 if(B.kind!=='counterMeet'||B.switchTo==null)return false;
 const j=B.switchTo;delete B.switchTo;
 if(j<=B.index||!B.foes[j]?.hp)return false;
 const out=opponent();B.foes[B.index]=B.foes[j];B.foes[j]=out;
 B.them=side();B.them.fresh=true;B.switchAfter=B.turn+3;
 register(opponent().id,false);tell('Kit calls back '+name(out)+' for '+name(opponent())+'!');return true
}
function settleRival(result){
 const i=rivalIdFor(B.kind);if(i===-1||!['win','loss'].includes(result))return '';
 const rec=rivalRecord(i),won=result==='win',spar=!B.event&&B.kind===rivals[i].kind;
 rec[won?'wins':'losses']++;rec.last=result;rec.lead=B.openingId||ally().id;rec.island=S.i;
 if(spar)rec.level=Math.max(rec.level,B.foes.at(-1).lv);
 if(spar){
  if(B.moment)rec.memory={...B.moment};else delete rec.memory
 }
 const prize=won&&spar&&!(rec.stars&1<<S.i);
 if(prize){rec.stars|=1<<S.i;S.items.prism++}
 S.rivalLog??={};S.rivalLog[i]=rec;
 return (spar?'<p class="farewell">'+rivals[i].name+' · “'+partingWords[i][won?0:1]+'”</p>':'')+(won&&spar?checkInvitation(i):'')+'<p>'+rivals[i].name+' · '+rec.wins+' wins · '+rec.losses+' losses'+(prize?' · +1 Prism crystal':'')+'</p>'
}
// Each island brings an invitation and a different optional condition.
// A lost match never blocks the next island or spends the invitation.
const invitations=[
 [0,'Race to the bell','Finish in eight turns.',b=>b.turn<=8,'We used to be late for the first bell every morning. You always came back for me.'],
 [1,'A clean slate','Win without using a bag item.',b=>!b.itemsUsed,'I gave the last of the medicine back to the harbour clinic. It felt good to sign my own name.'],
 [2,'The answering call','Use two different partners.',b=>b.participants.length>=2,'Your partners switched places before you even looked up. How did they know?'],
 [0,'Without a pause','Win with no fainted partners.',()=>S.team.every(m=>m.hp),'I ran ahead in the woods once. You waited at the fork for hours. I still look for you there.'],
 [1,'Two circuits','Switch at least once and win without bag items.',b=>b.participants.length>=2&&!b.itemsUsed,'I used to work the relay alone. With one of us on each end, the warning can reach the whole valley.'],
 [2,'The long echo','Use Surge and win.',b=>b.sang,'A call comes back from the glacier before it reaches the other side. Something is moving under the ice.'],
 [1,'Hold the line','Win with every partner still standing.',()=>S.team.every(m=>m.hp),'The old uniform still fits. But tonight I left it folded by the door.'],
 [0,'One last sprint','Win within twelve turns.',b=>b.turn<=12,'All those years I thought we were racing to the lighthouse. I think we were just trying to get home together.']
];
function inviteLink(){
 if(!onMainland())return '';
 const [i,title]=invitations[S.i];
 return S.crests<i?'':btn(ico('crest')+' '+rivals[i].name+' · '+title+(has('rivalLetter')?' ✓':''),'meetRival('+i+')','small')
}
function invitePanel(i){
 const [r,title,rule,,note]=invitations[S.i];
 return i!==r||!onMainland()?'':'<div class="rivalLetter"><b>'+title+'</b><small>'+(has('rivalLetter')?'“'+note+'”':rule+' Earn a letter and two moon nectars.')+'</small></div>'
}
function checkInvitation(i){
 const [r,title,,test,note]=invitations[S.i];
 if(i!==r||has('rivalLetter')||!test(B))return '';
 flag('rivalLetter');S.items.brew+=2;
 return '<div class="rivalLetter"><b>'+title+' · +2 moon nectars</b><p>“'+note+'”</p></div>'
}
function lettersFromRivals(){
 const letters=invitations.map(([k,title,,,note],j)=>has('rivalLetter',j)?'<div class="rivalLetter"><b>'+areas[j].n+' · '+rivals[k].name+'</b><p>“'+note+'”</p></div>':'').filter(Boolean);
 return letters.length?'<details class="posted"><summary>Letters from rivals · '+letters.length+'/8</summary><div class="stack">'+letters.join('')+'</div></details>':''
}

// The pages of the book: quests, journal, challenges and the map.
// Split off from main.js, which hands over what it shares in `game`.
import {tints} from './tints.js'
import {landArm,hasArm,armName,armOfMode,arsenal} from './families.js'
import {levels,land,chapter,closing,story,rare,keepers,ruins,skillNames,seconds,beasts,secondKinds,kinds,arenaModes,need} from './lore.js'
import {mounts} from './mounts.js'
import {following,pinned,untrack,track} from './trail.js'
import {againLeads,encores,againOpen,againDone,againEnd,againBook} from './encores.js'
import {ninthAt,ninthOpen,ninthDone,ninthName,ninthEnd,ninthStory,ninth} from './ninth.js'
import {contract} from './contracts.js'
import {requests} from './requesttext.js'
import {choice as settled,requestPay} from './requests.js'
import {bounties} from './bounties.js'
import {huntLine,huntGold,pointsFor,huntCard} from './hunts.js'
import {standing,jobPay} from './standing.js'
import {jobs as townJobs} from './townjobs.js'
import {owned,capeName} from './skills.js'
import {stories} from './bondtext.js'
import {moves as bondMoves} from './bondmoves.js'
import {pic} from './panelart.js'
import {fold as tuck} from './folds.js'
import {riftCard} from './rifts.js'
import {heading,way} from './places.js'
import {centres,zoneAt} from './world.js'
import {underCard} from './undermere.js'
import {remembered,tales,chapterSteps} from './story.js'
import {steps as valeSteps} from './vale.js'
import {trophy,keeperTable,sunText,sunMissed,omenTable} from './rewards.js'
import {trials,provingLevel,provingCard} from './proving.js'
import {floors} from './spire.js'
import {opensAt} from './opens.js'
import {faceOf} from './beasts.js'
import {hallCard} from './trophyhall.js'
import {arenaCard,rankOf as arenaRank} from './ladder.js'
import {nightLevel,nightCard} from './longnight.js'
import {classes,orders} from './gear.js'
import {boastTile} from './boasts.js'
import {hallMenu} from './echoes.js'
import {openOmen,ladders,bestOmen,omenText} from './omens.js'
import {regional,ofMode,troves} from './troves.js'
import {known as wordParts} from './words.js'
import {doors as talkers} from './talkdoors.js'
import {begun,oddities} from './oddities.js'
import {wonderAt,wonders} from './wonders.js'
import {bank} from './fishing.js'
import {groves} from './harvest.js'
import {plots} from './trades.js'
import {sightID,sights,closePage} from './fieldnotes.js'
export function pages(game){
const {barred,bountyPay,bountyTask,btn,chance,chapterPay,dinnerCard,earn,followed,hasNews,here,nextTask,payText,pos,quarries,riftPlace,role,sidePay,sideTask,
  sound,storyTask,tracking,weekCard}=game
// Everything there is to do, each with the trail that leads there: this land's work first, then what waits elsewhere.
const againPay='Experience, gold and rare gear'
function questList(){
 const i=here(),out=[],add=(kind,id,at,tag,n,line,to,on,pic,pays)=>out.push({kind,id,at,tag,n,line,to,on,pic,pays})
 const chapterGift=j=>payText(chapterPay(j),tints[j].name+' dye',landArm(j)&&!hasArm(game.p,landArm(j))&&game.p.level>=levels[j]?armName(landArm(j),game.p.cls):'weapon'),firstWin=j=>payText(null,mounts[j].name+' to ride',tints[j+8].name+' dye',landArm(j)&&!hasArm(game.p,landArm(j))?armName(landArm(j),game.p.cls):'')
 const loose=!following(game.p),story_=storyTask(i);add('story',0,i,againLeads(game.p,i)&&story_[0]===encores[i].name?'Second chapter':'Story',story_[0],story_[1],story_[2],loose,'lantern',game.p.trial?'':game.p.progress[i]<8?chapterGift(i):againLeads(game.p,i)&&story_[0]===encores[i].name?againPay:story_[0]==='Keeper hunt'?firstWin(i):story_[1].startsWith('Until then')?'The rewards of the quests below':'')
 if(againOpen(game.p,i)&&!againDone(game.p,i)&&!againLeads(game.p,i)&&ninthAt(game.p)!==i)add('second',i,i,'Second chapter',encores[i].name,'Something the first chapter left behind',pos(i),false,'lantern',againPay)
 const side=(j,near)=>{const q=contract(game.p,j);if(q.done||!near&&!game.p.contracts?.[j])return;const {0:n,1:line,2:to}=sideTask(j);add('side',0,j,'Side quest '+(q.step+1)+' of 5',n,line,to,!!game.p.trackSide&&(game.p.trackAt??i)===j,'book',payText(sidePay(j,q.step>3),q.step>3?'rare gear':'rare gear at the end'))}
 const hunt=(b,j)=>{const {0:n,1:line,2:to}=bountyTask(b);add('bounty',b.type,j,'Bounty',n,line,to,tracking('bounty',b.type,j),'purse',payText(bountyPay(b),game.p.level===60?'1 mark':'',(game.p.bountyDone||0)%3===2?'keeper’s cache':''))}
 const ask=(n,near)=>{
  const q=requests[n],s=game.p.requests||{},told=!!settled(game.p,n);if(s.visits?.[n]||!near&&!told&&s.active!==n)return
  const at=Math.floor(n/2),to=game.entities.find(e=>e.i===at&&e.poi===(told?'guide':q.site))
  add('request',n,at,'Request',q.title,told?'Tell '+q.speaker+' what you decided':'Help '+q.speaker+' · '+(to?.name||land[at]),to,s.active===n,'letter',payText(requestPay(game.p,at)))
 }
 side(i,true);for(const b of bounties(game.p,i))hunt(b,i);if(game.p.hunt?.task){const k=game.p.hunt.task;add('hunt',0,k.i,'Long hunt',(k.of-k.left)+' of '+k.of,huntLine(game.p),quarries()||pos(k.i),!!game.p.hunt.track,'hides',payText({gold:huntGold(game.p)},pointsFor((game.p.hunt.streak||0)+1)+' hunting points'))}ask(i*2,true);ask(i*2+1,true)
 const town=standing(game.p,i);if(town.rank>=4&&!game.p.standing[i].job)add('town','job',i,'Town work',townJobs[i].job,'Bring '+townJobs[i].cost+' '+townJobs[i].stock+' · You have '+owned(game.p,townJobs[i].stock),game.entities.find(e=>e.i===i&&e.poi===townJobs[i].site),game.p.standing.task==='job'&&game.p.standing.town===i,'hands',payText({gold:jobPay},'town trust'))
 for(let j=0;j<8;j++)if(j!==i){
  side(j);for(const b of game.p.bounties?.[j]||[])if(b.type==='parcel'&&b.to===i||tracking('bounty',b.type,j))hunt(b,j);ask(j*2);ask(j*2+1)
  if(againOpen(game.p,j)&&!againDone(game.p,j))add('chapter',j,j,'Second chapter',encores[j].name,'Waiting in '+land[j],pos(j),pinned(game.p)?.n===encores[j].name,'lantern',againPay)
  if(!game.p.trial&&game.p.progress[j]>0&&game.p.progress[j]<8)add('chapter',j,j,'Chapter '+(j+1),chapter[j],'Carry on in '+land[j],pos(j),pinned(game.p)?.n===chapter[j],'lantern',chapterGift(j))
 }
 stories.forEach((v,k)=>{const step=v.steps[game.p.pacts?.paths?.[k]];if(step){const to=game.entities.find(e=>e.i===step[0]&&e.poi===step[1]);add('bond',k,step[0],'Companion',v.name+' · Part '+(game.p.pacts.paths[k]+1)+' of 3',land[step[0]]+(to?' · '+to.name:''),to,game.p.pacts.active===k,'hands',game.p.pacts.paths[k]>1?'New move: '+bondMoves[k].name:'Part 3 teaches '+bondMoves[k].name)}})
 return out
}
function followQuest(n){
 const q=questList()[n];if(!q)return
 game.quiet.renew('task')
 if(q.kind==='second'){game.p.lead=q.at;untrack(game.p)}
 else if(q.on||q.kind==='story'){if(q.kind==='story'&&q.on)delete game.p.lead;untrack(game.p)}
 else if(q.kind==='chapter'){if(q.tag==='Second chapter')game.p.lead=q.at;track(game.p,'pin',{...pos(q.at),n:q.n},q.at)}
 else track(game.p,q.kind,q.id,q.at)
 game.save();game.closePanel();game.uiTick();game.notify(q.on&&q.kind!=='story'?'Back to the story':'Following · '+q.n,2200)
}
const metres=to=>to?(d=>d<1000?d+'\u00a0m':(d/1000).toFixed(1)+'\u00a0km')(Math.round(game.dist(game.p,to))):''
function questLog(){
 const i=here(),list=questList(),{0:n,1:line,2:to}=nextTask(),free=following(game.p)
 const card=(q,k)=>'<div class="tile quest'+(q.on?' active':'')+'">'+pic(q.pic)+'<div><small>'+q.tag+(q.at!==i?' · '+land[q.at]:'')+(q.to?' · '+metres(q.to):'')+'</small><b>'+q.n+'</b><p>'+q.line+'</p></div>'+(q.on?'<span class="onIt">Following</span>':btn('follow-'+k,'Follow','edge','aria-label="Follow '+q.n+'"'))+(q.pays?'<p class="pays"><span>Reward</span> '+q.pays+'</p>':'')+'</div>'
 const all=list.map((q,k)=>[q,k]),mine=list.find(q=>q.on),near=all.filter(({0:q})=>q.at===i&&q.kind!=='bond'&&!q.on),far=all.filter(({0:q})=>(q.at!==i||q.kind==='bond')&&!q.on)
 return '<div class="tile following"><small>Following now</small><h3>'+n+'</h3><p>'+line+(to?' · '+metres(to):'')+'</p>'+(mine?.pays?'<p class="pays"><span>Reward</span> '+mine.pays+'</p>':'')+'<div class="row">'+(to?btn('Map','Show on map','btn'):'')+(free?btn('unfollow','Stop following'):'')+'</div></div><h3>'+(near.length?'Also in ':'Nothing else to do in ')+land[i]+'</h3><div class="list quests">'+near.map(({0:q,1:k})=>card(q,k)).join('')+'</div><small>'+(3-(game.p.bountyDone||0)%3)+' more '+(3-(game.p.bountyDone||0)%3===1?'bounty':'bounties')+' for the next keeper’s cache.</small>'+(game.p.caches?btn('caches','Open keeper’s cache · '+game.p.caches,'btn'):'')+tuck('far','Waiting elsewhere',far.length?'<div class="list quests">'+far.map(({0:q,1:k})=>card(q,k)).join('')+'</div>':'',far.length+(far.length===1?' quest':' quests'))
}
const lootTable=(list,from=()=>'')=>'<ul class="relics">'+list.map(r=>'<li class="'+(game.p.relics?.includes(r.id)?'have':'')+'"><b>'+r.n+'</b> · '+from(r)+r.slot+'<br>'+r.t+'</li>').join('')+'</ul>'
function journal(){
 let i=game.run?.i??here(),n=game.p.progress[i];const again=!game.run&&!!game.p.again?.includes(i)&&ninthAt(game.p)!==i,late=!again&&!game.run&&ninthOpen(game.p)&&(!ninthDone(game.p)||i===0),book=encores[i]
 const extra=game.run?[]:[game.byways.card(),riftCard(game.p,btn,i=>{const q=riftPlace(i);return heading(q.x-centres[i][0],q.z-centres[i][1])}),underCard(game.p),game.wordsmith.card(),dinnerCard(),game.strange.card(),game.byways.stoneCard()].filter(Boolean)
 return '<div class="split journal">'+(game.run?game.run.crawl?.notes?'<div class="flow">'+game.run.crawl.notes()+'</div>':'':'<div class="flow">'+questLog()+tuck('odd','Trails and strange things',extra.join(''),extra.length+' to look at')+'</div>')+'<div class="flow"><div class="chapterSeal" style="background-position:'+(i%2*100)+'% '+(Math.floor(i/2)*100/3)+'%"><span class="eyebrow">'+land[i]+(again?' · A second chapter':' · Chapter '+(late?9:i+1))+'</span><h2>'+(again?book.name:late?ninthName:chapter[i])+'</h2></div>'+tuck('tale','Read the chapter','<div class="story">'+(again?againDone(game.p,i)?againEnd(game.p,i):book.story:late?ninthDone(game.p)?ninthEnd(game.p):ninthStory:n===8?closing[i]+(remembered(game.p,i)?' '+remembered(game.p,i):''):story[i])+'</div>')+'<div class="list">'+(tales[i]||late||again?chapterSteps(game.p,again?againBook+i:late?ninth:i).map(s=>[s.text,s.done,s.now]):valeSteps.map((name,j)=>[name,n>=[3,6,7,8][j],n<[3,6,7,8][j]&&(!j||n>=[3,6,7,8][j-1])])).filter(({1:done,2:now})=>done||now).map(([name,done,now])=>'<div class="tile'+(now?' active':'')+'">'+(done?'✓ ':'◇ ')+name+'</div>').join('')+'</div>'+(!game.run?btn('companions',game.p.fieldParty?'Dismiss field party':'Match field companions'):'')+tuck('notes','Field notes and relics','<p>Look for a lost coffer '+way(i,'chest')+' of town, a rare creature in the '+way(i,'rare')+', a cave in the '+way(i,'cave')+' and a keeper in the '+way(i,'boss')+'. Defeat the rare creature to unlock a hidden vault '+way(i,'vault')+' of town.</p><div class="tile"><b>'+rare[i]+'</b>'+(game.p.rares.includes(i)?'Defeated':'Rare hunt')+lootTable([trophy(i)])+'</div><div class="tile"><b>'+keepers[i]+'</b>'+(game.p.bosses.includes(i)?'Defeated':'World boss · also in '+ruins[i])+lootTable(keeperTable(i))+'</div>')+tuck('legend','Your legendary weapon','<p>'+['Defeat a world boss at level 60.','Finish a tower run.','Win a heroic dungeon.','A sun fragment can now drop in any Tower or Raid. '+sunText(sunMissed(game.p)),'The forge is lit. Your legendary weapon is yours.'][game.p.legend]+'</p>',game.p.legend>3?'Yours':'Step '+(game.p.legend+1)+' of 5')+'<div class="row">'+btn('Journey','Challenges')+btn('Map','Map')+'</div></div></div>'
}
// From the Armoury to the chase: the gold marker for a keeper, or the right page of Challenges.
function huntArm(q,name){
 if(!q||game.run)return
 if(q.mode){game.selectedMode=q.mode;game.openPanel('Journey');game.$('.encounter')?.scrollIntoView?.({block:'start'});return}
 const e=game.entities.find(e=>e.boss&&e.i===q.land&&!e.locked)||game.entities.find(e=>e.poi==='cave'&&e.i===q.land);if(!e)return
 track(game.p,'pin',{x:e.x,z:e.z,n:name,key:e.key,say:(e.boss?'Defeat '+e.name:'Clear '+ruins[q.land])+' in '+land[q.land]},q.land);game.save();game.closePanel();game.uiTick()
 game.notify('Following · '+name,2200)
}
function illustration(mode){
 const n=['Dungeon','Heroic','Tower','Raid','Battleground','Vault'].indexOf(mode)
 return 'background-position:'+n%2*100+'% '+Math.floor(n/2)*50+'%'
}
function challenge(){
 const team=role(),names=skillNames(game.p)
 if(game.run?.crawl)return '<div class="flow"><h2>'+(game.run.crawl.title||ruins[game.run.i])+'</h2><p>'+game.run.crawl.objective()+'</p><p>'+(game.run.hall?'Nothing here can hurt you. You step out where you came in.':game.run.dinner?'You can leave and come back. Everybody will pretend you never left.':'If you leave, you start again next time. You keep everything you have found.')+'</p><div class="row">'+btn('close','Keep going','btn')+btn('return',game.run.crawl.title?'Leave '+game.run.crawl.title.replace('The masked','the').replace('The','the'):game.run.i?'Leave the dungeon':'Leave the cellar')+'</div></div>'
 if(game.run?.night)return '<div class="flow"><h2>'+game.run.echo.objective()[0]+'</h2><p>'+game.run.echo.objective()[1]+'</p><p>Leave whenever you like. The night waits for you at this wave.</p><div class="row">'+btn('close','Keep fighting','btn')+btn('return','Leave the fire')+'</div></div>'
 if(game.run?.proving)return '<div class="flow"><h2>'+trials[game.p.cls].n+'</h2><p>'+trials[game.p.cls].rule+' '+trials[game.p.cls].lose+'</p><div class="row">'+btn('close','Keep going','btn')+btn('return','Leave the trial')+'</div></div>'
 if(game.run?.arena)return '<div class="flow"><h2>The Arena</h2><p>'+(game.run.bet?'Your gold is on the sand. If you leave now, you lose it.':'If you leave now, nobody counts it as a loss. You start this fight again next time.')+'</p><div class="row">'+btn('close',game.run.bet?'Keep watching':'Keep fighting','btn')+btn('return','Leave the Arena')+'</div></div>'
 if(game.run)return '<div class="flow"><h2>'+game.run.mode+'</h2><p>Wave '+Math.min(game.run.wave+1,game.run.total)+' of '+game.run.total+' · '+(game.run.solo?'Solo':game.friends.filter(f=>!f.pet).map(f=>f.name+' · '+f.ally).join(' / '))+'</p><p>Leaving ends this encounter. You keep all previously earned rewards.</p><div class="row">'+btn('close','Keep fighting','btn')+btn('return','Leave encounter')+'</div></div>'
 const mode=game.selectedMode,normal=mode==='Dungeon',sealed=normal&&barred(),locked=!normal&&game.p.level<60||sealed
 const brief={Dungeon:sealed?'Something has moved into the cellar under the great oak. Find out what happened to the courier before you go down there.':here()===0?'Cross the flooded cistern, then lure Cairnmaw into the timbers that hold up its den. Enter by the door or the old drain.':'Find your way through, open the keeper’s door, then beat the keeper. A chest is hidden along the way. Win experience and a rare or epic item.',Tower:'Climb floors '+((game.selectedTier-1)*floors+1)+' to '+game.selectedTier*floors+' alone. Every floor has its own room, enemies and rule, and a warden holds the last. '+(game.p.spire?'Your highest floor is '+game.p.spire+' of 40.':'Your first win also awards a special cape.'),Heroic:here()?'Return to '+ruins[here()]+' at full strength. Open the keeper’s door again, then face what waits behind it. Win solo or bring two allies.':'Fight a stronger pack and its keeper. Win solo or bring two allies.',Raid:'Four fights in the Grand Court, all from the tier you choose: a hunting pack, a champion in that tier’s armour, the keeper’s guard and the keeper. Fight alone or bring three allies.',Battleground:'Raise three flags across the Banner Fields and hold them. Each one earns points, and the first side to 100 wins. Three soldiers fight beside you, solo or with your party.'}
 const shown=game.p.trial&&game.p.level<60?[]:[[opensAt(game.p,'hunt'),'Long hunts',()=>huntCard(game.p,btn,k=>'<span class="pic mountFace" style="'+faceOf({name:(k.second?seconds:beasts)[k.i],kind:(k.second?secondKinds:kinds)[k.i],i:k.i})+'"></span>'),()=>huntLine(game.p)||'Ask for a hunt'],[opensAt(game.p,'hall'),'Your trophy hall',()=>hallCard(game.p,btn),()=>''],[opensAt(game.p,'arena'),'The Arena',()=>arenaCard(game.p,btn),()=>arenaRank(game.p)?arenaRank(game.p)+' of 9 ranks':'Nobody yet'],[nightLevel,'The Long Night',()=>nightCard(game.p,btn,{ember:capeName('ember'),ash:capeName('ash')}),()=>game.p.night?.at>0?'Wave '+(game.p.night.at+1):''],[provingLevel,'The Proving',()=>provingCard(game.p,btn),()=>game.p.proving?.wins?'Won':'']].filter(c=>!game.p.trial||c[1]!=='Long hunts')
 const open=shown.filter(c=>game.p.level>=c[0]),shut=[...shown.filter(c=>game.p.level<c[0]),...game.p.level<60?[[60,'Heroic, Tower, Raid and Battleground']]:[]],modes='<div class="list modes">'+arenaModes.filter(m=>m==='Dungeon'||game.p.level>=60||m===mode).map(m=>btn('mode-'+m,'<span class="encIcon" style="'+illustration(m)+'"></span><b>'+(m==='Dungeon'?ruins[here()]:m)+'</b><small>'+(m==='Dungeon'?'Dungeon · '+(barred()?'Opens with the courier’s story':'Level '+levels[here()]+'+'):game.p.level<60?'Unlocks at level 60':Math.round(100*chance[m])+'% set drop')+' · '+(game.p.wins[m]||0)+' wins</small>','tile'+(m===mode?' active':''))).join('')+'</div>'
 return '<div class="split"><div class="flow"><div class="eyebrow">'+(game.p.trial?'Level 60 trial · Separate save':game.p.name+' · '+classes[game.p.cls])+'</div>'+modes+'<div class="encounter" style="'+illustration(mode)+'"><h2>'+mode+'</h2></div><p>'+brief[mode]+'</p>'+setHere(mode)+(!normal?'<label class="eyebrow">Armour tier</label><select id="tierChoice">'+orders.map((n,i)=>'<option value="'+(i+1)+'" '+(game.selectedTier===i+1?'selected':'')+' '+(i+1>game.p.maxTier?'disabled':'')+'>T'+(i+1)+' · '+n+(i+1>game.p.maxTier?' · Locked':'')+'</option>').join('')+'</select>'+omenPick(mode):'')+(sealed||locked?'':boastTile(game.p,mode,here(),game.betList,btn))+(sealed?'':locked?'<p>Reach level 60 or create a separate trial hero.</p>':'<div class="row">'+btn('solo','Enter solo','btn')+(mode!=='Tower'?btn('party','Match AI party'):'')+'</div>')+'<small>'+(normal?'The local dungeon follows your level within the region.':'Each win gives one item. Equip four matching pieces to unlock the next tier.')+(mode!=='Tower'?' Your role is '+team.toLowerCase()+'. AI allies fill the remaining roles.':'')+'</small>'+(mode==='Raid'?hallMenu(game.p,game.selectedTier,btn):'')+(openOmen(game.p,mode,game.selectedTier)?'<h3>Omen relics</h3>'+lootTable(omenTable,r=>'Omen '+r.omen+' · '):'')+ (game.p.level>=2?btn('Talents','Talents · '+(Math.floor(game.p.level/2)-game.p.talents.reduce((a,b)=>a+b))+' unspent'):'')+'</div><div class="flow">'+weekCard()+open.map(c=>tuck('ch-'+c[1],c[1],c[2](),c[3]())).join('')+tuck('later','Opens later',shut.map(c=>'<div class="tile"><b>'+c[1]+'</b><small>Level '+c[0]+'</small></div>').join(''),shut.length+' more')+'</div></div>'
}
// The armour set a place gives, and how near the next piece is.
function setHere(mode){
 const arm=mode==='Dungeon'?landArm(here()):armOfMode(mode),mine=arm?'<p><b style="color:'+arsenal[arm].tint+'">'+armName(arm,game.p.cls)+'</b>, '+(hasArm(game.p,arm)?'found. A stronger one can still drop here.':mode==='Dungeon'?'certain from your next win here.':4-(game.p.armless?.[arm]||0)===1?'certain from your next win.':'a weapon that drops about one win in four, certain within '+(4-(game.p.armless?.[arm]||0))+' wins.')+'</p>':''
 const id=mode==='Dungeon'?regional(here()):ofMode(mode),s=troves[id];if(!s)return mine
 const n=s.slots.filter(k=>game.p.collection[k+'-3-0-'+id]).length,left=3-(game.p.missed?.[id]||0)
 return '<p><b style="color:'+s.tint+'">'+s.n+'</b> armour, '+n+' of 8 found. '+(mode==='Dungeon'?'Each win here gives a piece.':left===1?'Your next win is certain to give a piece.':'A win gives a piece about one time in three, and it is certain within '+left+' wins.')+'</p>'+mine
}
// Rank zero is the ordinary fight. The next rank opens when the last one is beaten.
function omenPick(mode){
 const open=openOmen(game.p,mode,game.selectedTier);if(!open)return game.p.level===60&&ladders.includes(mode)?'<small>Omens need your highest armour tier.</small>':''
 const n=Math.min(game.omenPicks[mode]||0,open)
 return '<label class="eyebrow">Omen · best '+bestOmen(game.p,mode)+'</label><select id="omenChoice">'+Array.from({length:open+1},(_,k)=>'<option value="'+k+'"'+(k===n?' selected':'')+'>'+(k?'Omen '+k+(k>bestOmen(game.p,mode)?' · Not yet beaten':''):'No omen')+'</option>').join('')+'</select><small id="omenSay">'+omenText(n)+'</small>'
}
function mapPins(){
 const out=[],knows=i=>i===here()||game.p.zones.includes(i),task=nextTask(),goal=task[2],seen=k=>game.p.scouted?.includes(k)
 const put=(k,e,n,s,more)=>{if(e&&e!==goal)out.push({k,x:e.x,z:e.z,n,s,key:e.key,...more,...(e.poi==='guide'||e.folk?hasNews(e)&&{news:true,s:e.poi==='guide'?'Has news for you':(k==='guide'?'':s+' · ')+'Has a request for you'}:null)})}
 if(goal&&knows(zoneAt(goal.x,goal.z)))out.push({k:'goal',x:goal.x,z:goal.z,n:task[0],s:task[1]})
 for(const e of game.entities){
  const i=e.i;if(!knows(i)||e.dead||e.ally)continue
  if(e.boss)put('boss',e,e.name,'World boss'+(e.locked?' · Opens with tier '+(i+1):'')+game.back(e))
  else if(e.rare)put('rare',e,e.name,'Rare creature'+game.back(e))
  else if(e.champion)put('rare',e,e.name,'Champion, wanted for a bounty')
  else if(e.folk==='smith')put('smith',e,e.name,'Smith · Buys and sells')
  else if(e.folk==='seller')put('trade',e,e.name,'Trader · Buys and sells')
  else if(e.poi==='guide'||e.folk&&hasNews(e))put('guide',e,e.name,'Quests and news')
  else if(e.poi==='cave')put('cave',e,e.name,'Dungeon')
  else if(e.poi==='camp')put('camp',e,e.name,seen('camp'+i)?'You have rested here':'Rest here once and you can travel back to it',seen('camp'+i)&&!game.run?{trip:true}:null)
  else if(e.poi==='scout')put('scout',e,e.name,seen('scout'+i)?'Visited':'Shows what is hidden nearby')
  else if(e.poi==='rescue')put('rescue',e,e.name,seen('rescue'+i)?'Visited':'Somebody needs help')
  else if(e.poi==='vault')put('vault',e,e.name,game.p.rares.includes(i)?'Hidden vault':'Opens once '+rare[i]+' is defeated')
  else if(e.word!=null)(wordParts(game.p,e.word)>=e.part||seen('scout'+i)&&e.part===1)&&put('wonder',e,'Black wall',wordParts(game.p,e.word)>=e.part?'You have read this one':'Seen from the lookout')
  else if(e.door!=null)game.p.doors?.met?.includes(e.door)&&put('cave',e,e.name,game.p.doors.open?.includes(e.door)?'A talking door, open':talkers[e.door].want)
  else if(e.odd)!e.mute&&begun(game.p,e.odd)&&put('wonder',e,e.name,oddities[i].task)
  else if(e.rift)put('wonder',e,e.name,'Open until dawn')
  else if(e.lift)put('wonder',e,e.name,'Runs both ways')
  else if(e.mark)put('scout',e,e.name,'You set it down here',game.odd()==='stone'?{trip:true}:null)
  else if(e.secret)e.found&&put('wonder',e,e.name,'A secret place you found')
  else if(e.poi==='chest'&&seen('scout'+i))put('chest',e,e.name,'Seen from the lookout')
 }
 for(let i=0;i<8;i++)if(knows(i)){
  const got=game.p.far?.includes(i);if(got||seen('scout'+i))put('wonder',wonderAt(i,centres[i]),wonders[i].name,got?'Found':'Not explored yet')
  put('pool',bank(i),land[i]+' pool','Fishing')
  const name=k=>game.entities.find(e=>e.i===i&&e.skill===k)?.name||'',mid=a=>({0:a.reduce((s,q)=>s+q[0],0)/a.length,1:a.reduce((s,q)=>s+q[1],0)/a.length})
  for(const a of [groves[i].slice(0,4),groves[i].slice(4)]){const {0:x,1:z}=mid(a);put('wood',pos(i,x,z),name('wood'),'Woodcutting')}
  plots[i].forEach(({0:x,1:z},j)=>put(j%2?'ore':'herbs',pos(i,x,z),name(j%2?'mine':'herb'),j%2?'Mining':'Foraging'))
 }
 const tale_=following(game.p)&&storyTask();if(tale_?.[2]&&knows(zoneAt(tale_[2].x,tale_[2].z)))out.push({k:'story',x:tale_[2].x,z:tale_[2].z,n:tale_[0],s:tale_[1],follow:true})
 return out
}
function guideTo(q){
 game.quiet.renew('task')
 if(q.follow)untrack(game.p)
 else if(q.k!=='goal')track(game.p,'pin',q)
 game.save();game.closePanel();game.uiTick();if(q.k!=='goal')game.notify('Following · '+q.n,2000)
}
// A marker picked on the map is done with once the hero stands there.
function arrive(){
 const q=pinned(game.p);if(!q||game.run||game.dist(game.p,followed()?.[2]||q)>4.6)return
 untrack(game.p);game.save();game.notify('You have arrived · '+q.n,2200)
}
function mapHTML(){
 const i=game.run?.i??here(),m=game.selectedMap
 let svg='<svg class="map" viewBox="0 0 760 412" xmlns="http://www.w3.org/2000/svg"><image href="map.webp?v=920c56dc03de" width="760" height="412" preserveAspectRatio="none"/>'
 for(let j=0;j<8;j++){
  const [x,z]=centres[j],sel=m===j,shift=!game.run&&i===j&&Math.abs(game.p.z-z)<43?(game.p.z>=z?-39:39):0
  svg+='<g transform="translate('+(x+380)+' '+(z+206+shift)+')" data-place="'+j+'" style="cursor:pointer"><rect x="-90" y="'+(-90-shift)+'" width="180" height="180" fill="transparent"/><path d="M-82 0l9 -28H73L82 0 73 28H-73Z" fill="'+(sel?'#163446':'#081321')+'" fill-opacity=".9" stroke="'+(sel?'#ffe59d':'#c59a58')+'" stroke-width="'+(sel?4:2)+'"/><g text-anchor="middle" font-weight="bold" fill="#fff6da" font-family="Inter"><text font-size="20" y="-3">'+land[j]+'</text><text fill="#ffda91" y="20" font-size="17">'+(game.p.completed.includes(j)?'✓ ':game.p.zones.includes(j)?'◇ ':'')+levels[j]+' – '+(levels[j+1]-1)+'</text></g></g>'
 }
 // Landmarks: gold once found, hollow once a lookout has pointed one out.
 for(let j=0;j<8;j++){const got=game.p.far?.includes(j);if(!got&&!game.p.scouted?.includes('scout'+j))continue;const q=wonderAt(j,centres[j]);svg+='<path pointer-events="none" transform="translate('+(q.x+380)+' '+(q.z+206)+')" d="M0-11L8 0 0 11-8 0Z" fill="'+(got?'#ffd36c':'#0e2446')+'" stroke="'+(got?'#5a3410':'#ffd36c')+'" stroke-width="3"/>'}
 if(!game.run)svg+='<g pointer-events="none"><circle cx="'+(380+game.p.x)+'" cy="'+(206+game.p.z)+'" r="10" fill="#0e2446"/><circle cx="'+(380+game.p.x)+'" cy="'+(206+game.p.z)+'" r="8" fill="#39dcff" stroke="white" stroke-width="3"/></g>'
 svg+='</svg>'
 return '<div class="split atlas"><div>'+svg+'</div><div class="flow"><span class="eyebrow">'+(m<4?'Avenor':'Ilyra')+' · '+levels[m]+' to '+(levels[m+1]-1)+'</span><h2>'+land[m]+'</h2><p>'+story[m]+'</p><p>'+ruins[m]+' · '+keepers[m]+'</p><div class="row">'+(game.run?'Leave the encounter to travel.':game.p.zones.includes(m)||game.p.level>=levels[m]?btn('travel',i===m?'Return to town':'Travel to '+land[m],'btn'):'Walk here to unlock travel, or reach level '+levels[m]+'.')+(!game.run&&(i===m||game.p.zones.includes(m))?btn('closer','Look closer'):'')+'</div><small>Tap any region to inspect it. The blue dot shows your location. Cross the strait on either bridge.</small></div></div>'
}
// An animal or bird the hero has watched for a moment, written down once.
function sighted(zone,bird){
 const id=sightID(zone,bird);if(game.p.trial||(game.p.sights??=[]).includes(id))return
 game.p.sights.push(id);const [name,about]=sights[zone][bird];sound('page');earn(.015*need(game.p.level),1);game.notify(name+' · '+about,4200);game.save()
}
function turnPage(){
 const i=game.p.trial?-1:closePage(game.p);if(i<0)return
 earn(.12*need(game.p.level),20+levels[i]*3);game.save()
 // A new skill or a new friend may be on the banner already.
 const h=game.p;setTimeout(()=>{if(game.p!==h||game.ui!=='play')return;game.sting('chapter');game.announce(land[i]+' · Field notes finished','You have noticed everything there is to notice here. Experience and gold earned.',4400)},5200)
}
return {questList,followQuest,metres,journal,huntArm,challenge,mapPins,guideTo,arrive,mapHTML,sighted,turnPage}
}

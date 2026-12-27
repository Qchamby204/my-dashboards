'use strict';
const verses=[
 'For Mira, if she ever asks. I was scared. The captain told me I could steer while she was scared too.',
 'The first float drifted inland. Vale ordered a second test before we had hauled the first one in.',
 'The glass was still warm when I stamped the last float. Bram wrapped it in his own coat.',
 'There’s a way of getting home in the dark. Lay your hand on the rail. Wait for a second heartbeat.',
 'I tried to warn the tower. All I got back was the same weather report. Clear skies all the way to Sunspire.',
 'For twelve years I’ve watched the ice close around Ada’s last words. This morning a crack opened across her name.',
 'On the night of the Squall something carried our boat on its back. There was a crescent moon on each of its horns.',
 'I received her warning at 17:52. I let the test run. Signed, Elias Vale.'
];
const sideJobs=[
 ['The second loaf','I put two loaves out for a hungry Chirrup. By morning only one was gone. Show me the one that waited for its friend.',10],
 ['Glass diver','There’s a tiny animal keeping an air bubble alive under the pier. I need to know who to thank.',20],
 ['Hot coals','My orchard never froze. I suspect a little wild boar has been sleeping under my trees.',22],
 ['The patient hunter','I thought a pair of eyes on a bamboo stem was a trick of the light. Can you bring back a sketch?',30],
 ['A live wire','Something small and copper-plated keeps winding up the clocks while we’re sleeping.',34],
 ['Northern lights','The telescope caught a tiny penguin sliding across a frozen star. Have you met it?',28],
 ['A light in the mist','A porcelain face keeps peeking through the fog. Help me light a path to the pier.',32],
 ['The last patrol','No one will believe a golden lion slept across my doorstep. A guide entry would do nicely.',48]
];
function choicePerk(n){return (n===1?'Moon nectar • Start with +1 Charge':'Prism crystal • Start with +1 defence')+' in major battles on this island.'}
function journal(){
 if(onSounding())return soundJournal();
 if(onVoltridgeRoute())return voltJournal();
 if(isPassage())return windJournal();
 if(railMode())return railJournal();
 const i=S.i,b=ch(),p=lead(),guide=firstWalk(),news=onMainland()&&townNews();
 const rumor=vaultMode?btn(ico('book')+' '+(has('verse')?verses[i]:'Look for a blue bottle. The vault holds a log page.'),has('verse')?'journalMemories()':"go('verse')",'small')
  :news&&!has('pierGift')?btn(ico('map')+news,"go('pierGuest')",'small')
  :roofLink()||ferryLink()||almanacLink();
 const local=onMainland()&&thingsMap.has('villager')?harbourTales.journalCard():'';
 const unread=postcards.unread();
 const friend=friendPrompt()||inviteLink()||'<button class="shoreFriend" onclick="companions()">'+img(p.id)+'<span><b>'+name(p)+'</b><small>'+instrumentAction(p.id)+'</small></span>'+ico('arrow')+'</button>';
 modal('Captain’s journal',`<div class="stack shorePage">
 <div class="journalArt" style="background-image:linear-gradient(0deg,#07172bf2,transparent),url(${backdrop(vaultMode?b.art:bgLocal())})"><div class="label gold">${locationData().n} · ${chapterTitles[i]}</div><h2>${taskName()}</h2></div>
 <p>${clue()}</p>${typeof twelfth!=='undefined'?twelfth.entry():''}${vaultMode?sealsUI():''}${familyLink()}
 <div class="grid">${btn(ico('pin')+(guide?(guiding?'Hide trail':'Show trail'):'Walk there'),guide?'guidePath()':'go(taskId())','small primary')}${btn(ico('map')+' Map','islandMap()','small')}</div>
 ${local||rumor?'<div class="shoreLabel">Local rumour</div>'+local+rumor:''}
 <div class="shoreLabel">A friend</div>${friend}
 ${onMainland()&&typeof trailCircuit!=='undefined'?trailCircuit.link():''}
 ${onMainland()&&typeof rangerExpeditions!=='undefined'?rangerExpeditions.entry():''}
 ${onMainland()&&typeof frontierLife!=='undefined'?frontierLife.entry():''}
 <div class="shoreLinks">${btn('Island notes','islandNotes()','small')}${btn('Memories'+(unread?' · '+unread:'') ,'journalMemories()','small')}${local&&rumor?'':btn('Stuck?','progressHelp()','small')}</div></div>`)
}
function journalMemories(){
 const i=S.i;
 const intro=S.flags.rangBell||has('meet',0)||S.crests;
 const lines=letters.slice(0,S.crests).map((l,j)=>'<div class="row"><b>'+areas[j].n+'</b><p>'+l+'</p>'+(has('verse',j)?'<small>'+verses[j]+'</small>':'')+reflectionLink(j,true)+'</div>').join('');
 modal('Story so far','<div class="stack"><p>'+(intro?'Eight tide gates closed on the migrating wildlings. The brass nameplate under the broken chain matched your scarf pin. Mira heard her mother’s last distress call.':'Mira asked you to help reunite a stranded flock.')+'</p>'+
 postcards.link('memories')+fireside.link()+btn(ico('arrow')+' Story cinema','storyCinema.library()','primary')+(intro?btn('Remember the broken chain','opening(true)','small sea'):'')+lines+
 (i>=S.crests&&has('verse')?'<p>'+verses[i]+'</p>':'')+
 (voltAftermath()?'<p>'+voltAftermath()+'</p>':'')+
 (S.flags.coda?'<p>The last crossing is open. '+passageReport()+'</p>':'')+'</div>',journal)
}
function islandNotes(){
 const i=S.i,b=ch(),lost=books.filter((_,j)=>has('verse',j)).length;
 modal(locationData().n,`<div class="stack">
 ${btn('Stuck?','progressHelp()','small')}
 ${postcards.link('notes')}
 ${fireside.trail()}
 ${pocketLight.link()}
 ${S.flags.coda?'<p>'+passageReport()+'</p>':''}
 <p><b>Families guided · ${guidedFamilies()}/8</b><br>${has('familySafe')?familyRoutes[i].home:has('deep')||S.crests>i?familyRoutes[i].start:'Light all the seals in '+b.vault+' to find the stranded family.'}</p>
 ${has('trace')?'<div class="row">'+b.answer[chapterState().choice===1?1:0]+'<small class="mt">'+choicePerk(chapterState().choice)+'</small></div>':''}
 ${onMainland()&&townNews()?btn(townNews(),"go('pierGuest')",'small sea'):''}
 ${i===5&&onMainland()&&thingsMap.has('voltWitness')?btn(has('voltWitness')?'Revisit Voltridge’s witness':'Meet Voltridge’s witness',"go('voltWitness')",'small sea'):''}
 ${i===4&&voltridgeChoice()!==null&&bridgeOpen()?btn(darkVoltridge()?'Lantern tunnels':'Mountain lift station',"go('bridge')",'small sea'):''}
 ${i>=5?surveyLink(i-5):''}${surveyLink(3)}${roofLink()}${ferryLink()}
 ${bellCoast()?portLink():keyCoast()?keyLink():cinderCoast()?cinderLink():atFern()?fernLink():''}${onMainland()?fieldLink()+almanacLink():''}${!vaultMode?watchLink():''}
 ${bridgeOpen()&&!vaultMode?btn(ico('wind')+' Windways • '+roadScore(i)+'/5',"go('windgate')",'sea small'):''}${!vaultMode?lanternLink()+ticketButton():''}
 ${courierButtons()}${legendButton()}
 ${onMainland()&&typeof trailCircuit!=='undefined'?trailCircuit.link():''}
 ${onMainland()&&typeof rangerExpeditions!=='undefined'?rangerExpeditions.entry():''}
 ${onMainland()&&typeof frontierLife!=='undefined'?frontierLife.entry():''}
 ${onMainland()&&typeof livingWorld!=='undefined'?btn('Living islands · '+livingWorld.count()+'/3','livingWorld.journal()','small sea'):''}
 ${onMainland()&&typeof enclaves!=='undefined'?btn('Hidden places · '+enclaves.total()+'/8','enclaves.journal()','small sea'):''}
 ${(onMainland()||isPassage())&&typeof roadPatrol!=='undefined'?btn('Route challengers • '+roadPatrol.count(i)+'/'+roadPatrol.COUNT,'roadPatrol.journal()','small sea'):''}
 <details class="posted"><summary>Off the main trail</summary><div class="stack">
 <p><b>${sideJobs[i][0]}</b> • ${S.harbourTales?.[i]?.gift!=null?'Return to '+thingsJob()+' to replay the film.':has('villager')?'Return to '+thingsJob()+' to choose a gift.':'Help '+thingsJob()+' in town or record '+names[sideJobs[i][2]]+' in your guide.'}</p>
 <p><b>Field study</b> • ${has('home')?'Complete':'Show the lodge researcher your guide entry for '+names[locationData().w[1]]+'.'}</p>
 <p><b>${charms[i][0]}</b> • ${has('trial')?'Won in the trail duel. Equip it from the menu.':'Win the optional duel on '+trailNames[i]+'.'}</p>
 <p><b>Camp stories • ${campCount()}/8</b><br>${has('fire')?'You shared “'+camps[i][1]+'” with '+castNames[camps[i][0]]+'.':'Rest at camp on the far bank to sit with '+castNames[camps[i][0]]+'.'}</p>
 <p><b>Log pages • ${lost}/8</b><br>${has('verse')?verses[i]:'Look for a glass bottle inside '+b.vault+'.'} ${has('bonus',0)?'You read the log with Orlo and Mira at Bellhaven.':lost===8?'All eight pages recovered. Visit Captain Orlo at Bellhaven’s beacon.':''}</p>
 </div></details></div>`,journal)
}
function thingsJob(){return ['Fenn, Kip’s apprentice','Marin','Perry','Pia','Zev','Orrin','Sonata','Flint'][S.i]}
function sealsUI(){
 return '<div class="actions">'+sealOrder().map(j=>'<span class="seal '+(has('seal'+j+'-')?'litSeal':'')+'">'+ico(has('seal'+j+'-')?'check':['sun','drop','leaf','moon'][j])+sealNames[j]+'</span>').join('')+'</div>'
}
function refreshQuest(k){if(k)flag(k);save();hud();redrawCompass();fieldCue('paper');toast('Journal updated • '+taskName())}
function charmUI(){
 modal('Travel charms','<div class="stack"><p>Wear one charm at a time. Win trail duels on each island to collect them.</p>'+charms.map(([label,text],i)=>`<button class="row left" ${S.charms.includes(i)?'onclick="equipCharm('+i+')"':'disabled'}><b>${S.charm===i?'✓ ':''}${label}</b><small>${text}</small><small>${S.charms.includes(i)?S.charm===i?'Equipped':'Equip':areas[i].n+' • '+trailNames[i]}</small></button>`).join('')+'</div>',menu)
}
function equipCharm(i){if(!S.charms.includes(i))return;S.charm=i;save();closeUI();toast(charms[i][0]+' equipped')}
function fieldScene(rows,action,ok,art=bgLocal(),leave=true,feature=null){
 reelStart((S.i+1)+'   /   '+chapterTitles[S.i],art,rows,action,{ok,feature,exit:leave?closeUI:null})
}
function hint(who,body){
 talk(typeof who==='string'?who:castNames[who],typeof who==='string'?5:who,body,'Journal',journal,closeUI)
}
function vaultGuide(){
 if(S.i===4&&voltridgeChoice()!==null&&!routeClear())return hint(16,'The Copper engine needs Ada’s evidence. The crossing leads to '+(darkVoltridge()?'Oda’s lantern tunnel.':'Ivo’s mountain lift.'));
 if(bridgeOpen()&&!routeClear())return msg('A call for help','A signal blocks the way to '+ch().vault+'. Meet the waiting crew on '+pathNames[S.i][0]+'.',startPassage,'Enter the Windways');
 if(!bridgeOpen())return hint(5,'The far bank is cut off until the crossing opens.');
 modal(ch().vault,`<div class="stack"><div class="journalArt" style="background-image:url(story/${ch().art}.webp)"></div><p>${ch().inside}</p><small>Visit these seals in order. The spring restores your party. You can leave and return without losing progress.</small>${sealsUI()}${btn('Enter','enterVault()','primary')}</div>`)
}
function touchSeal(n){
 const curr='seal'+n+'-';
 if(has(curr))return toast('The '+sealNames[n]+' seal is already lit.');
 const next=objective();
 if(next!=='seal'+n){
  const goal=next.startsWith('seal')?'Light the '+sealNames[+next.slice(4)]+' seal first.':clue();
  return modal('A locked seal','<div class="stack"><p>'+goal+'</p>'+sealsUI()+btn('View journal','journal()','primary')+'</div>')
 }
 if(tryDevice(n))return;
 flag(curr);save();hud();flash();
 let text=[
 'The tide slips through the ribs of the wreck. A second set of footprints leads deeper in.',
 'A glass float rolls towards the inland tide. A diver taps twice.',
 'Molten glass slips from the mould. A hoofprint appears in the ash.',
 'A new ring grows around the roots. You see a tower rising in the distance.',
 darkVoltridge()?'A green pulse answers from under the mountain. Above it the village stays dark.':'A row of windows across the valley lights up in sequence.',
 'A face in the ice turns towards you. Around it a crack forms the shape of a ship.',
 'Somewhere under your feet, a second heartbeat joins the first.',
 'A feather rises against the draught. The tower is losing its grip.'
 ][S.i];
 if(sealOrder().every(j=>has('seal'+j+'-'))){if(mechanisms[S.i])text=mechanisms[S.i][4];S.items.brew++;text+=' All seals lit! You found a moon nectar.';save()}
 const offer=familyAvailable()?'<p class="mt">'+familyRoutes[S.i].start+' Guide the family for +1 Charge against the guardian. You can also return later.</p>'+familyLink():'';
 msg(sealNames[n]+' seal',sealsUI()+'<p class="mt">'+text+'</p>'+offer+'<small class="mt">'+taskName()+'</small>',closeUI,offer?'Continue without guiding':'Continue')
}
function mentorDuel(){
 const b=ch(),a=locationData(),i=S.i,n=a.person===4?4:i===7?26:18;
 let ids=[...a.guard];if(n===4)ids[ids.length-1]=rivalId(S.starter,a.l);
 fieldScene([[n,has('guard')?'One more round? I found a way around that last move of yours.':trailChallenge()],[n,i===0?'Watch what my partner plans to do next. Guard just before a heavy hit. Try a switch if the match turns against you.':!has('trace')?keeperAdvice(i):(chapterState().choice===1?'You went your own way back there. I want to see if you fight the same way.':'I’ve heard about the choice you made back there. Let’s see what you do under pressure.')]],()=>{flag('freeTrail');startBattle('guard',ids,a.l,castNames[n])},'Battle • Lv. '+a.l)
}
function storyAction(id){
 const b=ch(),i=S.i,a=locationData(),c=chapterState(),done=i<S.crests;
 const pred=(k)=>has(k)||done;
 if(id.startsWith('seal')){touchSeal(+id.slice(-1));return true}
 switch(id){
 case 'friend':
 if(!i&&!done&&!has('meet')&&!S.flags.rangBell)return festivalBell();
 if(has('meet')||done){
 let lamp=false;
 const extra=!i&&onMainland()?{choices:[['See you',()=>{}],['Pocket lighthouse',()=>{lamp=true}]]}:{};
 fieldScene([[b.friend,done?['The gate is moving again. A Chirrup tried to ride it this morning.','The fish are back in the water. I still find scales in my kitchen.','Dad stays up every night to count the herd coming home.','The old stump put out a new branch.','The goats have eaten the copper tape. I have questions.','I think I’ll speak forwards for a while.','I can tell the real moon from its reflection now.','When we get home I’m going to make glasses. I’ve had enough of uniforms.'][i]:has('trace')?b.answer[c.choice===1?1:0]:b.first[1]],[b.friend,()=>S.flags.coda?'I heard it, '+player()+'. Both of them. For once, nobody in town had anything to say.':clue(),extra]],()=>lamp?pocketLight.open():closeUI(),'See you');break}
 if(stage()!=='meet'){hint(b.friend,clue());break}
 fieldScene([[b.friend,b.first[0],{pair:[b.friend,0]}],[b.friend,harbourTestimony()+(i===0?'<small class="mt">Nell has a favour to ask. See Island notes in your journal.</small>':''),{pair:[b.friend,0]}],...(voltAftermath()?[[b.friend,voltAftermath()]]:[])],()=>{if(i===0){S.items.tonic+=2}refreshQuest('meet')},i===0?'Take two nectars':'Follow the lead');break;
 case 'site':
 if(!i&&has('meet')&&!S.flags.firstWild&&!S.flags.taught){S.flags.firstWild=true;save();encounter(null,true);return true}
 if(!pred('trace')&&stage()!=='trace'){hint(b.friend,clue());break}
 if(has('trace')){fieldScene([[b.site,b.trace[0]],[4,b.answer[c.choice===1?1:0]]],closeUI,'Back');break}
 let pickChoice=0;
 fieldScene([[b.site,b.trace[0],{focus:['landmark/'+i+'.webp']}],[witnesses[i],b.trace[1],{pair:[witnesses[i],0],choices:b.choice.map((x,j)=>[x,()=>{pickChoice=j}])}],['A decision',()=>b.answer[pickChoice]+'<small class="mt">'+choicePerk(pickChoice)+'</small><small class="mt">'+townNews(pierStories[i][pickChoice])+'</small>']],
 ()=>{c.choice=pickChoice;if(pickChoice===0)S.items.prism++;else S.items.brew++;flag('freeTrail');flag('trace');showMap();refreshQuest()},'Keep the evidence',i===0?2:bgLocal());break;
 case 'guard':
 if(!pred('guard')&&stage()!=='guard')hint(4,clue());
 else mentorDuel();break;
 case 'bridge':
 if(i===4&&voltridgeChoice()!==null&&pred('guard')){
  if(!bridgeOpen())flag('span');
  openVoltridge();break
 }
 if(bridgeOpen()){talk('Bridge watch',b.bridge[0],'The way is clear. There’s a camp just beyond the bridge if your team needs a rest.','Walk to camp',()=>go('camp'),closeUI);break}
 if(stage()!=='span'){hint(b.bridge[0],clue());break}
 crossing();break;
 case 'vault':vaultGuide();break;
 case 'exit':leaveVault();break;
 case 'warden':
 if(!sealOrder().every(j=>has('seal'+j+'-'))){hint(b.warden,'There are still unlit seals in here. Your journal lists the order.');break}
 if(familyStop()){journal();break}
 if(has('warden')){hint(b.warden,'The guardian waits at the north end of the passage.');break}
 fieldScene([[b.warden,b.fight]],()=>startBattle('warden',b.foes,a.l+1,castNames[b.warden]),'Battle • Lv. '+(a.l+1),b.art);break;
 case 'heart':
 if(familyStop()){journal();break}
 if(has('deep')){msg('The route chart',letters[i],leaveVault,'Leave');break}
 if(!has('warden')){hint(b.warden,'The guardian will wake once you activate the seals and defeat me.');break}
 fieldScene([['The route chart',b.discovery[0]],[b.warden,b.discovery[1],{pair:[b.warden,0]}],[names[b.boss],'A golden shield surrounds the guardian. Guard against a heavy blow or use Surge to break the shield.',{debut:b.boss}]],()=>startBattle('deep',[b.boss],a.l+2,'Guardian '+names[b.boss]),'Face the guardian',b.art,true,'discovery');break;
 case 'camp':campRest();break;
 case 'spring':
 healAll();fieldCue('water');msg(id==='spring'?'Hidden spring':'Trail camp','<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your party recovered all HP and move uses.</p>');break;
 case 'gym':
 if(!done&&!has('deep')){hint(i+8,'Bring me the chart guarded in '+b.vault+'. Fit the pieces together to open the hall.');break}
 if(i===7&&!done&&S.choir<4){hint(18,'The hall’s locked from the inside. The four keys are at the lighthouse. Win them from the Crest League.');break}
 if(!has('tune')){puzzle('hall');break}
 const lv=i===7?(done?peerLevel():valeLevel):done?Math.max(a.l+4,Math.min(peerLevel()-1,S.crests*6+6+peerLevel()-60)):a.l+3;
 const team=done?keeperEncore(i,lv):a.team;
 fieldScene([...(!done&&i===7?mirrorScene():[]),[i+8,done?'A rematch! I’ve been training with '+names[team.at(-1)]+' up the line.':a.say],...(!done&&has('posted')?[[i+8,keeperLetters[i]]]:[]),[i+8,'<span class="duelTeam">'+team.map(id=>img(id)).join('')+'</span>'+keeperAdvice(i)+' '+arenaText(i)+' You’ll face '+team.length+' wildlings.',{debut:team.at(-1),keeper:i+8}]],()=>startBattle('gym',team,lv,'Keeper '+a.keeper),'Challenge • Lv. '+lv);
 break;
 case 'trial':{
 let actor=thingsMap.get('trial').obj,ids=[...a.extra,b.boss];let lv2=has('trial')?Math.min(levelCap()-1,Math.max(a.l+2,lead().lv)):a.l+1;
 fieldScene([[actor,has('trial')?'The trail is yours. Fancy a rematch?':'My '+charms[i][0]+' is yours if you win. '+charms[i][1]]],()=>startBattle('trial',ids,lv2,'Trail duel'),'Battle • Lv. '+lv2);break}
 case 'villager':harbourTales.visit();break;
 case 'studio':{
 const lines=[
 'I baked twelve buns the night the Lark sailed. Orlo came back for eleven. For twelve years I’ve left the last one in the window.',
 'The crew of the Lark rescued my grandmother. I still set a place for them at supper.',
 'Look at the glass from the side. See the tiny bubbles? That’s the last breath of the person who made it.',
 'Yesterday my shadow waved at somebody behind me. I turned around and saw a stag.',
 'Nell put the village’s warning bell on a timer. It went off every ten minutes for a week.',
 'Wren used to make us spell our names backwards. Easy enough for me. I’m Pip.',
 'A little shadow followed me in here. It’s been trying on my hat.',
 'There’s a place for a name under every shelf. The last one is empty. I think they were saving it for you.'
 ];fieldScene([[i===0?50:17,i===0&&watchStep()===8?'This morning I made thirteen. The twelfth was for the watch. The thirteenth was mine.':lines[i]],[i===0?50:17,'Look for a blue bottle in each vault. Bring the eight missing log pages to my friend at the Bellhaven beacon.']],closeUI,'Leave',3);break}
 case 'verse':
 if(!has('verse')){flag('verse');S.items.prism+=2;save()}
 fieldScene([['A letter in glass',verses[i]],[4,'That makes '+books.filter((_,j)=>has('verse',j)).length+' of eight. Let’s bring them to Orlo at the Bellhaven beacon when we have them all.']],closeUI,'Keep the letter',b.art);break;
 case 'light':
 if(i===0&&has('bonus')){fieldScene([[5,'Mira’s been reading me letters of her own now. You should see the little portraits she draws of your crew.']],closeUI,'Until next time',2);break}
 if(i===0&&books.every((_,j)=>has('verse',j))){
 fieldScene([[5,'I’ve been writing a letter to Ada every year. That’s a very fine habit if you want to put off talking to her daughter.'],[4,'You can start with the first one, Orlo. I’ve got all afternoon.'],['Eight log pages','The crew of the Lark gathers on the lighthouse steps. Every wildling in your party gains a rare colour variant.']],()=>{for(let m of S.team)m.glow=true;flag('bonus');save();hud()},'Read together',2);break}
 if(i===0){hint(5,'Find the eight log pages, one inside each island vault. Come back and we’ll read them on these steps.');break}
 return false;
 default:return false
 }
 return true
}
function choirScene(){
 let [n,j,ids,txt]=league[S.choir],ls=ids.slice(),lv=51+S.choir*2;if(S.choir===3)ls[ls.length-1]=rivalId(S.starter,lv);
 let echo=[has('bonus',0)?'I heard you read the letters on the steps. For the first time in years, nobody at our table changed the subject.':S.chapter[2]?.choice===0?'Lio knows the dates now. She says we owe it to everyone to put them on the public record.':'Thank you for bringing me the ledger. I read it to my daughter that night.',S.chapter[1]?.choice===0?'Kit got you the code to our private lift. He’s quite the little conspirator.':'The shoal you freed followed my boat home.',S.chapter[3]?.choice===0?'Kit heard his sister through the old badge. I’m glad you trusted him.':'The map you made for Yara led us to a second entrance.',S.chapter[5]?.choice===0?'That minute at the frozen spring meant more to me than any crest. I want you to know that before I try to beat you.':'You found the last piece of the log. You gave me my mother’s handwriting back.'][S.choir];
 fieldScene([...choirMemory(),[j,echo],[j,txt],...(S.choir===3&&!S.veteran&&S.flags.miraRehearsals>=2?[[4,'All that training paid off. You start at full Charge. Watch for a chance to use Surge.',{partner:originalMate()}]]:[]),['Crest League','<span class="duelTeam">'+ls.map(id=>img(id)).join('')+'</span>'+arenaText([2,1,6,7][S.choir])+(S.choir===3?(S.veteran?' Mira’s whole team also starts with +1 defence.':' Mira’s last partner also starts with +1 defence.'):'')]],()=>{if(S.crests===7){if(S.choir===0)S.flags.mirrorArgument=1;if(S.choir===3)S.flags.mirrorRepaired=1}startBattle('choir',ls,lv,n)},'Battle • Lv. '+lv,8)
}
function afterCrest(i){
 const b=books[i];healAll();
 if(i===7)return valeYields();
 fieldScene([...(i===1?recogniseVale():[]),[i+8,crestLines[i]],[i+8,b.finale[0]],[i+8,b.finale[1]],[[4,18,19,11,16,4,14][i],[
 S.flags.shoreRescue==='scarf'?'I washed your scarf. There’s still a little claw mark in it. I left that bit alone.':S.flags.shoreRescue==='plank'?'Remember that plank you laid down? Nell found tiny footprints on it. She’s putting it above the door.':'Look who’s waiting at the ferry. The littlest chick made it all the way here on its own.',
 'I’ll meet you at the kilns. You’d be surprised where a uniform can get you.',
 'Take this copy of Dad’s log. I want people to know when that test began.',
 'Take the path through the mills. The old roots may hear you, even there.',
 'I packed some oil for the ferry lamps. Mira asked for a minute by herself.',
 'I remembered her orders word for word. I’d forgotten she laughed like that.',
 'The lantern room has a false floor. Don’t follow the light. Listen.'
 ][i]],...threadMemory(i),...crossingMemory(i),...watchNews(i),...rideLesson(i),...taleNews(i),...(i<7?[[8+i,crowns[i].rumour+' Check the Seven Crowns in your Legends journal.']]:[]),...(i<7&&S.flags.mailbag?[[32,'Just punched a new star out of the timetable. '+stops[i+1].name+' is open. I’ll keep a seat for you.']]:[])],()=>mapUI(true),'Board ferry',bgLocal(),false,'memory')
}

'use strict';
const verses=[
 'For Mira, if she ever asks. I was scared. The captain told me I could steer while she was scared too.',
 'The first jar held the laugh of a deckhand. It took us all afternoon to catch him doing it again.',
 'I soldered the little brass whistle myself. The third note squeaks if you blow too hard.',
 'There’s a way of getting home in the dark. Lay your hand on the rail. Wait for a second heartbeat.',
 'I tried to warn the tower. Their only reply was the little tune they played before the morning news.',
 'For twelve years I’ve watched the ice close around Ada’s last words. This morning the ice sang them back.',
 'On the night of the Squall something carried our boat on its back. There was a crescent moon on each of its horns.',
 'I am returning the last voice in my keeping. My own. Signed, Elias Vale.'
];
const sideJobs=[
 ['The second loaf','I put two loaves out for a hungry Chirrup. By morning only one was gone. Show me the one that waited for its friend.',10],
 ['Glass diver','There’s a tiny animal keeping an air bubble alive under the pier. I need to know who to thank.',20],
 ['Hot coals','My orchard never froze. I suspect a little wild boar has been sleeping under my trees.',22],
 ['The patient hunter','I thought a pair of eyes on a bamboo stem was a trick of the light. Can you bring back a sketch?',30],
 ['A live wire','Something small and copper-plated keeps winding up the clocks while we’re sleeping.',34],
 ['Northern lights','The telescope caught a tiny penguin sliding across a frozen star. Have you met it?',28],
 ['A single sigh','There’s a little porcelain face following my music after midnight. I want to write a song for it.',32],
 ['The last patrol','No one will believe a golden lion slept across my doorstep. A guide entry would do nicely.',48]
];
function choicePerk(n){return (n===1?'Moon nectar • Start with one extra Harmony note':'Prism chime • Start with +1 defence')+' in major battles on this island.'}
function journal(){
 if(onSounding())return soundJournal();
 if(onVoltridgeRoute())return voltJournal();
 if(isPassage())return windJournal();
 if(railMode())return railJournal();
 const i=S.i,b=ch(),stageNow=taskName(),lost=books.filter((_,j)=>has('verse',j)).length;
 modal('Captain’s journal',`<div class="stack">
 <div class="journalArt" style="background-image:linear-gradient(0deg,#07172bed,transparent),url(${backdrop(vaultMode?b.art:bgLocal())})"><div class="label gold">Chapter ${i+1} • ${locationData().n}</div><h2>${chapterTitles[i]}</h2></div>
 <div class="line"><h3>${stageNow}</h3><small>${player()}</small></div>
 <p>${clue()}</p>
 ${vaultMode?sealsUI():''}
 ${voltAftermath()?'<p>'+voltAftermath()+'</p>':''}
 ${i===5&&onMainland()&&thingsMap.has('voltWitness')?btn(has('voltWitness')?'Revisit Voltridge’s witness':'Meet Voltridge’s witness',"go('voltWitness')",'small sea'):''}
 <div class="grid">${btn(guiding?'Hide trail':'Show trail','guidePath()','small')}${btn('Walk there','go(taskId())','small primary')}</div>
 ${btn('Stuck?','progressHelp()','small')}
 ${i===4&&voltridgeChoice()!==null&&bridgeOpen()?btn(darkVoltridge()?'Lantern tunnels':'Mountain lift station',"go('bridge')",'small sea'):''}
 ${friendPrompt()}
 <details class="posted"><summary>Side trips and travel</summary><div class="stack">
 ${i>=5?surveyLink(i-5):''}${surveyLink(3)}${inviteLink()}${roofLink()}${ferryLink()}
 ${bellCoast()?portLink():keyCoast()?keyLink():cinderCoast()?cinderLink():atFern()?fernLink():""}${onMainland()?fieldLink():''}${!vaultMode?watchLink():''}
 ${bridgeOpen()&&!vaultMode?btn(ico('wind')+' Windways • '+roadScore(i)+'/5',"go('windgate')",'sea small'):''}${linkCrests()}${!vaultMode?lanternLink()+ticketButton():''}</div></details>
 <details class="posted"><summary>This chapter so far</summary><div class="stack">${btn('Map','islandMap()','small')}
 <div class="questList">${[['meet','Speak to '+castNames[b.friend]],['trace','Investigate '+b.site],['guard','Win the trail match'],['span','Open the crossing'],[i===4&&voltridgeChoice()!==null&&!has('voltLegacy')?'voltEvidence':'rescue',i===4&&voltridgeChoice()!==null&&!has('voltLegacy')?'Recover Ada’s evidence':'Help on the Windways'],['deep','Calm the guardian in '+b.vault],['gym','Earn the '+locationData().crest+' Crest']].map(([k,t])=>'<div class="'+(has(k)||S.crests>i?'done':'')+'">'+ico(has(k)||S.crests>i?'check':'star')+t+'</div>').join('')}</div>
 ${has('trace')?'<div class="row">'+b.answer[chapterState().choice===1?1:0]+'<small class="mt">'+choicePerk(chapterState().choice)+'</small></div>':''}
 ${onMainland()?almanacLink():''}
 ${courierButtons()}</div></details>
 <details class="posted"><summary>Off the main trail</summary><div class="stack">
 ${legendButton()}
 <p><b>${sideJobs[i][0]}</b> • ${has('villager')?'Complete':has('job')?'Record '+names[sideJobs[i][2]]+' and return to '+thingsJob()+'.':'Speak to '+thingsJob()+' near the docks.'}</p>
 <p><b>Field study</b> • ${has('home')?'Complete':'Show the lodge researcher your guide entry for '+names[locationData().w[1]]+'.'}</p>
 <p><b>${charms[i][0]}</b> • ${has('trial')?'Won in the trail duel. Equip it from the menu.':'Win the optional duel on '+trailNames[i]+'.'}</p>
 <p><b>Camp stories • ${campCount()}/8</b><br>${has('fire')?'You shared “'+camps[i][1]+'” with '+castNames[camps[i][0]]+'.':'Rest at camp on the far bank to sit with '+castNames[camps[i][0]]+'.'}</p>
 <p><b>Lost verses • ${lost}/8</b><br>${has('verse')?verses[i]:'Look for a glass bottle inside '+b.vault+'.'} ${has('bonus',0)?'You sang with Orlo and Mira at Bellhaven.':lost===8?'All eight voices recovered. Visit Captain Orlo at Bellhaven’s beacon.':''}</p>
 </div></details><details class="posted"><summary>Story so far</summary><div class="stack"><p>After twelve years of silence, Mira heard her mother’s whistle. The wildlings went quiet the instant the festival bell swung.</p>
 ${letters.slice(0,S.crests).map((l,j)=>'<div><b>'+areas[j].n+'</b><p>'+l+'</p></div>').join('')}
 ${areas.map((_,j)=>reflectionLink(j,true)).join('')}${btn('Replay opening','opening(true)','small')}</div></details>${btn('Close','closeUI()','small')}</div>`,closeUI,true)
}
function thingsJob(){return ['Kip','Marin','Perry','Pia','Zev','Orrin','Rhea','Flint'][S.i]}
function sealsUI(){
 return '<div class="actions">'+sealOrder().map(j=>'<span class="seal '+(has('seal'+j+'-')?'litSeal':'')+'">'+ico(has('seal'+j+'-')?'check':['sun','drop','leaf','moon'][j])+sealNames[j]+'</span>').join('')+'</div>'
}
function refreshQuest(k){if(k)flag(k);save();hud();redrawCompass();song([523,659,784]);toast('Journal updated • '+taskName())}
function charmUI(){
 modal('Travel charms','<div class="stack"><p>Wear one charm at a time. Win trail duels on each island to collect them.</p>'+charms.map(([label,text],i)=>`<button class="row left" ${S.charms.includes(i)?'onclick="equipCharm('+i+')"':'disabled'}><b>${S.charm===i?'✓ ':''}${label}</b><small>${text}</small><small>${S.charms.includes(i)?S.charm===i?'Equipped':'Equip':areas[i].n+' • '+trailNames[i]}</small></button>`).join('')+'</div>',menu)
}
function equipCharm(i){if(!S.charms.includes(i))return;S.charm=i;save();closeUI();toast(charms[i][0]+' equipped')}
function fieldScene(rows,action,ok,art=bgLocal(),leave=true){
 reelStart((S.i+1)+'   /   '+chapterTitles[S.i],art,rows,action,{ok,exit:leave?closeUI:null})
}
function hint(who,body){
 talk(typeof who==='string'?who:castNames[who],typeof who==='string'?5:who,body,'Journal',journal,closeUI)
}
function crossing(){
 if(crossingSong())return;
 const [who,why,answers]=ch().bridge;
 modal('The crossing','<div class="stack"><div class="dialogue">'+person(who)+'<p>'+why+'</p></div>'+answers.map((text,j)=>btn(text,'tryBridge('+j+')','small')).join('')+'<button class="sub" onclick="bridgeHint()">Review evidence</button></div>')
}
function bridgeHint(){msg('Field notes','<p>'+ch().trace[0]+'</p><p>'+['Ada used a whistle with three notes.','The empty jars washed up on the beach.','The first test took place at sunset.','The high call had a low answer.','One gauge was a different colour.','Ice preserves words in reverse.','Listen to the spaces in the song.','The singer beneath the waves answered Ada.'][S.i]+'</p>',crossing,'Try again')}
function tryBridge(j){
 let v=ch().bridge;
 if(v[3]!==j){tone(130,.26);bridgeHint();return}
 openCrossing([[v[0],v[4]],...strangerRows()])
}
function vaultGuide(){
 if(S.i===4&&voltridgeChoice()!==null&&!routeClear())return hint(16,'The Copper engine needs Ada’s evidence. The crossing leads to '+(darkVoltridge()?'Oda’s lantern tunnel.':'Ivo’s mountain lift.'));
 if(bridgeOpen()&&!routeClear())return msg('A call for help','A signal blocks the way to '+ch().vault+'. Meet the waiting crew on '+pathNames[S.i][0]+'.',startPassage,'Enter the Windways');
 if(!bridgeOpen())return hint(5,'The far bank is cut off until the crossing opens.');
 modal(ch().vault,`<div class="stack"><div class="journalArt" style="background-image:url(story/${ch().art}.webp)"></div><p>${ch().inside}</p><small>Visit these seals in order. The spring restores your party. You can leave and return without losing progress.</small>${sealsUI()}${btn('Enter','enterVault()','primary')}</div>`)
}
function touchSeal(n){
 const curr='seal'+n+'-';
 if(has(curr))return toast(sealNames[n]+' is singing.');
 if(objective()!=='seal'+n)return modal('A silent seal','<div class="stack"><p>The first silent seal must wake before the next can answer.</p>'+sealsUI()+btn('View journal','journal()','primary')+'</div>');
 if(tryDevice(n))return;
 flag(curr);save();hud();song([notes[n],notes[n]*1.5,notes[n]*2]);flash();
 let text=[
 'The ribs of the wreck hum a little louder. A second set of footprints leads deeper in.',
 'A wet cork rolls down the line of bottles. One jar starts to rattle.',
 'Molten glass slips from the mould. Lio finishes another bar of her song.',
 'A new ring grows around the roots. You see a tower rising in the distance.',
 darkVoltridge()?'A green pulse answers from under the mountain. Above it the village stays dark.':'A row of windows across the valley lights up in sequence.',
 'A face in the ice turns towards you. Around it a crack forms the shape of a ship.',
 'Somewhere under your feet, a second heartbeat joins the first.',
 'A voice drifts out of a broken jar and heads for home.'
 ][S.i];
 if(sealOrder().every(j=>has('seal'+j+'-'))){if(mechanisms[S.i])text=mechanisms[S.i][4];S.items.brew++;text+=' All seals awake! You found a moon nectar.';save()}
 msg(sealNames[n]+' seal',sealsUI()+'<p class="mt">'+text+'</p><small class="mt">'+taskName()+'</small>')
}
function mentorDuel(){
 const b=ch(),a=locationData(),i=S.i,n=a.person===4?4:i===7?26:18;
 let ids=[...a.guard];if(n===4)ids[ids.length-1]=rivalId(S.starter,a.l);
 fieldScene([[n,has('guard')?'One more round? I’ve been experimenting with the rhythm of our last match.':b.duel],[n,i===0?'Watch what my partner plans to do next. Guard just before a heavy hit. Try a switch if the match turns against you.':(chapterState().choice===1?'You went your own way back there. I want to see if you fight the same way.':'I’ve heard about the choice you made back there. Let’s see what you do under pressure.')]],()=>startBattle('guard',ids,a.l,castNames[n]),'Battle • Lv. '+a.l)
}
function storyAction(id){
 const b=ch(),i=S.i,a=locationData(),c=chapterState(),done=i<S.crests;
 const pred=(k)=>has(k)||done;
 if(id.startsWith('seal')){touchSeal(+id.slice(-1));return true}
 switch(id){
 case 'friend':
 if(has('meet')||done){
 fieldScene([[b.friend,done?['The bells are back in tune. The little one still rings late, like you.','A child fetched a whole laugh out of the surf this morning.','Dad remembered the last verse. I let him sing it wrong.','The old stump put out a new branch.','The goats have eaten the copper tape. I have questions.','I think I’ll speak forwards for a while.','I’m learning the second part of the duet.','When we get home I’m going to make glasses. I’ve had enough of uniforms.'][i]:has('trace')?b.answer[c.choice===1?1:0]:b.first[1]],[b.friend,()=>S.caught.includes(50)?'I heard it, '+player()+'. Both of them. For once, nobody in town had anything to say.':clue()]],closeUI,'See you');break}
 fieldScene([[b.friend,b.first[0],{pair:[b.friend,0]}],[b.friend,b.first[1],{pair:[b.friend,0]}],...(voltAftermath()?[[b.friend,voltAftermath()]]:[])],()=>{if(i===0){S.items.tonic+=2}refreshQuest('meet')},i===0?'Take two nectars':'Follow the lead');break;
 case 'site':
 if(!i&&has('meet')&&!S.flags.firstWild&&!S.flags.taught){S.flags.firstWild=true;save();encounter(null,true);return true}
 if(!pred('meet')){hint(b.friend,'Someone in town knows what this is. Find '+castNames[b.friend]+' first.');break}
 if(has('trace')){fieldScene([[b.site,b.trace[0]],[4,b.answer[c.choice===1?1:0]]],closeUI,'Back');break}
 let pickChoice=0;
 fieldScene([[b.site,b.trace[0],{focus:['landmark/'+i+'.webp']}],[witnesses[i],b.trace[1],{pair:[witnesses[i],0],choices:b.choice.map((x,j)=>[x,()=>{pickChoice=j}])}],['A decision',()=>b.answer[pickChoice]+'<small class="mt">'+choicePerk(pickChoice)+'</small>',{notes:sealSong[i].slice(0,3)}]],
 ()=>{c.choice=pickChoice;if(pickChoice===0)S.items.prism++;else S.items.brew++;refreshQuest('trace');if(i===0)squallMemory(closeUI)},'Keep the evidence',i===0?2:bgLocal());break;
 case 'guard':
 if(!pred('trace')&&!has('guard'))hint(4,'Let’s see what we can learn at '+b.site+' before we battle.');
 else mentorDuel();break;
 case 'bridge':
 if(i===4&&voltridgeChoice()!==null&&pred('guard')){
  if(!bridgeOpen())flag('span');
  openVoltridge();break
 }
 if(bridgeOpen()){talk('Bridge watch',b.bridge[0],'The way is clear. There’s a camp just beyond the bridge if your team needs a rest.','Walk to camp',()=>go('camp'),closeUI);break}
 if(!pred('guard')||!pred('trace')){hint(b.bridge[0],'I need your evidence and a match on the trail before I can release the bridge.');break}
 crossing();break;
 case 'vault':vaultGuide();break;
 case 'exit':leaveVault();break;
 case 'warden':
 if(!sealOrder().every(j=>has('seal'+j+'-'))){hint(b.warden,'There are still silent seals in here. Your journal lists the order.');break}
 if(has('warden')){hint(b.warden,'The guardian waits at the north end of the passage.');break}
 fieldScene([[b.warden,b.fight]],()=>startBattle('warden',b.foes,a.l+1,castNames[b.warden]),'Battle • Lv. '+(a.l+1),b.art);break;
 case 'heart':
 if(has('deep')){msg('The memory',letters[i],leaveVault,'Leave');break}
 if(!has('warden')){hint(b.warden,'The guardian will wake once you activate the seals and defeat me.');break}
 fieldScene([['A lost memory',b.discovery[0]],...knownFace(),[b.warden,b.discovery[1],{pair:[b.warden,0]}],[names[b.boss],'A golden shield surrounds the guardian. Guard against a heavy blow or use Harmony to break the shield.',{debut:b.boss,notes:sealSong[i]}]],()=>startBattle('deep',[b.boss],a.l+2,'Guardian '+names[b.boss]),'Face the guardian',b.art);break;
 case 'camp':campRest();break;
 case 'spring':
 healAll();song([440,659,880]);msg(id==='spring'?'Hidden spring':'Trail camp','<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>Your party recovered all HP and move uses.</p>');break;
 case 'gym':
 if(!done&&!has('deep')){hint(i+8,'Bring me the memory guarded in '+b.vault+'. You’ll need it to hear my hall’s melody.');break}
 if(!has('tune')){puzzle('tune');break}
 const lv=done?Math.max(a.l+4,Math.min(59,S.crests*6+6)):a.l+3;
 const team=done?keeperEncore(i,lv):a.team;
 fieldScene([[i+8,done?'A rematch! I’ve been training with '+names[team.at(-1)]+' up the line.':a.say],...(!done&&has('posted')?[[i+8,keeperLetters[i]]]:[]),[i+8,'<span class="duelTeam">'+team.map(id=>img(id)).join('')+'</span>'+keeperAdvice(i)+' '+arenaText(i)+' You’ll face '+team.length+' wildlings.',{debut:team.at(-1),keeper:i+8,notes:sealSong[i]}]],()=>startBattle('gym',team,lv,'Keeper '+a.keeper),'Challenge • Lv. '+lv);
 break;
 case 'trial':{
 let actor=thingsMap.get('trial').obj,ids=[...a.extra,b.boss];let lv2=has('trial')?Math.min(59,Math.max(a.l+2,lead().lv)):a.l+1;
 fieldScene([[actor,has('trial')?'The trail is yours. Fancy a rematch?':'My '+charms[i][0]+' is yours if you win. '+charms[i][1]]],()=>startBattle('trial',ids,lv2,'Trail duel'),'Battle • Lv. '+lv2);break}
 case 'villager':{
 let [title,body,target]=sideJobs[i],face=thingsMap.get(id).obj;
 const hello=residentLine()+' ';
 if(has('villager')){talk(thingsJob(),face,hello+'I’ve put your sketch of '+names[target]+' on the wall by the door. Stop by any time.','See you');break}
 if(S.caught.includes(target)){
 flag('villager');S.coins+=160;S.items.seed+=2;save();talk(thingsJob(),face,hello+'That’s the one! Take 160 coins and two wake seeds for the road.','Thanks');break}
 flag('job');save();talk(title,face,hello+body+' Record '+names[target]+' in your guide and come back.','I’ll look');break}
 case 'studio':{
 const lines=[
 'I baked twelve buns the night the Lark sailed. Orlo came back for eleven. For twelve years I’ve left the last one in the window.',
 'The crew of the Lark rescued my grandmother. I still set a place for them at supper.',
 'A little humming is good for the glass. You can tell when it’s ready by the pitch.',
 'Yesterday my shadow waved at somebody behind me. I turned around and saw a stag.',
 'Nell put the village’s warning bell on a timer. It went off every ten minutes for a week.',
 'Wren used to make us all sing our names in reverse. Easy enough for me. I’m Pip.',
 'If you rest your head against the wall you can feel the missing notes.',
 'There’s a place for a name under every shelf. The last one is empty. I think they were saving it for you.'
 ];fieldScene([[i===0?50:17,i===0&&watchStep()===8?'This morning I made thirteen. The twelfth was for the watch. The thirteenth was mine.':lines[i]],[i===0?50:17,'Look for a blue bottle in each vault. Bring the eight missing verses to my friend at the Bellhaven beacon.']],closeUI,'Leave',3);break}
 case 'verse':
 if(!has('verse')){flag('verse');S.items.prism+=2;save()}
 fieldScene([['A letter in glass',verses[i]],[4,'That makes '+books.filter((_,j)=>has('verse',j)).length+' of eight. Let’s bring them to Orlo at the Bellhaven beacon when we have them all.']],closeUI,'Keep the letter',b.art);break;
 case 'light':
 if(i===0&&has('bonus')){fieldScene([[5,'Mira’s been reading me letters of her own now. You should see the little portraits she draws of your crew.']],closeUI,'Until next time',2);break}
 if(i===0&&books.every((_,j)=>has('verse',j))){
 fieldScene([[5,'I’ve been writing a letter to Ada every year. That’s a very fine habit if you want to put off talking to her daughter.'],[4,'You can start with the first one, Orlo. I’ve got all afternoon.'],['Eight lost verses','The family of the Lark gathers on the lighthouse steps. Every wildling in your party gains a rare colour variant.']],()=>{for(let m of S.team)m.glow=true;flag('bonus');save();hud()},'Sing together',2);break}
 if(i===0){hint(5,'Find the eight lost verses, one inside each island vault. Come back and we’ll read them on these steps.');break}
 if(i===7&&S.crests===8&&S.choir<4){choirScene();break}
 if(valeWaiting()){valeStand();break}
 return false;
 default:return false
 }
 return true
}
function choirScene(){
 let [n,j,ids,txt]=league[S.choir],ls=ids.slice(),lv=51+S.choir*2;if(S.choir===3)ls[ls.length-1]=rivalId(S.starter,lv);
 let echo=[has('bonus',0)?'I heard you read the letters on the steps. For the first time in years, nobody at our table changed the subject.':S.chapter[2]?.choice===0?'Lio knows the dates now. She says we owe it to everyone to put them on the public record.':'Thank you for bringing me the ledger. I read it to my daughter that night.',S.chapter[1]?.choice===0?'Kit got you the code to our private lift. He’s quite the little conspirator.':'The jars you set free reached the houses on my shore.',S.chapter[3]?.choice===0?'Kit heard his sister through the old badge. I’m glad you trusted him.':'The map you made for Yara led us to a second entrance.',S.chapter[5]?.choice===0?'That minute at the frozen spring meant more to me than any crest. I want you to know that before I try to beat you.':'You found the last piece of the log. You gave me my mother’s handwriting back.'][S.choir];
 fieldScene([[j,echo],[j,txt],...(S.choir===3&&!S.veteran&&S.flags.miraRehearsals>=2?[[4,'Listen. The whole pier knows your whistle now. You start with four notes. I’d save them for a big hit.',{partner:originalMate()}]]:[]),['High Choir','<span class="duelTeam">'+ls.map(id=>img(id)).join('')+'</span>'+arenaText([2,1,6,7][S.choir])+(S.choir===3?(S.veteran?' Mira’s whole team also starts with +1 defence.':' Mira’s last partner also starts with +1 defence.'):'')]],()=>startBattle('choir',ls,lv,n),'Battle • Lv. '+lv,8)
}
function afterCrest(i){
 const b=books[i];healAll();
 fieldScene([[i+8,crestLines[i]],[i+8,b.finale[0]],[i+8,b.finale[1]],[[4,18,19,11,16,4,14,18][i],[
 S.call?'You heard a second note before anybody else. I think that’s why the compass keeps pointing at you.':'I tried to whistle it the way you did. The last note still comes out like a kettle.',
 'I’ll meet you at the kilns. You’d be surprised where a uniform can get you.',
 'You can have the last verse of my song. I’ve got it in here now.',
 'Take the path through the mills. The old roots may hear you, even there.',
 'I packed some oil for the ferry lamps. Mira asked for a minute by herself.',
 'I always thought she’d be singing. I forgot how much I missed her laugh.',
 'The lantern room has a false floor. Don’t follow the light. Listen.',
 'Mira left a challenge at the top of the tower. She signed it “daughter of Ada”.'
 ][i]],...threadMemory(i),...jarMemory(i),...crossingMemory(i),...watchNews(i),...rideLesson(i),...taleNews(i),...(i<7?[[8+i,crowns[i].rumour+' Check the Seven Crowns in your Legends journal.']]:[]),...(i<7&&S.flags.mailbag?[[32,'Just punched a new star out of the timetable. '+stops[i+1].name+' is open. I’ll keep a seat for you.']]:[])],()=>{if(i<7)mapUI(true);else journal()},i===7?'Read the journal':'Board ferry',i===7?8:bgLocal(),false)
}
function finale(){
 let voice=0;
 reelStart('The last verse',8,[
 [15,'I kept one thing when I emptied the boat. A whistle with a crooked last note. I think it belongs to you, Mira.',{pair:[4,15],reaction:1,mood:1}],
 [4,()=>player()+', I’ve been so busy trying to hear her again, I never thought about what I’d say back. Will you start?',{pair:[4,15],reaction:1,mood:2,choices:[['Give Mira the first note',()=>{voice=1}],['Sing the low part',()=>{voice=0}]]}],
 ...finalCall(),
 [0,()=>{whistle();return 'You whistle a call that only your first partner knows. '+firstMate()+'’s little answer comes back from the glass. Every chime on your belt is ringing.'},{partner:originalMate()}],
 ['Two voices',()=>voice?'Mira whistles into the open lantern. Far below, Umbrelune answers. Orison pours gold into the gap between them.':'You hum until the floor shakes. Orison finds your note. Mira takes the high part and Umbrelune joins her from the sea.',{focus:[wildlingSrc(49),wildlingSrc(50)],wideShot:true,notes:[220,330,440,494,659,784,988]}],
 ['The Singing Sea','The glass comes apart like a dandelion. Across eight islands, voices fall like seeds. In Bellhaven a baker hears his daughter laugh for the first time in three mornings.',{bg:2}],
 [5,'I wrote “all safe” while your mother was still out there. I took her call out of the log because I’d told the fleet to turn back.',{bg:2,pair:[4,5],reaction:2,mood:1}],
 ...(S.jar===0||S.jar===1?[[5,()=>'And there was a child on the steps who wouldn’t stop counting. I put my hand on your shoulder and told you to hush. I’ve wanted to say this for twelve years, '+player()+'. You counted right.',{bg:2,mood:1}]]:[]),
 [4,'Then write it again. Properly, this time. Leave a page at the back for the names we don’t have yet.',{bg:2,pair:[4,5],reaction:1,mood:3}],
 [4,()=>S.chapter[0]?.choice===0?'Look. That rubbing you gave me fits the nameplate exactly. I think I know what to call our boat.':'Nell recast the old bell. She left the scratch marks in. Mum always said good things ought to show where they’d been.',{bg:2}],
 ...(S.flags.harbourSafe?[[4,'Seven boats at the pier. Every one of them flying a scrap of our ribbon. Nell has hung a spoon from her mast.',{bg:2,partner:roofFamily()?.id||10}]]:[]),
 ...homeward(),...valeAfter(),...watchCoda(),
 ...(S.flags.flotilla?[[4,'We put the little boats out again last night. Eight lights, all the way home. I left one place at the front for yours.',{bg:2}]]:[]),
 ...(S.flags.lastRun?[[38,'We’ll get the families to the launch. Dad’s driving. He insists on slowing down for custard, even on the express.',{bg:stopArt(0)}]]:stamps()>=1?[[32,'I saved you the ninth envelope. When you get back, let’s finish the run together.',{bg:stopArt(0)}]]:[]),
 ['One year later',()=>player()+' and Mira set sail aboard the Lark. Behind them the town rings eight bells. The ninth comes from below the waves.',{bg:2,focus:['dawn/ship.webp'],notes:motif().map(n=>pipes[n])}]
 ],()=>{S.flags.coda=1;travel(0);clearToast();save();msg('High Choir Champion','<h3>'+player()+'</h3><p class="mt">Eight crests • '+S.caught.length+' wildlings • '+S.won+' victories</p><p>The festival is yours. Who will you visit first?</p>'+encoreChoices(),closeUI,'Keep exploring')},{ok:'Set sail'})
}


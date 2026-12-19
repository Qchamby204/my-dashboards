'use strict';
const coastPoints=[[16,76],[49,83],[83,73],[58,49],[20,45],[18,15],[50,18],[83,13]];
const crestArt=i=>'crests/'+(i+1)+'.webp';
const islandArt=i=>'sea/'+(i+1)+'.webp';
const sealSong=[[392,494,587,784],[330,440,523,659],[294,370,440,588],[349,440,523,698],[494,622,740,988],[370,440,554,740],[294,349,440,698],[392,523,659,784,988,1047]];
function mapUI(ferry=false){
 if(onSounding()||onVoltridgeRoute())return islandMap();
 if(!ferry||vaultMode)return islandMap();
 seaChart(S.crests===S.i+1&&S.crests<8?S.crests:S.i)
}
function seaChart(i){
 if(vaultMode)return islandMap();
 const pts=coastPoints;
 const rows=areas.map((a,j)=>{
 const [x,y]=pts[j];
 let mark=j===S.i&&!railMode()?'here':j>S.crests?'locked':'';
 return `<button style="left:${x}%;top:${y}%;--wave:${-j*.41}s" class="islandPin ${mark}" id="place${j}" aria-pressed="${i===j}" onclick="selectHarbour(${j})"><img class="seaArt" src="${islandArt(j)}" alt=""><span>${a.n}</span>${j<S.crests?'<img class="pinCrest" alt="" src="'+crestArt(j)+'">':j>S.crests?ico('padlock'):''}</button>`
 }).join('');
 const path=pts.slice(1).map(([x,y],j)=>'<line x1="'+pts[j][0]+'" y1="'+pts[j][1]+'" x2="'+x+'" y2="'+y+'" stroke="'+(j<S.crests?'#fff8be':'#c9eeef76')+'"/>').join('');
 let stars=Array.from({length:34},(_,n)=>'<i style="left:'+rd(n,9)*97+'%;top:'+rd(6,n)*97+'%;animation-delay:'+(-n*.3)+'s"></i>').join('');
 modal('The Wildfront Isles',`<div class="chartPanel"><div class="oceanChart">
 ${stars}<svg viewBox="0 0 100 100" preserveAspectRatio="none" stroke-linecap="round" stroke-width=".9" stroke-dasharray="1.4 2">${path}</svg>${rows}${onMainland()&&canSurvey(3)?'<button class="stillPin" aria-label="Island IX · Stillwater" onclick="surveyBrief(3)"><img src="stillwater.svg" alt=""><span>Stillwater</span></button>':''}</div>
 <div class="portSheet"><div id="harbourCard"></div>${surveyLink(3)}<div class="grid">${btn(ico('crest')+' Crests '+S.crests+'/8','passport()','small')}${btn(ico('train')+' Starline','starMap()','small')}</div></div></div>`,closeUI,true);
 selectHarbour(i,false)
}
art.padlock='M5 10h14v11H5z M8 10V7a4 4 0 018 0v3 M12 14v3';
function selectHarbour(i,sfx=true){
 let a=areas[i],here=S.i===i&&!railMode(),locked=i>S.crests;
 for(let n=0;n<8;n++)$('place'+n).setAttribute?.('aria-pressed',String(n===i));
 if(sfx)tone(locked?165:sealSong[i][0],.18,.032);
 let desc=locked?'Earn the '+areas[i-1].crest+' Crest on '+areas[i-1].n+'.':i<S.crests?'Crest won • '+a.keeper+' accepts rematches':a.keeper+'’s Hall • Lv. '+(i===7?valeLevel:a.l+3);
 let action=locked?btn(ico('padlock')+' Locked','','small',true):here?btn('Local map','islandMap()','small sea'):btn('Set sail','sailTo('+i+')','small primary');
 $('harbourCard').innerHTML=`<div class="harbourInfo" style="--port-art:url(bg/${i+1}.webp)"><img src="${portrait(8+i)}" alt=""><div class="grow"><h3>${a.n}${here?' • Here':''}</h3><small>${desc}</small></div>${action}</div>`;
}
function sailTo(i){
 if(i>S.crests||vaultMode)return;
 let from=S.i;
 travel(i);
 clearTimeout(tipTimer);$('toast').className='';
 if(!motionLow){if(!islandLanding.start(i,from))voyageBanner(i,from)}
 else toast('Welcome to '+areas[i].n)
}
function voyageBanner(i,from){
 const banner=document.createElement('div');banner.className='voyage voyageArt';banner.style.setProperty('--port-art','url(bg/'+(i+1)+'.webp)');
 banner.innerHTML='<img src="'+islandArt(i)+'" alt=""><div><small>From '+areas[from].n+'</small><h2>'+areas[i].n+'</h2><span>'+chapterTitles[i]+'</span></div>';
 screenEl.append(banner);setTimeout(()=>banner.remove(),2300)
}
const crestLines=[
 'We cast this one with a chip from the old bell. Put it to your ear on a windy day.',
 'If a shell remembers the ocean, what do you suppose the ocean remembers?',
 'Lio made the little flame. She’d like it back when you’re finished being a hero.',
 'A new leaf for a new memory. The roots have room for both versions of the story.',
 'It’s perfectly safe. You can take the gloves off now. Probably.',
 'Hold it to the light. There, just for a moment, you can see her flag.',
 'A sliver of night. Leave a little silence around it, so the other voice can get through.',
 'I kept the light behind glass for twelve years. Take it out into the morning.'
];
function crestMoment(i){
 const a=areas[i];return `<div class="newCrest" style="--scene:url(${'bg/'+(i+1)+'.webp'})"><i></i><img src="${crestArt(i)}" alt="${a.crest} Crest"><b>${i+1} of 8</b></div>`
}
function passport(i=Math.max(0,Math.min(S.i,S.crests-1))){
 const flags=areas.map((a,j)=>`<button id="award${j}" class="crestSlot ${S.crests>j?'earned':''}" onclick="viewCrest(${j})"><img src="${crestArt(j)}" alt=""><span>${a.crest}</span></button>`).join('');
 modal('Crest case',`<div class="stack"><div class="line"><h3>${player()}</h3><small>${S.crests} / 8 crests</small></div><div class="crestBox">${flags}</div><div id="awardDetails"></div><div class="grid">${vaultMode?btn('Local map','islandMap()','small'):btn(ico('map')+' Sea chart','mapUI(true)','small sea')}${btn('Journal','journal()','small')}</div></div>`);
 viewCrest(i,false)
}
function viewCrest(i,sfx=true){
 const a=areas[i],earned=i<S.crests;
 for(let j=0;j<8;j++)$('award'+j).setAttribute?.('aria-pressed',String(j===i));
 if(sfx){if(earned)song(sealSong[i],.034);else tone(220,.18,.03)}
 const list=[['Family guided',has('familySafe',i)],['Log page',has('verse',i)],['Camp',has('fire',i)],['Letter',has('posted',i)],['Local favour',has('villager',i)],['Field study',has('home',i)],['Trail duel',has('trial',i)],['Lantern Run',has('lantern',i)]];
 $('awardDetails').innerHTML=`<div class="awardHeader"><img alt="" src="${portrait(i+8)}"><div><h3>${a.keeper} • ${a.n}</h3><p>${earned?'“'+crestLines[i]+'”':i===7&&S.crests===7?'Win the four keys from the Crest League, then face Vale.':i===S.crests?'Bring the route chart from '+books[i].vault+' to the hall.':'Win the '+areas[i-1].crest+' Crest to open the ferry.'}</p></div></div>
 <div class="awardChecks">${list.map(([label,yes])=>'<span class="'+(yes?'yes':'')+'">'+ico(yes?'check':'star')+label+'</span>').join('')}</div>${reflectionLink(i)}`
}
function linkCrests(){return '<button class="keycase" onclick="passport()"><span>'+ico('crest')+' Crest case</span><div>'+areas.map((a,j)=>'<img class="'+(j<S.crests?'':'unwon')+'" src="'+crestArt(j)+'" alt="">').join('')+'</div></button>'}
function fastPlaces(){
 if(onSounding())return '';
 const keys=onVoltridgeRoute()?[voltridgeChoice()===1&&S.y<11?'voltUpperLift':'voltExit']:isPassage()?['heal','shop']:(vaultMode?['spring','exit']:railMode()?['heal','shop']:['heal','shop',...(cinderCoast()?[S.x>=68?'copperLift':'dockLift']:[]),...(bridgeOpen()?['camp']:[])]);
 return '<div class="fastPlaces">'+keys.map(key=>'<button onclick="go(\''+key+'\')">'+ico(({dockLift:'train',copperLift:'train',voltExit:'run',voltUpperLift:'run',heal:'heart',spring:'heart',shop:'bag',station:'train',exit:'run',camp:'moon'})[key])+' '+thingsMap.get(key)?.label+'</button>').join('')+'</div>'
}
function recents(){
 const d=S,now=Date.now();
 if(!d.lastPlayed||now-d.lastPlayed<3600000||stage()==='meet'&&d.crests===0&&d.area==='coast')return;
 if(onSounding())return soundJournal();
 if(onVoltridgeRoute())return voltJournal();
 if(d.area!=='coast'){
  const target=vaultMode?'spring':'heal',bg=isPassage()?routeArt(S.i):railMode()?stopArt(S.i):backdrop(ch().art);
  return modal('Last time…','<div class="stack"><div class="journalArt" style="background-image:linear-gradient(0deg,#061b35e8,transparent),url('+bg+')"><h2>'+zoneName()+'</h2></div><h3>'+taskName()+'</h3><p>'+clue()+'</p>'+btn('Walk there','go(taskId(),true)','primary')+btn('Find a rest stop',"go('"+target+"')",'small')+'</div>')
 }
 const n=d.i,book=ch();
 const summary=n===7&&d.flags.coda?'Orison is free. The flocks and shoals can cross again.':n===7&&d.choir===4&&d.crests===7?'Mira gave you the last key to the mirror. Vale is waiting in his hall.':stage()==='clear'?'You won the '+areas[n].crest+' Crest from '+areas[n].keeper+'. '+book.finale[0]:
  has('deep')?letters[n]:has('span')?book.bridge[4]:has('trace')?book.answer[chapterState().choice===1?1:0]:
  has('meet')?book.first[0]:n?letters[n-1]:'Mira heard her mother’s distress call when the chain snapped.';
 const hint=objective()==='port'?(S.crests===8?'Every ferry is running. Explore the islands or return to Sunspire.':'Your ferry pass now reaches '+areas[S.crests].n+'.'):clue();
 modal('Last time…','<div class="stack"><div class="journalArt" style="background-image:linear-gradient(0deg,#0c2347e3,transparent),url('+bgLocal()+')"><div class="label gold">'+locationData().n+'</div><h2>'+chapterTitles[n]+'</h2></div><p>'+summary+'</p><h3>'+taskName()+'</h3><p>'+hint+'</p>'+btn('Continue exploring','closeUI()','primary')+btn('Walk there','go(taskId(),true)','small')+btn('Find a rest stop',"go('"+(S.y<23&&bridgeOpen()?'camp':'heal')+"')",'small')+'</div>')
}


let boxSort='recent',boxName='',boxType=0;
function reserveUI(restore=false){
 if(!restore){boxName='';boxType=0}
 const group=types.map((t,i)=>'<option value="'+i+'" '+(i===boxType?'selected':'')+'>'+(i?t:'All types')+'</option>').join('');
 const sort=[['recent','Newest first'],['level','Level'],['name','Name'],['number','Guide no.']].map(([key,title])=>'<option value="'+key+'" '+(boxSort===key?'selected':'')+'>'+title+'</option>').join('');
 modal('Reserve • '+S.reserve.length,'<div class="stack"><div class="indexTools"><input aria-label="Search reserve" value="'+safeText(boxName)+'" type="search" oninput="boxName=this.value;drawReserve()" placeholder="Find a wildling"><select aria-label="Reserve type" onchange="boxType=+this.value;drawReserve()">'+group+'</select><select aria-label="Sort reserve" onchange="boxSort=this.value;drawReserve()">'+sort+'</select></div><small>'+(S.team.length===6?'Party full. Select a wildling, then choose who takes its place.':'Choose a wildling to bring into your party.')+'</small>'+(S.crests>=5&&S.reserve.length?'<small>Visit a camp on any island where you’ve earned the crest to train reserve partners.</small>':'')+trainingLink()+'<div id="inReserve" class="teamRows"></div>'+btn('Back to party','teamUI()','small')+'</div>',teamUI,true);
 drawReserve()
}
function reserveMatches(){
 const q=boxName.trim().toLowerCase();
 let ids=S.reserve.map((m,i)=>i).filter(i=>{let m=S.reserve[i];return (!boxType||affinity[m.id]===boxType)&&(!q||(names[m.id]+' '+(m.nick||'')).toLowerCase().includes(q)||bookId(m.id).includes(q))});
 ids.sort((a,b)=>{
 let x=S.reserve[a],y=S.reserve[b];
 return (boxSort==='number'?x.id-y.id:boxSort==='name'?names[x.id].localeCompare(names[y.id]):boxSort==='level'?y.lv-x.lv:b-a)||b-a
 });
 return ids
}
function drawReserve(){
 $('inReserve').innerHTML=reserveMatches().map(i=>teamRow(S.reserve[i],i,'withdraw('+i+')')).join('')||'<p>No matches.</p>'+btn('Reset filters','reserveUI()','small')
}


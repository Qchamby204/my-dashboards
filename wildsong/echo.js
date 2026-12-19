'use strict';
// Preserve the original team and moves as they were at the moment of each win.
// Only the separate, synchronised match copies may take damage in the Echo Cup.
const photo=crew=>crew.map(m=>({id:m.id,lv:m.lv,nick:nickText(m.nick),glow:m.glow,skills:m.skills.slice()}));
function rememberTeam(i){
 S.fleet??=[];
 if(!S.fleet[i]?.length||i===8&&S.latePhoto){
  S.fleet[i]=photo(S.team);if(i===8)delete S.latePhoto
 }
}
const echoCount=()=>Array.from({length:9},(_,i)=>has('echo',i)).filter(Boolean).length;
function albumLink(){
 return '<button class="albumLink" onclick="album()">'+ico('book')+'<span>Victory album</span><small>'+(S.flags.coda?'Echo Cup '+echoCount()+'/9':S.crests+'/8 halls')+'</small>'+ico('arrow')+'</button>'
}
function echoTeam(i){
 if(S.fleet?.[i]?.length)return S.fleet[i];
 const ids=i===8?league[3][2]:areas[i].team;
 return photo(ids.map(id=>make(id,50)))
}
function album(i=S.flags.coda?8:Math.max(0,S.crests-1)){
 const won=i===8?S.choir===4||!!S.fleet?.[8]:i<S.crests,mine=!!S.fleet?.[i]?.length;
 const a=areas[Math.min(i,7)],team=won?echoTeam(i):[];
 const label=i===8?'Crest League':a.crest+' Crest';
 let cards=team.map(m=>'<div>'+img(m.id,m.glow?'prismatic':'')+'<b>'+name(m)+'</b><small>Lv. '+m.lv+'</small></div>').join('');
 const tabs=Array.from({length:9},(_,n)=>'<button aria-label="'+(n===8?'Crest League':areas[n].crest+' Crest')+'" aria-pressed="'+(n===i)+'" onclick="album('+n+')" '+(n>=S.crests&&(n!==8||!S.fleet?.[8])?'disabled':'')+'>'+(n===8?ico('star'):'<img alt="" src="'+crestArt(n)+'">')+(has('echo',n)?'<i>'+ico('check')+'</i>':'')+'</button>').join('');
 modal('Victory album','<div class="stack"><div class="line"><h3>'+label+'</h3><small>'+(S.flags.coda?'Echo Cup • '+echoCount()+'/9':a.n)+'</small></div><div class="albumFrame" style="--frame:url(bg/'+(Math.min(i,7)+1)+'.webp)">'+(won?'<div class="photoTitle">'+(mine?i===8&&S.latePhoto?'Reunion portrait':player()+' • '+a.n:a.keeper+'’s team')+'</div><div class="photoCast">'+cards+'</div>':person(8)+'<p>Win your first crest to record your team here.</p>')+'</div><div class="albumTabs">'+tabs+'</div>'+(S.flags.coda?'<small>'+(mine?albumChange(team)+' Battle your recorded team in the Echo Cup. The first three return with the moves they knew then.':'This win predates your album. Face the keeper’s team instead, or win a rematch to add your own team.')+'</small>'+btn(has('echo',i)?'Rematch • '+Number(S.flags['echoBest'+i])+' turns':'Enter the Echo Cup','draftEcho('+i+')','primary'):'<p>Every first hall victory saves a portrait of your crew and their moves. After the Last Crossing, you can challenge them.</p>')+(echoCount()===9?'<div class="bondUp">Echo Cup champion • 9 of 9</div>':'')+'</div>',closeUI)
}
let echoPick=[],echoPage=0;
function draftEcho(i){
 echoPick=[];echoPage=i;drawDraft()
}
function drawDraft(){
 const i=echoPage,n=Math.min(3,S.team.length,echoTeam(i).length),rivals=echoTeam(i).slice(0,n);
 const picks=S.team.map((m,j)=>'<button onclick="togglePick('+j+')" aria-pressed="'+echoPick.includes(j)+'">'+img(m.id)+'<div><b>'+name(m)+'</b><small>'+types[affinity[m.id]]+'</small></div><span>'+(echoPick.includes(j)?echoPick.indexOf(j)+1:'+')+'</span></button>').join('');
 modal('Echo Cup','<div class="stack"><div class="echoVs">'+rivals.map(m=>'<div>'+img(m.id)+'<small>'+types[affinity[m.id]]+'</small></div>').join('')+'</div><small>All wildlings enter at Lv. 50 with full HP and fresh moves. No bag or XP. Your real party stays as it is.</small><p>'+arenaText(Math.min(i,7))+'</p><div class="line"><h3>Choose in order</h3><b id="pickCount">'+echoPick.length+' / '+n+'</b></div><div id="draft" class="draft">'+picks+'</div><button id="playEcho" class="btn primary" onclick="beginEcho()" '+(echoPick.length===n?'':'disabled')+'>Battle</button></div>',()=>album(i))
}
function togglePick(i){
 let n=Math.min(3,S.team.length,echoTeam(echoPage).length);
 if(echoPick.includes(i))echoPick=echoPick.filter(k=>k!==i);
 else if(echoPick.length<n)echoPick.push(i);
 else return toast('Deselect one partner to change your picks.');
 const buttons=$('draft').querySelectorAll?.('button')||[];
 buttons.forEach((el,j)=>{el.setAttribute('aria-pressed',String(echoPick.includes(j)));el.querySelector('span').textContent=echoPick.includes(j)?echoPick.indexOf(j)+1:'+'});
 $('pickCount').textContent=echoPick.length+' / '+n;
 $('playEcho').disabled=echoPick.length!==n
}
function beginEcho(){
 const i=echoPage,team=echoTeam(i),n=Math.min(3,S.team.length,team.length);
 if(mode!=='map'||!S.flags.coda||B||!n||echoPick.length!==n||new Set(echoPick).size!==n||echoPick.some(j=>!S.team[j]))return;
 const copy=m=>({...m,lv:50,xp:0,used:{},skills:m.skills.slice(),hp:stats(m.id,50).hp});
 const squad=echoPick.map(j=>copy(S.team[j])),foes=team.slice(0,n).map(copy);
 const id=Math.min(7,i);
 S.battle={kind:'echo',title:i===8?'Champion echo':areas[id].crest+' echo',field:id,page:i,foes,squad,ally:0,index:0,h:0,last:'',us:side(),them:side(),rewards:[],turn:1,log:'An echo of '+name(foes[0])+' took the field!'};
 startTactics();save();showBattle();showRival('echo');song([330,494,659,988])
}
function echoRules(){
 if(busy||B?.kind!=='echo')return;
 modal('Echo Cup','<div class="stack"><p>Both crews battle at level 50. Your bag stays ashore. Switching takes a turn unless you spend Charge on Relay.</p><p>'+arenaText(fieldId())+'</p>'+btn('Keep battling','closeUI()','primary')+btn('Concede match','finishEcho(&quot;loss&quot;)','small')+'</div>')
}
function finishEcho(result){
 const w=result==='win',i=B.page,turns=B.turn,newWin=w&&!has('echo',i),team=party();
 const prior=S.flags['echoBest'+i]||Infinity;
 if(w){
  S.flags['echo'+i]=1;S.flags['echoBest'+i]=Math.min(prior,turns);
  if(newWin){S.items.prism+=2;S.coins+=250;if(echoCount()===9){S.items.prism+=9;S.flags.cupWinner=true}}
 }
 const stamp=w&&echoCount()===9;
 const line=stamp?'Echo Cup Champion':w?'Echo victory':'Try a new lead';
 const pic='<div class="echoVs">'+team.map(m=>'<div>'+img(m.id)+'</div>').join('')+'</div>';
 S.battle=null;busy=false;B=null;save();showMap();
 modal(line,'<div class="stack center">'+pic+'<h3>'+echoCount()+' / 9 echoes</h3><p>'+(w?turns+' turns'+(prior>turns?' • Personal best':''):'The match is over. Your party is just as you left it.')+'</p>'+(newWin?'<p>250 coins and '+(stamp?'11':'2')+' Prism crystals</p>':'')+btn('Victory album','album('+i+')','primary')+btn('Change lineup','draftEcho('+i+')','small')+'</div>');
 song(w?[392,523,659,784]:[392,330,262])
}


'use strict';
// Optional tales of the Great Squall. Discovery uses the existing per-slot flags.
const legends=[
 {id:51,isle:1,x:58,y:44,crest:2,base:19,ink:'#52f6f5',icon:'drop',title:'The lantern below',place:'Pearl Grotto',sign:'Pearl',beat:3,
 rumour:'Finn saw a second moon in the water at the far end of Pearl Strand. He says it waited until he was ashore before it sank.',
 hint:'On Coral Key, find Fisher Finn on the east side. Walk south from him to the very end of the path. Look for a turquoise glint.',
 witness:7,line:'I was overboard. A pearl rose up under each of my hands and carried me home. Everyone thought I’d made it up. Help me say thank you.',
 opening:'Two pools cut into this reef share a single tide. The larger pool must hold exactly four measures to float the pearl.',
 reveal:'A pair of vast fins unfolds beneath the water. For a heartbeat, you can see the whole reef through them.',
 power:'Pearl surge restores HP. Watch for a heavy surge every third turn.',after:'A lantern pearl washes into Finn’s empty net. He cups it between his hands and finally finds the words.'},
 {id:52,isle:2,x:25,y:9,crest:3,base:26,ink:'#ff9564',icon:'fire',title:'Hooves of glass',place:'Ember Caldera',sign:'Ember',beat:3,
 rumour:'A staircase of black glass climbs out of a lava flow. At its upper end, the smith heard someone strike his anvil from below.',
 hint:'Start at the Map guild on Cinder Cay. Follow the path west from the front door for seven paces. Look just north of the path for an ember.',
 witness:10,line:'My father counted every family that made it up those steps. He counted one more on the way down. Whatever made them went back for us.',
 opening:'Strike the anvil to reach exactly 10 heat in three blows. The forge won’t take the same hammer twice in a row.',
 reveal:'The mountain tips its head. Two curls of solid fire draw a circle in the ash. A hoof comes down, and another step appears.',
 power:'Kiln rush gets much stronger below 38% HP. Guard every third turn.',after:'Bram puts away the hammer. Where the last step ends, he engraves the names of all the families who climbed it.'},
 {id:53,isle:5,x:5,y:21,crest:6,base:44,ink:'#b3c9ff',icon:'ice',title:'The green road',place:'Aurora Watch',sign:'Star',beat:4,vault:true,
 rumour:'A pair of tracks leads into the glacier. At the last paw print, the tracks continue overhead in the northern lights.',
 hint:'Enter Mirror glacier on Snowcap. From the entrance, go up one step to the first east-west path. Follow it all the way west. Look for an ice crystal.',
 witness:21,line:'I kept the telescope trained on those lights for twelve winters. Tonight I finally noticed something looking back.',
 opening:'Trace the green road from the crescent to the star. Visit every crystal once. Move one space at a time, never diagonally.',
 reveal:'A white cat steps out of its own reflection. Its twin tails sweep a bright green road all the way to the horizon.',
 power:'Polar veil slows your lead. A heavy blow lands every fourth turn.',after:'Wren finds an old drawing under the lens. Two little green lines, in a child’s hand, pointing all the way home.'},
 {id:54,isle:0,x:33,y:6,crest:8,base:60,ink:'#ffda78',icon:'wind',title:'The eye of the storm',place:'Skybell Temple',sign:'Sky',beat:2,
 rumour:'The last witness circled the first island, keeping the air still above the rescue boats. Listen for a bell high above the beacon.',
 hint:'On Bellhaven, cross to the north bank and find the beacon. Follow the path straight north past the crossroads. Look for gold light at the far end.',
 witness:4,line:'All this time we thought Mum sailed alone. Look at the back of the log. She drew three marks and a tiny pair of wings.',
 opening:'Read Ada’s marks in order. The green road guided us to the glass steps. Two lanterns took us out to sea. The wind carried us home.',
 reveal:'The bell swings without a sound. Far above the tower, a dragon draws its wings back and the sky inhales.',
 power:'Storm aria removes your boosts. Guard even turns or be ready to switch.',after:'Mira opens the log. Under “Crew of the Lark” she writes four more names. She draws a little pair of wings beside the last.'}
];
const legendById=id=>id===49?{id:49,isle:7,place:'Firstsong basin',beat:3,power:'Star tide strikes every third turn. Guard to collect Harmony.'}:id>=276?crowns[id-276]:id===141?{id:141,isle:3,place:'the Hollow Crown',beat:3,power:'The blossom tide strikes every third turn. Guard in the past or the present.'}:id===132?{id:132,isle:2,place:'Songspire',beat:3,power:'Cantara calls every third beat. A perfect guard earns two notes.'}:id===123?{id:123,isle:1,place:'the northern arch',beat:3,power:'Astrava follows the alternating tide. Guard every third turn to create a window for a chime.'}:legends.find(z=>z.id===id);
const localLegend=i=>legends.find(z=>z.isle===i);
const foundLair=id=>!!S.flags['lair'+id],awakened=id=>!!S.flags['awake'+id];
const pact=id=>S.caught.includes(id);
const taleCount=()=>legends.filter(z=>pact(z.id)).length;
// The island stories belong in the guide but do not gate the four witnesses.
const legendTotal=()=>crownCount()+taleCount()+Number(pact(123))+Number(pact(132))+Number(pact(141));
const skyKey=()=>pact(50)&&[51,52,53].every(pact);
const eligible=z=>S.crests>=z.crest&&(z.id!==54||skyKey());
const lairArt=id=>id>=276?'chorus/bg'+id+'.webp':id===141?canopyArt(7):id===132?coalArt(7,'r'):id===123?keyArt(7,'r'):'lairs/'+id+'.webp';
const legendFight=()=>B?.kind==='legend';
const legendLevel=z=>Math.min(60,Math.max(z.base,...S.team.map(m=>m.lv)));
function taleNews(i){
 const z=localLegend(i);
 return z&&z.id!==54?[[i+8,'There’s one more story I ought to tell you. '+z.rumour+' I wrote it in your Guide under Legends.']]:[]
}
function legendHabitat(id){
 let z=legendById(id);
 if(!z)return '';
 if(foundLair(id))return areas[z.isle].n+' • '+z.place;
 if(id===54&&!eligible(z))return 'Finish the main story and catch the other three hidden legends.';
 return eligible(z)?z.rumour:'Earn the '+areas[z.isle].crest+' Crest to hear this tale.'
}
function legendButton(){
 return '<button class="taleLink" onclick="tales()">'+ico('star')+'<b>Legends</b><span>'+legendTotal()+' / 14 caught</span></button>'
}
function tales(){
 modal('Legends',`<div class="stack">${crownBanner()}<div class="loreHead"><div class="tiny gold">The Great Squall</div><h2>Four witnesses • ${taleCount()}/4</h2><p>Four wildlings saved lives the night the Lark went down. Follow the stories to find them.</p></div>
 ${legends.map(z=>{
 const id=z.id,heard=eligible(z),seen=S.seen.includes(id);
 return '<button class="row taleRow" onclick="tale('+id+')" style="--gem:'+z.ink+'"><span class="rune">'+(seen?img(id):ico(z.icon))+'</span><span><b>'+(seen?names[id]:z.title)+'</b><small>'+(pact(id)?'Caught • '+z.place:foundLair(id)?z.place+' • Return':heard?areas[z.isle].n+' • New clue':id===54?'After the finale':'After the '+areas[z.isle].crest+' Crest')+'</small></span>'+(pact(id)?ico('check'):'')+'</button>'
 }).join('')}
 ${taleCount()===4?btn('Read the last page','lastPage()','primary'):''}
 ${reefLegendPage()||'<h3>Coral Key</h3><p>A diver has heard a voice under the reef. Look for Tavi on Coral Key.</p>'}
 ${coalLegend()||'<h3>Cinder Cay</h3><p>A trail of glass feathers leads to the old railway. Ask Jun at the clock station.</p>'}
 ${fernLegend()}
 <small>Hidden sites appear on your map after you inspect them. You can catch each legend once per save.</small>
 ${btn('Field guide','guideUI()','small')}</div>`)
}
function tale(id,hint=false){
 const z=legendById(id),seen=S.seen.includes(id),known=foundLair(id),available=eligible(z),isHere=!isPassage()&&!railMode()&&z.isle===S.i;
 const heading=seen?names[id]:z.title;
 const visit=isHere&&!!z.vault===vaultMode;
 const dest=z.vault?'vault':id===51?'extra':id===52?'guild':'light';
 let action='';
 if(available){
 if(known&&visit)action=btn('Walk to '+z.place,"go('shrine')",'primary');
 else if(!isHere&&!vaultMode)action=btn('Sail to '+areas[z.isle].n,'travel('+z.isle+')','primary');
 else if(vaultMode&&!visit)action=btn('Walk to exit',"go('exit')",'primary');
 else if(!known&&!hint)action=btn('Reveal a clearer clue','tale('+id+',true)','small');
 else if(!vaultMode)action=btn('Start at '+thingsMap.get(dest).label,"go('"+dest+"')",'primary');
 }
 modal(heading,`<div class="stack"><div class="loreHead taleView" style="--gem:${z.ink};${known?'background-image:linear-gradient(0deg,#071935,transparent 95%),url('+lairArt(id)+')':''}">${seen?img(id):ico(z.icon)}<div><div class="tiny gold">${pact(id)?'Caught':known?'Discovered':available?'Rumour':'Unheard'}</div><h3>${known?z.place:available?areas[z.isle].n:'A hidden tale'}</h3></div></div>
 <p>${pact(id)?lore[id]:known?z.power:legendHabitat(id)}</p>
 ${id===54&&!available?'<small>Witnesses caught • '+taleCount()+'/3<br>Finale • '+(pact(50)?'Complete':'Unfinished')+'</small>':''}
 ${hint&&available&&!known?'<div class="row">'+z.hint+'</div>':''}
 ${available&&!known?'<small>Look for a sparkling rune. Tap it or approach and choose Investigate.</small>':''}
 ${action}${btn('All legends','tales()','small')}</div>`,tales)
}
function finnTale(i,text){
 const z=localLegend(i);
 modal('Fisher Finn','<div class="stack"><div class="dialogue">'+person(7)+'<p>'+text+'</p></div>'+btn('Battle • Lv. '+areas[i].l,"startBattle('extra',locationData().extra,locationData().l,'Fisher Finn')",'primary')+btn('Ask about the legend','tale('+z.id+',true)','small')+'</div>')
}
function legendVisible(p){
 return foundLair(p.legend)||(eligible(legendById(p.legend))&&Math.hypot(S.x-p.x,S.y-p.y)<6.5)
}
function drawRelic(p,x,y,u,t){
 const z=legendById(p.legend),glow=z.ink;
 c.save();c.translate(x,y-u*.03);
 c.fillStyle='#10203966';c.beginPath();c.ellipse(0,0,.55*u,.16*u,0,0,Math.PI*2);c.fill();
 c.scale(u/24,u/24);
 const block=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 block(-11,-5,22,6,'#192238');block(-10,-4,20,3,'#7c6570');block(-8,-8,16,5,'#292943');block(-7,-7,14,3,'#ddae69');
 c.translate(0,-18+Math.sin(t*.0022)*1.6);
 c.shadowBlur=u*.4;c.shadowColor=glow;c.rotate(Math.PI/4);
 block(-7,-7,14,14,'#151b44');c.shadowBlur=0;block(-6,-6,12,12,glow);block(-4,-4,8,8,'#283458');block(-2,-2,4,4,'#fffbeb');
 c.rotate(-Math.PI/4);
 for(let j=0;j<5;j++){let px=Math.sin(3*j+t*.0016)*14,py=9-((j*6+t*.013)%27);block(px-1.6,py,3.2,.8,glow);block(px-.4,py-1.3,.8,3.5,'white')}
 c.restore()
}


let trialState=null;
function visitLair(){
 const p=thingsMap.get('shrine');
 if(!p||!legendVisible(p)||Math.abs(S.x-p.x)+Math.abs(S.y-p.y)>1)return;
 const z=legendById(p.legend),id=z.id;
 if(!eligible(z))return;
 if(pact(id))return memoryOf(id);
 const first=!foundLair(id);S.flags['lair'+id]=1;save();hud();
 if(awakened(id))return summon(id,true);
 if(!first)return openTrial(id);
 song([220,330,440,659]);flash();
 reelStart('Hidden sanctuary   /   '+z.place,lairArt(id),[[z.witness,z.line],[z.title,z.opening]],()=>openTrial(id),{ok:'Inspect the altar',exit:closeUI})
}
function openTrial(id){trialState={id,water:[0,0],sequence:[],help:false,note:''};drawTrial()}
function trialKey(label,n,off=false,cls=''){
 return btn(label,'tryRune('+n+')','small '+cls,off)
}
function drawTrial(){
 const {id,water:v,sequence:q,note,help}=trialState,z=legendById(id);
 let panel,tip;
 if(id===51){
 panel='<div class="seaCups">'+v.map((amt,i)=>'<div class="bowl" style="height:'+(i?68:96)+'px"><i style="height:'+(100*amt/(i?3:5))+'%"></i><b>'+amt+' / '+(i?3:5)+'</b></div>').join('')+'</div><div class="grid cups">'+['Fill left','Fill right','Left to right','Right to left','Empty left','Empty right'].map((s,i)=>trialKey(s,i,[v[0]===5,v[1]===3,!v[0]||v[1]===3,!v[1]||v[0]===5,!v[0],!v[1]][i])).join('')+'</div>';
 tip='Fill left. Pour left to right and empty the right pool. Move the remaining two across. Fill left and pour into the last space on the right.'
 }else if(id===52){
 const heat=q.reduce((a,b)=>a+b,0);
 panel='<div class="heatMeter">'+Array.from({length:10},(_,i)=>'<i class="'+(i<heat?'heated':'')+'"></i>').join('')+'</div><b>Heat '+heat+' / 10　•　Strikes '+q.length+' / 3</b><div class="hammerSet">'+[2,4,5].map(n=>trialKey(ico('fire')+' +'+n,n,q.at(-1)===n)).join('')+'</div>';
 tip='Use the middle hammer twice, with the lightest hammer between the blows.'
 }else if(id===53){
 panel='<div class="icePath">'+Array.from({length:9},(_,i)=>'<button aria-label="Crystal '+(i+1)+'" class="'+(q.includes(i)?'visited ':'')+(q.at(-1)===i?'lastStep':'')+'" onclick="tryRune('+i+')">'+(q.includes(i)?q.indexOf(i)+1:ico(i===0?'moon':i===8?'star':'ice'))+'</button>').join('')+'</div>';
 tip='Start in the top left. Cross the first row to the right, the second to the left and the last to the right.'
 }else{
 panel='<div class="calling">'+[0,1,2,3].map(n=>'<span>'+(q[n]?ico(legendById(q[n]).icon):'·')+'</span>').join('')+'</div><div class="grid">'+legends.map(l=>trialKey(ico(l.icon)+l.sign,l.id,q.includes(l.id))).join('')+'</div>';
 tip='The green road was written in stars. Then came the ember, the pearl and finally the sky.'
 }
 focusOverlay(true);esc=closeUI;
 over.innerHTML='<div class="fill sanctum" style="--gem:'+z.ink+';background-image:url('+lairArt(id)+')">'+ib('close','back()','Leave sanctuary')+'<div class="ritual"><div class="tiny gold">Hidden sanctuary</div><h2>'+z.place+'</h2><p>'+z.opening+'</p>'+panel+(note?'<p class="gold" role="status">'+note+'</p>':'')+(help?'<p class="clueText">'+tip+'</p>':'')+'<div class="actions">'+btn('Reset','openTrial('+id+')','small')+btn(help?'Hide hint':'Hint','trialState.help=!trialState.help;drawTrial()','small')+'</div></div></div>';
}
function tryRune(n){
 const {id,water:v,sequence:q}=trialState;let ok=false;trialState.note='';
 const fail=s=>{trialState.note=s;q.length=0;tone(147,.3)};
 tone([330,392,440,494,523,659,784,880,988][n%9],.24);
 if(id===51){
 if(n===0)v[0]=5;
 if(n===1)v[1]=3;
 if(n===2){let a=Math.min(v[0],3-v[1]);v[0]-=a;v[1]+=a}
 if(n===3){let a=Math.min(v[1],5-v[0]);v[1]-=a;v[0]+=a}
 if(n===4)v[0]=0;
 if(n===5)v[1]=0;
 ok=v[0]===4
 }else if(id===52){
 if(q.at(-1)===n)return;
 q.push(n);let t=q.reduce((a,b)=>a+b,0);
 ok=q.length===3&&t===10;
 if(!ok&&(q.length>=3||t>=10))fail('The forge cooled at '+t+' heat. Try a different rhythm.')
 }else if(id===53){
 const last=q.at(-1);
 if(q.length===0&&n!==0)trialState.note='Start at the crescent moon.';
 else if(q.includes(n))q.splice(q.indexOf(n)+1);
 else if(q.length&&Math.abs(n%3-last%3)+Math.abs(Math.floor(n/3)-Math.floor(last/3))!==1)trialState.note='Choose a neighbour. Tap a numbered crystal to backtrack.';
 else if(n===8&&q.length<8)trialState.note='Visit all eight other crystals first.';
 else q.push(n);
 ok=q.length===9&&q.at(-1)===8
 }else{
 if(q.includes(n))return;
 q.push(n);
 if(q.length===4){ok=q.join('.')==='53.52.51.54';if(!ok)fail('The bells fall silent. Try reading the log again.')}
 }
 if(!ok)return drawTrial();
 S.flags['awake'+id]=1;S.items.prism+=2;save();trialState=null;flash();summon(id,false)
}
function summon(id,again){
 const z=legendById(id);
 if(!z||pact(id)||!awakened(id))return;
 const level=legendLevel(z);
 const stars=Array.from({length:23},(_,j)=>'<i style="--px:'+((17+j*59)%100)+'%;--delay:-'+(j*.29)+'s"></i>').join('');
 esc=closeUI;focusOverlay(true);
 over.innerHTML=`<div class="fill advent ${again?'known':''}" style="--gem:${z.ink};background-image:url(${lairArt(id)})">
 <div class="summonDust">${stars}</div>
 <div class="taleTitle"><div class="tiny gold">Legendary • ${z.place}</div><h1>${names[id]}</h1></div>
 <div class="legendFig">${img(id)}</div>
 <div class="oath box"><p>${again?z.power:z.reveal}</p><div class="line">${type(affinity[id])}<b>Lv. ${level}</b><span>${ico('chime')}${S.items.chime+S.items.prism}</span></div>
 <small>${!again?'Two prism chimes found. ':''}Weaken it to half HP to catch it. Guard heavy attacks.</small>
 <div class="actions">${btn('Leave','closeUI()','small')}${btn('Challenge','challengeLegend('+id+')','primary',!S.items.chime&&!S.items.prism)}</div>${!S.items.chime&&!S.items.prism?'<small>Stock up on chimes at a shop first.</small>':''}</div></div>`;
 song([[392,440,523,659,988],[196,294,392,587,784],[330,494,659,740,988],[220,330,440,554,659,880,1108,1320]][id-51])
}
function challengeLegend(id){
 const z=legendById(id),p=thingsMap.get('shrine');
 if(!z||!p||p.legend!==id||!eligible(z)||!awakened(id)||pact(id)||!S.items.chime&&!S.items.prism)return;
 startBattle('legend',[id],legendLevel(z),'Legendary',true)
}
function memoryOf(id){
 const z=legendById(id);
 reelStart('The four witnesses   /   '+z.place,lairArt(id),[[names[id],z.after],...(id===54?[[4,'You know what I love about this book? The last time I saw it, all I could see was the name somebody tried to cross out. Now we’re running out of room.']]:[]),['Captain’s journal',id===54?'The Lark’s log is complete. The four witnesses will sail with you.':skyKey()?'A new mark on the log points home. Look for the fourth tale in your Guide.':taleCount()===3?'Three marks on the log. One more will appear when the Singing Sea is whole.':'A mark in the log begins to shine. You’ve met '+taleCount()+' of the four witnesses.']],()=>id===54?lastPage():closeUI(),{ok:id===54?'Read the log':'Return',exit:closeUI})
}
function lastPage(){
 modal('The Lark',`<div class="stack center"><div class="loreHead"><div class="tiny gold">The four witnesses</div><h2>All hands home</h2></div><div class="witnesses">${legends.map(z=>img(z.id)).join('')}</div><p>“To the ones who showed us the road, made us a stair, lit us a lantern and held back the wind. We owe you every morning since.”</p><b>Mira and ${player()}</b>${btn('Legends','tales()','primary')}</div>`)
}


// Before the first rumour, the coast gives a small visual clue to each rescue.
function witnessTrail(t,X,Y,u){
 if(railMode()||isPassage())return;
 const z=localLegend(S.i);
 if(!z||(z.id===54&&!skyKey())||Boolean(z.vault)!==!!vaultMode)return;
 const beacon=z.id===54;
 const foot=z.id===51?thingsMap.get('port'):beacon?thingsMap.get('light'):z;
 if(!foot||!(beacon||!pact(z.id)))return;
 const x=X(foot.x),y=Y(foot.y);
 if(x< -u*6||y< -u*5||x>innerWidth+u*6||y>innerHeight+u*6)return;
 c.save();c.translate(x,y);c.scale(u/24,u/24);
 const circle=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const glow=(x,y,k)=>{c.shadowColor=k;c.shadowBlur=u*.4;circle(x,y,5,k);circle(x-1,y-1,2.6,'#fffee3');c.shadowBlur=0};
 if(z.id===51){
  for(let side of [-1,1]){
   const px=side*37+4*Math.sin(t*.002),py=18+3*Math.sin(t*.003+side);
   glow(px,py,z.ink);c.strokeStyle='#bafffabf';c.lineWidth=1.4;
   c.beginPath();c.ellipse(px,py+3,10+2*Math.sin(t*.005),3,0,0,7);c.stroke()
  }
 }else if(beacon){
  for(let j=0;j<3;j++){
   const a=t*.0008+2*Math.PI*j/3;
   glow(47*Math.cos(a),-60+18*Math.sin(a),legends[j].ink)
  }
 }else{
  for(let j=1;j<=7;j++){
   c.save();c.translate(j*16,((j%2)*9+11)-(z.id===53?Math.max(0,5-j)**2*3.7:0));c.rotate(-Math.PI/2);
   c.globalAlpha=.57+.29*Math.cos(t*.002+j*.8);
   if(z.id===53){
    circle(0,2,3.1,'#78fff2');for(let k=-1;k<=1;k++)circle(k*3,-2+Math.abs(k),1.45,'#fff')
   }else{
    c.strokeStyle='#502349';c.lineWidth=4;c.beginPath();c.arc(0,0,3.7,.73,Math.PI-.73,true);c.stroke();
    c.strokeStyle=z.ink;c.lineWidth=2;c.stroke()
   }
   c.restore()
  }
 }
 c.restore()
}

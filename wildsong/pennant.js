'use strict';
// A draft belongs to this prologue only. Replaying a memory never changes a save.
let firstNotes=[];
function whistleKeys(){
 return '<span class="firstNotes"><span id="callRead" aria-live="polite">'+readNotes()+'</span><span class="toneRow">'+
  pipeNames.map((n,i)=>'<button type="button" aria-label="Play '+n+'" onclick="tapCall('+i+')">'+n+'</button>').join('')+'</span></span>'
}
function readNotes(){
 return 'Your call &nbsp; '+[0,1,2].map(i=>'<b>'+(pipeNames[firstNotes[i]]||'·')+'</b>').join(' ')+(firstNotes.length===3?' &nbsp; ✓':'')
}
function tapCall(i){
 if(!reel?.opts.opening||!reel.rows[reel.n][2]?.playCall||!pipes[i])return;
 if(firstNotes.length===3)firstNotes=[];
 firstNotes.push(i);whistle([i]);$('callRead').innerHTML=readNotes();
 if(firstNotes.length===3)whistle(firstNotes,false,.35)
}
function replyAtBell(){
 openingChoice=0;
 while(firstNotes.length<3)firstNotes.push(tunes[0][firstNotes.length]);
 whistle(firstNotes)
}
function firstAnswer(){
 const m=firstMate();
 return S.starter===1?m+' taps your three notes with a twig. One green shoot curls round your wrist.':
  S.starter===4?m+' sneezes in time. Three little flames light the lamps above Orlo’s desk.':
  m+' sends three ripples across the washbasin. The last one comes back from the harbour.'
}
function firstCallRow(){
 const selected=Array.isArray(S.tune)&&S.tune.length===3;
 const presets=['A rising call','A little leap','A soft reply'].map((t,i)=>[t,()=>{S.tune=tunes[i].slice();whistle(S.tune);save()}]);
 return [4,()=>selected?firstAnswer()+'<br><b>'+motif().map(k=>pipeNames[k]).join(' · ')+'</b>':firstMate()+' is listening. Pick a three-note whistle. You can compose your own later in Party.',
 {partner:S.starter,choices:selected?[['Keep our call',()=>{whistle();save()}],['Try a different call',()=>{S.tune=(motif().join()==tunes[1].join()?tunes[2]:tunes[1]).slice();whistle();save()}]]:presets}]
}
function roofFamily(){
 return S.team.concat(S.reserve).filter(m=>m.id>=146&&m.id<=149).sort((a,b)=>b.id-a.id)[0]
}
function roofAvailable(){return bellCoast()&&(S.caught.includes(10)||has('trace')||S.crests>0)}
function roofLink(room=false){
 if(!roofAvailable())return '';
 const f=S.flags,storm=f.roofNest&&S.crests>=5&&!f.harbourSafe;
 const lead=roofFamily(),id=lead?.id||146;
 const title=storm?'A boat in the fog':f.harbourSafe?'The harbour line':f.roofNest?'The nest above Kip’s':'A thread under the door';
 const detail=storm?'Mira needs a pilot at the pier.':!f.roofNest?'Kip’s bakery · Follow the red thread':!f.roofFriend?'A Foldit waits on the roof.':f.harbourSafe?'Read Mira’s letter.':'Return with five crests for the rescue.';
 if(!room&&f.roofFriend&&!storm&&f.roofNest)return '';
 return '<button class="roofLink" onclick="'+(room?'roofStory()':"go('studio')")+'">'+img(f.roofNest?id:10)+'<span><b>'+title+'</b><small>'+detail+'</small></span>'+ico('wind')+'</button>'
}
function roofStory(){
 if(!roofAvailable()||B||mode!=='map')return;
 const f=S.flags;
 if(!f.roofNest)return fieldScene([
   [27,'Every time I shut that door, a little beak slips through the crack and unpicks the hem of my apron. Look up. There’s the culprit.',{partner:146}],
   [4,'A Foldit! Its thread is caught in the vane. Whistle and I’ll lift the latch. You steer it back to the nest.',{partner:146,mood:3}]
 ],()=>{whistle();startFlight(false)},'Climb onto the roof',roomPic(0));
 if(S.crests>=5&&!f.harbourSafe)return rescueCall();
 roofNest()
}
function roofNest(){
 const f=S.flags,lead=roofFamily();
 modal('Kip’s roof','<div class="stack"><div class="roofVista nestView">'+img(lead?.id||146)+'</div><p>'+
  (f.harbourSafe?'The harbour line still runs from the bakery to the pier. On windy days, every knot whistles a different note.':f.roofFriend?'Foldit’s family made a nest out of paper ferry tickets. One bears the seal of Voltridge. Come back with five crests.':'A Foldit pushes a red loop towards your hand. It wants to fly with you. You can come back if it gets away.')+
  '</p>'+(!f.roofFriend?btn('Meet Foldit','meetPaperBird()','primary'):'')+
  (f.harbourSafe?btn('Read Mira’s letter','harbourLetter()','primary'):'')+
  btn('Return to the bakery','visitRoom(0)','sea')+btn('Walk to the bell arch',"go(\'site\')",'small')+'</div>',()=>visitRoom(0))
}
function meetPaperBird(){
 if(!roofAvailable()||B||!S.flags.roofNest||S.flags.roofFriend)return;
 if(!S.items.chime&&!S.items.prism)return toast('Stock up on chimes at the shop first.');
 closeUI();
 startBattle('wild',[146],Math.min(11,Math.max(4,lead().lv-1)),'The paper nest',true);
 B.roof=true;B.vista=1;B.log='A folded wing. A little tug on your sleeve.';save();
 $('field').style.backgroundImage='url('+roomPic(1)+')';updateBattle()
}
function rescueCall(){
 const ally=roofFamily();
 fieldScene([
  [4,'Kip counted seven boats coming in. I can only see six lights. Listen. Somebody out there is tapping a spoon on a pan.',{bg:'dawn/squall.webp',mood:1}],
  [4,ally&&ally.id===149?name(ally)+' just stretched a streamer all the way across the pier. Can you carry the other end to the boat?':ally&&ally.id===148?'Look at those loops. '+name(ally)+' is spelling a name. NELL. That’s her fishing boat out there!':'I’ve tied all the festival ribbons together. One loop for each house. Carry the end into the fog and I’ll hold on here.',{partner:ally?.id||10}]
 ],()=>startFlight(true),'Follow the tapping','dawn/squall.webp')
}
let flight=null;
function startFlight(storm){
 if(!roofAvailable()||B||storm&&(!S.flags.roofNest||S.crests<5||S.flags.harbourSafe)||!storm&&S.flags.roofNest)return;
 flight={storm,step:0,miss:false,route:storm?[[1,2],[-1,1],[1,1],[-1,0],[1,2]]:[[1,1],[-1,0],[-1,1]]};
 flightBoard()
}
function flightBoard(){
 const {storm,step,miss,route}=flight,[wind,target]=route[step],id=storm?roofFamily()?.id||10:146;
 const side=wind>0?'right':'left',lanes=['Left','Middle','Right'];
 const art='<div class="roofVista '+(storm?'inFog':'')+'"><div class="windSky '+side+'">'+
  [0,1,2,3,4].map(j=>'<i style="--i:'+j+'"></i>').join('')+'</div><div class="ropeMarks">'+route.map((p,i)=>'<i class="'+(step===i?'next':step>i?'lit':'')+'"></i>').join('')+'</div>'+
  '<div class="gates">'+lanes.map((v,i)=>'<span class="'+(target===i?'beacon':'')+'">'+ico(target===i?'star':'wind')+'</span>').join('')+'</div>'+
  '<div class="kiteLift">'+img(id)+'</div></div>';
 modal(storm?'The seventh boat':'Above the bakery','<div class="stack flight">'+art+
  '<div class="line"><b>Wind blows '+side+'</b><small>'+(step+1)+' of '+route.length+'</small></div>'+
  '<p>Wind moves you one lane '+side+'. Aim so you land on the <b>'+lanes[target].toLowerCase()+' star</b>.</p>'+
  '<div class="aimRow">'+lanes.map((v,i)=>btn(v,'steerFlight('+i+')',miss&&i===target-wind?'primary':'sea')).join('')+'</div>'+
  '<small role="status">'+(miss?'Try '+lanes[target-wind]+'. The wind will carry you the rest of the way.':'Choose your starting lane. Take your time.')+'</small></div>',()=>{flight=null;visitRoom(0)})
}
function steerFlight(n){
 if(!flight||flight.busy||!roofAvailable()||B||!Number.isInteger(n)||n<0||n>2)return;
 const f=flight,[wind,target]=f.route[f.step],hit=n+wind===target;
 f.busy=true;
 const actor=over.querySelector('.kiteLift');
 if(!motionLow&&actor?.animate)actor.animate([{transform:'translate(0,0)'},{transform:'translate('+(n-1)*100+'%,-12%)',offset:.35},{transform:'translate('+(n+wind-1)*100+'%,-93%)',opacity:hit?1:.3}],{duration:500,easing:'ease-out',fill:'forwards'});
 if(hit)whistle([motif()[f.step%3]]);else tone(196,.22);
 setTimeout(()=>{
  if(flight!==f||!over.innerHTML.includes('kiteLift'))return;
  f.busy=false;f.miss=!hit;
  if(hit)f.step++;
  if(f.step<f.route.length)return flightBoard();
  flight=null;whistle();
  if(f.storm){
   if(S.flags.harbourSafe)return;
   S.flags.harbourSafe=1;S.items.prism+=3;S.items.seed+=2;save();
   const hero=roofFamily();
   return fieldScene([[16,'I had a whistle in my coat pocket and a spoon in my hand. Thank goodness you knew the tune.',{bg:2}],
    [4,hero?.id===149?'That first night, I held one end between two fingers. Today it took six of us to hold on to '+name(hero)+'’s ribbon.':'I counted all seven twice. The boat with the broken lamp is back in its berth. For once I’m glad I was wrong.',{partner:hero?.id||10,mood:2}]],
    harbourLetter,'Open Mira’s letter',2,false)
  }
  if(S.flags.roofNest)return;
  S.flags.roofNest=1;S.items.prism+=2;save();
  fieldScene([[4,'Look at that! It folds both wings just before the gust. Piper’s bird does that too. Switch partners when the gust hits and the new one can ride it.',{partner:146}],
   [27,'Two prism chimes from the biscuit tin. If that little rascal asks, you didn’t get them from me.']],roofNest,'Visit the nest',roomPic(1),false)
 },motionLow?0:520)
}
function harbourLetter(){
 const mate=roofFamily();
 msg('From Mira','<p>'+player()+',</p><p>I used to think a captain had to be the one on the boat. Today I stood at the end of the pier holding a piece of string. Nell says that counts.</p><p>Meet me at the bakery. I owe '+(mate?name(mate):'you')+' a bun.</p><p>Love, Mira</p><small>Rescue reward · 3 prism chimes and 2 wake seeds</small>',roofNest,'Back to the roof')
}
function threadMemory(i){
 const bird=roofFamily();
 if(!S.flags.roofNest)return [];
 if(i===1&&bird?.id===147)return [[4,name(bird)+' keeps tugging us west. That’s the way back to Kip’s roof. How can it still see the chimney from here?',{partner:147}]];
 if(i===4&&!S.flags.harbourSafe)return [[4,'A message from Kip. Six lamps on the water, seven boats on the register. Meet me at the bakery in Bellhaven when you can.',{partner:bird?.id||10}]];
 return []
}
function threadOnRoof(t,X,Y,u){
 const f=S.flags,arch=!f.firstWild&&!f.taught&&!S.crests;
 if(!arch&&(!roofAvailable()||f.roofNest))return;
 const p=thingsMap.get(arch?'site':'studio');if(!p)return;
 const a=wildArt[arch?10:146],phase=motionLow?0:t*.004;
 if(!a?.naturalWidth||Math.abs(camX-p.x)>14||Math.abs(camY-p.y)>15)return;
 const x=X(p.x+.62),y=Y(p.y-1.1)-u*Math.sin(phase)*.065;
 c.save();c.translate(x,y);c.lineCap='round';c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(0,u*.65,u*.8,u*.3+Math.sin(phase)*u*.2,u*.9,u*.8);
 c.strokeStyle='#ffead2';c.lineWidth=4;c.stroke();c.lineWidth=2.5;c.strokeStyle='#cc2345';c.stroke();
 c.drawImage(a,-u*.53,-u*.82,u*1.04,u*.9);c.restore()
}

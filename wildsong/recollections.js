'use strict';
// Keep each character on the same side of a conversation. Only the
// current voice steps forward. Don't reset an unchanged expression.
function placeCast(frame,face,opts,bg,line,r){
 if(opts.debut)return stageDebut(frame,opts,r);
 const {pair,focus}=opts;
 $('panorama').dataset.shot=focus?'detail':pair?'conversation':opts.partner?'partner':'wide';
 if(focus){
  frame.className='propShot '+(opts.wideShot?'horizonShot':'');
  frame.innerHTML='<div class="revealDisc"></div><div class="propArc"></div>'+
   focus.map(v=>'<img alt="" src="'+v+'">').join('');
  r.face='';r.cast=null;return true
 }
 if(!pair||!pair.includes(face)||pair[0]===pair[1]){r.cast=null;return false}
 const key=pair.join('/');
 if(r.cast!==key){
  frame.className='castPair';
  frame.innerHTML='<div class="sceneLeft"></div><div class="sceneRight"></div>';
  r.cast=key;r.face=''
 }
 pair.forEach((id,j)=>{
  const active=face===id,side=frame.querySelector(j?'.sceneRight':'.sceneLeft');
  const art=storyPortrait(id,active?line:'',active?opts:{mood:opts.reaction||0,changed:opts.changed},bg);
  if(side.dataset.portrait!==art){
   side.innerHTML=actorPicture(id,art);side.dataset.portrait=art
  }
  side.dataset.speaking=String(active)
 });
 return true
}
function positionCast(r){
 if(!r||r!==reel)return;
 const frame=$('castFrame'),speech=$('speech');
 if(!frame||!speech?.getBoundingClientRect)return;
 const h=speech.getBoundingClientRect().top;
 frame.style.bottom=Math.max(0,innerHeight-h-(frame.className.includes('Shot')?0:31))+'px';
 frame.style.maxHeight=Math.max(72,h-50)+'px'
}
const witnesses=[4,18,4,18,16,4,4,4];
function calledBack(i){
 const d=S.chapter?.[i]?.choice;
 return Number.isInteger(i)&&i>=0&&i<8&&i<S.crests&&has('trace',i)&&(d===0||d===1)
}
// Optional post-crest conversations. Never apply the original decision or
// award its battle items a second time when replaying a memory.
const reflections=[
 ['Ink on the sleeve',4,5,
  ['I carried that rubbing through the rain. Look at my sleeve. The ship’s name came off backwards.','Nell let me look inside the bell while it was cooling. There’s a tiny ship in the bronze.'],
  ['Ada used to put her name on everything. I still have a biscuit tin that says “Captain”.','She scratched that ship in with my best nail. I pretended to be furious.']],
 ['The salvage net',18,17,
  ['I kept the uniform. They made me stitch the rip myself. I sewed the lift code into the cuff.','When we cut the net, one of the jars rolled right into my boot. It had your voice in it.'],
  ['Let me see. Kit, those stitches are upside down. Hold your arm out.','So that’s where my laugh went. Go on, give it a shake.']],
 ['The last four bars',19,10,
  ['I circled the two dates in your ledger. You can tell me the rest when you’re ready.','I saw the ledger on your table. The oilcloth still smelled like the sea.'],
  ['Could we start with the song? I can never remember which part you sing.','I thought I could hide it until you were older. Then I heard you singing in the next room.']],
 ['Two rings',18,11,
  ['I took my badge off last night. Even on the bedside table it kept answering the well.','I followed those two rings on your map. There’s another stair underneath the roots.'],
  ['Put it against the trunk. That’s the first time in years the roots have heard the lower voice.','The last person to find that stair left a little brass button. It matches your coat.']],
 ['After the signal',16,12,
  ['During the blackout, I could hear every family in the valley putting kettles on the stove.','The lifts ran all night. We sent the last ferry crew up with a hot pie and three spare coils.'],
  ['And one small voice on the cylinder. You kept the one sound I couldn’t replace.','The pie came back down untouched. The coils came back playing a little tune.']],
 ['One more minute',4,21,
  ['We sat there so long the snow filled our footprints. I wanted the whole island to stay still.','We followed her red thread all the way to the edge of the ice. I know her handwriting now.'],
  ['I left your bench where it was. The kettle needs about a minute, too.','Then you know who wrote “Keep going” on the underside of that bench.']],
 ['The rest',22,4,
  ['I heard you take the melody. You left exactly the right gap after the third note.','When your friend sang the missing part, even the little lantern by the gate stopped swinging.'],
  ['Mum used to tap that gap against my wrist. I always thought she’d forgotten the words.','I think it was listening. I know I was.']],
 ['On the other side',18,4,
  ['I could see the two of you through the bars. You were holding the same piece of ribbon.','I held the gate open with a spring no bigger than my thumbnail. I kept waiting for my hands to shake.'],
  ['One of us had to let go to open the door. Neither of us did. We used our elbows.','They didn’t. I was watching.']]
];
function playReflection(i,fromJournal=false){
 if(!calledBack(i)||mode!=='map'||busy||B||reel)return;
 const [title,a,b,left,right]=reflections[i],n=S.chapter[i].choice;
 const close=fromJournal?journal:()=>passport(i);
 const main={pair:[a,b]},reply={pair:[a,b]};
 if(a===4){main.mood=i===5&&n===0?2:1;reply.reaction=0}
 if(b===4)reply.mood=i===6?2:0;
 reelStart(areas[i].n+'   /   '+title,'bg/'+(i+1)+'.webp',[
  [books[i].site,books[i].answer[n],{focus:['landmark/'+i+'.webp'],notes:sealSong[i].slice(0,3)}],
  [a,left[n],main],[b,right[n],reply]
 ],close,{exit:close,ok:'Return to crest case'})
}
function reflectionLink(i,fromJournal=false){
 return calledBack(i)?btn(ico('note')+' '+reflections[i][0],'playReflection('+i+(fromJournal?',true':'')+')','wide sea'):''
}

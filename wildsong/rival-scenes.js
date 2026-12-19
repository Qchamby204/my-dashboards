'use strict';
// Remember what happened, not a rendered string. A rematch can refer to a
// real species without carrying an old nickname or a fragment of HTML forward.
const ringside=[
 {finish:'You had another gear?',block:'You waited for my last step!',switch:'I nearly ran right past you!',last:'Come on. All the way to the bell!',ace:'Last lap. Race you home!'},
 {finish:'That one’s going in the notebook.',block:'You read the blue ribbon.',switch:'You saw the switch, too?',last:'One partner. Still a hundred ways out.',ace:'Last page. No notes this time.'},
 {finish:'Two strikes in one leap!',block:'You saw that coming!',switch:'Fresh paws. Same trick.',last:'One left. I can see its tail twitching.',ace:'Last one. Watch its feet.'}
];
const partingWords=[
 ['I was about to start my victory lap. Walk back with me?','We both missed the ferry. One more race while we wait?'],
 ['I’ve drawn the whole match from memory. I still can’t find the turn where you got ahead.','I used to keep these pages secret. Here, you take the one with all my switches.'],
 ['I wanted a picture of the last hit. I got a picture of my feet.','See that last shot? Both of us grinning, even before we knew who won.']
];
function rememberMatch(own,m){
 const i=B.rival;
 if(!ringside[i]||B.kind!==rivals[i].kind)return;
 const alone=party().length>1&&ally().hp>0&&party().filter(p=>p.hp).length===1;
 let event=own&&m.finale?'finish':!own&&B.guarding&&heavyTurn()?'block':own&&alone?'last':
  own&&B.participants?.length>1?'switch':!own&&B.index===B.foes.length-1?'ace':'';
 if(!event||B.reacted?.[event])return;
 B.reacted??={};B.reacted[event]=true;
 const weight={ace:0,switch:1,block:2,finish:3,last:4};
 if(!B.moment||weight[event]>weight[B.moment.event])B.moment={event,id:ally().id,turn:B.turn};
 if(quick||motionLow||typeof requestAnimationFrame!=='function'||B.quotes>=2||B.lastQuote===B.turn)return;
 B.quotes=(B.quotes||0)+1;B.lastQuote=B.turn;
 const tag=document.createElement('div');tag.className='shortReply voice'+i;
 tag.innerHTML=rivalImage(i)+'<span><b>'+rivals[i].name+'</b>'+ringside[i][event]+'</span>';
 $('field').append(tag);setTimeout(()=>tag.remove(),1510)
}
function rivalRecall(i,rec){
 const memory=rec.memory;
 if(!Number.isInteger(memory?.id)||!names[memory.id]||!Number.isInteger(memory.turn))return '';
 const animal=names[memory.id];
 const phrases={
  finish:['I could hear '+animal+' over the ferry whistle. I’ve been trying to outrun that sound.','I drew three ways to dodge '+animal+'’s Surge. I crossed them all out.','I watched '+animal+'’s Surge at half speed. You both lean forward at exactly the same time.'],
  block:['I bent my knees a little too early. That’s how '+animal+' knew when to brace.','I looked at my wrist before the heavy hit. Did you tell '+animal+' to watch for that?','Even the gulls fell quiet when '+animal+' blocked that heavy hit.'],
  last:['Everyone else was cheering for me. I caught myself cheering for '+animal+'.','I stopped counting when only '+animal+' was left. I’ve circled that turn twice.','When it was just you and '+animal+', I could hear you breathing together.'],
  switch:['You put '+animal+' in and suddenly I was the one chasing.','See that smudge on the page? I was still drawing when you brought in '+animal+'.','I caught the moment '+animal+' stepped in. The whole front row ducked.'],
  ace:['I looked back just once in the last stretch. There was '+animal+'.','My last page has a drawing of '+animal+' where my plan should be.','My last partner still copies the way '+animal+' squares up.']
 };
 const line=phrases[memory.event]?.[i];
 if(!line)return '';
 return '<div class="rivalEcho">'+img(memory.id)+'<span><small>Last match · Turn '+memory.turn+'</small>“'+line+'”</span></div>'
}

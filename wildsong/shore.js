'use strict';
// The player can move before the first memory. Leave the lesson uncommitted
// until Chirrup actually appears, so a reload during the rescue is safe.
function firstShoreStep(){
 if(mode!=='map'||!bellCoast()||S.crests||S.flags.firstWild||S.flags.taught||
    has('meet')||S.steps<2||over.innerHTML||B||busy)return false;
 const target=onArrival;
 let method;
 const start=()=>{
  if(method)S.flags.shoreRescue=method;
  chapterState().continueTo=target||null;
  save();encounter(null,true)
 };
 const rows=[
  [15,'That chick’s stranded on the post. Here, I’ll knot your scarf. How will you help it down?',
   {by:'A man on the quay',rescue:'post',expression:'guarded',choices:[
    ['Stretch the scarf',()=>{method='scarf'}],['Lean a plank',()=>{method='plank'}]
   ]}],
  [0,()=>firstAnswer(method),{rescue:'landing',pet:true,expression:'laughing',ok:'Continue'}]
 ];
 reelStart('Bellhaven   /   The first rescue',2,rows,start,{opening:true,skip:start});return true
}
function wreckRows(){
 return [
  ['Twelve years ago','Eight floodgates slammed shut. Captain Ada turned the Lark across the gap to keep the last one open.',{bg:1,chimes:true,transmission:true,chapter:'The Great Squall'}],
  [5,'Ada! Cut the line! If you keep towing us, you’ll go under too!',{bg:1,expression:'hurt'}],
  ['A voice through the rain','Orlo, take Mira home. Keep the red channel clear. There are still young ones in the water.',{bg:1,shake:true}]
 ]
}
function bellRows(){
 return [
  [4,'One pull opens the gate. The adults are circling out there. Give it everything you’ve got.',{pull:true,expression:'laughing',ok:'Ring the bell'}],
  ['Bell Square','The bell swings. The chain snaps. On the far bank a flock lifts off without its chicks.',{hush:true,shake:true}],
  [0,()=>firstMate()+' uncovers a brass plate under the rope. A wire leads to a battered distress recorder. The red light is still on.',{partner:originalMate(),expression:'guarded',ok:'Check the recorder'}],
  [4,'Wait. That’s Mum’s handwriting on the tape. The date… that’s the night her boat went down.',{expression:'hurt',ok:'Play the recording'}],
  ...wreckRows(),
  [4,()=> 'This brass nameplate fits your scarf pin, '+player()+'. Eight little gates. Every last one is stuck. Let’s start with ours.',{bg:2,chapter:'Bellhaven   /   Eight closed gates',pair:[4,0],expression:'resolved'}]
 ]
}
function festivalBell(){
 if(typeof Image!=='undefined'&&typeof crossingCinema!=='undefined')crossingCinema.prepare();
 const done=()=>{
  S.flags.rangBell=1;S.flags.emptyPlate=1;save();
  interact('friend')
 };
 reelStart('Bellhaven   /   High water',2,bellRows(),done,{opening:true,skip:done,ok:'Show Nell'});
 return true
}
function recallBell(){
 const end=()=>mode==='title'?titleScreen():journal();
 reelStart('Bellhaven   /   High water',2,bellRows(),end,{opening:true,skip:end,ok:'Return'})
}
function recogniseVale(){
 return [
  [18,'He checks every salvaged chart himself. Director Vale, these are the two I told you about.',{expression:'guarded'}],
  [15,()=>S.flags.shoreRescue?'Hello again. The knot’s holding, I see.':'You’re with the rescue crew, then.',{expression:'open'}],
  [4,'You knew those chicks were stranded. Why are your crews bolting the gates shut?',{pair:[4,15],expression:'angry'}],
  [15,'You saw a flock on the wrong bank. I saw the water reach the second step of your pier. Last time, we lost a ship.',{pair:[4,15],expression:'hurt'}]
 ]
}

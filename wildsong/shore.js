'use strict';
// The player can move before the first memory. Leave the lesson uncommitted
// until Chirrup actually appears, so a reload during the whistle is safe.
function firstShoreStep(){
 if(mode!=='map'||!bellCoast()||S.crests||S.flags.firstWild||S.flags.taught||
    has('meet')||S.steps<2||over.innerHTML||B||busy)return false;
 const target=onArrival;
 firstNotes=[];
 const start=()=>{
  S.tune=firstNotes.length===3?firstNotes.slice():motif().slice();
  S.flags.whistleMended=1;
  chapterState().continueTo=target||null;
  save();encounter(null,true)
 };
 const rows=[
  [15,'Sand in your whistle. There. Give your partner a three-note rescue call. Leave a gap for an answer.',
   {by:'A man on the quay',partner:S.starter,expression:'open',playCall:true,choices:[['Play my call',()=>{
     if(firstNotes.length!==3){toast('Choose three notes first.');return false}
     S.tune=firstNotes.slice();S.call=0
    }],['Borrow his tune',()=>{firstNotes=[5,4,1];S.tune=firstNotes.slice();S.call=1;whistle(firstNotes)}]]}],
  [0,()=>firstAnswer()+' The man knots your scarf with one gloved hand. A stranded chick answers from the rafters.',
   {partner:S.starter,pet:true,expression:'laughing',ok:'Look up'}]
 ];
 reelStart('Bellhaven   /   The first rescue',2,rows,start,{opening:true,skip:start});return true
}
function wreckRows(){
 return [
  ['Twelve years ago','Eight floodgates slammed shut. Captain Ada turned the Lark across the gap to keep the last one open.',{bg:1,chimes:true,transmission:true,chapter:'The Great Squall'}],
  [5,'Ada! Cut the line! If you keep towing us, you’ll go under too!',{bg:1,expression:'hurt'}],
  ['A voice through the rain','Orlo, take Mira home. Keep the red channel clear. There are still young ones in the water.',{bg:1,shake:true,notes:[784,659,440]}]
 ]
}
function bellRows(){
 return [
  [4,'One pull opens the gate. The adults are circling out there. Give it everything you’ve got.',{pull:true,expression:'laughing',ok:'Ring the bell'}],
  ['Bell Square','The bell swings. The chain snaps. On the far bank a flock lifts off without its chicks.',{hush:true,shake:true}],
  [0,()=> 'Your partner digs at a brass plate under the rope. A wire runs from it to a battered distress recorder.',{partner:originalMate(),expression:'guarded',ok:'Whistle'}],
  [4,()=>{whistle();return 'Wait. That’s Mum’s rescue call. I was a baby the night her boat went down.'},{expression:'hurt',ok:'Play the recording'}],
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
  [15,'Hello again. The knot’s holding, I see.',{expression:'open'}],
  [4,'You fixed the whistle. You knew those chicks were stranded. Why are your crews bolting the gates shut?',{pair:[4,15],expression:'angry'}],
  [15,'You saw a flock on the wrong bank. I saw the water reach the second step of your pier. Last time, we lost a ship.',{pair:[4,15],expression:'hurt'}]
 ]
}

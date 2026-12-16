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
  [15,'Here. Your whistle had a grain of sand in it. Play three notes for your friend. Leave a space. That’s how they know it’s their turn.',
   {by:'A man on the quay',partner:S.starter,expression:'open',playCall:true,choices:[['Play my call',()=>{
     if(firstNotes.length!==3){toast('Choose three notes first.');return false}
     S.tune=firstNotes.slice();S.call=0
    }],['Borrow his tune',()=>{firstNotes=[5,4,1];S.tune=firstNotes.slice();S.call=1;whistle(firstNotes)}]]}],
  [0,()=>firstAnswer()+' The man ties your scarf in a bow with one gloved hand. Someone in the rafters whistles back.',
   {partner:S.starter,pet:true,expression:'laughing',ok:'Look up'}]
 ];
 reelStart('Bellhaven   /   A space to answer',2,rows,start,{opening:true,skip:start});return true
}
function wreckRows(){
 return [
  ['Twelve years ago','Eight warning bells rang along the cliffs. A ninth answered from a boat with no bell.',{bg:1,chimes:true,chapter:'The Great Squall'}],
  [5,'Ada! Cut the line! If you keep towing us, you’ll go under too!',{bg:1,expression:'hurt'}],
  ['A voice through the rain','Orlo, when you see my little girl, tell her I heard her whistle. Tell her I whistled back.',{bg:1,shake:true,notes:[784,659,440]}]
 ]
}
function bellRows(){
 return [
  [4,'You get the end with the knot. Same as last year. Ready?',{pull:true,expression:'laughing',ok:'Ring the bell'}],
  ['Bell Square','The bronze swings. Nothing. Every bird in the rafters opens its beak at once. You can hear the wind moving through their feathers.',{hush:true,shake:true}],
  [0,()=> 'You try to sing your name, the way you do every year. Only air comes out. You can still whistle.',{partner:originalMate(),expression:'guarded',ok:'Whistle'}],
  [4,()=>{whistle();return 'I heard you. Wait. There’s another tune inside the bell. Mum used to play that one.'},{expression:'hurt',ok:'Put your ear to the bell'}],
  ...wreckRows(),
  [4,()=> 'Under the rope. An empty brass nameplate. See that nick? It fits your scarf pin, '+player()+'. We’ll find your voice too. I promise.',{bg:2,chapter:'Bellhaven   /   The empty plate',pair:[4,0],expression:'resolved'}]
 ]
}
function festivalBell(){
 const done=()=>{
  S.flags.rangBell=1;S.flags.emptyPlate=1;save();
  interact('friend')
 };
 reelStart('Bellhaven   /   Festival morning',2,bellRows(),done,{opening:true,skip:done,ok:'Show Nell'});
 return true
}
function recallBell(){
 const end=()=>mode==='title'?titleScreen():journal();
 reelStart('Bellhaven   /   Festival morning',2,bellRows(),end,{opening:true,skip:end,ok:'Return'})
}
function recogniseVale(){
 return [
  [18,'I have to hand it over. He checks every jar himself. Director Vale, these are the two I told you about.',{expression:'guarded'}],
  [15,'Hello again. The knot’s holding, I see.',{expression:'open'}],
  [4,'You fixed the whistle. You showed us how to listen. Then you took the one voice we needed you to hear.',{pair:[4,15],expression:'angry'}],
  [15,'When the sea took my crew, I could still hear them calling for a week. The day I couldn’t was worse.',{pair:[4,15],expression:'hurt'}]
 ]
}

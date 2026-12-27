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
  ['Twelve years ago','All eight tide gates slam shut. Captain Ada jams her ship, the Lark, in the last one to hold it open.',{bg:1,gates:true,transmission:true,chapter:'The Great Squall'}],
  [5,'Ada! You’ve done it, we’re clear! Cut the line and come with us!',{bg:1,expression:'hurt'}],
  ['A voice through the rain','Take Mira home, Orlo. I’m turning round.',{bg:1,shake:true}]
 ]
}
function bellRows(){
 return [
  [4,'One pull opens the gate. Give it everything you’ve got.',{pull:true,expression:'laughing',ok:'Ring the bell'}],
  ['Bell Square','The bell swings. The chain snaps. Across the water a flock takes off, and its chicks can’t follow.',{hush:true,shake:true}],
  [0,()=>firstMate()+' noses a brass plate out from under the rope. Behind it is a battered recorder. Its red light is still on.',{partner:originalMate(),expression:'guarded',ok:'Check the recorder'}],
  [4,'That’s Mum’s writing. And that’s the date. The night she put you and me in the last lifeboat, and didn’t get in.',{expression:'hurt',ok:'Play the recording'}],
  ...wreckRows(),
  [4,'They always told us the storm took her. Nobody ever said she was safe. Nobody said she turned round.',{bg:2,chapter:'Bellhaven   /   Eight closed gates',pair:[4,0],reaction:1,expression:'hurt'}],
  [4,()=> 'I want to know who she went back for, '+player()+'. That plate matches your scarf pin, so I think it’s your question too. Coming?',{bg:2,pair:[4,0],reaction:1,expression:'resolved'}]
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
  [18,'That’s him. Director Vale. It’s his tower.',{expression:'guarded'}],
  [4,'You knew there were chicks out there when you shut the gates.',{pair:[4,15],expression:'angry'}],
  [15,'I knew there was a town behind them. The last time a gate stayed open, we lost a ship.',{pair:[4,15],expression:'hurt'}],
  [15,'You two were on the last boat, weren’t you? I’ve often wondered how you got on.',{expression:'guarded'}]
 ]
}

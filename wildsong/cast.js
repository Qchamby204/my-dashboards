'use strict';
// Use the same close-ups for conversations, menus and battle introductions.
// Only stage a full figure when the character occupies the walkable scene.
const roomFigure=id=>'<img src="'+travellerSrc(id)+'" alt="">';
const actingNotes=['open','guarded','hurt','angry','laughing','resolved'];
const closeups={
 0:['0-0','0-1',1,2,3,4],
 4:['4-0','4-1','4-2',5,6,'4-3'],
 5:['5-0',17,'5-1',18,19,20],
 10:[21,'10-0',22,23,24,29],
 15:[25,'15-0','15-1',26,27,28],
 18:[9,'18-0',10,11,12,30]
};
const portFaces=[48,57,66,75];
// Three supporting poses: determined, downcast, laughing. Zev and Su use
// the same numbered portraits as their introductions for their open pose.
const supportingCast=[8,9,11,12,13,14,27,29,43];
const playerArt=n=>typeof n==='string'?'faces/'+n+'.webp':'players/'+n+'.webp';
function lineReading(id,text,opts,bg){
 const explicit=actingNotes.indexOf(opts.expression);
 if(explicit!==-1)return explicit;
 // Preserve the original author-directed moods, including Mira's listening shots.
 if(opts.mood!==undefined){
  if(id===4)return [0,1,2,5][opts.mood]||0;
  if(opts.mood)return id===0?1:2
 }
 if(/keep away from|how dare|don’t you dare|you lied|you knew|you had no right|stop it!|leave (?:it|her|me) alone/i.test(text))return 3;
 if(/\bha ha\b|both of us fell|big one’s called Kip|goats forgive|sitting on the butter|couldn.t stop laughing|you cheated!|we used our elbows/i.test(text))return 4;
 if(/one more minute|another minute|her laugh|her voice|forgot how much|little rabbit|remember her|let me stay|mother.s voice|just one minute|crying|my daughter drew|whole song|forgive|for twelve years|twelve buns the night|i miss|i’m sorry|i thought i’d forgotten/i.test(text))return 2;
 // Island stories often put a joke or a confession inside a warning.
 if(/landed in a fruit stand|gloves off now|tried to punch a wave|even toast|pay his fare in pips|here for the maps|half the trouble|three warm noses/i.test(text))return 4;
 if(/chart case washed up empty|i went back for you|we lost the name|i told her it was nothing|it was a call for help|my ear against her coat/i.test(text))return 2;
 if(id===5&&(bg===1||/sorry|logbook|erased/i.test(text)))return 2;
 if(id===15&&/lost|mistake|wrong|whistle/i.test(text))return 2;
 if(/afraid|shake|shaking|squall|storm|lost|wreck|sable|hiding|what if|handwriting|hid |scared|wrong|contract|mum|mother|Ada|last night|watching|haven.t|orders|i can.t|i don.t know/i.test(text))return 1;
 if(/challenge|guard|heavy hit|battle|winner|beat you|crest|ready|promise|rematch|give me a reason|we’ll find|together|let’s race|hold this gate/i.test(text))return 5;
 if(id===10||id===15&&S?.crests>=2||id===18&&S?.crests<4)return 1;
 return 0
}
function castPortrait(face,line,opts,bg){
 const read=lineReading(face,line,opts,bg),local=portFaces.indexOf(face);
 if(read===4&&(local>=0||face===50))return playerArt(face+'-0');
 if(local>=0)return playerArt(33+local+(read===2?4:read===3||read===5?8:0));
 if(face===50)return playerArt(read===1||read===2?46:45);
 if(supportingCast.includes(face)){
  const extra=face===29||face===43;
  if(extra&&read===0)return playerArt(face===29?47:48);
  const stance=extra?0:1;
  return playerArt(face+'-'+[0,stance,2,stance,3,stance][read])
 }
 const changed=opts.changed??(face===4?S?.flags?.orisonFreed||S?.flags?.coda:
   face===5?S?.flags?.coda:face===26?S?.flags?.span7||S?.crests>=8:
   face===18?S?.flags?.trace7||S?.crests>=8:face===15?S?.crests>=8:false);
 if(face===26&&changed)return playerArt([15,13,14,16,15,16][read]);
 if(!closeups[face])return '';
 if(changed){
  if(face===4)return playerArt(read===1||read===2?8:7);
  if(face===5)return playerArt(read===4?19:20);
  if(face===15)return playerArt(read===2?31:S?.flags?.coda||read===0?32:28);
  if(face===18)return playerArt(30)
 }
 return playerArt(closeups[face][read])
}
// Start and slope of the scarf's lower seam in each 512px hero pose.
const scarfSeams=[
 [172,431,-8],[242,363,9],[202,447,-8],
 [197,438,-8],[188,445,-8],[190,443,-8]
];
function actorPicture(id,art,speaking=false){
 if(!art)return '';
 const cls=speaking?' class="speaking"':'';
 const stitches=id===0?Math.min(8,S?.crests||0):0;
 if(!stitches){
  // The Cinder Express portraits look to the left in the original artwork.
  const reverse=id>=66&&id<75&&art.startsWith('faces/')?' data-west':'';
  return '<img'+cls+reverse+' alt="" src="'+art+'">'
 }
 const pose=closeups[0].findIndex(key=>playerArt(key)===art);
 const [start,hem,slope]=scarfSeams[pose]||scarfSeams[0];
 const colours=['#b9ffed','#81cfed','#ffaa64','#bcf286','#ffed74','#dbf6ff','#b4a4ff','#fff3bd'];
 const seam=colours.slice(0,stitches).map((t,i)=>{
  const x=start+i*17,y=hem+i*slope;
  const mark='M'+x+' '+y+'l'+(slope>0?-3:3)+' -13';
  return '<path stroke="#541a2a" stroke-width="8" d="'+mark+'"/><path stroke="'+t+'" stroke-width="4.6" d="'+mark+'"/>'
 }).join('');
 return '<span class="sewnPortrait'+(speaking?' speaking':'')+'"><img alt="" src="'+art+'"><svg aria-hidden="true" viewBox="0 0 512 512" preserveAspectRatio="xMidYMax meet" stroke-linecap="round">'+seam+'</svg></span>'
}

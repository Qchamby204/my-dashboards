'use strict';
// Use the same close-ups for conversations, menus and battle introductions.
// Only stage a full figure when the character occupies the walkable scene.
const roomFigure=id=>'<img src="'+((typeof wildfrontVisual!=='undefined'&&wildfrontVisual.personUrl(id))||travellerSrc(id))+'" alt="">';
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
 if(/one more minute|another minute|her laugh|her voice|forgot how much|little rabbit|remember her|let me stay|mother.s voice|just one minute|crying|my daughter drew|whole crossing|forgive|for twelve years|twelve buns the night|i miss|i’m sorry|i thought i’d forgotten/i.test(text))return 2;
 // Island stories often put a joke or a confession inside a warning.
 if(/landed in a fruit stand|gloves off now|tried to punch a wave|even toast|pay his fare in pips|here for the maps|half the trouble|three warm noses/i.test(text))return 4;
 if(/chart case washed up empty|i went back for you|we lost the name|i told her it was nothing|it was a call for help|my ear against her coat/i.test(text))return 2;
 if(id===5&&(bg===1||/sorry|logbook|erased/i.test(text)))return 2;
 if(id===15&&/lost|mistake|wrong|signal/i.test(text))return 2;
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

// Rhea's compass, the pier lamp and the island florist's basket travel
// between the map, close-ups and gift films. Draw once at native scale.
const fieldGear=(()=>{
 const cache=new Map();
 const fits=/(?:^|\/)(travellers|faces)\/(22|46|54)(-0)?\.webp(?:\?|$)/;
 function equip(im,url){
  const match=url?.length<256&&fits.exec(url);
  if(!match||!im.naturalWidth)return im;
  const [,set,id]=match,face=set==='faces',key=set+id;
  if(cache.has(key))return cache.get(key);
  const frame=document.createElement('canvas');
  frame.naturalWidth=frame.width=im.naturalWidth;frame.naturalHeight=frame.height=im.naturalHeight;
  const c=frame.getContext('2d');
  if(!c||typeof Path2D==='undefined')return im;
  c.drawImage(im,0,0);c.lineJoin='round';c.lineCap='round';
  const ink='#491720',dark='#783023',cream='#fff4b6',gold='#f9b936';
  function paint(path,col,edge=ink,w=2){
   if(col){c.fillStyle=col;c.fill(path)}
   if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path)}
  }
  const shape=(d,...style)=>paint(new Path2D(d),...style);
  function disc(x,y,r,...style){
   const path=new Path2D();path.arc(x,y,r,0,2*Math.PI);paint(path,...style)
  }
  function grad(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
   return g
  }
  function at(x,y,scale,angle,f){
   c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);f();c.restore()
  }
  // The fingers grasp the equipment in front of the glass.
  function hand(path){
   c.save();c.clip(new Path2D(path));c.drawImage(im,0,0);c.restore()
  }
  function brass(y,h){return grad(y,h,cream,'#fdb73e','#a9471c',gold,'#ffeb9d')}
  function compass(){
   disc(0,-41,10,brass(-51,20));disc(0,-41,5,dark);
   disc(0,0,37,brass(-37,74));disc(0,0,32,'#802c20',dark,1);
   disc(0,0,30,grad(-30,60,'#19254a','#0e6874','#30bda8'),cream,1.8);
   for(let n=0;n<24;n++)at(0,0,1,n*Math.PI/12,()=>shape(n%3?'M0 -26v2':'M0 -27v5',null,cream,1.4));
   for(let n=0;n<8;n++)at(0,0,n%2?.59:.94,n*Math.PI/4,()=>{
    shape('M0 -24L5 0H-5Z',cream,null);
    shape('M0 -24L5 0H0Z',gold,null)
   });
   at(0,0,1,.58,()=>{
    shape('M0 -26L5 0L0 25L-5 0Z','#fffcc1',ink,1);
    shape('M0 -26L5 0H-5Z','#fd5243',ink,1)
   });
   disc(0,0,4,gold,ink,1.1);disc(-1,-1,1.8,cream,null);
   shape('M-25-10Q-23-17-15-22',null,'#ffffffaa',2.5)
  }
  function lamp(){
   disc(0,-42,12,brass(-54,24));disc(0,-42,7,dark);
   shape('M-32-24L32-24L26 30H-26Z',grad(-24,54,'#ed7412','#fff5a7','#f6a422'),ink,2.6);
   shape('M-28-20H28L25 11H-25Z',grad(-20,31,'#ffd543','#fff9c6'),null);
   shape('M-13-23L-9 30M13-23L9 30',null,dark,3);
   shape('M-13-23L-9 30M13-23L9 30',null,cream,1);
   shape('M-35-23L-12-40H12L35-23L32-19H-32Z',grad(-40,21,'#542337','#b23323','#ff7051'));
   shape('M-16-25L-6-38H6L17-25Z',brass(-36,13),dark,1);
   shape('M-34-24H34V-20H-34ZM-29 26H29V31L22 36H-22L-29 31Z',brass(25,12));
   disc(0,-31,4,'#37e7d0',dark,1.5);
   shape('M0-13L4-1L12 3L4 7L0 19L-4 7L-12 3L-4-1Z','#fffef2','#e47b24',1.4);
   for(const d of [-1,1])at(d*23,0,1,0,()=>{
    disc(0,0,2.1,cream,null);disc(0,8,1.9,cream,null)
   })
  }
  function bloom(x,y,q,bright){
   at(x,y,q,0,()=>{
    for(let n=0;n<6;n++)at(0,0,1,n*Math.PI/3,()=>{
     shape('M0 0C-17-8-1-23 6-11Q9-5 0 0',bright?grad(-15,15,'#fffde3','#fff0a4','#dda231'):grad(-15,15,'#ff9a73','#ff4224','#891729'),'#8f2727',1.1);
     shape('M-1 -13Q-6 -12 -4 -8',null,'#fffaecaa',1.5);
     shape('M0 -9L0 -2',null,'#72141966',.9)
    });
    disc(0,0,5,'#ffbb23','#902e20',1.4);disc(-1,-1,2,cream,null)
   })
  }
  if(id==='22'){
   if(face){
    c.beginPath();c.rect(0,0,423,404);c.clip();
    at(318,341,2.31,.06,compass);
    shape('M256 400Q281 394 294 382Q308 370 337 362Q354 358 349 397L329 405',null,ink,3);
    hand('M256 400Q281 394 294 382Q308 370 337 362Q354 358 349 397L329 405H256Z')
   }else{
    shape('M102 155L113 203L123 153L116 111H106Z',brass(115,78));
    disc(111,121,8,gold);disc(111,121,5,'#008d76',dark,1);disc(110,119,1.9,cream,null);
    shape('M105 132H117M104 136H119',null,dark,2);
    at(113,189,1,0,compass);
    hand('M79 140Q103 135 106 146L109 154L81 158ZM115 143Q125 133 137 147L134 157L114 151Z')
   }
  }else if(id==='46'){
   if(face){
    c.beginPath();c.rect(0,0,362,343);c.clip();
    at(277,295,2.57,.48,lamp)
   }
   else{
    at(169,121,1.15,.65,lamp);
    hand('M130 141Q139 139 146 144L154 148Q151 161 140 160Q132 160 128 153Z')
   }
  }else if(face){
   shape('M341 388L390 269',null,ink,25);shape('M341 388L390 269',null,'#48813e',17);
   shape('M338 384Q300 349 316 327Q350 342 338 384M372 404Q407 357 376 334Q359 376 372 404',grad(321,61,'#f6eb57','#4d933c','#15493e'));
   bloom(382,275,2.14,true);bloom(360,325,2.33,false);bloom(354,378,2.31,true)
  }else{
   shape('M113 143H178L170 185Q145 200 120 185Z',brass(144,47));
   shape('M111 143Q137 122 175 138Q184 151 152 157Q125 158 111 143',grad(133,25,'#c9de3f','#146754'));
   for(let n=0;n<4;n++)shape('M'+(116+2*n)+' '+(150+n*11)+'q30 13 '+(59-3*n)+' 0',null,dark,2);
   shape('M125 148L137 189M144 151L146 191M165 150L158 189',null,dark,2);
   for(const [x,y] of [[89,137],[170,109],[130,138],[149,136],[167,141]])bloom(x,y,.89,y%2)
  }
  cache.set(key,frame);return frame
 }
 // Portraits are shared by the conversation, postcard and errand screens.
 if(typeof document!=='undefined')document.addEventListener?.('load',e=>{
  const el=e.target,src=el.getAttribute?.('src');
  if(!src||src.length>=256||!fits.test(src))return;
  const frame=equip(el,src);
  if(frame===el)return;
  el.src=frame.portrait??=frame.toDataURL()
 },true);
 return {equip}
})();

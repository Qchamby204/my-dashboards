'use strict';
// Wind carries the little one until the next shelter. Every reachable
// square has a way home. Paths and hints use the same slide as the player.
const windBreaks=[
 [5,6,13],[0,3,14,19],[1,3,11,19],[2,6,17,19],
 [1,5,12,13,18],[0,5,6,9,17],[0,3,5,12,14],[2,6,9,11]
];
const familyLines=[
 'Chirrup drops the last crumb into a smaller beak. The little one offers a thread in return.',
 'Bubbler blows a tiny air pocket inside a bigger one. Two noses poke out of the top.',
 'Cindlet curls its tail around the little flame until both burn the same bright orange.',
 'Bambug turns a leaf upside down. There’s room under it for two, even with the rain.',
 'Coilbug taps a spark against the rail. A much smaller spark answers from underneath.',
 'Chillip pats down the snow. Two perfect little hollows, one inside the other.',
 'Hushlit dims its lantern. A tiny light held between two paws carries the tune instead.',
 'Helioryx bends its head. A second pair of antlers fits perfectly between the first.'
];
const breezeWords=['Down','Left','Up','Right'];
let nestTrip=null;
function glideEnd(i,start,d){
 if(!Number.isInteger(d)||d<0||d>3)return start;
 let k=start;
 const delta=[5,-1,-5,1][d];
 while(k!==4&&!(d===1&&k%5===0||d===3&&k%5===4)){
  const next=k+delta;
  if(next<0||next>=20||windBreaks[i].includes(next))break;
  k=next
 }
 return k
}
function glideHint(i,start){
 const ahead=[[start,[]]],visited=new Set([start]);
 for(const [at,steps] of ahead){
  if(at===4)return steps;
  for(let d=0;d<4;d++){
   const k=glideEnd(i,at,d);
   if(!visited.has(k)){ahead.push([k,steps.concat(d)]);visited.add(k)}
  }
 }
 return []
}
function visitNest(replay=false){
 if(!coastFree())return;
 if(!atSongNest()||!nestOpen())return almanac();
 if(has('nestSong')&&!replay)return nestReunion(false);
 const i=S.i,id=sideJobs[i][2];
 const keys=[1,2,0,3].map(d=>'<button type="button" id="gust'+d+'" onclick="sendBreeze('+d+')" aria-label="Blow '+breezeWords[d].toLowerCase()+'"><span aria-hidden="true">'+['↓','←','↑','→'][d]+'</span></button>').join('');
 modal(names[id]+'’s nest','<div class="windGame"><div class="windArt"><canvas id="gustBoard" width="850" height="790" aria-label="Guide the little one to the gold nest at the top right" onclick="tapBreeze(event)"></canvas></div>'+
 '<div class="windButtons"><p>Send a gust to slide the little one to its family. The plants and rocks stop it.</p>'+
 '<div id="glideText" role="status" aria-live="polite"></div><div class="gustKeys">'+keys+'</div>'+
 '<div class="gustTools">'+btn('Undo','rewindBreeze()','small')+btn('Reset','rewindBreeze(true)','small')+btn('Hint','guideBreeze()','small')+'</div></div></div>');
 nestTrip={i,id,space:15,steps:[],hint:-1,board:$('gustBoard')};refreshBreeze()
}
function canBlow(){
 return !!nestTrip&&nestTrip.i===S.i&&coastFree()&&atSongNest()&&nestOpen()&&$('gustBoard')===nestTrip.board&&!nestTrip.sliding
}
function tapBreeze(e){
 if(!canBlow())return;
 const b=nestTrip.board.getBoundingClientRect(),k=nestTrip.space;
 const x=Math.floor((850*(e.clientX-b.left)/b.width-25)/160),y=Math.floor((790*(e.clientY-b.top)/b.height-119)/160);
 if(x<0||x>4||y<0||y>3)return;
 const dx=x-k%5,dy=y-Math.floor(k/5);
 if((dx===0)===(dy===0))return;
 const d=dx>0?3:dx<0?1:dy>0?0:2;
 if(Math.abs(dx)+Math.abs(dy)*5<=Math.abs(glideEnd(S.i,k,d)-k))sendBreeze(d)
}
function refreshBreeze(){
 const s=nestTrip;
 if(!s)return;
 for(let j=0;j<4;j++){
  const b=$('gust'+j);b.disabled=glideEnd(s.i,s.space,j)===s.space;
  b.classList.toggle('showMe',s.hint===j)
 }
 const row=1+Math.floor(s.space/5),column=s.space%5+1;
 $('glideText').textContent=(s.hint>=0?'Try '+breezeWords[s.hint].toLowerCase()+' · ':'')+'Row '+row+', column '+column+' · '+s.steps.length+' gust'+(s.steps.length===1?'':'s');
 if(!s.board.getBoundingClientRect)return;
 if(!s.pics){
  s.pics=[artLoad('dawn/arena'+s.i+'.webp'),artLoad(regionalSprite('biomes'+[0,2,4,7,9,11,13,15][s.i])),artLoad(wildlingSrc(s.id))];
  for(const pic of s.pics)pic.onload=()=>{if(nestTrip===s&&!s.sliding)paintGust(s)}
 }
 paintGust(s)
}
function guideBreeze(){
 if(!canBlow())return;
 const s=nestTrip;
 s.hint=glideHint(s.i,s.space)[0];refreshBreeze()
}
function rewindBreeze(all=false){
 if(!canBlow())return;
 const s=nestTrip;
 if(all){s.steps=[];s.space=15}else if(s.steps.length)s.space=s.steps.pop();
 s.hint=-1;refreshBreeze()
}
function sendBreeze(d){
 if(!canBlow()||!Number.isInteger(d)||d<0||d>3)return;
 const s=nestTrip,from=s.space,to=glideEnd(s.i,from,d);
 if(to===from)return;
 s.sliding=true;s.hint=-1;
 tone(sealSong[s.i][d],.27,.047);
 const arrive=()=>{
  if(nestTrip!==s)return;
  s.sliding=false;
  if(!canBlow())return;
  s.steps.push(from);s.space=to;
  if(to===4){
   const fresh=!has('nestSong');
   nestTrip=null;
   if(fresh){flag('nestSong');S.items.prism++;save()}
   song(sealSong[s.i]);nestReunion(fresh,s.steps.length)
  }else refreshBreeze()
 };
 if(motionLow||quick||!s.pics||typeof requestAnimationFrame!=='function')return arrive();
 const start=performance.now();
 function glide(t){
  if(nestTrip!==s)return;
  const p=lim((t-start)/290,0,1);
  paintGust(s,to,p);
  if(p<1)requestAnimationFrame(glide);else arrive()
 }
 requestAnimationFrame(glide)
}
function nestReunion(fresh,count){
 const i=S.i,id=sideJobs[i][2];
 modal('Together again','<div class="weatherBook"><div class="kinPair" style="background-image:url(dawn/arena'+i+'.webp)">'+img(id)+img(id)+'</div><h3>'+names[id]+' · '+skyName(nestHours[i])+'</h3><p>'+familyLines[i]+'</p>'+
 (fresh?'<b>+1 Prism chime · '+nestTotal()+' of 8 families</b>':'')+
 (count?'<small>'+count+' gusts · '+(count===glideHint(i,15).length?'Shortest route!':'Try for '+glideHint(i,15).length)+'</small>':'')+
 (nestTotal()===8?btn('Hear the island chorus','islandChorus()','sea'):'')+
 btn('Back to the harbour','closeUI()','primary')+btn('Play again','visitNest(true)','small')+'</div>')
}
// The visible board and the touch target use a single 850 × 790 space.
function paintGust(s,to=s.space,t=0){
 const z=s.board.getContext('2d'),[view,rock,animal]=s.pics;
 const px=k=>105+k%5*160,py=k=>199+Math.floor(k/5)*160;
 const ink=gladeLight[s.i],night='#081b35';
 function rect(x,y,w,h,r,col){
  z.fillStyle=col;z.beginPath();z.roundRect(x,y,w,h,r);z.fill()
 }
 function sprite(pic,x,y,w,h,mirror=false){
  if(!pic.naturalWidth)return;
  const f=Math.min(w/pic.naturalWidth,h/pic.naturalHeight);
  const sw=pic.naturalWidth*f,sh=pic.naturalHeight*f;
  z.save();z.translate(x,y);if(mirror)z.scale(-1,1);
  z.fillStyle='#09173380';z.beginPath();z.ellipse(0,-4,sw*.47,14,0,0,7);z.fill();
  z.drawImage(pic,-sw/2,-sh,sw,sh);z.restore()
 }
 z.fillStyle=night;z.fillRect(0,0,850,790);
 if(view.naturalWidth)z.drawImage(view,-103,0,1056,790);
 const wash=z.createLinearGradient(0,50,0,790);wash.addColorStop(0,'#06193833');wash.addColorStop(1,'#021633a0');z.fillStyle=wash;z.fillRect(0,0,850,790);
 z.font='bold 37px Nunito';z.textAlign='center';z.lineWidth=10;z.strokeStyle=night;
 z.strokeText(areas[s.i].n+'  ·  '+skyLabels[s.i][nestHours[s.i]],425,75);z.fillStyle='#fff1c3';z.fillText(areas[s.i].n+'  ·  '+skyLabels[s.i][nestHours[s.i]],425,75);
 const ways=new Map();
 if(!s.sliding)for(let d=0;d<4;d++){
  const end=glideEnd(s.i,s.space,d);
  for(let k=s.space;k!==end;){k+=[5,-1,-5,1][d];ways.set(k,[d,end===k])}
 }
 for(let k=0;k<20;k++){
  const x=px(k),y=py(k),block=windBreaks[s.i].includes(k),mark=ways.get(k),hint=mark&&s.hint===mark[0];
  rect(x-76,y-70,152,151,26,'#051932b0');
  rect(x-76,y-76,152,151,25,k===4||hint?'#ffdd77':mark?'#b7ffec':block?'#647886':'#c2e4fd6b');
  rect(x-72,y-72,144,143,23,k===4||hint?'#885129':block?'#182938':mark?'#166779':'#173850bc');
  if(block)sprite(rock,x,y+56,140,151);
  if(k===4){
   z.strokeStyle='#ffe285';z.lineWidth=6;z.beginPath();z.ellipse(x,y+49,60,18,0,0,7);z.stroke();
   sprite(animal,x,y+52,114,95);
   z.fillStyle='#fff8c0';z.font='bold 26px Nunito';z.fillText('HOME',x,y-44)
  }else if(mark){
   z.save();z.translate(x,y);z.rotate([Math.PI/2,Math.PI,-Math.PI/2,0][mark[0]]);
   z.strokeStyle=hint?'#ffed96':mark[1]?'#fffbe7':'#c4f8ff91';z.lineWidth=mark[1]?13:7;z.lineCap='round';z.lineJoin='round';
   z.beginPath();z.moveTo(-11,-23);z.lineTo(13,0);z.lineTo(-11,23);z.stroke();z.restore()
  }
 }
 const q=t*t*(3-2*t),x=px(s.space)*(1-q)+px(to)*q,y=py(s.space)*(1-q)+py(to)*q;
 const halo=z.createRadialGradient(x,y,8,x,y,84);halo.addColorStop(0,ink);halo.addColorStop(1,ink+'00');z.fillStyle=halo;z.fillRect(x-86,y-86,172,172);
 sprite(animal,x,y+49-23*Math.sin(q*Math.PI),112,106,to>=s.space)
}

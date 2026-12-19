'use strict';
// Rue’s eight folded letters can be found in any order. Their spurs start on
// established trails, so no mount or quest flag is needed off the south bank.
const kiteFlights=[
 [3,[[22,78],[14,78],[14,74],[8,74]],'Follow the sunset beyond the trail kitchen. Take the little path that bends north and then west again.','The extra passenger','Rue, one of the platform birds missed the flock. It gets halfway across the rails, looks down and walks the rest. Dad gave it a ticket. It’s been sitting on the ticket for two days.'],
 [4,[[136,60],[144,60],[144,54],[149,54]],'Take the east path from the tide gates. Turn north at the edge of the loop and look for a spur out to sea.','Window seat','Vesper, let it have the window. Flying’s easier if the ground is already going very fast underneath you. Also, please measure it for a little hat.'],
 [3,[[16,95],[16,100],[7,100]],'Follow the loop southwest of the ranger lodge. Keep going south at the corner, then head towards the sunset.','The conductor','Rue, the hat fits. He stood at the carriage door this morning and wouldn’t let anybody in until they’d shown him a ticket. You’d have been proud.'],
 [2,[[99,38],[99,30],[105,30]],'Behind the Elder Archive a narrow trail leads north towards the river. Follow its bend towards sunrise.','Under the brim','Vesper, that little feather you sent was blue when I shut the curtains. Did you know your conductor glows in the dark?'],
 [4,[[113,79],[113,82],[113,91],[106,91],[106,99]],'From the circuit tower, head south past both crossroads. When the road hooks west, follow it to the very end.','A signal','Rue, there was a blackout in the long tunnel. He sat on my shoulder so I could check the tickets. On the way out, a hundred blue lights came on in the trees.'],
 [5,[[144,13],[149,13],[149,7]],'Beyond the river, walk east from the keeper’s hall, past Supplies. Climb the last spur above the snow line.','The waiting room','Vesper, it’s his flock. They’ve come back for him. I can hold a kite steady alongside the last carriage if you can open that window.'],
 [3,[[17,67],[9,67],[9,61],[6,61]],'From the northwest corner of the lodge trail, head west across the water. Follow the narrow path around the bend.','Clear to leave','Rue, I opened the window. He put his hat on the sill and hopped onto the kite. I couldn’t watch the rest. Did he make it?'],
 [4,[[136,79],[145,79],[145,85],[150,85]],'At the southeast bend of the solar mirror trail, take the path east. Look below the last turn.','Return fare','Vesper, I cut the string a mile from shore. He flew the whole way. There’s a bird tapping at my window now, carrying a ticket with a tiny hole punched through it. Is yours missing a hat?']
];
const kitesFound=()=>areas.reduce((sum,_,i)=>sum+Number(has('paperKite',i)),0);
const wildGlowChance=()=>S.flags.nightMail||onMainland()&&has('paperKite')?2/85:1/85;
function kiteLink(){
 const i=S.i,done=has('paperKite');
 return '<button class="caseLine" onclick="kiteAlbum()">'+ico('post')+'<span>Letters on the wind<small>'+(done?'Letter saved • '+kiteFlights[i][3]:'Search '+wardNames(i)[kiteFlights[i][0]])+'</small></span>'+kitesFound()+'/8</button>'
}
function kiteAlbum(){
 const i=S.i,[j,_,hint]=kiteFlights[i],found=kitesFound();
 const stamps=areas.map((a,n)=>'<button '+(has('paperKite',n)?'onclick="readKite('+n+')"':'disabled')+'><img src="'+islandArt(n)+'" alt=""><span>'+(n+1)+' • '+a.n+'</span></button>').join('');
 const stop=['port','guild','worksite','station','winch','gym'][j];
 const directions=districtLocked(j)?'<small>Open the river crossing to reach this district.</small>':btn('Walk to '+wardNames(i)[j],"go('"+stop+"')",'small');
 const tip=has('paperKite')?'<p>Tap a stamp to reread a letter. Look for a gold kite on each island.</p>':'<div class="stack"><h3>'+wardNames(i)[j]+'</h3><p>'+hint+' Look for a gold kite with a red tail.</p>'+directions+'</div>';
 modal('Letters on the wind','<div class="stack"><div class="line"><h3>Rue &amp; Vesper</h3><b>'+found+' / 8</b></div>'+tip+'<div class="kiteAlbum">'+stamps+'</div><small>Each letter doubles the odds of finding a glowing wildling on that coast. Collect all eight to hear the last part of the story.</small>'+(found===8?btn(S.flags.nightMail?'Replay the night mail':'Read the last ticket','nightMail()','primary wide'):'')+btn('District map','coastChart()','small')+'</div>')
}
function takeKite(){
 const p=thingsMap.get('paperKite');
 if(!p||!onMainland()||has('paperKite')||Math.abs(p.x-S.x)+Math.abs(p.y-S.y)>1)return;
 flag('paperKite');S.items.prism+=2;save();nearby();song([494,659,740,988]);
 readKite(S.i,true)
}
function readKite(i,fresh=false){
 if(!has('paperKite',i))return;
 const [,,,title,note]=kiteFlights[i],final=kitesFound()===8&&!S.flags.nightMail;
 modal('Folded letter • '+(i+1)+'/8','<div class="stack"><article class="kiteLetter"><div class="kiteScape" style="background-image:url('+routeArt(i)+')"><img src="'+crestArt(i)+'" alt=""></div><small>'+areas[i].n+'</small><h3>'+title+'</h3><p>'+note+'</p><b>'+(i%2?'Rue':'Vesper')+'</b></article>'+(fresh?'<small>Two Prism crystals • Double the usual chance of glowing wildlings on this coast.</small>':'')+(final?btn('Read the last ticket','nightMail()','primary wide'):'')+btn('Letter album','kiteAlbum()','wide small')+btn('Keep exploring','closeUI()','wide small')+'</div>',fresh?closeUI:kiteAlbum)
}
function nightMail(){
 if(kitesFound()!==8)return;
 reelStart('Letters on the wind   /   Night mail',routeArt(7),[
  [36,'Hold the ticket up to the light. Look at the little holes along the edge. Eight stops. He punched every one.'],
  [38,'I kept his hat on the sill all winter. The first warm evening I heard this awful racket on the roof.'],
  ['At the station','Blue lights settle on every carriage. One by one, the birds fold their wings and walk in through the door.',{notes:[392,523,659,784]}],
  [38,'They’ve all brought tickets. Rue, we’re going to need more hats.']
 ],()=>{S.flags.nightMail=1;save();song([392,523,659,988]);msg('Night mail','You now have twice the usual chance of meeting glowing wildlings everywhere you travel.',closeUI,'Keep exploring')},{ok:'All aboard',exit:kiteAlbum})
}
// A two-tone paper sail, bent spars and a trailing ribbon mark an unclaimed letter.
function drawKite(t,x,y,u){
 const sway=Math.sin(t*.0025)*.14;
 c.save();c.translate(x,y);c.scale(u,u);c.lineWidth=.055;c.lineCap='round';
 const g=c.createRadialGradient(0,-1.15,0,0,-1.15,1.7);
 g.addColorStop(0,'#fff3aace');g.addColorStop(1,'#ffc75600');c.fillStyle=g;c.fillRect(-1.7,-3,3.4,3.6);
 c.strokeStyle='#743625';c.fillStyle='#a54920';c.fillRect(-.07,-.56,.14,.56);
 c.beginPath();c.moveTo(0,-.12);c.quadraticCurveTo(.16,-.5,-.07,-.84+sway);c.stroke();
 c.translate(0,-1.43+sway);c.rotate(.21+sway);
 c.beginPath();c.moveTo(0,.67);c.bezierCurveTo(.2,.95,.9,1.02,.94+sway,1.56);c.strokeStyle='#bc3633';c.lineWidth=.11;c.stroke();
 c.beginPath();c.moveTo(0,-.75);c.lineTo(.64,-.15);c.lineTo(0,.82);c.lineTo(-.64,-.15);c.closePath();
 c.fillStyle='#ffbb16';c.fill();c.strokeStyle='#592a24';c.lineWidth=.08;c.stroke();
 c.fillStyle='#fff4c3';c.beginPath();c.moveTo(0,-.7);c.lineTo(.57,-.15);c.lineTo(-.57,-.15);c.lineTo(0,.75);c.fill();
 c.beginPath();c.moveTo(0,-.56);c.lineTo(0,.43);c.moveTo(-.39,-.15);c.lineTo(.39,-.15);c.strokeStyle='#d95325';c.stroke();c.restore()
}

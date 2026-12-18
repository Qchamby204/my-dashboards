'use strict';
// Vault detours use existing landmarks. The crew can take over at any time.
// Only the family milestones persist, so neither a reload nor a side trip
// can re-issue a reward or leave the main quest waiting for a temporary UI.
const familyRoutes=[
 {id:10,title:'The red thread',start:'A Chirrup fled the flooded rafters. A loop of red thread is still caught on the last seal.',
  path:[
   ['underground','Wet thread runs under a floating plank. The closer you get, the harder the chick pulls.',['Pull it free','Sink the plank'],1,'The thread tightens around its foot. Take the weight off the loop.','The chick hops onto your sleeve. Its family is calling beyond the carving.'],
   ['mural','The little boat in the stone pivots on a nail. Three beaks poke out below its bow.',['Lift the bow','Lift the stern'],0,'The stern goes up and the bow presses down. Try the other end.','One bird slips out and steals your thread. All four tug on it until the knot comes loose.']],
  home:'Four Chirrup share one untidy nest above the bakery. The red thread still hangs from the sill.'},
 {id:20,title:'One bubble left',start:'A young Bubbler is sharing its last pocket of air with a trapped diver.',
  path:[
   ['mural','The diver scratched a spiral into the wall. A line of bubbles rises from its centre.',['Open the centre vent','Open the outer ring'],0,'The outer ring leads out to sea. Air rises through the middle.','Fresh air travels down the tube. A hand taps twice at the mineral pool.'],
   ['underground','The helmet is full of air again. Bubbler is still pinned by the hose, right beneath the brass buckle.',['Reel it in','Release the buckle'],1,'Pulling the hose tightens it across Bubbler’s back.','Bubbler pops free. The diver takes her first breath and blows a bubble back.']],
  home:'The divers leave their helmets on the pier. Bubbler fills each one with air before breakfast.'},
 {id:22,title:'The heat of a nest',start:'Three Cindlet have burrowed under the kiln. One is too cold to follow the others.',
  path:[
   ['spring','The water runs through two pipes. Frost coats one. The other fogs your compass.',['Fill the cold pipe','Divert the steam'],1,'The little one curls tighter. It needs warmth.','Steam thaws the grate. Three sets of hoofprints now lead to the pool.'],
   ['underground','The adults are across a wet ledge. Each time the smallest Cindlet steps on it, its embers go out.',['Lay dry kiln bricks','Wash the ledge'],0,'Another splash douses the embers. Find something warm and dry.','The runt trots over. By the third brick it has overtaken both siblings.']],
  home:'The kiln crew wake up to three warm bricks at the foot of every bunk.'},
 {id:30,title:'The green bridge',start:'A row of tiny Bambug is following a root that the sawmill cut in half.',
  path:[
   ['mural','An old route is carved under the bark. The tiny feet always follow the grain, even when it bends.',['Cut a straight notch','Trace the curve'],1,'They march straight past your notch. Look for the grain.','The path bends down towards the spring. The last Bambug is carrying an egg.'],
   ['spring','A leaf will float with one rider. The last two will not let go of each other.',['Send them together','Tie two leaves together'],1,'One leaf sinks under two. Give each rider its own leaf.','The leaves drift ashore side by side. A crack appears in the egg, then two whiskers.']],
  home:'A new line of leaves crosses the creek. Each one carries a Bambug egg.'},
 {id:34,title:'A break in the wire',start:'The mill has drawn a family of Coilbug into its return cable. They can only move between pulses.',
  path:[
   ['underground','The wire goes quiet after two flashes. A Coilbug lifts its front feet as the second flash fades.',['Wait for the gap','Move on the first flash'],0,'Its feet snap back onto the wire. Wait for both flashes to pass.','The first Coilbug rolls clear. Copper filings point up to the wall carving.'],
   ['mural','A copper loop circles the last Coilbug. The loop keeps carrying the same pulse round and round.',['Join the ends','Open the loop'],1,'The pulse makes another lap. Break the circuit.','The loop goes still. Its passengers emerge in a single, perfectly straight line.']],
  home:'A whole row of Coilbug lights the steps between the mill and the ferry.'},
 {id:28,title:'Under the ice',start:'A Chillip chick paddles beneath the ice. Its parents keep surfacing in the wrong air hole.',
  path:[
   ['spring','The chick taps from below. The echo is faint at the snowbank and sharp at the blue seam.',['Clear the blue seam','Dig at the snowbank'],0,'The taps have almost faded. Go where they sound closest.','The chick gets a breath. Two wakes follow it towards the carving.'],
   ['mural','Ice mirrors the old arrows. An arrow painted on the far side looks left from here.',['Turn right','Turn left'],0,'You bump the reflection with your mitten. Reverse the arrow.','Both parents come through the gap. One slides the chick between its feet.']],
  home:'The smallest Chillip slides down the pier between its parents. They take turns catching it.'},
 {id:32,title:'The false moon',start:'Hushlit follow the moon home. The tower has painted a second moon on the cavern roof.',
  path:[
   ['underground','Two moons hang over the water. Only one breaks into ripples when a drop falls.',['Follow the fixed light','Follow the ripples'],1,'The steady circle is paint. The real moon moves on the water.','The first Hushlit follows the reflection upstream. Its shadow slips behind the spring.'],
   ['spring','The adults gather in shadow. The little one shies away each time your lamp sweeps past.',['Lower the wick','Raise the lamp'],0,'The bright light sends the family back under the ledge.','In the dark, the smallest shadow finds a space between the other two.']],
  home:'On moonless nights Hushlit gather under the pier and guide the last ferry in.'},
 {id:45,title:'The last updraft',start:'An Aerieon has folded its wings around a brood of grounded chicks. The tower is drawing all the wind down.',
  path:[
   ['mural','An arrow marks the old air shaft. The upper vane points down. The lower vane is stuck pointing down too.',['Reverse the lower vane','Lock both down'],0,'The draught still pushes the chicks into the stone. Send the lower current up.','A feather rises. Only the water wheel at the mineral pool still turns against the wind.'],
   ['underground','Water pours onto the left paddle. The flock needs the wheel to turn the other way.',['Open the left sluice','Divert water right'],1,'The wheel spins faster in the same direction. Move the weight across.','The smallest chick folds its feet, opens its wings and climbs past the lantern.']],
  home:'Aerieon circle the lighthouse with their young. They leave one clear lane for Orison.'}
];
function guidedFamilies(){return familyRoutes.filter((_,i)=>has('familySafe',i)).length}
function familyAvailable(){
 return S.area==='vault'&&!has('familySafe')&&sealOrder().every(n=>has('seal'+n+'-'))
}
function familyStep(){return has('familyFound')?1:0}
function familyStop(){
 return familyAvailable()&&has('familyGuide')?familyRoutes[S.i].path[familyStep()]:null
}
function familyTask(){
 const stop=familyStop();
 return stop?'Guide '+names[familyRoutes[S.i].id]+' · '+(familyStep()+1)+'/2':''
}
function familyClue(){
 const f=familyRoutes[S.i],stop=familyStop();
 if(!stop)return '';
 return (familyStep()?f.path[0][5]:f.start)+' Go to the '+thingsMap.get(stop[0]).label.toLowerCase()+'.'
}
function familyLink(){
 const f=familyRoutes[S.i];
 if(familyAvailable())return btn(familyStop()?'Pause rescue · Keep progress':'Guide '+names[f.id]+' to safety','guideFamily('+!familyStop()+')','small sea');
 if(onMainland()&&(has('deep')||S.crests>S.i)&&!has('familySafe')&&!fieldTracking())return btn('Rescue '+names[f.id]+' · '+ch().vault,"go('vault')",'small sea');
 return ''
}
function guideFamily(start){
 if(mode!=='map'||B||busy||!familyAvailable()||saveChangedElsewhere)return;
 if(start)flag('familyGuide');else delete S.flags['familyGuide'+S.i];
 save();closeUI();hud();
 if(start)go(familyStop()[0],true);
 else toast('Rescue paused. Resume from the vault journal.')
}
function atFamilyStop(id){
 const stop=familyStop(),p=thingsMap.get(id);
 return stop&&stop[0]===id&&p&&Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1
}
function familyProblem(feedback=''){
 const f=familyRoutes[S.i],step=familyStep(),stop=familyStop();
 if(!stop||!atFamilyStop(stop[0]))return;
 const buttons=stop[2].map((label,n)=>btn(label,'familyAnswer('+[S.i,step,n].join(',')+')')).join('');
 modal(f.title,'<div class="stack"><small>'+names[f.id]+' · '+(step+1)+' of 2</small><p>'+stop[1]+'</p>'+
  (feedback?'<p role="status">'+feedback+'</p>':'')+buttons+familyLink()+'</div>')
}
function familyAnswer(isle,step,n){
 const stop=familyStop(),f=familyRoutes[S.i];
 if(!stop||mode!=='map'||B||busy||saveChangedElsewhere||isle!==S.i||step!==familyStep()||
    !atFamilyStop(stop[0])||!over.innerHTML.includes('familyAnswer('))return;
 if(n!==stop[3])return familyProblem(stop[4]);
 if(!step)flag('familyFound');
 else{
  flag('familySafe');delete S.flags['familyGuide'+isle];
  growBond(lead(),5);S.items.seed++;register(f.id,false);
  if(guidedFamilies()===8){S.items.prism+=8;S.flags.familyFleet=1}
 }
 save();hud();redrawCompass();
 const prize=step?'<p>'+name(lead())+' helped the family. You found a wake seed. '+(has('deep')?'':names[f.id]+' will help against the guardian. ')+
  'Look for '+names[f.id]+' in the grass by the harbour.</p><small>'+guidedFamilies()+'/8 families safe'+(S.flags.familyFleet?' · Eight prism chimes earned':'')+'</small>':'';
 msg(f.title,'<p>'+stop[5]+'</p>'+prize,step?closeUI:()=>go(familyStop()[0],true),step?'Back to the vault':'Follow the trail')
}
function familySupport(){
 if(B.kind!=='deep'||!has('familySafe'))return;
 B.h=Math.min(4,B.h+1);
 B.log=names[familyRoutes[S.i].id]+' lends one Harmony note. Guard a heavy hit!'
}
function reunionLine(){
 const count=guidedFamilies();
 if(!count)return [];
 const f=familyRoutes.find((_,i)=>has('familySafe',i));
 return [['The returning tide',count===8?'Eight families lead the way. At the very back, the little Chirrup from Bellhaven tugs on a red thread. Orison takes the other end.':f.home+' Your crew guided '+count+' of the eight families through the vaults.',{bg:2}]]
}

// One temporary second habitat per island. Neither route removes local
// residents, including the Voltridge branch exclusives or the pier guests.
const migrationRoutes=[
 {label:'High route',visitors:[267,228,202,214,146,273,206,194]},
 {label:'Sea route',visitors:[258,190,231,158,166,234,222,170]}
];
function passageLabel(){return migrationRoutes[S.patrolRoute]?.label||'Choose a patrol'}
function migratingGuest(i=S.i){
 if(!S.flags.coda||S.crests!==8||![0,1].includes(S.patrolRoute))return 0;
 return migrationRoutes[S.patrolRoute].visitors[i]
}
function passageReport(){
 const guest=migratingGuest();
 return guest?passageLabel()+' · Look for '+(bookSeen(guest)?names[guest]:bookId(guest))+' in the harbour grass on '+locationData().n+'. Switch patrols at Sunspire lighthouse.':'Choose a migration patrol at Sunspire lighthouse to bring visiting wildlings to all eight harbours.'
}
function chooseCrossingRows(){
 if([0,1].includes(S.firstPassage))return [];
 function choose(route){S.firstPassage=S.patrolRoute=route;save()}
 return [[4,'Your route brings different visitors to each harbour. We can trade patrols here after the rescue.',{choices:[
  ['Lead the flock',()=>choose(0)],['Pilot the shoal',()=>choose(1)]
 ]}]]
}
function canSetPassage(){
 return S.flags.coda&&S.crests===8&&S.i===7&&onMainland()&&mode==='map'&&!B&&!busy&&!reel
}
function changePassage(){
 if(!canSetPassage())return;
 const entries=migrationRoutes.map(({label,visitors},r)=>{
  const list=visitors.map((id,i)=>areas[i].n+' · '+(bookSeen(id)?names[id]:bookId(id))).join('<br>');
  return '<details><summary>'+label+' visitors</summary><p>'+list+'</p></details>'+
   btn(r===S.patrolRoute?label+' · On patrol':'Guide the '+label.toLowerCase(),'setPassage('+r+')','sea',r===S.patrolRoute)
 }).join('');
 modal('Migration patrols','<div class="stack"><p>Choose the route you guide. Each harbour gets one visiting species in the grass. Both routes stay open to the families.</p>'+entries+'</div>',visitLantern)
}
function setPassage(r){
 if(!canSetPassage()||saveChangedElsewhere||![0,1].includes(r)||!over.innerHTML.includes('setPassage('))return;
 S.patrolRoute=r;save();msg(passageLabel(),passageReport())
}

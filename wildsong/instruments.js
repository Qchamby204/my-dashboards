'use strict';
// Families share habits across branches. Keep the lookup names used by the
// journal and the guide. Individual temperaments are separate from these.
const fieldHabits={
 1:'tucks an acorn into your footprint and pats the soil flat.',
 4:'curls its flame around a cold pebble and rolls it into your palm.',
 7:'blows a bubble round a stranded shrimp and floats it back to sea.',
 10:'taps a floury beak on the bakery window. A heel of bread slides out.',
 12:'folds one ear over the other. A spark leaps across the gap.',
 14:'shakes a cloud of spores over an old stump. Little red caps push through.',
 16:'steps into your shadow and comes out under your pack.',
 18:'tries out a bigger shell, then goes back for the pebble in its old one.',
 20:'traps the last drops of a shower in a bubble for the walk home.',
 22:'rolls in cold ashes until a tiny flame peeks out.',
 24:'presses its fleece flat. A little cloud pops out on the other side.',
 26:'traces the stars in the dust and leaves a space for the moon.',
 28:'slides on its belly and brakes just short of your boots.',
 30:'freezes beside a bamboo stem. A sparrow lands on its head.',
 32:'tries on the face it sees in a puddle.',
 34:'winds the coil on its back by tumbling down a hill.',
 36:'rolls a grain of sand round the stone cup of its belly.',
 38:'warms the shady side of a stone and waves a lizard over.',
 40:'catches snow on its whiskers. One flake stays frozen until spring.',
 42:'spins a ring of petals round a sleeping bee.',
 43:'presses its arms into the sand and leaves a perfect blue star.',
 44:'lowers one edge of its shell to let a tired sailor climb aboard.',
 45:'dives through a break in the clouds and comes up behind its own shadow.',
 46:'winds its copper scales into a coil around a leaning tower.',
 47:'lets a gull steal a scrap, then steals it straight back.',
 48:'turns its golden mane east. The dew dries in a wide arc.',
 49:'tilts its crescent horns into a wave and splits it around a boat.',
 50:'spreads one wing over the crossing until every chick is safe.',
 51:'flashes its pearls in turn to guide a dinghy past the rocks.',
 52:'lowers a horn into molten glass and pulls out a shining staircase.',
 53:'braids its twin tails into a ribbon of green light over the harbour.',
 54:'folds a pocket of calm air around a boat in a squall.',
 55:'combs dew from its whiskers with a daisy stem.',
 58:'skims a wave and tucks both feet away before the spray can catch them.',
 61:'flashes its lantern twice. The street lamps blink on.',
 64:'sorts pink sand from white and dusts the pink across its cheeks.',
 67:'measures the tide against the newest ridge on its shell.',
 70:'balances a pearl in the curl of its tail and offers it to a hatchling.',
 73:'hides its hot quills before curling up beside you.',
 76:'skips across a pond and unfolds on the opposite bank.',
 79:'puffs a cloud of soot and vanishes. Two bright eyes give it away.',
 82:'tilts the leaf on its head to fill a thirsty flower.',
 85:'slips under a closed door and sends the key back on a breeze.',
 88:'blows a ring of steam and catches it on its spout.',
 91:'touches horns with the smallest calf and passes on a tiny spark.',
 94:'dives into a drift and comes up with a seed.',
 97:'nudges a loose piece of ice back into the gap under your boot.',
 100:'tucks itself into a coat pocket with one wing still sticking out.',
 103:'leaves a warm path through the river for a line of ducklings.',
 106:'lights the spots on its coat one by one as the stars come out.',
 109:'hides beneath a brass rim. Two round eyes peer out.',
 112:'turns its crown towards you. A tiny forest lies frozen in the amber.',
 113:'shakes a ripe apple loose and rolls it your way.',
 114:'opens its wings beneath the pier and lights the way to shore.',
 115:'lifts a coral branch to free a tangled fishing line.',
 117:'skips across seven waves and rests in the hollow of the eighth.',
 119:'balances a teacup on one arm while the others search for a saucer.',
 121:'dims its glow to let a lost member of the shoal catch up.',
 123:'brushes out a star on its back as a boat slips into harbour.',
 124:'melts the frost from a rail one warm footprint at a time.',
 126:'tilts a glass wing and paints your sleeve with squares of colour.',
 128:'coasts downhill and tilts into a turn at the last moment.',
 130:'nibbles a spyhole in an apple and watches the orchard.',
 132:'drops a glass feather where the last wagon left the rails.',
 133:'turns its acorn cap upside down and fills it with berries.',
 135:'sticks two feathers together with nectar and looks surprised.',
 137:'cradles a pearl under its chin until the tide turns.',
 139:'balances on its umbrella to keep both feet dry.',
 141:'lowers a flowering bough to lift a traveller across the river.',
 142:'curls up in an apple and leaves the stalk sticking out like a tail.',
 146:'folds a corner of its wing and rides the breeze back to its first roof.',
 150:'guides a little swarm away from the road with a flash of light.',
 154:'stands on tiptoe to see its mother above the tall grass.',
 158:'follows a drifting coral twig until it finds a place to plant it.',
 162:'wriggles into a spiral shell and tests the fit with a sideways dash.',
 166:'slides downhill on its belly and sends up a wall of snow.',
 170:'stamps a tiny ink spot on your map with a suction cup.',
 174:'leaves a sooty nose print on the warm glass of a kitchen window.',
 178:'sifts sand through the plates on its back in search of blue stones.',
 182:'draws its clockwork feet in tight to squeeze between the gears.',
 186:'holds a leaf over a small shoot until the downpour passes.',
 190:'tips a drop of rain off its leaf and springs through it.',
 194:'closes its ears around a petal to keep it warm.',
 198:'rubs its paws on a wool rug. Every loose hair stands on end.',
 202:'puffs its cheeks and sends a fallen leaf racing down the path.',
 206:'wraps its broad tail around a shivering friend.',
 210:'chases a silver thread all the way to the edge of the moonlit pool.',
 214:'splits a blue flame in two and lights both banks of the marsh.',
 218:'races a flash of lightning across the prairie.',
 222:'rolls a strawberry seed through the spiral of its shell before sleep.',
 225:'shakes a puff of flour out of its pastry folds.',
 228:'hovers over a flower, dusting the next blossom with pollen.',
 231:'wedges a claw into a reef crack and pulls out a stranded crab.',
 234:'opens its shell just enough to let in a sliver of moonlight.',
 237:'tips its eggshell helmet forward and charges a clump of grass.',
 240:'rubs its coal scales together until a new tunnel lights up ahead.',
 243:'tilts its wick to light the next paper boat before it drifts away.',
 246:'cups its paws over its nose to fake a snore. One eye stays open.',
 249:'rolls a charged acorn from cheek to cheek. Its whiskers bristle.',
 252:'bends a reed to the water and springs off before it snaps back.',
 255:'cracks a snowball in half to reveal a frozen plum.',
 258:'sets its sail fin to catch the wake of a ferry.',
 261:'rests its chin in the sun until the last icicle melts.',
 264:'hides a loose tooth under a flat stone and checks on it at dusk.',
 267:'unfolds one ear. A wish in faded ink runs along the crease.',
 270:'holds a ruby edge of its shell to the sun to check for cracks.',
 273:'follows your compass needle with one curious whisker.',
 276:'fans its blazing mane until the signal fire catches.',
 277:'scoops up a stranded boat and passes it from arm to arm.',
 278:'shakes molten glass off its wings. Black feathers land in the ash.',
 279:'sends a trail of flowers racing from root to root.',
 280:'catches a fork of lightning between its horns and holds it there.',
 281:'unfolds six wings and leaves a clear path through the snow.',
 282:'rocks a wooden boat between its wings until the last sailor falls asleep.'
};
const formHabits={
 2:'brushes brambles aside with its striped tail and waits for you to pass.',
 3:'lowers a flowering antler so a lost cub can climb down.',
 5:'turns a nest of warm eggs one at a time.',
 6:'angles a blade over the path to shield you from falling ash.',
 8:'stitches a row of bubbles around a sleeping shoal.',
 9:'hooks its tail under a stranded hull and lifts with the rising tide.',
 11:'ties a stolen red ribbon round the mast of a homebound boat.',
 110:'spreads its wings and brings the first light of dawn over the pier.',
 111:'lifts its head. Two stars above its eyes lead a boat through the dark.',
 164:'turns its stone ramparts into a harbour for a tiny crab.',
 165:'kneels in the surf. A colony of crabs streams out of its shell.',
 271:'tilts its shell to shade a rose in the hottest part of the day.',
 272:'bends its long neck and fills a courtyard with ruby light.'
};
function instrumentAction(id){
 return formHabits[id]||fieldHabits[ancestry(id)[0]]
}
function instrumentPanel(id){
 return '<div class="fieldHabit"><small>In the wild</small><p>'+names[id]+' '+instrumentAction(id)+'</p>'+
  btn(ico('team')+' Practise befriending','fieldPractice('+id+')','sea wide')+'</div>'
}
// A safe place to learn the very same body language used during a wild
// encounter. No inventory, battle, progress or random encounter state changes.
function fieldPractice(id,round=0,choice=-1){
 if(!bookSeen(id)||B)return;
 const count=trustApproaches.length;
 const trait=(newFriendTrait(S.nextCompanion||1,{id})+round*(count-1))%count,approach=trustApproaches[trait];
 const tell=approach.tells[(id+Math.floor(round/count))%approach.tells.length];
 const correct=choice===trait,answered=choice>=0;
 const options=[trait,(trait+1+round%2)%count,(trait+3+round%3)%count];
 const start=(id+round*2)%options.length;
 const action=k=>'fieldPractice('+id+','+round+','+k+')';
 const responses=options.map((_,j)=>{
  const k=options[(j+start)%options.length],a=trustApproaches[k];
  return '<button onclick="'+action(k)+'"'+(choice===k?' disabled':'')+'>'+trustIcon(a)+'<span>'+a.label+'</span></button>'
 }).join('');
 modal('Befriend practice','<div class="wildTrust">'+
  '<div class="trustVista" style="--view:url('+guideBackdrop(id)+')">'+
  '<div class="trustPose '+(motionLow?'':approach.id)+'">'+img(id)+'</div><p>'+
  (correct?approach.act+' '+names[id]+' '+approach.reply:tell)+'</p></div>'+
  (correct?btn('Try another encounter','fieldPractice('+id+','+(round+1)+')','primary'):'<div class="trustChoices" role="group" aria-label="How will you respond?">'+responses+'</div>')+
  '<p role="status">'+(correct?ico('heart')+' '+temperaments[trait].trait+' · '+approach.label:answered?approach.hint:'Practise freely. No items or battle turns needed.')+'</p>'+
  '<div class="trustAlt">'+btn('Back to entry','entry('+id+',true)','small')+'</div></div>',()=>entry(id,true));
 if(correct)cry(id,true)
}

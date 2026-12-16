'use strict';
// One observation for every root. Field guide, camp and combat share the
// family identity, even when a wildling takes a different evolution branch.
const instrumentBook={
 1:'rubs its leaf ears together to make the sound of the first drops of rain.',
 4:'hums through a little furnace in its throat. The flame changes colour on every note.',
 7:'cups its feathery gills to catch the tune of a boat beyond the horizon.',
 10:'taps a floury beak against glass until the baker taps back.',
 12:'holds its forked ears apart. A thin silver note rings between the prongs.',
 14:'flicks the gills of its mushroom cap, scattering spores in time.',
 16:'pulls a strand of shadow between its paws and plucks it like a bass string.',
 18:'tries pebbles in a hollow under its shell until one rattles in tune.',
 20:'stretches a bubble across its mouth and drums on it from inside.',
 22:'blows through the gaps in its ember quills. The ash dances in little rings.',
 24:'presses its fleece flat and lets out a long, woolly sigh of thunder.',
 26:'runs one feeler along the other, ticking off the stars in order.',
 28:'slides a flipper across a ridge of ice to make a little glissando.',
 30:'knocks its hollow bamboo knees together and waits for an answering woodpecker.',
 32:'taps a hairline crack in its porcelain cheek. The last note is a sigh.',
 34:'unwinds the spring beneath its copper shell one bright click at a time.',
 36:'rolls a grain of sand round the stone cup of its belly.',
 38:'stamps a tune with hot toes. The warmest stone makes the lowest note.',
 40:'sifts a snowflake through its whiskers, listening for a tiny hiss.',
 42:'spins until the petals at its ankles sing like the rim of a glass.',
 43:'presses eight ink cups to the ground, lifting them in pairs with a pop.',
 44:'plays back a sailor’s footsteps on the great drum of its shell.',
 45:'turns into the wind and lets it whistle through the tips of its wings.',
 46:'winds its copper scales into a coil. A low buzz travels up the tower.',
 47:'flicks the scraps under its chin and repeats the last note it heard.',
 48:'makes a sunrise chord by breathing across the gold reeds of its mane.',
 49:'tilts its crescent horns to catch the low part of an offshore storm.',
 50:'draws the sea into its heart. Every song begins in that one breath.',
 51:'rings the two pearls under its wings, one for the boat and one for home.',
 52:'strikes its horns together to hear whether the glass has cooled.',
 53:'braids its twin tails into a bow and draws it across the northern lights.',
 54:'folds a pocket of air under one wing and squeezes out a bell note.',
 55:'combs dew from its whiskers with a daisy stem. Each drop plinks.',
 58:'ruffles a fringe of soft down to practise the quietest possible drumroll.',
 61:'clicks the shutters on its lantern twice before the lamps come on.',
 64:'lets pink sand trickle across its cheek scales in a lazy shuffle.',
 67:'scrapes the ridges on its shell. Each tide has left a different pitch.',
 70:'balances a pearl in the curl of its tail and rolls out a lullaby.',
 73:'holds a pebble under its chin and hums until the stone hums too.',
 76:'claps its slate plates together once for each skip across a pond.',
 79:'pinches its beak to copy the last train whistle, even in its sleep.',
 82:'tilts the leaf on its head until raindrops drum right over each ear.',
 85:'presses its belly to the floor and whistles under a closed door.',
 88:'sends steam through its curled spout. The lid hops on the high note.',
 91:'bows its head to let the herd hear the hum between its horns.',
 94:'cups its ears round a seed and amplifies the sound of it landing.',
 97:'knocks an invitation on the ice with its chin, then turns an ear to it.',
 100:'sings into the warm fold of one wing to hear the echo all to itself.',
 103:'pipes a ribbon of steam through the notch in its fin.',
 106:'lights the spots on its coat as its little antlers chime in sequence.',
 109:'swings inside its bell. It uses the tip of one wing to soften the last toll.',
 112:'taps its amber crown and listens for birds from a forest long gone.',
 113:'shakes the apples caught in its fleece. The ripe ones make a deeper sound.',
 114:'unfolds a pleat of its wing and lets one lost voice slip out.',
 115:'rings the coral on its back with a passing wave, branch by branch.',
 117:'runs its fin tips over seven wave crests like the keys of a piano.',
 119:'balances its cup on a tentacle and taps the rim with another.',
 121:'pulses its glassy bell to send a bass note down the whole line of lights.',
 123:'brushes the stars on its back, leaving a rest where a ship came home.',
 124:'beats out the morning train schedule with warm paw pads on cold rails.',
 126:'fans its glass wings until each pane catches a different breeze.',
 128:'lets the spokes of its wheel pluck a blade of grass as it rolls.',
 130:'nibbles a new finger hole in its apple and blows across the stalk.',
 132:'runs its beak along the strings of its lyre feathers, looking for a goodbye.',
 133:'turns its acorn cap upside down and drums with two quick paws.',
 135:'sticks two feathers together with nectar and pulls them apart with a snap.',
 137:'rocks a moon pearl in the hollow of its throat, keeping time with the tide.',
 139:'stands perfectly still under its umbrella until the rain finds a rhythm.',
 141:'flexes a flowering bough. A hundred small seed pods sound together.',
 142:'curls up in an apple and purrs through the hollow where the core was.',
 146:'folds a wing into a paper reed and whistles through the crease.',
 150:'taps a pattern on its bright abdomen. The light hangs on a beat longer.',
 154:'mutes its little neck bell against its chest so only its mother can hear.',
 158:'sways its soft feelers against a coral branch to play a glassy scale.',
 162:'turns a spiral shell into the wind. The sea plays the pipes inside.',
 166:'shakes its nose to scatter a row of tiny ice bells across the sill.',
 170:'stamps an ink spot with a suction cup and listens for the hollow pop.',
 174:'twangs a sooty whisker against the warm glass of a kitchen window.',
 178:'tips sand down the tiles of its back like a miniature rain stick.',
 182:'sets its six clockwork feet ticking in pairs until the gears agree.',
 186:'saws a foreleg across the joints of its bamboo armour.',
 190:'flicks the last drop of rain on its leaf into a tiny, ringing dome.',
 194:'closes its ears around a petal and hums until the flower opens.',
 198:'pats a wool rug with its charged paws to coax out a crackling beat.',
 202:'puffs its cheeks and lets a pocket of warm air sing through its teeth.',
 206:'cups its single broad tail around a friend. Outside sounds fall away.',
 210:'plucks the silver thread tied to the moon and waits for the long reply.',
 214:'opens its beak just enough to split its blue flame into two whistling jets.',
 218:'strikes sparks with its hooves, always a beat ahead of its shadow.',
 222:'rolls a strawberry seed through the spiral of its shell before sleep.',
 225:'shakes flour out of its pastry folds. The crisp edges crackle softly.',
 228:'tunes its wingbeats to the nearest flower until the pollen lifts.',
 231:'snaps its tail in a reef crack and listens to the returning echoes.',
 234:'opens its shell a fraction to let a thread of moonlight ring between the halves.',
 237:'tips its eggshell helmet forward and taps it with a curious toe.',
 240:'rubs two coal scales together to keep the engine rhythm after the train leaves.',
 243:'tilts its wick and whistles through the loop of flame at its tip.',
 246:'cups its paws over its nose to make a convincing snore. One eye stays open.',
 249:'rolls a charged acorn from cheek to cheek. The pitch rises with the glow.',
 252:'plants one foot on a reed and lets the other end beat the pond.',
 255:'drums on a snowball with a hidden fruit centre. A dull thud means lunch.',
 258:'sets its sail fin humming in the narrow wake of a ferry rope.',
 261:'swings the ice bell under its chin, stopping just before the clapper freezes.',
 264:'taps a loose tooth against the next one, saving the gap for a rest.',
 267:'crinkles its folded ears to read an old wish aloud.',
 270:'clicks a ruby edge of its shell against each bright pebble it passes.',
 273:'follows the compass needle with a whisker until both vibrate as one.',
 276:'shakes its mane into a blazing fan that roars like a lamp being lit.',
 277:'passes a sunken bell from arm to arm, counting eight beats under water.',
 278:'beats its molten wings together and sheds a shower of glass notes.',
 279:'lowers its roots into the earth to pass a chord from tree to tree.',
 280:'strikes a fork of lightning between its horns and holds the thunder there.',
 281:'opens six wing shutters in turn to let the night wind play a scale.',
 282:'rocks a wooden boat between its wings, singing through the seams in the hull.'
};
function instrumentAction(id){
 switch(id){
  case 164:return 'lifts one claw to stop a stone pipe. The next note drops an octave.';
  case 165:return 'leans into the breakers and plays seven stone pipes with a single wave.';
  case 271:return 'tilts its shell so the wind can play the petals of a crystal rose.';
  case 272:return 'stretches its long neck to ring the bells beneath its rose window.';
 }
 return instrumentBook[ancestry(id)[0]]
}
function instrumentPanel(id){
 const phrase=familyCall(id);
 return '<div class="instrumentNote"><p>'+names[id]+' '+instrumentAction(id)+'</p><button class="btn sea wide" aria-label="Play the family call" onclick="rehearseFamily(this,'+id+')">'+ico('note')+' Family call '+phrase.map(n=>'<b>'+pipeNames[n]+'</b>').join('')+'</button></div>'
}
function rehearseFamily(el,id){
 if(!bookSeen(id))return;
 voiceMotion(document.querySelector?.('.entryScene .resting'),'sing',910,familyCall(id)[2]);
 const phrase=familyCall(id),notes=el.querySelectorAll('b'),take=String(Number(el.dataset.take||0)+1);
 el.dataset.take=take;whistle(phrase);
 notes.forEach((node,i)=>{
  const light=v=>{if(el.dataset.take===take)node.classList.toggle('lit',v)};
  light(false);setTimeout(()=>light(true),i*190);setTimeout(()=>light(false),i*190+185)
 })
}

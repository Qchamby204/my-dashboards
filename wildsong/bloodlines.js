'use strict';
// Island, affinity and thresholds, then one name, technique, effect and field note per stage.
// Keep row order stable. The first 141 numbers belong to earlier journeys.
const longLines=[],bloomIndex={},freshDex=[];
function familyRow(isle,t,levels,stages){
 const first=142+freshDex.length;
 if(stages.length!==levels.length+1)throw Error('Family length at '+first);
 const f={first,isle,t,levels,count:stages.length,slot:longLines.filter(r=>r.isle===isle).length};
 longLines.push(f);
 stages.forEach((r,j)=>{
  const [n,move,fx,story]=r.split('|'),id=first+j;
  const last=j===levels.length;
  const power=(last?(levels.length===3?83:78):[41,54,68][j])+(id%5)-2;
  freshDex.push({id,n,t,move,fx,story,power,isle,level:levels[j],tier:j});
  bloomIndex[id]=f
 })
}
familyRow(0,1,[9,20,36],[
 'Piplet|Seed nibble|drain|It naps in the hollow of an apple and rolls downhill for breakfast.',
 'Pippaw|Pip skip|swift|Tiny green prints appear on bakery windows just before dawn.',
 'Russetail|Orchard lash|slow|It braids fallen vines into swings for the younger Piplet.',
 'Pomaraja|Bough parade|drain|Once a year its tail blooms overnight. Entire orchards follow by morning.'
]);
familyRow(0,4,[11,23,39],[
 'Foldit|Paper hop|swift|It folds itself flat to slip under the door on a windy night.',
 'Kitern|String snip|lucky|A red thread keeps it close to the first roof it ever saw.',
 'Vanelle|Silkstream|purge|Her flight paths spell the names of missing fishermen.',
 'Pennarion|Sky pennant|swift|At the first gale its streamers stretch from the lighthouse to the harbour wall.'
]);
familyRow(4,5,[33,42,54],[
 'Flicket|Blink code|stun|One short flash is a greeting. Two mean its feet are stuck again.',
 'Amperbee|Amber sting|lucky|Its amber tail stores the crackle of a wool blanket.',
 'Vespulse|Pulse comb|rally|The hum of its wings restarts stopped clocks.',
 'Impervolt|Hive tempest|stun|A throne of crackling cells forms around it when the hive is in danger.'
]);
familyRow(0,9,[12,26,42],[
 'Tinkalf|Herd warmth|mend|It can follow its mother’s scent across three islands.',
 'Bellox|Close ranks|guard|At dusk the herd forms a circle around the youngest calves.',
 'Carillox|Bronze charge|rally|The whole herd can shelter behind its great bronze horns.',
 'Aurebull|Jubilee toll|bold|It rang in the first sunrise after the Squall. No one had slept for six nights.'
]);
familyRow(1,3,[15,25,40],[
 'Nuvi|Foam pearl|slow|This tiny sea slug paints a silver line around its favourite pool.',
 'Plumibranch|Fan tide|mend|Its plumes wave even when the tide stands still.',
 'Reefurl|Reef ribbon|hex|For every birthday it grows another curl of coral.',
 'Thalassail|Reef procession|purge|Schools of fish follow the living reef on its back between warm seas.'
]);
familyRow(1,6,[16,27,43],[
 'Crumbit|Sand scoop|guard|It tries on every stone on the beach before choosing a shell.',
 'Gemmit|Crystal pinch|lucky|It rents its old shell to a smaller crab for a single pebble.',
 'Forticlaw|Rampart snap|guard|It traded a perfectly good geode for a shell with room for two.',
 'Cragellan|Granite tide|bold|At low tide a whole colony of tiny crabs marches out of the spires on its back.'
]);
familyRow(5,7,[39,47,56],[
 'Sleeti|Cold nose|slow|One sneeze leaves tiny snowflakes on the inside of the window.',
 'Floefer|Snow roll|swift|It polishes its belly on the fastest ice chutes.',
 'Glaurion|Ice bellow|rally|Its call is so deep that bubbles rise from the sea floor.',
 'Borealord|Polar edict|slow|Icebergs tilt like bows when the great sea lion lifts its crown.'
]);
familyRow(1,8,[17,29,44],[
 'Inkle|Ink dot|hex|A nervous Inkle hides behind a spot much smaller than itself.',
 'Veilfin|Night screen|guard|It signs its name in ink on the underside of boats.',
 'Cuttleshade|Violet snare|drain|It keeps silhouettes of old friends in the folds of its mantle.',
 'Noctilim|Midnight bloom|hex|Its great cape unfurls and the reef falls silent as if the sun had set.'
]);
familyRow(2,2,[21,31,45],[
 'Ashkit|Soot swipe|burn|It leaves a whiskered smudge on every warm window.',
 'Emberlyn|Cinder pounce|swift|It follows the coal train, chasing the sparks from its funnel.',
 'Tigrisear|Furnace claw|rally|Its stripes glow white when someone steps between it and its cub.',
 'Vulcaraj|Caldera roar|bold|Its roar parts the lava, leaving a road of cooling black glass.'
]);
familyRow(2,6,[22,35,49],[
 'Gritlet|Dust tail|slow|Its tiny back plates collect sand wherever it sleeps.',
 'Mesaurn|Mesa roll|guard|Layers of red and ochre record each winter it survived.',
 'Bastiodune|Quarry quake|purge|Birds nest in the shaded arches between its spines.',
 'Citadune|Walking keep|guard|A lost city was found when a mountain stood up to drink.'
]);
familyRow(2,5,[23,33,47],[
 'Coglet|Ratchet|lucky|Each of its six feet ticks at a slightly different speed.',
 'Pinionyx|Copper clamp|slow|It steals brass buttons to repair its wings.',
 'Arclamp|Dynamo drive|stun|The miners dim their lamps when a swarm takes flight.',
 'Dynamant|Grid surge|rally|Two great horns turn in opposite directions to feed a sleeping power grid.'
]);
familyRow(3,1,[27,37,50],[
 'Shootik|Leaf nick|swift|It rocks back and forth pretending to be bamboo.',
 'Frondit|Reed parry|guard|Sharp leaves open like fans at the sound of running water.',
 'Orchantis|Orchid feint|lucky|It practises its footwork on the tips of orchid petals.',
 'Verdishogun|Thousand leaves|purge|One sweep of its arms sends the whole canopy spinning into the air.'
]);
familyRow(3,3,[28,38,51],[
 'Plippet|Raindrop|mend|It lives in the last drop of rain caught in a folded leaf.',
 'Spraypad|Spring leap|swift|Each hop fills a new footprint with water.',
 'Mistcroak|Mist snare|slow|It can hold its breath for the length of a summer storm.',
 'Cascadron|Undercurrent|drain|It hollows a den in the cliff behind a waterfall. The floor is always dry.'
]);
familyRow(3,9,[29,41,53],[
 'Mimibud|Bud light|mend|At night it closes its ears around the brightest petal.',
 'Petaline|Petal twirl|lucky|It hops from blossom to blossom without bending a stem.',
 'Lopalia|Prism hop|swift|Its jewelled ears shine through the mist like two small moons.',
 'Magnalune|Garden aurora|mend|When it lands, every unopened bud in the valley turns toward the moon.'
]);
familyRow(4,5,[34,43,55],[
 'Zappit|Static paw|stun|Its tiny paws stick to the wool rugs in the windmill.',
 'Kilolynx|Spark sprint|swift|It leaves sparks suspended in the air after a dash.',
 'Thundrel|Arc fang|lucky|The gap between its fangs measures the strength of a storm.',
 'Voltraith|Storm pursuit|bold|A single lightning bolt is enough for it to cross the prairie in three strides.'
]);
familyRow(4,4,[34,45,57],[
 'Wispip|Static lift|rally|It sleeps in the warm pocket of air behind a windmill sail.',
 'Swoopet|Wind cut|swift|It skims so low the wheat parts beneath it.',
 'Skyreel|Vortex wing|slow|Sailors watch the loops in its flight to predict a squall.',
 'Aerocrest|Blue cyclone|purge|It catches a storm in its wings and sets it down in an empty valley.'
]);
familyRow(5,7,[40,48,58],[
 'Frostell|Rime kiss|slow|Its whiskers freeze into little stars on frosty mornings.',
 'Snovel|Ice burrow|guard|It digs tiny tunnels under the ice to keep its tail dry.',
 'Glissara|Snow veil|swift|It throws its tail over a campsite at dusk. Even the wind has to whisper.',
 'Nivaryn|Winter regalia|slow|It wears the first snowfall of every winter in a crown of blue glass.'
]);
familyRow(6,8,[44,50,57],[
 'Moondi|Silk knot|slow|A loop of silver silk keeps it tied to the moon.',
 'Shroudel|Silk shroud|guard|It weaves the last light of dusk into a soft cocoon.',
 'Vesperlace|Lunar dust|hex|A pair of moon markings opens like eyes on its wings.',
 'Lunachrys|Phantom loom|drain|Its wings embroider the dreams of everyone sleeping below.'
]);
familyRow(6,8,[45,52,59],[
 'Cawisp|Wick peck|swift|A blue flame follows its beak around the marsh.',
 'Murkmantle|Mourning cry|hex|Its feathers leave blue trails on moonless nights.',
 'Spectrook|Ghost gale|purge|A glowing mask keeps the marsh lights from stealing its voice.',
 'Corvathane|Pale procession|bold|A hundred will-o’-the-wisps rise behind the masked lord of the fen.'
]);
familyRow(7,9,[50,55,60],[
 'Soltrot|Dawn step|mend|It wakes just early enough to outrun its shadow.',
 'Daymane|Daybreak|rally|Its first pair of wings appears when it gallops into a sunrise.',
 'Helioste|Solar stride|swift|It can carry a traveller across a sea of clouds.',
 'Equinoxis|Sixfold dawn|purge|All six wings open on the longest day and the sun hangs still above the sea.'
]);
familyRow(0,1,[11,24],[
 'Pipslug|Pip toss|lucky|A berry grows on its back for every garden it visits.',
 'Jamcoil|Sugar trail|slow|Gardeners follow its sticky tracks to the ripest fruit.',
 'Berricade|Orchard spiral|guard|Its shell houses a tiny orchard. Finches nest between the leaves.'
]);
familyRow(0,2,[10,22],[
 'Pufflour|Flour sneeze|slow|Bakers dust the floor to see where the paw prints lead.',
 'Bunhound|Oven sprint|swift|A warm nose under a damp tea towel gets the dough rising.',
 'Briochie|Golden crust|burn|The rings in its mane turn crisp just as the first loaf is ready.'
]);
familyRow(3,4,[29,40],[
 'Minwhirr|Needle gust|swift|It hovers so still that pollen collects on its head.',
 'Plumint|Mint breeze|mend|You can smell it three heartbeats before you hear it.',
 'Quetzelle|Emerald slipstream|rally|Its tail draws a green ribbon across the forest each spring.'
]);
familyRow(1,3,[17,30],[
 'Shrimbit|Bubble jab|swift|A snap of its tail sends it backwards into a safe crack in the reef.',
 'Prawnguard|Rip curl|guard|It fits old shells over its claws before a storm.',
 'Lobstral|Breaker claw|stun|Its two claws strike a beat apart. The second wave breaks the first.'
]);
familyRow(1,9,[16,29],[
 'Clammie|Pearl wink|lucky|It traps one glimmer of moonlight every night.',
 'Opaline|Iris shell|guard|Divers used to mistake the lights on its rim for the surface.',
 'Nautilume|Prism well|drain|Each chamber holds the colour of a sea it crossed.'
]);
familyRow(4,6,[34,46],[
 'Pebblet|Gravel roll|bold|It keeps a little piece of its eggshell as a helmet.',
 'Shaleback|Shale stack|guard|Its back plates grow in thin layers after each rain.',
 'Basalodon|Caldera club|stun|A single sweep of its tail can open a spring in bare stone.'
]);
familyRow(2,2,[23,35],[
 'Coalbit|Cinder dig|swift|It sleeps in pockets of warm coal left by the last train.',
 'Sootunnel|Bellows|rally|It vents a cloud of soot before a new tunnel opens.',
 'Magmole|Mantle drill|burn|The inside of its tunnel cools into a perfect tube of glass.'
]);
familyRow(2,2,[22,36],[
 'Wickit|Wick spark|burn|Its tiny flame leans towards anyone walking home alone.',
 'Sconder|Wall lantern|mend|It climbs to a favourite ledge and lights up at dusk.',
 'Saluxis|Festival fire|purge|Miners float its shed scales downriver in paper boats.'
]);
familyRow(6,8,[46,55],[
 'Dozbit|False nap|guard|When startled it snores until it feels safe.',
 'Snoozeal|Drowsy swipe|slow|It steals a single sock and curls up inside it.',
 'Somnaraid|Midnight heist|drain|It returns everything it stole in a dream. Check your pockets at dawn.'
]);
familyRow(4,5,[35,47],[
 'Zipnut|Static stash|lucky|A charged acorn gives its cheeks a soft glow.',
 'Glidash|Sky spark|swift|It spreads its paws and rides the hum between two towers.',
 'Arcwing|Rolling blackout|stun|The lamps along the ridge dim as its shadow passes overhead.'
]);
familyRow(3,1,[28,39],[
 'Skipstem|Spring kick|swift|It can clear a whole pond with one push from a reed.',
 'Reedillo|Reed scrape|rally|It sharpens its forelegs on the edge of a leaf.',
 'Chloricket|Jade ambush|bold|Where one lands, a dozen more are waiting in the grass.'
]);
familyRow(5,7,[40,51],[
 'Flurrunt|Snow tumble|lucky|It wraps snow around a secret stash of fruit.',
 'Chillape|Frost knuckle|slow|It pounds on hollow ice to call friends to a hot spring.',
 'Glaciarch|Avalanche clap|stun|Its broad shoulders once held up the roof of a snow cave for a whole night.'
]);
familyRow(7,3,[52,59],[
 'Gupling|Skiff skip|swift|It hides in the thin shadow of a ferry rope.',
 'Sailfinch|Spinnaker|rally|A raised fin points towards the next strong wind.',
 'Regalure|Blue meridian|purge|Once a year it cuts a shining line from one end of the sea to the other.'
]);
familyRow(5,7,[41,52],[
 'Yackle|Ice ram|stun|A shield of ice forms beneath its chin in the night.',
 'Wooldrift|Fleece wall|guard|It makes a warm space in the snow for stragglers.',
 'Borealisle|Glacier march|bold|An entire herd walks in one set of footprints to leave the snow untouched.'
]);
familyRow(6,8,[47,56],[
 'Wispjaw|Little haunt|hex|A lost tooth and a spark of moonlight are all it needs.',
 'Marrowl|Hollow howl|slow|It calls into abandoned wells and listens for a familiar voice.',
 'Ossirian|Veil crossing|drain|It guides wayward echoes back to the people who made them.'
]);
familyRow(7,4,[53,59],[
 'Foldkit|Corner flick|swift|It was once a page torn from a book of wishes.',
 'Creasune|Paper fan|guard|Every fold tells a different version of the same tale.',
 'Vellumine|Thousand wings|rally|It sends paper copies of itself to deliver unsent letters.'
]);
familyRow(7,6,[52,58],[
 'Rublet|Gem knock|bold|It clicks its shell against bright pebbles to test their tone.',
 'Rosestone|Quartz rampart|guard|Roses of translucent crystal grow in the seams of its shell.',
 'Coronache|Cathedral rose|mend|When the setting sun shines through its rose window, the whole courtyard turns the colour of rubies.'
]);
familyRow(7,9,[54,60],[
 'Starpurr|Dawn pounce|swift|It chases the points of light cast by a ship’s compass.',
 'Aurelyn|Sun braid|mend|It combs stray sunbeams into its mane.',
 'Sphinora|Zenith decree|purge|Sailors bring it lost charts. It knows which stars have moved.'
]);
// The seven lights were a single distress signal. Every keeper remembers a different part.
const crowns=[
 ['Heliovar',9,'The lion of first light','Beacon Steps','#ffcc62','Dawnwheel','rally',3,16,'A beacon flashed inland the night the Lark sank. Look beyond the last houses of the eastern village.','My father kept that lamp for forty years. The night he went to sea, I left the wick unlit.','A paw the size of the lamp room settles on the glass. The light comes from its mane.','I lit the first fire. Someone on the reef answered me.','raises its attack'],
 ['Thalassyr',3,'The sea beneath the stars','Starless Basin','#67ddff','Abyssal tide','slow',3,23,'A pool in the southern woods reflects stars at noon. Its surface moves against the wind.','I used to count seven lights below my boat. Then one blinked, and I stopped counting.','Eight arms lift a patch of night out of the basin. A sunken lantern flares between them.','I took the light below the waves. Through the rock I heard a hammer.','slows your lead'],
 ['Pyrovane',2,'The wing beneath the kiln','Ashen Arch','#ff8857','Cinderfall','burn',4,30,'In the far eastern bay, ash rises towards the sky. Follow it past the water’s edge.','We found wet footprints in the furnace. Funny thing was, they were all heading in.','A pair of molten wings unfold. Flakes of black glass fall away like old feathers.','I struck the glass. A trail of sparks ran down to the roots.','burns your lead'],
 ['Verdelune',1,'The serpent of a thousand springs','Orchid Coil','#66efaf','Orchid spiral','drain',3,36,'A ring of red flowers opens at the edge of the southern woods when everything else goes to seed.','The day after the wreck I planted one cutting from a lifeboat. It grew straight down.','The roots move. Beneath the flowers, an emerald eye opens and looks you over.','I carried the signal from root to root. Above me, a wire flashed blue.','heals its wounds'],
 ['Voltaurex',5,'The crown of thunder','Tempest Gate','#ffdb5f','Storm antlers','stun',4,43,'Thunder rolls before the flash in the eastern bay. Search for a split in the clouds.','We cut the power at the first sign of trouble. Every lamp on the ridge came on anyway.','Two branches of lightning strike the ground and stay there. A great head lifts between them.','I threw a spark across the gap. Six white wings caught it.','strips your boosts'],
 ['Nivarael',7,'The owl of the polar veil','Aurora Stair','#9bf4ff','Sixfold winter','guard',3,50,'A ribbon of green light hangs low over the eastern village. Look just beyond the roofs.','The snow buried every trail. Then six shadows passed over us and we could see the way.','An owl lands without a sound. Its six wings close like the shutters of a lantern.','I spread the light over the ice. One shadow refused to move.','hardens its guard'],
 ['Nyxara',8,'The last shadow','Nightglass Court','#d8a0ff','Nightglass veil','hex',3,56,'Beyond the southern trees, every shadow points to the same spot. Stand where the tips meet.','I kept the last page out of the log. Nobody wanted to hear that the signal stopped here.','A violet eye opens in the dark. Two wings part to reveal a tiny wooden boat.','I hid the last light under my wings. A child was asleep inside the boat.','curses your lead']
].map(([n,t,title,place,ink,move,fx,beat,base,rumour,voice,reveal,memory,threat],isle)=>{
 const id=276+isle;
 freshDex.push({id,n,t,move,fx,isle,tier:3,power:85+isle%4,story:reveal+' “'+memory+'”'});
 return {id,n,t,title,place,ink,move,fx,beat,base,rumour,voice,reveal,memory,threat,isle,crest:isle+1,anchor:[1,2,3,2,3,1,2][isle],power:'Guard every '+(beat===3?'third':'fourth')+' turn. At half HP, an unguarded heavy hit also '+threat+'.'}
});
const crownCount=()=>crowns.filter(z=>pact(z.id)).length;

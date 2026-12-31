// Two town requests per region in lore.js order. Keep request and choice order
// stable so a returning hero hears the result of the decision they made.
export const requests=[
 // Sunvale
 {title:'Pears or honey',speaker:'Odo',site:'camp',
  ask:'My bees have moved to the Road camp. Go see what they’re getting there that I don’t sell.',
  scene:'The swarm has settled in the cook’s tea garden. She’ll gladly keep it, but the pear trees have just started to bloom.',
  choices:[
   {label:'Leave the bees with the cook',reply:'Honey in every cup down there. She sent up some mint, too. Mind you, pears will cost a bit more this year.',stock:'herbs'},
   {label:'Carry the hive to the orchard',reply:'Every bough’s buzzing. I promised the tanner our first pears in exchange for a new hive strap.',stock:'hides'}
  ]},
 {title:'A maker’s mark',speaker:'Hanne',site:'vault',
  ask:'Look under the anvil at the Hollow Forge. My mother hid her stamp there when the guild threw her out.',
  scene:'The stamp fits a blank in the guild roll. Registering it would restore her name, but only guild smiths could use it.',
  choices:[
   {label:'Register her stamp',reply:'They read her name aloud. Took them long enough. We get her share of the mine again.',stock:'ore'},
   {label:'Give it to her apprentices',reply:'Six farm girls came to market carrying her mark. One paid me in willow bark, just like Ma used to.',stock:'herbs'}
  ]},
 // Copperwood
 {title:'Ten to three',speaker:'Brandt',site:'vault',
  ask:'The clock at Small Hours stopped the day the roof fell in. Check the shift book behind it. I want a proper count.',
  scene:'Seven miners traded shifts without leave. Naming them will get them back pay, but they’ll lose the right to swap shifts.',
  choices:[
   {label:'File the seven names',reply:'Seven paid in full. Two had to move their families up here. One’s opened a tannery.',stock:'hides'},
   {label:'Report only the head count',reply:'They can still trade shifts. I’m passing a hat for the lost wages. So far, half a sack of copper.',stock:'ore'}
  ]},
 {title:'The wire song',speaker:'Fenna',site:'rescue',
  ask:'Find the lost traveller with the little green fiddle. Ask if I can sing her song about the kiln boss.',
  scene:'“Sing it anywhere,” she says. “Put my name to it and I’ll get work in the city. Leave it off and I can keep my job here.”',
  choices:[
   {label:'Credit the fiddler',reply:'She’s got a room above a city tea shop. First parcel came today. Smells better than the kilns.',stock:'herbs'},
   {label:'Call it a miners’ song',reply:'She’s still on the morning shift. The boss whistles it now. I nearly swallowed my pick.',stock:'ore'}
  ]},
 // Frostmere
 {title:'One good edge',speaker:'Ysolde',site:'camp',
  ask:'There’s a strip of spring steel at the Road camp. See who’s got a better claim before I cut it.',
  scene:'The lake crew could make an ice saw to free a boat. The post riders need skate blades to keep the winter route open.',
  choices:[
   {label:'Cut teeth for the saw',reply:'One boat loose. They’re hauling bog iron across the channel. Your letters will have to wait.',stock:'ore'},
   {label:'Cut a pair of runners',reply:'First post in weeks. A whole box of dried thyme and a letter from my sister telling me to dress warm.',stock:'herbs'}
  ]},
 {title:'A bell in the mist',speaker:'Runa',site:'scout',
  ask:'Climb the Lookout and give the fog bell a pull. From my window I can hear it twice.',
  scene:'The echo leads sleds onto thin ice. A leather hood would stop the echo, but crews on the far shore would lose their signal.',
  choices:[
   {label:'Hood the bell',reply:'The sleds came straight in. We’ve got pelts enough for winter. I do miss hearing the far shore answer.',stock:'hides'},
   {label:'Keep it loud and flag the ice',reply:'The far shore heard us. Their first load was iron stakes. Good thing, too. The flags keep drifting.',stock:'ore'}
  ]},
 // Starfall
 {title:'A hole in the sky',speaker:'Oriel',site:'vault',
  ask:'Hold my chart against the Dark Lens. Tell me where that extra star belongs.',
  scene:'It’s a ship’s lamp reflected in the glass. The chart reveals a safe passage through the reef and a cove where fugitives hide.',
  choices:[
   {label:'Publish the whole chart',reply:'Three supply ships through without a scrape. The patrol followed. The cove’s empty now. We have fresh greens again.',stock:'herbs'},
   {label:'Give the route only to pilots',reply:'The cove still lights a lamp for us. Only two pilots know the way in, so we’re down to one ore boat a week.',stock:'ore'}
  ]},
 {title:'Night watch',speaker:'Teodor',site:'scout',
  ask:'Take the last flask of lamp oil up to the Lookout. Two crews are arguing over it and I’ve run out of voice.',
  scene:'The harbour watch wants a steady light for late boats. The cliff crew needs the lamp to signal a rockfall to the pack trains.',
  choices:[
   {label:'Light the harbour beacon',reply:'All boats home. Fish, salt, a load of iron. We stood on the cliff shouting till dawn.',stock:'ore'},
   {label:'Flash a warning on the cliff',reply:'The pack train turned back in time. Hides came in by the long road. The boats spent a rough night offshore.',stock:'hides'}
  ]},
 // Goldsteppe
 {title:'The empty seat',speaker:'Kasim',site:'rescue',
  ask:'The lost traveller has one spare seat on the westbound cart. Go settle the fare before somebody offers him a third goat.',
  scene:'A young drover has a ticket for her first job. An old spice trader holds a lifetime pass the driver’s father signed.',
  choices:[
   {label:'Honour the drover’s ticket',reply:'She made her first sale. Sent us the hides on credit. The old man made me buy him a new pass.',stock:'hides'},
   {label:'Honour the lifetime pass',reply:'The old rascal sent me saffron. The girl’s working here till the next cart. Costs me a goat a week.',stock:'herbs'}
  ]},
 {title:'What the lion keeps',speaker:'Noor',site:'vault',
  ask:'Take my cup to the Salt Tomb. If the lion’s mouth is wet, find out where the water goes.',
  scene:'A trickle feeds a wild mint bed. Turning the stone spout would fill a trough on the dry road but leave the roots to bake.',
  choices:[
   {label:'Keep the mint bed watered',reply:'We’ve mint enough to sweeten the well water. I still send a skin out each morning for the drivers.',stock:'herbs'},
   {label:'Turn the spout to the road',reply:'The mules drink there now. The copper wagons have come back. I’ll miss the smell of that mint.',stock:'ore'}
  ]},
 // Thornwild
 {title:'Biscuit money',speaker:'Tam',site:'vault',
  ask:'I left a whole biscuit at the Last Nest and got a silver button. Go see if it wants to trade again.',
  scene:'Two more buttons lie beneath the warm egg. They match a coat the tailor lost, but tiny roots have sewn them into the nest.',
  choices:[
   {label:'Unpick the buttons for the tailor',reply:'He knew that coat! He gave me the pockets and sent leather scraps to market. I’m saving the crumbs for the roots.',stock:'hides'},
   {label:'Leave a biscuit and walk away',reply:'It sent me a little green shoot this time. Amabel says it’s feverfew. I liked the button better.',stock:'herbs'}
  ]},
 {title:'The walking path',speaker:'Rook',site:'scout',
  ask:'See where the trail’s got to from the Lookout. I’ve moved that sign three times since breakfast.',
  scene:'The path follows a family of Vinefangs. Iron pegs could hold it steady for wagons, but the animals would lose their way home.',
  choices:[
   {label:'Peg the trail in place',reply:'The wagons brought iron. I’m on cub duty till they learn the new way. Small teeth. Plenty of them.',stock:'ore'},
   {label:'Mark the moving route with ribbons',reply:'Cubs made it home. Wagons gave up at the bend, but the trappers follow the ribbons just fine.',stock:'hides'}
  ]},
 // Ashen Rift
 {title:'The last cool shelf',speaker:'Sable',site:'camp',
  ask:'Go to the Road camp and put a hand inside the cold cupboard. If it’s still cool, someone needs to sort out that queue.',
  scene:'One shelf still chills. It can save tomorrow’s burn salve or a week’s worth of fresh meat for the night shift.',
  choices:[
   {label:'Chill the salve',reply:'No blisters today. We’re eating burnt toast again, but you can hold it with both hands. Fresh aloe came in too.',stock:'herbs'},
   {label:'Store the meat',reply:'Stew for breakfast. Stew for supper. The butcher brought pelts and I’m mixing salve one spoonful at a time.',stock:'hides'}
  ]},
 {title:'A song through iron',speaker:'Hesper',site:'vault',
  ask:'Listen at the Ember Gate for me. There’s a low note under the grate that my oud can’t quite reach.',
  scene:'The grate hums before every tremor. A brass tube could carry the warning to town, but the smiths below would no longer hear it.',
  choices:[
   {label:'Pipe the sound up to town',reply:'The whole square moved before the ash fell. The copper crew takes turns on watch now.',stock:'ore'},
   {label:'Leave the warning below',reply:'The smiths got out in time. Up here we ruined a batch of tea. The growers sent more, bless them.',stock:'herbs'}
  ]},
 // Dawnspire
 {title:'The third bell',speaker:'Sister Vale',site:'rescue',
  ask:'Find the lost traveller before I ring for those still on the road. She carries a list of names I’ve waited years to read.',
  scene:'The missing pilgrims have built a new home. Some want their families to know where. Others fear the tax collector will follow.',
  choices:[
   {label:'Send the address to their families',reply:'Four families are packing. So is the collector. The pilgrims sent soft leather for the little ones’ shoes.',stock:'hides'},
   {label:'Send word they’re safe, without a map',reply:'I read their names to a full hall. Some stayed to ask me why. The pilgrims send tea every week now.',stock:'herbs'}
  ]},
 {title:'First light',speaker:'Aurelie',site:'vault',
  ask:'Check the Dawn Mirror for a second sunrise. I need another hour at the anvil and I’d quite like to sleep through the first one.',
  scene:'The mirror holds one hour of morning. Its frame can turn towards the smiths’ windows or the cold courtyard where the town grows seedlings.',
  choices:[
   {label:'Give the smiths another dawn',reply:'I slept till eight. Eight! The ore buyers are back. I’ve taken a tray of seedlings in by my stove.',stock:'ore'},
   {label:'Light the courtyard',reply:'Basil in the middle of winter. Wonderful. Could you bring some round at dawn? I’ll be up.',stock:'herbs'}
  ]}
]

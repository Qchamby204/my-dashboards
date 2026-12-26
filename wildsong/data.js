'use strict';
const names=['','Sprigkin','Bramblin','Grovarch','Kindrake','Blazorn','Pyroclast','Pipplash','Rillotl','Tidalis','Chirrup','Redgale','Zipkin','Harevolt','Morellet','Quillcap','Duskit','Vesperyx','Craggle','Jewelclaw','Bubbler','Brinesteed','Cindlet','Calderusk','Fluffog','Cirrusram','Lumalip','Astralace','Chillip','Glaceroi','Bambug','Verdantis','Hushlit','Masquerune','Coilbug','Dynamoak','Pebblin','Geodillo','Sizzletoe','Flarefrill','Flurry','Rimefang','Rosalune','Inkwave','Tortower','Aerieon','Arcadder','Neverwing','Helioryx','Umbrelune','Orison','Mariven','Basalhorn','Rimeveil','Aeralith'];
names.push(...additions.map(m=>m[0]),'Tollit','Aurifal','Nocturne','Amberhorn','Pomwool','Veilray');
names.push('Tidelit','Atollion','Flitfin','Marisail','Cupkin','Bastilleon','Jellume','Fulminara','Astrava');
names.push('Coalpup','Hearthound','Shardlet','Prismantis','Wheely','Railadon','Pomice','Orchardent','Cantara');
names.push('Niblit','Boughrave','Bumblet','Apistrike','Ottle','Rivernal','Spuddle','Mycelord','Floravelle');
names.push(...freshDex.map(a=>a.n));
const speciesTotal=names.length-1;
const lore=['',
'Plants acorns wherever it naps. A pair of leaves uncurls at the sound of rain.',
'Its striped tail sweeps lost hikers back onto forest paths.',
'A new flower opens on its antlers for every lost cub it guides home. The oldest Grovarch can shade a whole clearing.',
'It sleeps with its tail curled over its nose. A cold snout turns the flame blue.',
'Warms unhatched eggs in a nest of volcanic glass.',
'When its twin blades crackle like cooling glass, the mountain is about to erupt. It wakes the village with one roar.',
'Its feathery gills sense a change in the tide long before the water moves.',
'Weaves a lace of bubbles around sleeping shoals.',
'It anchors itself to the reef, then gathers the full force of the tide in its tail. A single sweep can lift a ship over the reef.',
'Leaves one crumb outside each kitchen window. That way it knows where it already had breakfast.',
'Steals red ribbons from boats and weaves them into a nest.',
'Its forked ears glow just before the first lightning strike. At sea, sailors lend it a bunk.',
'Each landing leaves a tiny ring of glass on the sand.',
'Little red mushrooms mark the paths it takes after dark.',
'Its spores make even the grumpiest fisher dream of dancing.',
'Slips between the shadows of two people holding hands.',
'Its many tails can blot out the stars for a heartbeat.',
'It checks every stone on the beach for a better fit.',
'Cuts gems with its claws and offers them to its oldest friends.',
'Carries a tiny air bubble for shipwrecked sailors.',
'Races the whitecaps all the way to the shore.',
'It rolls in the embers of abandoned campfires.',
'With one stamp it opens up a new hot spring.',
'Clouds follow it like a flock of curious sheep.',
'Lightning runs in little circles around its curled horns.',
'Draws star maps in the dust of old libraries.',
'The eyes on its wings reflect a sky from a thousand years ago.',
'Prone to sliding into the very snowdrifts it builds.',
'Nightly it counts every chick in its enormous colony.',
'Can stand so still that birds perch on its head.',
'Prunes a whole grove into perfect spirals before breakfast.',
'A sigh trapped in a porcelain shell. It follows lonely travellers.',
'It wears a new face for each traveller it has rescued.',
'Wind up its copper shell and it can light a lamp until dawn.',
'An entire windmill can run off a single beat of its wings.',
'Curls into a ball and waits out the tide in a rock pool.',
'Its crystal spines light up in time with the pulse of the earth.',
'Basks on the warmest stone in the village square.',
'Its collar flares wide to shade its young from falling ash.',
'Can sniff out a snowflake in a cloud a mile away.',
'Travellers know to follow the trail of frost it leaves in midsummer.',
'Its dance paints the evening clouds pink.',
'Writes eight different poems at once in deep blue ink.',
'It remembers every footstep taken across its ancient shell.',
'Once a year it races the shadow of the moon across the islands.',
'Coils around tall towers to drink in the storm.',
'Collects the last word of every conversation it hears.',
'The sun seems to stand still when it opens its golden eyes.',
'It swallowed the storm to keep the young of the sea safe.',
'For twelve years it braced the last crossing with one wing. It waits for the smallest chick before moving on.',
'It carries a lantern pearl under each wing. A sailor who sees both is already safe inside the reef.',
'Where its horns strike the rock, molten glass sets into steps. A whole village once climbed them to safety.',
'Its two tails write paths in the northern lights. Lost sailors called them the green roads.',
'This high flier once held a pocket of still air over the rescue boats for an entire night. It sleeps in the lee of a cliff.'];
lore.push(...additions.map(m=>m[4]),
 'A tiny owl from the harbour tower. Some grow to chase the sunrise, others follow the stars.',
 'When it turns east, the dawn comes in along the edges of its wings.',
 'Its feathers catch starlight. Lost boats steer by the two small stars above its eyes.',
 'The amber in its crown holds a forest that disappeared before the first boat crossed the bay.',
 'A Bellhaven cousin of Fluffog. The tiny apples caught in its fleece grow sweeter after a shower.',
 'The pale lights under the pier are the tips of its fins. The folds of its wings shelter lost fry on the long trip home.');
lore.push('The first coral on its back grows in the shape of its home reef.','Sailors once camped on a sleeping Atollion. They woke up two islands away.',
 'It can skip across seven waves before its fins need a rest.','Its fins catch enough wind to tow a fishing boat against the tide.',
 'Cupkin sleep under the best china in Nacre Market. Local custom is to let them finish their tea.','Each turret houses a different tiny guest. It never sheds the same palace twice.',
 'When one flashes, every jelly in the shoal answers.','Thunder rolls out across the bay each time it unfurls a golden ribbon.',
 'The stars on its back record the routes of boats lost at sea. Each time one finds its way home, a star goes out.');
lore.push('Puts one warm paw on each cold rail before the first train of the morning.','Each tail tends a different fire. The blue one goes out if its pack gets separated.',
 'The panes of its wings were once grains of sand. A gust can scatter tiny rainbows across a hillside.','When it opens its wings, every window in the valley turns the colour of sunset.',
 'Falls asleep on slopes and wakes up somewhere new.','A family of Wheely follows in the tracks it leaves in hot stone.',
 'The apple is both its lunch and its hiding place. The hiding place gets smaller by the hour.','It plants an orchard wherever it spends a winter. It returns each autumn for the windfalls.',
 'Its glass feathers hold images of every passenger it has seen off. Hold one up to the light and someone might wave back.');
lore.push('It carefully buries a spare hat every autumn. Most of Fernwild grew from hats it forgot.',
 'Spreads its cloak between two trees for lost travellers to sleep on. By dawn it has carried them home.',
 'A warm day makes its feathers sticky. It lands on its feet to avoid leaving a patch of down on every flower.',
 'One pass over an orchard opens every flower at once. Beekeepers tell the time by its shadow.',
 'Tucks a moon pearl beneath its chin. At high tide, a hundred little moons turn over in their sleep.',
 'It swims upstream through a waterfall, leaving a dry tunnel just wide enough for a friend.',
 'Hates getting its toes wet. In a downpour it balances on top of its own umbrella.',
 'A tiny forest grows on its shoulders. The lights go out one by one as the smaller residents fall asleep.',
 'Years pass between its footsteps. Whole houses have crossed rivers in the shelter of its crown.');
const types=['Plain','Bloom','Blaze','Tide','Gale','Volt','Stone','Frost','Shade','Gleam'];
const cols=['#687487','#21804e','#c6482d','#1874b7','#147e86','#a36907','#955933','#3e74a2','#73449c','#b33972'];
const affinity=[0,1,1,1,2,2,2,3,3,3,4,4,5,5,1,1,8,8,6,6,3,3,2,2,4,4,9,9,7,7,1,1,8,8,5,5,6,6,2,2,7,7,9,3,6,4,5,8,9,8,9,3,2,7,4];
affinity.push(...lineages.flatMap(f=>[f[1],f[1],f[1]]),9,4,8,6,1,3);
affinity.push(3,3,4,4,6,6,5,5,9);
affinity.push(2,2,9,9,6,6,1,1,4);
affinity.push(1,1,5,5,3,3,8,8,9);
const wins=[[],[3,6],[1,7],[2,6],[1,8],[3,4],[5,2],[4,1],[5,9],[8,7]];
const strong=(t,d)=>!t||!d?1:wins[t].includes(d)?1.6:t===d||wins[d].includes(t)?.67:1;
const ev={133:27,135:28,137:30,139:29,124:22,126:24,128:23,130:21,115:16,117:17,119:19,121:20,1:10,2:24,4:10,5:24,7:10,8:24,10:9,12:12,14:11,16:14,18:12,20:15,22:16,24:15,26:17,28:23,30:21,32:24,34:22,36:21,38:18,40:25};
lineages.forEach((f,j)=>{ev[55+j*3]=f[2];ev[56+j*3]=f[3]});
for(const {id,t,story,level} of freshDex){affinity[id]=t;lore[id]=story;if(level)ev[id]=level}
const tier=id=>id>=142?freshDex[id-142].tier:id>=133?id===141?3:id%2?0:2:id>=124?id===132?3:id%2?2:0:id>=115?id===123?3:id%2?0:2:id>=109?[0,2,2,2,0,3][id-109]:id>=55?(id-55)%3:secretId(id)?3:[3,6,9,49,50].includes(id)?2:ev[id-1]||id>41?1:0;
const stat=(id,k)=>[0,1,3,4,0,2,2,1,3,0][affinity[id]]===k?5:0;
function stats(id,lv){
 const tn=tier(id), atk=12+(id*7%9)+stat(id,2)+tn*4,def=12+(id*5%9)+stat(id,1)+tn*4;
 return {hp:20+lv*4+(id*11%9)+tn*9+stat(id,0),atk:atk+lv*2,def:def+lv*2,spd:11+(id*17%12)+stat(id,3)+lv*2+tn*3}
}
const maxhp=m=>Math.ceil(stats(m.id,m.lv).hp*(1+(m.trained||0))*(m.veteran?1.28:m.standard?1.12:1)*(m.boss?2.35:m.ace?1.32:1));
const moves={},effects=['','drain','burn','slow','swift','stun','guard','slow','hex','mend'];
function skill(key,name,t,p,pp,fx=''){moves[key]={key,name,t,p,pp,fx}}
skill('tap','Quickstep',0,32,30,'swift');skill('rest','Breathe',0,0,4,'heal');skill('power','Power up',0,0,5,'focus');skill('last','Last effort',0,30,99);skill('soft','Gentle tap',0,34,30,'mercy');
const fxInfo={heal:'Recover 45% HP',drain:'Steal ⅓ damage',burn:'May burn',slow:'Slow the rival',swift:'Acts first',stun:'May daze',guard:'Raise defence',hex:'Lower defence',mend:'Recover ⅕ damage',focus:'Boost attack',mercy:'Won’t knock out'};
['','','','','','','','','',''].forEach((_,i)=>{
 if(!i)return;const a=['','Leaf flick|Briar loop|Wild orchard','Cinder|Flame arc|Sun flare','Dew jet|Riptide|Great wave','Whirl|Slipstream|Skybreaker','Static|Flash spark|Thunderhead','Pebble|Rock roll|Tremor','Snowball|Icy breath|Whiteout','Nightfall|Haunt|Eclipse','Glitter|Moon ray|Star shower'][i].split('|');
 skill('a'+i,a[0],i,42,22);skill('b'+i,a[1],i,51,12,effects[i]);skill('c'+i,a[2],i,77,6,effects[i]);
});
// Every species has its own first move. Evolution unlocks the new signature without touching the four active slots.
Object.assign(fxInfo,{lucky:'High critical rate',purge:'Clear rival boosts',rally:'May raise attack',bold:'Stronger at low HP'});
const signatures=[
 null,
 ['Bud burst',39,'drain'],['Briar path',50,'slow'],['Briar cleave',64,'drain'],
 ['Coal kick',41,'burn'],['Ember wing',51,'rally'],['Caldera rush',69,'bold'],
 ['Foam flick',42,'slow'],['Pearl wake',48,'mend'],['Riptide surge',65,'purge'],
 ['Sunrise',36,'swift'],['Scarlet dive',55,'lucky'],
 ['Ear spark',41,'stun'],['Flash leap',51,'swift'],
 ['Spore puff',39,'slow'],['Cap curl',49,'guard'],
 ['Paw print',40,'hex'],['Twilight',57,'drain'],
 ['Tidal clasp',38,'guard'],['Gem crush',53,'lucky'],
 ['Bubble ring',40,'mend'],['Sea charge',56,'rally'],
 ['Coal snout',42,'bold'],['Lava rush',55,'burn'],
 ['Fleece',40,'guard'],['Cloud break',54,'stun'],
 ['Pink dust',41,'hex'],['Star map',53,'mend'],
 ['Belly glide',39,'swift'],['Royal floe',57,'purge'],
 ['Reed slash',43,'lucky'],['Jade arc',58,'rally'],
 ['Pale sigh',39,'drain'],['False face',55,'purge'],
 ['Windup',44,'rally'],['Storm coil',55,'guard'],
 ['Dune roll',44,'bold'],['Crystal row',58,'slow'],
 ['Hot step',42,'swift'],['Solar frill',55,'hex'],
 ['Snow nose',45,'slow'],['Pack howl',57,'rally'],
 ['Rose rush',57,'swift'],['Ink cloud',53,'hex'],['Landfall',58,'guard'],
 ['Sky crown',61,'lucky'],['Coil flash',58,'stun'],['Last word',62,'bold'],
 ['Sun roar',63,'burn'],['Black tide',70,'drain'],['Open horizon',76,'mend'],
 ['Pearl surge',76,'mend'],['Kiln rush',80,'bold'],['Polar veil',77,'slow'],['Storm shear',81,'purge']
];
signatures.push(...additions.map(m=>m.slice(1,4)),['Soft down',42,'mend'],['Crown of dawn',73,'swift'],['Moonlit veil',76,'drain'],['Amber fault',72,'guard'],['Cider tumble',44,'slow'],['Ebb tide',77,'purge']);
signatures.push(['Coral hug',48,'guard'],['Island swell',78,'mend'],['Skip wind',46,'swift'],['Sail cutter',73,'swift'],['Tea break',47,'mend'],['Rampart roll',76,'guard'],['Lantern flash',46,'slow'],['Storm curtain',77,'stun'],['Starfall',82,'purge']);
signatures.push(['Hot paws',49,'swift'],['Triple flare',79,'burn'],['Glass wing',48,'hex'],['Cathedral light',80,'purge'],['Wheel tuck',46,'guard'],['Iron avalanche',80,'bold'],['Apple toss',46,'slow'],['Harvest moon',75,'drain'],['Sky prism',84,'mend']);
signatures.push(['Acorn dash',51,'swift'],['High canopy',80,'guard'],['Honey drop',50,'slow'],['Goldrush',79,'lucky'],['Pearl dive',51,'mend'],['River spiral',81,'purge'],['Cap hop',49,'hex'],['Twilight spores',78,'stun'],['Orchard of stars',85,'drain']);
for(const {id,move,power,fx} of freshDex)signatures[id]=[move,power,fx];
for(let id=1;id<=speciesTotal;id++){let [label,power,fx]=signatures[id];skill('s'+id,label,affinity[id],power,14,fx)}
const cross=id=>[0,6,4,7,3,2,1,8,5,4][affinity[id]];
function learn(m){
 const t=affinity[m.id],familyTree=ancestry(m.id),original=familyTree.includes(m.metAs)?m.metAs:m.id;
 const history=ancestry(m.id).filter(n=>n<m.id).map(n=>['s'+n,1]);
 const pool=[['s'+m.id,1],['tap',1],['soft',1],[original%2?'rest':'power',1],['b'+t,7],['a'+cross(m.id),11],['c'+t,18],['b'+cross(m.id),24],[original%2?'power':'rest',28],['v'+t,32],['clean',36],['c'+cross(m.id),40],['dash',44],['chorus',48],['aegis',52],['reprise',56],['o'+t,60],...lessonSet(familyTree[0]),...history]
 // Tollit changes affinity on either branch. Keep its unlocked moves even
 // after the player swaps one out, without granting the other branch.
 if(original===109&&m.id!==109){
  const limit=Number.isInteger(m.wingLv)?m.wingLv:m.lv;
  for(const [key,level] of learn({id:109})){
   if(level<=limit&&!pool.some(([k])=>k===key))pool.push([key,level])
  }
 }
 return pool
}
Object.assign(fxInfo,{clean:'Clear ailments and heal 25%',ward:'Raise defence two stages',duet:'Gain 1 extra Charge',echo:'Stronger after a switch',concert:'Spend Charge to heal 30%'});
skill('clean','Fresh air',0,0,5,'clean');
skill('dash','Slip past',0,59,10,'swift');
skill('chorus','Second wind',0,64,8,'duet');
skill('aegis','Safe harbour',0,0,4,'ward');
skill('reprise','Tag strike',0,81,7,'echo');
for(let t=1;t<=9;t++){
 skill('v'+t,['','Burr volley','Ash spiral','Salt mirror','Crosswind','Pulse train','Cairn fall','Ice ribbon','Quiet step','Sundial'][t],t,63,10,['','hex','lucky','guard','swift','slow','purge','bold','drain','rally'][t]);
 skill('o'+t,['','Evergreen','Firelight','Moon tide','Jet stream','Skywire','Fault line','Frostbite','Night hunt','Halo'][t],t,88,5,'concert')
}
function make(id,lv,glow=false){
 let m={id,lv,xp:0,hp:stats(id,lv).hp,used:{},glow};m.skills=['s'+id,'tap','soft',id%2?'rest':'power'];
 for(let [k,l] of learn(m).slice(4))if(l<=lv&&l<28)autoEquip(m,k);
 return m
}
function autoEquip(m,k){
 if(k[0]==='c')m.skills[2]=k;
 else if(k[0]==='a')m.skills[1]=k;
 else if(k[0]==='b')m.skills[affinity[m.id]===+k[1]?2:1]=k;
}
const things={
chime:['Trail crystal',35,'Befriend a wildling. Weaken it first.','chime'],
prism:['Prism crystal',100,'A stronger crystal for elusive wildlings.','chime'],
tonic:['Nectar',26,'Restore 40 HP.','vial'],
brew:['Moon nectar',70,'Fully restore HP and clear ailments.','vial'],
seed:['Wake seed',85,'Revive a fallen wildling at half HP.','leaf'],
lure:['Wild bait',40,'Draw out a wildling anywhere on the island.','leaf'],
repel:['Scent veil',30,'Walk 60 steps without a surprise encounter.','wind']};
const areas=[
{n:'Bellhaven',route:'Piper’s Meadow',keeper:'Piper',crest:'Breeze',t:4,l:4,w:[10,14,12,18,16],rare:26,team:[10,146],guard:[14,10],extra:[12,18],person:4,
pre:'My compass points straight at your new friend. Let’s see what the two of you can do.',
say:'I learnt to read the wind on Kip’s roof. Watch Foldit. Even the lighthouse keeper trusts those little wings.',
end:'Look at the tide. It’s flowing uphill towards Coral Key. Take my crest and follow it.'},
{n:'Coral Key',route:'Pearl Strand',keeper:'Neri',crest:'Shell',t:3,l:8,w:[20,18,10,26,7],rare:43,team:[64,158],guard:[18,20],extra:[14,12],person:6,
pre:'The tower ordered us to recover every float in the shallows. You’ll have to turn back.',
say:'The tide swept my anchor uphill. It landed in a fruit stand. Show me you can handle a current like that.',
end:'These floats came from the kilns on Cinder Cay. Find the smith who made them.'},
{n:'Cinder Cay',route:'Glassworks',keeper:'Bram',crest:'Forge',t:2,l:12,w:[22,38,36,34,4],rare:44,team:[182,5,174],guard:[36,34],extra:[20,19],person:4,
pre:'I followed a wagon from the kilns. Every jar has a little storm inside it. Let’s practise before we take on the smith!',
say:'Vale said the jars would hold back the Great Squall. My daughter spotted the first crack. I told her it was nothing.',
end:'I broke the mould. Take this crest to Fernwild. The oldest trees remember the night that storm came.'},
{n:'Fernwild',route:'Whispering Wood',keeper:'Yara',crest:'Grove',t:1,l:16,w:[30,14,1,24,42],rare:15,team:[190,2,186],guard:[17,23,32],extra:[25,21],person:6,
pre:'Don’t touch those roots. They hold a hundred years of thunder, and the Director means to draw it all out tonight.',
say:'See the hoofprints in this old stump? A whole herd stood here above the flood. Their guardian carried them up one by one.',
end:'Its name is Orison. The current that woke it came from the windmills on Voltridge. Stop them before the next surge.'},
{n:'Voltridge',route:'Copper Heights',keeper:'Rook',crest:'Spark',t:5,l:20,w:[34,12,46,25,36],rare:45,team:[35,202,198],guard:[25,39,35],extra:[26,37],person:4,
pre:'I got the mills to stop. The warning circuit is still live! Race you to Rook’s hall after a friendly match?',
say:'The mills were meant to send a warning when the storm returned. Vale turned them around. Now the signal points out to sea.',
end:'Take this recording to Neve on Snowcap. Her pack can track a distress signal through ten feet of ice.'},
{n:'Snowcap',route:'Mirror Glacier',keeper:'Neve',crest:'Rime',t:7,l:24,w:[28,40,27,21,37],rare:41,team:[29,41,166],guard:[31,32,37],extra:[35,42],person:6,
pre:'I heard your recording. The Director lost his ship in that first storm. He swore the sea would never take another. Let me defend that promise.',
say:'My pack followed the signal to a calf trapped under the ice. Every wildling on the coast can hear its mother calling for help.',
end:'A second call came from Gloam Isle. The tower split Orison from its twin.'},
{n:'Gloam Isle',route:'Lantern Hollow',keeper:'Senna',crest:'Veil',t:8,l:28,w:[32,16,47,33,17],rare:49,team:[47,211,215,49],guard:[39,46,44],extra:[41,27],person:4,
pre:'I saw a shadow as long as the island. Every time the lighthouse flashed, it cried out. Can we really trust the last keeper?',
say:'Umbrelune has patrolled this coast alone since the tower split the migration route. Earn its trust in my hall.',
end:'The tower is on Sunspire. Its keeper is Director Vale himself. He means to seal the last gate forever.'},
{n:'Sunspire',route:'The Crest League',keeper:'Vale',crest:'Dawn',t:9,l:32,w:[48,45,42,27,44],rare:48,team:[267,218,273,48],guard:[47,41,35,23],extra:[9,3,6],person:6,
pre:'The tower locks down at sunset. Every wildling on the other side will have to wait out the winter. If you have another way to save us, prove it now.',
say:'I closed those gates to keep the sea out. Show me a crew strong enough to stand watch when I open them.',
end:'Two roads. I never saw the lower one. Take my crest to the lantern.'}];
const league=[
['First key • Bram',10,[23,180,177,6],'The forge burns hotter as my team tires. Watch their health bars.'],
['Second key • Neri',9,[161,43,165,9],'My team recovers with the tide. Plan around the third turn.'],
['Third key • Senna',14,[33,213,216,49],'Every fresh opponent can shrug off the first hit here. Make the second count.'],
['Champion Mira',4,[200,188,208,149,48,6],'I’ve got the last key. Beat me fair and square. I want us both to know we can stand up to whatever’s on the other side.']];
// One table for every level limit. The last gate an adventure has passed sets
// its cap. The next expansion adds a row and nothing else has to change.
const levelGates=[
 {cap:60,open:()=>true},
 {cap:80,open:d=>!!d?.far?.landing} // The Landing, on the beach at Overkeel
];
const levelCap=(d=S)=>levelGates.reduce((n,g)=>g.open(d)?g.cap:n,60);
// Standing rematches used to sit at level 60. They keep pace with a crew that
// has grown past it, and never jump ahead of one that has not.
const peerLevel=()=>Math.min(levelCap(),Math.max(60,...S.team.map(m=>m.lv)));
// How far one level asks for, measured in the older levels' 100 XP. The saved
// XP stays between 0 and 99, so older copies of the game can read it.
const xpSpan=lv=>lv<60?1:2.1+(lv-60)*.05;
// Saves may carry moves an older copy of the game has never heard of. far.js
// fills this in; without it a save is plain JSON.
let savePacker=null;
const packSave=d=>savePacker?JSON.stringify(d,savePacker):JSON.stringify(d);
// The islands beyond the last crossing keep S.i on Sunspire and use their own
// area. farSkin is set only while one of them is being painted.
let farSkin=null;
const onFar=()=>S?.area==='far';
const starters=[1,4,7];
const rivalId=(s,lv)=>({1:4,4:7,7:1})[s]+(lv>=24?2:lv>=10?1:0);
const perm=(a,v)=>{if(!a.includes(v))a.push(v)};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const lim=(n,a,b)=>Math.max(a,Math.min(b,n));
const posKey=(x,y)=>y*256+x;


// A new local species on every main route. The others nest along the railway.
areas.forEach((a,i)=>{a.w.push(starBases(i)[0])});

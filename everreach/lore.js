export const land=['Sunvale','Copperwood','Frostmere','Starfall','Goldsteppe','Thornwild','Ashen Rift','Dawnspire']
export const levels=[1,8,16,23,31,38,46,53,61]
export const ruins=['The Root Cellar','The Red Kilns','Stillwater Vault','Observatory of Glass','The Gilded Well','Briar Court','Furnace Below','Crown of Morning']
export const beasts=['Briarwolf','Thornboar','Iceclaw','Shardling','Goldmane','Vinefang','Coalhide','Sunscale']
export const kinds=[0,1,2,3,0,2,1,3]
export const keepers=['Cairnmaw','The Copper Hart','Skeld the Pale','Vesper','Aurum','Mother Thorn','The Bellows','Asterion']
export const rare=['Palestride','Redtusk','Glacierwing','Hollowstar','Sablesnout','Bluecrest','Cinderjaw','The Glass Drake']
export const courier=['Talan','Sera','Nym','Corin','Fen','Ashra','Bryn','Miriel']
export const chapter=['The missing courier','The crooked vein','A voice in the ice','The last crossing','Dust and gold','The lost keeper','A silent forge','The eighth light']
export const story=[
'Three nights ago the sun rose in eight pieces. Pell, the last courier on the road, was bringing one of them to Sunvale. This morning the mail cart came back without Pell, and the pack came with it.',
'Every copper seam bends toward the old kilns. Sera says something beneath the woods has started breathing again.',
'The fishing boats are frozen in place. Beneath them a voice is counting down the hours until the ice breaks.',
'The western keeper aimed her great lens at the sea. Follow her trail to learn what she saw on the other shore.',
'The caravan made it over the bridge. Its drivers vanished, leaving their gold in the dust and a trail of bloody footprints.',
'Ashra hears a second heartbeat beneath the roots. Her brother went to find it. He left his sword at the door.',
'The forge has fallen quiet for the first time in a thousand years. It takes a living flame to wake it.',
'The final keeper is waiting. The seven shards hum in answer. You can feel the eighth beating under the stones.']
export const closing=[
'Cairnmaw is gone, bleeding light across the hills. The shard hums against your back and pulls to the east, as if it knows the way home.',
'The copper carries a warning in a child’s voice. Follow it north to the frozen lake.',
'Nym holds the shard to her ear. The voice belongs to the sea. The observatory has been calling it inland.',
'The lens reveals the keeper’s road. Across the strait, a torch still burns beside an empty wagon.',
'The drivers followed a song into the forest. The marks on the ground are roots, crawling after them.',
'Ashra finds her brother asleep in a cradle of roots. He kept the forge’s last spark alive in his hands.',
'In the light of the forge, the shards cast a single shadow. It moves east, toward the last tower.',
'The keepers split the sun to starve the shadow inside it. As the eighth light rises, the shadow takes flight. Its tracks lead back to Sunvale.']
export const finds=['Courier seals','Copper scales','Ice bells','Lens fragments','Driver badges','Thorn keys','Fire opals','Solar prisms']
export const classesInfo=['Heavy melee · Iron defence','Holy melee · Healing light','Long range · Beast ally','Fast melee · Critical strikes','Long range · Elemental magic','Long range · Life drain','Long range · Healing magic','Melee or ranged · Nature','Mid range · Chain lightning']
export const skills=[['Cleave','Hammerfall','Iron Wall'],['Sunstrike','Judgement','Dawn Ward'],['Quickshot','Volley','Wild Bond'],['Twin Cut','Ambush','Vanish'],['Firebolt','Inferno','Ice Shell'],['Hex','Soul Rift','Blood Pact'],['Smite','Starfall','Grace'],['Rend','Bramble','Regrowth'],['Spark','Chain Bolt','Earthskin']]
export const roles=['Tank','Tank','Damage','Damage','Damage','Damage','Healer','Damage','Damage']
export const tips=['Strike twice as hard with the first skill. Hammerfall stuns nearby foes.','Each holy strike recovers health. Dawn Ward restores health and blocks damage.','A wolf fights at your side. Volley hits a group from range.','Your quick basic attacks build up to an extra strike against wounded targets.','Choose fire for burning damage or ice to slow a pursuit.','A familiar joins the Binder. The Hexer steals health with every hit.','Grace restores health. Dusk turns a portion of your damage into health.','Wildheart fights in close. Grove casts from range and restores health.','Chain Bolt jumps to nearby enemies. Earthward extends your shield.']
export const powers=['#f47848','#fff09d','#8cff68','#c37aff','#ff913c','#c167ff','#ffedaf','#57f1a7','#83dfff']
export const arenaModes=['Dungeon','Heroic','Tower','Raid','Battleground']
export const unlock=[1,1,3,5,1]
export const cd=[0,3,8,17,28]
export function skillNames(p){
 let s=skills[p.cls].slice();if(p.spec&&p.cls===4)s=['Ice Lance','Blizzard','Ice Shell']
 if(p.spec&&p.cls===7)s[0]='Seedburst'
 if(p.spec&&p.cls===6)s[0]='Shadow Bolt'
 return ['Attack',...s,'Potion']
}
export const pace=l=>1+11*(1-Math.exp(-Math.max(0,l-2)/18))
export const need=l=>Math.round((90+15*l+.68*l*l)*pace(l))
export const xpKill=l=>Math.round(22+1.7*l)
export const rarityColor=['#ebf0f9','#75ee98','#78bdff','#d6a0ff','#ffc261']
const glyph={
close:'M6 6l12 12M6 18 18 6',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9l4 1m-4 3 4 1M15 10l4-1m-4 5 4-1',
Gear:'M5 20q-3-3-2-9 0-6 9-7 9 1 9 7 1 6-2 9zM9 5Q9 1 12 2q3-1 3 3M3 10l9 3 9-3M7 13v7m10-7v7M10 12v3h4v-3',
Journey:'M4 3l5 1 12 13-3 3L5 8zM21 14l-6 7m4-3 3 4M20 3l-5 1-3 3m7 1-3 3M4 17l5-5M3 14l6 7m-4-3-3 4',
Map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
menu:'M4 5h16M4 12h16M4 19h16',
target:'M12 3a9 9 0 1 1-.001 0m0-2v6m0 10v6M1 12h6m10 0h6',
back:'M4 10l8-7 8 7v11h-6v-7h-4v7H4z',
play:'M7 4l12 8-12 8z',
}
export const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyph[n]+'"/></svg>'
export const portrait=i=>'background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%'

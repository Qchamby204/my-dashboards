// Fifteen families of named weapons. Each has one for every class. Eight belong to the lands on the
// road to 60, seven to places at 60. An item says which family it is from with `arm`. Its model is
// arms-<family>-<kind>, its bag picture is on arms-<family>.webp in the order of `shapes`.
import {levels,land,keepers,ruins,rare} from './lore.js'
const callings=['blade','hammer','bow','knives','staff','staff','staff','staff','axe']
export const shapes=['blade','hammer','bow','knives','staff','axe']
export const kindOf=cls=>callings[cls]
// n lists the nine names in class order: warrior, paladin, hunter, rogue, mage, warlock, priest, druid, shaman.
export const arsenal={
 cairnfang:{n:'Cairnfang',tint:'#ffb13c',region:0,
  names:['Cairnmaw’s Jawbone','The Den Breaker','Long Winter’s Hunger','Cub and Mother','The Waking Skull','What the Cave Kept','Lamp of the Low Den','Root of the First Bear','Bearsplitter'],
  power:{t:'Every sixth attack bites again for 60% damage.',on:[{on:'attack',every:6,do:{hit:.6}}]}},
 gravetoll:{n:'Gravetoll',tint:'#ff9440',region:1,
  names:['The Last Peal','Old Funeral','Mourner’s Bow','Vesper and Matins','The Cracked Carillon','Debt of the Ringer','Bell of Quiet Rest','Knell of the Red Wood','Tollcutter'],
  power:{t:'A kill rings out and strikes every foe within 5 metres of it for 50% damage.',on:[{on:'kill',do:{area:[5,.5]}}]}},
 drownedking:{n:'Drowned King',tint:'#46dcc0',region:2,
  names:['The King Below','Anchor of the Sunken Hall','Undertow','Low Tide and High','The Salt Crown','Oath in Black Water','Lantern of the Deep','Weed and Wreck','Keelbreaker'],
  power:{t:'Your second skill slows its target by 25% for 3 seconds.',on:[{on:'hit',k:2,do:{slow:[.25,3]}}]}},
 deadstar:{n:'Dead Star',tint:'#ff6ad5',region:3,
  names:['The Star That Fell','Impact','Far Light','Binary','Heart of the Dead Star','The Hungry Orbit','Last Light of Vesper','Seed of the Sky','Cratermaker'],
  power:{t:'Critical strikes have a 20% chance to return a tenth of your resource.',on:[{on:'crit',chance:.2,do:{charge:.1}}]}},
 stormshard:{n:'Stormshard',tint:'#5cc4ff',region:4,
  names:['Forked Sky','The Roc’s Judgement','Thunder on the Steppe','Flash and Report','Eye of the Roc','A Promise of Lightning','The Gentle Rain','Stormnest','Skyhewer'],
  power:{t:'Every eighth attack calls lightning: 80% damage around your target.',on:[{on:'attack',every:8,do:{area:[4,.8]}}]}},
 duskwing:{n:'Duskwing',tint:'#a8e0a0',region:5,
  names:['Moth Queen','The Black Moon','Wings at the Window','Dusk and Dust','Moonless','The Thousand Eyes','Vigil for the Moon','Chrysalis','Wingcleaver'],
  power:{t:'Each kill gives 8% haste for 5 seconds.',on:[{on:'kill',do:{buff:['haste',.08,5]}}]}},
 furnace:{n:'Living Furnace',tint:'#ff5a3a',region:6,
  names:['Bellows’ Tongue','The Mouth of the Forge','Cinderstring','Tinder and Spark','The Caged Fire','Price of Burning','Ember of Mercy','Charwood','Slagsplitter'],
  power:{t:'Your first skill burns for 20% damage a second over 4 seconds.',on:[{on:'hit',k:1,do:{dot:[.2,4]}}]}},
 seraph:{n:'Fallen Seraph',tint:'#ffd98a',region:7,
  names:['The Broken Halo','Grief of Heaven','The Long Descent','Left Wing, Right Wing','Hymn for No One','The Unforgiven','She Who Wept','Feather and Thorn','Wingbreaker'],
  power:{t:'Falling below half health grants a 10% shield. Once every 30 seconds.',on:[{on:'low',icd:30,do:{shield:.1}}]}},
 lasthour:{n:'Last Hour',tint:'#58b4ff',mode:'Tower',
  names:['Midnight','The Stroke of Twelve','A Second Too Late','Tick and Tock','The Broken Dial','Time Owed','The Kind Hour','Ages of the Oak','Minute’s End'],
  power:{t:'Critical strikes bring your level 20 skill back half a second sooner.',on:[{on:'crit',do:{cut:[6,.5]}}]}},
 warhorn:{n:'Warhorn',tint:'#ff5038',mode:'Battleground',
  names:['Warlord’s Word','Drum of the Horde','The Red Volley','No Quarter','Skull of the Warcaller','Blood Tithe','Banner of the Fallen','Horn of the Wild Hunt','Headtaker'],
  power:{t:'Each kill gives 8% more damage for 8 seconds.',on:[{on:'kill',do:{buff:['pow',.08,8]}}]}},
 ashenmaw:{n:'Ashen Maw',tint:'#ff8a2c',mode:'Raid',
  names:['Dragon’s Last Breath','Jawbreaker','The Maw Opens','Fang and Claw','Wyrmspine','The Hoard’s Curse','Ash of the Martyr','The Coiled Root','Scalehewer'],
  power:{t:'Every seventh attack bites again for 150% damage.',on:[{on:'attack',every:7,do:{hit:1.5}}]}},
 gravebloom:{n:'Gravebloom',tint:'#6cff4a',mode:'Heroic',
  names:['Thicket of Bones','The Old Stag','Antler and Sinew','Nettle and Nightshade','The Rotting Crown','What the Roots Drink','Flowers for the Dead','Heart of the Dead Wood','Ramskull'],
  power:{t:'Each kill restores 3% of your health.',on:[{on:'kill',do:{heal:.03}}]}},
 galetyrant:{n:'Gale Tyrant',tint:'#b06cff',where:'Break an omen for the first time, or finish all three weekly goals.',
  names:['Tyrant’s Talon','The Clenched Storm','Horizon’s Edge','Gust and Gale','Grasp of the Tyrant','The Captive Storm','Shelter from the Wind','Stormroot','Galecleaver'],
  power:{t:'Every eight seconds in combat, lightning strikes every foe within 5 metres for 90% damage.',on:[{on:'second',every:8,do:{burst:[5,.9]}}]}},
 eclipse:{n:'Eclipse',tint:'#ffc860',where:'Beat world bosses after the Long Shadow has fallen.',
  names:['Noon Without Light','The Black Sun','Path of Totality','Penumbra and Umbra','Corona','The Swallowed Sun','First Light After','The Day the Birds Slept','Sunderer of Days'],
  power:{t:'Your level 35 skill gives 12% more damage for 10 seconds.',on:[{on:'cast',k:7,do:{buff:['pow',.12,10]}}]}},
 hollowchoir:{n:'Hollow Choir',tint:'#5ff0dc',where:'Finish the Hall of Echoes raid.',
  names:['The Unsung Verse','Organ of the Drowned Nave','Descant','Call and Response','The Great Pipe','Chorus of the Damned','Requiem','Wind in the Hollow','The Final Note'],
  power:{t:'Every fourth skill strikes every foe within 6 metres for 90% damage.',on:[{on:'cast',every:4,do:{burst:[6,.9]}}]}}
}
export const families=Object.keys(arsenal)
export const armName=(id,cls)=>arsenal[id].names[cls]
export const landArm=i=>families.find(id=>arsenal[id].region===i)
export const armOfMode=m=>families.find(id=>arsenal[id].mode===m)
export const hasArm=(p,id)=>!!p.collection?.['weapon-3-0-'+id]
const best=(p,id)=>Math.max(0,...[...Object.values(p.gear||{}),...p.inventory||[]].filter(i=>i.arm===id).map(i=>i.ilvl))
// A land's weapon is certain the first time. After that only a stronger one drops, one time in three.
export function roadArm(p,i,odds=1,rnd=Math.random){
 const id=landArm(i),level=Math.min(p.level,levels[i+1]-1),ilvl=level+16
 if(!id||p.level<levels[i]||best(p,id)>=ilvl)return null
 if(rnd()>=(hasArm(p,id)?odds/3:odds))return null
 return {arm:id,level,ilvl}
}
// The level 60 families: one win in four, and the fourth win without one is certain.
export function luckyArm(p,id,ilvl,rnd=Math.random){
 if(!arsenal[id]||best(p,id)>=ilvl)return null
 const missed=(p.armless??={})[id]||0
 if(missed<3&&rnd()>=1/4){p.armless[id]=missed+1;return null}
 delete p.armless[id];return {arm:id,level:60,ilvl}
}
export const armPowers=p=>{const a=arsenal[p.gear?.weapon?.arm];return a?[a.power]:[]}
// Where each one drops, in words.
export function armPlace(id){
 const {region:i,mode,where}=arsenal[id]
 if(i!=null)return land[i]+' · level '+Math.max(1,levels[i])
 return mode?(mode==='Heroic'?'Heroics':mode==='Tower'?'Tower':mode+'s')+' · level 60':{galetyrant:'Omens and weekly goals',eclipse:'World bosses',hollowchoir:'Hall of Echoes'}[id]+' · level 60'
}
export function armWhere(id){
 const {region:i,mode,where}=arsenal[id],luck=id==='galetyrant'?' Certain the first time, then about one in four.':' It drops about one win in four, and always by the fourth.'
 if(i!=null)return 'Certain from your first win over '+keepers[i]+', your first clear of '+ruins[i]+' or the end of the '+land[i]+' chapter. '+rare[i]+' and the hidden Vault sometimes drop it too. Once it is yours, they can still give a stronger one.'
 return (mode?'Win '+(mode==='Tower'?'Tower climbs':mode==='Heroic'?'Heroics':mode+'s')+'.':where)+luck+' A higher tier gives a stronger one.'
}
// Where to start hunting one: a keeper of the open world, or a page of Challenges.
export function armHunt(p,id){
 const {region:i,mode}=arsenal[id]
 if(p.level<(i==null?60:levels[i])||hasArm(p,id))return null
 if(i!=null)return {land:i}
 if(id==='eclipse')return p.shadowed?{land:p.maxTier-1}:null
 return {mode:mode||(id==='hollowchoir'?'Raid':'Heroic')}
}

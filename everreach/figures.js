// Sculpted bodies on the joints the game already moves. A model file carries its own
// skeleton with the same names. Its rest pose is lined up with our joints, so every
// attack, spell, stance and idle in motion.js drives it without new clips.
import {kindle} from './kindle.js'
import * as T from './three.js'
import {request,ready} from './sculpt.js'
import {lighten} from './thrift.js'
import {lend,remember} from './tidy.js'
import {regalia,redyed,suits} from './regalia.js'
import {finery} from './models.js'
import {wrought} from './wrought.js'
import {troves} from './troves.js'
import {arsenal} from './families.js'
import {fitHands} from './hands.js'
import {quicken,moodOf} from './stirring.js'
import {outline} from './light.js'
import {parts,piece,open,hollow,tailless} from './pieces.js'
import {wearFor,isShe,dyed,hatStand,crop} from './townwear.js'

const side=['R','L']                       // limbs[0] is the hero's right
export const bodies={
 'recruit-rogue':'models/recruit-rogue.glb?v=0e7a7940fbda',
 'recruit-shaman-w':'models/recruit-shaman-w.glb?v=465ebbf551b1',
 'recruit-shaman':'models/recruit-shaman.glb?v=e9ef53134044',
 'recruit-druid-w':'models/recruit-druid-w.glb?v=aec4c461e1ac',
 'recruit-druid':'models/recruit-druid.glb?v=616627e5e0e7',
 'recruit-priest-w':'models/recruit-priest-w.glb?v=47f7a96c9465',
 'recruit-priest':'models/recruit-priest.glb?v=e72339137b09',
 'recruit-warlock-w':'models/recruit-warlock-w.glb?v=1b92c1e87273',
 'recruit-warlock':'models/recruit-warlock.glb?v=40a098a33959',
 'recruit-mage-w':'models/recruit-mage-w.glb?v=5040a1dd5b65',
 'recruit-mage':'models/recruit-mage.glb?v=268e582b6737',
 'recruit-rogue-w':'models/recruit-rogue-w.glb?v=06c6549a76fc',
 'recruit-hunter-w':'models/recruit-hunter-w.glb?v=086168f69f49',
 'recruit-hunter':'models/recruit-hunter.glb?v=a8159ef1f0ef',
 'recruit-paladin-w':'models/recruit-paladin-w.glb?v=a065e8fd5e8b',
 'recruit-paladin':'models/recruit-paladin.glb?v=0002919315a4',
 'recruit-warrior-w':'models/recruit-warrior-w.glb?v=672c6c0b14be',
 'recruit-warrior':'models/recruit-warrior.glb?v=c54034e7f12a',
 'warrior-plate':'models/warrior-plate.glb?v=6e8812c78279',
 'warrior-plate-w':'models/warrior-plate-w.glb?v=fdb458aaea41',
 'warrior-sunlion':'models/warrior-sunlion.glb?v=89f9471154a8',
 'warrior-sunlion-w':'models/warrior-sunlion-w.glb?v=c63794189085',
 'warrior-cinder':'models/warrior-cinder.glb?v=8d21248bd9e4',
 'warrior-cinder-w':'models/warrior-cinder-w.glb?v=680db1a8ae09',
 'mage-winterglass':'models/mage-winterglass.glb?v=972e307d6690',
 'mage-winterglass-w':'models/mage-winterglass-w.glb?v=055ca7135bdc',
 'robe-fine':'models/robe-fine.glb?v=070331a635b0',
 'robe-fine-w':'models/robe-fine-w.glb?v=a9481bd17b2f',
 'leather-fine':'models/leather-fine.glb?v=ff0019935e45',
 'leather-fine-w':'models/leather-fine-w.glb?v=124312bbee31',
 'set-wayfarer':'models/set-wayfarer.glb?v=1a3f66fc0752',
 'set-wayfarer-w':'models/set-wayfarer-w.glb?v=e34ba3f265c3',
 'set-copperthorn':'models/set-copperthorn.glb?v=4af2c54138a1',
 'set-copperthorn-w':'models/set-copperthorn-w.glb?v=6e36d488248a',
 'set-wildroot':'models/set-wildroot.glb?v=eb878f35b302',
 'set-wildroot-w':'models/set-wildroot-w.glb?v=b46148145ce7',
 'head-human':'models/head-human.glb?v=7669a044df31',
 'head-highelf':'models/head-highelf.glb?v=ced520cd6947',
 'head-darkelf':'models/head-darkelf.glb?v=87c8f1e56994',
 'head-dwarf':'models/head-dwarf.glb?v=c0e496c98109',
 'head-orc':'models/head-orc.glb?v=7422acdd8a03',
 'head-undead':'models/head-undead.glb?v=82d7ebec6362',
 'head-dragonkin':'models/head-dragonkin.glb?v=f018d5e077f8',
 'head-fellborn':'models/head-fellborn.glb?v=e382a596f721',
 'head-auralin':'models/head-auralin.glb?v=b77b9a6b11b1',
 'folk-work':'models/folk-work.glb?v=8f31e8509cac',
 'folk-coat':'models/folk-coat.glb?v=312c0486a245',
 'folk-gown':'models/folk-gown.glb?v=f0fae63aa68a',
 'folk-guard':'models/folk-guard.glb?v=acc41458f427',
 'folk-work-w':'models/folk-work-w.glb?v=0c50f91337bd',
 'folk-coat-w':'models/folk-coat-w.glb?v=81b3b2914415',
 'folk-gown-w':'models/folk-gown-w.glb?v=f0491ab892b1',
 'folk-guard-w':'models/folk-guard-w.glb?v=5258e94d9f26',
 'folk-apron':'models/folk-apron.glb?v=69c8973bf3d8',
 'folk-apron-w':'models/folk-apron-w.glb?v=68a295078a2a',
 'hood-cloth':'models/hood-cloth.glb?v=b074d6dfb94f',
 'hood-leather':'models/hood-leather.glb?v=b4671d5f4ade',
 'hood-plate':'models/hood-plate.glb?v=e9524b6aa781',
 'folk-hats':'models/folk-hats.glb?v=de118e45792c',
 // The same outfits and ancestries on a woman's body.
 'head-human-w':'models/head-human-w.glb?v=6902beb03461',
 'head-highelf-w':'models/head-highelf-w.glb?v=a012dc002642',
 'head-darkelf-w':'models/head-darkelf-w.glb?v=dcfd0035fc85',
 'head-dwarf-w':'models/head-dwarf-w.glb?v=049a6e46b663',
 'head-orc-w':'models/head-orc-w.glb?v=dfa98570f80e',
 'head-undead-w':'models/head-undead-w.glb?v=2d281f0d157c',
 'head-dragonkin-w':'models/head-dragonkin-w.glb?v=7f03f4db45a0',
 'head-fellborn-w':'models/head-fellborn-w.glb?v=f0451c458c5c',
 'head-auralin-w':'models/head-auralin-w.glb?v=cb379cac3c98',
 'set-astral':'models/set-astral.glb?v=830441141e71',
 'set-astral-w':'models/set-astral-w.glb?v=ac50b0c5668c',
 'set-firstlight':'models/set-firstlight.glb?v=834116faf670',
 'set-firstlight-w':'models/set-firstlight-w.glb?v=4ed806e0695b',
 'set-sunlion-robe':'models/set-sunlion-robe.glb?v=56ab08aabfb2',
 'set-sunlion-robe-w':'models/set-sunlion-robe-w.glb?v=4b490020c7cf',
 'set-sunlion-leather':'models/set-sunlion-leather.glb?v=09a200c69f38',
 'set-sunlion-leather-w':'models/set-sunlion-leather-w.glb?v=0009b72831a8',
 'set-cinder-robe':'models/set-cinder-robe.glb?v=4499768f1a97',
 'set-cinder-robe-w':'models/set-cinder-robe-w.glb?v=2ae47162272b',
 'set-cinder-leather':'models/set-cinder-leather.glb?v=c6c028d0e01c',
 'set-cinder-leather-w':'models/set-cinder-leather-w.glb?v=7c37768e44ef',
 'set-winterglass-plate':'models/set-winterglass-plate.glb?v=cab290350086',
 'set-winterglass-plate-w':'models/set-winterglass-plate-w.glb?v=99cfd5f56f57',
 'set-winterglass-leather':'models/set-winterglass-leather.glb?v=ad4f070a8ab9',
 'set-winterglass-leather-w':'models/set-winterglass-leather-w.glb?v=970f120eaf98',
 'set-hollowchoir':'models/set-hollowchoir.glb?v=55dea6bf6eca',
 'set-hollowchoir-w':'models/set-hollowchoir-w.glb?v=db26d504dc1f',
 'set-eclipse':'models/set-eclipse.glb?v=3fcfe194ce83',
 'set-eclipse-w':'models/set-eclipse-w.glb?v=655c661ceec6',
 'set-gravetoll':'models/set-gravetoll.glb?v=fc0e6b9e9312',
 'set-gravetoll-w':'models/set-gravetoll-w.glb?v=9b5a26ce02bf',
 'set-drownedking':'models/set-drownedking.glb?v=02ad77fa0473',
 'set-drownedking-w':'models/set-drownedking-w.glb?v=d51971e4280f',
 'set-stormshard':'models/set-stormshard.glb?v=d785a86822ea',
 'set-stormshard-w':'models/set-stormshard-w.glb?v=faebff0d9a32',
 'set-duskwing':'models/set-duskwing.glb?v=b9086e9d9b92',
 'set-duskwing-w':'models/set-duskwing-w.glb?v=7b8aaa74f92e',
 'set-lasthour':'models/set-lasthour.glb?v=b0279daca14c',
 'set-lasthour-w':'models/set-lasthour-w.glb?v=75f3d676c317',
 'set-warhorn':'models/set-warhorn.glb?v=043440017d33',
 'set-warhorn-w':'models/set-warhorn-w.glb?v=05b9d546a589',
 'set-ashenmaw':'models/set-ashenmaw.glb?v=a2be389c6dc7',
 'set-ashenmaw-w':'models/set-ashenmaw-w.glb?v=f812c2c4bb5d',
 'set-gravebloom':'models/set-gravebloom.glb?v=9b284a68a29a',
 'set-gravebloom-w':'models/set-gravebloom-w.glb?v=edb702720ac4',
 'set-galetyrant':'models/set-galetyrant.glb?v=dc967e148109',
 'set-galetyrant-w':'models/set-galetyrant-w.glb?v=428ab94bbf40',
 // Fifteen families of named weapons, six shapes each: see families.js.
 'arms-cairnfang-blade':'models/arms-cairnfang-blade.glb?v=3918cacf2508',
 'arms-cairnfang-hammer':'models/arms-cairnfang-hammer.glb?v=63ac1c2ee8fb',
 'arms-cairnfang-bow':'models/arms-cairnfang-bow.glb?v=2c2ee007ac17',
 'arms-cairnfang-knives':'models/arms-cairnfang-knives.glb?v=a0e2d5b5bd2c',
 'arms-cairnfang-staff':'models/arms-cairnfang-staff.glb?v=5c45ec6b0796',
 'arms-cairnfang-axe':'models/arms-cairnfang-axe.glb?v=65f165b6cec3',
 'arms-gravetoll-blade':'models/arms-gravetoll-blade.glb?v=8ef932df2a55',
 'arms-gravetoll-hammer':'models/arms-gravetoll-hammer.glb?v=faefdaf69d20',
 'arms-gravetoll-bow':'models/arms-gravetoll-bow.glb?v=460fd2a8bd59',
 'arms-gravetoll-knives':'models/arms-gravetoll-knives.glb?v=5e3496973119',
 'arms-gravetoll-staff':'models/arms-gravetoll-staff.glb?v=5894f5f48208',
 'arms-gravetoll-axe':'models/arms-gravetoll-axe.glb?v=3e8d3fc633e5',
 'arms-drownedking-blade':'models/arms-drownedking-blade.glb?v=eaddd6dcb890',
 'arms-drownedking-hammer':'models/arms-drownedking-hammer.glb?v=54a9e986e685',
 'arms-drownedking-bow':'models/arms-drownedking-bow.glb?v=276ee7092b3d',
 'arms-drownedking-knives':'models/arms-drownedking-knives.glb?v=6fd6757f5f37',
 'arms-drownedking-staff':'models/arms-drownedking-staff.glb?v=1530a545e553',
 'arms-drownedking-axe':'models/arms-drownedking-axe.glb?v=af7b7bc030ac',
 'arms-deadstar-blade':'models/arms-deadstar-blade.glb?v=e607c2dc2ae0',
 'arms-deadstar-hammer':'models/arms-deadstar-hammer.glb?v=ffd8cca95b1b',
 'arms-deadstar-bow':'models/arms-deadstar-bow.glb?v=a28952400a23',
 'arms-deadstar-knives':'models/arms-deadstar-knives.glb?v=2d8e0775fe9c',
 'arms-deadstar-staff':'models/arms-deadstar-staff.glb?v=c777bf727290',
 'arms-deadstar-axe':'models/arms-deadstar-axe.glb?v=e8f2647615f1',
 'arms-stormshard-blade':'models/arms-stormshard-blade.glb?v=c16cb231628a',
 'arms-stormshard-hammer':'models/arms-stormshard-hammer.glb?v=3b00a839c053',
 'arms-stormshard-bow':'models/arms-stormshard-bow.glb?v=49972b03733b',
 'arms-stormshard-knives':'models/arms-stormshard-knives.glb?v=b1f32134b806',
 'arms-stormshard-staff':'models/arms-stormshard-staff.glb?v=f8d1f7a48cdd',
 'arms-stormshard-axe':'models/arms-stormshard-axe.glb?v=2ef8da8f85f8',
 'arms-duskwing-blade':'models/arms-duskwing-blade.glb?v=f189e05274b4',
 'arms-duskwing-hammer':'models/arms-duskwing-hammer.glb?v=b4a5750a98b9',
 'arms-duskwing-bow':'models/arms-duskwing-bow.glb?v=ddd5452e6873',
 'arms-duskwing-knives':'models/arms-duskwing-knives.glb?v=9cd3d54ed3a8',
 'arms-duskwing-staff':'models/arms-duskwing-staff.glb?v=3450233938a6',
 'arms-duskwing-axe':'models/arms-duskwing-axe.glb?v=df46330875b4',
 'arms-furnace-blade':'models/arms-furnace-blade.glb?v=47ea4148e592',
 'arms-furnace-hammer':'models/arms-furnace-hammer.glb?v=3f94d75b95fb',
 'arms-furnace-bow':'models/arms-furnace-bow.glb?v=eefae6eb3220',
 'arms-furnace-knives':'models/arms-furnace-knives.glb?v=987e586de4ac',
 'arms-furnace-staff':'models/arms-furnace-staff.glb?v=eea24c5549db',
 'arms-furnace-axe':'models/arms-furnace-axe.glb?v=196e5f59fec2',
 'arms-seraph-blade':'models/arms-seraph-blade.glb?v=de546722f75f',
 'arms-seraph-hammer':'models/arms-seraph-hammer.glb?v=60246ea467c0',
 'arms-seraph-bow':'models/arms-seraph-bow.glb?v=a202c6f1aa11',
 'arms-seraph-knives':'models/arms-seraph-knives.glb?v=8cd2f5006d62',
 'arms-seraph-staff':'models/arms-seraph-staff.glb?v=a18c73498d4b',
 'arms-seraph-axe':'models/arms-seraph-axe.glb?v=40756abc8da3',
 'arms-lasthour-blade':'models/arms-lasthour-blade.glb?v=1f017cf6fab9',
 'arms-lasthour-hammer':'models/arms-lasthour-hammer.glb?v=444689094a37',
 'arms-lasthour-bow':'models/arms-lasthour-bow.glb?v=53dab9f23a4b',
 'arms-lasthour-knives':'models/arms-lasthour-knives.glb?v=a64585e0013c',
 'arms-lasthour-staff':'models/arms-lasthour-staff.glb?v=c83623893082',
 'arms-lasthour-axe':'models/arms-lasthour-axe.glb?v=d8468aa1829b',
 'arms-warhorn-blade':'models/arms-warhorn-blade.glb?v=ff64c76d5651',
 'arms-warhorn-hammer':'models/arms-warhorn-hammer.glb?v=c9b00d0fa902',
 'arms-warhorn-bow':'models/arms-warhorn-bow.glb?v=bc5fe1b63f9a',
 'arms-warhorn-knives':'models/arms-warhorn-knives.glb?v=851a04263efc',
 'arms-warhorn-staff':'models/arms-warhorn-staff.glb?v=e23198f0a50a',
 'arms-warhorn-axe':'models/arms-warhorn-axe.glb?v=fbd454152b58',
 'arms-ashenmaw-blade':'models/arms-ashenmaw-blade.glb?v=d5061481f180',
 'arms-ashenmaw-hammer':'models/arms-ashenmaw-hammer.glb?v=a993fae599bf',
 'arms-ashenmaw-bow':'models/arms-ashenmaw-bow.glb?v=25e9b94e7d27',
 'arms-ashenmaw-knives':'models/arms-ashenmaw-knives.glb?v=fd92e2f32660',
 'arms-ashenmaw-staff':'models/arms-ashenmaw-staff.glb?v=f2856d7b2ece',
 'arms-ashenmaw-axe':'models/arms-ashenmaw-axe.glb?v=c1bcce397610',
 'arms-gravebloom-blade':'models/arms-gravebloom-blade.glb?v=5f489dd9b74d',
 'arms-gravebloom-hammer':'models/arms-gravebloom-hammer.glb?v=48fe0f0925b2',
 'arms-gravebloom-bow':'models/arms-gravebloom-bow.glb?v=fe1b9f92896c',
 'arms-gravebloom-knives':'models/arms-gravebloom-knives.glb?v=16d33ea7b4e7',
 'arms-gravebloom-staff':'models/arms-gravebloom-staff.glb?v=c7d73cd054b5',
 'arms-gravebloom-axe':'models/arms-gravebloom-axe.glb?v=d17f0279afd5',
 'arms-galetyrant-blade':'models/arms-galetyrant-blade.glb?v=79a85e1d86ed',
 'arms-galetyrant-hammer':'models/arms-galetyrant-hammer.glb?v=fde79a7513ec',
 'arms-galetyrant-bow':'models/arms-galetyrant-bow.glb?v=118dc942c464',
 'arms-galetyrant-knives':'models/arms-galetyrant-knives.glb?v=6862675e3999',
 'arms-galetyrant-staff':'models/arms-galetyrant-staff.glb?v=a208af892bb5',
 'arms-galetyrant-axe':'models/arms-galetyrant-axe.glb?v=823f2c1426f9',
 'arms-eclipse-blade':'models/arms-eclipse-blade.glb?v=3c638c762404',
 'arms-eclipse-hammer':'models/arms-eclipse-hammer.glb?v=efe1fb087eaf',
 'arms-eclipse-bow':'models/arms-eclipse-bow.glb?v=3b1fb7d84810',
 'arms-eclipse-knives':'models/arms-eclipse-knives.glb?v=f2c3094dd151',
 'arms-eclipse-staff':'models/arms-eclipse-staff.glb?v=1395d00c9944',
 'arms-eclipse-axe':'models/arms-eclipse-axe.glb?v=f4794893ddde',
 'arms-hollowchoir-blade':'models/arms-hollowchoir-blade.glb?v=3f3b31ebe755',
 'arms-hollowchoir-hammer':'models/arms-hollowchoir-hammer.glb?v=9878f94836f6',
 'arms-hollowchoir-bow':'models/arms-hollowchoir-bow.glb?v=d881f7256ad3',
 'arms-hollowchoir-knives':'models/arms-hollowchoir-knives.glb?v=27b71cd743e8',
 'arms-hollowchoir-staff':'models/arms-hollowchoir-staff.glb?v=3d14235fde79',
 'arms-hollowchoir-axe':'models/arms-hollowchoir-axe.glb?v=4f669fc1434e',
 // Each class sets out with arms of its own.
 'arms-recruit-warrior':'models/arms-recruit-warrior.glb?v=692be1303aa5',
 'arms-recruit-paladin':'models/arms-recruit-paladin.glb?v=1a7e05c015c3',
 'arms-recruit-hunter':'models/arms-recruit-hunter.glb?v=95a62dc0789e',
 'arms-recruit-rogue':'models/arms-recruit-rogue.glb?v=294ee9e0589e',
 'arms-recruit-mage':'models/arms-recruit-mage.glb?v=ba90c69e3a47',
 'arms-recruit-warlock':'models/arms-recruit-warlock.glb?v=324ce9d2e985',
 'arms-recruit-priest':'models/arms-recruit-priest.glb?v=36118e8a572a',
 'arms-recruit-druid':'models/arms-recruit-druid.glb?v=4f784e4df360',
 'arms-recruit-shaman':'models/arms-recruit-shaman.glb?v=9f2067cdf671',
 // Rare, epic and legendary weapons.
 'arms-legend-warrior':'models/arms-legend-warrior.glb?v=0d696df55ce8',
 'arms-legend-paladin':'models/arms-legend-paladin.glb?v=c30b1aa50812',
 'arms-legend-hunter':'models/arms-legend-hunter.glb?v=879a988f7f73',
 'arms-legend-rogue':'models/arms-legend-rogue.glb?v=189761da62f7',
 'arms-legend-mage':'models/arms-legend-mage.glb?v=cf0e1e870fae',
 'arms-legend-warlock':'models/arms-legend-warlock.glb?v=726eb355b1b1',
 'arms-legend-priest':'models/arms-legend-priest.glb?v=33660b8d293a',
 'arms-legend-druid':'models/arms-legend-druid.glb?v=7e6f8f833aaf',
 'arms-legend-shaman':'models/arms-legend-shaman.glb?v=a4ad2735d379',
 'arms-rare-blade':'models/arms-rare-blade.glb?v=6fcca9f9f1a8',
 'arms-rare-hammer':'models/arms-rare-hammer.glb?v=b26fd6842c06',
 'arms-rare-axe':'models/arms-rare-axe.glb?v=f14a30e2995a',
 'arms-rare-staff':'models/arms-rare-staff.glb?v=cd7485b73a93',
 'arms-rare-bow':'models/arms-rare-bow.glb?v=c9a3eabe9356',
 'arms-rare-knives':'models/arms-rare-knives.glb?v=66c66c0a664c',
 'arms-epic-blade':'models/arms-epic-blade.glb?v=d25517ced31b',
 'arms-epic-hammer':'models/arms-epic-hammer.glb?v=57b5f1b65d99',
 'arms-epic-axe':'models/arms-epic-axe.glb?v=6bd0b03a21ed',
 'arms-epic-staff':'models/arms-epic-staff.glb?v=189904ba114c',
 'arms-epic-bow':'models/arms-epic-bow.glb?v=16d5c79b29d7',
 'arms-epic-knives':'models/arms-epic-knives.glb?v=bdaaa29055ba',
 'arms-sunlion':'models/arms-sunlion.glb?v=2d4aa553872a',
 // One weapon for each way of fighting. Hammers and axes bring the shield of their set.
 'arms-wayfarer-blade':'models/arms-wayfarer-blade.glb?v=c2a81edd7123',
 'arms-wayfarer-hammer':'models/arms-wayfarer-hammer.glb?v=1038c731f52a',
 'arms-wayfarer-bow':'models/arms-wayfarer-bow.glb?v=89b9f2f1824e',
 'arms-wayfarer-knives':'models/arms-wayfarer-knives.glb?v=7ec616798ba9',
 'arms-wayfarer-staff':'models/arms-wayfarer-staff.glb?v=d9ae5ef443e3',
 'arms-wayfarer-axe':'models/arms-wayfarer-axe.glb?v=9b33a265ee13',
 'arms-copperthorn-blade':'models/arms-copperthorn-blade.glb?v=98ed858ec1b1',
 'arms-copperthorn-hammer':'models/arms-copperthorn-hammer.glb?v=b71f3574a6fe',
 'arms-copperthorn-bow':'models/arms-copperthorn-bow.glb?v=a60ff71a8c77',
 'arms-copperthorn-knives':'models/arms-copperthorn-knives.glb?v=1147506c3dbb',
 'arms-copperthorn-staff':'models/arms-copperthorn-staff.glb?v=bb81dc9482c7',
 'arms-copperthorn-axe':'models/arms-copperthorn-axe.glb?v=4ff92164c72a',
 'arms-winterglass-blade':'models/arms-winterglass-blade.glb?v=b3320d7d1b5c',
 'arms-winterglass-hammer':'models/arms-winterglass-hammer.glb?v=b27045ca99dc',
 'arms-winterglass-bow':'models/arms-winterglass-bow.glb?v=3860e255bc2e',
 'arms-winterglass-knives':'models/arms-winterglass-knives.glb?v=32662a2e659e',
 'arms-winterglass-staff':'models/arms-winterglass-staff.glb?v=d0094cb977fb',
 'arms-winterglass-axe':'models/arms-winterglass-axe.glb?v=e8e746a2d512',
 'arms-sunlion-hammer':'models/arms-sunlion-hammer.glb?v=743b6f80f2a7',
 'arms-sunlion-bow':'models/arms-sunlion-bow.glb?v=67b18fb85a0a',
 'arms-sunlion-knives':'models/arms-sunlion-knives.glb?v=eaa125aad28a',
 'arms-sunlion-staff':'models/arms-sunlion-staff.glb?v=55d62b243f0f',
 'arms-sunlion-axe':'models/arms-sunlion-axe.glb?v=f989b436940c',
 'arms-wildroot-blade':'models/arms-wildroot-blade.glb?v=10ecb1898e94',
 'arms-wildroot-hammer':'models/arms-wildroot-hammer.glb?v=142a30b3afb4',
 'arms-wildroot-bow':'models/arms-wildroot-bow.glb?v=42332ad8f67a',
 'arms-wildroot-knives':'models/arms-wildroot-knives.glb?v=330acc0a54d6',
 'arms-wildroot-staff':'models/arms-wildroot-staff.glb?v=d858bab3be02',
 'arms-wildroot-axe':'models/arms-wildroot-axe.glb?v=2e86505f46db',
 'arms-cinder-blade':'models/arms-cinder-blade.glb?v=232357a74af5',
 'arms-cinder-hammer':'models/arms-cinder-hammer.glb?v=b780f9cd2230',
 'arms-cinder-bow':'models/arms-cinder-bow.glb?v=121aa831dd26',
 'arms-cinder-knives':'models/arms-cinder-knives.glb?v=ff1855b4fb9a',
 'arms-cinder-staff':'models/arms-cinder-staff.glb?v=1865388552e0',
 'arms-cinder-axe':'models/arms-cinder-axe.glb?v=193420d40a93',
 'arms-astral-blade':'models/arms-astral-blade.glb?v=6ba6ffa70927',
 'arms-astral-hammer':'models/arms-astral-hammer.glb?v=a3e18c54e3d1',
 'arms-astral-bow':'models/arms-astral-bow.glb?v=5561abf2ca0b',
 'arms-astral-knives':'models/arms-astral-knives.glb?v=75accd3b1bcf',
 'arms-astral-staff':'models/arms-astral-staff.glb?v=8f639121264d',
 'arms-astral-axe':'models/arms-astral-axe.glb?v=00d1fa943dca',
 'arms-firstlight-blade':'models/arms-firstlight-blade.glb?v=9de7a3f3613a',
 'arms-firstlight-hammer':'models/arms-firstlight-hammer.glb?v=5f31b1f35527',
 'arms-firstlight-bow':'models/arms-firstlight-bow.glb?v=f37317b6b8f2',
 'arms-firstlight-knives':'models/arms-firstlight-knives.glb?v=371909117291',
 'arms-firstlight-staff':'models/arms-firstlight-staff.glb?v=e70f72845338',
 'arms-firstlight-axe':'models/arms-firstlight-axe.glb?v=0734278f1687',
 'long-shadow':'models/longshadow.glb?v=5511722b9302'
}

lend(Object.values(bodies))

// Ancestry: its face, its build, and the skin that shows on bare hands and chest.
const folk=[['human',1,1,1,'#d49173'],['highelf',.93,1.03,.96,'#f0c39c'],['darkelf',.93,1.03,.96,'#7a68a8'],['dwarf',1.13,.82,1.1,'#df9068'],['orc',1.12,1.05,1.1,'#6f9444'],['undead',.95,1,.92,'#93a392'],['dragonkin',1.12,1.06,1.1,'#a8402e'],['fellborn',1.03,1.02,1.02,'#b4483e'],['auralin',.93,1.03,.96,'#8fb4e6']]
export const faceFor=({race=0})=>'head-'+(folk[race]||folk[0])[0]
const cutName=(name,she)=>she&&bodies[name+'-w']?name+'-w':name,cut=(name,she)=>bodies[cutName(name,she)]
// A closed helm hides hair, ears and horns.
const helmed=new Set(['long-shadow','set-hollowchoir','set-eclipse','set-gravetoll','set-drownedking','set-stormshard','set-duskwing','set-lasthour','set-warhorn','set-ashenmaw','set-gravebloom','set-galetyrant','warrior-sunlion','warrior-cinder','mage-winterglass','set-wayfarer','set-copperthorn','set-wildroot','set-astral','set-firstlight','set-sunlion-robe','set-sunlion-leather','set-cinder-robe','set-cinder-leather','set-winterglass-plate','set-winterglass-leather'])
// A full mask covers the face as well, beard and all.
const masked=new Set(['long-shadow','set-hollowchoir','set-eclipse','set-gravetoll','set-drownedking','set-stormshard','set-duskwing','set-lasthour','set-warhorn','set-ashenmaw','set-gravebloom','set-galetyrant','set-wayfarer','set-copperthorn','set-astral','set-firstlight','set-wildroot','set-winterglass-plate','mage-winterglass','set-winterglass-leather','warrior-sunlion','set-sunlion-robe','set-sunlion-leather','warrior-cinder','set-cinder-robe','set-cinder-leather'])

// Which sculpted body suits this hero, or nothing while there is none for them yet.
// Everyone of a trade shares one cut. regalia.js gives each class and set its colours.
const plated=new Set([0,1,8]),robed=new Set([4,5,6])          // the rest wear leather
// These orders have one sculpt that every trade wears.
const shared={1:'set-wayfarer',2:'set-copperthorn',4:'set-astral',6:'set-wildroot',8:'set-firstlight'}
// These orders are cut three ways: plate, robe, leather.
const tailored={3:['set-winterglass-plate','mage-winterglass','set-winterglass-leather'],5:['warrior-sunlion','set-sunlion-robe','set-sunlion-leather'],7:['warrior-cinder','set-cinder-robe','set-cinder-leather']}
// What each class wears on its first day.
const recruits=['warrior','paladin','hunter','rogue','mage','warlock','priest','druid','shaman']
const suitFor=(cls,item)=>{
 const fine=item&&(item.tier||item.rarity>1)
 if(troves[item?.suit])return 'set-'+item.suit
 if(shared[item?.tier])return shared[item.tier]
 const cut=plated.has(cls)?0:robed.has(cls)?1:2
 if(tailored[item?.tier])return tailored[item.tier][cut]
 return fine?['warrior-plate','robe-fine','leather-fine'][cut]:'recruit-'+(recruits[cls]||recruits[0])
}
// Head pieces that belong to no set: a peaked hood, a masked hood and a closed helm.
export const hoodFor=({cls=0,gear={}})=>gear.head&&/^(recruit|warrior-plate|robe-fine|leather-fine)/.test(suitFor(cls,gear.head))?['hood-plate','hood-cloth','hood-leather'][plated.has(cls)?0:robed.has(cls)?1:2]:''
export const bodyFor=({cls=0,gear={}})=>suitFor(cls,gear.chest)
// Every slot shows its own piece. The result lists the suits in use, the chest's first, with one bit
// for each slot taken from them, or is empty when a single suit covers everything.
export function outfit({cls=0,gear={}}){
 const list=new Map()
 for(const s of ['chest',...parts,'tails']){
  // A skill cape takes the place of whatever the suit has on its back, and a hidden cloak leaves it bare.
  if(s==='back'&&(gear.back?.skillcape||gear.back?.hidden))continue
  const item=s==='tails'?gear.back&&!gear.back.hidden&&!tailless.has(suitFor(cls,gear.back))?gear.back:gear.legs:gear[s],name=suitFor(cls,item),key=suits.has(name)||redyed(item)?name+finery(cls,item):name
  if(!list.has(key))list.set(key,{name,item,worn:0})
  list.get(key).worn|=1<<(s==='tails'?8:parts.indexOf(s))
 }
 const chest=[...list.values()].find(q=>q.worn>>2&1)
 if(open.has(chest.name)&&!(chest.worn>>7&1)){
  list.set('lining',{name:suitFor(cls,null),item:null,worn:1<<9,lining:true})
 }
// Firstlight goes through the cutter even when worn complete, because its sunburst is cut there.
 return list.size>1||gear.back?.skillcape||gear.back?.hidden?[...list.values()]:[]
}

// The weapons that belong to a set, for the hands that hold them.
const kinds=['blade','hammer','bow','knives','staff','staff','staff','staff','axe'],armoury=['','wayfarer','copperthorn','winterglass','astral','sunlion','wildroot','cinder','firstlight']
const callings=['warrior','paladin','hunter','rogue','mage','warlock','priest','druid','shaman']
export const armsFor=({cls=0,gear={}})=>{
 const {tier,arm}=gear.weapon||{}
 if(arsenal[arm]&&callings[cls])return 'arms-'+arm+'-'+kinds[cls]
 return cls===0&&tier===5?'arms-sunlion':armoury[tier]?'arms-'+armoury[tier]+'-'+kinds[cls]:gear.weapon&&callings[cls]?'arms-'+(wrought(cls,gear.weapon.rarity)||'recruit-'+callings[cls]):''
}

// A person of the town in the clothes of their trade and region.
export function townsperson(model,{race=0,...who}){
 const wear=wearFor(who)
 return wear?sculpted(model,wear.body,{race,wear,size:wear.child?1.1:wear.chief?1.24:1.17}):model
}
// Travellers, companions and anyone else who fights: a hero's own armour.
export const adventurer=(model,q)=>sculpted(model,bodyFor(q),{race:q.race,arms:armsFor(q),who:{...q,whole:true,she:q.she??isShe(q.name)},size:1.17})

// The true form of the Long Shadow, for the end of chapter nine. It stands on a hero's joints, so every
// pose, swing, brace and roar works. It brings its own clawed hands, so whatever the hero held is put away.
export function longShadow(model){
 for(const l of model.userData.rig.limbs)if(l.weapon)l.weapon.scale.setScalar(1e-4)
 return sculpted(model,'long-shadow',{size:1.17})
}
export const callShadow=()=>request(bodies['long-shadow'])

export function sculpted(model,name,{size=1.2,race=0,arms='',who,wear=null,she=who?.she??wear?.she,shown=()=>true}={}){
 const url=cut(name,she);if(!url||!model?.userData.rig?.limbs)return model
 // Body and face arrive together, so nobody stands about without a head.
 const face=cut(faceFor({race}),she),files=[url,face],mix=who&&!wear&&!who.whole?outfit(who):[];if(wear?.hat)files.push(bodies['folk-hats'])
 for(const m of mix)files.push(cut(m.name,she))
 const hood=who&&!wear&&!who.whole?hoodFor(who):'';if(hood)files.push(bodies[hood])
 const crown=mix.find(m=>m.worn&1)?.name||name
 const put=([body,head,...more])=>{const cowl=hood?more.pop():null;if(body&&head&&shown()&&!model.userData.figure){
  const hats=wear?.hat?more[0]:null
  // A piece that failed to arrive leaves the hero in the chest's whole suit.
  const suit=mix.length&&more.every(Boolean)?mix.map((m,i)=>({...m,asset:more[i]})):null,top=suit?crown:name
  fit(model,name,body,head,{size,race,she,bare:!cowl&&!helmed.has(top),hidden:cowl?hood!=='hood-cloth':masked.has(top),cowl:cowl&&{name:hood,asset:cowl,item:who.gear.head},wear,hats,simple:who?.simple,suit,who,lively:!!who&&!wear&&!who.whole});if(who&&!wear)regalia(model,name,who)}}
 if(files.every(ready))put(files.map(ready))
 else{
  // The old plain shapes wait out of sight. They come forward only if the files are lost or very late.
  const rig=model.userData.rig.rig,show=()=>{rig.visible=true};rig.visible=false
  const late=setTimeout(show,6000);late.unref?.()
  Promise.all(files.map(request)).then(put).finally(()=>{clearTimeout(late);show()})
 }
 if(bodies[arms]){
  const give=asset=>{if(asset&&shown()&&!model.userData.arms)arm(model,asset,who?.gear?.weapon?.lit)}
  const got=ready(bodies[arms]);if(got)give(got);else request(bodies[arms]).then(give)
 }
 return model
}

// Skin is marked in the shine picture, so one body serves every ancestry.
const skins=remember(new Map())
// What each ancestry's own face is painted with, a touch brighter, so arms and hands match it.
const flesh=['#d08a70','#b98660','#5a5170','#a3512f','#8f8145','#85827a','#a1483a','#9c302c','#6f88a8']
function skinned(m,race){
 if(!m.roughnessMap)return m
 const key=m.uuid+race;if(skins.has(key))return skins.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey(),tint={value:new T.Color(flesh[race])},own=new T.Color('#e2a077')   // the skin every body is painted with
 tint.value.r/=own.r;tint.value.g/=own.g;tint.value.b/=own.b
 c.userData={...m.userData};c.onBeforeCompile=(s,r)=>{base(s,r);s.uniforms.skinTint=tint;s.fragmentShader='uniform vec3 skinTint;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\ndiffuseColor.rgb*=mix(skinTint,vec3(1.),smoothstep(.1,.24,texelRoughness.r));')}
 c.customProgramCacheKey=()=>name+'-skin';skins.set(key,c);return c
}

// The plain shirt under an armour that is open behind is darkened, so it reads as padding.
const padding=remember(new Map())
function padded(m){
 if(padding.has(m.uuid))return padding.get(m.uuid)
 const c=m.clone();c.userData={...m.userData};c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.color.set('#5f6b86').multiply(m.color);padding.set(m.uuid,c);return c
}

// The bodies were sculpted short in the leg and broad in the chest. Each part is drawn out along
// its own bone, so a hero stands six heads tall and every armour set follows. Width, height, depth.
const frame={hips:[.95,1.02,.97],torso:[.93,1.06,.96],arm:[.93,1.05,.93],elbow:[.93,1.05,.93],hand:[1,1,1],leg:[.95,1.2,.95],shin:[.95,1.18,.95],ankle:[.97,1,.97],cape:[.95,1.1,1]}
const stout={3:.35,4:.8}                                       // dwarves stay short, orcs broad
const limb=n=>n.toLowerCase().replace(/(?<=arm|elbow|hand|leg|shin|ankle|grip)[rl]$/,'')
function reshape(at,race){
 const by=stout[race]??1,S=n=>{const q=frame[limb(n)];return q?new T.Vector3(...q.map(v=>1+(v-1)*by)):new T.Vector3(1,1,1)},new_=new Map(),old=n=>at.get(n)
 const rise=(S('leg').y-1)*(old('legr').y-old('shinr').y)+(S('shin').y-1)*(old('shinr').y-old('ankler').y)
 new_.set('hips',old('hips').clone().add(new T.Vector3(0,rise+(S('hips').y-1)*(old('hips').y-old('legr').y),0)))
 const put=(n,base)=>{if(old(n))new_.set(n,old(n).clone().sub(old(base)).multiply(S(base)).add(new_.get(base)))}
 put('torso','hips');put('head','torso');put('cape','torso')
 for(const q of ['r','l']){put('arm'+q,'torso');put('elbow'+q,'arm'+q);put('hand'+q,'elbow'+q);put('leg'+q,'hips');put('shin'+q,'leg'+q);put('ankle'+q,'shin'+q)}
 return {at:new_,S}
}
const drawn=new Map()
function stretch(skeleton,S,key,tuck){
 const k=skeleton.uuid+key+tuck;if(drawn.has(k))return drawn.get(k)
 const list=skeleton.boneInverses.map((m,i)=>new T.Matrix4().makeScale(...(tuck&&/^hand[rl]$/i.test(skeleton.bones[i].name)?[.001,.001,.001]:S(skeleton.bones[i].name))).multiply(m));drawn.set(k,list);return list
}

// How far the back of an outfit stands out behind the spine, so that a bow lies on it and not in it.
const backs=remember(new Map())
function depth(asset,meshes){
 if(backs.has(asset))return backs.get(asset)
 const far=[]
 for(const m of meshes){
  if(m.userData.face||m.userData.lod)continue
  const P=m.geometry.attributes.position,B=m.geometry.attributes.skinIndex,W=m.geometry.attributes.skinWeight,names=m.skeleton.bones.map(b=>b.name.toLowerCase()),v=new T.Vector3(),near=m.skeleton.boneInverses[names.indexOf('torso')]
  if(near)for(let i=0;i<P.count;i+=3){let k=0;for(let j=1;j<4;j++)if(W.getComponent(i,j)>W.getComponent(i,k))k=j
   const n=names[B.getComponent(i,k)];if(n!=='torso'&&n!=='cape')continue
   v.fromBufferAttribute(P,i).applyMatrix4(near);if(Math.abs(v.x)<.2&&v.y>-.05&&v.y<.8&&v.z<0)far.push(-v.z)}
 }
 far.sort((a,b)=>a-b);const d=Math.min(.5,Math.max(.19,(far[Math.floor(far.length*.96)]||.2)*.96-.01));backs.set(asset,d);return d
}

// Suits differ a little in the length of a forearm or a shin. A borrowed piece takes the length of
// the limb it goes on.
const skull=new T.SphereGeometry(.11,14,10),hood=new T.MeshStandardMaterial({color:'#2b2328',roughness:.95}),leather=new T.MeshStandardMaterial({color:'#5a3d31',roughness:.9});for(const a of [skull,hood,leather])a.userData.shared=true
const places=asset=>{const at=new Map();asset.scene.traverse(o=>{if(o.isBone)at.set(o.name.toLowerCase(),new T.Vector3().setFromMatrixPosition(o.matrixWorld))});return at}
const next={arm:'elbow',elbow:'hand',leg:'shin',shin:'ankle'}
const match=(n,at,own)=>{const b=next[n];return new T.Vector3(1,b?at.get(n+'r').distanceTo(at.get(b+'r'))/own.get(n+'r').distanceTo(own.get(b+'r')):1,1)}

// Blades, hammers and shields were drawn for broader hands.
const heavy=new Set([0,1,8])
function fit(model,name,asset,head,{cowl,size,race,she,bare,hidden,wear,hats,simple,suit,who,lively}){
 const f=model.userData.rig,rig=f.rig,at=new Map(),grips=new Map(),meshes=[]
 asset.scene.updateMatrixWorld(true)
 asset.scene.traverse(o=>{if(o.isBone&&/^grip/i.test(o.name))grips.set(o.name.toLowerCase(),o.position);if(o.isBone)at.set(o.name.toLowerCase(),new T.Vector3().setFromMatrixPosition(o.matrixWorld));if(o.isSkinnedMesh&&!suit)meshes.push({mesh:o})})
 if(suit)for(const q of suit){q.asset.scene.updateMatrixWorld(true);const own=places(q.asset);q.asset.scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push({mesh:o,q,own})})}
 if(!meshes.length)return
 const worn_=hats&&wear?.hat?'hat_'+wear.hat:''
 if(worn_)hats.scene.traverse(o=>{if(o.isSkinnedMesh&&o.name.replace(/_lod\d$/,'')===worn_){o.userData.hat=true;meshes.push({mesh:o})}})
 if(cowl)cowl.asset.scene.traverse(o=>{if(o.isSkinnedMesh){o.userData.hat=true;meshes.push({mesh:o,cowl})}})
 if(!hidden)head.scene.traverse(o=>{if(o.isSkinnedMesh&&(bare||!/^crown/i.test(o.name))){o.userData.face=true;meshes.push({mesh:o})}})
 const child=!!wear?.child,shape=child?null:reshape(at,race),P=n=>(shape?.at||at).get(n.toLowerCase()),len=(a,b)=>P(a).distanceTo(P(b))
 // Yesterday's shapes step aside; what the hero carries stays.
 const held=new Set();for(const l of f.limbs)l.weapon?.traverse(o=>held.add(o))
 rig.traverse(o=>{if((o.isMesh||o.isSprite)&&!held.has(o)&&o.name!=='relic'&&!o.userData.sculpted){o.visible=false;o.userData.replaced=true}})
 {const {1:x,2:y,3:z}=folk[race]||folk[0];const w=she?[.92,.985,.95]:[1,1,1];rig.scale.set(size*x*w[0],size*y*w[1],size*z*w[2])}
 const hips=new T.Group();hips.name='hips';hips.position.copy(P('hips'));rig.add(hips);f.hips=hips
 f.body.position.copy(P('torso'))
 const from=(node,n,base)=>node.position.copy(P(n)).sub(P(base))
 from(f.head,'head','torso');f.head.scale.setScalar(child?1.07:.91);if(f.cape)from(f.cape,'cape','torso')
 const joint=new Map([['hips',hips],['torso',f.body],['head',f.head],['cape',f.cape||f.body]])
 f.limbs.forEach((l,i)=>{
  const s=side[i]
  // Simple people are made without elbows and knees. They get them here.
  if(!l.elbow){l.elbow=new T.Group();l.arm.add(l.elbow);if(l.weapon)l.elbow.add(l.weapon)}
  if(!l.shin){l.shin=new T.Group();l.leg.add(l.shin)}
  if(!l.ankle){l.ankle=new T.Group();l.shin.add(l.ankle)}
  from(l.arm,'arm'+s,'torso');l.elbow.position.set(0,-len('arm'+s,'elbow'+s),0)
  const hand=new T.Group();hand.name='hand'+s;hand.position.set(0,-len('elbow'+s,'hand'+s),0);l.elbow.add(hand)
  if(l.weapon){
   const holder=l.weapon.parent;if(holder!==l.elbow){holder.position.set(0,0,0);holder.scale.setScalar(1)}
   const grip=grips.get('grip'+s.toLowerCase());l.weapon.position.set(0,-len('elbow'+s,'hand'+s),0);if(grip)l.weapon.position.add(grip);else l.weapon.position.add(new T.Vector3(0,-.085,.035));l.weapon.scale.multiplyScalar((heavy.has(f.cls)?.86:1)/size)
  }
  l.leg.position.copy(P('leg'+s));l.leg.scale.setScalar(1);l.shin.position.set(0,-len('leg'+s,'shin'+s),0);l.ankle.position.set(0,-len('shin'+s,'ankle'+s),0)
  joint.set('arm'+s.toLowerCase(),l.arm).set('elbow'+s.toLowerCase(),l.elbow).set('hand'+s.toLowerCase(),hand).set('leg'+s.toLowerCase(),l.leg).set('shin'+s.toLowerCase(),l.shin).set('ankle'+s.toLowerCase(),l.ankle)
 })
 const worn=[],stand=worn_||cowl?hatStand(f.head,(folk[race]||folk[0])[0]):null
 if(wear?.child)f.head.scale.setScalar(1.22)
 // The simple face underneath no longer needs to come alive up close.
 delete model.userData.meet;f.face=null
 for(const {mesh:m,q,own,cowl} of meshes){
  const bones=m.skeleton.bones.map(b=>m.userData.hat&&b.name.toLowerCase()==='head'?stand:joint.get(b.name.toLowerCase())||f.body)
  tide(m.material);if(m.userData.face)m.material.color.setScalar(.84)   // faces sit in full sun
  const g=new T.SkinnedMesh(worn_&&/^crown/i.test(m.name)?crop(m,wear.hat):q?piece(m,cutName(q.name,she),q.worn):m.geometry,wear&&!m.userData.face?dyed(m.userData.hat?m.material:skinned(m.material,race),wear.a,wear.b):m.userData.face||cowl?m.material:q?.lining?padded(skinned(m.material,race)):skinned(m.material,race));g.name=m.name;g.userData.lod=m.userData.lod||0;g.userData.face=!!m.userData.face;g.userData.item=(cowl||q)?.item;g.userData.suit=(cowl||q)?.name;if(lively&&!g.userData.face&&!cowl)quicken(g,m,cutName(q?.name||name,she),moodOf(q?q.item:who?.gear?.chest));if(lively)g.material=outline(g.material);g.castShadow=g.receiveShadow=true
  if(wear&&g.userData.face&&(worn_||!/^crown/i.test(m.name)))g.castShadow=false
  // From far off the soft patch under the feet is shadow enough.
  if(g.userData.lod>1)g.castShadow=false
  g.boundingSphere=m.boundingSphere.clone();rig.add(g)
  g.bind(new T.Skeleton(bones,shape?stretch(m.skeleton,own?n=>shape.S(n).multiply(match(limb(n),at,own)):shape.S,(stout[race]??1)+(own?name:''),!wear&&name!=='long-shadow'):m.skeleton.boneInverses),new T.Matrix4());g.frustumCulled=false;g.onBeforeRender=tick
  g.visible=!g.userData.lod;worn.push(g)
 }
 if(f.cls===2&&!wear){const q=suit?.find(q=>q.worn>>7&1);f.spine=depth(q?.asset||asset,meshes.filter(m=>m.q===q).map(m=>m.mesh))}
 const helm=suit?.find(q=>q.worn&1)
 if(helm&&hollow.has(helm.name)&&!(helm.worn>>7&1)){const cap=new T.Mesh(skull,helm.name.startsWith('set-wayfarer')?leather:hood);cap.position.set(0,.13,-.05);if(cap.material===leather){cap.scale.set(1.16,1.3,1.1);cap.position.set(0,.125,-.04)}cap.userData.sculpted=true;f.head.add(cap)}
 const palms=wear||name==='long-shadow'?[]:fitHands(f,suit?.find(q=>q.worn>>3&1).name||name,flesh[race],{size:she?.92:1.04})
 model.userData.figure={asset,meshes:worn,folk:!!wear,far(k){
  // Step 3 also thins what the hands hold. Only the lowest picture setting asks for it.
  const top=asset.steps[asset.steps.length-1]
  for(const m of worn){m.visible=m.userData.lod===Math.min(k,top)}
  for(const m of palms)m.visible=m.userData.lod===Math.min(k,1)
  this.step=k;model.userData.wield?.(k)
  if(this.slim!==k>2){this.slim=k>2;for(const l of f.limbs)l.weapon?.traverse(o=>{if(o.isMesh)lighten(o,k>2)})}}}
 // Others arrive in their lightest shape. The next frame looks at how near they are.
 if(wear||simple)model.userData.figure.far(2)
 model.userData.dressed?.(model)
}

// Fire in the eyes, stones and cloak rolls slowly upward instead of sitting still.
const clock={value:0}
function tide(m){
 if(!m.emissiveMap||m.userData.tide)return
 m.userData.tide=true
 const base=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{
  base(s,r);s.uniforms.tide=clock
  s.fragmentShader='uniform float tide;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.62+.5*sin(tide*2.1+vViewPosition.y*7.)*sin(tide*1.3+vViewPosition.x*4.+vViewPosition.y*3.);')
 }
 m.customProgramCacheKey=()=>key+'-tide'
}
const tick=()=>{clock.value=performance.now()/1000%600}

// A weapon that has been through the Proving: black all over, and lit from inside in the colour of its class.
const forms=new Map()
function provenSkin(m,tint){
 const key=m.uuid+tint;if(forms.has(key))return forms.get(key)
 const c=m.clone(),base=m.onBeforeCompile,name=m.customProgramCacheKey();c.userData={...m.userData,shared:true};c.metalness=Math.max(.75,m.metalness||0)
 c.onBeforeCompile=(s,r)=>{base(s,r);s.uniforms.formTint={value:new T.Color(tint)};s.fragmentShader='uniform vec3 formTint;float formLight;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nformLight=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(.006,.006,.012),vec3(.11,.11,.15),formLight);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=formTint*(dot(totalEmissiveRadiance,vec3(.5))*1.6+.55*smoothstep(.5,.85,formLight));')}
 c.customProgramCacheKey=()=>name+'-proven';forms.set(key,c);return c
}

// A set's weapons share one file: the sword on the right-hand joint, the shield on the left.
function arm(model,asset,lit){
 const l=model.userData.rig.limbs,hold={handr:l[0].weapon,handl:l[1].weapon}
 if(!hold.handr)return
 // A bow keeps its string, which each archer draws for themselves.
 for(const w of [hold.handr,hold.handl]){let some=false;w?.traverse(o=>{if(o.userData.forged){o.visible=false;some=true}});if(!some)w?.traverse(o=>{if(o!==w)o.visible=false})}
 asset.scene.updateMatrixWorld(true)
 const list=[],held=[]
 asset.scene.traverse(o=>{if(o.isSkinnedMesh)list.push(o)})
 for(const m of list){
  tide(m.material)
  const g=new T.SkinnedMesh(m.geometry,lit?.form?provenSkin(m.material,lit.tint):m.material);g.name=m.name;g.userData.lod=m.userData.lod||0;g.castShadow=g.receiveShadow=true
  g.onBeforeRender=tick;g.userData.sculpted=true;model.userData.rig.rig.add(g)
  g.bind(new T.Skeleton(m.skeleton.bones.map(b=>hold[b.name.toLowerCase()]||hold.handr),m.skeleton.boneInverses),new T.Matrix4());g.frustumCulled=false;g.visible=!g.userData.lod;held.push(g)
 }
 model.userData.arms=asset
 // Two orders carve their staffs from whole trunks. Slimmer, they fit the hand.
 if(/(cinder|wildroot)-staff/.test(asset.url)){hold.handr.scale.x*=.76;hold.handr.scale.z*=.76}
 // Only the Wayfarer axe was carved with its blade on the other side.
 model.userData.rig.keen=/wayfarer-axe/.test(asset.url)?1:-1
 // Weapons step down with the body that carries them.
 const steps=Math.max(...held.map(g=>g.userData.lod))
 const glow=lit?kindle(model,held,lit):null
 model.userData.wield=k=>{for(const g of held)g.visible=g.userData.lod===Math.min(k,steps);glow?.()}
 if(model.userData.figure?.step)model.userData.wield(model.userData.figure.step)
}

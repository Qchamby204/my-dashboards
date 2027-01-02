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
 'recruit-rogue':'models/recruit-rogue.glb?v=825492da34e6',
 'recruit-shaman-w':'models/recruit-shaman-w.glb?v=dba74594894d',
 'recruit-shaman':'models/recruit-shaman.glb?v=92b47915be18',
 'recruit-druid-w':'models/recruit-druid-w.glb?v=295a9bc31128',
 'recruit-druid':'models/recruit-druid.glb?v=236e7245f211',
 'recruit-priest-w':'models/recruit-priest-w.glb?v=a0de0841b3b6',
 'recruit-priest':'models/recruit-priest.glb?v=9ab1b18bf498',
 'recruit-warlock-w':'models/recruit-warlock-w.glb?v=a3998cfb28c8',
 'recruit-warlock':'models/recruit-warlock.glb?v=f87567e6d83d',
 'recruit-mage-w':'models/recruit-mage-w.glb?v=b9405371feff',
 'recruit-mage':'models/recruit-mage.glb?v=7c27a123004f',
 'recruit-rogue-w':'models/recruit-rogue-w.glb?v=d777b0dd3ffb',
 'recruit-hunter-w':'models/recruit-hunter-w.glb?v=2bed830e2c2b',
 'recruit-hunter':'models/recruit-hunter.glb?v=3e2b58ffc720',
 'recruit-paladin-w':'models/recruit-paladin-w.glb?v=68421cb363cc',
 'recruit-paladin':'models/recruit-paladin.glb?v=d51297b8d5fa',
 'recruit-warrior-w':'models/recruit-warrior-w.glb?v=60978e6f2749',
 'recruit-warrior':'models/recruit-warrior.glb?v=007301a5851b',
 'warrior-plate':'models/warrior-plate.glb?v=7161e8d71135',
 'warrior-plate-w':'models/warrior-plate-w.glb?v=bf1325bbe9d9',
 'warrior-sunlion':'models/warrior-sunlion.glb?v=48e436cde773',
 'warrior-sunlion-w':'models/warrior-sunlion-w.glb?v=224fe94514e4',
 'warrior-cinder':'models/warrior-cinder.glb?v=2c11f8e77cac',
 'warrior-cinder-w':'models/warrior-cinder-w.glb?v=33ad3c84c8bd',
 'mage-winterglass':'models/mage-winterglass.glb?v=49a66f78d371',
 'mage-winterglass-w':'models/mage-winterglass-w.glb?v=eb1a836661d0',
 'robe-fine':'models/robe-fine.glb?v=53ee9833f222',
 'robe-fine-w':'models/robe-fine-w.glb?v=bba9c56a1747',
 'leather-fine':'models/leather-fine.glb?v=337ce7b05dd2',
 'leather-fine-w':'models/leather-fine-w.glb?v=a2aabbc50981',
 'set-wayfarer':'models/set-wayfarer.glb?v=13ce4367412a',
 'set-wayfarer-w':'models/set-wayfarer-w.glb?v=dfd0faf922fe',
 'set-copperthorn':'models/set-copperthorn.glb?v=dcdde4c3b7d3',
 'set-copperthorn-w':'models/set-copperthorn-w.glb?v=e7e7460f1387',
 'set-wildroot':'models/set-wildroot.glb?v=3b1d61ed7aa6',
 'set-wildroot-w':'models/set-wildroot-w.glb?v=83faa19645f5',
 'head-human':'models/head-human.glb?v=269d44aadc81',
 'head-highelf':'models/head-highelf.glb?v=a3b76d572081',
 'head-darkelf':'models/head-darkelf.glb?v=cc8f1ea6e5a7',
 'head-dwarf':'models/head-dwarf.glb?v=5b4bf0f2f85f',
 'head-orc':'models/head-orc.glb?v=dca9826c9c8c',
 'head-undead':'models/head-undead.glb?v=f54eac969b30',
 'head-dragonkin':'models/head-dragonkin.glb?v=c52daca38f4c',
 'head-fellborn':'models/head-fellborn.glb?v=4ed9d5544aa3',
 'head-auralin':'models/head-auralin.glb?v=d87762bbe503',
 'folk-work':'models/folk-work.glb?v=c7151a5fc917',
 'folk-coat':'models/folk-coat.glb?v=5a56c1f281e8',
 'folk-gown':'models/folk-gown.glb?v=e416c8989062',
 'folk-guard':'models/folk-guard.glb?v=abae8035058e',
 'folk-work-w':'models/folk-work-w.glb?v=96e24d4d10c5',
 'folk-coat-w':'models/folk-coat-w.glb?v=c95ad559181f',
 'folk-gown-w':'models/folk-gown-w.glb?v=e1a4c6bb80ea',
 'folk-guard-w':'models/folk-guard-w.glb?v=4f7cfba82d43',
 'folk-apron':'models/folk-apron.glb?v=e2233cb387fb',
 'folk-apron-w':'models/folk-apron-w.glb?v=d41ecc565657',
 'hood-cloth':'models/hood-cloth.glb?v=b3b7c1154368',
 'hood-leather':'models/hood-leather.glb?v=db269bf6678a',
 'hood-plate':'models/hood-plate.glb?v=972ebaec9a16',
 'folk-hats':'models/folk-hats.glb?v=90c64104ff46',
 // The same outfits and ancestries on a woman's body.
 'head-human-w':'models/head-human-w.glb?v=1fe061bb1ceb',
 'head-highelf-w':'models/head-highelf-w.glb?v=e1a13d81fb17',
 'head-darkelf-w':'models/head-darkelf-w.glb?v=d5c02c6da264',
 'head-dwarf-w':'models/head-dwarf-w.glb?v=3db2015d260e',
 'head-orc-w':'models/head-orc-w.glb?v=20dd42ce1cf8',
 'head-undead-w':'models/head-undead-w.glb?v=c9636fb9411f',
 'head-dragonkin-w':'models/head-dragonkin-w.glb?v=7a63e00877b2',
 'head-fellborn-w':'models/head-fellborn-w.glb?v=40d686cbca4c',
 'head-auralin-w':'models/head-auralin-w.glb?v=5ce4210491be',
 'set-astral':'models/set-astral.glb?v=3d4ccb0867d3',
 'set-astral-w':'models/set-astral-w.glb?v=cf69da575599',
 'set-firstlight':'models/set-firstlight.glb?v=1425adcaa9cb',
 'set-firstlight-w':'models/set-firstlight-w.glb?v=cad257dd1b1e',
 'set-sunlion-robe':'models/set-sunlion-robe.glb?v=735d37175a64',
 'set-sunlion-robe-w':'models/set-sunlion-robe-w.glb?v=957364c8a78b',
 'set-sunlion-leather':'models/set-sunlion-leather.glb?v=c8b73436df3d',
 'set-sunlion-leather-w':'models/set-sunlion-leather-w.glb?v=fd5a2121083c',
 'set-cinder-robe':'models/set-cinder-robe.glb?v=04c8cc6eb639',
 'set-cinder-robe-w':'models/set-cinder-robe-w.glb?v=f88e0afb68ce',
 'set-cinder-leather':'models/set-cinder-leather.glb?v=602cac097397',
 'set-cinder-leather-w':'models/set-cinder-leather-w.glb?v=68ac239137d2',
 'set-winterglass-plate':'models/set-winterglass-plate.glb?v=4ec288969f2f',
 'set-winterglass-plate-w':'models/set-winterglass-plate-w.glb?v=a7d813ba4702',
 'set-winterglass-leather':'models/set-winterglass-leather.glb?v=76f450b858d4',
 'set-winterglass-leather-w':'models/set-winterglass-leather-w.glb?v=42ad022634d3',
 'set-hollowchoir':'models/set-hollowchoir.glb?v=3616159206c3',
 'set-hollowchoir-w':'models/set-hollowchoir-w.glb?v=f4c626b69366',
 'set-eclipse':'models/set-eclipse.glb?v=9c6e67e6fe73',
 'set-eclipse-w':'models/set-eclipse-w.glb?v=4a3ab16029fc',
 'set-gravetoll':'models/set-gravetoll.glb?v=bde39754c5a3',
 'set-gravetoll-w':'models/set-gravetoll-w.glb?v=4820e8c5dc52',
 'set-drownedking':'models/set-drownedking.glb?v=141edd6bdb74',
 'set-drownedking-w':'models/set-drownedking-w.glb?v=f49004168d6e',
 'set-stormshard':'models/set-stormshard.glb?v=2fdce64ae0a0',
 'set-stormshard-w':'models/set-stormshard-w.glb?v=eaf1557c9fad',
 'set-duskwing':'models/set-duskwing.glb?v=c34f27acb212',
 'set-duskwing-w':'models/set-duskwing-w.glb?v=f1098dbc8814',
 'set-lasthour':'models/set-lasthour.glb?v=97769ec44c1c',
 'set-lasthour-w':'models/set-lasthour-w.glb?v=fff22228c4b9',
 'set-warhorn':'models/set-warhorn.glb?v=67d008842d23',
 'set-warhorn-w':'models/set-warhorn-w.glb?v=0ba283a4995c',
 'set-ashenmaw':'models/set-ashenmaw.glb?v=f98d0803ccac',
 'set-ashenmaw-w':'models/set-ashenmaw-w.glb?v=927f82b09242',
 'set-gravebloom':'models/set-gravebloom.glb?v=253e262f4500',
 'set-gravebloom-w':'models/set-gravebloom-w.glb?v=e683d8eff8dd',
 'set-galetyrant':'models/set-galetyrant.glb?v=30397ba10065',
 'set-galetyrant-w':'models/set-galetyrant-w.glb?v=b7508214234f',
 // Fifteen families of named weapons, six shapes each: see families.js.
 'arms-cairnfang-blade':'models/arms-cairnfang-blade.glb?v=70ee73d9ef2c',
 'arms-cairnfang-hammer':'models/arms-cairnfang-hammer.glb?v=0bc2850c44b3',
 'arms-cairnfang-bow':'models/arms-cairnfang-bow.glb?v=5dc44683c992',
 'arms-cairnfang-knives':'models/arms-cairnfang-knives.glb?v=d5ca636f4580',
 'arms-cairnfang-staff':'models/arms-cairnfang-staff.glb?v=1b0dc33f01c0',
 'arms-cairnfang-axe':'models/arms-cairnfang-axe.glb?v=f86b290c965f',
 'arms-gravetoll-blade':'models/arms-gravetoll-blade.glb?v=61f16262e6be',
 'arms-gravetoll-hammer':'models/arms-gravetoll-hammer.glb?v=3d9414dd02b2',
 'arms-gravetoll-bow':'models/arms-gravetoll-bow.glb?v=0c71e1f4d962',
 'arms-gravetoll-knives':'models/arms-gravetoll-knives.glb?v=c580d57d024b',
 'arms-gravetoll-staff':'models/arms-gravetoll-staff.glb?v=5dd4d69dde6d',
 'arms-gravetoll-axe':'models/arms-gravetoll-axe.glb?v=550e9ae54495',
 'arms-drownedking-blade':'models/arms-drownedking-blade.glb?v=599898e787cf',
 'arms-drownedking-hammer':'models/arms-drownedking-hammer.glb?v=97b17dd04a77',
 'arms-drownedking-bow':'models/arms-drownedking-bow.glb?v=d0759ffe6198',
 'arms-drownedking-knives':'models/arms-drownedking-knives.glb?v=3d23dc92aaf8',
 'arms-drownedking-staff':'models/arms-drownedking-staff.glb?v=afb34c211424',
 'arms-drownedking-axe':'models/arms-drownedking-axe.glb?v=2d255f5634b0',
 'arms-deadstar-blade':'models/arms-deadstar-blade.glb?v=6531ce37ee6c',
 'arms-deadstar-hammer':'models/arms-deadstar-hammer.glb?v=174326942a33',
 'arms-deadstar-bow':'models/arms-deadstar-bow.glb?v=f546e14ea598',
 'arms-deadstar-knives':'models/arms-deadstar-knives.glb?v=a406f476125d',
 'arms-deadstar-staff':'models/arms-deadstar-staff.glb?v=12e19276a729',
 'arms-deadstar-axe':'models/arms-deadstar-axe.glb?v=0413242d0b76',
 'arms-stormshard-blade':'models/arms-stormshard-blade.glb?v=d101060d5025',
 'arms-stormshard-hammer':'models/arms-stormshard-hammer.glb?v=6a27d26a4051',
 'arms-stormshard-bow':'models/arms-stormshard-bow.glb?v=98e6162e95ab',
 'arms-stormshard-knives':'models/arms-stormshard-knives.glb?v=a76edc43116d',
 'arms-stormshard-staff':'models/arms-stormshard-staff.glb?v=6aa6e9fe6547',
 'arms-stormshard-axe':'models/arms-stormshard-axe.glb?v=d417fef53fef',
 'arms-duskwing-blade':'models/arms-duskwing-blade.glb?v=d5ece75f744c',
 'arms-duskwing-hammer':'models/arms-duskwing-hammer.glb?v=3bad12fc7e0d',
 'arms-duskwing-bow':'models/arms-duskwing-bow.glb?v=e7bf5206d254',
 'arms-duskwing-knives':'models/arms-duskwing-knives.glb?v=1ab26a7edc21',
 'arms-duskwing-staff':'models/arms-duskwing-staff.glb?v=de92d81db3fe',
 'arms-duskwing-axe':'models/arms-duskwing-axe.glb?v=a4d757e1b9b3',
 'arms-furnace-blade':'models/arms-furnace-blade.glb?v=94e1aad9fc80',
 'arms-furnace-hammer':'models/arms-furnace-hammer.glb?v=83f704f070fc',
 'arms-furnace-bow':'models/arms-furnace-bow.glb?v=b3e047364276',
 'arms-furnace-knives':'models/arms-furnace-knives.glb?v=533ada19feea',
 'arms-furnace-staff':'models/arms-furnace-staff.glb?v=4248f29e921e',
 'arms-furnace-axe':'models/arms-furnace-axe.glb?v=33712ff34f33',
 'arms-seraph-blade':'models/arms-seraph-blade.glb?v=a7c80fd9d4bc',
 'arms-seraph-hammer':'models/arms-seraph-hammer.glb?v=6b85de0a9e85',
 'arms-seraph-bow':'models/arms-seraph-bow.glb?v=3fe9e20960f5',
 'arms-seraph-knives':'models/arms-seraph-knives.glb?v=4e8d13edaa45',
 'arms-seraph-staff':'models/arms-seraph-staff.glb?v=61b29f12b19b',
 'arms-seraph-axe':'models/arms-seraph-axe.glb?v=b5fc4ef7185a',
 'arms-lasthour-blade':'models/arms-lasthour-blade.glb?v=68c7f3de9041',
 'arms-lasthour-hammer':'models/arms-lasthour-hammer.glb?v=f452ea7c4d35',
 'arms-lasthour-bow':'models/arms-lasthour-bow.glb?v=b8b9f0a92331',
 'arms-lasthour-knives':'models/arms-lasthour-knives.glb?v=3f6b0d994679',
 'arms-lasthour-staff':'models/arms-lasthour-staff.glb?v=f0112b6f5f3d',
 'arms-lasthour-axe':'models/arms-lasthour-axe.glb?v=62746d62dcca',
 'arms-warhorn-blade':'models/arms-warhorn-blade.glb?v=dd04bcc45b07',
 'arms-warhorn-hammer':'models/arms-warhorn-hammer.glb?v=75d1c89aec1b',
 'arms-warhorn-bow':'models/arms-warhorn-bow.glb?v=94ffa3c5cf0f',
 'arms-warhorn-knives':'models/arms-warhorn-knives.glb?v=f8ea9a2ba84b',
 'arms-warhorn-staff':'models/arms-warhorn-staff.glb?v=0a6ef6162d6a',
 'arms-warhorn-axe':'models/arms-warhorn-axe.glb?v=30a88d9bbc7c',
 'arms-ashenmaw-blade':'models/arms-ashenmaw-blade.glb?v=d376b65aa618',
 'arms-ashenmaw-hammer':'models/arms-ashenmaw-hammer.glb?v=7f5b027a8600',
 'arms-ashenmaw-bow':'models/arms-ashenmaw-bow.glb?v=8766838b88ca',
 'arms-ashenmaw-knives':'models/arms-ashenmaw-knives.glb?v=b3c12b8b3509',
 'arms-ashenmaw-staff':'models/arms-ashenmaw-staff.glb?v=20caf58052e2',
 'arms-ashenmaw-axe':'models/arms-ashenmaw-axe.glb?v=70bd39e9b176',
 'arms-gravebloom-blade':'models/arms-gravebloom-blade.glb?v=dd77fcf3c66c',
 'arms-gravebloom-hammer':'models/arms-gravebloom-hammer.glb?v=78fe3710903b',
 'arms-gravebloom-bow':'models/arms-gravebloom-bow.glb?v=4411b75b7678',
 'arms-gravebloom-knives':'models/arms-gravebloom-knives.glb?v=4269ec2b27b9',
 'arms-gravebloom-staff':'models/arms-gravebloom-staff.glb?v=f87e4c93ff78',
 'arms-gravebloom-axe':'models/arms-gravebloom-axe.glb?v=8f495e6a1a2b',
 'arms-galetyrant-blade':'models/arms-galetyrant-blade.glb?v=c3680e91141c',
 'arms-galetyrant-hammer':'models/arms-galetyrant-hammer.glb?v=5b58d9678b9c',
 'arms-galetyrant-bow':'models/arms-galetyrant-bow.glb?v=39089f2c596d',
 'arms-galetyrant-knives':'models/arms-galetyrant-knives.glb?v=d0823c6b9d16',
 'arms-galetyrant-staff':'models/arms-galetyrant-staff.glb?v=6e65454ddd44',
 'arms-galetyrant-axe':'models/arms-galetyrant-axe.glb?v=c2d4790af75f',
 'arms-eclipse-blade':'models/arms-eclipse-blade.glb?v=e9afef35081a',
 'arms-eclipse-hammer':'models/arms-eclipse-hammer.glb?v=4517eb9e6446',
 'arms-eclipse-bow':'models/arms-eclipse-bow.glb?v=f9c5cd5e9aa8',
 'arms-eclipse-knives':'models/arms-eclipse-knives.glb?v=dd97a1dbccdf',
 'arms-eclipse-staff':'models/arms-eclipse-staff.glb?v=ccaab199567d',
 'arms-eclipse-axe':'models/arms-eclipse-axe.glb?v=5497bf9e78e2',
 'arms-hollowchoir-blade':'models/arms-hollowchoir-blade.glb?v=a5b4ff933e57',
 'arms-hollowchoir-hammer':'models/arms-hollowchoir-hammer.glb?v=82ac56df21fe',
 'arms-hollowchoir-bow':'models/arms-hollowchoir-bow.glb?v=9ed212fba428',
 'arms-hollowchoir-knives':'models/arms-hollowchoir-knives.glb?v=f49b1f3d1718',
 'arms-hollowchoir-staff':'models/arms-hollowchoir-staff.glb?v=985d5947f587',
 'arms-hollowchoir-axe':'models/arms-hollowchoir-axe.glb?v=1401f33367db',
 // Each class sets out with arms of its own.
 'arms-recruit-warrior':'models/arms-recruit-warrior.glb?v=b31e75e43952',
 'arms-recruit-paladin':'models/arms-recruit-paladin.glb?v=9746da48bb04',
 'arms-recruit-hunter':'models/arms-recruit-hunter.glb?v=3f86ead43570',
 'arms-recruit-rogue':'models/arms-recruit-rogue.glb?v=4348fd66c5c5',
 'arms-recruit-mage':'models/arms-recruit-mage.glb?v=bca9af4966f4',
 'arms-recruit-warlock':'models/arms-recruit-warlock.glb?v=85de78d9436e',
 'arms-recruit-priest':'models/arms-recruit-priest.glb?v=83de3aaa2096',
 'arms-recruit-druid':'models/arms-recruit-druid.glb?v=1a018763ac12',
 'arms-recruit-shaman':'models/arms-recruit-shaman.glb?v=4b5439d60046',
 // Rare, epic and legendary weapons.
 'arms-legend-warrior':'models/arms-legend-warrior.glb?v=6e2faf5a0396',
 'arms-legend-paladin':'models/arms-legend-paladin.glb?v=5d1194508258',
 'arms-legend-hunter':'models/arms-legend-hunter.glb?v=feb18291edd9',
 'arms-legend-rogue':'models/arms-legend-rogue.glb?v=9111252506a8',
 'arms-legend-mage':'models/arms-legend-mage.glb?v=68e793a2685d',
 'arms-legend-warlock':'models/arms-legend-warlock.glb?v=06c3edd70969',
 'arms-legend-priest':'models/arms-legend-priest.glb?v=beae76789eaf',
 'arms-legend-druid':'models/arms-legend-druid.glb?v=5a41dca941f5',
 'arms-legend-shaman':'models/arms-legend-shaman.glb?v=7024f68bec4a',
 'arms-rare-blade':'models/arms-rare-blade.glb?v=5c4f3ca7d27b',
 'arms-rare-hammer':'models/arms-rare-hammer.glb?v=efb45c9860df',
 'arms-rare-axe':'models/arms-rare-axe.glb?v=216c26ff28cd',
 'arms-rare-staff':'models/arms-rare-staff.glb?v=edcd6d9de534',
 'arms-rare-bow':'models/arms-rare-bow.glb?v=01d5315ecf45',
 'arms-rare-knives':'models/arms-rare-knives.glb?v=d477d30a8c5d',
 'arms-epic-blade':'models/arms-epic-blade.glb?v=aead9e1da035',
 'arms-epic-hammer':'models/arms-epic-hammer.glb?v=b4ec0c8dda57',
 'arms-epic-axe':'models/arms-epic-axe.glb?v=6198d332b860',
 'arms-epic-staff':'models/arms-epic-staff.glb?v=fe495b45d662',
 'arms-epic-bow':'models/arms-epic-bow.glb?v=9228c771257a',
 'arms-epic-knives':'models/arms-epic-knives.glb?v=eddc43fc86a7',
 'arms-sunlion':'models/arms-sunlion.glb?v=3e115ce1bdbe',
 // One weapon for each way of fighting. Hammers and axes bring the shield of their set.
 'arms-wayfarer-blade':'models/arms-wayfarer-blade.glb?v=c8b7a8bc167f',
 'arms-wayfarer-hammer':'models/arms-wayfarer-hammer.glb?v=921bae19af80',
 'arms-wayfarer-bow':'models/arms-wayfarer-bow.glb?v=8e57205b3edc',
 'arms-wayfarer-knives':'models/arms-wayfarer-knives.glb?v=2b2caa851549',
 'arms-wayfarer-staff':'models/arms-wayfarer-staff.glb?v=95eb34fc3a16',
 'arms-wayfarer-axe':'models/arms-wayfarer-axe.glb?v=fc67086a1527',
 'arms-copperthorn-blade':'models/arms-copperthorn-blade.glb?v=24bc3085dfbd',
 'arms-copperthorn-hammer':'models/arms-copperthorn-hammer.glb?v=aff275459945',
 'arms-copperthorn-bow':'models/arms-copperthorn-bow.glb?v=e17fbc3272e5',
 'arms-copperthorn-knives':'models/arms-copperthorn-knives.glb?v=7dbf3b4a2da1',
 'arms-copperthorn-staff':'models/arms-copperthorn-staff.glb?v=db417a1a3ad7',
 'arms-copperthorn-axe':'models/arms-copperthorn-axe.glb?v=ad222ccd6933',
 'arms-winterglass-blade':'models/arms-winterglass-blade.glb?v=2f1dd7a1a585',
 'arms-winterglass-hammer':'models/arms-winterglass-hammer.glb?v=01a90311e364',
 'arms-winterglass-bow':'models/arms-winterglass-bow.glb?v=094fdf0e4432',
 'arms-winterglass-knives':'models/arms-winterglass-knives.glb?v=da329e51aa0b',
 'arms-winterglass-staff':'models/arms-winterglass-staff.glb?v=30ce31b84e90',
 'arms-winterglass-axe':'models/arms-winterglass-axe.glb?v=82e5a4f40170',
 'arms-sunlion-hammer':'models/arms-sunlion-hammer.glb?v=fe582f4e12a3',
 'arms-sunlion-bow':'models/arms-sunlion-bow.glb?v=c82e50d128d4',
 'arms-sunlion-knives':'models/arms-sunlion-knives.glb?v=58bc0f840de5',
 'arms-sunlion-staff':'models/arms-sunlion-staff.glb?v=11b375eca5cb',
 'arms-sunlion-axe':'models/arms-sunlion-axe.glb?v=60b5dca68d98',
 'arms-wildroot-blade':'models/arms-wildroot-blade.glb?v=09eeda301af8',
 'arms-wildroot-hammer':'models/arms-wildroot-hammer.glb?v=335b5152238b',
 'arms-wildroot-bow':'models/arms-wildroot-bow.glb?v=e9ff48181eda',
 'arms-wildroot-knives':'models/arms-wildroot-knives.glb?v=63eac8746508',
 'arms-wildroot-staff':'models/arms-wildroot-staff.glb?v=53e4a9003627',
 'arms-wildroot-axe':'models/arms-wildroot-axe.glb?v=8d73175194d5',
 'arms-cinder-blade':'models/arms-cinder-blade.glb?v=0041b69a69cf',
 'arms-cinder-hammer':'models/arms-cinder-hammer.glb?v=116b7e7611be',
 'arms-cinder-bow':'models/arms-cinder-bow.glb?v=2b46d56252c3',
 'arms-cinder-knives':'models/arms-cinder-knives.glb?v=c8f37e42c830',
 'arms-cinder-staff':'models/arms-cinder-staff.glb?v=2606b5df6f03',
 'arms-cinder-axe':'models/arms-cinder-axe.glb?v=b4727c27058e',
 'arms-astral-blade':'models/arms-astral-blade.glb?v=7502d08c5304',
 'arms-astral-hammer':'models/arms-astral-hammer.glb?v=8f98d5288e4f',
 'arms-astral-bow':'models/arms-astral-bow.glb?v=859236d0925c',
 'arms-astral-knives':'models/arms-astral-knives.glb?v=6a3274338749',
 'arms-astral-staff':'models/arms-astral-staff.glb?v=cd739883dee2',
 'arms-astral-axe':'models/arms-astral-axe.glb?v=d330ceceb9a5',
 'arms-firstlight-blade':'models/arms-firstlight-blade.glb?v=8c02ef988ec4',
 'arms-firstlight-hammer':'models/arms-firstlight-hammer.glb?v=7566729f6437',
 'arms-firstlight-bow':'models/arms-firstlight-bow.glb?v=c6af413bec4d',
 'arms-firstlight-knives':'models/arms-firstlight-knives.glb?v=4a802d82a9a8',
 'arms-firstlight-staff':'models/arms-firstlight-staff.glb?v=c1183f6ab5ad',
 'arms-firstlight-axe':'models/arms-firstlight-axe.glb?v=44c9bd0b66f8',
 'long-shadow':'models/longshadow.glb?v=0b22a10b0da6'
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

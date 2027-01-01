// Weapons outside the sets. Plain and uncommon ones are what each trade starts with. Rare ones are
// blue steel, epic ones black with violet light, and every class has a legendary of its own.
const kinds=['blade','hammer','bow','knives','staff','staff','staff','staff','axe']
const callings=['warrior','paladin','hunter','rogue','mage','warlock','priest','druid','shaman']
// A named weapon has a family, and that decides its look: see families.js.
export const wrought=(cls,rarity,arm='')=>arm?arm+'-'+kinds[cls]:rarity===4?'legend-'+callings[cls]:rarity===3?'epic-'+kinds[cls]:rarity===2?'rare-'+kinds[cls]:''
// The order of their pictures on arms-wrought.webp, four across.
export const pictured=[...callings.map(c=>'legend-'+c),...['rare','epic'].flatMap(r=>['blade','hammer','axe','staff','bow','knives'].map(k=>r+'-'+k))]

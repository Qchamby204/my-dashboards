// Armour dyes. A finished chapter gives the dye of its land and a beaten keeper gives a second one,
// so heroes from before dyes existed already own what they have earned.
//   p.dyed  = {slot: dye}     what is worn
//   p.tints = [dye, ...]      dyes paid out as rewards: grantTint(p,id)
import {land,keepers} from './lore.js'
export const tints=[
 ['Courier blue','#2763cf'],['Kiln rust','#b64a14'],['Glacier','#45c3cf'],['Violet dusk','#6a34bd'],
 ['Saffron','#e59a12'],['Deep moss','#2f7034'],['Ember','#dd3414'],['Dawn silk','#f2dfbd'],
 ['Standing stone','#7d8b90'],['Verdigris','#1f8f7c'],['Midnight ice','#17336b'],['Moon rose','#dd6ba8'],
 ['Royal crimson','#960f2b'],['Thornflower','#bb1773'],['Soot','#2c2a31'],['Cloud white','#f4f6fb'],
 // Rewards only.
 ['Wildfire','#a6d910'],['Coral','#ff7757'],['Nightshade','#3b1a5c'],['Sky silk','#70b7f2'],
 // All three hidden places of a land.
 ['Straw gold','#d9b24a'],['Old bark','#6b4426'],['Fjord','#2d5f73'],['Starlight','#c9c3f5'],['Desert rose','#cf8d78'],['Mushroom cap','#b8a48c'],['Lava glass','#7a1420'],['Morning mist','#bcd3dc'],
 // The end of a treasure trail.
 ['Treasure gold','#ffc21f'],['Lagoon','#14b89a'],['Ink','#1b1e4b'],['Bubblegum','#ff9ccb'],['Old parchment','#e3cf9d'],['Blackcurrant','#54194f'],
 // Ranks of the Arena.
 ['Arena sand','#c49a5e'],['First blood','#b3101c'],
 // Bought with hunting points, then found with a large enough collection.
 ['Huntsman green','#2c5a3c'],['Old bone','#d8ceb4'],['Museum blue','#1f5f8b'],['Gilt frame','#b8862f'],
 // Behind three of the talking doors, and from the dead.
 ['Bruise','#56406e'],['Held breath','#8fa6c9'],['Blush','#e2566a'],['Ghost light','#a5f0dc'],
 // From a dinner that only happens once.
 ['Masquerade','#4a1038'],
 // From the country underneath.
 ['Glowcap','#3fe0bf'],['No sun at all','#0b2b35']
].map(([name,hex],id)=>({id,name,hex,from:id<8?'Finish the '+land[id]+' chapter':id<16?'Defeat '+keepers[id-8]:id<20?'A special reward':id<28?'Find every secret place in '+land[id-20]:id<34?'At the end of a treasure trail':id<36?'Rise through the ranks of the Arena':id<38?'Buy it with points from long hunts':id<40?'Fill more of your Field notes':id<43?'Behind a door that talks':id<44?'Help all eight of the dead to rest':id<45?'Go to dinner in Dawnspire':'A long way down'}))
export const wearable=['head','shoulders','chest','hands','waist','legs','feet','back']
export function owns(p,id){
 if(!tints[id])return false
 if(p.tints?.includes(id))return true
 return id<8?!!p.trial||!!p.completed?.includes(id):id<16?!!p.bosses?.includes(id-8):false
}
export function grantTint(p,id){
 if(!tints[id]||owns(p,id))return false;
 (p.tints??=[]).push(id);return true
}
// A dyed piece is a copy that carries its colour. The item in the bag stays as it was.
export function withTint(p,slot,item){
 const id=p.dyed?.[slot]
 return item&&id!=null&&owns(p,id)?{...item,dye:id}:item
}
export function setTint(p,slot,id){
 if(!wearable.includes(slot))return false
 if(id==null){if(p.dyed)delete p.dyed[slot];return true}
 if(!owns(p,id))return false;
 (p.dyed??={})[slot]=id;return true
}
// The next dye that only weekly goals pay, or null once the hero has them all.
export const weeklyTint=p=>tints.find(c=>c.id>15&&c.id<20&&!owns(p,c.id))?.id??null

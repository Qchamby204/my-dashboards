// The missing courier. Words, choices and saved state for Sunvale's opening.
// Quest progress still lives in p.progress[0], with the same eight steps as
// every other region. p.vale only records how this hero went about it.
import {arrival,gate,drain,cellarDoor} from './sunvale.js'
export {arrival,gate,drain,cellarDoor}
export const vale=p=>p.vale??={path:null,writer:false,pell:false,hoard:false,opened:false}
// Local positions. Three wolves hold the gate, then the clues follow the trail.
export const pack=[[1.2,26.5],[-2.6,22.8],[3.4,20.6]]
export const clueSpots=[[3.4,31.4],[-5.6,3.2],[-10.6,-10.6]]
export const clues=[
  ['The mail cart','The harness was bitten through. Someone cut the last horse free before they ran.'],
  ['A torn satchel','Courier’s red, stitched with Pell’s name. The strap was cut, not chewed. Pell wanted this found.'],
  ['Claw marks','Too deep for a Briarwolf. Splinters of sunlight glow in the grooves, all pointing northwest.']
]
export const steps=['Drive the pack from the gate','Read the trail: cart, satchel, claw marks','Bring what you found to Talan','Reach Pell in the Root Cellar']
export function valeTask(p,find){
  const n=p.progress[0],v=vale(p)
  if(n<3)return ['The missing courier','Drive the pack from the gate · '+n+'/3',find('wolf')]
  if(n<6)return ['Read the trail',(n===3?'Something was dropped along the tracks':'Keep following the tracks')+' · '+(n-3)+'/3',find('clue')]
  if(n===6)return ['The courier’s word','Tell Talan what you found',find('guide')]
  if(v.path==='drain'&&!v.writer)return ['The letter writer','Find Odile on the south road',find('rescue')]
  if(v.path==='drain')return ['The way under','Enter by the old drain, beside the falls',find('drain')]
  return ['The Root Cellar','Follow the tracks to the cellar door',find('cave')]
}
export function talan(p,act){
  const n=p.progress[0],v=vale(p),face=1
  if(n<3)return {name:'Talan',face,lines:['Pell should have been here at dawn. The cart came back alone.','Clear the pack off the gate, then see what they left behind.'],choices:[['Leave',()=>{}]]}
  if(n<6)return {name:'Talan',face,lines:['Pell never drops a letter without a reason. Follow the tracks and tell me what you see.'],choices:[['Leave',()=>{}]]}
  if(n===6)return {name:'Talan',face,lines:[
    'You read it the way I did. I hoped I was wrong.',
    'Pell was carrying a piece of the sun. The pack has dragged them both down to the Root Cellar.',
    'There are two ways to do this. I won’t choose for you.'],
    choices:[
      ['Go now, by the cellar door',()=>act('door'),'Reach Pell in time to fight side by side'],
      [v.writer?'Take Odile’s way in':'Find Odile first',()=>act('drain'),v.writer?'The drain leads to her pantry and past the howler':'She hid down there for two days and knows another way in']
    ]}
  if(n===7)return {name:'Talan',face,lines:[v.path==='drain'?(v.writer?'The old drain is beside the falls, north of here. Mind the water.':'Odile’s wagon is on the south road. Hurry, for Pell’s sake.'):'The tracks end at the great oak, northwest. Pell is down there.'],
    choices:[['I’m going',()=>{}],v.path==='drain'?['Change my mind: the cellar door',()=>act('door')]:['Change my mind: '+(v.writer?'the drain':'find Odile'),()=>act('drain')]]}
  const lit=p.completed.length
  return {name:'Talan',face,lines:[lit>1?'The dial has '+lit+' pieces of the sun in it now. People come out at dusk just to look.':'One piece of the dial is burning again. I had forgotten the colour of it.',
    p.bosses.includes(0)?'And Cairnmaw is finished. Pell painted it on the new cart.':'Cairnmaw got away hurt. It will go to ground by the old arch, northeast. Come back for it when you’re stronger.'],
    choices:[['Read the journal',()=>act('journal')],['Leave',()=>{}]]}
}
export function odile(p){
  const n=p.progress[0]
  return {name:'Odile',face:6,lines:[
    'Is it gone? I counted nine wolves. Then something came after them that made the wolves lie down.',
    'I spent two nights in the cellar pantry, writing letters nobody would collect. There’s an old drain beside the falls. It comes up right inside.',
    n<8?'Take my lantern. It hates the light. And if you find my chest, whatever is in it is yours.':'You found your own way through, I hear. My chest is still down there, if you want it.'],
    choices:[['Thank you, Odile',()=>{}]]}
}
export function townsfolk(p,who){
  const v=vale(p),worn=p.gear.back?.look==='shardclasp'
  if(who==='pell')return {name:'Pell',face:2,lines:[
    v.path==='drain'?'Four hours in those roots. I was composing my own obituary when you came up through the pantry.':'You came through the front door. Nobody ever comes through the front door.',
    worn?'That mantle suits you. Every shard you bring home will light another ray.':'Wear the mantle, will you? I nearly died delivering it.'],choices:[['Ride safe, Pell',()=>{}]]}
  return {name:'Odile',face:6,lines:[
    'Talan gave me a desk in the post house. A real one, with a door that locks.',
    v.hoard?'You found my chest! Good. I’d rather it was worn than buried.':'My chest is still in that pantry. Go in by the drain and it’s yours.'],choices:[['Goodbye, Odile',()=>{}]]}
}
export function descend(p,way,enter){
  const v=vale(p)
  return {name:way==='drain'?'The old drain':'The Root Cellar',face:null,lines:[way==='drain'?'Cold air and lamplight. The grate has been lifted and set aside, neatly.':v.pell?'The hatch hangs open. The roots have grown back, and so has the smell of wolf.':'Fresh claw marks on the hatch. Below, something large turns over in its sleep.'],
    choices:[['Go in alone',()=>enter(true)],['Match an AI party',()=>enter(false),'Two allies fill the other roles'],['Not yet',()=>{}]]}
}

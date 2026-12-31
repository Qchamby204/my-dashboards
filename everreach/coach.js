// First lessons and the way to the objective. A lesson leaves when the player
// does the thing it describes, in any order, and never returns.
import {opts,keepOptions} from './settings.js'
const lessons={
 move:['Slide the stick to walk','Hold W A S D to walk'],
 look:['Drag the view to look around','Drag the view, or hold Q and E, to look around'],
 attack:['Tap a wolf or the crossed swords','Click a wolf or press Space to attack'],
 skill:['Tap your skill for a stronger hit','Press 1 for a stronger hit'],
 bag:['New gear. Open your bag to wear it','New gear. Press I to open your bag']
}
export const learned=id=>opts.lessons.includes(id)
export function learn(id){if(!learned(id)){opts.lessons.push(id);keepOptions()}}
export function skipLessons(){for(const id in lessons)if(!learned(id))opts.lessons.push(id);keepOptions()}
export function lesson({loot,fighting,busy}){
 // Nothing about walking or looking in the middle of a fight.
 if(!busy&&!learned('move'))return 'move'
 if(!busy&&!learned('look'))return 'look'
 if(!learned('attack'))return 'attack'
 if(!learned('skill')&&fighting)return 'skill'
 if(!learned('bag')&&loot&&!fighting&&!busy)return 'bag'
 return ''
}
export const lessonText=(id,keyboard)=>lessons[id]?.[keyboard?1:0]||''

// The strait has two bridges. Point at the nearer one before the far shore.
const bridges=[-90,90]
export function route(p,dest){
 if(!dest||p.x<0===dest.x<0&&Math.abs(p.x)>15)return dest
 const far=Math.sign(dest.x)||1
 if(p.x*far>15)return dest
 const cost=z=>Math.abs(p.z-z)+Math.abs(dest.z-z),z=bridges.sort((a,b)=>cost(a)-cost(b))[0]
 // Line up with the deck, then aim across it.
 return Math.abs(p.z-z)<4&&Math.abs(p.x)<24?{x:far*22,z}:{x:-far*18,z}
}
// Where a marker belongs on screen. v is the goal in camera space.
export function bearing(v,aspect,fov,w,h){
 const tan=Math.tan(fov*Math.PI/360),front=v.z<-.1
 let x=v.x/(tan*aspect),y=v.y/tan
 if(front){x/=-v.z;y/=-v.z}
 const tall=h>w,cx=w*.5,cy=h*(tall?.46:.45),rx=w*(tall?.38:.27),ry=h*(tall?.2:.25)
 const X=(x+1)*w/2,Y=(1-y)*h/2
 if(front&&((X-cx)/rx)**2+((Y-cy)/ry)**2<1)return {x:X,y:Y,edge:false,turn:0}
 const a=front?Math.atan2((Y-cy)/ry,(X-cx)/rx):Math.atan2(Math.max(.25,Math.abs(v.z)*.12),(v.x||.01)/Math.max(1,Math.abs(v.z))*2)
 return {x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a),edge:true,turn:Math.atan2(ry*Math.sin(a),rx*Math.cos(a))}
}

// One line on what ended the fight, and the single most useful thing to try next.
export function downfall({e,amount,heavy,level,max,flask,flaskName,foes,better}){
 const who=e?.name||'',big=heavy||amount>max*.3,gap=(e?.level||0)-level
 const cause=who?who+(big?' landed a heavy strike for ':' struck the last blow for ')+amount+'.':'The ground itself did the last '+amount+'.'
 const tip=gap>2?'It is '+gap+' levels above you. Come back a little stronger.':
  big?'Roll out of the red circle, or raise your guard just before it lands.':
  !who?'Watch for the glow on the floor and step clear before it burns.':
  flask?'Your '+flaskName.toLowerCase()+' was ready to use.':
  better?'You carry better gear than you wear. Open your bag first.':
  foes>2?foes+' foes were on you. Draw them away one at a time.':
  'Keep moving between your strikes, and roll when it winds up.'
 return cause+' '+tip
}

// How far to swing the view round the hero so an enemy is never hidden behind their back.
// `off` is where it stands from straight ahead, in radians, `d` how far away, `reach` how far back
// the camera sits. Returns the swing and the side the enemy takes: 1 right, -1 left, 0 already clear.
export function beside(off,d,reach,side=0,boss=false){
 const from=Math.atan2(Math.sin(off),Math.cos(off));d=Math.max(.8,d)
 // The further off it stands, the more ground the hero's back hides.
 const clear=Math.asin(Math.min(.72,((boss?.5:.62)*(reach+d)/reach+.55)/d))
 if(Math.abs(from)>=clear*1.15)return [0,0]
 side||=from<0?-1:1
 return [Math.max(-.72,Math.min(.72,from-side*clear)),side]
}
// How far to swing the view so that work straight ahead is seen from the side, past the hero's shoulder.
export function aslant(off,by,side=0){
 const from=Math.atan2(Math.sin(off),Math.cos(off))
 if(Math.abs(from)>=by)return [0,0]
 side||=from>.12?1:-1
 return [Math.max(-1,Math.min(1,from-side*by)),side]
}
// Whether an enemy is out of sight, or not ahead of the hero. `half` is half the width of the view, in radians.
export function astray(off,d,reach,half){
 off=Math.atan2(Math.sin(off),Math.cos(off))
 return Math.abs(off)>1.05||Math.abs(Math.atan2(d*Math.sin(off),reach+d*Math.cos(off)))>half*.75
}
// One frame of turning the view: quick, with a soft start and a soft stop. Returns the step and the new speed.
export function turnTo(left,speed,dt){
 speed+=(Math.max(-8,Math.min(8,left*9))-speed)*(1-Math.exp(-dt*16))
 const step=speed*dt
 return Math.sign(step)===Math.sign(left)&&Math.abs(step)>Math.abs(left)?[left,0]:[step,speed]
}

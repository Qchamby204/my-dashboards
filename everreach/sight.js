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

// Combat and movement moments, announced on the exact frame they are seen.
// Sound, particles and camera listen here. Nothing here changes the rules.
//
// step    {model,x,y,z,foot,run,heavy}
// swing   {model,x,z,cls,action,combo,beast,boss}
// contact {x,y,z,cls,action,combo,crit,heavy,material,own}   material: flesh, stone, armour
// windup  {model,x,z,beast,boss,pattern,length}
// guard   {x,z,cls}
// fall    {x,y,z,beast,boss,kind}
// roll    {x,z,cls}
const listeners=new Map()
export const feel={
  on(type,fn){
    if(!listeners.has(type))listeners.set(type,new Set())
    listeners.get(type).add(fn)
    return ()=>listeners.get(type).delete(fn)
  },
  emit(type,data){
    const set=listeners.get(type)
    if(!set)return
    // A broken listener must never interrupt a fight.
    for(const fn of set)try{fn(data)}catch(err){console.error(err)}
  }
}
export function materialOf(actor){
  const f=actor?.userData?.rig
  if(!f)return 'flesh'
  return f.beast?(f.kind===3||f.stone?'stone':'flesh'):[0,1,8].includes(f.cls)?'armour':'flesh'
}

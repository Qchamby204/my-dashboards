// Who an enemy goes for, and how companions take and recover from harm.
// Pure rules. main.js supplies the actors: an enemy keeps `threat`, a companion keeps hp, max and `down`.
export const jobs={
 Tank:{hp:2.1,threat:5,armour:.75,ward:'Holds enemies'},
 Healer:{hp:1,threat:.6,armour:1,ward:'Heals the party'},
 Damage:{hp:1.05,threat:1,armour:1,ward:'Fights at your side'},
 Pet:{hp:1.1,threat:.9,armour:.55,ward:''},
 // Someone or something the hero has been asked to protect.
 Ward:{hp:1.5,threat:0,armour:1,ward:'Keep safe'}
}
// Standing plans. Each trades one kind of safety for another, so none is right all fight long.
export const plans={
 Focus:{hit:1,roar:1,blow:1,mend:1,say:'All on your target.'},
 Spread:{hit:.75,roar:.4,blow:1.25,mend:.7,say:'Safer from a roar. Weaker and harder to heal.'},
 Gather:{hit:1,roar:1.25,blow:.8,mend:1.35,say:'Tougher and easier to heal. Weak to a roar.'}
}
export const nextPlan=o=>{const all=Object.keys(plans);return all[(all.indexOf(o)+1)%all.length]}
// Seconds between a tank's rescues, and how long the rescued companion stays covered.
export const rescueEvery=14,coverFor=4
export const heroThreat={Tank:5,Healer:.8,Damage:1}
export const downFor=14,riseWith=.4
export function outfit(f,heroMax){
 const job=jobs[f.ally]||jobs.Damage,share=f.max?f.hp/f.max:1
 f.max=Math.round(heroMax*job.hp*(f.sturdy||1));f.hp=Math.max(1,Math.round(f.max*share));return f
}
export function addThreat(e,who,n){
 e.threat??=new Map();e.threat.set(who,(e.threat.get(who)||0)+n)
}
// A taunt puts the caller just ahead of everyone else, so it must still be earned afterwards.
export function taunt(e,who,seconds,t){
 e.threat??=new Map()
 let top=1;for(const [other,v] of e.threat)if(other!==who)top=Math.max(top,v)
 e.threat.set(who,Math.max(e.threat.get(who)||0,top*1.25));e.taunted={who,end:t+seconds}
}
// Enemies change their mind only when someone is clearly ahead of the current choice.
export function chooseFoe(e,hero,friends,t){
 const able=f=>f===hero||!!f&&!f.down&&friends.includes(f)
 if(e.taunted?.end>t&&able(e.taunted.who))return e.foe=e.taunted.who
 if(e.prey&&able(e.prey)&&!(e.threat?.size&&[...e.threat.values()].some(v=>v>e.max*.12)))return e.foe=e.prey
 let best=able(e.foe)?e.foe:hero,lead=(e.threat?.get(best)||0)*1.15
 for(const [who,v] of e.threat||[])if(v>lead&&able(who)){best=who;lead=v}
 return e.foe=best
}
// Returns true when the blow puts the companion down.
export function strike(f,n,t){
 if(f.down)return false
 f.hp=Math.max(0,f.hp-Math.max(1,Math.round(n*(jobs[f.ally]?.armour??1)*(f.covered>t?.5:1))))
 if(f.hp)return false
 f.down=t+downFor;return true
}
export function raise(f,share=riseWith){f.down=0;f.hp=Math.max(1,Math.round(f.max*share))}
export const mostHurt=list=>list.filter(f=>!f.down&&f.hp<f.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]

// What a town knows about the hero, read back from the save: the help given on its roads, the keeper that
// fell, what was found in its fields and what became of it. From all that each town picks its own nickname.
//   p.road={land:{event:times}}   p.falls={land:times}   p.spoke={person:minutes played}
import {keepers,land,rare} from './lore.js'
import {secretsIn,foundSecret,secretsFound} from './secrets.js'
import {skills,ids,level} from './skills.js'
import {fishList} from './fishing.js'
import {isGrim,perilOf} from './peril.js'
import {mounts,chosen} from './mounts.js'
import {troves} from './troves.js'
import {orders} from './gear.js'
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}
const any=a=>a[Math.floor(Math.random()*a.length)]
export function helped(p,i,kind){const r=(p.road=dict(p.road))[i]=dict(p.road[i]);r[kind]=(r[kind]||0)+1;r.last=kind}
export function fell(p,i){const f=p.falls=dict(p.falls);f[i]=(f[i]||0)+1}
const roads={
 ambush:['Cart-Saver','you pulled a caravan out of trouble',['My cousin was on that cart. She still tells it, and you get taller every time.','The drivers ask for you by name now.']],
 star:['Star-Catcher','you caught a falling star',['You’re the one who caught the star. Can I see your hands?','Every clear night the children wait on the wall to see if you’ll do it again.']],
 lost:['Way-Home','you walk lost people home',['You brought one of ours home in the dark. That isn’t forgotten here.','If I’m ever lost, I hope it’s you who finds me.']],
 frenzy:['Calm-Hand','you settled a raging beast',['You walked toward that thing. Everybody else walked the other way.','The herd has been quiet since you came. My whole family sleeps again.']],
 wisp:['Light-Follower','you followed the light and came back',['You followed the light and CAME BACK. My uncle only managed the first part.','Was it pretty, the light? No, don’t tell me. I’d go.']],
 duel:['Fair-Fight','you win your duels politely',['I saw the duel. You helped them up after. That’s the part I remember.','Three people have challenged you and all three came back smiling.']],
 stand:['Never-Alone','you stood with somebody who was outnumbered',['Back to back with a stranger. That’s how my parents met, you know.','They say you didn’t even ask who started it.']],
 strays:['Goat-Catcher','you brought the goats back',['It’s the Goat-Catcher! Lock up your… no, wait. Well, thank you.','The goats ask after you. I speak a little goat.']],
 race:['Quickfoot','you won the race to the flag',['You can’t have run that fast in those boots. I saw it, and you can’t have.','My boy races to the well now and shouts your name.']]}
const felled=[['Cairnbreaker',['I walked past the old oak today. Right past it! On purpose!']],['Hart-Stiller',['Hear that? Nothing. That’s you, that is.']],['Ice-Waker',['I put my ear to the lake this morning. It was only a lake.']],['Night-Ender',['Vesper used to sing just before dawn. I don’t miss it. I do wake up for it.']],['Gold-Tamer',['Aurum blinked. I was there. You made it blink.']],['Thorn-Cutter',['Mother Thorn had my grandfather’s hat. I have it now. It doesn’t fit.']],['Bellows-Breaker',['The ground doesn’t breathe any more. I’ve hung a picture up. It stays up.']],['Dawn-Climber',['You went up, and you came back down. Most people only tell the first half.']]]
const worn=p=>{const n={};for(const s in p.gear||{}){const g=p.gear[s];if(s==='weapon'||!g)continue;const k=g.suit||(g.tier?'T'+g.tier:'');if(k)n[k]=(n[k]||0)+1}const k=Object.keys(n).find(k=>n[k]>=6);return k?k[0]==='T'&&orders[+k.slice(1)-1]||troves[k]?.n||'':''}
const caught=(p,i)=>fishList.filter(f=>f.i===i&&p.fishing?.records?.[f.id]?.count>0).length
// Everything worth a nickname here, heaviest first: [weight, name, because].
export function nicknames(p,i){
 const out=[],r=dict(dict(p.road)[i]),falls=dict(p.falls)[i]||0
 for(const k in roads)if(r[k])out.push([2+2*Math.min(5,r[k])+(r.last===k?1:0),roads[k][0],roads[k][1]+(r[k]>1?', '+r[k]+' times':'')])
 if(p.bosses?.includes(i))out.push([6,felled[i][0],'you beat '+keepers[i].replace(/^The/,'the')])
 if(secretsFound(p,i)===secretsIn(i).length)out.push([9,'Looks-Behind-Things','you found everything we were hiding'])
 if(falls>3)out.push([Math.min(8,falls),'Gets-Up-Again','you have fallen here '+falls+' times and it has not stopped you'])
 if(caught(p,i)===4)out.push([8,'Patient-Hand','you have caught every fish in our pool'])
 if((p.trailsDone||0)>4)out.push([5,'Digs-Holes','you have followed '+p.trailsDone+' treasure trails'])
 return out.sort((a,b)=>b[0]-a[0])
}
export function nickname(p,i){const n=nicknames(p,i)[0];return n?{name:n[1],why:n[2]}:null}
// Lines that could only be said to this hero. `mine` may be a person: {key, folk}.
export function recall(p,i,mine={}){
 const out=[],nick=nickname(p,i),r=dict(dict(p.road)[i]),set=worn(p),falls=dict(p.falls),child=mine.folk==='child'
 if(nick)out.push(nick.name+'! There you are.','That’s '+nick.name+'. I told you. I TOLD you.','Morning, '+nick.name+'.')
 for(const k in roads)if(r[k])out.push(...roads[k][2])
 if(p.bosses?.includes(i))out.push(...felled[i][1])
 for(const s of secretsIn(i))if(foundSecret(p,s))out.push(s.picks[p.secrets[s.id]]?.told||s.picks[0].told)
 if(p.rares?.includes(i))out.push('You brought down '+rare[i].replace(/^The/,'the')+'. My father hunted that for thirty years.')
 if(falls[i]>1)out.push('I saw them carry you in. Then I saw you walk straight back out. Eat something, at least.')
 const great=ids.filter(k=>level(p,k)>=50);if(great.length){const k=any(great);out.push(level(p,k)>=99?'Ninety-nine in '+skills[k].n.toLowerCase()+'! My knees went funny when I heard.':'They say nobody in '+land[i]+' is better at '+skills[k].n.toLowerCase()+' than you. I say it too.')}
 if(caught(p,i)>1)out.push('You’ve had '+caught(p,i)+' of the four fish in our pool. I’m keeping count. So are they.')
 if(isGrim(p)||perilOf(p)===2)out.push('You take the hard road even when there’s an easy one. I’ve seen you do it.')
 if(p.trailsDone)out.push(p.trailsDone>3?'There are holes all over the field. I don’t mind. I know it’s you.':'You found a real treasure chest? With a real X?')
 if(set)out.push(child?'I made '+set+' shoulders too! Mine are a bucket.':'Is that all '+set+'? The whole set? Turn around. Slowly.')
 const m=mounts[chosen(p)];if(m&&Math.random()<.5)out.push('Is '+m.name.replace(/^The/,'the')+' yours? It looked at my washing.')
 if(child)out.push(p.level>30?'When we play heroes, everybody wants to be you. I got to be you TWICE.':'I told my friends I know you. Wave at them. They’re behind the well.')
 const told=dict(p.statues)[i];if(told)out.push('I dust your statue on Sundays. You’ve a bird on your head, most weeks.')
 return out
}
// A person greets somebody they have not seen for an hour of play.
export function welcome(p,key){
 const s=p.spoke=dict(p.spoke),now=Math.floor((p.played||0)/60),was=s[key];s[key]=now
 if(!Number.isFinite(was)||now-was<60)return ''
 return any(['You came back! I’d started telling people that I made you up.','It’s been a while. Same boots, though. No? New boots.','I kept your place by the wall. Nobody else leans right.'])
}
// A town raises a statue once the hero is its Steward, in whatever they wore that day.
export function carve(p,i,gear){
 const s=p.statues=dict(p.statues);if(s[i])return false
 s[i]={cls:p.cls,race:p.race,she:p.she,gear:JSON.parse(JSON.stringify(gear))};return true
}

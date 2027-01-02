// Treasure trails. Any kill, catch or swing of a tool can turn up a clue. One trail at a time, for as long as
// it takes: nothing runs out, and the chest at the end holds gold and things to wear for show, never power.
//   p.trail={at,tip,won,steps:[[kind,land,n],...]}   p.trailsDone   p.trailLuck (tries since the last clue)
import {opensAt} from './opens.js'
import {people} from './folk.js'
import {land,levels} from './lore.js'
import {spots,heading} from './places.js'
import {wonders} from './wonders.js'
import {grantTint,owns,tints} from './tints.js'
// Empty ground worth marking on a map, in metres from the middle of town.
export const finds=[
 [[8,45],[58,32],[20,-40],[-34,-45],[-40,-1],[-38,44]],
 [[51,23],[29,-58],[-36,-56],[-55,8],[-42,58],[46,38]],
 [[32,-46],[-11,-47],[-62,8],[-44,50],[22,40],[59,-5]],
 [[-2,-34],[-52,7],[-16,54],[-6,53],[39,7],[31,-56]],
 [[-44,-20],[-54,23],[1,52],[51,9],[36,-56],[-12,-46]],
 [[-42,36],[25,42],[52,5],[56,-21],[3,-50],[-70,2]],
 [[33,46],[40,34],[30,-25],[0,-36],[-53,-32],[-54,28]],
 [[35,39],[34,-29],[-3,-53],[-67,-2],[-43,13],[34,56]]]
// [place, riddle]. The place is one of places.js, or the land's hidden landmark.
export const riddles=[
 [['camp','I burn all night and never sleep. Drivers tell me lies and hold out their hands. Dig where the light runs out.'],['scout','I have a hundred steps and go nowhere. I see the town but cannot visit. Dig in my shadow.'],['wonder','My arms are wide and I never hug. I eat gold grass and make white snow. Dig by my door.']],
 [['vault','I have a face and no mouth, two hands and no fingers. I am right twice a day, and proud of it. Dig at my feet.'],['wonder','I have one tongue and said one word, and the hill fell down. Seven hooks still wait for a lamp. Dig beside me.'],['rescue','My wheels are well and my horse is not. I have sung to this ditch since morning. Dig where I am stuck.']],
 [['wonder','I have sailed since before you were born and never been wet. My crew is smaller every winter. Dig below my bow.'],['vault','I am cleared by nobody and never grow. Kneel, and your knees stay dry. Dig before my table.'],['scout','The tallest thing in the snow that is not a tree. I count boats that cannot move. Dig under my ladder.']],
 [['wonder','I came down once, in a hurry, and a child held my hand. I am still warm. Dig at the edge of my bed.'],['vault','Hold a lamp to me and I will show you nothing, perfectly. Dig in front of the dark.'],['camp','A small sun, kept by travellers under a great many others. Dig just past the last log.']],
 [['wonder','You could sleep between my ribs, and people have. I lay down facing the sea. Dig where my ribbons end.'],['vault','I am a lion, asleep on the wrong side of the door. Lick the wall and you will know me. Dig at my step.'],['rescue','I had six wheels this morning. Dig where I stopped counting.']],
 [['wonder','I keep the height of everybody’s children. A light lives in me and pays no rent. Dig between my toes.'],['scout','I am made of trees and I look down on them. The path keeps moving. I don’t. Dig under my stair.'],['vault','The last one left, and the eggs never hatched. Dig under the nest.']],
 [['wonder','I knelt so the sky would land on me. There is something green in my hand. Dig by my knee.'],['vault','Knock twice and I knock twice. I have never once come out. Dig before my gate.'],['camp','The only fire in this land that somebody lit on purpose. Dig where the benches end.']],
 [['wonder','Eight voices, seven candles and one folded coat. We stop in the middle of the bar. Dig where the ninth would sit.'],['scout','From here you can count eight towers. Don’t count the shadows. Dig below the count.'],['vault','Look into me and see tomorrow’s weather. Dig where my light falls.']]]
// [land/person, riddle, what they say when you show it to them].
export const folk=[
 ['0/1','My plums are always tomorrow. Show me this, and today is the day.','“It’s my own handwriting. I must have been hungry.” Odo turns it over. There is more on the back.'],
 ['0/2','I chase the same dust every noon, and it always wins.','Wynn laughs. “They said somebody would come. I was starting to think I’d swept it up.”'],
 ['0/5','My song has nine verses. I know seven. Ask me for the eighth.','Jory goes pale, then hums something you’ve never heard. “So THAT’S how it goes.” He hands you a slip of paper.'],
 ['1/2','I have read forty rings and can’t wear one.','Tobin runs a thumb over the paper. “Same wood as the stump. Here. This was under the bark.”'],
 ['1/4','I count everything twice. Count me once.','“One clue,” says Brandt. He looks again. “One clue. That’s correct. Here’s the next one.”'],
 ['1/1','What I sell was warm in a tree and is warm in your glove.','Maeve tips out a paper cone. At the bottom, under the chestnuts, is another slip.'],
 ['2/0','The sea froze, so I sold shoes to the fishermen.','“Skates,” says Ysolde. “I sold them SKATES.” She is still pleased about it. The next clue is wrapped around a blade.'],
 ['2/4','I have ten toes. I have their word for it.','Halvard takes off his glove with his teeth. “It was in my boot. I’d have found it in spring.”'],
 ['2/5','I wrote half a tune, and the water wrote the rest.','Aslak plays four notes and stops. “It wants to know where you’re going next.” So does the paper.'],
 ['3/0','I made an eye for a tower, and it looked the wrong way.','Cassia holds the clue up to her lens. “Ah. You were reading the front.”'],
 ['3/1','One of my stars is lying. I sell it at full price.','“You want THAT map,” says Ilar, and is suddenly very busy with something else.'],
 ['3/3','That one is mine. And that one. You can have the small one.','Juno thinks it over. “You can have this. But the star’s still mine.”'],
 ['4/2','There is a song under my well. I drink wine instead.','Noor lowers a cup into the well and it comes up with paper in it. “It does that.”'],
 ['4/3','I rode a lion, for about one second.','“It was a LONG second,” says Rafi. He pulls a crumpled note out of his shoe.'],
 ['4/4','I see trouble early. Today it looks like you.','Bashar doesn’t turn his head. “I saw you coming an hour ago. It’s by my left foot.”'],
 ['5/4','The path moved, so I moved the sign. We are both being very reasonable.','Rook unhooks a board from the signpost. The back is covered in small writing.'],
 ['5/0','I asked the roots for my anvil, and said please.','Eskil nods at the ground. The ground gives up a slip of paper. “You say thank you now,” he says.'],
 ['5/3','I left a biscuit for somebody and got a button.','Tam trades you the clue for a button. You didn’t know that you had a button.'],
 ['6/2','I clean my step so the mess can start again.','Idris sweeps once more, and there it is. “I do like it when that works.”'],
 ['6/3','I found an egg. It was warm. I put it back.','“It wasn’t only an egg in there,” whispers Cinder, and looks both ways.'],
 ['6/1','I put ash on the bread. It is still bread.','Sable breaks a loaf in half. “I wondered why this one wouldn’t rise.”'],
 ['7/1','Nine shadows, and I have never sold so many candles.','Lucan tips a candle upside down and out it slides. “Wax keeps the damp off.”'],
 ['7/2','I ring three times: for morning, for bread, and for you.','Sister Vale has the slip in her sleeve. “You are still on the road, then. Good.”'],
 ['7/4','I guard the bottom of the stair. Somebody has to start it.','Octavian stands aside. He has been standing on it. “For some years now.”']]
const any=(n,rnd)=>Math.floor(rnd()*n)%n
export const length=level=>level<20?3:level<40?4:5
// The dead ends of a trail stay close to home. Each step is somewhere the hero has been.
export function begin(p,i,rnd=Math.random){
 const known=(p.zones||[i]).filter(k=>levels[k]<=p.level||k===i),steps=[],count=length(p.level)
 let at=i,last=''
 for(let j=0;j<count;j++){
  // Never the same hole twice, and never a kind of step this land has run out of.
  const left=kind=>{const used=steps.filter(({0:k,1:z})=>z===at&&spotKind(k)===spotKind(kind)).map(q=>q[2]),all=kind==='who'?folk.map((f,k)=>k).filter(k=>+folk[k][0][0]===at):kind==='dusk'?[0]:spotKind(kind)==='riddle'?[0,1,2]:[0,1,2,3,4,5];return all.filter(n=>!used.includes(n))}
  const final=j===count-1,pool=(final?['riddle','map','warm']:['riddle','mirror','map','warm','dusk','who','who']).filter(k=>k!==last&&left(k).length)
  const kind=pool[any(pool.length,rnd)],free=left(kind),n=free[any(free.length,rnd)]
  steps.push([kind,at,n]);last=kind
  const next=known.filter(k=>k!==at);if(next.length&&rnd()<.55)at=next[any(next.length,rnd)]
 }
 p.trail={at:0,tip:0,steps};p.trailLuck=0;return p.trail
}
const spotKind=k=>k==='mirror'?'riddle':k==='warm'?'map':k
// Whether this try turns up a clue. The first comes early, and a dry spell always ends.
export function luck(p,odds,rnd=Math.random()){
 if(p.trail||p.level<opensAt(p,'trail'))return false
 p.trailLuck=(p.trailLuck||0)+1
 const first=!p.trailsDone
 return p.trailLuck>=(first?14:140)||p.trailLuck>4&&rnd<odds*(first?3:1)
}
export const odds={kill:.014,tool:.009,fish:.02}
export const step=p=>{const s=p.trail?.steps[p.trail.at];return s?{kind:s[0],i:s[1],n:s[2],last:p.trail.at===p.trail.steps.length-1}:null}
const beside={camp:[3.5,5],scout:[0,5],rescue:[-4,4],vault:[3,5]}
// Where a step ends: metres from the middle of its land, or the person to speak to.
export function place(s){
 if(s.kind==='who')return {who:folk[s.n][0]}
 if(s.kind==='map'||s.kind==='warm')return {u:finds[s.i][s.n][0],v:finds[s.i][s.n][1]}
 const what=s.kind==='dusk'?'scout':riddles[s.i][s.n][0]
 if(what==='wonder'){const w=wonders[s.i],l=Math.hypot(w.u,w.v),k=(l-w.r-3.5)/l;return {u:w.u*k,v:w.v*k}}
 return {u:spots[s.i][what][0]+beside[what][0],v:spots[s.i][what][1]+beside[what][1]}
}
export const dusk=hour=>hour>=17&&hour<21
export const clueText=s=>s.kind==='who'?folk[s.n][1]:s.kind==='riddle'||s.kind==='mirror'?riddles[s.i][s.n][1]:
 s.kind==='map'?'A sketch of '+land[s.i]+', in a hurry. X marks the spot.':s.kind==='warm'?'A blank page. It is cold here, and warms in your hand as you get close. “'+land[s.i]+'”, says the corner.':
 'Go to '+land[s.i]+'. Where the watcher climbs to see the furthest, dig while the sun goes down.'
export const clueTitle=s=>({who:'A riddle about somebody',riddle:'A riddle about a place',mirror:'Written backwards',map:'A torn map',warm:'A page that warms',dusk:'A promise at sunset'})[s.kind]
const trades={smith:'the smith',seller:'the market trader',keeper:'somebody who keeps house',child:'a child',guard:'the guard',bard:'the bard'}
export function tip(s){
 if(s.kind==='who'){const q=folk[s.n][0];return 'Look for '+trades[people[+q[0]][+q[2]][1]]+' in '+land[s.i]+', by day.'}
 const q=place(s);return 'In '+land[s.i]+', '+heading(q.u,q.v)+' of town, about '+Math.round(Math.hypot(q.u,q.v)/10)*10+' metres out.'+(s.kind==='dusk'?' Rest at a camp to pass the time.':'')
}
const bands=[[7,'The page is almost too hot to hold.'],[16,'The page is hot.'],[30,'The page is warm.'],[50,'The page is barely warm.'],[1e9,'The page is cold.']]
export const warmth=d=>bands.findIndex(b=>d<b[0])
export const warmthText=n=>bands[n][1]
// The next clue, or what the chest holds.
export function advance(p){
 const t=p.trail;if(!t)return null
 t.at++;t.tip=0;delete t.won
 if(t.at<t.steps.length)return {step:step(p)}
 delete p.trail;p.trailLuck=0;const n=p.trailsDone=(p.trailsDone||0)+1
 // The first chest and every second one after it holds a dye that nothing else gives.
 const left=tints.filter(c=>c.id>27&&!owns(p,c.id)),dye=n%2===1&&left.length?left[0]:null;if(dye)grantTint(p,dye.id)
 const gold=Math.round((60+7*p.level)*(t.steps.length/3)*(dye?1:1.4)),marks=p.level===60?3:0
 p.gold+=gold;return {done:true,n,gold,marks,dye:dye?.name||''}
}
// The sketch: the town, its four roads, the landmark as a hill, and the cross.
export function sketch(s){
 const q=place(s),w=wonders[s.i],X=x=>(150+x*1.55).toFixed(1),h=(a,b,r=5)=>'<path d="M'+X(a-r/2)+' '+X(b+r/3)+'v-'+r*1.1+'l'+r*.78+' -'+r*.8+'l'+r*.78+' '+r*.8+'v'+r*1.1+'z"/>'
 const trees=[...Array(16)].map((_,k)=>{const a=k*2.4+s.i,r=46+(k*13)%36,u=Math.sin(a)*r,v=Math.cos(a)*r;return Math.hypot(u-q.u,v-q.v)<14||Math.hypot(u-w.u,v-w.v)<16?'':'<path d="M'+X(u)+' '+X(v)+'l-5 10h10zm0 10v4"/>'}).join('')
 return '<svg class="sketch" viewBox="0 0 300 300" role="img" aria-label="A hand drawn map of '+land[s.i]+'. The cross is '+heading(q.u,q.v)+' of town."><g fill="none" stroke="#5a3a22" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="7 6" d="M150 20q-9 60 0 110M150 170q10 60 0 112M18 150q60 9 112 0M170 150q60-9 112 0"/>'+h(-9,-8)+h(7,-9,6)+h(-8,9,6)+h(9,7)+h(0,-14)+trees+'<path d="M'+X(w.u-11)+' '+X(w.v+6)+'q17-34 34 0M'+X(w.u-4)+' '+X(w.v-1)+'l4-7 4 5"/></g><path d="M'+X(q.u-4)+' '+X(q.v-4)+'l12.4 12.4m0-12.4l-12.4 12.4" stroke="#a8221a" stroke-width="4.5" stroke-linecap="round"/><path d="M276 40v-22l-6 8m6-8l6 8" fill="none" stroke="#5a3a22" stroke-width="2"/><text x="276" y="54" text-anchor="middle" font-size="12" fill="#5a3a22">N</text></svg>'
}
export const cluePage=p=>{const s=step(p),t=p.trail;return '<div class="clue'+(s.kind==='mirror'?' mirror':'')+'"><small>Clue '+(t.at+1)+' of '+t.steps.length+'</small><h3>'+clueTitle(s)+'</h3>'+(s.kind==='map'?sketch(s):'')+'<p>'+clueText(s)+'</p></div>'+(t.tip?'<p class="tip">'+tip(s)+'</p>':'')}
// A save from elsewhere keeps its trail only when every step still makes sense.
export function mendTrail(p){
 for(const k of ['trailsDone','trailLuck'])if(p[k]!=null)p[k]=Math.min(1e6,Math.max(0,Math.floor(Number(p[k]))||0))
 const t=p.trail;if(t==null)return
 const good=Array.isArray(t.steps)&&t.steps.length>0&&t.steps.length<9&&Number.isInteger(t.at)&&t.at>=0&&t.at<t.steps.length&&t.steps.every(s=>Array.isArray(s)&&Number.isInteger(s[1])&&s[1]>=0&&s[1]<8&&Number.isInteger(s[2])&&s[2]>=0&&(s[0]==='who'?folk[s[2]]&&+folk[s[2]][0][0]===s[1]:['riddle','mirror'].includes(s[0])?s[2]<3:['map','warm'].includes(s[0])?s[2]<6:s[0]==='dusk'))
 if(good)p.trail={at:t.at,tip:Math.min(2,Math.max(0,Math.floor(Number(t.tip))||0)),steps:t.steps.map(s=>[s[0],s[1],s[2]]),...t.won&&t.at===t.steps.length-1?{won:1}:null};else delete p.trail
}

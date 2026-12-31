// The six adventurers of the road each have a story. They tell one part per journey together.
export const bonds={
 'Ser Oswin Hale':[
  ['I had a squire once. Tam. He carried the shield and I took the credit.','He asked me why knights walk every road. I said something grand.','I have been trying to remember what I said. I think it was a good answer.'],
  ['Tam is a miller now. Four children. He says the work is quieter.','I visited. He still has the old shield. They use it as a tray.','I laughed the whole way home. Then I noticed I had no home to laugh my way to.'],
  ['I remember what I told him. I said: so that no one on any road is alone.','You have walked a fair few of them with me now.','I believe that counts. Hale and company. It has a ring to it.']],
 'Vesna Thorne':[
  ['That thing with nine toes. I’ve followed it for two years.','It never attacks anything. It just walks. Always ahead of me.','Sometimes it waits. That’s the part I don’t tell people.'],
  ['I found its camp. A camp. With a fire and everything.','There were two cups set out. One was warm.','I sat down and drank it. I don’t know why. Good tea.'],
  ['My sister lost a toe to the frost when we were small. She walked out one night and never came back.','Nine toes. I can count. I’ve been able to count the whole time.','I’m going to catch up with her one day. She’ll let me, when I’m ready.']],
 'Korrim Ashfist':[
  ['You want to know why I carry a door knob? It’s from home.','Clan hall. Big doors. Then the mountain sat down, and there was no hall.','So now I have a knob. All it needs is a door.'],
  ['I tried it on a door in Copperwood. Didn’t fit. Tried one in Dawnspire. Got arrested.','Forty-one doors so far. I write them down.','My cousin says I should let it go. My cousin has a house.'],
  ['I did a stupid thing. I built a door. Just the frame and the door, out by the bridge.','The knob fits. You open it and there’s the other side of the field.','Best view in the realm. You’re the first one I’ve told. Wipe your feet.']],
 'Ilmarë':[
  ['I was a healer in a very quiet house. We tended people who would not get better.','I was good at it. I held a great many hands.','One morning I walked out to fetch water, and I kept walking.'],
  ['I thought the road would be lighter. It is only longer.','But people out here get up again. You bandage them and they swear at you and run off.','I had forgotten that they could do that.'],
  ['I wrote to the quiet house. They wrote back. They kept my cup.','I think I will go home in the spring. I can hold hands again, now that I have seen people run.','You are a terrible patient, by the way. Thank you for it.']],
 'Drusk':[
  ['Storm talks to Drusk since Drusk was small. Other children had dog.','Storm is not wise. Storm mostly says BOOM. But is always there.','Drusk pretends storm says clever things. Do not tell.'],
  ['Once, no storm. Whole summer. Sky very blue, very quiet.','Everybody happy. Drusk sat on a hill and waited like dog at a door.','When thunder came back Drusk cried. Told everybody it was rain.'],
  ['Last night storm said new word. Drusk listened hard, wrote it on arm. Look.','It says your name. Spelled wrong. But storm never learned spelling.','So now you have a storm also. Is big job. Feed it nothing.']],
 'Nerine Vale':[
  ['About the library. I would like to correct the record. It was on fire when I arrived.','I merely made it more on fire. In the wrong direction.','I was trying to save one book. People leave that part out.'],
  ['The book was my mother’s. Her only one. It was about moss.','Three hundred pages on moss, and nobody had ever borrowed it.','I got it out. I am missing an eyebrow, but I got it out.'],
  ['I have copied it out by hand. Eight copies. I leave one in every town.','Somebody in Thornwild wrote in the margin. "Page 90 made me cry." Page 90! That is liverworts!','I read it aloud to her stone. I have never been so happy in my life. Do mind the fire.']]
}
export const names=Object.keys(bonds)
export const bondOf=(p,name)=>p.bonds?.[names.indexOf(name)]||0
const again=['There you are. I was hoping it would be you.','You again. Good. I had more to say.','I saved you the better half of the road.']
export const hail=(p,name)=>bondOf(p,name)?again[(bondOf(p,name)+names.indexOf(name))%again.length]:null
// Runs while a companion travels with the hero. Waits for quiet, then speaks a line at a time.
export class Bond{
 constructor(world){this.w=world}
 start(e){this.e=e;this.left=28;this.line=0;this.told=false}
 step(dt){
  const {w,e}=this,{g}=w,{p}=g
  if(!e||w.guest!==e){this.e=null;return}
  const n=bondOf(p,e.name),part=bonds[e.name]?.[n]
  if(this.told||!part||!g.calm()||e.down||w.event||w.fest||(e.x-p.x)**2+(e.z-p.z)**2>80||(this.left-=dt)>0)return
  if(this.line<part.length){w.say(e,part[this.line++],5.6);w.hushed=g.time()+6;this.left=6.4;return}
  this.told=true;const k=names.indexOf(e.name);p.bonds??=names.map(()=>0);p.bonds[k]=n+1
  const last=n+1===part.length&&n+1===bonds[e.name].length
  g.earn(g.need()*(last?.08:.03),last?40:5);g.sound('discover');g.save()
  g.announce(last?e.name+' is a true friend':'You know '+e.name+' better',last?'From now on they travel with you for ten minutes at a time.':'Travel together again to hear more. '+(n+1)+' of '+bonds[e.name].length+' parts told.',4200)
 }
}

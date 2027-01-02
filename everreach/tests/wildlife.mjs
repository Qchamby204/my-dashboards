// Wild animals stay on open ground, run from the hero and settle again. Pets come, follow and are counted once.
import assert from 'node:assert/strict'
globalThis.document??={createElement:()=>({getContext:()=>null,style:{}})}
const T=await import('../three.js'),{Critters,wildlife}=await import('../critters.js'),{allowed,centres,poolAt}=await import('../world.js'),{pets,makePet,posePet}=await import('../pets.js'),{LivingWorld}=await import('../townsfolk.js')
const scene=new T.Scene(),heard=[],c=new Critters(scene,n=>heard.push(n));let t=0
assert.equal(wildlife.length,8);assert.equal(pets.length,8);assert.equal(new Set(pets.map(p=>p.name)).size,8)
for(let zone=0;zone<8;zone++){
 const hero={x:centres[zone][0]+48,z:centres[zone][1]+24,zone,night:0,rain:0,fight:false,quick:true,level:2};let fled=0,rested=0,flew=0
 const run=n=>{for(let k=0;k<n;k++){t+=.05;c.update(.05,t,hero);for(const a of c.herd){assert(Number.isFinite(a.x+a.z+a.yaw+a.speed));if(c.home&&k%5===0)assert(allowed(a.x,a.z)&&poolAt(a.x,a.z)>2,'an animal walked into something in region '+zone)}}}
 for(let round=0;round<5;round++){
  run(60);assert(c.home,'nowhere for animals in region '+zone)
  const a=c.herd[0];hero.x=a.x+3;hero.z=a.z;const from=Math.hypot(a.x-hero.x,a.z-hero.z);run(1);if(a.mood==='flee')fled++;run(50);if(Math.hypot(a.x-hero.x,a.z-hero.z)>from+4)rested++
  if(c.perch){hero.x=c.perch.x+2;hero.z=c.perch.z;run(30);if(c.up&&c.flock.some(b=>b.y>1.5))flew++}
  run(300)
 }
 assert(fled>=4,'animals ignored the hero in region '+zone);assert(rested>=4,'animals did not get away in region '+zone+' '+rested);assert(flew>=2,'birds stayed put in region '+zone)
}
assert(heard.includes('flutter'));assert(scene.children.length<=7)
{const hero={x:centres[0][0]+48,z:centres[0][1],zone:0,night:1,rain:0,level:0};for(let k=0;k<900;k++){t+=.05;c.update(.05,t,hero)}assert(!c.perch,'birds feed after dark')}
c.clear();assert.equal(scene.children.length,0)
// Quiet watching is written down once per look; running past an animal is not.
{
 const seen=[],w=new Critters(scene,()=>{},(z,k)=>seen.push(z*2+k))
 for(let zone=0;zone<8;zone++){
  const hero={x:centres[zone][0]+48,z:centres[zone][1]+24,zone,night:0,rain:0,fight:false,quick:true,level:2},before=seen.length
  for(let k=0;k<300;k++){t+=.05;w.update(.05,t,hero)}
  hero.x=w.herd[0].x+6;hero.z=w.herd[0].z;for(let k=0;k<20;k++){t+=.05;w.update(.05,t,hero)}
  assert.equal(seen.length,before,'a running hero took notes in region '+zone)
  hero.quick=false;for(let r=0;r<14&&!seen.includes(zone*2);r++){hero.x=w.herd[0].x+24;hero.z=w.herd[0].z;for(let k=0;k<120;k++){t+=.05;w.update(.05,t,hero)}hero.x=w.herd[0].x+wildlife[zone][0].shy*.72+3;hero.z=w.herd[0].z;for(let k=0;k<40;k++){t+=.05;w.update(.05,t,hero)}}
  assert(seen.includes(zone*2),'nobody can watch the animal in region '+zone)
  for(let r=0;r<14&&!seen.includes(zone*2+1);r++){for(let k=0;k<200&&!w.perch;k++){t+=.05;w.update(.05,t,hero)}if(w.perch){hero.x=w.perch.x+8;hero.z=w.perch.z}for(let k=0;k<60;k++){t+=.05;w.update(.05,t,hero)}}
  assert(seen.includes(zone*2+1),'nobody can watch the birds in region '+zone)
 }
 w.clear()
 const {sights,noticed,everything,closePage,notesHTML,tally}=await import('../fieldnotes.js'),{people}=await import('../folk.js')
 assert.equal(sights.length,8);assert.equal(new Set(sights.flat().map(s=>s[0])).size,16)
 const old={};assert.equal(noticed(old),0);assert.equal(closePage(old),-1);notesHTML(old,3)
 const full={sights:[...Array(16).keys()],pets:[0,1,2,3,4,5,6,7],fests:[0,1,2,3,4,5,6,7],fires:[0,1,2,3,4,5,6,7],met:people.flatMap((l,i)=>l.map((_,k)=>i+'/'+k))}
 assert.equal(noticed(full),everything);const pages=[];for(let i;(i=closePage(full))>=0;)pages.push(i);assert.deepEqual(pages,[0,1,2,3,4,5,6,7]);assert(!/undefined|NaN/.test(notesHTML(full,0)+notesHTML(old,0)));assert(tally(full,2).met>=tally(full,2).folk)
}
// Pets
const units=[],g={p:{x:centres[0][0],z:centres[0][1]+4,level:5,pets:undefined},t:0,h:10,earned:0,shown:[],time:()=>g.t,hour:()=>g.h,night:()=>0,sky:()=>({rain:0,kind:'clear'}),near:()=>[],calm:()=>true,zone:()=>0,
 unit:a=>{const e={...a};units.push(e);return e},need:()=>1000,earn:n=>g.earned+=n,save(){},play(){},later:f=>f(),announce:(...a)=>g.shown.push(a[0])}
const w=new LivingWorld(g);w.reset();for(let i=0;i<8;i++)w.populate(i)
const list=units.filter(e=>e.paws);assert.equal(list.length,8)
for(const e of list){
 e.m=e.build();g.p.x=e.x+8;g.p.z=e.z
 const step=n=>{for(let k=0;k<n;k++){g.t+=.05;w.drive(e,.05);assert(allowed(e.x,e.z),e.name+' is inside something')}}
 step(200);e.use();assert.equal(g.p.pets.at(-1),e.i);const earned=g.earned;step(80);e.use();assert.equal(g.earned,earned,'greeting twice paid twice')
 g.p.x=centres[e.i][0]+2;g.p.z=centres[e.i][1]+12;step(300);assert(Math.hypot(e.x-g.p.x,e.z-g.p.z)<9,e.name+' did not follow')
 g.t+=99;g.h=23;const x=e.x;step(60);assert.equal(e.x,x,e.name+' wanders at night');g.h=10
}
assert.equal(g.p.pets.length,8);assert(g.shown.includes('Friend to every paw'))
// Boats keep to their stretch of channel and never meet a bridge. Footprints fill in again.
{
 const {Incidental}=await import('../incidental.js'),{feel}=await import('../feel.js'),scene=new T.Scene(),w=new Incidental(scene,{surface:()=>'snow'}),hero={x:-20,z:40},m={userData:{},rotation:{y:1}}
 for(let k=0;k<9000;k++){w.update(.1,hero);for(const b of w.boats){assert(Math.abs(b.m.position.x)<9);assert(Math.abs(Math.abs(b.m.position.z)-90)>9,'a boat sails into a bridge')}}
 for(let k=0;k<300;k++)feel.emit('step',{model:m,x:-20+k*.1,z:40,foot:k%2});w.update(.1,hero);assert(w.steps.count>50&&w.steps.count<=110);for(let k=0;k<300;k++)w.update(.1,hero);assert.equal(w.steps.count,0)
}
// An animal that finds no room around the herd's spot stands on the spot itself, never inside a wall.
{const a={};let tight=0;for(let zone=0;zone<8;zone++)for(let k=0;k<4000;k++){const at={x:centres[zone][0]+(Math.random()-.5)*60,z:centres[zone][1]+(Math.random()-.5)*60};if(!allowed(at.x,at.z)||poolAt(at.x,at.z)<=2.5)continue;c.place(a,at,2+k%6*1.3);assert(allowed(a.x,a.z)&&poolAt(a.x,a.z)>2.5,'an animal is set down inside something');tight++}assert(tight>1000)}
console.log('Wildlife in eight regions and eight pets passed')

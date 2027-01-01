// The short Raid: four fights in the Grand Court, all from the armour tier that was chosen.
// A hunting pack, then the court's own champion in the set you came for, then the keeper's
// guard, and last the keeper. main.js turns each entry into an enemy.
import {beasts,kinds,seconds,secondKinds,keepers} from './lore.js'
import {orders} from './gear.js'
import {at,aim,dot,band,wedge,lane,charge,under} from './keeperfights.js'
const {PI,sin,cos,hypot}=Math
export const waves=4
// What each way of fighting does. Every move can be walked out of.
export const blade=[
 {n:'Shield rush',say:'Step out of the way',pose:'brace',wind:2.2,beats:f=>f?[charge(0,1.4,1.7),charge(2,1.15,1.7)]:[charge(0,1.4,1.7)]},
 {n:'Wide cut',say:'Move to the side',pose:'brace',beats:()=>{let a;return [at(0,1.5,1.7,(e,p)=>{a=aim(e,p);return [wedge(e.x,e.z,a,.9,8)]}),at(1.5,1.4,1.7,e=>[wedge(e.x,e.z,a+PI,.9,8)])]}},
 {n:'Ground breaker',say:'Get clear, then step in',pose:'roar',beats:f=>[at(0,1.7,1.9,e=>[dot(e.x,e.z,5)]),...f?[at(1.6,1.6,1.7,e=>[band(e.x,e.z,5,10)])]:[]]}]
export const bow=[
 {n:'Long shot',say:'Step out of the line',pose:'brace',beats:f=>[0,1.15,...f?[2.3]:[]].map(q=>at(q,1.3,1.6,(e,p)=>[lane(e.x,e.z,aim(e,p),18,1.1)]))},
 {n:'Rain of arrows',say:'Keep moving',pose:'roar',wind:2.2,beats:f=>[0,.7,1.4,...f?[2.1]:[]].map(q=>under(q,1.4,2.5,1.3))},
 {n:'Fan of thorns',say:'Stand between them',pose:'brace',beats:()=>[at(0,1.7,1.8,(e,p)=>[-1,-.5,0,.5,1].map(q=>lane(e.x,e.z,aim(e,p)+q,15,.95)))]}]
export const spell=[
 {n:'Falling light',say:'Find a gap',pose:'roar',wind:2.2,beats:f=>[0,1.3,...f?[2.6]:[]].map(q=>at(q,1.5,1.4,(e,p,rnd)=>{const w=rnd()*6;return [dot(p.x,p.z,2.3),...[0,1,2].map(j=>dot(p.x+sin(w+j*PI*2/3)*5.6,p.z+cos(w+j*PI*2/3)*5.6,2.1))]}))},
 {n:'Turning cross',say:'Stand between the beams',pose:'brace',beats:f=>{let a;return [0,1,...f?[2]:[]].map(j=>at(j*1.45,1.6,1.6,(e,p)=>{a??=aim(e,p);return [0,1,2,3].map(k=>lane(e.x,e.z,a+k*PI/2+j%2*PI/4,15,1.25))}))}},
 {n:'Closing ring',say:'Step in close',pose:'roar',beats:()=>[at(0,2.2,1.9,e=>[band(e.x,e.z,4,13)])]}]
export const knife=[
 {n:'Three steps',say:'Move aside, three times',pose:'brace',wind:2.6,beats:()=>[charge(0,1.2,1.4,13),charge(1.7,1.05,1.4,13),charge(3.3,1.05,1.4,13)]},
 {n:'Smoke',say:'Leave the smoke',pose:'roar',beats:f=>[0,.8,1.6,...f?[2.4]:[]].map(q=>under(q,1.5,2,1.2,{linger:3.5}))},
 {n:'Turning blades',say:'Get clear',pose:'brace',beats:()=>[at(0,1.5,1.8,e=>[dot(e.x,e.z,5.4)])]}]
// One champion for each tier, wearing that tier's armour.
export const champions=[
 {name:'Captain Hale',cls:0,race:0,moves:blade,hue:4,color:0x5ab8ff,fury:'Hale throws the shield aside.'},
 {name:'Ruska Copperthorn',cls:2,race:4,she:1,moves:bow,hue:0,color:0xff8a3c,fury:'Ruska draws two arrows at once.'},
 {name:'Ser Ysolde',cls:1,race:1,she:1,moves:blade,hue:4,color:0x8fe4ff,fury:'Frost spreads from Ysolde’s boots.'},
 {name:'Magister Orrin',cls:4,race:3,moves:spell,hue:9,color:0xb86aff,fury:'Orrin lets go of the floor.'},
 {name:'Kaveh the Bright',cls:3,race:2,moves:knife,hue:8,color:0xffc23c,fury:'Kaveh stops smiling.'},
 {name:'Tamsin Greenhand',cls:7,race:4,she:1,moves:spell,hue:7,color:0x4cf0a0,fury:'The court’s old roots answer Tamsin.'},
 {name:'Volka Ashmouth',cls:5,race:5,she:1,moves:spell,hue:10,color:0xff5a24,fury:'Volka breathes in the torches.'},
 {name:'The First Marshal',cls:0,race:1,moves:blade,hue:1,color:0xffe08a,fury:'The Marshal raises the first banner.'}]
// Who stands in each fight. x and z are steps from the middle of the group.
export function courtWave(tier,wave){
 const i=tier-1,kin={i,kind:kinds[i],name:beasts[i]},other={i,kind:secondKinds[i],name:seconds[i]}
 const ring=(n,r,turn=0)=>Array.from({length:n},(_,k)=>({x:sin(k*2*PI/n+turn)*r,z:cos(k*2*PI/n+turn)*r}))
 if(wave===0)return {title:'The hunting pack',foes:[{...kin,x:0,z:0,leader:true,factor:1.5,force:.75},...ring(4,2.7,PI/4).map((o,k)=>({...o,...k<2?other:kin,factor:.75,force:.42}))]}
 if(wave===1){const c=champions[i];return {title:c.name,sub:'Champion of '+orders[i],foes:[{i,x:0,z:0,name:c.name,boss:true,duel:c,factor:6.5,force:1.05}]}}
 if(wave===2)return {title:keepers[i]+'’s guard',foes:[{...other,x:-2,z:0,leader:true,factor:1.5,force:.72},{...kin,x:2,z:0,leader:true,factor:1.5,force:.72},...[-3.4,0,3.4].map((x,k)=>({...k===1?other:kin,x,z:2.6,factor:.7,force:.4}))]}
 return {title:keepers[i],sub:'Keeper of the court',foes:[{i,x:0,z:0,name:keepers[i],boss:true,kind:i%2?4:3,factor:14,force:1.4}]}
}
// A group gathers on the far side of the court from the hero.
export function muster(p,wave){const d=hypot(p.x,p.z);return !wave||d<2?{x:0,z:-7}:{x:-p.x/d*7.5,z:-p.z/d*7.5}}

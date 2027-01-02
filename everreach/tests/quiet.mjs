// Cards open with news, fold by themselves, stay folded when tapped away, and come back on request.
import assert from 'node:assert/strict'
import {Quiet,partyOpen,needy,tucked} from '../quiet.js'
import {Toil} from '../toil.js'
const q=new Quiet()
assert(q.open('task','A',10));assert(q.open('task','A',16));assert(!q.open('task','A',18),'folds by itself')
assert(q.open('task','B',18),'news opens it');q.fold('task');assert(!q.open('task','B',18.1),'tapped away');assert(!q.open('task','B',400))
q.unfold('task',400);assert(q.open('task','B',405));assert(!q.open('task','B',420))
// The clock starts again for another hero.
q.open('task','C',900);assert(q.open('task','C',1));assert(!q.open('task','C',9))
// Always shown still lets a card be tapped away until it says something new.
assert(q.open('task','C',50,{always:true}));q.fold('task');assert(!q.open('task','C',51,{always:true}));assert(q.open('task','D',52,{always:true}))
// A running countdown, a distance or a health figure is not news: the card folds and stays folded.
const r=new Quiet(),wait=n=>'Goldsteppe · Level 31Until then: Break or perfectly block heavy attacks · '+n
assert(r.open('task',wait('0/2 · Back in 8 s'),10));r.fold('task')
for(const [k,s] of ['0/2 · Back in 7 s','0/2 · Back in 1 s','0/2','1/2','1/2 · Back in 9 s'].entries())assert(!r.open('task',wait(s),11+k),'came back on '+s)
assert(r.open('task','Keeper huntDefeat Ashra',17),'another task may speak');assert(!r.open('task',wait('1/2'),18),'the first one is still away')
r.renew('task');assert(r.open('task',wait('1/2'),19),'asked for again')
for(const f of [n=>'Floor 3 cleared · Next in '+n+' s',n=>'Old Wick '+n+'%',n=>'Your gold is on WrenWren '+n+'% · Odo '+n+'%',n=>'Hold the light · 1/3 · '+n+'%']){
 const c=new Quiet();for(let n=0;n<8;n++)c.open('task',f(20-n),n);assert(!c.open('task',f(12),8),'never folds: '+f(12))}
assert(new Quiet().open('xp','24/1594/310',1));{const c=new Quiet();c.open('task','Hunt wolves · 1/3',1);assert(c.open('task','Hunt wolves · 2/3',20),'progress still opens a card that folded by itself')}
// The skill box has a cross, and a skill tapped away stays away however often it is worked.
const el={setAttribute(){}},away=new Set(),h={p:{craft:{xp:{},seen:1}},t:5,el,hidden:k=>away.has(k),float(){},sound(){}},box=new Toil(h)
box.gain('hunt',{xp:20,n:1});box.tick();assert(!el.hidden&&el.innerHTML.includes('data-fold'),'a cross to tap')
away.add('hunt');box.tick();assert(el.hidden);h.t=7;box.gain('hunt',{xp:20,n:1});box.tick();assert(el.hidden,'the next kill leaves it away')
box.gain('wood',{xp:20,n:1});box.tick();assert(!el.hidden,'another skill still shows')
const well=[{hp:90,max:100}],hurt=[{hp:20,max:100}]
assert(!partyOpen(well));assert(partyOpen(well,{fight:true}));assert(partyOpen(hurt));assert(partyOpen(well,{run:true}));assert(!partyOpen([],{fight:true}))
assert(!partyOpen(hurt,{fight:true,away:true}),'stays away');assert(needy(hurt));assert(!needy(well));assert(needy([{down:9,hp:0,max:1}]))
// Everyday skills never move or hide. The others come out when they would help.
for(const k of [0,1,2,3,5,8])assert(!tucked(k))
assert(tucked(4));assert(!tucked(4,{health:.5}));assert(tucked(6));assert(!tucked(6,{breakable:true}));assert(!tucked(6,{fight:true,ready:false}))
assert(tucked(7));assert(!tucked(7,{fight:true}));assert(tucked(7,{fight:true,ready:false}))
for(const k of [4,6,7]){assert(!tucked(k,{all:true}));assert(!tucked(k,{chosen:true}))}
console.log('Cards fold and return passed')

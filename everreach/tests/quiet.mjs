// Cards open with news, fold by themselves, stay folded when tapped away, and come back on request.
import assert from 'node:assert/strict'
import {Quiet,partyOpen,needy,tucked} from '../quiet.js'
const q=new Quiet()
assert(q.open('task','A',10));assert(q.open('task','A',16));assert(!q.open('task','A',18),'folds by itself')
assert(q.open('task','B',18),'news opens it');q.fold('task');assert(!q.open('task','B',18.1),'tapped away');assert(!q.open('task','B',400))
q.unfold('task',400);assert(q.open('task','B',405));assert(!q.open('task','B',420))
// The clock starts again for another hero.
q.open('task','C',900);assert(q.open('task','C',1));assert(!q.open('task','C',9))
// Always shown still lets a card be tapped away until it says something new.
assert(q.open('task','C',50,{always:true}));q.fold('task');assert(!q.open('task','C',51,{always:true}));assert(q.open('task','D',52,{always:true}))
const well=[{hp:90,max:100}],hurt=[{hp:20,max:100}]
assert(!partyOpen(well));assert(partyOpen(well,{fight:true}));assert(partyOpen(hurt));assert(partyOpen(well,{run:true}));assert(!partyOpen([],{fight:true}))
assert(!partyOpen(hurt,{fight:true,away:true}),'stays away');assert(needy(hurt));assert(!needy(well));assert(needy([{down:9,hp:0,max:1}]))
// Everyday skills never move or hide. The others come out when they would help.
for(const k of [0,1,2,3,5,8])assert(!tucked(k))
assert(tucked(4));assert(!tucked(4,{health:.5}));assert(tucked(6));assert(!tucked(6,{breakable:true}))
assert(tucked(7));assert(!tucked(7,{fight:true}));assert(tucked(7,{fight:true,ready:false}))
for(const k of [4,6,7]){assert(!tucked(k,{all:true}));assert(!tucked(k,{chosen:true}))}
console.log('Cards fold and return passed')

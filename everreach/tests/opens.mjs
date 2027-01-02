// What opens when: never two things on one level, older heroes lose nothing, and every opening has its card.
import assert from 'node:assert/strict'
import {gate,opensAt,opened,settleGates,nextIntro,shown,introHTML,introName} from '../opens.js'
import {slotLevel,techLevel} from '../classes.js'
const all=[...Object.values(gate)],skills=[...new Set(slotLevel.slice(1).filter(l=>l>3)),techLevel[0]]
assert.equal(new Set(all).size,all.length,'two things open on one level');for(const l of all)if(l<20)assert(!skills.includes(l),'level '+l+' also brings an attack')
const fresh={level:1};settleGates(fresh);assert.deepEqual([fresh.early,fresh.shown],[[],[]]);assert.equal(nextIntro(fresh),null)
const seen=[];for(let l=1;l<=60;l++){fresh.level=l;settleGates(fresh);for(let k;k=nextIntro(fresh);){seen.push(k);assert.equal(l,gate[k]);shown(fresh,k);assert(introName(k)&&introHTML(k,0,(a,n)=>n).length>60)}}
assert.deepEqual(seen,Object.keys(gate))
const old={level:10};settleGates(old);for(const k of ['door','boast','stone','trail','hunt','arena','word','hall'])assert(opened(old,k),'a level 10 hero loses '+k);assert(!opened(old,'odd'));assert.equal(nextIntro(old),null)
old.level=16;settleGates(old);assert.equal(nextIntro(old),'odd');assert.equal(opensAt({level:3},'door'),4)
const top={level:60,early:'x',shown:null};settleGates(top);assert.equal(nextIntro(top),null);assert.equal(nextIntro({level:20,trial:true,shown:[]}),null)
console.log('One thing to a level, older heroes keep what they had, and every opening has its card')

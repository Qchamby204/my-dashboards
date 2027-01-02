// When the game asks for a backup, what the title screen says about it, and that old settings still load.
import assert from 'node:assert/strict'
import {opts,loadOptions} from '../settings.js'
import {atRisk,shouldAsk,asked,kept,keptText,askEvery} from '../keepsafe.js'
import {fold} from '../folds.js'
const box={},store={getItem:k=>box[k]??null,setItem:(k,v)=>{box[k]=v}}
box['er.opts']=JSON.stringify({cam:2,safe:null,asked:[]});loadOptions(store);assert.equal(opts.cam,2);assert.deepEqual(opts.safe,{});assert.deepEqual(opts.asked,{})
const h={id:'a',level:4},trial={id:'t',level:60,trial:true},now=Date.UTC(2027,0,10)
assert(!shouldAsk(h)&&!shouldAsk(trial)&&atRisk(trial)===0);assert.equal(keptText([h],now),'No backup yet');assert.equal(keptText([trial],now),'')
h.level=askEvery;assert(shouldAsk(h));asked(h);assert(!shouldAsk(h),'it asks twice');h.level+=askEvery-1;assert(!shouldAsk(h));h.level++;assert(shouldAsk(h))
kept([h],now);assert(!shouldAsk(h)&&atRisk(h)===0);assert.equal(keptText([h],now),'Last backup today');h.level+=1;assert.equal(keptText([h],now+3*864e5),'Last backup 3 days ago · 1 level since')
opts.safe={};loadOptions(store);assert.equal(opts.safe.a,h.level-1,'the date of the backup is lost on a reload')
assert.equal(fold('x','T',''),'');assert(fold('x','T','b','n').includes('data-keep="x"'))
console.log('Backup reminders and folded pages passed')

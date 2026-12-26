import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const module={exports:{}};
new Function('module',readFileSync(new URL('../../shared/glance-widget.js',import.meta.url),'utf8'))(module);
const {board}=module.exports;
const name=h=>({'Run / Work Out':'Workouts Complete','YouTube Strategy':'Content Schedule'})[h]||h;
const habits=['Run / Work Out','Read','YouTube Strategy'];
const now=new Date(2026,11,26,9);

test('today lists each habit once with its saved state',()=>{
 const b=board([{date:'2026-12-26',units:{Read:20,'Post Content':1}}],habits,name,null,now);
 assert.equal(b.day,'2026-12-26');
 assert.deepEqual(b.habits,[{key:'Run / Work Out',label:'Work out',done:false},{key:'Read',label:'Read',done:true},{key:'YouTube Strategy',label:'Content',done:true}]);
});
test('a new day starts empty and keeps the week',()=>{
 const b=board([{date:'2026-12-21',units:{Read:5,'Run / Work Out':1}},{date:'2026-12-20',units:{Read:5}},{date:'2026-12-27',units:{Read:5}}],habits,name,null,now);
 assert.ok(b.habits.every(h=>!h.done));
 assert.deepEqual(b.week.map(w=>w.done),[2,0,0,0,0,0,0]); // last Sunday and future days stay out
 assert.equal(b.week[0].workout,true);
});
test('amounts, notes and past milestones are never sent',()=>{
 const b=board([{date:'2026-12-26',units:{Read:347},note:'private words'}],habits,name,{label:'Old',date:'2026-12-01'},now);
 assert.equal(b.next,null);assert.doesNotMatch(JSON.stringify(b),/347|private/);
 assert.deepEqual(Object.keys(b),['v','day','habits','week','next']);
});
test('unreadable records send nothing',()=>{
 assert.equal(board(null,habits,name,null,now),null);assert.equal(board([],[],name,null,now),null);
});

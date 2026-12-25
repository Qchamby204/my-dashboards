'use strict';
// Every set and clip the battle stage may ask for is present and makes sense.
const fs=require('fs'),path=require('path'),assert=require('assert');
const here=path.join(__dirname,'..'),at=(...p)=>path.join(here,...p),index=JSON.parse(fs.readFileSync(at('stage','index.json')));
for(const [art,dir] of Object.entries(index.venues)){
 const set=JSON.parse(fs.readFileSync(at('stage',dir,'set.json')));
 for(const f of ['far.jpg','floor.jpg',...(set.rows.mid?['mid.webp']:[]),...(set.rows.tall?['tall.webp']:[]),...(set.veil?['veil.webp']:[])])assert.ok(fs.statSync(at('stage',dir,f)).size>2000,dir+'/'+f);
 assert.ok(set.bot.length>1&&set.bot.every(([,y])=>y>set.horizon+20),art+' floor edge');
 assert.ok(set.bot.every(([x],i)=>!i||x>set.bot[i-1][0]),art+' floor order')
}
let clips=0;
for(const [id,row] of Object.entries(index.clips))for(const [kind,m] of Object.entries(row)){
 clips++;assert.ok(/^\d+(-crown)?$/.test(id)&&['idle','attack'].includes(kind));
 const size=fs.statSync(at('clips',m.file)).size;assert.ok(size>20000&&size<700000,m.file+' '+size);
 assert.equal(m.box.length,m.n,m.file+' body track');assert.ok(m.ax>0&&m.ax<1&&m.ay>.4&&m.ay<=1&&m.rest>200);
 if(kind==='attack'){const b=m.beats,o=[b.windup,b.launch,b.contact,b.land,b.home];assert.ok(o.every((v,i)=>v>=0&&v<m.n&&(!i||v>o[i-1])),m.file+' beats '+o);assert.ok(['melee','ranged'].includes(m.reach))}
}
console.log(Object.keys(index.venues).length+' sets and '+clips+' clips verified');

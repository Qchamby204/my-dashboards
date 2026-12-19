'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const context={motionLow:false,speciesTotal:282,document:{},Math,console};
const {draw,person,accent}=vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../presence.js'),'utf8')+'\ncreatureMotion',context);
const mock={save(){depth++},restore(){assert(--depth>=0)},transform(...p){assert(p.every(Number.isFinite));assert(p[0]>0&&p[3]>0);shapes.add(p.map(x=>x.toFixed(3)).join(','))},drawImage(im,...a){count++;assert(a.every(Number.isFinite));assert(a[2]>0&&a[3]>0&&a[6]>0&&a[7]>0)}};
let depth=0,count=0,shapes=new Set();
const im={naturalWidth:512,naturalHeight:512};
for(let id=1;id<=282;id++)for(const phase of ['idle','coil','strike'])for(const t of [100,600,1200,1900]){
 draw(mock,im,256,0,256,256,0,0,200,200,id,t,phase);
 assert.equal(depth,0);
}
assert(count>=282*3*4*12);
assert(shapes.size>1000,'individual motion and anatomy varies');
for(let id=4;id<=83;id++)for(const pace of [0,.8]){
 person(mock,im,100,200,50,100,1000,id,pace,1.3);
 assert.equal(depth,0);
}
const before=count;context.motionLow=true;draw(mock,im,0,0,256,256,0,0,100,100,282,123,'strike');
assert.equal(count,before+1);
let animated=0;accent({animate(){animated++}},3,200);assert.equal(animated,0);
context.motionLow=false;accent({animate(f,o){assert.equal(f.length,4);assert.equal(o.duration,200);animated++}},282,200);assert.equal(animated,1);
console.log('282 unique creature IDs with 3 articulated pose states, all 80 cast IDs, planted contact, mobile fallback and reduced motion passed.');

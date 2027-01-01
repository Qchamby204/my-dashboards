// Safari's compiler sometimes breaks an array pattern that asks for more than the array holds:
// ([a,b,c=1])=>… throws "undefined is not a function (near '...[a,b,c=1]...')" from then on.
// Reading by place, ({0:a,1:b,2:c=1})=>…, does the same work without that fault.
import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=new URL('../',import.meta.url),name='[A-Za-z_$][\\w$]*'
// An array pattern with a gap or a default, in a parameter, a loop or a declaration.
const risky=new RegExp(`(?:\\(|,|\\b(?:const|let|var) ?)\\[(?=[^\\][(){}]*(?:${name}=[^=>]|,,)|,)(?:,*${name}(?:=(?:[^\\][,(){}]|\\{\\})+)?)?(?:,+${name}(?:=(?:[^\\][,(){}]|\\{\\})+)?)*\\](?: of |=[^=>]|(?:,[^()]*)?\\)=>)`,'g')
for(const bad of ['([g,m,tile=3,colour])=>{','for(const [h,w,d=w,dx=0,dz=0] of rows)','const [x,,z]=at(a)','const [type,,o={}]=step',"q=1,[h0,r0,s0=1]=rows[j]",'([,w])=>w'])assert(bad.match(risky),'the check misses '+bad)
for(const good of ['({0:g,2:tile=3})=>{','const [a,b]=pair','f([a===1?b:c,d])','([a,b])=>a'])assert(!good.match(risky),'the check wrongly stops '+good)
const found=[]
for(const f of readdirSync(root))if(f.endsWith('.js')&&f!=='three.js'&&f!=='gltf.js')readFileSync(new URL(f,root),'utf8').split('\n').forEach((line,i)=>{for(const m of line.match(risky)||[])found.push(`${f}:${i+1} ${m}`)})
assert.deepEqual(found,[],'Array patterns with a default or a gap break in Safari. Read by place instead.')
console.log('no array pattern that Safari can break')

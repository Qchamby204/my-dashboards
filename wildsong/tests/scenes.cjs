// node tests/scenes.cjs
// Every painting a story scene names exists, and every painting is used.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),used=new Set;
for(const f of fs.readdirSync(root))if(f.endsWith('.js')&&f!=='catalog.js')for(const m of fs.readFileSync(path.join(root,f),'utf8').matchAll(/scenes\/[\w-]+\.webp/g))used.add(m[0]);
const have=fs.readdirSync(path.join(root,'scenes')).map(f=>'scenes/'+f),catalog=fs.readFileSync(path.join(root,'catalog.js'),'utf8');
for(const f of used)assert.ok(have.includes(f),'missing '+f);
for(const f of have){assert.ok(used.has(f),'unused '+f);assert.ok(catalog.includes(f),'not saved offline '+f)}
console.log(have.length+' story paintings present, used and saved offline')

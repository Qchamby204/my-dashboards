// Run with node tests/tidy.mjs. A long journey must not fill a phone's graphics memory, and nothing in use is let go.
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {tidy,lend,remember,rest,parting} from '../tidy.js'
const make=()=>{const map=new T.Texture(),m=new T.MeshStandardMaterial({map}),mesh=new T.Mesh(new T.BoxGeometry(),m),scene=new T.Group();scene.add(mesh);let n=0;map.addEventListener('dispose',()=>n++);return {scene,map,m,mesh,get rested(){return n}}}
const here=new Map([['people',make()],['trees',make()],['hero',make()]]),[people,trees,hero]=here.values(),world=new T.Scene(),far=new T.Group(),coats=remember(new Map())
lend(['people','hero']);coats.set('a',people.m.clone());coats.set('b',hero.m.clone())
far.add(new T.Mesh(trees.mesh.geometry,trees.m));world.add(far);world.add(new T.Mesh(new T.BoxGeometry(),coats.get('b')))
const guest=new T.Mesh(people.mesh.geometry,coats.get('a'));world.add(guest)
const pass=(from,to)=>{for(let t=from;t<=to;t+=10)tidy([world],t,here,u=>here.delete(u))}
pass(0,200);assert.equal(here.size,3);assert.equal(people.rested+trees.rested+hero.rested,0,'nothing on screen is touched')
far.visible=false;guest.removeFromParent();pass(210,200+rest+20)
assert.equal(trees.rested,1);assert.equal(people.rested,1);assert.equal(here.size,3,'resting pictures are still at hand')
pass(260,210+parting+20);assert(!here.has('people'),'unused people are let go');assert(here.has('trees')&&here.has('hero'));assert(!coats.has('a')&&coats.has('b'));assert.equal(trees.rested,1,'a picture rests once')
far.visible=true;pass(320,330);far.visible=false;pass(340,400);assert.equal(trees.rested,2);assert.equal(hero.rested,0)
console.log('Tidy passed: what is out of sight leaves the graphics chip, what is worn stays')

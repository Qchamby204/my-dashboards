// The way to the objective, first lessons and device preferences.
import assert from 'node:assert/strict'
import {route,bearing,lesson,learn,skipLessons} from '../coach.js'
import {allowed,centres} from '../world.js'
import {opts,loadOptions,keepOptions,changeOption,cameraSpeed} from '../settings.js'
// Following the marker between any two towns on opposite shores crosses a
// bridge. Close in on the marker the way a player on the road would.
for(const from of centres.filter(c=>c[0]<0))for(const to of centres.filter(c=>c[0]>0))for(const [a,b] of [[from,to],[to,from]]){
 const p={x:a[0],z:a[1]},dest={x:b[0],z:b[1]};let wet=0,n=0
 for(;n<4000&&Math.hypot(p.x-dest.x,p.z-dest.z)>2;n++){
  const g=route(p,dest),d=Math.hypot(g.x-p.x,g.z-p.z)||1,s=Math.min(.5,d)
  p.x+=(g.x-p.x)/d*s;p.z+=(g.z-p.z)/d*s
  if(Math.abs(p.x)<14&&!allowed(p.x,p.z))wet++
 }
 assert.ok(n<4000,'route stuck '+a+' to '+b);assert.equal(wet,0,'route enters the sea '+a+' to '+b)
}
assert.equal(route({x:5,z:0},null),null)
// Ahead stays on the target. To the side or behind sits at the matching edge.
for(const [w,h] of [[844,390],[390,844],[1180,820]]){
 const at=(x,y,z)=>bearing({x,y,z},w/h,54,w,h)
 assert.equal(at(0,0,-10).edge,false);assert.ok(Math.abs(at(0,0,-10).x-w/2)<1)
 assert.ok(at(30,0,-3).edge&&at(30,0,-3).x>w/2);assert.ok(at(-30,0,-3).x<w/2)
 assert.ok(at(3,0,20).edge&&at(3,0,20).y>h*.45);assert.ok(at(-20,0,20).x<w/2);assert.ok(at(20,0,20).x>w/2)
 for(let i=0;i<300;i++){const q=at(Math.sin(i)*40,Math.cos(i*2)*5,Math.cos(i)*40);assert.ok(q.x>0&&q.x<w&&q.y>0&&q.y<h&&Number.isFinite(q.turn))}
}
assert.equal(lesson({}),'move');assert.equal(lesson({busy:true}),'attack');learn('look');learn('move');assert.equal(lesson({}),'attack')
learn('attack');assert.equal(lesson({fighting:true}),'skill');assert.equal(lesson({loot:true}),'bag');skipLessons();assert.equal(lesson({loot:true,fighting:true}),'')
// Preferences survive damage and ignore values of the wrong kind.
const box={v:'{"cam":9,"flip":"yes","zoom":99,"lessons":{},"junk":1}',getItem(){return this.v},setItem(k,v){this.v=v}}
loadOptions(box);assert.equal(opts.cam,2);assert.equal(opts.flip,false);assert.equal(opts.zoom,11);assert.ok(Array.isArray(opts.lessons))
changeOption('cam');assert.equal(opts.cam,0);assert.ok(cameraSpeed()<.006);assert.equal(JSON.parse(box.v).cam,0)
box.v='{{';loadOptions(box);keepOptions()
console.log('Bridge routes, objective marker, lessons and preferences passed')
{
 const {downfall}=await import('../coach.js'),base={e:{name:'Redtusk',level:10},amount:40,level:10,max:200,flask:false,flaskName:'Potion',foes:1,better:false}
 const says=(o,re)=>{const s=downfall({...base,...o});if(!re.test(s)||!s.includes('40'))throw Error('Defeat advice: '+s)}
 says({heavy:true},/heavy strike.*guard/);says({flask:true},/potion was ready/);says({better:true},/better gear/);says({foes:4},/4 foes/);says({e:{name:'',level:10}},/ground.*glow/);says({e:{name:'Redtusk',level:15}},/5 levels above/);says({},/Keep moving/)
 console.log('Defeat advice passed')
}

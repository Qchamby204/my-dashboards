// Sunvale rebuilt from modelled pieces: timbered houses under honey tiles, the
// post tower with its beacon, the broken town gate and the Dial of Eight.
// The pieces are by Quaternius (CC0). sunvale.js keeps the colliders, the
// quest marks and a plain version that shows until these files arrive.
import * as T from './three.js'
import {request} from './sculpt.js'
import {monument} from './wares.js'
import {lightShader,carveRelief} from './light.js'
import {paving} from './sunvale.js'
import {CASTER} from './sun.js'
import {Joiner,Grove,thin,openKit,dressMaterial,breeze} from './joiner.js'
const {PI,sin,cos,max,min,abs,hypot,floor}=Math,TAU=PI*2
export const TOWN='models/town.glb?v=9773ac8e2f0d'
export const WILD='models/wild.glb?v=c3a79f598951'

// The Dawn Oak stands over the whole town and shows from every road into it.
const GIANT=[-292,50]
let seed=7
const rnd=()=>{seed=seed+0x6D2B79F5|0;let v=Math.imul(seed^seed>>>15,1|seed);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296},range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)]

// A house on a two metre grid. W runs along the front, D goes back from it.
// The door faces the way the house is turned.
export function house(j,h,x,z,a,o={}){
 const {W=6,D=6,floors=2,s=1.12,ridge='z',stone=1,door=0,roof='Gold',wall='#fff3dc',shutter='#7fa8c9',chimney=[1,-1],vines=1,plain=false}=o
 const c=cos(a),d=sin(a),y=max(...[-1,1].flatMap(i=>[-1,1].map(k=>h(x+(i*W/2*c+k*D/2*d)*s,z+(k*D/2*c-i*W/2*d)*s))))-.04
 j.frame(x,y,z,a,s);j.swap={RoundTiles:'RoundTiles'+roof};j.eave=y+floors*3*s
 const side=[[0,W,D/2],[PI,W,D/2],[PI/2,D,W/2],[-PI/2,D,W/2]]
 for(const [k,[r,len,off]] of side.entries()){
  const n=len/2,put=(name,i,f,q={})=>{const u=-len/2+1+i*2;j.put(name,cos(r)*u+sin(r)*off,f*3,-sin(r)*u+cos(r)*off,r,q)}
  for(let i=0;i<n;i++){
   put('Wall_UnevenBrick_Straight',i,-1,{shade:.8,skip:'WoodTrim',tint:o.rock})
   for(let f=0;f<floors;f++){
    const rock=f<stone,tint=rock?o.rock:wall,front=k===0,entry=front&&!f&&i===door,edge=i===0?'L':i===n-1?'R':''
    if(entry){
     put(rock?'Wall_UnevenBrick_Door_Round':'Wall_Plaster_Door_Round',i,f,{tint});put(rock?'DoorFrame_Round_Brick':'DoorFrame_Round_WoodDark',i,f)
     const u=-len/2+1+i*2;j.put(o.leaf||'Door_4_Round',u-.51,0,D/2-.06,0,{tint:o.doorTint});continue
    }
    const open=(i+f+k)%2===(n>2?0:k%2)||front&&n<4
    if(open){
     const wide=!(k>1&&f===0)
     if(rock)put(wide?'Wall_UnevenBrick_Window_Wide_Round':'Wall_UnevenBrick_Window_Thin_Round',i,f,{tint})
     else if(f)put('Wall_Plaster_Window_Wide_Flat2',i,f,{tint})
     else put(wide?'Wall_Plaster_Window_Wide_Round':'Wall_Plaster_Window_Thin_Round',i,f,{tint})
     if(f&&!rock){put('Window_Wide_Flat1',i,f);if(front||k>1&&i%2)put('WindowShutters_Wide_Flat_Open',i,f,{tint:shutter})}
     else if(wide){put('Window_Wide_Round1',i,f);if(front)put('WindowShutters_Wide_Round_Open',i,f,{tint:shutter})}
     else put('Window_Thin_Round1',i,f)
    }else put(rock?'Wall_UnevenBrick_Straight':f?'Wall_Plaster_Straight':edge?'Wall_Plaster_Straight_'+edge:'Wall_Plaster_Straight_Base',i,f,{tint})
   }
  }
 }
 for(let f=0;f<floors;f++)for(const [i,k,r] of [[1,-1,0],[-1,-1,PI/2],[-1,1,PI],[1,1,-PI/2]])j.put(f<stone?'Corner_ExteriorWide_Brick':'Corner_Exterior_Wood',i*W/2,f*3,k*D/2,r,f<stone?{}:{s:[1.5,1,1.5]})
 const top=floors*3,q=ridge==='z'?0:PI/2,w=ridge==='z'?W:D,l=ridge==='z'?D:W
 j.eave=null
 j.put(`Roof_RoundTiles_${w}x${l}`,0,top,0,q,{tint:o.roofTint})
 for(const k of [0,PI])j.put('Roof_Front_Brick'+w,sin(q+k)*l/2,top,cos(q+k)*l/2,q+k,{tint:wall})
 if(chimney)j.put('Prop_Chimney2',chimney[0]*w*.27*(q?0:1)+(q?chimney[0]*l*.27:0),top+1.1,(q?chimney[1]*w*.27:chimney[1]*l*.22),0,{s:[1.15,1.25,1.15]})
 if(vines&&!plain){j.put(pick(['Prop_Vine5','Prop_Vine6']),W/2-1.2,2.9,D/2+.12);j.put('Prop_Vine1',-W/2+.1,3.1,D/2+.14)}
 j.swap={}
 return {top,y,s,W,D}
}
// Goods stacked beside a wall: barrels, crates, sacks. Kept inside the house collider.
export function stack(j,h,x,z,a,list){
 j.eave=null
 for(const [name,u,v,r=0,o] of list){const X=x+u*cos(a)+v*sin(a),Z=z+v*cos(a)-u*sin(a);j.frame(X,h(X,Z)-.02,Z,a);j.put(name,0,o?.y||0,0,r,o)}
}
// Street lamps: a carved post on a stone foot, with a gold sun on top and a big lit lantern on each arm.
function lantern(j,h,x,z,a,lamps,s=1.2){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,a,s)
 j.lathe('RockTrim',0,-.3,0,[[0,.55],[.5,.5],[.56,.58],[.7,.56],[.78,.36],[1.05,.3],[1.1,0]],{sides:8,tile:1.6})
 j.put('Corner_ExteriorWide_Wood',0,.7,0,0,{s:[.95,1.06,.85]});j.lathe('Gold',0,1.25,0,[[0,.19],[.05,.25],[.13,.25],[.18,.19]],{sides:8});j.lathe('Gold',0,3.55,0,[[0,.2],[.06,.28],[.16,.28],[.22,.2],[.5,.1],[.52,0]],{sides:8})
 j.put('Corner_Exterior_Wood',0,3.35,-1.12,0,{rx:PI/2,s:[.72,.75,.72]});j.put('Sun',0,4.5,0,PI/2,{s:.42})
 for(const d of [-1,1]){
  const w=d*.98;j.lathe('Trim_Metal',0,2.95,w,[[0,.02],[.3,.02]],{sides:4,tint:'#ffd98a'})
  j.lathe('Gold',0,2.8,w,[[0,.3],[.05,.31],[.24,.06],[.25,0]],{sides:6});j.lathe('Flame',0,2.27,w,[[0,.12],[.06,.17],[.52,.25],[.53,0]],{sides:6});j.lathe('Gold',0,2.14,w,[[0,0],[.02,.06],[.1,.17],[.14,.2],[.15,.1]],{sides:6})
  for(let i=0;i<6;i++){const t=i*TAU/6;j.lathe('Gold',sin(t)*.19,2.28,w+cos(t)*.19,[[0,.022],[.53,.022]],{sides:3})}
 }
}
export function glow(j,x,y,z,r){j.lathe('Flame',x,y-r,z,[[0,0],[r*.4,r],[r*1.8,r],[r*2.4,0]],{sides:6})}

function town(j,h,lamps){
 const [CX,CZ]=[-270,90],at=(u,v)=>[CX+u,CZ+v]
 // Six homes around the square. Each has its own shape, colour and work.
 const homes=[
  [-15.5,11.5,2.07,{W:6,D:6,wall:'#ffe9c2',shutter:'#5f97c4',door:1}],
  [16,12.6,-2.08,{W:6,D:4,ridge:'x',wall:'#ffdcb4',shutter:'#c9604a',leaf:'Door_1_Round',chimney:[1,0]}],
  [-20.5,-8.5,1.3,{W:4,D:6,floors:2,stone:0,wall:'#ffe3d0',shutter:'#6fae7c',leaf:'Door_1_Round'}],
  [22.5,-9.2,-1.1,{W:6,D:6,floors:3,stone:1,wall:'#e9f0ff',shutter:'#5f97c4',door:2,chimney:[-1,-1]}],
  [17,27,-2.35,{W:6,D:8,floors:3,stone:1,s:1.1,wall:'#fff0d0',shutter:'#4f9a6a',door:1,leaf:'Door_8_Round'}],
  [-16.8,25.6,2.35,{W:6,D:6,floors:2,stone:2,wall:'#f3e2c6',shutter:'#b05a3c',door:0,chimney:[1,1]}]
 ]
 for(const [u,v,a,o] of homes){
  const [x,z]=at(u,v);house(j,h,x,z,a,o);const f=o.D/2*(o.s||1.12),w=o.W/2*(o.s||1.12)
  const door=(-o.W/2+1+(o.door||0)*2)*(o.s||1.12)
  stack(j,h,x,z,a,[['Stairs_Exterior_Straight_Center',door,f+.62,0,{s:[.8,.42,.72],y:-.18}],['Barrel',w-.5,f+.5,.4,{s:1.1}],['Crate_Wooden',w-1.4,f+.6,.2,{s:.8}],['Vase_2',door+(door>0?-1.25:1.25),f+.55,0,{s:1.1}],
   ['Bench',-w-.45,-.4,PI/2],['Barrel',-w-.5,-1.9,1.4,{s:1.1}],['Prop_Crate',w+.6,-1.3,.3,{s:.85}],['Bag',w+.55,-.2,.7,{s:1.1}]])
  j.frame(x,h(x,z),z,a,o.s||1.12);j.put('Lantern_Wall',door/(o.s||1.12)+.98,1.75,o.D/2+.1,0,{s:.9});glow(j,door/(o.s||1.12)+.98,2.03,o.D/2+.95,.1)
 }
 // The inn hangs a banner and sets tables outside. The smith works beside the forge.
 {const [x,z]=at(17,27),a=-2.35;j.frame(x,h(x,z),z,a,1.1);j.put('Sun',0,10.9,4.6,0,{s:.7});j.put('Banner_1',2.2,4.6,4.05,-PI/2,{s:1.35});for(let i=0;i<3;i++)j.put('Balcony_Cross_Straight',-2+i*2,6.05,3.12,0);
  stack(j,h,x,z,a,[['Table_Large',-1.6,6.3,.2],['Bench',-1.6,7.1,.2],['Bench',-1.5,5.5,.2],['Barrel_Apples',3.2,5.1,0,{s:1.1}]])}
 {const [x,z]=at(-11.2,24.2);stack(j,h,x,z,.6,[['Anvil_Log',0,0,.4,{s:1.15}],['Whetstone',-1.5,-.7,.7,{s:1.1}],['WeaponStand',-2.2,.9,1.8,{s:1.1}],['Workbench',-1.1,-2.1,.1],['Cauldron',.9,-1.4,0]])}
 cellar(j,h,...at(-46,-45));mill(j,h,...at(-31,13));dovecote(j,h,...at(-6.4,-18));
 post(j,h,...at(12,-30),lamps);gate(j,h,CX+2.8,CZ+35);square(j,h,CX,CZ)
 for(const [u,v,a] of [[8.6,4.4,-1.05],[-8.7,5,1.02]]){
  const [x,z]=at(u,v);j.frame(x,h(x,z),z,a,1.35);j.put(u>0?'Stall_Cart_Empty':'Stall_Empty',0,0,0);j.put('FarmCrate_Apple',-.42,.98,.05,.05,{s:.85});j.put('FarmCrate_Carrot',.4,.98,.05,-.06,{s:.85})
  stack(j,h,x,z,a,[['Barrel_Apples',1.75,.2,0],['Bag',1.7,.95,.5],['Crate_Wooden',-1.8,-.3,.4,{s:.75}],['FarmCrate_Carrot',-1.75,.7,.3,{s:1.1}]])
 }
 // The well, under its own little roof.
 {const [x,z]=at(-8.8,-3.6);j.frame(x,h(x,z),z,.4,1.1);j.lathe('UnevenBrick',0,-.4,0,[[0,1.12,.7],[1.15,1.05],[1.2,1.2,1.1],[1.42,1.18,1.15],[1.44,.82,1.1],[.7,.8,.35]],{sides:14,tile:2})
  j.lathe('WindowGlass',0,.42,0,[[0,.84],[.01,0]],{sides:12,tint:'#1c5a86'})
  for(const s of [-1,1])j.put('Corner_ExteriorWide_Wood',s*1.05,.2,0,0,{s:[.7,.86,.7]});j.put('Corner_Exterior_Wood',1.2,2.3,0,0,{rz:PI/2,s:[.7,.8,.7]})
  j.swap={RoundTiles:'RoundTilesGold'};j.put('Roof_RoundTile_2x1',0,2.72,-.5,0,{s:[.92,.62,1]});j.swap={};j.put('Bucket_Wooden_1',.35,1.42,.98,.4,{s:1.2});j.put('Rope_1',-.4,1.44,.96,.4)}
 for(const [u,v,a] of [[5.6,-9.6,-.35],[-5.2,-10.3,.45]]){const [x,z]=at(u,v);stack(j,h,x,z,a,[['Bench',0,0,0,{s:1.05}]])}
 for(const d of [-1,1])for(const [u,v,a] of [[4.7,20,-d*PI/2],[27,-4.3,-d*PI/2],[4.4,-15,-d*PI/2]])lantern(j,h,...at(u*d,v),a,lamps)
 for(const [u,v] of [[-10.3,5.6],[10.3,5.2],[9.6,-7.2],[-10.6,-6.2]]){const [x,z]=at(u,v);j.frame(x,h(x,z),z,.2,1.3);j.lathe('WoodTrim',0,-.3,0,[[0,.13],[4.2,.09]],{sides:7,tile:.8});j.lathe('RockTrim',0,-.3,0,[[0,.36],[.55,.32],[.7,.2],[.72,0]],{sides:7,tile:1.4});j.lathe('Gold',0,3.85,0,[[0,.1],[.05,.17],[.2,.17],[.5,0]],{sides:7});j.put(u*v>0?'Banner_1':'Banner_2',.02,2.8,.05,u>0?PI-.2:-.2,{s:.95})}
 // Rail fences around the gardens behind the houses.
 const fence=(u,v,a,n)=>{for(let i=0;i<n;i++){const X=CX+u+cos(a)*i*2,Z=CZ+v-sin(a)*i*2;j.frame(X,h(X,Z)-.04,Z,a);const slope=Math.atan2(h(X+cos(a),Z-sin(a))-h(X-cos(a),Z+sin(a)),2);j.put(i?'Prop_WoodenFence_Extension'+(1+i%2):'Prop_WoodenFence_Single',0,0,0,0,{s:[1,1.25,1.2],rz:slope})}}
 fence(-34,20,.05,6);fence(-34.6,25.6,.05,5);fence(22.5,19.5,-.1,4);fence(5.4,22.6,PI/2-.1,3);fence(-5.2,22.6,PI/2+.1,3)
}

// The Root Cellar. A farmhouse fell in when the shard came down, and an old gold oak grew through what was left.
function cellar(j,h,x,z){
 const y=h(x,z+2);j.eave=null;j.frame(x,y,z,0)
 j.put('Wall_UnevenBrick_Straight',0,-.3,-.35,0,{s:[2.1,1.55,1],tint:'#0b0812',skip:'WoodTrim'})
 j.put('DoorFrame_Round_Brick',0,-.3,.35,0,{s:[2.5,1.82,3.4]})
 for(const s of [-1,1]){
  j.put('Door_8_Round',s*1.85,-.05,1.25,s>0?-.62:PI+.62,{s:[1.75,1.75,1.75],rz:s*.05})
  j.put('Wall_UnevenBrick_Straight',s*3.1,-.4,.25,s*.12,{s:[1.2,1.12,1.2],skip:'WoodTrim'});j.put('Wall_UnevenBrick_Straight',s*5.2,-.6,-.35,s*.35,{s:[1.15,.78,1.2],skip:'WoodTrim'})
  for(let i=0;i<7;i++)j.put('Prop_Brick'+(1+i%4),s*(2.3+i*.62),3.05-(i>3?1:0)-.05*i,.1-i*.09,range(0,3),{s:range(2.2,3.1),rz:range(-.2,.2)})
  j.put('Corner_ExteriorWide_Wood',s*6.6,-.4,-1.2,0,{s:[2.2,1.7,2.2],rz:s*.2});j.put('Corner_ExteriorWide_Wood',s*6.1,4.4,-1.4,0,{s:[1.9,1.2,1.9],rz:s*.95})
  j.put('Prop_Vine5',s*3,3,.55,0,{s:1.3});j.put('Prop_Vine6',s*4.8,2.1,.1,s*.35,{s:1.1})
  j.lathe('Gold',s*3.2,1.95,2.7,[[0,0],[.02,.1],[.1,.2],[.13,.1]],{sides:6});j.lathe('Flame',s*3.2,2.06,2.7,[[0,.12],[.4,.2],[.41,0]],{sides:6});j.lathe('Gold',s*3.2,2.46,2.7,[[0,.25],[.2,.05],[.21,0]],{sides:6});j.put('Corner_Exterior_Wood',s*3.55,-.3,2.7,0,{s:[.8,1.05,.8]});j.put('Corner_Exterior_Wood',s*3.7,2.72,2.7,0,{s:[.6,.28,.6],rz:s*PI/2})
 }
 for(let i=0;i<4;i++)j.put('Stairs_Exterior_Straight_Center',0,-1.02-i*.02,1.75,PI,{s:[1.7,1,.75]})
 j.put('Roof_Front_Brick6',-6.8,.6,-5.6,.5,{rx:-.5,rz:.35});stack(j,h,x,z,0,[['Barrel',4.9,1.9,0,{s:1.15}],['Crate_Wooden',5.9,1.7,.4],['Barrel',-5.2,1.8,1,{rx:PI/2,y:.35,s:1.1}],['FarmCrate_Carrot',-4.4,2.3,.4,{s:1.4}],['Bag',4.2,2.4,.4,{s:1.2}]])
}
// The mill and the dovecote are round, so they are turned rather than pieced together.
function mill(j,h,x,z){
 const y=h(x,z);j.eave=null;j.frame(x,y,z,0)
 j.lathe('UnevenBrick',0,-1,0,[[0,4.2,.7],[1.6,3.95,.9],[4.6,3.5]],{sides:22,tile:2.7});j.lathe('RockTrim',0,3.55,0,[[0,3.55],[.05,3.8],[.35,3.78],[.4,3.4]],{sides:22})
 j.lathe('Plaster',0,3.9,0,[[0,3.4,.85],[5.4,2.75],[6.4,2.68,.7]],{sides:22,tile:3})
 for(let i=0;i<11;i++){const a=i*TAU/11;j.put('Corner_Exterior_Wood',sin(a)*3.36,3.85,cos(a)*3.36,a,{s:[1.4,2.15,1.2],rx:-.108})}
 j.lathe('WoodTrim',0,10.1,0,[[0,2.7],[.05,4.1,.8],[.3,4.15],[.34,3.9]],{sides:22,tile:1.4})
 j.lathe('RoundTilesGold',0,10.38,0,[[0,4.05],[1.2,3.1],[3.2,1.7],[5.2,.42]],{sides:22,tile:2});j.lathe('Gold',0,15.4,0,[[0,.55],[.2,.6],[.35,.3],[1,.24],[1.3,.4],[1.6,.1],[2.4,0]],{sides:10})
 j.put('DoorFrame_Round_Brick',0,-.1,3.72,0,{s:1.35});j.put('Door_1_Round',-.69,0,3.7,0,{s:1.35})
 for(let i=1;i<8;i++){const a=i*TAU/8,q=i%2;j.put('Window_Thin_Round1',sin(a)*(q?3.5:2.98),q?1.1:5.6,cos(a)*(q?3.5:2.98),a,{s:1.25})}
 stack(j,h,x,z,0,[['Bag',2.4,3.9,.3,{s:1.4}],['Bag',3.2,3.4,1.3,{s:1.3}],['Bag',2.9,3.8,.8,{s:1.2,y:.75}],['Barrel',-2.7,3.6,0,{s:1.2}]])
}
function dovecote(j,h,x,z){
 const y=h(x,z);j.frame(x,y,z,0);j.lathe('UnevenBrick',0,-.5,0,[[0,1.75,.7],[1.6,1.6]],{sides:14,tile:2.4});j.lathe('Plaster',0,1.1,0,[[0,1.5,.85],[3.7,1.25,.8]],{sides:14})
 j.lathe('WoodTrim',0,4.75,0,[[0,1.25],[.02,1.75,.8],[.2,1.75],[.22,1.3]],{sides:14,tile:1.2});j.lathe('Plaster',0,4.95,0,[[0,1.32],[1.7,1.32,.7]],{sides:14});j.lathe('RoundTilesBlue',0,6.5,0,[[0,2.1],[1,1.35],[3.1,.16]],{sides:14,tile:1.6});j.lathe('Gold',0,9.5,0,[[0,.24],[.2,.28],[.4,.08],[1.2,0]],{sides:8})
 for(let i=0;i<10;i++){const a=i*TAU/10;j.lathe('Plaster',sin(a)*1.25,5.45,cos(a)*1.25,[[0,.2,.1],[.36,.2,.06],[.46,0,.05]],{sides:8,tint:'#181018'});j.put('Roof_Support2',sin(a)*1.3,5.38,cos(a)*1.3,a,{s:[1,.4,.7]})}
 j.put('DoorFrame_Round_WoodDark',0,0,1.5,0,{s:.9});j.put('Door_1_Round',-.46,0,1.5,0,{s:.9})
}

// The post house. Riders in every land steer by the light in its tower.
function post(j,h,x,z,lamps){
 const s=1.12
 house(j,h,x-3.2,z-1.4,0,{W:12,D:8,s,floors:2,stone:1,ridge:'x',roof:'Blue',wall:'#fff0cf',shutter:'#4d86bd',door:3,chimney:[-1,-1],vines:0})
 const y=h(x,z)
 j.frame(x-3.2,y,z-1.4,0,s);j.swap={RoundTiles:'RoundTilesBlue'}
 for(const u of [-3.6,0,3.6])j.put('Roof_Dormer_RoundTile',u,8.35,1.95,-PI/2,{tint:'#ffffff'})
 // A porch on timber posts, with lanterns between them.
 for(let i=0;i<6;i++)j.put(i?i===5?'Roof_Wooden_2x1_R':'Roof_Wooden_2x1_Center':'Roof_Wooden_2x1_L',-5+i*2,2.62,4.06,0,{s:[1,1,1.3]})
 for(let i=0;i<7;i++)j.put('Corner_ExteriorWide_Wood',-6+i*2,-.2,5.75,0,{s:[.9,.95,.9]})
 for(const u of [-4,0,4]){j.put('Lantern_Wall',u,1.35,4.15,0,{s:.9});glow(j,u,1.65,5.05,.11);lamps.push([x-3.2+u*s,y+2,z+4.4,.9])}
 j.put('Banner_2',-5.9,4.7,4.12,-PI/2,{s:1.5});j.put('Banner_2',5.6,4.7,4.12,-PI/2,{s:1.5});j.swap={}
 stack(j,h,x-3.2,z-1.4,0,[['Stairs_Exterior_Straight',1.1,7.35,0,{s:[1.3,.5,.9],y:-.1}],['Prop_Crate',-5.4,5.5,.2],['Prop_Crate',-4.2,5.6,-.1],['Prop_Crate',-4.9,5.5,.5,{y:1.05,s:.85}],['Bag',-3,5.6,.4,{s:1.2}],['Bag',-2.3,5.9,1.4,{s:1.05}],['Barrel',4.7,5.5,0,{s:1.15}],['Barrel',5.6,5.6,1,{s:1.15}],['Bench',3,5.2,0]])
 // The tower: four storeys of stone and timber, a gallery, then the beacon under a tall blue cap.
 const S=1.72,X=x+8,Z=z-2;j.frame(X,h(X,Z)-.1,Z,0,S)
 for(let k=0;k<4;k++){const r=k*PI/2,put=(n,u,f,o={},off=2)=>j.put(n,cos(r)*u+sin(r)*off,f*3,-sin(r)*u+cos(r)*off,r,o)
  for(const i of [0,1]){const u=i*2-1
   put('Wall_UnevenBrick_Straight',u,-1,{shade:.8,skip:'WoodTrim'});put('Wall_UnevenBrick_Straight',u,0);put(i===k%2?'Wall_UnevenBrick_Window_Thin_Round':'Wall_UnevenBrick_Straight',u,1);if(i===k%2)put('Window_Thin_Round1',u,1)
   put('Wall_Plaster_Window_Wide_Flat2',u,2,{tint:'#fff0cf'});put('Window_Wide_Flat1',u,2);if(!k)put('WindowShutters_Wide_Flat_Open',u,2,{tint:'#4d86bd'})
   put('Wall_Arch',u,3.12,{},1.96);put('Balcony_Cross_Straight',u,3.08,{},1.62)
   put('Roof_Support2',u,2.96,{s:1.5});put('Prop_ExteriorBorder_Straight1',u,2.98,{s:[1.06,1.6,1]},1.75)
  }
  for(let f=0;f<2;f++)j.put('Corner_ExteriorWide_Brick',[2,-2,-2,2][k],f*3,[-2,-2,2,2][k],[0,PI/2,PI,-PI/2][k])
  for(const f of [2,3])j.put('Corner_ExteriorWide_Wood',[2,-2,-2,2][k],f*3+(f-2)*.36,[-2,-2,2,2][k],0,{s:[1.1,1,1.1]})
  put('Prop_Vine5',.6,.95,{s:1.1});put('Sun',0,2.98,{s:1.02},2.62)
 }
 j.swap={RoundTiles:'RoundTilesBlue'};j.put('Roof_Tower_RoundTiles',0,12.36,0,0,{s:[.98,1.35,.98]});j.swap={}
 j.lathe('Trim_Metal',0,9.3,0,[[0,.9,.7],[.3,.95],[.5,.4],[.9,.4],[1.1,.8]],{sides:10})
 j.lathe('Flame',0,10.35,0,[[0,.3],[.35,.75],[1,.78],[1.6,.4],[1.9,0]],{sides:10})
 for(let i=0;i<3;i++)lamps.push([X,h(X,Z)+19,Z+(i-1)*1.4,2.6])
}

// The gate the wolves broke. One tower stands. The other is a stump, with the arch torn off between them.
function gate(j,h,x,z){
 const s=1.12
 const tower=(X,floors,ruin)=>{
  const y=h(X,z)-.15;j.frame(X,y,z,0,s)
  for(let k=0;k<4;k++){const r=k*PI/2,put=(n,u,f,o={},off=2)=>j.put(n,cos(r)*u+sin(r)*off,f*3,-sin(r)*u+cos(r)*off,r,o)
   for(const i of [0,1]){const u=i*2-1;put('Wall_UnevenBrick_Straight',u,-1,{shade:.8,skip:'WoodTrim'})
    for(let f=0;f<floors;f++){
     // The stump keeps its outer walls. The side towards the road is torn down in steps.
     if(ruin&&f===1&&(k===3||k===0&&i===0||k===2&&i===1))continue
     const slit=f===1&&i===(k&1);put(slit?'Wall_UnevenBrick_Window_Thin_Round':'Wall_UnevenBrick_Straight',u,f,ruin&&f?{skip:'WoodTrim'}:{});if(slit&&!ruin)put('Window_Thin_Round1',u,f)
     if(ruin)j.put('Wall_UnevenBrick_Straight',cos(r)*u+sin(r)*1.72,f*3,-sin(r)*u+cos(r)*1.72,r+PI,{skip:'WoodTrim',shade:.75})
    }
    if(!ruin){put('Roof_Support2',u,floors-.03,{s:1.4});put('Prop_ExteriorBorder_Straight1',u,floors,{s:[1.06,1.8,1.05]},1.7)}
   }
   for(let f=0;f<floors;f++)if(!ruin||!f||k===0||k===3)j.put('Corner_ExteriorWide_Brick',[2,-2,-2,2][k],f*3,[-2,-2,2,2][k],[0,PI/2,PI,-PI/2][k],{s:[1.12,1,1.12]})
  }
  if(!ruin){
   // An open watch platform under the roof.
   for(let k=0;k<4;k++){j.put('Corner_ExteriorWide_Wood',[1.8,-1.8,-1.8,1.8][k],floors*3,[-1.8,-1.8,1.8,1.8][k],0,{s:[1.1,.7,1.1]});const r=k*PI/2;for(const u of [-1,1])j.put('Balcony_Cross_Straight',cos(r)*u*.95+sin(r)*.85,floors*3+.3,-sin(r)*u*.95+cos(r)*.85,r,{s:[.95,1,1]})}
   j.swap={RoundTiles:'RoundTilesGold'};j.put('Roof_Tower_RoundTiles',0,floors*3+2.35,0,0,{s:[.96,1.05,.96]});j.swap={}
   j.put('Banner_2',0,4.1,2.15,-PI/2,{s:2.1});j.put('Sun',0,7.3,2.3,0,{s:1.15});j.put('Torch_Metal',1.3,1.9,2.12,0,{s:1.6});glow(j,1.3,2.5,2.62,.16);j.put('Prop_Vine6',-.4,5.2,2.15,0,{s:1.1});j.put('Prop_Vine5',2.16,3.8,.3,PI/2,{s:1.2})
  }else{j.put('Prop_Vine5',.8,3.1,2.15,0,{s:1.2});j.put('Prop_Vine1',2.15,3,-.3,PI/2,{s:1.2})}
 }
 tower(x-6.7,3,false);tower(x+6.7,2,true)
 // Loose blocks: big dressed stones from the arch.
 const y=h(x,z),block=(X,Y,Z,r,S,rx=0,rz=0,i=0)=>{j.frame(X,Y,Z,r);j.put('Prop_Brick'+(1+i%4),0,0,0,0,{s:S,rx,rz,shade:1.02})}
 const R=4.75,H=3.3
 for(let i=0;i<15;i++){const a=-PI/2+(i+.5)*PI/15;
  for(const d of [-.62,.62]){j.frame(x,y,z,0);j.put('Prop_Brick'+(1+(i*3+(d>0?1:0))%4),sin(a)*R,H+cos(a)*R*.86,d,0,{s:[3.1,4.6,5],rz:-a,shade:.94+.1*((i*7)%3)/2})}
  {j.frame(x,y,z,0);j.put('Prop_Brick'+(1+(i+2)%4),sin(a)*(R+.95),H+cos(a)*(R+.95)*.88,0,0,{s:[3.6,2.2,9],rz:-a,shade:1.05})}}
 for(const [a,b,S,r,i,rx,rz] of [[3.1,-2.3,3.4,.5,0,.2,.1],[4.5,-3.3,3,1.4,1,.4,0],[5.6,-2.9,4,2.4,2,.1,.3],[2.4,-3.7,2.2,.2,3,.6,.2],[4.1,-2.4,2.6,2,1,.2,.5],[3.7,2.3,2.7,.8,2,.3,.1],[4.8,3,3.6,1.9,0,.15,.2],[5.9,2.9,2.8,.3,3,.4,.4],[3.4,3.4,1.8,2.7,1,.2,.8],[2.9,-1.4,1.7,1.1,2,0,.3]]){const X=x+a,Z=z+b;block(X,h(X,Z)+.07*S,Z,r,S,rx,rz,i)}
 wingedSun(j,h,x,z)
 // Curtain walls run out from both towers and sink into the grass.
 const wall=(u0,v0,u1,v1,h0,h1)=>{const L=hypot(u1-u0,v1-v0),n=Math.round(L/2.2),a=Math.atan2(-(v1-v0),u1-u0)
  for(let i=0;i<n;i++){const t=(i+.5)/n,X=-270+u0+(u1-u0)*t,Z=90+v0+(v1-v0)*t,k=(h0+(h1-h0)*t+range(-.12,.12))/3,y=h(X,Z)-.35,w=L/n/2;j.frame(X,y,Z,a)
   for(const d of [0,PI])j.put('Wall_UnevenBrick_Straight',0,0,d?-.42:.42,d,{s:[w,k,1],skip:'WoodTrim'})
   if(k>.42)j.put('Prop_ExteriorBorder_Straight1',0,3*k-.02,-.64,0,{s:[w,1.7,1.85]})
   else for(let q=0;q<3;q++)j.put('Prop_Brick'+(1+q%4),-.7+q*.7,3*k+.05,range(-.2,.2),range(0,3),{s:2.6})
   if(rnd()<.4)j.put('Prop_Vine2',range(-.5,.5),3*k,.52,0,{s:.9})}
  const X=-270+u1,Z=90+v1;for(let q=0;q<5;q++)block(X+range(-.7,1),h(X,Z)+.12,Z+range(-.9,.9),range(0,3),range(1.8,3),range(-.3,.3),range(-.3,.3),q)}
 wall(-6.2,34.8,-16.5,33.3,3,1.7);wall(11.8,35,19.6,34,2.5,.8)
 // The courier's wagon, thrown against the pier.
 const wx=x-2.35,wz=z+2.6;j.frame(wx,h(wx,wz)+.32,wz,.62+PI/2,1.25);j.put('Prop_Wagon',0,0,.6,0,{rz:.46,rx:-.06})
 stack(j,h,wx,wz,.3,[['Bag',.4,1.6,0,{s:1.2}],['Bag',1.2,2,1,{s:1,rx:1.2,y:.25}],['Crate_Wooden',-1.5,1.7,.5,{s:.8,rz:.3,y:.1}],['Scroll_1',.9,2.8,.4,{s:2.2}],['Scroll_1',-.4,2.6,2,{s:2.2}],['Pouch_Large',1.8,2.7,.6,{s:2.6}]])
}

// The Dawn Wing, the sun that Sunvale is named for. The shard broke one wing and its feathers still lie in the road.
function wingedSun(j,h,x,z){
 const Y=h(x,z)+11.1;j.eave=null;j.frame(x,h(x,z),z,0)
 j.lathe('RockTrim',0,7.6,0,[[-.5,1.9],[0,2.1],[.35,2.05],[.5,1.5],[1.1,.8,.8],[1.2,0]],{sides:8,tile:1.6})
 j.frame(x,Y,z,0);for(const r of [0,PI])j.put('Sun',0,0,r?-.12:.12,r,{s:2.05})
 for(const d of [-1,1])j.lathe('Flame',0,-.62,d*.5,[[0,0],[.3,.5],[.62,.62],[.94,.5],[1.24,0]],{sides:10})
 for(const s of [1,-1])for(let layer=0;layer<3;layer++){
  const n=[11,9,7][layer]
  for(let i=0;i<n;i++){const t=i/(n-1);if(s<0&&t>.36)continue
   const bx=1.5+t*3.7,by=-.5+t*2.9+sin(t*PI)*.7,a=2.05-1.5*t**.8,l=(2.2+4*t)*[1,.68,.4][layer]*(s<0?.8:1)
   for(const f of [-1,1])j.put('Plume',s*bx,by,f*(.1+layer*.17),0,{s:[.62+.2*t,l,.8],rz:-s*a,shade:[.82,1,1.15][layer]})}
  if(!layer)for(let i=0;i<8;i++){const t=i/7;if(s<0&&t>.4)continue;j.put('Plume',s*(1.2+t*4),-.7+t*3+sin(t*PI)*.75,0,0,{s:[.75,1.25,6.5],rz:-s*(1.05-.35*t),shade:1.1})}
 }
 for(const [a,b,l,r,lean,turn] of [[-4.9,4.6,3.6,.3,-.35,.3],[-6.3,5.5,2.7,1,.5,-.2],[4.4,5.4,2.2,.4,.75,.5]]){const X=x+a,Z=z+b;j.frame(X,h(X,Z)-.35,Z,r);j.put('Plume',0,0,0,0,{s:[.95,l,1.3],rz:lean,rx:turn})}
}

// The plinth of the Dial, and slabs that ring the square.
function square(j,h,x,z){
 const Z=z-7.4;j.frame(x,h(x,Z),Z,0)
 j.lathe('Brick',0,-.5,0,[[0,2.75,.7],[.78,2.7],[.8,2.86,1.1],[1.02,2.82,1.12],[1.04,2.1,1.05],[1.4,2.06,.95],[1.42,2.2,1.12],[1.62,2.16,1.14],[1.64,1.3,1],[2.5,1.02,.95],[2.52,1.3,1.1],[2.76,1.26,1.12],[2.78,0,1]],{sides:24,tile:2.6})
 for(let i=0;i<8;i++){const a=i*TAU/8+PI/8;j.put('Prop_Brick'+(1+i%4),sin(a)*2.45,.72,cos(a)*2.45,a,{s:[2.4,2.6,2.2],shade:1.1})}
}

// Eight curved plates of gilded bronze, each with a shard socket. Lit plates shine.
export function sunDial(){
 const plate=new T.Shape(),r0=2.5,r1=3.5,w=.35
 plate.absarc(0,0,r1,PI/2-w,PI/2+w,false);plate.absarc(0,0,r0,PI/2+w,PI/2-w,true)
 const socket=new T.Path();socket.absellipse(0,3.02,.2,.3,0,TAU,true);plate.holes.push(socket)
 const body=new T.ExtrudeGeometry(plate,{depth:.3,bevelEnabled:true,bevelSize:.09,bevelThickness:.1,bevelSegments:2,curveSegments:8});body.translate(0,0,-.15)
 const rim=new T.Shape();rim.absarc(0,0,r1-.13,PI/2-w*.9,PI/2+w*.9,false);rim.absarc(0,0,r1-.24,PI/2+w*.9,PI/2-w*.9,true)
 const ridge=new T.ExtrudeGeometry(rim,{depth:.56,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:8});ridge.translate(0,0,-.28)
 const ray=long=>{const s=new T.Shape();s.moveTo(-.42,0);s.quadraticCurveTo(-.2,.5,0,long);s.quadraticCurveTo(.2,.5,.42,0);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.1,bevelThickness:.2,bevelSegments:1,curveSegments:3});g.translate(0,r1+.08,-.03);return g}
 const rays=[ray(1.9),ray(1.15)],gem=new T.OctahedronGeometry(.3);gem.scale(.62,1,.62);gem.translate(0,3.02,0)
 // Plate, ridge and ray are one piece, so a plate costs two draws.
 const whole=rays.map(ray=>{const g=new T.BufferGeometry(),all=[body,ridge,ray];for(const n of ['position','normal'])g.setAttribute(n,new T.Float32BufferAttribute(all.flatMap(q=>[...q.attributes[n].array]),3));return g})
 const group=new T.Group(),plates=[],make=()=>new T.MeshStandardMaterial({color:0xffb83a,metalness:.72,roughness:.34})
 for(let i=0;i<8;i++){
  const g=new T.Group(),bronze=make(),crystal=new T.MeshStandardMaterial({color:0x24435c,roughness:.12,metalness:0,emissive:0x000000})
  const m=new T.Mesh(whole[i%2],bronze);m.layers.enable(CASTER);g.add(m)
  g.add(new T.Mesh(gem,crystal));g.rotation.z=-(i+.5)*TAU/8;g.position.set(sin((i+.5)*TAU/8)*.12,cos((i+.5)*TAU/8)*.12,.05*sin(i*7));g.rotation.x=.05*sin(i*5)
  group.add(g);plates.push({bronze,crystal})
 }
 const core=new T.Mesh(new T.TorusGeometry(2.1,.09,8,48),make());core.layers.enable(CASTER);core.rotation.set(.5,.35,0);group.add(core)
 group.userData.light=n=>plates.forEach(({bronze,crystal},i)=>{const on=i<n;bronze.color.setHex(on?0xffc244:0xb98a4a);bronze.emissive.setHex(on?0x5a3000:0x1c1004);bronze.roughness=on?.28:.55;crystal.emissive.setHex(on?0x4fe4ff:0x05101c);crystal.emissiveIntensity=on?1.6:1})
 group.userData.light(0);return group
}

// Setts laid over the ground. At the edges only whole stones survive in the grass.
// The square is laid in rings around the crossroads, with eight golden rays.
function pave(kit,h,road){
 const p=[],c=[],idx=[],ids=new Map(),q=.75,vert=(i,k)=>{const id=i+k*400;if(!ids.has(id)){const x=-330+i*q,z=40+k*q;ids.set(id,p.length/3);p.push(x,h(x,z)+.035,z);c.push(paving(x,z,road))}return ids.get(id)}
 for(let i=0;i<160;i++)for(let k=0;k<150;k++){const x=-330+(i+.5)*q,z=40+(k+.5)*q;if(paving(x,z,road)<=0&&paving(x+q,z+q,road)<=0&&paving(x-q,z-q,road)<=0)continue;const a=vert(i,k),b=vert(i,k+1),d=vert(i+1,k),e=vert(i+1,k+1);idx.push(a,b,d,b,e,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('paved',new T.Float32BufferAttribute(c,1));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({roughness:.86,metalness:0,envMapIntensity:.6,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 m.onBeforeCompile=s=>{
  lightShader(s,'0.');carveRelief(s,'float h0=tall,d1=dFdx(tall),d2=dFdy(tall);',1.5)
  Object.assign(s.uniforms,{setts:{value:kit.materials.get('UnevenBrick').map},rings:{value:kit.materials.get('Brick').map}})
  s.vertexShader='attribute float paved;varying float vPaved,vShade;varying vec2 vLay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPaved=paved;vLay=position.xz;vShade=.84+.28*fract(sin(dot(vLay,vec2(12.98,78.2)))*437.5);')
  s.fragmentShader='varying float vPaved,vShade;varying vec2 vLay;uniform sampler2D setts,rings;float tall;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 lay=vLay/3.1,from=vLay-vec2(-270.,90.);float r=length(from),turn=atan(from.x,from.y)*.15915494+.5;
   float plaza=1.-smoothstep(10.2,10.35,r);
   vec3 stone=texture2D(setts,lay).rgb;
   float gap=smoothstep(.16,.34,dot(stone,vec3(.3,.5,.2)));
   vec3 tone=mix(vec3(1.62,1.36,1.02),vec3(1.24,1.24,1.22),.5+.5*sin(vLay.x*.31+sin(vLay.y*.23)*2.));
   if(plaza>0.){
    float band=floor(r/2.6),count=max(1.,floor(6.2832*(band+.5)+.5));
    vec3 ring=texture2D(rings,vec2(turn*count,r/2.6)).rgb;
    // The pattern jumps between rows and where the circle closes. A joint hides both, and is far cheaper than exact slopes.
    float fine=fwidth(r)*1.5+.01,row=fract(r/2.6);ring*=.42+.58*smoothstep(.0,1.,min(min(row,1.-row)*2.6,min(turn,1.-turn)*6.2832*r)/fine);
    float ray=abs(fract(turn*8.)-.5)*6.2832*r/8.,edge=smoothstep(.0,.06,.95*(1.-r/11.)+.12-ray)*step(2.6,r);
    float rim=smoothstep(.06,0.,abs(r-9.1)-.42)+smoothstep(.06,0.,abs(r-2.95)-.35);
    vec3 dye=mix(vec3(1.66,1.44,1.14),vec3(2.15,1.42,.55),edge);dye=mix(dye,vec3(.78,1.12,1.75),min(1.,rim));
    stone=mix(stone*tone,ring*dye,plaza);gap=mix(gap,smoothstep(.12,.3,dot(ring,vec3(.3,.5,.2))),plaza);
   }else stone*=tone;
   tall=dot(stone,vec3(.3,.55,.15))*.62;
   // Each stone has its own shade, the joints are deep, and feet have polished the middle of the way.
   stone*=vShade;stone=mix(stone*vec3(.50,.43,.40),stone,smoothstep(0.,.8,gap));
   float trod=smoothstep(.35,1.,vPaved);stone=mix(stone*vec3(.70,.80,.58),stone,.35+.65*trod);
   float worn=.80+.16*sin(vLay.x*.9+vLay.y*.4)*sin(vLay.y*.7-vLay.x*.3);
   diffuseColor.rgb=stone*worn;
   float whole=vPaved>.9?1.:smoothstep(.2,.42,dot(textureLod(setts,lay,4.).rgb,vec3(.3,.5,.2)));
   diffuseColor.a=smoothstep(0.,.42,vPaved*1.12-(1.-whole)*.5-.1);
   if(diffuseColor.a<.01)discard;`)
 }
 m.customProgramCacheKey=()=>'setts6'
 const mesh=new T.Mesh(g,m);mesh.name='Paving';mesh.renderOrder=-1;return mesh
}

// Two materials and one ornament the kit does not have: gilding, lamp flame and the eight-rayed sun of Sunvale.
export function forge(kit){
 // Windows are dim by day and burn gold after dark.
 // The towns share one kit, so the glass is leaded once.
 const glass=kit.materials.get('WindowGlass'),was=glass.onBeforeCompile,old=glass.customProgramCacheKey
 if(!glass.userData.leaded){glass.userData.leaded=true
 glass.onBeforeCompile=(s,r)=>{was.call(glass,s,r);
  s.vertexShader='varying vec3 vPane,vOut;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPane=position;vOut=normal;')
  // Leaded panes: sky in the glass, a warm room behind it, and lead lines between.
  s.fragmentShader='varying vec3 vPane,vOut;float lead;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 across=normalize(vOut.xz+1e-4);vec2 q=vec2(dot(vPane.xz,vec2(-across.y,across.x)),vPane.y)*vec2(2.7,2.1),cell=floor(vec2(q.x+q.y,q.x-q.y)),f=abs(fract(vec2(q.x+q.y,q.x-q.y))-.5);
   float w=fwidth(q.x)+fwidth(q.y);lead=smoothstep(.5-.05-w,.5-.02,max(f.x,f.y))*(1.-smoothstep(.25,.6,w));
   float tilt=fract(sin(dot(cell,vec2(12.7,78.2)))*437.5),band=smoothstep(.3,.7,fract(q.x*.21+q.y*.16));
   if(abs(vOut.y)>.7)lead=0.;else diffuseColor.rgb=mix(mix(vec3(.035,.075,.13),vec3(.20,.38,.52),band*.65+.35*tilt),vec3(.03,.025,.03),lead*.85);`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=(.10+.16*fract(sin(dot(floor(vPane.xz*.3),vec2(3.1,7.7)))*91.7)+2.8*nightGlow)*(1.-lead*.85);')}
 glass.roughness=.22;glass.envMapIntensity=1.2;glass.customProgramCacheKey=()=>old.call(glass)+'|leaded'}
 const gold=new T.MeshStandardMaterial({color:0xffb62e,name:'Gold',emissive:0x3a1c00}),flame=new T.MeshStandardMaterial({color:0xffb347,name:'Flame',emissive:0xff8a1c,emissiveIntensity:1.5})
 for(const m of [gold,flame]){m.onBeforeCompile=s=>lightShader(s,m===flame?'1.':'0.');m.customProgramCacheKey=()=>'forged'+m.name;dressMaterial(m);kit.materials.set(m.name,m)}
 gold.metalness=.62;gold.roughness=.36;gold.envMapIntensity=1.1
 const pieces=[],disc=new T.Shape();disc.absarc(0,0,.62,0,TAU);pieces.push(new T.ExtrudeGeometry(disc,{depth:.06,bevelEnabled:true,bevelSize:.1,bevelThickness:.14,bevelSegments:2,curveSegments:8}))
 for(let i=0;i<16;i++){const long=i%2?1.12:1.62,s=new T.Shape(),w=i%2?.1:.17;s.moveTo(-w,.76);s.lineTo(0,long);s.lineTo(w,.76);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.05,bevelThickness:.1,bevelSegments:1});g.rotateZ(i*TAU/16);pieces.push(g)}
 const ring=new T.TorusGeometry(.42,.05,4,16);ring.translate(0,0,.2);pieces.push(ring.toNonIndexed())
 const vane=new T.Shape();vane.moveTo(-.12,0);vane.bezierCurveTo(-.5,.25,-.42,.75,.06,1);vane.bezierCurveTo(.42,.8,.42,.3,.12,0);vane.closePath()
 const plume=new T.ExtrudeGeometry(vane,{depth:.03,bevelEnabled:true,bevelSize:.05,bevelThickness:.07,bevelSegments:1,curveSegments:5});plume.translate(0,0,-.015)
 for(const [name,list] of [['Sun',pieces],['Plume',[plume]]])kit.parts.set(name,list.map(g=>{const q=g.index?g.toNonIndexed():g,n=q.attributes.position.count;return {p:q.attributes.position.array,n:q.attributes.normal.array,u:new Float32Array(n*2),c:null,i:Uint16Array.from({length:n},(_,i)=>i),m:'Gold'}}))
}

// The great trees are a small tree made large, and so were their leaves. Repaint the leaf picture with sprays of
// small ones inside the old outline, shaded leaves under sunlit ones, so a finer crown costs no more to draw.
function greatTree(kit){
 const from=kit.materials.get('Leaves_TwistedTree'),pic=from.map.image,n=1024,make=k=>{const c=document.createElement('canvas');c.width=c.height=k;return c}
 const small=make(64),s=small.getContext('2d',{willReadFrequently:true});s.filter='blur(1.5px)';s.drawImage(pic,0,0,64,64)
 const body=s.getImageData(0,0,64,64).data,big=make(n),g=big.getContext('2d');let seed=7
 const luck=()=>(seed=seed*16807%2147483647)/2147483647
 // A clear pixel still lends its colour to its neighbours, so the ground is leaf coloured and all but clear.
 g.fillStyle='rgba(150,122,84,.01)';g.fillRect(0,0,n,n)
 for(let i=0;i<1500;i++){
  const x=luck(),y=luck(),lit=i>620,r=n*(.013+.007*luck()),a=luck()*TAU,k=luck();if(body[((y*64|0)*64+(x*64|0))*4+3]<(lit?120:70))continue
  const tone=lit?[222+33*k,206+49*k,158+70*k]:[150+34*k,126+30*k,92+24*k]
  g.save();g.translate(x*n,y*n);g.rotate(a);g.fillStyle='rgb('+tone.map(v=>v|0)+')';g.beginPath();g.moveTo(-r*1.5,0);g.quadraticCurveTo(0,-r*1.25,r*1.5,0);g.quadraticCurveTo(0,r*1.25,-r*1.5,0);g.fill();g.restore()
 }
 const map=new T.CanvasTexture(big);map.colorSpace=T.SRGBColorSpace;map.flipY=from.map.flipY;map.wrapS=from.map.wrapS;map.wrapT=from.map.wrapT;map.anisotropy=from.map.anisotropy
 const m=from.clone();m.userData={};m.name='Leaves_Great';m.map=map;m.onBeforeCompile=t=>lightShader(t,'0.');m.customProgramCacheKey=()=>'great';dressMaterial(m,{leaf:.045});m.alphaTest=.36;kit.materials.set(m.name,m)
 for(const v of ['','_far'])for(const t of ['_1','_3'])kit.parts.set('Great'+t+v,kit.parts.get('TwistedTree'+t+v).map(o=>o.m==='Leaves_TwistedTree'?{...o,m:m.name}:o))
}

// planted: the trees, bushes and stones that world.js sowed, as [kind, x, z, size].
export async function raiseSunvale(scene,{height,road,planted}){
 const [a,b]=await Promise.all([request(TOWN),request(WILD)])
 if(!a||!b)return null
 const kit=openKit(a),wild=openKit(b),group=new T.Group();group.name='Sunvale'
 for(const m of kit.materials.values())dressMaterial(m,{leaf:m.name==='Banner'?.03:0})
 for(const m of ['Trim_Metal','MetalOrnaments'])if(kit.materials.has(m)){kit.materials.get(m).metalness=.35;kit.materials.get(m).roughness=.5}
 for(const m of wild.materials.values())dressMaterial(m,{leaf:/^Leaves_|^Leaf/.test(m.name)?.045:/^Leaves|^Flower/.test(m.name)?.1:0})
 forge(kit);greatTree(wild)
 const j=new Joiner(kit,height);town(j,height,[]);const street=j.raise(group);group.add(pave(kit,height,road))
 const spots=[],greens=['#5fa52e','#76b23a','#4a9038','#93b640','#66a236'],golds=['#f5ae1c','#f08e1a','#f7be34','#ee7a22']
 // Stones banked over the cellar, with the oak standing on them.
 {const x=-316,z=45,y=height(x,z+2);spots.push({kind:'Great_1',x:GIANT[0],z:GIANT[1],y:height(...GIANT)-1.2,turn:.9,size:3.5,vast:true,tone:new T.Color('#ffb81c')},{kind:'Great_1',x:GIANT[0],z:GIANT[1],y:height(...GIANT)+1.5,turn:3.3,size:3.2,vast:true,tone:new T.Color('#ffa41a')},{kind:'TwistedTree_1',x:x+.6,z:z-3.4,y:y+2.4,turn:.6,size:1.12,tone:new T.Color('#ffb81e')})
  for(const [a,b,u,s,t] of [[-3.2,-2.6,-.4,1.5,0],[3.3,-2.8,-.4,1.6,2],[0,-3.2,.4,1.9,1],[-1.5,-5.6,-.4,1.8,3],[2.4,-6,-.5,1.7,4],[5.6,-2,-.8,1,5],[-5.7,-2.2,-.8,1,1.4]])spots.push({kind:'Rock_Medium_'+(1+(t*3|0)%3),x:x+a,z:z+b,y:y+u,turn:t,size:[s*1.05,s*1.15,s],rx:0,rz:0})}
 for(const [n,[kind,x,z,s]] of planted.entries()){
  if(kind==='bloom'&&n%12||kind!=='bloom'&&hypot(x-GIANT[0],z-GIANT[1])<13)continue
  const q={x,z,turn:range(0,TAU),y:height(x,z)-.12,tone:new T.Color(pick(greens))}
  if(kind==='great')Object.assign(q,{kind:pick(['Great_1','Great_3']),size:s*.74,tone:new T.Color(pick(golds))})
  else if(kind==='tree')rnd()<.16?Object.assign(q,{kind:'TwistedTree_3',size:s*.42,tone:new T.Color(pick(golds))}):Object.assign(q,{kind:pick(['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_5']),size:s*range(1.05,1.3)})
  else if(kind==='fir')Object.assign(q,{kind:pick(['Pine_2','Pine_4','Pine_5']),size:s*1.2,tone:new T.Color(pick(['#5c9a4a','#4f8f55','#6ba648']))})
  else if(kind==='bloom')Object.assign(q,{kind:'Flower_4_Group',size:s*.46,reach:58,y:height(x,z)-.03,tone:null})
  else if(kind==='bush')Object.assign(q,{kind:rnd()<.45?'Bush_Common_Flowers':'Bush_Common',size:s})
  else{const k=s*range(.55,.8);Object.assign(q,{kind:'Rock_Medium_'+(1+floor(rnd()*3)),size:[k*range(.9,1.2),k*range(.8,1.25),k],y:height(x,z)-.18*s,rx:range(-.12,.12),rz:range(-.12,.12)})}
  spots.push(q)
 }
 const grove=new Grove(wild,group,spots);await monument(group,(x,z)=>height(x,z)+.62,'sunvale',-270,82.6,0,.97);scene.add(group)
 return {group,grove,tick(time,camera,level){breeze.value=time;grove.sort(camera,level);thin(street,camera,level)}}
}

// What a hero shows is apart from what the gear does, earned, and kept by every save.
import assert from 'node:assert/strict'
import {initGear,look,stats,roll,slots,gearPanel} from '../gear.js'
import {armsFor,outfit} from '../figures.js'
import {setHidden,isHidden,weaponSets,showCape} from '../wardrobe.js'
import {mend} from '../saves.js'
const hero=(o={})=>initGear({id:1,name:'H',race:0,cls:2,level:17,spec:0,x:0,z:0,angle:0,hp:50,xp:0,gold:0,kills:0,played:0,found:[],zones:[0],progress:Array(8).fill(0),picked:[],bosses:[],wins:{},legend:0,completed:[],...o})
const root={children:[],firstElementChild:{querySelector:()=>null}};globalThis.document={createElement:()=>root}
const open=(p,tab)=>gearPanel({replaceChildren(){}},p,tab,()=>{}),press=gearAction=>root.onclick({target:{closest:()=>({dataset:{gearAction}})}})
const put=(p,o)=>{const i=roll(p,o);return p.gear[i.slot]=i},arms=p=>armsFor({cls:p.cls,gear:look(p)})
{// Four pieces of a named set lend the weapon its look, as tiers do. The weapon itself stays as it was.
 const p=hero();put(p,{slot:'weapon',rarity:1})
 for(const s of ['head','shoulders','chest'])put(p,{suit:'drownedking',slot:s})
 assert.equal(arms(p),'arms-recruit-hunter');assert.deepEqual(weaponSets(p),[])
 put(p,{suit:'drownedking',slot:'back'});const power=JSON.stringify(stats(p))
 assert.equal(arms(p),'arms-drownedking-bow');assert.equal(p.gear.weapon.arm,undefined);assert.deepEqual(weaponSets(p),['drownedking'])
 // The equipped weapon can be shown instead, and a named weapon keeps its own look.
 p.transmog.weapon='own';assert.equal(arms(p),'arms-recruit-hunter');delete p.transmog.weapon
 const was=p.gear.weapon;put(p,{arm:'gravetoll'});assert.equal(arms(p),'arms-gravetoll-bow');p.gear.weapon=was
 // A set's weapon look that is not earned does nothing. An earned one outlasts the armour.
 p.transmog.weapon='set-5';assert.equal(arms(p),'arms-drownedking-bow')
 p.transmog.weapon='set-drownedking';for(const s of ['head','shoulders'])delete p.gear[s];assert.equal(arms(p),'arms-drownedking-bow')
}
{// Hiding a piece changes the picture only.
 const p=hero();for(const s of slots.slice(0,8))put(p,{suit:'drownedking',slot:s});const power=JSON.stringify(stats(p)),kit=JSON.stringify(p.gear)
 assert.equal(outfit({cls:2,gear:look(p)}).length,0)
 setHidden(p,'back',true);setHidden(p,'chest',true);assert.ok(isHidden(p,'back')&&!isHidden(p,'chest'))
 const shown=outfit({cls:2,gear:look(p)});assert.ok(shown.length&&shown.every(q=>!(q.worn>>7&1)),'no suit draws a back');assert.ok(shown.some(q=>q.lining))
 setHidden(p,'head',true);assert.equal(look(p).head,undefined)
 assert.equal(JSON.stringify(stats(p)),power);assert.equal(JSON.stringify(p.gear),kit)
 p.transmog.back='x';showCape(p);assert.ok(!isHidden(p,'back')&&!p.transmog.back)
}
{// The Sets page: put on a whole set's look, pick a style for one slot, hide the cloak, and take it all off.
 const p=hero();for(const s of slots)put(p,{slot:s,rarity:1});const kit=JSON.stringify(p.gear)
 for(const s of ['head','chest','back','legs'])roll(p,{suit:'gravetoll',slot:s})
 open(p,'Sets');press('tier:gravetoll');assert.match(root.innerHTML,/Wear this look · 4 pieces/);press('wearset')
 const g=look(p);for(const s of ['head','chest','back','legs'])assert.equal(g[s].suit,'gravetoll');assert.equal(g.feet.suit,undefined);assert.equal(g.weapon.arm,'gravetoll')
 press('slot:head');press('look:head-1-0');assert.equal(look(p).head.suit,undefined)
 press('hide:back');assert.ok(look(p).back.hidden);press('slot:back');press('look:back-3-0-gravetoll');assert.equal(look(p).back.suit,'gravetoll','choosing a look shows the piece')
 press('unlook');assert.deepEqual(p.transmog,{});assert.equal(JSON.stringify(p.gear),kit)
 press('armoury');press('family:gravetoll');press('wield:gravetoll');assert.equal(arms(p),'arms-gravetoll-bow')
 // The same choices open from the Gear page, for every slot, also an empty one.
 open(p,'Gear');press('worn');for(const s of slots){press('slot:'+s);press('style');assert.match(root.innerHTML,/g-toggles/);press('done')}
 delete p.gear.head;open(p,'Sets');press('wardrobe');press('slot:head');assert.match(root.innerHTML,/nothing on your head/)
}
{// Old saves load unchanged and damaged choices are dropped.
 assert.equal(mend(hero()).unseen,undefined);assert.deepEqual(mend(hero({unseen:'x'})).unseen,{})
 assert.deepEqual(mend(hero({unseen:{back:true,chest:true,head:1}})).unseen,{back:true})
}
console.log('Looks per slot, hidden pieces and set weapons passed')

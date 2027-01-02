import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

// Runs the real Le Chef script with storage and a clock, but no page. init() only
// starts when the page has its #view, so this exercises the planning, prep, grocery
// and storage code directly.
const html=readFileSync(new URL('../../the-chef.html',import.meta.url),'utf8');
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const PREP_PLANS'));
function chef(saved,{now='2026-12-28T12:00:00',failSave=false,raw}={}){
  const records=new Map([['unrelated','preserve']]);
  if(saved!==undefined)records.set('chef:state',JSON.stringify(saved));
  if(raw!==undefined)records.set('chef:state',raw);
  const writes=[],start=new Date(now).getTime();
  const storage={getItem:k=>records.get(k)??null,setItem(k,v){if(failSave)throw Error('storage full');writes.push(k);records.set(k,String(v));},removeItem:k=>records.delete(k),key:i=>[...records.keys()][i],get length(){return records.size;}};
  class FixedDate extends Date{constructor(...a){super(...(a.length?a:[start]));}static now(){return start;}}
  const window={addEventListener(){},matchMedia:()=>({matches:false})};
  const context=vm.createContext({console,setTimeout,clearTimeout,Date:FixedDate,localStorage:storage,window,document:undefined,confirm:()=>true,alert(){}});
  context.globalThis=context;window.localStorage=storage;
  vm.runInContext(readFileSync(new URL('../../shared/record-guard.js',import.meta.url),'utf8'),context);
  vm.runInContext(source,context);
  return {run:c=>vm.runInContext(c,context),json:c=>JSON.parse(vm.runInContext('JSON.stringify('+c+')',context)),records,writes,stored:()=>JSON.parse(records.get('chef:state'))};
}

test('the library keeps every earlier recipe and adds the prep components with unique ids',()=>{
  const c=chef();
  const ids=c.json('RECIPES.map(r=>r.id)');
  assert.equal(new Set(ids).size,ids.length,'recipe ids are unique');
  assert(ids.length>=522+37);
  for(const id of ['b01','d01','s16','ff-002','rb-918ab6eb4458','kitchen-gochujang-pork','sweet-fudge-cake'])assert(ids.includes(id),id+' is still in the library');
  assert(c.run('PREP_PLANS.length')>=23,'at least 23 prep plans');
  for(const plan of c.json('PREP_PLANS'))assert(['chicken','beef','pork','lamb','seafood'].includes(plan.main),plan.id+' has a main protein for the filters');
  for(const plan of c.json('PREP_PLANS'))assert(plan.photo&&existsSync(new URL('../../shared/chef-'+plan.photo+'.webp',import.meta.url)),plan.id+' has a photo');
  for(const id of c.json('[...PREP_ADDONS.breakfast,...PREP_ADDONS.dessert]')){const ph=c.run('PREP_BY_ID['+JSON.stringify(id)+'].photo');assert(ph&&existsSync(new URL('../../shared/chef-'+ph+'.webp',import.meta.url)),id+' has a photo');}
  for(const plan of c.json('PREP_PLANS'))for(const m of plan.meals)for(const id of m.uses)assert(plan.components.includes(id),plan.id+' meal '+m.key+' uses its own components');
});

test('every prep plan schedules each step once, in order, without double-booking the cook or the oven',()=>{
  const c=chef();
  for(const plan of c.json('PREP_PLANS')){
    for(const extra of [[],['prep-ad-eggbake','prep-ad-bites'],['prep-ad-burritos','prep-ad-cheesecake']]){
      const ids=[...plan.components,...extra];
      const s=c.json('scheduleComponents('+JSON.stringify(ids)+'.map(id=>PREP_BY_ID[id]))');
      const steps=ids.flatMap(id=>c.json('PREP_BY_ID["'+id+'"].sched').map((_,i)=>id+':'+i));
      const real=s.events.filter(e=>!e.system);
      assert.deepEqual(real.map(e=>e.key).sort(),steps.sort(),plan.id+' schedules every step once');
      const at=Object.fromEntries(real.map(e=>[e.key,e]));
      for(const e of real){if(e.i>0)assert(e.start>=at[e.comp+':'+(e.i-1)].end,e.key+' waits for the step before it');if(e.wait){const last=real.filter(x=>x.comp===e.wait).at(-1);assert(e.start>=last.end,e.key+' waits for '+e.wait);}}
      const hands=s.events.filter(e=>e.a>0).sort((a,b)=>a.start-b.start);
      for(let i=1;i<hands.length;i++)assert(hands[i].start>=hands[i-1].start+hands[i-1].a,'the cook does one hands-on thing at a time ('+hands[i].key+')');
      const oven=real.filter(e=>e.res==='oven');
      for(const a of oven)for(const b of oven)if(a!==b&&a.start<b.end&&b.start<a.end)assert.equal(a.temp,b.temp,'two pans in the oven share a temperature');
      for(let t=0;t<s.total;t++)assert(oven.filter(e=>e.start<=t&&e.end>t).length<=2,'two racks at most');
      assert(s.total<=200,plan.id+' finishes within 3 hours 20 minutes ('+s.total+')');
    }
  }
});

test('a prep plan fills five lunches and two dinners, and storage freezes what keeps only four days',()=>{
  const c=chef();
  c.run('saveSession({id:"s1",plan:"kbbq",date:"2027-01-03",people:2,hearty:false,lunches:true,dinners:true,breakfast:"prep-ad-burritos",dessert:null})');
  const week=c.stored().week;
  for(const d of ['2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08'])assert.equal(week[d].lunch.k,'prep',d+' lunch');
  assert.equal(week['2027-01-04'].dinner.m,'wraps');assert.equal(week['2027-01-05'].dinner.m,'friedrice');assert.equal(week['2027-01-06'].dinner,undefined);
  const meals=c.json('sessionMeals(state.sessions.s1)');
  const where=d=>c.json('storageFor(state.sessions.s1,sessionMeals(state.sessions.s1).find(m=>m.slot==="lunch"&&m.day==='+d+'))').where;
  assert.equal(where(4),'fridge');assert.equal(where(5),'freezer','Friday lunch goes in the freezer');
  assert.equal(c.json('storageFor(state.sessions.s1,sessionMeals(state.sessions.s1).find(m=>m.slot==="breakfast"))').where,'freezer','freezer burritos stay frozen');
  assert.equal(meals.length,12,"5 lunches, 2 dinners and 5 breakfasts");
  assert.equal(c.run('compPortions(state.sessions.s1,"prep-kb-chicken")'),14);
  assert.equal(c.run('compPortions(state.sessions.s1,"prep-kb-veg")'),10,'vegetables only go into the lunches');
  c.run('undo()');assert.deepEqual(c.stored().week,{});assert.deepEqual(c.stored().sessions,{});
});

test('saving a prep over planned meals replaces them in one step that Undo restores',()=>{
  const c=chef();
  c.run('planRecipe("kitchen-mushroom-chicken","2027-01-04","dinner",2,1)');
  const before=c.stored();
  assert.equal(before.week['2027-01-05'].lunch.k,'left');
  c.run('saveSession({id:"s2",plan:"barbacoa",date:"2027-01-03",people:2,lunches:true,dinners:true})');
  const after=c.stored().week;
  assert.equal(after['2027-01-04'].dinner.k,'prep');assert.equal(after['2027-01-05'].lunch.k,'prep','the leftover went with its dinner');
  c.run('undo()');assert.deepEqual(c.stored().week,before.week);
});

test('a dinner cooked for leftovers fills the next free lunch and removing it clears the leftovers',()=>{
  const c=chef();
  c.run('planRecipe("kitchen-gochujang-pork","2027-01-04","dinner",2,2)');
  let w=c.stored().week;
  assert.deepEqual(w['2027-01-04'].dinner,{...w['2027-01-04'].dinner,k:'cook',r:'kitchen-gochujang-pork',s:6});
  assert.equal(w['2027-01-05'].lunch.of,'2027-01-04|dinner');assert.equal(w['2027-01-06'].lunch.of,'2027-01-04|dinner');
  c.run('const w=cloneWeek();removeFrom(w,"2027-01-04","dinner");commit({week:w},"Removed")');
  assert.deepEqual(c.stored().week,{});
});

test('groceries combine the prep, cooked meals and your own items by aisle, without water',()=>{
  const c=chef(undefined,{now:'2027-01-02T09:00:00'});
  c.run('saveSession({id:"s1",plan:"kbbq",date:"2027-01-03",people:2,lunches:true,dinners:true})');
  c.run('planRecipe("kitchen-gochujang-pork","2027-01-02","dinner",2,0)');
  c.run('setState({shoppingExtras:{"extra-a":{n:"Coffee beans",q:"1 bag",checked:false}}})');
  const items=c.json('shopItems().map(i=>({key:i.key,name:i.name,qty:i.qty,aisle:i.aisle,staple:i.staple}))');
  const find=k=>items.find(i=>i.key===k);
  assert(!items.some(i=>/^water$/i.test(i.name)),'water is never on the list');
  assert.equal(find('boneless skinless chicken thigh').qty,'2.8 kg');
  assert.equal(find('boneless skinless chicken thigh').aisle,'meat');
  assert.equal(find('egg').aisle,'dairy');assert.equal(find('egg').qty,'4');
  assert.equal(find('salt').staple,true);
  assert.equal(find('butter lettuce').aisle,'produce');
  assert(find('pork tenderloin'),'the cooked dinner is included');
  assert(items.some(i=>i.key==='extra:extra-a'));
  const text=c.run('shopText()');assert.match(text,/Meat and seafood\n- Boneless skinless chicken thighs, 2\.8 kg/);assert.doesNotMatch(text,/\n- Salt/,'staples stay off the shared list');
});

test('grocery ticks expire after ten days so next week starts fresh',()=>{
  const c=chef();c.run('toggleCheck("egg")');assert.equal(c.run('isChecked({key:"egg"})'),true);
  const later=chef(c.stored(),{now:'2027-01-09T12:00:00'});assert.equal(later.run('isChecked({key:"egg"})'),false);
});

test('a version 1 record opens without being rewritten and keeps every original field',()=>{
  const old={favourites:{'kitchen-gochujang-pork':true},ratings:{b02:3},plan:{tue:{dinner:'d01'}},portions:{tue:{dinner:4}},legacyWeekStart:'2026-12-28',checked:{eggs:true},groceryChecks:{},recipeYields:{},recipeFeedback:{},
    preparations:{p1:{id:'p1',recipeId:'kitchen-mushroom-chicken',startDate:'2026-12-30',days:2,perDay:2,sourcePortions:4,portionCount:4,amount:4,lunchPortions:0}},deletedRecipes:['b05'],shoppingExtras:{},shoppingNotes:'Usual store'};
  const c=chef(old);
  assert.equal(c.writes.length,0,'opening writes nothing');
  const w=c.json('state.week');
  assert.equal(w['2026-12-29'].dinner.r,'d01');assert.equal(w['2026-12-29'].dinner.s,4);
  assert.equal(w['2026-12-30'].dinner.k,'cook');assert.equal(w['2026-12-31'].dinner.k,'left');
  c.run('setState({ratings:{...state.ratings,b01:5}})');
  const saved=c.stored();
  for(const k of ['favourites','plan','portions','preparations','deletedRecipes','shoppingNotes','checked'])assert.deepEqual(saved[k],old[k],k+' is kept');
  assert.deepEqual(saved.ratings,{b02:3,b01:5});assert.equal(saved.schema,2);assert.equal(c.records.get('unrelated'),'preserve');
});

test('an unreadable record blocks saving and a failed save keeps the stored bytes',()=>{
  const bad=chef(undefined,{raw:'{nope'});
  assert.equal(bad.run('setState({favourites:{b01:true}})'),false);assert.equal(bad.records.get('chef:state'),'{nope');
  const full=chef({favourites:{b01:true}},{failSave:true});
  assert.equal(full.run('setState({favourites:{}})'),false);assert.deepEqual(JSON.parse(full.records.get('chef:state')),{favourites:{b01:true}});
  assert.throws(()=>full.run('validChefRecord({week:{"2026-13-40":{}}})'));
  assert.throws(()=>full.run('validChefRecord({week:{"2026-12-28":{dinner:{k:"other"}}}})'));
  assert.throws(()=>full.run('validChefRecord({household:0})'));
});

test('hidden recipes leave the library and the week, and can come back',()=>{
  const c=chef();c.run('planRecipe("b01","2027-01-04","breakfast",2,0)');
  c.run('setState({deletedRecipes:["b01"],week:{}})');
  assert.equal(c.json('results().some(l=>l.x.id==="b01")'),false);
  c.run('setState({deletedRecipes:[]})');assert.equal(c.json('results().some(l=>l.x.id==="b01")'),true);
});

test('ingredient scaling keeps ranges and unspecified amounts honest',()=>{
  const c=chef();
  assert.equal(c.run('scaleQty("2-3 tbsp",2)'),'4–6 tbsp');
  assert.equal(c.run('scaleQty("750 g",2)'),'1.5 kg');
  assert.equal(c.run('scaleQty("1/2 cup",0.5)'),'1/4 cup');
  assert.equal(c.run('scaleQty("as needed",3)'),'as needed');
  assert.equal(c.run('scaleQty("",3)'),'');
});

test('house recipes without nutrition get an estimate that is labelled as one',()=>{
  const c=chef();
  const r=c.json('BY_ID["kitchen-mushroom-chicken"]');assert.equal(r.estimated,true);assert(r.protein>20&&r.protein<70);assert(r.cal>300&&r.cal<1000);
  assert.equal(c.json('BY_ID["b01"]').estimated,undefined,'recipes with their own numbers keep them');
});

test('the dairy-free recipes contain no dairy, name their source and suit meal prep',()=>{
  const c=chef();
  const list=c.json('LIBRARY.filter(CHIP_TEST.dairyfree).map(l=>({...l.x,src:l.src}))');
  assert.equal(list.length,36);
  const plant=/almond milk|soy milk|coconut milk|peanut butter|dairy-free/gi,dairy=/milk|butter|cheese|feta|yogh?urt|cream(?!y)|whey|casein|ghee|parmesan|mozzarella|cheddar/i;
  for(const x of list){
    assert.equal(x.src,'dairyfree',x.id);assert.match(x.source.url,/^https:\/\//,x.id+' links to its source');
    for(const i of x.ingredients)assert.doesNotMatch(i.n.replace(plant,''),dairy,x.id+': '+i.n);
    assert(x.tags.includes('batch'),x.id+' is meal prep');
    assert(existsSync(new URL('../../'+c.run('photoOf(BY_ID['+JSON.stringify(x.id)+'])'),import.meta.url)),x.id+' has a photo');
    assert(x.protein>=(x.meal==='dessert'?10:20),x.id+' has the protein');
    assert(x.steps.some(s=>/Keeps|Eat within|keep 4 days/.test(s)),x.id+' says how long it keeps');
  }
});

test('swapping an ingredient changes the recipe, its nutrition and the groceries, and can be undone',()=>{
  const c=chef(undefined,{now:'2027-01-02T09:00:00'});
  c.run('planRecipe("l01","2027-01-02","lunch",6,0)');
  const before=c.json('macrosOf(BY_ID.l01)');
  assert.equal(c.run('setSwap("l01","rice",{to:"quinoa"})&&setSwap("l01","chicken thighs",{to:"tofu"})'),true);
  const list=c.json('ingredientsOf(BY_ID.l01)'),find=n=>list.find(i=>i.n===n);
  assert.equal(find('quinoa').q,'2 cups');assert.equal(find('quinoa').was,'rice');assert.equal(find('extra-firm tofu').q,'2 lb');
  const after=c.json('macrosOf(BY_ID.l01)');assert.equal(after.changed,true);assert(after.protein<before.protein&&after.protein>20);
  const keys=c.json('shopItems().map(i=>i.key)');
  assert(keys.includes('quinoa')&&keys.some(k=>/tofu/.test(k)));assert(!keys.includes('rice')&&!keys.some(k=>/chicken/.test(k)),'the original leaves the list');
  assert.match(c.run('swapNotes(BY_ID.l01)'),/instead of rice.*15 minutes/s);
  assert.equal(c.json('BY_ID.l01.ingredients[1].n'),'rice','the recipe itself is untouched');
  const again=chef(c.stored(),{now:'2027-01-02T09:00:00'});assert.equal(again.run('hasSwaps(BY_ID.l01)'),true,'swaps are remembered');
  c.run('setSwap("l01","rice",null);setSwap("l01","chicken thighs",null)');assert.deepEqual(c.stored().swaps,{});assert.deepEqual(c.json('macrosOf(BY_ID.l01)'),before);
});

test('a typed swap is used as written and says it is not in the nutrition',()=>{
  const c=chef();c.run('setSwap("l01","corn",{own:"Edamame"})');
  const i=c.json('ingredientsOf(BY_ID.l01)').find(x=>x.was==='corn');assert.equal(i.n,'Edamame');assert.equal(i.q,'2 cups');
  assert.equal(c.run('macrosOf(BY_ID.l01).unknown'),true);
  assert.throws(()=>c.run('validChefRecord({swaps:{l01:{corn:"x"}}})'));assert.throws(()=>c.run('validChefRecord({swaps:[]})'));
});

test('swap suggestions have unique ids, stay dairy-free where the recipe is, and never offer the same food',()=>{
  const c=chef();
  const ids=c.json('[...SWAP_GROUPS,SOY_GROUP].flatMap(g=>(g.options||[]).map(o=>o.id))');assert.equal(new Set(ids).size,ids.length);
  assert.equal(c.run('RECIPES.filter(x=>(x.tags||[]).includes("dairyfree")).some(x=>x.ingredients.some(i=>swapChoices(x,i).some(o=>o.dairy)))'),false);
  const pick=(n,q='')=>c.json('swapChoices({tags:[]},{n:'+JSON.stringify(n)+',q:'+JSON.stringify(q)+'}).map(o=>o.name)');
  assert(!pick('chicken thighs').some(n=>/thigh/.test(n)));assert(pick('dry jasmine rice').includes('quinoa')&&!pick('dry jasmine rice').includes('white rice'));
  for(const n of ['rice vinegar','chicken broth','peanut butter powder','butter lettuce'])assert.deepEqual(pick(n),[],n+' has no suggestions');
  assert(c.run('RECIPES.filter(x=>x.ingredients.some(i=>swapChoices(x,i).length)).length/RECIPES.length')>0.9);
});

test('swapped amounts stay measurable',()=>{
  const c=chef(),amount=(n,q,to)=>c.run('swapAmount({n:'+JSON.stringify(n)+',q:'+JSON.stringify(q)+'},SWAP_OPTIONS['+JSON.stringify(to)+']).q');
  assert.equal(amount('rice','1 cup','cauli-rice'),'3 cups');assert.equal(amount('butter','1/4 cup','bu-olive'),'3 tbsp');
  assert.equal(amount('tortillas','8','t-corn'),'16');assert.equal(amount('pork chops','4','tofu'),'725 g');
  assert.equal(amount('tuna','2 cans','chickpeas-fish'),'240 g');assert.equal(amount('potatoes','3-4','squash'),'600 g');
});

test('a swapped prep component changes the lunches, the groceries and how long it keeps',()=>{
  const c=chef(undefined,{now:'2027-01-02T09:00:00'});
  c.run('saveSession({id:"s1",plan:"kbbq",date:"2027-01-03",people:2,lunches:true,dinners:true})');
  const where=d=>c.json('storageFor(state.sessions.s1,sessionMeals(state.sessions.s1).find(m=>m.slot==="lunch"&&m.day==='+d+'))').where;
  assert.equal(where(4),'fridge');const before=c.json('planSummary(PLAN_BY_ID.kbbq,state.sessions.s1)').lunch.cal;
  c.run('setSwap("prep-kb-chicken","boneless skinless chicken thighs",{to:"shrimp"});setSwap("prep-kb-rice","jasmine rice",{to:"brown-rice"})');
  assert.equal(where(4),'freezer','shrimp keeps three days');
  assert.notEqual(c.json('planSummary(PLAN_BY_ID.kbbq,state.sessions.s1)').lunch.cal,before);
  const names=c.json('shopItems().map(i=>i.name)');assert(names.some(n=>/shrimp/i.test(n))&&names.includes('Brown rice')&&!names.some(n=>/chicken/i.test(n)));
  assert.match(c.run('swapNotes(BY_ID["prep-kb-rice"],true)'),/40 to 45 minutes.*timers still follow/s);
});

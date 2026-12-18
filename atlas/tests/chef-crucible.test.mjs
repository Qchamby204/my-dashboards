import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

function app(name,saved,options={}){
  const key=name==='crucible'?'crucible':'chef',version=key==='chef'?1:2;
  const records=new Map([[key+':state',JSON.stringify(saved)],[key+':schema-version',String(version)],['unrelated','preserve']]);
  if(options.raw!==undefined)records.set(key+':state',options.raw);
  const writes=[],messages=[],prompts=[];
  const context=vm.createContext({console,setTimeout,clearTimeout,
    location:{hash:""},
    Date:class extends Date{constructor(...args){super(...(args.length?args:[options.clock?.now||options.now||'2026-10-05T12:00:00']));}static now(){return new Date(options.clock?.now||options.now||'2026-10-05T12:00:00').getTime();}},
    window:{history:{pushState(){}},AtlasCraftUI:{announce:m=>messages.push(m)}},
    document:options.document||{addEventListener(){},getElementById(){return null;}},
    localStorage:{getItem:k=>records.get(k)??null,setItem(k,v){if(options.failSave)throw Error('storage full');writes.push(k);records.set(k,v);}},
    confirm:message=>{prompts.push(message);return options.accept!==false;}
  });
  vm.runInContext(readFileSync(new URL('../../shared/record-guard.js',import.meta.url),'utf8'),context);
  vm.runInContext(readFileSync(new URL('../../shared/atlas-streak.js',import.meta.url),'utf8'),context);context.window.AtlasStreak=context.AtlasStreak;
  const html=readFileSync(new URL('../../'+(key==='chef'?'the-chef':'crucible')+'.html',import.meta.url),'utf8');
  vm.runInContext(html.match(key==='crucible'?/<script type="text\/plain" data-crucible-curriculum>([\s\S]*?)<\/script>/:/<script>([\s\S]*?)<\/script>/)[1],context);
  vm.runInContext('render=()=>{}',context);
  return {run:code=>vm.runInContext(code,context),json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',context)),writes,messages,prompts,records};
}
const chefState=()=>({favourites:{b01:true},ratings:{b01:4},plan:{mon:{breakfast:'b01'}},checked:{eggs:true}});

function chefControls(){
  const html=readFileSync(new URL('../../the-chef.html',import.meta.url),'utf8'),nodes=new Map();
  const element=id=>({id,dataset:{},value:'',checked:false,hidden:false,disabled:false,open:false,isConnected:true,handlers:{},
    addEventListener(type,fn,options){(this.handlers[type]??=[]).push({fn,once:options?.once});},
    emit(type,event={}){for(const h of [...(this.handlers[type]||[])]){h.fn({target:this,currentTarget:this,preventDefault(){},...event});if(h.once)this.handlers[type]=this.handlers[type].filter(x=>x!==h);}},
    append(){},querySelector(selector){return selector==='.chef-opening-footer'?{append(){}}:null;},focus(){},setAttribute(){},reportValidity(){return true;},showModal(){this.open=true;},close(){this.open=false;this.emit('close');}
  });
  for(const [,id] of html.matchAll(/\bid="([^"]+)"/g))nodes.set('#'+id,element(id));
  for(const selector of ['nav.tabs','.chef-week-nav'])nodes.set(selector,element(selector));
  return {nodes,document:{addEventListener(){},querySelectorAll(){return [];},getElementById(id){return nodes.get('#'+id)||null;},querySelector(selector){
    if(selector.startsWith('[data-slot='))return null;
    assert.ok(nodes.has(selector),'Control must exist in the real HTML: '+selector);return nodes.get(selector);
  }}};
}

test('Planning on Wednesday starts today and fills five days without dates or a Monday reset',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{},checked:{}},{document:controls.document,now:'2026-10-07T12:00:00'});
  a.run('wireEvents()');
  const button={isConnected:true,focus(){}},card={dataset:{id:'b01'},querySelector(){throw Error('No old card serving or calendar controls should be required');}};
  controls.nodes.get('#cards').emit('click',{target:{closest(selector){return selector==='.card'?card:selector==='[data-add]'?button:null;}}});
  assert.equal(controls.nodes.get('#prep-dialog').open,true);assert.equal(controls.nodes.get('#prep-days').value,5);
  assert.equal(controls.nodes.has('#prep-yield'),false);assert.equal(controls.nodes.has('#prep-settings'),false);
  assert.match(controls.nodes.get('#prep-original-yield').textContent,/Recipe yield: 4 portions · from recipe/);
  assert.equal(controls.nodes.has('#prep-date'),false);assert.equal(controls.nodes.has('#week-back'),false);
  assert.equal(controls.nodes.has('#week-next'),false);assert.equal(controls.nodes.has('#week-current'),false);
  controls.nodes.get('#prep-days').value='5';controls.nodes.get('#prep-form').emit('change');
  assert.equal(controls.nodes.get('#prep-save').disabled,false);
  assert.match(controls.nodes.get('#prep-coverage').textContent,/Today · 5 days/);
  assert.match(controls.nodes.get('#prep-ingredients').innerHTML,/5 eggs/);
  controls.nodes.get('#prep-form').emit('submit');
  assert.equal(controls.nodes.get('#prep-dialog').open,false);assert.equal(a.run('ui.tab'),'planner');
  assert.equal(a.run('ui.weekStart'),'2026-10-07');
  assert.equal(a.run('mealAt("2026-10-11","breakfast").recipe.id'),'b01');assert.equal(a.run('mealAt("2026-10-12","breakfast")'),null);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'5');
});

test('The rolling window has exactly seven correctly labelled days from any weekday',()=>{
  for(let day=5;day<=11;day++){
    const a=app('chef',{...chefState(),plan:{}},{now:'2026-10-'+String(day).padStart(2,'0')+'T12:00:00'});
    assert.equal(a.run('ui.weekStart'),`2026-10-${String(day).padStart(2,'0')}`);
    const days=a.json('planningDays()');
    assert.equal(days.length,7);assert.equal(new Set(days.map(d=>d.key)).size,7);
    assert.equal(days[0].label,'Today');assert.equal(days[1].label,'Tomorrow');
    assert.equal(days.at(-1).date,`2026-10-${String(day+6).padStart(2,'0')}`);
    assert.equal(a.run('weekMeals().length'),28);assert.equal(a.writes.length,0);
  }
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{}},{document:controls.document,now:'2026-10-07T12:00:00'});
  a.run('renderPlanner()');
  assert.deepEqual(a.json('planningDays().map(d=>d.weekday)'),['Wednesday','Thursday','Friday','Saturday','Sunday','Monday','Tuesday']);
  assert.match(controls.nodes.get('#week').innerHTML,/<summary><strong>Today · Wednesday/);
  assert.match(controls.nodes.get('#week').innerHTML,/<summary><strong>Monday<\/strong>/);
  assert.ok(!controls.nodes.get('#week').innerHTML.includes('Oct '));
});

test('Seven days fills across Monday; eight days is rejected by the actual form',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{},checked:{}},{document:controls.document,now:'2026-10-07T12:00:00'});
  a.run('wireEvents();openPreparationEditor("d08",planningStart(),null)');
  assert.equal(controls.nodes.get('#prep-days').max,'7');
  controls.nodes.get('#prep-days').value='8';controls.nodes.get('#prep-form').emit('input');
  assert.equal(controls.nodes.get('#prep-save').disabled,true);
  controls.nodes.get('#prep-form').emit('submit');assert.equal(a.writes.length,0);
  controls.nodes.get('#prep-days').value='7';controls.nodes.get('#prep-form').emit('input');
  controls.nodes.get('#prep-form').emit('submit');
  assert.equal(a.run('ui.weekStart'),'2026-10-07');assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),7);
  assert.equal(a.run('mealAt("2026-10-13","dinner").recipe.id'),'d08');
  assert.equal(a.run('mealAt("2026-10-14","dinner")'),null);
  assert.equal(a.run('preparationFactor(allPreparations()[0])'),7/4);
});

test('A later empty day can cover the rest of the window without navigating to a calendar week',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{},checked:{}},{document:controls.document,now:'2026-10-07T12:00:00'});
  a.run('wireEvents();savePreparation(daysPlan("d08",planningStart(),5));openPreparationEditor("d02","2026-10-12",null)');
  assert.equal(controls.nodes.get('#prep-days').value,2);assert.equal(controls.nodes.get('#prep-days').max,'2');
  controls.nodes.get('#prep-form').emit('submit');
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),7);
  assert.equal(a.run('mealAt("2026-10-12","dinner").recipe.id'),'d02');
  assert.equal(a.run('mealAt("2026-10-14","dinner")'),null);
  assert.equal(a.run('ui.weekStart'),'2026-10-07');
});

test('Opening on the next day preserves coverage and groceries; checks follow the same preparations',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}},{now:'2026-10-07T12:00:00'});
  a.run('savePreparation(daysPlan("b01",planningStart(),5,1,"five"));saveGroceryChecks({eggs:true})');
  const saved=JSON.parse(a.records.get('chef:state'));
  const reopened=app('chef',saved,{now:'2026-10-08T12:00:00'});
  assert.equal(reopened.run('weekMeals().filter(x=>x.entry).length'),4);
  assert.equal(reopened.run('mealAt(ui.weekStart,"breakfast").serving.number'),2);
  assert.equal(reopened.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'5');
  assert.equal(reopened.run('groceryChecked("eggs")'),true);
  assert.ok(!reopened.run('groceryExport()').includes('- eggs —'));
  assert.deepEqual(reopened.json('state'),saved);assert.equal(reopened.writes.length,0);
  reopened.run('savePreparation(daysPlan("b01","2026-10-12",2,1,"fresh"))');
  assert.equal(reopened.run('groceryChecked("eggs")'),false);
  assert.equal(reopened.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'7');
});

test('A tab resumed tomorrow advances its view without rewriting saved plans',()=>{
  const clock={now:'2026-10-07T23:59:00'},controls=chefControls();
  const a=app('chef',{...chefState(),plan:{},checked:{}},{clock,document:controls.document});
  a.run('savePreparation(daysPlan("b01",planningStart(),5,1,"five"));renderPlanner=()=>{}');
  const before=a.json('state'),writes=a.writes.length;clock.now='2026-10-08T00:01:00';
  a.run('refreshPlanningWindow()');
  assert.equal(a.run('ui.weekStart'),'2026-10-08');assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),4);
  assert.deepEqual(a.json('state'),before);assert.equal(a.writes.length,writes);
});

test('Editing keeps saved coverage while a later two-day plan stays inside the seven-day window',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{},checked:{}},{document:controls.document,now:'2026-10-07T12:00:00'});
  a.run('savePreparation(daysPlan("b01","2026-10-12",2,1,"later"));openPreparationEditor("b01","2026-10-12",null,{id:"later"})');
  assert.equal(controls.nodes.get('#prep-days').max,'2');
  assert.equal(a.run('preparationDraft().startDate'),'2026-10-12');
  a.run('savePreparation(daysPlan("d08","2026-10-05",10,1,"earlier"));openPreparationEditor("d08","2026-10-07",null,{id:"earlier"})');
  const before=a.json('state'),writes=a.writes.length;
  assert.equal(controls.nodes.get('#prep-days').value,10);assert.equal(controls.nodes.get('#prep-days').max,'10');
  assert.equal(a.run('preparationDraft().startDate'),'2026-10-05');
  assert.deepEqual(a.json('state'),before);assert.equal(a.writes.length,writes);
});

test('Legacy weekday plans appear only on their actual days and clearing retains records outside the window',()=>{
  const saved={...chefState(),plan:{mon:{breakfast:'b01'},wed:{breakfast:'b02'}},portions:{mon:{breakfast:2},wed:{breakfast:3}},legacyWeekStart:'2026-10-05'};
  const a=app('chef',saved,{now:'2026-10-07T12:00:00'});
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),1);
  assert.equal(a.run('mealAt("2026-10-07","breakfast").recipe.id'),'b02');
  assert.equal(a.run('mealAt("2026-10-12","breakfast")'),null);
  assert.equal(a.json('plannedRecipes()')[0].recipe.id,'b02');assert.equal(a.writes.length,0);
  a.run('clearPlannedWeek()');
  assert.deepEqual(a.json('state.plan'),{mon:{breakfast:'b01'}});
  assert.deepEqual(a.json('state.portions'),{mon:{breakfast:2}});
  assert.equal(a.run('undoPlan()'),true);assert.deepEqual(a.json('state.plan'),saved.plan);
});

test('The days editor estimates an imported yield and shows proportional ingredients without asking the user',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{},checked:{}},{document:controls.document});
  a.run('ui.weekStart="2026-10-05";wireEvents();openPreparationEditor(RECIPES.find(x=>x.name==="High Protein Creamy Tomato Pasta").id,"2026-10-05",null)');
  assert.match(controls.nodes.get('#prep-original-yield').textContent,/Estimated recipe yield: 4 portions/);
  assert.match(controls.nodes.get('#prep-yield-basis').textContent,/16 oz dry pasta/);assert.equal(a.writes.length,0);
  assert.equal(controls.nodes.get('#prep-save').disabled,false);assert.match(controls.nodes.get('#prep-ingredients').innerHTML,/20 ounces pasta of choice/);
  controls.nodes.get('#prep-form').emit('submit');
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),5);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='pasta of choice').q,'20 ounces');
});

test('Days are the input: five days scales a four-portion recipe to five portions, not five batches',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05"');
  const recipe=a.json('BY_ID.b01');
  assert.equal(a.run('savePreparation(daysPlan("b01","2026-10-05",5))'),true);
  const prep=a.json('allPreparations()[0]');
  assert.equal(prep.days,5);assert.equal(prep.portionCount,5);assert.equal(prep.sourcePortions,4);
  assert.equal(a.run('preparationFactor(allPreparations()[0])'),1.25);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),5);
  const items=a.json('groceryList().flatMap(g=>g.items)');
  assert.equal(items.find(i=>i.n==='eggs').q,'5');assert.equal(items.find(i=>i.n==='potatoes').q,'3 3/4');
  assert.deepEqual(a.json('BY_ID.b01'),recipe);
  const reopened=app('chef',JSON.parse(a.records.get('chef:state')));reopened.run('ui.weekStart="2026-10-05"');
  assert.equal(reopened.run('weekMeals().filter(x=>x.entry).length'),5);assert.equal(reopened.writes.length,0);
});

test('An imported recipe uses automatic meal portions for fractional batches and discloses its estimate to Muse',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05";globalThis.pastaId=RECIPES.find(x=>x.name==="High Protein Creamy Tomato Pasta").id');
  assert.equal(a.run('savePreparation(daysPlan(pastaId,"2026-10-05",5,1,"pasta"))'),true);
  assert.equal(a.run('state.preparations.pasta.amount'),1.25);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='pasta of choice').q,'20 ounces');
  assert.equal(a.run('daysPlan(pastaId,"2026-10-12",2).sourcePortions'),4);
  assert.match(a.run('groceryExport()'),/Portion estimates used: High Protein Creamy Tomato Pasta \(4 portions/);
  a.run('savePreparation(daysPlan(pastaId,"2026-10-12",2,1,"next"));ui.weekStart="2026-10-12"');
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='pasta of choice').q,'8 ounces');
  assert.equal(a.run('BY_ID[pastaId].servings'),1);
});

test('Portions per day multiplies the required total without reducing the chosen number of days',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05"');
  assert.equal(a.run('savePreparation(daysPlan("b01","2026-10-05",5,2,"two"))'),true);
  assert.equal(a.run('state.preparations.two.portionCount'),10);
  assert.deepEqual(a.json('preparationDays(state.preparations.two).map(d=>d.count)'),[2,2,2,2,2]);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'10');
  assert.equal(a.run('savePreparation(daysPlan("b01","2026-10-05",3,2,"two"))'),true);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),3);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'6');
});

test('Blackstone fried rice corrects stale manual yields without changing saved dates or writing on load',()=>{
  const prep={id:'rice',recipeId:'d08',startDate:'2026-10-05',days:5,perDay:1,sourcePortions:1,portionCount:5,amount:20};
  const saved={...chefState(),plan:{},checked:{},recipeYields:{d08:1},preparations:{rice:prep}};
  const a=app('chef',saved);a.run('ui.weekStart="2026-10-05"');
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),5);
  assert.equal(a.run('preparationFactor(state.preparations.rice)'),1.25);
  assert.equal(a.run('daysPlan("d08","2026-10-12",5).sourcePortions'),4);
  assert.deepEqual(a.json('state.preparations.rice'),prep);assert.equal(a.writes.length,0);
  assert.equal(a.run('BY_ID.d08.servings'),4);
  a.run('savePreparation(daysPlan("d08","2026-10-05",5,1,"rice"))');
  assert.equal(a.run('state.preparations.rice.sourcePortions'),4);
  assert.deepEqual(a.json('state.recipeYields'),{d08:1});
});

test('Every planner recipe has automatic meal portions; imported estimates are curated and identified',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  assert.equal(a.run('RECIPES.filter(r=>MEALS.includes(r.meal)&&r.portionUnit==="batch").every(r=>PLANNING_YIELDS[r.id])'),true);
  for(const r of a.json('RECIPES.filter(r=>MEALS.includes(r.meal))')){
    assert.equal(a.run('validPreparation(daysPlan('+JSON.stringify(r.id)+',"2026-10-05",5))'),true,r.name);
    const yieldInfo=a.json('planningYield(BY_ID['+JSON.stringify(r.id)+'])');
    assert.ok(yieldInfo.basis.length>0);assert.equal(typeof yieldInfo.estimated,'boolean');
  }
  assert.equal(a.run('planningYield(BY_ID.d08).estimated'),false);
  assert.equal(a.run('planningYield(BY_ID["rb-901aee4cbf79"]).estimated'),true);
  assert.equal(a.run('planningYield(BY_ID["rb-24f8369c06ba"]).estimated'),false);
  assert.equal(a.run('planningYield(BY_ID["rb-748fe142dece"]).estimated'),true);
});

test('Piece counts become disclosed meal portions rather than a single nugget or mini pancake per day',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05"');
  a.run('savePreparation(daysPlan("ff-035","2026-10-05",5))');
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),5);
  assert.equal(a.run('preparationFactor(allPreparations()[0])'),5/3);
  assert.match(a.run('planningYield(BY_ID["ff-035"]).basis'),/6 nuggets per meal/);
  assert.equal(a.run('BY_ID["ff-035"].servings'),18);
  assert.equal(a.run('planningYield(BY_ID["ff-004"]).portions'),6);
  assert.equal(a.run('planningYield(BY_ID["ff-004"]).estimated'),true);
});

test('Per-bowl ingredient amounts use one source portion even when the method describes five bowls',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05"');
  a.run('savePreparation(daysPlan("rb-d5b8e39cd01a","2026-10-05",5,2))');
  assert.equal(a.run('preparationFactor(allPreparations()[0])'),10);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='chicken breast').q,'50 oz');
  assert.equal(a.run('planningYield(BY_ID["rb-d5b8e39cd01a"]).estimated'),false);
});

test('The people control scales known and estimated recipes and rejects invalid counts before saving',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{},checked:{}},{document:controls.document});
  a.run('wireEvents();openPreparationEditor("rb-901aee4cbf79","2026-10-05",null)');
  controls.nodes.get('#prep-per-day').value='2';controls.nodes.get('#prep-form').emit('input');
  assert.match(controls.nodes.get('#prep-coverage').textContent,/2 people × 5 days = 10 portions/);
  assert.match(controls.nodes.get('#prep-ingredients').innerHTML,/40 ounces pasta/);
  controls.nodes.get('#prep-per-day').value='0';controls.nodes.get('#prep-form').emit('input');
  assert.equal(controls.nodes.get('#prep-save').disabled,true);assert.equal(a.writes.length,0);
  controls.nodes.get('#prep-per-day').value='2';controls.nodes.get('#prep-form').emit('input');
  controls.nodes.get('#prep-form').emit('submit');
  assert.equal(a.run('mealAt("2026-10-09","dinner").serving.count'),2);
  assert.equal(a.run('mealAt("2026-10-10","dinner")'),null);
});

test('Replacing overlaps is explicit and atomic; Undo restores all affected plans',()=>{
  const a=app('chef',{...chefState(),plan:{wed:{breakfast:'b01'},sun:{lunch:'l01'}},legacyWeekStart:'2026-10-05',checked:{}});
  a.run('ui.weekStart="2026-10-05";savePreparation(daysPlan("b01","2026-10-09",5,1,"old"))');
  const raw=a.records.get('chef:state');
  assert.equal(a.run('savePreparation(daysPlan("b02","2026-10-07",5,1,"replacement"))'),false);
  assert.equal(a.records.get('chef:state'),raw);
  assert.equal(a.run('savePreparation(daysPlan("b02","2026-10-07",5,1,"replacement"),null,true)'),true);
  assert.equal(a.run('state.preparations.old'),undefined);assert.deepEqual(a.json('state.plan'),{sun:{lunch:'l01'}});
  assert.equal(a.run('mealAt("2026-10-12","breakfast")'),null);
  assert.equal(a.run('undoPlan()'),true);assert.equal(a.records.get('chef:state'),raw);
  const failure=app('chef',JSON.parse(raw),{failSave:true});
  assert.equal(failure.run('savePreparation(daysPlan("b02","2026-10-07",5,1),null,true)'),false);
  assert.equal(failure.records.get('chef:state'),raw);
});

test('Invalid durations and people counts never save a misleading ingredient calculation',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}}),before=a.json('state');
  for(const args of ['0,1','2.5,1','32,1','5,0','5,NaN','5,1.5','31,20'])assert.equal(a.run('savePreparation(daysPlan("b01","2026-10-05",'+args+'))'),false);
  assert.deepEqual(a.json('state'),before);assert.equal(a.writes.length,0);
});

test('Prorated amounts are not snapped to a nearby kitchen fraction',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  assert.equal(a.run('scaledQty("1/4 teaspoon",1.25)'),'0.31 teaspoon');
  assert.equal(a.run('scaledQty("1/2 cup",1.25)'),'0.63 cup');
  assert.equal(a.run('fmtNum(0.24)'),'0.24');assert.equal(a.run('fmtNum(1/3)'),'1/3');
  assert.equal(a.run('scaledQty("3 cups",1.25)'),'3 3/4 cups');
});

test('Five portions fills five dated meals from one preparation and buys the ingredients once',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05"');
  assert.equal(a.run('savePreparation({id:"five",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1})'),true);
  assert.deepEqual(a.json('preparationDays(state.preparations.five).map(d=>[d.date,d.count])'),[['2026-10-05',1],['2026-10-06',1],['2026-10-07',1],['2026-10-08',1],['2026-10-09',1]]);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),5);
  assert.equal(a.run('mealAt("2026-10-10","breakfast")'),null);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'5');
  assert.deepEqual(a.json('state.plan'),{});
  assert.equal(a.json('plannedRecipes()')[0].slots.length,1);
  assert.equal((a.run('weekRecipesHtml()').match(/data-cook-slot=/g)||[]).length,1);
  assert.ok(a.run('weekRecipesHtml()').includes('5 portions · 1/day'));
});

test('A preparation crosses months and daylight-saving dates and appears once in each rolling shopping list',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-26"');
  assert.equal(a.run('savePreparation({id:"carry",recipeId:"b01",startDate:"2026-10-30",amount:5,portionCount:5,perDay:1})'),true);
  assert.deepEqual(a.json('preparationDays(state.preparations.carry).map(d=>d.date)'),['2026-10-30','2026-10-31','2026-11-01','2026-11-02','2026-11-03']);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),3);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'5');
  a.run('ui.weekStart="2026-11-02"');
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),2);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'5');
  assert.equal(a.run('plannedRecipes()[0].slots[0].amount'),5);
  assert.ok(a.run('weekRecipesHtml()').includes('Cook once'));
});

test('Editing, removing and Undo update every linked day while retaining unrelated records',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{},recipeFeedback:{b01:{note:'Keep this'}}});a.run('ui.weekStart="2026-10-05"');
  a.run('savePreparation({id:"five",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1})');
  assert.equal(a.run('savePreparation({...state.preparations.five,amount:3,portionCount:3})'),true);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),3);
  assert.equal(a.run('mealAt("2026-10-08","breakfast")'),null);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='eggs').q,'3');
  assert.equal(a.run('undoPlan()'),true);assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),5);
  assert.equal(a.run('removePreparation("five")'),true);assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),0);
  assert.equal(a.run('undoPlan()'),true);assert.equal(a.run('state.preparations.five.portionCount'),5);
  assert.equal(a.json('state.recipeFeedback').b01.note,'Keep this');assert.equal(a.records.get('unrelated'),'preserve');
});

test('Preparation conflicts, invalid quantities and failed writes preserve the saved plan',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05";savePreparation({id:"five",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1})');
  const raw=a.records.get('chef:state');
  assert.equal(a.run('savePreparation({id:"overlap",recipeId:"b02",startDate:"2026-10-07",amount:2,portionCount:2,perDay:1})'),false);
  assert.equal(a.records.get('chef:state'),raw);assert.match(a.messages.at(-1),/already have/);
  for(const patch of ['startDate:"2026-02-30"','perDay:0','amount:2.5','portionCount:4'])assert.equal(a.run('savePreparation({...state.preparations.five,'+patch+'})'),false);
  assert.equal(a.records.get('chef:state'),raw);
  const failure=app('chef',{...chefState(),plan:{}},{failSave:true}),before=failure.json('state');
  assert.equal(failure.run('savePreparation({id:"five",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1})'),false);
  assert.deepEqual(failure.json('state'),before);assert.equal(failure.run('canUndo()'),false);
});

test('Unknown batch yields require a portion count; two portions per day retain the final partial day',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05";globalThis.pastaId=RECIPES.find(x=>x.name==="High Protein Creamy Tomato Pasta").id');
  assert.equal(a.run('savePreparation({id:"batch",recipeId:pastaId,startDate:"2026-10-05",amount:1,portionCount:0,perDay:1})'),false);
  assert.equal(a.run('savePreparation({id:"batch",recipeId:pastaId,startDate:"2026-10-05",amount:1,portionCount:5,perDay:2})'),true);
  assert.deepEqual(a.json('preparationDays(state.preparations.batch).map(d=>d.count)'),[2,2,1]);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='pasta of choice').q,'16 ounces');
});

test('Legacy plans do not migrate on opening, and explicitly spreading one preserves other slots',()=>{
  const saved={...chefState(),plan:{mon:{breakfast:'b01',lunch:'l01'}},portions:{mon:{breakfast:5,lunch:2}},legacyWeekStart:'2026-10-05'};
  const a=app('chef',saved);a.run('ui.weekStart="2026-10-05"');assert.equal(a.writes.length,0);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),2);
  assert.equal(a.run('savePreparation({id:"spread",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1},"mon|breakfast")'),true);
  assert.deepEqual(a.json('state.plan'),{mon:{lunch:'l01'}});assert.deepEqual(a.json('state.portions'),{mon:{lunch:2}});
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),6);
  const reopened=app('chef',JSON.parse(a.records.get('chef:state')));reopened.run('ui.weekStart="2026-10-05"');assert.equal(reopened.run('weekMeals().filter(x=>x.entry).length'),6);assert.equal(reopened.writes.length,0);
  assert.equal(a.run('deleteRecipe("b01")'),true);assert.deepEqual(a.json('state.preparations'),{});assert.deepEqual(a.json('state.plan'),{mon:{lunch:'l01'}});
});

test('Grocery checks stay with their shopping week and do not hide next week’s fresh requirements',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{},legacyWeekStart:'2026-10-05'});
  a.run('ui.weekStart="2026-10-05";savePreparation({id:"one",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1});saveGroceryChecks({eggs:true})');
  assert.ok(!a.run('groceryExport()').includes('- eggs —'));
  a.run('ui.weekStart="2026-10-12";savePreparation({id:"two",recipeId:"b01",startDate:"2026-10-12",amount:5,portionCount:5,perDay:1})');
  assert.ok(a.run('groceryExport()').includes('- eggs — 5'));
  a.run('ui.weekStart="2026-10-05"');assert.equal(a.run('groceryChecked("eggs")'),true);
  a.run('saveGroceryChecks({})');assert.equal(a.run('groceryChecked("eggs")'),false);
});

test('Automatic fill uses shared preparations and leaves manually scheduled meals intact',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});a.run('ui.weekStart="2026-10-05";savePreparation({id:"manual",recipeId:"b01",startDate:"2026-10-05",amount:5,portionCount:5,perDay:1})');
  assert.equal(a.run('fillPreparationWeek()'),true);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),28);
  assert.equal(a.run('state.preparations.manual.portionCount'),5);
  assert.equal(a.run('preparationDays(state.preparations.manual).length'),5);
  assert.deepEqual(a.json('state.plan'),{});
  assert.equal(a.run('allPreparations().every(p=>p.perDay===1&&preparationDays(p).every(d=>d.date>=ui.weekStart&&d.date<datePlus(ui.weekStart,7)))'),true);
});

test('Planner filters combine real categories, ingredients, cookbook, time and favourites without changing the plan',()=>{
  const a=app('chef',chefState()),before=a.json('state');
  assert.ok(a.json('pickerCategories("dinner")').includes('Chicken'));
  assert.ok(a.run('plannerRecipes("dinner",{...pickerDefaults(),source:"fitfoodie",category:"Chicken"}).length')>0);
  assert.equal(a.run('plannerRecipes("dinner",{...pickerDefaults(),source:"fitfoodie",category:"Chicken"}).every(x=>x.tags.includes("fitfoodie")&&x.source.category==="Chicken")'),true);
  assert.equal(a.run('plannerRecipes("breakfast",{...pickerDefaults(),favourites:true})[0].id'),'b01');
  assert.equal(a.run('plannerRecipes("dinner",{...pickerDefaults(),ingredient:"chicken",source:"original",time:35}).every(x=>!x.source&&x.time<=35&&pickerIngredient(x,"chicken"))'),true);
  assert.equal(a.run('pickerIngredient({ingredients:[{n:"chicken broth"}]} ,"chicken")'),false);
  assert.ok(a.run('plannerRecipes("dinner",{...pickerDefaults(),search:"chicken rice"}).length')>0);
  assert.equal(a.run('plannerRecipes("dinner",{...pickerDefaults(),source:"recipebook",time:20}).some(x=>x.id.startsWith("rb-"))'),false);
  assert.deepEqual(a.json('state'),before);assert.equal(a.writes.length,0);
});

test('Weekly recipe reference groups repeated recipes and keeps each preparation amount separate',()=>{
  const saved={...chefState(),plan:{mon:{breakfast:'b01'},tue:{breakfast:'b01',lunch:'l01'}},portions:{mon:{breakfast:2},tue:{breakfast:8,lunch:3}}};
  const a=app('chef',saved),selected=a.json('plannedRecipes()');
  assert.equal(selected.length,2);
  assert.deepEqual(selected.find(x=>x.recipe.id==='b01').slots.map(x=>x.amount),[2,8]);
  const html=a.run('weekRecipesHtml()');
  for(const slot of ['mon|breakfast','tue|breakfast','tue|lunch'])assert.ok(html.includes('data-cook-slot="'+slot+'"'));
  assert.ok(html.includes('Today breakfast · 2 servings'));assert.ok(html.includes('Tomorrow breakfast · 8 servings'));
  assert.deepEqual(a.json('state.plan'),saved.plan);assert.equal(a.writes.length,0);
  a.run('deleteRecipe("b01")');
  assert.equal(a.run('plannedRecipes().some(x=>x.recipe.id==="b01")'),false);
  assert.ok(!a.run('weekRecipesHtml()').includes('mon|breakfast'));
});

test('Muse shopping message totals repeated preparations, omits owned items and groups eggs with dairy',()=>{
  const a=app('chef',{...chefState(),plan:{mon:{breakfast:'b01'},tue:{breakfast:'b01'}},portions:{mon:{breakfast:2},tue:{breakfast:8}},checked:{potatoes:true}});
  const text=a.run('groceryExport()');
  assert.ok(text.includes('GROCERY SHOPPING LIST'));assert.ok(text.includes('- eggs — 10'));
  assert.ok(text.includes('DAIRY & EGGS'));assert.ok(!text.includes('- potatoes —'));
  assert.ok(a.run('groceryExport("all")').includes('- potatoes — 7 1/2'));
  assert.equal(a.json('shoppingGroups()').find(g=>g.items.some(x=>x.n==='eggs')).label,'Dairy & eggs');
  a.run('state.checked=Object.fromEntries(groceryList().flatMap(g=>g.items).map(x=>[x.n,true]))');
  assert.equal(a.run('groceryExport()'),'');assert.ok(a.run('groceryExport("all")').includes('- eggs — 10'));
  assert.equal(a.writes.length,0);
});

test('Muse export preserves batch quantities, missing amounts and incompatible units without guessing',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  a.run('const batch=RECIPES.find(x=>x.name==="Sea Moss Fruit Gummies");planRecipe("mon","dessert",batch.id,2)');
  const text=a.run('groceryExport()');
  assert.ok(text.includes('- fruit juice — 2 cup'));assert.match(text,/Sea moss — quantity not specified — confirm/);
  a.run('RECIPES.push({id:"quantity-fixture",name:"Fixture",meal:"dinner",servings:1,tags:[],steps:["Cook"],ingredients:[{c:"pantry",n:"oil",q:"1 tbsp"},{c:"pantry",n:"oil",q:"20 ml"},{c:"pantry",n:"salt",q:""},{c:"pantry",n:"salt",q:"1 tsp"}]});BY_ID["quantity-fixture"]=RECIPES.at(-1);planRecipe("mon","dinner","quantity-fixture",1)');
  assert.ok(a.run('groceryExport()').includes('- oil — 1 tbsp + 20 ml'));
  assert.ok(a.run('groceryExport()').includes('- salt — quantity not specified — confirm + 1 tsp'));
});

test('Fit Foodie imports every recipe page once and retains all 200 existing recipes',()=>{
  const a=app('chef',chefState());
  const separators=new Set([14,24,29,33,37,43,46,68,74,78,82,94,97,103,108]);
  const expected=Array.from({length:109},(_,i)=>i+2).filter(p=>!separators.has(p));
  assert.deepEqual(a.json('RECIPES.filter(x=>x.tags.includes("fitfoodie")).map(x=>x.source.page)'),expected);
  assert.equal(a.run('RECIPES.length'),522);
  assert.equal(a.run('new Set(RECIPES.map(x=>x.id)).size'),522);
  assert.equal(a.run('RECIPES.filter(x=>x.source).every(x=>x.steps.every(s=>!/^Page\\b/i.test(s)))'),true);
  assert.equal(a.run('BY_ID["ff-002"].steps.length'),6);
  assert.equal(a.run('RECIPES.filter(x=>!x.source&&!x.id.startsWith("sweet-")&&!x.id.startsWith("kitchen-")).length'),200);
  assert.equal(a.run('RECIPES.every(x=>x.ingredients.length&&x.steps.length&&validServings(x.servings))'),true);
  assert.equal(a.writes.length,0);
  assert.deepEqual(a.json('state.plan'),chefState().plan);
});
test('cookbook and category search includes sauces and drinks without filling meal slots with them',()=>{
  const a=app('chef',chefState());
  a.run('ui.source="fitfoodie"');assert.equal(a.run('discoverList().length'),94);
  a.run('ui.search="low cal sauces"');assert.equal(a.run('discoverList().length'),3);
  a.run('ui.search="";ui.meal="drink"');assert.equal(a.run('discoverList().length'),9);
  assert.equal(a.run('cardHtml(BY_ID["ff-075"],false).includes("data-add")'),false);
  assert.equal(a.run('planRecipe("mon","dinner","ff-075",2)'),false);
  assert.equal(a.run('Object.values(fillWeek({})).every(day=>Object.values(day).every(id=>MEALS.includes(BY_ID[id].meal)))'),true);
});
test('known cookbook amounts scale and per-pocket quantities use the full batch',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  assert.equal(a.run('planRecipe("mon","dinner","ff-019",4)'),true);
  const items=a.json('groceryList().flatMap(g=>g.items)');
  assert.equal(items.find(i=>i.n==='96/4 ground beef').q,'200 g');
  assert.equal(items.find(i=>i.n==='low carb tortilla').q,'2');
  assert.equal(items.find(i=>i.n==='american cheese').q,'2 slices');
  assert.equal(items.find(i=>i.n==='pickle (minced is best)').q,'4');
  assert.equal(a.run('BY_ID["ff-019"].ingredients[0].q'),'400 g');
  assert.equal(a.run('BY_ID["ff-002"].ingredients[4].q'),'1/4 cup');
});
test('quantity ranges stay ranges and unspecified amounts remain unspecified',()=>{
  const a=app('chef',chefState());
  assert.equal(a.run('parseQty("250-300 g")'),null);
  assert.equal(a.run('scaledQty("250-300 g",2)'),'500–600 g');
  assert.equal(a.run('scaledQty("1/2-3/4 cup",2)'),'1–1 1/2 cup');
  assert.equal(a.run('scaledQty("as needed",4)'),'as needed');
  assert.equal(a.run('parseQty("1 tsp per cup of mixture")'),null);
});
test('source timing conflicts and variable nutrition never become zero-minute or zero-calorie claims',()=>{
  const a=app('chef',chefState());a.run('ui.time=20');
  assert.equal(a.run('discoverList().some(x=>x.id==="ff-052"||x.id==="ff-069"||x.id==="ff-062")'),false);
  assert.ok(a.run('sourceDetails(BY_ID["ff-052"])').includes('Timing conflict'));
  assert.ok(a.run('sourceDetails(BY_ID["ff-049"])').includes('2–6 calories'));
  assert.equal(a.run('cardHtml(BY_ID["ff-047"],false).includes("nullg protein")'),false);
  assert.equal(a.run('validServings(200)'),true);
  assert.equal(a.run('validServings(501)'),false);
});
test('grocery lists exclude equipment and prepared filling references',()=>{
  const a=app('chef',{...chefState(),plan:{mon:{dessert:'ff-047',dinner:'ff-031'}},checked:{}});
  assert.equal(a.run('groceryList().flatMap(g=>g.items).some(i=>/pipette|mold|buffalo chicken|low cal. ranch sauce/.test(i.n))'),false);
  assert.ok(a.run('sourceDetails(BY_ID["ff-047"])').includes('silicone molds'));
  assert.equal(a.run('BY_ID["ff-109"].ingredients.length'),18);
});
test('deleting an imported recipe stays local and keeps original recipe records',()=>{
  const a=app('chef',chefState());assert.equal(a.run('deleteRecipe("ff-002")'),true);
  a.run('ui.source="fitfoodie"');assert.equal(a.run('discoverList().length'),93);
  assert.deepEqual(a.json('state.favourites'),{b01:true});assert.deepEqual(a.json('state.plan'),chefState().plan);
  const reopened=app('chef',JSON.parse(a.records.get('chef:state')));
  assert.equal(reopened.run('recipeDeleted("ff-002")'),true);assert.equal(reopened.writes.length,0);
});

test('permanent deletion removes only the chosen recipe and its planned servings, including after reopening',()=>{
  const a=app('chef',{...chefState(),plan:{mon:{breakfast:'b01',lunch:'l01'},tue:{breakfast:'b01'}},portions:{mon:{breakfast:6,lunch:2},tue:{breakfast:3}},ratings:{b01:4,b02:5}});
  assert.equal(a.run('deleteRecipe("b01")'),true);
  assert.deepEqual(a.json('state.deletedRecipes'),['b01']);
  assert.deepEqual(a.json('state.plan'),{mon:{lunch:'l01'}});
  assert.deepEqual(a.json('state.portions'),{mon:{lunch:2}});
  assert.deepEqual(a.json('state.ratings'),{b02:5});
  assert.deepEqual(a.json('state.favourites'),{});
  assert.deepEqual(a.json('state.checked'),{eggs:true});
  assert.equal(a.run('discoverList().some(x=>x.id==="b01")'),false);
  assert.equal(a.run('planRecipe("mon","breakfast","b01",4)'),false);
  assert.equal(a.records.get('unrelated'),'preserve');
  const reopened=app('chef',JSON.parse(a.records.get('chef:state')));
  assert.equal(reopened.run('availableRecipes().some(x=>x.id==="b01")'),false);
  for(let n=0;n<10;n++)assert.equal(reopened.run('JSON.stringify(fillWeek({})).includes("b01")'),false);
  assert.equal(reopened.writes.length,0);
});
test('cancelled or failed permanent deletion preserves all saved records',()=>{
  for(const options of [{accept:false},{failSave:true}]){
    const a=app('chef',chefState(),options),before=a.json('state'),raw=a.records.get('chef:state');
    assert.equal(a.run('deleteRecipe("b01")'),false);
    assert.deepEqual(a.json('state'),before);assert.equal(a.records.get('chef:state'),raw);
    assert.equal(a.run('recipeDeleted("b01")'),false);
  }
});
test('deletion survives reset, older imported state, planning undo, and a stale tab save',()=>{
  const a=app('chef',chefState());
  a.run('planRecipe("tue","breakfast","b02",4)');
  a.run('deleteRecipe("b01")');assert.equal(a.run('canUndo()'),false);
  a.run('resetTool()');assert.equal(a.run('recipeDeleted("b01")'),true);
  a.run('setState({...defaultState(),plan:{mon:{breakfast:"b01"}},favourites:{b01:true}})');
  assert.equal(a.run('recipeDeleted("b01")'),true);assert.deepEqual(a.json('state.plan'),{});assert.deepEqual(a.json('state.favourites'),{});
  const stale=app('chef',chefState());
  stale.records.set('chef:state',JSON.stringify({...chefState(),deletedRecipes:['b01']}));
  stale.run('setState({ratings:{b02:5}})');assert.equal(stale.run('recipeDeleted("b01")'),true);assert.deepEqual(stale.json('state.plan'),{});
});

test('Crucible keeps old notes/checks and does not rewrite current records on load',()=>{
  const saved={checks:{'2023-01-03::t:t1':true,'blocks::b01':true},notes:{'2023-01-03':'Old learning note'},tab:'today'};
  const a=app('crucible',saved);
  assert.deepEqual(a.json('state'),saved);assert.equal(a.writes.length,0);
  assert.equal(a.json('historyEntries("old learning")')[0].day,'2023-01-03');
  assert.equal(a.records.get('unrelated'),'preserve');
});
test('Archive searches dates, notes and completed exercise text while escaping notes',()=>{
  const a=app('crucible',{checks:{'2026-09-08::t:t1':true},notes:{'2026-09-08':'<img src=x onerror=alert(1)>'},tab:'archive'});
  assert.equal(a.json('historyEntries("Overnight")').length,1);
  assert.equal(a.json('historyEntries("2026-09-08")').length,1);
  assert.equal(a.json('historyEntries("not found")').length,0);
  assert.ok(a.run('viewArchive()').includes('&lt;img'));
  assert.ok(!a.run('viewArchive()').includes('<img'));
});
test('Weekly review respects Monday–Sunday and keeps undated mastery as current progress',()=>{
  const a=app('crucible',{checks:{'stmt::l1_test':true},notes:{'2026-09-06':'Previous Sunday','2026-09-07':'Monday','2026-09-13':'Sunday','2026-09-14':'Next week'},tab:'review'});
  assert.deepEqual(a.json('reviewData("2026-09-07").entries.map(e=>e.day)').sort(),['2026-09-07','2026-09-13']);
  assert.equal(a.run('statementScore()'),10);
  assert.equal(a.run('mondayOf(new Date("2026-09-13T12:00:00"))'),'2026-09-07');
});
test('Crucible streaks are not capped at the former retention period',()=>{
  const a=app('crucible',{checks:{},notes:{},tab:'today'});
  a.run('for(let i=0,d=new Date();i<150;i++,d.setDate(d.getDate()-1))state.checks[dateKey(d)+"::l:l1"]=true');
  assert.equal(a.run('streak()'),150);
  for(const view of ['viewToday','viewCadence','viewArc','viewReview','viewArchive','viewBlocks','viewStatements','viewWorkflow','viewMethod','viewArsenal'])assert.ok(a.run(view+'().length')>0);
});
test('Chef loads legacy plans without changing recipes, favourites or records',()=>{
  const saved=chefState(),a=app('chef',saved);
  assert.deepEqual(a.json('state.plan'),saved.plan);assert.deepEqual(a.json('state.favourites'),saved.favourites);
  assert.equal(a.writes.length,0);assert.equal(a.run('slotServings("mon","breakfast",BY_ID.b01)'),4);
  assert.equal(a.run('RECIPES.filter(x=>!x.source&&!x.id.startsWith("sweet-")&&!x.id.startsWith("kitchen-")).length'),200);
  assert.equal(a.run('RECIPES.every(x=>cardHtml(x,false).includes("data-cook"))'),true);
});
test('Declining replacement leaves the plan and servings unchanged',()=>{
  const a=app('chef',chefState(),{accept:false});const before=a.json('state');
  assert.equal(a.run('planRecipe("mon","breakfast","b02",6)'),false);
  assert.deepEqual(a.json('state'),before);assert.equal(a.writes.length,0);assert.equal(a.prompts.length,1);
});
test('Undo restores the previous meal and serving count while retaining later ratings',()=>{
  const a=app('chef',{...chefState(),portions:{mon:{breakfast:2}}});
  assert.equal(a.run('planRecipe("mon","breakfast","b02",8)'),true);
  a.run('setState({ratings:{b01:5,b02:3}})');
  assert.equal(a.run('undoPlan()'),true);
  assert.deepEqual(a.json('state.plan'),{mon:{breakfast:'b01'}});
  assert.deepEqual(a.json('state.portions'),{mon:{breakfast:2}});
  assert.deepEqual(a.json('state.ratings'),{b01:5,b02:3});
  assert.equal(a.run('canUndo()'),false);
});
test('Per-meal portions scale combined grocery quantities without changing base recipes',()=>{
  const a=app('chef',{...chefState(),plan:{mon:{breakfast:'b01'},tue:{breakfast:'b01'}},portions:{mon:{breakfast:2},tue:{breakfast:8}}});
  const groceries=a.json('groceryList().flatMap(g=>g.items)');
  assert.equal(groceries.find(i=>i.n==='eggs').q,'10');
  assert.equal(groceries.find(i=>i.n==='potatoes').q,'7 1/2');
  assert.equal(a.run('scaledQty("1 1/2 cups",2)'),'3 cups');
  assert.equal(a.run('scaledQty("to taste",2)'),'to taste × 2');
  assert.equal(a.run('BY_ID.b01.servings'),4);
});
test('Invalid servings and failed writes never report a saved plan or install Undo',()=>{
  const a=app('chef',chefState(),{failSave:true});const before=a.json('state');
  assert.equal(a.run('planRecipe("mon","breakfast","b01",0)'),false);
  assert.equal(a.run('planRecipe("mon","breakfast","b01",2.5)'),false);
  assert.equal(a.run('planRecipe("mon","breakfast","b01",8)'),false);
  assert.deepEqual(a.json('state'),before);assert.equal(a.run('canUndo()'),false);
  assert.ok(a.messages.at(-1).startsWith('Could not save'));
});
test('Clear-week Undo cannot overwrite grocery checks changed afterward',()=>{
  const a=app('chef',chefState());
  a.run('commitPlan({plan:{},portions:{},checked:{}},"Week cleared.")');
  a.run('setState({checked:{eggs:true}})');
  assert.equal(a.run('undoPlan()'),false);assert.deepEqual(a.json('state.checked'),{eggs:true});
});

test('household feedback changes discovery priority and survives ordinary state updates',()=>{
 const a=app('chef',chefState());const id=a.run('RECIPES[0].id');a.run(`setState({recipeFeedback:{[RECIPES[0].id]:{verdict:'again',reason:'Family favourite',note:'Use less salt'}}})`);assert.equal(a.run('trustedRank(RECIPES[0])'),2);a.run('setState({checked:{eggs:true}})');assert.equal(a.json('state.recipeFeedback')[id].note,'Use less salt');a.run(`setState({recipeFeedback:{[RECIPES[0].id]:{verdict:'not-again'}}})`);assert.equal(a.run('trustedRank(RECIPES[0])'),-1);
});


test('Recipe Book imports source content faithfully and consolidates repeated posts',()=>{
  const a=app('chef',chefState());
  const imported=a.json('RECIPES.filter(x=>x.id.startsWith("rb-"))');
  assert.equal(imported.length,155);
  const content=imported.map(x=>[x.id,x.name,x.ingredients.map(i=>i.raw),x.steps]);
  assert.equal(createHash('sha256').update(JSON.stringify(content)).digest('hex'),'ab16c20713d25914462feea6f9e10477988f23832234f2c5b1afefc91b9a1b67');
  assert.equal(imported.filter(x=>x.name==='Cinnamon Rolls').length,1);
  assert.equal(imported.find(x=>x.name==='Cinnamon Rolls').source.references.length,2);
  const crunch=imported.filter(x=>x.name==='Sheet Pan Crunchwrap Supreme');
  assert.equal(crunch.length,1);assert.equal(crunch[0].source.references.length,2);
  assert.ok(crunch[0].ingredients.some(i=>i.raw==='⅓ cup sour cream or Greek yogurt'));
  assert.equal(imported.some(x=>x.name==='Korean Fried Chicken Sandwich (healthy)'),false);
  assert.ok(a.run('sourceDetails(BY_ID["ff-100"])').includes('DPwn1NRkQUO'));
  assert.ok(a.run('sourceDetails(BY_ID["ff-100"])').includes('380°F'));
  assert.equal(imported.filter(x=>x.name==='Fuet Tartare').length,2);
  assert.equal(a.writes.length,0);assert.deepEqual(a.json('state.plan'),chefState().plan);
});
test('Recipe Book filters, creator and method search work independently of Fit Foodie',()=>{
  const a=app('chef',chefState());
  a.run('ui.source="recipebook"');assert.equal(a.run('discoverList().length'),156);
  a.run('ui.search="@studiobyferi"');assert.equal(a.run('discoverList().length'),1);
  a.run('ui.search="slippery dough"');assert.equal(a.run('discoverList().length'),1);
  a.run('ui.search="";ui.meal="drink"');assert.equal(a.run('discoverList().length'),8);
  a.run('ui.meal="all";ui.time=20');assert.equal(a.run('discoverList().filter(x=>x.id.startsWith("rb-")).length'),0);
  a.run('ui.source="fitfoodie";ui.time=0');assert.equal(a.run('discoverList().length'),94);
});
test('Recipe Book batches scale measured ingredients without inventing servings or per-item quantities',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  const pasta=a.json('RECIPES.find(x=>x.name==="High Protein Creamy Tomato Pasta")');
  assert.equal(pasta.servings,1);assert.equal(pasta.portionUnit,'batch');
  assert.equal(a.run('portionLabel(BY_ID['+JSON.stringify(pasta.id)+'])'),'Batches');
  assert.equal(a.run('planRecipe("mon","dinner",'+JSON.stringify(pasta.id)+',2)'),true);
  assert.equal(a.json('groceryList().flatMap(g=>g.items)').find(i=>i.n==='pasta of choice').q,'32 ounces');
  assert.equal(a.run('scaledQty("",2)'),'');
  const pumpkin=a.json('RECIPES.find(x=>x.name==="Pumpkin Spice Protein Loaf").ingredients[0]');
  assert.equal(a.run('ingredientText('+JSON.stringify(pumpkin)+',1)'),pumpkin.raw);
  assert.equal(a.run('ingredientText('+JSON.stringify(pumpkin)+',2)'),'360 g canned pumpkin puree');
  const pancakes=a.json('RECIPES.find(x=>x.name==="Nutella Stuffed Mini Pancakes")');
  const nutella=pancakes.ingredients.find(i=>i.raw.includes('per pancake'));
  assert.equal(nutella.fixedBatch,true);
  assert.equal(a.run('ingredientFactor('+JSON.stringify(nutella)+',2)'),1);
  const html=a.run('cardHtml(BY_ID['+JSON.stringify(pasta.id)+'],false)');
  assert.ok(html.includes('Plan meal'));assert.ok(!html.includes('data-plan-servings'));assert.ok(!html.includes('nullg protein'));
  assert.ok(html.includes('rel="noopener noreferrer"'));
  const drink=a.json('RECIPES.find(x=>x.name.startsWith("Jalapeño Lime Infused"))');
  assert.ok(!drink.ingredients.some(i=>i.n.includes('quart-sized jar')));
  assert.ok(drink.equipment.includes('A quart-sized jar'));
});


test('Chef opens alphabetically without ratings or feedback reshuffling the collection',()=>{
 const a=app('chef',{...chefState(),ratings:{b01:5},recipeFeedback:{b01:{verdict:'again'}}});
 assert.equal(a.run('ui.sort'),'name');
 assert.equal(a.run('discoverList().every((x,i,all)=>i===0||recipeNameOrder(all[i-1],x)<=0)'),true);
 assert.equal(a.writes.length,0);assert.deepEqual(a.json('state.plan'),chefState().plan);
});
test('Category browsing shows each matching recipe once under alphabetized meal groups',()=>{
 const a=app('chef',chefState());a.run('ui.sort="category";ui.source="recipebook"');
 assert.equal(a.run('discoverList().every((x,i,all)=>i===0||RECIPE_TYPES.indexOf(all[i-1].meal)<RECIPE_TYPES.indexOf(x.meal)||all[i-1].meal===x.meal&&recipeNameOrder(all[i-1],x)<=0)'),true);
 const list=a.json('discoverList()'),html=a.run('recipeCardsHtml(discoverList(),true,true)');
 assert.equal((html.match(/class="recipe-category"/g)||[]).length,new Set(list.map(x=>x.meal)).size);
 assert.equal((html.match(/class="card recipe-card" data-id=/g)||[]).length,list.length);
 for(const recipe of list)assert.equal(html.split('data-id="'+recipe.id+'"').length-1,1);
 a.run('ui.meal="drink"');const drinks=a.run('recipeCardsHtml(discoverList(),true,true)');
 assert.equal((drinks.match(/class="recipe-category"/g)||[]).length,1);assert.ok(drinks.includes('Drink <span>8 recipes'));
});

test('canceling a meal edit preserves saved preparation and all other records',()=>{
 const controls=chefControls(),a=app('chef',chefState(),{document:controls.document});a.run('wireEvents();renderPlanner=()=>{};openPreparationEditor("b01",localDateKey(),null)');
 const before=a.records.get('chef:state');controls.nodes.get('#prep-days').value='2';controls.nodes.get('#prep-per-day').value='3';controls.nodes.get('#prep-cancel').emit('click');assert.equal(controls.nodes.get('#prep-dialog').open,false);assert.equal(a.records.get('chef:state'),before);assert.equal(a.writes.length,0);
});

 test('Chef preserves a corrupt record and exports its original bytes for recovery',()=>{
 const a=app('chef',chefState(),{raw:'{broken-chef-record'});assert.equal(a.run('chefRecord.blocked'),true);assert.equal(a.run('setState({favourites:{b02:true}})'),false);assert.equal(a.records.get('chef:state'),'{broken-chef-record');assert.equal(a.run('chefRecord.recovery().originalRaw'),'{broken-chef-record');assert.match(a.messages.at(-1),/could not be read/);
 });
 test('Chef merges a stale rating with another tab’s favourite and refuses competing ratings',()=>{
 const a=app('chef',chefState());const remote={...chefState(),favourites:{b01:true,b02:true}};a.records.set('chef:state',JSON.stringify(remote));assert.equal(a.run('setState({ratings:{b01:4,b02:5}})'),true);assert.equal(a.json('state').favourites.b02,true);
 a.records.set('chef:state',JSON.stringify({...a.json('state'),ratings:{b01:4,b02:2}}));assert.equal(a.run('setState({ratings:{b01:4,b02:3}})'),false);assert.equal(JSON.parse(a.records.get('chef:state')).ratings.b02,2);assert.equal(a.run('chefRecord.pending.ratings.b02'),3);
 });

test('Packed lunches scale one preparation and leave later meal slots available',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  a.run("const d={...daysPlan('kitchen-crispy-gnocchi',planningStart(),1,2),lunchPortions:2};savePreparation(d)");
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),1);
  assert.equal(a.run('preparationFactor(allPreparations()[0])'),2);
  assert.match(a.run('groceryExport()'),/shelf-stable potato gnocchi — 700 g/);
  assert.equal(a.run('validPreparation({...d,lunchPortions:-2})'),false);
  assert.equal(a.run('validPreparation({...d,lunchPortions:499})'),false);
  const reopened=app('chef',JSON.parse(a.records.get('chef:state')));
  assert.equal(reopened.run('cookingPortions(allPreparations()[0])'),4);
  assert.equal(reopened.writes.length,0);
});

test('A dinner menu saves once, skips occupied nights, and counts lunch groceries once',()=>{
  const a=app('chef',{...chefState(),plan:{},checked:{}});
  a.run('const dates=planningDays().slice(0,3).map(d=>d.date)');
  assert.equal(a.run('saveDinnerMenu(dinnerMenus[0],[dates[0],dates[0],dates[1]],true)'),false);
  assert.equal(a.writes.length,0);
  assert.equal(a.run('saveDinnerMenu(dinnerMenus[0],dates,true)'),true);
  assert.equal(a.run('allPreparations().length'),3);
  assert.equal(a.run('weekMeals().filter(x=>x.entry).length'),3);
  assert.equal(a.run('allPreparations().reduce((n,p)=>n+cookingPortions(p),0)'),12);
  assert.match(a.run('packedLunch(dates[1])'),/Maple-miso chicken/);
  assert.match(a.run('groceryExport()'),/cabbage slaw mix — 550 g/);
  const snapshot=a.json('state');
  assert.equal(a.run('saveDinnerMenu(dinnerMenus[1],dates,false)'),false);
  assert.deepEqual(a.json('state'),snapshot);
  assert.equal(a.run('undoPlan()'),true);
  assert.equal(a.run('allPreparations().length'),0);
  assert.equal(a.run('saveDinnerMenu(dinnerMenus[1],dates,false)'),true);
  assert.equal(a.run('allPreparations().reduce((n,p)=>n+cookingPortions(p),0)'),6);
  assert.equal(a.run('packedLunch(dates[1])'),'');
});

test('Each weeknight dinner has a distinct photo, instructions and a packed lunch plan',()=>{
  const a=app('chef',chefState());
  const dishes=a.json('kitchenRecipes.map(({id})=>({id,meal:BY_ID[id].meal,steps:BY_ID[id].steps.length,photo:kitchenPhoto(id),lunch:kitchenNotes[id][3]}))');
  assert.equal(dishes.length,48);
  assert.equal(new Set(dishes.map(d=>d.photo)).size,48);
  for(const dish of dishes){
    assert.equal(dish.meal,'dinner');
    assert.ok(dish.steps>=3&&dish.lunch.trim(),dish.id);
    const bytes=readFileSync(new URL('../../'+dish.photo,import.meta.url));
    assert.equal(bytes.subarray(8,12).toString(),'WEBP',dish.id);
  }
});

test('New menus consolidate shared ingredients and scale down without lunches',()=>{
  const menus=[
    ['Lime & chipotle','frozen corn','500 g','250 g'],
    ['Thai basil & lime','green beans','500 g','250 g'],
    ['Bistro nights','baby potatoes','1500 g','750 g'],
    ['Italian favourites','fresh basil','30 g','15 g'],
    ['Gochujang & sesame','gochujang','3 tbsp','1 1/2 tbsp'],
    ['Harissa & mint','small flatbreads','8','4'],
    ['Dijon & sourdough','sourdough bread','440 g','220 g'],
    ['Cilantro & lime','small corn tortillas','20','10'],
    ['Mint, lime & masala','plain Greek yoghurt','500 g','250 g'],
    ['Spanish pantry','drained roasted red peppers','500 g','250 g'],
    ['Miso, katsu & trout','dry jasmine rice','480 g','240 g'],
    ['Dill & lemon','feta','250 g','125 g']
  ];
  const additions=new Set();
  for(const [name,ingredient,full,half] of menus){
    const a=app('chef',{...chefState(),plan:{},checked:{}});
    a.run('const menu=dinnerMenus.find(m=>m.name==='+JSON.stringify(name)+'),dates=planningDays().slice(0,3).map(d=>d.date)');
    assert.equal(a.run('dinnerMenus.length'),15);
    for(const id of a.json('menu.ids'))additions.add(id);
    for(const lunches of [true,false]){
      assert.equal(a.run('saveDinnerMenu(menu,dates,'+lunches+')'),true);
      assert.equal(a.run('allPreparations().length'),3);
      assert.equal(a.run('allPreparations().reduce((sum,p)=>sum+(p.lunchPortions||0),0)'),lunches?6:0);
      const items=a.json('groceryList().flatMap(group=>group.items)');
      assert.deepEqual(items.filter(x=>x.n===ingredient).map(x=>x.q),[lunches?full:half]);
      if(ingredient==='frozen corn')assert.deepEqual(items.filter(x=>/^limes?$/.test(x.n)).map(x=>x.q),[lunches?'5':'2 1/2']);
      assert.equal(a.run('undoPlan()'),true);
    }
  }
  assert.equal(additions.size,36);
});

test('The dessert shelf keeps new dishes out of dinner picks and packed lunches',()=>{
  const a=app('chef',chefState());
  const sweets=a.json('dessertRecipes');
  assert.equal(sweets.length,25);
  assert.equal(new Set(a.json('[...dessertRecipes,...kitchenRecipes].map(d=>kitchenPhoto(d.id))')).size,73);
  assert.equal(a.run('featureChoices("dinner").every(x=>x.meal==="dinner")'),true);
  assert.equal(a.run('featureChoices("dessert").every(x=>x.meal==="dessert")'),true);
  assert.equal(a.run('newDinners.length'),24);
  assert.equal(a.run('newDinners.every(x=>x.servings===4&&dinnerMenus.filter(m=>m.ids.includes(x.id)).length===1)'),true);
  for(const d of sweets){
    assert.equal(d.meal,'dessert');
    assert.ok(d.steps.length>=3&&d.intro&&d.servings>=2&&d.time>0);
    const photo=a.run('kitchenPhoto('+JSON.stringify(d.id)+')');
    assert.equal(readFileSync(new URL('../../'+photo,import.meta.url)).subarray(8,12).toString(),'WEBP');
  }
  assert.equal(a.run('[...newDinners,...dessertRecipes].every(d=>BY_ID[d.id].ingredients.every(i=>CATS.some(([c])=>c===i.c)&&parseQty(i.q)?.n>0))'),true);
  a.run('ui.source="kitchen"');assert.equal(a.run('discoverList().length'),48);
  a.run('ui.source="sweets"');assert.equal(a.run('discoverList().length'),22);
  assert.equal(a.writes.length,0);
});

test('Plan dessert beside dinner, halve it for two, then undo only the dessert',()=>{
  const controls=chefControls(),a=app('chef',{...chefState(),plan:{}},{document:controls.document});
  a.run('wireEvents();savePreparation({...daysPlan("kitchen-gochujang-pork",planningStart(),1,2),lunchPortions:2});openPreparationEditor("sweet-maple-chomeur",planningStart(),null)');
  assert.equal(controls.nodes.get('#prep-lunch-field').hidden,true);
  assert.equal(controls.nodes.get('#prep-with-lunch').hidden,true);
  assert.equal(a.run('preparationFactor(preparationDraft())'),0.5);
  controls.nodes.get('#prep-form').emit('submit');
  assert.equal(a.run('mealAt(ui.weekStart,"dessert").recipe.id'),'sweet-maple-chomeur');
  assert.equal(a.run('cookingPortions(mealAt(ui.weekStart,"dinner").prep)'),4);
  assert.equal(a.run('cookingPortions(mealAt(ui.weekStart,"dessert").prep)'),2);
  assert.match(a.run('groceryExport()'),/pork tenderloin/);
  assert.match(a.run('groceryExport()'),/maple syrup/);
  assert.equal(a.run('undoPlan()'),true);
  assert.equal(a.run('mealAt(ui.weekStart,"dessert")'),null);
  assert.equal(a.run('mealAt(ui.weekStart,"dinner").recipe.id'),'kitchen-gochujang-pork');
});

test('Brioche pudding and anglaise scale separately and share groceries',()=>{
  const a=app('chef',{...chefState(),plan:{}});
  a.run('ui.search="creme anglaise"');
  assert.ok(a.run('discoverList().some(x=>x.id==="sweet-brioche-anglaise")'));
  const dish='BY_ID["sweet-brioche-anglaise"]';
  const html=a.run('ingredientRows('+dish+',"prep",2)');
  assert.match(html,/Bread pudding.*220 g day-old brioche.*2 large eggs.*240 ml whole milk/);
  assert.match(html,/Vanilla crème anglaise.*200 ml whole milk.*4 large egg yolks/);
  assert.match(a.run('ingredientRows('+dish+',"prep",0.5)'),/1 large egg yolk</);
  a.run('savePreparation(daysPlan("sweet-brioche-anglaise",planningStart(),1,2))');
  const list=a.run('groceryExport()');
  for(const item of ['large eggs','whole milk','whipping cream','vanilla bean paste']){
    assert.equal(list.split(item).length,2);
  }
  assert.match(list,/fine salt . 1\/8 tsp/);
  assert.equal(a.run('groceryQuantity({n:"large eggs",qs:[{n:0.5},{n:1}],q:"1 1/2"})'),'2');
  assert.match(list,/3 large eggs|large eggs[^\n]*3/);
  assert.match(list,/220 ml whole milk|whole milk[^\n]*220 ml/);
  assert.match(list,/100 ml whipping cream|whipping cream[^\n]*100 ml/);
});

test('Dessert classics lead suggestions without removing previous desserts or saved plans',()=>{
  const saved={...chefState(),plan:{mon:{dessert:'sweet-banana-miso'}},favourites:{'sweet-banana-miso':true,s16:true}};
  const a=app('chef',saved);
  const classics=a.json('dessertClassics');
  assert.equal(classics.length,22);
  assert.equal(a.run('RECIPES.filter(x=>x.meal==="dessert").length'),115);
  assert.equal(a.run('new Set(dessertClassics.map(d=>kitchenPhoto(d.id))).size'),22);
  assert.deepEqual(a.json('state.plan'),saved.plan);
  assert.deepEqual(a.json('state.favourites'),saved.favourites);
  assert.ok(a.run('classicDessertIds.has("sweet-brioche-anglaise")&&classicDessertIds.has("s16")'));
  assert.ok(a.run('featureChoices("dessert").every(x=>classicDessertIds.has(x.id))'));
  for(const d of classics){
    assert.equal(d.meal,'dessert');
    assert.equal(d.steps.length,d.stepTitles.length,d.name);
    assert.ok(d.intro&&d.ingredients.length&&d.time>=5&&d.servings>=2,d.name);
    const path=a.run('kitchenPhoto('+JSON.stringify(d.id)+')');
    assert.equal(readFileSync(new URL('../../'+path,import.meta.url)).subarray(8,12).toString(),'WEBP');
  }
  assert.ok(a.run('plannerRecipes("dessert").slice(0,22).every(x=>classicDessertIds.has(x.id))'));
  assert.ok(a.run('plannerRecipes("dessert",{...pickerDefaults(),search:"miso caramel"}).some(x=>x.id==="sweet-banana-miso")'));
  a.run('ui.meal="dessert";ui.search="pouding chomeur"');
  assert.ok(a.run('discoverList().some(x=>x.id==="sweet-maple-chomeur")'));
  assert.equal(a.writes.length,0);
});

test('Classic recipes scale for two and keep water off the grocery list',()=>{
  const a=app('chef',{...chefState(),plan:{}});
  const toffee=a.run('ingredientRows(BY_ID.s16,"prep",2/8)');
  assert.match(toffee,/6 tbsp dates/);
  assert.match(toffee,/4 tsp butter/);
  assert.match(toffee,/5 tbsp flour/);
  assert.match(a.run('ingredientRows(BY_ID.s10,"prep",2/16)'),/19 g beaten egg/);
  assert.match(a.run('ingredientRows(BY_ID["sweet-butter-tarts"],"prep",2/6)'),/17 g beaten egg/);
  a.run('savePreparation(daysPlan("sweet-fudge-cake",planningStart(),1,2))');
  assert.match(a.run('cardHtml(BY_ID["sweet-fudge-cake"],false)'),/boiling water/);
  assert.doesNotMatch(a.run('groceryExport()'),/boiling water/);
  assert.match(a.run('groceryExport()'),/cocoa powder/);
  assert.ok(a.run('Object.values(fillWeek({})).every(day=>classicDessertIds.has(day.dessert))'));
});

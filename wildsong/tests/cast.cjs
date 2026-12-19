// Run from any directory with node wildsong/tests/cast.cjs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const {art}=JSON.parse(read('art-index.json'));
const frame={},S={flags:{},crests:0},context=vm.createContext({
 S,placeCast:()=>false,$:()=>frame,img:(id,cls)=>'<img class="'+cls+'" src="'+id+'">'
});
for(const f of ['story.js','cast.js','spirits.js','travellers.js'])vm.runInContext(read(f).toString(),context,{filename:f});
const {portrait,roomFigure}=vm.runInContext('({portrait,roomFigure})',context);
assert.equal(vm.runInContext('castNames[22]',context),'Navigator Rhea');
const heard=[];
Object.assign(context,{ctx:{},sound:false,seaScore:{fx:(...args)=>heard.push(args)}});
context.fieldCue('paper');assert.equal(heard.length,0);
context.sound=true;
for(const material of ['paper','water','wood','metal','latch','gate'])context.fieldCue(material);
assert.deepEqual(heard.map(a=>a[0]),['sand','water','block','anvil','block','anvil','clash','water']);
assert(heard.every(([,frequency,duration])=>frequency===0&&duration<=.52));
context.sound=false;
const allPortraits=new Set();
for(let id=0;id<=83;id++){
 if(id>0&&id<4)continue;
 const icon=portrait(id);
 assert.match(icon,/^(?:players|faces)\//);
 assert(art[icon],icon);
 assert.equal(context.storyPortrait(id,'',{expression:'open'}),icon);
 const preview=context.versusArt(id);
 assert(art[preview.match(/src="([^"]+)"/)[1]],preview);
 if(id>=4){
  assert.equal(roomFigure(id),'<img src="travellers/'+id+'.webp" alt="">');
  assert(art['travellers/'+id+'.webp'],'full figure '+id)
 }
 allPortraits.add(icon)
}
assert.equal(allPortraits.size,81);
for(const id of [8,9,11,12,13,14,27,29,43]){
 const poses=['open','resolved','hurt','laughing'].map(expression=>context.storyPortrait(id,'',{expression}));
 assert.equal(new Set(poses).size,4,'Duplicate expression on actor '+id);
 for(const name of poses)assert(art[name],name)
}
for(const id of [0,4,5,10,15,18]){
 const poses=new Set();
 for(const expression of ['open','guarded','hurt','angry','laughing','resolved']){
  const name=context.storyPortrait(id,'',{expression},2);
  assert(art[name],name);
  poses.add(name)
 }
 assert.equal(poses.size,6,'Duplicate expression on actor '+id)
}
for(let n=1;n<=49;n++){
 const url=vm.runInContext("playerArt",context)(n),[pack,offset,size]=art[url];
 const bytes=read(pack).subarray(offset,offset+size);
 assert.equal(bytes.length,size,url);assert.equal(bytes.toString('ascii',8,12),'WEBP',url)
}
for(const id of [48,57,66,75,50]){
 const moods=['open','hurt','laughing'];
 if(id!==50)moods.push('resolved');
 const poses=moods.map(expression=>context.storyPortrait(id,'',{expression},2));
 assert.equal(new Set(poses).size,moods.length);
 for(const name of poses)assert(art[name],name)
}
assert.equal(context.storyPortrait(9,'It landed in a fruit stand.',{},2),'faces/9-3.webp');
assert.equal(context.storyPortrait(57,'His chart case washed up empty.',{},2),'players/38.webp');
assert.equal(context.storyPortrait(57,'Even toast.',{},2),'faces/57-0.webp');
assert.equal(context.storyPortrait(27,'',{},2),'faces/27-0.webp');
assert.equal(context.storyPortrait(50,'I baked twelve buns the night the Lark sailed.',{},2),'players/46.webp');
assert.equal(context.storyPortrait(10,'It took the whole crossing.',{},2),'players/22.webp');
assert.equal(context.storyPortrait(4,'',{mood:2},2),'faces/4-2.webp');
assert.equal(context.storyPortrait(81,'',{},2),'faces/81-0.webp');
assert.match(context.actorPicture(69,portrait(69)),/data-west/);
assert.doesNotMatch(context.actorPicture(66,portrait(66)),/data-west/);
for(const id of [null,0,4,5,15,50,57,66,75]){
 context.stageFaces(id,{partner:4},2,'',{});
 assert.match(frame.className,/withPartner/);assert.match(frame.innerHTML,/scenePet/);
 context.stageFaces(id,{},2,'',{});
 assert.doesNotMatch(frame.className,/withPartner/)
}
S.crests=8;S.flags.coda=1;
assert.equal(context.storyPortrait(4,'',{},2),'players/7.webp');
assert.equal(context.storyPortrait(5,'',{},2),'players/20.webp');
assert.equal(context.storyPortrait(15,'',{},2),'players/32.webp');
assert.equal(context.storyPortrait(18,'',{},2),'players/30.webp');
const seams=new Set();
for(const expression of ['open','guarded','hurt','angry','laughing','resolved']){
 const hero=context.storyPortrait(0,'',{expression},2);
 const stitched=context.actorPicture(0,hero);
 assert.equal((stitched.match(/stroke-width="4.6"/g)||[]).length,8);
 seams.add(stitched.match(/<svg.*<\/svg>/)[0]);
 assert(!context.actorPicture(4,portrait(4)).includes('<svg'))
}
assert.equal(seams.size,6);
console.log('Cast passed. 81 portraits, 80 full figures, Keeper reactions, hero scarf, partners and postgame costumes.');
// The pier lamp, compass and basket work with deferred, decoded and
// reused sprites. A portrait's second load must not equip it twice.
{
 let loaded,draws=0;
 const brush=new Proxy({}, {get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>{draws++}});
 const env={document:{addEventListener(type,listener){assert.equal(type,'load');loaded=listener},
  createElement(type){assert.equal(type,'canvas');return {getContext:()=>brush,toDataURL:()=> 'data:image/png;base64,AA=='}}},Path2D:class {arc(){}}};
 const gear=vm.runInNewContext(read('cast.js').toString()+'\nfieldGear',env);
 for(const n of [22,46,54])for(const url of ['travellers/'+n+'.webp','faces/'+n+'-0.webp']){
  const target={src:url,naturalWidth:0,naturalHeight:0,getAttribute(){return this.src}};
  assert.equal(gear.equip(target,url),target);
  target.naturalWidth=280;target.naturalHeight=330;
  const before=draws,art=gear.equip(target,url);
  assert(draws>before+15);assert.equal(art.naturalWidth,280);assert.equal(art.naturalHeight,330);
  const done=draws;assert.equal(gear.equip(target,url),art);
  loaded({target});assert(target.src.startsWith('data:image/'));loaded({target});assert.equal(draws,done)
 }
 const untouched={naturalWidth:345};
 for(const name of ['players/46.webp','roster/22.webp','faces/14-0.webp','cards/54.webp','travellers/w2.webp'])assert.equal(gear.equip(untouched,name),untouched)
}

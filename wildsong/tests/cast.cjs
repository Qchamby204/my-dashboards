// Run from any directory with node wildsong/tests/cast.cjs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const {art}=JSON.parse(read('art-index.json'));
const frame={},S={flags:{},crests:0},context=vm.createContext({
 S,placeCast:()=>false,$:()=>frame,img:(id,cls)=>'<img class="'+cls+'" src="'+id+'">',
 portrait:id=>'actor-'+id
});
for(const f of ['cast.js','spirits.js'])vm.runInContext(read(f).toString(),context,{filename:f});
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
for(const id of [48,57,66,75,50,29,43]){
 assert(art[context.storyPortrait(id,'',{expression:'open'},2)])
}
assert.equal(context.storyPortrait(27,'',{},2),'faces/27-0.webp');
assert.equal(context.storyPortrait(50,'I baked twelve buns the night the Lark sailed.',{},2),'players/46.webp');
assert.equal(context.storyPortrait(10,'It took the whole song.',{},2),'players/22.webp');
assert.equal(context.storyPortrait(4,'',{mood:2},2),'faces/4-2.webp');
assert.equal(context.storyPortrait(81,'',{},2),'actor-81');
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
assert.equal((context.actorPicture(0,'faces/0-0.webp').match(/stroke-width="4.6"/g)||[]).length,8);
console.log('Cast passed. Six expressions per lead, 49 packaged frames, regional leads, Kip and Fenn, solo partners and postgame costumes.');

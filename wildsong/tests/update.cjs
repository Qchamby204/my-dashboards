// A launch from a previous cached release can update without closing a save.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const entry='./?v='+require('node:crypto').createHash('sha256').update(read('index.html')).digest('hex').slice(0,12);
const root='https://example.org/my-dashboards/wildsong/';
const events={},prior=new Map(),cache=new Map(),removed=[];
const assets=['art/world-old.zip','main.js?v=f00ba4','index.html','main.js?v=old','unused.webp'];
for(const file of assets)prior.set(root+file,'resource '+file);
let skipped=0,claimed=0;
const worker={registration:{scope:root},clients:{claim:async()=>claimed++},
 skipWaiting:async()=>skipped++,addEventListener:(key,fn)=>events[key]=fn};
const context={URL,self:worker,GAME:{files:['main.js?v=f00ba4','index.html'],packs:{'art/world-old.zip':[]},version:'new'},
 importScripts(){},caches:{
  keys:async()=>['other-cache','wildsong:/my-dashboards/wildsong/:old'],
  open:async n=>n.endsWith(':old')?{keys:async()=>[...prior.keys()].map(url=>({url})),match:async req=>prior.get(req.url)}:{put:async(req,v)=>cache.set(req.url,v)},
  delete:async name=>removed.push(name)
 }};
vm.runInNewContext(read('sw.js'),context);
async function verify(){
 let active;
 const send=url=>events.message({source:{url},ports:[],data:{type:'wildfront-launch'},waitUntil:p=>active=p});
 send('https://example.org/different-app/play.html');send(root);assert.equal(skipped,0);
 send(root+'play.html');await active;assert.equal(skipped,1);
 send(root+'legends.html');await active;assert.equal(skipped,2);
 send(root+'arena.html');await active;assert.equal(skipped,3);
 send(root+'cup.html');await active;assert.equal(skipped,4);
 send(root+'sub/playtime.html');send(root+'sub/showdown.html');send(root+'sub/spar.html');send(root+'sub/legends.html');send('https://example.org/legends.html');send(root+'sub/arena.html');send(root+'sub/cup.html');assert.equal(skipped,4);
 send(root+'playtime.html');await active;assert.equal(skipped,5);
 send(root+'spar.html');await active;assert.equal(skipped,6);
 send(root+'showdown.html');await active;assert.equal(skipped,7);
 send(root+'sub/squall.html');assert.equal(skipped,7);
 send(root+'squall.html');await active;assert.equal(skipped,8);
 send(root+'sub/cinema.html');assert.equal(skipped,8);
 send(root+'cinema.html');await active;assert.equal(skipped,9);
 send(root+'sub/harbour.html');assert.equal(skipped,9);
 send(root+'harbour.html');await active;assert.equal(skipped,10);
 send(root+'sub/camp.html');assert.equal(skipped,10);
 send(root+'camp.html');await active;assert.equal(skipped,11);
 send(root+'sub/captains.html');assert.equal(skipped,11);
 send(root+'captains.html');await active;assert.equal(skipped,12);
 send(root+'sub/trailrun.html');assert.equal(skipped,12);
 send(root+'trailrun.html');await active;assert.equal(skipped,13);
 events.activate({waitUntil:p=>active=p});await active;
 assert.equal(claimed,1);assert.deepEqual(removed,['wildsong:/my-dashboards/wildsong/:old']);
 assert.deepEqual([...cache.keys()],assets.slice(0,2).map(k=>root+k));
 for(const launcher of ['trailrun.html','captains.html','play.html','legends.html','arena.html','cup.html','playtime.html','spar.html','showdown.html','squall.html','cinema.html','harbour.html','camp.html'])for(const state of ['no-worker','installed','waiting','offline']){
  const page=read(launcher).split('<script>')[1].split('</script>')[0];
  let target='',applied=false;
  const latest={state:'installed',addEventListener:(event,fn)=>latest.onchange=fn,postMessage(msg){
   assert.equal(msg.type,'wildfront-launch');applied=true;latest.state='activated';latest.onchange()
  }};
  const reg={active:{scriptURL:root+'sw.js'},scope:root,update:async()=>{},waiting:state==='waiting'?latest:null};
  const sw={controller:state!=='no-worker',getRegistration:async()=>reg};
  vm.runInNewContext(page,{URL,navigator:{serviceWorker:sw,onLine:state!=='offline'},setTimeout:()=>{},location:{href:root+launcher,replace:x=>target=x}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(target,launcher==='trailrun.html'?entry+'#trailrun':launcher==='captains.html'?entry+'#captains':launcher==='camp.html'?'./#camp':launcher==='harbour.html'?'./#harbour':launcher==='cinema.html'?'./#cinema':launcher==='squall.html'?'./#squall':launcher==='showdown.html'?'./#showdown':launcher==='spar.html'?'./#spar':launcher==='playtime.html'?'./#playtime':launcher==='play.html'?'./':launcher==='cup.html'?'./#cup':launcher==='arena.html'?'./#arena':'./#legends/276');assert.equal(applied,state==='waiting')
 }
 console.log('Fresh start, cached launch, update, scoped resource reuse and offline return passed.')
}
verify().catch(e=>{console.error(e);process.exitCode=1});

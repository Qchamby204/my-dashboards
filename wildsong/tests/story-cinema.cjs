// Play and interrupt the very same reel callbacks used by the vault, crest
// and lighthouse scenes. Playback advances on a fake animation clock.
const {environment,settled}=require('./squall.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function verify(){
 const env=environment(),{S,el,c,get,at}=env;
 const library=get('storyCinema'),features=new Set(),tracks=new Set();
 assert(library.unlocked(0)&&library.unlocked(1)&&!library.unlocked(2)&&!library.unlocked(17));
 const first=library.feature(0);assert.equal(first.duration,40);
 let duration=first.duration;
 for(let k=1;k<=17;k++){
  const i=(k-1)>>1,type=k===17?'home':k%2?'discovery':'memory';
  S.i=Math.min(i,7);S.crests=S.i;
  if(i<8){
   if(k>1)assert.equal(library.unlocked(k),false);
   S.flags['deep'+i]=1;assert(library.unlocked(1+2*i));
   S.crests=i+1;assert(library.unlocked(k))
  }else{
   S.crests=8;assert(!library.unlocked(k));S.flags.coda=1;assert(library.unlocked(k))
  }
  for(let j=0;j<2;j++){
   S.chapter[S.i]={choice:j};S.firstPassage=j;
   const before=JSON.stringify(S),film=library.feature(k);
   assert.equal(library.choice(k),j);
   assert.notDeepEqual(film.lines,library.feature(k,1-j).lines);
   features.add(film.title);tracks.add(film.score);
   assert(fs.statSync(path.join(__dirname,'..',film.score)).size>100000);
   assert.equal(film.duration,k===17?36:k%2?24:12);
   if(!j)duration+=film.duration;
   const art=Object.fromEntries(Object.keys(film.assets).map(key=>[key,{width:480,height:420}]));
   for(const [w,h] of [[320,568],[390,844],[844,390],[1363,936]]){
    c.canvas={width:w,height:h};
    for(let second=0;second<film.duration;second+=4){
     for(const t of [second,second+2.5,second+3.99]){
      film.draw(c,art,t,w,h,false);
      assert.equal(env.depth,0)
     }
     film.draw(c,art,second,w,h,true);assert.equal(env.depth,0)
    }
   }
   for(const reachedEnd of [true,false]){
    const prev=env.restored;
    get("chapterSound=true;reel={n:0,rows:[[1,'before'"+(j?",{bg:'scenes/scarf.webp'}":'')+"],[2,'after']],opts:{feature:'"+type+"'}}");
    assert(get('storyCinema.story(reel)'));await settled();assert(env.dialog.open);
    assert.equal(env.dialog['aria-label'],film.title);
    assert(get('crossingCinema.active()'));assert(!el('.filmBar').hidden);
    at(1050);el('.filmPause').onclick();at(5000);
    assert(el('input').value<1.1);el('input').value=film.duration-1;el('input').oninput();
    assert.equal(el('.filmRead').textContent,film.cue(film.duration-1).slice(1).filter(Boolean).join('. '));
    if(reachedEnd){el('.filmPause').onclick();at(1100)}else el('.filmExit').onclick();
    assert(!get('crossingCinema.active()'));
    assert.equal(env.restored,prev+1);assert.equal(get('reel.n'),reachedEnd&&type!=='memory'&&!j?1:0);
    assert.equal(JSON.stringify(S),before)
   }
  }
 }
 assert.equal(duration,364);assert.equal(tracks.size,17);assert.equal(features.size,17);
 const cold=environment(true);
 cold.get("reel={n:0,rows:[[1,'before'],[2,'after']],opts:{feature:'home'}};storyCinema.story(reel)");
 await settled();assert.equal(cold.restored,1);assert.equal(cold.get('reel.n'),0);
 console.log('All 17 new films passed both routes, frame sampling in four layouts, pause, seek, completion, skip, spoiler rules, save isolation and offline recovery.')
}
verify().catch(e=>{console.error(e);process.exitCode=1})

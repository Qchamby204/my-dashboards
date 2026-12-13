'use strict';
const skyNames=['Honey Heights','Cradle Oak','The Rain Ladder','Walking House','Foxfire Rise'];
// Each platform is a location in both trees. Bits 1 and 2 mean day and storm.
// Memories are positions in the two-layer graph, with 15 added for the past.
const skyEdges=Array.from({length:15},(_,n)=>[1,3].filter(d=>n+d<15&&Math.abs(n%3-(n+d)%3)<=1).map(d=>[n,n+d])).flat();
const skyTrails=[
 ['3312231222311012130331',[4,10,8],[9,17,21],7],
 ['1331112322323111311003',[10,5,6],[18,8,15],0],
 ['2230132123330013313303',[9,7,5],[23,3,26],4],
 ['2233310112300023101323',[7,3,11,5],[12,17,21],3],
 ['0323001132201211122231',[6,8,10,4],[29,0,20],4]
];
const skyAccess=k=>k===4?!!grove().medal:k===3?!!grove().gate:!!(grove().jobs&1<<k);
const skyMark=(k,p)=>skyTrails[k][2].indexOf(p);
const skyRing=(k,p)=>skyTrails[k][1].includes(p%15);
function skyPaths(k,p){
 const era=+(p>=15),n=p%15,out=[];
 skyEdges.forEach(([a,b],i)=>{
  if((a===n||b===n)&&(+skyTrails[k][0][i]&(1<<era)))out.push((a===n?b:a)+era*15)
 });
 if(skyRing(k,p))out.push(n+15*(1-era));
 return out
}
const skyGain=(k,p)=>1<<skyMark(k,p)&7;
const skyHome=(p,b)=>p%15===1&&(b&3)===3;
// Stop the search on contact with the house, even when searching for a detour via the petal.
function skySolve(k,pos=13,bits=0,all=true){
 const queue=[{p:pos,b:bits,path:[]}],seen=new Set();
 for(let i=0;i<queue.length;i++){
  const {p,b,path}=queue[i],code=p+30*b;
  if(seen.has(code))continue;seen.add(code);
  if(skyHome(p,b)){if(!all||b===7)return path;continue}
  for(const q of skyPaths(k,p))queue.push({p:q,b:b|skyGain(k,q),path:[...path,q]})
 }
 return null
}
function skyList(){
 const f=grove();
 modal('Treetop trails','<div class="stack"><div class="fernCover wet"><h3>Two skies, one forest</h3></div>'+
 (f.route?btn('Continue • '+skyNames[f.route.k],'openSky()','primary'):'')+
 skyNames.map((name,k)=>{
  const locked=!skyAccess(k),record=f.records?.[k],par=skySolve(k).length;
  const hint=['Help Marla at Suncomb farm','Meet Sorrel at the nursery','Repair the mill with Etta','Follow Pipkin’s map to the Crown','Beat all five woodland trainers'][k];
  const info=record?'Best • '+record+' steps. Perfect • '+par:locked?hint:(k===4?'Bonus trail':'Collect two echoes')+' • Perfect in '+par;
  return '<button class="caseLine" '+(locked?'disabled':'onclick="startSky('+k+')"')+'><img alt="" src="fern/i'+skyTrails[k][3]+'.webp"><span>'+name+'<small>'+info+'</small></span>'+(record===par?ico('star'):f.clear&1<<k?ico('check'):'')+(k<4?petalIcon(f.petals&1<<k):ico('crest'))+'</button>'
 }).join('')+
 '<small>Perfect trails include both echoes and the petal, or the golden seed on Foxfire Rise. Replaying never erases a petal or a personal best.</small>'+
 btn('Grove journal','fernBook()','small')+'</div>',fernBook)
}
function petalIcon(on=true){
 return '<svg class="petalSeal '+(on?'held':'')+'" aria-label="'+(on?'Petal found':'Petal missing')+'" viewBox="0 0 32 32">'+[0,72,144,216,288].map(a=>'<path transform="rotate('+a+' 16 16)" d="M16 17 Q5 6 13 1 L16 4 L19 1 Q27 6 16 17Z"/>').join('')+'<circle cx="16" cy="16" r="3" fill="#ffde72"/></svg>'
}
function startSky(k){
 const f=grove();if(!atFern()||!skyAccess(k)||B)return;
 if(f.route?.k===k)return openSky();
 if(f.route)return modal('Another trail is open','<div class="stack"><p>Starting '+skyNames[k]+' will end your unfinished walk on '+skyNames[f.route.k]+'. All completed trails are safe.</p>'+btn('Continue '+skyNames[f.route.k],'openSky()','primary')+btn('Start '+skyNames[k],'beginTrail('+k+')','small')+'</div>',skyList);
 if(f.trained)return beginTrail(k);
 modal('Above the trees','<div class="stack"><div class="fernCover"><h3>'+skyNames[k]+'</h3></div><div class="trailHelp"><img src="walk/1.webp" alt=""><p>Tap a neighbouring island with a gold ring to cross a bridge.</p><img src="fern/i1.webp" alt=""><p>Stand on a cut stump to switch between today and the storm. Different bridges appear.</p><img src="fern/c6.webp" alt=""><p>Find both children’s echoes, then reach the house. Faint figures belong to the other time.</p>'+petalIcon()+'<p>Look for a hidden petal on the way. Use Hint for a step towards a perfect trip.</p></div>'+btn('Enter the canopy','beginTrail('+k+')','primary')+'</div>',fernBook)
}
function beginTrail(k){
 if(!atFern()||!skyAccess(k)||B)return;
 const f=grove();f.trained=1;
 f.route={k,p:13,era:0,bits:0,steps:0,history:[],hint:null};
 openSky()
}
let branchView;
function skyStop(){
 const f=grove();f.aloft=false;branchView=null;save();fernBook()
}
function forgetTrail(){const f=grove();delete f.route;f.aloft=false;branchView=null;save();skyList()}
function skyPause(){
 const f=grove(),r=f.route;if(!r)return;
 f.aloft=false;save();branchView=null;
 modal(skyNames[r.k],'<div class="stack"><div class="fernCover '+(r.era?'wet':'')+'"><h3>'+r.steps+' steps</h3></div><p>Touch a gold ring to cross. On a stump, change time to reveal new paths. Collect both echoes and reach the house. A faded figure is in the other time.</p><p>Leaving the canopy saves your exact position.</p>'+
 btn('Resume trail','openSky()','primary')+btn('Save and return to grove','skyStop()','sea')+btn('Start this trail over','resetSky()','small')+btn('End this attempt','forgetTrail()','small')+'</div>',openSky)
}
function resetSky(){const r=grove().route;if(r)beginTrail(r.k)}
function skyMessage(txt){$('skyHint').textContent=txt}
function skyHint(){
 const r=grove().route;if(!r)return;
 const best=skySolve(r.k,r.p,r.bits)||skySolve(r.k,r.p,r.bits,false);
 r.hint=best?.[0]??null;
 if(r.hint==null)return skyMessage('Undo a step to find another path.');
 const gap=r.hint-r.p;
 const wide=innerWidth>innerHeight;
 const dir=wide?{1:'down','-1':'up',3:'left','-3':'right'}:{1:'right','-1':'left',3:'down','-3':'up'};
 syncBranches(null,Math.abs(gap)===15?'Change time on this stump.':'Cross '+dir[gap]+' to the bright ring.')
}
function skyTime(){
 const r=grove().route;if(!r)return;
 if(!skyRing(r.k,r.p))return skyMessage('Find a stump with glowing rings to change time.');
 skyStep(r.p+(r.era?-15:15))
}
function skyStep(q){
 const f=grove(),r=f.route;
 if(!r||!f.aloft||!skyPaths(r.k,r.p).includes(q))return;
 if(branchView?.busy)return;
 const old=r.p,oldBits=r.bits;
 r.history.push([old,oldBits]);if(r.history.length>200)r.history.shift();
 r.steps++;r.p=q;r.era=Number(q>=15);r.bits|=skyGain(r.k,q);r.hint=null;
 const fresh=r.bits^oldBits;
 if(skyHome(q,r.bits)){
  // Save the completed crossing before any end-of-trail dialogue.
  return finishSky(r)
 }
 save();
 if(fresh)song(fresh===4?[587,740,880]:[392,523,659]);else if(Math.abs(q-old)===15)song(r.era?[587,440,330]:[330,440,587]);else tone(265+q%5*31,.14,.04);
 const phrase=fresh===1?'Linn’s echo found':fresh===2?'Kit’s echo found':fresh===4?r.k===4?'Golden seed found':'Pink petal found':null;
 syncBranches(old,phrase)
}
function undoSky(){
 const r=grove().route;if(!r?.history.length||branchView?.busy)return;
 const from=r.p;[r.p,r.bits]=r.history.pop();r.steps--;r.era=Number(r.p>=15);r.hint=null;save();syncBranches(from,'Back one step')
}
function finishSky(r){
 const f=grove(),{k,bits,steps}=r,first=!(f.clear&1<<k),petal=!!(bits&4),perfect=skySolve(k).length;
 const medal=petal&&steps===perfect&&f.records?.[k]!==perfect;
 const seeds=(first?6:2)+(petal?2:0)+(medal?4:0);
 f.clear=(f.clear||0)|1<<k;
 if(petal){
  if(k<4)f.petals=(f.petals||0)|1<<k;
  f.records??={};f.records[k]=Math.min(steps,f.records[k]||Infinity)
 }
 if(medal)S.items.prism+=2;
 if(k===4&&petal)f.pink=true;
 if(f.ending===2)f.pink=true;
 if(f.ending===1)f.honey=true;
 f.aloft=false;branchView=null;delete f.route;healAll();addSun(seeds);
 const award=medal?' A perfect trail earned two prism chimes.':'';
 const next=first&&k<4?()=>fernStory(6,lostVoices[k],k===3?pennTrial:fernBook,k===3?'Find Penn':'Keep the memory'):skyList;
 let note=petal?k===4?'Golden seed • Petal whistle ready.':'Pink petal kept • '+fernCount(f.petals)+' of 4.':'You can come back for the '+(k===4?'seed':'petal')+'.';
 if(first&&k===4)note+=' Pipkin signs the back of your Branch Medal. “Don’t tell Penn. I borrowed his best pen.”';
 msg(medal?'Perfect crossing':'Home in one piece','<div class="fernCover"><h3>'+skyNames[k]+'</h3></div><p class="mt">'+steps+' steps • '+seeds+' sunseeds. '+note+award+'</p><small>Your team is rested.'+(first?' You can ride between visited groves.':'')+'</small>',next,first&&k<4?'Look through the window':'Back to the trails')
}
function branchKey(e){
 const key=e.key.toLowerCase();
 if(e.altKey||e.ctrlKey||e.metaKey)return false;
 if(glade&&over.innerHTML.includes('fernPuzzle')){
  if(key==='z'||key==='h'){if(!e.repeat)key==='z'?gladeMove(-1):clueGlade();e.preventDefault();return true}
  return false
 }
 const r=S?.fern?.route;
 if(!r||!S.fern.aloft||!over.innerHTML.includes('skyWalk'))return false;
 const dir=['arrowleft','arrowup','arrowright','arrowdown','a','w','d','s'].indexOf(key)%4;
 if(dir<0&&!['z','h','t','escape',' '].includes(key)||key===' '&&e.target.matches('button'))return false;
 e.preventDefault();if(e.repeat)return true;
 if(dir>=0)skyStep(r.p+(innerWidth>innerHeight?[3,-1,-3,1]:[-1,-3,1,3])[dir]);
 else if(key==='escape')skyPause();else if(key==='z')undoSky();else if(key==='h')skyHint();else skyTime();
 return true
}

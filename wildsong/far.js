'use strict';
// The Lee: two islands past the last crossing. The words are in far-data.js,
// the pictures in far-art.js and the levels in far-levels.js.
//
// Everything saved lives in S.far. S.area is "far" while the crew is ashore
// and S.i stays on Sunspire, because older copies of the game accept only the
// islands 0 to 7. One of those opening this save lands safely at Sunspire and
// carries S.far along untouched.
const farWorld=(()=>{
 const far=()=>S.far,isle=()=>farIsles[S.far.isle],mark=k=>!!S?.far?.marks?.[k],set=k=>{S.far.marks[k]=1};
 const count=(...ks)=>ks.filter(mark).length;
 const ended=()=>mark('stood');
 const open=(d=S)=>!!d?.flags?.coda;
 const midTale=()=>!!S.tale&&!S.tale.done; // one story at a time
 let board=null,flats=new Set,other=new Set,gates=[],mine=null;

 // ---- saves ----
 function restore(d){
  const raw=d.far;
  if(!raw||typeof raw!=='object'||Array.isArray(raw)){delete d.far;if(d.area==='far'){d.area='coast';d.x=hubs[d.i]??32;d.y=42}return}
  const n=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0,marks={},won={};
  for(const [k,v] of Object.entries(raw.marks&&typeof raw.marks==='object'?raw.marks:{}))if(v&&/^[\w-]{1,24}$/.test(k))marks[k]=1;
  for(const [k,v] of Object.entries(raw.won&&typeof raw.won==='object'?raw.won:{}))if(/^[\w-]{1,24}$/.test(k)&&Number.isSafeInteger(v)&&v>0)won[k]=v;
  Object.assign(raw,{v:1,isle:n(raw.isle,farIsles.length-1),turn:n(raw.turn,1),port:n(raw.port,7),marks,won,start:Number.isSafeInteger(raw.start)&&raw.start>0?raw.start:0,
   names:Array.isArray(raw.names)?farNames.map(r=>r[0]).filter(k=>raw.names.includes(k)):[]});
  if(raw.landing)raw.landing=1;else delete raw.landing;
  // A crew that has grown past sixty has plainly been ashore.
  if(!raw.landing&&[...d.team,...d.reserve].some(m=>m.lv>60))raw.landing=1;
  if(d.area==='far'){
   if(!raw.landing||!d.flags?.coda){d.area='coast';d.x=hubs[d.i]??32;d.y=42}
   else{d.i=7;d.ride='';if(raw.isle===1&&!marks.hester)raw.isle=0}
  }
 }
 const lift=upgrade;
 upgrade=function(d){if(d)restore(d);return lift(d)};

 // ---- the board ----
 const inEllipse=([a,b,w,h],x,y,wob=0)=>((x-a)/w)**2+((y-b)/h)**2<1+wob;
 const flat=(x,y)=>onFar()&&flats.has(y*W+x);
 const stairs=()=>gates;
 const token=(x,y)=>{const q=isle();return q.rows[y-38]?.[x-q.hub[0]+12]||' '};
 function district(x=S.x,y=S.y){
  if(far().isle===0){
   if(y<13&&x>34&&x<58)return 5;if(y<26)return 3;
   if(x>70&&y>54)return 4;if(x>58)return 1;if(x<34)return 2;return 0
  }
  const s=isle().shell,r=Math.hypot((x-s.x)/s.rx,(y-s.y)/s.ry);
  if(r<s.crown)return 6;if(r<s.second)return 5;
  if(x>79&&y>65)return 3;if(x>79&&y<27)return 4;if(x<36&&y>63)return 2;if(x<=35&&y>36&&y<52)return 0;return 1
 }
 const key=()=>[far().isle,far().turn,mark('gang'),mark('second'),mark('crown'),mark('valeOut'),ended(),...isle().things.map(t=>mark(t[0]+far().isle))].join('/');
 function build(){
  const q=isle(),k=key();
  if(mine&&mine.owner===S&&mine.key===k&&mine.map===map){near=null;trailCache=null;return}
  vaultMode=false;W=q.W;H=q.H;trees=[];landmarks=[];thingsMap=new Map;water=[];near=null;flyOver=new Set;flats=new Set;other=new Set;gates=[];bridgeX=-99;zone='';
  map=Array.from({length:H},()=>Array(W).fill('~'));board=map;
  const seed=far().isle*37+5,noise=(x,y)=>.1*Math.sin(x*.43+y*.31+seed)+.1*Math.cos(x*.19-y*.57)+.08*rd(x+seed,y);
  const clear=new Set,busy=(x,y,w=1,h=1)=>{for(let a=-w;a<=w;a++)for(let b=-h;b<=1;b++)clear.add((y+b)*W+x+a)};
  const dry=far().turn?q.west:q.east,wet=far().turn?q.east:q.west;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const n=noise(x,y),land=q.lands.some(e=>inEllipse(e,x,y,n))||q.shell&&Math.hypot((x-q.shell.x)/q.shell.rx,(y-q.shell.y)/q.shell.ry)<1+n*.35;
   if(land)map[y][x]='.';
   else if([...q.east,...q.west].some(e=>inEllipse(e,x,y,n))){
    flats.add(y*W+x);if(wet.some(e=>inEllipse(e,x,y,n)))other.add(y*W+x);if(dry.some(e=>inEllipse(e,x,y,n)))map[y][x]='.'
   }
  }
  if(q.gang){const [a,b,t,u]=q.gang;for(let y=t;y<=u;y++)for(let x=a-6;x<=b+6;x++){map[y][x]=mark('gang')&&x>=45&&x<=47?'=':'~';flats.delete(y*W+x)}}
  // Tall grass, then paths over it.
  for(const [x,y,r] of q.meadows)for(let a=-r;a<=r;a++)for(let b=-1;b<=(r>2?1:0);b++)if(terrain(x+a,y+b)==='.'&&rd(x+a,y+b)>.1)map[y+b][x+a]='g';
  const pave=(x,y)=>{const k=terrain(x,y);if(k==='.'||k==='g')map[y][x]=':';clear.add(y*W+x)};
  function lane(pts){let [x,y]=pts[0];for(const [a,b] of pts)for(;;){pave(x,y);if(x===a&&y===b)break;if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y)}}
  q.roads.forEach(lane);
  if(q.ring){const s=q.shell,pts=[];for(let j=0;j<=40;j++){const a=j/40*Math.PI*2;pts.push([Math.round(s.x+Math.cos(a)*s.rx*q.ring),Math.round(s.y+Math.sin(a)*s.ry*q.ring)])}lane(pts)}
  // The shell steps up in plates. Its walls slide back as the moorings go.
  if(q.shell){
   const s=q.shell,R0=(x,y)=>Math.hypot((x-s.x)/s.rx,(y-s.y)/s.ry);
   for(const [level,up] of [[s.second,mark('second')],[s.crown,mark('crown')]]){
    const wall=[],door=(x,y)=>Math.abs(x-s.x)<=1||level===s.second&&Math.abs(y-s.y)<=1;
    for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)if(R0(x,y)<level&&dirs.some(([a,b])=>R0(x+a,y+b)>=level))wall.push([x,y]);
    for(const [x,y] of wall){
     clear.add(y*W+x);
     if(up&&door(x,y)&&!(level===s.crown&&y>s.y)){map[y][x]=':';gates.push([x,y]);for(const [a,b] of dirs)if('g.'.includes(terrain(x+a,y+b)))pave(x+a,y+b)}
     else map[y][x]='X'
    }
    // Only the faces that look south can be seen from the path below them.
    const face=(x,y)=>terrain(x,y)==='X'&&wall.some(([a,b])=>a===x&&b===y)&&R0(x,y+1)>=level;
    for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
     if(!face(x,y))continue;let n=1;while(n<5&&face(x+n,y))n++;
     if(n<2){trees.push({x,y,obj:10,w:1.7,h:1.5});continue}
     trees.push({x:x+(n-1)/2,y,w:n,h:1.3,obj:9,wall:n,town:true,left:!face(x-1,y),right:!face(x+n,y),seed:x+y*31});x+=n-1
    }
    for(const [x,y] of wall)if(terrain(x,y)==='X'&&!face(x,y)&&rd(x,y+3)>.35)trees.push({x,y,obj:10,w:1.25+rd(x,y)*.7,h:1.1+rd(y,x)*.6})
   }
   // Inner roads: one circuit of the second plate, one straight walk to the lamp.
   if(mark('second')){const pts=[];for(let j=0;j<=28;j++){const a=j/28*Math.PI*2;pts.push([Math.round(s.x+Math.cos(a)*s.rx*.36),Math.round(s.y+Math.sin(a)*s.ry*.36)])}lane(pts);
    for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])lane([[Math.round(s.x+a*s.rx*.35),Math.round(s.y+b*s.ry*.35)],[Math.round(s.x+a*s.rx*.8),Math.round(s.y+b*s.ry*.8)]])}
   if(mark('crown'))lane([[s.x,Math.round(s.y-s.ry*.35)],[s.x-3,s.y-3],[s.x-3,s.y],[s.x,s.y]].map(p=>p.map(Math.round)))
  }
  function thing(id,label,x,y,art,w=1.6,h=w,more={}){
   const p={id,label,x,y,w,h,obj:9,radius:0,...more};
   if(typeof art==='number'){p.who=true;p.obj=art;p.w=1.6;p.h=1.75}
   else if(art==='bell'){p.obj=25;p.w=2.3;p.h=2.3}
   else if(art==='winch')p.obj=21;
   else if(art==='wreck')p.obj=27;
   else if(art==='chest'){p.obj=11;p.dressing='chest'}
   else if(art==='lamphouse')p.townArt=['architecture','3-light'];
   else if(art)p.farArt=art;
   landmarks.push(p);thingsMap.set(id,p);busy(x,y,Math.max(1,Math.ceil(p.w*.4)),Math.ceil(p.h));
   map[y][x]='X';if(!':='.includes(terrain(x,y+1)))map[y+1][x]=terrain(x,y+1)==='~'?'=':':';
   return p
  }
  // The town, drawn from its plan.
  const tree='biomes'+treeKey(q.skin),decor=(x,y,dressing,w,h,more={})=>trees.push({x,y,obj:9,dressing,w,h,town:true,...more});
  const spots={};
  q.rows.forEach((row,v)=>[...row].forEach((ch,u)=>{
   const x=q.hub[0]-12+u,y=38+v,r=rd(x+3,y*1.7);if(ch===' ')return;
   flats.delete(y*W+x);clear.add(y*W+x);
   if(q.names[ch])spots[ch]=[x,y];
   map[y][x]=ch==='~'?'~':ch==='='?'=':ch===':'||q.names[ch]?':':'.f'.includes(ch)?'.':'X';
   if(ch==='T')decor(x,y,tree,2.9+r*.8,3.1+r*.9);
   else if(ch==='R')trees.push({x,y,obj:10,w:1.6,h:1.4});
   else if(ch==='L')decor(x,y,'lamp',1.15,2.4);
   else if(ch==='b')decor(x,y,'barrels',1.2,1.25);
   else if(ch==='f')decor(x+(r-.5)*.3,y,'flowers',1.5+r*.5,.95+r*.25)
  }));
  const people=new Set;
  for(const [ch,[id,label,actor]] of Object.entries(q.names)){
   const at=spots[ch];if(!at)continue;const [x,y]=at;
   if(actor){thing(id,label,x,y,actor);people.add(id);continue}
   if(id==='port'){thing(id,label,x,y,'',4.2,4.2);thingsMap.get(id).obj=12;continue}
   if(id==='bell0'){thing(id,label,x,y,'bell');continue}
   const big=id==='moot',p=thing(id,label,x,y,'',big?6.4:4.3,big?5.6:4);
   if(far().isle===0)p.farArt='hull-'+id;
   for(let d=-1;d<=1;d++)map[y][x+d]='X';
   trees=trees.filter(t=>!t.town||t.wall||t.y!==y||Math.abs(t.x-x)>1.6)
  }
  for(const [id,label,x0,y0,art,w,h] of q.things){
   let x=x0,y=y0;
   if(!present(id)){busy(x,y,1,1);if(terrain(x,y)==='g')map[y][x]='.';continue}
   if(id==='vale'&&far().isle===0&&mark('valeOut'))[x,y]=[82,43];
   if(id.startsWith('cache')&&mark(id+far().isle))continue;
   thing(id,label,x,y,art,w,h)
  }
  // Trainers stay off sand that is under water.
  q.trainers.forEach(([actor,x,y],n)=>{
   if(terrain(x,y)==='~'||q.shell&&!mark('second')&&Math.hypot((x-q.shell.x)/q.shell.rx,(y-q.shell.y)/q.shell.ry)<q.shell.second)return;
   thing('far'+n,castNames[actor],x,y,actor);thingsMap.get('far'+n).foe=n
  });
  // Plants. The flats keep only weed and stones.
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   const ch=terrain(x,y),at=y*W+x;
   if(ch==='g'){trees.push({x,y,obj:8,w:1.1,h:.88});continue}
   if(ch!=='.'||clear.has(at))continue;
   const r=rd(x*1.3+seed,y*2.1),edge=dirs.some(([a,b])=>terrain(x+a,y+b)==='~');
   if(flats.has(at)){if(r<.045){trees.push({x,y,obj:10,w:1.1+r*9,h:1+r*6});map[y][x]='X'}continue}
   if(r<(q.shell?.15:.13)+.07*Math.sin(x*.35+y*.21)||edge&&r<.4){
    const canopy=rd(y,x)>(far().isle?.25:.45),w=canopy?2.3+r*2:1.25+r;
    if(canopy)trees.push({x,y,obj:9,dressing:tree,w,h:w*1.12});else trees.push({x,y,obj:10,w,h:w*.86});
    map[y][x]='X'
   }else if(r>.9)trees.push({x,y,obj:9,dressing:'flowers',w:1.1,h:.72})
  }
  // Wildlife you can see before it sees you.
  const reach=flood();
  q.meadows.forEach(([x,y],n)=>{
   const pool=farPools[far().isle][district(x,y)],p={x,y};
   if(terrain(x,y)!=='g'||!reach.has(y*W+x)||landmarks.some(l=>Math.hypot(l.x-x,l.y-y)<2.6))return;
   Object.assign(p,{id:'roamerL'+n,mon:pool[0][(n+S.won+S.caught.length)%pool[0].length],w:1.5,h:1.45,label:'',radius:0,obj:0});
   landmarks.push(p);thingsMap.set(p.id,p)
  });
  if(!passable(S.x,S.y)||!reach.has(S.y*W+S.x))[S.x,S.y]=nearest(reach,S.x,S.y);
  ground=chart();mine={owner:S,key:k,map}
 }
 function present(id){
  if(far().isle===0){
   if(id.startsWith('nail'))return mark('hobAsk')&&!mark('hob')&&!mark(id);
   if(id==='kettle')return !mark('kettle');
   if(id==='gangway')return !mark('gang');
   return true
  }
  if(id==='vale')return mark('nan');
  if(id.startsWith('print'))return !ended()||!mark(id);
  if(id.startsWith('line'))return true;
  return true
 }
 function flood(x=isle().hub[0],y=isle().hub[1]){
  const seen=new Set([y*W+x]),list=[[x,y]];
  for(const [a,b] of list)for(const [u,v] of dirs){const p=a+u,q=b+v,k=q*W+p;if(p<0||q<0||p>=W||q>=H||seen.has(k)||'X~^'.includes(terrain(p,q)))continue;seen.add(k);list.push([p,q])}
  // The far flats are cut off from town but a crew may be standing on them.
  if(x===isle().hub[0]&&Number.isInteger(S.x)&&!seen.has(S.y*W+S.x)&&!'X~^'.includes(terrain(S.x,S.y))){const own=flood(S.x,S.y+0);if([...landmarks].some(p=>p.id.startsWith('bell')&&dirs.some(([a,b])=>own.has((p.y+b)*W+p.x+a))))own.forEach(k=>seen.add(k))}
  return seen
 }
 function nearest(reach,x,y){
  let best=isle().hub,d=1e9;for(const k of reach){const a=k%W,b=(k-a)/W,e=(a-x)**2+(b-y)**2;if(e<d&&'.:=g'.includes(terrain(a,b))){d=e;best=[a,b]}}
  return best
 }
 // A small plain chart. The painted ground is built by the usual renderer.
 function chart(){
  const el=typeof document!=='undefined'?document.createElement('canvas'):null;if(!el?.getContext)return {getContext:()=>({fillRect(){}})};
  el.width=W*6;el.height=H*6;const z=el.getContext('2d'),tone=far().isle?['#6f9a55','#cdbb7e','#4f7d44','#54644e']:['#b9a866','#e6d3a0','#8b9a4a','#6c6355'];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=terrain(x,y),s=flats.has(y*W+x);if(k==='~'&&!s)continue;z.fillStyle=k==='~'?'#7fb4bd90':k==='='?'#a9713f':k===':'?tone[1]:k==='g'?tone[2]:k==='X'?tone[3]:s?'#dcc692':tone[0];z.fillRect(x*6,y*6,6.5,6.5)}
  return el
 }

 // ---- where next ----
 const votes=()=>count('hob','bettany','dunstan');
 function plan(){
  const go=(id,task,clue)=>({id,task,clue});
  if(far().isle===0){
   if(!mark('moot'))return go('moot','Meet Hester at the Moot','The Moot is the biggest hull in Overkeel, up the hill to the west.');
   if(!mark('bell'))return go('tully','Ask Old Tully about the bell','He is by the turn bell, below the square. He is always by the turn bell.');
   if(!mark('dunstan')){
    if(mark('valeAsk')&&!mark('valeOut'))return go('vale','Fetch Vale from the pier','Dunstan wants him, not a match. Vale is on the pier, being quiet.');
    return go('dunstan',mark('valeOut')?'Go back to Dunstan':'Win Dunstan’s vote','He lives on the wreck of the Patience, out past the eastern flats.')
   }
   if(!mark('corrie'))return go('corrie','Find the pilot on the Backbone','Cross the northern bar from the Patience. Corrie is right up at the Tail.');
   if(!mark('hob')){
    const left=[0,1,2].find(n=>!mark('nail'+n));
    if(mark('hobAsk')&&left!==undefined)return go('nail'+[0,2,1].find(n=>!mark('nail'+n)),'Find ship’s nails · '+count('nail0','nail1','nail2')+'/3','There are some on Second Patience, some on the ridge, and some past Kettle Rocks. Or go back and settle it with a match.');
    return go('hob',mark('hobAsk')?'Bring Hob his nails':'Win Hob’s vote','Hob is in the square, looking up at a roof.')
   }
   if(!mark('bettany')){
    if(mark('bettanyAsk')&&!mark('kettle'))return go('kettle','Fetch the kettle','It is on Kettle Rocks, out west. They named them after it.');
    return go('bettany',mark('kettle')?'Bring Bettany her kettle':'Win Bettany’s vote','Bettany is outside her shop.')
   }
   if(!mark('hester'))return go('moot','Face the Moot','Three votes are in. Hester makes her own. Rest first.');
   return ended()?go('mira','Stay for tea','Overkeel is packing, slowly. Mira is in the square.'):go('port','Sail for Tarry','Corrie is aboard and has already moved everything.')
  }
  if(!mark('pimMet'))return go('pim','Talk to Pim','There is a small person at the end of the jetty with her arms folded.');
  if(!mark('nan'))return go('nan','Ask about the ropes','Nan Aldous has been here longest. She is by the washing.');
  if(!mark('joss'))return go('joss','Untie the long line','It runs from the southern toe. Joss looks after it.');
  if(!mark('brack'))return go('brack','Clear the coil','Follow the rim round to the eastern toe. Brack will be sitting on something.');
  if(!mark('iron'))return go('vale','Untie the iron line','The northern toe. Vale walked there on his own.');
  if(!mark('pim'))return go('line3','Ask Pim about the last knot','Up the new steps, round to the north side of the second plate.');
  if(!ended())return go('lamp','Wake Old Tarry','Walk up to Ada’s lamp. Rest first. It is quite a big conversation.');
  return go('mira',mark('page')?'Watch the north':'Read Mira the last page',mark('page')?'Old Tarry is walking. There is no hurrying it.':'Mira is by the square with the log.')
 }
 // If the sea is in the way, the next thing to do is ring a bell. Work out
 // which one: look a few rings ahead over both states of the tide.
 function nextBell(t){
  const walk=n=>(x,y)=>{if(x<0||y<0||x>=W||y>=H)return false;const k=y*W+x;return n&&flats.has(k)?other.has(k):!'X~^'.includes(terrain(x,y))};
  const area=(n,x,y)=>{const ok=walk(n),seen=new Set,list=[];for(const [a,b] of [[0,0],...dirs])if(ok(x+a,y+b)&&!seen.has((y+b)*W+x+a)){seen.add((y+b)*W+x+a);list.push([x+a,y+b])}
   for(const [a,b] of list)for(const [u,v] of dirs){const k=(b+v)*W+a+u;if(!seen.has(k)&&ok(a+u,b+v)){seen.add(k);list.push([a+u,b+v])}}return seen};
  const touch=(set,p)=>dirs.some(([a,b])=>set.has((p.y+b)*W+p.x+a)),bells=[0,1,2,3].map(n=>thingsMap.get('bell'+n)).filter(Boolean);
  const queue=[[0,area(0,S.x,S.y),null]],done=new Set;
  for(const [n,set,first] of queue){
   if(t&&n+(first?1:0)&&touch(set,t))return first;
   const near=bells.filter(b=>touch(set,b)).map(b=>[b,first?0:bestTrail(b)?.length??99]).sort((a,b)=>a[1]-b[1]);
   for(const [b] of near){const k=b.id+n;if(done.has(k))continue;done.add(k);queue.push([1-n,area(1-n,b.x,b.y),first||b])}
  }
  return bells.find(b=>bestTrail(b))
 }
 let aimed=null;
 function goal(){
  const p=plan();
  // Good until the tide, the task or the ground under the crew changes. A lost
  // match carries everyone back to town, which can be across the water.
  if(aimed?.map===map&&aimed.id===p.id&&aimed.task===p.task&&Math.abs(aimed.x-S.x)+Math.abs(aimed.y-S.y)<4){aimed.x=S.x;aimed.y=S.y;return aimed.out}
  let out=p;
  const t=thingsMap?.get(p.id);
  if(far().isle===0&&mark('bell')&&map===board&&(!t||!bestTrail(t))){
   const b=nextBell(t);
   if(b)out={id:b.id,task:'Ring a turn bell',clue:p.task+'. The sea is on that side just now, so turn it round first.'}
  }
  aimed={map,id:p.id,task:p.task,out,x:S.x,y:S.y};return out
 }

 // ---- telling it ----
 const art=k=>/^far/.test(k)?farArt.scene(k):k;
 const styled=s=>s.replace(/\*([^*]+)\*/g,'<i>$1</i>');
 function play(rows,end,{title=isle().n,ok='Continue',bg,exit}={}){
  const ground=art(bg||'far'+far().isle);
  reelStart('The Lee   /   '+title,ground,rows.map(([who,line,o={}])=>[who,typeof line==='function'?()=>styled(line()):styled(line),{...o,...(who===15?{by:'Elias Vale'}:who>=farFirst&&!o.by?{by:castNames[who]}:{}),...(o.bg&&typeof o.bg==='string'?{bg:art(o.bg)}:{})}]),end,{ok,exit});
 if(reel)reel.want=/^far/.test(bg||'far')?bg||'far'+far().isle:rows.find(r=>r[2]?.bg?.startsWith?.('far'))?.[2].bg
 }
 const say=(face,text,label='Continue',then=closeUI,leave=closeUI)=>talk(face===15?'Elias Vale':castNames[face],face,styled(text),label,then,leave);
 // A name for the last page of the log, the first time each person gives it.
 function sign(k,then=closeUI){
  const row=farNames.find(r=>r[0]===k);
  if(!row||far().names.includes(k))return then();
  far().names=farNames.map(r=>r[0]).filter(n=>n===k||far().names.includes(n));save();
  const n=far().names.length;
  msg('A name for the log','<p>'+styled(row[3])+'</p><small>Mira writes it on the page Orlo left empty. '+n+' of '+farNames.length+'.</small>',then)
 }
 const refresh=()=>{save();closeUI();showMap()};

 // ---- matches ----
 function fight(k){
  const [title,,ids,lv,,more]=farMatches[k],again=far().won[k]||0,level=again?Math.min(levelCap(),Math.max(lv,lead().lv+(more.boss?2:1))):lv;
  if(more.big)healAll();
  startBattle('far',ids,level,title,false,null,{far:k})
 }
 function offer(n){
  const [line,after,ids,lv]=farRoad[far().isle][n],id='road'+far().isle+'-'+n,done=far().won[id],actor=isle().trainers[n][0];
  const level=done?Math.min(levelCap(),Math.max(lv,lead().lv)):lv;
  let yes=false;
  const team=ids.map(i=>{while(ev[i]&&ev[i]<=level)i++;return i});
  play([[actor,done?after+' Again?':line,{by:castNames[actor]}],[castNames[actor]+' · Lv. '+level,'<span class="duelTeam">'+team.map(i=>img(i)).join('')+'</span>',{choices:[['Battle',()=>{yes=true}],['Pass by',()=>{}]]}]],()=>{if(yes)startBattle('far',team,level,castNames[actor],false,null,{far:id})},{ok:'Battle',exit:closeUI})
 }
 const rule=()=>B?.kind==='far'?farMatches[B.far]?.[5].rule||(far().isle?'':'wind'):'';
 const tail=turn=>((turn-1)%4)<2;
 const setup=startTactics;
 startTactics=function(){
  setup();
  if(B.kind!=='far')return;
  const more=farMatches[B.far]?.[5]||{},last=B.foes.at(-1);
  B.foes.forEach((m,j)=>{
   const t=affinity[m.id],top=m.lv>=66&&(j===B.foes.length-1||more.big);
   m.skills=[...new Set(['s'+m.id,'c'+t,'b'+cross(m.id),top?'w'+t:'v'+t,'o'+t])].slice(0,4)
  });
  if(more.big&&!more.boss){last.ace=true}
  if(more.boss){last.boss=true;last.nick='Old Tarry';last.skills=['s44','c6','w6','b4'];B.breath=0}
  const edge=farEdge[B.far];if(edge)B.foes.forEach(m=>{m.trained=edge.hp[rank()]-1});
  B.foes.forEach(m=>{m.hp=maxhp(m)});
  if(B.far==='hester')B.h=Math.min(4,B.h+count('hobKind','bettanyKind','dunstanKind'));
  if(B.far==='pim')B.h=Math.min(4,B.h+count('print0','print1','print2'));
  if(B.far==='tarry')B.log='Old Tarry opens one eye. It is very patient.';
  B.intent=null;predict()
 };
 const tilt=storyBalance;
 storyBalance=function(){return B.kind==='far'?(S.standard||S.veteran||B.standard||B.veteran||farMatches[B.far]?.[5].big?undefined:storyTrainer):tilt()};
 const rank=()=>B.veteran?2:B.standard?1:0;
 const technique=techniqueDamage;
 techniqueDamage=function(own,dmg,m,preview){
  dmg=technique(own,dmg,m,preview);
  if(rule()==='wind'&&own===tail(B.turn))dmg*=1.2;
  if(!own&&B?.kind==='far'&&farEdge[B.far])dmg*=farEdge[B.far].hit[rank()];
  return dmg
 };
 // Old Tarry gets up in three goes. A single blow never carries it past one.
 const hurt=tacticalDamage;
 tacticalDamage=function(own,dmg,powered,m,preview=false){
  const out=hurt(own,dmg,powered,m,preview);
  if(!own||B?.kind!=='far'||B.far!=='tarry'||!(B.breath<2))return out;
  const foe=opponent(),gate=Math.floor(maxhp(foe)*(B.breath?1:2)/3);
  return Math.max(1,Math.min(out,foe.hp-gate))
 };
 const close=tideHeal;
 tideHeal=function(){
  close();
  if(rule()==='breath'&&B.turn%4===0){
   for(const [m,own] of [[ally(),true],[opponent(),false]]){
    if(!m.hp||own&&(B.guarding||B.us.fresh)||m.boss)continue;
    const n=Math.min(m.hp-1,Math.ceil(maxhp(m)*.08));if(n>0){m.hp-=n;popup('−'+n,own,'#e8d9a0')}
   }
   tell('The shell shifts underfoot.')
  }
  const foe=opponent();
  if(B?.kind==='far'&&B.far==='tarry'&&B.breath<2&&foe.hp<=Math.floor(maxhp(foe)*(B.breath?1:2)/3)){
   B.breath++;B.us.burn=0;B.us.slow=false;
   if(B.breath===1){for(const m of party())if(m.hp)m.hp=Math.min(maxhp(m),m.hp+Math.ceil(maxhp(m)*.3));B.them.def=Math.min(2,B.them.def+1);tell('One knee! Overkeel takes the strain on the shore ropes. Your party recovers.')}
   else{B.h=4;B.them.atk=Math.min(2,B.them.atk+1);tell('The other knee! Pim lets go of the last loop. Your charge is full.')}
   flash()
  }
 };
 const box=healthBox;
 healthBox=function(m,s,own){
  const out=box(m,s,own),r=own?'':rule();if(!r)return out;
  const left=(4-B.turn%4)%4,text=r==='wind'?(tail(B.turn)?'Wind at your back · +20%':'Wind in your face'):left?'The shell shifts in '+left:'The shell shifts · Guard';
  return out+'<button class="statusPill farRule" onclick="tacticsMenu()">'+text+'</button>'
 };
 const notes=windPlan;
 windPlan=function(){
  const r=rule();
  return notes()+(r==='wind'?'<p><b>Crosswind</b> • It blows at your back for two turns, then in your face for two. Whoever has it behind them hits 20% harder. Save a big hit for your two.</p>':r==='breath'?'<p><b>The shell shifts</b> • Every fourth turn the ground moves and shakes 8% HP from each wildling. Guard, or switch in a fresh partner, to keep your footing.</p>':'')
 };
 // duel.js asks this after every battle that starts or ends out here.
 function settle(result,kind,key){
  const out={},win=result==='win';
  if(onFar()&&result==='loss'){[S.x,S.y]=isle().hub;out.story='You wake up in the rest house with a blanket on. Everyone kept their experience, and nobody took your coins.'}
  if(kind!=='far')return out;
  const m=farMatches[key];
  if(!win){if(result==='loss'){out.button=m?'Try again when you’re ready':'Back to the trail';if(key==='squall'){out.button='Back to the pier';out.story='The Lark limps home with a wet crew. The weather is still there. It will be there tomorrow.'}}return out}
  const first=!far().won[key];far().won[key]=(far().won[key]||0)+1;
  if(!m){
   const n=Object.keys(far().won).filter(k=>k.startsWith('road')).length;
   if(first){S.items.tonic+=2;if(n%3===0)S.items.prism++;out.more='<br><small>'+(n%3?'Two nectars.':'Two nectars and a Prism crystal.')+' Path matches won · '+n+'/17</small>'}
   return out
  }
  out.after=afters[key];out.button='Continue';
  if(first){const [coins,bag]=prizes[key]||[0,{}];S.coins+=coins;for(const k in bag)S.items[k]+=bag[k];out.more='<br><small>'+[coins?'+'+coins+' coins':'',...Object.entries(bag).map(([k,v])=>v+' × '+things[k][0])].filter(Boolean).join(' · ')+'</small>'}
  else out.after=closeUI;
  return out
 }
 const prizes={squall:[300,{}],flock:[500,{prism:2}],hob:[300,{seed:1}],bettany:[300,{brew:2}],dunstan:[300,{prism:1}],hester:[1500,{prism:4,seed:2,brew:2}],joss:[600,{brew:2}],coil:[600,{prism:2}],vale:[1000,{seed:2,prism:2}],pim:[2000,{prism:5,brew:3}],tarry:[4000,{prism:8,seed:3,brew:3}]};
 const afters={
  squall:()=>{set('squall');save();ashore()},
  flock:()=>play(farScenes.corrieAfter(),()=>{set('corrie');set('gang');refresh();sign('corrie',()=>toast('The gangway is down'))},{title:'The Tail'}),
  hob:()=>{set('hob');refresh();say(F.hob,'Fair’s fair. That’s a vote. I’ll go back to the spoon.','Thank Hob',()=>sign('hob'))},
  bettany:()=>{set('bettany');refresh();say(F.bettany,'Well, the pie’s burnt and you’ve got my vote. Worth it.','Thank Bettany',()=>sign('bettany'))},
  dunstan:()=>{set('dunstan');refresh();say(F.dunstan,'You signal your heavy hits, did you know that? Very clear. I appreciate it. That’s a vote.','Thank Dunstan',()=>sign('dunstan'))},
  hester:()=>play(farScenes.hesterAfter(),()=>{set('hester');refresh();badge(0,()=>sign('hester'))},{title:'The Moot'}),
  joss:()=>play(farScenes.jossAfter(),()=>loose('joss'),{title:'The long line'}),
  coil:()=>play(farScenes.brackAfter(),()=>loose('brack'),{title:'The coil'}),
  vale:()=>play(farScenes.ironAfter(),()=>loose('iron','vale'),{title:'The iron line'}),
  pim:()=>play(farScenes.pimAfter(),()=>{set('pim');set('crown');refresh();badge(1,()=>sign('pim'))},{title:'Pim’s knot'}),
  tarry:()=>{set('stood');far().start=S.steps;save();play(farScenes.stand(),finale,{title:'Above the weather',bg:'farSky',ok:'Look north'})}
 };
 function loose(k,name=k){
  set(k);const n=count('joss','brack','iron'),wake=n>=2&&!mark('second');
  refresh();
  sign(name,()=>{
   if(!wake)return toast(n+' of 3 lines untied');
   play(farScenes.breath(),()=>{set('second');refresh();toast('Steps have opened to the second plate')},{title:'Old Tarry'})
  })
 }
 function badge(i,then){
  const [title,text]=[['The Lee Mark','A scrap of sailcloth with four knots in it. It gets you past any bar, boat or argument in Overkeel.'],['The Shell Mark','A flake of Old Tarry, about the size of a plate. Pim picked it up in case it was wanted.']][i];
  msg(title,'<div class="farBadge farBadge'+i+'">'+ico(i?'stone':'wind')+'</div><p>'+text+'</p>',then)
 }
 function finale(){
  refresh();
  sign('tarry',()=>play(farScenes.gift(),()=>{
   if(!mark('wednesday')){
    const m=joinCrew(make(44,70,true),'Pim’s sock drawer',false,1);m.nick='Wednesday';growBond(m,12);register(44);
    (S.team.length<6?S.team:S.reserve).push(m);set('wednesday');save()
   }
   msg('The Lee','<div class="farBadge farBadge1">'+ico('sun')+'</div><h3>End of the crossing</h3><p>Wednesday joined your '+(S.team.some(m=>m.nick==='Wednesday')?'party':'reserve')+' at Lv. 70.</p><p>The flocks have somewhere to go. Forty-one people can go home, and most of them have put the kettle on instead.</p><p>Old Tarry is walking north, towards a small light. It is not quick.</p>',()=>{hud();toast('Matches here now keep pace with your crew')},'Keep exploring')
  },{title:'One more thing',ok:'Meet Wednesday'}))
 }

 // ---- things you can touch ----
 function ring(){
  far().turn=1-far().turn;[S.safe]=[4];fieldCue('metal');save();closeUI();showMap();flash();
  toast(far().turn?'The sea leans east. Kettle Rocks are dry.':'The sea leans west. You can walk to the Patience.')
 }
 function bell(){
  if(!mark('bell'))return say(F.tully,'Oi. Ask first.','Ask Tully',()=>act('tully'));
  modal('Turn bell','<div class="stack"><p>'+(far().turn?'The wind holds the sea on the eastern side. The western flats are dry.':'The wind holds the sea on the western side. The eastern flats are dry.')+'</p>'+btn(ico('bell')+' Ring it','farWorld.ring()','primary')+btn('Leave it','closeUI()','small')+'</div>')
 }
 function favour(k,ready,quest,pay){
  const q=farTalk[k],face=F[k];
  if(ended())return say(face,q.last,'See you',()=>rematch(k));
  if(mark(k))return say(face,q.after,'See you',()=>rematch(k));
  if(ready())return pay();
  const first=!mark(k+'Ask');
  let choice=0;
  play([[face,q.ask],[face,q.favour,{choices:[['I’ll see to it',()=>{}],['Match · Lv. '+farMatches[k][3],()=>{choice=1}]]}]],()=>{
   set(k+'Ask');quest?.();if(choice)return fight(k);refresh();if(first)toast('Journal updated')
  },{title:castNames[face],exit:closeUI})
 }
 // After the act, everyone who gave you a hard time is willing to do it again.
 function rematch(k){
  if(!ended()&&k!=='hester'||!farMatches[k])return;
  const lv=Math.min(levelCap(),Math.max(farMatches[k][3],lead().lv+1));
  modal(farMatches[k][0],'<div class="stack"><div class="rivalTeam">'+farMatches[k][2].map(i=>img(i,'',names[i])).join('')+'</div><p>One more for old times’ sake? They have been practising.</p>'+btn('Battle · Lv. '+lv,"farWorld.fight('"+k+"')",'primary')+btn('Not today','closeUI()','small')+'</div>')
 }
 function act(id){
  const i=far().isle,p=thingsMap.get(id);if(!p)return;
  if(p.foe!==undefined)return offer(p.foe);
  if(id.startsWith('bell'))return bell();
  if(id.startsWith('cache')){
   set(id+i);S.coins+=250;S.items.prism+=2;S.items.brew++;if(id==='cache2')S.items.seed+=2;refresh();fieldCue('water');
   return msg(p.label,'<img src="obj/11.webp" width="94" alt=""><p>250 coins, 2 Prism crystals and a Moon nectar'+(id==='cache2'?', with 2 Wake seeds rolling about in the bottom':'')+'.</p>')
  }
  if(id.startsWith('nail')){set(id);refresh();return toast('Ship’s nails · '+count('nail0','nail1','nail2')+'/3')}
  if(id.startsWith('print')){
   const n=+id.slice(5),[title,seen,heard]=farPrints[n],fresh=!mark(id);
   set(id);if(fresh){S.items.prism++;growBond(lead(),3)}save();
   return play([[title,seen,n===1?{bg:'scenes/lee-lesson.webp'}:{}],['Ada',heard,{expression:'open'}],...(n===1?[[4,'Never mind the tree. She did. She got bored of the tree.',{expression:'laughing'}]]:n===2?[[4,'She used to punch the little stars out for me. I’ve still got them.',{expression:'hurt'}]]:[[4,'That’s her “good old thing” voice. She did that one for the stove.',{expression:'open'}]])],()=>{refresh();if(fresh)toast('Old Tarry remembers · '+count('print0','print1','print2')+'/3')},{title:'What the island remembers',exit:null})
  }
  switch(id){
  case 'heal':healAll();fieldCue('water');msg('Rest house','<div class="rested">'+S.team.map(m=>img(m.id)).join('')+'</div><p>'+(i?'There is moss on the pillows. It is very good moss.':'You sleep in a bow locker. It is the best night you have had in weeks.')+' Your party recovered all HP and move uses.</p>');if(typeof lodgeRooms!=='undefined')lodgeRooms.rest();return;
  case 'shop':shopUI();{const line=over.querySelector?.('.shopFront p');if(line)line.textContent=i?'“It all washed up. Finders keepers. That’ll be a hundred.”':'“Everything’s salvage, love. Even me.”'}return;
  case 'port':return harbour();
  case 'wall':return msg(i?'The wall':'The wall','<p>'+(i?'Someone has scratched a height chart into the doorpost. It starts at knee level and says PIM all the way up. Next to the top mark, in different writing: “Stop it.”':'Forty-one coat hooks, thirteen years of coats. The sign over them says TEMPORARY.')+'</p>');
  case 'shed':return msg(i?'Rope loft':'Hob’s shed','<p>'+(i?'Two hundred fathoms of rope, coiled by somebody who loves it. There is a hollow in the middle with a pillow in it.':'Every tool has its outline painted on the wall. One outline is a spoon.')+'</p>');
  case 'patience':return msg('The *Patience*'.replace(/\*/g,''),'<p>She ran for the gate with eleven aboard and found it shut. All eleven walked ashore. Somebody has planted beans in the wheelhouse.</p>');
  case 'gangway':return msg('Gangway','<p>'+(mark('corrie')?'':'It is winched up on the ridge side. ')+'You would have to lower it from the top.</p>');
  case 'moot':
   if(!mark('moot'))return play(farScenes.moot(),()=>{set('moot');refresh();toast('Three votes · Hob, Bettany and Dunstan')},{title:'The Moot'});
   if(mark('hester'))return say(F.hester,ended()?'I’ve chaired the last Moot four times now. Nobody will second the motion.':'The rope’s aboard and so is Corrie. What are you still doing in my hall?','See you',()=>rematch('hester'));
   if(votes()<3||!mark('corrie'))return say(F.hester,votes()+' of three.'+(mark('corrie')?'':' And I’d find my pilot, if I were you. She’s up the Backbone with a sky full of birds.')+' I’m not going anywhere. That’s rather the problem.','Right');
   {let yes=false;return play([...farScenes.hester(),[F.hester,'<span class="duelTeam">'+farMatches.hester[2].map(n=>img(n)).join('')+'</span>Crosswind. It’s behind you for two turns and in your teeth for two.'+(count('hobKind','bettanyKind','dunstanKind')?' And you did right by people. They’ll be cheering for the wrong side.':''),{choices:[['Battle · Lv. '+farMatches.hester[3],()=>{yes=true}],['Not yet',()=>{}]]}]],()=>{if(yes)fight('hester')},{title:'The Moot',exit:closeUI})}
  case 'tully':
   if(!mark('moot'))return say(F.tully,'Reeve’s up the hill. Big hull. Bunting. She’ll want you first.','Right');
   if(!mark('bell'))return play(farScenes.bell(),()=>{set('bell');save();hud();sign('tully',()=>bell())},{title:'The turn bell'});
   return say(F.tully,ended()?'They’re all stood up, up there, looking north. I haven’t rung anything.':'Four bells. One here, one on each side, one up top. They all ring the same Cirrusram.','See you');
  case 'hob':return favour('hob',()=>mark('hobAsk')&&count('nail0','nail1','nail2')===3,null,()=>say(F.hob,farTalk.hob.done,'Pass them up',()=>{set('hob');set('hobKind');refresh();sign('hob',()=>toast('Hob votes for you · '+votes()+'/3'))}));
  case 'bettany':return favour('bettany',()=>mark('kettle'),null,()=>say(F.bettany,farTalk.bettany.done,'Hand it over',()=>{set('bettany');set('bettanyKind');refresh();sign('bettany',()=>toast('Bettany votes for you · '+votes()+'/3'))}));
  case 'kettle':set('kettle');refresh();return msg('Bettany’s kettle','<p>Copper, thirteen years green, and occupied. A Tidelit looks out of the spout. It seems to feel that you should have knocked.</p>');
  case 'dunstan':return favour('dunstan',()=>mark('valeOut'),()=>set('valeAsk'),()=>play(farScenes.valeLog(),()=>{set('dunstan');set('dunstanKind');refresh();sign('dunstan',()=>toast('Dunstan votes for you · '+votes()+'/3'))},{title:'Seventeen fifty-eight'}));
  case 'corrie':
   if(mark('corrie'))return say(F.corrie,ended()?'I flew over the top of it. The weather. I flew over the *top* of it. I’ve got to tell someone who hasn’t heard.':'Tarry’s north by a bit west and then you stop when it gets warm. Don’t write that down, it’s a trade secret.','See you',()=>rematch('flock'));
   {let yes=false;return play([...farScenes.corrie(),['The stray flock','Three of the leaders come down onto the grass with their necks out.',{choices:[['Battle · Lv. '+farMatches.flock[3],()=>{yes=true}],['Give me a minute',()=>{}]]}]],()=>{if(yes)fight('flock')},{title:'The Tail',exit:closeUI})}
  case 'vale':
   if(i===0){
    if(ended())return say(15,'I have been asked to read the gate register aloud on Sundays. Attendance is good. They bring sandwiches.','See you',()=>rematch('vale'));
    if(mark('valeAsk')&&!mark('valeOut'))return play([[0,'There’s a man on the *Patience* who signalled you for three days.',{pair:[0,15]}],[15,'Yes. I know. I have been standing here working out how to walk over there.',{pair:[15,0],changed:true,expression:'hurt'}],[0,'It’s mostly sand.',{pair:[0,15]}],[15,'So it is.',{pair:[15,0],changed:true}]],()=>{set('valeOut');far().turn=0;refresh();toast('Vale has gone on ahead to the Patience')},{title:'The pier'});
    return say(15,mark('dunstan')?'Dunstan is teaching me the lamp. I have the letters. I do not have the rhythm. He winces.':'I shall stay near the boat for now. People ought to be able to walk about their own town.','See you')
   }
   if(ended())return say(15,'I untied it, and nothing dreadful happened. I keep checking.','See you',()=>rematch('vale'));
   if(mark('iron'))return say(15,'My hands will be fine. Mira has used rather a lot of bandage.','See you');
   {let yes=false;return play([...farScenes.iron(),[15,'<span class="duelTeam">'+farMatches.vale[2].map(n=>img(n)).join('')+'</span>',{choices:[['Battle · Lv. '+farMatches.vale[3],()=>{yes=true}],['In a moment',()=>{}]]}]],()=>{if(yes)fight('vale')},{title:'The iron line',exit:closeUI})}
  case 'mira':{
   if(i===1&&ended()&&!mark('page'))return play(farScenes.page(),()=>{set('page');S.coins+=3000;S.items.prism+=5;refresh();msg('All hands','<p>'+farNames.map(r=>r[2]).join(' · ')+'</p><small>+3000 coins · 5 Prism crystals. Orlo sends a letter back by return. It is mostly blots.</small>')},{title:'The last page'});
   const n=ended()?3:i?2:mark('moot')?1:0;return say(4,farTalk.mira[n]()[0],'See you')}
  case 'pim':
   if(!mark('pimMet'))return play(farScenes.tarry(),()=>{set('pimMet');refresh()},{title:'The jetty'});
   return say(F.pim,ended()?'I can see it from my *bed*. It says goodnight. It says it to me first and then it says it to Mira.':mark('iron')&&mark('joss')&&mark('brack')?'I’m not here. I’m up the steps. I’m guarding.':'You can look at the ropes. You can’t *touch* the ropes.','See you',()=>rematch('pim'));
  case 'nan':
   if(!mark('pimMet'))return say(F.nan,'You’ll want Pim first, love. She does the arrivals.','Right');
   if(!mark('nan'))return play(farScenes.nan(),()=>{set('nan');refresh();sign('nan',()=>toast('Three lines to untie'))},{title:'The ropes'});
   return say(F.nan,ended()?'I’ve a lovely drying breeze up here. I don’t know why we didn’t do this years ago.':'Just for the one night, we said. I remember saying it.','See you');
  case 'joss':case 'brack':case 'line0':case 'line1':case 'line2':{
   const k=id==='line0'?'joss':id==='line1'?'brack':id==='line2'?'iron':id;
   if(k==='iron')return mark('iron')?msg('The iron line','<p>An open shackle, and a lot of rust on the grass in the shape of two hands.</p>'):mark('nan')?act('vale'):msg('The iron line','<p>Tower cable, as thick as your arm. It goes straight down into the sea, pointing at Sunspire.</p>');
   if(!mark('nan'))return say(F[k],k==='joss'?'Mind the line. Have you talked to Nan? Everybody talks to Nan.':'Shh. They’re asleep.','Right');
   if(mark(k))return say(F[k],k==='joss'?(ended()?'I’ve started a new one. It isn’t *for* anything. It’s just very long.':'I keep reaching for it. Thirteen years. My arms don’t know what to do.'):(ended()?'They like the walking. The little ones think they’re doing it.':'They’ve moved again. I’ve moved with them. It’s been a big week.'),'See you',()=>rematch(k==='brack'?'coil':'joss'));
   const m=k==='joss'?'joss':'coil';let yes=false;
   const rows=farScenes[k]();rows.at(-1)[2]={...(rows.at(-1)[2]||{}),choices:[['Battle · Lv. '+farMatches[m][3],()=>{yes=true}],['Not yet',()=>{}]]};
   return play(rows,()=>{if(yes)fight(m)},{title:p.label,exit:closeUI})}
  case 'line3':{
   if(mark('pim'))return msg('Pim’s knot','<p>One loop of red thread, tied to the post in a bow. The rest of the rope is gone.</p>');
   if(count('joss','brack','iron')<3)return say(F.pim,'There’s three others. Do those. Go away and do those.','Right');
   let yes=false;const n=count('print0','print1','print2');
   return play([...farScenes.pim(),[F.pim,'<span class="duelTeam">'+farMatches.pim[2].map(m=>img(m)).join('')+'</span>'+(n?'The ground hums. Old Tarry has '+n+' of your memories and it is on nobody’s side, but you start with '+n+' Charge.':''),{choices:[['Battle · Lv. '+farMatches.pim[3],()=>{yes=true}],['Not yet',()=>{}]]}]],()=>{if(yes)fight('pim')},{title:'Pim’s knot',exit:closeUI})}
  case 'lamp':{
   if(ended())return far().won.tarry?modal('Ada’s lamp','<div class="stack"><p>'+walked()+'</p>'+btn('Watch the light','farWorld.watch()','sea')+btn('Wrestle Old Tarry · Lv. '+Math.min(levelCap(),Math.max(80,lead().lv+2)),"farWorld.fight('tarry')",'small')+btn('Go back down','closeUI()','small')+'</div>'):null;
   let yes=false;
   return play([...farScenes.wake(),['Ada’s lamp','Bring a rested crew. It will get up in three goes, and the ground moves every fourth turn.',{choices:[['Hold on · Lv. 80',()=>{yes=true}],['Not yet',()=>{}]]}]],()=>{if(yes)fight('tarry')},{title:'Ada’s lamp',exit:closeUI})}
  }
 }
 function walked(){
  const n=Math.floor(Math.max(0,S.steps-(far().start||S.steps))/250);
  return n?'Old Tarry has taken '+n+' step'+(n===1?'':'s')+' north since it stood up. The light is '+(n>40?'a little brighter. You think.':'about the same.'):'Old Tarry has one foot in the air. Give it time.'
 }
 function watch(){
  const lines=['“Goodnight Pim. Goodnight Mira. Whose is the big one with the spots.”','“Rope received. Not enough rope.”','“Tell the tower man his spelling is improving.”','“Is that the same scarf.”','“Weather still here. So am I.”',...(S.tale?.done?['“Two scarves now. Good.”','“I only caught the scarf. Is the small one warm.”']:[])];
  play([['The north',lines[Math.floor(S.steps/60)%lines.length],{bg:'scenes/lee-north.webp'}],[F.pim,'She says that means she’s all right.']],closeUI,{title:'Above the weather',bg:'farSky',ok:'Goodnight'})
 }

 // ---- getting about ----
 function step(){
  if(!onFar()){
   // The crossing has been open a while and nobody has asked yet.
   if(open()&&!S.far&&!midTale()&&onMainland()&&!B&&!S.safe&&S.steps%12===0){invite();return true}
   return false
  }
  if(mount())S.ride='';
  const p=landmarks.find(q=>q.foe!==undefined&&!far().won['road'+far().isle+'-'+q.foe]&&!mark('met'+far().isle+'-'+q.foe)&&Math.abs(q.x-S.x)+Math.abs(q.y-S.y)<=2&&onArrival!==q.id);
  if(!p)return false;
  set('met'+far().isle+'-'+p.foe);save();offer(p.foe);return true
 }
 function begin(){S.far??={v:1,isle:0,turn:1,port:S.i,marks:{},won:{},names:[],start:0};restore(S);return S.far}
 function invite(){
  if(!open()||B||mode!=='map'||reel)return;
  let go=false;farArt.scene('far0');farArt.warmFaces();
  reelStart('Bellhaven   /   The ninth evening',2,[...farScenes.invite().map(([w,l,o])=>[w,styled(l),o||{}]),[4,'I’ve had the Lark’s sails up since noon. I wasn’t going to say anything. I’m saying it.',{pair:[4,0],expression:'resolved',choices:[['Fetch your coat',()=>{go=true}],['Give me a little time',()=>{}]]}]],()=>{
   begin();save();if(go)return boardShip();
   closeUI();toast('The Lark will wait. Look for The Lee on any sea chart.')
  },{ok:'Go on'})
 }
 function boardShip(){
  if(!open()||B||mode!=='map'||busy)return;
  begin();
  if(far().landing)return sail(far().isle);
  if(mark('squall'))return ashore();
  play(farScenes.aboard(),()=>fight('squall'),{title:'Past the chart',bg:2,ok:'Battle · Lv. 58'})
 }
 function ashore(){
  play(farScenes.lee(),()=>{
   far().landing=1;far().port=S.i<8?S.i:0;far().isle=0;healAll();sail(0,true);
   msg('The Landing','<div class="farBadge farBadge0">'+ico('sun')+'</div><h3>Your wildlings can grow again</h3><p>The level cap is now <b>80</b>.</p><div class="farPerks">'+farMarks.map(([l,n,t])=>'<div><b>'+l+'</b><span>'+n+'<small>'+t+'</small></span></div>').join('')+'</div>',()=>{toast('Overkeel · Find Hester at the Moot')},'Walk up the beach')
  },{title:'A new shore',ok:'Step ashore'})
 }
 function sail(n,first=false){
  if(!open()||B||mode!=='map'||!farIsles[n]||!far().landing||n===1&&!mark('hester'))return;
  if(!onFar()&&!first)far().port=S.i;
  delete S.platform;far().isle=n;S.area='far';S.i=7;[S.x,S.y]=isle().hub;S.safe=5;S.ride='';guiding=false;mine=null;save();closeUI();showMap();if(!first){flash();fieldCue('water');toast(isle().n+' · '+isle().land)}
 }
 function leave(i=far().port){if(!onFar()||B)return;travel(lim(i|0,0,7))}
 function harbour(){
  const rows=farIsles.map((q,n)=>n===far().isle?'':btn(ico('wind')+' Sail to '+q.n,'farWorld.sail('+n+')',n===1&&mark('hester')&&!ended()?'primary':'sea',n===1&&!mark('hester'))).join('');
  modal('The Lark','<div class="stack"><div class="journalArt farCard" style="background-image:linear-gradient(0deg,#07172bf2,transparent),url('+farArt.scene('far'+far().isle)+')"><h2>'+isle().n+'</h2></div><p>'+(far().isle===0&&!mark('hester')?'Corrie is the only one who knows the way to Tarry, and the Moot hasn’t voted yet.':'Mira has the sails half up. Vale is washing up.')+'</p>'+rows+btn('Sail home to '+areas[far().port].n,'farWorld.leave()','small')+btn('Stay ashore','closeUI()','small')+'</div>')
 }
 function journalPage(){
  const g=goal(),i=far().isle,tick=(ok,t)=>'<div class="'+(ok?'done':'')+'">'+ico(ok?'check':'star')+t+'</div>';
  const list=i===0?[[mark('moot'),'Meet Hester'],[mark('dunstan'),'Dunstan’s vote'],[mark('hob'),'Hob’s vote'],[mark('bettany'),'Bettany’s vote'],[mark('corrie'),'The pilot'],[mark('hester'),'The Moot']]:
   [[mark('nan'),'Ask about the ropes'],[mark('joss'),'The long line'],[mark('brack'),'The coil'],[mark('iron'),'The iron line'],[mark('pim'),'Pim’s knot'],[ended(),'Old Tarry']];
  const roads=Object.keys(far().won).filter(k=>k.startsWith('road')).length;
  modal('Captain’s journal','<div class="stack shorePage"><div class="journalArt farCard" style="background-image:linear-gradient(0deg,#07172bf2,transparent),url('+farArt.scene('far'+i)+')"><div class="label gold">'+isle().n+' · '+zoneName()+'</div><h2>'+g.task+'</h2></div><p>'+g.clue+'</p>'+
   '<div class="grid">'+btn(ico('pin')+'Walk there','go(taskId())','small primary')+btn(ico('map')+' Map','islandMap()','small')+'</div><div class="questList">'+list.map(r=>tick(...r)).join('')+'</div>'+
   '<p><small>Names for the last page · '+far().names.length+'/'+farNames.length+'<br>Path matches · '+roads+'/17'+(i?'<br>Old Tarry remembers · '+count('print0','print1','print2')+'/3':'')+'</small></p>'+
   (ended()?'<p>'+walked()+'</p>':'')+'<div class="shoreLinks">'+btn('The Lark','farWorld.harbour()','small')+btn('Records','voyageRecords()','small')+btn('Stuck?','progressHelp()','small')+'</div></div>',closeUI)
 }
 function mapPage(){
  const defs=landmarks.filter(p=>!p.mon&&p.id!=='patience').sort((a,b)=>Number(b.id===objective())-Number(a.id===objective()));
  clearToast();
  modal(isle().n,'<div class="stack"><div class="mapTop">'+btn(ico('star')+' '+taskName(),'go(taskId())','primary small')+btn('Journal','journal()','small')+'</div>'+
   (far().isle===0&&mark('bell')?'<small>'+(far().turn?'The sea leans east. The western flats are dry.':'The sea leans west. The eastern flats are dry.')+' Pale water marks the sand that comes and goes.</small>':'')+
   '<div class="localMap farMap" style="aspect-ratio:'+W+'/'+H+'"><canvas id="miniTerrain"></canvas>'+defs.map((p,j)=>'<button aria-label="'+p.label+'" title="'+p.label+'" class="pin '+(p.id===objective()?'mainpin':'')+'" onclick="go(\''+p.id+'\')">'+pinOf(p,j)+'</button>').join('')+'<i class="you" style="left:'+100*(S.x+.5)/W+'%;top:'+100*(S.y+.5)/H+'%"></i></div>'+
   '<div class="waypoints">'+defs.map((p,j)=>'<button class="'+(p.id===objective()?'nextPlace':'')+'" onclick="go(\''+p.id+'\')"><b>'+pinOf(p,j)+'</b> '+p.label+'</button>').join('')+'</div></div>',closeUI,true);
  const mini=$('miniTerrain');mini.width=W*6;mini.height=H*6;const z=mini.getContext('2d');z.fillStyle=far().isle?'#4f93a6':'#5b8fa8';z.fillRect(0,0,mini.width,mini.height);z.drawImage?.(ground,0,0,mini.width,mini.height);
  if(!mini.clientWidth)return;
  const pins=chartPins(defs,mini.clientWidth),buttons=mini.parentNode.querySelectorAll('.pin');
  pins.forEach(([u,v],j)=>{buttons[j].style.left=u*100/W+'%';buttons[j].style.top=v*100/H+'%'})
 }
 const pinOf=(p,j)=>p.id===objective()?ico('star'):p.foe!==undefined?ico(far().won['road'+far().isle+'-'+p.foe]?'check':'team'):p.id.startsWith('bell')?ico('bell'):p.id.startsWith('cache')?ico('bag'):({heal:ico('heart'),shop:ico('bag'),port:ico('wind'),moot:ico('crest'),lamp:ico('sun')})[p.id]||(p.who?ico('speech'):ico('pin'));
 return {isle,mark,flat,stairs,token,build,district,goal,act,step,settle,ring,fight,sail,leave,harbour,journal:journalPage,map:mapPage,invite,board:boardShip,watch,rule,ended,restore,open,flood,plan,walked,get names(){return far()?.names||[]}}
})();

// ---- joining the rest of the game ----
(()=>{
 const wrap=(base,when,then)=>function(...a){return when()?then.apply(this,a):base.apply(this,a)};
 generate=wrap(generate,onFar,()=>farWorld.build());
 locationData=wrap(locationData,onFar,()=>{
  const q=farWorld.isle(),[pool,l]=farPools[S.far.isle][farWorld.district()];
  q.w=pool;q.l=farWorld.ended()?Math.max(l,Math.min(levelCap()-1,lead().lv-1)):l;return q
 });
 objective=wrap(objective,onFar,()=>farWorld.goal().id);
 taskName=wrap(taskName,onFar,()=>farWorld.goal().task);
 clue=wrap(clue,onFar,()=>farWorld.goal().clue);
 zoneName=wrap(zoneName,onFar,()=>farWorld.isle().zones[farWorld.district()]);
 bgLocal=wrap(bgLocal,onFar,()=>farArt.scene('far'+S.far.isle));
 journal=wrap(journal,onFar,()=>farWorld.journal());
 islandMap=wrap(islandMap,onFar,()=>farWorld.map());
 mapUI=wrap(mapUI,onFar,()=>farWorld.map());
 islandNotes=wrap(islandNotes,onFar,()=>farWorld.journal());
 interact=wrap(interact,onFar,id=>{
  if(busy||mode!=='map')return;
  path=[];keys.clear();onArrival=null;targetTile=null;
  if(id.startsWith('roamer')){
   const p=thingsMap.get(id);if(!p||!active(p))return;
   S.flags[id+S.i]=S.steps+28;if(typeof stalk!=='undefined')stalk.note(p);
   return startBattle('wild',[p.mon],locationData().l+Math.floor(Math.random()*3)-1,'Wild encounter')
  }
  return farWorld.act(id)
 });
 trainerIntercept=(base=>function(t){return farWorld.step()||!onFar()&&base(t)})(trainerIntercept);
 duelStage=wrap(duelStage,()=>B&&(B.kind==='far'||onFar()),()=>!['squall','vale','tarry'].includes(B.far)&&farWorld.district()<5&&farArt.arena(S.far.isle)||B.far&&farMatches[B.far]?.[4]||(S.far.isle?(farWorld.district()>4?'chorus/bg279.webp':islandArena(3)):islandArena([4,8,8,4,8,4][farWorld.district()])));
 // Out here the crests are won already. The header counts names for the log.
 dawnHud=(base=>function(m){
  const out=base(m);if(!onFar())return out;
  const art=farArt.badge(S.far.isle),n=farWorld.names.length;
  return out.replace(/(<span class="fieldRegion"><img alt="" src=")[^"]*/,(_,a)=>a+(art||crestArt(7)))
   .replace(/<span class="fieldCrests"[^>]*>.*?<\/span>/,'<span class="fieldCrests" title="Names for the log">'+ico('book')+n+'/'+farNames.length+'</span>')
   .replace('8 of 8 crests',n+' of '+farNames.length+' names in the log')
 })(dawnHud);
 recents=(base=>function(){if(onFar())return farWorld.journal();if(farWorld.open()&&!S.far&&!(S.tale&&!S.tale.done)&&onMainland()&&!B)return farWorld.invite();return base()})(recents);
 resetQuestRoute=wrap(resetQuestRoute,onFar,()=>{[S.x,S.y]=farWorld.isle().hub;guiding=false;closeUI();save();showMap();toast('Back at the landing')});
 savePlace=(base=>function(d){return !d.battle&&d.area==='far'&&d.far?farIsles[d.far.isle===1?1:0].n:base(d)})(savePlace);
 checkpointDescription=(base=>function(d){return d.area==='far'&&d.far?(farIsles[d.far.isle===1?1:0].n+' · The Lee'):base(d)})(checkpointDescription);
 heroTools=wrap(heroTools,onFar,()=>'<button class="railPass dark" onclick="farWorld.harbour()"><img class="dockGem" alt="" src="enamel/5.webp">Lark</button>');
 sceneChapter=(base=>function(title,i){const t=String(title);return onFar()||t.startsWith('The Lee')?'<div class="farChapter">'+ico('wind')+'</div><div><small>The Lee</small><b>'+(t.split(/\s+\/\s+/)[1]||farIsles[S?.far?.isle||0].n)+'</b></div>':base(title,i)})(sceneChapter);
 habitat=(base=>function(id){
  const here=S?.far?.landing?farPools.flatMap((isle,n)=>isle.flatMap(([pool],z)=>pool.includes(id)?[farIsles[n].n+' · '+farIsles[n].zones[z]]:[])):[];
  const old=base(id);return [old,here[0]].filter(Boolean).join(' • ')
 })(habitat);
 // The ferry. The Lee is always on the chart once the crossing is open.
 seaChart=(base=>function(i){
  base(i);if(!farWorld.open()||!onMainland())return;
  const at=S.far?.landing;
  over.querySelector?.('.portSheet')?.insertAdjacentHTML?.('afterbegin','<button class="farPort" onclick="farWorld.'+(S.far?'board':'invite')+'()"><b>'+ico('wind')+' The Lee</b><small>'+(at?farIsles[S.far.isle].n+(farWorld.ended()?' · Old Tarry is walking':' · Return to your story'):'Past the last crossing · Mira is on the pier')+'</small>'+ico('arrow')+'</button>')
 })(seaChart);
 journal=(base=>function(){
  const out=base();
  if(!onFar()&&farWorld.open()&&onMainland()&&(S.far||S.tale?.done))over.querySelector?.('.modal .scroll .stack')?.insertAdjacentHTML?.('afterbegin','<button class="farPort" onclick="farWorld.'+(S.far?'board':'invite')+'()"><b>'+ico('wind')+' The Lee</b><small>'+(S.far?.landing?'Sail back past the last crossing':'The flocks keep turning back. The Lark is ready.')+'</small>'+ico('arrow')+'</button>');
  return out
 })(journal);

 // ---- painting ----
 // While a frame is drawn, the shared renderer believes it is on one of the
 // eight islands (for materials and trees) and farSkin tells it which parts to
 // replace. Nothing in a frame may write the save, so that waits until after.
 const skins=[
  {skin:4,emblem:0,sky:'overkeel',ground:'sand',tone:'#dfe6df',palette:['#4d6a5a55','#c79a5a30','#a38b6a48','#24566c70','#8fd3cf','#fffbe6','#5d564c','#e9d6a4','#fff2c0']},
  {skin:3,sky:'tarry',ground:'shell',tone:'#d5ead8',palette:['#2f6b3a22','#7a653a48','#5c6b5040','#1d5a6c80','#7cc9bd','#eefde0','#4a4636','#c9bb7e','#f5f0a0']}
 ];
 let late=false;
 save=(base=>function(){if(farSkin){late=true;return}return base()})(save);
 has=(base=>function(k,i=S.i){return farSkin?i===S.i&&!!S.far.marks['at-'+k+S.far.isle]:base(k,i)})(has);
 flag=(base=>function(k){if(farSkin){S.far.marks['at-'+k+S.far.isle]=1;return}return base(k)})(flag);
 function inside(draw){
  const real=S.i,own=S;
  farSkin={...skins[S.far.isle]};if(farWorld.ended()&&S.far.isle===1){farSkin.sky='above';farSkin.tone='#f0c9a8'}
  S.i=farSkin.skin;
  try{return draw()}finally{own.i=real;farSkin=null;if(late){late=false;save()}}
 }
 globalThis.farInside=inside;
 renderMap=(base=>function(t){
  if(!onFar())return base(t);
  const out=inside(()=>base(t));
  const card=$('vistaCard');if(card&&card.dataset&&!card.dataset.far){card.dataset.far='1';card.innerHTML='<b>'+farWorld.isle().n+'</b><span>'+farWorld.isle().land+'</span>'}
  return out
 })(renderMap);
 const quiet=(o,k,value)=>{const base=o?.[k];if(base)o[k]=function(...a){return farSkin?value:base.apply(this,a)}};
 for(const o of [typeof villages!=='undefined'&&villages,typeof livingWorld!=='undefined'&&livingWorld,typeof rangerExpeditions!=='undefined'&&rangerExpeditions])if(o)for(const k of ['walkers','roamers','animals'])quiet(o,k,[]);
 quiet(wildMeadow,'populate');quiet(typeof roadPatrol!=='undefined'&&roadPatrol,'paint');
 if(typeof landforms!=='undefined')for(const k of ['prepare','ready','river','ridges','shelf','onLip','garden'])quiet(landforms,k,false);
 districtLife=(base=>function(...a){if(!farSkin)return base(...a)})(districtLife);
 witnessTrail=(base=>function(...a){if(!farSkin)return base(...a)})(witnessTrail);
 regionalLight=(base=>function(...a){if(!farSkin)return base(...a)})(regionalLight);
 streetBanners=(base=>function(){return farSkin?[]:base()})(streetBanners);
 islandArchitecture=(base=>function(p){
  if(p.farArt)return farArt.sprite(p.farArt);
  if(farSkin&&p.id==='lamp')return farArt.picture('lamphouse')||base(p);
  if(farSkin&&p.obj===10&&!p.id)return objs[10];
  return base(p)
 })(islandArchitecture);
 // The town plan answers for the new towns, so paving, stairs, the arriving
 // camera and the evening light all work there too.
 const plans=farIsles.map(q=>({rows:q.rows,medal:[0,42,0],bunting:[],quay:false,dirt:q.shell?true:false}));
 const T=townPlans,old={...T};
 T.plan=i=>farSkin?plans[S.far.isle]:old.plan(i);
 T.inside=(x,y,i)=>farSkin?Math.abs(x-farWorld.isle().hub[0])<=12&&y>=38&&y<38+farWorld.isle().rows.length:old.inside(x,y,i);
 T.token=(x,y,i)=>farSkin?farWorld.token(x,y):old.token(x,y,i);
 T.paved=(x,y)=>farSkin?!plans[S.far.isle].dirt&&T.inside(x,y):old.paved(x,y);
 T.find=(ch,i)=>{if(!farSkin)return old.find(ch,i);const p=thingsMap.get(S.far.isle?'pim':'moot');return p&&ch==='!'?[p.x,p.y]:undefined};
 // Newcomers wear a borrowed drawing with its colours changed.
 const V=wildfrontVisual,pose=V.fieldPose,person=V.fieldPerson,url=V.personUrl;
 V.fieldPose=(id,...a)=>{const q=!(typeof folkArt!=='undefined'&&folkArt.has?.(id))&&farArt.newcomer(id);return q?farArt.picture('cast-'+id)||farArt.dress(id,pose(q[1],...a)):pose(id,...a)};
 V.fieldPerson=(id,...a)=>{const q=!(typeof folkArt!=='undefined'&&folkArt.has?.(id))&&farArt.newcomer(id);return q?farArt.dress(id,person(q[1],...a)):person(id,...a)};
 V.personUrl=id=>farArt.newcomer(id)?farArt.face(id):url(id);
 castPortrait=(base=>function(face,...a){return farArt.newcomer(face)?farArt.face(face):base(face,...a)})(castPortrait);
 showMap=(base=>function(){if(onFar())farArt.warmFaces();return base()})(showMap)
})();

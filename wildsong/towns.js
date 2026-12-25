'use strict';
// Eight towns, eight plans. Each plan is a small drawing of the streets
// around the landing: 25 cells wide, centred on the ferry arrival tile, so a
// layout can be read and changed by eye. Everything outside the drawing, and
// every space inside it, keeps the older coast exactly as it was.
//
//  .  open ground     :  street        =  timber deck or bridge
//  ~  water           i  ice, walkable g  tall grass
//  #  terrace wall    _  stairs        T  tree     Y  second tree
//  R  rock            f  flowers       L  lamp     b  barrels
//  !  town landmark (solid)            W  solid ground beside it
//  H rest  S shop  O lodge  U workshop  P ferry  K lantern keeper
//  N friend  V resident  I red lantern  C treasure  D kiln lift
//
// Doors open onto the cell below a building. The arrival tile never moves,
// because old saves, the air stop and defeat all return there.
const townPlans=(()=>{
 const TOP=38,HALF=12;
 const plans=[
 {// Bellhaven: a grand stair down to a round harbour, lighthouse on its arm.
  rows:[
 '.T.f.T..T..:::..T..Y.f.T.',
 ':::.O..T.H.:::..U.T..::::',
 'T.:::::::::::::::::::::::',
 'T.#########___#########.:',
 ':::::::fL:::::::Lf:::::::',
 '.T.S..:::::::::::N:..V.T.',
 '...:::::I:::::::::::::.f.',
 '.b.::::~~~~~=~~~~::::::..',
 '..fL:=~~~~~~=~~~~~~=:L.T.',
 '.Y.::=~~~~~~=~~~~~~=::...',
 '...::=~~~~~~P~~~~~~=.!...',
 'T..::=~~~~~~~~~~~~~=::..T',
 '.f.K::=~~~~~~~~~~~=::f...'],
  landmark:{art:['premium','landmark-0'],w:4.9,h:5.7,r:1},
  gate:{art:['architecture','arch'],x:0,y:38,w:5.3,h:5.1},
  quay:true,medal:[0,43.1,3.5],walk:[0,3,40],bunting:[[-6,-2,41.6],[2,6,41.6]],
  props:[['fountain',-3.5,44.4,2.3,2.4],['boat',-4,48.6,2.5,2.4],['boat',4.4,46.6,2.1,2.1]]},
 {// Coral Key: stilt lanes across a lagoon, with the pearl stage on its own reef.
  rows:[
 '~~~~.Tf.~~.:::.~~~~.f.T  ',
 '~~~f::::===:::=====:::   ',
 '~~~.T:.~~~~~=~~~~~~~=.Y  ',
 '~~~.H:~~~~~~=~~~W!W~=f.  ',
 '~~~.::===============::  ',
 '~~~.f:~~~~~~==N~~~~~.:S  ',
 '~~~~.=~~~~~~~=~~~~~~=::  ',
 '~~~~.=~~~T~~~=~~~~~~=f.  ',
 '~~~~U=~.TO..~=======::.  ',
 '~~~~=====::::=~~~=~~.V   ',
 '~~~~~~~~T.Kf~~~~~=~~.:   ',
 '~~~~~~~~~~~~~~~~~=::::   ',
 '~~~~~~~~~~~~~~~~~P~~~    '],
  landmark:{art:['architecture','1-spire'],w:5.9,h:5.4,r:1},
  medal:[1,42.4,0],walk:[6,10,49],dirt:true,bunting:[[-6,-1,42.2],[8,11,39.4]],
  props:[['boat',-3.4,44.3,2.1,2.1],['boat',4,44.7,2.4,2.4]]},
 {// Cinder Cay: foundry terraces either side of a lava race with iron bridges.
  rows:[
 '.T.f.....W.:::.T.~~~.T..Y',
 '::::..W!WW:::::::====::::',
 'T.::::...:::::::.~~~.f..T',
 '#######___########~~#####',
 '.::::::::::::::::.~~.H.f.',
 '.S.fD.::::::::::::~~.::..',
 '.::::::::::::::N::==::::.',
 '.T.f..:::::::::..~~~.T.f.',
 '.U..V.::::::::.~~~~.O.b..',
 '.:::::::I:::::.~~~~.::...',
 'T.f.:::::::::::===:::::.T',
 '.T..==::R:::.K~~~~.f.T...',
 '~~~~=~~~.::~~~~~~~~~.T.f.',
 '    P                    '],
  landmark:{art:['reach','regionart2'],w:6.4,h:6.3,r:2},
  medal:[0,43.4,3.8],walk:[-6,2,43],bunting:[[-9,-5,42.2],[4,5.5,42.2]],
  props:[['orecart',6,40.3,2.4,2.2]]},
 {// Fernwild: lanes wander round a giant hollow tree and a lily stream.
  rows:[
 '.T~~f.T....:.f..W!WW..T.f',
 ':::==::.f.::...T....T::::',
 'T.f~~.:::::::::.....:::.T',
 '..T~~~...f::::::::::::f..',
 '.H..~~~.T..:::.f..:.T.S..',
 '.::..~~~.T::::::..::::::.',
 '.f:::~~~f:::.fN...T.:.f..',
 '.T..:==::::.~~~..Y..:::T.',
 '..U..~~.:f.~~~~~.f.O..:::',
 '.f::==::::.~~~~~~.::::.f.',
 'T..f.~~.T::I~~~~f.V:.T...',
 '.Y.K::=:::=:.f..::::.f.T.',
 '     ~~~f~=~~~T..f.      ',
 '          P              '],
  landmark:{art:['premium','landmark-3'],w:9.4,h:9.8,r:2},
  medal:[1,42.4,0],dirt:true,walk:[-3,-1,44],bunting:[],
  props:[['fern8',5,45.2,2.2,2.2],['fern7',-5.6,44.2,1.7,1.6]]},
 {// Voltridge: a hill town of three ledges, joined by one switchback.
  rows:[
 '.T.f...W!WW.:::.Y.f..T.Y.',
 ':::::::...:::::::::::::::',
 '#########################',
 '.T.S...:::::::::::.H.T...',
 '.::::::::::::::::::::::f.',
 '.f.T.f.L:::::::NL.f.T.:R.',
 '######___################',
 '.f..:::::....f...::...O.T',
 '.T.U.:::::::::::::::::::.',
 '.f.::::V::::I:::::.L.f:..',
 'T..R..::=::::f.K.::::::.T',
 '.Y.f..T.=.T.f~~~~~.T..f..',
 '~~~~~~~~P~~~~~~~~~~~~    '],
  landmark:{art:['architecture','4-spire'],w:5.6,h:6.5,r:1},
  medal:[0,46.2,3.2],walk:[-5,1,41],bunting:[[-4,4,45.2]],
  props:[['wind',7.2,39.1,3.6,3.9]]},
 {// Snowcap: houses gathered round a frozen lake you can walk across.
  rows:[
 '~~.T.W!W...:::..T..f.Y.. ',
 '~~::::.f:::::::::::::::: ',
 '~~.T.:::iiiiiiii:::.S.f. ',
 '~~~H.::iiiiiiiiii::.:.T. ',
 '~~~::::iiiiiiiiiNi:::::. ',
 '~~~.f.iiiiiiiiiiiii:.f.T ',
 '~~~T.::iiiiiiiiiii::..f. ',
 '~~~.U.:.iiiiiiiii.:.O..T ',
 '~~~::::::.iiiii.:::::::. ',
 '~~~~.f.T.::::::::I:==..f ',
 '~~~~~T..V..K::.T.f.=.T.. ',
 '~~~~~~~Y..T..f..~~~=~~   ',
 '                   P     '],
  landmark:{art:['premium','landmark-5'],w:6.4,h:6.5,r:1},
  medal:[0,42,0],dirt:true,walk:[-4,6,40],bunting:[[-5,-2,40],[4,7,40]],props:[]},
 {// Gloam Isle: a crooked lantern lane that keeps crossing a dark canal.
  rows:[
 '.T.~~~f.T..:::.W!W..T..f.',
 ':::===::::::::..C.:::::::',
 'T.f.~~~.Y..:.f...f:..T.f.',
 '.H..~~~~~~~=~~~~~~=~..f..',
 '.::.f.~~~~~=:~~~~~=~~S.:.',
 '.f::::.L.::::::::::::::::',
 'T...:::::::..NL:::::.f...',
 '.O.f..Y..:::.f.T..~~~.T..',
 '.::::::::::::::I:.~~~~.f.',
 '.f.T.::.f.K.::::===~~~.Y.',
 'T..f.=.T..U..V.::.=:~~~..',
 '.Y...=..f.::::::.f=.~~~~~',
 '~~~~~=~~~~~~~~~~~~~~     ',
 '     P                   '],
  landmark:{art:['premium','landmark-6'],w:6.2,h:5.9,r:1},
  quay:true,medal:[-1,43.6,3.1],dirt:true,walk:[-3,0,43],bunting:[[-4,-1,43.4]],props:[]},
 {// Sunspire: a processional stair, a golden gate and a long mirror pool.
  rows:[
 '.Y.f.Y..Y::::::Y..Y.f.Y..',
 ':::::::::::::::::::::::::',
 '##########_____##########',
 '.f...H.Y:::::::::..Y.O.f.',
 '.:::::::::::::::::::::::.',
 '##########_____##########',
 '.f.U.Y.::::::::::.Y.S..f.',
 '.::::::::~~~~~~~::::::::.',
 '.f.T.V.::~~~~~~~::..f..T.',
 'T..f..I::~~~~~~~::N..Y...',
 '.Y..f..:::::::::::..K..f.',
 '.T..Y.f..:::::::::f..Y.T.',
 '.f..T..T..R..f..:=:.T.f..',
 '~~~~~~~~~~~~~~~~~P~~~~~~~'],
  gate:{art:['architecture','7-site'],x:0,y:38,w:6.6,h:6.4},
  quay:true,medal:[0,42,0],walk:[-5,3,44],bunting:[],
  props:[['terrace',-6.4,47.2,2.6,1.9],['terrace',6.4,47.2,2.6,1.9]]}
 ];
 const plan=(i=S.i)=>plans[i];
 const inside=(x,y,i=S.i)=>{const p=plan(i);return !!p&&Math.abs(x-hubs[i])<=HALF&&y>=TOP&&y<TOP+p.rows.length};
 const token=(x,y,i=S.i)=>inside(x,y,i)?plan(i).rows[y-TOP][x-hubs[i]+HALF]||' ':' ';
 const walkable={'.':'.',':':':','=':'=','_':':','i':':','g':'g',f:'.'};
 const fixtures={H:'heal',S:'shop',O:'home',U:'studio',P:'port',K:'skiff',N:'friend',V:'villager',I:'watch',C:'chest',D:'dockLift'};
 const buildings=new Set(['H','S','O','U']);
 let walls=[];
 function find(char,i=S.i){
  const p=plan(i);
  for(let y=0;y<p.rows.length;y++){const x=p.rows[y].indexOf(char);if(x>=0)return [x-HALF+hubs[i],y+TOP]}
 }
 // Runs once per generated coast, after the regional districts and before
 // the residents, patrols and visitors choose their own places.
 function build(){
  walls=[];
  const i=S.i,p=plan(i);
  if(!p||!onMainland())return;
  const cx=hubs[i],rows=p.rows,own=new Set(Object.values(fixtures));
  const drawn=(x,y)=>token(Math.round(x),Math.round(y),i)!==' ';
  trees=trees.filter(t=>!drawn(t.x,t.y));
  const decor=(x,y,dressing,w,h,more={})=>trees.push({x,y,obj:9,dressing,w,h,town:true,...more});
  const tree='biomes'+treeKey(i),other='biomes'+(treeKey(i)===2*i?2*i+1:treeKey(i)-1);
  const land={};
  for(let v=0;v<rows.length;v++)for(let u=0;u<rows[v].length;u++){
   const k=rows[v][u],x=cx-HALF+u,y=TOP+v,r=rd(x+3,y*1.7);
   if(k===' '||x<1||x>=W-1||y>=H-1)continue;
   land[k]??=[x,y];
   const ground=walkable[k]??(k==='~'?'~':k==='V'||k==='I'?':':'X');
   setCell(x,y,ground);
   if(k==='T')decor(x,y,tree,3.1+r*.8,3.3+r*.9);
   else if(k==='Y')decor(x,y,other,2.7+r*.7,2.9+r*.8);
   else if(k==='R')decor(x,y,other,1.5,1.4);
   else if(k==='L')decor(x,y,'lamp',1.15,2.4);
   else if(k==='b')decor(x,y,'barrels',1.2,1.25);
   else if(k==='f')decor(x+(r-.5)*.3,y,'flowers',1.5+r*.5,.95+r*.25);
   else if(k==='g')trees.push({x,y,obj:8,w:1.1,h:.88});
   else if(k==='.'&&r>.8)decor(x+.3*(r-.9),y,'flowers',1+r*.3,.62)
  }
  for(const [k,id] of Object.entries(fixtures)){
   const f=thingsMap.get(id),at=land[k];
   if(!f||!at)continue;
   [f.x,f.y]=at;
   if(buildings.has(k)){
    for(let d=-1;d<=1;d++)setCell(at[0]+d,at[1],'X');
    if(!':='.includes(terrain(at[0],at[1]+1)))setCell(at[0],at[1]+1,terrain(at[0],at[1]+1)==='~'?'=':':');
    trees=trees.filter(t=>!t.town||t.y!==at[1]||Math.abs(t.x-at[0])>1)
   }
  }
  // Anyone else already standing in the drawn area keeps their post, with a
  // clear cell in front. Loose wildlife moves to the nearest open ground.
  for(const f of landmarks){
   if(own.has(f.id)||!drawn(f.x,f.y))continue;
   if(f.mon){if('~X'.includes(terrain(f.x,f.y))){const at=nearest(f.x,f.y,(x,y)=>'g.'.includes(terrain(x,y))&&!!route(cx,42,x,y,true));if(at)[f.x,f.y]=at}continue}
   setCell(f.x,f.y,'X');if('~X'.includes(terrain(f.x,f.y+1)))setCell(f.x,f.y+1,':')
  }
  const mark=land['!'];
  if(mark){
   const m=p.landmark;
   for(let d=-m.r;d<=m.r;d++)if(terrain(mark[0]+d,mark[1])!=='~')setCell(mark[0]+d,mark[1],'X');
   trees.push({x:mark[0],y:mark[1],obj:9,w:m.w,h:m.h,townArt:m.art,town:true,centre:true})
  }
  if(p.gate)trees.push({x:cx+p.gate.x,y:p.gate.y,obj:9,w:p.gate.w,h:p.gate.h,townArt:p.gate.art,town:true,centre:true,open:true});
  for(const [name,dx,y,w,h] of p.props||[])
   trees.push({x:cx+dx,y,obj:9,w,h,town:true,centre:true,...(name==='boat'?{townArt:['reach','outposts7'],afloat:true}:{dressing:name})});
  // A terrace wall is drawn in short upright lengths, sorted with the crowd.
  for(let v=0;v<rows.length;v++)for(let u=0;u<rows[v].length;u++){
   if(rows[v][u]!=='#')continue;
   let n=1;while(rows[v][u+n]==='#'&&n<5)n++;
   const wall={x:cx-HALF+u+(n-1)/2,y:TOP+v,w:n,h:1.3,obj:9,wall:n,town:true,left:rows[v][u-1]!=='#',right:rows[v][u+n]!=='#',seed:u+v*31};
   walls.push(wall);trees.push(wall);u+=n-1
  }
 }
 function nearest(x,y,ok,reach=26){
  for(let d=0;d<=reach;d++)for(let a=-d;a<=d;a++)for(const b of d===Math.abs(a)?[0]:[d-Math.abs(a),Math.abs(a)-d])
   if(x+a>0&&y+b>0&&x+a<W&&y+b<H&&ok(x+a,y+b))return [x+a,y+b]
 }
 // An older save can stop where a wall, a canal or a house now stands. Step
 // to the closest tile that still joins the landing instead of resetting.
 function rescue(){
  if(!onMainland()||!plan())return false;
  const hub=[hubs[S.i],42],stuck=!passable(S.x,S.y);
  if(!stuck&&(S.y<27||S.y>54||Math.abs(S.x-hub[0])>HALF+3||route(S.x,S.y,...hub)))return false;
  const seen=new Set([hub[1]*W+hub[0]]),q=[hub];
  for(let n=0;n<q.length;n++)for(const [dx,dy] of dirs){
   const x=q[n][0]+dx,y=q[n][1]+dy,k=y*W+x;
   if(x<0||y<0||x>=W||y>=H||seen.has(k)||'X~^'.includes(terrain(x,y)))continue;
   seen.add(k);q.push([x,y])
  }
  const at=nearest(S.x,S.y,(x,y)=>seen.has(y*W+x),16);
  if(!at)return false;
  [S.x,S.y]=at;return true
 }
 // Keep pop-up stalls and lodges out of the view from the landing.
 function clearing(x,y){return onMainland()&&inside(x,y)&&Math.abs(x-hubs[S.i])<5&&y>39&&y<47}
 function paved(x,y){return inside(x,y)&&!plan().dirt}
 return {build,rescue,clearing,plan,plans,inside,token,find,paved,get walls(){return walls}}
})();

'use strict';
// Vary the shoreline, river, approach and trail order at every station.
const platforms=[
 [6,18,31,7,8,6,32,18],[32,16,8,8,30,6,7,18],[9,16,33,18,15,5,27,7],[28,18,13,6,5,18,34,10],
 [12,18,32,8,24,15,6,8],[32,19,8,16,22,6,10,6],[7,20,26,6,33,16,8,9],[31,19,20,4,6,19,10,8]
];
function generateStop(){
 vaultMode=false;W=41;H=32;trees=[];landmarks=[];thingsMap=new Map;water=[];near=null;
 const i=S.i,bases=starBases(i),occupied=new Set,keep=new Set;
 let seed=13207+i*5707;
 const roll=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{
 let coast=Math.abs((x-20)/19.3)**5+Math.abs((y-16)/14.7)**5+.16*Math.cos(.45*x+i)+.12*Math.sin(.62*y+i);
 let river=Math.abs((i%2?x-17:y-13)-Math.round(3*Math.sin((i%2?y:x)*.29+i)))<1.45;
 let pool=((x-(i%2?28:12))/5)**2+((y-12)/3.6)**2<1;
 return coast>1||river||pool?'~':'.'
 }));
 const plot=(x,y,r=1)=>{for(let u=x-r;u<=x+r;u++)for(let v=y-r;v<=y+r;v++){
 if(terrain(u,v)==='~')setCell(u,v,'.');keep.add(v*W+u)
 }};
 const pathTo=(x,y,u,v)=>{let draw=()=>{setCell(x,y,'~='.includes(terrain(x,y))?'=':':');keep.add(y*W+x)};
 draw();while(x!==u||y!==v){if(x!==u&&(y===v||roll()<.6))x+=Math.sign(u-x);else y+=Math.sign(v-y);draw()}};
 const add=(id,x,y,obj,label,w,h,who=false,mon=null)=>{
 let p={id,x,y,obj,w,h,label,who,mon,radius:0};landmarks.push(p);thingsMap.set(id,p);occupied.add(x+W*y);
 if(!mon)setCell(x,y,'X')
 };
 let [a,b,c,d,e,f,g,h]=platforms[i],sites=[[a,b],[c,d],[e,f],[g,h]];
 plot(20,25,5);for(let p of sites)plot(...p,2);
 for(let x=4;x<=36;x++)setCell(x,24,terrain(x,24)==='~'?'=':':');
 for(let [x,y] of sites){pathTo(x,24,x,y+1);pathTo(20,22,x,y+1)}
 for(let j=0;j<4;j++){let [x,y]=sites[j],[u,v]=sites[(j+1)%4];pathTo(x,y+1,u,v+1)}
 pathTo(15,26,25,26);pathTo(20,26,20,22);
 for(let x of [17,23])pathTo(x,28,x,24);
 // The sprites are anchored to their feet. Leave a generous apron around every doorway.
 add('station',18,24,32,'Starline',3.5,3.15);
 add('train',22,24,33,'Coast',2.45,2.55);
 add('heal',17,28,45,'Picnic',2,1.7);
 add('shop',23,28,47,'Shop',2.3,2.65);
 add('contact',a,b,32+i,castNames[32+i],1.6,1.95,true);
 add('case',c,d,46,'Mail case',1.65,1.4);
 add('post',e,f,34,'Postbox',1.3,1.9);
 add('racer',g,h,40+i,castNames[40+i],1.55,1.93,true);
 for(let [x,y] of sites){
 setCell(x-2,y-1,'X');trees.push({x:x-2,y:y-1,obj:36+i,w:2.6,h:2.9})
 }
 for(let j=0;j<bases.length;j++){
 let [x,y]=[[12,21],[28,21],[20,11]][j];if(i%2)[x,y]=[40-x,y];
 plot(x,y,1);pathTo(x,y,20,23);
 add('roamerStar'+j,x,y,0,'',1.48,1.55,false,bases[j])
 }
 // Restore solids wherever a final path has met a landmark.
 landmarks.filter(p=>!p.mon).forEach(p=>setCell(p.x,p.y,'X'));
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
 const k=terrain(x,y);
 if(k==='~'){if(roll()<.52)water.push([x+roll()-.5,y+roll()-.5,roll()*6]);continue}
 if(k!=='.'||keep.has(x+y*W)||occupied.has(x+y*W))continue;
 if(Math.sin(x*.61+i)+Math.cos(y*.67+i)>.65){
 setCell(x,y,'g');trees.push({x,y,obj:8,w:1.05,h:.83})
 }else if(roll()<.19){
 let obj=roll()<.19?36+i:pickFrom(i,roll()),scale=1.37+roll()*.85;
 trees.push({x,y,obj,w:scale,h:1.23*scale});setCell(x,y,'X')
 }else if(roll()<.09)trees.push({x,y,obj:9,w:.79,h:.64})
 }
 // Trim the shared platform with native plants and local architecture.
 const detail=(x,y,obj,w,h)=>{
 if(terrain(x,y)!=='.')return;
 trees.push({x,y,obj,w,h});if(obj!==9)setCell(x,y,'X')
 };
 detail(19,25,9,1,.65);detail(21,25,9,1,.65);
 detail(20,29,36+i,2.45,2.22);detail(18,29,9,1.2,1);detail(22,29,9,1.2,1);
 detail(16,25,35,1.04,1.18);detail(24,25,36+i,1.8,1.85);
 detail(16,23,36+i,1.95,2);detail(24,23,pickFrom(i,.72),2.07,2.8);
 detail(15,29,44,2.41,2.66);detail(25,29,pickFrom(i,.2),2.2,2.5);
 for(let x of [16,18,19,21,22,24])detail(x,30,pickFrom(i,x%5/5),1.73,1.89);
 if(!Number.isInteger(S.x)||!Number.isInteger(S.y)||'~X'.includes(terrain(S.x,S.y))||!route(S.x,S.y,20,26)){S.x=20;S.y=26}
 ground=paint(i);
 const z=ground.getContext('2d');
 for(let x=4;x<=36;x++){let u=x*R,v=24*R;z.fillStyle='#674638';for(let t=1;t<R;t+=8)z.fillRect(u+t,v+1,5,R-2);
 for(let t of [Math.round(R*.21),Math.round(R*.71)]){z.fillStyle='#493745';z.fillRect(u,v+t,R,4);z.fillStyle='#e0c190';z.fillRect(u,v+t,R,2)}}
}
function railAction(id){
 const i=S.i,s=stops[i],n=32+i;
 if(id==='station')return starMap();
 if(id==='train')return returnCoast();
 if(id==='shop')return shopUI();
 if(id==='heal'){healAll();song([440,523,659,880]);return msg('Platform picnic','<div class="rested">'+party().map(m=>img(m.id)).join('')+'</div><p>Warm buns and berry tea. Everyone recovered all HP and move uses.</p>')}
 if(id==='contact'){
 if(stamps()===8&&!S.flags.lastRun)return lastRun();
 if(has('posted'))return talk(castNames[n],n,s.aside,'See you');
 if(has('opened'))return talk(castNames[n],n,'That address is just up the line. Drop it into the red postbox.','Walk there',()=>go('post'),closeUI);
 let hello=i===6&&!has('posted',3)?'Arin says there’s a letter in the nursery for a girl in yellow boots. I still have the boots. My dad never told me how he got me out.':i===7&&has('posted',6)?'You’ve got my daughter’s whistle. I thought she’d thrown it into the sea. I can explain why the last train ran. I don’t know how to explain why I stayed here.':s.hello;
 return reelStart(s.title,stopArt(i),[[n,hello],[i===0?4:32,s.clue]],()=>{refreshQuest('dispatch')},{ok:'Find the case',exit:closeUI})
 }
 if(id==='racer'){
 const champ=!!S.flags.lastRun,lv=champ?55:areas[i].l+2;
 let team=champ?[...new Set([...s.team.map(x=>familyStart(x)+2),[81,84,90,96,102,72,75,108][i]])]:s.team;
 return reelStart('Platform match   /   '+s.name,stopArt(i),[[40+i,champ?'A full train means a full house for our rematch. I’ve saved my strongest team for you.':s.duel],['Lining up',team.map(id=>img(id,'matchIcon')).join('')+'<br>'+arenaText(i)]],()=>startBattle('rail',team,lv,castNames[40+i]),{ok:'Battle • Lv. '+lv,exit:closeUI})
 }
 if(has('posted'))return postBook();
 if(!has('dispatch'))return talk('Arin',32,'We’ll need a name before we can do anything with that case. Let’s ask '+castNames[n]+'.','Find '+castNames[n],()=>go('contact'),closeUI);
 if(!has('opened')){
 if(id==='post')return talk('Arin',32,'Still missing the address. It’ll be in the brass case.','Find the case',()=>go('case'),closeUI);
 if(s.kind==='find'){
 if(S.seen.includes(s.want))return openCase();
 return modal('A familiar outline','<div class="stack center"><div class="unknown">'+img(s.want,'resultMon','')+'</div><p>'+s.clue+'</p>'+btn('Follow its tracks','trackLocal('+s.want+')','primary')+'</div>')
 }
 if(s.kind==='code')return modal('Set the signal','<div class="stack"><p>'+s.clue+'</p>'+s.options.map((text,j)=>btn(text,'signalAnswer('+j+')')).join('')+'</div>');
 return dialStart()
 }
 if(id==='case')return openCase();
 reelStart(s.title,stopArt(i),[['The red postbox','A little brass flag rises. You hear footsteps along the platform.'],[n,s.reply,{notes:[523,659,784]}],[32,()=>stamps()===7?'All eight stamps. Hand me the blank envelope. It’s got a crease down the middle, just like the others.':'Another star in the bag. That’s '+(stamps()+1)+' delivered. Keep the postmark. Something’s printed across the back.']],()=>{
 if(!has('posted')){flag('posted');S.items.prism+=2;S.coins+=100;save();hud()}
 flash();song([392,494,587,784]);let next=nextStop();
 modal('Letter delivered','<div class="stack center"><div class="postseal">'+ico('post')+'</div><h3>'+stamps()+' / 8 stamped</h3><p>2 Prism crystals and 100 coins</p>'+(stamps()===8?btn('The ninth envelope','lastRun()','primary'):next>=0?btn('Next • '+stops[next].name,'travelRail('+next+')','primary'):btn('Continue on the coast','returnCoast()','primary'))+btn('Stay and explore','closeUI()')+'</div>')
 },{ok:'Stamp the ticket',exit:closeUI})
}
function signalAnswer(j){if(stops[S.i].answer===j)return openCase();tone(147);toast('No signal. Read the clue and try again.')}
function openCase(){
 const s=stops[S.i];if(!has('opened')){flag('opened');save();hud();song([494,659,784])}
 modal('Forwarding address','<div class="stack"><div class="letter"><h3>'+s.to+'</h3><p>'+s.body+'</p>'+ico('post')+'</div>'+btn('Walk to the postbox',"go('post')",'primary')+btn('Keep exploring','closeUI()','small')+'</div>')
}
// A single-stroke trail. Hints solve from the current position and never spoil a full path.
let links=[],trailNodes=[],railsUsed=[];
const lampCoords=[[15,73],[15,28],[50,12],[85,28],[85,73],[50,88],[50,50]];
function dialStart(){
 let sol=S.i===0?[0,1,3,0,4,3]:S.i===3?[0,1,2,3,1,6,3,4,5,0]:[5,0,1,6,4,5,6,3,2,1,3,4];
 links=sol.slice(1).map((v,j)=>[sol[j],v]);trailNodes=[sol[0]];railsUsed=[];drawDial()
}
function availableLinks(n,used){return links.flatMap((v,i)=>v.includes(n)&&!used.includes(i)?[i]:[])}
function otherNode(n,i){return links[i][0]===n?links[i][1]:links[i][0]}
function dialSolve(n,used){
 if(used.length===links.length)return [];
 for(let i of availableLinks(n,used)){let v=otherNode(n,i),rest=dialSolve(v,[...used,i]);if(rest)return [v,...rest]}
 return null
}
function dialMove(v){
 let n=trailNodes.at(-1),idx=availableLinks(n,railsUsed).find(i=>links[i].includes(v)&&v!==n);
 if(idx===undefined){toast('Use a bright rail from the gold lamp.');return}
 trailNodes.push(v);railsUsed.push(idx);tone(330*2**((railsUsed.length%8)/8),.29);
 if(links.length===railsUsed.length)return openCase();
 drawDial()
}
function dialUndo(){if(railsUsed.length){railsUsed.pop();trailNodes.pop()}drawDial()}
function dialHint(){let ans=dialSolve(trailNodes.at(-1),railsUsed);if(ans)drawDial(ans[0]);else toast('That route ends early. Undo a step or restart.')}
function drawDial(hint=-1){
 const n=trailNodes.at(-1),moves=availableLinks(n,railsUsed).map(i=>otherNode(n,i));
 const seg=links.map(([a,b],j)=>'<line x1="'+lampCoords[a][0]+'" y1="'+lampCoords[a][1]+'" x2="'+lampCoords[b][0]+'" y2="'+lampCoords[b][1]+'" stroke="'+(railsUsed.includes(j)?'#39728b':'#effffc')+'"/>').join('');
 modal('Light the line','<div class="stack"><div class="line"><h3>From the gold lamp</h3><b>'+railsUsed.length+' / '+links.length+'</b></div><p>'+(moves.length?'Tap a bright neighbour. Cross each rail once. You can revisit a lamp.':'A dead end. Undo a step or restart the route.')+'</p><div class="lampBoard"><svg viewBox="0 0 100 100" preserveAspectRatio="none" stroke-width="1.6">'+seg+'</svg>'+lampCoords.map(([x,y],j)=>links.some(l=>l.includes(j))?'<button aria-label="Lamp '+(j+1)+'" onclick="dialMove('+j+')" class="'+(j===hint?'suggest':n===j?'now':moves.includes(j)?'ready':'')+'" style="left:'+x+'%;top:'+y+'%" '+(moves.includes(j)?'':'disabled')+'>'+ico(n===j?'star':'volt')+'</button>':'').join('')+'</div><div class="line">'+btn('Undo','dialUndo()','small',!railsUsed.length)+btn('Restart','dialStart()','small')+btn('Hint','dialHint()','small sea')+'</div></div>')
}

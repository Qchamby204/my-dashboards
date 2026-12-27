'use strict';
// The Twelfth Bun. Runs the six episodes written in tale-data.js.
//
// Everything saved lives in S.tale: the episode, the step inside it, the people
// already spoken to and the choices. Every step can be left and picked up again,
// so closing the game at any point loses at most one conversation.
const twelfth=(()=>{
 const T=taleScript,E=T.e,f=T.f,st=()=>S.tale;
 const open=(d=S)=>!!d?.flags?.coda;
 const active=()=>!!st()&&!st().done;

 // ---- saves ----
 function restore(d){
  const raw=d.tale;
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||!d.flags?.coda){delete d.tale;return}
  const flags={};
  for(const k of ['hand','coat','told','tables','isign','ninesigns','gave','shared','asked'])if(raw.flags?.[k])flags[k]=1;
  const n=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
  d.tale={v:1,ep:n(raw.ep,5),step:0,flags,name:typeof raw.name==='string'&&raw.name.trim()?raw.name.slice(0,16):d.hero||'Rowan',
   talked:Array.isArray(raw.talked)?raw.talked.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,8):[],
   kept:Array.isArray(raw.kept)?raw.kept.filter(k=>/^[a-z]{1,12}$/.test(k)).slice(0,5):[],
   theory:['smuggle','wreck','rescue'].includes(raw.theory)?raw.theory:'',saved:n(raw.saved,40),gap:n(raw.gap,5),done:raw.done?1:0,gift:raw.gift?1:0};
  d.tale.step=n(raw.step,plan[d.tale.ep].length-1)
 }

 // ---- the six episodes ----
 const scene=(rows,title)=>({scene:rows,title}),panel=(name,task)=>({panel:name,task}),fight=k=>({fight:k});
 const who=(id,actor,near,rows)=>({id,actor,near,rows});
 const plan=[
  [scene(E[0].arrive),{walk:0,task:'Ask about last night',clue:'Sal is by the water, Tolliver is near the belfry and Kip is at the bakery.',people:[
    who('sal',55,'port',E[0].sal),who('tolliver',51,'heal',E[0].tolliver),who('kip',50,'studio',E[0].kip)]},
   panel('board','Work out what doesn’t fit'),panel('theory','Decide what the thief is doing'),scene(E[0].sable),fight('sable'),scene(E[0].after),{end:1}],
  [scene(E[1].plan),{walk:0,task:'Set a trap',clue:'Kip has the window. Orlo has the only good chart.',people:[who('kip',50,'studio',E[1].kip),who('orlo',5,'home',E[1].orlo)]},
   scene(E[1].wait),panel('chase','Follow them through town'),scene(E[1].face),fight('mirror'),scene(E[1].after),scene(E[1].tag),{end:1}],
  [scene(E[2].start),panel('evidence','Go through Orlo’s drawer'),scene(E[2].truth),scene(E[2].choice),scene(E[2].mira),{end:1}],
  [scene(E[3].start),{walk:5,task:'Ask about a ninth station',clue:'Wren is by the rest house. Neve is near the ferry.',people:[who('wren',21,'heal',E[3].wren),who('neve',13,'port',E[3].neve)]},
   scene(E[3].room),panel('nights','The first winter'),scene(E[3].meet),scene(E[3].letters),scene(E[3].choice),scene(E[3].sent),{end:1}],
  [scene(E[4].start),scene(E[4].orlo),fight('orlo'),scene(E[4].open),panel('boats','Bring everyone off'),scene(E[4].wall),scene(E[4].orlolast),{end:1}],
  [scene(E[5].start),{walk:0,task:'Find who’ll stand with you',clue:'Nell is by the ferry. Mira is near the rest house.',people:[who('nell',16,'port',E[5].people.nell),who('mira',4,'heal',E[5].people.mira)]},
   panel('hearing','Tell them what happened'),scene(E[5].verdict),scene(E[5].names),{scene:E[5].named,name:1},scene(E[5].dare),fight('last'),scene(E[5].gift),scene(E[5].last),{end:1}]
 ];
 const step=()=>plan[st().ep][st().step];
 const save1=()=>{save()};

 // ---- moving through it ----
 function begin(){
  if(!open())return;if(st())return resume();
  S.tale={v:1,ep:0,step:0,flags:{},name:S.hero||'Rowan',talked:[],kept:[],theory:'',saved:0,gap:0,done:0,gift:0};save1();run()
 }
 function next(){st().step++;st().talked=[];save1();run()}
 const ready=()=>mode==='map'&&!B&&!busy&&!reel;
 function resume(){
  if(!st())return begin();
  if(!ready())return;
  if(!['coast','vault','far'].includes(S.area))return msg('Finish up here first','<p>Return to an island’s main path and the story will be waiting in your journal.</p>');
  if(st().done)return chapters();
  closeUI();run()
 }
 function run(){
  const q=step();
  if(q.scene)return play(q.scene(),()=>{if(q.name)rename();next()},titleOf());
  if(q.panel)return panels[q.panel]();
  if(q.fight)return challenge(q.fight);
  if(q.end)return finish1();
  if(q.walk!==undefined){
   if(S.i!==q.walk||S.area!=='coast')travel(q.walk);else{save1();showMap()}
   guiding=true;hud();toast(q.task)
  }
 }
 const titleOf=(e=st().ep)=>'The Twelfth Bun   /   '+(e+1)+'. '+T.titles[e];
 function rename(){if(f('gave')){S.hero=heroName;save1();hud()}}
 function play(rows,end,title=titleOf(),exit=pause){
  heroName=S.hero||'Rowan';
  reelStart(title,'arena/8.webp',rows.map(([w,line,o={}])=>{
   if(typeof w==='function')w=w();
   // Say how everyone feels. Left alone, the portraits smile through anything.
   if((o.other||typeof w==='number')&&!o.expression)o={...o,expression:'guarded'};
   // After the ending Mira and Orlo only smile. This story needs their whole range.
   if(w===4||w===5)o={...o,changed:false};
   if(o.other)return [0,line,{...o,by:w}];
   return [w,line,o.bg?o:{...o,bg:bgLocal()}]
  }),end,{exit})
 }
 function pause(){closeUI();toast('The story will wait in your journal')}
 function finish1(){
  const e=st().ep,[title,text]=E[e].end,last=e===5;
  const prize=[{coins:600,tonic:4},{coins:800,brew:2},{coins:800,prism:2},{coins:1000,seed:1},{coins:1500,prism:3},{coins:3000,prism:5,seed:2}][e];
  desk('<div class="taleEnd"><small>Episode '+(e+1)+' of 6</small><h2>'+(last?'All safe':T.titles[e])+'</h2><p>'+text+'</p><p class="talePrize">'+Object.entries(prize).map(([k,v])=>k==='coins'?'+'+v+' coins':v+' × '+things[k][0]).join(' · ')+'</p>'+
   btn(last?'Back to Bellhaven':'Stop here for now','twelfth.close(0)','primary')+(last?'':btn('Next: '+T.titles[e+1],'twelfth.close(1)','sea'))+'</div>',{leave:null,cls:'taleCurtain',bg:'haven/r0.webp'});
  closing=prize
 }
 let closing=null;
 function close(on){
  if(!closing)return;
  const e=st().ep;for(const [k,v] of Object.entries(closing))if(k==='coins')S.coins+=v;else S.items[k]+=v;closing=null;
  if(e===5)st().done=1;else{st().ep++;st().step=0}
  st().talked=[];save1();closeUI();showMap();
  if(on&&e<5)run();else if(e<5)toast('Episode '+(e+2)+' is in your journal')
 }
 function invite(){
  if(!open()||st()||!onMainland()||!ready()||S.flags.taleAsked)return false;
  S.flags.taleAsked=1;save1();
  play([['A letter from Bellhaven','It’s from Nell. It doesn’t say hello. It says: “Bring back the bell clapper. I mean it.”',{bg:2}],
   [0,'I haven’t got the bell clapper.',{expression:'guarded',bg:2,choices:[['Go to Bellhaven',()=>{invited=1}],['Later',()=>{invited=0}]]}]],
   ()=>{if(invited)begin();else toast('The Twelfth Bun is in your journal')},'The Twelfth Bun',()=>{closeUI();toast('The Twelfth Bun is in your journal')});
  return true
 }
 let invited=0;
 function entry(){
  if(!open())return '';
  const d=st(),head=!d?'A new story · 6 short episodes':d.done?'Finished · Read what happened':'Episode '+(d.ep+1)+' · '+T.titles[d.ep];
  return '<button class="taleCard" onclick="twelfth.resume()"><img src="haven/r0.webp" alt=""><span><small>The Twelfth Bun</small><b>'+head+'</b><em>'+(!d?'Somebody has been signing your name.':d.done?'Everyone’s home.':T.recaps[d.ep]())+'</em></span>'+ico('arrow')+'</button>'
 }
 function chapters(){
  const c=[f('told')?'You told Mira the truth the night you found it.':'You kept Orlo’s secret for three days.',f('ninesigns')?'Nine signed the letter.':'You signed the letter for Nine.',st().saved===40?'You brought all forty off yourself.':'You brought off '+st().saved+'. Orlo went back for the rest.',f('gave')?'You gave the name back and chose your own.':f('shared')?'You share a name.':'You asked Nine what Nine wanted.'];
  modal('The Twelfth Bun','<div class="stack"><p>'+c.join('</p><p>')+'</p>'+btn('Rematch with Nine','twelfth.again()','primary')+'</div>')
 }
 function again(){closeUI();healAll();challenge('last',true)}

 // ---- people on the island ----
 let placed=null;
 const walk=()=>active()&&mode==='map'&&S.area==='coast'&&step()?.walk===S.i&&onMainland()?step():null;
 const waiting=()=>walk()?.people.filter(p=>!st().talked.includes(p.id))||[];
 function clear1(){
  if(!placed)return;
  if(placed.map===map)for(const p of placed.list){if(map[p.y]?.[p.x]==='X')map[p.y][p.x]=p.was;landmarks=landmarks.filter(l=>l!==p);thingsMap.delete(p.id)}
  placed=null;trailCache=null
 }
 function put(){
  clear1();const q=walk();if(!q)return;
  const list=[];
  for(const w of q.people){
   const a=thingsMap.get(w.near)||{x:S.x,y:S.y};let best=null;
   // The nearest quiet patch of ground the player can walk up to.
   for(let r=2;r<11&&!best;r++)for(let dx=-r;dx<=r&&!best;dx++)for(let dy=-r;dy<=r;dy++){
    if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    const x=a.x+dx,y=a.y+dy;
    if(terrain(x,y)!=='.'||Math.hypot(x-S.x,y-S.y)<2||landmarks.some(l=>Math.hypot(l.x-x,l.y-y)<2.4)||trees.some(t=>Math.abs(t.x-x)<1.3&&t.y>=y&&t.y-y<3)||![':','.','='].includes(terrain(x,y+1)))continue;
    const p={x,y};trailCache=null;if(!bestTrail(p))continue;
    best=p;break
   }
   if(!best){best=ring(a);if(!best)continue}
   const p={id:'tale-'+w.id,label:castNames[w.actor].split(' ').at(-1),x:best.x,y:best.y,obj:w.actor,who:true,w:1.6,h:1.75,radius:0,was:terrain(best.x,best.y)};
   map[p.y][p.x]='X';landmarks.push(p);thingsMap.set(p.id,p);list.push(p)
  }
  placed={map,list};trailCache=null
 }
 // Crowded ground: accept any reachable square, paved or not.
 function ring(a){
  for(let r=1;r<16;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=a.x+dx,y=a.y+dy;
   if(!'.g:'.includes(terrain(x,y))||x===S.x&&y===S.y||landmarks.some(l=>Math.abs(l.x-x)<2&&Math.abs(l.y-y)<2))continue;
   trailCache=null;if(bestTrail({x,y}))return {x,y}}
  return null
 }
 function touch(id){
  const q=walk(),w=q?.people.find(p=>'tale-'+p.id===id);if(!w)return;
  const seen=st().talked.includes(w.id);
  play(w.rows(),()=>{
   if(!seen)st().talked.push(w.id);save1();
   if(!waiting().length)return next();
   showMap();guiding=true;hud();toast(step().task+' · '+st().talked.length+'/'+step().people.length)
  },titleOf(),closeUI)
 }
 const dress=decorateMap;decorateMap=function(){dress();put()};
 const act=interact;interact=function(id){return String(id).startsWith('tale-')?touch(id):act(id)};
 const goal=objective;objective=function(){const w=waiting()[0];return w&&thingsMap?.has('tale-'+w.id)?'tale-'+w.id:goal()};
 const named=taskName;taskName=function(){return waiting().length?step().task:named()};
 const hinted=clue;clue=function(){return waiting().length?step().clue:hinted()};

 // ---- matches ----
 const strength=()=>{const a=[...S.team].sort((x,y)=>y.lv-x.lv).slice(0,3);return Math.round(a.reduce((n,m)=>n+m.lv,0)/a.length)};
 const matches={
  sable:{title:'Commander Sable',actor:26,ids:()=>[17,121,47],up:-3},
  mirror:{title:'Someone with your face',actor:0,ids:()=>S.team.slice(0,4).map(m=>m.id).reverse(),up:-1},
  orlo:{title:'Captain Orlo',actor:5,ids:()=>[118,235,161,239],up:-1},
  last:{title:'Nine',actor:0,ids:()=>[173,167,266,169],up:0}
 };
 function challenge(k,rematch=false){
  const q=matches[k];healAll();
  if(S.area!=='coast')travel(Math.min(7,S.i));
  startBattle('tale',q.ids(),lim(strength()+q.up,5,levelCap()),q.title,false,null,{tale:k,rematch})
 }
 const setup=startTactics;
 startTactics=function(){
  setup();if(B?.kind!=='tale')return;
  const k=B.tale;B.coach=matches[k]?.actor;
  if(k==='mirror'){
   B.foes.forEach(m=>{const own=S.team.find(t=>t.id===m.id);if(own)m.skills=own.skills.slice(0,4)});
   if(st().gap<=1){B.foes.forEach(m=>{m.hp=Math.ceil(maxhp(m)*.8)});B.log='You cut them off. They’re still out of breath.'}
   else B.log='They’ve had time to think. It’s your own team looking back at you.'
  }
  if(k==='orlo')B.log='Orlo’s hands are shaking. His team’s aren’t.';
  if(k==='last')B.log='Nine knows your habits. Use the same move twice and it does half as much.';
  B.intent=null;predict()
 };
 const technique=techniqueDamage;
 techniqueDamage=function(own,dmg,m,preview){
  dmg=technique(own,dmg,m,preview);
  if(own&&B?.kind==='tale'&&B.tale==='last'&&B.last&&B.last===m.key)dmg*=.5;
  return dmg
 };
 function settle(result,key,rematch){
  if(result==='loss')return {title:'Catch your breath',story:'Your party is back to full health and kept its experience.',button:'Try again',after:()=>rematch?again():resume()};
  if(rematch)return {title:'Nine laughs',story:'“Best of three?”',button:'Back to the pier'};
  return {title:{sable:'She lets you go',mirror:'You know your own team best',orlo:'Orlo sits down',last:'That’s your match'}[key],story:'Your party earned experience.',button:'Continue',after:next}
 }

 // ---- interactive scenes ----
 let live=0;
 function desk(html,{leave=pause,cls='',bg='arena/8.webp'}={}){
  live++;clearToast();stopStick();focusOverlay(true);esc=leave;keys.clear();path=[];onArrival=null;targetTile=null;
  over.innerHTML='<section class="taleDesk fill '+cls+(bg==='arena/8.webp'?' night':'')+'" role="dialog" aria-label="The Twelfth Bun" style="background-image:linear-gradient(#0614254d,#061425a6),url('+bg+')">'+(leave?'<div class="taleLeave">'+ib('close','twelfth.pause()','Leave for now')+'</div>':'')+'<div class="taleSheet">'+html+'</div></section>';
  return live
 }
 const head=(t,p)=>'<h2>'+t+'</h2><p class="taleLead">'+p+'</p>';
 const pick=(i,label,cls='',off=false)=>'<button class="talePick '+cls+'" '+(off?'disabled':'')+' onclick="twelfth.tap('+i+')">'+label+'</button>';
 let tap=()=>{};
 const note=t=>'<p class="taleNote" role="status">'+(t||'&nbsp;')+'</p>';
 const go1='<button class="btn primary" id="taleGo" onclick="twelfth.tap(-1)">Continue</button>';
 const panels={
  board(){
   const q=E[0].board,got=new Set;let said='';
   const draw=()=>desk(head(q.title,q.ask)+'<div class="taleGrid">'+q.rows.map(([a,no],i)=>pick(i,a,got.has(i)?'right':'',got.has(i))).join('')+'</div>'+note(got.size===2?q.done:said)+(got.size===2?go1:''),{bg:'haven/r3.webp'});
   tap=i=>{if(i<0)return got.size===2&&next();if(got.size===2||!q.rows[i])return;if(q.rows[i][1])said=q.rows[i][1];else{got.add(i);said='That wasn’t you.'}fieldCue(q.rows[i][1]?'wood':'metal');draw()};
   draw()
  },
  theory(){
   const q=E[0].theory;
   desk(head('So what’s it for?',q.ask)+'<div class="taleStack">'+q.rows.map(([,t],i)=>pick(i,t)).join('')+'</div>',{bg:'haven/r3.webp'});
   tap=i=>{if(!q.rows[i])return;st().theory=q.rows[i][0];next()}
  },
  chase(){
   const q=E[1].chase,slow=motionLow;let n=-1,gap=2,timer=null,answered=false;
   const meter=()=>'<div class="taleGap" role="img" aria-label="'+gap+' of 5 lengths behind"><i style="left:'+(92-gap*17)+'%"></i><b></b></div>';
   const ask=()=>{
    answered=false;const [text,ways]=q.beats[n];
    const id=desk(meter()+head(q.title,text)+'<div class="taleStack">'+ways.map((w,i)=>pick(i,w)).join('')+'</div>'+(slow?'':'<div class="taleTimer"><i></i></div>'),{bg:'arena/8.webp',leave:null});
    clearTimeout(timer);if(!slow)timer=setTimeout(()=>{if(live===id&&!answered)answer(-1)},11000)
   };
   const answer=i=>{
    answered=true;clearTimeout(timer);const [,,right,yes,no]=q.beats[n],ok=i===right;gap=lim(gap+(ok?-1:1),0,5);fieldCue(ok?'metal':'wood');
    desk(meter()+head(ok?'There!':'Lost a few yards',ok?yes:no)+go1,{bg:'arena/8.webp',leave:null})
   };
   desk(meter()+head(q.title,q.intro)+go1,{bg:'arena/8.webp'});
   tap=i=>{if(i<0){if(n>=0&&!answered)return;if(++n>=q.beats.length){st().gap=gap;return next()}return ask()}if(n>=0&&!answered)answer(i)}
  },
  evidence(){
   const ev=E[2].evidence,qs=E[2].questions,seen=new Set;let n=0,openAt=-1,said='',ok=false;
   const draw=()=>{
    const reading=seen.size<ev.length;
    desk(head(reading?'Orlo’s drawer':qs[n][0],reading?'Read everything first. '+seen.size+' of '+ev.length:'Tap the thing that answers it.')+
     '<div class="taleGrid papers">'+ev.map(([,t],i)=>pick(i,t,seen.has(i)&&reading?'read':'',ok)).join('')+'</div>'+
     (openAt>=0?'<div class="talePaper"><b>'+ev[openAt][1]+'</b><p>'+ev[openAt][2]+'</p></div>':'')+note(said)+(ok?go1:''),{bg:'story/3.webp'})
   };
   tap=i=>{
    if(i<0){if(!ok)return;ok=false;said='';openAt=-1;if(++n>=qs.length)return next();return draw()}
    if(ok||!ev[i])return;fieldCue('paper');openAt=i;
    if(seen.size<ev.length)seen.add(i);
    else if(ev[i][0]===qs[n][1]){ok=true;said=qs[n][2]}else said='True, but it doesn’t answer that.';
    draw()
   };draw()
  },
  nights(){
   const q=E[3].nights,burnt=new Set;let n=-1,after='';
   const finish=()=>{st().kept=q.things.map(t=>t[0]).filter((_,i)=>!burnt.has(i));const [t,text]=q.post();
    desk('<div class="taleEnd">'+head(t,text)+go1+'</div>',{bg:'story/4.webp',leave:null});tap=i=>{if(i<0)next()}};
   const ask=()=>{const [t,text]=q.nights[n];desk(head(t,text)+'<div class="taleStack">'+q.things.map(([,label],i)=>pick(i,burnt.has(i)?'<s>'+label+'</s>':'Burn '+label.replace(/^The/,'the'),'',burnt.has(i))).join('')+pick(9,'Leave the lamp dark','dark')+'</div>',{bg:'story/1.webp',leave:null})};
   desk(head(q.title,q.intro)+go1,{bg:'story/4.webp'});
   tap=i=>{
    if(i<0){if(n>=0&&!after)return;after='';if(++n>=q.nights.length)return finish();return ask()}
    if(after||n<0||burnt.has(i))return;
    const lit=i!==9,[t,,yes,no]=q.nights[n];if(lit){if(!q.things[i])return;burnt.add(i)}after=lit?yes:no;fieldCue(lit?'metal':'water');
    desk(head(t,lit?q.things[i][2]:q.dark)+'<p class="taleLead">'+after+'</p>'+go1,{bg:lit?'story/1.webp':'scenes/flipper.webp',leave:null})
   }
  },
  boats(){
   const q=E[4].boats,rooms=q.rooms().map(([n,c,t])=>({n,left:c,t})),fleet=q.fleet();let tide=0,send=[0,0,0,0],saved=0,lost=0,said=q.help(),over1=false;
   const used=()=>send.reduce((a,b)=>a+b,0),need=r=>Math.ceil(r.left/4);
   const dots=n=>'<span class="taleDots">'+'<i></i>'.repeat(n)+'</span>';
   const draw=()=>desk(head(over1?'The last boat':q.title+' · Tide '+(tide+1)+' of 5',over1?saved+' of 40 in the boats.':q.intro())+
    '<div class="taleRooms">'+rooms.map((r,i)=>{const gone=r.t<=tide,done=!r.left;return '<div class="taleRoom '+(done||gone?'done':r.t-tide===1?'soon':'')+'"><span><b>'+r.n+'</b><small>'+(done?'Empty':gone?'Under water':r.t-tide===1?'Goes under after this tide':(r.t-tide)+' tides left')+'</small>'+dots(gone?0:r.left)+'</span>'+
     (over1||done||gone?'':'<span class="taleSend"><button aria-label="One boat fewer to '+r.n+'" onclick="twelfth.tap('+(10+i)+')" '+(send[i]?'':'disabled')+'>−</button><b>'+send[i]+'</b><button aria-label="One more boat to '+r.n+'" onclick="twelfth.tap('+i+')" '+(used()<fleet[tide]&&send[i]<need(r)?'':'disabled')+'>+</button></span>')+'</div>'}).join('')+'</div>'+note(said)+
    (over1?go1:'<p class="taleFleet">Boats waiting: '+(fleet[tide]-used())+' of '+fleet[tide]+' · Safe: '+saved+'</p><button class="btn primary" onclick="twelfth.tap(-1)">'+(used()?'Send the boats':'Hold the boats')+'</button>'),{bg:'arena/9.webp'});
   tap=i=>{
    if(over1)return i<0&&(st().saved=saved,next());
    if(i>=10){if(send[i-10])send[i-10]--;return draw()}
    if(i>=0){if(rooms[i]&&rooms[i].t>tide&&used()<fleet[tide]&&send[i]<need(rooms[i]))send[i]++;return draw()}
    let took=0;rooms.forEach((r,j)=>{const n=Math.min(r.left,send[j]*4);r.left-=n;took+=n});saved+=took;send=[0,0,0,0];tide++;fieldCue('water');
    const under=rooms.filter(r=>r.t===tide&&r.left);lost+=under.reduce((a,r)=>a+r.left,0);
    said=(took?took+' away safe. ':'')+(under.length?'The water has the '+under[0].n.toLowerCase()+'. You can’t see the ones who were in there.':tide<5?'The water comes up another floor.':'');
    if(tide>=5||rooms.every(r=>!r.left||r.t<=tide))over1=true;draw()
   };draw()
  },
  hearing(){
   const q=E[5].hearing,bag=q.bag(),asks=q.asks();let n=0,ok=false,said='';
   const draw=()=>desk(head(q.title+' · '+(n+1)+' of 3',asks[n][0])+'<div class="taleGrid">'+bag.map(([,t,d],i)=>pick(i,'<b>'+t+'</b><small>'+d+'</small>','',ok)).join('')+'</div>'+note(said)+(ok?go1:''),{bg:'story/2.webp'});
   tap=i=>{if(i<0){if(!ok)return;ok=false;said='';if(++n>=asks.length)return next();return draw()}
    if(ok||!bag[i])return;fieldCue('paper');if(asks[n][1].includes(bag[i][0])){ok=true;said=asks[n][2]}else said='They pass it round politely. It doesn’t settle anything.';draw()};draw()
  }
 };
 // Twelve joins once, at the end of the last match.
 function gift(){
  if(st().gift)return;st().gift=1;
  const m=joinCrew(make(166,lim(strength()-4,5,levelCap())),'Station Nine',false,S.caught.length);m.nick='Twelve';
  if(S.team.length<6)S.team.push(m);else S.reserve.push(m);register(166,true);save1();toast('Twelve joined your '+(S.team.includes(m)?'party':'reserve'))
 }
 const stepOn=next;
 next=function(){const was=step();stepOn();if(was?.scene===E[5].gift)gift()};

 // The other one wears the hero's portrait, turned round.
 const draw0=renderLine;
 renderLine=function(a){draw0(a);if(!reel)return;const o=reel.rows[reel.n]?.[2]||{};const c=$('scriptStage')?.classList;c?.toggle('taleOther',!!o.other);c?.toggle('taleNight',o.bg==='arena/8.webp'&&!!st())};
 const lift=upgrade;upgrade=function(d){if(d)restore(d);return lift(d)};
 const again1=recents;recents=function(){if(!invite())again1()};
 return {resume,begin,entry,again,close,pause,settle,active,step:()=>st()&&step(),plan,tap:i=>tap(i),waiting}
})();

// The map of the land around the hero: drag it, pinch it, tap a marker or any open ground and be led there.
// main.js says what stands where (`pins`), interface.js paints the ground. Nothing here touches the scene.
import {parchmentOf,detail} from './interface.js'
import {allowed,zoneAt,centres} from './world.js'
import {land,levels} from './lore.js'

const {min,max,hypot,round,cos,sin}=Math
// Drawn on a 24 by 24 grid.
const marks={
 you:'M12 3L19 20 12 16 5 20Z',goal:'M12 2L15 9 22 9.5 16.5 14 18.5 21.5 12 17.5 5.5 21.5 7.5 14 2 9.5 9 9Z',
 story:'M10 3H14L13.3 14H10.700ZM12 16.500A2 2 0 1 0 12.01 16.500Z',
 trade:'M4 9L6 4H18L20 9V11H4ZM5.5 12H18.500V20H5.500Z',smith:'M3 8H15Q16 11 21 11V13Q16 14 14 16H17V19H6V16H9Q8 12 3 11Z',
 guide:'M3 6H21V18H3ZM3 6L12 13 21 6',inn:'M3 11L12 4 21 11V20H14V14H10V20H3Z',
 cave:'M4 20V11A8 8 0 0 1 20 11V20H15V13A3 3 0 0 0 9 13V20Z',camp:'M12 3Q18 9 17 14A5 5 0 0 1 7 14Q7 11 9 9 10 11 11 11 13 8 12 3ZM5 20H19V22H5Z',
 scout:'M6 21V3H8V5L19 8 8 12V21Z',rescue:'M12 3A3.5 3.5 0 1 0 12.01 3ZM5 21Q5 12 12 12T19 21Z',vault:'M8 4A5 5 0 1 0 8.01 4ZM12 8H22V11H20V14H17V11H12Z',
 boss:'M4 10A8 7 0 0 1 20 10Q20 14 17 15V20H7V15Q4 14 4 10ZM8.5 9.500A1.7 1.7 0 1 0 8.51 9.500ZM15.5 9.500A1.7 1.7 0 1 0 15.51 9.500Z',
 rare:'M5 3Q8 11 6 20 11 12 9 3ZM11 3Q14 11 12 20 17 12 15 3ZM17 5Q19 11 18 18 22 12 20 5Z',
 pool:'M3 12Q9 5 16 12L21 8V16L16 12Q9 19 3 12Z',wood:'M12 2L18 10H15L20 17H13.500V22H10.500V17H4L9 10H6Z',ore:'M3 17L8 7 14 5 21 12 19 19H6Z',
 herbs:'M12 22V12Q4 13 4 5 11 4 12 11 13 3 20 4 20 12 12 13Z',wonder:'M12 2L20 12 12 22 4 12Z',chest:'M3 11Q3 6 7 6H17Q21 6 21 11ZM3 12.500H10V15H14V12.500H21V20H3Z',pin:'M12 2A7 7 0 0 1 19 9Q19 14 12 22 5 14 5 9A7 7 0 0 1 12 2ZM12 6.500A2.5 2.5 0 1 0 12.01 6.500Z'
}
const hues={goal:'#ffd75e',story:'#ffd75e',pin:'#ffd75e',trade:'#8fe0a0',smith:'#8fe0a0',guide:'#8fe0a0',inn:'#8fe0a0',cave:'#ff9a72',boss:'#ff7ac2',rare:'#b7a4ff',camp:'#ffb668',scout:'#8fd8ff',rescue:'#8fd8ff',vault:'#e8c27a',wonder:'#ffe9a8',chest:'#ffe9a8',pool:'#6ec6ff',wood:'#a4dc86',ore:'#d2dae6',herbs:'#cdf07a'}
export const groups={Quests:['goal','story','pin'],Town:['trade','smith','guide','inn'],Places:['cave','camp','scout','rescue','vault','wonder','chest'],Hunts:['boss','rare'],Gather:['pool','wood','ore','herbs']}
const shape={};const path=k=>shape[k]??=new Path2D(marks[k])
// One marker, `size` across, with its middle at x, y.
export function stamp(c,kind,x,y,size,{on=false,plain=false}={}){
 const r=size/2
 if(!plain){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=on?'#fff6d2':'#0b1a2af0';c.fill();c.lineWidth=max(1.5,size*.07);c.strokeStyle=on?'#ffcf58':hues[kind]||'#cba967';c.stroke()}
 const s=size*(plain?.95:.6)/24;c.save();c.translate(x-12*s,y-12*s);c.scale(s,s);c.fillStyle=on?'#7a4300':hues[kind]||'#fff';c.fill(path(kind),'evenodd');c.restore()
}
// The gold mark over anyone with a quest or news, on the round map and on the map of the land.
export function hail(c,x,y,size){
 const r=size*.34;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#ffd24a';c.fill();c.lineWidth=max(1.2,r*.22);c.strokeStyle='#3a2405';c.stroke()
 c.fillStyle='#3a2405';c.beginPath();c.roundRect?.(x-r*.17,y-r*.66,r*.34,r*.76,r*.15);c.rect(x-r*.17,y+r*.28,r*.34,r*.32);c.fill()
}
let hidden=new Set()
// host: p, pane, pins() for all lands, goal {x,z,n}|null, distance text, guide(pin), travel(i), trip(pin), world(), known(i)
export function landPanel(h){
 const {p,pane}=h,all=h.pins()
 pane.innerHTML='<div class="split landmap"><div class="mapBox"><canvas tabindex="0" role="img" aria-label="Map of the land. Drag to move it. Tap a marker to choose it."></canvas><b class="mapName"></b><div class="mapKeys"><button class="round" data-map="in" aria-label="Closer">+</button><button class="round" data-map="out" aria-label="Further">−</button><button class="round" data-map="me" aria-label="Show my hero"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+marks.you+'"/></svg></button></div></div><div class="flow"><div class="mapBar">'+Object.keys(groups).map(g=>'<button data-map="g:'+g+'" aria-pressed="'+!hidden.has(g)+'">'+g+'</button>').join('')+'</div><div class="mapCard" aria-live="polite"></div><div class="row mapGo"></div><div class="mapList"></div></div></div>'
 const box=pane.querySelector('.mapBox'),canvas=box.querySelector('canvas'),c=canvas.getContext('2d'),card=pane.querySelector('.mapCard'),list=pane.querySelector('.mapList')
 const v={x:p.x,z:p.z,k:3.1},fingers=new Map();let pick=null,w=1,t=1,moved=0,gap=0,queued=false,land_=-1,shut=false
 if(h.focus){v.x=h.focus.x;v.z=h.focus.z}
 const X=x=>(x-v.x)*v.k+w/2,Y=z=>(z-v.z)*v.k+t/2,far=o=>round(hypot(o.x-p.x,o.z-p.z))
 const shown=()=>all.filter(q=>!Object.entries(groups).some(([g,ks])=>hidden.has(g)&&ks.includes(q.k)))
 function fit(){
  const b=canvas.getBoundingClientRect(),d=min(3,devicePixelRatio||1);if(!b.width)return
  w=b.width;t=b.height;canvas.width=round(w*d);canvas.height=round(t*d);c.setTransform(d,0,0,d,0,0);draw()
 }
 function hold(){v.k=min(9,max(1.05,v.k));v.x=min(356,max(-356,v.x));v.z=min(176,max(-176,v.z))}
 function later(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(!shut)draw()})}}
 function draw(){
  hold();c.fillStyle='#12354c';c.fillRect(0,0,w,t);c.imageSmoothingEnabled=true
  const wide=parchmentOf(),i=zoneAt(v.x,v.z);c.drawImage(wide,X(-360),Y(-180),720*v.k,360*v.k)
  if(v.k>2){const [a,b]=centres[i];c.drawImage(detail(i),X(a-90),Y(b-90),180*v.k,180*v.k)}
  for(let j=0;j<8;j++)if(!h.known(j)){const [a,b]=centres[j];c.fillStyle='#08111de0';c.fillRect(X(a-90)-.5,Y(b-90)-.5,180*v.k+1,180*v.k+1);c.fillStyle='#d9c38f';c.textAlign='center';c.font='600 15px Cinzel,serif';c.fillText(land[j],X(a),Y(b));c.font='500 12px Inter,sans-serif';c.fillText('Not explored yet',X(a),Y(b)+18)}
  const g=h.goal
  if(g){c.setLineDash([2,8]);c.lineCap='round';c.lineWidth=3.5;c.strokeStyle='#fff3b0';c.beginPath();c.moveTo(X(p.x),Y(p.z));c.lineTo(X(g.x),Y(g.z));c.stroke();c.setLineDash([])}
  const size=min(30,max(19,15+v.k*2.6)),words=[],said=[],list=shown().sort((a,b)=>(a===pick)-(b===pick)||(a.k==='goal')-(b.k==='goal'))
  for(const q of list){const x=X(q.x),y=Y(q.z);if(x<-20||y<-20||x>w+20||y>t+20)continue;stamp(c,q.k,x,y,q===pick||q.k==='goal'?size*1.22:size,{on:q===pick});if(q.news)hail(c,x+size*.42,y-size*.42,size);words.unshift([q,x,y+size*.5+13])}
  if(pick?.k==='pin'&&!all.includes(pick))stamp(c,'pin',X(pick.x),Y(pick.z),size*1.2,{on:true})
  const x=X(p.x),y=Y(p.z),a=Math.PI-(p.angle||0);c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#45dcff';c.strokeStyle='#fff';c.lineWidth=2.4;c.lineJoin='round';const s=.95;c.scale(s,s);c.translate(-12,-12);c.stroke(path('you'));c.fill(path('you'));c.restore()
  // Names fit in where there is room, the chosen one first.
  c.font='600 12px Inter,sans-serif';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='#071320';c.lineJoin='round'
  if(v.k>2.4)for(const [q,x,y] of words){const m=c.measureText(q.n).width/2;if(said.some(o=>Math.abs(o[0]-x)<o[2]+m+4&&Math.abs(o[1]-y)<15)||x-m<2||x+m>w-2)continue;said.push([x,y,m]);c.strokeText(q.n,x,y);c.fillStyle=q===pick?'#ffe591':'#f4ecd6';c.fillText(q.n,x,y)}
  if(i!==land_){land_=i;box.querySelector('.mapName').textContent=land[i];tell();rows()}
 }
 function tell(){
  const i=land_<0?zoneAt(p.x,p.z):land_
  card.innerHTML=pick?'<div class="tile active"><b>'+pick.n+'</b><small>'+(pick.s?pick.s+' · ':'')+far(pick)+' m away</small></div>':'<p>Tap a marker, or any open ground, and the gold marker will lead you there.</p>'
  pane.querySelector('.mapGo').innerHTML=(pick?'<button class="btn" data-map="go">'+(pick.k==='goal'?'Follow the marker':pick.follow?'Follow this quest':'Guide me there')+'</button>'+(pick.trip?'<button class="edge" data-map="trip">Travel here</button>':''):'')+(h.goal&&h.stop&&!pick?'<button class="edge" data-map="stop">Stop guiding me</button>':'')+(h.run?'':h.known(i)||p.level>=levels[i]?'<button class="edge" data-map="town">'+(i===zoneAt(p.x,p.z)?'Return to town':'Travel to '+land[i])+'</button>':'')+'<button class="edge" data-map="world">World map</button>'
 }
 function rows(){
  const near=shown().filter(q=>zoneAt(q.x,q.z)===land_).sort((a,b)=>far(a)-far(b))
  list.innerHTML=near.map(q=>'<button class="tile" data-map="p:'+all.indexOf(q)+'"><canvas width="52" height="52" data-k="'+q.k+'"'+(q.news?' data-news="1"':'')+'></canvas><span><b>'+q.n+'</b><small>'+(q.s||'')+'</small></span><em>'+far(q)+' m</em></button>').join('')
  for(const e of list.querySelectorAll('canvas')){const g=e.getContext('2d');stamp(g,e.dataset.k,26,26,48);if(e.dataset.news)hail(g,41,12,32)}
 }
 function choose(q,show){pick=q;if(q&&show){v.x=q.x;v.z=q.z;v.k=max(v.k,3)}tell();later()}
 const at=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 const spread=()=>{const [a,b]=[...fingers.values()];return hypot(a[0]-b[0],a[1]-b[1])}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,at(e));if(fingers.size===1)moved=0;else{moved=99;gap=spread()}}
 canvas.onpointermove=e=>{
  const was=fingers.get(e.pointerId);if(!was)return;const now=at(e),dx=now[0]-was[0],dy=now[1]-was[1];fingers.set(e.pointerId,now)
  if(fingers.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>7){v.x-=dx/v.k;v.z-=dy/v.k;later()}}
  else if(fingers.size===2){const g=spread();if(gap>10)v.k*=g/gap;gap=g;v.x-=dx/v.k/2;v.z-=dy/v.k/2;later()}
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
  if(!fingers.delete(e.pointerId)||e.type!=='pointerup'||fingers.size||moved>7)return
  const [x,y]=at(e),hit=shown().map(q=>[q,hypot(X(q.x)-x,Y(q.z)-y)]).sort((a,b)=>a[1]-b[1])[0]
  if(hit&&hit[1]<24)return choose(hit[0])
  const spot={k:'pin',n:'Marked spot',x:(x-w/2)/v.k+v.x,z:(y-t/2)/v.k+v.z}
  choose(h.known(zoneAt(spot.x,spot.z))&&allowed(spot.x,spot.z)?spot:null)
 }
 canvas.onwheel=e=>{e.preventDefault();v.k*=Math.exp(-max(-120,min(120,e.deltaY))*.002);later()}
 canvas.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();v.x+=d[0]*40/v.k;v.z+=d[1]*40/v.k;later()}}
 const click=e=>{
  const k=e.target.closest('[data-map]')?.dataset.map;if(!k)return
  if(k==='in'||k==='out'){v.k*=k==='in'?1.45:1/1.45;later()}
  else if(k==='me'){v.x=p.x;v.z=p.z;v.k=max(v.k,3.1);later()}
  else if(k==='go'&&pick)h.guide(pick)
  else if(k==='stop')h.stop()
  else if(k==='town')h.travel(land_)
  else if(k==='trip'&&pick)h.trip(pick)
  else if(k==='world')h.world()
  else if(k[0]==='g'){const g=k.slice(2);if(!hidden.delete(g))hidden.add(g);e.target.closest('button').setAttribute('aria-pressed',!hidden.has(g));if(pick&&!shown().includes(pick)&&all.includes(pick))pick=null;tell();rows();later()}
  else if(k[0]==='p'){choose(all[+k.slice(2)],true);pane.scrollTop=0;card.parentElement.scrollTop=0}
 }
 pane.addEventListener('click',click)
 const watch=typeof ResizeObserver==='undefined'?null:new ResizeObserver(fit);watch?.observe(canvas);fit()
 return ()=>{shut=true;watch?.disconnect();pane.removeEventListener('click',click)}
}
// The rooms of a dungeon, with the hero in them. A hidden room stays off it until the hero stands inside.
export function mazePanel(pane,run,p,name='This dungeon'){
 const {rects,den}=run.crawl.map,secret=run.crawl.plan?.hidden?.rooms||[],inside=({0:a,1:b,2:c,3:d})=>p.x>=a&&p.x<=b&&p.z>=c&&p.z<=d
 const found=run.crawl.found||secret.some(inside),rooms=rects.filter(r=>found||!secret.includes(r)),to=run.crawl.target?.()
 const x0=min(den.x-den.r,...rooms.map(r=>r[0]))-3,x1=max(den.x+den.r,...rooms.map(r=>r[1]))+3,z0=min(den.z-den.r,...rooms.map(r=>r[2]))-3,z1=max(den.z+den.r,...rooms.map(r=>r[3]))+3
 const at=(x,z)=>'translate('+x+' '+z+')',s=max(x1-x0,z1-z0)/24
 pane.innerHTML='<div class="split landmap"><div class="mapBox maze"><svg viewBox="'+[x0,z0,x1-x0,z1-z0].join(' ')+'" role="img" aria-label="Map of this dungeon"><g fill="#c9a877" stroke="#5b4330" stroke-width=".8">'+rooms.map(r=>'<rect x="'+r[0]+'" y="'+r[2]+'" width="'+(r[1]-r[0])+'" height="'+(r[3]-r[2])+'"/>').join('')+'<circle cx="'+den.x+'" cy="'+den.z+'" r="'+den.r+'"/></g><g fill="#c9a877">'+rooms.map(r=>'<rect x="'+(r[0]+.3)+'" y="'+(r[2]+.3)+'" width="'+(r[1]-r[0]-.6)+'" height="'+(r[3]-r[2]-.6)+'"/>').join('')+'<circle cx="'+den.x+'" cy="'+den.z+'" r="'+(den.r-.4)+'"/></g>'+
  '<g transform="'+at(den.x,den.z)+' scale('+s*.11+') translate(-12 -12)"><path d="'+marks.boss+'" fill="#8d2a55" fill-rule="evenodd"/></g>'+(to?'<circle cx="'+to.x+'" cy="'+to.z+'" r="'+s*.9+'" fill="none" stroke="#fff3b0" stroke-width="'+s*.25+'"/>':'')+
  '<g transform="'+at(p.x,p.z)+' rotate('+(180-(p.angle||0)*180/Math.PI)+') scale('+s*.07+') translate(-12 -12)"><path d="'+marks.you+'" fill="#45dcff" stroke="#fff" stroke-width="2.4"/></g></svg></div><div class="flow"><h2>'+(run.crawl.title||name)+'</h2><p>'+run.crawl.objective()+'</p><small>The ring shows where to go next. The skull marks the keeper.</small></div></div>'
 return ()=>{}
}

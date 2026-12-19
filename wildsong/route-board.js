'use strict';
// A read-only snapshot of this map's trainers. Paging never re-plans a route.
// Selecting a post delegates actual travel, encounters and arrival to go().
const routeBoard=(()=>{
 const filters=['Nearest','Unbeaten','Rematch'],size=4;
 const available=()=>S&&mode==='map'&&!busy&&!B&&!S.battle&&!reel&&(onMainland()||isPassage());
 function posts(){
  const field=expeditionMap.search(W,H,S.x,S.y,passable,terrain,false);
  return landmarks.filter(p=>p.roadWatch).map(p=>({
   p,won:has('trainer'+p.trainer+'-'),steps:field.plan(p.x,p.y,true)?.steps.length??Infinity
  })).sort((a,b)=>a.steps-b.steps||a.p.trainer-b.p.trainer)
 }
 function progress(i){
  const wins=routeRematch.count(i),prizes=routeRematch.milestones;
  const next=Object.keys(prizes).find(k=>k>wins);
  let reward='All rematch prizes earned';
  if(next){
   const [,qty,item]=prizes[next];
   reward=qty+' '+item+' in '+(next-wins)+' more advanced win'+(next-wins===1?'':'s')
  }
  return '<header class="rbBanner"><div><b>'+areas[i].n+' · '+(isPassage()?'Passage':'Coast')+'</b>'+
   '<span>'+roadPatrol.count(i)+'/'+roadPatrol.COUNT+' island wins · '+wins+' advanced wins</span>'+
   '<span>'+ico('star')+reward+'</span></div>'+trailCircuit.link()+'</header>'
 }
 function card({p,won,steps}){
  const n=p.trainer,d=won?routeRematch.data(n):roadPatrol.data(n),cleared=won&&routeRematch.won(n);
  const status=cleared?ico('check')+'Advanced won':won?'Advanced rematch':'Unbeaten';
  const team=d.ids.map((id,j)=>{
   const note=names[id]+' · '+types[affinity[id]]+' · Lv. '+(d.level-Number(j<d.ids.length-1));
   return '<img alt="'+note+'" title="'+note+'" src="'+wildlingThumb(id)+'">'
  }).join('');
  const level='Lv. '+(d.ids.length>1?(d.level-1)+'–':'')+d.level;
  const closed=!Number.isFinite(steps);
  const action=closed?'Route closed':!steps?'Meet now':'Go · '+steps+'+ steps';
  return '<article class="rbCard'+(cleared?' rbWon':'')+'">'+
   '<div class="rbPortrait"><img alt="" src="'+wildfrontVisual.personUrl(d.actor)+'"></div>'+
   '<div class="rbInfo"><span class="rbStatus">'+status+(p.roaming?' · Roaming':'')+'</span>'+
   '<b>'+d.title+'</b><div class="rbTeam">'+team+'<span>'+level+'</span></div>'+
   '<button id="rbGo'+n+'" aria-label="'+action+' · '+d.title+'" '+(closed?'disabled':'')+'>'+ico('pin')+action+'</button></div></article>'
 }
 function open(){
  if(!available())return;
  const owner=S,i=S.i,map=S.area,rows=posts();
  let filter=0,page=0;
  const tabs=filters.map((label,k)=>'<button id="rbFilter'+k+'">'+label+'</button>').join('');
  modal('Route trainers','<div id="routeBoard" style="--rb-land:url('+(isPassage()?routeArt(i):bgLocal())+')">'+progress(i)+
   '<div class="rbControls"><div class="rbFilters" role="group" aria-label="Show trainers">'+tabs+'</div>'+
   '<nav aria-label="Trainer pages"><button id="rbPrev" aria-label="Previous trainers">'+ico('arrow')+'</button>'+
   '<span id="rbRange" role="status"></span><button id="rbNext" aria-label="Next trainers">'+ico('arrow')+'</button></nav></div>'+
   '<div id="rbRows"></div><p>Unbeaten trainers challenge you on sight. After your first win, visit again to choose Standard or face the Advanced team shown here.</p>'+
   '<small>'+roadPatrol.total()+' / '+roadPatrol.COUNT*areas.length+' trainers defeated across all islands.</small></div>',isPassage()?windJournal:journal,true);
  const panel=$('routeBoard');
  const active=()=>panel===$('routeBoard')&&available()&&S===owner&&S.i===i&&S.area===map;
  function draw(){
   const list=rows.filter(r=>!filter||r.won===(filter===2)),start=page*size,shown=list.slice(start,start+size);
   filters.forEach((_,k)=>$('rbFilter'+k).setAttribute('aria-pressed',String(k===filter)));
   $('rbPrev').disabled=!page;
   $('rbNext').disabled=start+size>=list.length;
   $('rbRange').textContent=(shown.length?(start+1)+'–'+(start+shown.length)+' of '+list.length:'0')+' on this map';
   const empty=filter===2?'Defeat a trainer here to unlock their advanced rematch.':filter===1?'You’ve defeated every trainer on this map.':'No route trainers on this map.';
   $('rbRows').innerHTML=shown.map(card).join('')||'<p>'+empty+'</p>';
   for(const {p,steps} of shown)if(Number.isFinite(steps)){
    $('rbGo'+p.trainer).onclick=()=>{if(active()&&thingsMap.get(p.id)===p)go(p.id)}
   }
   const scroll=panel.parentElement;
   if(scroll)scroll.scrollTop=Math.min(scroll.scrollTop,panel.firstElementChild.offsetHeight)
  }
  filters.forEach((_,k)=>$('rbFilter'+k).onclick=()=>{filter=k;page=0;draw()});
  $('rbPrev').onclick=()=>{if(page){page--;draw()}};
  $('rbNext').onclick=()=>{if(!$('rbNext').disabled){page++;draw()}};
  draw()
 }
 return {open}
})();

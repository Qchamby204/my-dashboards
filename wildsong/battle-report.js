'use strict';

// Rewards and move choices are already settled. This view only presents the
// result and hands control back to the route chosen by the encounter.
const battleReport=(()=>{
 function show({title,story,bondNotes='',gained='',levels='',extra='',after=closeUI,button='Continue',summary}){
  const {winner,ko,turn}=summary;
  const trainer=title.includes(summary.title)?'Opposing team':summary.title;
  const rivals=ko.map(id=>'<img src="'+wildlingThumb(id)+'" alt="'+safeText(names[id])+'">').join('');
  const banner='<div class="reportBanner" style="--landscape:url('+bgLocal()+')">'+
   '<div><strong>'+safeText(areas[S.i].n)+' · '+turn+(turn===1?' turn':' turns')+'</strong>'+
   '<div class="reportTeam" role="group" aria-label="'+safeText(trainer)+'">'+rivals+'</div>'+
   (trainer===summary.title?'<small>'+safeText(trainer)+'</small>':'')+'</div>'+
   '<img class="reportHero" src="'+wildlingSrc(winner)+'" alt="'+safeText(names[winner])+'"></div>';
  const body='<div class="reportBody" role="region" aria-label="Battle rewards" tabindex="0">'+banner+
   '<div class="reportRewards">'+extra+'<p>'+story+'</p>'+bondNotes+gained+
   (levels?'<div class="gains">'+levels+'</div>':'')+'</div></div>';
  const stay=button==='Resume walk'?btn('Stay here','back()'):'';
  const footer='<footer class="reportActions">'+stay+btn(safeText(button)+ico('arrow'),'nextScene()','primary')+'</footer>';
  modal(safeText(title),body+footer,null);
  const panel=over.querySelector?.('.modal');
  panel?.classList?.toggle('battleReport',true);
  panel?.setAttribute?.('aria-modal','true');
  let open=true;
  function leave(resume){
   if(!open)return;
   open=false;closeUI();
   if(resume&&after!==closeUI)after()
  }
  esc=()=>leave(false);
  nextScene=()=>leave(true);
  panel?.querySelector?.('.reportActions .primary')?.focus?.({preventScroll:true})
 }
 return {show}
})();

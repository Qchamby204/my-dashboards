'use strict';
// The projector takes a snapshot of the selected route. Replaying another
// path must never write to the current journey, grant a crest or start a fight.
const storyCinema=(()=>{
 const chapter=k=>(k-1)>>1;
 function choice(k){
  if(k>=26)return S?.chapter?.[k-26]?.fire===1?1:0;
  if(k>=18)return S?.harbourTales?.[k-18]?.gift===1?1:0;
  return (k===17?S?.firstPassage:S?.chapter?.[chapter(k)]?.choice)===1?1:0
 }
 function unlocked(k){
  if(k<=1)return true; // The first discovery is available as a preview.
  if(!S)return false;
  if(k>=26)return k<34&&!!S.flags?.['fire'+(k-26)];
  if(k>=18)return [0,1].includes(S.harbourTales?.[k-18]?.gift);
  if(k===17)return !!S.flags?.coda;
  const i=chapter(k);
  return S.crests>i||!!(k%2&&S.flags?.['deep'+i])
 }
 function feature(k,j=choice(k)){
  if(k===0)return squallFilm;
  if(k>=26){
   const i=k-26,partner=S?.chapter?.[i]?.campPartner;
   const film=i<4?campWestFilm(i,j):campEastFilm(i,j,Number.isInteger(partner)&&partner>0&&partner<=282?partner:undefined);
   film.score='embers'+i+'.mp3';film.poster=10;
   return film
  }
  if(k>=18){
   const i=k-18,film=i<4?harbourWestFilm(i,j):harbourEastFilm(i,j);
   film.score='favour'+i+'.mp3';film.poster=10;
   return film
  }
  const i=chapter(k),memory=k%2===0;
  const film=k===17?homeFilm(8,j):memory?memoryFilm(i,j):i<4?westFilm(i,j):eastFilm(i,j);
  film.score=(memory?'memory':'crossing')+i+'.mp3';
  film.poster=memory?6.5:k===17?22.4:14.2;
  return film
 }
 function story(r){
  const type=r.opts.feature;
  if(!S||!['memory','discovery','home'].includes(type))return false;
  const k=type==='home'?17:S.i*2+(type==='memory'?2:1);
  return crossingCinema.open((failed,ended)=>{
   if(reel!==r||r.n!==0)return;
   // Preserve the written account for a skipped film or missing assets.
   // A full screening already showed the first line of the discovery.
   // A discovery with its own painting is worth reading as well as hearing.
   if(ended&&type!=='memory'&&r.rows.length>1&&!r.rows[0][2]?.bg)r.n=1;
   renderLine()
  },false,feature(k))
 }
 let screen;
 function library(){
  if(screen||reel||!['title','map'].includes(mode))return;
  const shell=document.createElement('dialog');
  if(!shell.showModal)return toast('Open Wildfront in a recent browser to play films.');
  screen=shell;
  const opener=document.activeElement;
  const all=Array.from({length:34},(_,k)=>k),locked=all.some(k=>!unlocked(k));
  let reveal=false,other=false,muted=musicOnlyOff||(!sound&&!$('scoreGate'));
  const visible=k=>reveal||unlocked(k);
  const list=()=>all.filter(visible);
  const playIcon=ico('arrow');
  const info=k=>{
   if(k>=26)return [areas[k-26].n+' · Campfire','arena/'+(k-26)+'.webp'];
   if(k>=18)return [areas[k-18].n+' · Local story','bg/'+(k-17)+'.webp'];
   const n=chapter(k);
   return k===0?['Prologue','dawn/squall.webp']:k===17?['Finale','horizon/7.webp']:
    [areas[n].n+' · '+(k%2?'Discovery':'Crest'),k%2?'bg/'+(n+1)+'.webp':'horizon/'+n+'.webp']
  };
  const time=d=>Math.floor(d/60)+':'+String(d%60).padStart(2,'0');
  function row(k){
   const [place,art]=info(k),film=feature(k,choice(k)^Number(other));
   const artStyle='style="background-image:linear-gradient(90deg,#07142be8,#0a1d3b84 61%,#0b24410a),url('+art+')"';
   const emblem=k>=26?'faces/'+camps[k-26][0]+'-0.webp':k>=18?'roster/'+sideJobs[k-18][2]+'.webp':k===0?'dawn/ship.webp':k===17?'roster/50-radiance.webp':k%2?'roster/'+books[chapter(k)].boss+'.webp':crestArt(chapter(k));
   return '<button data-film="'+k+'" '+artStyle+'><img src="'+emblem+'" alt=""><span><small>'+place+'</small><b>'+film.title+'</b><em>'+playIcon+time(film.duration)+'</em></span></button>'
  }
  function paint(){
   let ids=list(),length=ids.reduce((sum,k)=>sum+feature(k).duration,0);
   const scrolling=shell.scrollTop;
   shell.innerHTML='<div class="libraryTop"><div><small>WILDFRONT</small><h2>Story cinema</h2></div>'+
    '<button class="cinemaAudio" aria-label="'+(muted?'Enable sound':'Mute sound')+'">'+ico(muted?'mute':'sound')+'</button>'+
    '<button class="cinemaClose" aria-label="Close cinema">'+ico('close')+'</button></div>'+
    '<div class="libraryOptions"><button class="cinemaMarathon">'+playIcon+' Play '+ids.length+' films · '+time(length)+'</button>'+
    '<button class="cinemaPath" aria-pressed="'+other+'">'+ico('map')+(other?'Alternate choices':'Your choices')+'</button></div>'+
    (mode==='title'?'<div class="cinemaExcursions"><button class="cinemaTales">'+ico('book')+' Harbour tales</button><button class="cinemaCamp">'+ico('fire')+' Campfire stories</button></div>':'')+
    '<div class="cinemaGrid">'+ids.map(row).join('')+'</div>'+
    (locked?'<div class="cinemaSpoilers"><p>'+(reveal?'Previewing all eight islands and the ending.':'The first discovery is a preview. Find films in vaults, at crest ceremonies, with neighbours and by the campfire.')+'</p><button class="cinemaReveal">'+(reveal?'Hide spoilers':'Show all 34 films · Spoilers')+'</button></div>':'')+
    '<p class="cinemaNote" role="status">Switching choices for a replay leaves your save untouched.</p>';
   shell.scrollTop=scrolling
  }
  function close(){
   if(shell!==screen)return;
   shell.close();shell.remove();screen=null;
   if(opener?.isConnected)opener.focus({preventScroll:true})
  }
  function play(ids){
   if(screen!==shell||!ids.length)return;
   const k=ids.shift(),film=feature(k,choice(k)^Number(other));
   const interrupted=()=>shell.querySelector('.cinemaNote').textContent='Couldn’t load this film. Reconnect and try again.';
   const ran=crossingCinema.open((failed,ended,silent)=>{
    muted=silent;
    if(screen!==shell)return;
    const audio=shell.querySelector('.cinemaAudio');audio.setAttribute('aria-label',muted?'Enable sound':'Mute sound');audio.innerHTML=ico(muted?'mute':'sound');
    if(failed)interrupted();
    else if(ended&&ids.length)play(ids)
   },false,film,{muted});
   if(!ran)interrupted()
  }
  shell.id='filmLibrary';shell.setAttribute('aria-label','Story cinema');
  shell.addEventListener('keydown',e=>e.stopPropagation());
  shell.oncancel=e=>{e.preventDefault();close()};
  shell.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.film!==undefined)return play([Number(b.dataset.film)]);
   if(b.matches('.cinemaMarathon'))return play(list());
   if(b.matches('.cinemaClose'))return close();
   if(b.matches('.cinemaCamp')){close();return fireside.preview(muted)}
   if(b.matches('.cinemaTales')){close();return harbourTales.showcase(muted)}
   if(b.matches('.cinemaPath'))other=!other;
   if(b.matches('.cinemaReveal'))reveal=!reveal;
   if(b.matches('.cinemaAudio'))muted=!muted;
   paint();
   if(b.matches('.cinemaReveal')){
    shell.scrollTop=0;shell.querySelector('.cinemaMarathon').focus({preventScroll:true})
   }else shell.querySelector('.'+b.className)?.focus({preventScroll:true})
  };
  document.body.append(shell);paint();shell.showModal()
 }
 return {library,feature,unlocked,story,choice}
})();

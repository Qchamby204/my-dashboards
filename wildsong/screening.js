'use strict';
// The chart, the title-screen replay and the actual distress recorder run
// the same film. Only the story caller is allowed to advance a dialogue.
const crossingCinema=(()=>{
 let session=null,loadArt=null,music=null,audioContext,track;
 function picture(path){
  return new Promise(resolve=>{
   const im=new Image();
   im.onerror=()=>resolve(null);
   im.onload=()=>resolve(typeof fieldGear==='undefined'?im:fieldGear.equip(im,path));im.src=path
  })
 }
 // Keep one still set and one score in memory even through a marathon.
 function prepare(film=squallFilm){
  const key=JSON.stringify(film.assets);
  if(loadArt?.key!==key){
   const images=Promise.all(Object.entries(film.assets).map(async([k,v])=>[k,await picture(v)])).then(Object.fromEntries);
   loadArt={key,images}
  }
  return loadArt.images
 }
 function beginAudio(url){
  try{
   if(!audioContext||audioContext.state==='closed'){
    audioContext=ctx&&ctx.state!=='closed'?ctx:new (window.AudioContext||window.webkitAudioContext)();
    music=null
   }
   if(audioContext.state!=='running')audioContext.resume().catch(()=>{});
   if(track!==url){music=null;track=url}
   if(!music)music=fetch(url).then(r=>{
    if(!r.ok)throw Error('Sound unavailable');return r.arrayBuffer()
   }).then(b=>audioContext.decodeAudioData(b)).catch(()=>{if(track===url)music=null;return null});
   return music
  }catch{return Promise.resolve(null)}
 }
 function open(done=null,link=false,film=squallFilm,preview=false){
  const {duration,title}=film,url=film.score||'undertow.mp3';
  if(session||typeof document.createElement!=='function')return false;
  const shell=document.createElement('dialog');
  if(!shell.showModal)return false;
  const previous=chapterSound,origin=document.activeElement;
  shell.id='squallScreen';shell.setAttribute('aria-label',title);
  shell.innerHTML=`<canvas aria-hidden="true"></canvas>
   <div class="filmRead" role="status"></div>
   <div class="filmLoad"><b>Finding the signal…</b></div>
   <div class="filmPoster" hidden><div><small>WILDFRONT</small><h2>${title}</h2>
   <button class="beginFilm">${ico('arrow')} Watch with sound</button>
   <button class="quietFilm">Play muted</button></div></div>
   <div class="filmBar"><button class="filmPause"></button><button class="filmSound"></button>
   <input class="filmSeek" type="range" aria-label="Film position" min="0" max="${duration}" step="0.1" value="0"><span>0:00</span></div>
   <button class="filmExit">${done&&!preview?'Skip':'Close'} ${ico(done&&!preview?'arrow':'close')}</button>`;
  const find=q=>shell.querySelector(q),screen=find('canvas'),z=screen.getContext('2d');
  if(!z)return false;
  const bar=find('.filmBar'),play=find('.filmPause'),volume=find('.filmSound'),seek=find('input');
  const poster=find('.filmPoster'),loading=find('.filmLoad'),readout=find('.filmRead');
  const fc={shell,playing:false,ready:false,position:0,muted:link||(preview?preview.muted:!sound||musicOnlyOff)};
  session=fc;chapterSound=true;seaScore.cut();stopStick();clearToast();
  document.body.append(shell);shell.showModal();
  let art,frame,epoch=0,voice,lastCue=null,lastDraw=-99,ownAudio=0,wait;
  const stamp=t=>'0:'+String(Math.min(duration,Math.floor(t))).padStart(2,'0');
  function stopAudio(){
   ownAudio++;
   if(voice){try{voice.stop()}catch{}voice.disconnect();voice=null}
  }
  function update(){
   play.innerHTML=fc.playing?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>':ico('arrow');
   play.setAttribute('aria-label',fc.playing?'Pause film':'Play film');
   volume.innerHTML=ico(fc.muted?'mute':'sound');volume.setAttribute('aria-label',fc.muted?'Enable film sound':'Mute film');
   bar.hidden=!fc.ready||!poster.hidden;
   shell.dataset.playing=fc.playing?'yes':'no'
  }
  function score(){
   stopAudio();
   if(fc.muted||!fc.playing)return;
   const n=ownAudio;
   beginAudio(url).then(buffer=>{
    if(n!==ownAudio||session!==fc||!fc.playing)return;
    if(!buffer||audioContext.state!=='running'){fc.muted=true;update();return}
    const gain=audioContext.createGain();gain.gain.value=.54;gain.connect(audioContext.destination);
    voice=audioContext.createBufferSource();voice.buffer=buffer;voice.connect(gain);
    voice.onended=()=>gain.disconnect();
    const offset=(performance.now()-epoch)*.001;
    if(offset<duration-.002)voice.start(0,Math.max(0,offset));else gain.disconnect()
   })
  }
  function present(force=false){
   if(!art||session!==fc)return;
   const t=poster.hidden?fc.position:film.poster??28.52;
   const row=film.cue(t),changed=lastCue!==row;
   if(force||changed||(!motionLow&&Math.abs(t-lastDraw)>.031)){
    try{film.draw(z,art,t,screen.width,screen.height,motionLow,!poster.hidden)}
    catch(e){console.error(e);finish(true);return}
    lastDraw=t
   }
   if(changed){
    readout.textContent=poster.hidden?row.slice(1).filter(Boolean).join('. '):title;lastCue=row
   }
   seek.value=fc.position;find('.filmBar span').textContent=stamp(fc.position);
   seek.setAttribute('aria-valuetext',Math.floor(fc.position)+' of '+duration+' seconds')
  }
  function resize(){
   const w=screen.clientWidth||innerWidth,h=screen.clientHeight||innerHeight;
   const scale=Math.min(2,devicePixelRatio||1,1536/Math.max(w,h));
   screen.width=Math.round(w*scale);screen.height=Math.round(h*scale);
   present(true)
  }
  function finish(fallback=false,ended=false){
   if(session!==fc)return;
   session=null;stopAudio();cancelAnimationFrame(frame);clearTimeout(wait);
   window.removeEventListener('resize',resize);window.removeEventListener('keydown',key,true);
   document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',pause);
   shell.close();shell.remove();chapterSound=previous;
   if(origin?.isConnected)origin.focus?.({preventScroll:true});
   if(done)done(fallback,ended,fc.muted);
   else if(fallback)toast('Film unavailable. Check your connection and try again.')
  }
  function loop(now){
   if(session!==fc||!fc.playing)return;
   fc.position=Math.max(0,(now-epoch)*.001);
   if(fc.position>=duration)return finish(false,true);
   present();frame=requestAnimationFrame(loop)
  }
  function pause(){
   if(!fc.playing)return;
   fc.playing=false;cancelAnimationFrame(frame);stopAudio();update()
  }
  function resume(){
   if(session!==fc||!fc.ready||fc.playing)return;
   poster.hidden=true;fc.playing=true;epoch=performance.now()-1000*fc.position;
   if(document.hidden)return pause();
   update();score();present(true);frame=requestAnimationFrame(loop)
  }
  function toggle(){if(fc.playing)pause();else resume()}
  function jump(t){
   if(!fc.ready)return;
   fc.position=Math.max(0,Math.min(duration-.05,t));
   epoch=performance.now()-fc.position*1000;score();present(true)
  }
  function visibility(){if(document.hidden)pause()}
  function key(e){
   if(session!==fc)return;
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();finish();return}
   if(!fc.ready||!poster.hidden)return;
   if(e.target===seek||e.target?.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
   if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)toggle()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();jump(fc.position+(e.key==='ArrowLeft'?-5:5))
   }
  }
  function visibilityReady(images){
   if(session!==fc)return;
   if(!images||Object.values(images).some(im=>!im?.naturalWidth)){
    loadArt=null;finish(true);return
   }
   clearTimeout(wait);art=images;fc.ready=true;
   loading.hidden=true;poster.hidden=!link;resize();
   if(link){update();find('.beginFilm').focus({preventScroll:true})}
   else{resume();play.focus({preventScroll:true})}
  }
  play.onclick=toggle;volume.onclick=()=>{fc.muted=!fc.muted;update();score()};
  seek.oninput=()=>jump(Number(seek.value));
  find('.filmExit').onclick=()=>finish();
  find('.beginFilm').onclick=()=>{fc.muted=false;resume();play.focus({preventScroll:true})};
  find('.quietFilm').onclick=()=>{fc.muted=true;resume();play.focus({preventScroll:true})};
  screen.onclick=()=>{if(poster.hidden&&fc.ready)toggle()};
  shell.oncancel=e=>{e.preventDefault();finish()};
  shell.addEventListener('pointerdown',e=>e.stopPropagation());
  window.addEventListener('resize',resize);window.addEventListener('keydown',key,true);
  window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',visibility);
  if(!fc.muted)beginAudio(url);
  poster.hidden=true;bar.hidden=true;resize();
  wait=setTimeout(()=>{loadArt=null;finish(true)},15000);
  prepare(film).then(visibilityReady,()=>finish(true));return true
 }
 function recording(r){
  if(!r.opts.opening||!r.rows[r.n]?.[2]?.transmission)return false;
  const index=r.n;
  return open(failed=>{
   if(reel!==r||r.n!==index)return;
   if(!failed)r.n+=3;
   renderLine()
  })
 }
 return {open,prepare,recording,active:()=>!!session}
})();

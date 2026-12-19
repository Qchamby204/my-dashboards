'use strict';
// Use full illustrations for the instant the gates close and the instant the
// chain snaps. Everything else keeps the speaker, staging and prop cues.
function scenePainting(r,bg,opts){
 if(r.opts.opening&&opts.input)return 'director/mira.webp';
 if(r.opts.opening&&opts.hush)return 'director/bell.webp';
 return paintedTitle(r,bg)
}
function sceneChapter(title,i){
 const parts=String(title).split(/\s+\/\s+/);
 const caption=parts.length===2?parts[1]:parts[0];
 const place=parts.length===2&&!/^\d+$/.test(parts[0])?parts[0]:areas[i].n;
 return '<img alt="" src="'+crestArt(i)+'"><div>'+
  (place===caption?'':'<small>'+place+'</small>')+'<b>'+caption+'</b></div>'
}
function sceneBreeze(i,bg){
 if(motionLow||bg===1)return '';
 const colours=['#ffb4c0','#9bfff7','#ff8d38','#ccf656','#ffdd76','#f6feff','#d8a1ff','#fff6c0'];
 let fall='';
 // Paths have different speeds and starting offsets, so the same group of
 // petals never crosses both faces at once. Snow and ash move more slowly.
 for(let k=0;k<14;k++){
  const dur=(i===0?4:6)+k%5;
  const size=(i===5?5:9)+(k%4===0?8:0);
  fall+='<i style="--size:'+size+'px;--period:'+dur+'s;--start:-'+(k*.617%1*dur).toFixed(2)+'s;left:'+((k*37)%124-17)+'%"></i>'
 }
 return '<div aria-hidden="true" class="quayBreeze isle'+i+'" style="--colour:'+colours[i]+'">'+fall+'</div>'
}
function directScene(r,bg,opts,art){
 const stage=$('scriptStage'),i=r.opts.opening?0:S?.i||0;
 const kind=art==='director/mira.webp'?'call':art==='director/bell.webp'?'flock':opts.pair?'pair':
  opts.focus||opts.debut||opts.pull||opts.chimes?'event':opts.partner?'partner':
  $('castFrame').className==='closeup'?'solo':'vista';
 stage.dataset.blocking=kind;
 stage.dataset.motion=motionLow?'still':'live';
 stage.dataset.weather=bg===1?'storm':'clear';
 const effects=$('quayAir');
 if(r.light!==art){
  effects.innerHTML=sceneBreeze(i,bg);
  r.light=art
 }
 // Keep text immediately readable when the voice changes.
 if(!motionLow){
  const by=$('speech').querySelector?.('.byline');
  by?.animate?.([{opacity:.3,translate:'-7px 0'},{opacity:1,translate:'none'}],{duration:225,easing:'ease-out'});
 }
}
function sceneLocalBackdrop(){
 if(railMode())return stopArt(S.i);
 if(onVoltridgeRoute())return darkVoltridge()?islandArena(9):islandArena(4);
 if(isPassage())return routeArt(S.i);
 if(vaultMode)return backdrop(ch().art);
 return bgLocal()
}
// Brief street exchanges retain the original nextScene callback and Escape
// behaviour. They do not start a reel, advance the story or change the save.
function sceneConversation(who,id,text,ok,leave){
 if(!S||mode!=='map'||reel)return false;
 const i=S.i,art=sceneLocalBackdrop();
 const wild=typeof id==='string';
 const face=wild?id:actorPicture(id,storyPortrait(id,text,{},art),true);
 const title=railMode()?stops[i].name:vaultMode?ch().vault:chapterTitles[i];
 clearToast();stopStick();focusOverlay(true);esc=leave;keys.clear();path=[];onArrival=null;targetTile=null;
 over.innerHTML='<div class="cinema fill" role="dialog" tabindex="-1" aria-label="'+safeText(who)+'" id="scriptStage" data-blocking="solo" data-motion="'+(motionLow?'still':'live')+'">'+
  '<div id="panorama" class="fill" style="background-image:url('+art+')"></div><div class="vignette fill"></div>'+
  '<div id="castFrame" class="closeup'+(wild?' wildSpeaker':'')+'">'+face+'</div>'+
  '<div id="quayAir">'+sceneBreeze(i,art)+'</div>'+
  '<div id="chapter" class="label">'+sceneChapter(title,i)+'</div>'+
  (leave?'<div class="sceneTools">'+ib('close','back()','Close')+'</div>':'')+
  '<div id="speech"><div class="byline pix">'+flare+'<span>'+who+'</span><i></i></div>'+
  '<div class="sceneBody"><p aria-live="polite">'+text+'</p><div class="sceneFoot"><div class="replies">'+btn(ok,'nextScene()','primary')+'</div></div></div></div></div>';
 const shot=storyDirection.shot(wild?null:id,text,{},art);
 storyDirection.frame(shot,ok,text,true,nextScene);
 return true
}

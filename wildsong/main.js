'use strict';
const $=id=>document.getElementById(id),screenEl=$('screen'),over=$('over');let key='wildsong.sea.v1';
let S,mode='title',choice=4,esc=null,blocked=false,busy=false,quick=false,canSave=true,tipTimer,seq=0;
const art={
restart:'M4 11a8 8 0 118 9 8 8 0 01-7-4M4 4v7h6',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',newFile:'M12 5v14M5 12h14',undo:'M4 10h10a5 5 0 010 10H9M9 5l-5 5 5 5',clone:'M9 9h11v12H9zM5 16H3V3h12v2',receive:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',sendFile:'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5',
speech:'M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7l-6 4z M7 9h10 M7 13h6',
pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0z',
sound:'M3 9h4l6-5v16l-6-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3z M16 9l6 6m0-6-6 6',
full:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
close:'M5 5l14 14M19 5 5 19',menu:'M3 5h18M3 12h18M3 19h18',star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',arrow:'M5 3l12 9-12 9z',
heart:'M12 21L3 12C-1 4 8 1 12 7 16 1 25 4 21 12Z',
leaf:'M3 20l12-12M6 17Q0 6 21 3q-1 20-15 14Z',fire:'M12 2q7 6 3 12 4-1 4-5 6 12-7 13Q0 20 6 10q2 5 4 4 3-4 2-12Z',
drop:'M12 2Q5 11 5 15a7 7 0 0014 0Q19 11 12 2z',
wind:'M2 8h12a3 3 0 10-3-3M2 12h17a2.5 2.5 0 10-2-4M5 16h9a3 3 0 11-3 3',
volt:'M14 2L4 14h7L10 22l10-12h-7z',stone:'M4 20L2 13l6-9 10 1 4 10-5 5zm4-16 3 8-7 8m7-8 11 3',
ice:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 2 3-2m-6 16 3-2 3 2',moon:'M21 15A9.5 9.5 0 119 3q-3 13 12 12Z',sun:'M12 1v3m0 16v3M1 12h3m16 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M7 12a5 5 0 1010 0 5 5 0 10-10 0Z',
team:'M5 18q7-15 14 0c1 6-5 2-7 2s-8 4-7-2Z M3 9v2m5-7v2m8-2v2m5 3v2',
book:'M12 6q-4-3-10-2v15q5-1 10 2 5-3 10-2V4q-6-1-10 2v15',
map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15',
bag:'M5 9q0-4 7-4t7 4l2 10q0 2-3 2H6q-3 0-3-2zM9 5V2h6v3m-8 15v-7h10v7M8 10h8',
crest:'M4 3h16v11l-8 7-8-7zM12 7v7m-3-4h6',chime:'M12 2l7 8-7 9-7-9zM12 6v8m-4 7h8',vial:'M9 2h6m-5 0v6L4 16q-2 5 4 5h8q6 0 4-5l-6-8V2M7 14h10',
bell:'M10 3h4M3 18h18q-3-3-3-8a6 6 0 00-12 0q0 5-3 8M10 21h4',note:'M9 17V6l11-3v12M9 9l11-3M9 17a3 3 0 11-6 1 3 3 0 016-1m11-2a3 3 0 11-6 1 3 3 0 016-1',
coin:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 8v8',check:'M3 12l6 6L21 5',run:'M5 4h9v4m0 8v4H5m4-8h13m-4-4 4 4-4 4',
help:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M9 9a3 3 0 116 0q0 2-3 4v1m0 3v.1',save:'M4 3h12l5 5v13H3V3h1M8 3v6h8V3M8 21v-7h8v7',
tune:'M3 6h5m4 0h9M8 3v6M3 17h10m4 0h4M16 14v6'};
function ico(n){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+art[n]+'" stroke="currentColor" stroke-width="'+(n==='team'?3.6:2.1)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(['star','arrow','heart','volt','team'].includes(n)?'currentColor':'none')+'"/></svg>'}
function ib(n,act,title){return '<button class="icon" aria-label="'+title+'" title="'+title+'" onclick="'+act+'">'+ico(n)+'</button>'}
function btn(text,act,cls='',disabled=false){return '<button class="btn '+cls+'" onclick="'+act+'" '+(disabled?'disabled':'')+'>'+text+'</button>'}
function type(t){return '<span class="type" style="--tone:'+cols[t]+'">'+ico(['star','leaf','fire','drop','wind','volt','stone','ice','moon','sun'][t])+types[t]+'</span>'}
const wildlingThumb=id=>'cards/'+id+'.webp';
function wildlingSrc(id){return id>=10?'roster/'+id+'.webp':finalStarter(id)?'front/'+id+'.webp':voiceRedrawn(id)?'voices/'+id+'.webp':'first/'+id+'.webp'}
function img(id,cls='',alt=names[id]){return '<img class="'+cls+'"'+voiceTag(id,cls.includes('singing')?'sing':'idle')+' src="'+wildlingSrc(id)+'" draggable="false" alt="'+alt+'">'}
function person(id){return '<img src="'+portrait(id)+'" alt="">'}
function name(m){return (m.glow?'✦ ':'')+(nickText(m.nick)||names[m.id])}
function toast(msg){$('toast').textContent=msg;$('toast').className='show';clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('toast').className='',2550)}
function flash(){if(motionLow)return;if($('flash').animate)$('flash').animate([{background:'#fff6c8',opacity:.9},{opacity:0}],{duration:420})}
function focusOverlay(v){screenEl.inert=v;$('tools').inert=v;fieldHands.visibility(v)}
function closeUI(){nestTrip=null;liftDraft=null;duetDraft=null;stopStick();focusOverlay(false);over.innerHTML='';esc=null;keys.clear();if(mode==='map'){threshold.left();routeFeedback();if(typeof wakeField==='function')wakeField()}}
function back(){if(!busy&&esc)esc()}
function modal(title,html,leave=closeUI,big=false){
 clearToast();
 stopStick();focusOverlay(true);esc=leave;keys.clear();path=[];onArrival=null;targetTile=null;
 over.innerHTML='<section role="dialog" aria-label="'+title+'" class="modal box '+(big?'big':'')+'"><div class="modalHead"><h2>'+title+'</h2>'+(leave?ib('close','back()','Close'):'')+'</div><div class="scroll">'+html+'</div></section>'
}
let nextScene;
function talk(who,id,text,ok,callback,leave=null){
 nextScene=()=>{closeUI();callback?.()};
 if(sceneConversation(who,id,text,ok,leave))return;
 modal(who,'<div class="dialogue">'+(typeof id==='string'?id:person(id))+'<p class="grow">'+text+'</p></div><div class="actions mt">'+btn(ok,'nextScene()','primary wide')+'</div>',leave);
}
function msg(title,text,act=closeUI,label='Continue'){nextScene=()=>{closeUI();act()};modal(title,'<div class="center">'+text+'</div>'+btn(label,'nextScene()','primary wide mt'),null)}
function save(){
 if(!S||saveChangedElsewhere)return;S.lastPlayed=Date.now();try{const raw=JSON.stringify(S);localStorage.setItem(key,raw);canSave=true;recordCheckpoint(S,raw)}catch{if(canSave)toast('Browser storage unavailable. Use Menu to export a backup.');canSave=false}
}
function loadGame(){const {d}=readJourney(key);if(!d)return null;try{return retainSlot(d)}catch{return null}}
function register(id,owned=true){perm(S.seen,id);if(owned){perm(S.caught,id);if(S.grassSearch?.id===id)delete S.grassSearch}}
function locationData(){return areas[S.i]}
function party(){return B?.squad||S.team}
function playMode(n){if(typeof trainerStandoff!=='undefined')trainerStandoff.cancel();clearToast();screenEl.innerHTML='';mode=n;closeUI();$('world').style.display=n==='map'?'block':'none';$('sparks').innerHTML='';$('tools').innerHTML='';keys.clear();path=[];melody=0;seq++}
let sound=false,ctx=null,melody=0;
function tone(h=650,d=.13,v=.05,w='triangle',delay=0){
 if(!ctx||!sound)return;
 const part=w==='sawtooth'?'clash':d<.08?'block':w==='sine'?'bell':d<.18?'marimba':'felt';
 seaScore.fx(part,h,d,v*(part==='clash'?2.9:part==='block'?1:1.65),delay)
}
function audioInit(){
 if(!sound)return;
 try{
  if(!ctx||ctx.state==='closed'){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   seaScore.power(true)
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{sound=false}
}
function setSound(on){
 sound=!!on;
 if(sound)audioInit();
 seaScore.power(sound);toolsUI();
 try{localStorage.setItem('ws.sound',sound?'on':'off')}catch{}
 if(on&&!sound)toast('Audio is unavailable. You can still play with sound off.')
}
function toggleSound(){setSound(!sound);if(sound)fieldCue('wood')}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('Fullscreen is unavailable here.'))}
function toolsUI(){
 const ticket=mode==='title'?'<button class="filmTicket" onclick="storyCinema.library()">'+ico('arrow')+' Cinema</button>':'';
 $('tools').innerHTML=ticket+ib(sound?'sound':'mute','toggleSound()',sound?'Mute music and effects':'Enable music and effects')+(mode==='map'?ib('menu','menu()','Game menu'):mode==='choose'?ib('close','titleScreen()','Return to title'):mode==='title'?(document.fullscreenEnabled?ib('full','fullscreen()','Fullscreen'):'')+ib('tune','menu()','Settings and saves'):mode==='battle'?ib('help','battleHelp()','Battle guide'):'')
}
function motes(n=20){
 let html='';for(let i=0;i<n;i++)html+='<i class="'+(i%3?'twinkle':'petal')+'" style="left:'+Math.random()*99+'%;top:'+(i%3?8+Math.random()*84:Math.random()*110)+'%;--x:'+(5+Math.random()*19)+'vw;--size:'+(7+Math.random()*15)+'px;animation-delay:-'+Math.random()*10+'s"></i>';$('sparks').innerHTML=html
}
function titleScreen(){
 departure=savePrompt=null;saveChangedElsewhere=false;B=null;playMode('title');S=loadGame();toolsUI();
 screenEl.innerHTML=theatreTitle();motes(25)
}
function resume(){
 if(!S)return;
 upgrade(S);if(resumeLantern())return;
 // A recovered win can start an evolution or move choice on the map.
 // Give that sequence sole ownership of the screen.
 if(S.battle)return showBattle();
 showMap();
 if(typeof roadPatrol!=='undefined'&&roadPatrol.restore())return;
 if(atFern()&&S.fern?.aloft&&S.fern.route)return reviewUnlocks(openSky);
 if(cinderCoast()&&S.cinder?.run)return reviewUnlocks(resumeExpress);
 if(keyCoast()&&S.coral?.dive?.active)return reviewUnlocks(openDive);
 if(S.intro)return intro();
 if(S.legacy){
  delete S.legacy;save();modal('The broken chain','<div class="stack"><p>Your party, crests and inventory are intact. You’re back in town on the new map. Watch the opening or visit the journal to pick up your story.</p>'+btn('Watch prologue','opening(true)','primary')+btn('Open journal','journal()')+'</div>')
 }else if(S.team.some(m=>m.pending?.length))reviewUnlocks(()=>recents());
 else recents()
}
function choose(id){
 const first=mode!=='choose';choice=id;if(first){playMode('choose');toolsUI();motes(15);flash()}else cry(id);
 const roles=['Sprigkin • Steady','Kindrake • Fierce','Pipplash • Nimble'],desc=['Mends your torn pennant with a vine. Drains HP with Bud burst.','Lights the workshop lamp with a sneeze. Coal kick can burn rivals.','Spots lost coins in tide pools. Foam flick slows rivals.'];
 screenEl.innerHTML=selectHero(id,roles,desc)
}
function newAdventure(){
 S={v:1,i:0,x:16,y:18,starter:choice,team:[make(choice,5)],reserve:[],caught:[choice],seen:[choice],coins:180,items:{chime:8,tonic:5,prism:1,brew:1,seed:1,repel:1,lure:2},crests:0,flags:{},choir:0,steps:0,quiet:0,safe:2,intro:true,battle:null,won:0};
 newSaveExtras();joinCrew(S.team[0],areas[0].n,true);S.fleet=[];if(!beginAtPier())return;showMap();intro()
}
function boot(){
 motionLow=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
 try{musicOnlyOff=localStorage.getItem('ws.noMusic')==='on';wideView=localStorage.getItem('ws.wide')==='on';slot=localStorage.getItem('ws.slot')==='1'?1:0;key='wildsong.sea.v1'+(slot?'.second':'');sound=localStorage.getItem('ws.sound')==='on';quick=localStorage.getItem('ws.fast')==='on'}catch{}
 window.addEventListener('storage',syncVoyage);
 document.addEventListener('pointerdown',e=>{if(sound){audioInit();if(e.target.closest('button'))tone(650,.075,.027)}});titleScreen();music();initWorld();playClock();
 const feature=/^#legends(?:\/(\d{1,3}))?$/.exec(window.location?.hash||'');
 if(window.location?.hash==='#camp')fireside.preview();
 if(window.location?.hash==='#harbour')harbourTales.showcase();
 if(window.location?.hash==='#cinema')storyCinema.library();
 if(window.location?.hash==='#squall')crossingCinema.open(null,true);
 if(feature)wildlingGallery(true,Number(feature[1])||0)
 if(window.location?.hash==='#islands')islandTour()
 if(window.location?.hash==='#trailrun')trailRun.open();
 if(window.location?.hash==='#captains')trailCircuit.gallery();
 if(window.location?.hash==='#wayhouses')frontierLife.gallery()
 if(window.location?.hash==='#arena')arenaDesk()
 if(window.location?.hash==='#cup')crownCup.open()
 if(window.location?.hash==='#playtime')wildPlaytime()
 if(window.location?.hash==='#showdown')openShowdown()
 if(window.location?.hash==='#spar')firstClash()
}


'use strict';
const castNames=['You','','','','Mira','Captain Orlo','Collector','Fisher Finn','Piper','Neri','Bram','Yara','Rook','Neve','Senna','Director Vale','Nell','Harbourmaster Inez','Kit','Lio','Alder','Wren','Navigator Rhea','Captain Moss','Pia','Flint','Commander Sable','Apprentice Fenn','Perry','Zev','Marin','Orrin'];
const portrait=n=>n>0&&n<4?travellerSrc(n):castPortrait(n,'',{expression:'open'})||'faces/'+n+'-0.webp';
const backdrop=bg=>typeof bg==='number'?'story/'+bg+'.webp':bg;
// Field actions use short unpitched sounds. The optional score stays
// independent so completing a task never starts a melody over dialogue.
function fieldCue(action='wood'){
 if(!sound||!ctx)return;
 switch(action){
 case 'paper':return seaScore.fx('sand',0,.12,.035);
 case 'metal':return seaScore.fx('anvil',0,.11,.031);
 case 'water':return seaScore.fx('water',0,.22,.04);
 case 'gate':
  seaScore.fx('clash',0,.22,.051,0,-9);
  return seaScore.fx('water',0,.52,.069,.094,-3);
 case 'latch':
  seaScore.fx('block',0,.066,.045);
  return seaScore.fx('anvil',0,.083,.024,.048);
 default:return seaScore.fx('block',0,.067,.04)
 }
}
const chapterTitles=['The wrong shore','A tide in reverse','Six hours early','The severed root','A light in the valley','The last lifeboat','The road below','The last crossing'];
const letters=[
 'The Lark didn’t sink in open water. Her ribs are in our own caves, and our gate is cast from her bronze. One line is cut from her log.',
 'It isn’t the moon dragging the tide. It’s glass floats from Kiln 3, and a tower that tells them when to pull.',
 'The gates shut at sunset. The storm came at midnight. It wasn’t the weather. Vale gave an order.',
 'Orlo signed the log “all safe” while Ada was still calling. Two guardians held the crossing, until the tower split them up.',
 'Ada warned the tower eight minutes before the test. Her tape ends, “Tell Mira I found the red scarf.”',
 'Ada was clear of the storm. She turned round for one child in the water, in a red scarf. It was you.',
 'Umbrelune carried your lifeboat home. Its twin, Orison, has held the last gate up on one wing ever since.',
 'Four keys open the storm locks. The Dawn Crest lets the water down gently. Then Orison can finally let go.'
];
const safeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const player=()=>safeText(S?.hero||'Rowan');
let reel=null,heroName='Rowan',slot=0,chapterSound=false;
function reelStart(title,bg,rows,end,opts={}){
 clearToast();closeUI();focusOverlay(true);keys.clear();path=[];onArrival=null;targetTile=null;
 reel={title,bg,rows,end,opts,n:0};chapterSound=true;
 over.innerHTML='<div class="cinema fill" id="scriptStage" tabindex="-1" role="dialog" aria-label="Story"><div id="panorama" class="fill"></div><div class="vignette fill"></div><div id="castFrame"></div><div id="quayAir"></div><div id="chapter" class="label"></div><div class="sceneTools">'+ib(sound?'sound':'mute','sceneSound()','Toggle sound')+(opts.skip?(departure?.before?ib('close','cancelDeparture()','Cancel reset'):'')+btn('Skip','skipReel()','small'):opts.exit?ib('close','exitReel()','Leave scene'):'')+'</div><div id="speech"></div></div>';
 if(opts.feature&&typeof storyCinema!=='undefined'&&storyCinema.story(reel))return;
 renderLine()
}
function sceneSound(){toggleSound();over.querySelector('.sceneTools button').innerHTML=ico(sound?'sound':'mute')}
function exitReel(){let cb=reel.opts.exit;reel=null;chapterSound=false;closeUI();cb?.()}
function captureSceneInput(o={}){
 if(o.pet){const nick=nickText($('starterName')?.value);if(nick){S.team[0].nick=nick;save();hud()}}
 if(o.input)heroName=Array.from(($('heroInput')?.value||'').replace(/[^\p{L}\p{M}0-9 '’\-]/gu,'').trim()).slice(0,16).join('')||'Rowan';
}
function skipReel(){let cb=reel.opts.skip;if(!cb)return;captureSceneInput(reel.rows[reel.n][2]);reel=null;chapterSound=false;closeUI();cb()}
function renderLine(answer){
 let r=reel,[who,sentence,opts={}]=r.rows[r.n];
 if(opts.routePrep)return routeReady.show(r,opts.routePrep);
 let bg=opts.bg||r.bg;
 const art=scenePainting(r,bg,opts),speech=$('speech');
 if(r.art!==art){r.art=art;$('panorama').style.backgroundImage='url('+art+')';$('panorama').className='fill '+(bg===1?'storm':'');if(!motionLow)$('panorama').animate([{opacity:.4},{opacity:1}],{duration:410})}
 skyWeather(r,bg);
 if(opts.chapter)r.title=opts.chapter;
 $('chapter').innerHTML=sceneChapter(r.title,r.opts.opening?0:S?.i||0);
 let face=typeof who==='number'?who:null;
 let name=opts.by|| (face===null?who:face===0?(r.opts.opening&&!S?safeText(heroName):player()):castNames[face]);
 let line=typeof sentence==='function'?sentence():sentence;
 const action=opts.ok||(r.n===r.rows.length-1?r.opts.ok||'Continue':'Next');
 let acts=opts.choices?opts.choices.map(([label],i)=>btn(safeText(label),'nextLine('+i+')',i?'':'primary')).join(''):btn(action,'nextLine()','primary');
 speech.innerHTML=`<div class="byline pix">${flare}<span>${name}</span><i></i></div><div class="sceneBody"><p aria-live="polite">${line}</p>${opts.input?'<label class="nameform">Your name <input maxlength="16" value="'+safeText(heroName)+'" id="heroInput" autocomplete="off" autocapitalize="words"></label>':opts.pet?'<label class="nameform crewName">Nickname<input id="starterName" maxlength="12" placeholder="'+names[S.starter]+'" autocomplete="off"></label>':''}<div class="sceneFoot"><div class="pips">${r.rows.map((v,i)=>'<i class="'+(i<=r.n?'lit':'')+'"></i>').join('')}</div><div class="replies">${acts}</div></div></div>`;
 const shot=storyDirection.shot(face,line,opts,bg,r,answer);
 stageFaces(shot.face,shot.opts,bg,line,r);stageCues(r,bg,opts);directScene(r,bg,opts,art);
 // A complete film may replace line zero. Bind the first line we show.
 storyDirection.frame(shot,action,line,!r.directed,nextLine);
 r.directed=true;
 // Leave room for dialogue, recorded sequences and interactive cues.
 r.underscore=opts.hush||opts.gates||opts.pull||opts.transmission||opts.pet?
  null:{mood:shot.mood,isle:r.opts.opening?0:S?.i||0};
 speech.scrollTop=0;
 if(opts.shake&&!motionLow)$('panorama').animate([{translate:'0 0'},{translate:'5px -8px',filter:'brightness(1.7)'},{translate:'-4px 0'},{translate:'0 0'}],{duration:470});
}
function nextLine(j){
 if(!reel)return;
 let r=reel,o=r.rows[r.n][2]||{};
 if(o.choices&&!o.choices[j])return;
 captureSceneInput(o);
 if(o.choices&&o.choices[j]?.[1]()===false)return;
 if(++r.n<r.rows.length){
  if(r.rows[r.n][2]?.transmission&&typeof crossingCinema!=='undefined'&&crossingCinema.recording(r))return;
  return renderLine(o.choices?j:undefined)
 }
 reel=null;chapterSound=false;closeUI();r.end()
}
function opening(replay=false){
 heroName=replay?S.hero||'Rowan':'Rowan';
 if(replay)return recallBell();
 const end=()=>choose(4);
 reelStart('Bellhaven   /   High water',2,[
  [4,'The tide gates just slammed shut, with chicks on the wrong side. I’m signing us both up for the rescue. What name do I put for you?',{input:true,expression:'open'}]
 ],end,{opening:true,skip:end,ok:'Choose a partner'})
}
function newSaveExtras(){
 S.splitTrails=1;S.windways=1;S.voltRevision=1;S.hero=heroName;S.atlas=2;S.chapter={};S.area='coast';S.log=[];S.charm='';S.charms=[];S.x=hubs[0];S.y=42;
}
function upgrade(d){
 if(!d)return d;
 if(!d.atlas){
 d.atlas=2;d.x=hubs[d.i];d.y=42;d.area='coast';d.legacy=true;d.intro=false;
 }
 d.area=['rail','vault','passage','voltridge','soundings','far'].includes(d.area)?d.area:'coast';
 d.flags??={};d.reserve??=[];d.seen??=d.caught.slice();
 d.chapter??={};d.veteran=!!d.veteran;d.log??=[];d.hero=typeof d.hero==='string'?d.hero.slice(0,16):'Rowan';d.charms??=[];d.charm??='';
 d.ribbons=Array.isArray(d.ribbons)?d.ribbons.filter(n=>Number.isInteger(n)&&n>=0&&n<4):[];
 if(!d.ribbons.includes(d.dye))delete d.dye;
 // Older saves used dispatch for both the Starline and Windways. Preserve
 // mail progress and infer a completed fork only from actual trail evidence.
 if(!d.splitTrails){
  for(let i=0;i<8;i++){
   const f=d.flags;
   if(f['fork'+i]&&(f['lookout'+i]||f['dispatch'+i]&&(f['trainer1-'+i]||f['fed'+i])))f['trailHelp'+i]=1
  }
  d.splitTrails=1
 }
 if(!d.windways){
  for(let n=0;n<8;n++)if(d.crests>n||d.flags['deep'+n]||d.flags['span'+n]||n===d.i&&d.area==='vault')d.flags['legacyRoad'+n]=1;
  d.windways=1
 }
 if(!d.voltRevision){
  if(d.flags.rescue4||d.flags.warden4||d.flags.deep4||d.crests>4||d.i===4&&d.area==='vault')d.flags.voltLegacy4=1;
  d.voltRevision=1
 }
 repairProgress(d);
 if(!['run','fly','swim'].includes(d.ride))d.ride='';
 restoreCrew(d);
 if(d.legacy&&d.caught.includes(50))d.flags.coda=1;
 return d
}
function selectSlot(n){
 if(n!==0&&n!==1)return;
 slot=n;key=saveKey(n);
 try{localStorage.setItem('ws.slot',String(n))}catch{}
 titleScreen()
}
function hasRoom(){return readJourney(saveKey(1-slot)).raw===null}
function separateStory(){
 if(!hasRoom())return slotMenu();
 selectSlot(1-slot);if(!S)startSlot(slot)
}
function intro(){
 // Keep the map live on first arrival. The name can also be changed in Party.
 S.intro=false;save();hud();toast('Tap to walk. Drag to steer.')
}

'use strict';
const castNames=['You','','','','Mira','Captain Orlo','Collector','Fisher Finn','Piper','Neri','Bram','Yara','Rook','Neve','Senna','Director Vale','Nell','Harbourmaster Inez','Kit','Lio','Alder','Wren','Violinist Rhea','Captain Moss','Pia','Flint','Commander Sable','Apprentice Fenn','Perry','Zev','Marin','Orrin'];
const portrait=n=>n>=75?'fern/c'+(n-75)+'.webp':n>=66?'cinder/c'+(n-66)+'.webp':n>=57?'coral/c'+(n-57)+'.webp':n>=48?'haven/c'+(n-48)+'.webp':n>=32?'people/'+(n-31)+'.webp':n<16?'p/'+n+'.webp':'cast/'+(n-15)+'.webp';
const backdrop=bg=>typeof bg==='number'?'story/'+bg+'.webp':bg;
const chapterTitles=['The ninth bell','A voice in glass','Borrowed lullabies','Names in the rings','The wrong way round','Under the mirror','Half a shadow','The silent sun'];
const letters=[
 'The ninth toll came from a sunken boat. Someone edited the last page of its log.',
 'The jars are full of stolen voices. Kit found a serial number from a kiln on Cinder Cay.',
 'The beacon ran before the wreck. Someone was testing it during the Great Squall.',
 'Two creatures sang the storm to sleep. The tower has been separating them.',
 'The mills carry every voice to the tower. One small signal is travelling back.',
 'The voice belonged to Captain Ada. She steered the storm away from Bellhaven.',
 'Orison is inside the lantern. Umbrelune has spent twelve years answering it.',
 'Your missing song is in a jar behind the mirror. The four voices of the High Choir hold its keys.'
];
const safeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const player=()=>safeText(S?.hero||'Rowan');
let reel=null,heroName='Rowan',slot=0,chapterSound=false;
function reelStart(title,bg,rows,end,opts={}){
 clearToast();closeUI();focusOverlay(true);keys.clear();path=[];onArrival=null;targetTile=null;
 reel={title,bg,rows,end,opts,n:0};chapterSound=true;
 over.innerHTML='<div class="cinema fill"><div id="panorama" class="fill"></div><div class="vignette fill"></div><div id="castFrame"></div><div id="chapter" class="label"></div><div class="sceneTools">'+ib(sound?'sound':'mute','sceneSound()','Toggle sound')+(opts.skip?(departure?.before?ib('close','cancelDeparture()','Cancel reset'):'')+btn('Skip','skipReel()','small'):opts.exit?ib('close','exitReel()','Leave scene'):'')+'</div><div id="speech"></div></div>';
 renderLine()
}
function sceneSound(){toggleSound();over.querySelector('.sceneTools button').innerHTML=ico(sound?'sound':'mute')}
function exitReel(){let cb=reel.opts.exit;reel=null;chapterSound=false;closeUI();cb?.()}
function skipReel(){let cb=reel.opts.skip;if(!cb)return;reel=null;chapterSound=false;closeUI();cb()}
function renderLine(){
 let r=reel,[who,sentence,opts={}]=r.rows[r.n];
 let bg=opts.bg||r.bg;
 const art=paintedTitle(r,bg),speech=$('speech');
 if(r.art!==art){r.art=art;$('panorama').style.backgroundImage='url('+art+')';$('panorama').className='fill '+(bg===1?'storm':'');if(!motionLow)$('panorama').animate([{opacity:.4},{opacity:1}],{duration:410})}
 skyWeather(r,bg);
 if(opts.chapter)r.title=opts.chapter;
 $('chapter').innerHTML=r.title;
 let face=typeof who==='number'?who:null;
 let name=opts.by|| (face===null?who:face===0?(r.opts.opening&&!S?safeText(heroName):player()):castNames[face]);
 let line=typeof sentence==='function'?sentence():sentence;
 if(opts.playCall)line+=whistleKeys();
 let acts=opts.choices?opts.choices.map(([label],i)=>btn(safeText(label),'nextLine('+i+')',i?'':'primary')).join(''):btn(opts.ok||(r.n===r.rows.length-1?r.opts.ok||'Continue':'Next'),'nextLine()','primary');
 speech.innerHTML=`<div class="byline pix">${flare}<span>${name}</span><i></i></div><div class="sceneBody"><p aria-live="polite">${line}</p>${opts.input?'<label class="nameform">Your name <input maxlength="16" value="'+safeText(heroName)+'" id="heroInput" autocomplete="off" autocapitalize="words"></label>':opts.pet?'<label class="nameform crewName">Nickname<input id="starterName" maxlength="12" placeholder="'+names[S.starter]+'" autocomplete="off"></label>':''}<div class="sceneFoot"><div class="pips">${r.rows.map((v,i)=>'<i class="'+(i<=r.n?'lit':'')+'"></i>').join('')}</div><div class="replies">${acts}</div></div></div>`;
 stageFaces(face,opts,bg,line,r);stageCues(r,bg,opts);speech.scrollTop=0;
 if(opts.notes)song(opts.notes,.09);
 if(opts.shake&&!motionLow)$('panorama').animate([{translate:'0 0'},{translate:'5px -8px',filter:'brightness(1.7)'},{translate:'-4px 0'},{translate:'0 0'}],{duration:470});
}
function nextLine(j){
 if(!reel)return;
 let r=reel,o=r.rows[r.n][2]||{};
 if(o.choices&&j===undefined)return;
 if(o.pet){const nick=nickText($('starterName')?.value);if(nick){S.team[0].nick=nick;save();hud()}}
 if(o.input)heroName=$('heroInput').value.trim().replace(/[^\p{L}0-9 '\-]/gu,'').slice(0,16)||'Rowan';
 if(o.choices&&o.choices[j]?.[1]()===false)return;
 if(++r.n<r.rows.length)return renderLine();
 reel=null;chapterSound=false;closeUI();r.end()
}
function opening(replay=false){
 firstNotes=[];heroName=replay?S.hero||'Rowan':'Rowan';
 if(replay)return recallBell();
 const end=()=>choose(4);
 reelStart('Bellhaven   /   Festival morning',2,[
  [4,'I saved you the end of the bell rope. What name shall I stitch on your scarf?',{input:true,expression:'open'}]
 ],end,{opening:true,skip:end,ok:'Choose a partner'})
}
function newSaveExtras(){
 S.splitTrails=1;S.windways=1;S.voltRevision=1;S.hero=heroName;S.call=0;S.atlas=2;S.chapter={};S.area='coast';S.log=[];S.charm='';S.charms=[];S.x=hubs[0];S.y=42;
}
function upgrade(d){
 if(!d)return d;
 if(!d.atlas){
 d.atlas=2;d.x=hubs[d.i];d.y=42;d.area='coast';d.legacy=true;d.intro=false;
 }
 d.area=['rail','vault','passage','voltridge','soundings'].includes(d.area)?d.area:'coast';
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
 S.intro=false;save();hud();toast('Tap the square to walk, or drag to steer.')
}

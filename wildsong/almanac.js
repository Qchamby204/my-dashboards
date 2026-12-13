'use strict';
// A coast hour lasts 165 walking steps. Rest changes only the local offset.
// Bellhaven's ferry, Coral Key's tides and the foundry keep their own rules.
const skyBands=[
 ['sun','sun','rain','night','night'],
 ['mist','sun','rain','wind','night'],
 ['mist','sun','embers','embers','night'],
 ['leaves','sun','rain','leaves','night'],
 ['mist','wind','rain','sparks','night'],
 ['snow','sun','snow','wind','night'],
 ['mist','wind','rain','mist','night'],
 ['wind','sun','rain','sun','night']
];
const skyLabels=[
 ['Dew','Clear','Sunshower','Twilight','Starlight'],
 ['Sea mist','Clear','Warm rain','Trade winds','Moon tide'],
 ['Steam','Heat haze','Cinders','Firefall','Starlight'],
 ['Blossom','Clear','Rain','Leaf fall','Fireflies'],
 ['Clouds','Gale','Rain','Sparks','Starlight'],
 ['Flurries','Snowglare','Snowfall','Gale','Aurora'],
 ['Fog','Breeze','Rain','Low mist','Moonrise'],
 ['Updraft','Sunbeam','Sunshower','Afterglow','Starlight']
];
const skyIcons={sun:'sun',mist:'wind',rain:'drop',wind:'wind',night:'moon',embers:'fire',leaves:'leaf',sparks:'volt',snow:'ice'};
const nestHours=[0,2,3,2,3,2,4,1];
const feedingHours=[
 [10,14,20,12,16],[64,18,20,10,26],[36,38,73,22,34],[14,1,30,82,42],
 [25,12,46,34,88],[40,37,28,21,27],[16,47,17,33,32],[45,48,44,42,27]
];
const coastMinute=()=>(S.steps+(S.flags['skyOffset'+S.i]||0))%825;
const coastHour=()=>bellCoast()?ferryPhase():Math.floor(coastMinute()/165);
const hourLeft=()=>bellCoast()?ferryLeft():165-coastMinute()%165;
const stormLocked=()=>bellCoast()&&!!S.haven?.storm;
const hourName=n=>n===2&&S.i?'Afternoon':tideHours[n];
const skyName=n=>stormLocked()&&n===2?'Squall':skyLabels[S.i][n];
const currentSky=()=>skyBands[S.i][coastHour()];
const weatherVisitor=()=>feedingHours[S.i][coastHour()];
const nestOpen=()=>coastHour()===nestHours[S.i];
const nestTotal=()=>areas.filter((a,j)=>has('nestSong',j)).length;
const atSongNest=()=>{
 const p=thingsMap?.get('weatherSong');
 return onMainland()&&p?.nest&&Math.abs(S.x-p.x)+Math.abs(S.y-p.y)<=1
};
const coastFree=()=>onMainland()&&mode==='map'&&!B&&!busy&&!reel;
const villageHours=[
 ['the flower stall','the market','the awning','the landing','the lantern'],
 ['the nets','the shell stall','the awning','the tide steps','the lantern'],
 ['the clay cart','the market','the shade','the landing','the lantern'],
 ['the seed stall','the market','the awning','the landing','the lantern'],
 ['the wire cart','the market','the awning','the landing','the lantern'],
 ['the sled','the market','the awning','the landing','the lantern'],
 ['the violin case','the market','the awning','the landing','the lantern'],
 ['the sail cart','the market','the awning','the landing','the lantern']
];
const villageVoices=[
 ['Chirrup brings me the first daisy every morning. I save a crust for the little one by the ferry.','I made twelve buns. There are thirteen little beak marks.','When it rains, I let the dough rise on top of the stove.','Orlo gets the last loaf before he casts off.','I leave the crumbs here for the late boats.'],
 ['I mend my nets with the knots my dad taught me.','The white shells go first. Children like to draw on them.','Warm rain lifts Bubbler right out of the tide pools. Look by the ferry.','I can tell who’s coming by the sound of the oars.','I’m counting the lights under the planks. One just blinked.'],
 ['Cold clay is kinder to your fingers.','Careful with that cup. I’ve just taken it out of the kiln.','Hear that little ping? The glaze is cooling.','When the sparks fall, the littlest Cindlet waits by the ferry.','The first pot I ever made holds that candle.'],
 ['I shake the seeds into envelopes before the breeze gets up.','I swapped a whole bag for one blue bean.','Bambug shelters under big leaves. In the rain, look by the ferry.','I’m saving a pink petal for my sister’s letter.','The foxgloves have closed up for the night.'],
 ['That spool of wire is almost as tall as I am.','Everyone needs a new coil on a windy day.','Wet gloves stay on the peg. That’s the rule.','See the sparks? Coilbug follows them down to the ferry.','I can hear a tiny hum under the boards.'],
 ['Fresh tracks. My sled has a passenger again.','A good pair of goggles is worth two coats today.','Chillip rolls downhill in the snow. Listen for it by the ferry.','The wind’s turned my scarf into a flag.','The sky is doing that green dance again.'],
 ['The mist gets inside my violin case.','I trade one tune for a cup of tea.','The rain is keeping very good time today.','I promised the ferry crew a waltz.','Hushlit only answers the quietest note. Try the nest by the ferry.'],
 ['I’m stitching a pocket into the sail for our good luck charm.','Helioryx catches the noon light in its horns. Look near the ferry.','Rain shows you every little hole you missed.','That last patch of sun is just big enough for two.','We steer by the brightest star over the quay.']
];
const residentLine=()=>villageVoices[S.i][coastHour()];
const residentAt=()=>villageHours[S.i][coastHour()];
// These five positions are walkable in all eight harbours. Never redirect a
// player already walking to the resident or turn a lane into a collision tile.
function moveResident(){
 const p=thingsMap.get('villager'),n=coastHour();
 if(!p||p.shift===n||onArrival==='villager')return;
 const [dx,y]=[[-3,44],[2,43],[-4,44],[2,46],[-2,44]][n];
 const x=south()+dx;
 if(x===S.x&&y===S.y){
  // A save may put the player at today's stop. Stand one tile over.
  p.x=x+(dx<0?1:-1);p.y=y;p.shift=-1;trailCache=null;return
 }
 p.x=x;p.y=y;p.shift=n;trailCache=null
}
function coastHourStep(){
 moveResident();
 const n=coastHour(),mini=$('skyClock');
 if(mini&&mini.dataset.hour!==String(n)){
  mini.dataset.hour=String(n);mini.innerHTML=skyClockLabel()
 }
 if(hourLeft()===165&&!bellCoast()){
  toast(skyName(n)+' · '+names[weatherVisitor()]+' in the grass');
  if(!quick)tone(sealSong[S.i][n%4],.3,.026)
 }
}
function skyClockLabel(){
 return ico(skyIcons[currentSky()])+skyName(coastHour())
}
function almanacLink(){
 return '<button class="forecastLink" onclick="almanac()">'+ico(skyIcons[currentSky()])+
 '<span>'+hourName(coastHour())+' · '+skyName(coastHour())+'<small>Forecast &amp; song nests · '+nestTotal()+'/8</small></span>'+img(weatherVisitor())+ico('arrow')+'</button>'
}
function almanac(){
 if(!coastFree())return;
 const i=S.i,h=coastHour(),n=nestHours[i],animal=sideJobs[i][2],p=thingsMap.get('weatherSong');
 const steps=bestTrail(p)?.length,near=atSongNest(),done=has('nestSong'),locked=stormLocked();
 const wait=!nestOpen()||steps>=hourLeft()&&steps<165;
 const guide=bellCoast()&&S.haven?.explore&&Math.hypot(S.x-p.x,S.y-p.y)>=4;
 const action=locked?btn('Follow the squall story','portBoard()','primary'):
  wait?btn((nestOpen()?'Start again at ':'Rest until ')+hourName(n).toLowerCase(),'waitOnCoast('+n+')','primary'):
  btn(near?done?'Visit the family':'Help '+names[animal]:(guide?'Point to the nest':'Walk to the nest')+(Number.isInteger(steps)?' · '+steps+' steps':''),"go('weatherSong')",'primary');
 const tabs=skyBands[i].map((s,j)=>'<button '+(locked?'disabled':'onclick="waitOnCoast('+j+')"')+' aria-pressed="'+(h===j)+'" aria-label="Rest until '+hourName(j)+', '+skyName(j)+'">'+ico(skyIcons[s])+'<b>'+['Dawn','Noon','PM','Dusk','Night'][j]+'</b><small>'+skyName(j)+'</small></button>').join('');
 const journey=locked?'The squall lasts until the Lark is safe.':hourLeft()+' steps until '+skyName((h+1)%5).toLowerCase()+'. Tap a time to rest here.';
 modal('Island forecast','<div class="weatherBook"><div class="skyVista tone'+h+'" style="--bay:url(bg/'+(i+1)+'.webp)">'+img(weatherVisitor())+
 '<div><small>'+areas[i].n+' · '+hourName(h)+'</small><strong>'+skyName(h)+'</strong><span>'+names[weatherVisitor()]+' is more common in grass.</span></div></div>'+
 '<div class="hourTabs">'+tabs+'</div><small>'+journey+'</small>'+
 '<button class="dayVoice" onclick="go(\'villager\')">'+person(thingsMap.get('villager').obj)+'<span><b>'+thingsJob()+' at '+residentAt()+'</b><small>'+residentLine()+'</small></span>'+ico('pin')+'</button>'+
 '<div class="familyNote">'+img(animal)+'<div><b>'+(done?'Family reunited':names[animal]+' needs a ride')+'</b><small>Song nest west of the ferry · '+hourName(n)+' · '+skyName(n)+'</small></div></div>'+
 (wait&&nestOpen()?'<small>The sky will change before you get there.</small>':'')+
 action+'<div class="nestList">'+areas.map((a,k)=>'<span title="'+a.n+'">'+(has('nestSong',k)?img(sideJobs[k][2]):ico('note'))+'</span>').join('')+'</div>'+
 (nestTotal()===8?btn('Play the island chorus','islandChorus()','sea'):'<small>'+nestTotal()+' of 8 families reunited</small>')+'</div>')
}
function waitOnCoast(n){
 if(!coastFree()||stormLocked()||!Number.isInteger(n)||n<0||n>4)return;
 if(bellCoast())setHavenHour(n);
 else S.flags['skyOffset'+S.i]=(n*165-S.steps%825+825)%825;
 moveResident();save();hud();song(sealSong[S.i].slice(0,3),.04);almanac()
}
function islandChorus(){
 if(!coastFree()||nestTotal()!==8)return;
 const rows=areas.map((a,i)=>[a.n,familyLines[i],{bg:'bg/'+(i+1)+'.webp',focus:[wildlingSrc(sideJobs[i][2])],notes:sealSong[i]}]);
 rows.push([4,'Eight little voices, all trying to be the loudest. Shall we try that one more time?',{mood:3,notes:sealSong.map((a,i)=>a[i%4])}]);
 fieldScene(rows,almanac,'Back to the harbour')
}

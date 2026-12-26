'use strict';
// The Last Crossing. One character per eighth note, 0 = A3 in A natural
// minor. A dash holds a note, a dot leaves space. db7 is Ada's G5 E5 A4.
// In every second verse the final bar is reserved for the player's reply.
const seaScore=(()=>{
 const songs=[];
 function write(title,ms,lead,strings,stroke,roots,melody,steps,drums,swing=0){
  const bars=melody.split(' '),size=steps.length;
  if(roots.length!==bars.length||drums.length!==size||bars.some(b=>b.length!==size))throw Error('Check meter in '+title);
  songs.push({title,ms,lead,strings,stroke,roots,bars,size,steps,drums,swing})
 }
 // Bellhaven. A lilting jig that leaves room for the sea between phrases.
 write('The end of the bell rope',294,'reed','harp','strings','afcgadgcfcgagega',
  'db7--- .4779- 8-674- 3---.. .4579- a-975- 6-8-a- 9---.. b-9-77 .6976- 3-68a- 7---.4 878b9- 6-4-3- 4-687- 7---..',
  '02.413','k..s.h',.011);
 // Coral Key. The downbeat is held back by the wash on beats two and four.
 write('The pearl diver',264,'marimba','harp','voices','cgdafgac',
  '.db-7--4 6--.8-6. 5-3.75-3 4----... .79-b--9 a--6.864 7-4.2-46 9-----..',
  '.1.2.143','k.hhws.h',.052);
 write('Glass on the rails',202,'reed','marimba','strings','adagefga',
  'd.b.7-47 a.7.5-3. 4-2-0.24 6---8-6. 8.b.8.4. 9-5.775. 6.3668a8 7---4-..',
  '0.12.421','k.h.ak.s',.02);
 write('Rain above the leaves',336,'flute','marimba','voices','dfcagfda',
  '7--54- 5-79-- 86-4-2 4---.. db-7-- 9-57-5 3-5-3- 0---..',
  '0.1.23','k..h.h');
 write('Live wire',181,'harp','felt','strings','aegdaefg',
  'db.7-47 8.4.668 6-368-6 5-3-2.. 074.797 8b.864. 975.7-5 6--.8-.',
  '012.241','k.hwk.h');
 write('Reflected in the ice',394,'bell','felt','voices','afcgdfga',
  '7--b-d-- b-9-7--- 6---4-2- 3---.... 37-a--9- 75-4--2- 36-8--6- 7-----..',
  '0..2.1.4','.......h');
 write('The part underneath',358,'voices','harp','strings','aegfdaea',
  '6-40-- 1---.. 3-61-- 2-5-4- 3---.5 4-2-0- 1-6-4- 0---..',
  '0.2.41','k....s');
 write('Sun through the shutters',237,'flute','harp','reed','fcgadgca',
  '5-79b-9- 8-6-4--6 3-6.8-a- db7---.. 3-57a--9 8-6.3--6 9-ab9-68 7-----..',
  '02142413','k.h.s.hs');
 write('Crosswinds',179,'marimba','harp','reed','adfaegda',
  'db7.747. a-7.5.35 9-75.47- 44.247.9 b.b-8.46 a-868-6. 755-3-53 4--.0-..',
  '021.2421','k.hwk.kh');
 write('Eight keepers',155,'reed','harp','strings','afdgafeg',
  'd--b7-47 99.5975. a--79-75 6-3.668a b-7.427- 557995-4 8-b.8-64 6-8.a-..',
  '01242412','kk.ahkhw');
 write('The man with the jars',233,'strings','felt','voices','aeafdega',
  '6--4.0- 1-4.6-. 6--4.07 5---.24 3-57-53 48-6-41 366-86. 0----..',
  '02.1.21','k..k.as');
 write('Sunspire passage',320,'voices','harp','strings','afcgdfgaafcgdfgc',
  'db7--- 5-79-- 8-64-- 3---.. 5-7a-- 9-7-5- 6-a-8- 7---.. 7-b-d- b-97-- 6-89b- a---.6 7-53-- 5-79-- 8-a-6- 9---..',
  '021421','k..s.h');
 // The overture ends on the same A as Bellhaven's first downbeat.
 write('The Last Crossing',325,'flute','felt','strings','afcgdfga',
  'db7--- 579--- .68b9- 8---.. .35a7- 5-47-- .3686- 7---..',
  '02.413','...s..');
 // One MP3 contains sixteen original, pre-rendered instruments in 2.5 s
 // regions. Pitched sounds use a root in Hz. Unpitched hits use rate 1.
 const bank={
  bell:[0,523.251],harp:[1,329.628],felt:[2,261.626],flute:[3,523.251],
  strings:[4,220],voices:[5,293.665],whistle:[6,659.255],reed:[7,293.665],
  pluck:[8,110],drum:[9,0],block:[10,0],sand:[11,0],anvil:[12,0],
  water:[13,0],marimba:[14,392],clash:[15,0]
 };
 // A quick call and response over a moving bass for team battles.
 write('Wing and Crown',174,'reed','harp','strings','afcgadeaafcgafga',
  '47.9b-97 5-87.5-4 2689a-86 4.6764.. 479bcb97 865.4568 9-78.68a b-7-4-.. 7b.dcb97 58.aba85 6a.cb986 9-74.67- b-cb9742 58.7a-85 647.69-8 7---4-..',
  '02.142.3','k.hskwh.',.009);
 const drumSet={k:['drum',.102],w:['block',.048],s:['sand',.067],a:['anvil',.052],h:['sand',.032]};
 const pitch=(n)=>220*2**((Math.floor(n/7)*12+[0,2,3,5,7,8,10][(n%7+7)%7])/12);
 let master,room,scoreBus,bankAudio,nowPlaying='',nextAt=0,tick=0,clock,enabled=false;
 function ramp(bus,vol,tau=.025){
  bus.gain.setTargetAtTime(vol,ctx.currentTime,tau)
 }
 function prepare(){
  if(master&&master.context===ctx)return;
  cut();
  master=ctx.createGain();
  const limit=ctx.createDynamicsCompressor();
  limit.threshold.value=-12;limit.ratio.value=5;limit.knee.value=8;
  master.connect(limit);limit.connect(ctx.destination);
  // Two small reflections behind the lead. Keep the low drums dry.
  room=ctx.createGain();room.gain.value=.16;
  for(const [lag,pan] of [[.118,-.57],[.219,.55]]){
   const delay=ctx.createDelay(.3),low=ctx.createBiquadFilter(),feedback=ctx.createGain();
   low.frequency.value=2900;feedback.gain.value=.26;delay.delayTime.value=lag;
   room.connect(delay);delay.connect(low);low.connect(feedback);feedback.connect(delay);
   if(ctx.createStereoPanner){
    const side=ctx.createStereoPanner();side.pan.value=pan;low.connect(side);side.connect(master)
   }else low.connect(master)
  }
  fetch('score-bank.mp3').then(r=>{if(!r.ok)throw Error('Unavailable');return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes)).then(decoded=>{if(decoded.duration>=39.95)bankAudio=decoded})
   .catch(()=>{}); // The local fallback keeps all pitches playable on an interrupted first download.
 }
 function cut(){
  if(scoreBus){scoreBus.gain.cancelScheduledValues(ctx.currentTime);ramp(scoreBus,0);scoreBus=null}
  nowPlaying=''
 }
 function power(on){
  enabled=on;
  if(on){
   if(clock&&master?.context===ctx)return;
   prepare();ramp(master,1,.009);
   if(!clock)clock=setInterval(pulse,68)
  }else{
   clearInterval(clock);clock=null;
   if(master)ramp(master,0,.008);
   cut()
  }
 }
 function play(part,hz,at,length,volume,bus=master,pan=0,bend=0){
  if(!enabled||!sound||!ctx||!bus||document.hidden)return;
  const [i,root]=bank[part],rate=root?hz/root:1;
  const begin=Math.max(at,ctx.currentTime);
  let voice;
  if(bankAudio){
   voice=ctx.createBufferSource();voice.buffer=bankAudio;
   voice.playbackRate.setValueAtTime(rate,begin);
   if(bend)voice.playbackRate.exponentialRampToValueAtTime(rate*2**(bend/12),begin+length);
   length=Math.min(length,2.38/Math.max(rate,rate*2**(bend/12)))
  }else{
   if(!root&&part!=='drum'&&part!=='clash')return;
   voice=ctx.createOscillator();voice.type=part==='pluck'||part==='harp'?'triangle':'sine';
   voice.frequency.value=root?hz:96;volume*=.52
  }
  const v=ctx.createGain(),a=v.gain;
  a.setValueAtTime(0,begin);
  a.linearRampToValueAtTime(volume,begin+Math.min(.008,length*.22));
  a.setValueAtTime(volume,begin+length*.57);
  a.linearRampToValueAtTime(0,begin+length);
  voice.connect(v);
  if(pan&&ctx.createStereoPanner){
   const side=ctx.createStereoPanner();side.pan.value=pan;v.connect(side);side.connect(bus)
  }else v.connect(bus);
  if(root&&part!=='pluck')v.connect(room);
  if(bankAudio)voice.start(begin,i*2.5+.031);else voice.start(begin);
  voice.stop(begin+length+.005)
 }
 // A quiet arrangement of the local progression follows the actors. Keep
 // the same pulse across replies, even if the player reads very quickly.
 function dialogue(){
  const {isle,mood}=reel.underscore,song=songs[isle],now=ctx.currentTime;
  const key='dialogue/'+isle;
  if(nowPlaying!==key){
   cut();nowPlaying=key;scoreBus=ctx.createGain();scoreBus.connect(master);
   nextAt=now+.08;tick=0
  }
  if(nextAt<now-.12)nextAt=now+.01;
  const tense=mood==='angry'||mood==='guarded',hurt=mood==='hurt';
  const dt=tense?.345:hurt?.58:mood==='laughing'?.37:.46;
  while(nextAt<now+.17){
   const j=tick%8,b=Math.floor(tick/8)%song.roots.length;
   const root=song.roots.charCodeAt(b)-97;
   const note=(part,k,length,volume,pan=0)=>play(part,pitch(root+k),nextAt,length,volume,scoreBus,pan);
   if(!j){
    note('felt',-7,2.7,.05,-.24);
    note(hurt?'voices':'strings',tense?1:2,2.8,.037,.16)
   }
   if(j===3||j===6){
    const high=j===3?4:hurt?2:tense?3:7;
    note(hurt?'felt':song.strings,high,1.75,.029,j===3?-.3:.29)
   }
   if(tense&&(j===2||j===7))note('pluck',-7,.48,.032);
   if(j===4&&(mood==='resolved'||mood==='laughing'))note('harp',9,1.5,.033,.14);
   nextAt+=dt;tick++
  }
 }
 function cue(){
  if(typeof crossingCinema!=='undefined'&&crossingCinema.active())return -1;
  if(reel?.title==='The last crossing'||$('lastVerse'))return 11;
  if(chapterSound)return reel?.underscore?14:-1;
  if(document.querySelector?.('#isleRoot .relayFight,#isleRoot .relayPanel'))return 13;
  if(mode==='battle'&&B){
   if(B.kind==='gym'&&S.i===7)return 10;
   return B.event||B.far&&farMatches[B.far]?.[5].big||['gym','returnHall','choir','deep','echo','spectre','undertow','silas','penn'].includes(B.kind)||legendFight()?9:8
  }
  return mode==='map'&&songs[S?.i]?onFar()?farIsles[S.far.isle].song:S.i:12
 }
 function pulse(){
  if(!enabled||!sound||musicOnlyOff||document.hidden||ctx.state!=='running'){if(nowPlaying)cut();return}
  const id=cue();
  if(id<0||over.querySelector('.pianoKeys,.wildScore,.ariaKeys,.notes,#spanAct,.owlKeys')){
   if(nowPlaying)cut();return
  }
  if(id===14)return dialogue();
  const song=songs[id],region=id<8;
  const zone=region?id:B?fieldId():0;
  const shadow=region&&(S.area==='vault'||S.i===4&&S.chapter?.[4]?.choice===0||
   S.i===0&&S.haven?.storm||S.i===1&&S.coral?.dive?.active||S.i===3&&S.fern?.route?.era);
  const terrain=region&&(S.area==='rail'||S.i===2&&S.cinder?.run);
  const token=[id,zone,!!shadow,!!terrain].join('/');
  const now=ctx.currentTime;
  if(token!==nowPlaying){
   cut();scoreBus=ctx.createGain();scoreBus.connect(master);nowPlaying=token;
   tick=0;nextAt=now+.04
  }
  if(nextAt<now-.12)nextAt=now+.01;
  const dt=song.ms/1000*(shadow?1.19:terrain?.82:1);
  while(nextAt<now+.17){
   beat(id,zone,shadow,terrain,dt,nextAt,tick++);
   nextAt+=dt
  }
 }
 function beat(id,zone,shadow,rail,dt,at,n){
  const {bars,size,roots,steps,drums,swing,lead,strings,stroke}=songs[id];
  const j=n%size,bar=Math.floor(n/size),b=bar%bars.length,row=bars[b];
  const root=roots.charCodeAt(b)-97,degree=steps[j];
  const path=id<8?S.chapter?.[id]?.choice:null;
  const released=id===11||id===12||id<8&&(S.crests>id||S.flags?.['rescue'+id]||S.flags?.['deep'+id]);
  const busy=(id>=8&&id<=10)||id===13;
  const time=at+(j%2?swing:0);
  const put=(part,f,count,v,pan=0,delay=0)=>play(part,f,time+delay,count*dt,v,scoreBus,pan);
  // Pizzicato foundation, a delayed answer from the other shore, then
  // the sustained line that only joins when voices come back to the island.
  if(!j){
   put(shadow?'felt':'pluck',pitch(root-7),4,.119);
   if(released||busy)put(stroke,pitch(root+2),size+.67,.043,-.32,.031);
   if(id===11||id<8&&S.flags?.coda)put('voices',pitch(root+4),size+.5,.046,.31,.11);
   if(!busy&&(id===1||id===0||id===12)&&bar%4===0)put('water',0,7,.036,-.1)
  }
  if(j===Math.floor(size/2)&&!shadow)put('pluck',pitch(root-3),busy?1.2:2.4,busy?.089:.054);
  if(degree!=='.'&&(!shadow||j%2===0)){
   put(shadow?'bell':strings,pitch(root+[0,2,4,6,7][+degree]),busy?1.48:2.5,j===0?.061:.047,-.33,.008)
  }
  if(path!=null&&(j===1||j===size-2)){
   const part=path===0?'bell':'marimba';
   put(part,pitch(root+(j===1?4:7)),2.39,.041,.45,.026)
  }
  if(row[j]!=='-'&&row[j]!=='.'){
   let span=1;
   while(row[j+span]==='-')span++;
   const note=parseInt(row[j],14);
   const voice=shadow?'voices':id<8&&Math.floor(bar/bars.length)%2?(lead==='flute'?'bell':'flute'):lead;
   const hz=pitch(note);
   put(voice,hz,span+.38,voice==='voices'?.127:.09,.07);
   if(id===11||released&&b>=bars.length/2&&j===0)put('bell',hz,span+1.66,.032,.24,.045)
  }
  // Individual entrance music for each Keeper returns beneath the chorus.
  if(id===9&&bar%4>=2&&keeperParts[zone]&&j%2===0){
   const figure=keeperParts[zone][2+bar%2][j];
   put('marimba',pitch(root-1)*2**(figure/12),1.44,.059,.4)
  }
  const hit=drumSet[drums[j]];
  if(hit&&!shadow)put(hit[0],0,1.91,hit[1]*(busy?1:.54),.15);
  if(rail&&j%2===0)put('block',0,1,.047,-.15)
 }
 function fx(part,f,d,v,delay=0,bend=0){
  if(enabled&&sound&&ctx)play(part,f,ctx.currentTime+delay,d,v,master,0,bend)
 }
 // Short, unpitched breaths and animal calls share the effects bus, but
 // never depend on music playback, a downloaded sample or game RNG.
 const calls=new Map();
 function wildlife(id,root,element,stage){
  if(!enabled||!sound||!ctx?.createBuffer||!master||document.hidden)return;
  let buffer=calls.get(id);
  if(!buffer){
   const bird=[10,45,47,54,58,70,79,94,109,117,132,146,202,214,228,237,281].includes(root);
   const growl=[4,22,38,40,48,52,73,91,124,154,174,198,218,240,276,278,280].includes(root);
   const aquatic=element===3||root===28||root===97;
   const rate=22050,seconds=.177+.024*stage+.013*(root%8);
   buffer=ctx.createBuffer(1,Math.round(rate*seconds),rate);
   const samples=buffer.getChannelData(0),tau=Math.PI*2,{sin}=Math;
   // Air rush, throat vibration and jaw movement use separate time scales.
   // A family keeps its contour as the growing animal's voice deepens.
   const freq=(bird?1050:growl?218:aquatic?471:320+element*34)*
     (.78+((root*29)%53)/105)*(1-.148*stage);
   const texture=growl?.55:bird?.085:aquatic?.19:.25;
   const flutter=bird?19+root%22:growl?34+root%17:11+root%9;
   let seed=id*32191,phase=0,air=0;
   for(let j=0;j<samples.length;j++){
    const u=j/(samples.length-1),t=j/rate;
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const grain=seed/2147483648-1;
    air+=.32*(grain-air);
    const trill=sin(tau*flutter*t+u*u*4);
    const contour=bird?1.22+.41*sin(4.5*u)-.48*u:
     aquatic?.82+.49*sin(4.8*u)+.11*trill:
     growl?1.34-.77*u+.084*trill:.95+.43*sin((4+root%3)*u)-.24*u;
    phase+=tau*freq/rate*(contour+texture*(.19*trill+.32*air));
    const jaw=1-(bird?.12:growl?.23:.17)*(1-trill);
    const body=sin(phase+.28*trill)+.34*sin(2*phase+.7*sin(phase))+
     (growl?.31:.13)*sin(3*phase+air);
    const env=Math.min(1,t/.013,(1-u)*5)*(.94-.65*u);
    samples[j]=env*(jaw*body*.137+air*texture*.42+grain*.02)
   }
   if(calls.size>=24)calls.delete(calls.keys().next().value);
   calls.set(id,buffer)
  }
  const voice=ctx.createBufferSource();
  voice.buffer=buffer;voice.connect(master);voice.start(ctx.currentTime)
 }
 function duck(seconds){
  if(!enabled||!scoreBus)return;
  const g=scoreBus.gain,t=ctx.currentTime;
  g.cancelScheduledValues(t);g.setTargetAtTime(.22,t,.024);g.setTargetAtTime(1,t+seconds,.19)
 }
 return {fx,power,duck,cut,cue,wildlife}
})();

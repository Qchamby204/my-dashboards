'use strict';
// The little lighthouse follows real shore encounters and chests. Accept old
// finds, but only add an island when its owner finishes the optional scene
// there. Neither looking at the Journal nor starting a walk writes a save.
const pocketLight=(()=>{
 const available=()=>mode==='map'&&onMainland()&&!B&&!busy&&(has('meet',0)||S.crests>0);
 const isWild=p=>p.mon&&/^roamer(?:\d+|F\d+|Pier[01]|Line\d+)$/.test(p.id);
 const cargo=p=>p.id==='chest'||p.id==='relic';
 const lenses=['Wildlings','Lost cargo'];
 function log(){
  const d=S.pocketLight;
  if(!d||![0,1].includes(d.lens))return null;
  const shores=Array.isArray(d.shores)?[...new Set(d.shores.filter(i=>Number.isInteger(i)&&i>=0&&i<=7))].slice(0,3):[];
  return {lens:d.lens,shores,told:d.told===true}
 }
 function signed(d){
  if(d.shores.includes(S.i)||d.shores.length===3)return false;
  if(d.lens===1)return has('chest')||has('relic');
  // The world writes a cooldown on direct contact, independently of
  // winning or catching. Never require another copy of a wildling.
  return landmarks.some(p=>isWild(p)&&has(p.id))
 }
 function link(){
  if(!available())return '';
  const d=log(),ready=d&&signed(d),count=d?.shores.length||0;
  const title=!d?'A favour for Nell':ready?['Show Nell your find','Mira sees the light','Try the light together'][count]:'Pocket lighthouse';
  const line=!d?'Test a tiny lighthouse on three shores.':count===3?'Find wildlings and lost cargo.':
   locationData().n+' · '+(ready?'Test ready':lenses[d.lens])+' · '+count+'/3';
  return '<button class="caseLine" onclick="pocketLight.open()"><img alt="" src="'+(!d?portrait(16):'architecture/4-light.webp')+'"><span>'+title+'<small>'+line+'</small></span>'+ico('arrow')+'</button>'
 }
 function open(){
  if(!available()||reel)return;
  const d=log();
  if(d)return guide(d.lens);
  const owner=S;
  let lens=0;
  reelStart('Nell   /   The pocket lighthouse',bgLocal(),[
   [16,'Hold your hand out. Flat, please. Last time I tried this I had to fish the whole lighthouse out of a teacup.',{pair:[16,0]}],
   ['A bent pin','The little brass tower fits in your palm. Nell slides two pieces of glass across the table. One has a paw scratched into it. The other has a key.',{focus:['architecture/4-light.webp']}],
   [16,'It’s a present for Mira. She keeps going down to the pier on her own. Try one lens on three islands before I give it to her?',{choices:[
    ['Find wildlings',()=>{lens=0}],['Find lost cargo',()=>{lens=1}]
   ]}],
   [16,()=>lens?'Follow the needle to a treasure chest. Open it, then open Island notes in your journal. You can keep whatever’s inside.':'The paw will find a wildling out on the trail. Meet it, then open Island notes in your journal. It’s fine if it runs off.']
  ],()=>{
   if(owner!==S||!available()||log()||saveChangedElsewhere)return;
   S.pocketLight={lens,shores:[],told:false};save();guide(lens)
  },{ok:'Try the light',exit:closeUI})
 }
 // Only consider native, active encounters. Take a reachable route even
 // when the nearest straight-line target lies beyond a closed crossing.
 function target(lens){
  const distance=p=>Math.abs(p.x-S.x)+Math.abs(p.y-S.y);
  const list=landmarks.filter(p=>(lens?cargo(p):isWild(p))&&active(p));
  list.sort((a,b)=>(lens?0:Number(bookOwn(a.mon))-Number(bookOwn(b.mon)))||distance(a)-distance(b));
  for(const p of list){
   const steps=bestTrail(p);
   if(steps)return {p,steps}
  }
 }
 function locked(){return S.i===0&&!S.crests&&!S.flags.firstWild&&!S.flags.taught}
 function dial(angle){
  // The needle faces the target. The number of steps uses the actual
  // walkable route, which can bend around cliffs and closed crossings.
  return '<svg aria-hidden="true" viewBox="-28 -28 56 56" style="width:49px;height:49px">'+
   '<circle r="26" stroke="#ffdd96" stroke-width="2" fill="#0a223e"/><circle r="22" stroke="#c3efea" stroke-width="3" stroke-dasharray="1.5 4.26" fill="none"/>'+
   '<path d="M-3 -22L0 -26L3 -22Z" fill="#fff1b5"/><g transform="rotate('+angle+')">'+
   '<path fill="#f8b84c" d="M20 0L0 5V-5Z"/><path fill="#fff4bf" d="M20 0H0V-5Z"/>'+
   '<path fill="#6b9eb2" d="M-15 0L0 4V-4Z"/><circle r="3" stroke="#fff2be" stroke-width="1.4" fill="#15566b"/></g></svg>'
 }
 function needle(lens){
  if(locked())return '<p>Meet Chirrup at the Bell arch before testing the light.</p>';
  const aim=target(lens);
  if(!aim){
   const line=!lens?'No wildlings in reach. Walk a little and try again.':has('chest')&&has('relic')?'Both chests here are open.':'The other chest is across the river. Come back when the crossing opens.';
   return '<p>'+line+'</p>'
  }
  const {p,steps}=aim;
  const cargoLabel=p.id==='chest'?'Shore chest':'Highland chest';
  const place=lens?cargoLabel:bookSeen(p.mon)?names[p.mon]:'Unidentified wildling';
  const pathWord=steps.length===0?'Within reach':steps.length+(steps.length===1?' step':' steps');
  const angle=Math.atan2(p.y-S.y,p.x-S.x)*180/Math.PI;
  const dir=['East','Southeast','South','Southwest','West','Northwest','North','Northeast'][Math.round(angle/45+8)%8];
  const bearing=steps.length?dir+' · '+pathWord:pathWord;
  const image=lens?'architecture/chest.webp':bookSeen(p.mon)?wildlingThumb(p.mon):'architecture/4-light.webp';
  const subject=lens?'Open chest':'Meet wildling';
  const act=steps.length?bellCoast()&&S.haven?.explore&&Math.hypot(p.x-S.x,p.y-S.y)>=4?'Set bearing':'Follow the light':subject;
  return '<div class="shoreFriend"><img alt="" src="'+image+'"><span><b>'+place+'</b><small>'+bearing+'</small></span>'+(steps.length?dial(angle):ico('check'))+'</div>'+
   btn(ico('pin')+' '+act,"pocketLight.follow("+lens+",'"+p.id+"')",'primary')
 }
 function follow(lens,id){
  if(!available()||locked()||reel)return;
  const d=log(),p=thingsMap.get(id);
  if(!d||![0,1].includes(lens)||lens!==d.lens&&d.shores.length<3)return;
  if(!p||!(lens?cargo(p):isWild(p))||!active(p)||!bestTrail(p))return guide(lens);
  go(id)
 }
 function guide(lens){
  if(!available()||reel)return;
  const d=log();if(!d)return;
  const n=d.shores.length,full=n===3,here=d.shores.includes(S.i),ready=signed(d);
  if(!full||![0,1].includes(lens))lens=d.lens;
  const trail=d.shores.map(i=>areas[i].n).join(' · ')||'Test the same lens on three islands.';
  const note=full?'Both lenses work now. The paw favours wildlings you haven’t caught.':
   ready?'You’ve already made a find here. Show it to '+['Nell','Mira','Nell and Mira'][n]+'.':
   here?'Test complete. Try the light on another island.':(lens?'Open a chest':'Meet a roaming wildling')+' here, then reopen Island notes in your journal.';
  const toggle=full?'<div class="grid">'+lenses.map((label,k)=>btn((k===lens?ico('check')+' ':'')+label,'pocketLight.guide('+k+')',k===lens?'small sea':'small')).join('')+'</div>':'';
  const action=ready?btn(['Show Nell','Talk to Mira','Give Mira the light'][n],'pocketLight.report()','primary'):'';
  modal('Pocket lighthouse','<div class="stack shorePage"><div class="journalArt" style="background-image:linear-gradient(0deg,#051628ed,transparent),url('+bgLocal()+')"><div class="label gold">'+locationData().n+' · '+n+'/3</div><h2>'+lenses[lens]+'</h2></div><p>'+note+'</p>'+action+toggle+
   (ready?'':needle(lens))+'<small>'+trail+'</small>'+btn('Back to journal','journal()','small')+'</div>',closeUI)
 }
 function reply(i){
  const k=S.chapter?.[i]?.choice;
  if(!has('trace',i)||![0,1].includes(k))return 'The little beam sweeps out over the sea, pauses, then turns back towards you.';
  return [
   ['A scrap of Mira’s rubbing is wedged in the hinge.','There’s a tiny ship on the base. Nell copied the stamp you showed her.'],
   ['A thread from Kit’s cuff is caught on the pin.','One of the glass floats on the beach flashes back.'],
   ['Lio has scratched two suns into the case.','Bram has wrapped the case in a spare page from his ledger.'],
   ['Kit’s copper badge tugs the needle sideways.','A curl of bark from Yara’s map still clings to the lens.'],
   ['In the blackout, a dozen tiny lights blink back from under the road.','When the mountain lift goes by, the little brass tower hums.'],
   ['Mira finds the place where the two of you sat and brushes the snow off your seat.','Mira has tied a loop of red thread through the hinge.'],
   ['Mira cups her lantern and the little beam takes its place.','A crescent appears at your feet, just as it did when you carried the lantern.'],
   ['From an orange boat, someone flashes a lamp twice.','A spring from Kit’s workshop clicks into place.']
  ][i][k]
 }
 function report(){
  if(!available()||reel||saveChangedElsewhere)return;
  const d=log();if(!d||!signed(d))return;
  const owner=S,i=S.i,n=d.shores.length,wild=!d.lens,isle=areas[i].n;
  const prior=n?areas[d.shores[0]].n:'';
  const pair=[16,4];
  const scenes=[
   [[16,wild?'Look at that. A pawprint on the glass. You were supposed to follow the wildling. Has it been following you?':'One little brass shaving. You opened the chest and the needle pointed straight at the keyhole, didn’t it?',{partner:lead().id}],
    [16,'Here’s the tricky bit. The light turns round as soon as you find something. I can’t work out why.',{focus:['architecture/4-light.webp']}],
    [0,'Maybe it wants to show you the way back.',{pair:[16,0]}]],
   [[4,'I’ve been following that flash since '+prior+'. I thought you were signalling for help. Are you all right?',{expression:'guarded'}],
    [4,'Hang on. Is that one of Nell’s? I’d know that crooked pin anywhere.',{expression:'open',choices:[
     ['It’s a gift for you',()=>{d.told=true}],['Keep Nell’s secret',()=>{d.told=false}]
    ]}],
    [4,()=>d.told?'For me? Oh. Give me a minute. I need to make her something.':'Right. Confidential lighthouse business. I’ll turn round. Tell me if I’m facing the wrong way.',{expression:'laughing'}]],
   [[16,wild?'The paw lens works beautifully. But when I walk away from the pier the needle points back at you, Mira. Every time.':'You’re supposed to be carrying a chest, Mira. Why does the needle point at you even when your hands are empty?',{pair}],
    [4,d.told?'I’ve been practising since '+(n===2?areas[d.shores[1]].n:'')+'. Here. I made you a little pier. The lighthouse can stand on it.':'All this time I thought you were making something to help me find Mum.',{pair,expression:'open'}],
    [16,d.told?'You left two places on the bench.':'I don’t know how to do that. I know how to make sure you don’t have to sit there alone.',{pair}],
    [4,d.told?'One for you. One for me. If you sit any closer I’ll lose a button in the sea.':'You could have just come and sat down, you know. Come on. There’s room.',{pair,expression:'laughing'}],
    ['Two lights','Nell gives you her working model. Mira keeps the little tower with the bent pin. Both lenses now fit yours.',{focus:['architecture/4-light.webp'],notes:sealSong[i].slice(0,3)}]]
  ];
  const rows=[[isle,reply(i),{focus:['architecture/4-light.webp']}],...scenes[n]];
  reelStart(isle+'   /   '+['A bent pin','Confidential business','Room for two'][n],bgLocal(),rows,()=>{
   if(owner!==S||!available()||S.i!==i||saveChangedElsewhere)return;
   const now=log();if(!now||now.lens!==d.lens||now.shores.length!==n||!signed(now))return;
   d.shores.push(i);S.pocketLight=d;save();guide(d.lens)
  },{ok:n===2?'Try both lenses':'Record the find',exit:open})
 }
 return {link,open,guide,follow,report}
})();

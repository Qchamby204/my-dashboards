'use strict';
// Family lessons stay available through every evolution. Keys are saved, never positions.
const lessons = {
  sprout: ['Nurse seed',1,36,12,'garden','Leave a seed. Switch next turn to heal your next lead by 25%.'],
  kindle: ['Forge spark',2,43,12,'stoke','Your next damaging move of a different affinity hits 45% harder.'],
  current:['Rip current',3,52,10,'pursuit','60% more damage against a slowed rival.'],
  wing:   ['Wind shear',4,43,12,'sail','Pass 30% speed to the next lead if you switch next turn.'],
  jolt:   ['Arc jump',5,48,10,'conduct','60% more damage against a rival with lowered defence.'],
  ridge:  ['Stone brace',6,40,10,'brace','Take 40% less damage from the next hit.'],
  drift:  ['Ice trail',7,46,10,'trail','Slow your rival. A second hit against a slowed rival lowers defence.'],
  slip:   ['Eclipse',8,51,10,'invert','Strip attack and defence boosts. Hits 45% harder against a boosted rival.'],
  peal:   ['Flash break',9,47,10,'peal','Gain 1 extra charge if you started with 0 or 1.'],
  scorch: ['Afterglow',2,52,10,'cinder','60% more damage against a burned rival.'],
  mirror: ['Prism cut',9,46,10,'mirror','Deal 50% more damage if you have raised defence.'],
  vault:  ['Sky vault',4,46,10,'vault','50% more damage before your first move in the field.'],
  dew:    ['Dew veil',3,38,10,'bubble','Switch next turn. The next lead takes half damage from its first hit.'],
  tide:   ['Moon pearl',3,42,10,'pearl','Switch to a different affinity next turn for a 50% stronger first hit.'],
  root:   ['Briar hook',1,45,12,'hook','Lower defence. Also clear the rival’s attack boosts.'],
  ember:  ['Coal sprint',2,48,10,'sprint','Becomes a quick move below half HP.']
};
for(const [id,[title,t,p,n,fx,info]] of Object.entries(lessons)){
 skill('lesson_'+id,title,t,p,n,fx);
 fxInfo[fx]=info
}
moves.s64.fx='bubble';
moves.s158.fx='pearl';
fxInfo.mercy='Won’t knock out';
// The first and second lessons are deliberate pairings, e.g. drift into current.
const schools = {
 1:'sprout root ridge', // Sprigkin
 4:'kindle scorch wing', // Kindrake
 7:'current drift wing', // Pipplash
 10:'wing vault peal', // Chirrup
 12:'jolt root vault', // Zipkin
 14:'root jolt drift', // Morellet
 16:'slip peal drift', // Duskit
 18:'ridge mirror jolt', // Craggle
 20:'current drift dew', // Bubbler
 22:'kindle scorch ridge', // Cindlet
 24:'vault dew drift', // Fluffog
 26:'peal mirror dew', // Lumalip
 28:'drift current peal', // Chillip
 30:'root jolt vault', // Bambug
 32:'slip peal mirror', // Hushlit
 34:'jolt root ridge', // Coilbug
 36:'ridge mirror vault', // Pebblin
 38:'ember kindle vault', // Sizzletoe
 40:'drift current vault', // Flurry
 42:'peal mirror slip', // Rosalune
 43:'tide slip drift', // Inkwave
 44:'ridge mirror scorch', // Tortower
 45:'vault dew peal', // Aerieon
 46:'kindle jolt slip', // Arcadder
 47:'slip peal wing', // Neverwing
 48:'mirror peal ember', // Helioryx
 49:'slip vault drift', // Umbrelune
 50:'peal drift dew', // Orison
 51:'tide slip mirror', // Mariven
 52:'ember kindle ridge', // Basalhorn
 53:'drift current dew', // Rimeveil
 54:'vault dew current', // Aeralith
 55:'sprout root dew', // Petip
 58:'wing vault current', // Pufflet
 61:'jolt root peal', // Wickbit
 64:'ridge sprout current', // Puddelle
 67:'ridge mirror drift', // Chipod
 70:'peal mirror wing', // Opaloo
 73:'kindle scorch root', // Cinderpin
 76:'ridge mirror slip', // Slatekin
 79:'slip peal vault', // Cawling
 82:'root jolt dew', // Padpip
 85:'wing vault slip', // Whiffit
 88:'current drift mirror', // Teapip
 91:'kindle jolt ridge', // Buzzalo
 94:'drift current wing', // Floket
 97:'drift current tide', // Blubbit
 100:'slip peal jolt', // Nyxlet
 103:'ember kindle tide', // Koalfin
 106:'peal mirror sprout', // Glimfawn
 109:'peal mirror drift', // Tollit
 112:'ridge mirror root', // Amberhorn
 113:'sprout root mirror', // Pomwool
 114:'tide slip wing', // Veilray
 115:'dew sprout ridge', // Tidelit
 117:'wing vault drift', // Flitfin
 119:'ridge mirror peal', // Cupkin
 121:'kindle jolt dew', // Jellume
 123:'mirror peal current', // Astrava
 124:'kindle scorch vault', // Coalpup
 126:'peal mirror jolt', // Shardlet
 128:'ridge mirror kindle', // Wheely
 130:'root jolt mirror', // Pomice
 132:'vault dew wing', // Cantara
 133:'sprout root jolt', // Niblit
 135:'jolt root sprout', // Bumblet
 137:'current drift sprout', // Ottle
 139:'slip peal sprout', // Spuddle
 141:'mirror peal root', // Floravelle
 142:'sprout root wing', // Piplet
 146:'wing vault ridge', // Foldit
 150:'jolt root wing', // Flicket
 154:'peal mirror ridge', // Tinkalf
 158:'drift slip peal', // Nuvi
 162:'ridge mirror current', // Crumbit
 166:'drift current sprout', // Sleeti
 170:'slip peal current', // Inkle
 174:'kindle scorch slip', // Ashkit
 178:'ridge mirror ember', // Gritlet
 182:'kindle jolt mirror', // Coglet
 186:'root jolt slip', // Shootik
 190:'dew sprout current', // Plippet
 194:'peal mirror vault', // Mimibud
 198:'jolt root ember', // Zappit
 202:'wing vault jolt', // Wispip
 206:'drift current mirror', // Frostell
 210:'slip peal dew', // Moondi
 214:'slip vault kindle', // Cawisp
 218:'mirror vault ember', // Soltrot
 222:'sprout root slip', // Pipslug
 225:'ember kindle sprout', // Pufflour
 228:'wing vault sprout', // Minwhirr
 231:'current drift jolt', // Shrimbit
 234:'peal mirror tide', // Clammie
 237:'ridge mirror dew', // Pebblet
 240:'ember kindle root', // Coalbit
 243:'kindle scorch peal', // Wickit
 246:'slip peal ridge', // Dozbit
 249:'kindle jolt vault', // Zipnut
 252:'root jolt wing', // Skipstem
 255:'drift current jolt', // Flurrunt
 258:'current drift vault', // Gupling
 261:'drift current ridge', // Yackle
 264:'slip vault jolt', // Wispjaw
 267:'vault dew mirror', // Foldkit
 270:'ridge mirror sprout', // Rublet
 273:'peal mirror kindle', // Starpurr
 276:'mirror peal scorch', // Heliovar
 277:'tide slip current', // Thalassyr
 278:'ember kindle slip', // Pyrovane
 279:'dew sprout peal', // Verdelune
 280:'kindle jolt wing', // Voltaurex
 281:'drift current slip', // Nivarael
 282:'slip peal tide', // Nyxara
};
const familyLessons=new Map(Object.entries(schools).map(([root,keys])=>
 [Number(root),keys.split(' ').map((k,i)=>['lesson_'+k,[8,16,30][i]])]));
function lessonSet(root){return familyLessons.get(root)||[]}
function lessonSummary(m,i){
 const list=lessonSet(ancestry(m.id)[0]);
 if(!list.length)return '';
 return '<button class="lessonSummary" onclick="familyDesk('+i+')"><b>Family moves</b> '+list.map(([k,l])=>moves[k].name+(m.lv<l?' · Lv. '+l:'')).join(' / ')+'</button>'
}
function familyDesk(i,k=null){
 if(B||!S.team[i])return;
 const m=S.team[i],root=ancestry(m.id)[0],list=lessonSet(root);
 if(k){
  if(!list.some(([v,l])=>v===k&&m.lv>=l)||m.skills.includes(k))return;
  return modal(moves[k].name,'<div class="stack">'+moveRow(m,k,'',true)+'<p>Choose which move to replace. You can relearn it from Party at any time.</p>'+
   m.skills.map((v,j)=>moveRow(m,v,"equip("+i+","+j+",'"+k+"')")).join('')+btn('Keep current moves','familyDesk('+i+')','small')+'</div>',()=>familyDesk(i))
 }
 const cards=list.map(([key,l])=>{
  const tag=m.skills.includes(key)?'Equipped':m.lv<l?'Learn at level '+l:'Choose this move';
  return '<div class="familyRow"><small>'+tag+'</small>'+moveRow(m,key,"familyDesk("+i+",'"+key+"')",m.skills.includes(key)||m.lv<l)+'</div>'
 });
 modal(names[root]+' family','<div class="stack">'+lineageStrip(m.id,false)+'<p>These moves stay with the family as it evolves. Tap an unlocked move to equip it.</p>'+cards.join('')+btn('Back to '+name(m),'detail('+i+')','small')+'</div>',()=>detail(i))
}
// Gifts trigger once per healthy outgoing party member. No persistent stats are changed.
Object.assign(lineGifts,{
 1:['wraps a little leaf around the weakest branch.','Sap shield','The next lead takes 30% less damage on its first hit.',()=>shieldLead(.3)],
 4:['warms your pockets with a quiet sneeze.','Hot start','The next lead gets 20% more damage on its first hit.',()=>boostLead(.2)],
 7:['hears the splash of a boat before you see it.','Foam wake','Passes 20% speed and clears the rival’s speed boost.',()=>{B.us.tailwind=true;B.them.tailwind=false;delete B.them.sail}],
 64:['makes a tiny pink bubble around your thumb.','Pink sand','Restores 15% HP to the next lead.',()=>perkHeal(ally(),maxhp(ally())*.15,'Pink sand')],
 146:['holds one wing up to check the wind.','Paper screen','Passes one defence stage and clears enemy attack boosts.',()=>{B.us.def=1;B.them.atk=Math.min(0,B.them.atk)}],
 158:['draws a silver ring around your boots.','Silver trail','Gain 1 charge if the next lead has a different affinity.',out=>{if(affinity[out.id]!==affinity[ally().id])B.h=Math.min(4,B.h+1)}]
});
function shieldLead(f){B.us.screen=Math.max(f,B.us.screen||0)}
function boostLead(f){B.us.charge=Math.max(f,B.us.charge||0)}
const passNames={garden:'Seed',sail:'Wind shear',bubble:'Bubble',pearl:'Pearl'};
function livePass(){
 const p=B.us.pass;
 return p&&p.until>=B.turn&&ally().hp&&party().some(m=>m!==ally()&&m.hp)?p.key:null
}
function passTurn(m,key){
 const matches=affinity[m.id]!==affinity[ally().id];
 if(key==='garden')perkHeal(ally(),maxhp(ally())*.25,'Seed');
 if(key==='sail')B.us.sail=true;
 if(key==='bubble')shieldLead(.5);
 if(key==='pearl'&&matches)boostLead(.5);
 return key&&!(key==='pearl'&&!matches)?passNames[key]:''
}
function setTechnique(own,m,s,t,before){
 const fx=m.fx;
 if(fx in passNames){
  if(own&&party().some(m=>m!==ally()&&m.hp)){s.pass={key:fx,until:B.turn+1};return ' '+passNames[fx]+' ready!'}
  // A solo wildling can use the effect on itself, as can a wild rival.
  if(fx==='bubble')s.screen=own?.25:.5;
  if(fx==='pearl')s.charge=.25;
  if(fx==='garden')perkHeal(own?ally():opponent(),maxhp(own?ally():opponent())*.12,'Seed');
  if(fx==='sail')s.sail=true;
  return ' '+passNames[fx]+'!'
 }
 if(fx==='brace'){s.screen=Math.max(.4,s.screen||0);return ' Braced!'}
 if(fx==='stoke'){s.stoke=m.t;return ' Spark ready!'}
 if(fx==='trail'){
  if(t.slow){t.def=Math.max(-2,t.def-1);return ' Defence fell!'}
  if(own||S.charm!==5){t.slow=true;return ' Speed fell!'}
 }
 if(fx==='invert'){t.atk=Math.min(0,t.atk);t.def=Math.min(0,t.def);return ' Boosts cleared.'}
 if(fx==='hook'){t.atk=Math.min(0,t.atk);t.def=Math.max(-2,t.def-1);return ' Defence fell!'}
 if(fx==='peal'&&own&&before<=1){B.h=Math.min(4,B.h+1);return ' +1 charge!'}
 return ''
}
function techniqueDamage(own,dmg,m,preview){
 const s=own?B.us:B.them,t=own?B.them:B.us;
 if(m.fx==='pursuit'&&t.slow||m.fx==='conduct'&&t.def<0||m.fx==='cinder'&&t.burn)dmg*=1.6;
 if(m.fx==='mirror'&&s.def>0||m.fx==='vault'&&!s.prior)dmg*=1.5;
 if(m.fx==='invert'&&(t.atk>0||t.def>0))dmg*=1.45;
 if(t.screen){dmg*=1-t.screen;if(!preview)delete t.screen}
 if(s.charge){dmg*=1+s.charge;if(!preview)delete s.charge}
 if(s.stoke&&m.t!==s.stoke){dmg*=1.45;if(!preview)delete s.stoke}
 return dmg
}
function switchReadout(m){
 if(!B||m===ally()||!m.hp||!ally().hp)return '';
 const pass=livePass(),parts=[];
 if(pass)parts.push(pass==='pearl'&&affinity[m.id]===affinity[ally().id]?'Pearl fades':{pearl:'First hit +50%',bubble:'Half first hit taken',garden:'Heal 25%',sail:'Speed +30%'}[pass]);
 if(windBeat()==='gust')parts.push('Turn the gust');
 return parts.length?'<small class="relayRead">'+parts.join(' · ')+'</small>':''
}
function switchPlan(){
 const gift=lineGift(ally()),pass=livePass();
 return '<div class="switchPlan">'+
 (windBeat()==='gust'?'<b>Turn the gust</b> Switch now to dodge and gain 20% speed. ':'')+
 (pass?'<b>'+passNames[pass]+'</b> '+fxInfo[pass].replace('Switch next turn','Switch now').replace('next turn','now')+' ':'')+
 (gift&&once('gift',true)?'<b>'+gift[1]+'</b> '+gift[2]:'')+'</div>'
}
// Foldit enters, shows the direction for one turn, then dives every third beat.
function windBeat(){
 if(!B||B.kind!=='gym'||S.i!==0||B.them.arrival==null||opponent().id<146||opponent().id>149)return '';
 const phase=(B.turn-B.them.arrival)%3;
 return phase===0?'fold':phase===1?'gust':''
}
function windTell(){
 const beat=windBeat();
 if(!beat)return '';
 if(B.them.stun)return 'Wings still · Dazed';
 if(B.them.reversed)return 'Wind turned · Safe';
 return beat==='fold'?'Wings fold · Gust next turn':'Gust! Guard or switch'
}
function windPlan(){
 if(!windBeat())return '';
 return '<p class="windPlan"><b>'+windTell()+'</b><br>A folded wing warns of a dive next turn. Guard the gust to gain 2 charge or change partners as it lands to dodge and gain speed. A fast knockout stops it too.</p>'
}
function catchWind(){
 if(windBeat()!=='gust'||B.them.stun||B.them.reversed)return false;
 B.them.reversed=B.turn;B.us.tailwind=true;
 popup('Tailwind!',true,'#ffec95');battleSfx.launch(4,false);
 return true
}
function beatChoice(keys,hits){
 const beat=windBeat();
 if(beat==='gust')return hits.includes('s'+opponent().id)?'s'+opponent().id:hits[0];
 if(beat==='fold'&&hits.includes('tap'))return 'tap';
 if(B.kind==='road'&&S.i===0&&B.routeId===0&&B.turn===1&&hits.includes('tap'))return 'tap';
 const rival=opponent(),k=keys.find(x=>x.startsWith('lesson_'));
 if(!k||heavyTurn())return '';
 const fx=moves[k].fx;
 if((fx==='hook'&&B.us.def>=0)||(fx==='pursuit'&&B.us.slow)||(fx==='cinder'&&B.us.burn)||
 (fx==='mirror'&&B.them.def>0)||(fx==='vault'&&!B.them.prior)||(fx==='invert'&&(B.us.atk>0||B.us.def>0))||
 (fx==='brace'&&!B.them.prior)||(fx==='trail'&&!B.us.slow)||
 (fx==='conduct'&&B.us.def<0)||(fx==='sprint'&&rival.hp<maxhp(rival)/2))return k;
 return ''
}
function turnRibbon(){
 const status=windTell();
 const f=$('field');
 const state=status&&!B.them.stun?(B.them.reversed?'reverse':windBeat()):'';
 if(f.dataset.wind!==state){
  f.dataset.wind=state;
  const a=$('pennant');
  if(a)a.innerHTML=state?'<svg viewBox="0 0 420 116" preserveAspectRatio="none" aria-hidden="true"><path class="silk" d="M-30 86 Q50 128 156 61 T288 62 Q364 119 445 0"/><path class="stitch" d="M-30 86 Q50 128 156 61 T288 62 Q364 119 445 0"/>'+[0,1,2].map(i=>'<path class="windLine w'+i+'" d="M-10 '+(14+i*23)+' Q138 '+(80+i*16)+' 440 '+(10+i*23)+'"/>').join('')+'</svg>':''
 }
}
// Deliberately independent of the simulation clock. Effects can be skipped or interrupted.
function relayLight(own,colour){
 if(motionLow)return;
 const host=$(own?'friend':'enemy');
 if(!host?.querySelector('.actor')?.classList)return;
 const burst=document.createElement('div');burst.className='crestWake';
 burst.style.setProperty('--glint',colour);
 burst.innerHTML='<svg viewBox="0 0 108 108" aria-hidden="true"><circle cx="54" cy="54" r="45"/><circle class="innerRing" cx="54" cy="54" r="40"/>'+
 [0,90,180,270].map(n=>'<path transform="rotate('+n+' 54 54)" d="M54 1 L56 7 L62 9 L56 11 L54 17 L52 11 L46 9 L52 7Z"/>').join('')+'</svg>'+
 [12,20,29,66,83,91].map((x,j)=>'<i style="--left:'+x+'%;--high:'+(34+j*37%56)+'%"></i>').join('');
 host.append(burst);setTimeout(()=>burst.remove(),760)
}

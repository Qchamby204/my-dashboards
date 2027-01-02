// The Arena: nine ranks from nobody to Grand Champion, one short fight at a time. The crowd learns your name on
// the way up. Between your own fights you can bet on other people's. main.js lends the running game as `g`.
//   p.arena = {rank: ranks earned 0..9, bout: 0..2, won, lost, kept: defences, title, fan: 1 follows 0 sent home,
//              card: {a, b, odds}, bets: {won, lost}}
import {gate,opensAt} from './opens.js'
import * as T from './three.js'
import {blade,bow,spell,knife} from './raid.js'
import {beasts,kinds,seconds,secondKinds} from './lore.js'
const {sin,cos,PI,min,max,floor}=Math
export const arenaLevel=gate.arena
// [rank, the level its fights open at]
export const ranks=[['Sandfoot',gate.arena],['Brawler',14],['Bloodied',19],['Crowd-Pleaser',24],['Gladiator',30],['Hero of the Sands',36],['Warlord',43],['Champion’s Shadow',50],['Grand Champion',60]]
export const titles=['Grand Champion','The Unbeaten','Darling of the Sands','The Quiet One','Breaker of Champions']
const plain=rarity=>({rarity}),suit=s=>({suit:s})
// The one who stands at the end of each rank.
export const rivals=[
 {n:'Tomkin Two-Left-Feet',cls:0,race:0,wear:plain(0),moves:blade,hue:1,color:0xffc65a,says:'I’ve won one! It was against my brother. He was asleep.',lost:'That’s fair. That’s completely fair.',fury:'Tomkin remembers which end is sharp.'},
 {n:'Big Agnes',cls:1,race:4,she:1,wear:plain(1),moves:blade,hue:0,color:0xff9440,says:'I bake in the mornings. I do this in the afternoons. Same arms.',lost:'Come by the shop. You’ve earned a bun.',fury:'Agnes rolls up her sleeves.'},
 {n:'Ser Percival the Mostly Brave',cls:1,race:1,wear:plain(2),moves:blade,hue:4,color:0x8fe4ff,says:'I wrote a poem about beating you. It doesn’t rhyme yet.',lost:'I shall need a different last verse.',fury:'Percival shuts his eyes and swings.'},
 {n:'Professor Mudge',cls:4,race:3,wear:{tier:4},moves:spell,hue:9,color:0xb86aff,says:'Four hundred fights I have studied. This will be my first.',lost:'Fascinating. Somebody write that down. And my name, I’ve lost it.',fury:'Mudge turns to the last page.'},
 {n:'Silk',cls:3,race:2,she:1,wear:suit('duskwing'),moves:knife,hue:7,color:0xa8e0a0,says:'They bet on how long you’ll last. I said a minute. Don’t make me a liar.',lost:'A minute and a half. I hate you.',fury:'You lose sight of her for a moment.'},
 {n:'Hask of the Nine Scars',cls:8,race:8,wear:suit('gravetoll'),moves:spell,hue:0,color:0xff9440,says:'Each scar is somebody’s name. I have room for one more.',lost:'So I do. Here. Under the ribs.',fury:'Hask beats the axe against his chest.'},
 {n:'Lady Vermilion',cls:5,race:5,she:1,wear:suit('furnace'),moves:spell,hue:10,color:0xff5a3a,says:'I own the box you’re bleeding in front of. Do try to hit the cheap seats.',lost:'Double the prices. They’ll want to see that again.',fury:'The torches lean toward her.'},
 {n:'Morrow the Second Best',cls:2,race:1,wear:suit('lasthour'),moves:bow,hue:8,color:0x58b4ff,says:'Eleven years I’ve stood behind that door, waiting for Odrun to slip. And now there’s you.',lost:'Twelve years, then.',fury:'Morrow stops being polite.'},
 {n:'Odrun, Grand Champion',cls:0,race:6,wear:suit('warhorn'),moves:blade,hue:10,color:0xff5038,says:'Look up. All of them. They’ve been coming here for twenty years to see me lose, and they bring their children.',lost:'Listen to that. That’s yours now. It’s heavier than it sounds.',fury:'Odrun drops the shield. You didn’t know it was heavy.'}]
// Everybody else. They fill the fights in between, and they are who you bet on.
export const regulars=[
 {n:'Dobbin Carter',cls:0,race:0,wear:plain(0),moves:blade},{n:'Wren Ashby',cls:2,race:1,she:1,wear:plain(1),moves:bow},{n:'Oskar the Loud',cls:8,race:4,wear:plain(1),moves:spell},{n:'Sister Brine',cls:6,race:5,she:1,wear:plain(2),moves:spell},
 {n:'Kip Lightfinger',cls:3,race:0,wear:plain(2),moves:knife},{n:'Magda Stonejaw',cls:1,race:3,she:1,wear:plain(2),moves:blade},{n:'The Masked Cook',cls:3,race:3,wear:plain(1),moves:knife},{n:'Ivo Fenn',cls:7,race:8,wear:plain(2),moves:spell}]
const whole=(v,a,b)=>min(b,max(a,floor(Number(v)||0))),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
export const arenaOf=p=>p.arena=obj(p.arena)
export const rankOf=p=>whole(p.arena?.rank,0,9)
export const champion=p=>rankOf(p)===9
export const rankName=p=>champion(p)?titles[whole(p.arena.title,0,titles.length-1)]:rankOf(p)?ranks[rankOf(p)-1][0]:'nobody'
export function mendArena(h){
 if(h.arena==null)return
 const q=obj(h.arena),c=obj(q.card),b=obj(q.bets);h.arena={rank:whole(q.rank,0,9),bout:whole(q.bout,0,2),won:whole(q.won,0,1e5),lost:whole(q.lost,0,1e5),kept:whole(q.kept,0,1e5),title:whole(q.title,0,titles.length-1),bets:{won:whole(b.won,0,1e5),lost:whole(b.lost,0,1e5)}}
 if(q.fan===0||q.fan===1)h.arena.fan=q.fan
 if(regulars[c.a]&&regulars[c.b]&&c.a!==c.b&&c.odds>=.25&&c.odds<=.75)h.arena.card={a:c.a,b:c.b,odds:c.odds}
}
// The crowd gets your name wrong, then right, then will not stop saying it.
export function called(p){const r=rankOf(p),n=p.name||'Aren';return r===0?'somebody new':r===1?n[0]+'… '+n[0]+'-something':n}
// What the next fight is. A ranked fight when the hero's level allows it, else a show for half the gold.
export function nextBout(p,rnd=Math.random){
 const q=arenaOf(p),r=rankOf(p),from=r?ranks[min(r,8)][1]:opensAt(p,'arena'),ranked=r<9&&p.level>=from,grow=min(r,8)*.07,look=f=>({duel:f,boss:true,name:f.n})
 if(!ranked){
  if(r===9){const f=rivals[floor(rnd()*8)];return {ranked,title:f.n,sub:'Wants what you have',says:'Everybody gets one try. This is mine.',foes:[{...look(f),factor:11,force:1.15}]}}
  const f=regulars[floor(rnd()*8)];return {ranked,show:true,title:f.n,sub:'A show fight, for half the gold',foes:[{...look({...f,hue:1,color:0xffc65a}),factor:5.5+grow*2,force:.8}]}
 }
 const b=r===8?2:whole(q.bout,0,2)
 if(b===2){const f=rivals[r];return {ranked,last:true,title:f.n,sub:'For the rank of '+ranks[r][0],says:f.says,lost:f.lost,foes:[{...look(f),factor:r===8?15:8+r*.45,force:.88+r*.035}]}}
 if(b===1){const i=(r*3+2)%8,pack=r%2===0;return pack?{ranked,title:'Something from '+['the forest','the kilns','the ice','the crater','the steppe','the deep woods','the forge','the glass hills'][i],sub:'They were not fed this morning',foes:[{i,kind:secondKinds[i],name:seconds[i],leader:true,x:0,factor:2.4+grow,force:.62},...[-2.6,2.6].map(x=>({i,kind:kinds[i],name:beasts[i],x,factor:1.5+grow,force:.45})),...r>3?[{i,kind:kinds[i],name:beasts[i],x:0,z:-2.4,factor:1.5,force:.42}]:[]]}
   :{ranked,title:regulars[r].n+' and '+regulars[(r+3)%8].n,sub:'Two against one. The crowd likes it that way',foes:[r,(r+3)%8].map((k,j)=>({...look({...regulars[k],hue:j?8:1,color:j?0x7fb8ff:0xffc65a}),x:j?3:-3,factor:3+grow*2,force:.62}))}}
 const f=regulars[(r*5+1)%8];return {ranked,title:f.n,sub:'First fight for '+ranks[r][0],foes:[{...look({...f,hue:1,color:0xffc65a}),factor:5.5+grow*4,force:.82}]}
}
export const purse=(p,bout)=>Math.round((40+p.level*9)*(bout.ranked?bout.last?2:1:bout.show?.5:1.2))
// The fight is won. Answers what it gives.
export function arenaWon(p,bout){
 const q=arenaOf(p),gold=purse(p,bout);q.won=(q.won||0)+1;p.gold+=gold
 if(!bout.ranked){if(champion(p))q.kept=(q.kept||0)+1;return {gold}}
 if(!bout.last){q.bout=whole(q.bout,0,2)+1;return {gold}}
 q.rank=rankOf(p)+1;q.bout=0;const extra=gold*3;p.gold+=extra;if(q.rank===9)q.fan=1
 return {gold:gold+extra,rank:q.rank}
}
export const arenaLost=p=>{const q=arenaOf(p);q.lost=(q.lost||0)+1}
// --- Betting on other people ---
export const wager=p=>30+p.level*8
export function betCard(p,rnd=Math.random){
 const q=arenaOf(p);if(q.card)return q.card
 const a=floor(rnd()*8),b=(a+1+floor(rnd()*7))%8;return q.card={a,b,odds:+(.3+rnd()*.4).toFixed(2)}
}
// A winning bet pays back a little less than the odds deserve. Somebody has to sweep the sand.
export const payout=(stake,chance)=>Math.round(stake*.94/chance)
export function placeBet(p,side,rnd=Math.random){
 const c=betCard(p),stake=wager(p);if(p.gold<stake)return null
 p.gold-=stake;const q=arenaOf(p);delete q.card;const first=rnd()<c.odds
 return {...c,side,stake,won:first===(side===0),winner:first?0:1,pays:payout(stake,side?1-c.odds:c.odds)}
}
export function settleBet(p,b){const q=arenaOf(p),r=q.bets=obj(q.bets);if(b.paid)return 0;b.paid=true;if(b.won){r.won=(r.won||0)+1;p.gold+=b.pays;return b.pays}r.lost=(r.lost||0)+1;return 0}
export function arenaCard(p,btn){
 if(p.trial&&p.level<opensAt(p,'arena'))return ''
 if(p.level<opensAt(p,'arena'))return '<div class="tile arenaCard"><span class="eyebrow">Opens at level '+arenaLevel+'</span><b>The Arena</b><p>Nine ranks, one short fight at a time, from nobody to Grand Champion.</p></div>'
 const q=arenaOf(p),r=rankOf(p),top=r===9,from=r?ranks[min(r,8)][1]:opensAt(p,'arena'),open=p.level>=from,c=betCard(p),stake=wager(p),b=r===8?0:whole(q.bout,0,2)
 return '<div class="tile arenaCard"><span class="eyebrow">'+(top?'You hold the title':'Rank '+r+' of 9')+'</span><b>The Arena · '+(r?rankName(p):'Nobody yet')+'</b><div class="arenaRungs">'+ranks.map((_,k)=>'<i class="'+(k<r?'on':k===r&&open?'now':'')+'"></i>').join('')+'</div><p>'+
  (top?'Someone new wants your title every day. You have kept it '+(q.kept||0)+(q.kept===1?' time.':' times.'):open?r===8?'One fight is left, and it is Odrun.':'Fight '+(b+1)+' of 3 for the rank of '+ranks[r][0]+(b===2?', against '+rivals[r].n+'.':'.'):'The fights for '+ranks[r][0]+' open at level '+from+'. Until then there are show fights for half the gold.')+' A fight takes about two minutes and you fight alone.</p><div class="row">'+btn('arena-go',top?'Defend the title':open?'Step onto the sand':'Show fight','btn')+'</div>'+
  (top?'<p>What should they call you?</p><div class="row">'+titles.map((n,k)=>btn('arena-t'+k,n,'edge'+(whole(q.title,0,4)===k?' active':''))).join('')+'</div><div class="row">'+btn('arena-fan',q.fan?'Send Pip home':'Let Pip follow you')+'</div>':'')+
  '<p><b>Next bout:</b> '+regulars[c.a].n+' against '+regulars[c.b].n+'. '+(p.gold<stake?'A bet costs '+stake+' gold.':'Put '+stake+' gold on one of them and watch.')+'</p><div class="boastRow">'+[c.a,c.b].map((k,j)=>btn('arena-b'+j,'<b>'+regulars[k].n+'</b><small>Wins '+Math.round(100*(j?1-c.odds:c.odds))+' times in 100</small><i>Pays '+payout(stake,j?1-c.odds:c.odds)+' gold</i>','edge',p.gold<stake?' disabled':'')).join('')+'</div></div>'
}
// --- The people in the stands ---
export class Stands{
 constructor(scene,plain){
  this.heat=.25;if(plain)return
  const n=this.n=168,cloth=new T.MeshStandardMaterial({roughness:.9}),skin=new T.MeshStandardMaterial({roughness:.8})
  const robe=new T.LatheGeometry([[.3,-.62],[.27,-.2],[.2,.06],[.27,.34],[.25,.44],[.09,.52],[0,.53]].map(q=>new T.Vector2(...q)),9).scale(1,1,.72)
  const arm=x=>new T.CapsuleGeometry(.062,.44,2,6).translate(x,-.25,0),hair=new T.SphereGeometry(.185,9,6,0,2*PI,0,PI*.56).rotateX(-.35)
  const make=(geo,mat)=>{const o=new T.InstancedMesh(geo,mat,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);return o}
  this.body=make(robe,cloth);this.head=make(new T.SphereGeometry(.165,10,8),skin);this.hair=make(hair,cloth);this.arms=[make(arm(.29),cloth),make(arm(-.29),cloth)]
  this.seat=[];this.m=new T.Matrix4();this.q=new T.Quaternion();this.r=new T.Quaternion();this.s=new T.Vector3();this.v=new T.Vector3();this.up=new T.Vector3(0,1,0);this.side=new T.Vector3(1,0,0)
  const hue=['#7c3b2e','#3f5d86','#6a7440','#8a6a3a','#5a4473','#2f6a66','#9a5a4a','#4a4a58','#a88a4c'],tone=['#e0aa86','#c98a64','#8a5a3e','#6b4630','#d8b08c','#7f8f5a'],locks=['#2a1c14','#5a3a20','#a8763a','#161418','#8c8a86','#7a2f1a'],c=new T.Color()
  for(let k=0;k<n;k++){const row=k%2,a=k*2*PI/n+(row?.03:0),r=row?20.1:18.7;this.seat.push({x:sin(a)*r,z:-cos(a)*r,y:row?1.7:.8,a:-a,o:Math.random()*9,f:.7+Math.random()*.8,s:1.12+Math.random()*.3,joy:.5+Math.random()*.8});c.set(hue[(k*7)%9]);this.body.setColorAt(k,c);for(const o of this.arms)o.setColorAt(k,c);this.head.setColorAt(k,c.set(tone[(k*5)%6]));this.hair.setColorAt(k,c.set(locks[(k*11)%6]))}
 }
 cheer(n=1){this.heat=min(1.2,this.heat+n)}
 // from is the camera. Whoever sits between it and the fight, or right beside it, is left out of the picture.
 tick(t,dt,from=null,hero=null){
  this.heat+=(.22-this.heat)*min(1,dt*.35);if(!this.body||this.at&&t-this.at<.03)return;this.at=t
  const put=(mesh,k,o,y,q)=>mesh.setMatrixAt(k,this.m.compose(this.v.set(o.x,y,o.z),q,this.s))
  this.seat.forEach((o,k)=>{
   const j=Math.abs(sin(t*(3+this.heat*4)*o.f+o.o))*this.heat*.34,y=o.y+.62*o.s+j,up=min(1,max(0,this.heat*o.joy*1.5-.3))
   this.q.setFromAxisAngle(this.up,o.a+sin(t*1.7*o.f+o.o)*.06);const u=from?o.x-from.x:0,v=from?o.z-from.z:0,a=from&&hero?hero.x-from.x:0,b=from&&hero?hero.z-from.z:0,hide=from&&(u*u+v*v<9||u*u+v*v<100&&u*a+v*b>0);this.s.setScalar(hide?0:o.s);put(this.body,k,o,y,this.q);put(this.head,k,o,y+.67*o.s,this.q);put(this.hair,k,o,y+.7*o.s,this.q)
   // Arms hang at rest and go up with the noise.
   this.arms.forEach((m,n)=>put(m,k,o,y+.4*o.s,this.r.setFromAxisAngle(this.side,-.15-up*(2.5+sin(t*7*o.f+o.o+n)*.3)).premultiply(this.q)))
  })
  for(const o of [this.body,this.head,this.hair,...this.arms])o.instanceMatrix.needsUpdate=true
 }
}
const gear=w=>w.suit||w.tier?{gear:Object.fromEntries(['head','shoulders','chest','hands','waist','legs','feet','back','weapon'].map(s=>[s,{slot:s,tier:w.tier||0,rarity:3,level:60,...w.suit?s==='weapon'?{arm:w.suit}:{suit:w.suit}:null}]))}:{gear:Object.fromEntries(['shoulders','chest','hands','legs','feet','weapon'].map(s=>[s,{slot:s,tier:0,rarity:w.rarity,level:20}]))}
const body=(g,f)=>({cls:f.cls,race:f.race,build:()=>g.hunter({cls:f.cls,race:f.race,she:f.she,name:f.n,...gear(f.wear)})})
const short=n=>/^(The|Sister) /.test(n)?n:n.split(' ')[0]
// Your own fight, in the shape main.js asks of a run.
export function arenaRun(g,bout){
 const {p,run}=g;run.total=1;run.wave=0
 return {position:()=>undefined,focus:()=>null,warning:()=>'',finish:()=>'',checkpoint(){g.stands.cheer(1);g.save()},
  spawn(){
   for(const f of bout.foes){const {duel,...o}=f,e=g.unit({i:run.i,...o,...duel?{duel,...body(g,duel)}:null,x:f.x||0,z:-7+(f.z||0),enemy:true,level:p.level,mates:bout.foes.length>1?'arena':undefined});e.grip=1;e.active=true}
   run.between=0;g.update();g.stands.cheer(.6)
   g.announce(bout.title,bout.sub,3000)
   const r=rankOf(p),who=called(p);g.later(()=>bout.says?g.say(bout.title.split(',')[0],bout.says,5200):g.say('The crier','“In the south gate: '+who+(r>1?', '+(r===9?'':'the ')+rankName(p):'')+'!”'+(r>4?' They are already on their feet.':''),4600),2600)
   if(r>=3)g.later(()=>g.chant(p.name),9000)
  },
  objective:()=>[bout.title,run.between?'It’s over':bout.sub,null]}
}
// Two other people fight and the hero watches from the rail. Who wins was settled when the bet was laid.
export function watchRun(g,bet){
 const {p,run}=g,names=[regulars[bet.a],regulars[bet.b]],hp=[1,1],e=[];run.total=1;run.wave=0;let next=0,blows=0,over=0
 return {position:()=>undefined,focus:()=>null,warning:()=>'',finish:()=>'',checkpoint(){},
  spawn(){names.forEach((f,k)=>{e[k]=g.unit({i:run.i,x:k?1.7:-1.7,z:-3,name:f.n,bout:true,...body(g,f)})});run.between=0;g.update();next=g.time()+3.2;g.announce(names[0].n+' against '+names[1].n,'You have '+bet.stake+' gold on '+names[bet.side].n,3000)},
  objective:()=>['Your gold is on '+short(names[bet.side].n),names.map((f,k)=>short(f.n)+' '+Math.round(100*hp[k])+'%').join(' · '),null],
  tick(t,dt){
   if(!e[0]?.m||!e[1]?.m||over){if(over&&t>over){over=1e9;g.done()}return}
   const a=t*.16,gap=1.25;e.forEach((o,k)=>{const s=k?1:-1,x=sin(a)*.85*s-.2,z=-3.5+cos(a)*gap*s,q=1-Math.exp(-dt*2);o.x+=(x-o.x)*q;o.z+=(z-o.z)*q;o.m.rotation.y=Math.atan2(e[1-k].x-o.x,e[1-k].z-o.z)})
   if(t<next)return
   next=t+.95+Math.random()*.5;blows++
   const lose=1-bet.winner,who=Math.random()<.56?bet.winner:lose,to=1-who,end=blows>17
   let n=.06+Math.random()*.06;if(to===lose)n=end?hp[lose]:min(n,max(.02,hp[lose]-.06));else n=min(n,max(.01,hp[to]-.1))
   g.attack(e[who],e[to],blows%4===0?1:0,()=>{
    hp[to]=max(0,hp[to]-n);g.float(e[to],'−'+Math.round(n*100),to===bet.side?'#ff8b79':'#fff');g.stands.cheer(.22)
    if(hp[to]<=.001&&!over){over=g.time()+3.4;g.stands.cheer(1.2);g.fall(e[to]);g.announce(names[bet.winner].n+' wins',bet.won?'That was your gold. It brought friends.':'So did your gold, for a while.',3200)}
   },20)
  }}
}
// Pip, who has seen every one of your fights and would like to talk about all of them.
export const pipLines=['You held it like THIS. I practised. I hit my cousin.','I’ve got a list of your best falls. Number three is my favourite.','Is it true you never sleep? I told them you never sleep.','I kept a bit of sand. From YOUR side.','My mum says I can follow you until supper.','They’ve named a soup after you. It’s spicy.','Would you sign my boot? The left one. The right one is Odrun’s.','I won’t be in the way! Is this in the way?','When you win, I win. That’s how it works. I checked.']
export class Fan{
 constructor(g){this.g=g;this.at=0;this.n=0}
 watch(){
  const {g}=this,{p}=g,want=champion(p)&&p.arena?.fan===1,e=g.entities().find(e=>e.fan)
  if(!want){if(e)g.remove(e);return}
  if(!e){const q=g.valid({x:p.x-1.2,z:p.z-3.4});g.unit({...q,i:g.here(),fan:true,name:'Pip, your biggest fan',cls:3,race:0,build:()=>g.small({cls:3,race:0,name:'Pip',gear:Object.fromEntries(['chest','legs','feet'].map(s=>[s,{slot:s,tier:0,rarity:0,level:1}]))}),stroll:(e,dt)=>{const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>24){const q=g.valid({x:p.x-1.2,z:p.z-3.4});e.x=q.x;e.z=q.z}return d>4.2?g.chase(e,p,d>9?8.6:6,dt,3.4):false}});g.arrive();return}
  if(g.time()>this.at&&g.quiet()){if(this.at)g.remark('Pip',pipLines[this.n++%pipLines.length],4600);this.at=g.time()+110+Math.random()*90}
 }
}
export const pipModel=m=>{m.scale.multiplyScalar(.78);return m}

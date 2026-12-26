'use strict';
// Each record belongs to one wildling. A new form, a reserve stay or a rename never
// changes its history. Older saves start recording distance when first opened.
const instincts=[
 ['Curious','Changing moves gives this attack 10% more power.'],
 ['Eager','The first damaging move after entering hits 12% harder.'],
 ['Fleet','Moves with 10% more speed.'],
 ['Steadfast','Takes 15% less damage from heavy hits.'],
 ['Bold','Deals 15% more damage below half health.'],
 ['Forager','Recovers 12% HP after knocking out an opponent.']
];
const keepsakes=[
 ['Lucky paw','team','Raises catch odds by 12 points when a catch is possible.'],
 ['Shell cup','drop','Recovers 12% HP on the first switch into each battle.'],
 ['Kiln bead','fire','Boosts moves outside your wildling’s type by 15%.'],
 ['Seed locket','leaf','Restores 8% of the damage you deal as HP.'],
 ['Copper coil','volt','The first move you use each battle earns 1 extra Charge.'],
 ['Frost glass','ice','Takes 25% less damage while at full HP.'],
 ['Night sail','moon','Boosts speed by 18%.'],
 ['Day lantern','sun','Survives one knockout hit at 1 HP per battle if above 1 HP.']
];
const bondStages=[0,12,35,75],bondNames=['New friends','Travelling pals','Close friends','Kindred spirits'];
const grown=m=>bondStages.filter(n=>m?.bond>=n).length-1;
const bondLevel=m=>Math.max(0,grown(m));
const pinOn=(m,n)=>m?.relic===n;
const nickText=v=>typeof v==='string'?Array.from(v.replace(/[^\p{L}\p{M}0-9 '’\-]/gu,'').trim()).slice(0,12).join(''):'';
function joinCrew(m,place,first=false,serial=0,restoring=false){
 if(!Number.isInteger(m.instinct)||!instincts[m.instinct])m.instinct=(m.id*5+serial*5)%6;
 if(!Number.isInteger(m.relic)||!keepsakes[m.relic])m.relic=-1;
 m.nick=nickText(m.nick);
 for(let k of ['walked','wins','bond','crestWins','sails'])if(!Number.isSafeInteger(m[k])||m[k]<0)m[k]=0;
 if(!Number.isInteger(m.metAs)||!names[m.metAs])m.metAs=m.id;
 if(!Number.isInteger(m.metLv)||m.metLv<1||m.metLv>levelGates.at(-1).cap)m.metLv=m.lv;
 if(typeof m.origin!=='string')m.origin=place;
 if(first)m.first=true;
 if(!restoring&&S&&!m.heart){
  S.nextCompanion??=1;companionSeed(S,m,true)
 }
 return m
}
function restoreCrew(d){
 const all=d.team.concat(d.reserve);
 let first=all.find(m=>m.first)||all.find(m=>ancestry(m.id)[0]===d.starter);
 all.forEach((m,i)=>{
  const old=m.instinct==null;
  m.pending=Array.isArray(m.pending)?[...new Set(m.pending.filter(k=>!m.skills.includes(k)&&learn(m).some(([v,l])=>k===v&&m.lv>=l)))]:[];
  joinCrew(m,first===m?'Bellhaven':'Earlier voyage',first===m,i,true);
  if(old&&first===m){m.metAs=d.starter;m.metLv=5}
  if(m.relic!==-1&&!d.flags['lantern'+m.relic])m.relic=-1
 });
 restoreHearts(d);
 if(!d.fleet||!Array.isArray(d.fleet))d.fleet=[];
 d.fleet=d.fleet.slice(0,9).map(s=>Array.isArray(s)?s.filter(m=>m&&Number.isInteger(m.id)&&names[m.id]&&Array.isArray(m.skills)&&m.skills.length===4&&m.skills.every(k=>typeof k==='string'&&Object.hasOwn(moves,k))).slice(0,6).map(m=>({id:m.id,nick:nickText(m.nick),glow:!!m.glow,lv:lim(Math.floor(+m.lv||1),1,levelCap(d)),skills:m.skills})):null);
 if(d.flags.coda&&!d.fleet[8]?.length){d.fleet[8]=photo(d.team);d.latePhoto=true}
}
function firstMate(){
 const m=[...S.team,...S.reserve].find(m=>m.first);
 return m?name(m):names[S.starter]
}
function growBond(m,count){
 const was=bondLevel(m);
 m.bond=Math.min(75,(m.bond||0)+count);
 if(bondLevel(m)===was)return '';
 cry(m.id);
 return name(m)+' • '+bondNames[bondLevel(m)]
}
function travelBond(){
 const m=lead();m.walked=(m.walked||0)+1;travelFriends();
 if(!(m.walked%12)){const note=growBond(m,1);if(note)toast(note)}
}
function battleBonds(result){
 const rewards=[];
 if(!['caught','win'].includes(result))return '';
 rewards.push(...sharedVictory());
 for(const [j,m] of S.team.entries()){
  const active=B.participants?.includes(j)||m===ally();
  if(active){if(!m.wins)m.firstWin=B.title;m.wins=(m.wins||0)+1}
  if(B.kind==='gym'&&S.crests===S.i)m.crestWins=(m.crestWins||0)|(1<<S.i);
  const note=growBond(m,active?(wild()?2:4):1);if(note)rewards.push(note)
 }
 return rewards.length?'<div class="bondUp">'+rewards.join('<br>')+'</div>':''
}
const medal=i=>'<span class="pinMedal" style="--pin:'+cols[areas[i].t]+'">'+ico(keepsakes[i][1])+'</span>';
function band(m){
 const rank=bondLevel(m);
 return '<div class="ribbonLine" aria-label="'+bondNames[rank]+'">'+[1,2,3].map(n=>'<i class="'+(n<=rank?'lit':'')+'">'+ico('heart')+'</i>').join('')+'<small>'+bondNames[rank]+'</small></div>'
}
function instinctsCard(m){
 let nature=instincts[m.instinct],pin=keepsakes[m.relic];
 return '<div class="natureRow">'+(m.redKnot?'<div><b>Red knot</b> Start with 1 extra Charge when leading.</div>':'')+(isGrown(m.id)?'<div><b>'+bursts[affinity[m.id]][0]+' • Burst</b> '+bursts[affinity[m.id]][1]+'</div>':'')+(nature?'<div><b>'+nature[0]+'</b> '+nature[1]+'</div>':'')+(lineGift(m)?'<div><b>'+lineGift(m)[1]+'</b> '+lineGift(m)[2]+'</div>':'')+(pin?'<div>'+medal(m.relic)+' <b>'+pin[0]+'</b> '+pin[2]+'</div>':'')+'</div>'
}
function bondSummary(i){
 const m=S.team[i],p=keepsakes[m.relic];
 return '<div class="bondPanel"><div class="line">'+band(m)+'<button class="txtLink" onclick="logbook('+i+')">Memories '+ico('arrow')+'</button></div>'+instinctsCard(m)+'<div class="grid">'+btn('Nickname','renamePet('+i+')','small')+btn(p?'Change gear':'Give gear','gearMenu('+i+')','small sea')+'</div></div>'
}
function renamePet(i){
 const m=party()[i];
 modal('Nickname','<div class="stack"><div class="petPortrait">'+img(m.id)+'</div><label class="petName">'+names[m.id]+' • up to 12 letters<input id="petInput" maxlength="12" value="'+safeText(nickText(m.nick))+'" placeholder="'+names[m.id]+'" onkeydown="if(event.key===&quot;Enter&quot;)savePetName('+i+')" autocomplete="off"></label><small>Leave blank to use the species name. Your nickname stays through evolution.</small>'+btn('Save name','savePetName('+i+')','primary')+'</div>',()=>detail(i))
}
function savePetName(i){
 const m=party()[i];m.nick=nickText($('petInput').value);save();hud();detail(i);cry(m.id)
}
function logbook(i){
 const m=party()[i],level=bondLevel(m),where=safeText((m.origin||'Earlier voyage').slice(0,42));
 const seals=areas.map((a,j)=>m.crestWins&(1<<j)?'<img src="'+crestArt(j)+'" alt="'+a.crest+'">':'').join('');
 const line=m.origin==='Earlier voyage'?'You were already travelling together when this log began.':'You met '+names[m.metAs||m.id]+' at Lv. '+(m.metLv||m.lv)+' in '+where+'.';
 modal(name(m),'<div class="stack"><div class="petPortrait" style="background-image:linear-gradient(#13284431,#13284499),url('+bgLocal()+')">'+img(m.id)+(m.first?'<b>First partner</b>':'')+'</div><div class="line">'+band(m)+'<small>'+(level===3?'Max bond':(m.bond||0)+' / '+bondStages[level+1])+'</small></div><p>'+line+'</p>'+duetMemory(m,i)+btn(ico('heart')+' '+temperament(m).trait+' · Companions','companions('+i+')','sea')+memoryLane(m,i)+'<div class="journeyStats">'+[[m.walked,'Steps together'],[m.wins,'Wins & catches'],[m.sails,'Lantern runs']].map(([n,t])=>'<div><b>'+(n||0)+'</b><small>'+t+'</small></div>').join('')+'</div>'+(seals?'<div class="earnedSeals">'+seals+'</div>':'')+'<p>'+reaction(m)+'</p><small>Lead walks, wins and sailing together build trust. Kindred spirits can Rally for 2 Charge once per fight.</small>'+btn('Back to partner','detail('+i+')','primary')+'</div>',()=>detail(i))
}
function reaction(m){
 return friendReaction(m)+(bondLevel(m)===3?' It matches its stride to yours.':'')
}
function gearMenu(i){
 const m=party()[i];
 const list=keepsakes.map(([n,icon,t],j)=>{
  if(!has('lantern',j))return '';
  const owner=S.team.concat(S.reserve).find(x=>pinOn(x,j));
  return '<button class="gearChoice" onclick="setGear('+i+','+j+')">'+medal(j)+'<span><b>'+n+'</b><small>'+t+'</small>'+(owner?'<small class="gearTag">'+(owner===m?'Equipped':'Move from '+name(owner))+'</small>':'')+'</span></button>'
 }).join('');
 modal('Keepsakes','<div class="stack"><small>One keepsake per wildling. Move it between partners whenever you like.</small>'+(list||'<p>Find your first keepsake on the Lantern Run. Look for the little boat on your island map.</p>')+(m.relic>=0?btn('Remove gear','setGear('+i+',-1)','small'):'')+(!vaultMode&&!railMode()&&!isPassage()?btn('Lantern Run','coveIntro()','sea small'):'')+btn('Back to partner','detail('+i+')','small')+'</div>',()=>detail(i))
}
function setGear(i,j){
 if(B||!party()[i]||j!==-1&&(!keepsakes[j]||!has('lantern',j)))return;
 for(const m of S.team.concat(S.reserve))if(m.relic===j)m.relic=-1;
 party()[i].relic=j;save();detail(i);tone(784)
}
function speedOf(m,s,k){
 return (inSquall()?-1:1)*stats(m.id,m.lv).spd*(s.sail?1.3:s.tailwind?1.2:1)*(m.instinct===2?1.1:1)*(pinOn(m,6)?1.18:1)*(s.slow?.55:1)+(moves[k].fx==='swift'||moves[k].fx==='sprint'&&m.hp<maxhp(m)/2?500:0)
}
function once(key,preview=false){
 let tag=key+B.ally;
 if(B.perks?.[tag])return false;
 if(!preview){B.perks??={};B.perks[tag]=true}
 return true
}
function rallyCost(){return bondLevel(ally())===3&&once('trust',true)?2:3}
function partnersHit(own,dmg,m,preview){
 const a=ally();
 if(own){
  if(a.instinct===0&&B.us.prior&&B.us.prior!==m.key)dmg*=1.10;
  if(a.instinct===1&&!B.us.struck)dmg*=1.12;
  if(!preview)B.us.struck=true;
  if(a.instinct===4&&a.hp<maxhp(a)*.5)dmg*=1.15;
  if(pinOn(a,2)&&m.t&&m.t!==affinity[a.id])dmg*=1.15
 }else{
  if(a.instinct===3&&heavyTurn())dmg*=.85;
  if(pinOn(a,5)&&a.hp===maxhp(a))dmg*=.75;
  if(pinOn(a,7)&&a.hp>1&&Math.round(dmg)>=a.hp&&once('lantern',preview)){
   if(!preview)popup('Day lantern',true,'#fff0a1');
   return a.hp-1
  }
 }
 return dmg
}
function perkHeal(m,amount,label){
 const gain=Math.min(Math.ceil(amount),maxhp(m)-m.hp);
 if(gain>0&&m.hp){m.hp+=gain;popup(label+' +'+gain,B?m===ally():true,'#7dffd2')}
}
function onSwitch(i){
 B.participants??=[];perm(B.participants,i);
 if(pinOn(ally(),1)&&once('cup'))perkHeal(ally(),maxhp(ally())*.12,'Shell')
}
function swapFree(){return !!B?.handoff&&party().some((m,j)=>j!==B.ally&&m.hp)}
function turnOrder(k){
 if(B.switchTo!=null)return 'After switch';
 if(B.us.stun)return 'Dazed';
 if(B.them.stun)return 'Unopposed';
 return speedOf(ally(),B.us,k)>=speedOf(opponent(),B.them,B.intent)?'Goes 1st':'Goes 2nd'
}


// Let a full team recruit a catch immediately, without interrupting the scene after it.
let waitingCatch=null;
function catchCard(m,inParty){
 waitingCatch={m,inParty};
 return '<div class="catchID"><div class="flex">'+img(m.id,m.glow?'prismatic':'')+'<div class="grow"><b>'+name(m)+' • Lv. '+m.lv+'</b><div>'+type(affinity[m.id])+'</div><small>'+instincts[m.instinct][0]+' • '+safeText(m.origin)+'</small></div></div><div class="flex"><input id="caughtName" aria-label="Optional nickname" maxlength="12" placeholder="Nickname" autocomplete="off" onchange="nameCatch()">'+(inParty?'':btn('Join party','joinNow()','small sea'))+'</div></div>'
}
function nameCatch(){
 if(!waitingCatch||!$('caughtName'))return;
 const v=$('caughtName').value;
 if(typeof v!=='string')return;
 waitingCatch.m.nick=nickText(v);save();hud()
}
function joinNow(){
 if(!waitingCatch||waitingCatch.inParty)return;
 nameCatch();
 const el=over.querySelector('.scroll');
 const original=document.createElement('div');
 while(el.firstChild)original.append(el.firstChild);
 const restore=()=>{el.replaceChildren(...original.childNodes);esc=null};
 esc=restore;
 el.innerHTML='<div class="stack"><p>Who goes to the reserve?</p>'+party().map((m,i)=>teamRow(m,i,'placeCatch('+i+')')).join('')+btn('Cancel','back()','small')+'</div>';
 waitingCatch.restore=restore
}
function placeCatch(i){
 const m=waitingCatch?.m,at=S.reserve.indexOf(m);
 if(at<0||!party()[i])return;
 S.reserve[at]=party()[i];S.team[i]=m;save();hud();waitingCatch.inParty=true;
 waitingCatch.restore();over.querySelector('.catchID button')?.remove();
 const p=over.querySelector('.catchID + p');if(p)p.textContent=name(m)+' joined your party.';
 toast('Sent '+name(S.reserve[at])+' to the reserve.')
}
function mateNotice(){
 const details=instinctsCard(ally());
 return details?'<div class="bondPanel"><b>'+name(ally())+'</b>'+details+'</div>':''
}


// A quiet moment on the trail. Offer a nearby point of interest, never a hidden altar.
function checkIn(){
 if(B||mode!=='map'||busy)return;
 const m=lead(),index=S.team.indexOf(m);
 const nearby=landmarks.filter(p=>active(p)&&(
  p.mon&&!bookOwn(p.mon)||['chest','relic'].includes(p.id)||
  p.id==='verse'&&!has('verse')||p.id==='skiff'&&!has('lantern')
 )).map(p=>({p,steps:bestTrail(p)})).filter(t=>t.steps).sort((a,b)=>a.steps.length-b.steps.length)[0];
 const find=nearby?.p;
 const clue=!find?'':find.mon?'An unfamiliar call in the grass.':find.id==='verse'?'A bottle is glinting in the dark.':find.id==='skiff'?'A light is blinking beside the pier.':'Something is shining off the path.';
 const info=nearby?'<div class="followHint"><div>'+clue+'<small>'+nearby.steps.length+' steps away</small></div>'+btn('Follow',"go('"+find.id+"')",'small primary')+'</div>':'';
 const bg=isPassage()?routeArt(S.i):railMode()?stopArt(S.i):vaultMode?backdrop(ch().art):bgLocal();
 modal(name(m),'<div class="stack"><button class="petPortrait petTalk" aria-label="Pat your partner" style="background-image:linear-gradient(#13284428,#13284488),url('+bg+')" onclick="callBack()">'+img(m.id,m.glow?'prismatic':'')+'<span>'+ico('heart')+' Pat</span></button>'+band(m)+'<p id="partnerReply" role="status">'+reaction(m)+'</p>'+info+btn(ico('heart')+' Play together','playWithFriend('+index+',checkIn)','primary')+btn('Companions','companions('+index+')','sea')+'<div class="grid">'+btn('Memories','logbook('+index+')','small')+btn('Party','teamUI()','small')+'</div></div>')
}
function callBack(){
 if(B||busy||mode!=='map')return;
 const m=lead(),el=over.querySelector('.petTalk img'),reply=$('partnerReply');
 if(!el||!reply)return;
 const t=temperament(m),which=Number(el.dataset.pats||0)%3;
 const greeting=['leans into your palm, still watching the path.','ducks at the last second and pats your wrist instead.','settles against your knee.','checks your sleeve for hidden treasures.','crouches, ready to race.','nudges your pack closer to the trail.'][heartOf(m).trait];
 reply.textContent=name(m)+' '+[greeting,instrumentAction(m.id),t.place][which];
 el.dataset.pats=which+1;
 if(!motionLow)el.animate?.([{translate:'0 0'},{translate:'0 -7px',rotate:'4deg'},{translate:'0 0'},{translate:'0 -3px',rotate:'-3deg'},{translate:'0 0'}],{duration:440});
 cry(m.id)
}

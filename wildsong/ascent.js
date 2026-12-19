'use strict';
const bellHabitat=['Bellhaven belfry • Dusk grass','Tollit • Morning or high sun','Tollit • Dusk or starlight','Amber ruins • Excavate a fossil','Cider farm • Orchard pasture','The Lark • After the festival'];
const isGrown=id=>!!ev[id-1]||id===110||id===111;
function owlLine(id,clickable){
 return '<div class="owlPath">'+[109,110,111].map((k,j)=>'<button '+(clickable&&k!==id?'onclick="entry('+k+')"':'disabled')+' class="'+(k===id?'selected':'')+'">'+img(k)+'<b>'+names[k]+'</b><small>'+['Lv. 10 • 12 bond','Morning','Dusk'][j]+'</small></button>').join('')+'</div>'
}
const dawnWing=m=>m?.id===109&&m.lv>=10&&m.bond>=12&&bellCoast()&&portTime()!==2&&!portState().storm?(festivalNight()?111:110):0;
const awakeImg=id=>'front/'+id+'-awake.webp';
const awakenedTitle=id=>['Everblossom','Blue nova','Twin tides'][id/3-1];
const canWake=m=>S.haven?.ending&&[3,6,9].includes(m.id);
function bellGrowth(m,i){
 if(canWake(m))return '<div class="wakeNote"><img src="'+awakeImg(m.id)+'" alt=""><span><b>'+awakenedTitle(m.id)+'</b><small>Awaken in battle with a full Charge meter.</small></span></div>';
 if(m.id!==109)return '';
 const target=dawnWing(m);
 return '<div class="stack"><small>When Tollit reaches Lv. 10 and 12 bond, choose its future in Bellhaven. For Aurifal, rest until morning. For Nocturne, wait for dusk. Storms silence the bell.</small>'+btn(target?'Evolve into '+names[target]:'Lv. '+m.lv+' / 10 • Bond '+(m.bond||0)+' / 12','askOwl('+i+')','primary',!target)+'</div>'
}
function askOwl(i){
 let k=dawnWing(S.team[i]);if(!k)return;
 modal('Two skies','<div class="stack">'+owlLine(k,false)+'<p>'+names[k]+' will learn '+moves['s'+k].name+'. This evolution is permanent. You can wait for the light to change.</p>'+btn('Choose '+names[k],'evolveOwl('+i+','+k+')','primary')+btn('Wait','detail('+i+')')+'</div>',()=>detail(i))
}
function evolveOwl(i,id){
 const m=S.team[i];if(B||!id||dawnWing(m)!==id)return;
 let old=maxhp(m);m.metAs=109;m.wingLv=m.lv;m.id=id;if(m.hp)m.hp+=maxhp(m)-old;
 register(id);offerMove(m,'s'+id);save();hud();
 showEvolution({from:109,id,nick:m.nick,origin:m.origin,memory:evolutionLine(m)},()=>reviewUnlocks(()=>detail(i),i))
}
function isAscended(m){
 return !!(B?.ascend&&B.ascend.slot===B.ally&&B.ascend.id===m.id&&B.turn<B.ascend.until)
}
function risenFigure(m,own=true){
 return '<div class="actor soar sunCrown" style="--speed:2s;--spark:'+accents[affinity[m.id]]+';--shade:'+cols[affinity[m.id]]+'"><img class="idle'+(own?' mirror':'')+'"'+voiceTag(m.id,'sing')+' alt="Awakened '+names[m.id]+'" src="'+awakeImg(m.id)+'">'+battlePresence.cels(m.id,own,true)+surgeCels(m.id,own)+'<div class="guardShell"></div></div>'
}
function wakePanel(){
 if(!canWake(ally()))return '';
 return '<div class="wakePanel"><div class="wakeNote"><img alt="" src="'+awakeImg(ally().id)+'"><span><b>'+awakenedTitle(ally().id)+'</b><small>Three turns • Deal 35% more damage and take 20% less. Uses the team’s Burst.</small></span></div>'+btn('Awaken • 4 Charge','wakeStarter()','primary wide',busy||B.h<4||!ally().hp)+'</div>'
}
function wakeStarter(){
 if(!B||busy||!canWake(ally())||B.h<4||B.burstUsed||!ally().hp)return;
 let id=ally().id;
 B.ascend={slot:B.ally,id,until:B.turn+3};B.burstUsed=true;B.h=0;closeUI();
 tell(awakenedTitle(id)+'! Three turns of light.');save();song([392,494,587,784,988,1175,1568]);
 if(!motionLow){
  flash();animate($('friend'),[{scale:.45,filter:'brightness(3)'},{scale:1.28,offset:.62,filter:'brightness(1.55)'},{scale:1,filter:'brightness(1)'}],1040);
  fieldEffect($('friend'),$('friend'),affinity[id],true,true)
 }
}
function nixCounter(id){
 return [113,20,13,16,109,14,55,61,64,70,73,10].find(k=>strong(affinity[k],affinity[id])>1)||109
}
function startHavenDuel(kind){
 const s=portState(),lv=lead().lv;
 if(kind==='nix'){
  const last=s.lastLead;s.lastLead=lead().id;
  const ids=s.race?[nixCounter(last||lead().id),113,festivalNight()?111:110]:[109,113];
  startBattle(kind,ids,Math.max(3,lv-(s.race?0:2)),'Nix')
 }else startBattle('spectre',[114,114],Math.max(4,lv-2),'The ninth voice')
}
function portFight(){
 if(B.kind==='nix'){B.vista=7;B.log=portState().race?'Nix planned for your last lead.':'Nix holds out a glove. Tollit lands on it.'}
 if(B.kind==='spectre'){
  B.vista=6;B.barrier=true;B.log='Veilray hides in a mirror. Guard the heavy hit!';
  B.foes[0].nick='Reflection';B.foes[0].skills=['a3','tap','power','rest'];
  B.foes[1].ace=true;B.foes[1].hp=maxhp(B.foes[1])
 }
 if(B.kind==='gym'&&!S.i&&!S.crests&&Math.max(...S.team.map(m=>m.lv))>9){
  let extra=Math.min(3,Math.max(...S.team.map(m=>m.lv))-9);
  for(let f of B.foes){f.lv+=extra;f.hp=maxhp(f)}
 }
 if(S.standard&&!S.veteran&&(!wild()||legendFight())&&B.kind!=='echo'){
  B.standard=true;
  for(let m of B.foes){m.standard=true;m.hp=maxhp(m)}
 }
 if(bellCoast()&&(portTime()===2||S.haven?.storm))B.shower=true
}
function portNext(){
 if(B.kind==='spectre'&&B.index===1){B.barrier=false;B.them.tailwind=true;B.vista=5;if($('field'))$('field').style.backgroundImage='url('+roomPic(5)+')'}
 if(!B.index||!B.standard||B.index+1>=B.foes.length)return;
 let first=B.index,score=m=>strong(affinity[m.id],affinity[ally().id])/strong(affinity[ally().id],affinity[m.id]);
 // Keep the partner promised in the introduction for the last exchange.
 for(let n=first+1;n<B.foes.length;n++)if(!B.foes[n].ace&&score(B.foes[n])>score(B.foes[first]))[B.foes[first],B.foes[n]]=[B.foes[n],B.foes[first]]
}
function nixAfter(){
 const s=portState();
 if(s.race>1)return msg('Nix',s.race===3?'Front row seats are yours. I saved one for Ivo.':'I’ll remember that lead. See you on the walk!',portBoard,'Festival');
 festivalSceneAt(7,[[48,'You know what to do when things get rough. Good. We can signal the ship once all three bell tags are back in place.'],[51,'One bell looks up to the sky. Another looks inland. And one looks down into water. Find out what each of them saw.'],[48,'You try the bakery attic, Bea’s barn and Sal’s pier. I’ll get us a boat.']],portBoard,'Open journal')
}


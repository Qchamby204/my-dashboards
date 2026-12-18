'use strict';
function guideBackdrop(id){
 if(id>0&&id<=9)return 'first/vista'+Math.ceil(id/3)*3+'.webp';
 if(id>=276)return lairArt(id);
 if(id>=142)return 'dawn/arena'+freshDex[id-142].isle+'.webp';
 if(id>=133)return canopyArt([2,5,1,1,3,3,4,4,7][id-133]);
 if(id>=124)return coalArt([0,6,1,4,3,3,2,2,7][id-124],'r');
 if(id>=115)return keyArt([1,5,2,5,2,6,5,7,7][id-115],'r');
 const n=[0,3,2,1,0,4,2,5,6,7][affinity[id]];
 return n===0?'surge/sunset.webp':'dawn/arena'+n+'.webp'
}
function openFolio({id,seen,t,s,f,i,bg,jump}){
 const location=habitat(id)||(starters.includes(id)?'Bellhaven workshop':'Follow the island trails');
 const title=seen?names[id]:'Unknown';
 const pose=seen&&id>=109&&!voiceRedrawn(id)&&!hasStrikePose(id)?'<button class="voice" aria-label="Hear call" onclick="cry('+id+',true)">'+ico('sound')+'</button>':seen?'<img class="displayPose"'+(voiceRedrawn(id)?voiceTag(id,'attack'):'')+' alt="" src="'+attackArt(id)+'"><button class="changePose" aria-pressed="false" onclick="showPose(this,'+id+')">'+ico('volt')+(ev[id-1]&&id>9&&!voiceRedrawn(id)&&!hasStrikePose(id)?' Early sketch':' Attack pose')+'</button><button class="voice" aria-label="Hear call" onclick="cry('+id+',true)">'+ico('sound')+'</button>':'';
 const demo=seen&&!motionLow?'<button class="demoStride" onclick="guideStride(this,'+id+')">'+ico('run')+' See movement</button>':'';
 const related=ancestry(id);
 const familyLine=bloomIndex[id]?longStrip(id):id>=109&&id<=111?owlLine(id,true):related.length===1?'':'<div class="familyChain">'+related.map((k,j)=>
  (j?'<span><b>Lv. '+ev[k-1]+'</b></span>':'')+'<button class="'+(k===id?'selected ':'')+(bookSeen(k)?'':'unknown')+'" onclick="entry('+k+',true)" aria-pressed="'+(k===id)+'">'+img(k,'','')+'<small>'+(bookSeen(k)?names[k]:bookId(k))+'</small></button>').join('')+'</div>';
 const watch=bellCoast()&&mode==='map'?ferryStops.findIndex(p=>p.id===id):-1;
 if(watch>=0)jump+=btn('Field notes · '+ferryTime(watch),'fieldNotes('+watch+')','small sea');
 const record=id===50&&S.flags.orisonFreed?ico('note')+' Sang together':bookOwn(id)?ico('check')+' Befriended':seen?'Seen':'Undiscovered';
 const movesLink=seen?btn(ico('note')+' View moves','bookMoves('+id+')','primary wide'):'';
 const extra=f&&S.crests<i?'<small>Unlock this route with the '+areas[i-1].crest+' Crest.</small>':'';
 const info='<article class="folioBody"><div class="folioName"><h2>'+title+'</h2><b>'+bookId(id)+'</b></div><div class="folioMeta">'+type(t)+'<span>'+record+'</span></div>'+
 '<p>'+(seen?lore[id]:'Encounter this wildling to record its name and story.')+'</p>'+(seen?instrumentPanel(id):'')+familyLine+
 '<div class="folioButtons">'+movesLink+guideRise(id)+(id<=9&&seen?btn('Starter forms','starterLook('+id+')','sea'):'')+(secretId(id)&&bookOwn(id)?btn("Crowned form","crownedView("+id+")","sea"):"")+jump+(onMainland()&&starBases(S.i).includes(id)?btn('Local habitat','coastChart('+(starBases(S.i)[0]===id?3:starBases(S.i).at(-1)===id?4:5)+')','small sea'):'')+'</div><div class="folioWhere"><b>'+ico('map')+' Habitat</b><p>'+location+'</p>'+extra+'</div>'+
 '<small>Strong against '+wins[t].map(n=>types[n]).join(' and ')+'.</small></article>';
 modal('Field guide','<div class="folio"><div class="entryScene '+(seen?'':'unknown')+'" style="background-image:url('+bg+')">'+img(id,'resting','')+pose+demo+'</div>'+info+'</div>',()=>guideUI(true))
}
function bookMoves(id){
 if(!bookSeen(id))return;
 const m=[...S.team,...S.reserve].find(q=>q.id===id)||{id,metAs:id};
 const rows=learn(m).filter(([k])=>!/^s\d/.test(k)||k==='s'+id||bookSeen(+k.slice(1))).map(([k,lv])=>{
  const skill=moves[k],isSignature=k==='s'+id;
  const hint=isSignature?'Signature':/^s\d/.test(k)?'Earlier form':'Lv. '+lv;
  return '<div class="folioSkill"><span>'+hint+'</span><div><b>'+skill.name+'</b><small>'+(skill.p?skill.p+' power • ':'')+(fxInfo[skill.fx]||'Direct hit')+'</small></div>'+type(skill.t)+'</div>'
 });
 modal(names[id]+' • Moves','<div class="stack"><small>Moves for '+(m.lv?name(m):'a wild '+names[id])+'. Change equipped moves in Party.</small>'+rows.join('')+btn('Back to guide entry','entry('+id+',true)','primary')+'</div>',()=>entry(id,true))
}
// Project the melody along the actual trajectory so its notes travel with the hit.
function drawStave(z,pos,p,fade,r,col){
 z.save();z.globalAlpha=.83*fade;z.shadowBlur=7;z.shadowColor='#ffb827';
 const lo=Math.max(0,p-.72),gap=Math.min(5,r*.062);
 for(let n=-2;n<=2;n++){
  z.beginPath();
  for(let i=0;i<=24;i++){
   const v=lo+(p-lo)*i/24,[x,y]=pos(v,Math.sin(v*9)*15);
   z.lineTo(x,y+n*gap*Math.sin(v*Math.PI))
  }
  z.strokeStyle=n===0?'#fff8ba':'#ffdc82';z.lineWidth=n===0?1.4:.8;z.stroke()
 }
 for(let j=1;j<=5;j++){
  const v=p-j*.124;if(v<=0)break;
  const [x,y]=pos(v,Math.sin(v*9)*15);z.save();z.translate(x,y+(j%3-1)*gap);z.rotate(-.34);
  z.fillStyle=j%2?'#fffbe6':col;z.beginPath();z.ellipse(0,0,gap*1.18,gap*.83,0,0,Math.PI*2);z.fill();
  z.fillRect(gap*.78,-gap*3.2,1.7,gap*3.2);z.fillRect(gap*.8,-gap*3.2,gap*1.33,2);z.restore()
 }
 z.restore()
}

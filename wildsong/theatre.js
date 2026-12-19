'use strict';
// Opening phrase, tempo, and counter-melody for each island Keeper.
const keeperParts=[
 ['Wings over the bay',163,[0,4,7,14,12,7,11,16],[5,9,12,16,14,12,9,7]],
 ['The turning tide',194,[0,7,10,14,17,14,10,7],[-2,5,9,12,15,12,9,5]],
 ['At the anvil',128,[0,0,7,0,12,7,3,7],[-5,2,2,7,10,7,5,2]],
 ['Heartwood grove',187,[0,3,7,12,7,3,5,7],[3,7,10,15,10,7,5,2]],
 ['Live current',116,[0,12,7,15,0,12,17,7],[2,14,7,10,2,14,9,5]],
 ['Beneath the glacier',176,[0,12,19,14,7,15,10,7],[-3,9,16,12,5,9,14,12]],
 ['The quiet hour',206,[0,7,3,10,2,7,-2,5],[-5,2,7,10,3,0,-2,-5]],
 ['Light the sky',139,[0,4,7,12,16,19,14,12],[5,9,12,17,21,17,16,14]]
];
function keeperScore(i){
 const [,tempo,a,b]=keeperParts[i];
 return [a,b,a.map((n,j)=>n+(j%2?5:0)),[b[0],...b.slice(1).reverse()]]
}
function entranceMusic(){
 if(B.kind!=='gym'&&B.kind!=='returnHall')return song([294,349,440,587]);
 if(!musicOnlyOff)song(keeperParts[fieldId()][2].slice(0,5).map(n=>[220,247,196,175,233,208,185,262][fieldId()]*2**(n/12)),.036)
}
function battleWeather(){
 if(B.shower)return 'rain';
 if(B.kind==='gym'&&S.i===0)return 'wind';
 return skyHere()
}
function battleScene(){
 const field=$('field'),sky=battleWeather(),air=$('stageAir');
 if(air.dataset.sky!==sky){
  air.dataset.sky=sky;
  const count=sky==='still'?0:motionLow?8:sky==='rain'?36:18;
  air.innerHTML=Array.from({length:count},(_,k)=>'<i style="--x:'+((k*37+11)%102)+'%;--y:'+((k*47+6)%98)+'%;--d:-'+(k*1.31%7)+'s;--s:'+(1+k%4*.21)+'"></i>').join('')
 }
 field.classList.toggle('stageStill',!!motionLow);
 if(legendFight()){
  const m=opponent(),warning=!B.them.stun&&heavyTurn();
  field.dataset.legend=warning?'strike':m.hp<=maxhp(m)/2?'ebb':'rise';
  field.style.setProperty('--tideInk',accents[affinity[m.id]])
 }else delete field.dataset.legend;
 field.classList.toggle('lastStand',B.foes.length>1&&B.index===B.foes.length-1);
 for(const [id,m] of [['friend',ally()],['enemy',opponent()]]){
  const el=$(id),low=m.hp/maxhp(m)<.28;
  el.dataset.mood=low?'tired':m.heart?['watch','spring','rest','look','spring','lift'][m.heart.trait]:['look','spring','lift','watch'][m.id%4];
  const mark=B.scuffs?.[id],base=$('scar'+id);
  const stamp=mark?[mark.t,mark.count,!!mark.hard].join('-'):'';
  if(base.dataset.stamp!==stamp){
   base.innerHTML=mark?groundMark(mark.t,mark.count,mark.hard):'';
   base.dataset.stamp=stamp
  }
 }
}
function groundMark(t,n,hard=false){
 if(hard)return brokenGround(t,n);
 const ink=accents[t],crack=[2,5,6,8].includes(t);
 const pattern=crack?'<path d="M6 30 32 23 29 18 55 20 64 8 82 14 110 4M55 20 70 23 64 29 94 36M32 23 18 10 5 12" stroke="#241936" stroke-width="6"/><path d="M7 30 32 23 29 18 55 20 64 8 82 14 110 4M55 20 70 23 64 29 94 36" stroke="'+ink+'" stroke-width="1.7"/>':
  '<ellipse cx="58" cy="22" rx="47" ry="14" stroke="'+ink+'" stroke-width="2"/><ellipse cx="60" cy="23" rx="32" ry="8" stroke="#fff9"/>';
 return '<svg viewBox="0 0 120 42" aria-hidden="true" style="width:'+(60+n*10)+'%;opacity:'+(n*.1+.55)+'"><g fill="none">'+pattern+'</g></svg>'
}
function strikeMark(own,m){
 const target=own?'enemy':'friend';
 B.scuffs??={};
 const prior=B.scuffs[target],count=Math.min(4,1+(prior?.count||0));
 const hard=!!(m.finale||own&&B.powered||!own&&heavyTurn()||prior?.hard||count>=3);
 B.scuffs[target]={t:m.t,count,hard};
 if(hard&&!motionLow&&!quick)scatterStones(target,m.t,count)
}
// Pan only the stage. HP, commands and the turn forecast never move.
function followMove(own,heavy){
 if(motionLow||quick)return;
 const plane=$('duelPlane'),d=own?1:-1;
 if(!plane?.animate)return;
 plane.animate([{transform:'none'},{transform:'scale(1.035) translateX('+d*1.1+'%)',offset:.29},
  {transform:'scale('+(heavy?1.095:1.055)+') translateX('+(-d*1.85)+'%)',offset:.53},{transform:'none'}],{duration:635,easing:'ease-in-out'})
}
// The last fighter can enter during a free swap. Stop only that fighter's
// introduction before measuring the next attack, preserving other effects.
let lastEntrance=null;
function endLastPartner(){
 if(!lastEntrance)return;
 lastEntrance.animation?.cancel?.();lastEntrance.intro.remove();lastEntrance=null
}
function lastPartner(own=false){
 const id=own?'friend':'enemy',m=own?ally():opponent();
 if(motionLow||quick)return;
 const intro=document.createElement('div');
 intro.className='finalCallout';intro.style.setProperty('--light',accents[affinity[m.id]]);
 intro.innerHTML='<small>'+(own?'Your last partner':'Last partner')+'</small><b>'+name(m)+'</b>';
 endLastPartner();
 $('field').append(intro);
 const art=$(id).querySelector?.('.fightTravel')||$(id);
 const animation=animate(art,[{scale:.68,opacity:.25},{scale:1.12,opacity:1,offset:.56},{scale:1,opacity:1}],605);
 lastEntrance={animation,intro};
 setTimeout(()=>{if(lastEntrance?.intro===intro)endLastPartner()},1100);
 song(own?[392,494,587,784]:[196,294,392,587],.035)
}
// Each signature is keyed to the move, even if an evolved partner uses an older
// signature. The shape follows its effect, with the species setting flight and spin.
function signatureStrike(z,id,x,y,r,phase){
 if(mythicArt(id))return mythicImpact(z,id,x,y,r,phase);
 if([3,6,9].includes(id))return firstImpact(z,id,x,y,r,phase);
 if(phase<=0||phase>=1||!moves['s'+id])return;
 const m=moves['s'+id],ink=accents[m.t],n=4+id%7,p=1-(1-phase)**3,turn=id*2.4+phase*(id%2?-1:1)*(1.4+id%11*.12);
 z.save();z.translate(x,y);z.scale(r,r);z.rotate(turn);z.globalAlpha=Math.min(1,phase*7,(1-phase)*2.3);z.globalCompositeOperation='lighter';
 z.strokeStyle=ink;z.lineWidth=.024;z.lineCap='round';
 for(let k=0;k<n;k++){
  z.rotate(2*Math.PI/n);
  z.beginPath();
  if(['drain','mend','guard'].includes(m.fx)){
   const d=1.32-p;z.ellipse(d,0,.16,.065,phase*4,0,2*Math.PI);
   z.moveTo(d,0);z.quadraticCurveTo(d+.26,.38,d+.5,.14)
  }else if(['swift','lucky','hex','purge'].includes(m.fx)){
   z.moveTo(.1,-.24);z.quadraticCurveTo(.56,p*.66,1.47*p,.16);z.lineTo(.72*p,-.04)
  }else if(['slow','burn','stun'].includes(m.fx)){
   z.moveTo(.14,0);z.lineTo(.66*p,-.22);z.lineTo(.63*p,.08);z.lineTo(1.22*p,-.1)
  }else{
   z.moveTo(.1,0);z.lineTo(p,.14);z.lineTo(1.43*p,0);z.lineTo(p,-.14);z.closePath()
  }
  z.stroke();z.fillStyle=ink+'4d';z.fill()
 }
 z.restore()
}

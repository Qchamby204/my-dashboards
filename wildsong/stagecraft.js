'use strict';
// All choreography is sampled from elapsed time. The animation never owns a
// battle transition, rolls a random number, or waits for an image to decode.
// Attack sound follows the same launch and contact frames as the artwork.
// These samples are unpitched. Music and creature cries run independently.
const battleSfx=(()=>{
 const hit=(part,duration,level,delay=0,bend=0)=>seaScore.fx(part,0,duration,level,delay,bend);
 const materials=['block','sand','clash','water','sand','clash','block','anvil','sand','anvil'];
 function launch(type,heavy,melee=false){
  hit(type===3?'water':'sand',heavy?.235:.133,heavy?.067:.045,0,melee?-8:6);
  if(melee)hit('block',.075,.046)
 }
 function impact(type,heavy,blocked){
  if(blocked){
   hit('block',.088,.078);hit('anvil',.135,.043,.014,-4);return
  }
  hit('drum',heavy?.23:.131,heavy?.109:.064,0,heavy?-7:-3);
  hit(materials[type]||'block',heavy?.205:.125,heavy?.074:.05,.008,-5);
  if(heavy)hit('sand',.21,.048,.054,-9)
 }
 function rise(){
  hit('sand',.31,.072,0,9);hit('drum',.23,.077,.086,-5)
 }
 function settle(){hit('block',.091,.057,0,-4)}
 return {launch,impact,rise,settle}
})();
const phrase=v=>Math.max(0,Math.min(1,v)),circleTurn=Math.PI*2;
function glowDisc(z,x,y,r,colour){
 if(r<=0)return;
 const g=z.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#ffffef');g.addColorStop(.18,colour+'eb');g.addColorStop(1,colour+'00');
 z.fillStyle=g;z.fillRect(x-r,y-r,r*2,r*2)
}
function songStar(z,x,y,r,a,ink){
 z.save();z.translate(x,y);z.rotate(a);z.beginPath();
 for(let i=0;i<8;i++){
  const d=i%2?r*.21:r;z.lineTo(d*Math.cos(i*Math.PI/4),d*Math.sin(i*Math.PI/4))
 }
 z.closePath();z.fillStyle=ink;z.fill();z.restore()
}
// Local coordinates are in units of one fighter radius.
function codaImpact(z,t,id,p,blocked){
 const ink=blocked?'#ffdc76':accents[t],deep=blocked?'#ed761c':cols[t],wave=1-(1-p)**3;
 z.save();z.globalAlpha*=Math.min(1,p*16,(1-p)*2.2);z.lineCap='round';
 glowDisc(z,0,0,1.5*(1-p)+.1,ink);
 z.strokeStyle='#fff7c9';z.lineWidth=.038;
 z.beginPath();z.arc(0,0,.24+1.37*wave,0,circleTurn);z.stroke();
 if(blocked){
  z.save();z.scale(.87+.12*wave,.87+.12*wave);z.lineJoin='round';
  z.beginPath();z.moveTo(0,-1.08);z.lineTo(.91,-.72);z.quadraticCurveTo(.94,.54,0,1.11);
  z.quadraticCurveTo(-.94,.54,-.91,-.72);z.closePath();z.fillStyle='#fcaf3144';z.fill();
  z.strokeStyle=ink;z.lineWidth=.15;z.stroke();z.strokeStyle='#fffce4';z.lineWidth=.06;z.stroke();
  songStar(z,0,-.14,.55,0,'#fffade');z.restore()
 }else{
  z.save();z.scale(.38+.84*wave,.38+.84*wave);
  const n=[6,8,10,5,4,7,7,6,3,8][t],spin=[0,.37,-.25,.54,-1.3,0,0,-.26,.88,.26][t];
  const g=z.createLinearGradient(0,0,0,-1.44);
  g.addColorStop(0,deep+'93');g.addColorStop(.61,ink+'ee');g.addColorStop(1,'#fffde8');
  z.rotate(p*spin+(t===6?0:(id%5)*.071));
  for(let k=0;k<n;k++){
   z.save();z.rotate(t===6?(k-3)*.31:circleTurn*k/n);z.fillStyle=g;z.strokeStyle='#fffcea';z.lineWidth=.023;z.beginPath();
   switch(t){
    case 1: // A flower opens in two layers, then sheds its leaves.
     z.moveTo(0,-.16);z.bezierCurveTo(-.62,-.83,-.09,-1.05,.04,-1.58);
     z.bezierCurveTo(.52,-1.06,.29,-.45,0,-.16);z.fill();z.stroke();
     z.beginPath();z.moveTo(0,-.3);z.quadraticCurveTo(-.06,-.65,.05,-1.22);z.stroke();
     z.rotate(.39);z.fillStyle='#ffe5ab';z.beginPath();z.ellipse(0,-.5,.09,.29,0,0,circleTurn);z.fill();break;
    case 2:
     z.moveTo(0,-.15);z.bezierCurveTo(-.58,-.54,.25,-1.03,-.15,-1.72+(k%2)*.46);
     z.quadraticCurveTo(.28,-1.3,.19,-.77);z.lineTo(.37,-.94);z.quadraticCurveTo(.47,-.4,0,-.15);
     z.fill();z.stroke();z.beginPath();z.ellipse(.06,-.52,.075,.35,.12,0,circleTurn);z.fillStyle='#fff284';z.fill();break;
    case 3: // Curl the white lip back inside each breaking wave.
     z.moveTo(-.42,-.24);z.bezierCurveTo(-.63,-1.58,.62,-1.79,.75,-1.08);
     z.bezierCurveTo(.52,-1.26,.14,-1.12,.34,-.64);z.lineTo(.05,-.24);z.fill();z.stroke();
     z.lineWidth=.052;z.beginPath();z.arc(.39,-1.05,.26,-2.4,.73);z.stroke();
     for(let j=0;j<6;j++){z.beginPath();z.arc(.52-j*.13,-1.5+.025*(j-2)**2,.025+j%3*.018,0,circleTurn);z.fillStyle='#efffff';z.fill()}break;
    case 4:
     z.moveTo(-.68,.06);z.bezierCurveTo(-1.92,-1.93,.94,-2.03,1.33,-.56);
     z.bezierCurveTo(.44,-1.78,-1.28,-1.22,-.68,.06);z.fill();z.stroke();break;
    case 5:
     z.moveTo(0,-.12);z.lineTo(-.2,-.74);z.lineTo(.04,-.7);z.lineTo(-.31,-1.76+rd(k,id)*.53);
     z.lineTo(.29,-.52);z.lineTo(.04,-.54);z.closePath();z.fill();z.stroke();break;
    case 6:{
     const h=1.78-Math.abs(k-3)*.21+rd(k,id)*.23;
     z.translate(0,.63);z.moveTo(-.2,0);z.lineTo(-.2,-h);z.lineTo(.07,-h-.2);z.lineTo(.22,-h);z.lineTo(.19,0);z.fill();z.stroke();
     z.fillStyle='#6d443cc9';z.beginPath();z.moveTo(.07,-h-.17);z.lineTo(.18,-h);z.lineTo(.18,0);z.lineTo(.03,0);z.fill();break
    }
    case 7:
     z.moveTo(0,0);z.lineTo(0,-1.63);
     for(const sign of [-1,1])for(let j=0;j<3;j++){z.moveTo(0,-.45-j*.26);z.lineTo(.33*sign,-.78-j*.26)}
     z.strokeStyle=ink;z.lineWidth=.108;z.stroke();z.strokeStyle='#ffffff';z.lineWidth=.042;z.stroke();
     songStar(z,0,-1.55,.24,0,'#fffcef');break;
    case 8:
     z.arc(0,0,1.39,-2.7,-.26);z.quadraticCurveTo(.08,-.74,-1.26,-.6);z.fill();z.stroke();
     songStar(z,.9,-.77,.23,p,'#ffe4b7');break;
    default:
     z.fillStyle=['#fffac6','#ffc0cb','#8eefff','#ffd06b'][k%4];z.moveTo(0,-.22);z.lineTo(-.127,-.83);z.lineTo(0,k%2?-1.21:-1.9);
     z.lineTo(.127,-.83);z.closePath();z.fill();z.stroke()
   }
   z.restore()
  }
  z.restore()
 }
 for(let k=0;k<32;k++){
  const a=rd(k,id)*circleTurn,d=(.9+rd(id,k)*1.6)*wave,x=d*Math.cos(a),y=d*Math.sin(a)+p*p*.51;
  if(k%3===0)songStar(z,x,y,.05+rd(k,12)*.13,p*2,'#fff9d4');
  else{z.beginPath();z.ellipse(x,y,.045,.03+.12*rd(k,23),a+1.57,0,circleTurn);z.fillStyle=k%2?ink:'#fffdeb';z.fill()}
 }
 z.restore()
}
// A Finale's first third is a diagonal, illustrated cut-in. It draws the
// already-decoded attack cel once per frame with its native aspect intact.
// The rail edges open and the scene reveals the attacker at release.
function cutIn(z,s,v){
 if(s.onSet)return; // The camera already gives the finisher its own shot.
 const {w,h,t,id,d,art}=s;
 if(!art?.naturalWidth||!art.naturalHeight||v<=0||v>=.4)return;
 const e=phrase(v/.081),away=phrase((v-.226)/.174);
 const reveal=(1-(1-e)**3)*(1-away*away);
 const size=Math.min(w*.79,h*.91),mid=h*.545,band=Math.min(h*.286,size*.36)*reveal;
 const slope=Math.min(h*.089,w*.084);
 const ink=accents[t],dark=cols[t];
 z.save();z.translate(w*.5,mid);z.scale(d,1);
 z.globalAlpha=phrase(reveal*3);
 z.save();
 z.beginPath();z.moveTo(-w*.55,slope-band*.86);z.lineTo(w*.55,-slope-band);
 z.lineTo(w*.55,-slope+band*.82);z.lineTo(-w*.55,slope+band);z.closePath();
 z.fillStyle='#07132c';z.fill();z.lineJoin='bevel';z.lineWidth=6;z.strokeStyle=dark;z.stroke();
 z.lineWidth=2.1;z.strokeStyle=ink;z.stroke();z.clip();
 const g=z.createLinearGradient(-w*.54,0,w*.49,0);
 g.addColorStop(0,dark);g.addColorStop(.53,'#1b2347');g.addColorStop(1,ink+'b0');
 z.fillStyle=g;z.fillRect(-w*.53,-h*.5,1.06*w,h);
 for(let j=0;j<51;j++){
  const y=(rd(j,id)-.5)*(band*2.12+slope*2),ratio=(rd(3,j)+v*1.3)%1;
  const x=w*(.9-ratio*1.8),height=Math.max(.71,h*.013*rd(j,19)**3);
  z.beginPath();z.moveTo(x,y);z.lineTo(x-w*.47,y+slope*.88-height);
  z.lineTo(x-w*.42,y+slope*.79+height);z.closePath();
  z.fillStyle=j%5===0?'#fffabc96':j%3===0?ink+'9e':'#0c164858';z.fill()
 }
 // Keep wide wings and low-set faces visible outside the slanted banner.
 const ratio=Math.min(size/art.naturalWidth,h*.635/art.naturalHeight);
 const iw=ratio*art.naturalWidth,ih=ratio*art.naturalHeight;
 const dx=-((1-e)**2)*w*.44+(v-.205)*w*.31+away*away*w*.25;
 glowDisc(z,dx,0,size*.51,ink);
 for(let j=0;j<9;j++){
  const x=(rd(j,id)-.5)*w,y=(rd(j,16)-.5)*band*2;
  battleCoda.shard(z,t,x-v*size*.46,y,size*(.024+rd(j,14)*.029),-.23)
 }
 z.restore();
 // All atlas art faces left. Let the silhouette cross the edge of the banner.
 z.globalAlpha=phrase((reveal-.12)*1.6);
 z.shadowColor='#071023c9';z.shadowBlur=Math.min(14,size*.024);z.shadowOffsetY=size*.012;
 z.scale(-1,1);
 z.drawImage(art,-dx-iw*.5,-ih*.5,iw,ih);
 z.restore()
}
function paintFinale(z,s,v){
 if(v<=0||v>=1)return;
 const {x0,y0,x1,y1,w,h,r,t,id,blocked}=s,ink=accents[t];
 const charge=phrase(v/.25),u=phrase((v-.25)/.34),p=phrase((v-.59)/.41);
 z.save();if(!s.onSet){z.fillStyle='rgba(5,10,40,'+.46*charge*(1-p)+')';z.fillRect(0,0,w,h)}
 z.lineCap='round';z.lineJoin='round';
 battleCoda.focus(z,s,phrase((v-.11)/.87),true);
 if(v<.48){
  // Begin with this species' signature. Its element carries the answer.
  signatureStrike(z,id,x0,y0,r*.77,v/.48);
  z.save();z.translate(x0,y0);z.scale(r,r);z.globalAlpha=charge*phrase((.48-v)*5);
  z.rotate(v*2+id);z.strokeStyle=ink;z.lineWidth=.024;
  for(let k=0;k<8;k++){
   z.rotate(Math.PI/4);z.beginPath();z.arc(0,0,1.05+.47*charge,0,.64);z.stroke();
   songStar(z,1.05+.47*charge,0,k%2?.075:.21,v*3,k%2?ink:'#fff8c5')
  }
  glowDisc(z,0,0,charge*.7,ink);z.restore()
 }
 // Each of the 19 alternate-form wildlings has its own path and impact.
 // A blocked attack always shows the shared defensive barrier instead.
 if(!blocked&&hasCoilPose(id)){
  const paint=id>=276||id===49||id===50?starStrike:primalStrike;
  paint(z,s,v);
  cutIn(z,s,v);
  z.restore();return
 }
 if(u>0&&p<.42)battleCoda.flight(z,s,u,p,r*1.17,true);
 if(blocked)battleCoda.barrier(z,s,(v-.59)/.41,r*.88);
 if(p>0){
  battleCoda.impact(z,s,p,r,true);
  z.save();z.translate(x1,y1);z.scale(r,r);codaImpact(z,t,id,p,blocked);z.restore()
 }
 cutIn(z,s,v);
 z.restore()
}
async function playFinale(own,m,blocked,exhibit=null){
 const src=$(own?'friend':'enemy'),dst=$(own?'enemy':'friend'),d=own?1:-1;
 const id=exhibit?.id??(own?ally():opponent()).id,t=m.t??affinity[id],battle=B;
 if(!src?.getBoundingClientRect||!dst?.getBoundingClientRect)return;
 const field=$('field').getBoundingClientRect();
 const a=battleMotion.anchor(src.getBoundingClientRect(),field),b=battleMotion.anchor(dst.getBoundingClientRect(),field);
 const w=field.width,h=field.height,res=Math.min(1.5,devicePixelRatio,Math.sqrt(1350000/(w*h)));
 if(!w||!h||!a.size||!b.size)return;
 const performer=src.querySelector?.('.actor');
 const alt=surgeActive(performer);
 const contact=src.querySelector?.(alt?'.surgeAttack':'.attackPose');
 const art=contact?.naturalWidth?contact:src.querySelector?.(alt&&mythicArt(id)?'.mythRadiance':'.idle');
 const kind=['beam','spiral','beam','wave','spiral','bolt','lob','lob','spiral','beam'][t];
 const spec={onSet:typeof setpiece!=='undefined'&&setpiece.live,w,h,x0:a.x,y0:a.y,x1:b.x-(blocked?d*b.size*.37:0),y1:b.y,
  r:Math.max(24,Math.min(b.size*.46,145)),t,id,blocked,m:{t},kind,d,art,heavy:true,a,b};
 const token=seq;
 const canvas=document.createElement('canvas');canvas.className='castEffect';canvas.width=w*res;canvas.height=h*res;
 const z=canvas.getContext('2d');if(!z)return;z.scale(res,res);$('vfx').append(canvas);
 const start=performance.now();
 function play(now){
  const v=(now-start)/1320;
  if(v>=1||!canvas.isConnected||B!==battle||motionLow||token!==seq){canvas.remove();return}
  z.clearRect(0,0,w,h);paintFinale(z,spec,v);requestAnimationFrame(play)
 }
 battleCoda.pan(spec,true);requestAnimationFrame(play);playStride(src,id,d,strideFor(id),950,1.13);
 battleSfx.launch(t,true);
 await wait(780);
 if(B!==battle||token!==seq||!canvas.isConnected)return;
 battleSfx.impact(t,true,blocked);
 if(!motionLow){
  const target=exhibit?.targetId??(own?opponent():ally()).id;
  if(dst.querySelector?.('.fightTravel')?.animate)battleMotion.respond(dst,target,spec);
  else animate(dst,recoilFrames(target,d,true,blocked),blocked?240:365)
 }
}
// Ground damage belongs to a side of the arena. Switching leaves the mark
// in place. A restored battle redraws the exact chips without playing a hit.
function brokenGround(t,n){
 const ink=accents[t],deep=cols[t];
 let paths='',chips='';
 for(let i=0;i<6+n;i++){
  const a=circleTurn*i/(6+n),x=Math.cos(a),y=Math.sin(a),d=38+rd(i,t)*18;
  const dx=x*d,dy=y*d*.31;
  paths+='M60 23l'+(dx*.46)+' '+(dy*.45)+'l'+(dx*.15-y*6)+' '+(dy*.18+x*3)+'L'+(60+dx)+' '+(23+dy);
  chips+='<g transform="translate('+(60+x*(d+2))+' '+(23+y*d*.34)+') rotate('+(rd(t,i)*85-42)+')"><path d="M-5 1 -2 -4 4 -2 5 2 0 4Z" fill="'+deep+'" stroke="#221a33"/><path d="M-5 1 -2 -4 4 -2 0 0Z" fill="'+ink+'"/></g>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 120 46" width="100%" fill="none"><ellipse cx="60" cy="23" rx="53" ry="17" fill="#140e2d9e" stroke="'+deep+'" stroke-width="3"/><ellipse cx="60" cy="23" rx="40" ry="11" fill="'+deep+'90" stroke="'+ink+'" opacity=".8"/><path d="'+paths+'" stroke="#150f25" stroke-width="4"/><path d="'+paths+'" stroke="'+ink+'" stroke-width="1.5"/>'+chips+'</svg>'
}
function scatterStones(target,t,count){
 const f=$(target);
 if(!f.getBoundingClientRect||typeof requestAnimationFrame!=='function')return;
 const box=f.getBoundingClientRect(),plane=$('vfx').getBoundingClientRect();
 for(let j=0;j<6+count;j++){
  const chip=document.createElement('i'),u=rd(j,t+count),side=j%2?-1:1;
  const x=box.left+box.width*(.5+side*.18)-plane.left,y=box.bottom-plane.top-box.height*.11;
  chip.className='stageChip';chip.style.cssText='left:'+x+'px;top:'+y+'px;--ink:'+accents[t]+';--deep:'+cols[t]+';width:'+(4+u*8)+'px';
  $('vfx').append(chip);
  const frames=Array.from({length:11},(_,k)=>{
   const q=k/10,dx=side*box.width*(.22+rd(j,8)*.4)*q,dy=box.height*(q*q-q)*(.57+1.27*u)+q*8;
   return {transform:'translate('+dx+'px,'+dy+'px) rotate('+(360*q*side+47*j)+'deg)',opacity:Math.min(1,(1-q)*4)}
  });
  const anim=chip.animate(frames,{duration:435+235*u,easing:'linear'});
  anim.onfinish=anim.oncancel=()=>chip.remove()
 }
}
function familyStrip(family,id){
 const seen=family.slice(0,family.indexOf(id)+1);
 return '<div class="familyStrip"><div>'+seen.map(i=>img(i)).join('<i></i>')+'</div><span><small>Surge</small>'+codaTitle(id)+'</span></div>'
}

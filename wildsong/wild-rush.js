'use strict';
// Fight card, Cup, trials and story combat all draw the same timed move.
// Neither the image loader nor the animation owns a battle transition.
const wildRush=(()=>{
 const sheets=new Map(),middle=id=>id===2||id===5||id===8;
 const feature=id=>middle(id)||hasCoilPose(id);
 function paths(id,alt=false){
  if(middle(id))return [wildlingSrc(id),'rushes/'+id+'-low.webp','rushes/'+id+'.webp',attackArt(id)];
  if(hasCoilPose(id))return [alt?(finalStarter(id)?awakeImg(id):radianceArt(id)):wildlingSrc(id),
   coilArt(id,alt),'rushes/'+id+(alt?'':'-plain')+'.webp',attackArt(id,alt)];
  if(ascendantArt.has(id))return [wildlingSrc(id),coilArt(id),null,attackArt(id)];
  if(id>=10&&id<=speciesTotal)return [wildlingSrc(id),'presence/'+id+'.webp',null,attackArt(id)];
  return null
 }
 function warm(id,alt=false){
  if(quick||motionLow||typeof requestAnimationFrame!=='function'||typeof Image==='undefined')return;
  if(starters.includes(id))return firstStrikes.warm(id);
  const key=alt?-id:id;
  if(sheets.has(key)){
   // Keep a repeatedly used partner hot even while meeting new species.
   const row=sheets.get(key);sheets.delete(key);sheets.set(key,row);return row
  }
  const list=paths(id,alt);if(!list)return;
  const row=list.map(url=>url?artLoad(url):null);
  sheets.set(key,row);
  // Retain eight recent pose sets (including separate normal/alternate
  // forms). Active casts already own their frames; eviction only releases
  // this warm-cache reference. The offline worker retains original bytes.
  if(sheets.size>8)sheets.delete(sheets.keys().next().value);
  for(const img of row)if(img)img.onerror=()=>{if(sheets.get(key)===row)sheets.delete(key)};
  return row
 }
 const colour=(s)=>s.alt&&mythicArt(s.id)?mythSeals[s.id][2]:s.alt&&s.id===6?'#4de2ff':accents[s.t];
 function floor(z,s,p,r,v){
  const lift=phrase((p.ground-p.y)/r);
  z.save();z.translate(p.x,p.ground);z.scale(r*(.51-lift*.25),r*.085);
  const shade=z.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#101025b0');shade.addColorStop(1,'#10102500');
  z.fillStyle=shade;z.fillRect(-1,-1,2,2);
  const q=v<.5?v/.285:(v-.798)/.2;
  if(q>0&&q<1){
   z.globalAlpha=(1-q)*.9;z.lineWidth=.037;z.strokeStyle=colour(s);
   z.beginPath();z.arc(0,0,.39+q*.97,0,circleTurn);z.stroke()
  }
  z.restore()
 }
 // Travel uses the actual pose on this frame. The small light trails trace
 // earlier positions on the very same arc and do not require a frame buffer.
 function slipstream(z,s,p,r,v){
  if(v<.18||v>.85)return;
  const alpha=phrase((v-.18)*6)*phrase((.85-v)*6);
  const ink=colour(s);
  const points=[];
  for(let j=0;j<=8;j++)points.push(j===8?p:specialMotion(s,Math.max(.02,v-.165+j*.020625)));
  const length=Math.hypot(points[0].x-p.x,points[0].y-p.y);
  if(length<r*.045)return;
  z.save();z.globalAlpha*=.84*alpha*phrase(length/(r*.26));
  for(const band of [-1,0,1]){
   const point=(k,w)=>[points[k].x-s.d*r*(.12+.035*band),points[k].y-r*(.387+.165*band+w+.032*Math.sin(4*k/8+17*v+band))];
   for(let k=1;k<9;k++){
    z.beginPath();z.moveTo(...point(k-1,0));z.lineTo(...point(k,0));
    z.lineWidth=r*.076*k/8;z.strokeStyle=ink+'87';z.stroke();
    z.lineWidth=r*.019*k/8;z.strokeStyle='#fffee2';z.stroke()
   }
  }
  z.restore()
 }
 function inkActor(z,s,p,r,frames,v){
  const f=frames[p.n],tile=p.n===1&&!feature(s.id)&&!ascendantArt.has(s.id),q=tile?2:1;
  const sw=(f.naturalWidth||f.width)/q,sh=(f.naturalHeight||f.height)/q;
  const k=r*.975/Math.max(sw,sh),ww=sw*k,hh=sh*k;
  z.save();z.translate(p.x,p.y-hh/2);z.rotate(p.rot);z.scale(-s.d,1);
  if(typeof creatureMotion!=='undefined')creatureMotion.draw(z,f,tile?sw:0,tile?sh:0,sw,sh,-ww/2,-hh/2,ww,hh,s.id,1+v*1900,p.n===3?'strike':p.n===1?'coil':'idle',1.15);
  else z.drawImage(f,tile?sw:0,tile?sh:0,sw,sh,-ww/2,-hh/2,ww,hh);
  z.restore()
 }
 function paint(z,s,v,frames){
  const special=feature(s.id),p=special?specialMotion(s,v):lineStrikes.pose(s,v);
  const r=s.a.size*(p.scale??1),{a,b,d,w,h,id,t,blocked}=s;
  const head=p.y-r*.45,hit=b.x-d*b.size*(blocked?.37:.035),factor=special?.27:.17;
  const effect={...s,x0:a.x,y0:a.y,x1:hit,y1:b.y,r:Math.min(b.size*.465,h*.25,162),m:{t},art:frames[3]};
  z.save();z.lineCap='round';z.lineJoin='round';
  if(!s.onSet){z.fillStyle='rgba(4,11,41,'+factor*phrase(v*4)*phrase(4-4*v)+')';z.fillRect(0,0,w,h)}
  if(special||s.finale)battleCoda.focus(z,effect,phrase((v-.117)/.862),true);
  if(!s.onSet)floor(z,s,p,r,v);
  if(special){
   if(!s.onSet)slipstream(z,s,p,r,v);
   if(v<.38){
    const q=v/.38;
    z.save();z.globalAlpha=.76*Math.sin(Math.PI*q);glowDisc(z,p.x,head,r*(.48+q*.24),colour(s));
    for(let k=0;k<13;k++){
     const theta=k*2.4+q*1.17;
     songStar(z,p.x+r*(.8-.45*q)*Math.cos(theta),head+r*(.58-.25*q)*Math.sin(theta),r*(k%3?.018:.046),theta,k%2?'#fffac7':colour(s))
    }
    z.restore()
   }
   if(middle(id))cubStrike(z,s,p,v,false)
  }else lineStrikes.paint(z,s,v,p,'behind');
  // On a 3D set the figure itself performs. Only the effects are drawn here.
  if(!s.onSet)inkActor(z,s,p,r,frames,v);
  if(!special)lineStrikes.paint(z,s,v,p,'front');
  else{
   if(middle(id))cubStrike(z,s,p,v,true);
   else{
    // Fire from the launch point. This keeps the impact on the same pixel
    // as the target during airborne attacks and reflected battles.
    const ranged=[49,50,51,54,123,132,141,277,279,281].includes(id);
    if(ranged){effect.x0=p.x+d*r*.21;effect.y0=head}
    if(id===49||id===50||id>=276)starStrike(z,effect,v);
    else primalStrike(z,effect,v)
   }
   if(blocked)battleCoda.barrier(z,effect,(v-.59)/.41,b.size*.43)
  }
  if(s.finale)cutIn(z,effect,v*1.57);
  z.restore()
 }
 function play(own,id,target,blocked,heavy,finale=false){
  if(motionLow||quick||typeof requestAnimationFrame!=='function')return;
  if(starters.includes(id))return finale?undefined:firstStrikes.play(own,id,target,blocked,heavy);
  const src=$(own?'friend':'enemy'),dst=$(own?'enemy':'friend');
  if(!src?.getBoundingClientRect||!dst?.getBoundingClientRect)return;
  const alt=hasCoilPose(id)&&surgeActive(src.querySelector('.actor'));
  const frames=warm(id,alt);
  if(!frames?.every(f=>!f||f.naturalWidth&&f.naturalHeight))return;
  const field=$('field'),box=field.getBoundingClientRect(),w=box.width,h=box.height;
  const a=battleMotion.anchor(src.getBoundingClientRect(),box),b=battleMotion.anchor(dst.getBoundingClientRect(),box);
  if(!w||!h||!a.size||!b.size)return;
  const d=own?1:-1,t=affinity[id],melee=lineStrikes.melee(id)||[2,3,5,6,8,9,52,53,276,278,280,282].includes(id);
  const s={onSet:typeof setpiece!=='undefined'&&setpiece.live,id,w,h,t,a,b,d,alt,blocked,heavy,finale,melee,kind:melee?'vault':t===3?'wave':'cast'};
  const layer=document.createElement('canvas'),res=Math.min(1.75,devicePixelRatio,Math.sqrt(1540000/(w*h)));
  layer.className='castEffect';layer.width=w*res;layer.height=h*res;
  const z=layer.getContext('2d');if(!z?.drawImage)return;
  z.scale(res,res);
  const token=seq,battle=B,start=performance.now(),duration=heavy||feature(id)||finale?1320:930;
  const live=()=>B===battle&&token===seq&&src.isConnected&&layer.isConnected&&!motionLow&&!quick;
  let done=false;
  function end(){
   if(done)return;done=true;
   if(src.strikeLayer===layer){delete src.strikeLayer;src.classList.remove('castingFirst')}
   layer.remove()
  }
  function frame(now){
   const v=phrase((now-start)/duration);
   if(!live()||v>=1){end();return}
   try{z.clearRect(0,0,w,h);paint(z,s,v,frames)}
   catch(err){end();throw err}
   requestAnimationFrame(frame)
  }
  $('vfx').append(layer);src.strikeLayer=layer;src.classList.add('castingFirst');
  frame(start);
  if(duration===1320)battleCoda.pan(s,true);
  battleSfx.launch(t,heavy,melee);
  setTimeout(end,duration+80);
  return wait(.59*duration).then(()=>{
   if(!live())return;
   battleMotion.respond(dst,target,s);
   battleSfx.impact(t,heavy,blocked)
  })
 }
 // Reuse the battle code for the Gallery. Aim towards the free half of
 // the picture and let the selected pose resume at the end of the move.
 function preview(frame,btn,id){
  if(!frame?.classList?.contains?.('firstScene')||motionLow||quick)return false;
  const canvas=frame.querySelector('.firstSpark'),z=canvas?.getContext('2d');
  if(!z||!canvas.clientWidth||!canvas.clientHeight)return false;
  const alt=hasCoilPose(id)&&frame.querySelector('.firstStrike')?.getAttribute('src')===attackArt(id,true);
  const frames=warm(id,alt);
  if(!frames?.every(f=>!f||f.naturalWidth&&f.naturalHeight))return false;
  const res=Math.min(2,devicePixelRatio),w=canvas.width=Math.round(canvas.clientWidth*res),h=canvas.height=Math.round(canvas.clientHeight*res);
  const unit=Math.min(w*.65,h*.83),size=unit*.53;
  const a={x:w*.6,y:h*.945-unit*.455,floor:h*.945,size:unit};
  const b={x:Math.max(w*.16,size*.48),y:h*.53,floor:h*.89,size};
  const shot={id,w,h,a,b,alt,t:affinity[id],blocked:false,heavy:true,d:-1};
  const starter=starters.includes(id);
  let start,called=false;
  const reset=()=>{
   z.clearRect(0,0,w,h);
   frame.classList.remove('rushPlay');btn.disabled=false
  };
  function sample(now){
   start??=now;
   const v=phrase((now-start)/1480);
   if(!frame.isConnected||motionLow||quick||v>=1){reset();return}
   if(!called&&v>.247){cry(id);called=true}
   z.clearRect(0,0,w,h);
   try{if(starter)firstStrikes.paint(z,shot,v,frames);else paint(z,shot,v,frames)}
   catch(err){reset();throw err}
   requestAnimationFrame(sample)
  }
  btn.disabled=true;frame.classList.add('rushPlay');
  sample(performance.now());return true
 }
 return {paths,warm,paint,play,feature,preview}
})();

'use strict';

// Three attacks performed by the starters themselves. A signature that an
// evolution kept still uses the evolved fighter's own body and move rig.
const firstStrikes=(()=>{
 const sheets=new Map(),tau=2*Math.PI,pi=Math.PI;
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const ramp=(t,a,b)=>smooth((t-a)/(b-a)),arc=x=>4*x*(1-x);
 const palette={
  1:['#204826','#4caf3b','#b7f437','#fffabc'],
  4:['#791224','#f13717','#ffac0b','#fffccb'],
  7:['#103f9c','#009de2','#45f9fe','#f8fffb']
 };
 function warm(id){
  if(!palette[id]||motionLow||quick||typeof Image==='undefined')return;
  if(!sheets.has(id))sheets.set(id,[0,1,2].map(i=>artLoad('strikes/'+id+'-'+i+'.webp')));
  return sheets.get(id)
 }
 function pose(s,v){
  const {id,d,w,a,b,blocked}=s,r=a.size;
  const air=clamp((v-.16)/.43),recover=clamp((v-.655)/.287);
  const gone=ramp(v,.16,.59)-ramp(v,.655,.94);
  const reach=Math.max(0,Math.abs(b.x-a.x)-b.size*(blocked?.76:.55));
  let x=a.x,y=a.floor,n=0,rot=0,ground=a.floor;
  if(id===4){
   x+=d*reach*gone;
   ground+=gone*(b.floor-a.floor);
   y=ground-r*(.31*arc(air)+.215*arc(recover))+gone*(r-b.size)*.41;
   // The middle drawing is upside down. Continue rotating in the same
   // direction until both hind paws come forward together.
   if(v>.148&&v<.44){n=1;rot=tau*(smooth((v-.148)/.292)-.5)}
   else if(v>=.44&&v<.775){n=2;rot=.13-.26*ramp(v,.44,.59)}
   else if(v>=.775&&v<.90){n=1;rot=pi+.3}
  }else if(id===1){
   const hop=clamp((v-.16)/.272);
   x+=d*.12*r*(ramp(v,.18,.413)-ramp(v,.70,.92));
   y-=r*(.147*arc(hop)+.04*arc(recover));
   n=v<.136||v>.84?0:v<.312?1:2;
   rot=n===2?-.23+.29*ramp(v,.32,.446):0
  }else{
   const jump=clamp((v-.13)/.749);
   x+=d*.087*r*arc(jump);
   y-=r*.27*arc(jump);n=v<.13||v>=.875?0:v<.355||v>.74?1:2;
   rot=(-.33+.62*ramp(v,.297,.443)-.29*ramp(v,.48,.78))*arc(jump)
  }
  return {x:Math.min(w-r*.39,Math.max(r*.39,x)),y,ground,n,rot:rot*d}
 }
 function paint(z,s,v,frames){
  const {a,b,w,h,id,d,blocked}=s,actor=pose(s,v),r=a.size;
  const [deep,body,light,white]=palette[id],f=clamp((v-.59)/.41);
  const hit=b.x-(blocked?.37:.04)*b.size*d;
  const up=(v-.59)/.41;
  const flare=(x,y,size,col,alpha=1)=>{
   if(size<=0||alpha<=0)return;
   z.save();z.globalAlpha*=clamp(alpha);glowDisc(z,x,y,size,col);z.restore()
  };
  function line(path,col,width){
   z.lineWidth=width;z.strokeStyle=col;z.beginPath();
   path.forEach(([x,y],j)=>j?z.lineTo(x,y):z.moveTo(x,y));z.stroke()
  }
  function ring(x,y,size,alpha,col,width,sy=.26){
   if(size<=0||alpha<=0)return;
   z.save();z.globalAlpha*=clamp(alpha);z.strokeStyle=col;z.lineWidth=width;
   z.beginPath();z.ellipse(x,y,size,size*sy,0,0,tau);z.stroke();z.restore()
  }
  function petal(x,y,len,angle,col){
   z.save();z.translate(x,y);z.rotate(angle);z.scale(len,len);
   z.beginPath();z.moveTo(-1,0);z.quadraticCurveTo(.31,-.85,1,0);z.quadraticCurveTo(-.24,.96,-1,0);z.fillStyle=col;z.fill();
   line([[-.95,0],[.53,-.055]],white,.067);z.restore()
  }
  z.save();z.lineCap='round';z.lineJoin='round';
  // Lift the contrast behind the subject without obscuring the landscape.
  const dim=clamp(3*v)*clamp(3-3*v);
  if(!s.onSet){
  z.save();z.globalAlpha*=dim*.31;z.fillStyle='#081336';z.fillRect(0,0,w,h);z.restore();
  const lift=clamp((actor.ground-actor.y)/r);
  z.save();z.translate(actor.x,actor.ground);z.scale(r*(.5-lift*.34),r*.087);
  const shade=z.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#11122aba');shade.addColorStop(1,'#11122a00');
  z.fillStyle=shade;z.fillRect(-1,-1,2,2);z.restore()
  }
  if(v<.35){
   const u=v/.35;
   ring(a.x,a.floor,r*u*.67,1-u,white,r*.012);
   for(let j=0;j<11;j++){
    const m=j*2.4,dist=r*(.14+.36*(1-u));
    songStar(z,a.x+dist*Math.cos(m),a.floor-r*.32+dist*Math.sin(m),r*.027*Math.sin(pi*u),m+u,light)
   }
  }
  const epic=typeof epics!=='undefined'&&epics.has(id);
  if(id===1&&v>=.37&&v<.95&&!epic){
   // A line of shoots opens from the stamp point towards the target.
   for(let j=0;j<9;j++){
    const k=j/8,u=clamp((v-.37-.22*k)/.326);if(u===0||u===1)continue;
    const x=a.x+(hit-a.x)*(.36+.64*k),y=a.floor+(b.floor-a.floor)*(.36+.64*k);
    const l=b.size*(.19+.41*k)*ramp(u,0,.33)*(1-ramp(u,.69,1));
    const flip=j%2?1:-1;
    z.save();z.translate(x,y);z.scale(l*d,l);
    z.beginPath();z.moveTo(-.16,0);z.bezierCurveTo(.1,-.32,-.43,-.57,.36,-1);
    z.bezierCurveTo(-.03,-.51,.32,-.31,.06,0);z.closePath();z.strokeStyle=deep;z.lineWidth=.05;z.stroke();z.fillStyle=body;z.fill();
    petal(.14*flip,-.44,.28,-flip*.66,light);petal(.11,-.71,.22,-.95,'#f6fc5c');
    z.restore();ring(x,y,l*.5,1-u,light,.009*r)
   }
  }
  if(id===4&&v>.155&&v<.78&&!epic){
   // Streamers follow the actual parabolic kick trajectory, even on a
   // portrait stage where the fighters are at different elevations.
   const heat=ramp(v,.155,.34)*(1-ramp(v,.59,.78));
   for(let band=-1;band<=1;band++){
    const ps=[];
    for(let j=0;j<=16;j++){
     const q=j/16,p=pose(s,Math.max(.15,Math.min(.59,v)-.285*(1-q)));
     const x=p.x+d*r*(q-.94)*.37,y=p.y-r*(.48+band*.14+.043*Math.sin(13*q+32*v));
     ps.push([x,y]);
     if(j&&heat>0){
      const path=ps.slice(-2);
      line(path,body,Math.max(.4,r*.21*q*heat));line(path,light,Math.max(.35,r*.12*q*heat));
      if(!band)line(path,white,Math.max(.27,r*.064*q*heat))
     }
     if(!(j%3))flare(x,y,r*.19*heat,light,.48)
    }
   }
   const rot=v*16;
   for(let j=0;j<3;j++){
    const a=rot+j*tau/3;
    z.beginPath();z.arc(actor.x,actor.y-r*.44,r*.53,a,a+1.7);
    z.strokeStyle=light;z.lineWidth=Math.max(.4,r*.049*heat);z.stroke()
   }
  }
  if(id===7&&v>.338&&v<.84&&!epic){
   const q=clamp((v-.338)/.252);
   const startX=a.x+d*r*.3,startY=a.floor-r*.47;
   for(let band=-1;band<=1;band++){
    const rows=[];
    for(let j=0;j<=28;j++){
     const u=q*j/28,theta=12*u-25*v+band*.91,amp=r*(.071+u*.05);
     const px=startX+(hit-startX)*u,py=startY+(b.y-startY)*u-arc(u)*r*.19+Math.cos(theta)*amp;
     rows.push([px,py]);
     if(j>0&&u>0){
      const drop=clamp((.84-v)*5)*(.25+.55*u+.55*j/28)*r;
      line(rows.slice(-2),band?'#0499e4ce':'#1775d8',drop*.125);
      line(rows.slice(-2),band?light:white,drop*.052);
      if(j%5===1)ring(px,py,drop*.093,.89,white,r*.008,1)
     }
    }
   }
  }
  // Paint each newly drawn body at its own centre of mass.
  const frame=frames[actor.n],unit=r*[.95,.90,.94][actor.n]/Math.max(frame.width,frame.height);
  const iw=frame.width*unit,ih=frame.height*unit;
  if(!s.onSet){z.save();z.translate(actor.x,actor.y-ih*.5);z.rotate(actor.rot);z.scale(-d,1);
  if(typeof creatureMotion!=='undefined')creatureMotion.draw(z,frame,0,0,frame.width,frame.height,-iw*.5,-ih*.5,iw,ih,id,1+v*1900,actor.n===2?'strike':actor.n===1?'coil':'idle',1.1);
  else z.drawImage(frame,-iw*.5,-ih*.5,iw,ih);z.restore()}
  if(blocked)battleCoda.barrier(z,s,up,r*.42);
  if(epic)epics.starter(z,s,v);
  else if(f>0&&f<1){
   const surge=Math.sin(pi*Math.sqrt(f)),R=b.size*(blocked?.32:.54);
   flare(hit,b.y,R*.94*(1-f),light,1-f);
   ring(hit,b.y,R*(1-(1-f)**3),1-f,white,R*.047*(1-f),.92);
   for(let j=0;j<21;j++){
    const angle=j*2.4+id,dist=R*(.45+rd(j,id))*(1-(1-f)**3);
    const x=hit+Math.cos(angle)*dist,y=b.y+Math.sin(angle)*dist+.42*R*f*f;
    const size=R*surge*(.043+rd(id,j)*.126),col=j%3===0?white:light;
    if(blocked||j%4===0)songStar(z,x,y,size,f*5+angle,blocked?'#95fffe':col);
    else if(id===1)petal(x,y,size,angle+f*4,j%2?'#7eff52':'#ffdf54');
    else if(id===7){
     ring(x,y,size,.91,'#89f9ff',size*.22,1);flare(x-size*.3,y-size*.4,size*.37,white)
    }else{
     const tail=[x-Math.cos(angle)*size*2.3,y-Math.sin(angle)*size*2.3];
     line([tail,[x,y]],body,size*.85);line([tail,[x,y]],col,size*.48)
    }
   }
  }
  z.restore()
 }
 function play(own,id,target,blocked,heavy){
  if(!palette[id]||motionLow||quick||typeof requestAnimationFrame!=='function')return;
  const frames=warm(id);
  if(!frames?.every(img=>img?.naturalWidth&&img.naturalHeight))return;
  const src=$(own?'friend':'enemy'),dst=$(own?'enemy':'friend');
  if(!src?.getBoundingClientRect||!dst?.getBoundingClientRect)return;
  const field=$('field'),box=field.getBoundingClientRect(),w=box.width,h=box.height;
  const a=battleMotion.anchor(src.getBoundingClientRect(),box),b=battleMotion.anchor(dst.getBoundingClientRect(),box);
  if(!w||!h||!a.size||!b.size)return;
  const d=own?1:-1,shot={onSet:typeof setpiece!=='undefined'&&setpiece.live,id,w,h,a,b,d,blocked,heavy,kind:id===4?'vault':id===7?'wave':'roots',melee:id===4};
  const layer=document.createElement('canvas'),res=Math.min(1.75,devicePixelRatio,Math.sqrt(1520000/(w*h)));
  layer.className='castEffect';layer.width=w*res;layer.height=h*res;
  const z=layer.getContext('2d');
  if(!z?.drawImage)return;
  z.scale(res,res);
  const token=seq,start=performance.now(),duration=heavy?1320:950;
  const live=()=>seq===token&&layer.isConnected&&src.isConnected&&!motionLow&&!quick;
  let stopped=false;
  function end(){
   if(stopped)return;stopped=true;
   if(src.strikeLayer===layer){delete src.strikeLayer;src.classList.remove('castingFirst')}
   layer.remove()
  }
  function step(now){
   const v=clamp((now-start)/duration);
   if(!live()||v>=1){end();return}
   try{z.clearRect(0,0,w,h);paint(z,shot,v,frames)}
   catch(err){end();throw err}
   requestAnimationFrame(step)
  }
  $('vfx').append(layer);src.strikeLayer=layer;src.classList.add('castingFirst');
  step(start);
  if(heavy)battleCoda.pan(shot,true);
  battleSfx.launch(affinity[id],heavy,shot.melee);
  // Return control at contact as with the other battle rigs. Detached
  // scenes own their cleanup, never the next scene's actor with the same ID.
  setTimeout(end,duration+60);
  return wait(duration*.59).then(()=>{
   if(!live())return;
   battleMotion.respond(dst,target,shot);
   battleSfx.impact(affinity[id],heavy,blocked)
  })
 }
 return {warm,paint,play,pose}
})();

'use strict';

// Baked into the same terrain sections as the shore. Each wet edge owns its
// own woodwork. A dry approach or adjacent deck is always open for travel.
const bridgeArt=(()=>{
 // Deck glaze, stringer, lit edge, post inlay and water reflection.
 const finishes=[
  ['#ffb54d17','#693328','#ffcb70','#24859c','#94f1de'],
  ['#fce2a44d','#125956','#7ffadd','#fe7547','#effff2'],
  ['#4120358c','#452134','#fd7641','#ffca49','#ffb64d'],
  ['#58331e39','#295a38','#bccb68','#ffe267','#b4f9c8'],
  ['#75412475','#393348','#ffb637','#59fcff','#9ce6ff'],
  ['#92bbe480','#435776','#dcfdff','#53c9ed','#e6fcff'],
  ['#2f16468a','#493767','#e2b6ff','#53faea','#a78afe'],
  ['#ffc65f3d','#92392b','#ffe284','#ee6a32','#fbe5a9']
 ];
 function oval(z,x,y,w,h,colour){
  z.fillStyle=colour;z.beginPath();z.ellipse(x,y,w,h,0,0,Math.PI*2);z.fill()
 }
 function deck(z,x,y,stain,across){
  z.save();
  if(across){z.translate(R,0);z.rotate(Math.PI/2)}
  const u=across?y:x,v=across?x:y;
  // Align grain and plank seams over the whole width. On a broad wharf
  // use planks up to five tiles long, staggering the joints by row.
  const beam=n=>terrain(across?x:x+n,across?y+n:y)==='=';
  let a=0,b=0;
  while(a<5&&beam(-a-1))a++;
  while(b<5&&beam(b+1))b++;
  if(a+b>=5){a=((u+2*v)%5+5)%5;b=4-a}
  const w=504/(a+b+1);
  if(townArt.timber){
   const row=((v*3+Math.floor(rd(u-a,39)*4))%12+12)%12;
   z.drawImage(townArt.timber,a*w,row*36,w,108,0,0,R,R)
  }else{
   z.fillStyle='#a95831';z.fillRect(0,0,R,R);
   for(let n=0;n<3;n++){
    const top=n*R/3;
    z.fillStyle='#ed9c4d';z.fillRect(0,top,R,7);
    z.fillStyle='#ffd589';z.fillRect(0,top,R,1.5);
    oval(z,8+rd(u,v+n)*16,top+4,5,.7,'#7f352c7a')
   }
  }
  z.fillStyle=stain;z.fillRect(0,0,R,R);
  for(let j=0;j<3;j++){
   const at=j*R/3;
   z.fillStyle='#321526bf';z.fillRect(0,at,R,1);
   z.fillStyle='#ffe7ad8a';z.fillRect(0,at+1,R,.72)
  }
  z.restore()
 }
 // Positive local Y is inland. Tangents advance along the screen, so
 // neighbouring half-spans meet even if drawn into different sections.
 function rail(z,x,y,i,dx,dy){
  const [,wood,light,gem,foam]=finishes[i],vertical=!!dx;
  const iron=i===2||i===4||i===7;
  const next=d=>{
   const u=x+(vertical?0:d),v=y+(vertical?d:0);
   return terrain(u,v)==='='&&terrain(u+dx,v+dy)==='~'
  };
  const before=next(-1),after=next(1);
  z.save();z.transform(vertical?0:1,vertical?1:0,-dx,-dy,dx>0?R:0,dy>0?R:0);
  function bar(v,h,colour){
   z.fillStyle=colour;z.fillRect(0,v,R,h)
  }
  // Contact shadow, a recessed pier, then the rim of the deck.
  const front=dy===1,depth=front?7:dx>0?3.5:1.5;
  const shadow=z.createLinearGradient(0,-depth-9,0,0);
  shadow.addColorStop(0,'#0e275200');shadow.addColorStop(.77,'#111a397f');
  bar(-depth-9,depth+9,shadow);
  bar(-depth-1,depth+2,'#261832');
  bar(-depth+.25,depth,wood);
  if(front)bar(-3.25,1.1,'#f084434a');
  const centre=R/2;
  z.fillStyle='#172039a8';z.fillRect(centre-3.2,-depth-4,6.4,depth+5);
  z.fillStyle='#472531';z.fillRect(centre-2.6,-depth-2.5,5.2,depth+4);
  z.fillStyle='#f8935899';z.fillRect(centre-2.2,-depth-2.4,1.1,depth+2);
  oval(z,centre,-depth-3.45,5.6,.65,foam+'bb');
  const lip=z.createLinearGradient(0,0,0,7);
  lip.addColorStop(0,'#241330ad');lip.addColorStop(1,'#43213700');
  bar(0,7,lip);
  bar(0,3.2,'#271832');bar(.55,2,wood);bar(1.7,.85,light);
  if(i===5)bar(.7,1.9,'#fffdfa');
  // Short stretches finish in brass shoes instead of bending around an
  // open landing. The cable is fixed between the post and each shoe.
  const high=vertical?.15:front?5:-3.8;
  const sag=iron?0:vertical?-1.65:front?-2.8:2.8;
  for(let d of [-1,1]){
   const link=d<0?before:after;
   const end=centre+(link?16:13)*d;
   const edge=link?high+sag:1.3;
   z.beginPath();z.moveTo(centre,high);
   z.quadraticCurveTo((centre+end)/2,edge,end,edge);
   z.strokeStyle='#321e30';z.lineWidth=iron?3:2.4;z.stroke();
   z.strokeStyle=light;z.lineWidth=iron?1.55:1.15;z.stroke();
   if(!link){
    z.fillStyle='#412136';z.fillRect(end-1.8,-.3,3.6,3.7);
    z.fillStyle='#ffd283';z.fillRect(end-1.05,.3,2.1,2.2)
   }
  }
  // Hang paired swallowtails out over the water on the grand crossings.
  // Keep them off the narrower walks and every approach to a junction.
  if(vertical&&before&&after&&y%4===0&&terrain(x-dx,y)==='='){
   z.save();z.translate(centre,0);
   z.beginPath();z.moveTo(-4,0);z.lineTo(-4,-15);z.lineTo(0,-11);
   z.lineTo(4,-15);z.lineTo(4,0);z.closePath();
   z.lineWidth=1.7;z.strokeStyle='#3c1c32';z.stroke();
   z.fillStyle=gem;z.fill();
   z.strokeStyle='#fff1b4';z.lineWidth=1.15;
   z.beginPath();z.moveTo(-3,-10);z.lineTo(0,-7.5);z.lineTo(3,-10);z.stroke();
   z.fillStyle='#ffdb78';z.fillRect(-5,-4,10,1.6);
   z.restore()
  }
  z.restore();
  // Caps stay upright on the screen, even on bridges running east-west.
  const a=vertical?(dx>0?R:0):centre,b=vertical?centre:front?R-5:-3.8;
  oval(z,a+1,b+4,5,3,'#0d173776');
  z.fillStyle='#27182d';z.fillRect(a-3.3,b,6.6,4.7);
  z.fillStyle=wood;z.fillRect(a-2.4,b,4.8,4);
  z.fillStyle=light;z.fillRect(a-2.3,b,.9,4);
  oval(z,a,b+.3,4,3.5,'#281831');oval(z,a,b-.32,3.45,2.9,light);
  oval(z,a,b-.22,2.5,2.05,wood);oval(z,a,b-.5,1.6,1.35,gem);
  oval(z,a-.55,b-1,.8,.55,'#ffffe9')
 }
 // Two shallow treads meet a dirt road, including the half-tile of
 // softened verge where the trail curves into its landing.
 function landing(z,i,edge){
  const [,wood,light,gem]=finishes[i];
  z.save();z.translate(R/2,R/2);z.rotate(edge*Math.PI/2);z.translate(-R/2,-R/2);
  z.fillStyle='#261b3066';z.fillRect(.3,-10.2,R-.6,12);
  for(const a of [0,1]){
   const y=a*4.6-9.3;
   z.fillStyle=wood;z.fillRect(0,y,R,4.9);
   z.fillStyle=light;z.fillRect(.45,y+.15,R-.9,3.3);
   z.fillStyle='#3820384a';z.fillRect(.45,y+1.1,R-.9,2.3);
   for(const x of [2.5,R-2.5]){
    oval(z,x,y+1.9,1.45,1.4,wood);oval(z,x,y+1.7,.99,.93,gem)
   }
  }
  z.restore()
 }
 function paint(z,x,y,i){
  const north=terrain(x,y-1),south=terrain(x,y+1),west=terrain(x-1,y),east=terrain(x+1,y);
  // Drive the orientation from the open span, preserving its end caps.
  const across=north!=='='&&south!=='='&&(west==='='||east==='=');
  z.save();z.translate(x*R,y*R);
  deck(z,x,y,finishes[i][0],across);
  if(north===':')landing(z,i,0);
  if(east===':')landing(z,i,1);
  if(south===':')landing(z,i,2);
  if(west===':')landing(z,i,3);
  if(north==='~')rail(z,x,y,i,0,-1);
  if(west==='~')rail(z,x,y,i,-1,0);
  if(east==='~')rail(z,x,y,i,1,0);
  if(south==='~')rail(z,x,y,i,0,1);
  z.restore()
 }
 return {paint}
})();

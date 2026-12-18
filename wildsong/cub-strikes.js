'use strict';
// Bramblin, Blazorn and Rillotl are the middle of the three starter lines.
// Each carries an element from its first attack into a different movement.
function cubStrike(z,s,actor,v,front){
 if(v<.125||v>.994)return;
 const {a,b,id,d,blocked,t}=s,r=a.size,pi=Math.PI,tau=pi*2;
 const span=(lo,hi)=>phrase((v-lo)/(hi-lo)),arc=u=>4*u*(1-u),ease=u=>1-(1-u)**3;
 const x=b.x-d*b.size*(blocked?.37:.03),y=b.y;
 const move=span(.18,.59),after=span(.59,.994),ink=accents[t];
 const tint=id===2?'#256322':id===5?'#d91a17':'#0452b3',gleam=id===2?'#ffec79':id===5?'#ffdc49':'#b5ffff';
 function pearl(X,Y,size,k){
  if(size<.001)return;
  const g=z.createRadialGradient(X-size*.26,Y-size*.42,0,X,Y,size);
  g.addColorStop(0,'#ffffff');g.addColorStop(.34,'#fff7fb');g.addColorStop(.58,k%2?'#ffbcef':'#74efff');g.addColorStop(.84,'#4281de');g.addColorStop(1,'#f9ffff');
  z.fillStyle=g;z.beginPath();z.arc(X,Y,size,0,tau);z.fill();
  songStar(z,X-size*.49,Y-size*.55,size*.55,v,'#ffffff')
 }
 function blade(X,Y,len,angle,body,light){
  if(len<.01)return;
  z.save();z.translate(X,Y);z.rotate(angle);z.scale(len,len);
  z.beginPath();z.moveTo(0,0);z.bezierCurveTo(.16,-.24,.65,-.31,1,-.19);
  z.bezierCurveTo(.68,-.13,.24,.248,0,0);
  z.fillStyle=body;z.lineWidth=.025;z.strokeStyle=tint;z.stroke();z.fill();
  z.beginPath();z.moveTo(0,0);z.quadraticCurveTo(.46,-.14,.90,-.17);z.strokeStyle=light;z.lineWidth=.042;z.stroke();z.restore()
 }
 z.save();z.lineJoin='round';z.lineCap='round';
 if(!front){
  if(id===2){
   // Two thorny branches braid along the ground under each bound.
   for(const sign of [-1,1]){
    for(let j=0;j<26;j++){
     const k=j/25,age=phrase((v-.19-.40*k)/.37),grow=Math.sin(pi*age)**.6;
     if(grow<.01)continue;
     const h=b.size*(.125+.53*k**3)*grow;
     const pos=u=>[a.x+(x-a.x)*u,a.floor+(b.floor-a.floor)*u+r*(.045*sign*Math.sin(18*u)-.026)];
     const [X,Y]=pos(k);
     z.beginPath();z.moveTo(X,Y);z.lineTo(...pos(Math.min(1,k+.04)));
     z.strokeStyle=tint;z.lineWidth=r*.046*grow;z.stroke();
     z.strokeStyle='#9edc2d';z.lineWidth=r*.025*grow;z.stroke();
     if(j%3!==(sign===1?1:2))continue;
     blade(X,Y,h,-pi*.43+.36*sign,'#84d622','#fcfa72');
     blade(X,Y-.24*h,.48*h,sign===1?-.43:3.94,'#20a342','#bcff89');
     if(age>.31)songStar(z,X,Y-h*.83,h*.14,v*3,'#fff6af')
    }
   }
  }else if(id===5){
   // The outside feathers unfold first, then fold into the descending claw.
   const flap=span(.145,.38)*(1-span(.47,.735));
   z.save();z.translate(actor.x,actor.y-r*.31);z.scale(-d,1);
   for(const far of [true,false]){
    for(let j=0;j<8;j++){
     const k=j/7,size=r*(far?.91:1.04)*(1-.37*k)*flap;
     const angle=-1.39+k*.922+.7*span(.31,.611)+(far?-.52:0);
     blade(0,0,size,angle,'#fc3406','#ffcd0e');
     blade(0,0,size*.81,angle+.06,'#ff9906','#ffffbe');
     if(size>.02)glowDisc(z,size*.93*Math.cos(angle-.18),size*.93*Math.sin(angle-.18),.096*size,'#ff8616')
    }
   }
   z.restore()
  }else{
   // A double wake. Each pearl drops back into the wave that threw it.
   for(const side of [-1,1]){
    for(let j=0;j<=34;j++){
     const k=j/34,age=phrase((v-.135-k*.455)/.31);
     if(age===0||age===1)continue;
     const amp=arc(age);
     const position=u=>[a.x+(x-a.x)*u,a.floor+(b.floor-a.floor)*u-r*(.158+.116*Math.sin(13*u+side*1.68-v*3.42))*amp];
     const [X,Y]=position(k);
     z.beginPath();z.moveTo(X,Y);z.lineTo(...position(Math.min(k+.031,1)));
     z.strokeStyle='#0b8dec';z.lineWidth=r*.143*amp;z.stroke();
     z.strokeStyle=side===1?'#aaffff':'#40dfff';z.lineWidth=r*.076*amp;z.stroke();
     z.strokeStyle='#ffffff';z.lineWidth=r*.019*amp;z.stroke();
     if(j%5===0)pearl(X,Y-r*amp*(.084+rd(j,12)*.17),amp*r*.048,j)
    }
   }
  }
 }else{
  if(move>.31&&after<.48){
   // The near edge of the paw leads three curved slashes across the rival.
   const u=span(.437,.638),dim=span(.645,.78),size=b.size*(blocked?.29:.51);
   z.save();z.translate(x,y);z.scale(d*size,size);z.globalAlpha=phrase(u*3)*(1-dim);
   for(let j=-1;j<=1;j++){
    z.beginPath();z.moveTo(-1.1+j*.217,-1.06+dim*1.55);
    z.quadraticCurveTo(-.42+.88*u+j*.18,-.97+u*.51,.11+.57*u+j*.21,-1+u*1.73);
    z.lineWidth=.127;z.strokeStyle=tint;z.stroke();
    z.lineWidth=.092;z.strokeStyle=ink;z.stroke();
    z.lineWidth=.033;z.strokeStyle='#ffffdf';z.stroke()
   }
   z.restore()
  }
  if(after>0){
   const R=b.size*(blocked?.32:.62),dist=ease(after);
   glowDisc(z,x,y,R*(1-after)*.94,gleam);
   z.globalAlpha=1-after;
   for(let j=0;j<19;j++){
    const theta=j*2.4+id,delta=dist*R*(.51+rd(51,j));
    const X=x+Math.cos(theta)*delta,Y=y+Math.sin(theta)*delta+after**2*.35*R,size=R*arc(after)*(.037+.083*rd(97,j));
    if(j%4===0)songStar(z,X,Y,size*1.54,theta+v*3,'#ffffcf');
    else if(id===8)pearl(X,Y,size,j);
    else blade(X,Y,size*2.64,theta+(id===2?after*3:0),j%2?ink:gleam,'#fffde8')
   }
  }
 }
 z.restore()
}

'use strict';
// Draw from the striking animal towards its opponent, in units of the
// opponent's radius. The active point of each path reaches the body at .59.
// All trails and sprays sample the same clock, even on lost frames.
function primalStrike(z,s,v){
 if(v<=.21||v>=1)return;
 const {id,d,x0,y0,x1,y1,h}=s,R=Math.min(s.r,h*.235);
 if(!(R>0))return;
 const pi=Math.PI,tau=pi*2,{sin,cos}=Math,white='#ffffec';
 const clamp=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-clamp(x))**3;
 const u=clamp((v-.21)/.38),p=clamp((v-.59)/.41),wave=out(p*1.31);
 const X=(x1-x0)*d/R,Y=(y1-y0)/R;
 const headroom=Math.max(.5,Math.min(1.68,Math.min(y0,y1)/R-.39));
 // Pseudo-random values are fixed for the entire flight.
 const seed=k=>{const n=sin(k*87.41+id*31.36)*37951;return n-Math.floor(n)};
 const alpha=clamp(u*5)*clamp((1-p)*3),travel=alpha*clamp(1-4.4*p);
 z.save();z.translate(x0,y0);z.scale(d*R,R);
 z.globalAlpha=alpha;z.lineJoin='round';z.lineCap='round';
 function fill(c){z.fillStyle=c;z.fill()}
 function edge(c,w){z.lineWidth=w;z.strokeStyle=c;z.stroke()}
 function poly(c,...pts){
  z.beginPath();z.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)z.lineTo(pts[i],pts[i+1]);
  z.closePath();fill(c)
 }
 function orb(x,y,r,c,ry=r,a=0){
  z.beginPath();z.ellipse(x,y,r,ry,a,0,tau);fill(c)
 }
 function light(x,y,r,c){
  if(r<=0)return;
  const g=z.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,white);g.addColorStop(.16,c+'f0');g.addColorStop(.58,c+'63');g.addColorStop(1,c+'00');
  z.fillStyle=g;z.fillRect(x-r,y-r,r*2,r*2)
 }
 function tint(x,y,xx,yy,a,b,c){
  const g=z.createLinearGradient(x,y,xx,yy);
  g.addColorStop(0,a);g.addColorStop(.62,b);g.addColorStop(1,c);return g
 }
 function star(x,y,r,angle,c,n=4){
  z.beginPath();
  for(let j=0;j<2*n;j++){
   const a=angle+pi*j/n,b=j%2?r*.265:r;
   z.lineTo(x+b*cos(a),y+b*sin(a))
  }
  z.closePath();fill(c)
 }
 function loop(x,y,w,h,c,line=.026,a=0){
  z.beginPath();z.ellipse(x,y,w,h,a,0,tau);edge(c,line)
 }
 function curve(x,y,cx,cy,bx,by,color,width){
  z.beginPath();z.moveTo(x,y);z.quadraticCurveTo(cx,cy,bx,by);edge(color,width)
 }
 // Closed ribbons, including a bright leading edge. Thin strokes alone
 // disappear when the camera pulls back on a phone.
 function trail(path,t,span,width,base,hi){
  const a=Math.max(0,t-span);
  if(t<=a)return;
  const [x,y]=path(a),[xx,yy]=path(t);
  z.beginPath();z.moveTo(x,y);
  for(let j=1;j<=16;j++){
   const f=j/16,[sx,sy]=path(a+(t-a)*f);
   z.lineTo(sx,sy-width*f*(1-.22*f))
  }
  for(let j=16;j>=0;j--){
   const f=j/16,[sx,sy]=path(a+(t-a)*f);
   z.lineTo(sx,sy+width*f*.57)
  }
  z.closePath();fill(tint(x,y,xx,yy,base+'00',base,hi));
  z.beginPath();
  for(let j=0;j<=16;j++){
   const f=j/16,[sx,sy]=path(a+(t-a)*f);z.lineTo(sx,sy-width*f*.48)
  }
  edge(tint(x,y,xx,yy,hi+'00',hi,white),Math.min(.04,width*.37))
 }
 function leaf(x,y,a,r,base,hi){
  z.save();z.translate(x,y);z.rotate(a);z.scale(r,r);
  z.beginPath();z.moveTo(-.71,0);z.bezierCurveTo(-.18,-.77,.62,-.36,1,-.08);
  z.quadraticCurveTo(.03,.74,-.71,0);fill(base);
  z.beginPath();z.moveTo(-.71,0);z.bezierCurveTo(-.18,-.77,.62,-.36,1,-.08);z.closePath();fill(hi);
  curve(-.69,0,.32,-.12,.77,-.07,white,.037);z.restore()
 }
 function pearl(x,y,r){
  const g=z.createRadialGradient(x-r*.34,y-r*.43,0,x,y,r);
  g.addColorStop(0,white);g.addColorStop(.25,'#faffff');g.addColorStop(.52,'#ffcce5');
  g.addColorStop(.77,'#9c8ded');g.addColorStop(.96,'#5cdeff');g.addColorStop(1,white);
  orb(x,y,r,g);edge(white,.018);star(x-r*.36,y-r*.48,r*.47,.14,white)
 }
 function shard(x,y,a,r,base,hi){
  z.save();z.translate(x,y);z.rotate(a);z.scale(r,r);
  poly(base,-.4,0,0,-.29,1,0,0,.29);edge(white,.021);
  poly(hi,-.4,0,0,-.29,1,0);poly(white,-.32,0,0,-.06,.91,0);z.restore()
 }
 function feather(x,y,a,r,c){
  z.save();z.translate(x,y);z.rotate(a);z.scale(r,r);
  z.beginPath();z.moveTo(-.61,0);z.quadraticCurveTo(-.27,-.48,1,-.24);
  z.quadraticCurveTo(.76,-.03,.45,.04);z.lineTo(.19,.03);z.lineTo(.37,.092);
  z.quadraticCurveTo(-.2,.33,-.61,0);fill(c);edge('#f6ffff',.03);
  curve(-.86,.1,-.06,-.08,.85,-.214,white,.038);
  for(let k=0;k<4;k++)curve(k*.2-.51,.006-k*.026,k*.2-.4,.1,k*.2-.28,.13-k*.021,'#ffffffa0',.026);
  z.restore()
 }
 function lightning(x,y,xx,yy,k,r){
  z.beginPath();z.moveTo(x,y);
  for(let j=1;j<10;j++){
   const a=j/10,off=(seed(k*26+j+Math.floor(v*18))-.5)*r;
   z.lineTo(x+(xx-x)*a+off,y+(yy-y)*a+off*.47)
  }
  z.lineTo(xx,yy);edge('#685ed68f',.18);edge('#6eeeff',.081);edge(white,.035)
 }
 // Fragments begin at the impact and follow ballistic arcs, with a bias
 // in the direction of the hit. Local gravity varies with the material.
 function fragments(kind,c,n,gravity,scale=1){
  for(let j=0;j<n;j++){
   const a=seed(j)*tau,t=clamp(p*(1.03+seed(j+53)*.42)),r=scale*(.058+seed(j+37)*.13)*(1-t*t);
   if(r<.008)continue;
   const reach=(.48+seed(j+17)*2.29)*(1-(1-t)**2);
   const x=.29*t+reach*cos(a),y=reach*sin(a)+gravity*t*t-.56*t;
   if(kind==='petal')leaf(x,y,a+t*4,r,c,j%3?'#faffb7':'#ffcfec');
   else if(kind==='frost')shard(x,y,a+t*2,r*1.37,c,white);
   else if(kind==='star')star(x,y,r,a+t*2,j%2?white:c);
   else if(kind==='pearl'&&j%3===0)pearl(x,y,r*.8);
   else orb(x,y,r*.86,j%3?c:white,r*.27,a+gravity*t*.24)
  }
 }
 const inAir=u<1||p<.226;
 if(inAir){
  z.globalAlpha=travel;
  switch(id){
   case 3:{ // Two thorned shoots braid, then separate into an open blade.
    for(const side of [-1,1]){
     const path=t=>[X*t,Y*t+side*sin(pi*t)*(.53+.18*sin(t*tau*2-v*5))];
     trail(path,u,.87,.16,'#16815a','#dfff59');
     for(let j=0;j<8;j++){
      const t=u-.087*j,[x,y]=path(t);if(t<=0)break;
      const r=(.3-j*.021)*clamp(t*10);
      poly('#edf870',x-r*.62,y,x+r*.05,y+side*r,x+side*.02,y);
      leaf(x,y,side*(.46+t),r,'#148c54','#aff75c')
     }
    }
    const x=X*u,y=Y*u;light(x,y,.62,'#cdff78');
    for(let j=-1;j<=1;j++)leaf(x+.08,y,j*.52,.46,'#67b833','#fcffa6');break
   }
   case 6:{ // Three molten claws travel low and rake up through the target.
    const t=u**1.29;
    for(let k=-1;k<=1;k++){
     const path=f=>[X*f,Y*f+sin(pi*f)*(.43+k*.31)];
     trail(path,t,.74,.21,'#fc3014','#ffcf38');
     const [x,y]=path(t);light(x,y,.5,'#ff9f26');
     shard(x,y,-.31-k*.11,.44,'#ff6317','#ffeb71');
     for(let j=0;j<7;j++){
      const f=t-j*.052;if(f<0)break;
      const [a,b]=path(f);
      orb(a-.05,b-seed(17*k+j)*j*.068,.09-j*.009,j%2?'#ffd141':'#ff5d16',.027,-.61)
     }
    }break
   }
   case 9:{ // A breaking crest rolls over three rising bands of current.
    const x=X*u,y=Y*u+.22*sin(pi*u);
    for(let j=0;j<3;j++){
     const path=f=>[X*f,Y*f+(.21+j*.22)*sin(pi*f)+.08*sin(f*11-v*10)*sin(pi*f)];
     trail(path,u,.79,.28,['#0558b1','#178ed6','#06b7db'][j],'#8dfff9')
    }
    z.save();z.translate(x,y);z.scale(.3+.71*u,.3+.71*u);
    z.beginPath();z.moveTo(-1.44,.66);z.bezierCurveTo(-.58,.28,-1.09,-1.05,.08,-1.11);
    z.bezierCurveTo(.58,-1.13,1.01,-.73,.58,-.37);
    z.bezierCurveTo(.57,-.72,-.21,-.57,.09,0);z.quadraticCurveTo(.19,.34,.82,.64);
    z.quadraticCurveTo(-.32,.29,-1.44,.66);
    fill(tint(0,.65,0,-1.13,'#144494','#05bde0','#efffff'));edge('#b6ffff',.04);
    for(let j=0;j<3;j++)curve(-1.03+j*.23,.47,.01+j*.13,-1.49,.48,-.7,'#acfff9a0',.026);
    for(let j=0;j<19;j++){
     const a=j*.147-2.83,r=.52+seed(j)*.16;
     orb(.05+r*cos(a),-.51+r*sin(a),.035+seed(j+4)*.057,white)
    }
    z.restore();break
   }
   case 51:{ // A luminous pearl vaults over its two orbiting satellites.
    const path=t=>[X*t,Y*t-headroom*.73*sin(t*pi)];
    const [x,y]=path(u);
    for(const side of [-1,1]){
     const coil=t=>[X*t,path(t)[1]+side*sin(11*t)*.23*sin(t*pi)];
     trail(coil,u,.85,.145,side<0?'#5266ea':'#e882eb','#87f8ff')
    }
    for(let j=0;j<7;j++){
     const t=u-.083*j;if(t<=0)break;
     const [a,b]=path(t);pearl(a,b+.31*sin(16*t+v*7),.15-j*.017)
    }
    light(x,y,.86,'#ffbcf9');pearl(x,y,.41);
    loop(x,y,.67,.132,'#abfffc',.037,v*6);break
   }
   case 52:{ // A basalt wheel skips once, scattering sparks from its rim.
    const path=t=>[X*t,Y*t+.52*sin(pi*t)-.24*Math.abs(sin(t*2*pi))];
    const [x,y]=path(u);trail(path,u,.55,.26,'#f5320b','#ffd77a');
    light(x,y,.96,'#ff5123');
    z.save();z.translate(x,y);z.rotate(u*8);
    orb(0,0,.55,'#fd6321');
    for(let j=0;j<9;j++){
     z.rotate(tau/9);
     poly('#381d39',-.16,-.57,.18,-.66,.23,-.42,.014,-.18,-.14,-.32);
     edge('#ffb342',.028);poly('#9b3941',-.16,-.57,.18,-.66,.23,-.42,-.12,-.46)
    }
    loop(0,0,.29,.29,'#fee980',.054);light(0,0,.36,'#ffc828');z.restore();break
   }
   case 53:{ // Three folded sheets of aurora escort the ice lance.
    for(let k=-1;k<=1;k++){
     const path=t=>[t*X,t*Y+sin(t*pi)*(.34*k+.32*sin(10*t+k+v*4))];
     trail(path,u,.91,.23,['#6757dd','#437df6','#00dfa8'][k+1],['#ffbbff','#b2fcff','#adffdb'][k+1]);
     for(let j=1;j<8;j++){
      const f=u-.082*j;if(f<0)break;
      const [x,y]=path(f);
      shard(x,y,-.18+j*.067,.24-j*.017,'#347dc4','#c9ffff')
     }
    }
    light(X*u,Y*u,.72,'#91f6ff');shard(X*u,Y*u,Math.atan2(Y,X),.61,'#5c71e3','#77ffee');break
   }
   case 54:{ // A travelling waterspout, lit from the inside by branching bolts.
    const path=t=>[X*t,Y*t-.33*sin(pi*t)], [x,y]=path(u);
    trail(path,u,.74,.17,'#287eb6','#b4fffb');
    for(let j=0;j<9;j++){
     const r=.12+j*.082,a=v*32+j,yy=y+.83-.18*j,xx=x+sin(a*.6)*.12;
     z.beginPath();z.ellipse(xx,yy,r,.09+j*.013,-.23,a,a+5.36);
     edge('#2395cb85',.14);edge(j%2?'#77ede8':white,.044);
     orb(xx+r*cos(a),yy+r*.14*sin(a),.046,white)
    }
    lightning(x-.47,y-.59,x+.23,y+.73,4,.42);break
   }
   case 123:{ // A fan of meteors meets at one point on the falling stroke.
    for(let k=-1;k<=1;k++){
     const path=t=>[X*t+(k*.24)*sin(t*pi),Y*t-headroom*(.62+k*.37)*4*t*(1-t)];
     const [x,y]=path(u),c=['#fd82aa','#ffd931','#ab89fb'][k+1];
     trail(path,u,.56,.16,c,'#fffab2');
     light(x,y,k===0?.65:.43,c);star(x,y,k===0?.41:.28,v*5,white,5);
     for(let j=1;j<8;j++){
      const f=u-.057*j;if(f<0)break;
      const [a,b]=path(f);
      star(a,b+(seed(j+k*23)-.5)*.48,.1-j*.01,f*7,c)
     }
    }break
   }
   case 132:{ // A wing beat sends a prismatic fan of feathers forward.
    for(let i=-2;i<=2;i++){
     const c=['#f483b8','#f7b866','#eee981','#45ecd6','#69c2ff'][i+2];
     const path=t=>[X*t,Y*t+i*.41*sin(pi*t)+.17*sin(t*tau)];
     const [x,y]=path(u);
     trail(path,u,.62,.12,c,white);
     feather(x,y,Math.atan2(Y+pi*i*.41*cos(pi*u),X),.43,c)
    }break
   }
   case 141:{ // The seed curls down, skims the ground and climbs into bloom.
    const path=t=>[X*t,Y*t+sin(pi*t)*(.59-.35*cos(pi*t))],[x,y]=path(u);
    trail(path,u,.87,.19,'#369e7c','#ffe276');
    for(let j=1;j<=10;j++){
     const t=u-j*.056;if(t<0)break;
     const [a,b]=path(t),side=j%2?-1:1;
     leaf(a,b,side*1.1,.27-j*.013,'#1d9574','#eaff81');star(a,b,.088,j,white)
    }
    light(x,y,.78,'#ffa133');star(x,y,.43,u*4,'#ffe082',6);star(x,y,.28,u*4,white,6);break
   }
  }
 }
 if(v>=.59){
  z.translate(X,Y);z.globalAlpha=alpha;
  const burst=out(p*2.5),flash=clamp(1-p*2.6);
  const c=({3:'#baff66',6:'#ff7724',9:'#4bfaff',51:'#ffd8f5',52:'#ff8f27',53:'#8af9fc',54:'#6beaff',123:'#ffdd6b',132:'#abffdd',141:'#ffd752'})[id];
  // Short, local contact flare. Subsequent frames reveal the full silhouette.
  if(flash>0){
   light(0,0,1.21*flash,c);star(0,0,.72*flash+.17,p*.35,white,7);
   loop(0,0,.28+1.2*burst,.28+1.2*burst,c,.051*flash)
  }
  switch(id){
   case 3:{
    for(const side of [-1,1]){
     const length=.48+wave*1.44;
     z.save();z.rotate(side*(.58+.27*wave));z.translate(.19*p,-.15*p);
     z.beginPath();z.moveTo(-length,.13);z.quadraticCurveTo(.27,-.73,length,-.05);
     z.quadraticCurveTo(.31,-.13,-length,.13);
     fill(tint(-length,0,length,0,'#4bb03a','#faff8a','#74e276'));edge(white,.034);
     for(let i=0;i<5;i++){
      const x=length*(i*.41-.85),y=-.28+Math.pow(i-2,2)*.041;
      poly('#ecff87',x-.11,y,x+.19,y-.22*burst,x+.13,y)
     }
     z.restore()
    }
    if(burst>0){
     z.save();z.rotate(.69+p);z.scale(burst,burst);
     for(let j=0;j<5;j++){
      z.rotate(tau/5);leaf(.194,0,0,.25,'#eb4174','#ffc2c8')
     }
     star(0,0,.22,.12,white,5);z.restore()
    }
    fragments('petal','#ff7793',25,.98,1.29);break
   }
   case 6:{
    for(let j=-1;j<=1;j++){
     const r=.61+wave*1.46;
     z.save();z.translate(j*(.23+.21*p)+.26*p,-.23*p);z.rotate(-.83+.12*j);
     z.beginPath();z.moveTo(-r,0);z.bezierCurveTo(-.56,-.35,.24,-.57,r,.11);
     z.bezierCurveTo(.42,-.11,.07,.14,-r,0);
     fill(tint(0,-.38,0,.05,'#ff370f','#ffb526',white));edge('#ff9b29',.04);
     curve(-r,0,.09,-.46,r,.11,white,.05);
     for(let k=0;k<4;k++)shard(-r*(k*.29),-.14,-.06-k*.85,.27*(1-p),'#ff481c','#ffe474');
     z.restore()
    }
    fragments('ember','#ffae2f',32,.87,1.08);break
   }
   case 9:{
    for(const side of [-1,1]){
     z.save();z.scale(side,1);z.translate(.38*p,.65+.14*p*p);
     const r=.34+wave*1.21;z.scale(r,r*(.95+side*.1-.56*p*p));
     z.beginPath();z.moveTo(-.14,.1);z.bezierCurveTo(.68,-.33,.16,-1.29,1.13,-1.22);
     z.quadraticCurveTo(.68,-1,.97,-.65);z.quadraticCurveTo(.69,-.79,.72,-.35);
     z.quadraticCurveTo(1,-.57,1.32,-.27);z.quadraticCurveTo(.84,-.34,.71,.08);
     z.closePath();fill(tint(0,.1,0,-1.22,'#1752aaa8','#19cddd','#d2ffff'));edge('#e6fffe',.04);
     curve(.19,0,.49,-.11,.61,-.86,'#85ffff',.062);
     for(let j=0;j<12;j++){
      const t=j/11,off=seed(j+side*3)-.5;
      orb(.54+t*.53+off*.08,-.97-.28*t-.12*sin(pi*t)+off*.121,
       .018+.043*seed(j+4),j%4?'#e6ffff':'#83efff')
     }
     z.restore()
    }
    loop(0,.79,wave*1.85+.11,.24,'#8fffff',.051);fragments('drop','#59eafa',39,1.74,1.13);break
   }
   case 51:{
    for(let j=0;j<3;j++){
     const r=.25+wave*(1.13+j*.34);
     loop(0,0,r,r*.53,['#5de4ff','#f5a5ff','#fffad8'][j],.031,j*pi/3+p*.94)
    }
    for(let j=0;j<8;j++){
     const a=j*pi/4+p*1.6,r=.35+wave*1.08;
     pearl(r*cos(a),r*sin(a),.088+.11*(1-p))
    }
    fragments('pearl','#90f5ff',28,1.06,1.04);break
   }
   case 52:{
    orb(0,.88,.28+wave*1.38,'#651625',.12+.14*wave);
    loop(0,.88,.28+wave*1.38,.12+.14*wave,'#ff9535',.033);
    for(let j=-2;j<=2;j++){
     const rise=out(p*2.2-Math.abs(j)*.15);
     if(!rise)continue;
     const length=rise*(2.41-.47*Math.abs(j))*(1-clamp((p-.54)*2)**2);
     z.save();z.translate(.42*j,.91);z.rotate(.23*j);
     poly(tint(0,0,0,-length,'#2c132b','#672137','#f5591e'),-.23,0,-.19,-length,.07,-length-.16,.24,-length+.08,.16,0);
     edge('#ffa126',.032);
     poly('#442132',.05,-length-.13,.22,-length+.08,.16,0,.01,-.18);
     poly('#ffd55b',-.18,-length,.07,-length-.17,.23,-length+.08,-.03,-length+.19);
     z.beginPath();z.moveTo(.11,-length+.09);z.lineTo(-.09,-length*.58);
     z.lineTo(.05,-length*.52);z.lineTo(-.1,-.03);
     edge('#f5561c',.068);edge('#ffde66',.024);z.restore()
    }
    for(let j=0;j<10;j++){
     const x=(seed(j)-.5)*3.2*wave,y=.92-(1.32+seed(33+j)*1.69)*4*p*(1-p);
     z.save();z.translate(x,y);z.rotate(7*p+j);
     poly('#5d2438',-.11,-.04,-.09,.04,.08,.07,.13,-.09);edge('#ff9545',.019);z.restore()
    }
    fragments('ember','#ffad24',35,2,1.2);break
   }
   case 53:{
    for(let j=0;j<6;j++){
     z.save();z.rotate(j*pi/3+p*.59);
     const r=.38+wave*1.14;
     shard(.53*r,0,0,.67*r,'#787bea','#86edff');
     for(const side of [-1,1])shard(.67*r,side*.08,side*.79,.41*r,'#46d9ff','#d9faff');
     z.restore()
    }
    fragments('frost','#5cb3ed',23,.4,1.23);break
   }
   case 54:{
    for(let k=0;k<3;k++){
     z.save();z.rotate(-.32);
     const a=v*18+k*1.78,r=.33+wave*(1.07+k*.23);
     z.beginPath();z.ellipse(0,(k-1)*.58,r,.39,0,a,a+4.81);edge('#4be9fc91',.145);edge('#d6ffff',.043);z.restore()
    }
    if(p<.56){
     z.globalAlpha=alpha*clamp((.56-p)*4);
     lightning(.37,-y1/R,0,.15,2,.58);lightning(.35,-1.41,1.25,-.62,8,.52);
     lightning(.09,-.84,-1,.44,6,.44);z.globalAlpha=alpha
    }
    fragments('star','#6ae6ff',23,.19);break
   }
   case 123:{
    z.save();z.rotate(.26+p*.68);
    for(let j=0;j<12;j++){
     z.rotate(tau/12);
     const r=.24+(j%3===0?2.23:1.27)*burst;
     poly(tint(0,0,r,0,white,j%2?'#ffd374':'#ffc3ff','#fffdd000'),0,-.12,r,0,0,.12)
    }
    star(0,0,.44*(1-p),0,white,5);z.restore();
    for(let j=0;j<6;j++){
     const x=(seed(j)-.5)*4.2,y=-2+seed(9+j)*1.31+p*3.12;
     curve(x-.91,y-1.26,x-.37,y-.54,x,y,'#ffc285bb',.031);star(x,y,.13,p,white,5)
    }
    fragments('star','#ffc85c',28,1.76,1.22);break
   }
   case 132:{
    const hues=['#ffe592','#fd96c4','#b595fe','#57dcff','#74ffd0','#fffda0'];
    for(const side of [-1,1]){
     z.save();z.scale(side,1);
     for(let k=0;k<6;k++){
      const a=.51-k*.37-.34*(1-burst),r=.24+wave*(.55+.086*k);
      feather(r*cos(a),r*sin(a),a+.2,.28+wave*.51,hues[k])
     }
     z.restore()
    }
    fragments('star','#e9acff',24,.48,1.13);break
   }
   case 141:{
    const growth=out(p*2.31),crown=.94-growth*2.36;
    curve(0,.94,-.25,.94-growth*.48,.045,crown,'#ffbb42',.135);
    curve(0,.94,-.25,.94-growth*.48,.045,crown,white,.041);
    for(let j=0;j<10;j++){
     const side=j%2?-1:1,f=j/10,t=out(p*2.41-.61*f);
     if(!t)continue;
     const f0=.27+.61*f,baseX=-.5*(1-f0)*f0+.045*f0*f0;
     const baseY=.94-growth*(.96*(1-f0)*f0+2.36*f0*f0);
     const x=baseX+side*(1.25-.66*f+.27*seed(j))*t;
     const y=baseY-(.21+.64*seed(31+j)+.11*sin(j+v*6))*t;
     const bend=baseY+.1*t;
     curve(baseX,baseY,x*.66,bend,x,y,'#ffb540',.073);
     curve(baseX,baseY,x*.66,bend,x,y,'#fff7b7',.027);
     const forkX=.25*baseX+.58*x,forkY=.25*baseY+.5*bend+.25*y;
     curve(forkX,forkY,forkX-side*.13,forkY-.14,forkX+side*.06,forkY-.33*t,'#ffdd88',.04);
     leaf(forkX+side*.08,forkY-.33*t,-side*.89,.24*t,'#278b75','#acffb3');
     leaf(forkX+side*.11,forkY+.027,side*.54,.19*t,'#239b6e','#eaff84');
     light(x,y,.29*t,'#ffb65b');star(x,y,.18*t,p+.04*j,'#fff697',5)
    }
    light(.045,crown,.46*growth,'#ffb849');star(.045,crown,.26*growth,p*.67,white,6);
    fragments('star','#ffde5a',24,1.13);break
   }
  }
 }
 z.restore()
}

'use strict';
// Light, shadow, crowned light, number of emblems and two carved paths.
// Its emblems use the same silhouette as the creature's signature attack.
const mythSeals={
 // The crescent and the winged star
 49:['#adadff','#4c3699','#ffc9e3',3,'M-33-90 Q-5-59 33-96 Q4-35-33-90Z','M-6-92L-2-98 0-111 3-99 10-95 3-92 1-83-2-90Z'],
 50:['#ffdf7a','#cb7435','#83fffd',4,'M0-117L6-96 39-101 17-89 27-88 0-72-27-88-17-89-39-101-6-96Z','M0-109L3-93 15-91 3-87 0-77-3-87-15-91-3-93Z'],
 // Lantern pearls, kiln horns, the green road and Skybell
 51:['#6af7f8','#1178b3','#ffd1ef',4,'M-47-69Q-6-110 44-76C30-80 25-56 7-72Q-3-82-47-69Z','M8-95A8 8 0 1 1-8-95A8 8 0 1 1 8-95M22-87A3 3 0 1 1 16-87A3 3 0 1 1 22-87'],
 52:['#ffad51','#a73632','#78dfff',4,'M-39-71C-4-128 38-95 18-76C6-65-11-78 3-86C2-75 18-86 10-92Q-6-102-39-71Z','M27-95L43-88 31-84ZM-20-93L-8-102-20-105Z'],
 53:['#7bffe0','#7752bd','#cba7ff',2,'M-91-19Q-57-122 2-86T99-45Q64-41 10-69T-91-19Z','M-68-77Q-17-121 36-80Q-20-113-68-77ZM8-98L13-104 14-113 17-105 24-102 17-99 16-93 14-98Z'],
 54:['#a4eeff','#4283c2','#70ffef',3,'M-64-33Q-16-117 63-72Q34-83 10-80L19-77-7-74 6-72Q-32-72-64-33Z','M-28-83Q8-106 51-88Q9-100-28-83ZM-33-73L-38-108-44-73Z'],
 // The three island stories
 123:['#d7bdff','#673a9d','#ffc8f7',5,'M-42-68L-16-98 0-88 26-98 45-65 24-94 0-85-17-94Z','M-23-98L-18-100-16-108-14-100-9-98-14-96-16-88-18-96ZM20-98L26-104 32-98 26-92Z'],
 132:['#ffb2df','#7346bd','#ffedaa',5,'M-26-73Q-26-97-1-110L-9-91 5-100 0-87 20-97Q8-71-26-73Z','M-21-77L-6-93-12-83 3-87Z M9-83L14-86 9-76 4-77Z'],
 141:['#ffabc1','#b84682','#ffe380',5,'M0-88C-34-116-42-75-12-82C-33-62-5-57 0-77C7-55 32-67 12-82C45-77 27-113 5-89Q17-108 0-114Q-15-110 0-88Z','M8-86A8 8 0 1 1-8-86A8 8 0 1 1 8-86'],
 // The Seven Crowns
 276:['#ffd45f','#da5c1b','#ff9b57',12,'M-16-81L-7-89 0-116 7-89 16-81 0-74Z','M-3-88L0-106 3-88 0-82Z'],
 277:['#7deaff','#613aae','#ffd198',8,'M-19-70Q29-94 5-100C-6-102-5-89 0-94C6-81-24-91-8-104C14-121 43-82-19-70Z','M-3-78Q20-90 15-100Q24-88-3-78Z'],
 278:['#ff9250','#c33126','#78eaff',5,'M-28-78L-6-112 0-87 19-101 11-84 31-89 4-67Z','M-17-79L-6-103-7-83 6-78-1-75Z'],
 279:['#6dffc2','#0a8360','#ffb8dd',3,'M-67-39C-38-121 70-99 38-71Q21-61 15-77C51-69 22-113-67-39Z','M-18-96Q-34-120-41-96Q-57-78-33-84Q-21-69-18-96ZM37-94Q49-119 69-91Q49-83 37-94Z'],
 280:['#ffdc52','#a05d26','#79dfff',4,'M-31-67L-15-87-25-98-12-93 5-114 1-93 19-103 12-89 36-88-2-71 1-85Z','M-24-70L-4-92-8-82 10-87Z'],
 281:['#a5faff','#3a83bd','#85ffef',6,'M-4-66L-26-92-8-85-21-103-7-98 0-117 7-98 21-103 8-85 26-92 4-66Z','M0-110L4-91 0-71-4-91ZM-32-78L-27-84-22-78-27-72Z'],
 282:['#e0a3ff','#672baf','#ff8ddc',3,'M-53-83Q-4-116 53-83L28-80Q0-49-27-80ZM-45-91L0-114 45-91Q0-112-45-91Z','M-24-85Q0-103 24-85Q0-66-24-85ZM0-93L-4-85 0-77 4-85Z']
};
function mythicHalo(id){
 const seal=mythSeals[id];
 if(!seal)return '';
 const [light,shade,crowned,count,body,edge]=seal;
 const band=Array.from({length:count},(_,k)=>`<g transform="rotate(${k*360/count})"><path d="${body}"/><path fill="#fff1ce" stroke="none" fill-rule="evenodd" d="${edge}"/></g>`).join('');
 return `<svg class="mythSeal${motionLow||quick?' still':''}" viewBox="-120 -120 240 240" aria-hidden="true" focusable="false" style="--mythLight:${light};--mythCrown:${crowned};--period:${26+count*2}s;--spin:${id%2?'reverse':'normal'}">
 <circle r="81" fill="none" stroke="${shade}" stroke-opacity=".42" stroke-width="12"/>
 <circle r="79" fill="none" stroke="#fff2cf" stroke-width="1.5"/>
 <g class="mythOrbit" stroke-linejoin="round" fill="currentColor" stroke="${shade}" stroke-width="1.7">${band}</g></svg>`
}
// The last move and a spent finale already survive a save. Show the same
// resting pose on resume, without making art or image loading part of B.
function mythicRaised(id,key){return key==='s'+id||B?.finaleId===id}
function mythicAwaken(own,m){
 if(!own)return;
 const id=ally().id;
 if(mythicArt(id))$('friend').querySelector?.('.ccActor')?.classList?.toggle('mythRaised',!!m.finale||mythicRaised(id,m.key))
}

// Shared by the opening of a finale and a signature's point of contact.
// Coordinates are in fighter radii. Elapsed phase is the only clock.
function mythicImpact(z,id,x,y,r,t){
 if(t<=0||t>=1||!mythSeals[id])return;
 const [ink,shade]=mythSeals[id],white='#fffbe3',tau=Math.PI*2;
 const p=1-(1-t)**4,lift=Math.sin(Math.PI*t);
 z.save();z.translate(x,y);z.scale(r,r);
 z.globalAlpha=Math.min(1,t*9,(1-t)*2.8);
 z.globalCompositeOperation='source-over';z.lineJoin='round';z.lineCap='round';
 function stroke(col,w){z.strokeStyle=col;z.lineWidth=w;z.stroke()}
 function wash(col){z.fillStyle=col;z.fill()}
 function beam(col=ink,w=.09){stroke(shade+'9c',w*1.8);stroke(col,w);stroke(white,w*.28)}
 function disc(a,b,size,col){
  z.beginPath();z.arc(a,b,size,0,tau);wash(col)
 }
 function star(a,b,size,col=white){songStar(z,a,b,size,t*1.3,col)}
 function fan(n,turn,draw){
  for(let j=0;j<n;j++){
   z.save();z.rotate(tau*j/n+turn);draw(j);z.restore()
  }
 }
 function mirror(draw){
  for(const side of [-1,1]){
   z.save();z.scale(side,1);draw();z.restore()
  }
 }
 switch(id){
  case 49: // The moon bites through three rising tides.
   z.scale(p,p);disc(0,0,.64,'#241646c7');
   fan(3,-t*2.6,()=>{
    z.beginPath();z.moveTo(-1.1,-.09);
    z.bezierCurveTo(-1.64,-.91,-.22,-1.86,.66,-.94);
    z.bezierCurveTo(-.18,-1.22,-1.12,-.78,-1.1,-.09);
    wash('#5639c4de');beam(ink,.053);star(.57,-.99,.17)
   });
   break;
  case 50: // Wings unfold on both sides of the crossing.
   mirror(()=>{
    z.scale(p,.48+lift*.52);
    for(let j=0;j<4;j++){
     const a=1.9-j*.22,b=-1.03+j*.44;
     z.beginPath();z.moveTo(.18,.3);z.quadraticCurveTo(.7,.06,a,b);
     z.quadraticCurveTo(a-.23,b+.58,.18,.3);wash(j%2?'#fff7dbbf':'#ffce5bbf');stroke(white,.036)
    }
   });
   songStar(z,0,.09,1.22*p,0,shade);songStar(z,0,.09,p,0,ink);songStar(z,0,.09,p*.82,0,white);break;
  case 51: // The pearls part, then rise out of the reef.
   mirror(()=>{
    const a=1.21*lift,b=.4-1.48*t;
    z.beginPath();z.moveTo(0,.86);z.quadraticCurveTo(1.6*p,.64,a,b);beam(ink,.14);
    disc(a,b,.29,shade);disc(a,b,.25,ink);disc(a-.046,b-.05,.17,'#eaffff');star(a-.14,b-.12,.22)
   });
   z.beginPath();z.ellipse(0,.78,1.64*p,.28*p,0,0,tau);stroke('#bbfdff',.043);break;
  case 52: // A pair of curling horns strike a stair of molten glass.
   z.scale(p,p);
   mirror(()=>{
    z.beginPath();z.moveTo(.04,.92);
    z.bezierCurveTo(1.8,-.08,1.42,-1.36,.62,-1.04);
    z.bezierCurveTo(-.07,-.78,.63,.07,.83,-.55);beam('#ff8326',.21);
    for(let i=0;i<4;i++){
     const a=i*.34,b=.83-i*.18+t*t*.38;
     z.beginPath();z.moveTo(a,b);z.lineTo(a+.41,b-.21);z.lineTo(a+.53,b+.23);z.lineTo(a+.22,b+.18);z.closePath();
     wash('#702d3a');stroke(ink,.046)
    }
   });break;
  case 53: // Twin tails trace green and blue auroras.
   for(let j=0;j<2;j++){
    z.beginPath();
    for(let i=0;i<=24;i++){
     const a=i/24,b=Math.sin((a+j*.12-t*.7)*tau)*.47+j*.38;
     z.lineTo((a-.5)*3.4*p,b-.32+(1-p))
    }
    beam(j?'#83c7ff':ink,.13);
    for(let i=0;i<6;i++)star((i-2.5)*.53*p,Math.sin((i/5+j*.12-t*.7)*tau)*.47+j*.38-.32,.12)
   }
   break;
  case 54: // The bell sends a corkscrew of wind out from its still centre.
   z.rotate(-.26);
   for(let j=-1;j<=1;j++){
    const a=j*.62*p;
    z.beginPath();z.ellipse(0,a,(1.27-j*.28)*p,.38*p,j*.13,t*7+j,t*7+j+5.28);beam(ink,.078)
   }
   star(0,0,.49*lift,'#fff4a2');break;
  case 123: // A chart draws itself, then falls away.
   z.translate(.54-.92*t,-.7+1.52*t*t);z.rotate(-.28+t*.67);
   z.beginPath();
   for(let i=0;i<6;i++)z.lineTo((i-2.5)*.58*p,Math.sin(i*3.7)*.61);
   beam(ink,.06);
   for(let i=0;i<6;i++){
    const a=(i-2.5)*.58*p,b=Math.sin(i*3.7)*.61;
    disc(a,b,.112,ink);star(a,b,.19+.1*Math.sin(i+t*8))
   }
   break;
  case 132: // A fan of glass feathers splits into five colours at contact.
   for(let j=-2;j<=2;j++){
    const tint=['#ff819c','#ffbd62','#72ffbd','#61dcff','#cd8fff'][j+2];
    z.save();z.rotate(j*(.25+.61*lift)+.94*t-.28);
    z.translate(0,-(.13+.62*p+.35*t*t));z.scale(p,p*(1-Math.abs(j)*.085));
    z.beginPath();z.moveTo(0,0);z.lineTo(-.19,-.34);z.lineTo(-.09,-.36);
    z.lineTo(-.23,-.5);z.quadraticCurveTo(-.23,-.89,.13,-1.28);
    z.lineTo(.23,-.61);z.lineTo(.1,-.43);z.lineTo(.21,-.47);z.closePath();
    wash(tint);stroke(white,.03);
    z.beginPath();z.moveTo(0,0);z.lineTo(.13,-1.28);z.lineTo(.14,-.66);z.closePath();wash(white);
    z.beginPath();z.moveTo(.13,-1.28);z.lineTo(-.23,-.5);z.lineTo(.07,-.72);z.closePath();wash('#ffffff70');
    star(.13,-1.28,.16*lift);z.restore()
   }
   star(0,0,.54*lift);break;
  case 141: // The orchard blooms, then scatters five notched petals.
   fan(5,t*.95,()=>{
    z.translate(0,-.62*t*t);z.scale(p,p);z.beginPath();z.moveTo(0,-.18);
    z.bezierCurveTo(-.86,-.82,-.5,-1.66,0,-1.24);
    z.bezierCurveTo(.53,-1.65,.86,-.82,0,-.18);
    wash('#ff97bcac');stroke('#fff3d1',.038);star(0,-.86,.15)
   });
   star(0,0,.58*p);break;
  case 276: // The twelve rays of Dawnwheel unfurl in alternating lengths.
   z.scale(p,p);disc(0,0,.73,'#f6781cc7');disc(0,0,.6,'#fff095ce');
   fan(12,t*1.84,i=>{
    const end=i%2?1.12:1.67;
    z.beginPath();z.moveTo(-.14,-.74);z.lineTo(0,-end);z.lineTo(.14,-.74);z.lineTo(0,-.58);z.closePath();
    wash(i%2?'#ffac38':ink);stroke(white,.034)
   });
   star(0,0,.8);break;
  case 277: // Eight arms hook back into a spinning well.
   disc(0,0,.94*p,'#21104dbd');
   fan(8,-t*1.92,()=>{
    const reach=.68+.87*lift;
    z.scale(p,p);z.beginPath();z.moveTo(0,-.14);
    z.bezierCurveTo(.86,-.9,-.59,-reach,.3,-reach);z.quadraticCurveTo(.66,-reach,.45,-reach+.27);
    stroke(shade,.2);stroke(ink,.053);
    disc(.19,-.76,.053,white);disc(.1,-1.04,.04,white)
   });
   break;
  case 278: // Fragments fall from the split between the wings.
   mirror(()=>{
    z.scale(p,p);z.beginPath();z.moveTo(0,.54);z.lineTo(1.38,-1.33);z.lineTo(1.22,-.41);z.lineTo(1.58,-.53);
    z.quadraticCurveTo(1.14,.37,0,.54);wash('#e74c25c9');beam(ink,.06);
    for(let i=0;i<6;i++){
     const a=.22+i*.22,b=-.53+.43*Math.sin(i*4)+1.44*t*t;
     z.beginPath();z.moveTo(a,b);z.lineTo(a+.23,b-.26);z.lineTo(a+.07,b+.3);z.closePath();wash('#722a34');stroke('#ffd16b',.045)
    }
   });break;
  case 279: // Three circling vines unfurl orchids at their tips.
   fan(3,t*2.75,()=>{
    z.scale(p,p);z.beginPath();z.moveTo(0,0);z.bezierCurveTo(1.77,-.13,1.21,-1.51,.22,-1.31);beam(ink,.11);
    z.translate(.22,-1.31);
    fan(5,-t*2,()=>{z.beginPath();z.ellipse(0,-.14,.083,.16,0,0,tau);wash('#ff758c');stroke('#ffe4bc',.03)});
    disc(0,0,.094,white)
   });
   break;
  case 280: // The two forks keep their shape as the charge jumps between them.
   mirror(()=>{
    z.translate(0,1.07);z.scale(.86+.14*lift,p);
    z.beginPath();z.moveTo(0,0);z.lineTo(.74,-.75);z.lineTo(.46,-.78);z.lineTo(1.12,-1.55);
    z.lineTo(.88,-1.51);z.lineTo(1.35,-2.47);z.moveTo(.84,-1.23);z.lineTo(.48,-1.48);z.lineTo(.5,-2.05);
    z.moveTo(.6,-.57);z.lineTo(1.29,-.89);z.lineTo(1.52,-1.39);beam(ink,.12)
   });
   star(0,.65,.54*lift);break;
  case 281: // Six ice feathers swing shut like shutters.
   fan(6,.74*(1-p)+.45*t,()=>{
    z.rotate(-.94*(1-lift));z.translate(0,-.14);z.scale(lift,p);
    z.beginPath();z.moveTo(0,0);z.quadraticCurveTo(-.52,-.71,0,-1.54);
    z.lineTo(.25,-.87);z.lineTo(.1,-.8);z.lineTo(.33,-.79);z.quadraticCurveTo(.31,-.34,0,0);
    wash('#85dfffaa');stroke(white,.046);
    z.beginPath();z.moveTo(0,0);z.lineTo(0,-1.22);stroke(white,.038);star(0,-1.52,.14)
   });break;
  case 282: // Nightglass opens one eye behind a veil of vanishing facets.
   fan(10,t*.8,i=>{
    z.translate(0,-(.7+.68*t));z.rotate(t*(i%2?1:-1));
    z.beginPath();z.moveTo(-.17,0);z.lineTo(0,-.46);z.lineTo(.17,0);z.lineTo(0,.23);z.closePath();
    wash('#25104cd4');stroke(ink,.032)
   });
   z.scale(p,lift);z.beginPath();z.moveTo(-1.52,0);z.quadraticCurveTo(0,-1.36,1.52,0);z.quadraticCurveTo(0,1.36,-1.52,0);
   wash('#241342ee');beam(ink,.067);disc(0,0,.53,ink);disc(0,0,.42,shade);
   z.beginPath();z.ellipse(0,0,.13,.41,0,0,tau);wash('#210e36');star(.17,-.18,.21);break
 }
 z.restore()
}

// The small stops between towns, shaped for the region they stand in: a sealed
// shrine, a road camp's shelter, a lookout and a stranded traveller's ride.
// landmarks.js supplies the tools (s) and merges each stop into one draw. The
// marker is at the origin and the approach is open toward +Z. Sunvale keeps the
// first tent, tower and wagon. A road camp's fire is drawn by landmarks.js.
const {sin,cos,PI,max}=Math,TAU=PI*2,both=[-1,1]
const wood='#723e30',cedar='#aa663a',plank='#b67b48',cream='#ffedc3',twine='#cd9558',metal='#3c4859',slate='#525673',pale='#8092a8',ink='#2a2031',gold='#ffb93a',brass='#c47a2d',bone='#f0e0c4',snow='#e6f6ff',white='#fff4df',iron='#4a4656',rust='#a4502f',copper='#d0673a',moss='#2f8f66',leaf='#1d7a58',salt='#ffe9d6'
// Rows of [height, radius, colour] turned into a solid.
function turned(s,x,z,rows,n=10,squash=1){
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const A=i*TAU/n,B=(i+1)*TAU/n,[h,r]=rows[j],[k,q,c]=rows[j+1],P=(w,R,y)=>[x+sin(w)*R,y,z+cos(w)*R*squash];s.face(c,P(A,r,h),P(B,r,h),P(B,q,k),P(A,q,k))}
}
// A flat ring facing the hero.
function band(s,c,x,y,z,r,R,d=.12,n=18,from=0,to=TAU){
 for(let i=0;i<n;i++){const A=from+(to-from)*i/n,B=from+(to-from)*(i+1)/n,P=(w,q,e)=>[x+sin(w)*q,y+cos(w)*q,z+e];s.face(c,P(B,r,d),P(A,r,d),P(A,R,d),P(B,R,d));s.face(c,P(A,R,d),P(B,R,d),P(B,R,-d),P(A,R,-d));s.face(c,P(A,r,-d),P(B,r,-d),P(B,r,d),P(A,r,d));s.face(c,P(A,r,-d),P(B,r,-d),P(B,R,-d),P(A,R,-d))}
}
const disc=(s,c,x,y,z,r,n=16)=>{for(let i=0;i<n;i++){const A=i*TAU/n,B=(i+1)*TAU/n;s.face(c,[x,y,z],[x+sin(B)*r,y+cos(B)*r,z],[x+sin(A)*r,y+cos(A)*r,z])}}
const steps=(s,w,z,n,c)=>{for(let i=0;i<n;i++)s.box(i%2?c[1]:c[0],0,.1+.17*i,z-.34*i,w-.3*i,.34,.9)}

const shrines=[
 // The Hollow Forge. The hood still draws, though nothing has burned here for a century.
 s=>{
  steps(s,4,-1.2,2,[slate,pale]);s.box(slate,0,.9,-2.5,3.4,1.5,1.5);s.box(pale,0,1.7,-2.5,3.7,.22,1.75);s.box(ink,0,1.05,-1.72,1.7,.85,.08)
  for(let i=0;i<7;i++)s.gem(i%2?s.light:s.accent,-.6+i*.2,.8+.05*(i%3),-1.66,.12,.2,.08)
  for(const e of both){s.box(slate,e*1.45,2.6,-2.6,.5,1.7,1.1);s.box(gold,e*1.45,3.4,-2.6,.6,.14,1.2)}
  turned(s,0,-2.6,[[3.3,2.05],[3.6,2.1,brass],[5,.75,slate],[6.4,.62,slate],[6.5,.85,gold],[6.75,.8,gold]],4,.7)
  s.box(iron,0,2,-2.3,.9,.34,.55);s.box(iron,0,2.3,-2.3,1.5,.28,.6);s.gem(s.light,0,2.95,-2.3,.26,.46,.2)
 },
 // Small Hours. A tall clock that stops at ten to three and will not be wound.
 s=>{
  steps(s,3.6,-1.3,2,[slate,copper]);s.box(wood,0,1.7,-2.4,2,2.9,1.1);s.box(cedar,0,3.2,-2.4,2.5,.2,1.4);s.box(ink,0,1.7,-1.84,1.2,2.1,.06);s.box(gold,0,.55,-1.84,1.6,.12,.1)
  s.beam(gold,.05,[0,2.7,-1.76],[.28,1.35,-1.76]);disc(s,brass,.3,1.2,-1.74,.3);disc(s,s.light,.3,1.2,-1.72,.15)
  s.box(wood,0,4.4,-2.4,2.7,2.3,1);band(s,brass,0,4.4,-1.86,1.02,1.28,.1);disc(s,cream,0,4.4,-1.84,1.04);for(let i=0;i<12;i++){const w=i*TAU/12;s.box(i%3?copper:ink,sin(w)*.86,4.4+cos(w)*.86,-1.8,.07,.2,.03,0,0,-w)}
  s.beam(ink,.05,[0,4.4,-1.77],[sin(-1.02)*.8,4.4+cos(-1.02)*.8,-1.77]);s.beam(ink,.07,[0,4.4,-1.77],[sin(1.48)*.55,4.4+cos(1.48)*.55,-1.77]);s.gem(s.light,0,4.4,-1.74,.13,.13,.06)
  for(const e of both)s.face(copper,[0,6.6,-1.9],[e*1.6,5.5,-1.9],[e*1.6,5.5,-2.9],[0,6.6,-2.9]);s.face(wood,[-1.5,5.5,-1.9],[1.5,5.5,-1.9],[0,6.55,-1.9]);s.gem(gold,0,6.8,-2.3,.2,.5,.2)
  for(const [x,y,r] of [[-1.9,.8,.72],[1.85,.6,.56],[2.5,.9,.34]]){band(s,x<0?brass:copper,x,y,-1.7,r*.55,r,.09,10);for(let i=0;i<8;i++){const w=i*TAU/8;s.box(brass,x+sin(w)*r*1.06,y+cos(w)*r*1.06,-1.7,.18,.18,.16,0,0,-w)}}
 },
 // Altar of Snow. It has never been cleared, and never piles higher.
 s=>{
  steps(s,4.4,-1,3,[pale,snow]);s.box(pale,0,1.15,-2.3,2.5,1.2,1.1);s.box(snow,0,1.82,-2.3,3,.24,1.4);s.obj(s.stone,snow,0,1.98,-2.3,1.2,.36,.6)
  band(s,'#74c9ea',0,3.6,-2.8,1.45,1.75,.12,20);for(let i=0;i<8;i++){const w=i*TAU/8;s.beam(i%2?snow:'#74c9ea',.08,[sin(w)*.3,3.6+cos(w)*.3,-2.8],[sin(w)*1.5,3.6+cos(w)*1.5,-2.8]);s.gem(i%2?snow:s.accent,sin(w)*(i%2?2:2.3),3.6+cos(w)*(i%2?2:2.3),-2.8,.16,i%2?.36:.62,.12,0,0,-w)}
  s.gem(s.light,0,3.6,-2.65,.36,.6,.24)
  for(const e of both){for(let i=0;i<4;i++)s.gem(i%2?s.accent:snow,e*(2+.42*i),.8-.12*i,-2.6+.35*i,.3,1.5-.28*i,.3,0,0,-e*(.1+.09*i));for(const q of [.9,1.25]){s.obj(s.shaft,cream,e*q,2.1,-1.85,.07,.36,.07);s.gem('#ffd27a',e*q,2.4,-1.85,.06,.16,.06)}}
 },
 // The Dark Lens. Hold a lamp to it and the far side stays dark.
 s=>{
  steps(s,3.8,-1.3,2,[slate,'#7a5fb0']);turned(s,0,-2.4,[[.3,1.1],[.8,1,slate],[1,1.15,gold],[1.5,.5,'#5b4390'],[1.6,.7,gold]],8)
  for(const e of both)for(let i=0;i<6;i++){const f=q=>[e*2.05*sin(q*PI*.86+.2),1.4+3*(1-cos(q*PI*.62)),-2.4];s.beam(brass,.15,f(i/6),f((i+1)/6))}
  band(s,gold,0,3.7,-2.4,1.35,1.66,.24,22);band(s,'#5b4390',0,3.7,-2.3,1.12,1.36,.2,22);disc(s,'#0b0618',0,3.7,-2.2,1.18,22);disc(s,'#1b0f3a',.2,3.9,-2.16,.7);band(s,s.accent,0,3.7,-2.14,1,1.05,.02,22);s.gem(s.light,-.4,4.2,-2.1,.1,.34,.03,0,0,.7)
  for(let i=0;i<7;i++){const w=i*TAU/7+.2;s.gem(i%2?gold:s.accent,sin(w)*2.15,3.7+cos(w)*2.15,-2.5,.15,.27,.15)}
  for(const e of both){s.gem('#7a4fd0',e*2.3,.7,-2,.4,1.2,.4,0,0,-e*.2);s.gem(s.accent,e*2.8,.4,-1.7,.26,.7,.26,0,0,-e*.4)}
 },
 // The Salt Tomb. The lid is carved as a sleeping lion. It is on the inside of the salt.
 s=>{
  steps(s,4.2,-1.1,2,['#bb7047',salt]);s.box('#bb7047',0,2.4,-2.8,3.6,4.2,.8);s.box(salt,0,4.65,-2.8,4.1,.5,1.1);s.box(gold,0,4.32,-2.7,3.9,.16,1.1)
  s.box(salt,0,2.2,-2.3,1.9,3.5,.5);s.box('#e9b27c',0,2,-2.02,1.5,2.9,.2)
  for(let i=0;i<11;i++){const w=(i/10-.5)*4.2;s.gem(i%2?gold:'#d98a3a',sin(w)*.78,3.05+cos(w)*.72,-1.88,.17,.36,.12,0,0,-w)}s.obj(s.stone,'#f0c48a',0,3,-1.86,.54,.52,.3);s.box('#e0a868',0,2.82,-1.58,.26,.3,.2);s.gem(ink,0,2.94,-1.5,.09,.07,.05);for(const e of both){s.box(ink,e*.2,3.12,-1.6,.18,.035,.04);s.beam('#f0c48a',.15,[e*.45,2.1,-1.86],[e*.12,1.5,-1.8]);s.obj(s.stone,'#f0c48a',e*.44,3.46,-1.92,.15,.17,.1)}
  s.gem(s.light,0,1.4,-1.7,.22,.36,.14)
  for(let i=0;i<11;i++){const e=i%2?1:-1;s.gem(i%3?salt:'#ffffff',e*(1.7+.17*i),.3+.1*(i%4),-2.4+.12*i,.24,.5+.18*(i%4),.24,.2*(i%3-1),i,-e*.22)}
  for(const e of both){turned(s,e*2.35,-2.7,[[0,.5],[.3,.46,'#bb7047'],[.4,.32,gold],[3.2,.28,salt],[3.4,.46,gold],[3.6,.4,salt]],8);s.gem('#ffd36a',e*2.35,3.95,-2.7,.2,.4,.2)}
 },
 // The Last Nest. The egg has been warm since before the wood was planted.
 s=>{
  for(let i=0;i<7;i++){const w=i*TAU/7,f=q=>[sin(w+q*1.1)*(1.7-1.05*sin(q*PI*.55)+.9*max(0,q-.7)*2),-.2+3*q,-2.5+cos(w+q*1.1)*(1.2-.7*sin(q*PI*.55)+.7*max(0,q-.7)*2)];for(let j=0;j<6;j++)s.beam(i%2?'#5a3a35':'#7a5038',.34-.035*j,f(j/6),f((j+1)/6))}
  for(let i=0;i<20;i++){const w=i*TAU/20;s.beam(i%3?twine:cedar,.09,[sin(w)*1.35,2.9+.18*(i%3),-2.5+cos(w)*1.1],[sin(w+.75)*1.4,3.1+.18*((i+1)%3),-2.5+cos(w+.75)*1.15])}
  turned(s,0,-2.5,[[2.9,.3],[3.2,.62,'#c9f7b0'],[3.7,.72,'#e6ffd0'],[4.3,.55,'#c9f7b0'],[4.75,.05,'#e6ffd0']],9);for(const [A,B] of [[[-.4,4,-1.95],[-.1,3.8,-1.8]],[[-.1,3.8,-1.8],[.12,4.05,-1.82]],[[.12,4.05,-1.82],[.45,3.8,-1.95]]])s.beam(s.light,.045,A,B)
  s.gem(s.light,0,3.4,-1.72,.13,.2,.06)
  for(let i=0;i<8;i++){const w=i*TAU/8+.3;s.gem(i%2?moss:leaf,sin(w)*1.75,3.25,-2.5+cos(w)*1.4,.44,.14,.3,.2,w,.5*(sin(w)>0?-1:1))}
  for(const [x,z,q] of [[-1.7,-1.1,.5],[1.5,-1,-.4],[2.1,-2,.2]]){s.beam(white,.035,[x,.1,z],[x+.8*q,.85,z+.1]);s.gem(s.accent,x+.6*q,.62,z+.07,.11,.46,.03,0,0,-q)}
  for(let i=0;i<6;i++){const w=i*TAU/6;s.obj(s.stone,i%2?moss:leaf,sin(w)*2,.05,-2.4+cos(w)*1.3,.6,.35,.5,0,w)}
 },
 // The Ember Gate. Two fangs of black glass, and a grate that is still too hot to touch.
 s=>{
  steps(s,4,-1.1,2,[iron,ink])
  for(const e of both){const f=q=>[e*(1.9+.5*sin(q*PI)-1.5*q*q),-.2+5.4*q,-2.5];for(let i=0;i<7;i++){s.beam(i%2?ink:iron,.62-.075*i,f(i/7),f((i+1.05)/7));if(i<6)s.beam(s.accent,.06,[f(i/7)[0]-e*.42,f(i/7)[1],-2.08],[f((i+1)/7)[0]-e*.36,f((i+1)/7)[1],-2.1])}
   s.obj(s.stone,iron,e*2.6,.2,-2.1,.8,.6,.7,0,e);turned(s,e*2.5,-1.3,[[0,.36],[.2,.34,iron],[1,.16,rust],[1.25,.42,brass],[1.35,.36,ink]],7);s.obj(s.taper,s.accent,e*2.5,1.75,-1.3,.26,.8,.26);s.obj(s.taper,'#fff087',e*2.5,1.62,-1.2,.13,.5,.13)}
  s.box('#5a1408',0,2.1,-2.75,3,4,.08);s.box(s.accent,0,1,-2.68,2.2,1.4,.04);for(let i=-3;i<=3;i++)s.beam(iron,.075,[i*.42,.2,-2.4],[i*.42,4.2-.11*i*i,-2.4]);for(const y of [1.1,2.1,3.1])s.beam(iron,.075,[-1.5,y,-2.38],[1.5,y,-2.38])
  s.gem(iron,0,2.1,-2.25,.62,.72,.2);s.gem(s.light,0,2.1,-2.08,.3,.44,.14);s.gem(s.light,0,5.5,-2.5,.24,.6,.24)
 },
 // The Dawn Mirror. It shows the sky as it was this morning.
 s=>{
  steps(s,4.6,-.9,3,[white,'#cfe3e8'])
  const O=(w,r)=>[sin(w)*r*1.15,3.25+cos(w)*r*1.75,-2.5];for(let i=0;i<22;i++){const A=i*TAU/22,B=(i+1)*TAU/22;s.beam(i%2?gold:'#ffd98a',.15,O(A,1.08),O(B,1.08));const c=cos((A+B)/2);s.face(c>.3?'#6fd0f5':c>-.4?'#ffd9a0':'#ff9d7a',[0,3.25,-2.52],O(B,1.02),O(A,1.02))}
  for(let i=0;i<13;i++){const w=(i/12-.5)*4.4,L=i%2?.55:.95,P=O(w,1.25+L*.32);s.gem(i%2?white:gold,P[0],P[1],-2.55,.13,L,.09,0,0,-w)}
  s.gem(s.light,0,3.3,-2.42,.42,.42,.05);s.beam('#ffffff',.03,[-.6,4.2,-2.4],[-.2,4.7,-2.4]);s.beam('#ffffff',.03,[-.62,3.9,-2.4],[-.05,4.6,-2.4])
  for(const e of both){const f=q=>[e*(.5+1.3*sin(q*PI*.7)),.8+2.2*q,-2.5];for(let i=0;i<5;i++)s.beam(white,.17-.02*i,f(i/5),f((i+1)/5));turned(s,e*2.4,-2,[[0,.42],[.3,.4,white],[.4,.22,gold],[1.5,.2,white],[1.65,.42,gold],[1.8,.34,white]],8);s.gem('#ffe58a',e*2.4,2.2,-2,.2,.4,.2)}
 }
]

// Shelters stand behind and left of the marker. The fire burns on the right.
const shelters=[null,
 s=>{ // A miners' lean-to under a sheet of beaten copper, with an ore cart.
  for(const x of [-2.9,.3])for(const [z,h] of [[-.9,2.5],[-3.4,1.4]])s.beam(wood,.09,[x,-.3,z],[x,h,z]);for(let i=0;i<6;i++)s.face(i%2?copper:'#e08a52',[-3.1+i*.6,2.62,-.6],[-2.5+i*.6,2.62,-.6],[-2.5+i*.6,1.35,-3.7],[-3.1+i*.6,1.35,-3.7])
  s.beam(cedar,.08,[-3.1,2.5,-.9],[.5,2.5,-.9]);s.box('#4fa58c',-1.4,2.63,-.62,3.7,.07,.12);for(let i=0;i<3;i++)s.box(i%2?s.dye:cream,-1.7+i*.75,.12,-2.2,.7,.2,1.7);s.box(cream,-1.7,.3,-2.8,.5,.16,.4)
  s.box(iron,-3.1,.75,.1,1.15,.7,.85);s.box(brass,-3.1,1.12,.1,1.25,.09,.95);for(const x of both)for(const z of both)s.obj(s.shaft,ink,-3.1+x*.38,.28,.1+z*.42,.26,.1,.26,PI/2);for(let i=0;i<4;i++)s.obj(s.stone,i%2?copper:slate,-3.4+.2*i,1.25,.1+.12*(i%2),.24,.24,.24,i)
  s.gem('#ffd664',-1.3,2.1,-.9,.14,.24,.14)
 },
 s=>{ // A fishing boat turned over for the night, with furs under it.
  const W=q=>1.25*(1-Math.abs(q)**2.4),P=(q,j)=>{const a=(j/6-.5)*PI;return [-1.3+W(q)*sin(a),1.35+1.15*cos(a)*(.4+.6*W(q)/1.25)+.25*q*q,-2.1+q*2.2]};for(let i=0;i<8;i++)for(let j=0;j<6;j++){const q=i/4-1,r=(i+1)/4-1;s.face(j===2||j===3?s.dye:j%2?'#6f9ab4':'#4b7d96',P(q,j),P(r,j),P(r,j+1),P(q,j+1))}
  for(let i=0;i<8;i++)s.beam(wood,.07,P(i/4-1,3),P((i+1)/4-1,3));for(const x of [-2.4,-.2])for(const z of [-1.1,-3.1])s.beam(wood,.08,[x,-.3,z],[x,1.5,z])
  for(let i=0;i<4;i++)s.obj(s.stone,i%2?'#d8c4a8':'#f0e6d8',-1.8+.6*(i%2),.12,-1.7-.6*i,.62,.2,.5);for(const x of [-3.2,-2.95]){s.beam(cedar,.045,[x,-.2,-.5],[x-.3,2.7,-1.4]);s.gem(cedar,x-.33,2.9,-1.48,.17,.4,.05)}for(let i=0;i<3;i++)s.gem('#9fd6e8',.1+.28*i,1.05,-1,.08,.28,.12);s.beam(twine,.02,[-.1,1.35,-1],[.9,1.35,-1]);s.beam(wood,.05,[.9,-.2,-1],[.9,1.45,-1])
 },
 s=>{ // A stargazer's folding dome, open to the north.
  const R=1.75,P=(w,q)=>[-1.35+sin(w)*R*cos(q),R*1.35*sin(q),-2.4+cos(w)*R*cos(q)];for(let i=0;i<10;i++){const A=.62+i*.503,B=A+.503;for(let j=0;j<4;j++)s.face((i+j)%2?s.dye:'#a884ff',P(A,j*PI/8),P(B,j*PI/8),P(B,(j+1)*PI/8),P(A,(j+1)*PI/8));for(let j=0;j<4;j++)s.beam(gold,.035,P(A,j*PI/8),P(A,(j+1)*PI/8))}
  s.gem(s.light,-1.35,2.65,-2.4,.16,.36,.16);s.obj(s.stone,'#6c4fd0',-1.35,.1,-2.3,1,.2,.8);s.box(cream,-1.5,.3,-2.7,.6,.18,.4)
  for(let i=0;i<3;i++)s.beam(cedar,.04,[-3.2+.4*sin(i*2.1),-.2,-.4+.4*cos(i*2.1)],[-3.2,1.25,-.4]);s.beam(brass,.13,[-3.45,1.1,-.1],[-2.9,1.75,-.9]);s.beam(gold,.17,[-2.97,1.67,-.8],[-2.87,1.79,-.95]);s.box(cream,-2.5,.05,.2,.7,.04,.5,0,.4)
 },
 s=>{ // A caravan's awning over rugs and too many cushions.
  for(const [x,z,h] of [[-3.1,-.7,2.3],[.4,-.7,2.3],[-3.1,-3.5,1.9],[.4,-3.5,1.9],[-1.35,-2.1,3.3]]){s.beam(cedar,.075,[x,-.3,z],[x,h,z]);s.gem(gold,x,h+.18,z,.1,.22,.1)}
  const T=[-1.35,3.2,-2.1];for(let i=0;i<8;i++){const a=-3.1+i*.4375,b=a+.4375,c=i%2?cream:s.dye;s.face(c,T,[a,2.25,-.7],[b,2.25,-.7]);s.face(c,T,[b,1.85,-3.5],[a,1.85,-3.5]);s.face(c,[a,2.25,-.7],[b,2.25,-.7],[(a+b)/2,1.95,-.66])}for(const x of [-3.1,.4])s.face(s.dye,T,[x,2.25,-.7],[x,1.85,-3.5])
  s.box('#a82f3a',-1.35,.03,-2,3,.08,2.3);s.box(gold,-1.35,.045,-2,2.5,.08,1.8);s.box('#2f7f86',-1.35,.06,-2,2.2,.08,1.5);for(let i=0;i<6;i++)s.obj(s.stone,['#d74322',gold,'#2fa6a0','#7b3fa0'][i%4],-2.6+.5*i,.3,-2.9+.12*(i%2),.36,.22,.3,.2,i);turned(s,-3.1,.1,[[0,.2],[.4,.32,'#bb7047'],[.75,.16,'#d98a4a'],[.95,.22,gold]],8)
 },
 s=>{ // Three giant toadstools. The tallest one has been slept under for years.
  for(const [x,z,h,r] of [[-1.3,-2.3,2.35,1.95],[-3.3,-1.3,1.3,.85],[.35,-3.5,1.7,1.05]]){turned(s,x,z,[[-.3,.4*r*.6],[.2,.3*r*.6,cream],[h*.8,.24*r*.6,'#e8dcc0'],[h,r*.94,'#e9b8a0'],[h+.12,r,'#f2f0dc'],[h+r*.36,r*.72,'#e0486a'],[h+r*.55,r*.3,'#ff6f86'],[h+r*.58,0,'#ff8f9c']],11);for(let i=0;i<6;i++){const w=i*TAU/6+x;s.gem(cream,x+sin(w)*r*.76,h+r*.32,z+cos(w)*r*.76,.13*r,.07*r,.13*r)}}
  s.box(moss,-1.2,.08,-1.5,1.8,.14,.8,0,.2);s.box(cream,-1.8,.2,-1.6,.4,.14,.5);s.gem(s.light,-.6,1.75,-1.35,.1,.2,.1);s.beam(leaf,.02,[-.6,1.9,-1.35],[-.7,2.3,-1.5]);for(let i=0;i<5;i++)s.gem(i%2?moss:leaf,-3+i*.4,.12,-.4-.2*(i%2),.2,.26,.2)
 },
 s=>{ // A boiler cut in half, warmer than any tent in the Rift.
  const P=(a,z)=>[-1.3+1.75*sin(a),1.85*cos(a)+.1,z];for(let i=0;i<8;i++){const A=(i/8-.5)*3.3,B=((i+1)/8-.5)*3.3;for(let j=0;j<3;j++)s.face((i+j)%3?iron:rust,P(A,-.9-j*.9),P(B,-.9-j*.9),P(B,-1.8-j*.9),P(A,-1.8-j*.9));s.face(ink,[-1.3,.2,-3.6],P(A,-3.6),P(B,-3.6));for(const z of [-.88,-3.6])s.beam(brass,.09,P(A,z),P(B,z))}for(let i=0;i<7;i++){const q=P((i/6-.5)*3,-.8);s.gem(gold,...q,.07,.07,.06)}
  turned(s,-1.9,-2.8,[[1.6,.2],[3,.2,iron],[3.1,.32,rust],[3.3,.28,rust]],8);s.gem(s.accent,-1.9,3.5,-2.8,.14,.3,.14);s.box(s.dye,-1.3,.15,-2.2,2,.2,1.7);s.box(cream,-1.8,.32,-2.7,.5,.15,.4);s.box(iron,-3.3,.35,-.3,.7,.7,.7);s.gem(s.light,-3.3,.4,.06,.16,.2,.05)
 },
 s=>{ // A pilgrims' canopy, with a place set for whoever comes next.
  for(const x of [-2.9,.2])for(const z of [-.9,-3.4]){s.beam(white,.09,[x,-.3,z],[x,2.6,z]);s.gem(gold,x,2.8,z,.15,.3,.15);s.obj(s.shaft,gold,x,2.55,z,.15,.12,.15)}
  for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,f=q=>2.55-.5*sin(q*PI),X=q=>-2.9+3.1*q,c=i%2?white:'#bfeaf0';s.face(c,[X(a),f(a),-.9],[X(b),f(b),-.9],[X(b),f(b)+.2,-3.4],[X(a),f(a)+.2,-3.4]);s.face(gold,[X(a),f(a),-.88],[X(b),f(b),-.88],[X(b),f(b)-.16,-.88],[X(a),f(a)-.16,-.88])}
  for(const x of [-2.9,.2])s.face('#28a9c4',[x,2.4,-.9],[x+(x<0?.5:-.5),1.4,-.8],[x+(x<0?.25:-.25),.1,-.85],[x,.1,-.9]);s.box('#e2b45e',-1.35,.45,-2.2,1.3,.12,.8);s.box(white,-1.35,.2,-2.2,1,.4,.6);for(const x of [-.4,0,.4]){s.obj(s.shaft,x?white:gold,-1.35+x,.56,-2.1,.11,.12,.11)}for(const x of both)s.obj(s.stone,'#28a9c4',-1.35+x*1.05,.14,-2.1,.4,.18,.4)
  s.gem('#ffe58a',-1.35,1.75,-2.1,.12,.26,.12)
 }
]

// Lookouts all carry a glass on a brass stand, up where the steps lead.
const glass=(s,x,y,z)=>{const at=q=>[x+q*.86,y+.9+q*.31,z+q*.5];for(let i=0;i<3;i++)s.beam(wood,.045,[x+.4*sin(i*TAU/3),y,z+.4*cos(i*TAU/3)],at(0));s.beam(metal,.1,at(-.6),at(.37));s.beam(cedar,.15,at(-.2),at(.7));for(const j of [-.57,-.2,.65])s.beam(gold,j<-.3?.14:.18,at(j),at(j+.1));s.beam(s.light,.15,at(.74),at(.77))}
const lookouts=[null,
 s=>{ // A little winding tower, its wheel still turning in high wind.
  const x=-.4,z=-2.2;for(const e of both)for(const f of both)s.beam(wood,.12,[x+e*1.3,-.4,z+f*.95],[x+e*.8,3.6,z+f*.6]);for(const h of [1.2,2.5])for(const f of both)s.beam(cedar,.08,[x-1.15+h*.1,h,z+f*(.85-h*.07)],[x+1.15-h*.1,h,z+f*(.85-h*.07)]);s.box(plank,x,2.6,z,2.4,.14,2)
  for(const e of both)s.beam(wood,.1,[x+e*.8,3.6,z+e*0],[x,5.3,z]);band(s,brass,x,4.6,z+.5,.72,.92,.09,14);for(let i=0;i<6;i++)s.beam(copper,.05,[x,4.6,z+.5],[x+sin(i*TAU/6)*.75,4.6+cos(i*TAU/6)*.75,z+.5]);s.beam(slate,.03,[x+.9,4.5,z+.5],[x+.9,.4,z+.9]);turned(s,x+.9,z+.9,[[0,.26],[.45,.36,copper],[.5,.4,brass]],8)
  for(let i=0;i<8;i++)s.box(cedar,x-1.7,.2+i*.3,z+1.2-i*.12,.8,.07,.12);for(const e of both)s.beam(wood,.05,[x-1.7+e*.4,-.2,z+1.3],[x-1.7+e*.4,2.8,z+.1]);s.box(plank,x-1.45,2.6,z,1,.12,1);glass(s,x-.1,2.65,z+.35);s.pennant(x,6.2,z,.9)
 },
 s=>{ // A ship's mast and crow's nest, set in the ice as a lighthouse.
  const x=-.4,z=-2.1;s.beam(wood,.26,[x,-.5,z],[x,5.6,z]);for(let i=0;i<5;i++){const w=i*TAU/5;s.beam(twine,.03,[x+sin(w)*2.1,-.1,z+cos(w)*1.7],[x,4.4,z]);s.gem(snow,x+sin(w)*2.1,.1,z+cos(w)*1.7,.3,.3,.3)}
  turned(s,x,z,[[2.4,.5],[2.6,1.05,cedar],[2.75,1.15,brass],[3.4,1.25,'#4b7d96'],[3.55,1.3,s.dye],[3.6,1.2,wood]],10);s.obj(s.shaft,plank,x,2.72,z,1.05,.1,1.05);for(let i=0;i<9;i++)s.beam(twine,.045,[x-.35,.2+i*.27,z+.62-.02*i],[x+.35,.2+i*.27,z+.62-.02*i]);for(const e of both)s.beam(twine,.04,[x+e*.35,-.1,z+.66],[x+e*.35,2.7,z+.45])
  glass(s,x+.05,3.05,z+.55);s.beam(wood,.07,[x-1.3,4.7,z],[x+1.3,4.7,z]);s.pennant(x,6.5,z,1.1);s.gem('#ffd664',x+1.2,4.4,z,.14,.25,.14);s.gem('#ffd664',x-1.2,4.4,z,.14,.25,.14);s.obj(s.stone,snow,x,.05,z,1.2,.5,1)
 },
 s=>{ // Steps round a pillar to an orrery.
  const x=-.3,z=-2.3;turned(s,x,z,[[-.4,.95],[.2,.9,slate],[.35,.62,gold],[2.5,.55,'#cdb2e6'],[2.7,1.35,gold],[2.85,1.3,'#7a5fb0'],[2.9,0,slate]],10);for(let i=0;i<9;i++){const w=2.6-i*.42;s.box(i%2?'#cdb2e6':'#9a80c8',x+sin(w)*1.15,.12+i*.29,z+cos(w)*1.15,1,.13,.5,0,w+PI/2)}
  for(let j=0;j<3;j++){const R=.75+.42*j;for(let i=0;i<14;i++){const f=w=>[x+sin(w)*R,4.7+cos(w)*R*(.35+.2*j),z+cos(w)*R*.8];s.beam(j%2?gold:brass,.035,f(i*TAU/14),f((i+1)*TAU/14))}const w=j*2.1+.4;s.gem([s.accent,'#7de7ff','#ffd98a'][j],x+sin(w)*R,4.7+cos(w)*R*(.35+.2*j),z+cos(w)*R*.8,.2,.2,.2)}s.beam(brass,.05,[x,2.85,z],[x,4.6,z]);s.gem(s.light,x,4.7,z,.3,.38,.3);glass(s,x-.6,2.85,z+.5)
 },
 s=>{ // A herders' horn on a stack of red rock.
  const x=-.5,z=-2.4;for(const [a,h,c,r,t,d] of [[0,.5,0,1.9,.9,1.4],[.2,1.4,-.1,1.5,.75,1.15],[-.1,2.15,.05,1.3,.6,1]])s.obj(s.stone,h===1.4?'#d98a5a':'#bb7047',x+a,h,z+c,r,t,d,0,h);s.box('#e2a878',x,2.72,z,2,.16,1.6);for(let i=0;i<5;i++)s.obj(s.stone,'#d98a5a',x+1.9-.22*i,.15+.5*i,z+1.2-.22*i,.5,.32,.42,0,i)
  const f=q=>[x-.6+1.7*q,3.4+1.1*q*q,z+.3+1.5*q];for(let i=0;i<7;i++)s.beam(i%3===1?gold:bone,.09+.055*i,f(i/7),f((i+1)/7));for(const q of [.3,.75]){const P=f(q);for(const e of both)s.beam(cedar,.06,[P[0]+e*.35,2.75,P[2]],P)};glass(s,x-.75,2.78,z-.1)
  for(const [a,h] of [[-1.9,4],[1.7,4.4]]){s.beam(cedar,.06,[x+a,-.2,z-.4],[x+a,h,z-.4]);for(let i=0;i<3;i++)s.face([s.dye,gold,'#2fa6a0'][i],[x+a,h-.1-.5*i,z-.4],[x+a+.8,h-.25-.5*i,z-.3],[x+a,h-.5-.5*i,z-.4])}
 },
 s=>{ // A platform in a leaning tree, with a rope ladder.
  const x=-.6,z=-2.4,f=q=>[x+.5*sin(q*3),-.4+5*q,z-.4*q];for(let i=0;i<7;i++)s.beam(i%2?'#7a5038':'#5a3a35',.52-.045*i,f(i/7),f((i+1)/7));for(let i=0;i<5;i++){const w=i*TAU/5;s.beam('#5a3a35',.16,[x+sin(w)*.3,.3,z+cos(w)*.3],[x+sin(w)*1.2,-.3,z+cos(w)*1])}
  turned(s,x+.35,z,[[2.55,.5],[2.65,1.35,cedar],[2.78,1.4,plank],[2.8,0,plank]],9);for(let i=0;i<7;i++){const w=i*TAU/9+.9;s.beam(cedar,.05,[x+.35+sin(w)*1.25,2.7,z+cos(w)*1.25],[x+.35+sin(w)*1.3,3.5,z+cos(w)*1.3]);if(i<6)s.beam(twine,.035,[x+.35+sin(w)*1.3,3.4,z+cos(w)*1.3],[x+.35+sin(w+TAU/9)*1.3,3.4,z+cos(w+TAU/9)*1.3])}
  for(const [a,h,c,r] of [[.3,5.2,-.3,1.5],[-.9,4.8,.1,1.05],[1.3,4.7,-.2,1.1],[.3,6,-.2,.9]])s.obj(s.stone,h>5.5?'#34a869':h>5?moss:leaf,x+a,h,z+c,r,r*.62,r*.9,0,h);for(let i=0;i<9;i++)s.beam(plank,.045,[x+.1,.2+i*.28,z+1.5],[x+.75,.2+i*.28,z+1.5]);for(const e of [.1,.75])s.beam(twine,.03,[x+e,-.1,z+1.5],[x+e,2.75,z+1.35]);glass(s,x-.1,2.8,z+.5);s.gem('#ffd664',x+1.5,3.7,z+.5,.12,.22,.12)
 },
 s=>{ // An iron signal spike with a fire basket at its tip.
  const x=-.5,z=-2.3;for(let i=0;i<4;i++){const w=i*TAU/4+PI/4;s.beam(iron,.13,[x+sin(w)*1.6,-.4,z+cos(w)*1.3],[x+sin(w)*.7,2.8,z+cos(w)*.6]);s.beam(rust,.07,[x+sin(w)*1.2,1.2,z+cos(w)*1],[x+sin(w+PI/2)*1.2,1.2,z+cos(w+PI/2)*1])}turned(s,x,z,[[2.6,.7],[2.75,1.25,rust],[2.9,1.3,iron],[2.92,0,'#6a5f70']],8)
  s.beam(iron,.16,[x+.3,2.9,z-.4],[x+.3,5.1,z-.4]);turned(s,x+.3,z-.4,[[5,.2],[5.2,.5,brass],[5.7,.66,iron],[5.75,.6,ink]],8);s.obj(s.taper,s.accent,x+.3,6.4,z-.4,.42,1.3,.42);s.obj(s.taper,'#fff087',x+.36,6.15,z-.3,.22,.85,.22);for(let i=0;i<6;i++){const w=i*TAU/6;s.beam(iron,.045,[x+.3+sin(w)*.64,5.6,z-.4+cos(w)*.64],[x+.3+sin(w)*.8,6.3,z-.4+cos(w)*.8])}
  for(let i=0;i<9;i++)s.beam(brass,.05,[x-.35,.15+i*.31,z+1.35-.07*i],[x+.35,.15+i*.31,z+1.35-.07*i]);for(const e of both)s.beam(iron,.05,[x+e*.37,-.2,z+1.4],[x+e*.37,2.9,z+.72]);glass(s,x-.6,2.92,z+.3)
 },
 s=>{ // A marble stair to a winged perch.
  const x=-.3,z=-2.6;for(let i=0;i<8;i++)s.box(i%2?white:'#d9e6e6',x-.4,(.32*(i+1))/2-.2,z+1.9-.27*i,1.5,.32*(i+1)+.2,.29);s.box(white,x,1.1,z-.6,2.6,3,1.6);s.box(gold,x,2.62,z-.6,2.8,.12,1.8)
  for(const e of both){turned(s,x+e*1.2,z-1.2,[[2.6,.24],[2.8,.22,gold],[4.4,.17,white],[4.55,.3,gold]],8);for(let i=0;i<5;i++){const w=.25+i*.27,L=2-.25*i;s.face(i%2?gold:white,[x+e*1.2,4.6,z-1.2],[x+e*(1.2+sin(w)*L*.6+cos(w)*.18),4.6+cos(w)*L*.6-sin(w)*.12,z-1.15],[x+e*(1.2+sin(w)*L),4.6+cos(w)*L,z-1.25],[x+e*(1.2+sin(w)*L*.6-cos(w)*.16),4.6+cos(w)*L*.6+sin(w)*.1,z-1.2])}}
  s.beam(gold,.08,[x-1.2,4.5,z-1.2],[x+1.2,4.5,z-1.2]);s.gem('#ffe58a',x,4.9,z-1.2,.28,.45,.2);glass(s,x-.2,2.68,z-.3)
 }
]

// Something has gone wrong with each ride. Its bulk sits left of the marker,
// where main.js keeps feet out of it.
const X=-.944,Z=-2.17
const rides=[null,
 s=>{ // An ore cart off its rails.
  for(const z of [-2.75,-1.6])s.beam(metal,.06,[-3.6,.03,z],[1.4,.03,z]);for(let i=0;i<7;i++)s.box(wood,-3.4+i*.75,-.02,Z,.24,.1,1.7);const P=(a,h,d)=>[X+a*cos(.4)-h*sin(.4),.55+a*sin(.4)+h*cos(.4),Z+d]
  for(const d of both){s.face(iron,P(-1.1,0,d*.6),P(1.1,0,d*.6),P(1.4,1.1,d*.8),P(-1.4,1.1,d*.8));s.beam(copper,.07,P(-1.4,1.1,d*.8),P(1.4,1.1,d*.8))}for(const e of both){s.face('#6a5f70',P(e*1.1,0,-.6),P(e*1.1,0,.6),P(e*1.4,1.1,.8),P(e*1.4,1.1,-.8));s.beam(copper,.07,P(e*1.4,1.1,-.8),P(e*1.4,1.1,.8));for(const d of both){const q=P(e*.7,-.2,d*.65);s.obj(s.shaft,ink,...q,.34,.13,.34,PI/2);s.obj(s.shaft,brass,q[0],q[1],q[2]+d*.05,.13,.14,.13,PI/2)}}
  s.face(ink,P(-1.1,.1,-.6),P(1.1,.1,-.6),P(1.1,.1,.6),P(-1.1,.1,.6));for(let i=0;i<13;i++){const w=i*2.4;s.obj(s.stone,i%3?copper:slate,X-1.4+sin(w)*.12*i,.15+(i<4?.5:0),Z+.5+cos(w)*.1*i,.26,.22,.24,i,w)}s.gem(s.light,X+.4,1.7,Z+.5,.1,.2,.1)
 },
 s=>{ // A sled through the crust, one runner snapped.
  const P=(a,h,d)=>[X+a,.5+h-.2*a,Z+d];for(const d of both){s.beam(cedar,.08,P(-1.8,-.3,d*.6),P(d>0?.5:1.5,-.3,d*.6));if(d<0){s.beam(cedar,.08,P(1.5,-.3,-.6),P(2,.3,-.6))}else s.beam(cedar,.08,[X+1.2,.12,Z+1.3],[X+2.3,.2,Z+1]);for(const a of [-1.3,0,1])s.beam(wood,.06,P(a,-.3,d*.6),P(a,.12,d*.6))}for(let i=0;i<5;i++)s.box(i%2?plank:cedar,X-.1,.66,Z-.56+i*.28,3.1,.09,.25,0,0,-.2)
  s.crate(X-1.1,.92,Z-.1,.7);s.barrel(X-.1,.75,Z-.1,.3);s.obj(s.stone,'#e8dccb',X+.8,.8,Z,.55,.42,.5);s.beam(twine,.03,P(-1.6,.9,.6),P(1.2,.6,.6));s.beam(twine,.03,P(-1.6,.9,-.6),P(1.2,.6,-.6))
  for(let i=0;i<8;i++){const w=i*TAU/8;s.gem(i%2?snow:s.accent,X+.6+sin(w)*1.7,.02,Z+cos(w)*1.15,.36,.24,.3,.3*sin(i),w,.3)}for(const e of [0,.35]){s.beam(plank,.05,[2.4+e,-.1,-1.9],[2.7+e,2.1,-2.3]);s.beam(plank,.05,[2.7+e,2.1,-2.3],[2.75+e,2.3,-2.1])}s.pennant(X-1.5,2.7,Z-.4,.7)
 },
 s=>{ // A balloon basket that came down hard.
  turned(s,X,Z,[[-.1,.75],[.2,.85,cedar],[.35,.9,twine],[.95,1,plank],[1.1,1.05,twine],[1.2,1.02,wood]],9);s.obj(s.shaft,ink,X,.9,Z,.86,.1,.86);const C=[X-1.1,1.1,Z-1.1];
  for(let i=0;i<9;i++){const A=i*TAU/9,B=(i+1)*TAU/9;for(let j=0;j<4;j++){const f=(w,q)=>[C[0]-.7+sin(w)*2.1*sin(q)*1.05,max(.02,C[1]+1.45*cos(q)*(.9+.25*sin(w*2))),C[2]-.3+cos(w)*1.5*sin(q)];s.face((i+j)%2?s.dye:j%2?'#f4b5ff':cream,f(A,j*PI/5),f(B,j*PI/5),f(B,(j+1)*PI/5),f(A,(j+1)*PI/5))}}
  for(let i=0;i<5;i++){const w=i*1.1-2.6;s.beam(twine,.025,[X+sin(w),1.15,Z+cos(w)],[C[0]+sin(w)*1.1,1.7,C[2]+.5])}for(const [a,d] of [[1.35,.3],[1.6,-.4],[-.2,1.4]])s.obj(s.stone,'#c9a878',X+a,.2,Z+d,.26,.3,.24);s.beam(brass,.09,[X+.5,1.15,Z+.6],[X+1.1,1.6,Z+1.1]);s.gem(s.light,X,1.75,Z,.18,.3,.18)
 },
 s=>{ // A wagon sunk to its hubs in sand, its water jars spilled.
  const P=(a,h,d)=>[X+a,.55+h+.12*a,Z+d];for(let i=0;i<5;i++)s.box(i%2?plank:cedar,X,.55,Z-.64+i*.32,3.2,.12,.3,0,0,.12);for(const d of both){s.box(s.dye,X,.95,Z+d*.8,3.2,.6,.1,0,0,.12);s.box(gold,X,1.27,Z+d*.8,3.3,.09,.14,0,0,.12);for(const a of [-1,1]){const q=P(a,-.3,d*1);for(let i=0;i<9;i++){const A=(i/9-.5)*PI,B=((i+1)/9-.5)*PI;s.beam(wood,.09,[q[0]+sin(A)*.75,q[1]+cos(A)*.75-.1,q[2]],[q[0]+sin(B)*.75,q[1]+cos(B)*.75-.1,q[2]]);if(i%2)s.beam(cedar,.045,[q[0],q[1]-.1,q[2]],[q[0]+sin(A)*.72,q[1]+cos(A)*.72-.1,q[2]])}}}
  for(let j=0;j<4;j++){const a=-1.4+j*.9,f=w=>P(a,.7+1.25*cos(w),1.0*sin(w)*.85);for(let i=0;i<6;i++){const A=(i/6-.5)*PI,B=((i+1)/6-.5)*PI;s.beam(wood,.04,f(A),f(B));if(j<2){const g=w=>P(a+.9,.7+1.25*cos(w),1.0*sin(w)*.85);s.face(i%2?cream:'#e4b574',f(A),f(B),g(B),g(A))}}}
  for(const [a,d,t] of [[1.7,1.2,0],[2.2,.5,1.4],[1.3,1.7,1.5]])if(t)s.obj(s.stone,'#bb7047',X+a,.2,Z+d,.4,.26,.26,0,t);else turned(s,X+a,Z+d,[[0,.2],[.35,.34,'#bb7047'],[.7,.15,'#d98a4a'],[.85,.2,gold]],8);for(const a of [-1.2,.6])s.obj(s.stone,'#ffe0a0',X+a,.02,Z+1.1,1,.3,.6)
 },
 s=>{ // A traveller's litter, held fast by vines that were not here yesterday.
  s.box(cedar,X,.6,Z,2.5,.16,1.3,0,0,.14);for(const d of both){s.beam(plank,.07,[X-2.3,.3,Z+d*.7],[X+2.3,.95,Z+d*.7]);for(const a of both)s.beam(wood,.06,[X+a*1.15,.5+.16*a,Z+d*.6],[X+a*1.05,2.2+.16*a,Z+d*.6])}for(let i=0;i<6;i++){const a=-1.3+i*.433;s.face(i%2?cream:s.dye,[X+a,2.25+.14*a,Z-.75],[X+a+.433,2.25+.14*(a+.4),Z-.75],[X+a+.433,2.7+.14*(a+.4),Z],[X+a,2.7+.14*a,Z]);s.face(i%2?cream:s.dye,[X+a,2.25+.14*a,Z+.75],[X+a+.433,2.25+.14*(a+.4),Z+.75],[X+a+.433,2.7+.14*(a+.4),Z],[X+a,2.7+.14*a,Z])}
  for(let k=0;k<5;k++){const f=q=>[X-1.7+k*.8+.5*sin(q*5+k),-.2+2.6*sin(q*PI*.62),Z+1.15-2*q+.3*cos(q*6+k)];for(let i=0;i<8;i++){s.beam(i%2?leaf:'#3c6b45',.12-.01*i,f(i/8),f((i+1)/8));if(i%3===1){const q=f(i/8);s.gem(bone,q[0]+.12,q[1]+.1,q[2],.05,.22,.05,0,0,k)}}const q=f(1);s.gem(k%2?'#ff5f7f':'#ff8fa8',...q,.2,.2,.16)}
  s.obj(s.stone,'#a82f3a',X-.4,.82,Z,.55,.24,.45);s.crate(1.9,0,-2.3,.6)
 },
 s=>{ // A steam cart with its boiler split.
  s.box(iron,X,.72,Z,2.9,.2,1.3,0,0,-.08);for(let i=0;i<8;i++){const A=i*TAU/8,B=(i+1)*TAU/8,f=(w,a)=>[X+a,1.45+.62*cos(w),Z+.62*sin(w)];if(i!==1)s.face(i%3?iron:rust,f(A,-1.2),f(B,-1.2),f(B,.7),f(A,.7));for(const a of [-1.2,-.3,.7])s.beam(brass,.05,f(A,a),f(B,a));s.face('#6a5f70',[X+.7,1.45,Z],f(A,.7),f(B,.7))}s.gem(s.accent,X-.2,1.7,Z+.3,.6,.3,.25);s.gem(s.light,X-.2,1.75,Z+.35,.3,.18,.2);turned(s,X-.8,Z,[[1.9,.18],[3,.18,iron],[3.15,.34,rust],[3.3,.3,ink]],8)
  for(const [a,d] of [[-.9,.8],[.9,.8],[-.9,-.8]]){s.obj(s.hoop,ink,X+a,.5,Z+d,.55,.55,.9);for(let i=0;i<6;i++)s.beam(rust,.045,[X+a,.5,Z+d],[X+a+sin(i*TAU/6)*.5,.5+cos(i*TAU/6)*.5,Z+d])}s.obj(s.hoop,ink,2.3,.12,-.9,.55,.55,.9,PI/2-.15);s.box(s.dye,X+1.2,1.15,Z,.5,.7,1.1);s.beam(brass,.05,[X+.8,1.5,Z],[X+1.1,2,Z]);s.obj(s.hoop,brass,X+1.1,2,Z,.24,.24,.3,1.2)
  for(let i=0;i<8;i++){const w=i*2.4;s.obj(s.stone,i%3?ink:'#ff7a2a',X+sin(w)*(1.2+.1*i),.07,Z+1.2+cos(w)*.5,.16,.12,.15,i)}
 },
 s=>{ // A pilgrim's bell cart, stopped by a broken shaft.
  s.box('#e2b45e',X,.75,Z,2.8,.16,1.4,0,0,-.1);for(const d of both){s.box(white,X,1.05,Z+d*.7,2.8,.45,.09,0,0,-.1);s.box(gold,X,1.29,Z+d*.7,2.9,.08,.13,0,0,-.1);band(s,white,X-.5,.68,Z+d*.86,.52,.7,.07,12);for(let i=0;i<8;i++)s.beam(gold,.035,[X-.5,.68,Z+d*.86],[X-.5+sin(i*TAU/8)*.55,.68+cos(i*TAU/8)*.55,Z+d*.86]);for(const a of [-1.1,1.1])s.beam(white,.07,[X+a,.8-.1*a,Z+d*.6],[X+a*.6,3-.1*a,Z])}
  s.beam(gold,.08,[X-.75,3.05,Z],[X+.75,2.92,Z]);turned(s,X,Z,[[1.5,.62],[1.62,.6,gold],[2.1,.4,'#ffd98a'],[2.5,.3,gold],[2.65,.08,brass],[2.95,.05,brass]],10);s.gem(brass,X,1.45,Z,.14,.18,.14);s.beam(plank,.07,[X+1.4,.6,Z+.4],[X+2.2,.3,Z+.5]);s.beam(plank,.07,[X+2.5,.1,Z+.6],[X+3.4,.12,Z+.9])
  for(let i=0;i<9;i++){const w=i*2.4;s.gem(['#ff9d7a','#ffd9f0','#fffcb1'][i%3],X+.9+sin(w)*.18*i,.08+(i<3?.9:0),Z+.7+cos(w)*.12*i,.12,.08,.12)}s.face('#28cdec',[X-.75,3,Z+.05],[X+.0,2.95,Z+.05],[X-.1,2.1,Z+.6],[X-.6,2.2,Z+.6])
 }
]
export const sites={vault:shrines,camp:shelters,scout:lookouts,rescue:rides}

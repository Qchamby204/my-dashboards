'use strict';

// The response is drawn before the story commits the choice. Memories from
// another island carry their own landmark, not the player's current island.
// No timers or save flags are used. Removing a shot retires all its motion.
const storyBeats=(()=>{
 const seq=(n,render)=>Array.from({length:n},(_,k)=>render(k)).join('');
 const film=(file,x,y,w,h=w)=>'<image href="'+file+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>';
 const ink='#38263b',paper='url(#sbPaper)',gold='url(#sbBrass)',copper='url(#sbCopper)',sea='url(#sbSea)',flame='url(#sbFire)';
 const dot=(x,y,r,fill,stroke='none',width=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const path=(d,fill,stroke='none',width=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const line=(d,col,width=2)=>path(d,'none',col,width);
 const trace=(d,col,width=3,delay=0,time=1.4)=>'<path class="sbTrace" pathLength="1" d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+width+'" style="--t:'+delay+'s;--d:'+time+'s"/>';
 const group=(cls,content,delay=0)=>'<g class="'+cls+'" style="--t:'+delay+'s">'+content+'</g>';
 const place=(x,y,draw,rot=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+k+')">'+draw+'</g>';
 const halo=(x,y,r,colour=flame,opacity=.4)=>'<g opacity="'+opacity+'">'+dot(x,y,r,colour)+'</g>';
 const glint=(x,y,k,delay=0)=>place(x,y,group('sbGlint',halo(0,0,22)+path('M0 -21 Q2 -2 15 0 Q2 2 0 21 Q-2 2 -15 0 Q-2 -2 0 -21','#fffde0'),delay),0,k);
 const thread=d=>line(d,'#631c2e',9)+line(d,'#e22c3f',6)+trace(d,'#ff9485',1.8,.08);
 const screw=(x,y)=>dot(x,y,6,gold,'#6e3b20',1.5)+line('M'+(x-2)+' '+(y+2)+'l4 -4','#85502d',2);
 const curve=(name,stops,radial=false)=>{
  const tag=radial?'radialGradient':'linearGradient';
  return '<'+tag+' id="sb'+name+'" '+(radial?'':'x1="0" y1="0" x2=".38" y2="1"')+'>'+
   stops.map((s,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+s.slice(0,7)+'" stop-opacity="'+(s[7]==='0'?0:1)+'"/>').join('')+'</'+tag+'>'
 };
 const colours='<defs>'+
  curve('Paper',['#ffd58b','#fff5cd','#f7d897','#c9844c'])+
  curve('Brass',['#fff4b1','#efa442','#fff7c9','#e99738','#965028'])+
  curve('Copper',['#823824','#ef8840','#ffce86','#bc5028','#682820'])+
  curve('Sea',['#62e7e6','#1f809c','#193956','#0a2039'])+
  curve('Fire',['#fffddd','#ffda7e','#ed913500'],true)+
  curve('Shade',['#081834','#0c2446','#162e5300'],true)+
  curve('Mist',['#f6ffff','#67f2fe','#27d6fb00'],true)+
  '</defs>';
 const stars=(offset=0)=>glint(68,92,.74,.75+offset)+glint(328,247,.66,1.32+offset)+glint(298,74,1.1,.95+offset);
 const rays=(x,y,r,n,col,weight)=>seq(n,j=>place(x,y,line('M0 -'+r+'v'+(j%2?-r*.28:-r*.52),col,weight),j*360/n));
 const sun=(x,y,r,col)=>rays(x,y,r*1.25,14,col,3)+dot(x,y,r,'none',col,4)+dot(x,y,r*.65,col);
 const moon=(x,y)=>place(x,y,path('M4 -27 A27 27 0 1 0 26 11 Q-7 18 4 -27','#234067'));
 const inkLines=(x,y,len,n,col='#79402b')=>seq(n,j=>
  place(x,y+j*13,'<path d="M0 0 h'+(len-j%3*11)+'" fill="none" stroke="'+col+'" stroke-dasharray="'+(j%2?'2 6 13 6 4 7 22 7':'13 5 2 5 6 4 1 4')+'" stroke-width="3"/>'));
 const frame='M78 72 Q101 69 110 53 L289 53 Q294 67 322 72 L328 270 Q309 274 295 292 L101 292 Q91 274 72 270Z';
 const parchment=()=>path(frame,'url(#sbPaper)',ink,5)+
  line('M94 83Q111 80 121 68H280Q284 80 305 83L311 260H303Q291 263 282 277H113Q107 262 89 259Z','#a45e36',2)+
  line('M122 88H276 M148 254H250','#bf8047',2);
 const sail=(col)=>path('M117 188Q202 202 284 175L251 212L163 218Z',col)+
  line('M198 187V108M164 192V135M230 186V126',col,5)+
  path('M196 115Q165 140 172 176L195 179Q184 156 196 115 M205 126Q249 173 208 180Q221 159 205 126 M236 147L263 167L239 176Z M159 148L124 180L154 182Z M201 111L231 116L199 124Z',col)+
  trace('M120 223q20 -10 39 0t39 0t39 0t39 0',col,4,.22,.67);
 // Bellhaven. The charcoal impression and the matching nameplate share
 // exactly the same hull, pennant and four waves.
 function bell(j){
  if(!j)return place(0,2,parchment()+group('sbImprint',sail('#423b42'))+
   thread('M58 290Q35 234 115 265T243 287Q347 264 368 299'),-8)+stars();
  const plate=path(frame,copper,ink,5)+place(12,10,path(frame,'none',gold,5),0,.94)+
   dot(200,171,93,'#743824',gold,5)+dot(200,171,84,copper,'#55291e',2)+
   place(1,-3,sail('#ffdb87'))+sail('#492836')+
   screw(109,87)+screw(290,87)+screw(108,257)+screw(291,257);
  return group('sbSettle',plate)+glint(124,111,1.2,.57)+glint(249,215,.92,1.2)+glint(289,86,.76,1.7)
 }
 function net(side){
  const rope=seq(5,k=>line('M'+(205-k*23)+' 80l-45 145 M'+(95+k*23)+' 80l45 145','#d69752',3));
  return '<g transform="'+(side?'translate(400 0) scale(-1 1)':'translate(0 0)')+'">'+group('sbCut',
   line('M63 62L202 79M39 233L201 216','#672b20',9)+line('M63 62L202 79M39 233L201 216',gold,5)+rope+
   seq(3,k=>dot(86+k*45,66+k*5,13,sea,'#ffdf99',3)+dot(82+k*45,62+k*5,4,'#eaffff')) )+'</g>'
 }
 // Coral Key. The two halves of the snapped rigging swing on their own
 // moorings. The shoal emerges in depth behind the last falling float.
 function coral(j){
  if(j)return net(false)+net(true)+group('sbShoal',film('roster/20-attack',58,70,176)+
   place(191,99,film('roster/20-attack',0,0,110),-10)+place(222,196,film('roster/20-attack',0,0,85),3))+
   seq(9,k=>group('sbBubble',dot(80+(k*31)%250,240-(k%3)*24,4+3*(k%4),'none','#c7ffff',2),k*.25));
  const cuff=path('M47 75 H329L345 269Q210 295 60 267Z','#103555',ink,6)+
   path('M48 83 H326L337 140Q208 163 54 141Z',sea,ink,3)+line('M51 126Q185 149 333 128 M61 243Q210 267 342 243',gold,10)+
   dot(119,191,38,copper,ink,4)+dot(119,191,31,sea,gold,3)+path('M119 166L127 184L146 191L126 197L119 217L113 197L94 191L113 184Z',gold)+
   seq(7,k=>group('sbPop',line('M'+(181+19*k)+' 206l10 -'+(k===1||k===4||k===6?33:14),'#ffdc85',6),.24+k*.11));
  return place(-13,14,cuff,-7)+seq(3,k=>group('sbFloat',dot(76+k*56,116,23,sea,'#ffcb78',4)+dot(71+k*56,109,6,'#fffde8'),k*.32))+stars()
 }
 // Cinder Cay. The two stamped times and Mira's two red suns occupy
 // the same places on the page, so the second image echoes the first.
 function ledger(j){
  const cover=path('M48 51H345V296H48Q35 291 35 279V66Q35 56 48 51','#692b2d',ink,5)+
   path('M64 45Q133 34 192 57Q255 37 327 47V272Q253 259 192 286Q131 260 64 272Z',paper,ink,3)+
   line('M193 59V280','#b0723c',4)+inkLines(79,83,96,2)+inkLines(209,83,97,2)+inkLines(79,217,96,3)+inkLines(208,217,96,3);
  const d='M99 129Q119 112 142 117 C182 125 176 194 138 194Q81 201 89 155Q89 137 105 124 M220 134 Q239 112 264 118 C304 129 302 188 267 195 Q213 204 216 162Q216 143 229 123';
  return place(3,3,cover+group('sbPop',sun(129,157,19,j?'#d8492e':'#a85625'),.17)+
   group('sbPop',j?sun(257,155,19,'#eb6324'):moon(255,154),.55)+
   (j?thread('M53 290L215 299L355 270 M274 49Q275 166 323 287'):
     trace(d,'#bd4124',3,.56)+group('sbTurn',path('M280 43L326 99Q298 83 279 88Z','#ffeab0','#a35f32',3),1.12)),-5)+stars()
 }
 const compass=()=>dot(199,169,129,copper,ink,6)+dot(199,169,122,gold,'#66261c',5)+
  dot(199,169,111,sea,ink,4)+rays(199,169,73,40,'#f7dc91',1.8)+dot(199,169,67,'#183755',gold,4);
 const pulse=(x,y,k)=>seq(2,n=>place(x,y,group('sbPing',dot(0,0,k,'none','#befaff',3),.12+n*.6)));
 function fern(j){
  if(!j)return compass()+place(199,169,group('sbTune',path('M0 -96L22 6L0 96L-22 0Z',gold,ink,4)+
    path('M0 -90L1 -2L-18 -1Z','#ff5734')+path('M0 90L1 5L18 4Z','#68efff')))+
    dot(199,169,19,copper,ink,3)+dot(199,169,12,'#baffff')+pulse(199,169,72)+stars();
  const chart=parchment()+path('M92 183Q119 167 136 199L145 225Q128 256 101 234Z M203 143L211 119L237 116L250 147L228 169L205 159Z M255 102L303 90L299 135L265 131Z','#619b87','#325d55',3);
  return chart+line('M112 233Q167 134 227 145T287 99 M114 220Q201 224 222 177T287 99',ink,7)+
   trace('M112 233Q167 134 227 145T287 99 M114 220Q201 224 222 177T287 99','#ffde54',4,.13)+
   dot(112,226,8,'#f7623c',ink,2)+group('sbPop',path('M290 61L262 104H278L262 140L306 92H287Z',gold,ink,3),1.2)+glint(289,100,1.6,1.4)+pulse(114,226,23)
 }
 const lantern=()=>line('M-15 -44q-12 -36 15 -36t15 36',gold,6)+
  path('M-31 -32L-25 43H25L31 -32Z',flame,ink,5)+
  path('M-40 -29L-25 -41H25L40 -29L0 -21Z M-34 43H34L26 57H-26Z',gold,ink,4)+
  line('M-18 -25L-15 43M18 -25L15 43',gold,4)+halo(0,8,74)+
  group('sbWick',path('M-11 33Q-26 17 3 -12Q4 4 12 6Q23 24 9 33Z','#ffffd5'));
 // Voltridge. The recording is cut into a copper disc as the houses go
 // dark, or the lift climbs the ridge and all three station lights hold.
 function volt(j){
  const homes=seq(3,k=>film('architecture/4-home',38+85*k,153-k*25,113));
  if(!j)return group('sbOut',homes)+group('sbRise',
   dot(175,171,119,copper,ink,6)+seq(10,k=>dot(175,171,35+k*8,'none',k%2?'#773025':'#ffd097',1.8))+
   dot(175,171,30,sea,ink,4)+screw(175,171)+trace('M46 174H77L90 154L105 190L123 132L137 219L161 101L184 238L202 154L224 195L248 170H291','#fff7ba',5,.26,1.48)+
   place(310,236,lantern(),5,.93),.42)+glint(109,81,1,.85);
  const cage=path('M-51 -36H51L43 52Q0 69 -43 52Z','#b53832',ink,5)+
   path('M-46 -29H46L44 15H-44Z',sea,gold,5)+line('M0 -52V18M-45 23H45',gold,4)+
   path('M-55 -32L-36 -48H36L55 -32Z M0 26L11 36L0 48L-11 36Z',gold,ink,3)+dot(0,-57,9,gold,ink,4);
  return homes+seq(3,k=>group('sbPop',halo(95+85*k,204-k*25,42,flame,.6),.32+k*.17))+
   line('M35 204L369 29',ink,11)+line('M35 204L369 29',gold,4)+place(267,139,group('sbLift',cage))+stars()
 }
 function spring(j){
  if(j)return place(3,2,parchment()+inkLines(113,119,167,8)+
   group('sbSettle',path('M74 166L321 161L326 202L78 210Z','#ffedba','#8d572e',3)+inkLines(106,182,189,1))+
   trace('M41 288Q124 304 220 267C330 222 251 153 206 166C159 175 191 215 225 197Q266 179 231 146Q212 129 192 162Q130 217 48 153','#d11d3b',7,.14,1.65),-5)+glint(222,171,1.3,1.81);
  const ice=path('M14 229L63 58L109 211L146 153L186 215L307 90L372 209L189 274Z',sea,'#ceefff',2)+
   line('M26 232L66 99L58 208M244 176L302 116L282 222M148 173L157 221','#a5f6ff',3);
  return ice+film('architecture/5-site',31,23,325,272)+
   group('sbJoinA',halo(177,186,57,'url(#sbMist)',.67)+dot(177,186,9,'#eeffff'))+
   group('sbJoinB',halo(222,186,57,flame,.76)+dot(222,186,9,'#ffffdd'))+
   place(199,236,'<g transform="scale(1 .28)">'+pulse(0,0,92)+'</g>')+stars(.45)
 }
 const crescent='M36 234 C67 331 344 321 354 214 Q323 262 213 266 Q86 267 36 234Z';
 function gloam(j){
  const water=seq(5,k=>line('M'+(40+k*7)+' '+(246+11*k)+'q19 -10 41 0t41 0t41 0t41 0t41 0t41 0t41 0','#70d3f6',2));
  if(!j)return water+group('sbBow',film('roster/49',151,12,228,239))+
    place(109,178,group('sbRaise',lantern()))+glint(229,117,.81,.62)+glint(93,123,.61,1.1);
  return water+dot(201,171,158,flame)+place(199,151,lantern(),0,1.35)+
   group('sbPop',path(crescent,gold,ink,3),.34)+trace('M53 249C76 316 332 313 343 233','#fffbd5',5,.28,.87)+stars()
 }
 function gear(x,y,r,cls){
  const cogs=seq(12,k=>place(0,0,path('M-10 -87L-9 -106H9L10 -87Z',gold,ink,3),k*30))+
    dot(0,0,90,copper,ink,4)+dot(0,0,72,sea,gold,4)+rays(0,0,45,6,gold,10)+dot(0,0,45,gold,ink,4)+dot(0,0,23,sea,ink,4);
  return place(x,y,group(cls,cogs),0,r/100)
 }
 function summit(j){
  if(!j)return film('architecture/7-site',39,19,317,272)+
   group('sbTight',path('M10 144Q166 209 386 147L361 178L380 193Q206 253 20 188L43 171Z','#ac2038',ink,4)+
   line('M40 160Q154 212 343 164M49 189Q213 238 352 193','#ffb783',4)+
   path('M188 194L131 303L168 279L178 311L204 202L236 287L255 264L292 277L218 184Z','#d13738',ink,4))+
   group('sbPop',dot(201,201,44,copper,ink,4)+dot(201,201,37,sea,gold,4)+sun(201,201,15,'#ffdf8c'),.4)+glint(204,195,1.87,.55);
  return gear(127,201,106,'sbClock')+gear(272,113,72,'sbBack')+
   group('sbSpring',line('M152 205Q179 143 262 173T311 236',ink,12)+line('M152 205Q179 143 262 173T311 236',gold,8)+
   dot(134,207,53,sea,ink,5)+trace('M134 206C115 173 90 219 133 236 C193 241 202 139 123 148 C43 161 56 263 125 264',gold,8,.16,.7))+
   trace('M201 138L241 197L275 136','#fff3a5',5,.93,.45)+glint(270,134,1.8,1.42)
 }
 // The post and the chick keep their positions across the cut. Both
 // rescues finish at the partner's feet, even with motion turned off.
 function shore(method,starter){
  const post=path('M271 125L274 272Q313 282 348 268L354 122Z',copper,ink,5)+
   line('M286 154L291 255M301 231L297 172M335 145L329 262M318 217L316 153','#7d3a2b',3)+
   path('M259 119C259 98 364 98 364 119L364 134C367 154 255 152 259 134Z',paper,ink,5)+
   line('M260 120Q300 138 362 121','#975727',3)+screw(344,137)+
   seq(3,k=>place(0,k*10,line('M269 157Q312 170 354 157',ink,14)+line('M269 157Q312 170 354 157','#efb660',9)+
    line('M269 155Q312 168 354 155','#fff8c2',2)));
  const foam=seq(3,k=>place(8+k*15,266+k*14,line('M11 0q22 -12 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0',k?'#48c5dc':'#e1fcff',4)));
  const friend='<g transform="translate(159 89) scale(-1 1)">'+
   film(starter===4?'voices/4':starter===7?'first/7':'first/1',0,0,168,175)+'</g>';
  const dock=path('M4 250L139 233L236 253L232 276L9 293Z',copper,ink,5)+
   line('M10 263L232 256','#ffc770',5)+screw(28,275)+screw(138,269);
  const chick=(x,y)=>film('roster/10',x-65,y-108,130,120);
  // One framed picture of the harbour. The rescue no longer floats in the sky.
  const frame='<defs><clipPath id="sbFrame"><rect x="6" y="22" width="366" height="294" rx="24"/></clipPath><linearGradient id="sbSky" x2="0" y2="1"><stop stop-color="#3f8fd6"/><stop offset=".62" stop-color="#ffd9a4"/></linearGradient><linearGradient id="sbSea" x2="0" y2="1"><stop stop-color="#2fa3c4"/><stop offset="1" stop-color="#0c3f73"/></linearGradient></defs><g clip-path="url(#sbFrame)"><rect x="6" y="22" width="388" height="294" fill="url(#sbSky)"/><circle cx="92" cy="128" r="27" fill="#fff4cf"/><path d="M6 168L60 132 108 160 170 118 238 158 290 138 394 172V200H6Z" fill="#6d86b8"/><rect x="6" y="188" width="388" height="130" fill="url(#sbSea)"/><path d="M60 206h64M36 222h40M150 214h58M250 206h30M340 220h42" stroke="#fff1c4" stroke-width="4" opacity=".7"/></g><rect x="6" y="22" width="366" height="294" rx="24" fill="none" stroke="#f2d490" stroke-width="5"/>';
  const scene=frame+post+foam+dock+friend;
  if(method==='post')return scene+group('sbPerch',chick(307,121))+trace('M228 61l-21 -11M237 44l-12 -22','#ffef97',7);
  if(method==='plank')return scene+
   path('M125 246L285 119L303 128L150 261Z',paper,ink,5)+
   line('M159 240L281 139M179 231L173 222M252 168L246 159','#a26c44',3)+
   group('sbHops',chick(177,217),.08)+stars();
  return scene+group('sbLeap',chick(194,242),.08)+
   group('sbSling',path('M117 167Q174 281 276 182L282 213Q180 318 115 183Z','#c3263f',ink,4)+
    line('M122 182Q178 281 277 193','#ffcc7e',4)+
    path('M278 201Q301 191 323 238L304 232L300 249L279 217Z','#ec4948',ink,4)+
    dot(277,199,17,'#b52039',ink,4)+line('M271 212L284 187','#ffb478',4),.08)+stars()
 }
 const all=[bell,coral,ledger,fern,volt,spring,gloam,summit];
 function draw(i,j,starter){
  return '<svg aria-hidden="true" viewBox="0 0 400 338" preserveAspectRatio="xMidYMid meet" fill="none" stroke-linejoin="round" stroke-linecap="round">'+
   colours+'<ellipse cx="200" cy="177" rx="208" ry="170" fill="'+(i==='shore'?'none':'url(#sbShade)')+'"/>'+(i==='shore'?shore(j,starter):all[i](j))+'</svg>'
 }
 function site(opts){
  const src=opts?.focus?.[0];
  const match=typeof src==='string'&&/^landmark\/([0-7])\.webp$/.exec(src);
  return match?+match[1]:null
 }
 function establish(opts){
  const i=site(opts);
  if(i===null||opts.focus.length!==1)return opts;
  return {...opts,focus:['architecture/'+i+'-site.webp']}
 }
 function select(r,answer){
  if(!r)return;
  const [by,line,opts]=r.rows[r.n];
  if(opts?.rescue==='post')return ['shore','post',S.starter];
  if(opts?.rescue==='landing')return ['shore',answer===1?'plank':'scarf',S.starter];
  if(by==='A decision'&&(answer===0||answer===1)&&all[S?.i])return [S.i,answer];
  // Reflection replays are addressed by the evidence's island, not by S.i.
  const i=site(opts);
  if(i===null||typeof books==='undefined')return;
  const k=books[i].answer.indexOf(line);
  if(k!==-1&&by===books[i].site)return [i,k]
 }
 function show(stage,mark){
  if(!stage.appendChild)return;
  stage.querySelector('.storyBeat')?.remove();
  if(!mark){delete stage.dataset.evidence;return}
  const el=document.createElement('div');
  el.className='storyBeat';el.setAttribute('aria-hidden','true');
  el.innerHTML=draw(...mark);stage.dataset.evidence=mark.join('-');
  stage.appendChild(el)
 }
 return {select,establish,show,draw}
})();

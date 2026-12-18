'use strict';
// Stage directions are in 200 x 200 anatomical space. Each hinge names a
// separate moving part, its pivot, travel, and outline in the painted sprite.
// The body and limbs share one texture. Clipping happens before rotation, so
// no body-sized stretch or squash is needed to bend an ear or raise a paw.
const voiceSheets=[4,5,12,13,164,165,206,207,208,209,271,272];
const voiceRedrawn=id=>voiceSheets.includes(+id);
const voiceRigs={
 1:['leaf',68,28,[
   [54,53,-6,'M-20 -30H72L79 39L45 61L-20 74Z'],
   [100,58,5,'M77 -30H140L139 48L126 84L110 66L78 46Z'],
   [143,141,-4,'M142 -30H220V180L164 171L125 157L115 123L133 98L143 59Z']
 ]],
 7:['tide',103,76,[
   [42,71,-6,'M-30 -25H43L45 40L43 64L33 83L-30 78Z'],
   [111,66,6,'M76 -30H149L142 34L121 61L106 70L89 61L86 47Z'],
   [148,124,4,'M148 -20H220V174L151 155L137 137L148 111L160 82L143 54Z']
 ]],
 10:['song',51,67,[
   [31,99,-6,'M-30 -30H30L39 68L34 96L40 132L-30 153Z'],
   [115,112,7,'M106 84L140 53L157 -30H226V127L169 143L125 135L108 123Z'],
   [135,148,-6,'M122 143L152 142L220 130L215 215L134 214L122 156Z']
 ]],
 109:['bell',64,127,[
   [132,118,-7,'M154 48L230 24L230 195L151 177L129 141L116 113L142 99Z'],
   [33,115,8,'M0 95L35 111L32 133L10 172H0Z'],
   [64,113,14,'M51 116L67 112L78 132L65 144L44 141Z']
 ]],
 146:['paper',26,80,[
   [131,119,-7,'M111 104L135 79L180 25L219 14L225 155L169 155L134 129L111 119Z'],
   [79,44,6,'M40 0H141V40L84 46L43 43Z']
 ]],
 154:['bell',58,142,[
   [133,68,7,'M150 -30H212V89L167 101L146 94L130 74L129 57Z'],
   [166,129,7,'M152 109L180 82L215 71L220 154L177 147L158 131Z'],
   [65,131,-13,'M48 133L62 128L75 144L68 159L40 157Z']
 ]],
 // Over-the-shoulder views of the Bloom and Tide starters.
 '1b':['leaf',135,42,[
   [80,145,7,'M0 0H90L95 40L78 78L87 106L96 138L74 146L31 164H0Z'],
   [146,64,10,'M84 0H158L154 47L136 57L122 79L95 54Z']
 ]],
 '7b':['tide',158,57,[
   [99,75,-11,'M10 0H120L119 47L104 91L78 94L41 64Z'],
   [79,156,-7,'M0 70L47 77L70 102L68 139L85 155L59 169L0 174Z']
 ]]
};
const voiceMarks=['#64ceff','#78fff5','#acff6d','#ffd665','#ff7d43','#dc9cff'];
function voiceTag(id,act='idle'){
 // The old hinged masks do not fit separately drawn cels.
 if(finalStarter(+id)||(act==='attack'&&hasStrikePose(+id)))return '';
 return voiceRigs[id]?' data-voice="'+id+'" data-part="'+act+'"':''
}
const voiceTextures=new Map(),voiceFrames=new Map();
// Resolve a normal same-origin game asset. The offline worker serves packed
// sprites as WebP, including on iOS. No remote URLs or extra file formats.
function voiceTexture(src){
 if(!voiceTextures.has(src)){
  const request=fetch(src).then(r=>{if(!r.ok)throw Error('sprite');return r.blob()}).then(blob=>new Promise((ok,fail)=>{
   const file=new FileReader;file.onload=()=>ok(file.result);file.onerror=fail;file.readAsDataURL(blob)
  })).catch(e=>{voiceTextures.delete(src);throw e});
  voiceTextures.set(src,request)
 }
 return voiceTextures.get(src)
}
function voiceDrawing(key,pose,tone,texture,w,h){
 const [kind,x,y,parts]=voiceRigs[key],sing=pose==='sing',hit=pose==='hit',attack=pose==='attack',live=sing||attack;
 const colour=kind==='fire'?voiceMarks[tone]:{pipes:'#e2bdff',ruby:'#ff94aa',chime:'#ffe38b',spore:'#ffb19d',shade:'#b589ff',stone:'#ffd689',ember:'#ffb85c',cloud:'#c6ecff',stars:'#fff4af',down:'#bcffd4',lantern:'#ffe882',tea:'#d4f6ff',apple:'#d3ff82',wheel:'#ffeab4',pastry:'#ffdfb5',sleep:'#c4d9ff',leaf:'#cffd55',tide:'#8bfaff',fork:'#7ffffd',snow:'#acfaff',bell:'#ffe36c',paper:'#ffcdb0',song:'#ffde72'}[kind];
 const interval={song:.81,bell:1.57,paper:1.05,tide:1.88,fork:.93,leaf:2.35,fire:1.5,snow:2.7}[kind]??(1.12+(Number(key)%11)*.105);
 let lenses='',limbs='',style='',mask='',ornament='';
 const turn=(i,a,b)=>'transform-origin:'+a+'px '+b+'px;animation:j'+i+' '+(hit?.29:attack?.52:sing?.68+i*.04:interval+.24*i)+'s ease-in-out '+(hit||attack?'1 both':'infinite');
 parts.forEach(([a,b,s,d],i)=>{
  const q=hit?-s*.84:attack?s*.89:sing?s*.77:s*.39;
  const stop=hit?'12%,34%':attack?'39%,71%':'50%';
  // Fork ears and the paper wing give a short double twitch before settling.
  const accent=kind==='fork'||kind==='paper';
  style+='@keyframes j'+i+'{0%{transform:rotate(0deg)}'+stop+'{transform:rotate('+q+'deg)}'+(accent&&!hit&&!attack?'67%{transform:rotate('+(-.32*q)+'deg)}78%{transform:rotate('+.48*q+'deg)}':'')+'100%{transform:rotate('+(attack?q*.72:0)+'deg)}}';
  lenses+='<clipPath id="limb'+i+'"><path d="'+d+'"/></clipPath>';
  mask+='<path d="'+d+'" fill="black" stroke="white" stroke-width="'+Math.max(11,Math.abs(q)*2.3)+'"/>';
  limbs+='<g style="'+turn(i,a,b)+'"><g clip-path="url(#limb'+i+')"><use xlink:href="#fur"/></g></g>'
 });
 const heart=(cx,cy,r)=>'<circle class="lit" cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#pulse)"/>';
 const spark=(cx,cy,k)=>'<path transform="translate('+cx+' '+cy+') scale('+k+')" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#fff" stroke="'+colour+'" stroke-width="1.2"/>';
 const line=(d,width=2)=>'<path d="'+d+'" fill="none" stroke-linecap="round" stroke="'+colour+'" stroke-width="'+width+'"/>';
 // A private habit lives on a longer clock than the breath. Each instrument
 // has a physical gesture and a visual reply even with sound turned off.
 const local=shape=>'<g transform="translate('+x+' '+y+')">'+shape+'</g>';
 const dots=(count,step=13,flour=false)=>Array.from({length:count},(_,j)=>{
  const cx=x+(j%4-1.5)*step,cy=y-Math.abs(Math.sin(j*1.7))*21-j*1.55;
  return flour?'<circle fill="'+colour+'" cx="'+cx+'" cy="'+cy+'" r="'+(1.2+j%3*.59)+'"/>':spark(cx,cy,.35+j%3*.18)
 }).join('');
 const steam=()=>local(line('M-5 0q-7-6-1-11t-1-12M4 5q-5-5 1-10t0-12',2));
 const motif=kind==='pipes'?dots(5,20)+local(line('M-5 0q6-4 0-8t0-8M20-2q6-4 0-8t0-8',2)):
  kind==='ruby'?spark(103,45,1.4)+spark(146,29,1.2)+spark(170,63,1):
  kind==='chime'?spark(89,153,.9)+spark(110,167,1.2)+spark(130,153,.9)+spark(177,159,.65):
  kind==='spore'?dots(9,14,true):
  kind==='pastry'?dots(11,20,true):
  kind==='shade'?line('M34 170Q53 157 78 180',3)+spark(55,167,.6):
  kind==='stone'?local(line('M-15 -12Q-25 1-14 13M12-9Q22 0 12 14',1.8))+spark(x,y,.69):
  kind==='ember'?local(line('M-20 -3a18 8 35 1 0 6 -8M-4 4a9 5 -43 1 1 5 -9',1.9))+dots(4,8,true):
  kind==='cloud'?local(line('M-14 8q-13-16 6-18q11-15 21 4q14 9 1 16H-7',2.5)):
  kind==='stars'?dots(5)+line('M51 46L68 30L80 44L98 25',1.2):
  kind==='down'?local(line('M-8-10Q21 20 55-8M-8-4Q21 26 55-2',1.5)):
  kind==='lantern'?heart(x,y,39)+spark(x,y,1.5):
  kind==='tea'?steam():
  kind==='apple'?heart(x,y,18)+spark(x-9,y-4,.55)+spark(x+11,y+4,.72):
  kind==='wheel'?local(line('M-22 19A32 31 0 0 1 4-33M23-16A28 27 0 0 1 6 25',2.1))+spark(x+3,y-33,.9):
  kind==='sleep'?local(line('M-10 1q-17 4-22-9q-3-13 4-11q7 2 0 7M-18 11q-22 3-27-13',2.2)):
  kind==='fire'?heart(x,y,29)+'<path d="M0 14Q-12 6-4-5L-3 1Q3-4 0-15Q15 2 6 11Z" transform="translate('+x+' '+y+')" fill="'+colour+'" opacity=".55"/>'+spark(x,y,.64):
  kind==='snow'?Array.from({length:5},(_,i)=>spark(91+i*18,39+Math.sin(i*1.2)*12,.43+i%2*.28)).join(''):
  kind==='leaf'?'<g class="dew">'+heart(x,y,13)+'<path d="M'+x+' '+y+'q-9 12 0 13q9-1 0-13Z" stroke="#146953" fill="#b9fff9"/>'+spark(x-1,y+8,.35)+'</g>':
  kind==='tide'?Array.from({length:3},(_,i)=>'<circle cx="'+(x+13*i)+'" cy="'+(y-i*9)+'" r="'+(5-i)+'" fill="#8befff66" stroke="white" stroke-width="1.6"/>').join(''):
  kind==='paper'?local(line('M-4 15q-11-6-14-18M3 29q-16-2-23-11',2)):
  kind==='bell'?spark(x,y,.92)+line('M'+(x-22)+' '+(y-5)+'q-5 8 2 18m40-18q5 8-2 18',2):
  kind==='fork'?heart(x,y,17)+spark(x,y,.94)+line('M'+(x-10)+' '+(y-8)+'q-8 9 0 17m20-17q8 9 0 17',2):
  spark(x,y,.55)+local(line('M-18 -4q-6 8-3 16M-29 -8q-8 9-5 20',3));
 ornament+='<g class="'+(live?'resonate':'habit')+'">'+motif+'</g>';
 if(kind==='fire'&&!hit){
  // The cub's tail and the kiln pipes answer in the colour of the whistle.
  const [u,v]=Number(key)===4?[173,49]:Number(key)===5?[160,33]:[158,52];
  ornament+=heart(x,y,20)+heart(u,v,21);
 }
 if(sing){
  for(let n=0;n<3;n++)ornament+='<g transform="translate('+(x+n*12-9)+' '+(y-5)+')"><g class="note" style="animation-delay:-'+n*.52+'s"><path stroke="#182749" stroke-width="2" fill="'+colour+'" d="M0 0v-15q3 6 10 4l-1 5-5-2V0C4 10-11 9-9 3Q-7-2 0 0Z"/></g></g>'
 }
 if(attack)ornament+=heart(x,y,24)+spark(x,y,1.15);
 if(hit)ornament+='<g class="impact">'+spark(65,53,1.13)+spark(100,31,.85)+spark(126,61,.53)+'</g>';
 const speed=live?'.7s':interval+'s';
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 200 200" preserveAspectRatio="none">
 <style>${style}
 .lit{animation:beat ${speed} ease-in-out infinite}
 .habit{animation:habit ${interval*2+1.7}s ease-in-out infinite}
 .resonate{animation:beat .55s ease-in-out infinite}
 .note{animation:reply 1.56s ease-out infinite}.impact{animation:flash .29s ease-out both}
 @keyframes flash{0%,100%{opacity:0}28%{opacity:1}}
 @keyframes beat{0%,100%{opacity:.44}48%{opacity:1}}
 @keyframes habit{0%,52%,99%,100%{opacity:0}64%,73%{opacity:1}83%{opacity:.25}89%{opacity:.9}}
 @keyframes reply{0%{opacity:0}15%{opacity:1}100%{opacity:0;transform:translate(${x<90?19:-21}px,-${Math.min(y-2,65)}px)}}
 @media(prefers-reduced-motion:reduce){*{animation:none!important}.habit{opacity:0}}
 </style>
 <defs><image id="fur" width="200" height="200" preserveAspectRatio="none" xlink:href="${texture}"/>
 <radialGradient id="pulse"><stop stop-color="white"/><stop offset=".4" stop-color="${colour}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>
 ${lenses}<mask id="body"><path fill="white" d="M0 0H200V200H0Z"/>${mask}</mask></defs>
 <g mask="url(#body)"><use xlink:href="#fur"/></g>${limbs}${ornament}</svg>`
}
Object.assign(voiceRigs,{
 4:['fire',67,136,[
  [166,116,-6,'M146 -30H225V145L173 135L157 110L146 93Z'],
  [51,133,14,'M0 105L38 108L55 132L49 170L0 165Z'],
  [111,65,5,'M86 -30H170V90L126 92L107 69L98 40Z']
 ]],
 5:['fire',48,126,[
  [158,111,-4,'M115 0H200V134L178 132L154 115L154 87L131 80Z'],
  [85,150,9,'M50 200V165L77 137L97 138L106 156L105 200Z']
 ]],
 6:['fire',44,141,[
  [170,111,-8,'M151 0H200V118L176 127L162 104L152 75Z'],
  [82,152,8,'M44 200L51 171L68 150L92 145L107 157V200Z'],
  [119,64,4,'M79 0H147L145 58L87 62Z']
 ]],
 12:['fork',124,47,[
  [70,93,-9,'M12 -20H145L124 41L92 76L81 93L48 94L16 77Z'],
  [107,98,6,'M147 -31H221V95L144 118L94 105L101 85L134 42Z'],
  [150,153,10,'M126 141L142 110L226 105V189L159 185L146 155Z']
 ]],
 13:['fork',142,39,[
  [67,57,-4,'M-30 -20H140L144 19L101 43L59 61L27 51Z'],
  [86,68,4,'M188 -30H220V64L141 76L91 75L65 67L122 36Z'],
  [99,122,5,'M6 220L32 165L74 128L109 113L116 146L70 221Z']
 ]],
 206:['snow',151,91,[
  [152,122,-5,'M122 -30H220V139L162 154L141 107L132 86Z'],
  [92,50,8,'M77 0H113L119 69L97 73L75 42Z']
 ]],
 207:['snow',140,61,[
  [161,100,-5,'M73 -30H223V121L175 116L140 87L100 75L63 75Z'],
  [97,146,-8,'M38 220L58 174L93 139L119 131L125 165L110 218Z']
 ]],
 208:['snow',144,76,[
  [163,110,-4,'M67 -30H220V128L154 123L141 86L96 87L70 77Z'],
  [101,132,-9,'M99 126L122 124L142 139L151 156L131 160L120 140Z']
 ]],
 209:['snow',160,88,[
  [158,119,-3,'M75 -30H225V128L166 128L135 101L89 84L80 63Z'],
  [101,153,-3,'M39 220V178L73 129L110 117L150 140L121 220Z']
 ]]
});
function voiceShow(el,pose,note){
 if(!el?.isConnected||!el.naturalWidth||motionLow)return;
 const key=el.dataset.voice;
 if(!voiceRigs[key])return;
 const pitch=note??S?.tune?.[2];
 const tone=voiceRigs[key][0]==='fire'&&Number.isInteger(pitch)&&voiceMarks[pitch]?pitch:4;
 const slot=[key,pose,tone].join('/');
 const src=el._voiceBase??=el.src;
 el._voiceSlot=slot;
 const apply=url=>{
  if(!el.isConnected||el._voiceSlot!==slot)return;
  el.dataset.phrase=pose;
  if(el.src!==url){
   el.onerror=()=>{el.onerror=null;el.src=src};
   el.src=url
  }
 };
 if(voiceFrames.has(slot))return apply(voiceFrames.get(slot));
 voiceTexture(src).then(texture=>{
  if(!el.isConnected||slot!==el._voiceSlot)return;
  if(!voiceFrames.has(slot)){
   const svg=voiceDrawing(key,pose,tone,texture,el.naturalWidth,el.naturalHeight);
   voiceFrames.set(slot,URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})))
  }
  apply(voiceFrames.get(slot))
 }).catch(()=>{}) // Keep the already decoded, still image on low-memory clients.
}
function voiceMotion(node,pose,ms,n){
 if(!node||motionLow)return;
 const el=node.dataset?.voice?node:node.querySelector?.('img.idle[data-voice]');
 if(!el?.dataset?.voice)return;
 clearTimeout(el._voiceRest);
 voiceShow(el,pose,n);
 el._voiceRest=setTimeout(()=>voiceShow(el,el.dataset.part),quick?ms*.31:ms)
}
function playVoiceNote(n){
 voiceMotion(document.querySelector?.('.songbird img[data-voice],.petHero img[data-voice],.scenePet[data-voice]'),'sing',630,n)
}
// Only run large portraits. Cards, lists and guide thumbnails keep the static
// WebP. Hidden scenes are collected with their elements, no animation timer.
document.addEventListener?.('load',e=>{
 const el=e.target;
 if(!el.dataset?.voice||el._voiceBase||!el.isConnected||motionLow)return;
 if(el.matches('.idle,.firstArt,.scenePet,.firstPortrait,.homePartner,.resting,.singing,.displayPose,.firstStrike,.attackPose,.petPortrait img,.songbird img,.duetView img')){
  voiceShow(el,el.dataset.part)
 }
},true);

// Early trail regulars and their most common party forms. Each drawing has
// its own pivots, measured at the joints of the original guide illustration.
Object.assign(voiceRigs,{
 2:['leaf',65,60,[
  [158,125,4,'M100 -24H230V140L168 132L145 101L120 72L98 57Z'],
  [66,86,5,'M51 -25H102L112 60L85 89L64 91Z'],
  [91,146,7,'M33 220L54 170L80 138L102 139L102 166L91 220Z']
 ]],
 3:['leaf',93,35,[
  [129,55,3,'M58 -28H222V60L159 50L129 64L85 55L49 28Z'],
  [152,146,4,'M146 58L211 43L223 152L171 149L144 118L132 90Z']
 ]],
 8:['tide',89,68,[
  [145,118,5,'M116 -30H223V126L159 127L140 95L132 61Z'],
  [73,81,7,'M39 -30H121L124 70L87 90L64 74L65 47Z'],
  [43,130,8,'M-30 127L29 108L53 118L43 171L-30 205Z']
 ]],
 9:['tide',76,64,[
  [124,67,-4,'M81 -30H174L156 45L123 76L93 70Z'],
  [164,89,6,'M148 42L220 4L229 123L178 128L159 97Z'],
  [60,62,5,'M36 -12L97 -25L97 50L83 81L61 77Z']
 ]],
 11:['song',33,93,[
  [92,106,7,'M81 93L102 40L155 -30H227V95L150 123L113 119L92 111Z'],
  [113,136,-4,'M93 116L141 114L224 92V227L100 221L89 172Z'],
  [35,117,6,'M10 70L-20 -24H82L79 66L42 107Z']
 ]],
 14:['spore',151,86,[
  [87,76,3,'M-23 -20H133L147 53L144 105L107 99L76 86L19 101L-20 141Z'],
  [148,107,-9,'M155 40L224 70V157L149 133L139 114Z']
 ]],
 16:['shade',59,143,[
  [129,132,5,'M117 -30H222V143L149 135L115 122L119 88Z'],
  [76,72,6,'M46 -30H118L115 66L105 90L62 75Z'],
  [66,154,-7,'M-17 220L22 178L54 145L70 149L61 199Z']
 ]],
 18:['stone',123,128,[
  [117,126,8,'M85 220L91 150L111 111L140 107L145 140L143 220Z'],
  [34,122,-9,'M-30 95L31 101L59 118L43 178L23 222H-17Z']
 ]],
 20:['tide',37,78,[
  [115,63,9,'M114 33L157 27L179 71L147 99L110 75Z'],
  [113,119,-9,'M121 86L171 88L171 148L125 157L108 117Z'],
  [97,154,-6,'M32 160L71 148L107 150L142 185L128 220H31Z']
 ]],
 22:['ember',143,60,[
  [173,113,-6,'M169 58L216 35L226 147L177 130L161 115Z'],
  [106,55,-5,'M41 -24H173L158 49L118 69L80 64L56 45Z']
 ]],
 24:['cloud',91,112,[
  [148,117,7,'M143 39L224 25L230 169L158 147L132 114Z'],
  [105,82,6,'M80 -15H159L135 64L116 87L94 79Z']
 ]],
 26:['stars',73,53,[
  [91,114,-6,'M80 106L127 13L221 7V123L159 126L101 123Z'],
  [103,136,8,'M83 123L143 121L221 130V223L122 207Z'],
  [36,88,5,'M27 -23H159L112 60L39 95L12 81L-20 7Z']
 ]],
 55:['leaf',45,91,[
  [145,164,-11,'M144 112L189 69L220 73V220H139L136 182Z'],
  [97,73,8,'M95 12L179 -25L184 83L131 109L99 82Z']
 ]],
 58:['down',126,110,[
  [109,111,-11,'M96 100L148 78L215 93L217 164L120 145L105 129Z'],
  [89,44,-8,'M61 36L111 -23H202L164 51L91 48Z']
 ]],
 61:['lantern',146,155,[
  [112,103,-8,'M109 77L154 -10L220 -20V147L174 138L107 113Z'],
  [45,58,6,'M-24 -26H48L56 53L47 72L-28 69Z'],
  [58,65,7,'M49 -18H163L121 45L65 73L48 63Z']
 ]],
 88:['tea',97,36,[
  [95,54,7,'M34 -15H146L141 56L97 68L44 57Z'],
  [55,143,-12,'M-25 98L33 112L64 134L56 169L13 188H-25Z'],
  [119,142,9,'M107 134L159 118L220 124L212 195L126 178Z']
 ]],
 113:['apple',84,37,[
  [85,34,11,'M58 -30H164L133 35L92 44L74 36Z'],
  [163,126,-8,'M153 77L214 80L213 168L168 156L156 129Z']
 ]],
 128:['wheel',153,110,[
  [92,100,6,'M73 55L108 46L131 79L111 119L85 106Z'],
  [170,145,-11,'M166 130L224 109L220 186L170 174L158 149Z']
 ]],
 142:['apple',74,65,[
  [75,67,8,'M-24 -20H188L144 34L107 50L84 80L66 74L23 38Z'],
  [150,140,8,'M158 101L215 87L228 193L163 190L145 158Z']
 ]],
 143:['apple',95,41,[
  [94,46,-7,'M45 -25H143L121 39L102 54L78 47Z'],
  [131,133,6,'M120 89L128 -30H222L221 171L157 160L126 140Z'],
  [50,143,10,'M-10 128L34 125L60 145L55 183L-13 193Z']
 ]],
 147:['paper',32,45,[
  [121,112,-8,'M117 94L166 3L221 -4V140L136 130L109 112Z'],
  [87,119,10,'M82 100L122 106L160 140L127 170L79 147Z']
 ]],
 162:['stone',158,100,[
  [112,137,10,'M85 220L86 156L97 123L114 126L126 159L118 220Z'],
  [41,134,-8,'M-23 127L39 113L61 131L37 190L-15 217Z']
 ]],
 164:['pipes',142,29,[
  [40,138,-7,'M-20 109L31 119L62 133L49 188L30 222H-20Z'],
  [120,139,8,'M73 219L72 148L98 129L135 121L148 164L107 222Z'],
  [130,52,4,'M80 -20H193L161 46L134 61L94 67Z']
 ]],
 165:['pipes',123,32,[
  [34,143,-8,'M-20 114L24 127L53 137L41 172L48 218H-20Z'],
  [97,141,9,'M47 220L61 141L92 125L115 137L120 180L98 220Z'],
  [122,53,3,'M54 61L79 8L161 -28H194L177 50L141 61L111 75Z']
 ]],
 271:['ruby',149,101,[
  [91,77,3,'M72 56L93 4L183 -20L199 53L167 74L133 80L90 87Z'],
  [40,152,5,'M-20 109L28 124L49 145L41 218H-20Z'],
  [100,152,-5,'M66 222L79 155L97 136L120 148L137 213Z']
 ]],
 272:['chime',111,157,[
  [39,86,-4,'M-20 -20H60L65 41L47 71L44 99L22 110L-20 105Z'],
  [110,150,15,'M95 147L119 146L121 183L97 183Z'],
  [175,146,-10,'M166 135L222 135L216 180L170 161Z']
 ]],
 226:['pastry',80,126,[
  [167,101,-6,'M132 -20H224V140L170 117L145 88Z'],
  [43,148,11,'M-22 124L36 132L57 156L34 184L-20 188Z'],
  [92,72,6,'M91 -11H131L136 50L115 87L86 69Z']
 ]],
 246:['sleep',66,149,[
  [111,64,8,'M56 -20H145L140 47L127 73L90 67Z'],
  [157,133,-5,'M140 14L218 32V218L111 217L127 171L149 122Z'],
  [70,164,10,'M18 158L59 153L83 168L76 206H16Z']
 ]]
});

// The Everreach score. Melodies and harmony are composed by hand below. A bar
// is a list of notes, so the same music can be played live or tested in Node.
//
// Melody:  degree:beats. A plus or minus after the degree moves an octave.
// Harmony: one roman numeral per bar. Lower case is minor, b lowers the root.
// The rising call 5 1 2 3 5 is the hero's theme. Every region hides a piece of it.
const modes={major:[0,2,4,5,7,9,11],lydian:[0,2,4,6,7,9,11],dorian:[0,2,3,5,7,9,10],minor:[0,2,3,5,7,8,10],phrygian:[0,1,3,5,7,8,10],hijaz:[0,1,4,5,7,8,10]}
const roman={i:0,ii:2,iii:4,iv:5,v:7,vi:9,vii:11}
function chordOf(name){
 const {1:flat,2:num,3:plus}=name.match(/^(b?)([ivIV]+)(sus|7)?$/),minor=num===num.toLowerCase(),root=roman[num.toLowerCase()]-(flat?1:0)
 const tones=plus==='sus'?[0,5,7]:[0,minor?3:4,7]
 if(plus==='7')tones.push(10)
 return tones.map(n=>root+n)
}
function melody(text,mode){
 const scale=modes[mode],notes=[];let at=0
 for(const token of text.replace(/\|/g,' ').trim().split(/\s+/)){
  const [name,beats]=token.split(':'),length=+beats
  if(name!=='_'){
   const {1:degree,2:octave}=name.match(/^(\d)([+-]*)$/)
   notes.push({at,length,semi:scale[degree-1]+12*[...octave].reduce((n,c)=>n+(c==='+'?1:-1),0)})
  }
  at+=length
 }
 return {notes,length:at}
}
// Parts name an instrument, a register and a level. An arp is a list of chord
// tones by index, one per step. Drum rows hold one bar of equal steps.
const pieces={
 title:{key:62,mode:'major',bpm:70,bar:4,parts:{
   pad:['strings',57,.34],arp:['harp',62,.4,[0,2,3,5,4,3,2,1]],bass:['bass',38,.4,[0]],lead:['flute',74,.46],second:['horn',62,.4],choir:['choir',60,.28]},
  A:{chords:'I I IV V I vi IV V',tune:'5-:1 1:1.5 2:.5 3:1|5:3 3:1|6:1.5 5:.5 4:1 1:1|2:4|5-:1 1:1.5 2:.5 3:1|5:2 1+:2|6:1 5:1 4:.5 3:.5 1:1|2:4'},
  B:{chords:'IV I ii V vi IV V I',tune:'6:2 1+:1 6:1|5:3 3:1|4:1.5 5:.5 6:1 4:1|5:4|6:1 7:1 1+:2|1+:2 6:1 4:1|7:1.5 6:.5 5:1 2:1|1:4'},
  form:['A pad arp','A pad arp bass lead','B pad arp bass lead choir','A pad arp bass second choir','B pad arp bass second lead choir','A pad arp']},
 r0:{key:67,mode:'major',bpm:104,bar:3,parts:{
   arp:['harp',62,.42,[0,2,3,4,3,2]],pad:['strings',59,.2],bass:['bass',43,.4,[0]],lead:['flute',74,.44],second:['lute',67,.4],
   drums:{frame:['x.....',.26],shaker:['..x.x.',.09]}},
  A:{chords:'I I IV I vi IV V V I iii IV I ii bVII I I',tune:'5-:1 1:1 2:1|3:2 5:1|6:1.5 5:.5 4:1|3:3|3:1 1:1 3:1|6:2 4:1|5:1.5 4:.5 2:1|2:3|5-:1 1:1 2:1|3:1 5:1 7:1|1+:2 6:1|5:3|4:1 6:1 2+:1|4:2 2:1|3:1 2:1 1:1|1:3'},
  B:{chords:'vi iii IV I vi iii IV V',tune:'6:2 5:1|5:1 3:2|4:1 5:1 6:1|5:3|1+:2 7:1|7:1 5:2|6:1 5:1 4:1|5:3'},
  form:['B arp','A arp bass lead','B arp bass pad drums second','A arp bass pad drums lead','B arp pad second','A arp bass pad drums second lead','B arp']},
 r1:{key:62,mode:'dorian',bpm:88,bar:4,parts:{
   arp:['lute',62,.36,[0,2,1,3,2,4,3,1]],pad:['strings',55,.2],bass:['bass',38,.44,[0,0,2]],lead:['reed',62,.27],second:['flute',70,.36],
   drums:{frame:['x..x..x.',.32],edge:['....x..x',.1]}},
  A:{chords:'i IV i bVII i IV bVII i',tune:'1:1 2:.5 3:.5 5:2|6:1.5 5:.5 4:2|3:1 4:.5 3:.5 1:2|2:3 _:1|1:1 2:.5 3:.5 5:2|6:1 7:.5 1+:.5 6:2|7:1 5:1 4:.5 2:1.5|1:4'},
  B:{chords:'bIII bVII IV i bIII bVII v i',tune:'5:1.5 3:.5 5:1 7:1|4:3 2:1|6:1.5 4:.5 6:1 1+:1|5:4|3+:1.5 2+:.5 7:1 5:1|4:2 2:2|5:1 4:.5 2:.5 7-:1 2:1|1:4'},
  form:['A arp','A arp bass lead','B arp bass drums second','A arp bass drums pad lead','B arp pad second lead','A arp bass']},
 r2:{key:64,mode:'minor',bpm:58,bar:4,parts:{
   pad:['choir',59,.26],arp:['glass',71,.17,[0,-1,2,-1,4,-1,3,-1]],bass:['drone',40,.2,[0]],lead:['bell',76,.34],second:['strings',67,.26]},
  A:{chords:'i bVI bIII bVII i iv bVI v',tune:'5:2 1+:2|3+:3 2+:1|7:2 5:2|4:4|5:2 1+:1 2+:1|4+:2 1+:2|6:3 5:1|2:4'},
  B:{chords:'bVI bVII i i bVI bVII v v',tune:'3:2 1:2|2:4|1:3 7-:1|1:4|3:2 5:2|4:2 2:2|5:3 4:1|2:4'},
  form:['A pad','A pad lead','B pad arp second bass','A arp lead bass','B pad second']},
 r3:{key:58,mode:'lydian',bpm:66,bar:4,parts:{
   pad:['glass',65,.24],arp:['harp',70,.26,[0,1,2,3,4,5,4,2]],bass:['drone',34,.2,[0]],choir:['choir',58,.2],lead:['glass',70,.4],second:['bell',70,.28]},
  A:{chords:'I II I II vi II iii iii',tune:'3:1 5:1 7:2|6:2 4:2|3:1 5:1 7:1 2+:1|2+:1 6:3|3+:2 1+:2|2+:2 6:2|7:3 5:1|7:4'},
  B:{chords:'vi iii II I vi iii II II',tune:'1+:2 6:2|7:2 3:2|4:2 6:2|5:4|6:1 1+:1 3+:2|7:4|6:2 4:2|2:4'},
  form:['A pad','A pad arp lead','B arp bass choir second','A pad arp bass lead choir','B pad second']},
 r4:{key:57,mode:'hijaz',bpm:102,bar:4,parts:{
   arp:['oud',57,.34,[0,-1,2,3,-1,2,4,2]],pad:['drone',45,.17],bass:['bass',45,.4,[0,2]],lead:['reed',69,.25],second:['oud',69,.48],
   drums:{dum:['x..x..x.',.36],tek:['..x..x.x',.16],shaker:['xxxxxxxx',.05]}},
  A:{chords:'I bII I bvii I iv bII I',tune:'1:1 3:.5 4:.5 5:2|6:.5 5:.5 4:1 2:2|3:.5 4:.5 5:.5 4:.5 3:2|2:1.5 1:.5 7-:2|1:1 3:.5 4:.5 5:2|6:1 1+:1 6:.5 5:.5 4:1|4:1 3:.5 2:2.5|1:4'},
  B:{chords:'iv I bII I iv I bvii I',tune:'1+:2 6:1 4:1|5:2 3:2|4:1 2:1 6:1 4:1|5:4|1+:1 2+:.5 1+:.5 6:2|5:1 4:.5 3:1.5 1:1|2:1 4:1 7-:2|1:4'},
  form:['A pad arp','A pad arp drums second','B pad arp bass drums lead','A arp bass drums second lead','B pad arp drums','A pad second']},
 r5:{key:60,mode:'dorian',bpm:178,bar:6,parts:{
   arp:['kalimba',67,.36,[0,2,3,4,3,2]],pad:['choir',55,.2],bass:['bass',36,.42,[0]],lead:['flute',72,.36],second:['marimba',72,.36],
   drums:{frame:['x....x',.24],shaker:['..x..x',.07]}},
  A:{chords:'i bIII IV i i bVII IV v',tune:'1:3 3:2 4:1|5:3 7:3|6:3 4:3|5:6|1+:3 7:2 5:1|4:3 2:3|6:2 5:1 4:3|2:6'},
  B:{chords:'bIII IV i i bIII IV bVII i',tune:'3:2 5:1 7:3|6:2 4:1 1+:3|5:2 7:1 3:3|1:6|3+:3 2+:3|1+:3 6:3|7:2 4:1 2:3|1:6'},
  form:['A arp','A arp bass lead','B arp bass drums second','A arp pad drums lead bass','B arp pad second lead','A arp pad']},
 r6:{key:60,mode:'phrygian',bpm:72,bar:4,parts:{
   pad:['drone',43,.3],bass:['cello',36,.34,[0,0]],lead:['cello',60,.42],second:['horn',60,.34],choir:['choir',55,.2],
   drums:{taiko:['x.....x.',.32],clang:['....x...',.06],timpani:['.......x',.16]}},
  A:{chords:'i i bII i bvii i bII i',tune:'1:2 3:1 2:1|1:4|4:2 2:2|1:4|7-:2 2:1 4:1|3:3 1:1|6:2 4:1 2:1|1:4'},
  B:{chords:'i bVI bII bvii i bVI bII i',tune:'5:3 4:.5 3:.5|6:2 3:2|4:2 2:2|4:3 2:1|5:2 1+:2|6:2 5:1 3:1|4:1 3:1 2:2|1:4'},
  form:['A pad','A pad drums lead','B pad bass drums second','A pad bass drums choir lead','B choir pad second']},
 r7:{key:62,mode:'major',bpm:78,bar:4,parts:{
   pad:['strings',59,.3],arp:['harp',66,.34,[0,2,3,5,4,3,2,1]],bass:['cello',38,.28,[0]],lead:['horn',62,.42],second:['flute',74,.4],choir:['choir',62,.26],
   drums:{timpani:['x.....x.',.22]}},
  A:{chords:'I iii IV V I vi IV I',tune:'5-:1 1:1.5 2:.5 3:1|5:3 3:1|6:1.5 5:.5 4:1 1:1|2:4|5-:1 1:1.5 2:.5 3:1|5:2 1+:2|6:1 5:1 4:.5 3:.5 2:1|1:4'},
  B:{chords:'IV I ii V vi IV V V',tune:'6:2 1+:1 6:1|5:3 3:1|4:1.5 5:.5 6:1 4:1|5:4|6:1 7:1 1+:2|1+:2 6:1 4:1|7:1.5 6:.5 5:1 2:1|5:4'},
  form:['A arp pad','A arp pad second','B arp pad bass choir','A arp pad bass drums lead','B pad bass choir lead','A arp second']},
 // Each town has a tune of its own, played on what its people would own.
 t0:{key:67,mode:'major',bpm:112,bar:4,parts:{
   arp:['lute',62,.34,[0,2,1,2,3,2,1,2]],pad:['strings',59,.17],bass:['bass',43,.42,[0,2]],lead:['flute',74,.4],second:['harp',74,.5],
   drums:{frame:['x...x.x.',.24],shaker:['..x...x.',.09]}},
  A:{chords:'I I IV V I vi V I',tune:'5-:.5 1:.5 2:.5 3:.5 5:1 3:1|3:1 2:.5 1:.5 5-:2|4:1 3:.5 2:.5 1:1 6-:1|2:1.5 3:.5 2:2|5-:.5 1:.5 2:.5 3:.5 5:1 6:1|1+:1 6:.5 5:.5 3:2|2:1 3:.5 2:.5 7-:1 2:1|1:4'},
  B:{chords:'IV I IV V vi IV V I',tune:'6:1.5 5:.5 4:1 6:1|5:1 3:1 1:2|4:1 6:1 1+:1.5 6:.5|5:2 2:2|6:1 1+:1 7:.5 6:.5 5:1|6:1 4:1 1:2|2:1 4:1 7-:1 2:1|1:4'},
  form:['A arp','A arp bass second','A arp bass drums lead','B arp bass pad drums second','A arp bass drums lead second','B arp pad lead','A arp second']},
 t1:{key:62,mode:'dorian',bpm:96,bar:4,parts:{
   arp:['lute',57,.36,[0,-1,2,3,-1,2,4,-1]],pad:['strings',55,.18],bass:['cello',38,.3,[0,0,2,0]],lead:['reed',62,.26],second:['kalimba',74,.42],
   drums:{frame:['x.x.x.x.',.24],clang:['....x...',.05],edge:['...x...x',.1]}},
  A:{chords:'i i bVII i IV i v i',tune:'1:1 1:.5 2:.5 3:1 5:1|5:1.5 4:.5 3:2|4:1 4:.5 3:.5 2:1 7-:1|1:3 _:1|4:1 4:.5 5:.5 6:1 1+:1|5:1.5 4:.5 3:2|2:1 3:.5 2:.5 7-:1 5-:1|1:3 _:1'},
  B:{chords:'bIII bVII IV i bIII bVII v i',tune:'5:2 7:1 5:1|4:2 2:2|6:1 5:.5 4:.5 6:2|5:3 3:1|7:1.5 5:.5 3:2|2:1 4:1 7:2|5:1 4:.5 3:.5 2:2|1:4'},
  form:['A arp','A arp bass second','A arp bass drums lead','B arp pad bass second','A bass drums lead second','B arp pad lead']},
 t2:{key:64,mode:'minor',bpm:84,bar:3,parts:{
   arp:['harp',64,.34,[0,2,3,4,3,2]],pad:['choir',59,.17],bass:['bass',40,.4,[0]],lead:['cello',64,.34],second:['flute',76,.34],
   drums:{frame:['x.....',.24],timpani:['....x.',.07]}},
  A:{chords:'i bVII bVI bVII i bIII iv v',tune:'1:1.5 2:.5 3:1|2:2 7-:1|1:1.5 7-:.5 6-:1|7-:3|3:1.5 4:.5 5:1|7:2 5:1|4:1.5 3:.5 1:1|2:3'},
  B:{chords:'bVI bIII bVII i bVI bIII v i',tune:'6:2 5:1|5:1.5 4:.5 3:1|4:2 2:1|3:3|1+:2 6:1|7:1 5:1 3:1|2:1.5 3:.5 2:1|1:3'},
  form:['A arp','A arp bass lead','B arp bass pad second','A arp bass drums lead','B arp bass pad drums lead second','A arp second','B arp bass']},
 t3:{key:58,mode:'lydian',bpm:92,bar:3,parts:{
   arp:['kalimba',70,.34,[0,2,4,3,4,2]],pad:['glass',62,.2],bass:['bass',46,.36,[0]],lead:['harp',70,.56],second:['bell',82,.22],
   drums:{rim:['x..x.x',.05]}},
  A:{chords:'I II I V vi II V I',tune:'5:1 3:1 5:1|6:2 4:1|5:1 3:1 1:1|2:3|3:1 6:1 1+:1|2+:2 6:1|7:1.5 6:.5 5:1|5:3'},
  B:{chords:'iii vi II V iii vi II I',tune:'7:1 5:1 3:1|6:2 3:1|4:1 6:1 2+:1|7:3|3+:2 7:1|1+:2 6:1|6:1 4:1 2:1|3:3'},
  form:['A arp','A arp bass lead','B arp bass pad second','A arp bass drums lead','B pad drums lead','A arp bass second','B arp pad lead second']},
 t4:{key:57,mode:'hijaz',bpm:124,bar:4,parts:{
   arp:['harp',69,.26,[0,2,-1,3,2,-1,3,2]],pad:['drone',45,.15],bass:['bass',45,.42,[0,0,2,0]],lead:['oud',69,.56],second:['reed',69,.2],
   drums:{dum:['x..xx...',.34],tek:['.xx..xx.',.13],shaker:['x.xxx.xx',.05]}},
  A:{chords:'I I bII I iv I bII I',tune:'5:.5 5:.5 4:.5 3:.5 5:1 3:1|1:.5 2:.5 3:.5 4:.5 3:2|4:.5 4:.5 3:.5 2:.5 4:1 6:1|5:3 _:1|6:.5 5:.5 4:.5 5:.5 6:1 1+:1|5:1 4:.5 3:.5 5:2|4:.5 3:.5 2:.5 3:.5 2:2|1:3 _:1'},
  B:{chords:'iv iv I I bvii bvii bII I',tune:'1+:1.5 7:.5 6:1 4:1|6:.5 5:.5 4:1 4:2|5:1.5 4:.5 3:2|3:.5 4:.5 5:3|7:1 6:.5 5:.5 4:1 2:1|4:2 2:2|6:1 4:1 2:2|1:4'},
  form:['A pad drums','A bass drums lead','A arp bass drums lead second','B pad arp bass drums second','A bass drums lead','B arp bass drums lead second','A pad arp second']},
 t5:{key:60,mode:'dorian',bpm:100,bar:4,parts:{
   arp:['marimba',67,.34,[0,2,-1,3,-1,4,2,-1]],pad:['choir',55,.17],bass:['bass',36,.42,[0,0]],lead:['kalimba',72,.62],second:['flute',72,.32],
   drums:{frame:['x..x..x.',.22],shaker:['.x.x.x.x',.06],rim:['..x....x',.06]}},
  A:{chords:'i IV i v bIII IV v i',tune:'1:.5 3:.5 5:1 1+:1 5:1|6:1 4:1 1:2|3:.5 5:.5 7:1 5:2|2:1 4:.5 2:.5 5-:2|3:1 5:1 7:2|6:1.5 5:.5 4:2|5:1 4:.5 3:.5 2:2|1:4'},
  B:{chords:'bVII i bVII i IV i v i',tune:'4:2 2:2|5:2 3:2|7:1 4:1 2:2|3:4|6:1 1+:1 4:2|5:1 3:1 1:2|2:2 7-:2|1:4'},
  form:['A arp','A arp bass drums lead','B arp pad second','A arp bass drums lead second','B arp bass drums lead','A pad arp second']},
 t6:{key:60,mode:'phrygian',bpm:92,bar:4,parts:{
   arp:['cello',48,.3,[0,0,2,0]],pad:['choir',55,.18],bass:['bass',36,.44,[0,0]],lead:['horn',60,.36],second:['strings',72,.24],
   drums:{taiko:['x...x...',.26],clang:['..x...x.',.07],edge:['...x...x',.1]}},
  A:{chords:'i i bVI bII i bIII bII i',tune:'1:1.5 1:.5 3:1 5:1|5:2 3:2|6:1.5 5:.5 3:2|4:2 2:2|3:1.5 4:.5 5:1 1+:1|7:2 5:2|6:1 4:1 2:2|1:4'},
  B:{chords:'bVI bIII iv i bVI bIII bII i',tune:'1+:2 6:2|7:1.5 6:.5 5:2|4:1.5 5:.5 6:2|5:4|3+:2 1+:2|7:2 5:2|4:1 3:1 2:2|1:4'},
  form:['A arp drums','A arp bass drums lead','B arp bass pad second','A bass drums lead pad','B arp bass drums lead second','A arp pad']},
 t7:{key:62,mode:'major',bpm:96,bar:3,parts:{
   arp:['harp',66,.36,[0,2,3,4,3,2]],pad:['strings',59,.22],bass:['cello',38,.26,[0]],lead:['flute',74,.36],second:['horn',62,.3],choir:['choir',62,.18],
   drums:{timpani:['x.....',.12],shaker:['..x.x.',.05]}},
  A:{chords:'I V vi iii IV I ii V',tune:'1+:1 7:1 1+:1|2+:2 7:1|6:1 1+:1 3+:1|7:3|6:1 5:1 4:1|5:1 3:1 1:1|4:1 6:1 2:1|2:3'},
  B:{chords:'IV V I vi IV ii V I',tune:'6:1.5 7:.5 1+:1|7:2 5:1|3+:1.5 2+:.5 1+:1|6:3|4:1 6:1 1+:1|6:1 4:1 2:1|5:1 7:1 2+:1|1+:3'},
  form:['A arp','B arp bass second','A arp bass pad lead','B arp bass pad drums lead','A arp pad second choir','B arp bass drums lead second choir']},
 // Beneath the ground each region keeps its own key and loses its melody.
 depths:{key:60,mode:'phrygian',bpm:60,bar:4,parts:{
   pad:['drone',36,.3],choir:['choir',52,.17],lead:['bell',72,.17],second:['cello',48,.24],drums:{taiko:['x.......',.17]}},
  A:{chords:'i i bII i i bvii bII i',tune:'1:4|_:4|2:4|1:2 5-:2|_:4|4:4|2:3 1:1|1:4'},
  B:{chords:'i bVI bII i',tune:'5:4|3:4|4:2 2:2|1:4'},
  form:['A pad lead','B pad choir second','A pad drums lead','B pad choir']},
 // Each keeper beyond Sunvale fights to its own rhythm. The second drum list
 // and the doubled tune wait until the keeper is furious.
 b1:{key:62,mode:'dorian',bpm:288,bar:6,battle:true,parts:{
   pulse:['spiccato',50,.44,[0,2,3,0,3,2]],bass:['cello',38,.38,[0,0]],pad:['strings',57,.2],lead:['horn',62,.48],second:['reed',74,.26],
   drums:{taiko:['x..x..',.4],frame:['x.xx.x',.2]},fury:{edge:['.xx.xx',.2],timpani:['x....x',.3]}},
  A:{chords:'i i bVII i bIII bVII IV v',tune:'1:3 5:3|5:2 4:1 3:3|2:3 4:3|3:2 2:1 1:3|5:3 7:3|4:2 5:1 2:3|6:3 1+:3|2+:6'},
  B:{chords:'bIII bVII IV i bIII bVII v i',tune:'3+:3 7:3|2+:3 7:3|1+:2 7:1 6:3|5:6|7:2 5:1 3:3|4:3 7:3|5:2 4:1 2:3|1:6'},
  form:['A pulse bass drums','A pulse bass drums lead','B pulse bass drums pad second','A bass drums pad lead second','B pulse bass drums lead','A pulse bass pad drums second']},
 b2:{key:64,mode:'minor',bpm:116,bar:4,battle:true,parts:{
   pulse:['glass',76,.2,[0,-1,3,-1,2,-1,4,-1]],bass:['cello',40,.4,[0,0,0,0]],pad:['choir',59,.26],lead:['horn',64,.44],second:['strings',76,.32],
   drums:{taiko:['x.....x.',.48],timpani:['x...x...',.24],edge:['....x...',.16]},fury:{taiko:['..x.x..x',.36],frame:['xxxxxxxx',.16]}},
  A:{chords:'i bVI i v i bVI iv v',tune:'5:3 3:1|6:3 1+:1|5:2 1+:2|2+:4|3+:2 2+:1 1+:1|1+:2 6:2|4:2 6:2|5:4'},
  B:{chords:'bVI bVII i bIII bVI bVII v i',tune:'3+:3 1+:1|2+:3 7:1|1+:2 3+:2|7:4|6:2 1+:2|4+:3 2+:1|2+:2 7:2|1+:4'},
  form:['A pad pulse drums','A bass pulse drums lead','B pad bass drums second','A pad bass pulse drums lead','B pad bass pulse drums lead second']},
 b3:{key:58,mode:'phrygian',bpm:168,bar:5,battle:true,parts:{
   pulse:['spiccato',58,.38,[0,2,3,2,0,3,2,3,0,2]],bass:['cello',46,.36,[0]],pad:['choir',58,.22],lead:['bell',70,.44],second:['strings',70,.32],
   drums:{taiko:['x..x.',.4],frame:['.x..x',.2],timpani:['x....',.2]},fury:{edge:['x.x.x.x.xx',.18],taiko:['..x.x',.32]}},
  A:{chords:'i bVI bII i bvii bVI bII i',tune:'1+:3 5:2|6:3 3:2|4:2 6:3|5:5|7:3 4:2|6:2 1+:3|2+:3 6:2|1+:5'},
  B:{chords:'bVI bvii i i bVI bvii bII bII',tune:'3+:3 1+:2|2+:3 7:2|5:2 1+:3|3+:5|1+:3 3+:2|4+:3 2+:2|2+:2 4+:3|6:5'},
  form:['A pulse drums','A pulse bass drums lead','B pulse pad drums second','A pulse bass pad drums lead','B bass pad drums lead second','A pulse bass drums second']},
 b4:{key:57,mode:'hijaz',bpm:300,bar:7,battle:true,parts:{
   pulse:['oud',57,.42,[0,2,3,0,3,2,3]],bass:['bass',45,.46,[0]],pad:['strings',57,.19],lead:['reed',69,.32],second:['horn',57,.42],
   drums:{dum:['x..x.x.',.42],tek:['.xx.x.x',.18],taiko:['x......',.36]},fury:{taiko:['...x.x.',.38],shaker:['xxxxxxx',.12]}},
  A:{chords:'I I bII I iv bvii bII I',tune:'1:3 3:2 4:2|5:3 4:2 3:2|4:3 6:2 4:2|5:7|1+:3 6:2 4:2|7:3 4:2 2:2|6:2 5:1 4:2 2:2|1:7'},
  B:{chords:'iv I bII bvii iv I bII I',tune:'6:3 1+:4|5:3 3:4|4:3 2:2 4:2|4:7|1+:3 2+:2 1+:2|5:3 1+:4|6:3 4:4|3:7'},
  form:['A pulse drums','A pulse bass drums lead','A pulse bass pad drums second','B pulse bass pad drums lead','A pulse bass drums lead second','B pulse bass drums second']},
 b5:{key:60,mode:'dorian',bpm:136,bar:4,battle:true,parts:{
   pulse:['marimba',60,.46,[0,3,2,0,3,2,4,2]],bass:['cello',36,.38,[0,0]],pad:['choir',55,.24],lead:['strings',72,.36],second:['flute',72,.42],
   drums:{frame:['x..x..x.',.34],taiko:['x.....x.',.38],rim:['..x..x.x',.12]},fury:{taiko:['..x.x..x',.34],shaker:['xxxxxxxx',.12]}},
  A:{chords:'i v i IV bIII bVII v i',tune:'1:1 3:1 2:1 1:1|2:3 5-:1|3:1 5:1 4:1 3:1|4:3 6:1|7:2 5:2|4:1 2:1 7-:2|2:2 5:2|1:4'},
  B:{chords:'bIII IV i v bIII IV bVII v',tune:'5:2 3:2|6:2 1+:2|5:2 3:1 1:1|2:4|7:2 3+:2|1+:3 6:1|2+:2 7:2|5:4'},
  form:['A pulse drums','A pulse bass drums second','B pulse bass pad drums lead','A pulse bass pad drums second lead','B pulse pad drums second','A pulse bass drums lead']},
 b6:{key:60,mode:'phrygian',bpm:126,bar:4,battle:true,parts:{
   pulse:['spiccato',48,.48,[0,0,0,2,0,0,3,2]],bass:['cello',36,.42,[0,0,0,0]],pad:['drone',43,.22],lead:['horn',60,.48],choir:['choir',60,.26],second:['strings',72,.3],
   drums:{taiko:['x.x...x.',.44],clang:['....x...',.13],timpani:['x.......',.24]},fury:{clang:['..x...x.',.12],taiko:['.x.xx..x',.34]}},
  A:{chords:'i i bII i bvii i bII i',tune:'1:2 1:1 2:1|1:2 5-:2|2:2 4:2|3:2 1:2|4:2 2:2|5:2 3:2|6:2 4:1 2:1|1:4'},
  B:{chords:'bVI bVI i i bII bII bvii i',tune:'6:3 3:1|1+:2 6:2|5:3 4:1|3:4|6:2 4:2|2+:3 1+:1|7:2 4:2|5:4'},
  form:['A pad pulse drums','A pulse bass drums lead','B pulse bass choir drums second','A pad pulse bass drums lead','B bass choir pulse drums lead second']},
 b7:{key:62,mode:'minor',bpm:156,bar:4,battle:true,parts:{
   pulse:['spiccato',50,.44,[0,3,2,3,0,3,4,3]],bass:['cello',38,.38,[0,2]],pad:['strings',57,.22],lead:['horn',62,.48],second:['strings',74,.34],choir:['choir',62,.3],
   drums:{taiko:['x..x..x.',.44],timpani:['x...x...',.26],frame:['..x..x.x',.2]},fury:{edge:['xxxxxxxx',.18],taiko:['.x..x..x',.34]}},
  A:{chords:'i bVI bIII bVII i iv bVI V',tune:'5-:1 1:1.5 2:.5 3:1|1:3 3:1|5:1.5 4:.5 3:1 5:1|4:3 2:1|5-:1 1:1.5 2:.5 3:1|4:2 6:2|1+:3 6:1|2:4'},
  B:{chords:'bIII bVII i bVI bIII bVII V V',tune:'5:2 3+:2|2+:3 7:1|1+:2 5:2|6:3 5:1|7:2 3+:2|4+:3 2+:1|2+:4|5:4'},
  form:['A pulse bass drums','A pulse bass drums lead','B pulse bass drums choir second','A pulse bass drums pad lead choir','B pulse bass drums second lead choir']},
 // The seven dungeons beyond the cellar, the Spire and the battlefield.
 d1:{key:62,mode:'dorian',bpm:70,bar:4,parts:{
   pad:['drone',38,.24],bass:['cello',38,.26,[0,-1,0,0]],arp:['kalimba',62,.24,[0,-1,-1,3,-1,2,-1,-1]],lead:['reed',57,.2],second:['cello',50,.3],drums:{clang:['..x.....',.06],taiko:['x.......',.2]}},
  A:{chords:'i i bVII i IV i v i',tune:'1:3 3:1|2:1 1:3|4:2 2:2|1:4|6:3 4:1|5:2 3:2|2:3 7-:1|1:4'},
  B:{chords:'bIII bVII v i',tune:'7:3 5:1|4:4|5:2 2:2|1:4'},
  form:['A pad drums','A pad arp drums lead','B pad bass drums second','A pad bass arp second','B pad drums lead']},
 d2:{key:64,mode:'minor',bpm:54,bar:4,parts:{
   pad:['choir',59,.2],arp:['glass',76,.15,[-1,0,-1,-1,3,-1,2,-1]],bass:['drone',40,.18,[0]],lead:['harp',76,.4],second:['flute',71,.22]},
  A:{chords:'i bVI iv i bIII bVI v v',tune:'5:3 3:1|1+:4|4:2 6:2|5:4|7:3 5:1|6:2 3:2|5:3 4:1|2:4'},
  B:{chords:'bVI bVII bIII i',tune:'3+:3 1+:1|2+:4|7:2 5:2|1:4'},
  form:['A pad','A pad arp lead','B pad bass second','A arp bass lead','B pad arp second']},
 d3:{key:58,mode:'lydian',bpm:100,bar:5,parts:{
   pad:['glass',62,.2],arp:['bell',82,.12,[0,-1,2,-1,3]],bass:['drone',34,.18,[0]],lead:['glass',74,.34],second:['choir',62,.2]},
  A:{chords:'I II vi II I iii II I',tune:'5:3 3:2|4:5|3:3 6:2|6:5|7:3 5:2|7:5|6:2 4:3|5:5'},
  B:{chords:'iii II vi II',tune:'7:3 3+:2|2+:5|1+:3 6:2|4:5'},
  form:['A pad arp','A pad arp lead','B pad bass second','A arp bass lead','B pad arp second']},
 d4:{key:57,mode:'hijaz',bpm:72,bar:4,parts:{
   pad:['drone',45,.2],arp:['oud',57,.26,[0,-1,-1,2,-1,-1,3,-1]],bass:['bass',33,.36,[0,-1,0]],lead:['oud',69,.44],second:['reed',57,.17],drums:{dum:['x.....x.',.22],shaker:['..x...x.',.03]}},
  A:{chords:'I bII I I iv bvii bII I',tune:'5:2 4:.5 3:1.5|2:4|3:1.5 4:.5 5:2|1:4|6:2 5:.5 4:1.5|4:4|2:1.5 3:.5 2:2|1:4'},
  B:{chords:'iv I bII I',tune:'1+:3 6:1|5:4|4:2 2:2|1:4'},
  form:['A pad drums','A pad drums lead','B pad bass arp second','A pad bass drums lead','B arp drums second']},
 d5:{key:60,mode:'minor',bpm:76,bar:3,parts:{
   pad:['choir',55,.19],arp:['harp',60,.28,[0,2,3]],bass:['cello',36,.26,[0]],lead:['strings',72,.24],second:['kalimba',72,.36]},
  A:{chords:'i iv i v bVI iv v i',tune:'5:2 3:1|4:2 1:1|3:2 1:1|2:3|1+:2 6:1|4:2 6:1|5:1 4:1 2:1|1:3'},
  B:{chords:'bIII bVII bVI v bIII bVII v i',tune:'7:2 5:1|4:2 2:1|3:2 1:1|2:3|5:2 7:1|2+:3|7:1 5:1 2:1|1:3'},
  form:['A arp','A arp bass second','B arp pad lead','A arp bass pad lead','B arp second','A pad lead']},
 d6:{key:60,mode:'phrygian',bpm:66,bar:4,parts:{
   pad:['drone',36,.3],bass:['cello',36,.32,[0,0,-1,0]],lead:['horn',55,.32],second:['choir',55,.2],drums:{taiko:['x..x....',.28],clang:['......x.',.09],timpani:['x.......',.14]}},
  A:{chords:'i i bII i bvii bII i i',tune:'1:4|_:4|2:3 4:1|1:4|4:2 2:2|2:4|3:3 2:1|1:4'},
  B:{chords:'bVI bII bvii i',tune:'6:4|4:2 2:2|7:4|1:4'},
  form:['A pad drums','A pad bass drums lead','B pad drums second','A bass drums lead','B pad bass second']},
 d7:{key:62,mode:'major',bpm:62,bar:4,parts:{
   pad:['strings',57,.24],choir:['choir',62,.22],arp:['harp',74,.22,[0,-1,2,-1,3,-1,2,-1]],bass:['cello',38,.24,[0]],lead:['bell',74,.3],second:['horn',62,.28]},
  A:{chords:'vi IV I V vi IV ii V',tune:'3:3 1:1|1:4|5:2 3:2|2:4|6:3 3:1|4:2 6:2|6:2 4:2|5:4'},
  B:{chords:'IV V iii vi IV V I I',tune:'6:3 1+:1|7:4|5:3 7:1|6:4|4:2 6:2|5:2 2:2|1:4|1:4'},
  form:['A pad','A pad arp lead','B pad bass choir second','A arp bass lead','B choir pad second lead']},
 // After dark each region has a slower second piece in the same key.
 n0:{key:67,mode:'major',bpm:72,bar:3,parts:{
   arp:['harp',62,.34,[0,-1,2,3,-1,2]],pad:['strings',57,.2],bass:['bass',43,.24,[0]],lead:['kalimba',72,.44],second:['flute',72,.32]},
  A:{chords:'I vi IV V I iii IV V',tune:'3:2 2:1|1:3|4:2 3:1|2:3|5-:1 1:1 2:1|3:2 5:1|4:1 3:1 1:1|2:3'},
  B:{chords:'IV V iii vi ii V I I',tune:'6:2 5:1|5:2 4:1|3:2 5:1|1:3|2:1 3:1 4:1|5:2 2:1|1:3|_:3'},
  form:['A arp','A arp pad lead','B arp pad second','A arp pad bass lead','B pad lead second','A arp pad second']},
 n1:{key:62,mode:'dorian',bpm:63,bar:4,parts:{
   arp:['lute',62,.27,[0,-1,2,-1,3,-1,2,-1]],pad:['strings',55,.2],bass:['cello',38,.2,[0]],lead:['flute',70,.33],second:['cello',57,.3]},
  A:{chords:'i bVII IV i bIII bVII IV i',tune:'5:2 4:1 3:1|4:3 2:1|6:2 4:2|1:4|3:1 5:1 7:2|2:2 4:2|6:1 5:1 4:1 3:1|1:4'},
  B:{chords:'IV i IV bVII bIII IV v i',tune:'6:1.5 1+:.5 6:2|5:2 3:2|4:1 6:1 1+:2|7:4|5:2 7:2|6:2 4:2|5:1 4:1 2:2|1:4'},
  form:['A arp pad','A arp pad lead','B pad bass second','A arp bass lead','B arp pad second lead']},
 n2:{key:64,mode:'minor',bpm:54,bar:4,parts:{
   pad:['glass',64,.2],arp:['harp',64,.2,[0,-1,2,3,-1,4,-1,2]],bass:['drone',40,.17,[0]],lead:['flute',74,.3],second:['bell',76,.26],choir:['choir',57,.16]},
  A:{chords:'i bIII bVII iv i bIII iv v',tune:'1:1 3:1 5:2|7:2 5:2|4:2 2:2|4:3 3:1|1:1 3:1 5:2|7:1 1+:1 7:2|6:2 4:2|5:4'},
  B:{chords:'bVI bIII bVII i bVI bIII iv i',tune:'6:2 1+:2|7:2 5:2|4:1 5:1 4:1 2:1|3:4|6:2 1+:2|3+:2 2+:1 7:1|1+:2 6:2|5:2 1:2'},
  form:['A pad arp','A pad arp lead','B choir bass second','A arp pad lead bass','B pad choir second']},
 n3:{key:58,mode:'lydian',bpm:60,bar:3,parts:{
   pad:['glass',63,.2],arp:['kalimba',67,.24,[0,2,3,4,3,2]],bass:['drone',34,.16,[0]],lead:['bell',74,.3],second:['choir',67,.24]},
  A:{chords:'I II I vi II I vi II',tune:'5:2 7:1|6:3|3:2 5:1|6:3|4:2 6:1|5:3|1:1 3:1 6:1|2:3'},
  B:{chords:'iii vi II I iii vi II I',tune:'7:2 5:1|6:3|4:1 6:1 2+:1|1+:3|7:2 3+:1|1+:2 6:1|4:2 2:1|1:3'},
  form:['A arp','A arp pad lead','B arp pad second','A pad bass lead','B arp pad bass second lead','A arp pad second']},
 n4:{key:57,mode:'hijaz',bpm:69,bar:4,parts:{
   arp:['oud',57,.26,[0,-1,-1,2,-1,3,2,-1]],pad:['drone',45,.15],bass:['bass',45,.24,[0]],lead:['flute',69,.32],second:['oud',69,.38],drums:{dum:['x.....x.',.18]}},
  A:{chords:'I bII I bvii I bII bvii I',tune:'5:3 4:.5 3:.5|4:3 2:1|3:2 2:.5 1:1.5|2:2 7-:2|1:1 3:1 5:2|6:1.5 5:.5 4:2|2:1 4:1 2:2|1:4'},
  B:{chords:'iv I iv bII iv I bII I',tune:'1+:3 6:1|5:4|6:1 5:.5 4:1.5 1:1|2:4|4:1 6:1 1+:2|3+:1 2+:1 1+:1 5:1|6:1 4:1 2:2|1:4'},
  form:['A pad arp','A pad arp lead','B pad arp drums second','A pad drums lead','B arp pad bass second lead']},
 n5:{key:60,mode:'dorian',bpm:138,bar:6,parts:{
   arp:['kalimba',67,.28,[0,-1,2,3,-1,2]],pad:['choir',55,.18],bass:['drone',36,.16,[0]],lead:['flute',72,.32],second:['marimba',69,.3]},
  A:{chords:'i IV i bVII bIII IV v i',tune:'5:3 3:3|6:4 4:2|5:2 3:1 1:3|2:6|3:3 5:3|6:3 1+:3|7:2 5:1 2:3|1:6'},
  B:{chords:'bIII bVII IV i IV i v i',tune:'7:4 5:2|4:3 2:3|6:2 1+:1 6:3|5:6|6:3 4:3|3:3 1:3|2:2 5:1 2:3|1:6'},
  form:['A arp pad','A arp pad lead','B arp bass second','A pad arp second','B arp pad lead','A arp']},
 // One slow hammer, far down.
 n6:{key:60,mode:'phrygian',bpm:56,bar:4,parts:{
   pad:['drone',43,.24],bass:['cello',36,.2,[0]],lead:['horn',60,.3],second:['cello',60,.32],choir:['choir',55,.16],drums:{taiko:['x...',.2]}},
  A:{chords:'i bII i bvii i bVI bII i',tune:'5:4|6:2 4:2|5:3 3:1|4:2 2:2|1:2 3:2|6:3 3:1|4:2 2:2|1:4'},
  B:{chords:'bVI bII bvii i bVI bII bvii i',tune:'1+:3 6:1|6:2 4:2|7:2 4:2|5:4|6:2 1+:2|2+:2 6:2|7:2 2:2|1:4'},
  form:['A pad drums','A pad drums second','B choir pad lead','A pad bass drums second','B choir drums lead']},
 n7:{key:62,mode:'major',bpm:60,bar:4,parts:{
   pad:['choir',59,.2],arp:['harp',66,.22,[0,-1,2,-1,3,-1,4,-1]],bass:['drone',38,.15,[0]],lead:['glass',74,.34],second:['horn',62,.26]},
  A:{chords:'I IV I V vi IV ii V',tune:'5-:1 1:1 2:1 3:1|4:2 6:2|5:3 3:1|2:4|3:1 5:1 1+:2|6:2 4:2|4:1 3:1 2:2|5:4'},
  B:{chords:'vi iii IV I ii vi IV I',tune:'1+:2 6:2|7:2 5:2|6:1 5:1 4:2|3:4|4:2 6:2|5:1 3:1 1:2|6:2 4:2|1:4'},
  form:['A pad arp','A pad arp lead','B pad arp second','A pad bass lead','B arp pad second lead']},
 tower:{key:62,mode:'minor',bpm:92,bar:4,parts:{
   pulse:['spiccato',50,.3,[0,2,3,4,5,4,3,2]],pad:['choir',57,.2],bass:['drone',38,.18,[0]],lead:['bell',74,.28],second:['horn',62,.28],drums:{taiko:['x.....x.',.22]}},
  A:{chords:'i bVI bIII bVII i bVI iv v',tune:'5:4|3:4|5:3 3:1|4:4|1+:3 5:1|6:4|4:2 6:2|5:4'},
  B:{chords:'bVI bVII i i',tune:'1+:4|2+:3 7:1|3+:4|1+:4'},
  form:['A pad pulse','A pulse bass drums lead','B pad pulse drums second','A pad pulse drums second','B pulse bass lead']},
 siege:{key:62,mode:'dorian',bpm:112,bar:4,parts:{
   bass:['cello',38,.34,[0,0]],pad:['strings',57,.18],lead:['horn',62,.36],second:['reed',74,.2],drums:{taiko:['x...x.x.',.32],frame:['x.xxx.xx',.2],edge:['..x...x.',.12]}},
  A:{chords:'i bVII i IV i bVII v i',tune:'1:1 1:.5 3:.5 5:2|4:3 2:1|3:1 4:.5 3:.5 1:2|1:4|5:1 5:.5 6:.5 7:2|7:2 4:2|5:1 4:1 2:2|1:4'},
  B:{chords:'bIII bVII IV i',tune:'7:2 5:2|4:3 2:1|6:2 4:2|5:4'},
  form:['A drums','A drums bass lead','B drums pad bass second','A drums pad lead','B drums bass']},
 boss:{key:62,mode:'minor',bpm:144,bar:4,battle:true,parts:{
   pulse:['spiccato',50,.44,[0,0,3,0,2,0,3,1]],bass:['cello',38,.38,[0,0]],pad:['strings',57,.22],lead:['horn',62,.46],second:['strings',74,.34],choir:['choir',62,.3],
   drums:{taiko:['x..x..x.',.44],frame:['..x..x.x',.22],timpani:['x.......',.24],edge:['....x...',.16]},fury:{taiko:['.x..x..x',.34],edge:['x.x...xx',.18]}},
  A:{chords:'i i bVI V i bVI iv V',tune:'5-:1 1:1.5 2:.5 3:1|5:3 3:1|6:1.5 5:.5 3:1 1:1|2:4|5-:1 1:1.5 2:.5 3:1|6:2 1+:2|1+:1 6:1 4:1.5 5:.5|5:4'},
  B:{chords:'bVI bVII i i bVI bVII V V',tune:'3+:2 1+:1 6:1|2+:2 7:2|1+:3 5:1|3+:4|1+:2 3+:1 1+:1|4+:2 2+:2|2+:3 1+:1|2+:4'},
  form:['A pulse bass drums','A pulse bass drums lead','B pulse bass drums choir second','A pulse drums pad lead choir','B pulse bass drums second lead choir']}
}
// Trims that bring every piece to a similar loudness.
const levels={title:.9,n2:1.6,n3:1.35,n5:1.35,n6:1.18,n7:1.38,r0:.86,r1:.92,r2:1.6,r3:1.5,r4:1.45,r5:.92,depths:1.3,d1:.9,d2:1.8,d3:1.55,d4:1.6,d5:1.45,d7:1.3,tower:1.35,siege:.85,b2:1.1,b3:1.35,b7:.92,t0:1.1,t1:1.1,t3:1.18,t4:1.1,t6:1.1,t7:1.08}
// Quiet voicings after sunset. The tune stays and the instruments change.
const nightLead={flute:'glass',reed:'flute',horn:'horn',lute:'kalimba',oud:'harp',marimba:'kalimba',bell:'bell',glass:'glass',cello:'cello',strings:'strings'}
for(const piece of Object.values(pieces))for(const name of ['A','B']){
 const part=piece[name];part.harmony=part.chords.split(' ').map(chordOf);part.line=melody(part.tune,piece.mode)
}
export const pieceNames=Object.keys(pieces)
export const measure=name=>{const p=pieces[name];return {bpm:p.bpm,bar:p.bar,form:p.form.length,sections:['A','B'].map(k=>[p[k].line.length,p[k].harmony.length*p.bar])}}
const nearest=(note,centre)=>note+12*Math.round((centre-note)/12)
function voicing(chord,key,centre){
 return chord.slice(0,3).map(n=>nearest(key+n,centre)).sort((a,b)=>a-b)
}
// An endless ladder of chord tones around a register, for arpeggios.
function ladder(chord,key,centre,index){
 const base=voicing(chord,key,centre),n=base.length
 return base[index%n]+12*Math.floor(index/n)
}
// Walk one arrangement from start to finish. bars() returns its length.
export class Reading{
 constructor(name,{night=false,transpose=0,random=Math.random,take=0}={}){
  this.piece=pieces[name];this.name=name;this.night=night&&!this.piece.battle&&name[0]!=='n';this.shift=transpose;this.random=random
  this.plan=[];this.take=take;this.gain=levels[name]??1
  // Later takes open elsewhere, pass the tune to another player and decorate it.
  const form=this.piece.form,start=take?take*2%form.length:0,swap={lead:'second',second:'lead'}
  for(let n=0;n<form.length;n++){
   const [section,...named]=form[(n+start)%form.length].split(' '),parts=take%2?named.map(p=>swap[p]&&!(named.includes('lead')&&named.includes('second'))?swap[p]:p):named
   this.piece[section].harmony.forEach((chord,i)=>this.plan.push({section,parts,chord,i}))
  }
  this.bpm=this.piece.bpm*(this.night?.92:1)
 }
 get bars(){return this.plan.length}
 get seconds(){return this.piece.bar*60/this.bpm}
 // battle runs from 0 to 1 and adds a rhythm section in the region's own key.
 bar(index,battle=0){
  const {piece,shift,random,night}=this,{section,parts,chord,i}=this.plan[index%this.plan.length],out=[],length=piece.bar,key=piece.key+shift
  const human=(v,s=.12)=>v*(1-s*.5+s*random())
  const play=(at,inst,note,beats,level,role)=>out.push({at,inst,note,beats,level,role})
  const last=index===this.plan.length-1
  for(const name of parts){
   if(name==='drums'){
    if(night)continue
    for(const [drum,[row,level]] of Object.entries(piece.parts.drums)){
     const step=length/row.length
     for(let k=0;k<row.length;k++)if(row[k]==='x'&&(k===0||random()>.06))play(k*step,drum,null,step,human(level,.3),'drum')
    }
    continue
   }
   const [inst,centre,level,pattern]=piece.parts[name]
   if(name==='pad'||name==='choir')for(const note of voicing(chord,key,centre))play(0,inst,note,length*1.04,level*(night?.8:1)*.72,'pad')
   else if(name==='bass')pattern.forEach((tone,k)=>tone>=0&&play(k*length/pattern.length,inst,nearest(key+chord[tone%chord.length],centre),length/pattern.length,human(level*(k?.8:1)),'bass'))
   else if(name==='arp'||name==='pulse')pattern.forEach((tone,k)=>{
     // Leave space in the figure on the last bar and after dark.
     if(tone<0||(night||last)&&k%2)return
     const step=length/pattern.length
     play(k*step,inst,ladder(chord,key,centre-4,tone),last?length:step*(name==='pulse'?.8:2.2),human(level*(k%4?.78:1),.22),'arp')
    })
   else{
    const voice=night&&nightLead[inst]||inst,from=i*length
    for(const n of piece[section].line.notes)if(n.at>=from-1e-6&&n.at<from+length-1e-6)
{
      const note=nearest(key,centre)+n.semi,v=human(level*(n.at===from?1.05:.95))
      // A turn through the next note of the scale, only on notes held long enough.
      if(this.take&&n.length*60/this.bpm>.9&&n.at+n.length<piece[section].line.length&&random()<.4){
       const step=n.length/4,scale=modes[piece.mode],s=((n.semi%12)+12)%12,up=(scale.find(q=>q>s)??12)-s
       play(n.at-from,voice,note,step*2,v,'lead');play(n.at-from+step*2,voice,note+up,step,v*.8,'lead');play(n.at-from+step*3,voice,note,step*.97,v*.86,'lead')
      }else play(n.at-from,voice,note,n.length*.97,v,'lead')
     }
   }
  }
  // A furious keeper brings more drums and doubles the tune an octave down.
  if(piece.battle&&battle>.05&&piece.parts.fury){
   const extra=(...a)=>{play(...a);out[out.length-1].fury=true}
   for(const [drum,[row,level]] of Object.entries(piece.parts.fury))[...row].forEach((c,k)=>{if(c==='x')extra(k*length/row.length,drum,null,length/row.length,human(level,.3),'drum')})
   for(const n of piece[section].line.notes)if(n.at>=i*length-1e-6&&n.at<(i+1)*length-1e-6)extra(n.at-i*length,'cello',nearest(key,50)+n.semi,n.length*.95,.34,'lead')
  }
  // fight notes are written at full strength. The player scales or skips them
  // moment to moment, so drums can enter in the middle of a bar.
  if(battle>.05&&!piece.battle){
   const steps=length===3||length===6?6:8,step=length/steps,quick=piece.bpm<76?2:1
   const hit=(at,inst,note,level,beats=1)=>{play(at,inst,note,beats,human(level*battle)/this.gain,inst==='spiccato'?'battle':'drum');out[out.length-1].fight=true}
   for(let k=0;k<steps*quick;k++){
    const at=k*step/quick,strong=k%(steps/2)===0,mid=k%2===0
    if(strong||random()<.3)hit(at,'taiko',null,strong?.34:.19)
    if(!strong&&random()<.72)hit(at,mid?'frame':'edge',null,mid?.2:.12)
    hit(at,'spiccato',nearest(key+chord[[0,0,2,0,1,0][k%6]%3],50),mid?.32:.23,step/quick*.8)
   }
  }
  return out
 }
}
// The recorded pitch closest to a note, and the speed that corrects it.
export function voiceFor(inst,note,step){
 const base=Math.round(note/step)*step
 return {id:'note:'+inst+':'+base,rate:Math.pow(2,(note-base)/12)}
}

// Short fanfares: [instrument, note, start, seconds, level]
const fan=(notes,step,inst,level)=>notes.map((n,i)=>[inst,n,i*step,i===notes.length-1?2.2:step*1.5,level])
export const stings={
 level:[...fan([57,62,64,66,69],.13,'horn',.5),...[62,66,69,74].map(n=>['choir',n,.62,2,.24]),...fan([74,78,81,86,90],.07,'harp',.4).map(e=>(e[2]+=.6,e)),['timpani',null,.02,1,.4],['timpani',null,.65,1,.6],['cymbal',null,.1,2,.2]],
 victory:[...fan([62,62,62,66,69,74],.17,'horn',.5),...[54,57,62].map(n=>['strings',n,.8,2.6,.4]),...fan([81,86,90,93],.09,'bell',.2).map(e=>(e[2]+=.9,e)),['taiko',null,0,1,.6],['taiko',null,.34,1,.5],['timpani',null,.85,1,.7],['cymbal',null,.3,2,.26]],
 chapter:[...fan([57,62,64,66],.34,'flute',.4),...[50,57,62,66].map(n=>['strings',n,.1,3.4,.3]),...fan([62,66,69,74,78,81],.11,'harp',.36).map(e=>(e[2]+=1.3,e))],
 region:[...fan([57,62,64,69],.24,'horn',.34),...[50,57,62].map(n=>['choir',n,.2,2.8,.26])],
 event:[...fan([69,74,69],.12,'horn',.36),['taiko',null,0,1,.46],['taiko',null,.24,1,.5]],
 fallen:[...[[62,0],[61,.5],[58,1],[57,1.5]].map(([n,at])=>['cello',n,at,at>1?2.4:.6,.5]),...[45,50,53].map(n=>['choir',n,1.4,2.6,.3]),['timpani',null,1.5,1,.5]]
}

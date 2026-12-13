'use strict';
// The player's three notes return on the field, when Rally is used, and at the lantern.
const pipes=[392,440,494,587.33,659.25,784],pipeNames=['G','A','B','D','E','G⁺'];
const tunes=[[0,2,4],[3,1,5],[5,4,2]];
function motif(){return Array.isArray(S?.tune)&&S.tune.length===3&&S.tune.every(n=>Number.isInteger(n)&&n>=0&&n<6)?S.tune:tunes[Math.max(0,starters.indexOf(S?.starter))]}
function whistle(ns=motif(),sample=false,delay=0){
 const was=sound;
 if(!was&&sample){audioInit();sound=!!ctx}
 ns.forEach((k,j)=>{tone(pipes[k],.34,.05,'sine',delay+j*.19);tone(pipes[k]*2,.21,.009,'sine',delay+j*.19+.016)});
 sound=was
}
let draftTune=[],composerReturn;
function composer(back=teamUI){
 draftTune=[];composerReturn=back;
 modal('Your whistle','<div class="stack"><div class="songbook"><div class="staff" id="staff"></div><div class="songbird">'+img(lead().id)+'</div></div><p>Play three notes. Your partner will remember them when you rally in battle.</p><div class="pipeKeys">'+pipes.map((_,i)=>'<button onclick="blowPipe('+i+')" style="--note:'+cols[[3,4,1,5,2,8][i]]+'">'+ico('note')+'<b>'+pipeNames[i]+'</b></button>').join('')+'</div><div class="line">'+btn('Undo','undoPipe()','small')+btn(ico('sound')+' Listen','rehearse()','small sea')+btn('Reset','resetPipe()','small')+'</div><div id="saveCall"></div></div>',back);
 showStaff()
}
function showStaff(){
 let sample=draftTune.length?draftTune:motif();
 $('staff').innerHTML=Array.from({length:3},(_,j)=>'<span style="--pitch:'+(sample[j]??0)+'">'+(j<sample.length?ico('note'):'·')+'</span>').join('');
 $('saveCall').innerHTML=btn(draftTune.length===3?'Keep this call':draftTune.length?'Add '+(3-draftTune.length)+' more':'Current call • '+motif().map(n=>pipeNames[n]).join(' '),'keepSong()','primary wide',draftTune.length!==3)
}
function blowPipe(n){
 if(draftTune.length===3)draftTune=[];
 draftTune.push(n);whistle([n],true);showStaff()
}
function undoPipe(){draftTune.pop();showStaff()}
function resetPipe(){draftTune=tunes[Math.max(0,starters.indexOf(S.starter))].slice();showStaff();rehearse()}
function rehearse(){whistle(draftTune.length?draftTune:motif(),true)}
function keepSong(){
 if(draftTune.length!==3)return;
 S.tune=[...draftTune];save();whistle(motif(),true);composerReturn();toast(lead().id?names[lead().id]+' learned your whistle.':'Whistle saved.')
}
// Clocked phrases with region-specific scales, bass lines and replies.
let musicOnlyOff=false;
const score={
 bough:[[0,7,12,14,16,14,12,7],[5,9,12,16,19,16,14,9],[2,9,14,17,21,17,14,9],[-5,2,7,11,14,11,9,7]],
 rainwood:[[0,3,7,14,12,10,7,3],[-5,2,7,12,14,15,12,7],[-2,5,10,14,17,14,12,10],[-7,0,5,8,12,8,7,5]],
 brass:[[0,4,7,12,7,4,9,7],[-3,4,9,12,16,14,12,9],[-5,2,7,11,14,9,7,2],[0,7,12,16,19,14,16,12]],
 rails:[[0,7,12,7,11,7,12,14],[-3,4,9,12,16,12,9,4],[-5,2,7,14,12,7,9,11],[0,4,7,12,19,16,14,12]],
 salt:[[0,7,12,14,16,19,14,12],[-3,4,9,12,16,12,14,9],[5,12,17,21,24,21,19,17],[-5,2,9,12,14,7,9,14]],
 plunge:[[0,12,7,19,15,12,7,3],[-5,2,10,17,14,10,7,2],[-4,3,12,15,19,12,7,3],[-2,5,10,17,14,12,7,5]],
 lantern:[[0,7,12,16,19,16,12,7],[5,9,12,17,21,19,16,12],[-3,4,9,12,16,14,12,9],[-5,2,7,11,14,12,11,7]],
 mist:[[0,7,12,15,19,15,10,7],[-3,4,9,12,16,9,7,4],[-7,0,5,8,12,8,5,0],[-5,2,7,11,14,11,7,2]],
 coast:[[0,7,12,16,19,16,14,12],[5,12,17,21,19,17,16,14],[2,9,14,17,21,17,16,14],[-5,2,7,11,14,12,7,2],[0,4,7,12,16,14,12,7],[-3,4,9,12,16,19,16,12],[-7,0,5,9,12,16,14,9],[-5,2,7,11,14,11,7,2]],
 rail:[[0,7,12,16,14,7,4,7],[2,9,14,17,16,12,9,7],[4,11,16,19,21,16,14,12],[-5,2,7,11,9,4,2,7]],
 vault:[[0,7,12,15,14,7,3,7],[-4,3,8,12,15,12,8,7],[-7,0,5,8,12,8,7,5],[-5,2,7,11,14,7,11,2]],
 battle:[[0,7,12,7,3,10,15,10],[-2,5,10,12,-4,3,8,7],[0,7,15,12,17,15,12,7],[-5,2,7,11,14,11,7,5]],
 boss:[[0,0,7,12,3,7,15,12],[-4,3,8,15,-2,5,10,17],[0,7,15,19,12,7,3,7],[-5,7,2,14,11,7,11,14],[-7,5,8,12,15,12,8,7],[-4,3,8,15,19,15,12,8],[-2,5,10,14,17,14,10,5],[-5,2,11,14,19,14,11,7]]
};
function music(){
 const fight=mode==='battle'&&B,field=mode==='map',isBoss=fight&&(B.event||legendFight()||['choir','deep','gym','echo','spectre','undertow','silas','penn'].includes(B.kind)),dungeon=field&&vaultMode;
 const zone=fight&&B.event?B.field:field||fight?S.i:0,section=field&&atFern()?(S.fern?.aloft&&S.fern?.route?.era?'rainwood':'bough'):field&&cinderCoast()?(S.cinder?.run?'rails':'brass'):field&&keyCoast()?(S.coral?.dive?.active?'plunge':'salt'):field&&bellCoast()&&(S.haven?.storm||havenZone(S.x,S.y)==='Wreck of the Lark')?'mist':field&&bellCoast()&&(festivalNight()||havenZone(S.x,S.y)==='Lantern Walk')?'lantern':isBoss?'boss':fight?'battle':dungeon?'vault':field&&railMode()?'rail':'coast';
 const keeper=fight&&(B.kind==='gym'||B.kind==='returnHall');
 const time=keeper?keeperParts[zone][1]:section==='bough'?307:section==='rainwood'?222:section==='rails'?169:section==='brass'?265:section==='salt'?288:section==='plunge'?497:section==='mist'?478:section==='lantern'?251:isBoss?153:fight?181:dungeon?390:section==='rail'?275:[326,297,276,352,261,386,364,300][zone];
 if(sound&&ctx&&!musicOnlyOff&&!document.hidden&&!chapterSound&&!over.querySelector('.pianoKeys')){
 const bars=keeper?keeperScore(zone):score[section],phrase=Math.floor(melody/8),beat=melody++%8,bar=bars[phrase%bars.length],root=[220,247,196,175,233,208,185,262][zone];
 const note=n=>root*2**(n/12);
 if(beat%4===0)tone(note(bar[0]-12),time*.0036,.026,'sine');
 if(beat%4===2&&fight)tone(note(bar[0]-5),.18,.022,'triangle');
 if(beat!==7||fight)tone(note(bar[beat]),time*.0017,.017,dungeon?'sine':'triangle');
 if(phrase%4===3&&field&&beat===2&&!dungeon)whistle(motif(),false,.04);
 else if((beat===0||beat===3||beat===5)&&phrase%4!==3)tone(note(bar[[0,1,2,4,4,6,5,1][beat]]+12),time*.0023,.013,'sine');
 if(field&&!dungeon&&!railMode()&&(S.crests>zone||isPassage()&&has('rescue'))&&beat%4===1)tone(note(bar[beat]-5),.41,.015,'sine',.055);
 if(isBoss&&beat%2===0)tone(74,.09,.029,'triangle')
 }
 setTimeout(music,time)
}
function toggleMusic(){
 musicOnlyOff=!musicOnlyOff;
 try{localStorage.setItem('ws.noMusic',musicOnlyOff?'on':'off')}catch{}
 menu()
}


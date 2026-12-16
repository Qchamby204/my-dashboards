'use strict';
// A small band built in Web Audio. No samples, no downloads, works offline.
// Every part goes through one compressor and one shared reverb.
let bandBus=null;
function tuneBand(){
 if(bandBus?.ctx===ctx)return bandBus;
 const out=ctx.createDynamicsCompressor();out.threshold.value=-18;out.ratio.value=4;out.attack.value=.004;out.release.value=.22;
 const dry=ctx.createGain(),wet=ctx.createGain(),room=ctx.createConvolver(),rate=ctx.sampleRate;
 const tail=ctx.createBuffer(2,rate*2.1,rate),hiss=ctx.createBuffer(1,rate,rate);
 for(let k=0;k<2;k++){const d=tail.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.1}
 const h=hiss.getChannelData(0);for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1;
 room.buffer=tail;wet.gain.value=.34;dry.connect(out);wet.connect(room);room.connect(out);const gain=ctx.createGain();gain.gain.value=1.55;out.connect(gain);gain.connect(ctx.destination);
 return bandBus={ctx,dry,wet,hiss}
}
function strand(g,{type='sine',f,t,d,v,attack=.006,bend=0,vib=0,detune=0}){
 const o=ctx.createOscillator(),e=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=detune;
 if(bend)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*bend),t+d);
 if(vib){const l=ctx.createOscillator(),a=ctx.createGain();l.frequency.value=5.1;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(f*vib,t+Math.min(.3,d*.6));l.connect(a);a.connect(o.frequency);l.start(t);l.stop(t+d+.05)}
 e.gain.value=0;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+attack);e.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(e);e.connect(g);o.start(t);o.stop(t+d+.05)
}
function air(g,t,d,v,freq,kind='highpass'){
 const n=ctx.createBufferSource(),q=ctx.createBiquadFilter(),e=ctx.createGain();n.buffer=tuneBand().hiss;q.type=kind;q.frequency.value=freq;
 e.gain.value=0;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(q);q.connect(e);e.connect(g);n.start(t,0,d+.02)
}
function play(kind,f,t,d,v,send=.5){
 const b=tuneBand(),g=ctx.createGain(),w=ctx.createGain();let into=g;
 g.connect(b.dry);w.gain.value=send;g.connect(w);w.connect(b.wet);
 const soft=cut=>{const q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;q.connect(g);into=q};
 const s=o=>strand(into,{f,t,d,v,...o});
 if(kind==='harp'){soft(3600);s({type:'triangle',d:Math.max(.5,d)});s({f:f*2,v:v*.3,d:.3})}
 else if(kind==='mallet'){s({d:Math.max(.35,d*.8)});s({f:f*4,v:v*.28,d:.09});air(g,t,.02,v*.2,2600)}
 else if(kind==='bell'){s({d:Math.max(.9,d*1.6)});s({f:f*2.76,v:v*.26,d:.5});s({f:f*5.4,v:v*.1,d:.2})}
 else if(kind==='flute'){soft(2600);s({type:'triangle',attack:.045,vib:.008,d:Math.max(.22,d)});air(g,t,.07,v*.1,2400,'bandpass')}
 else if(kind==='reed'){soft(1700);s({type:'square',v:v*.42,attack:.035,vib:.005})}
 else if(kind==='wire'){soft(2200);s({type:'sawtooth',v:v*.45,d:Math.max(.2,d*.6)})}
 else if(kind==='pad'){soft(950);s({type:'sawtooth',v:v*.32,attack:d*.35,detune:-7});s({type:'sawtooth',v:v*.32,attack:d*.35,detune:7})}
 else if(kind==='bass'){soft(1100);s({type:'triangle',attack:.012,v:v*.5});s({type:'triangle',f:f*2,v:v*.42,d:d*.7})}
 else if(kind==='drum'){s({f:170,bend:.4,d:.15,v:v*.6});air(g,t,.04,v*.5,700,'bandpass')}
 else if(kind==='tick')air(g,t,.045,v,6800);
 else if(kind==='clap')air(g,t,.12,v,1500,'bandpass');
 else if(kind==='anvil'){s({f:1180,d:.22,v:v*.5});s({f:1873,d:.16,v:v*.32})}
 else if(kind==='hit'){s({type:'triangle',f:Math.max(60,f),bend:.45,d:.17});air(g,t,.11,v*.7,700,'bandpass')}
 else s({})
}
// One home instrument for each element, used for cries and moves.
const voices=['harp','mallet','reed','flute','flute','wire','mallet','bell','reed','bell'];
const regions=[
 {lead:'flute',pluck:'harp',beat:'tick'},{lead:'flute',pluck:'mallet',beat:'tick'},{lead:'reed',pluck:'wire',beat:'anvil'},{lead:'reed',pluck:'mallet',beat:'drum'},
 {lead:'wire',pluck:'wire',beat:'clap'},{lead:'bell',pluck:'bell',beat:'tick'},{lead:'flute',pluck:'bell',beat:'drum'},{lead:'bell',pluck:'harp',beat:'clap'}
];
// Ada's call falls a minor third, then a fifth. Every island answers it differently.
// Steps count from the first note of the current chord. null is a rest.
const themes=[
 [[7,null,4,null,-3,null,null,null],[0,2,4,null,7,null,4,null],[7,null,9,7,4,null,2,null],[0,null,null,null,-5,null,null,null]],
 [[7,4,null,-3,null,0,null,4],[7,null,null,9,null,7,null,null],[12,null,9,null,7,4,null,null],[2,null,0,null,null,null,null,null]],
 [[7,null,null,4,-3,null,-3,null],[0,null,3,null,7,null,null,null],[10,null,7,null,3,null,0,null],[-2,null,0,null,null,null,null,null]],
 [[7,null,null,4,null,null,-3,null],[0,null,null,3,null,7,null,null],[10,null,null,7,null,null,3,null],[5,null,null,null,0,null,null,null]],
 [[7,7,4,null,-3,-3,0,null],[4,null,7,null,12,null,11,null],[9,9,7,null,4,null,2,null],[0,null,7,null,0,null,null,null]],
 [[7,null,null,null,4,null,null,null],[-3,null,null,null,null,null,0,null],[12,null,null,null,7,null,null,null],[4,null,null,null,null,null,null,null]],
 [[7,null,null,null,null,null,4,null],[-3,null,null,null,null,null,null,null],[null,null,3,null,null,null,0,null],[-5,null,null,null,null,null,null,null]],
 [[7,null,4,null,-3,null,0,4],[7,null,9,null,12,null,null,null],[16,null,14,null,12,null,7,null],[9,null,7,null,4,null,null,null]]
];
let nextBeat=0;
// Called once per eighth note by the existing clock in melody.js.
function scoreStep({bar,root,time,beat,phrase,zone,fight,isBoss,keeper,dungeon,field,crests}){
 const now=ctx.currentTime,len=time/1000;
 if(nextBeat<now||nextBeat>now+len*2)nextBeat=now+.05;
 const t=nextBeat;nextBeat+=len;
 const r=regions[zone],hz=n=>root*2**(n/12),low=bar[0],chord=[low,bar[1],bar[2]];
 const grown=fight?3:crests>zone?3:crests>=zone&&has('deep',zone)?2:has('trace',zone)?1:0;
 if(beat===0){
  chord.forEach(n=>play('pad',hz(n),t,len*8.4,dungeon?.05:fight?.032:.04,.9));
  play('bass',hz(low-12),t,len*(fight?1.6:3.4),.15,.12)
 }
 if(beat===4)play('bass',hz(low-12+(fight?7:0)),t,len*(fight?1.4:2.8),.11,.12);
 if(fight&&(beat===2||beat===6||beat===7))play('bass',hz(low-12),t,len*.8,.09,.08);
 // Plucked chords thin out when the world is missing its voices.
 if(!dungeon&&(grown>0||fight||beat%2===0))play(r.pluck,hz(bar[beat]),t,len*1.8,beat%4?.056:.074,.5);
 if(dungeon&&beat%3===0)play('bell',hz(bar[beat]),t,len*3,.034,1);
 const part=Math.floor(phrase/4)%(fight?2:4),line=themes[zone][phrase%4],n=line[beat];
 // Two passes of melody, one answer in the player's own call, one breath of rest.
 if(field&&!dungeon&&part===2){if(beat===0&&phrase%4===0)motif().forEach((k,j)=>play('flute',pipes[k],t+j*len*2,len*1.8,.075,.8))}
 else if(n!=null&&!dungeon&&(fight||part<2)){
  play(r.lead,hz(low+n+(fight?0:12)),t,len*(line[beat+1]==null?2.5:1.15),fight?.115:.1,.6);
  if(grown>1&&beat%2===0)play('harp',hz(low+n+(fight?7:4)),t,len*1.6,.022,.7)
 }
 if(fight){
  if(beat===0||beat===4||isBoss&&beat===3)play('drum',0,t,.2,isBoss?.2:.17,.1);
  if(beat===2||beat===6)play(keeper||isBoss?r.beat:'clap',0,t,.1,.075,.25);
  play('tick',0,t,.04,beat%2?.02:.034,.1)
 }else if(field&&!dungeon&&grown>1){
  if(beat%2===0)play('tick',0,t,.04,.014,.2);
  if(beat===4)play(r.beat,0,t,.1,.028,.3)
 }
 return nextBeat-now
}

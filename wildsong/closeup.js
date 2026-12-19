'use strict';
// Keep the actors' reactions separate from what the script says and saves.
// The camera can follow the person affected by a decision while the narrator
// still reads the outcome. Each pair follows the order of that island's answers.
const storyDirection=(()=>{
 const responses=[
  [[4,'resolved'],[16,'guarded']],       // Mira keeps the rubbing / Nell reads the stamp
  [[18,'guarded'],[18,'resolved']],      // Kit's coat / the shoal
  [[19,'hurt'],[4,'hurt']],             // Lio / Mira's drawing
  [[18,'resolved'],[11,'open']],        // Kit / Yara
  [[31,'guarded'],[12,'resolved']],     // Oda / Ivo
  [[4,'hurt'],[0,'guarded']],            // The spring / the thread
  [[4,'guarded'],[0,'resolved']],        // Lantern bearers
  [[4,'resolved'],[18,'resolved']]       // Sun gate
 ];
 function shot(face,line,opts,bg,r,answer){
  const cut=r?.rows[r.n][0]==='A decision'&&responses[S?.i]?.[answer];
  if(cut){
   face=cut[0];opts={...opts,expression:cut[1]}
  }
  const mood=face==null?'narration':actingNotes[lineReading(face,line,opts,bg)];
  const pair=opts.pair;
  let speaker='centre';
  if(pair?.includes(face)){
   speaker=pair[0]===face?'left':'right';
   // Keep explicit acting notes, including a deliberate neutral expression.
   if(opts.reaction===undefined){
    const reaction=mood==='hurt'?2:mood==='angry'||mood==='guarded'||opts.choices?1:0;
    if(reaction)opts={...opts,reaction}
   }
  }
  const beats=typeof storyBeats!=='undefined'?storyBeats:null;
  return {face,opts:beats?beats.establish(opts):opts,mood,speaker,cut:!!cut,evidence:beats?.select(r,answer)}
 }
 function reading(opts,action,line){
  if(opts.playCall||opts.pet||opts.input||opts.pull||opts.chimes)return 'guided';
  if(opts.choices)return 'choice';
  if(/<(?:button|input|a|select|textarea|canvas)\b|\bonclick\s*=/i.test(line))return 'guided';
  // A custom ending can start a battle, move the party or accept a reward.
  // Use the wide touch area only for ordinary lines and simple goodbyes.
  return /^(next|continue|return|back|got it|thanks|see you|i’ll look|goodnight|finish)$/i.test(action)?'line':'action'
 }
 function bind(stage,advance){
  // Capture a click before a reply's inline handler replaces its own button.
  // The same click must never land on the following line. Filter a second
  // physical tap on the new page, without slowing keyboard or scripted input.
  let down,lastTap=-Infinity;
  const controls='button,input,textarea,select,label,a,[role="button"],.sceneTools,.firstNotes,[contenteditable]';
  stage.addEventListener('pointerdown',e=>{
   down={x:e.clientX,y:e.clientY,control:e.target.closest(controls)}
  },true);
  stage.addEventListener('pointercancel',()=>{down=null},true);
  stage.addEventListener('click',e=>{
   const start=down;down=null;
   if(e.defaultPrevented||e.button>0||e.altKey||e.metaKey||e.ctrlKey)return;
   const reply=e.target.closest('.replies button,.ringBell');
   if(!reply&&(e.target.closest(controls)||start?.control||stage.dataset.reading!=='line'))return;
   if(e.detail){
    const drag=start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>12;
    const now=performance.now();
    if(drag||now-lastTap<225){e.preventDefault();e.stopImmediatePropagation();return}
    lastTap=now
   }
   if(!reply)advance()
  },true);
  stage.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,textarea,select'))return;
   const confirm=e.key==='Enter'||e.key===' ';
   if(confirm&&e.repeat){e.preventDefault();e.stopPropagation();return}
   if(confirm&&e.target.matches('button'))return;
   const choice=stage.dataset.reading==='choice';
   const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
   if(choice&&(step||confirm||e.key==='Home'||e.key==='End')){
    const buttons=Array.from(stage.querySelectorAll('.replies button:not(:disabled)'));
    if(!buttons.length)return;
    e.preventDefault();e.stopPropagation();
    const at=buttons.indexOf(e.target),n=buttons.length;
    const index=e.key==='Home'?0:e.key==='End'?n-1:at<0?(step<0?n-1:0):(at+step+n)%n;
    buttons[index].focus();
    return
   }
   // Give short street conversations the same controls as longer scenes.
   // Other keys, notably Escape, keep the game's regular routing.
   if(confirm&&e.target===stage){
    e.preventDefault();e.stopPropagation();
    if(stage.dataset.reading==='line')advance();
    else stage.querySelector('input,.toneRow button,.replies button')?.focus()
   }
  })
 }
 function frame(shot,action,line,first,advance){
  const stage=$('scriptStage'),{face,mood,speaker,opts,cut}=shot;
  stage.dataset.reading=reading(opts,action,line);
  stage.dataset.mood=mood;
  stage.dataset.speaker=speaker;
  stage.dataset.actor=face??'narrator';
  stage.dataset.response=cut?'yes':'no';
  if(typeof storyBeats!=='undefined')storyBeats.show(stage,shot.evidence);
  stage.setAttribute?.('aria-description',stage.dataset.reading==='choice'?
   'Use arrow keys to highlight an answer and Enter to choose.':
   stage.dataset.reading==='line'?'Tap anywhere or press Enter or Space to continue.':'');
  if(!stage.addEventListener)return;
  if(first)bind(stage,advance);
  stage.focus?.({preventScroll:true});
  if(motionLow||speaker==='centre')return;
  // A delayed nod, flinch or head bow on the listener. Only move the
  // actor's outer wrapper, leaving their facing and scarf stitches intact.
  const listener=stage.querySelector('#castFrame [data-speaking=false]');
  const beat=mood==='angry'?[speaker==='left'?'3%':'-3%','1%']:
   mood==='hurt'?['0','3%']:mood==='laughing'?['0','-2.4%']:['0','1.4%'];
  listener?.animate?.([{translate:'0 0'},{translate:beat.join(' '),offset:.43},{translate:'0 0'}],
   {delay:mood==='angry'?80:240,duration:mood==='hurt'?960:490,easing:'ease-in-out'})
 }
 return {shot,frame,reading}
})();

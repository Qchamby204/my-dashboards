'use strict';

// Transient controls belong to the visible campaign battle, never a save slot.
const battleHands=(()=>{
 const shortcuts={team:'p',bag:'b',crest:'g',duet:'f',charge:'c'};
 const ready=()=>mode==='battle'&&B&&!busy&&!over.innerHTML&&ally().hp>0;
 let press=null,returnTo=null;
 function end(e){
  if(!press||e&&e.pointerId!==press.id)return;
  clearTimeout(press.timer);
  if(e?.type==='pointercancel')press.button.dataset.miss='1';
  press=null
 }
 function begin(e){
  if(e.button!==0||e.isPrimary===false||!ready())return;
  const button=e.target.closest('.moveBtn:enabled');
  if(!button)return;
  end();
  delete button.dataset.miss;
  // Keep the release on the original card, even if the finger drifts
  // across a neighbouring command. Leaving its bounds cancels the tap.
  if(e.isTrusted)button.setPointerCapture?.(e.pointerId);
  const handle={button,id:e.pointerId,battle:B};
  press=handle;
  // A hold enters Preview. Consume the physical click even if the
  // player cancels Preview with Escape while still holding the card.
  if(!planning)handle.timer=setTimeout(()=>{
   if(handle!==press||!button.isConnected||!ready()||B!==handle.battle||planning)return;
   button.dataset.miss='1';togglePlan();pickMove(button.dataset.move)
  },360)
 }
 function drag(e){
  if(!press||e.pointerId!==press.id)return;
  const button=press.button;
  const {top,bottom,left,right}=button.getBoundingClientRect();
  if(e.clientX<left||e.clientX>=right||e.clientY<top||e.clientY>=bottom){
   button.dataset.miss='1';end(e)
  }
 }
 function pick(button,e){
  if(!ready()||button.disabled||!button.isConnected||e.detail&&button.dataset.miss)return;
  if(!e.detail&&!planning)returnTo={battle:B,move:button.dataset.move};
  return pickMove(button.dataset.move)
 }
 function attach(){
  const deck=$('commands');
  end();returnTo=null;
  deck.onpointerdown=begin;
  deck.onpointermove=drag;
  deck.onpointerup=e=>{drag(e);end(e)};
  deck.onpointercancel=deck.onlostpointercapture=end;
  deck.oncontextmenu=e=>{if(e.target.closest('.moveBtn'))e.preventDefault()}
 }
 function draw(){
  end();
  const deck=$('commands');
  deck.setAttribute?.('aria-busy',String(busy));
  // The turn engine rejects overlapping actions. Mirror its state on the
  // forecast, gauges and field powers as well as the four primary actions.
  if(busy){
   for(const id of ['allyBox','foeBox','statusline']){
    $(id).querySelectorAll?.('button').forEach(button=>button.disabled=true)
   }
   return
  }
  if(returnTo){
   const target=returnTo;returnTo=null;
   if(ready()&&B===target.battle&&document.activeElement===document.body){
    (deck.querySelector('.moveBtn[data-move="'+target.move+'"]:enabled')||deck.querySelector('.moveBtn:enabled'))?.focus?.({preventScroll:true})
   }
  }
 }
 function move(k,j){
  const m=moves[k],count=useLeft(ally(),k),eff=strong(m.t,affinity[opponent().id]);
  const uses=k==='last'?'∞':count+'<span>/'+m.pp+'</span>';
  // All three labels use the same pure, current-state damage range.
  // Do not retain it across a turn, switch, charge or preview.
  const range=count>0&&m.p&&B.switchTo==null?previewDamage(true,k):undefined;
  const reason=count>0?moveExplanation(k,range):'No uses left';
  const label=safeText([m.name,types[m.t],reason,count>0?turnOrder(k):'',
   k==='last'||count<1?'':count+' uses left'].filter(Boolean).join('. '));
  return `<button class="moveBtn" style="${duelStageArt.card(m.t)}" ${busy||count<1?'disabled':''} data-move="${k}" aria-label="${label}" aria-keyshortcuts="${j+1}" onpointerenter="if(event.pointerType==='mouse')hintMove(this.dataset.move)" onpointerleave="hintMove()" onfocus="hintMove(this.dataset.move)" onblur="hintMove()" onclick="battleHands.pick(this,event)">
   <span class="moveGlyph"><img draggable="false" class="elementJewel" src="enamel/${m.t}.webp" alt=""><kbd aria-hidden="true">${j+1}</kbd></span>
   <div class="line"><b>${m.name}</b><small>${uses}</small></div>
   <div class="line moveReading">${forecastSlot(k,count,eff,range)}</div></button>`
 }
 const gems={duet:10,charge:5,note:5,chime:0,prism:9};
 function badge(icon){
  if(!Object.hasOwn(gems,icon))return battleAction(icon);
  return '<img class="insignia" alt="" draggable="false" src="enamel/'+gems[icon]+'.webp">'
 }
 function action(icon,label,act,cls,disabled){
  const shortcut=shortcuts[icon];
  return `<button class="btn ${cls||''}" data-action="${icon}" ${shortcut?'aria-keyshortcuts="'+shortcut+'"':''} onclick="${act}" ${busy||disabled?'disabled':''}>
   ${badge(icon)}<span>${label}</span></button>`
 }
 // Use actual centres so arrows follow both the stacked portrait layout
 // and the side-by-side landscape deck. A spent move is never a stop.
 function navigate(key){
  const deck=$('commands'),buttons=[...deck.querySelectorAll('button:enabled'),...$('statusline').querySelectorAll('button:enabled')];
  const from=document.activeElement;
  if(!buttons.includes(from))return buttons[0];
  const horizontal=key==='arrowleft'||key==='arrowright';
  const sign=key==='arrowleft'||key==='arrowup'?-1:1;
  function centre(button){
   const {left,top,width,height}=button.getBoundingClientRect();
   const x=left+width/2,y=top+height/2;
   return horizontal?[x,y,height]:[y,x,width]
  }
  const [x,y,span]=centre(from);
  let best,score=Infinity;
  for(const button of buttons){
   const [a,b,other]=centre(button),ahead=(a-x)*sign,offset=Math.abs(b-y);
   if(ahead<6)continue;
   // Favour a button in the same row or column. Only use a diagonal
   // when moving between rows that have no shared track.
   const aligned=2*offset<span+other;
   const cost=aligned?ahead+offset*.5:10000+ahead+offset;
   if(cost<score){score=cost;best=button}
  }
  return best
 }
 function cancel(e){
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return false;
  // Also stop automatic native button clicks when Enter stays down.
  if(e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();return true}
  if(!planning||!ready())return false;
  if(e.key==='Enter'&&plannedMove&&e.target.dataset?.move===plannedMove){
   e.preventDefault();returnTo={battle:B,move:plannedMove};commitMove();return true
  }
  if(e.key!=='Escape')return false;
  e.preventDefault();
  if(!e.repeat)togglePlan();
  return true
 }
 function key(e){
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!ready())return;
  const k=e.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   e.preventDefault();
   if(!e.repeat)navigate(k)?.focus({preventScroll:true});
   return
  }
  if(e.repeat)return;
  const deck=$('commands');
  let button;
  if(/^[1-4]$/.test(k))button=deck.querySelectorAll('.moveBtn')[Number(k)-1];
  else if(k==='v')button=$('statusline').querySelector('.planToggle');
  else if(k==='c'||k==='h')button=$('statusline').querySelector('.harmony');
  else if(['p','b','d','f','g'].includes(k))button=deck.querySelector('[aria-keyshortcuts="'+(k==='d'?'f':k)+'"]');
  else if(k==='enter'&&planning&&plannedMove)button=$('statusline').querySelector('.commitMove');
  if(!button||button.disabled)return;
  e.preventDefault();
  if(planning&&button.dataset.move)button.focus({preventScroll:true});
  button.click()
 }
 return {attach,draw,move,action,badge,pick,key,cancel}
})();

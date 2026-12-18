'use strict';

// The camera moves the fighters at contact. Take their visible positions once
// and keep the text on the stationary field, clear of the zoom and recoil.
const contactReadouts=(()=>{
 const fields=new WeakMap();
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

 function place(field,own,items){
  const body=$(own?'friend':'enemy'),box=body?.getBoundingClientRect?.();
  if(!box?.width||!box.height)return;
  const {width:w,height:h}=field,anchor=battleMotion.anchor(box,field);
  const shallow=w>=535&&h<=420;
  // In landscape the vitals occupy the two outer columns. In portrait
  // they occupy the corners opposite each fighter.
  const middle=w*.5,margin=Math.min(12,w*.02);
  const width=Math.min(290,(shallow?.207:.445)*w);
  const x=clamp(anchor.x, (own?0:middle)+width*.5+margin,
    (own?middle:w)-width*.5-margin);
  const count=1+Math.max(...items.map(it=>it.slot));
  const size=Math.min(clamp(Math.min(w*.077,h*.097),22,44),(h-2*margin)/(count*1.18));
  const line=size*1.18;
  const center=clamp(anchor.y+(own?.09:-.13)*anchor.size,
    margin+(count-.5)*line,h-margin-.5*line);
  for(const it of items){
   const style=it.el.style;
   style.left=x+'px';style.top=center-it.slot*line+'px';
   style.maxWidth=width+'px';
   style.fontSize=Math.min(it.number?size:Math.max(13,size*.61),line*.85,
    width/(it.text.length*.66+(it.number?.25:1.6)))+'px'
  }
 }
 function paint(state){
  state.frame=false;
  const {field,layer,entries}=state;
  if(!layer.isConnected||!entries.length){state.observer?.disconnect();return}
  const bounds=field.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  for(const own of [true,false]){
   const side=entries.filter(it=>it.own===own);
   if(side.length)place(bounds,own,side)
  }
  // Read positions before mounting anything. All messages from a guard,
  // damage roll or simultaneous heal appear on the same frame.
  for(const it of entries)if(!it.mounted){
   it.mounted=true;layer.append(it.el)
  }
 }
 function schedule(state){
  if(!state.frame){
   state.frame=true;
   requestAnimationFrame(()=>paint(state))
  }
 }
 function begin(field){
  const layer=document.createElement('div');
  layer.className='hitReadout';
  layer.setAttribute('role','status');
  layer.setAttribute('aria-atomic','false');
  layer.setAttribute('aria-relevant','additions');
  field.append(layer);
  const state={field,layer,entries:[],frame:false};
  if(typeof ResizeObserver==='function')state.observer=new ResizeObserver(()=>schedule(state));
  fields.set(field,state);
  return state
 }
 function add(text,own,color){
  const field=$('field');
  if(!field?.getBoundingClientRect||typeof requestAnimationFrame!=='function')return;
  const state=fields.get(field)||begin(field);
  const {entries}=state;
  if(!entries.length)state.observer?.observe(field);
  // Allocate a vacant line rather than shifting a visible number when the
  // next effect arrives. The two fighters' lifetimes are independent.
  let slot=0;
  while(entries.some(it=>it.own===own&&it.slot===slot))slot++;
  const el=document.createElement('span'),number=/^[+−-]\d+$/.test(text);
  const who=own?'Your partner':'Opponent';
  const speech=String(text).replace(/^[-−](\d+)$/,'lost $1 HP').replace(/^\+(\d+)$/,'gained $1 HP');
  el.className='hitWord'+(number?' amount':'')+(motionLow?' still':'');
  el.textContent=text;el.setAttribute('role','img');el.setAttribute('aria-label',who+' · '+speech);
  el.style.color=color||'#fffbc5';
  const ms=motionLow?975:quick?272:817;
  el.style.setProperty('--linger',ms+'ms');
  const item={el,own,slot,text:String(text),number};
  entries.push(item);schedule(state);
  setTimeout(()=>{
   el.remove();entries.splice(entries.indexOf(item),1);
   if(!entries.length)state.observer?.disconnect()
  },ms)
 }
 return {add}
})();
function battleFeedback(text,own,color){
 contactReadouts.add(text,!!own,color)
}

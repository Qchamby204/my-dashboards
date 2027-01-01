// Safari on a phone ignores the page's request not to zoom. A thumb on the stick and another on a button
// read as a pinch, and once the page is zoomed the playing screen swallows the pinch that would undo it.
// So: no pinch starts a zoom, a page that is zoomed anyway can always be pinched back, and it also tries to
// go back by itself.
export const zoomed=v=>!!v&&v.scale>1.02
export function holdZoom(doc,win){
 const view=win.visualViewport,root=doc.documentElement,meta=doc.querySelector?.('meta[name=viewport]'),plain=meta?.content||''
 if(!root?.classList||!doc.addEventListener)return
 const stop=e=>{if(!zoomed(view)&&e.cancelable!==false)e.preventDefault()}
 for(const k of ['gesturestart','gesturechange'])doc.addEventListener(k,stop,{passive:false})
 // The map and the hero preview read pointers, which carry on when a touch is refused.
 doc.addEventListener('touchmove',e=>{if(e.touches.length>1)stop(e)},{passive:false})
 doc.addEventListener('dblclick',stop,{passive:false})
 let wait=0
 const check=()=>{
  const on=zoomed(view);root.classList.toggle('zoomed',on);win.clearTimeout(wait)
  // Writing the limits afresh makes the page settle at its own size. Once the fingers are still.
  if(on&&meta)wait=win.setTimeout(()=>{if(!zoomed(view))return;meta.content=plain+',minimum-scale=1,maximum-scale=1.001';win.setTimeout(()=>{meta.content=plain},120)},350)
 }
 view?.addEventListener?.('resize',check);check()
}

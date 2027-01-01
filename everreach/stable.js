// The stable: every mount, where the missing ones come from, and which one answers the call.
import {mounts,hasMount,chosen} from './mounts.js'
import {faceOf} from './beasts.js'
const face=m=>'<span class="pic mountFace'+(m.pale?' pale':'')+'" style="'+faceOf({name:m.as,kind:m.kind,i:m.i===7?1:m.i,boss:m.boss})+'"></span>'
export function stablePanel({p,pane,save,ride}){
 const draw=()=>{
  const now=chosen(p),have=mounts.filter(m=>hasMount(p,m.id))
  pane.innerHTML='<div class="work stable"><div class="scene"><div><span class="eyebrow">Stable</span><h2>'+have.length+' of '+mounts.length+' mounts</h2></div><div class="sceneSide"><span>A third faster than running</span></div></div>'
   +'<div class="herd">'+mounts.map(m=>{
    const own=hasMount(p,m.id),on=m.id===now
    return '<div class="tile'+(on?' chosen':'')+(own?'':' missing')+'"><div class="lead">'+face(m)+'<div><b>'+m.name+'</b><small>'+(own?m.say:m.from)+'</small></div></div>'+(own?'<button type="button" data-steed="'+m.id+'" class="'+(on?'btn':'edge')+'">Ride</button>':'')+'</div>'
   }).join('')+'</div></div>'
 }
 const tap=e=>{const b=e.target.closest('[data-steed]');if(!b)return;p.steed=+b.dataset.steed;save();ride()}
 pane.addEventListener('click',tap);draw()
 return()=>pane.removeEventListener('click',tap)
}

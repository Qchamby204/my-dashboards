// The stable: every mount, where the missing ones come from, and which one answers the call.
import {mounts,hasMount,chosen} from './mounts.js'
import {faceOf} from './beasts.js'
import {palHTML,takePal,callPal,isYoung,isDoor} from './pal.js'
import {pets} from './pets.js'
import {keepers,kinds} from './lore.js'
// A keeper's portrait for its young. A town pet is shown by the colour of its coat.
const palFace=id=>isDoor(id)?'<span class="coat" style="--fur:#8a5a34;--pale:#5d3a22;--tag:#ffcf5a"></span>':isYoung(id)?'<span class="pic mountFace" style="'+faceOf({name:keepers[+id[1]],kind:kinds[+id[1]],i:+id[1],boss:true})+'"></span>':'<span class="coat" style="--fur:'+pets[+id[1]].fur+';--pale:'+pets[+id[1]].pale+';--tag:'+pets[+id[1]].tag+'"></span>'
const face=m=>'<span class="pic mountFace'+(m.pale?' pale':'')+'" style="'+faceOf({name:m.as,kind:m.kind,i:m.i===7?1:m.i,boss:m.boss})+'"></span>'
export function stablePanel({p,pane,save,ride,pals}){
 let tab='mounts'
 const draw=()=>{
  const now=chosen(p),have=mounts.filter(m=>hasMount(p,m.id))
  pane.innerHTML='<div class="work stable"><div class="scene"><div><span class="eyebrow">Stable</span><h2>'+have.length+' of '+mounts.length+' mounts</h2></div><div class="sceneSide"><span>A third faster than running</span></div></div>'+(p.trial?'':'<div class="ribbon">'+[['mounts','Mounts'],['pets','Pets']].map(({0:k,1:n})=>'<button type="button" class="edge" data-side="'+k+'" aria-pressed="'+(k===tab)+'">'+n+'</button>').join('')+'</div>')
   +(tab==='pets'?palHTML(p,palFace):'<div class="herd">'+mounts.map(m=>{
    const own=hasMount(p,m.id),on=m.id===now
    return '<div class="tile'+(on?' chosen':'')+(own?'':' missing')+'"><div class="lead">'+face(m)+'<div><b>'+m.name+'</b><small>'+(own?m.say:m.from)+'</small></div></div>'+(own?'<button type="button" data-steed="'+m.id+'" class="'+(on?'btn':'edge')+'">Ride</button>':'')+'</div>'
   }).join('')+'</div>')+'</div>'
 }
 const tap=e=>{const side=e.target.closest('[data-side]')?.dataset.side;if(side){tab=side;draw();pane.scrollTop=0;return}
  const q=e.target.closest('[data-pal]')?.dataset.pal
  if(q){if(q==='name'){const i=pane.querySelector('#palName');i.value=callPal(p,p.pal.id,i.value)}else if(q==='out')p.pal.out=p.pal.out?0:1;else takePal(p,q);save();pals?.();const top=pane.scrollTop;draw();pane.scrollTop=top;return}
  const b=e.target.closest('[data-steed]');if(!b)return;p.steed=+b.dataset.steed;save();ride()}
 pane.addEventListener('click',tap);draw()
 return()=>pane.removeEventListener('click',tap)
}

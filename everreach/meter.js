// A small line along the top of the screen that says how fast the game is running.
// Off unless it is switched on in the menu. The test page starts with it on.
const gaps=new Float32Array(240)
let el=null,n=0,next=0
export function readSpeed(on,now,elapsed,renderer,level,cut){
 if(!on){if(el)el.hidden=true;n=0;return}
 if(!el){el=document.createElement('div');el.id='meter';document.body.append(el)}
 el.hidden=false
 if(elapsed<=0||elapsed>1500)return
 gaps[n++%gaps.length]=elapsed
 if(now<next)return
 next=now+1000
 // The mean says how fast it runs. The slowest one in twenty says how smooth it feels.
 const list=[...gaps.subarray(0,Math.min(n,gaps.length))].sort((a,b)=>a-b),mean=list.reduce((a,b)=>a+b,0)/list.length,{calls,triangles}=renderer.info.render
 el.textContent=Math.round(1000/mean)+' FPS · slowest '+Math.round(list[Math.floor(list.length*.95)])+' ms · detail '+level+' at '+Math.round(cut*100)+'% · '+calls+' draws · '+Math.round(triangles/1000)+'k triangles'
}

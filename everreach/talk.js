// Conversations and passing remarks. A conversation holds the world still and
// turns the camera to the speaker. A remark appears while play continues.
import {portrait} from './lore.js'
const $=s=>document.querySelector(s)
let page=0,scene=null,done=null,timer
const clean=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
function draw(){
  const {name,face,lines,choices}=scene,last=page>=lines.length-1
  $('#talk').innerHTML='<div class="speech">'+(face==null?'':'<span class="portrait" style="'+portrait(face)+'"></span>')+'<div><b>'+clean(name)+'</b><p>'+clean(lines[page])+'</p></div>'+(last?'':'<button class="more" data-act="answer-next">Continue</button>')+'</div>'+
    (last?'<div class="answers">'+choices.map(([label,,hint],i)=>'<button data-act="answer-'+i+'">'+clean(label)+(hint?'<small>'+clean(hint)+'</small>':'')+'</button>').join('')+'</div>':'')
}
export const talking=()=>!!scene
export function talk(next,onEnd){hush();scene=next;page=0;done=onEnd;$('#talk').hidden=false;draw()}
export function endTalk(){scene=null;const e=$('#talk');if(e){e.hidden=true;e.innerHTML=''}}
export function answer(n){
  if(!scene)return
  if(n==='next'){page=Math.min(page+1,scene.lines.length-1);draw();return}
  const choice=scene.choices[+n],after=done;if(!choice)return
  endTalk();choice[1]?.();after?.()
}
// Space, F or a tap outside the answers moves a conversation along.
export function advance(){if(scene&&page<scene.lines.length-1)answer('next');else if(scene?.choices.length===1)answer(0)}
export function hush(){clearTimeout(timer);const e=$('#bark');if(e)e.hidden=true}
export function remark(name,text,ms=4300){
  const e=$('#bark');if(!e)return
  e.innerHTML=(name?'<b>'+clean(name)+'</b> ':'')+clean(text);e.hidden=false
  clearTimeout(timer);timer=setTimeout(()=>{e.hidden=true},ms)
}

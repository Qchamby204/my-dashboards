// Conversations and passing remarks. A conversation holds the world still and
// turns the camera to the speaker. A remark appears while play continues.
const $=s=>document.querySelector(s)
let page=0,scene=null,done=null,timer,photo=''
const clean=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
function draw(){
  const {name,face,lines,choices}=scene,last=page>=lines.length-1,only=choices.length===1&&!choices[0][2]&&choices[0]
  $('#talk').innerHTML='<div class="speech">'+(face==null?'':'<span class="portrait'+(photo?'':' waiting')+'"'+(photo?' style="background-image:url('+photo+')"':'')+'></span>')+'<div><b>'+clean(name)+'</b><p>'+clean(lines[page])+'</p></div>'+(last&&!only?'':'<button class="more" data-act="answer-'+(last?0:'next')+'">'+(last?clean(only[0]):'Continue')+'</button>')+'</div>'+
    (last&&!only?'<div class="answers">'+choices.map(({0:label,2:hint},i)=>'<button data-act="answer-'+i+'">'+clean(label)+(hint?'<small>'+clean(hint)+'</small>':'')+'</button>').join('')+'</div>':'')
}
export const talking=()=>!!scene
export function talk(next,onEnd){hush();scene=next;photo='';page=0;done=onEnd;$('#talk').hidden=false;draw()}
// The game photographs whoever is speaking, so the picture always matches the person.
export function showFace(url){photo=url;const e=$('#talk .portrait');if(scene&&e){e.style.backgroundImage='url('+url+')';e.classList.remove('waiting')}}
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
  e.innerHTML=(name?'<b>'+clean(name)+'</b> ':'')+clean(text);e.classList.toggle('long',text.length>90);e.hidden=false
  clearTimeout(timer);timer=setTimeout(()=>{e.hidden=true},ms)
}

// Parts of a page that open with a tap. What is open stays open when the page is drawn again.
const open=new Set()
export const unfold=id=>open.add(id)
export const fold=(id,title,body,note='')=>body?'<details class="week fold" data-keep="'+id+'"'+(open.has(id)?' open':'')+'><summary><span>'+title+(note?'<small>'+note+'</small>':'')+'</span></summary>'+body+'</details>':''
globalThis.document?.addEventListener?.('toggle',e=>{const id=e.target.dataset?.keep;if(id)open[e.target.open?'add':'delete'](id)},true)

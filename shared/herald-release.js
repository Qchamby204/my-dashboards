/* Record a human review locally. No upload, approval request or social posting. */
(()=>{
  const P=window.AtlasPractice;
  function open(v,kind){
    if(!v||!P)return;
    const post=kind==='linkedin',planned=kind==='scheduled';
    if(post&&v.fmt!=='long')return;
    const prior=post?v.linkedinDay:v.publishedDay;
    const dialog=document.createElement('dialog');
    dialog.className='hw-dialog';
    dialog.setAttribute('aria-labelledby','hw-title');
    const heading=post?'LinkedIn post':planned?'Confirm release review':'Record publication';
    dialog.innerHTML=`<form class="hw-week">
      <h2 id="hw-title">${heading}</h2>
      <p></p>
      ${post?'<label>Final LinkedIn copy<textarea name="copy" rows="5" maxlength="5000" required></textarea></label>':''}
      ${planned?'':'<label>Actual publication date<input type="date" name="date" max="'+P.today()+'" required></label>'}
      <label class="hw-confirm"><input type="checkbox" name="confirm" required>
        <span>I verified the facts and numbers and confirmed the required approval for this exact ${post?'post':'script and packaging'}${planned?'':', which is already live'}.</span>
      </label>
      <small>This saves a local record only. Keep formal approval evidence in the approved system.</small>
      <p role="alert"></p>
      <div class="hw-buttons"><button type="submit" class="btn">${planned?'Record review':'Save publication'}</button>
        <button type="button" class="btn line" data-close>Cancel</button>
        ${post&&prior?'<button type="button" class="btn line" data-clear>Clear post date</button>':''}</div>
    </form>`;
    const form=dialog.querySelector('form'),error=dialog.querySelector('[role=alert]');
    form.querySelector('p').textContent=v.title;
    if(!planned)form.elements.date.value=P.valid(prior)?prior:P.today();
    if(post){
      form.elements.copy.value=v.linkedinCopy||'';
      form.elements.copy.oninput=()=>{form.elements.confirm.checked=false;};
    }
    const original=P.version(v);
    if(!post&&!v.script?.trim()){
      error.textContent='Add the full script in Script Vault before recording a review.';
      form.querySelector('[type=submit]').disabled=true;
    }
    const close=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    dialog.querySelector('[data-close]').onclick=close;
    function commit(update){
      if(vById(v.id)!==v||original!==P.version(v)){error.textContent='This script changed. Reopen it before continuing.';return;}
      const before=JSON.stringify(v);
      update();
      if(!save()){
        for(const k of Object.keys(v))delete v[k];
        Object.assign(v,JSON.parse(before));
        renderRail();
        error.textContent='Could not save. Keep this window open and retry.';
        return;
      }
      close();renderAll();toast('Saved on this browser.');
    }
    const clear=dialog.querySelector('[data-clear]');
    if(clear)clear.onclick=()=>commit(()=>{delete v.linkedinDay;delete v.linkedinCheckedAt;});
    form.onsubmit=e=>{
      e.preventDefault();
      const date=form.elements.date?.value;
      if(!planned&&(!P.valid(date)||date>P.today())){error.textContent='Choose a date through today.';return;}
      if(!form.elements.confirm.checked)return;
      if(post&&!form.elements.copy.value.trim()){error.textContent='Add the final post.';return;}
      if(!post&&!v.script?.trim())return;
      commit(()=>{
        const at=new Date().toISOString();
        if(post){v.linkedinCopy=form.elements.copy.value.trim();v.linkedinDay=date;v.linkedinCheckedAt=at;}
        else {
          v.releaseCheck={at,version:original};
          v.status=kind;
          if(!planned)v.publishedDay=date;
          else delete v.publishedDay;
        }
      });
    };
    document.body.append(dialog);dialog.showModal();
  }
  function gate(v,kind) {
    if(!['scheduled','published'].includes(kind))return false;
    open(v,kind);return true;
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-release]');if(!button)return;
    open(vById(button.dataset.story||document.getElementById('hw-piece')?.value),button.dataset.release);
  });
  document.addEventListener('change',event=>{
    if(event.target.id==='hw-piece')document.querySelector('[data-release=linkedin]').hidden=vById(event.target.value)?.fmt!=='long';
  });
  window.HeraldRelease={gate};
})();

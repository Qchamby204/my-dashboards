/* One share of the session for each prescribed set or check. A saved score
   includes the exercise-level receipt so future program edits cannot rewrite it. */
(() => {
  'use strict';
  const round = value => Math.round(value * 10) / 10;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const body = name => /rollout|push.up|pull.up|plank|bodyweight|leg raise|crunch/i.test(name);
  const firstRep = value => Number(String(value).match(/^\d+/)?.[0]) || 1;

  function evaluate(plan, final = false) {
    let units = 0, earned = 0, available = 0;
    const rows = plan.map(item => {
      let credit = 0, openUnits = 0, short = 0, missed = 0, skipped = 0, invalid = 0;
      const canEarn = !final && !item.skipped && !item.done;
      const shortSets=[];
      let deficit = 0, surplus = 0;
      for (const [index,actual] of item.actual.entries()) {
        units++;
        if (actual == null) {
          if (item.skipped) skipped++;
          else { missed++; if (canEarn) openUnits++; }
        } else {
          const raw = Math.max(0, Number(actual) || 0) / item.target, fraction = Math.min(1, raw);
          credit += fraction;
          if (raw > 1) surplus += raw - 1;
          else if (raw > 0 && raw < 1) deficit += 1 - raw;
          if (canEarn && item.tracksMinutes) openUnits += 1 - fraction;
          if (fraction === 0) invalid++;
          else if (fraction < 1) {short++; shortSets.push('Set '+(index+1)+' · '+round(actual)+'/'+item.target+(item.unit?' '+item.unit:''));}
        }
      }
      // Extra reps in one set make up for a short set of the same exercise.
      // They never stand in for a set that was not logged.
      if (item.unit === 'reps' && deficit > 0 && surplus > 0) {
        const back = Math.min(deficit, surplus);
        credit += back;
        if (back >= deficit - 1e-9) { short = 0; shortSets.length = 0; }
        else shortSets.push('Made up ' + round(back * item.target) + ' of ' + round(deficit * item.target) + ' reps');
      }
      earned += credit;
      available += openUnits;
      return {name:item.name, openUnits, count:item.actual.length, credit, short, missed, skipped, invalid, shortSets};
    });
    const points = value => units ? round(100 * value / units) : 0;
    // Rounding alone can never close the ring.
    const value = earned < units ? Math.min(99.9, points(earned)) : points(earned);
    const scoredRows = rows.map(({openUnits,...row}) => {
      if (!final) row.remaining = points(openUnits);
      return {...row,lost:points(row.count-row.credit)};
    });
    const score = {version:1,value,remaining:points(available),rows:scoredRows};
    // Compute losses before display rounding so adding minutes cannot create a penalty.
    if (!final) score.forfeited = points(Math.max(0, units - earned - available));
    return score;
  }
  function reps(set, name) {
    if (set?.r == null || set.r === '') return null;
    if ((!body(name) && !(Number(set.w)>0)) || !Number.isInteger(Number(set.r))) return 0;
    return Number(set.r);
  }
  function split(day, draft, final = false) {
    const plan = allItems(day).map(it => {
      const name = effName(it), entry = draft[effId(it)] || {};
      const common = {name,done:entry.done === true,skipped:entry.skipped === true};
      if (it.track === 'load') return {...common,unit:'reps',target:firstRep(it.reps),actual:Array.from({length:it.sets}, (_,i) => reps(entry.sets?.[i], name))};
      if (it.track === 'cardio') return {...common,tracksMinutes:true,unit:'min',target:it.defMin || 1,actual:[Number(entry.min)>0 ? Number(entry.min) : entry.done ? 0 : null]};
      // Timed holds score by the time held: each hold counts toward the low end of its goal.
      const hp = String(it.s || '').match(/^(\d+)\u00d7(\d+)(?:\u2013\d+)?s(\/side)?$/);
      const held = Array.isArray(entry.holds) ? entry.holds.filter(v => Number.isFinite(v) && v > 0) : [];
      if (hp && held.length) {
        const total = +hp[1] * (hp[3] ? 2 : 1), lo = +hp[2];
        const got = held.slice(0, total).reduce((a, v) => a + Math.min(1, v / lo), 0) / total;
        return {...common,tracksMinutes:true,target:1,actual:[Math.round(got * 1000) / 1000]};
      }
      return {...common,target:1,actual:[entry.done ? 1 : null]};
    });
    return evaluate(plan,final);
  }
  function goal(id,p,week=p.week,day=p.day,final=Boolean(p.completed?.[week+'-'+day])) {
    const exercises=window.ForgeGoalPlans[id].build(p.base).weeks[week][day];
    return evaluate(exercises.map((e,i)=>{
      const prefix=week+'-'+day+'-'+i, entries=Array.from({length:e.sets},(_,k)=>p.done[prefix+'-'+k]);
      let target=Number(e.rx.match(/ x (\d+)/)?.[1])||1, measure=v=>reps(v,e.n);
      if(id==='run'){
        const distance=e.n==='5k time trial'?5000:Number(e.n.match(/x (\d+) m$/)?.[1]);
        target=distance||Number(e.n.match(/(\d+) min$/)?.[1])*60||20;
        measure=v=>{const stats=window.ForgeGoalModel.runStats(window.ForgeGoalModel.runEntry(e,v));return distance?(stats?.km||0)*1000:window.ForgeGoalModel.seconds(v.w);};
      } else if(id==='dunk'){
        if(e.warmup)target=1;
        measure=v=>v.r!==undefined?Number(v.r):target; // Earlier entries were explicit completion checks.
      }
      return {name:e.n,target,skipped:p.skips?.[prefix]===true,actual:entries.map(v=>v?measure(v):null)};
    }),final);
  }

  function valid(s) {
    const pct=n=>Number.isFinite(n)&&n>=0&&n<=100;
    return s?.version===1&&pct(s.value)&&s.remaining===0&&Array.isArray(s.rows)&&s.rows.length>0&&s.rows.every(r=>
      r&&typeof r.name==='string'&&Number.isInteger(r.count)&&r.count>0&&Number.isFinite(r.credit)&&r.credit>=0&&r.credit<=r.count&&pct(r.lost)&&
      (r.shortSets===undefined||Array.isArray(r.shortSets)&&r.shortSets.length<=r.count&&r.shortSets.every(t=>typeof t==='string'))&&[r.short,r.invalid,r.missed,r.skipped].every(n=>Number.isInteger(n)&&n>=0)&&r.short+r.invalid+r.missed+r.skipped<=r.count);
  }
  function ring(value, cls='') {
    const pct = Math.min(100,Math.max(0,Number(value)||0));
    return '<svg aria-hidden="true" class="fs-ring '+cls+'" viewBox="0 0 64 64"><circle class="fs-track" cx="32" cy="32" r="26"/><circle class="fs-arc" cx="32" cy="32" r="26" pathLength="100" stroke-dasharray="100" stroke-dashoffset="'+(100-pct)+'"'+(pct?'':' opacity="0"')+'/></svg>';
  }
  function possibleLabel(row) {
    const points = row.remaining ?? 0;
    return points + (points === 1 ? ' pt possible' : ' pts possible');
  }
  function exerciseWorth(score, index, id) {
    const row = score.rows[index];
    if (!row) return '';
    return '<span class="fs-exercise-worth" data-score-key="'+esc(id)+'" data-exercise-index="'+index+'">'+possibleLabel(row)+'</span>';
  }
  function meter(score,id){
    return '<div class="fs-meter" data-score-key="'+esc(id)+'">'+ring(score.value)+'<div><small>Workout score</small><strong>'+score.value+' <em>/ 100</em></strong></div><div class="fs-tally"><span class="fs-balance">'+score.remaining+' pts left</span></div></div>';
  }
  function receipt(s) {
    const loss=s.rows.filter(r=>r.short+r.invalid+r.missed+r.skipped>0);
    return '<details class="fs-receipt"><summary>Score breakdown · '+s.value+'/100</summary>'+(loss.length?'<ul>'+loss.map(r=>{
      const reasons=[[r.short,'below target'],[r.invalid,'without a valid entry'],[r.skipped,'skipped'],[r.missed,'unlogged']].filter(([n])=>n).map(([n,t])=>n+' '+t);
      return '<li><div>'+esc(r.name)+'<small>'+esc([reasons.join(' · '),...(r.shortSets||[])].join(' / '))+'</small></div><b>−'+r.lost+'</b></li>';
    }).join('')+'</ul>':'<p>Every planned target met.</p>')+'</details>';
  }
  function history(records,legacy=0) {
    const recent=records.slice(0,7),latest=recent[0];
    const avg=recent.length?round(recent.reduce((a,r)=>a+r.score.value,0)/recent.length):null;
    const best=records.reduce((best,r)=>Math.max(best,r.score.value),0);
    const prior=latest&&records.slice(1).find(r=>r.type===latest.type);
    const delta=prior?round(latest.score.value-prior.score.value):0;
    const change=prior?'<span class="fs-change">'+(delta===0?'Matched':(delta>0?'+':'')+delta+' pts vs')+' last '+esc(latest.type)+'</span>':'';
    return '<section id="forge-score-history" tabindex="-1" class="fs-history" aria-label="Workout scores"><header><h2>Workout scores</h2><details class="fs-help"><summary aria-label="How workout scores work">i</summary><p>Each planned set, timed activity or check gets an equal share of 100. Hit the minimum to earn its full share. Short sets earn partial points. Skipped and unlogged work earns zero. Extra reps in one set make up for a short set of the same exercise. They can’t replace a set you didn’t log.</p></details></header><div class="fs-hero"><div class="fs-medal">'+ring(latest?.score.value)+'<strong>'+(latest?.score.value??'–')+'</strong></div><div><small>Latest workout</small><h3>'+esc(latest?.label||'Your first ring')+'</h3><p>'+esc(latest?.date||'Finish a workout to start your score history.')+'</p>'+change+'</div></div>'+
      (latest?'<div class="fs-metrics"><div><strong>'+avg+'</strong><small>Last '+recent.length+' average</small></div><div><strong>'+best+'</strong><small>Personal best</small></div><div><strong>'+records.filter(r=>r.score.value===100).length+'</strong><small>Closed rings</small></div></div><div class="fs-trend" aria-label="Recent workout scores, oldest first">'+recent.slice().reverse().map(r=>'<div>'+ring(r.score.value)+'<b>'+r.score.value+'</b><small>'+esc(r.date.slice(5))+'</small></div>').join('')+'</div><details class="fs-list"><summary>Session history <b>'+records.length+'</b></summary>'+records.map(r=>'<article><strong>'+esc(r.label)+'</strong><small>'+esc(r.date)+'</small>'+(r.benchmark?ForgeBenchmark.markup(r.benchmark,true):'')+receipt(r.score)+'</article>').join('')+'</details>':'')+
      (legacy?'<p class="fs-legacy">'+legacy+' earlier session'+(legacy===1?'':'s')+' saved before scoring.</p>':'')+'</section>';
  }
  // Called only after a verified save. Editing or replaying a set pays only its net change.
  function collect(id,before,after) {
    for (const badge of document.querySelectorAll('.fs-exercise-worth')) {
      if (badge.dataset.scoreKey !== id) continue;
      const row = after.rows[badge.dataset.exerciseIndex];
      if (row && before.rows[badge.dataset.exerciseIndex]?.remaining !== row.remaining) badge.textContent = possibleLabel(row);
    }
    const delta = round(after.value - before.value);
    const lost = round((after.forfeited ?? 100-after.value) - (before.forfeited ?? 100-before.value));
    if (!delta&&!lost&&before.remaining===after.remaining)return;
    const nodes=[...document.querySelectorAll('.fs-meter')].filter(node=>node.dataset.scoreKey===id&&!node.closest('.fs-floating-pickup'));
    // The goal editor and manual log can sit far below their score ring.
    // Bring one pickup to the visible screen while keeping the actual meter in place.
    const visible=nodes.some(node=>{
      const b=node.getBoundingClientRect?.();
      return !b || (b.height>0 && b.top>=0 && b.bottom<=window.innerHeight);
    });
    if(nodes.length && !visible && (delta||lost)){
      document.getElementById('fs-floating-pickup')?.remove();
      const floating=document.createElement('div');
      floating.id='fs-floating-pickup';floating.className='fs-floating-pickup';
      floating.innerHTML=meter(before,id);document.body.append(floating);
      nodes.push(floating.firstElementChild);
      setTimeout(()=>floating.remove(),2350);
    }
    for(const old of nodes){
      const box=document.createElement('div');box.innerHTML=meter(after,old.closest('.fs-floating-pickup')?'pickup':id);const node=box.firstElementChild;old.replaceWith(node);
      if (!delta&&!lost) continue;
      const label=document.createElement('span');label.className='fs-award';label.setAttribute('role','status');
      label.textContent=[delta?(delta>0?'+':'')+delta+' pts':'',lost>0?'−'+lost+' available':''].filter(Boolean).join(' · ') || 'Points available again';
      if(after.value===100&&before.value<100){node.classList.add('fs-closed');label.textContent='Ring closed · 100/100';}
      node.querySelector('.fs-tally').append(label);
      if (node.animate && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        const arc=node.querySelector('.fs-arc');
        arc.animate([{strokeDashoffset:String(100-before.value)},{strokeDashoffset:String(100-after.value)}],{duration:550,easing:'ease-out'});
        if(delta>0)for(let k=0;k<5;k++){
          const dot=document.createElement('i');dot.className='fs-spark';dot.setAttribute('aria-hidden','true');node.append(dot);
          const anim=dot.animate([{transform:'translate('+ (52+k*8)+'px,'+(k-2)*9+'px) scale(1)',opacity:0},{opacity:1,offset:.18},{transform:'translate(0,0) scale(.35)',opacity:0}],{duration:520+k*45,delay:k*18,easing:'ease-in'});
          anim.onfinish=()=>dot.remove();
        }
      }
      setTimeout(()=>label.remove(),2300);
    }
  }
  window.ForgeScore=Object.freeze({evaluate,split,goal,valid,reps,body,exerciseWorth,meter,receipt,history,collect});
})();

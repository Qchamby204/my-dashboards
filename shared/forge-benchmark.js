/* Compare completed sets at one load, within a single exercise variation. */
(() => {
  'use strict';
  function tally(sets, count) {
    const logged = (sets || []).filter(s => s && Number(s.w) > 0 && Number.isInteger(Number(s.r)) && Number(s.r) > 0 && Number(s.r) <= 100);
    const load = Number(logged[0]?.w) || null;
    return {load, logged:logged.length, full:logged.length === count, mixed:logged.some(s => Number(s.w) !== load),
      reps:logged.reduce((sum,s) => sum + Number(s.r), 0)};
  }

  function evaluate({id,name,count,ceiling,entry={},sessions,date,preferredLoad,final=false}) {
    const current = tally(entry.sets,count);
    const history = sessions.filter(s => s.date <= date && s.items?.[id]).reverse()
      .sort((a,b) => b.date.localeCompare(a.date) || (b.finishedAt || b.startedAt || 0) - (a.finishedAt || a.startedAt || 0));
    const comparable = history.flatMap(s => {
      const item = s.items[id], result = tally(item.sets,count);
      return item.sets?.length === count && result.full && !result.mixed && !item.skipped && item.feedback !== 'pain' &&
        (!item.name || item.name === name) && (!item.prescription || item.prescription.sets === count) ? [result] : [];
    });
    const load = current.load || preferredLoad || comparable.find(row => ForgeProgression.onRack(row.load))?.load;
    const prior = comparable.filter(row => row.load === load);
    const last = prior[0]?.reps, best = prior.reduce((n,row) => Math.max(n,row.reps),0);
    const max = count * ceiling, goal = last >= max ? last : (last ?? 0) + 1;
    const result = (title,detail,extra={}) => ({id,name,title,detail,...extra});
    const weight = load ? ' at '+load+' lb' : '';
    const progress = current.reps+' reps'+weight;
    if (entry.skipped) return result('Benchmark skipped',current.logged ? progress+' logged.' : 'No sets logged.');
    if (entry.feedback === 'pain' || (!final && history[0]?.items[id].feedback === 'pain')) return result('Benchmark paused','Pain flagged for this lift.');
    if (current.mixed) return result('Mixed weights',current.logged+' of '+count+' sets logged. Compare reps at one weight.');
    if (final && !current.full) return result(current.logged ? 'Incomplete benchmark' : 'Benchmark unlogged',current.logged+' of '+count+' sets logged.');
    if (current.full) {
      const title = last == null ? 'Baseline' : current.reps > best ? 'New best' : current.reps > last ? 'Beat last time' : current.reps === last ? 'Matched last time' : 'Below last time';
      const comparison = last == null ? count+' sets at one weight.'
        : last === best ? 'Last time '+last+' reps at this weight.' : 'Last time '+last+' · Previous best '+best+' reps.';
      return result(title+' · '+progress,comparison);
    }
    if (last == null) return result('Set your baseline',current.logged ? progress+' · '+current.logged+'/'+count+' sets.' : 'Log '+count+' sets'+(weight || ' at one weight')+'.');
    const mastered = last >= max;
    const detail = 'Last time '+last+' reps'+weight+(current.logged ? ' · '+current.reps+' logged' : '');
    if (mastered && !current.logged) return result('Range complete · '+last+' reps',detail,{mastered:true,load});
    const needed = Math.max(0,goal-current.reps);
    const title = current.logged === count-1 && needed > 0 && needed <= ceiling
      ? needed+' '+(needed===1?'rep':'reps')+' to '+(mastered?'match':'beat')+' last time'
      : needed===0 ? 'Target reached · finish your sets' : 'Target · '+goal+' total reps';
    return result(title,detail,{goal,total:current.reps});
  }

  function markup(result, showName=false) {
    if (!result) return '';
    const meter = result.goal ? '<progress aria-label="Benchmark reps" value="'+result.total+'" max="'+result.goal+'"></progress>' : '';
    return '<div class="fb-target"><small>'+ (showName ? 'Benchmark · '+esc(result.name) : 'Workout benchmark') +'</small><strong>'+esc(result.title)+'</strong>'+meter+'<span>'+esc(result.detail)+'</span></div>';
  }
  window.ForgeBenchmark = {evaluate,markup};
})();

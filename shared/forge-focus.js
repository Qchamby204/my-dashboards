/* The Forge, focus mode: the live workout as one clean, guided screen.
   One exercise at a time, one set at a time. Weight and reps arrive pre-filled from
   your last session or the progression target; "Log set" saves the set and starts the
   rest ring in place; after the last set, one tap says how it felt and moves you on.
   Everything else (pause, hide, swap, cancel, finish) waits behind the options menu.

   Records: a set reaches the draft only when you log it, so a prefilled number is never
   saved as work you did. Drafts, finishing, cancelling, pausing and the rest timer all go
   through the session layer in forge-enhancements.js, unchanged. */
(() => {
  'use strict';
  if (window.ForgeFocus) return;
  const root = document.documentElement;
  const app = document.getElementById('app');
  const S = () => window.ForgeSession;
  if (!app || typeof liveView !== 'function') return;

  const ui = {menu: false, edit: {}, note: {}};   // per-render UI only; never stored
  const FEEL = [['smooth', 'Clean', '2+ reps left'], ['hard', 'Hard', '0–1 left'], ['missed', 'Missed', 'below the range'], ['pain', 'Pain', 'stop this lift']];
  const num = v => typeof v === 'number' ? v : (typeof v === 'string' && /^\d+(?:\.\d+)?$/.test(v.trim()) ? Number(v) : NaN);
  const fmt = n => Number.isFinite(n) ? String(Math.round(n * 100) / 100) : '';
  const logged = s => !!s && Number.isInteger(num(s.r)) && num(s.r) > 0 && (s.w === '' || s.w == null || Number.isFinite(num(s.w)));
  const isBody = it => /rollout|pull-up|pullup|push-up|dip|plank|hold|leg raise|crunch/i.test(effName(it));
  const range = it => (window.ForgeProgression?.range(it.reps)) || null;
  const stepFor = (it, eid) => window.ForgeProgression ? ForgeProgression.setting((state.progressionSettings || {})[eid], effName(it)) : 5;

  function session() {
    const live = state.live, d = live && dayBy(live.key);
    if (!d) return null;
    const items = orderedItems(d), i = Math.max(0, Math.min(items.length - 1, live.exIdx || 0));
    return {live, d, items, i, it: items[i]};
  }
  // Which set is next for this exercise, and what to show in the editor.
  function setState(it) {
    const eid = effId(it), dr = state.draft[eid] || {sets: []}, n = it.sets || 3;
    const sets = Array.from({length: n}, (_, k) => dr.sets?.[k] || {w: '', r: ''});
    const next = sets.findIndex(s => !logged(s));
    const edit = ui.edit[eid];
    const at = edit && edit.i < n ? edit.i : (next < 0 ? n : next);
    return {eid, dr, sets, n, next, at, all: next < 0};
  }
  function suggestion(it, eid, k, sets) {
    const prev = (typeof lastSets === 'function' && lastSets(eid)) || [];
    const mine = sets[k] && (logged(sets[k]) || String(sets[k].w ?? '') !== '' || String(sets[k].r ?? '') !== '') ? sets[k] : null;
    if (mine) return {w: String(mine.w ?? ''), r: String(mine.r ?? '')};
    const before = [...sets.slice(0, k)].reverse().find(logged);
    let w = '', r = '';
    let target = null;
    try { target = typeof progressionFor === 'function' ? progressionFor(it, eid) : null; } catch { target = null; }
    if (before) { w = before.w ?? ''; r = before.r; }
    else if (target && target.load != null && target.kind !== 'pause') { w = fmt(target.load); r = target.kind === 'increase' ? (target.reps || range(it)?.lo || prev[k]?.r || '') : (prev[k]?.r || range(it)?.lo || ''); }
    else if (prev[k]) { w = prev[k].w ?? ''; r = prev[k].r ?? ''; }
    else if (prev.length) { w = prev[prev.length - 1].w ?? ''; r = prev[prev.length - 1].r ?? ''; }
    else r = range(it)?.lo || '';
    if (!before && it.home && !it.recordId && !isBody(it) && !ForgeProgression.onRack(w, it.pair)) w = '';
    if (isBody(it) && !before && !prev.length) w = '';
    return {w: String(w ?? ''), r: String(r ?? '')};
  }
  const editorValues = (it, st) => {
    const cached = ui.edit[st.eid];
    if (cached && cached.i === st.at && cached.w != null) return cached;
    const v = suggestion(it, st.eid, st.at, st.sets);
    ui.edit[st.eid] = {i: st.at, w: v.w, r: v.r, chosen: !!cached?.chosen};
    return ui.edit[st.eid];
  };

  /* ── Markup ────────────────────────────────────────────────────────────────── */
  let shownIdx = null, shownSession = null;
  function view() {
    const s = session();
    if (!s) return '';
    // A new session starts clean; moving to another exercise closes the options.
    if (shownSession !== s.live.startedAt) { shownSession = s.live.startedAt; shownIdx = null; ui.menu = false; ui.edit = {}; ui.note = {}; }
    if (shownIdx !== null && shownIdx !== s.i) ui.menu = false;
    shownIdx = s.i;
    const {live, d, items, i, it} = s, eid = effId(it), n = items.length;
    const doneN = items.filter(x => state.draft[effId(x)]?.done).length;
    const paused = !!live.pausedAt, last = i === n - 1, dr = state.draft[eid] || {};
    const section = (d.sections[daySectionOf(d, it.id)] || {}).name || '';
    let h = '<div class="overlay forge-focus" role="dialog" aria-modal="true" aria-label="Current training session" style="--acc:' + d.accent + '">';
    h += '<div class="ff-shell' + (paused ? ' is-paused' : '') + '">';

    // Top bar: day, clock, progress through the session, options.
    h += '<header class="ff-top"><div class="ff-clockwrap"><span class="ff-tag">' + esc(d.tag) + (paused ? ' · paused' : '') + '</span><span class="ff-clock mono" id="liveClock">' + liveElapsed() + '</span></div>';
    h += '<span class="ff-count mono">' + doneN + '/' + n + '</span>';
    h += '<button type="button" class="ff-iconbtn" data-ff="menu" aria-expanded="' + ui.menu + '" aria-controls="ff-menu" aria-label="Workout options">⋯</button></header>';
    h += '<button type="button" class="forge-wake-status ff-wake-notice" data-ff="wake" aria-live="polite" hidden></button>';
    h += '<nav class="ff-track" aria-label="Exercises in this session">' + items.map((x, k) => {
      const ok = state.draft[effId(x)]?.done, skipped = state.draft[effId(x)]?.skipped;
      return '<button type="button" data-ff="go" data-i="' + k + '" class="' + (skipped ? 'is-skipped ' : ok ? 'is-done ' : '') + (k === i ? 'is-now' : '') + '" aria-label="' + (k + 1) + '. ' + esc(effName(x)) + (skipped ? ', skipped' : ok ? ', done' : '') + '"' + (k === i ? ' aria-current="step"' : '') + (paused ? ' disabled' : '') + '><i></i></button>';
    }).join('') + '</nav>';

    // Stage: the one exercise in front of you.
    h += '<main class="ff-stage forge-live-panel' + (it.track === 'load' && !paused ? ' ff-load' : '') + '">';
    h += '<p class="ff-eyebrow">' + esc(section) + ' · ' + (i + 1) + ' of ' + n + '</p>';
    h += '<h2 class="ff-name">' + esc(effName(it)) + '</h2>';
    const score = ForgeScore.split(d,state.draft);
    const rx = it.track === 'load' ? [it.sets + ' × ' + esc(it.reps), it.rest ? 'rest ' + esc(it.rest) : '', it.rpe ? esc(it.rpe) : ''] : [it.s ? esc(it.s) : (it.sets ? it.sets + ' × ' + esc(it.reps || '') : '')];
    h += '<p class="ff-rx mono">' + rx.filter(Boolean).join(' · ') + ' ' + ForgeScore.exerciseWorth(score, allItems(d).indexOf(it), d.key) + '</p>';
    h += supersetLine(s) + swapBlock(it, eid, paused);
    if (it.track === 'load' && window.ForgeHeat) h += window.ForgeHeat.focusMarkup(it.n);
    h += '<nav class="ff-exercise-nav" aria-label="Exercise navigation">';
    h += '<p class="ff-upnext">' + (last ? 'Last exercise' : 'Up next <b>' + esc(effName(items[i + 1])) + '</b>') + '</p>';
    h += '<button type="button" class="ff-iconbtn" data-ff="prev" aria-label="Previous exercise"' + (i === 0 || paused ? ' disabled' : '') + '>‹</button>';
    h += '<button type="button" class="ff-iconbtn" data-ff="skip" aria-label="Skip for now" title="Move ahead and return later"' + (last || paused ? ' disabled' : '') + '>›</button></nav>';

    h += ForgeScore.meter(score,d.key);
    if (paused) {
      h += '<div class="ff-paused"><p>Session paused. The clock is stopped.</p><button type="button" class="ff-primary" data-ff="pause">Resume session</button></div>';
    } else if (dr.skipped) {
      h += '<p class="ff-rx">Skipped · logged sets keep their points.</p><button type="button" class="ff-primary" data-ff="omit">Resume exercise</button>';
      if(last)h+=nextButton(s,true);
    } else if (it.track === 'load') {
      h += loadStage(it, d);
    } else if (it.track === 'cardio') {
      h += '<div class="ff-cardio">' + cardioRows(it, d.accent) + '</div>';
      h += noteBox(it, eid, dr);
      h += nextButton(s, dr.done);
    } else {
      h += holdBlock(it, eid, dr);
      h += noteBox(it, eid, dr);
      h += nextButton(s, dr.done);
    }
    if (!paused) {
      if(!dr.skipped && !dr.done)h+='<button type="button" class="ff-link fs-skip" data-ff="omit">'+(dr.sets?.some(logged)?'Skip remaining sets':'Skip exercise')+'</button>';
      if (it.track === 'load' || dr.skipped) h += noteBox(it, eid, dr);
    }
    h += '</main>';

    // Options.
    h += '<div class="ff-menu" id="ff-menu"' + (ui.menu ? '' : ' hidden') + '><div class="ff-menu-card" role="group" aria-label="Workout options">';
    h += '<button type="button" data-ff="pause">' + (paused ? 'Resume session' : 'Pause session') + '</button>';
    h += '<button type="button" class="forge-wake-status" data-ff="wake" aria-live="polite"></button>';
    h += '<button type="button" data-ff="hide">Hide · keep the clock running</button>';
    const sameSection = !last && daySectionOf(d, it.id) === daySectionOf(d, items[i + 1].id);
    if (sameSection && !paused) h += '<button type="button" data-ff="later">Can’t do this now · swap with next</button>';
    if (SUPERSETS.some(p => p[0].startsWith(d.key + '-'))) h += '<button type="button" data-ff="ss-toggle" aria-pressed="' + supersetsOn() + '">' + (supersetsOn() ? 'Supersets on · turn off' : 'Supersets off · turn on') + '</button>';
    h += '<button type="button" data-act="livefinish">Finish workout</button>';
    h += '<button type="button" class="ff-danger" data-ff="cancel">Cancel workout</button>';
    h += '<p class="forge-draft-status" role="status"></p><button type="button" class="ff-menu-close" data-ff="menu">Close</button></div></div>';
    h += '</div></div>';
    return h;
  }

  // A superset moves you straight to the partner move, then rests and comes back.
  const needsSet = it => { const dr = state.draft[effId(it)]; return !dr || (!dr.done && !dr.skipped); };
  function supersetLine(s) {
    const ss = window.supersetOf && supersetOf(s.d, s.it);
    if (!ss || !needsSet(ss.partner) || !needsSet(s.it)) return '';
    const other = '<b>' + esc(effName(ss.partner)) + '</b>';
    return '<p class="ff-ss"><span class="mono">Superset ' + ss.tag + '</span>' + (ss.first ? 'After each set, go straight to ' + other + '. No rest between.' : 'After each set, rest, then go back to ' + other + '.') + '</p>';
  }
  // Swap: choose a similar move before you log a set of this one.
  function swapBlock(it, eid, paused) {
    if (paused || it.recordId || it.track !== 'load') return '';
    const names = homeNames(it), dr = state.draft[eid] || {};
    if (names.length < 2 || dr.done || dr.skipped || (dr.sets || []).some(logged)) return '';
    if (ui.swap !== it.id) return '<button type="button" class="ff-link ff-swap-open" data-ff="swap-open" aria-expanded="false">Swap for a similar move</button>';
    const cur = effIdx(it);
    return '<div class="ff-swap" role="group" aria-label="Choose a similar move"><p>Choose a move for today. It keeps its own history.</p>' +
      names.map((nm, k) => '<button type="button" data-ff="swap-pick" data-idx="' + k + '" aria-pressed="' + (k === cur) + '">' + esc(nm) + (k === 0 ? ' <small>plan</small>' : '') + '</button>').join('') +
      '<button type="button" class="ff-link" data-ff="swap-open" aria-expanded="true">Keep ' + esc(names[cur]) + '</button></div>';
  }
  function swapTo(it, idx) {
    const names = homeNames(it);
    if (!names[idx]) return;
    state.swaps[it.id + '~home'] = idx;
    store.set(SWAPKEY, JSON.stringify(state.swaps));
    ui.swap = null; buzz(); render();
    toast('Swapped to ' + names[idx] + '.');
  }
  function loadStage(it, d) {
    const st = setState(it), v = editorValues(it, st), prev = (typeof lastSets === 'function' && lastSets(st.eid)) || [];
    let target = null;
    try { target = progressionFor(it, st.eid); } catch { target = null; }
    let h = restBlock();
    if (it.benchmark) h += '<div class="ff-context fb-live">'+ForgeBenchmark.markup(dayBenchmark(d))+'</div>';
    else if (target && target.load != null) h += '<div class="ff-context' + (target.kind === 'increase' ? ' is-up' : '') + '"><span><small>' + (target.kind === 'increase' ? 'Go heavier today' : target.kind === 'reduce' ? 'Target · lighter' : 'Target') + '</small><b class="mono">' + fmt(target.load) + ' lb' + (target.reps ? ' × ' + target.reps : '') + '</b></span>' + (target.kind === 'increase' ? '<p>' + esc(target.reason) + '</p>' : '') + '</div>';
    else if (target && target.kind === 'pause') h += '<div class="ff-context"><span class="is-warn"><small>Pain flagged</small><b>Review before loading</b></span></div>';

    // Set chips: logged sets (tap to edit), the current one, and the rest.
    h += '<ol class="ff-sets" aria-label="Sets">' + st.sets.map((s, k) => {
      const ok = logged(s), now = k === st.at;
      const label = ok ? ((s.w !== '' && s.w != null ? esc(s.w) + '×' : '') + esc(s.r)) : 'Set ' + (k + 1);
      return '<li><button type="button" data-ff="set" data-k="' + k + '" class="' + (ok ? 'is-logged ' : '') + (now ? 'is-now' : '') + '" aria-label="Set ' + (k + 1) + (ok ? ', ' + label + ', edit' : '') + '"' + (ok || now ? '' : ' disabled') + '>' + label + '</button></li>';
    }).join('') + '</ol>';

    if (!st.all || ui.edit[st.eid]?.chosen) {
      const editing = logged(st.sets[st.at]);
      const step = stepFor(it, st.eid);
      h += '<div class="ff-editor" data-eid="' + esc(st.eid) + '" data-k="' + st.at + '">';
      h += stepper('w', 'Weight', v.w, isBody(it) && v.w === '' ? 'Body' : 'lb', step, st.eid, it.home && !it.recordId ? (it.pair ? 'both dumbbells' : 'per dumbbell') : '', it.home && !it.recordId && !isBody(it));
      h += stepper('r', 'Reps', v.r, 'reps', 1, st.eid, it.reps ? 'aim ' + esc(it.reps) : '');
      h += '</div>';
      h += '<button type="button" class="ff-primary" data-ff="log">' + (editing ? 'Update set ' + (st.at + 1) : 'Log set ' + (st.at + 1) + ' of ' + st.n) + '</button>';
      if (editing) h += '<button type="button" class="ff-link" data-ff="cancel-edit">Keep set ' + (st.at + 1) + ' as it was</button>';
    } else {
      const dr = state.draft[st.eid] || {};
      h += '<div class="ff-feel" role="group" aria-label="How did ' + esc(effName(it)) + ' feel?"><p>How did that feel?</p><div>' + FEEL.map(([k, a, b]) => '<button type="button" data-ff="feel" data-v="' + k + '" aria-pressed="' + (dr.feedback === k) + '"><b>' + a + '</b><small>' + b + '</small></button>').join('') + '</div></div>';
    }
    if (st.all && !ui.edit[st.eid]?.chosen) h += nextButton(session(), true);

    // Previous sessions are reference material once the current set is logged.
    const same = prev.length > 1 && prev.every(x => String(x.w) === String(prev[0].w) && String(x.r) === String(prev[0].r));
    const lastText = same ? (prev[0].w ? esc(prev[0].w) + ' lb × ' : '') + esc(prev[0].r) + ' · ' + prev.length + ' sets' : prev.map(x => (x.w ? esc(x.w) + '×' : '') + esc(x.r)).join(' · ');
    h += '<div class="ff-reference"><p class="ff-history">' + (prev.length ? 'Last session <b class="mono">' + lastText + '</b>' : 'First time logging this exercise') + '</p>';
    if (target && target.reason) h += '<details class="ff-why"><summary>Why this target?</summary><p>' + esc(target.reason) + '</p></details>';
    h += '</div>';
    return h;
  }
  function stepper(field, label, value, unit, step, eid, hint, rack=false) {
    return '<div class="ff-stepper"><span class="ff-step-label">' + label + (hint ? ' <small>' + hint + '</small>' : '') + '</span><div class="ff-step-row">' +
      '<button type="button" data-ff="step" data-f="' + field + '" data-d="-' + step + '" aria-label="' + (rack ? 'Previous dumbbell' : label + ' down ' + step) + '">−</button>' +
      '<label class="ff-step-value"><input class="mono" data-ff-field="' + field + '" inputmode="' + (field === 'w' ? 'decimal' : 'numeric') + '" value="' + esc(value) + '" placeholder="' + (field === 'w' ? '—' : '0') + '" aria-label="' + label + '" autocomplete="off"/><span>' + unit + '</span></label>' +
      '<button type="button" data-ff="step" data-f="' + field + '" data-d="' + step + '" aria-label="' + (rack ? 'Next dumbbell' : label + ' up ' + step) + '">+</button></div></div>';
  }
  function restBlock() {
    return '<section class="ff-rest" id="ff-rest" hidden aria-label="Rest timer">' +
      '<div class="ff-countdown"><svg class="ff-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="ff-ring-bg"/><circle cx="60" cy="60" r="52" class="ff-ring-fg" id="ff-ring-fg"/></svg>' +
      '<div class="ff-ring-text"><small id="ff-rest-label">Rest</small><b class="mono" id="ff-rest-time" role="timer">0:00</b></div></div>' +
      '<div class="ff-rest-actions"><button type="button" data-ff="rest" data-d="-30" aria-label="Subtract 30 seconds">−30</button><button type="button" data-ff="rest" data-d="30" aria-label="Add 30 seconds">+30</button><button type="button" data-ff="rest-skip">Skip rest</button></div></section>';
  }
  // Notes: always open, with the last saved note for this exercise above the box, so a
  // note written today is there to read next time. Saved in the draft's note field as before.
  function noteBox(it, eid, dr) {
    const prev = typeof lastNote === 'function' ? lastNote(eid) : null;
    let h = '<section class="ff-note" data-ff-note="' + esc(eid) + '">';
    h += '<label class="ff-note-label" for="ff-note-' + esc(eid) + '">Notes</label>';
    if (prev) h += '<p class="ff-note-last"><b>Last time' + (typeof daysAgo === 'function' ? ' · ' + esc(daysAgo(prev.date)) : '') + '</b>' + esc(prev.note) + '</p>';
    h += '<textarea id="ff-note-' + esc(eid) + '" data-act="note" data-id="' + esc(eid) + '" rows="2" placeholder="How did it go? You will see this next time." aria-label="Notes for ' + esc(effName(it)) + '">' + esc(dr.note || '') + '</textarea></section>';
    return h;
  }

  function nextButton(s, done) {
    if (!s) return '';
    const last = s.i === s.items.length - 1;
    if (last && done) return '<button type="button" class="ff-primary ff-finish" data-act="livefinish">Finish workout</button>';
    return '<button type="button" class="ff-primary' + (done ? '' : ' ff-ghost') + '" data-ff="next">' + (last ? 'Mark done' : done ? 'Next exercise' : 'Done · next exercise') + '</button>';
  }

  /* ── Actions ───────────────────────────────────────────────────────────────── */
  const blocked = () => { const s = S(); return !s || s.blocked || s.busy || s.pendingLog; };
  const buzz = () => { try { navigator.vibrate?.(10); } catch {} };
  function readEditor() {
    const box = app.querySelector('.ff-editor');
    if (!box) return null;
    const eid = box.dataset.eid, k = Number(box.dataset.k), w = box.querySelector('[data-ff-field="w"]').value.trim(), r = box.querySelector('[data-ff-field="r"]').value.trim();
    return {eid, k, w, r, box};
  }
  function complain(box, field, text) {
    const input = box.querySelector('[data-ff-field="' + field + '"]');
    document.getElementById('ff-error')?.remove();
    const p = document.createElement('p'); p.id = 'ff-error'; p.className = 'ff-error'; p.setAttribute('role', 'alert'); p.textContent = text;
    box.after(p); input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', 'ff-error'); input.focus();
  }
  function logSet() {
    const s = session(), e = readEditor();
    if (!s || !e || blocked() || s.live.pausedAt) return;
    if (!/^\d+$/.test(e.r) || Number(e.r) < 1 || Number(e.r) > 100) return complain(e.box, 'r', 'Enter the reps you completed.');
    if (e.w !== '' && !/^\d+(?:\.\d+)?$/.test(e.w)) return complain(e.box, 'w', 'Enter the weight as a number, or leave it blank for bodyweight.');
    if (!ForgeScore.body(effName(s.it)) && !(Number(e.w)>0)) return complain(e.box,'w','Enter the dumbbell weight or tap Skip exercise.');
    const it = s.it, dr = state.draft[e.eid] || {done: false, sets: []};
    dr.sets = Array.isArray(dr.sets) ? dr.sets : [];
    while (dr.sets.length <= e.k) dr.sets.push({w: '', r: ''});
    const editing = logged(dr.sets[e.k]);
    dr.sets[e.k] = {w: e.w, r: e.r};
    const n = it.sets || 3, all = Array.from({length: n}, (_, k) => dr.sets[k]).every(logged);
    if (all) dr.done = true;
    state.draft[e.eid] = dr;
    delete ui.edit[e.eid];
    saveDraft(); buzz();
    const lastOfAll = s.i === s.items.length - 1 && all;
    const ss = !editing && window.supersetOf ? supersetOf(s.d, it) : null;
    if (ss && needsSet(ss.partner)) {
      if (ss.first) { if (S().rest) stopTimer(); }
      else startTimer(Math.max(parseRest(it.rest), parseRest(ss.partner.rest)));
      window.ForgeHeat?.pulse(it.n);
      S().goExercise(ss.index);
      return;
    }
    if (!editing && !lastOfAll) startTimer(parseRest(it.rest));
    if (!editing) window.ForgeHeat?.pulse(it.n);
    render();
  }
  function goNext() {
    const s = session();
    if (!s || blocked() || s.live.pausedAt) return;
    const eid = effId(s.it), dr = state.draft[eid] || {sets: []};
    if (!dr.done) { dr.done = true; state.draft[eid] = dr; saveDraft(); buzz(); }
    delete ui.edit[eid];
    if (s.i < s.items.length - 1) S().goExercise(s.i + 1); else render();
  }
  function step(field, delta) {
    const e = readEditor();
    if (!e) return;
    const input = e.box.querySelector('[data-ff-field="' + field + '"]');
    const cur = num(input.value) || 0, it=session().it;
    const next = field==='w' && it.home && !it.recordId && !isBody(it)
      ? ForgeProgression.nextDumbbell(cur,delta,it.pair) : Math.max(0, Math.round((cur + delta) * 100) / 100);
    input.value = field === 'r' ? String(Math.round(next)) : fmt(next);
    const c = ui.edit[e.eid] || (ui.edit[e.eid] = {i: e.k});
    c[field] = input.value;
    input.removeAttribute('aria-invalid'); document.getElementById('ff-error')?.remove();
  }

  app.addEventListener('click', ev => {
    const el = ev.target.closest('[data-ff]');
    if (!el || !el.closest('.forge-focus')) return;
    const a = el.dataset.ff, s = session();
    if (!s) return;
    if (a === 'menu') { ui.menu = !ui.menu; render(); if (ui.menu) app.querySelector('.ff-menu button')?.focus(); else app.querySelector('[data-ff="menu"]')?.focus(); return; }
    if (a === 'wake') { S().retryWake(); return; }
    if (blocked() && !['menu'].includes(a)) return;
    if (a !== 'menu' && a !== 'cancel') ui.menu = false;
    switch (a) {
      case 'go': S().goExercise(Number(el.dataset.i)); break;
      case 'prev': S().goExercise(s.i - 1); break;
      case 'skip': S().goExercise(s.i + 1); break;
      case 'omit': {
        const eid=effId(s.it), resume=state.draft[eid]?.skipped;
        delete ui.edit[eid];
        if(S().toggleSkip(eid) && !resume){if(S().rest)stopTimer();if(s.i<s.items.length-1)S().goExercise(s.i+1);}
        break;
      }
      case 'log': logSet(); break;
      case 'next': goNext(); break;
      case 'step': step(el.dataset.f, Number(el.dataset.d)); break;
      case 'set': {
        const eid = effId(s.it), k = Number(el.dataset.k), st = setState(s.it);
        if (!logged(st.sets[k]) && k !== st.next) break;
        ui.edit[eid] = {i: k, chosen: logged(st.sets[k])};
        render(); app.querySelector('.ff-editor [data-ff-field="r"]')?.focus({preventScroll: true});
        break;
      }
      case 'cancel-edit': delete ui.edit[effId(s.it)]; render(); break;
      case 'feel': {
        const eid = effId(s.it), dr = state.draft[eid] || {sets: []};
        if (dr.feedback === el.dataset.v) delete dr.feedback; else dr.feedback = el.dataset.v;
        state.draft[eid] = dr; saveDraft(); render(); break;
      }
      case 'rest': S().adjustRest(Number(el.dataset.d)); paintRest(); break;
      case 'rest-skip': stopTimer(); paintRest(); break;
      case 'hold-go': case 'hold-next': case 'hold-quick': case 'hold-reset': case 'hold-undo': holdAction(a, effId(s.it)); break;
      case 'pause': S().pauseLive(); break;
      case 'hide': state.live.hidden = true; saveLive(); render(); break;
      case 'swap-open': ui.swap = ui.swap === s.it.id ? null : s.it.id; render(); break;
      case 'swap-pick': swapTo(s.it, Number(el.dataset.idx)); break;
      case 'ss-toggle': setSupersets(!supersetsOn()); toast(supersetsOn() ? 'Supersets are on.' : 'Supersets are off. Each move rests on its own.'); render(); break;
      case 'later': {
        const it = s.it;
        if (moveItem(state.live.key, it.id, 1)) toast('Moved down. Do it after the next one.');
        render(); break;
      }
      case 'cancel': S().cancelLive(); break;
    }
  });
  app.addEventListener('input', ev => {
    const input = ev.target.closest?.('.forge-focus [data-ff-field]');
    if (!input) return;
    const e = readEditor(); if (!e) return;
    const c = ui.edit[e.eid] || (ui.edit[e.eid] = {i: e.k});
    c[input.dataset.ffField] = input.value;
    input.removeAttribute('aria-invalid'); document.getElementById('ff-error')?.remove();
  });
  app.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && ev.target.closest?.('.forge-focus [data-ff-field]')) { ev.preventDefault(); logSet(); }
    if (ev.key === 'Escape' && ui.menu && ev.target.closest?.('.forge-focus')) { ev.preventDefault(); ui.menu = false; render(); app.querySelector('[data-ff="menu"]')?.focus(); }
  });
  app.addEventListener('toggle', ev => {
    const d = ev.target.closest?.('.forge-focus [data-ff-note]');
    if (d) ui.note[d.dataset.ffNote] = d.open;
  }, true);

  /* ── Hold timer for timed checks (side plank, forearm plank, high knees) ─────
     Counts up through each hold, chimes at the low end of the target and again at
     the top, and moves to the next hold or side. Each finished hold is logged to the
     draft as seconds (draft.holds), the same way a logged set is; the running clock
     itself lives in memory only. Finishing the last hold marks the exercise done. */
  const holds = {};   // eid -> {k, startedAt, banked, lo, hi, total, side, chimed}
  function holdPlan(it) {
    const m = String(it.s || '').match(/^(\d+)\u00d7(\d+)(?:\u2013(\d+))?s(\/side)?$/);
    if (!m) return null;
    const sets = +m[1], lo = +m[2], hi = +(m[3] || m[2]), side = !!m[4];
    return {sets, lo, hi, side, total: sets * (side ? 2 : 1)};
  }
  const loggedHolds = eid => (state.draft[eid]?.holds || []).filter(v => Number.isFinite(v) && v > 0);
  function holdState(eid, p) {
    const h = holds[eid] || (holds[eid] = {k: 0, startedAt: null, banked: 0, chimed: 0, ...p});
    // The next hold is the first one not in the draft, so a reload picks up where you were.
    const n = Math.min(p.total, loggedHolds(eid).length);
    if (h.k !== n && !h.startedAt) { h.k = n; h.banked = 0; h.chimed = 0; }
    return h;
  }
  function logHold(eid, p, secs) {
    const dr = state.draft[eid] || (state.draft[eid] = {sets: []});
    dr.holds = loggedHolds(eid).concat(Math.max(1, Math.round(secs))).slice(0, p.total);
    if (dr.holds.length >= p.total) dr.done = true;
    saveDraft();
  }
  const holdSecs = h => (h.banked + (h.startedAt ? Date.now() - h.startedAt : 0)) / 1000;
  function holdLabel(h) {
    if (h.k >= h.total) return 'All holds logged';
    const set = h.side ? Math.floor(h.k / 2) + 1 : h.k + 1, of = h.sets;
    return 'Hold ' + set + ' of ' + of + (h.side ? (h.k % 2 ? ' · right side' : ' · left side') : '');
  }
  function holdBlock(it, eid, dr) {
    const p = holdPlan(it);
    if (!p) return '';
    const h = holdState(eid, p), secs = holdSecs(h), over = h.k >= h.total;
    const frac = Math.min(1, secs / h.hi), goal = h.lo === h.hi ? h.hi + ' s' : h.lo + '–' + h.hi + ' s';
    let x = '<section class="ff-hold' + (h.startedAt ? ' is-running' : '') + (secs >= h.lo ? ' is-met' : '') + '" data-hold="' + esc(eid) + '" aria-label="Hold timer">';
    x += '<div class="ff-countdown"><svg class="ff-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="ff-ring-bg"/><circle cx="60" cy="60" r="52" class="ff-ring-fg" data-hold-ring style="stroke-dashoffset:' + (326.73 * (1 - frac)).toFixed(2) + '"/></svg>';
    x += '<div class="ff-ring-text"><small data-hold-label>' + esc(holdLabel(h)) + '</small><b class="mono" data-hold-time role="timer">' + clk(Math.floor(secs)) + '</b><small>Goal ' + goal + '</small></div></div>';
    const done = loggedHolds(eid);
    if (done.length) x += '<ol class="ff-sets ff-hold-log" aria-label="Logged holds">' + done.map((v, k) => '<li><span class="is-logged">' + (h.side ? (k % 2 ? 'R ' : 'L ') : '') + v + ' s</span></li>').join('') + '</ol>';
    x += '<div class="ff-hold-actions">';
    if (!over) {
      x += '<button type="button" class="ff-primary" data-ff="hold-go">' + (h.startedAt ? 'Pause' : secs > 0 ? 'Resume' : 'Start hold') + '</button>';
      const verb = h.k === h.total - 1 ? 'Log last hold' : h.side && h.k % 2 === 0 ? 'Log · switch sides' : 'Log · next hold';
      if (secs > 0) x += '<button type="button" data-ff="hold-next">' + verb + '</button>';
      else x += '<button type="button" data-ff="hold-quick">Log ' + h.lo + ' s without the timer</button>';
    }
    if (secs > 0 && !over) x += '<button type="button" data-ff="hold-reset">Reset timer</button>';
    if (done.length) x += '<button type="button" data-ff="hold-undo">Remove last hold</button>';
    x += '</div></section>';
    return x;
  }
  let holdAudio = null;
  function holdChime(notes) {
    try { navigator.vibrate?.(notes.length > 1 ? [160, 80, 160] : 90); } catch {}
    const ctx = holdAudio;
    if (!ctx || document.hidden) return;
    Promise.resolve(ctx.resume()).then(() => {
      const t = ctx.currentTime;
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, t + i * 0.2); g.gain.exponentialRampToValueAtTime(0.3, t + i * 0.2 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.2 + 0.16);
        o.start(t + i * 0.2); o.stop(t + i * 0.2 + 0.17);
      });
    }).catch(() => {});
  }
  // Sound mixes with music where the browser allows it; otherwise only vibration and the ring.
  function holdAudioReady() {
    if (holdAudio) return;
    try {
      if (navigator.audioSession) { navigator.audioSession.type = 'ambient'; if (navigator.audioSession.type !== 'ambient') return; }
      else if (/iPhone|iPad|iPod/.test(navigator.userAgent || '') || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return;
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) holdAudio = new C();
    } catch { holdAudio = null; }
  }
  function holdAction(a, eid) {
    const it = session()?.it, p = it && holdPlan(it);
    if (!p) return;
    const h = holdState(eid, p);
    if (a === 'hold-go') {
      if (h.startedAt) { h.banked += Date.now() - h.startedAt; h.startedAt = null; }
      else { holdAudioReady(); h.startedAt = Date.now(); }
    } else if (a === 'hold-next' || a === 'hold-quick') {
      logHold(eid, p, a === 'hold-quick' ? h.lo : holdSecs(h));
      h.k = Math.min(h.total, h.k + 1); h.startedAt = null; h.banked = 0; h.chimed = 0;
      if (a === 'hold-next' && h.k < h.total) { holdAudioReady(); h.startedAt = Date.now(); }   // the next hold starts right away
    } else if (a === 'hold-reset') {
      h.startedAt = null; h.banked = 0; h.chimed = 0;
    } else if (a === 'hold-undo') {
      const dr = state.draft[eid];
      if (dr?.holds?.length) { dr.holds = loggedHolds(eid).slice(0, -1); dr.done = false; saveDraft(); }
      h.startedAt = null; h.banked = 0; h.chimed = 0; h.k = loggedHolds(eid).length;
    }
    render();
  }
  function paintHold() {
    const box = app.querySelector('.forge-focus [data-hold]');
    if (!box) return;
    const h = holds[box.dataset.hold];
    if (!h || !h.startedAt) return;
    const secs = holdSecs(h);
    const t = box.querySelector('[data-hold-time]'), ring = box.querySelector('[data-hold-ring]'), txt = clk(Math.floor(secs));
    if (t && t.textContent !== txt) t.textContent = txt;
    if (ring) ring.style.strokeDashoffset = (326.73 * (1 - Math.min(1, secs / h.hi))).toFixed(2);
    box.classList.toggle('is-met', secs >= h.lo);
    if (h.chimed < 1 && secs >= h.lo && h.lo < h.hi) { h.chimed = 1; holdChime([784]); }
    if (h.chimed < 2 && secs >= h.hi) { h.chimed = 2; holdChime([784, 1047, 1319]); }
  }
  setInterval(paintHold, 200);

  /* ── Rest ring: driven by the session layer's timer, repainted in place ─────── */
  let lastRest = null;
  function paintRest() {
    const box = document.getElementById('ff-rest');
    if (!box) return;
    const r = S()?.rest, show = !!r && (r.left > 0 || r.paused);
    if (box.hidden !== !show) box.hidden = !show;
    app.querySelector('.forge-focus')?.classList.toggle('is-resting', show);
    if (!show) { lastRest = null; return; }
    const secs = Math.ceil(r.left / 1000), frac = r.total ? Math.max(0, Math.min(1, r.left / (r.total * 1000))) : 0;
    const t = document.getElementById('ff-rest-time'), fg = document.getElementById('ff-ring-fg'), label = document.getElementById('ff-rest-label');
    const text = clk(secs);
    const put = (el, v) => { if (!el) return; const n = el.firstChild; if (n && n.nodeType === 3 && !n.nextSibling) { if (n.data !== v) n.data = v; } else if (el.textContent !== v) el.textContent = v; };
    put(t, text);
    if (fg) { const off = String(326.73 * (1 - frac)); if (fg.style.strokeDashoffset !== off) fg.style.strokeDashoffset = off; }
    put(label, r.paused ? 'Rest paused' : secs <= 5 ? 'Get ready' : 'Rest');
    lastRest = secs;
  }
  setInterval(() => { if (app.querySelector('.forge-focus')) paintRest(); }, 250);

  /* ── Keyboard (iOS): keep the screen still while typing ──────────────────────
     Focusing a field in the fixed overlay let iOS scroll the page underneath, which
     slid the overlay away and showed the workout list behind it. While focus mode is
     on, the page behind is pinned in place, and the overlay is sized to the part of
     the screen the keyboard leaves visible. Nothing here reads or writes records. */
  const vv = window.visualViewport;
  let pinnedAt = null;
  function fitScreen() {
    if (pinnedAt === null) return;
    const top = vv ? vv.offsetTop : 0, h = vv ? vv.height : window.innerHeight;
    root.style.setProperty('--ff-vv-top', Math.round(top) + 'px');
    root.style.setProperty('--ff-vv-h', Math.round(h) + 'px');
    root.style.setProperty('--ff-full-h', Math.round(Math.max(window.innerHeight || 0, h)) + 'px');
  }
  function pinPage(on) {
    const b = document.body.style;
    if (on && pinnedAt === null) {
      pinnedAt = window.scrollY || 0;
      b.position = 'fixed'; b.top = -pinnedAt + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
      fitScreen();
    } else if (!on && pinnedAt !== null) {
      const y = pinnedAt; pinnedAt = null;
      b.position = b.top = b.left = b.right = b.width = '';
      root.style.removeProperty?.('--ff-vv-top'); root.style.removeProperty?.('--ff-vv-h'); root.style.removeProperty?.('--ff-full-h');
      window.scrollTo(0, y);
    }
  }
  if (vv) { vv.addEventListener('resize', fitScreen); vv.addEventListener('scroll', fitScreen); }
  window.addEventListener('scroll', fitScreen, {passive: true});
  app.addEventListener('focusin', ev => {
    const field = ev.target.closest?.('.forge-focus :is(input,textarea)');
    if (!field) return;
    setTimeout(() => { fitScreen(); if (document.activeElement === field) field.scrollIntoView({block: 'nearest'}); }, 350);
  });

  /* ── Install ───────────────────────────────────────────────────────────────── */
  const before = liveView;
  liveView = function () {
    if (!state.live || state.live.hidden) return before();
    return view();
  };
  const priorRender = render;
  render = function () {
    priorRender.apply(this, arguments);
    const on = !!app.querySelector('.forge-focus');
    if (!state.live) ui.menu = false;
    root.classList.toggle('forge-focus-on', on);
    pinPage(on);
    if (on) paintRest();
  };
  window.ForgeFocus = Object.freeze({version: 1});
  render();
})();

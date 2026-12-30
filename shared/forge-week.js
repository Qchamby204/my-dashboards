/* The Forge: the Sunday recap on Home and the year calendar under the training season.
   Both read saved workouts (state.sessions) and the muscle heat (shared/forge-heat.js)
   and write nothing. forgeOverview() in workout-forge.html asks for their markup.
   ?recap=1 shows the recap on any day, for checking it. */
(() => {
  'use strict';
  if (window.ForgeWeek) return;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const forceRecap = new URLSearchParams(location.search).get('recap') === '1';
  const sessions = () => (typeof state !== 'undefined' && Array.isArray(state.sessions) ? state.sessions : []);
  const program = () => (typeof PROGRAM !== 'undefined' ? PROGRAM : []);

  /* ── Sunday recap ──────────────────────────────────────────────────────────── */
  function recap() {
    const now = new Date();
    if (now.getDay() !== 0 && !forceRecap) return '';
    const monday = new Date(now); monday.setHours(12, 0, 0, 0); monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7));
    const start = iso(monday), today = iso(now);
    const week = sessions().filter(s => s.date >= start && s.date <= today);
    const types = new Set(week.map(s => s.type)), split = program();
    const done = split.filter(d => types.has(d.key)).length;
    const scores = week.map(s => Number(s.score?.value)).filter(Number.isFinite);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    let hot = null, cold = null, sets = 0;
    const H = window.ForgeHeat;
    if (H?.compute) {
      const c = H.compute();
      sets = Math.round(c.weekSets || 0);
      const keys = H.plan ? H.plan() : H.MUSCLES;
      const byWeek = keys.map(k => ({k, v: c.week[k] || 0, lo: H.range?.(k)?.[0] || 0}));
      const top = byWeek.filter(r => r.v > 0).sort((a, b) => b.v - a.v)[0];
      if (top) hot = H.label(top.k);
      const low = byWeek.filter(r => r.lo > 0).sort((a, b) => a.v / a.lo - b.v / b.lo)[0];
      if (low && sets) cold = {name: H.label(low.k), short: Math.max(0, Math.ceil(low.lo - low.v))};
    }
    const first = split[0];
    const title = week.length ? done + ' of ' + split.length + ' workouts this week' : 'No workouts this week';
    const facts = [['Workouts', String(week.length)], ['Average score', avg == null ? '–' : String(avg)], ['Sets', String(sets)], ['Hottest', hot || '–']];
    let next = first ? 'Next week starts with ' + esc(first.tag) + ' on Monday.' : '';
    if (cold && cold.short > 0) next += ' ' + esc(cold.name) + ' got the fewest sets, so ' + cold.short + ' more would bring ' + (/s$/.test(cold.name) ? 'them' : 'it') + ' into range.';
    else if (week.length && done === split.length) next += ' Every workout is done. Rest well.';
    return '<section class="panel forge-recap" aria-label="Sunday recap"><span class="eyebrow">Sunday recap</span><h2>' + esc(title) + '</h2>'
      + '<dl class="forge-recap-facts">' + facts.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>'
      + (next ? '<p class="forge-recap-next">' + next + '</p>' : '') + '</section>';
  }

  /* ── Year calendar: twelve small months, each day you trained in its workout's colour ── */
  let shown = null;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function year() {
    const now = new Date(), y = shown ?? now.getFullYear(), today = iso(now);
    const byDay = new Map();
    for (const s of sessions()) if (typeof s.date === 'string' && s.date.startsWith(y + '-')) { if (!byDay.has(s.date)) byDay.set(s.date, []); byDay.get(s.date).push(s.type); }
    const color = Object.fromEntries(program().map(d => [d.key, d.accent]));
    const tag = Object.fromEntries(program().map(d => [d.key, d.tag]));
    const total = [...byDay.values()].reduce((a, v) => a + v.length, 0);
    const years = sessions().map(s => Number(String(s.date).slice(0, 4))).filter(Number.isFinite);
    const earliest = Math.min(now.getFullYear(), ...years);
    let months = '';
    for (let m = 0; m < 12; m++) {
      const first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      let cells = '';
      for (let d = 1; d <= days; d++) {
        const key = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'), list = byDay.get(key);
        const cls = (list ? 'on' : '') + (key === today ? ' today' : '') + (key > today ? ' later' : '');
        // The first day starts in its weekday's column, Monday first.
        const at = d === 1 && lead ? 'grid-column-start:' + (lead + 1) + ';' : '';
        cells += list ? '<i class="' + cls.trim() + '" style="' + at + '--c:' + (color[list[0]] || '#9aa2c0') + '" title="' + esc(MONTHS[m] + ' ' + d + ': ' + list.map(t => tag[t] || t).join(', ')) + '">' + (list.length > 1 ? '<b></b>' : '') + '</i>'
          : '<i' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') + (at ? ' style="' + at + '"' : '') + '></i>';
      }
      const count = [...byDay.entries()].filter(([k]) => k.slice(5, 7) === String(m + 1).padStart(2, '0')).reduce((a, [, v]) => a + v.length, 0);
      months += '<div class="forge-year-month"><span>' + MONTHS[m] + (count ? ' <small>' + count + '</small>' : '') + '</span><div class="forge-year-days">' + cells + '</div></div>';
    }
    const legend = program().map(d => '<span><i style="--c:' + d.accent + '"></i>' + esc(d.tag) + '</span>').join('');
    return '<section class="panel forge-year" aria-label="' + y + ' in workouts"><header><h2>' + y + ' in workouts</h2><div class="forge-year-nav">'
      + '<button type="button" class="btn" data-forge-year="-1" aria-label="Show ' + (y - 1) + '"' + (y <= earliest ? ' disabled' : '') + '>\u2039</button>'
      + '<button type="button" class="btn" data-forge-year="1" aria-label="Show ' + (y + 1) + '"' + (y >= now.getFullYear() ? ' disabled' : '') + '>\u203a</button></div></header>'
      + '<p class="forge-year-total">' + (total ? total + ' workout' + (total === 1 ? '' : 's') + ' on ' + byDay.size + ' day' + (byDay.size === 1 ? '' : 's') : 'No workouts logged in ' + y + ' yet') + '</p>'
      + '<div class="forge-year-months">' + months + '</div><div class="forge-year-legend">' + legend + '<span><i class="two"></i>Two in a day</span></div></section>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-forge-year]');
    if (!b || b.disabled) return;
    shown = (shown ?? new Date().getFullYear()) + Number(b.dataset.forgeYear);
    if (typeof render === 'function') render();
  });
  window.ForgeWeek = Object.freeze({recap, year});
})();

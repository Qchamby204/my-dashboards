/* Life Ledger: the streak flame on Today's opening and the Sunday week recap.
   Both read what ledger-enhancements.js hands them (the saved streak and a week's
   saved check-ins) and never touch Ledger records. Two small markers are kept so a
   moment plays once:
     lifeledger:flame-seen:v1   {"count":12,"day":"2026-12-30"} the streak last celebrated
     lifeledger:recap-seen:v1   "2026-12-28" the week whose recap last opened by itself
   The flame grows with the streak and burns low until today's first check-in is saved.
   When a save extends the streak, the flame surges, throws sparks and the count rolls on.
   The recap opens by itself once a week, on Sunday from 5 PM or on Monday, and the
   "Your week" button on Today plays it again on those days.
   ?flame=21 previews a 21-day flame and ?recap=1 plays the recap on any day; neither
   writes anything. Reduced motion shows the finished flame and the recap's summary. */
(() => {
  'use strict';
  if (window.LedgerFlame) return;
  const root = document.documentElement;
  const ask = new URLSearchParams(location.search);
  const preview = /^\d{1,4}$/.test(ask.get('flame') || '') ? Number(ask.get('flame')) : null;
  const forceRecap = ask.get('recap') === '1';
  const FKEY = 'lifeledger:flame-seen:v1', RKEY = 'lifeledger:recap-seen:v1';
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const num = n => Math.round(n).toLocaleString();
  const days = n => n + ' day' + (n === 1 ? '' : 's');

  /* ── The flame ─────────────────────────────────────────────────────────────── */
  const TIERS = [[0, 'No streak yet'], [1, 'Spark'], [3, 'Flame'], [7, 'Blaze'], [14, 'Bonfire'], [30, 'Inferno'], [100, 'Eternal flame']];
  const tier = n => TIERS.reduce((t, [at], i) => (n >= at ? i : t), 0);
  // Grows quickly through the first week, then more slowly, and tops out near 100 days.
  const size = n => (n <= 0 ? .46 : Math.min(1.22, .58 + .64 * Math.log(1 + n) / Math.log(101)));
  const PATH = {
    outer: 'M50 4C57 27 84 44 84 86C84 116 67 136 50 136C33 136 16 118 16 89C16 67 28 55 35 40C37 55 42 62 47 65C42 45 44 23 50 4Z',
    mid: 'M53 38C59 57 75 70 73 97C72 119 62 131 50 131C38 131 28 121 28 101C28 87 36 78 41 69C43 81 46 86 50 88C46 72 46 55 53 38Z',
    core: 'M50 76C55 89 62 98 61 112C60 123 56 129 50 129C44 129 39 123 39 113C39 102 46 93 50 76Z'
  };
  function defs() {
    if (document.getElementById('lf-defs')) return;
    const box = document.createElement('div');
    box.innerHTML = '<svg id="lf-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>'
      + '<linearGradient id="lf-g-outer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a1c"/><stop offset=".55" stop-color="#ff7b19"/><stop offset="1" stop-color="#ffb12f"/></linearGradient>'
      + '<linearGradient id="lf-g-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9d1c"/><stop offset="1" stop-color="#ffd94e"/></linearGradient>'
      + '<linearGradient id="lf-g-core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset="1" stop-color="#fffdf2"/></linearGradient>'
      + '<linearGradient id="lf-g-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#f4fbff"/></linearGradient>'
      + '<linearGradient id="lf-g-ash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb2c8"/><stop offset="1" stop-color="#e3ecf5"/></linearGradient>'
      + '</defs></svg>';
    document.body.append(box.firstChild);
  }
  // Markup for a flame of a given streak. Each layer is its own element so its flicker
  // runs on the compositor and an idle page does no drawing work.
  function fire(n, lit) {
    const t = tier(n), core = n <= 0 ? 'lf-g-ash' : t >= 5 ? 'lf-g-blue' : 'lf-g-core';
    const layer = (cls, d, fill) => '<i class="lf-l ' + cls + '"><svg viewBox="0 0 100 140" focusable="false"><path d="' + d + '" fill="url(#' + fill + ')"/></svg></i>';
    const embers = n <= 0 ? 0 : t >= 4 ? 5 : t >= 3 ? 3 : t >= 2 ? 1 : 0;
    let sparks = '';
    for (let i = 0; i < embers; i++) sparks += '<i class="lf-ember" style="--x:' + [-12, 9, -4, 14, 2][i] + 'px;--d:' + [0, -.9, -1.7, -.5, -1.3][i] + 's"></i>';
    return '<span class="lf-fire" data-tier="' + t + '" data-lit="' + lit + '" style="--lf-s:' + (size(n) * (lit === 'waiting' ? .84 : 1)).toFixed(3) + '" aria-hidden="true">'
      + '<i class="lf-glow"></i>' + (n > 0 ? layer('lf-outer', PATH.outer, 'lf-g-outer') + layer('lf-mid', PATH.mid, 'lf-g-mid') : '')
      + layer('lf-core', PATH.core, core) + sparks + '<i class="lf-coal"></i></span>';
  }
  // Looping flicker keeps its place across Ledger's redraws instead of jumping back.
  const phase = () => '-' + Math.round(performance.now() % 4800) + 'ms';

  function seen() { try { const v = JSON.parse(read(FKEY) || 'null'); return v && Number.isInteger(v.count) ? v : null; } catch { return null; } }

  let ctx = null, holding = 0;
  function flameNode(streak, counted, today) {
    const n = preview ?? streak.current, best = Math.max(streak.longest || 0, n);
    const lit = n <= 0 ? 'none' : counted || preview != null ? 'lit' : 'waiting';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lf-flame';
    b.style.setProperty('--lf-phase', phase());
    b.dataset.lit = lit;
    if (holding) b.classList.add('lf-held');
    const said = lit === 'none' ? 'Save a check-in to start one' : lit === 'waiting' ? 'Check in today to keep it lit' : n >= best && n > 1 ? 'Your longest yet' : 'Longest ' + days(best);
    const note = lit === 'none' ? 'Start one today' : lit === 'waiting' ? 'Keep it lit' : n >= best && n > 1 ? 'Longest yet' : best > n ? 'Best ' + best : '';
    b.setAttribute('aria-label', (n ? days(n) + ' streak, ' + TIERS[tier(n)][1].toLowerCase() : 'No streak yet') + '. ' + said + '.');
    b.innerHTML = fire(n, lit) + '<span class="lf-count" aria-hidden="true"><b>' + (n ? n : '0') + '</b><span>' + (n === 1 ? 'day' : 'days') + '</span></span>'
      + '<span class="lf-note" aria-hidden="true">' + esc(note) + '</span>';
    b.addEventListener('click', () => stoke(b));
    return b;
  }
  // A tap stokes the fire: a quick lift and a few sparks.
  function stoke(b) {
    if (still()) return;
    const f = b.querySelector('.lf-fire'), k = Number(f?.style.getPropertyValue('--lf-s')) || 1;
    f?.animate([{transform: 'scale(' + k + ')'}, {transform: 'scale(' + k * 1.18 + ')', offset: .35}, {transform: 'scale(' + k + ')'}], {duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)'});
    burst(b, 6, 40);
  }
  function burst(host, count, reach) {
    const box = host.querySelector('.lf-fire');
    if (!box) return;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      s.className = 'lf-spark';
      box.append(s);
      const a = (-90 + (i / Math.max(1, count - 1) - .5) * 150 + (Math.random() - .5) * 18) * Math.PI / 180, d = reach * (.7 + Math.random() * .6);
      s.animate([{transform: 'translate(-50%,0) scale(1)', opacity: 1}, {transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(1) + 'px),' + (Math.sin(a) * d).toFixed(1) + 'px) scale(.3)', opacity: 0}],
        {duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards'}).onfinish = () => s.remove();
    }
  }
  // Counts roll by changing a text node in place, so the page's watchers stay asleep.
  function roll(node, from, to, ms, format = String) {
    const text = document.createTextNode(format(from));
    node.replaceChildren(text);
    if (still() || from === to) { text.data = format(to); return; }
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      const v = Math.round(from + (to - from) * e);
      if (text.data !== format(v)) text.data = format(v);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // The streak just grew: the flame surges where it sits, then settles at its new size.
  function celebrate(anchor, from, to, longest) {
    if (still() || !anchor?.isConnected) return;
    const r = anchor.getBoundingClientRect();
    const onScreen = r.bottom > 0 && r.top < innerHeight && r.width > 0;
    const m = document.createElement('div');
    m.className = 'lf-moment' + (onScreen ? '' : ' lf-center');
    m.setAttribute('aria-hidden', 'true');
    if (onScreen) { m.style.left = (r.left + scrollX) + 'px'; m.style.top = (r.top + scrollY) + 'px'; m.style.width = r.width + 'px'; m.style.height = r.height + 'px'; }
    const up = tier(to) > tier(from);
    const tag = up ? TIERS[tier(to)][1] + ' · day ' + to : to >= longest && to > 1 ? 'Day ' + to + ' · your longest yet' : 'Day ' + to + ' · streak lit';
    m.innerHTML = '<i class="lf-ring"></i><i class="lf-ring b"></i>' + fire(from, 'lit') + '<span class="lf-count"><b></b><span>' + (to === 1 ? 'day' : 'days') + '</span></span>'
      + '<span class="lf-tag">' + esc(tag) + '</span>';
    document.body.append(m);
    // Keep the tag on screen when the flame sits near the edge.
    const t = m.querySelector('.lf-tag').getBoundingClientRect(), pad = 10;
    const dx = t.right > innerWidth - pad ? innerWidth - pad - t.right : t.left < pad ? pad - t.left : 0;
    if (dx) m.querySelector('.lf-tag').style.marginLeft = Math.round(dx) + 'px';
    roll(m.querySelector('.lf-count b'), from, to, 900);
    const f = m.querySelector('.lf-fire'), s0 = size(from), s1 = size(to);
    f.style.setProperty('--lf-s', s1.toFixed(3));
    f.animate([{transform: 'scale(' + s0 + ')', filter: 'brightness(1)'}, {transform: 'scale(' + (s1 * .86) + ')', offset: .14},
      {transform: 'scale(' + (s1 * (up ? 1.7 : 1.45)) + ')', filter: 'brightness(1.35)', offset: .42}, {transform: 'scale(' + (s1 * .94) + ')', filter: 'brightness(1.05)', offset: .7},
      {transform: 'scale(' + s1 + ')', filter: 'brightness(1)'}], {duration: 1700, easing: 'cubic-bezier(.3,.7,.2,1)'});
    setTimeout(() => burst(m, up ? 16 : 11, up ? 96 : 70), 520);
    holding++;
    root.classList.add('lf-holding');
    setTimeout(() => {
      m.classList.add('lf-out');
      holding = Math.max(0, holding - 1);
      if (!holding) root.classList.remove('lf-holding');
      setTimeout(() => m.remove(), 420);
    }, up ? 2600 : 2200);
  }

  /* ── Week recap ────────────────────────────────────────────────────────────── */
  const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const pretty = (iso, opts) => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, opts);
  function range(week, end) {
    const a = new Date(week + 'T12:00:00'), b = new Date(end + 'T12:00:00');
    return a.getMonth() === b.getMonth() ? pretty(week, {month: 'long', day: 'numeric'}) + ' to ' + b.getDate()
      : pretty(week, {month: 'short', day: 'numeric'}) + ' to ' + pretty(end, {month: 'short', day: 'numeric'});
  }
  // Sunday is the end of the week, so it recaps the week now ending; other days recap last week.
  function recapWeek(today) {
    const d = new Date(today + 'T12:00:00');
    const start = ctx.weekStart(today);
    return d.getDay() === 0 ? start : ctx.addDays(start, -7);
  }
  function recapOffered(today) {
    if (forceRecap) return true;
    const d = new Date(today + 'T12:00:00').getDay();
    return d === 0 || d === 1;
  }
  let dialog = null, timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function playRecap(opener) {
    if (!ctx?.recap || dialog) return;
    const today = ctx.today(), week = recapWeek(today), w = ctx.recap(week), streak = ctx.streak();
    const end = ctx.addDays(week, 6), most = Math.max(1, ...w.perDay.map(d => d.done));
    const dlg = document.createElement('dialog');
    dlg.className = 'lf-recap';
    dlg.id = 'lf-recap';
    // The suite paints every dialog with its surface and ink, so the recap sets its own.
    dlg.setAttribute('style', '--neo-surface:linear-gradient(180deg,#141233 0%,#2e2357 34%,#7a3d73 62%,#d9666a 82%,#f6a45c 100%);--neo-ink:#fff;--neo-muted:rgba(255,255,255,.78);--neo-line:transparent');
    for (const [k, v] of [['border', '0'], ['border-radius', '0'], ['box-shadow', 'none']]) dlg.style.setProperty(k, v, 'important');
    dlg.setAttribute('aria-label', 'Your week, ' + range(week, end));
    const bars = w.perDay.map((d, i) => '<li style="--h:' + (d.done / most).toFixed(3) + ';--i:' + i + '" data-on="' + (d.done > 0) + '"' + (d.future ? ' data-later="true"' : '') + '><i></i><b>' + d.done + '</b><span>' + DAY[i] + '</span></li>').join('');
    const s = streak.current, best = Math.max(streak.longest || 0, s);
    const top = w.top;
    const scenes = [
      '<section class="lf-scene" data-scene="days"><p class="lf-kicker">Your week</p><h2>' + esc(range(week, end)) + '</h2>'
        + '<ol class="lf-bars">' + bars + '</ol><p class="lf-big"><b data-roll="' + w.active + '">' + w.active + '</b> of 7 days</p><p class="lf-sub">' + (w.active === 7 ? 'Every single day. That is a habit.' : w.active >= 5 ? 'Almost every day.' : w.active >= 4 ? 'You showed up most days.' : w.active ? 'Every day you showed up counts.' : 'A quiet week. Next week starts fresh.') + '</p></section>',
      '<section class="lf-scene" data-scene="totals"><p class="lf-kicker">You checked in</p><p class="lf-huge"><b data-roll="' + w.checkins + '">' + w.checkins + '</b></p><p class="lf-sub">' + (w.checkins === 1 ? 'habit' : 'habits') + ' done</p>'
        + '<p class="lf-xp">+<b data-roll="' + w.xp + '" data-format="num">' + num(w.xp) + '</b> XP</p>' + (w.bestDay ? '<p class="lf-sub">Best day ' + esc(pretty(w.bestDay.date, {weekday: 'long'})) + ', ' + w.bestDay.done + ' habits</p>' : '') + '</section>',
      '<section class="lf-scene" data-scene="streak"><p class="lf-kicker">Your streak</p><div class="lf-stage">' + fire(s, s ? 'lit' : 'none') + '</div>'
        + '<p class="lf-big"><b data-roll="' + s + '">' + s + '</b> ' + (s === 1 ? 'day' : 'days') + '</p><p class="lf-sub">' + (s && s >= best ? 'Your longest yet. Keep it going.' : s ? 'Longest ' + days(best) + '. ' + (best - s) + ' more to match it.' : 'Check in tomorrow to light a new one.') + '</p></section>',
      '<section class="lf-scene" data-scene="best"><p class="lf-kicker">Most done</p>' + (top ? '<p class="lf-emoji">' + esc(top.emoji) + '</p><h2>' + esc(top.name) + '</h2><p class="lf-sub">' + days(top.days) + ' this week</p>' : '<h2>Nothing yet</h2>')
        + (w.targets.total ? '<div class="lf-ring-meter" style="--p:' + (w.targets.met / w.targets.total).toFixed(3) + '"><svg viewBox="0 0 120 120" focusable="false"><circle cx="60" cy="60" r="50"/><circle class="on" cx="60" cy="60" r="50" pathLength="100"/></svg><span><b data-roll="' + w.targets.met + '">' + w.targets.met + '</b> of ' + w.targets.total + '</span></div><p class="lf-sub">weekly targets met</p>' : '') + '</section>'
    ];
    const summary = '<section class="lf-scene lf-summary" data-scene="summary"><p class="lf-kicker">Your week</p><h2>' + esc(range(week, end)) + '</h2>'
      + '<ol class="lf-bars lf-mini">' + bars + '</ol><dl>'
      + [['Days checked in', w.active + ' of 7'], ['Habits done', String(w.checkins)], ['XP earned', '+' + num(w.xp)], ['Streak', s ? days(s) : 'None yet'],
        ['Most done', top ? top.emoji + ' ' + top.name : 'None'], ['Weekly targets', w.targets.total ? w.targets.met + ' of ' + w.targets.total : 'None set']]
        .map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('')
      + '</dl><div class="lf-actions"><button type="button" class="lf-again">Play again</button><button type="button" class="lf-done">Done</button></div></section>';
    dlg.innerHTML = '<div class="lf-sky" aria-hidden="true"><svg viewBox="0 0 400 120" preserveAspectRatio="none" focusable="false"><path d="M0 120V70Q60 40 120 62T240 54T400 60V120Z" fill="rgba(20,16,40,.55)"/><path d="M0 120V92Q80 70 170 88T400 84V120Z" fill="rgba(12,10,26,.8)"/></svg></div>'
      + '<div class="lf-progress" aria-hidden="true">' + scenes.map(() => '<i><b></b></i>').join('') + '</div>'
      + '<button type="button" class="lf-close" aria-label="Close your week">✕</button><div class="lf-scenes">' + scenes.join('') + summary + '</div>';
    document.body.append(dlg);
    dialog = dlg;
    const all = [...dlg.querySelectorAll('.lf-scene')], pips = [...dlg.querySelectorAll('.lf-progress i')];
    let at = -1;
    const show = i => {
      clearTimers();
      at = Math.min(i, all.length - 1);
      all.forEach((el, j) => { el.hidden = j !== at; el.classList.toggle('lf-now', j === at); });
      pips.forEach((p, j) => { p.dataset.state = j < at ? 'done' : j === at ? 'now' : 'next'; });
      dlg.classList.toggle('lf-at-summary', at === all.length - 1);
      const scene = all[at];
      for (const b of scene.querySelectorAll('[data-roll]')) roll(b, 0, Number(b.dataset.roll), 1100, b.dataset.format === 'num' ? num : String);
      if (scene.dataset.scene === 'streak' && !still()) {
        const f = scene.querySelector('.lf-fire');
        if (f && s) {
          const k = size(s);
          f.animate([{transform: 'scale(' + size(1) * .5 + ')', opacity: .4}, {transform: 'scale(' + k * 1.3 + ')', opacity: 1, offset: .6}, {transform: 'scale(' + k + ')', opacity: 1}], {duration: 1500, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards'});
          timers.push(setTimeout(() => burst(scene.querySelector('.lf-stage'), 12, 90), 800));
        }
      }
      if (at < all.length - 1 && !still()) timers.push(setTimeout(() => show(at + 1), 2900));
    };
    const close = () => { clearTimers(); if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', () => { clearTimers(); dlg.remove(); dialog = null; opener?.isConnected && opener.focus?.({preventScroll: true}); });
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dlg.addEventListener('click', e => {
      if (e.target.closest('.lf-close,.lf-done')) { close(); return; }
      if (e.target.closest('.lf-again')) { show(0); return; }
      if (at < all.length - 1) show(at + 1);
    });
    dlg.addEventListener('keydown', e => { if ((e.key === 'ArrowRight' || e.key === ' ') && at < all.length - 1) { e.preventDefault(); show(at + 1); } });
    dlg.tabIndex = -1;
    try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); }
    // Focus the dialog itself, so no button wears a focus ring before anyone touches it.
    dlg.focus({preventScroll: true});
    show(still() ? all.length - 1 : 0);
  }
  // Opens by itself once a week: Sunday from 5 PM, or Monday if Sunday was missed.
  function maybeAutoplay(today) {
    if (preview != null || dialog) return;
    const now = new Date(), wd = now.getDay();
    const due = forceRecap || (wd === 0 && now.getHours() >= 17) || wd === 1;
    if (!due || (navigator.webdriver && !forceRecap)) return;
    const week = recapWeek(today);
    if (!forceRecap && read(RKEY) === week) return;
    if (!forceRecap && !ctx.recap(week).checkins) return;
    setTimeout(() => {
      if (dialog || document.querySelector('dialog[open]') || root.dataset.ledgerView !== 'today' || document.hidden) return;
      if (!forceRecap) keep(RKEY, week);
      playRecap(null);
    }, 1400);
  }

  /* ── Mounting on Today ─────────────────────────────────────────────────────── */
  let autoplayChecked = false;
  function mount(opening, links, c) {
    if (!opening || !c?.streak) return;
    ctx = c;
    defs();
    const today = c.today(), streak = c.streak(), counted = c.counted();
    const node = flameNode(streak, counted, today);
    opening.classList.add('lf-has-flame');
    opening.append(node);
    if (links && recapOffered(today)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lf-week-link';
      b.textContent = 'Your week';
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', () => playRecap(b));
      links.append(b);
    }
    if (preview == null) {
      const was = seen(), n = streak.current;
      if (!was) keep(FKEY, JSON.stringify({count: n, day: today}));
      else if (n > was.count && counted) { keep(FKEY, JSON.stringify({count: n, day: today})); requestAnimationFrame(() => celebrate(node, was.count, n, Math.max(streak.longest || 0, n))); }
      else if (n < was.count && was.day !== today) keep(FKEY, JSON.stringify({count: n, day: today}));
    }
    if (!autoplayChecked) { autoplayChecked = true; maybeAutoplay(today); }
  }
  window.LedgerFlame = Object.freeze({mount, play: () => playRecap(null), size, tier});
})();

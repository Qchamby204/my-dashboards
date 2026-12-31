/* Le Chef in Daylight, the look Life Ledger, Forge, Meridian and The Herald share. A sky
   behind the top of each page follows the real time of day (morning, day, evening, night);
   prep mode gets its own sky. Cards follow the Appearance setting: paper in light, night
   glass in dark. This file also plays Le Chef's moments: a step ticked in prep mode, a
   finished prep, a planned Sunday prep, a planned week, a shopping list done, a meal landing
   on its day, a saved recipe and a rating. Moments follow a verified save (the page sends
   chef:saved after the record is written), Undo never celebrates, and none of it reads or
   writes records or storage. Loaded in <head> after Le Chef's own styles.
   ?look=kitchen shows the older kitchen look; ?sky=18 and ?card=dark preview a phase or
   material without touching the saved Appearance. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'the-chef' || window.ChefDaylight) return;
  const query = new URLSearchParams(location.search);
  const asked = query.get('look');
  const look = asked === 'kitchen' || asked === 'hud' ? 'kitchen' : 'daylight';
  root.dataset.chefLook = look;
  window.ChefDaylight = {look};
  if (look !== 'daylight') return;
  const card = query.get('card');
  if (card === 'dark' || card === 'light') {
    const hold = () => { if (root.dataset.theme !== card) root.dataset.theme = card; };
    hold(); new MutationObserver(hold).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  }
  const at = query.get('sky');
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Automated browsers get no tags or full-sky moments, so a test's next tap is never covered;
  // ?moments=1 turns them back on for the test that checks them.
  const quietAuto = navigator.webdriver && query.get('moments') !== '1';
  // ?motion=slow (or a number) plays Le Chef's motion slower, to look at it closely.
  const slowAsk = query.get('motion'), SLOW = slowAsk === 'slow' ? 6 : Math.max(1, Math.min(20, +slowAsk || 1));
  const slowAll = () => { if (SLOW > 1 && document.getAnimations) for (const a of document.getAnimations()) if (a.playbackRate === 1) a.playbackRate = 1 / SLOW; };
  const later = (fn, ms) => setTimeout(fn, ms * SLOW);
  const $ = (s, el = document) => el.querySelector(s);

  /* Sun times for Winnipeg, close enough to set the sky: day length from about 8 h in
     December to 16 h in June, around a solar noon near 12:35 standard time. */
  function sun(now) {
    const start = new Date(now.getFullYear(), 0, 1);
    const day = (now - start) / 864e5;
    const length = 12 - 4.1 * Math.cos(2 * Math.PI * (day + 10) / 365);
    const dst = now.getTimezoneOffset() < Math.max(start.getTimezoneOffset(), new Date(now.getFullYear(), 6, 1).getTimezoneOffset());
    const noon = 12.6 + (dst ? 1 : 0);
    return {rise: noon - length / 2, set: noon + length / 2};
  }
  function phaseAt(now) {
    const h = now.getHours() + now.getMinutes() / 60, {rise, set} = sun(now);
    if (h >= rise - .6 && h < rise + 1.6) return {phase: 'morning', h, rise, set};
    if (h >= rise + 1.6 && h < set - 1.2) return {phase: 'day', h, rise, set};
    if (h >= set - 1.2 && h < set + 1) return {phase: 'evening', h, rise, set};
    return {phase: 'night', h, rise, set};
  }
  const TOP = {morning: '#4f74ad', day: '#3d77ad', evening: '#1c1b4b', night: '#061632'};

  /* The art: seeded, so the hills never move between visits, in a 400 by 200 box that
     stretches to the width, so the hills keep their height on any screen. */
  const W = 400, HH = 200;
  const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  function ridge(y, amp, seed, step) {
    const r = seeded(seed), pts = [];
    for (let x = -20; x <= W + 40; x += step) pts.push([x, y - r() * amp]);
    let d = `M-20 ${HH}V${y}`;
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1]; d += `L${a} ${b.toFixed(1)}Q${a} ${b.toFixed(1)} ${(a + c) / 2} ${((b + e) / 2).toFixed(1)}`; }
    return d + `L${W + 40} ${HH}Z`;
  }
  function wave(y, amp, ph, k) {
    let d = `M-20 ${HH}V${y}`;
    for (let x = -20; x <= W + 20; x += 8) d += `L${x} ${(y - amp * (Math.sin(x / k + ph) + .45 * Math.sin(x / (k * .43) + ph * 2.1))).toFixed(1)}`;
    return d + `L${W + 20} ${HH}Z`;
  }
  const STARS = (() => { const r = seeded(11); let out = ''; for (let i = 0; i < 70; i++) out += `<circle cx="${(r() * 800).toFixed(1)}" cy="${(r() * 260).toFixed(1)}" r="${(.5 + r() * 1.1).toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; return out; })();
  const TREES = (() => { const r = seeded(5); let out = ''; for (let i = 0; i < 30; i++) { const x = r() * W, y = HH - 20 + r() * 10, h = 7 + r() * 13; out += `M${x.toFixed(1)} ${(y - h).toFixed(1)}l${(h * .2).toFixed(1)} ${h.toFixed(1)}h${(-h * .4).toFixed(1)}z`; } return out; })();
  let uid = 0;
  function hills() {
    const id = 'cd-mist-' + (++uid);
    return `<svg class="cd-hills" viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" focusable="false" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--cd-s2)" stop-opacity="0"/><stop offset="1" stop-color="var(--cd-s2)" stop-opacity=".45"/></linearGradient></defs>` +
      `<path d="${ridge(92, 64, 13, 34)}" fill="var(--cd-h1)"/><path d="${wave(116, 11, 1.7, 46)}" fill="var(--cd-h2)"/>` +
      `<rect y="40" width="${W}" height="110" fill="url(#${id})"/><path d="${wave(144, 12, 3.4, 60)}" fill="var(--cd-h3)"/>` +
      `<path d="${wave(170, 9, 5.2, 70)}" fill="var(--cd-h4)"/><path d="${TREES}" fill="var(--cd-ground)"/><path d="${wave(190, 5, 2, 80)}" fill="var(--cd-ground)"/></svg>`;
  }
  const AIR = `<svg class="cd-air" viewBox="0 0 800 260" preserveAspectRatio="xMidYMin slice" focusable="false" aria-hidden="true"><defs><filter id="cd-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter></defs>` +
    `<g class="cd-stars" fill="#fff">${STARS}</g><g class="cd-clouds" fill="#fff" filter="url(#cd-soft)"><ellipse cx="170" cy="96" rx="150" ry="9"/><ellipse cx="590" cy="70" rx="190" ry="10"/><ellipse cx="420" cy="180" rx="230" ry="11"/></g></svg>`;
  function makeSky(kind) {
    const el = document.createElement('div');
    el.className = 'cd-sky cd-sky-' + kind;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = AIR + '<i class="cd-orb"></i>' + hills();
    return {el, orb: el.querySelector('.cd-orb'), kind, ideal: null};
  }

  /* Where the sun or moon sits on its arc now, as a share of the width and a height. */
  let phase = null;
  function arc() {
    const now = new Date();
    if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now);
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise), into = ((p.h - p.set + 24) % 24); t = into / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(-.04, Math.min(1.04, t));
    return {phase: p.phase, body, x: 8 + t * 84, lift: Math.sin(Math.PI * Math.max(0, Math.min(1, t)))};
  }
  /* The sun or moon never sits behind the app name, the buttons at the top or a title, and it
     keeps clear of the other words on the sky where a spot close to its path allows. */
  function place(sky, scope) {
    if (!sky.ideal || !sky.el.isConnected) return;
    const Wd = sky.el.clientWidth || innerWidth, H = sky.el.offsetHeight || 380, R = 22, top = sky.el.getBoundingClientRect().top;
    const boxes = [], range = document.createRange();
    const add = (q, bar) => { const g = bar ? 8 : 2; if (q.width > 2 && q.height > 2 && q.top - top < H && q.bottom - top > 0) boxes.push([q.left - g, q.top - top - g, q.right + g, q.bottom - top + g, bar]); };
    const walk = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {acceptNode(n) {
      if (n.nodeType === 3) return n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      if (n === sky.el || n.hidden || /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName) || (n.tagName === 'DIALOG' && n !== scope) || n.classList.contains('tabbar') || n.classList.contains('toast')) return NodeFilter.FILTER_REJECT;
      if (n.getBoundingClientRect().top - top > H && getComputedStyle(n).position === 'static') return NodeFilter.FILTER_REJECT;
      return /^(BUTTON|A|IMG|INPUT|svg)$/.test(n.tagName) || n.classList.contains('progress') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.nodeType === 3 ? n.parentElement : n, bar = !!(el && el.closest('.topbar,.prep-top,.large-title,h1,h2'));
      if (n.nodeType === 3) { range.selectNodeContents(n); for (const q of range.getClientRects()) add(q, bar); }
      else add(n.getBoundingClientRect(), bar);
    }
    const cx = sky.ideal.x / 100 * Wd, cy = sky.ideal.y;
    const near = (list, reach) => {
      let best = null, cost = Infinity;
      for (let dy = -reach; dy <= reach; dy += 2) for (let k = -7; k <= 7; k++) {
        const x = cx + k * Wd * .04, y = cy + dy, d = Math.hypot(x - cx, dy);
        if (d >= cost || x < R || x > Wd - R || y < R || y > H - 46) continue;
        if (!list.some(b => x + R > b[0] && x - R < b[2] && y + R > b[1] && y - R < b[3])) { best = [x, y]; cost = d; }
      }
      return best;
    };
    const [x, y] = near(boxes, 130) || near(boxes.filter(b => b[4]), 220) || [cx, cy];
    sky.orb.style.left = (x / Wd * 100).toFixed(2) + '%';
    sky.orb.style.top = y.toFixed(0) + 'px';
  }

  let main = null, prep = null, lastKey = '';
  function paint() {
    const a = arc(), key = a.phase + a.body + a.x.toFixed(1);
    root.dataset.chefSky = a.phase;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && meta.content !== TOP[a.phase]) meta.content = TOP[a.phase];
    if (key === lastKey) return;
    lastKey = key;
    for (const sky of [main, prep]) if (sky) { sky.orb.className = 'cd-orb cd-' + a.body; aim(sky, a); }
    phase = a.phase;
  }
  function aim(sky, a = arc()) {
    const H = sky.el.offsetHeight || (sky.kind === 'prep' ? 300 : 380);
    sky.ideal = {x: a.x, y: 30 + (1 - a.lift) * H * .42};
  }
  /* The sky reaches just past the top of the first card under the title, so the hills
     sit behind that card and the page below rests on the ground. */
  let sizing = 0;
  function size() {
    sizing = 0;
    if (!main) return;
    const view = document.getElementById('view'), title = view && view.querySelector(':scope>.large-title');
    let h = 360;
    if (title && title.offsetHeight) {
      const tb = title.getBoundingClientRect().bottom + scrollY, next = title.nextElementSibling;
      const nb = next && next.offsetHeight ? next.getBoundingClientRect().top + scrollY : tb + 110;
      // A photo or a big card covers the foot of the sky; anything else (a heading, the
      // search, a short line) starts on the ground, just below the hills.
      h = next && next.matches('.feature,.hero') ? Math.max(300, Math.round(Math.min(nb + 150, tb + 300))) : Math.round(nb + 4);
    }
    if (main.el.style.height !== h + 'px') { main.el.style.height = h + 'px'; aim(main); }
    place(main, document.body);
    if (prep && prep.el.isConnected) place(prep, prep.el.parentElement);
  }
  const resize = () => { if (!sizing) sizing = requestAnimationFrame(size); };

  /* ── Motion ─────────────────────────────────────────────────────────────────────── */
  const EASE = 'cubic-bezier(.2,.8,.2,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  const play = (el, frames, opts) => {
    if (!el || still() || !el.animate) return null;
    try { const o = {easing: EASE, fill: 'backwards', ...opts}; o.duration *= SLOW; if (o.delay) o.delay *= SLOW; return el.animate(frames, o); } catch (e) { return null; }
  };
  const scopeEl = () => { const p = document.getElementById('prepmode'); if (p && p.open) return p; const s = document.getElementById('sheet'); return s && s.open ? s : document.body; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  // Cards rise into place when you change tabs; redraws on the same tab never replay it.
  function enterPage() {
    const view = document.getElementById('view');
    if (!view || still()) return;
    [...view.children].slice(0, 10).forEach((el, i) => play(el, [{opacity: 0, transform: 'translateY(16px)'}, {opacity: 1, transform: 'none'}], {duration: 460, delay: 30 + i * 45}));
  }
  // The tab bar's light glides to the tab you chose.
  let pill = null;
  function glide(first) {
    const bar = $('.tabbar'), on = bar && $('[aria-current="page"]', bar);
    if (!bar || !on) return;
    if (!pill) { pill = document.createElement('span'); pill.className = 'cd-pill'; pill.setAttribute('aria-hidden', 'true'); bar.prepend(pill); }
    pill.style.width = on.offsetWidth + 'px';
    pill.style.height = on.offsetHeight + 'px';
    pill.style.top = on.offsetTop + 'px';
    const x = on.offsetLeft + 'px';
    if (first || still()) { pill.style.transition = 'none'; pill.style.transform = `translateX(${x})`; pill.getBoundingClientRect(); pill.style.transition = ''; }
    else pill.style.transform = `translateX(${x})`;
  }

  // A short tag on the sky, for a milestone that does not need the whole sky.
  function tag(text, where = scopeEl()) {
    if (quietAuto) return;
    const t = document.createElement('div');
    t.className = 'cd-tag'; t.setAttribute('role', 'status'); t.textContent = text;
    where.append(t); slowAll();
    later(() => { if (still() || !t.animate) { t.remove(); return; } t.animate([{opacity: 1, transform: 'translate(-50%,0)'}, {opacity: 0, transform: 'translate(-50%,-10px)'}], {duration: 320 * SLOW, easing: EASE, fill: 'forwards'}).finished.then(() => t.remove(), () => t.remove()); }, 2200);
  }

  /* A full-sky moment: the sun (or the meal) rises over the hills with one line of words.
     It closes on a tap, Escape or by itself. Base styles are the finished picture; the
     keyframes only say where things start, so Reduce Motion shows the same moment still. */
  const BOWL = '<svg viewBox="0 0 180 180" aria-hidden="true"><path class="cd-steam" d="M70 70 C58 58 82 50 70 34 M110 70 C98 58 122 50 110 34"/><path class="cd-bowl" d="M30 92 H150 Q150 140 106 146 H74 Q30 140 30 92 Z"/><rect class="cd-bowl" x="24" y="84" width="132" height="14" rx="7"/><rect class="cd-bowl" x="68" y="144" width="44" height="9" rx="4.5"/></svg>';
  const CART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.4 11.2a2 2 0 002 1.6h7.7a2 2 0 001.9-1.5L21 8H6.1"/><circle cx="10" cy="20.2" r="1.2"/><circle cx="17.5" cy="20.2" r="1.2"/><path class="cd-tick-path" d="M10 11.5l2.2 2.2 4.6-4.6"/></svg>';
  let open = null;
  function moment({kicker, title, sub, photo, mark = 'bowl', days}) {
    if (quietAuto) return null;
    if (open) open.close(true);
    const where = scopeEl(), m = document.createElement('div');
    m.className = 'cd-moment cd-m-' + mark;
    m.setAttribute('role', 'status');
    const art = photo ? `<img src="${esc(photo)}" alt="" decoding="async">` : (mark === 'cart' ? CART : BOWL);
    const dots = days ? `<ol class="cd-m-days">${days.map((d, i) => `<li style="--i:${i}"><span>${esc(d)}</span></li>`).join('')}</ol>` : '';
    m.innerHTML = `<div class="cd-m-sky" aria-hidden="true">${AIR}<div class="cd-m-glow"></div>${hills()}<div class="cd-m-sun">${art}</div>${photo ? '<svg class="cd-m-steam" viewBox="0 0 120 60"><path d="M40 58 C28 44 52 36 40 18 M80 58 C68 44 92 36 80 18"/></svg>' : ''}${dots}</div>` +
      `<div class="cd-m-copy"><p class="cd-m-kicker">${esc(kicker)}</p><h2>${esc(title)}</h2>${sub ? `<p class="cd-m-sub">${esc(sub)}</p>` : ''}<button type="button" class="cd-m-close">Close</button></div>`;
    where.append(m); slowAll(); requestAnimationFrame(slowAll);
    let done = false;
    const close = (now) => {
      if (done) return; done = true; open = null;
      document.removeEventListener('keydown', key, true); clearTimeout(timer);
      if (dlg) dlg.removeEventListener('cancel', cancel);
      if (now || still() || !m.animate) { m.remove(); return; }
      m.animate([{opacity: 1}, {opacity: 0}], {duration: 320 * SLOW, easing: EASE, fill: 'forwards'}).finished.then(() => m.remove(), () => m.remove());
    };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    // Escape closes the moment, never prep mode or the sheet underneath it.
    const dlg = where.tagName === 'DIALOG' ? where : null, cancel = e => { e.preventDefault(); close(); };
    document.addEventListener('keydown', key, true);
    if (dlg) dlg.addEventListener('cancel', cancel);
    m.addEventListener('click', e => { e.stopPropagation(); close(); });
    const timer = later(close, days ? 5200 : 4600);
    open = {close};
    return m;
  }

  // Facts for the moments come from the page's read-only helpers.
  const info = () => window.LeChef || {};
  const weekday = key => { const d = new Date(key + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-CA', {weekday: 'long', month: 'short', day: 'numeric'}); };
  const dayKey = (base, n) => { const d = new Date(base + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function planned(week, start) {
    let n = 0;
    for (let i = 0; i < 7; i++) { const day = week && week[dayKey(start, i)]; if (day && day.lunch) n++; if (day && day.dinner) n++; }
    return n;
  }
  const doneCount = run => Object.keys((run && run.done) || {}).length;

  // What the tap was about, measured before the page redraws, so motion can start from there.
  let pressed = null;
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    pressed = {act, key: el.dataset.key, rect: el.getBoundingClientRect(), t: Date.now()};
    if (act === 'check') {
      pressed.rows = new Map([...document.querySelectorAll('#view .check-row[data-key]')].map(r => [r.dataset.key, r.getBoundingClientRect().top]));
      pressed.left = info().shopLeft ? info().shopLeft() : null;
      const bar = $('#view .shop-hero .progress span'); pressed.bar = bar ? bar.getBoundingClientRect().width : null;
    }
    if (act === 'feature-next') requestAnimationFrame(() => {
      const f = $('#view .feature');
      if (!f) return;
      play($('img', f), [{opacity: 0, transform: 'scale(1.08)'}, {opacity: 1, transform: 'scale(1)'}], {duration: 760});
      [...f.querySelectorAll('.feature-copy>*')].forEach((c, i) => play(c, [{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], {duration: 420, delay: 80 + i * 50}));
    });
  }, true);
  const recent = act => pressed && pressed.act === act && Date.now() - pressed.t < 1500 ? pressed : null;

  function onSaved(e) {
    const d = e.detail || {}, b = d.before || {}, a = d.after || {};
    if (d.quiet) return;
    const tap = pressed;
    requestAnimationFrame(() => {
      const big = [];
      // Prep mode: one step done, half way, or the whole prep.
      const br = b.prepRun, ar = a.prepRun;
      if (ar && (!br || br.sid === ar.sid) && doneCount(ar) === doneCount(br) + 1) {
        const se = a.sessions && a.sessions[ar.sid], total = se && info().steps ? info().steps(se) : 0, n = doneCount(ar), was = n - 1;
        if (total && n >= total) {
          const plan = info().plan ? info().plan(se.plan) : null, meals = info().meals ? info().meals(se) : 0;
          big.push({kicker: plan ? plan.name : 'Sunday prep', title: 'Prep done', sub: `All ${total} steps are finished. ${meals ? `Pack ${meals} meals once they cool.` : ''}`.trim(), photo: plan && plan.photo});
        } else stepDone(was, n, total, recent('prep-done'));
      }
      // A new Sunday prep.
      const bs = b.sessions || {}, as = a.sessions || {};
      for (const id of Object.keys(as)) if (!bs[id]) {
        const se = as[id], plan = info().plan ? info().plan(se.plan) : null, meals = info().meals ? info().meals(se) : 0;
        big.push({kicker: 'Sunday prep planned', title: plan ? plan.name : 'Your prep', sub: [meals ? meals + ' meals' : '', 'Prep day ' + weekday(se.date)].filter(Boolean).join('. ') + '.', photo: plan && plan.photo});
      }
      // The next seven days, lunch and dinner, all planned.
      const today = info().today ? info().today() : null;
      if (today && planned(b.week, today) < 14 && planned(a.week, today) === 14) {
        const names = Array.from({length: 7}, (_, i) => new Date(dayKey(today, i) + 'T12:00:00').toLocaleDateString('en-CA', {weekday: 'short'}).slice(0, 2));
        big.unshift({kicker: 'This week', title: 'Your week is planned', sub: 'Lunch and dinner are set for the next 7 days.', mark: 'week', days: names});
      }
      // Meals that just landed on their day.
      landed(b.week || {}, a.week || {});
      // Shopping.
      const shop = tap && tap.act === 'check' && Date.now() - tap.t < 1500 ? tap : null;
      if (shop) {
        const left = info().shopLeft ? info().shopLeft() : null;
        checked(shop);
        if (shop.left > 0 && left === 0) big.push({kicker: 'Groceries', title: 'Shopping done', sub: 'Every item on this week\u2019s list is checked.', mark: 'cart'});
      }
      // A saved recipe and a rating.
      const bf = b.favourites || {}, af = a.favourites || {};
      if (Object.keys(af).some(k => af[k] && !bf[k])) heart();
      const bra = b.ratings || {}, ara = a.ratings || {};
      if (Object.keys(ara).some(k => (ara[k] || 0) > (bra[k] || 0))) stars();
      if (big.length) {
        // Only the biggest thing that happened gets the sky.
        const rank = m => m.title === 'Prep done' ? 0 : m.mark === 'week' ? 1 : 2;
        big.sort((x, y) => rank(x) - rank(y));
        moment(big[0]);
      }
    });
  }

  function stepDone(was, n, total, tap) {
    const dlg = document.getElementById('prepmode');
    if (!dlg || !dlg.open) return;
    const bar = $('.progress span', dlg);
    if (bar && n) play(bar, [{transform: `scaleX(${(was / n).toFixed(3)})`}, {transform: 'scaleX(1)'}], {duration: 620, easing: SPRING});
    play($('.now', dlg), [{opacity: 0, transform: 'translateX(28px) scale(.985)'}, {opacity: 1, transform: 'none'}], {duration: 440});
    [...dlg.querySelectorAll('.timeline.compact .tl-row')].forEach((r, i) => play(r, [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 360, delay: 120 + i * 60}));
    if (tap && !still()) {
      const t = document.createElement('span');
      t.className = 'cd-tick'; t.setAttribute('aria-hidden', 'true');
      t.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      t.style.left = (tap.rect.left + tap.rect.width / 2) + 'px'; t.style.top = (tap.rect.top + tap.rect.height / 2) + 'px';
      dlg.append(t);
      const a = t.animate([{opacity: 0, transform: 'translate(-50%,-50%) scale(.4)'}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1.15)', offset: .3}, {opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .55}, {opacity: 0, transform: 'translate(-50%,-140%) scale(.9)'}], {duration: 1000 * SLOW, easing: EASE, fill: 'forwards'});
      a.finished.then(() => t.remove(), () => t.remove());
    }
    if (total && was < total / 2 && n >= total / 2) tag('Halfway there', dlg);
  }

  function landed(bw, aw) {
    const fresh = [];
    for (const [day, slots] of Object.entries(aw)) for (const [meal, s] of Object.entries(slots || {})) {
      const old = bw[day] && bw[day][meal];
      if (s && (!old || old.id !== s.id || old.r !== s.r || old.sid !== s.sid || old.k !== s.k)) fresh.push([day, meal]);
    }
    if (fresh.length > 12) return;
    fresh.forEach(([day, meal], i) => {
      for (const el of document.querySelectorAll(`#view [data-date="${day}"][data-meal="${meal}"]:is(.slot.filled,.today-meal)`)) {
        play(el, [{opacity: .3, transform: 'scale(.94)'}, {opacity: 1, transform: 'scale(1.02)', offset: .6}, {opacity: 1, transform: 'none'}], {duration: 560, delay: i * 70, easing: EASE});
        if (!still()) { el.classList.add('cd-landed'); slowAll(); later(() => el.classList.remove('cd-landed'), 1600 + i * 70); }
      }
    });
  }

  function checked(tap) {
    const rows = [...document.querySelectorAll('#view .check-row[data-key]')];
    const row = rows.find(r => r.dataset.key === tap.key);
    if (row && row.classList.contains('on')) {
      play($('.box', row), [{transform: 'scale(.5)'}, {transform: 'scale(1.2)', offset: .5}, {transform: 'scale(1)'}], {duration: 420, easing: EASE});
      play($('.box svg', row), [{opacity: 0, transform: 'scale(.3) rotate(-25deg)'}, {opacity: 1, transform: 'none'}], {duration: 360, delay: 90, easing: SPRING});
      const aisle = row.closest('.aisle');
      if (aisle && !aisle.matches('.staples') && [...aisle.querySelectorAll('.check-row')].every(r => r.classList.contains('on'))) {
        const head = $('.aisle-head', aisle);
        if (head) { const s = document.createElement('span'); s.className = 'cd-aisle-done'; s.textContent = 'Done'; head.append(s); slowAll(); play(s, [{opacity: 0, transform: 'scale(.6)'}, {opacity: 1, transform: 'none'}], {duration: 420, easing: SPRING}); }
        play($('.checklist', aisle), [{transform: 'scale(1)'}, {transform: 'scale(1.015)', offset: .4}, {transform: 'scale(1)'}], {duration: 520});
      }
    }
    // The checked row slides to its new place instead of jumping.
    if (tap.rows) for (const r of rows) {
      const before = tap.rows.get(r.dataset.key); if (before == null) continue;
      const dy = before - r.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) play(r.parentElement, [{transform: `translateY(${dy.toFixed(0)}px)`}, {transform: 'none'}], {duration: 420});
    }
    const bar = $('#view .shop-hero .progress span');
    if (bar && tap.bar != null) { const w = bar.getBoundingClientRect().width; if (w > 0 && Math.abs(w - tap.bar) > .5) play(bar, [{transform: `scaleX(${(tap.bar / w).toFixed(3)})`}, {transform: 'scaleX(1)'}], {duration: 560, easing: SPRING}); }
  }

  function heart() {
    const h = document.querySelector('#sheet .icon-btn.heart.on');
    if (!h) return;
    play(h, [{transform: 'scale(1)'}, {transform: 'scale(1.32)', offset: .35}, {transform: 'scale(.94)', offset: .7}, {transform: 'scale(1)'}], {duration: 560});
    if (still()) return;
    const ring = document.createElement('span'); ring.className = 'cd-burst'; ring.setAttribute('aria-hidden', 'true'); h.append(ring);
    ring.animate([{opacity: .9, transform: 'scale(.5)'}, {opacity: 0, transform: 'scale(1.9)'}], {duration: 620 * SLOW, easing: EASE, fill: 'forwards'}).finished.then(() => ring.remove(), () => ring.remove());
  }
  function stars() {
    [...document.querySelectorAll('#sheet .star.on')].forEach((s, i) => play(s, [{transform: 'scale(.6)', opacity: .4}, {transform: 'scale(1.25)', opacity: 1, offset: .55}, {transform: 'scale(1)', opacity: 1}], {duration: 380, delay: i * 70}));
  }

  // Prep mode gets its own sky, drawn once, behind the step card.
  function prepSky(dlg) {
    if (!prep) { prep = makeSky('prep'); prep.orb.className = 'cd-orb cd-' + arc().body; }
    if (prep.el.parentElement !== dlg) dlg.prepend(prep.el);
    aim(prep);
    requestAnimationFrame(() => {
      place(prep, dlg);
      play(prep.orb, [{opacity: 0, transform: 'translateY(60px)'}, {opacity: 1, transform: 'none'}], {duration: 1100});
      play($('.now', dlg), [{opacity: 0, transform: 'translateY(22px)'}, {opacity: 1, transform: 'none'}], {duration: 520, delay: 120});
    });
  }

  function init() {
    main = makeSky('page');
    document.body.prepend(main.el);
    if (!still()) { root.classList.add('cd-arrive'); requestAnimationFrame(slowAll); later(() => root.classList.remove('cd-arrive'), 1900); }
    paint(); size();
    const view = document.getElementById('view');
    if (view) new MutationObserver(resize).observe(view, {childList: true});
    window.addEventListener('resize', () => { resize(); glide(true); });
    if (document.fonts) document.fonts.ready.then(() => { resize(); glide(true); });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(document.body);
    setInterval(() => { if (!document.hidden) { paint(); resize(); } }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { paint(); resize(); } });
    window.addEventListener('chef:saved', onSaved);
    document.addEventListener('chef:page', () => { enterPage(); });
    const bar = $('.tabbar');
    if (bar) { glide(true); new MutationObserver(() => glide(false)).observe(bar, {attributes: true, subtree: true, attributeFilter: ['aria-current']}); }
    const dlg = document.getElementById('prepmode');
    if (dlg) new MutationObserver(() => { if (dlg.open) prepSky(dlg); }).observe(dlg, {attributes: true, attributeFilter: ['open']});
    window.ChefDaylight.moment = moment;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

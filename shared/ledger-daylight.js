/* Life Ledger in Daylight, the look The Herald, Meridian and The Forge share. A sky
   behind the top of each page follows the real time of day (morning, day, evening,
   night). Cards follow the Appearance setting: paper in light, night glass in dark.
   Visual only: this file never reads or writes Ledger records, and it writes nothing
   to storage. Loaded in <head> straight after the HUD stylesheet, which it switches off.
   ?look=hud shows the older HUD look; ?sky=18 and ?card=dark preview a phase or material. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'life-ledger' || window.LedgerDaylight) return;
  const asked = new URLSearchParams(location.search).get('look');
  const look = asked === 'hud' ? 'hud' : 'daylight';
  root.dataset.ledgerLook = look;
  window.LedgerDaylight = {look};
  if (look !== 'daylight') return;
  // Preview only: ?card=dark or ?card=light shows that material without touching the saved Appearance.
  const card = new URLSearchParams(location.search).get('card');
  if (card === 'dark' || card === 'light') { const hold = () => { if (root.dataset.atlasTheme !== card) root.dataset.atlasTheme = card; }; hold(); window.addEventListener('atlas:appearance', hold); new MutationObserver(hold).observe(root, {attributes: true, attributeFilter: ['data-atlas-theme']}); }
  const at = new URLSearchParams(location.search).get('sky');
  for (const l of document.querySelectorAll('link[rel="stylesheet"]')) if (/\/hud-core\.css/.test(l.getAttribute('href') || '')) l.disabled = true;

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

  const NS = 'http://www.w3.org/2000/svg';
  const W = 400, HH = 200;
  // A seeded ridge line, so the hills never move between visits. Drawn in a 400 by 200
  // box that stretches to the page width, so the hills keep their height on any screen.
  function ridge(y, amp, seed, step) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pts = []; for (let x = -20; x <= W + 40; x += step) pts.push([x, y - r() * amp]);
    let d = `M-20 ${HH}V${y}`;
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1]; d += `L${a} ${b.toFixed(1)}Q${a} ${b.toFixed(1)} ${(a + c) / 2} ${((b + e) / 2).toFixed(1)}`; }
    return d + `L${W + 40} ${HH}Z`;
  }
  function wave(y, amp, ph, k) {
    let d = `M-20 ${HH}V${y}`;
    for (let x = -20; x <= W + 20; x += 8) d += `L${x} ${(y - amp * (Math.sin(x / k + ph) + .45 * Math.sin(x / (k * .43) + ph * 2.1))).toFixed(1)}`;
    return d + `L${W + 20} ${HH}Z`;
  }
  const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const STARS = (() => { const r = seeded(7); let out = ''; for (let i = 0; i < 70; i++) out += `<circle cx="${(r() * 800).toFixed(1)}" cy="${(r() * 260).toFixed(1)}" r="${(.5 + r() * 1.1).toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; return out; })();
  const TREES = (() => { const r = seeded(3); let out = ''; for (let i = 0; i < 34; i++) { const x = r() * W, y = HH - 20 + r() * 10, h = 7 + r() * 13; out += `M${x.toFixed(1)} ${(y - h).toFixed(1)}l${(h * .2).toFixed(1)} ${h.toFixed(1)}h${(-h * .4).toFixed(1)}z`; } return out; })();
  const HILLS = `<path d="${ridge(92, 64, 9, 34)}" fill="var(--ld-h1)"/><path d="${wave(116, 11, 1.1, 46)}" fill="var(--ld-h2)"/>` +
    `<rect y="40" width="${W}" height="110" fill="url(#ld-mist)"/><path d="${wave(144, 12, 3, 60)}" fill="var(--ld-h3)"/>` +
    `<path d="${wave(170, 9, 5, 70)}" fill="var(--ld-h4)"/><path d="${TREES}" fill="var(--ld-ground)"/><path d="${wave(190, 5, 2, 80)}" fill="var(--ld-ground)"/>`;

  let sky = null, orb = null, last = '';
  function build() {
    sky = document.createElement('div');
    sky.className = 'ld-sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML =
      `<svg class="ld-air" viewBox="0 0 800 260" preserveAspectRatio="xMidYMin slice" focusable="false"><defs><filter id="ld-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter></defs>` +
      `<g class="ld-stars" fill="#fff">${STARS}</g><g class="ld-clouds" fill="#fff" filter="url(#ld-soft)"><ellipse cx="150" cy="110" rx="150" ry="9"/><ellipse cx="560" cy="80" rx="190" ry="10"/><ellipse cx="400" cy="190" rx="230" ry="11"/></g></svg>` +
      `<i class="ld-orb"></i>` +
      `<svg class="ld-hills" viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="ld-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ld-s2)" stop-opacity="0"/><stop offset="1" stop-color="var(--ld-s2)" stop-opacity=".45"/></linearGradient></defs>${HILLS}</svg>`;
    orb = sky.querySelector('.ld-orb');
  }
  function paint() {
    const now = new Date();
    if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now);
    root.dataset.ledgerSky = p.phase;
    // The sun crosses from sunrise to sunset; the moon crosses the night.
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise), into = ((p.h - p.set + 24) % 24); t = into / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(-.04, Math.min(1.04, t));
    const x = 8 + t * 84, y = 34 + (1 - Math.sin(Math.PI * Math.max(0, Math.min(1, t)))) * 150;
    const key = p.phase + body + x.toFixed(1) + ':' + y.toFixed(0);
    if (key === last) return;
    last = key;
    orb.className = 'ld-orb ld-' + body;
    ideal = {x, y};
    place();
  }
  // On Today the sky reaches just past the opening card, so the habit card below sits
  // on the ground. On the other pages the first card rests on the hills.
  /* The sun or moon never sits behind the app name or the buttons at the top, and it keeps
     clear of the other words on the sky where a spot close to its path allows. */
  let ideal = null;
  function place() {
    if (!ideal || !sky.isConnected) return;
    const W = sky.clientWidth || innerWidth, H = sky.offsetHeight || 420, R = 22, top = sky.getBoundingClientRect().top;
    const boxes = [], range = document.createRange();
    const add = (q, bar) => { if (q.width > 2 && q.height > 2 && q.top - top < H) boxes.push([q.left, q.top - top, q.right, q.bottom - top, bar]); };
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {acceptNode(n) {
      if (n.nodeType === 3) return n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      if (n === sky || n.hidden || /^(SCRIPT|STYLE|TEMPLATE|DIALOG)$/.test(n.tagName)) return NodeFilter.FILTER_REJECT;
      if (n.getBoundingClientRect().top - top > H && getComputedStyle(n).position === 'static') return NodeFilter.FILTER_REJECT;
      return /^(BUTTON|A|IMG|INPUT|SELECT|svg)$/.test(n.tagName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.nodeType === 3 ? n.parentElement : n, bar = !!(el && el.closest('.appbar'));
      if (n.nodeType === 3) { range.selectNodeContents(n); for (const q of range.getClientRects()) add(q, bar); }
      else add(n.getBoundingClientRect(), bar);
    }
    const cx = ideal.x / 100 * W, cy = ideal.y;
    const near = (list, reach) => {
      let best = null, cost = Infinity;
      for (let dy = -reach; dy <= reach; dy += 2) for (let k = -6; k <= 6; k++) {
        const x = cx + k * W * .04, y = cy + dy, d = Math.hypot(x - cx, dy);
        if (d >= cost || x < R || x > W - R || y < R || y > H - 40) continue;
        if (!list.some(b => x + R > b[0] && x - R < b[2] && y + R > b[1] && y - R < b[3])) { best = [x, y]; cost = d; }
      }
      return best;
    };
    const [x, y] = near(boxes, 120) || near(boxes.filter(b => b[4]), 200) || [cx, cy];
    orb.style.left = (x / W * 100).toFixed(2) + '%';
    orb.style.top = y.toFixed(0) + 'px';
  }
  let sizing = 0;
  function size() {
    sizing = 0;
    const view = document.querySelector('#app .ledger-view:not([hidden]) .ledger-opening, #app .suite-settings-head');
    let bottom = 360;
    if (view && view.offsetHeight) bottom = view.getBoundingClientRect().bottom + window.scrollY + 36;
    else {
      const first = [...document.querySelectorAll('#app .ledger-view:not([hidden]) :is(.panel,.lt-card,.ledger-achievements>*)')].find(n => n.offsetHeight);
      if (first) bottom = first.getBoundingClientRect().top + window.scrollY + 150;
    }
    const h = Math.max(300, Math.round(bottom));
    if (sky.style.height !== h + 'px') sky.style.height = h + 'px';
    place();
  }
  const resize = () => { if (!sizing) sizing = requestAnimationFrame(size); };
  function init() {
    build();
    document.body.prepend(sky);
    // Arrival motion plays once per visit; redraws never replay it.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.add('ld-arrive'); setTimeout(() => root.classList.remove('ld-arrive'), 1800); }
    paint(); size();
    const app = document.getElementById('app');
    if (app) new MutationObserver(resize).observe(app, {childList: true});
    new MutationObserver(resize).observe(root, {attributes: true, attributeFilter: ['data-ledger-view']});
    window.addEventListener('resize', resize);
    if (document.fonts) document.fonts.ready.then(resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(document.body);
    setInterval(() => { if (!document.hidden) paint(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

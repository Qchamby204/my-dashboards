/* The Forge in Daylight. A sky behind the opening card follows the real time of day
   (morning, day, evening, night), the way The Herald and Meridian do. Cards follow the
   Appearance setting: paper in light, night glass in dark. Visual only: this file never
   reads or writes Forge records, and it writes nothing to storage.
   Loaded in <head> straight after the HUD stylesheets, which it switches off. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'workout-forge' || window.ForgeDaylight) return;
  const asked = new URLSearchParams(location.search).get('look');
  const look = asked === 'hud' || asked === 'daylight' ? asked : 'hud';
  root.dataset.forgeLook = look;
  window.ForgeDaylight = {look};
  if (look !== 'daylight') return;
  // Preview only: ?card=dark or ?card=light shows that material without touching the saved Appearance.
  const card = new URLSearchParams(location.search).get('card');
  if (card === 'dark' || card === 'light') { const hold = () => { if (root.dataset.atlasTheme !== card) root.dataset.atlasTheme = card; }; hold(); window.addEventListener('atlas:appearance', hold); new MutationObserver(hold).observe(root, {attributes: true, attributeFilter: ['data-atlas-theme']}); }
  const at = new URLSearchParams(location.search).get('sky');
  for (const l of document.querySelectorAll('link[rel="stylesheet"][href*="hud-core.css?v=18c2c76539f4"],link[rel="stylesheet"][href*="forge-hud.css?v=9e33f794fd18"]')) l.disabled = true;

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
  const W = 400, H = 440;
  // A seeded ridge line, so the hills never move between visits.
  function ridge(y, amp, seed, step) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pts = []; for (let x = -20; x <= W + 40; x += step) pts.push([x, y - r() * amp]);
    let d = `M-20 ${H}V${y}`;
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1]; d += `L${a} ${b.toFixed(1)}Q${a} ${b.toFixed(1)} ${(a + c) / 2} ${((b + e) / 2).toFixed(1)}`; }
    return d + `L${W + 40} ${H}Z`;
  }
  function wave(y, amp, ph, k) {
    let d = `M-20 ${H}V${y}`;
    for (let x = -20; x <= W + 20; x += 8) d += `L${x} ${(y - amp * (Math.sin(x / k + ph) + .45 * Math.sin(x / (k * .43) + ph * 2.1))).toFixed(1)}`;
    return d + `L${W + 20} ${H}Z`;
  }
  function stars() {
    let s = 7, out = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * 230, z = .4 + r() * 1.1; out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${z.toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; }
    return out;
  }
  const STARS = stars();
  // Trees along the near ridge, small and dark.
  const TREES = (() => { let s = 3, out = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) { const x = r() * W, y = H - 26 + r() * 12, h = 8 + r() * 15; out += `M${x.toFixed(1)} ${(y - h).toFixed(1)}l${(h * .28).toFixed(1)} ${h.toFixed(1)}h${(-h * .56).toFixed(1)}z`; } return out; })();

  let sky = null, svg = null, last = '';
  function paint() {
    const now = new Date();
    if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now);
    root.dataset.forgeSky = p.phase;
    // The sun crosses from sunrise to sunset; the moon crosses the night.
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise), into = ((p.h - p.set + 24) % 24); t = into / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(-.08, Math.min(1.08, t));
    const cx = 40 + t * (W - 80), cy = 250 - Math.sin(Math.PI * Math.max(0, Math.min(1, t))) * 170;
    const key = p.phase + Math.round(cx) + ':' + Math.round(cy);
    if (key === last) return;
    last = key;
    svg.innerHTML =
      `<defs><linearGradient id="fd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fd-s0)"/><stop offset=".38" stop-color="var(--fd-s1)"/><stop offset=".62" stop-color="var(--fd-s2)"/><stop offset=".8" stop-color="var(--fd-s3)"/></linearGradient>` +
      `<filter id="fd-blur" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="22"/></filter><filter id="fd-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter>` +
      `<linearGradient id="fd-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fd-s2)" stop-opacity="0"/><stop offset="1" stop-color="var(--fd-s2)" stop-opacity=".45"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#fd-sky)"/>` +
      `<g class="fd-stars" fill="#fff">${STARS}</g>` +
      `<g class="fd-clouds" fill="#fff" filter="url(#fd-soft)"><ellipse cx="80" cy="120" rx="90" ry="8"/><ellipse cx="300" cy="92" rx="110" ry="9"/><ellipse cx="210" cy="190" rx="130" ry="10"/></g>` +
      `<circle class="fd-glow" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${body === 'sun' ? 62 : 40}" filter="url(#fd-blur)"/>` +
      `<circle class="fd-${body}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${body === 'sun' ? 19 : 12}"/>` +
      `<path d="${ridge(318, 66, 9, 34)}" fill="var(--fd-h1)"/>` +
      `<path d="${wave(344, 12, 1.1, 46)}" fill="var(--fd-h2)"/>` +
      `<rect y="270" width="${W}" height="120" fill="url(#fd-mist)"/>` +
      `<path d="${wave(374, 13, 3, 60)}" fill="var(--fd-h3)"/>` +
      `<path d="${wave(404, 10, 5, 70)}" fill="var(--fd-h4)"/>` +
      `<path d="${TREES}" fill="var(--fd-ground)"/>` +
      `<path d="${wave(428, 6, 2, 80)}" fill="var(--fd-ground)"/>`;
  }
  // The sky reaches just past the opening card, so the page below sits on the ground.
  let sizing = 0;
  function size() {
    sizing = 0;
    const hero = document.querySelector('#app .fg-feature');
    const bottom = hero ? hero.getBoundingClientRect().bottom + window.scrollY : 360;
    const h = Math.max(300, Math.round(bottom + 36));
    if (sky.style.height !== h + 'px') sky.style.height = h + 'px';
  }
  const resize = () => { if (!sizing) sizing = requestAnimationFrame(size); };
  function init() {
    sky = document.createElement('div');
    sky.className = 'fd-sky';
    sky.setAttribute('aria-hidden', 'true');
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    svg.setAttribute('focusable', 'false');
    sky.append(svg);
    document.body.prepend(sky);
    paint(); size();
    const app = document.getElementById('app');
    if (app) new MutationObserver(resize).observe(app, {childList: true});
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(document.body);
    setInterval(() => { if (!document.hidden) paint(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

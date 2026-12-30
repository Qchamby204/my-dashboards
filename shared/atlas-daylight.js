/* Atlas in Daylight. The page is a sky that follows the real time of day over
   Winnipeg (morning, day, evening, night), the way Forge and Life Ledger do, and
   the map's sea takes its colour, with the sun's glint on the water. Cards follow
   the Appearance setting: paper in light, night glass in dark. Visual only: this
   file never reads or writes records or storage.
   Loaded in <head> after the Atlas stylesheets. ?look=chart shows the older paper
   chart; ?sky=18 and ?card=dark preview a phase or material. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'atlas-hub' || window.AtlasDaylight) return;
  const q = new URLSearchParams(location.search);
  const asked = q.get('look');
  const look = asked === 'chart' || asked === 'hud' ? 'chart' : 'daylight';
  root.dataset.atlasLook = look;
  window.AtlasDaylight = {look};
  if (look !== 'daylight') return;
  const card = q.get('card');
  if (card === 'dark' || card === 'light') { const hold = () => { if (root.dataset.atlasTheme !== card) root.dataset.atlasTheme = card; }; hold(); window.addEventListener('atlas:appearance', hold); new MutationObserver(hold).observe(root, {attributes: true, attributeFilter: ['data-atlas-theme']}); }
  const at = q.get('sky');

  /* Sun times for Winnipeg, close enough to set the sky (as in Forge). */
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
  const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const STARS = (() => { const r = seeded(11); let out = ''; for (let i = 0; i < 80; i++) out += `<circle cx="${(r() * 800).toFixed(1)}" cy="${(r() * 300).toFixed(1)}" r="${(.5 + r() * 1.1).toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; return out; })();

  let sky = null, orb = null, last = '';
  function build() {
    sky = document.createElement('div');
    sky.className = 'ad-sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML =
      `<svg class="ad-air" viewBox="0 0 800 300" preserveAspectRatio="xMidYMin slice" focusable="false"><defs><filter id="ad-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="9"/></filter></defs>` +
      `<g class="ad-stars" fill="#fff">${STARS}</g></svg>` +
      `<div class="ad-clouds"><svg viewBox="0 0 1600 300" preserveAspectRatio="none" focusable="false"><g fill="#fff" filter="url(#ad-soft)"><ellipse cx="180" cy="90" rx="170" ry="10"/><ellipse cx="620" cy="60" rx="210" ry="11"/><ellipse cx="980" cy="120" rx="190" ry="9"/><ellipse cx="1380" cy="80" rx="180" ry="10"/></g></svg></div>` +
      `<i class="ad-orb"></i><i class="ad-horizon"></i>`;
    orb = sky.querySelector('.ad-orb');
  }
  function paint() {
    const now = new Date();
    if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now);
    root.dataset.atlasSky = p.phase;
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise), into = ((p.h - p.set + 24) % 24); t = into / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(-.04, Math.min(1.04, t));
    const x = 8 + t * 84, lift = Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
    const key = p.phase + body + x.toFixed(1) + ':' + lift.toFixed(2);
    if (key === last) return;
    last = key;
    orb.className = 'ad-orb ad-' + body;
    orb.style.left = x.toFixed(2) + '%';
    // Height on the arc, from 0 (horizon) to 1 (top). The stylesheet maps it into
    // the band of sky that the header leaves open.
    root.style.setProperty('--ad-lift', lift.toFixed(3));
    root.style.setProperty('--ad-sun-x', x.toFixed(2) + '%');
    window.AtlasDaylight.sky = p.phase;
    window.dispatchEvent(new CustomEvent('atlas:sky', {detail: {sky: p.phase, x}}));
  }
  // The sky reaches past the top of the map (or the phone's first island card), so
  // the header sits on it and the page below rests on sand.
  let sizing = 0;
  function size() {
    sizing = 0;
    const phone = matchMedia('(max-width: 759px)').matches;
    const anchor = phone ? document.querySelector('#atlas-swipe .slide-map') : document.querySelector('#atlas-chart');
    let bottom = 360;
    if (anchor) { const r = anchor.getBoundingClientRect(); bottom = r.top + window.scrollY + (phone ? r.height * .55 : Math.min(r.height * .5, 380)); }
    const h = Math.max(280, Math.round(bottom));
    if (sky.style.height !== h + 'px') sky.style.height = h + 'px';
    const head = document.querySelector('#atlas .hub-header');
    if (head) root.style.setProperty('--ad-band', Math.max(70, Math.round(head.getBoundingClientRect().bottom + window.scrollY)) + 'px');
  }
  const resize = () => { if (!sizing) sizing = requestAnimationFrame(size); };
  function init() {
    build();
    document.body.prepend(sky);
    paint(); size();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(document.body);
    setInterval(() => { if (!document.hidden) paint(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
    // Once per visit, the sky and the sea come up from a little darker.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.webdriver) {
      root.classList.add('ad-arrive');
      setTimeout(() => root.classList.remove('ad-arrive'), 1400);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

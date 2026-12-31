/* The Hourglass in Daylight, the look Life Ledger, The Forge, Meridian and The Herald share.
   A sky behind the top of each page follows the real time of day (morning, day, evening,
   night). Cards follow the Appearance setting: paper in light, night glass in dark.
   Visual only: this file never reads or writes Hourglass records. The one thing it keeps is
   the day its last sky moment played, in hourglass:daylight-moment, so a moment shows once.
   Loaded in <head> straight after the HUD stylesheet, which it switches off.
   ?look=hud shows the older HUD look; ?sky=18 and ?card=dark preview a phase or material;
   ?moment=1 plays the sky moment. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'the-hourglass' || window.HourglassDaylight) return;
  const query = new URLSearchParams(location.search);
  const look = query.get('look') === 'hud' ? 'hud' : 'daylight';
  root.dataset.hourglassLook = look;
  window.HourglassDaylight = {look};
  if (look !== 'daylight') return;
  // Preview only: ?card=dark or ?card=light shows that material without touching the saved Appearance.
  const card = query.get('card');
  if (card === 'dark' || card === 'light') { const hold = () => { if (root.dataset.atlasTheme !== card) root.dataset.atlasTheme = card; }; hold(); window.addEventListener('atlas:appearance', hold); new MutationObserver(hold).observe(root, {attributes: true, attributeFilter: ['data-atlas-theme']}); }
  const at = query.get('sky');
  for (const l of document.querySelectorAll('link[rel="stylesheet"]')) if (/\/hud-core\.css/.test(l.getAttribute('href') || '')) l.disabled = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const automated = !!navigator.webdriver;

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
  // Dunes: long soft swells, the sand country the glass comes from.
  function wave(y, amp, ph, k) {
    let d = `M-20 ${HH}V${y}`;
    for (let x = -20; x <= W + 20; x += 8) d += `L${x} ${(y - amp * (Math.sin(x / k + ph) + .45 * Math.sin(x / (k * .43) + ph * 2.1))).toFixed(1)}`;
    return d + `L${W + 20} ${HH}Z`;
  }
  const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const STARS = (() => { const r = seeded(11); let out = ''; for (let i = 0; i < 72; i++) out += `<circle class="${i % 5 ? '' : 'hd-twinkle'}" style="--d:${(r() * 4).toFixed(2)}s" cx="${(r() * 800).toFixed(1)}" cy="${(r() * 250).toFixed(1)}" r="${(.5 + r() * 1.1).toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; return out; })();
  const HILLS = `<path d="${ridge(98, 54, 5, 38)}" fill="var(--hd-h1)"/><path d="${wave(120, 10, 2.3, 52)}" fill="var(--hd-h2)"/>` +
    `<rect y="40" width="${W}" height="110" fill="url(#hd-mist)"/><path d="${wave(148, 11, .7, 64)}" fill="var(--hd-h3)"/>` +
    `<path d="${wave(172, 8, 4.2, 74)}" fill="var(--hd-h4)"/><path d="${wave(190, 5, 1.4, 84)}" fill="var(--hd-ground)"/>`;

  let sky = null, orb = null, last = '', ideal = null;
  function build() {
    sky = document.createElement('div');
    sky.className = 'hd-sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML =
      `<svg class="hd-air" viewBox="0 0 800 260" preserveAspectRatio="xMidYMin slice" focusable="false"><defs><filter id="hd-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter></defs>` +
      `<g class="hd-stars" fill="#fff">${STARS}</g>` +
      `<g class="hd-clouds" fill="#fff" filter="url(#hd-soft)"><ellipse class="hd-cloud a" cx="150" cy="104" rx="150" ry="9"/><ellipse class="hd-cloud b" cx="560" cy="78" rx="190" ry="10"/><ellipse class="hd-cloud c" cx="400" cy="186" rx="230" ry="11"/></g></svg>` +
      `<i class="hd-falling"><b></b><b></b></i>` +
      `<i class="hd-orb"></i>` +
      `<svg class="hd-hills" viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="hd-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--hd-s2)" stop-opacity="0"/><stop offset="1" stop-color="var(--hd-s2)" stop-opacity=".45"/></linearGradient></defs>${HILLS}</svg>`;
    orb = sky.querySelector('.hd-orb');
  }
  function paint() {
    const now = new Date();
    if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now);
    if (root.dataset.hourglassSky !== p.phase) root.dataset.hourglassSky = p.phase;
    // The sun crosses from sunrise to sunset; the moon crosses the night.
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise), into = ((p.h - p.set + 24) % 24); t = into / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(-.04, Math.min(1.04, t));
    const x = 8 + t * 84, y = 34 + (1 - Math.sin(Math.PI * Math.max(0, Math.min(1, t)))) * 150;
    const key = p.phase + body + x.toFixed(1) + ':' + y.toFixed(0);
    if (key === last) return;
    last = key;
    orb.className = 'hd-orb hd-' + body;
    ideal = {x, y};
    place();
  }
  /* The sun or moon never sits behind the app name, the buttons at the top or the sand
     glass, and it keeps clear of the other words on the sky where a spot close to its
     path allows. */
  function place() {
    if (!ideal || !sky.isConnected) return;
    const Wd = sky.clientWidth || innerWidth, H = sky.offsetHeight || 420, R = 22, top = sky.getBoundingClientRect().top;
    const boxes = [], range = document.createRange();
    const add = (q, bar) => { if (q.width > 2 && q.height > 2 && q.top - top < H) boxes.push([q.left, q.top - top, q.right, q.bottom - top, bar]); };
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {acceptNode(n) {
      if (n.nodeType === 3) return n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      if (n === sky || n.hidden || /^(SCRIPT|STYLE|TEMPLATE|DIALOG)$/.test(n.tagName)) return NodeFilter.FILTER_REJECT;
      if (n.classList?.contains('hourglass-title-art')) return NodeFilter.FILTER_ACCEPT;
      if (n.getBoundingClientRect().top - top > H && getComputedStyle(n).position === 'static') return NodeFilter.FILTER_REJECT;
      return /^(BUTTON|A|IMG|INPUT|SELECT|svg)$/.test(n.tagName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.nodeType === 3 ? n.parentElement : n, bar = !!(el && el.closest('.appbar,.hourglass-title-art'));
      if (n.nodeType === 3) { range.selectNodeContents(n); for (const q of range.getClientRects()) add(q, bar); }
      else if (n.classList?.contains('hourglass-title-art')) { const q = n.getBoundingClientRect(); add({left: q.left - 14, right: q.right + 14, top: q.top - 14, bottom: q.bottom + 14, width: q.width + 28, height: q.height + 28}, bar); }
      else add(n.getBoundingClientRect(), bar);
    }
    const cx = ideal.x / 100 * Wd, cy = ideal.y;
    const near = (list, reach, wide = 6) => {
      let best = null, cost = Infinity;
      for (let dy = -reach; dy <= reach; dy += 2) for (let k = -wide; k <= wide; k++) {
        const x = cx + k * Wd * .04, y = cy + dy, d = Math.hypot(x - cx, dy);
        if (d >= cost || x < R || x > Wd - R || y < R || y > H - 40) continue;
        if (!list.some(b => x + R > b[0] && x - R < b[2] && y + R > b[1] && y - R < b[3])) { best = [x, y]; cost = d; }
      }
      return best;
    };
    // Close to its path first; then anywhere on the sky clear of words; only then clear of the bar alone.
    const [x, y] = near(boxes, 120) || near(boxes, 260, 24) || near(boxes.filter(b => b[4]), 200) || [cx, cy];
    const left = (x / Wd * 100).toFixed(2) + '%', tp = y.toFixed(0) + 'px';
    if (orb.style.left !== left) orb.style.left = left;
    if (orb.style.top !== tp) orb.style.top = tp;
  }
  /* On Weeks your place in life sits on the sky under the title: the week you are in, the share
     lived, and one bar of your life in its three parts (lived, building, free). It copies what the
     page's own card shows and is hidden from screen readers, which read the card. */
  const num = t => Number(String(t || '').replace(/[^\d.]/g, '')) || 0;
  function stat() {
    const app = document.getElementById('app'), opening = app?.querySelector(':scope>.hourglass-opening'), card = app?.querySelector('.hgx-life');
    let box = app?.querySelector(':scope>.hd-stat');
    if (!opening || !card || opening.dataset.opening !== 'weeks') { if (box) box.remove(); root.classList.remove('hd-has-stat'); return; }
    const title = card.querySelector('#hgx-life-title'), pct = card.querySelector('.hgx-pct strong'), parts = [...card.querySelectorAll('.hgx-band-key b')].map(b => num(b.textContent)), age = (card.querySelector('.hgx-year span')?.textContent || '').match(/Age\s+\d+/i);
    if (!title || !pct) return;
    const week = (title.firstChild?.textContent || title.textContent).trim(), of = title.querySelector('.hgx-of')?.textContent.trim() || '';
    const sum = parts.reduce((a, b) => a + b, 0) || 1;
    const sig = [week, of, pct.textContent, parts.join(','), age?.[0] || ''].join('|');
    if (!box) { box = document.createElement('div'); box.className = 'hd-stat'; box.setAttribute('aria-hidden', 'true'); opening.after(box); }
    else if (box.previousElementSibling !== opening) opening.after(box);
    root.classList.add('hd-has-stat');
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = '<div class="hd-stat-top"><strong></strong><span class="hd-of"></span><b class="hd-pct"></b></div><div class="hd-life"><i class="lived"></i><i class="build"></i><i class="free"></i></div><div class="hd-stat-foot"><span></span><span></span></div>';
    // Each character of the week rises into place on arrival, one after another. The figure is
    // always the true one: nothing counts or scrambles.
    const strong = box.querySelector('strong');
    [...week].forEach((ch, n) => { const c = document.createElement('span'); c.className = 'hd-ch'; c.style.setProperty('--i', n); c.textContent = ch; strong.append(c); });
    box.querySelector('.hd-of').textContent = of;
    box.querySelector('.hd-pct').textContent = pct.textContent.trim() + ' lived';
    const bars = box.querySelectorAll('.hd-life i');
    parts.slice(0, 3).forEach((v, n) => bars[n].style.flexGrow = String(v / sum));
    const foot = box.querySelectorAll('.hd-stat-foot span');
    foot[0].textContent = age ? age[0] + ' now' : '';
    foot[1].textContent = parts[2] ? parts[2].toLocaleString('en-CA') + ' free weeks after work' : '';
  }

  /* The sand glass gets frosted bulbs and a highlight, drawn behind the sand. The glass itself is
     shared/hourglass-sand.js's; this only adds two paths to it, once. */
  const SVGNS = 'http://www.w3.org/2000/svg';
  function frost() {
    for (const svg of document.querySelectorAll('#app .hourglass-opening .hg-sand>svg:not([data-frost])')) {
      svg.dataset.frost = '1';
      const bulb = document.createElementNS(SVGNS, 'path');
      bulb.setAttribute('d', 'M94 30V46C94 79 136 88 136 110C136 132 94 141 94 174V190H186V174C186 141 144 132 144 110C144 88 186 79 186 46V30Z');
      bulb.setAttribute('class', 'hd-frost');
      const shine = document.createElementNS(SVGNS, 'path');
      shine.setAttribute('d', 'M103 40V50C103 72 122 84 130 100M103 180V170C103 150 118 138 128 124');
      shine.setAttribute('class', 'hd-shine');
      const defs = svg.querySelector('defs');
      (defs ? defs.nextSibling : svg.firstChild) ? svg.insertBefore(bulb, defs ? defs.nextSibling : svg.firstChild) : svg.append(bulb);
      svg.append(shine);
    }
  }

  /* Your life as one day, behind the wheel: the sky there follows the age the time rail shows.
     Birth is dawn, mid life is noon, the late sixties are golden afternoon, the late seventies
     are sunset and 95 is night. It reads the rail's own aria-valuenow, so it moves with a drag,
     a tap, a key or the wheel's own glide, and it writes CSS variables only. */
  const DAY = [[0, '#8e8fc4', '#f4b49a'], [.1, '#86b3e2', '#f7d4ae'], [.42, '#5f9fe0', '#cde5f6'], [.68, '#7ba5d6', '#f6d29a'], [.8, '#59609c', '#f0956f'], [.9, '#2e3268', '#9a6389'], [1, '#101b3a', '#2a3460']];
  const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => 'rgb(' + rgbOf(a).map((v, i) => Math.round(v + (rgbOf(b)[i] - v) * k)).join(',') + ')';
  const watched = new WeakSet();
  function lifeDay(rail) {
    const box = rail.closest('.hgx-grid-box');
    if (!box) return;
    const max = +rail.getAttribute('aria-valuemax') || 95, t = Math.max(0, Math.min(1, (+rail.getAttribute('aria-valuenow') || 0) / max));
    let i = 0; while (i < DAY.length - 2 && t > DAY[i + 1][0]) i++;
    const [t0, top0, low0] = DAY[i], [t1, top1, low1] = DAY[i + 1], k = (t - t0) / ((t1 - t0) || 1);
    // The sun climbs from the left at birth, is highest at noon and sets on the right by about 82;
    // the moon takes the night after it.
    const d = Math.min(1, t / .82), moon = t > .84;
    const x = moon ? 20 + (t - .84) / .16 * 30 : 10 + d * 80, y = moon ? 16 : 10 + (1 - Math.sin(Math.PI * d)) * 30;
    box.style.setProperty('--hd-day-top', mix(top0, top1, k));
    box.style.setProperty('--hd-day-low', mix(low0, low1, k));
    box.style.setProperty('--hd-day-x', x.toFixed(1));
    box.style.setProperty('--hd-day-y', y.toFixed(1));
    box.dataset.hdDay = moon ? 'night' : t > .74 ? 'dusk' : t < .08 ? 'dawn' : 'day';
  }
  function lifeSky() {
    const rail = document.querySelector('#app #hgxRail');
    if (!rail || watched.has(rail)) return;
    watched.add(rail);
    lifeDay(rail);
    new MutationObserver(() => lifeDay(rail)).observe(rail, {attributes: true, attributeFilter: ['aria-valuenow']});
  }
  /* More grains in the glass, each on its own line and pace, landing in a small puff on the heap.
     They join the glass's own falling grains, so they stop when the glass stops. */
  function grains() {
    for (const fall of document.querySelectorAll('#app .hourglass-opening .hg-sand-falling:not([data-grains])')) {
      fall.dataset.grains = '1';
      for (let i = 0; i < 8; i++) fall.append(document.createElement('i'));
      const puff = document.createElement('b'); puff.className = 'hd-puff'; fall.append(puff);
    }
  }

  /* Your life clock: a life of your planning age read as one day, birth at 6 AM and that age at
     midnight, the same day the sky behind the wheel shows. Reckoning gets an arc across its sky
     pane with a sun at your place; each mark in Ahead of you gets its time. Read only: it asks
     the page's own ageNow(), healthyAge(), birthDate() and lifeMarks(). */
  const clockAt = (age, H) => {
    const m = Math.round(360 + Math.max(0, Math.min(1, age / H)) * 1080), hh = Math.floor(m / 60) % 24, mm = m % 60;
    if (m >= 1440) return 'Midnight';
    return (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' AM' : ' PM');
  };
  const ARC = 'M18 104A132 88 0 0 1 282 104';
  function lifeClock() {
    let H, a;
    try { H = healthyAge(); a = ageNow(); } catch { return; }
    if (!(H > 0) || !(a >= 0)) return;
    const hero = document.querySelector('#app .hgr-hero');
    if (hero) {
      const f = Math.max(0, Math.min(1, a / H)), time = clockAt(a, H), sig = time + '|' + H;
      let box = hero.querySelector(':scope>.hd-clock');
      if (!box) { box = document.createElement('div'); box.className = 'hd-clock'; box.setAttribute('role', 'img'); hero.append(box); }
      if (box.dataset.sig !== sig) {
        box.dataset.sig = sig;
        box.setAttribute('aria-label', 'Your life clock reads ' + time + '. Birth is 6 AM and age ' + H + ' is midnight.');
        const x = 150 - 132 * Math.cos(Math.PI * f), y = 104 - 88 * Math.sin(Math.PI * f);
        box.style.setProperty('--hd-f', f.toFixed(4));
        box.innerHTML = '<svg viewBox="0 0 300 118" aria-hidden="true" focusable="false"><defs><linearGradient id="hd-clock-g" x1="0" x2="1"><stop offset="0" stop-color="#ffc7a6"/><stop offset=".5" stop-color="#fff1c9"/><stop offset="1" stop-color="#ffb070"/></linearGradient></defs>' +
          '<path class="hd-clock-track" d="' + ARC + '" pathLength="1"/><path class="hd-clock-lived" d="' + ARC + '" pathLength="1" style="stroke-dasharray:' + f.toFixed(4) + ' 1"/>' +
          '<circle class="hd-clock-halo" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="16"/><circle class="hd-clock-sun" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7"/>' +
          '<line class="hd-clock-ground" x1="6" x2="294" y1="104" y2="104"/></svg>' +
          '<div class="hd-clock-read" aria-hidden="true"><small>Your life clock</small><strong></strong></div>' +
          '<div class="hd-clock-ends" aria-hidden="true"><span>6 AM · birth</span><span>Midnight · ' + H + '</span></div>';
        box.querySelector('strong').textContent = time;
      }
    }
    const list = document.querySelectorAll('#app .hgx-tl>li:not([data-clock])');
    if (!list.length) return;
    let marks = [], born;
    try { marks = lifeMarks(); born = birthDate().getTime(); } catch { return; }
    for (const li of list) {
      const label = li.querySelector('.hgx-tl-main strong')?.textContent, line = li.querySelector('.hgx-tl-main span');
      if (!label || !line) continue;
      const when = line.textContent.split(' · ')[0];
      const m = marks.find(k => k.label === label && k.d && typeof niceDate === 'function' && niceDate(k.d) === when);
      li.dataset.clock = m ? '1' : '0';
      if (!m) continue;
      const c = document.createElement('span'); c.className = 'hd-tl-clock';
      c.textContent = clockAt((m.d.getTime() - born) / (DAYS_YR * MS_DAY), H);
      const said = document.createElement('span'); said.className = 'hd-said'; said.textContent = ' on your life clock'; c.append(said);
      line.after(c);
    }
  }
  /* Tap the glass to turn it over: it glows, flips and settles, the way it does when a week turns.
     It is play only: the sand still shows the true week, and nothing is saved. */
  function tapGlass() {
    for (const g of document.querySelectorAll('#app .hourglass-opening .hg-sand:not([data-tap])')) {
      g.dataset.tap = '1';
      g.addEventListener('click', () => {
        if (g.dataset.turn) return;
        if (reduce.matches) { g.dataset.turn = 'still'; setTimeout(() => { if (g.dataset.turn === 'still') delete g.dataset.turn; }, 1200); return; }
        g.dataset.turn = 'glow';
        setTimeout(() => { if (g.dataset.turn === 'glow') g.dataset.turn = 'flip'; }, 450);
        setTimeout(() => { if (g.dataset.turn === 'flip') g.dataset.turn = 'after'; }, 1250);
        setTimeout(() => { if (g.dataset.turn === 'after') delete g.dataset.turn; }, 2250);
      });
    }
  }

  // The sky reaches past the title card, so the first card on each page rests on the dunes.
  let sizing = 0;
  function size() {
    sizing = 0;
    stat(); frost(); grains(); lifeSky(); lifeClock(); tapGlass();
    const settings = document.querySelector('.suite-settings-sheet:not([hidden]) .suite-settings-head');
    const opening = document.querySelector('#app .hourglass-opening');
    // Reckoning's count of days sits on the sky too; the next card rests on the dunes below it.
    const onSky = document.querySelector('#app :is(.hd-stat,.hgr-hero,#hourglass-climb-content>#hgxAnswer)');
    let bottom = 380;
    if (onSky && onSky.offsetHeight) bottom = onSky.getBoundingClientRect().bottom + window.scrollY + 110;
    else if (opening && opening.offsetHeight) bottom = opening.getBoundingClientRect().bottom + window.scrollY + 120;
    else if (settings) bottom = settings.getBoundingClientRect().bottom + window.scrollY + 60;
    const h = Math.max(320, Math.round(bottom));
    if (sky.style.height !== h + 'px') sky.style.height = h + 'px';
    place();
  }
  const resize = () => { if (!sizing) sizing = requestAnimationFrame(size); };

  /* A sky moment, once a day: on your birthday, on a day that holds one of your marks, or on
     the anniversary of a milestone behind you. The sky brightens, sand rises like sparks and a
     tag names the day. It closes on a tap, Escape or by itself. Silent, no confetti. Reduced
     motion shows the same tag still. Read only: it asks the page's own lifeMarks(). */
  const MOMENT = 'hourglass:daylight-moment';
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const same = (a, b) => a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  function today() {
    const now = new Date();
    try {
      const marks = typeof lifeMarks === 'function' ? lifeMarks() : [];
      const on = marks.find(m => m.d && ymd(m.d) === ymd(now));
      if (on) return {kicker: 'Today', title: on.label, icon: on.icon || ''};
      const born = typeof birthDate === 'function' ? birthDate() : null;
      if (born && same(born, now) && now > born) { const age = now.getFullYear() - born.getFullYear(); return {kicker: 'Happy birthday', title: 'Age ' + age + ' starts today', icon: ''}; }
      const past = marks.filter(m => m.kind === 'mile' && m.d && m.d < now && same(m.d, now) && now.getFullYear() > m.d.getFullYear());
      if (past.length) { const m = past[0], n = now.getFullYear() - m.d.getFullYear(); return {kicker: n + (n === 1 ? ' year' : ' years') + ' ago today', title: m.label, icon: m.icon || ''}; }
    } catch {}
    return null;
  }
  function moment(force) {
    if (document.querySelector('.hd-moment')) return;
    const m = today() || (force ? {kicker: 'Preview', title: 'A day worth marking', icon: '✨'} : null);
    if (!m) return;
    const day = ymd(new Date());
    if (!force) {
      if (automated) return;
      try { if (localStorage.getItem(MOMENT) === day) return; localStorage.setItem(MOMENT, day); } catch { return; }
    }
    const box = document.createElement('div');
    box.className = 'hd-moment';
    box.setAttribute('role', 'status');
    box.innerHTML = '<i class="hd-moment-wash"></i><i class="hd-moment-sparks"></i><div class="hd-moment-tag"><small></small><strong></strong></div>';
    const sparks = box.querySelector('.hd-moment-sparks');
    const r = seeded(day.length * 97 + new Date().getDate());
    for (let i = 0; i < 18; i++) { const s = document.createElement('b'); s.style.cssText = `--x:${(r() * 100).toFixed(1)}%;--d:${(r() * .9).toFixed(2)}s;--s:${(.6 + r() * .9).toFixed(2)}`; sparks.append(s); }
    box.querySelector('small').textContent = m.kicker;
    box.querySelector('strong').textContent = (m.icon ? m.icon + ' ' : '') + m.title;
    const close = () => { if (!box.isConnected || box.classList.contains('out')) return; box.classList.add('out'); setTimeout(() => box.remove(), 450); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); };
    box.addEventListener('click', close);
    document.addEventListener('keydown', key);
    document.body.append(box);
    root.classList.add('hd-celebrate');
    setTimeout(() => root.classList.remove('hd-celebrate'), 2600);
    setTimeout(close, reduce.matches ? 4200 : 4600);
  }

  function init() {
    build();
    document.body.prepend(sky);
    // Arrival motion plays once per visit; redraws never replay it.
    if (!reduce.matches && !automated) { root.classList.add('hd-arrive'); setTimeout(() => root.classList.remove('hd-arrive'), 2000); }
    paint(); size();
    const app = document.getElementById('app');
    if (app) new MutationObserver(resize).observe(app, {childList: true});
    window.addEventListener('resize', resize);
    if (document.fonts) document.fonts.ready.then(resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(document.body);
    setInterval(() => { if (!document.hidden) paint(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { paint(); moment(false); } });
    setTimeout(() => moment(query.get('moment') === '1'), reduce.matches || automated ? 300 : 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

/* The Library in Daylight, the look Life Ledger, Forge, Le Chef and The Hourglass share.
   A sky that follows the real time of day sits behind the top of each page, and your
   shelf stands on its horizon: every finished book is a spine in its topic's cloth, a
   book you are reading fills up as you read it, and on a topic page or the reading list
   the books still to come wait as outlines. Tap a spine to pull it out.
   On My understanding each idea you have saved is a star in the sky.
   Visual only: it reads the read-only window.LibraryShelf view and the page, and it never
   writes records or storage. Loaded in <head> straight after hud-core.css, which it
   switches off together with library-hud.css.
   ?look=hud shows the older HUD look; ?sky=18 and ?card=dark preview a phase or material;
   ?moment=1 previews the finished-book moment; ?moments=1 lets automated browsers see moments. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'library' || window.LibraryDaylight) return;
  const query = new URLSearchParams(location.search);
  const look = query.get('look') === 'hud' ? 'hud' : 'daylight';
  root.dataset.libraryLook = look;
  window.LibraryDaylight = {look};
  if (look !== 'daylight') return;
  const card = query.get('card');
  if (card === 'dark' || card === 'light') { const hold = () => { if (root.dataset.atlasTheme !== card) { root.dataset.atlasTheme = card; root.dataset.theme = card; } }; hold(); new MutationObserver(hold).observe(root, {attributes: true, attributeFilter: ['data-atlas-theme', 'data-theme']}); }
  const at = query.get('sky');
  for (const l of document.querySelectorAll('link[rel="stylesheet"]')) if (/\/(hud-core|library-hud)\.css/.test(l.getAttribute('href') || '')) l.disabled = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduce.matches;
  const robot = navigator.webdriver && query.get('moments') !== '1';

  /* Sun times for Winnipeg, close enough to set the sky (as in Forge and Life Ledger). */
  function sun(now) {
    const start = new Date(now.getFullYear(), 0, 1), day = (now - start) / 864e5;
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
  const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const W = 400, HH = 200;
  function wave(y, amp, ph, k) {
    let d = `M-20 ${HH}V${y}`;
    for (let x = -20; x <= W + 20; x += 8) d += `L${x} ${(y - amp * (Math.sin(x / k + ph) + .45 * Math.sin(x / (k * .43) + ph * 2.1))).toFixed(1)}`;
    return d + `L${W + 20} ${HH}Z`;
  }
  const STARS = (() => { const r = seeded(11); let out = ''; for (let i = 0; i < 80; i++) out += `<circle cx="${(r() * 800).toFixed(1)}" cy="${(r() * 300).toFixed(1)}" r="${(.5 + r() * 1.1).toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}" style="--tw:${(2 + r() * 4).toFixed(1)}s;--td:${(-r() * 6).toFixed(1)}s"/>`; return out; })();
  // Far hills only: the near horizon is your shelf.
  const HILLS = `<path d="${wave(118, 14, 1.4, 52)}" fill="var(--ly-h1)"/><rect y="70" width="${W}" height="110" fill="url(#ly-mist)"/>` +
    `<path d="${wave(150, 10, 3.2, 64)}" fill="var(--ly-h2)"/><path d="${wave(178, 6, 5, 80)}" fill="var(--ly-h3)"/>`;

  let sky = null, orb = null, air = null, last = '', ideal = null;
  function build() {
    sky = document.createElement('div');
    sky.className = 'ly-sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML =
      `<svg class="ly-air" viewBox="0 0 800 300" preserveAspectRatio="xMidYMin slice" focusable="false"><defs><filter id="ly-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter></defs>` +
      `<g class="ly-stars" fill="#fff">${STARS}</g><g class="ly-clouds" fill="#fff" filter="url(#ly-soft)"><ellipse cx="150" cy="120" rx="150" ry="9"/><ellipse cx="560" cy="84" rx="190" ry="10"/><ellipse cx="380" cy="210" rx="230" ry="11"/></g></svg>` +
      `<i class="ly-orb"></i><i class="ly-shoot"></i>` +
      `<svg class="ly-hills" viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="ly-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ly-s2)" stop-opacity="0"/><stop offset="1" stop-color="var(--ly-s2)" stop-opacity=".5"/></linearGradient></defs>${HILLS}</svg>`;
    orb = sky.querySelector('.ly-orb');
    air = sky.querySelector('.ly-air');
  }
  function paint() {
    const now = new Date();
    if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now);
    root.dataset.librarySky = p.phase;
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise), into = ((p.h - p.set + 24) % 24); t = into / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(-.04, Math.min(1.04, t));
    const x = 8 + t * 84, y = 30 + (1 - Math.sin(Math.PI * Math.max(0, Math.min(1, t)))) * 120;
    const key = p.phase + body + x.toFixed(1) + ':' + y.toFixed(0);
    if (key === last) return;
    last = key;
    orb.className = 'ly-orb ly-' + body;
    ideal = {x, y};
    place();
  }
  /* The sun or moon never sits behind the app name, the top buttons, the title or your
     shelf, and keeps clear of the other words on the sky where a nearby spot allows. */
  // The boxes of words, buttons and pictures on the sky, in sky coordinates.
  function skyBoxes() {
    const H = sky.offsetHeight || 420, rect = sky.getBoundingClientRect(), top = rect.top, left = rect.left;
    const boxes = [], range = document.createRange();
    const add = (q, bar) => { if (q.width > 2 && q.height > 2 && q.top - top < H) boxes.push([q.left - left - 6, q.top - top - 6, q.right - left + 6, q.bottom - top + 6, bar]); };
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {acceptNode(n) {
      if (n.nodeType === 3) return n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      if (n === sky || n.hidden || n.id === 'mobile-nav' || /^(SCRIPT|STYLE|TEMPLATE|DIALOG)$/.test(n.tagName)) return NodeFilter.FILTER_REJECT;
      if (n.classList?.contains('ly-card') || n.classList?.contains('ly-moment')) return NodeFilter.FILTER_REJECT;
      const r = n.getBoundingClientRect();
      if (r.top - top > H && getComputedStyle(n).position === 'static') return NodeFilter.FILTER_REJECT;
      if (n.classList?.contains('ly-shelf')) { add(r, true); return NodeFilter.FILTER_REJECT; }
      return /^(BUTTON|A|IMG|INPUT|SELECT|svg)$/.test(n.tagName) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.nodeType === 3 ? n.parentElement : n, bar = !!(el && el.closest('.topbar,.acc-tabs,h1'));
      if (n.nodeType === 3) { range.selectNodeContents(n); for (const q of range.getClientRects()) add(q, bar); }
      else add(n.getBoundingClientRect(), bar);
    }
    return boxes;
  }
  const hits = (list, x, y, R) => list.some(b => x + R > b[0] && x - R < b[2] && y + R > b[1] && y - R < b[3]);
  /* The sun or moon never sits behind the app name, the top buttons, the title or your
     shelf, and keeps clear of the other words on the sky where a nearby spot allows. */
  function place(boxes) {
    if (!ideal || !sky || !sky.isConnected) return;
    boxes = boxes || skyBoxes();
    const Wd = sky.clientWidth || innerWidth, H = sky.offsetHeight || 420, R = 24;
    const cx = ideal.x / 100 * Wd, cy = ideal.y;
    const near = (list, reach) => {
      let best = null, cost = Infinity;
      for (let dy = -reach; dy <= reach; dy += 2) for (let k = -10; k <= 10; k++) {
        const x = cx + k * Wd * .04, y = cy + dy, d = Math.hypot(x - cx, dy);
        if (d >= cost || x < R || x > Wd - R || y < R || y > H - 60) continue;
        if (!hits(list, x, y, R)) { best = [x, y]; cost = d; }
      }
      return best;
    };
    const [x, y] = near(boxes, 160) || near(boxes.filter(b => b[4]), 260) || [cx, Math.min(cy, 40)];
    orb.style.left = (x / Wd * 100).toFixed(2) + '%';
    orb.style.top = y.toFixed(0) + 'px';
    orbAt = [x, y];
  }
  let orbAt = [0, 0];

  /* ── The shelf ──────────────────────────────────────────────────────────── */
  // One cloth colour per topic, in priority-independent catalogue order.
  const CLOTH = ['#8a3a3f', '#2b5486', '#2f6d52', '#b07a2c', '#5e4385', '#22717c', '#94542e', '#3f5f93', '#6f7d31', '#93405f', '#4b5568', '#b4653d', '#2d625c', '#6d4d93', '#5f6977'];
  const shelfData = () => { try { return window.LibraryShelf?.books() || []; } catch { return []; } };
  const prettyDate = iso => { if (!iso) return ''; const d = new Date(iso.slice(0, 10) + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const hashOf = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  function viewOf() {
    const v = location.hash.replace(/^#/, '').split('/')[0];
    return ['topic', 'books', 'completed', 'reading-list', 'understanding'].includes(v) ? v : 'home';
  }
  function words(view, books) {
    const done = books.filter(b => b.status === 'done').length, reading = books.filter(b => b.status === 'reading').length;
    const left = books.filter(b => b.status !== 'done' && b.status !== 'skipped').reduce((n, b) => n + Math.max(0, (b.pages || 0) - (b.read || 0)), 0);
    const n = x => x.toLocaleString();
    if (view === 'topic') return [`${done} of ${books.length} read`, reading ? `${reading} open` : left ? `${n(left)} pages to go` : done === books.length && books.length ? 'Shelf complete' : ''];
    if (view === 'reading-list') return [books.length ? `${books.length} ${books.length === 1 ? 'book' : 'books'} lined up` : 'Nothing lined up yet', left ? `${n(left)} pages to go` : ''];
    return [done ? `${done} ${done === 1 ? 'book' : 'books'} finished` : 'Your shelf', reading ? `${reading} reading` : ''];
  }
  let shelf = null, shelfKey = '', firstShelf = true;
  const clothOf = b => {
    const base = CLOTH[(window.LibraryShelf?.topicIndex(b.topic) ?? hashOf(b.topic)) % CLOTH.length], tone = hashOf(b.id) % 5;
    // Books from one topic share a cloth, each a little lighter or deeper than the next.
    return tone === 2 ? base : `color-mix(in srgb, ${base}, ${tone < 2 ? '#000' : '#fff'} ${[18, 9, 0, 10, 20][tone]}%)`;
  };
  const shareOf = b => b.status === 'done' ? 1 : b.pages ? Math.max(.04, Math.min(1, b.read / b.pages)) : b.status === 'reading' ? .3 : 0;
  // A spine: height from the page count, width from the thickness, the title down the spine.
  function spineHTML(b, i, scale = 1) {
    const pages = b.pages || 260, h = Math.round((74 + Math.min(1, pages / 720) * 36 + (hashOf(b.id) % 9) - 4) * Math.min(1, scale + .15));
    const w = Math.max(9, Math.round((15 + Math.min(11, pages / 55)) * scale));
    const c = clothOf(b), p = shareOf(b);
    const state = b.status === 'done' ? 'done' : b.status === 'reading' ? 'reading' : 'waiting';
    const what = state === 'done' ? (b.completedAt ? 'finished ' + prettyDate(b.completedAt) : 'finished') : state === 'reading' ? (b.pages ? `page ${b.read} of ${b.pages}` : 'reading') : 'not started';
    const band = hashOf(b.id) % 3, lean = state === 'done' && hashOf(b.id) % 11 === 0 ? ' data-lean="1"' : '';
    return `<button type="button" class="ly-spine" data-state="${state}" data-band="${band}"${lean} data-id="${esc(b.id)}" aria-expanded="false" aria-label="${esc(b.title)}, ${esc(what)}" style="--h:${h}px;--w:${w}px;--c:${c};--p:${p.toFixed(3)};--i:${i}"><span class="ly-fill"></span>${w >= 13 ? `<span class="ly-title" aria-hidden="true">${esc(b.title)}</span>` : ''}${state === 'reading' ? '<span class="ly-ribbon"></span>' : ''}</button>`;
  }
  /* The shelf. Topics and All books keep your finished books in the order you finished them,
     with a small marker where each year starts and one before the books you are reading now.
     A long shelf scrolls sideways and opens at its newest end. */
  function shelfHTML(view, books) {
    const [a, b] = words(view, books), marks = view === 'home' || view === 'books';
    let out = '', year = '', now = false, i = 0;
    for (const x of books) {
      if (marks && x.status === 'done') { const y = (x.completedAt || '').slice(0, 4); if (y && y !== year) { year = y; out += `<span class="ly-mark" aria-hidden="true"><i>${y}</i></span>`; } }
      if (marks && x.status === 'reading' && !now) { now = true; out += `<span class="ly-mark ly-mark-now" aria-hidden="true"><i>Now</i></span>`; }
      out += spineHTML(x, i++);
    }
    const empty = !books.length ? Array.from({length: 7}, (_, k) => `<span class="ly-slot" style="--h:${78 + (k * 13) % 26}px;--w:18px;--i:${k}"></span>`).join('') : '';
    return `<div class="ly-shelf-words"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</div>` +
      `<div class="ly-row" data-start="${marks ? 'end' : 'start'}">${out}${empty}<span class="ly-bookend" aria-hidden="true"></span></div><span class="ly-plank" aria-hidden="true"></span>`;
  }
  /* Each topic card gets a small shelf of its own books under its numbers. */
  function paintMinis() {
    const cards = document.querySelectorAll('#main-content .topic-card');
    for (const card of cards) {
      const id = (card.getAttribute('href') || '').split('/')[1];
      if (!id) continue;
      let books = [];
      try { books = window.LibraryShelf?.books({view: 'topic', topic: id, subtopic: 'all'}) || []; } catch { books = []; }
      const key = books.map(b => b.status[0] + b.read).join('');
      let mini = card.querySelector(':scope>.ly-mini');
      if (mini && mini.dataset.key === key) continue;
      if (!mini) { mini = document.createElement('span'); mini.className = 'ly-mini'; mini.setAttribute('aria-hidden', 'true'); (card.querySelector('.topic-meta') || card.lastElementChild).after(mini); }
      mini.dataset.key = key;
      mini.innerHTML = books.slice(0, 40).map(x => `<i data-state="${x.status === 'done' ? 'done' : x.status === 'reading' ? 'reading' : 'waiting'}" style="--h:${Math.round(20 + Math.min(1, (x.pages || 260) / 720) * 14 + hashOf(x.id) % 4)}px;--c:${clothOf(x)};--p:${shareOf(x).toFixed(3)}"></i>`).join('') + '<b></b>';
    }
  }
  function hostFor(view) {
    const main = document.getElementById('main-content');
    if (!main || view === 'understanding') return null;
    return view === 'home' ? main.querySelector(':scope>.desk-stats') || main.querySelector(':scope>.library-opening') : main.querySelector(':scope>.library-opening, :scope>div>.library-opening');
  }
  function mountShelf() {
    const view = viewOf(), host = hostFor(view);
    root.dataset.libraryView = view;
    if (!host) { if (shelf) shelf.remove(); closeCard(); return; }
    const books = shelfData();
    const key = view + '|' + location.hash.split('/').slice(0, 3).join('/') + '|' + books.map(b => b.id + b.status[0] + b.read).join(',') + '|' + Math.round((host.clientWidth || 0) / 40);
    if (!shelf) { shelf = document.createElement('div'); shelf.className = 'ly-shelf'; shelf.setAttribute('role', 'group'); }
    if (key !== shelfKey) {
      const prev = shelfKey.split('|').slice(0, 2).join('|'), same = prev === key.split('|').slice(0, 2).join('|');
      shelfKey = key;
      shelf.innerHTML = shelfHTML(view, books);
      shelf.setAttribute('aria-label', 'Your shelf. ' + words(view, books).filter(Boolean).join(', '));
      if (!same && !firstShelf && !still()) { shelf.classList.remove('ly-in'); void shelf.offsetWidth; shelf.classList.add('ly-in'); }
      firstShelf = false;
      const row = shelf.querySelector('.ly-row');
      if (row && row.dataset.start === 'end') requestAnimationFrame(() => { row.scrollLeft = row.scrollWidth; });
      if (pendingNew && !moment) dropNew();
      if (pendingPages) growPages();
    }
    if (shelf.parentElement !== host) host.append(shelf);
  }

  /* Pull a book out: tap a spine and it slides up with its card above the shelf. */
  let cardEl = null, openSpine = null;
  function closeCard() {
    if (openSpine) { openSpine.classList.remove('ly-out'); openSpine.setAttribute('aria-expanded', 'false'); }
    openSpine = null;
    if (cardEl) { const c = cardEl; cardEl = null; c.classList.add('ly-going'); setTimeout(() => c.remove(), still() ? 0 : 180); }
  }
  function openCard(spine) {
    const same = spine === openSpine;
    closeCard();
    if (same) return;
    const b = shelfData().find(x => x.id === spine.dataset.id);
    if (!b) return;
    openSpine = spine; spine.classList.add('ly-out'); spine.setAttribute('aria-expanded', 'true');
    const status = b.status === 'done' ? (b.completedAt ? 'Finished ' + prettyDate(b.completedAt) : 'Finished') : b.status === 'reading' ? (b.pages ? `Page ${b.read.toLocaleString()} of ${b.pages.toLocaleString()} · ${Math.round(100 * b.read / b.pages)}%` : 'Reading now') : b.status === 'skipped' ? 'Skipped' : b.pages ? `Not started · ${b.pages.toLocaleString()} pages` : 'Not started';
    cardEl = document.createElement('div');
    cardEl.className = 'ly-card';
    cardEl.setAttribute('role', 'region');
    cardEl.setAttribute('aria-label', b.title);
    cardEl.style.setProperty('--c', getComputedStyle(spine).getPropertyValue('--c'));
    cardEl.innerHTML = `<span class="ly-card-topic">${esc(b.topicShort || 'Your library')}</span><strong>${esc(b.title)}</strong>${b.author ? `<span class="ly-card-author">${esc(b.author)}</span>` : ''}` +
      `<span class="ly-card-status" data-state="${spine.dataset.state}">${esc(status)}</span>${b.status === 'reading' && b.pages ? `<span class="ly-card-bar" style="--p:${(b.read / b.pages).toFixed(3)}"><i></i></span>` : ''}` +
      `${b.takeaway ? `<blockquote>${esc(b.takeaway)}</blockquote>` : ''}<button type="button" class="ly-card-open" data-action="notes" data-id="${esc(b.id)}">${b.status === 'done' ? (b.takeaway ? 'Revisit notes' : 'Add a takeaway') : 'Open notes'}</button>`;
    shelf.append(cardEl);
    const s = spine.getBoundingClientRect(), h = shelf.getBoundingClientRect(), cw = Math.min(280, h.width - 16);
    const left = Math.max(8, Math.min(h.width - cw - 8, s.left - h.left + s.width / 2 - cw / 2));
    cardEl.style.width = cw + 'px'; cardEl.style.left = left + 'px';
    cardEl.style.setProperty('--tip', (s.left - h.left + s.width / 2 - left).toFixed(0) + 'px');
  }
  document.addEventListener('click', e => {
    const spine = e.target.closest?.('.ly-spine');
    if (spine) { openCard(spine); return; }
    if (cardEl && !e.target.closest?.('.ly-card')) closeCard();
    else if (e.target.closest?.('.ly-card-open')) setTimeout(closeCard, 0);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cardEl) { const s = openSpine; closeCard(); s?.focus(); } });

  /* ── Ideas as stars on My understanding: each saved idea is a star placed in clear sky,
     joined to the one before by a faint line, in the order you saved them. ─────── */
  let ideasEl = null, ideasKey = '';
  function paintIdeas(boxes) {
    const ideas = viewOf() === 'understanding' ? (window.LibraryShelf?.ideas() || []) : [];
    const Wd = sky.clientWidth || innerWidth, H = sky.offsetHeight || 420;
    const key = ideas.map(i => i.key).join(',') + '|' + Wd + 'x' + H;
    if (key === ideasKey) return;
    ideasKey = key;
    if (!ideasEl) { ideasEl = document.createElementNS(NS, 'svg'); ideasEl.setAttribute('class', 'ly-ideas'); ideasEl.setAttribute('focusable', 'false'); sky.insertBefore(ideasEl, orb); }
    ideasEl.setAttribute('viewBox', `0 0 ${Wd} ${H}`);
    if (!ideas.length) { ideasEl.innerHTML = ''; return; }
    boxes = boxes || skyBoxes();
    const taken = [[orbAt[0] - 40, orbAt[1] - 40, orbAt[0] + 40, orbAt[1] + 40]], pts = [], R = 16;
    for (const idea of ideas.slice(-40)) {
      const r = seeded(hashOf(idea.key) || 5);
      let spot = null;
      for (let tries = 0; tries < 120 && !spot; tries++) {
        const x = 20 + r() * (Wd - 40), y = 70 + r() * Math.max(40, H - 200);
        if (!hits(boxes, x, y, R) && !hits(taken, x, y, R)) spot = [x, y];
      }
      if (!spot) continue;
      taken.push([spot[0] - 30, spot[1] - 30, spot[0] + 30, spot[1] + 30]);
      pts.push(spot);
    }
    ideasEl.innerHTML = (pts.length > 1 ? `<path class="ly-idea-line" d="M${pts.map(p => p.map(v => v.toFixed(0)).join(' ')).join('L')}"/>` : '') +
      pts.map(([x, y], i) => `<g class="ly-idea" style="--i:${i}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle r="10" class="ly-idea-halo"/><path d="M0-8L1.8-1.8 8 0 1.8 1.8 0 8-1.8 1.8-8 0-1.8-1.8Z"/></g>`).join('');
  }

  /* ── Sky size: the shelf's plank is the horizon. ───────────────────────── */
  let sizing = 0;
  function size() {
    sizing = 0;
    mountShelf(); paintMinis();
    let bottom = 380;
    const plank = shelf?.isConnected && shelf.querySelector('.ly-plank');
    const opening = document.querySelector('#main-content .library-opening');
    if (plank) bottom = plank.getBoundingClientRect().top + window.scrollY + 26;
    else if (opening) bottom = opening.getBoundingClientRect().bottom + window.scrollY + 30;
    const h = Math.max(320, Math.round(bottom));
    if (sky.style.height !== h + 'px') sky.style.height = h + 'px';
    const boxes = skyBoxes();
    place(boxes); paintIdeas(boxes); clearStars(boxes);
  }
  // Stars that would sit on a word read as stray marks, so those few stay dark.
  function clearStars(boxes) {
    const r0 = sky.getBoundingClientRect();
    for (const c of sky.querySelectorAll('.ly-stars circle')) {
      const r = c.getBoundingClientRect(), x = r.left - r0.left + r.width / 2, y = r.top - r0.top + r.height / 2 - depthY * .5;
      c.classList.toggle('ly-hid', hits(boxes, x, y, 3));
    }
  }
  const resize = () => { if (!sizing) sizing = requestAnimationFrame(size); };

  /* ── Moments, after a verified save only ───────────────────────────────── */
  let pendingNew = null, pendingPages = null;
  function dropNew() {
    const id = pendingNew; pendingNew = null;
    const spine = [...(shelf?.querySelectorAll('.ly-spine') || [])].find(s => s.dataset.id === id);
    if (!spine || still()) return;
    spine.classList.remove('ly-new'); void spine.offsetWidth; spine.classList.add('ly-new');
    shelf.classList.remove('ly-glint'); void shelf.offsetWidth; shelf.classList.add('ly-glint');
    setTimeout(() => { spine.classList.remove('ly-new'); shelf?.classList.remove('ly-glint'); }, 1600);
  }
  function growPages() {
    const d = pendingPages; pendingPages = null;
    const spine = [...(shelf?.querySelectorAll('.ly-spine') || [])].find(s => s.dataset.id === d.id);
    if (!spine || still()) return;
    const to = getComputedStyle(spine).getPropertyValue('--p');
    if (d.total) { spine.style.setProperty('--p', Math.max(.04, d.from / d.total).toFixed(3)); void spine.offsetWidth; requestAnimationFrame(() => spine.style.setProperty('--p', to)); }
    const tag = document.createElement('span');
    tag.className = 'ly-plus'; tag.textContent = '+' + (d.to - d.from).toLocaleString();
    tag.style.left = (spine.offsetLeft + spine.offsetWidth / 2) + 'px';
    spine.parentElement.append(tag);
    setTimeout(() => tag.remove(), 1700);
  }
  let moment = null;
  function closeMoment() {
    if (!moment) return;
    const m = moment; moment = null; root.classList.remove('ly-moment-on');
    m.classList.add('ly-going'); setTimeout(() => m.remove(), still() ? 0 : 320);
    if (pendingNew) setTimeout(dropNew, still() ? 0 : 220);
  }
  function showMoment(kind, detail) {
    if (robot) return;
    closeMoment();
    const books = (() => { try { return window.LibraryShelf?.books({view: 'books'}) || []; } catch { return []; } })().filter(b => b.status === 'done');
    const year = String(new Date().getFullYear()), thisYear = books.filter(b => (b.completedAt || '').startsWith(year)).length;
    const m = document.createElement('div');
    m.className = 'ly-moment'; m.dataset.kind = kind;
    m.setAttribute('role', 'status');
    if (kind === 'book') {
      const book = books.find(b => b.id === detail.id) || {id: detail.id || 'x', title: detail.title || 'Book', pages: 300, status: 'done', topic: ''};
      const row = books.filter(b => b.id !== book.id).slice(-9);
      const count = books.length || 1;
      m.innerHTML = `<div class="ly-moment-sky"></div><div class="ly-moment-body"><div class="ly-moment-shelf"><div class="ly-row">${row.map((b, i) => spineHTML(b, i, 1)).join('')}${spineHTML(book, row.length, 1.15).replace('class="ly-spine"', 'class="ly-spine ly-drop" tabindex="-1"')}<span class="ly-bookend"></span></div><span class="ly-plank"></span></div>` +
        `<p class="ly-moment-kicker">Book ${count.toLocaleString()} on your shelf</p><h2>${esc(book.title)}</h2><p class="ly-moment-sub">${thisYear > 1 ? `${thisYear} finished in ${year}` : thisYear === 1 ? `Your first finish of ${year}` : 'Finished'}</p></div>`;
    } else {
      const ideas = window.LibraryShelf?.ideas() || [];
      m.innerHTML = `<div class="ly-moment-sky"></div><div class="ly-moment-body"><svg class="ly-moment-star" viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-16L3.6-3.6 16 0 3.6 3.6 0 16-3.6 3.6-16 0-3.6-3.6Z"/></svg><p class="ly-moment-kicker">${ideas.length === 1 ? 'Your first idea in your own words' : `Idea ${ideas.length.toLocaleString()} in your own words`}</p><h2>${esc(detail.title || 'Understanding saved')}</h2><p class="ly-moment-sub">It now shines in My understanding</p></div>`;
    }
    m.querySelectorAll('button').forEach(b => { b.disabled = true; b.removeAttribute('aria-label'); });
    m.addEventListener('click', closeMoment);
    document.body.append(m);
    moment = m; root.classList.add('ly-moment-on');
    setTimeout(() => { if (moment === m) closeMoment(); }, still() ? 3200 : 4600);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && moment) closeMoment(); });
  window.addEventListener('library:book-finished', e => { pendingNew = e.detail?.id || null; showMoment('book', e.detail || {}); resize(); });
  window.addEventListener('library:pages-logged', e => { if (e.detail?.id) { pendingPages = e.detail; resize(); } });
  window.addEventListener('library:idea-saved', e => showMoment('idea', e.detail || {}));

  /* Depth as you scroll: the stars and the far hills drift slower than the page, and the
     sun or moon sinks a little, so the sky reads as far away. Transform only. */
  let depthY = 0, depthRaf = 0, hillsEl = null;
  function depth() {
    depthRaf = 0;
    const y = Math.max(0, Math.min(window.scrollY, sky.offsetHeight));
    if (Math.abs(y - depthY) < .5) return;
    depthY = y;
    hillsEl = hillsEl || sky.querySelector('.ly-hills');
    air.style.transform = y ? `translate3d(0,${(y * .5).toFixed(1)}px,0)` : '';
    if (ideasEl) ideasEl.style.transform = air.style.transform;
    hillsEl.style.transform = y ? `translate3d(0,${(y * .22).toFixed(1)}px,0)` : '';
    orb.style.translate = y ? `0 ${(y * .4).toFixed(1)}px` : '';
  }
  window.addEventListener('scroll', () => { if (!still() && !depthRaf) depthRaf = requestAnimationFrame(depth); }, {passive: true});

  /* A star falls now and then at night; nothing else loops but the drift and twinkle. */
  function shoot() {
    const s = sky?.querySelector('.ly-shoot');
    if (s && root.dataset.librarySky === 'night' && !document.hidden && !still() && !robot) { s.style.left = (20 + Math.random() * 60) + '%'; s.style.top = (20 + Math.random() * 60) + 'px'; s.classList.remove('ly-go'); void s.offsetWidth; s.classList.add('ly-go'); }
    setTimeout(shoot, 9000 + Math.random() * 14000);
  }

  function init() {
    build();
    document.body.prepend(sky);
    if (!still() && !robot) { root.classList.add('ly-arrive'); setTimeout(() => root.classList.remove('ly-arrive'), 2200); }
    paint(); size();
    const main = document.getElementById('main-content');
    if (main) new MutationObserver(records => { if (records.some(r => r.target === main || [...r.addedNodes].some(n => n.nodeType === 1 && !n.classList?.contains('ly-shelf') && !n.classList?.contains('ly-mini') && !n.closest?.('.ly-shelf,.ly-mini')))) resize(); }).observe(main, {childList: true, subtree: true});
    window.addEventListener('hashchange', () => { closeCard(); resize(); });
    window.addEventListener('resize', resize);
    if (document.fonts) document.fonts.ready.then(resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(document.body);
    setInterval(() => { if (!document.hidden) paint(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
    setTimeout(shoot, 6000);
    if (query.get('moment') === '1') setTimeout(() => { const b = shelfData().filter(x => x.status === 'done').pop(); showMoment('book', b ? {id: b.id, title: b.title} : {title: 'A book you finished'}); }, 900);
    if (query.get('moment') === 'idea') setTimeout(() => { const i = (window.LibraryShelf?.ideas() || []).pop(); showMoment('idea', {title: i?.title || 'An idea you saved'}); }, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

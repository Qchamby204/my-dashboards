/* Board hub: one place per board for to-dos, meetings and deadlines, documents and links,
   people and roles, and notes. Used by united-way.html and biz-for-climate.html, each of which
   calls BoardHub.start(config) with its own slug.

   Records live only in this browser, under the hub's own keys (`<slug>:state` and
   `<slug>:schema-version`). Nothing here reads or writes any other app's keys, and the page
   makes no network requests. Settings (the gear) holds Back up, Restore, Load starter items
   and Reset. Starter items are generic and load only when asked.

   Order: constants, state and storage, pure helpers, rendering, event wiring, init. */
(() => {
  'use strict';
  if (window.BoardHub) return;

  /* ── Constants ─────────────────────────────────────────────────────────────────────── */
  const SCHEMA_VERSION = 1;
  const KINDS = ['todos', 'dates', 'docs', 'people', 'notes'];
  const TABS = {
    todos: {label: 'To-dos', one: 'to-do'},
    dates: {label: 'Dates', one: 'date'},
    docs: {label: 'Docs', one: 'document or link'},
    people: {label: 'People', one: 'person'},
    notes: {label: 'Notes', one: 'note'}
  };
  const STATUS = {todo: 'Not started', doing: 'In progress', waiting: 'Waiting', done: 'Done'};
  const DATE_KINDS = {meeting: 'Meeting', deadline: 'Deadline', event: 'Event'};
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    open: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>'
  };

  let C = null;          // the hub's config
  let state = null;      // the hub's records
  let saving = true;     // false when this browser will not store anything
  let view = {tab: 'todos', filter: 'open'};
  let fresh = null;      // id of the item just added, so it can rise in
  let undo = null;       // the last delete, for Undo

  /* ── State and storage ─────────────────────────────────────────────────────────────── */
  const store = {
    key: name => `${C.slug}:${name}`,
    get(name, fallback = null) {
      try { const raw = localStorage.getItem(this.key(name)); return raw === null ? fallback : JSON.parse(raw); }
      catch (e) { console.warn('Could not read', name, e); return fallback; }
    },
    set(name, value) {
      try { localStorage.setItem(this.key(name), JSON.stringify(value)); return true; }
      catch (e) { console.warn('Could not write', name, e); return false; }
    },
    keys() { const p = `${C.slug}:`; try { return Object.keys(localStorage).filter(k => k.startsWith(p)); } catch { return []; } },
    clearTool() { for (const k of this.keys()) try { localStorage.removeItem(k); } catch {} }
  };
  const blank = () => ({todos: [], dates: [], docs: [], people: [], notes: [], starterLoaded: false});
  // Each version's upgrade stays here for good, so an old copy on any device still opens.
  const migrations = {};
  function clean(data) {
    const out = blank();
    if (!data || typeof data !== 'object') return out;
    for (const k of KINDS) if (Array.isArray(data[k])) out[k] = data[k].filter(x => x && typeof x === 'object' && typeof x.id === 'string').map(x => ({...x}));
    out.starterLoaded = !!data.starterLoaded;
    return out;
  }
  function upgrade(data, version) {
    let v = Number.isInteger(version) ? version : 1;
    while (v < SCHEMA_VERSION) { const m = migrations[v]; if (!m) return null; data = m(data); v += 1; }
    if (v > SCHEMA_VERSION) return null;
    return clean(data);
  }
  function load() {
    const stored = store.get('state');
    if (stored === null) return blank();
    return upgrade(stored, store.get('schema-version', 1)) || blank();
  }
  function save() {
    const a = store.set('state', state), b = store.set('schema-version', SCHEMA_VERSION);
    if (!(a && b)) { saving = false; banner(); }
    return a && b;
  }
  function probe() {
    try { const k = `${C.slug}:probe`; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch { return false; }
  }

  /* ── Pure helpers ──────────────────────────────────────────────────────────────────── */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayGap = s => Math.round((parse(s) - parse(today())) / 864e5);
  function shortDate(s) {
    if (!validDate(s)) return '';
    const d = parse(s), sameYear = d.getFullYear() === new Date().getFullYear();
    return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}${sameYear ? '' : ', ' + d.getFullYear()}`;
  }
  function clock(t) {
    if (!/^\d{2}:\d{2}$/.test(t || '')) return '';
    let [h, m] = t.split(':').map(Number); const ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12;
    return `${h}:${pad(m)} ${ap}`;
  }
  function dueWords(s) {
    if (!validDate(s)) return {text: '', tone: ''};
    const g = dayGap(s);
    if (g < 0) return {text: `Overdue, ${shortDate(s)}`, tone: 'late'};
    if (g === 0) return {text: 'Due today', tone: 'soon'};
    if (g === 1) return {text: 'Due tomorrow', tone: 'soon'};
    if (g < 7) return {text: `Due ${shortDate(s)}`, tone: 'soon'};
    return {text: `Due ${shortDate(s)}`, tone: ''};
  }
  const safeUrl = u => { const s = String(u || '').trim(); return /^https?:\/\/[^\s]+$/i.test(s) ? s : ''; };
  function hostLabel(u) {
    const h = new URL(u).hostname.replace(/^www\./, '');
    if (/(^|\.)(docs|drive)\.google\.com$/.test(h)) return 'Google Drive';
    if (/(^|\.)(sharepoint\.com|onedrive\.live\.com)$/.test(h)) return 'OneDrive';
    if (/\.chatgpt\.site$/.test(h)) return 'Atlas OS';
    return h;
  }
  const initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
  const byDue = (a, b) => (validDate(a.due) ? a.due : '9999') .localeCompare(validDate(b.due) ? b.due : '9999') || (a.created || 0) - (b.created || 0);
  const openTodos = () => state.todos.filter(t => t.status !== 'done').sort(byDue);
  const doneTodos = () => state.todos.filter(t => t.status === 'done').sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const when = d => `${d.date || '9999'}T${d.time || '99:99'}`;
  const upcoming = () => state.dates.filter(d => validDate(d.date) && d.date >= today()).sort((a, b) => when(a).localeCompare(when(b)));
  const past = () => state.dates.filter(d => !validDate(d.date) || d.date < today()).sort((a, b) => when(b).localeCompare(when(a)));

  /* ── Sky ───────────────────────────────────────────────────────────────────────────── */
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
  function wave(y, amp, ph, k) {
    let d = `M-20 200V${y}`;
    for (let x = -20; x <= 420; x += 8) d += `L${x} ${(y - amp * (Math.sin(x / k + ph) + .45 * Math.sin(x / (k * .43) + ph * 2.1))).toFixed(1)}`;
    return d + 'L420 200Z';
  }
  function skyMarkup() {
    let s = 7, stars = '';
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) stars += `<circle cx="${(r() * 800).toFixed(1)}" cy="${(r() * 260).toFixed(1)}" r="${(.5 + r() * 1.1).toFixed(2)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`;
    return `<svg class="bh-air" viewBox="0 0 800 300" preserveAspectRatio="xMidYMin slice" focusable="false"><defs><filter id="bh-soft" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter></defs>` +
      `<g class="bh-stars" fill="#fff">${stars}</g><g class="bh-clouds" fill="#fff" filter="url(#bh-soft)"><ellipse cx="150" cy="120" rx="150" ry="9"/><ellipse cx="560" cy="84" rx="190" ry="10"/><ellipse cx="380" cy="210" rx="230" ry="11"/></g></svg>` +
      `<i class="bh-orb"></i>` +
      `<svg class="bh-hills" viewBox="0 0 400 200" preserveAspectRatio="none" focusable="false"><path d="${wave(110, 14, 1.4, 52)}" fill="var(--bh-h1)"/><path d="${wave(145, 10, 3.2, 64)}" fill="var(--bh-h2)"/><path d="${wave(176, 6, 5, 80)}" fill="var(--bh-h3)"/></svg>`;
  }
  function paintSky() {
    const root = document.documentElement, q = new URLSearchParams(location.search), at = q.get('sky');
    const now = new Date(); if (/^\d{1,2}$/.test(at || '')) now.setHours(+at, 0, 0, 0);
    const p = phaseAt(now); root.dataset.bhSky = p.phase;
    let t, body;
    if (p.phase === 'night') { const span = 24 - (p.set - p.rise); t = ((p.h - p.set + 24) % 24) / span; body = 'moon'; }
    else { t = (p.h - p.rise) / (p.set - p.rise); body = 'sun'; }
    t = Math.max(0, Math.min(1, t));
    const orb = document.querySelector('.bh-orb'); if (!orb) return;
    orb.className = 'bh-orb bh-' + body;
    // The sun or moon travels the right side of the sky, clear of the hub's name and the top buttons.
    orb.style.left = (72 + t * 20).toFixed(1) + '%';
    orb.style.top = (84 + (1 - Math.sin(Math.PI * t)) * 60).toFixed(0) + 'px';
  }
  function fitSky() {
    const sky = document.querySelector('.bh-sky'), facts = document.querySelector('.bh-facts');
    if (!sky || !facts) return;
    const bottom = facts.getBoundingClientRect().bottom + window.scrollY;
    sky.style.setProperty('--bh-sky-h', Math.round(bottom + 76) + 'px');
  }

  /* ── Rendering ─────────────────────────────────────────────────────────────────────── */
  const $ = sel => document.querySelector(sel);
  function shell() {
    const root = document.documentElement;
    document.body.innerHTML =
      `<a class="bh-skip" href="#bh-main">Skip to content</a>` +
      `<div class="bh-sky" aria-hidden="true">${skyMarkup()}</div>` +
      `<div class="bh-wrap">` +
      `<header class="bh-top"><a class="bh-round" href="./" aria-label="Back to Atlas" title="Back to Atlas">${ICON.home}</a>` +
      `<span class="bh-kicker">${esc(C.kicker || 'Board hub')}</span>${window.SuiteSettings ? SuiteSettings.gearHTML() : ''}</header>` +
      `<section class="bh-opening" aria-labelledby="bh-title"><p class="bh-eyebrow">${esc(C.role || '')}</p><h1 class="bh-title" id="bh-title">${esc(C.short || C.name)}</h1><div id="bh-facts"></div></section>` +
      `<div id="bh-banner"></div>` +
      `<nav class="bh-tabs" role="tablist" aria-label="Hub sections" id="bh-tabs"></nav>` +
      `<main id="bh-main" tabindex="-1"></main>` +
      `<p class="bh-foot">Saved on this device only. Back up from Settings.</p>` +
      `</div>` +
      `<dialog class="bh-dialog" id="bh-dialog" aria-labelledby="bh-dialog-title"></dialog>` +
      `<div class="bh-toast" id="bh-toast" role="status" hidden></div>`;
    root.classList.add('bh-ready');
  }
  function banner() {
    const host = $('#bh-banner'); if (!host) return;
    host.innerHTML = saving ? '' : '<p class="bh-banner" role="alert">This browser is not saving. Anything you add here will be lost when you close the page.</p>';
  }
  function renderFacts() {
    const open = openTodos(), next = open.find(t => validDate(t.due)), meet = upcoming()[0];
    const nextDue = next ? dueWords(next.due) : null;
    $('#bh-facts').innerHTML = `<div class="bh-facts">` +
      `<button type="button" class="bh-fact" data-go="todos"><b>${open.length}</b><span>${open.length === 1 ? 'to-do open' : 'to-dos open'}</span></button>` +
      `<button type="button" class="bh-fact" data-go="todos"><b>${next ? esc(shortDate(next.due).replace(/^\w+, /, '')) : 'None'}</b><span>${next ? esc(next.title) : 'nothing due'}</span>${nextDue && nextDue.tone === 'late' ? '<small>Overdue</small>' : ''}</button>` +
      `<button type="button" class="bh-fact" data-go="dates"><b>${meet ? esc(shortDate(meet.date).replace(/^\w+, /, '')) : 'None'}</b><span>${meet ? esc(meet.title) : 'no dates set'}</span></button>` +
      `</div>`;
  }
  function renderTabs() {
    $('#bh-tabs').innerHTML = KINDS.map(k => {
      const n = k === 'todos' ? openTodos().length : k === 'dates' ? upcoming().length : state[k].length;
      return `<button type="button" role="tab" class="bh-tab" id="bh-tab-${k}" aria-controls="bh-main" aria-selected="${view.tab === k}" data-tab="${k}">${TABS[k].label}${n ? `<span class="bh-count">${n}</span>` : ''}</button>`;
    }).join('');
  }
  function emptyCard(kind, words) {
    const starter = !state.starterLoaded && kind === 'todos' && !state.todos.length;
    return `<div class="bh-empty"><p>${esc(words)}</p>` +
      (starter ? `<button type="button" class="bh-btn" data-action="starter">Load starter items</button>` : '') + `</div>`;
  }
  const addBtn = kind => `<button type="button" class="bh-btn bh-fill bh-small" data-action="add" data-kind="${kind}">${ICON.plus}Add</button>`;
  const rise = id => (id === fresh ? ' bh-new' : '');

  function todoItem(t) {
    const done = t.status === 'done', due = dueWords(t.due);
    return `<li class="bh-item${done ? ' bh-done' : ''}${rise(t.id)}">` +
      `<button type="button" class="bh-tick" data-action="tick" data-id="${t.id}" aria-pressed="${done}" aria-label="${done ? 'Mark not done' : 'Mark done'}: ${esc(t.title)}"><i>${ICON.check}</i></button>` +
      `<button type="button" class="bh-row" data-action="edit" data-kind="todos" data-id="${t.id}"><span class="bh-row-title">${esc(t.title)}</span>` +
      `<span class="bh-row-meta">${!done && due.text ? `<span class="${due.tone ? 'bh-' + due.tone : ''}">${esc(due.text)}</span>` : ''}` +
      `${!done && t.status !== 'todo' ? `<span class="bh-pill" data-s="${t.status}">${STATUS[t.status]}</span>` : ''}` +
      `${done && t.doneAt ? `<span>Done ${esc(shortDate(iso(new Date(t.doneAt))))}</span>` : ''}</span>` +
      `${t.note ? `<span class="bh-row-note">${esc(t.note)}</span>` : ''}</button></li>`;
  }
  function renderTodos() {
    const list = view.filter === 'done' ? doneTodos() : view.filter === 'all' ? [...openTodos(), ...doneTodos()] : openTodos();
    const chip = (f, label) => `<button type="button" class="bh-chip" data-filter="${f}" aria-pressed="${view.filter === f}">${label}</button>`;
    return `<section class="bh-card bh-panel" aria-labelledby="bh-h">` +
      `<div class="bh-card-head"><div><h2 id="bh-h">To-dos</h2><p class="bh-sub">What needs doing for ${esc(C.short || C.name)}.</p></div></div>` +
      `<form class="bh-quick" data-form="quick" autocomplete="off"><label class="bh-sr" for="bh-quick" hidden>New to-do</label><input id="bh-quick" name="title" placeholder="Add a to-do" maxlength="200" enterkeyhint="done" aria-label="New to-do">` +
      `<button class="bh-btn bh-fill" type="submit">Add</button><span class="bh-quick-date"><label for="bh-quick-due">Due</label><input id="bh-quick-due" name="due" type="date"></span></form>` +
      `<div class="bh-filters" role="group" aria-label="Show">${chip('open', 'Open')}${chip('done', 'Done')}${chip('all', 'All')}</div>` +
      (list.length ? `<ul class="bh-list">${list.map(todoItem).join('')}</ul>` :
        emptyCard('todos', view.filter === 'done' ? 'Nothing ticked off yet.' : state.todos.length ? 'Everything is done. Nice work.' : 'No to-dos yet. Add the first one above.')) +
      `</section>`;
  }
  function dateItem(d) {
    const dt = validDate(d.date) ? parse(d.date) : null, g = dt ? dayGap(d.date) : null;
    const soon = g === 0 ? 'Today' : g === 1 ? 'Tomorrow' : g > 1 && g < 7 ? `In ${g} days` : '';
    return `<li class="bh-item${rise(d.id)}"><span class="bh-date" aria-hidden="true"><span>${dt ? MONTHS[dt.getMonth()] : '?'}</span><b>${dt ? dt.getDate() : ''}</b></span>` +
      `<button type="button" class="bh-row" data-action="edit" data-kind="dates" data-id="${d.id}"><span class="bh-row-title">${esc(d.title)}</span>` +
      `<span class="bh-row-meta"><span><i class="bh-kind" data-k="${esc(d.kind)}"></i>${esc(DATE_KINDS[d.kind] || 'Meeting')}</span><span>${esc(shortDate(d.date))}${d.time ? ', ' + esc(clock(d.time)) : ''}</span>${soon ? `<span class="bh-soon">${soon}</span>` : ''}${d.where ? `<span>${esc(d.where)}</span>` : ''}</span>` +
      `${d.note ? `<span class="bh-row-note">${esc(d.note)}</span>` : ''}</button></li>`;
  }
  function renderDates() {
    const up = upcoming(), old = past();
    return `<section class="bh-card bh-panel" aria-labelledby="bh-h"><div class="bh-card-head"><div><h2 id="bh-h">Meetings and deadlines</h2><p class="bh-sub">Board meetings, committee dates and due dates.</p></div>${addBtn('dates')}</div>` +
      (up.length ? `<ul class="bh-list">${up.map(dateItem).join('')}</ul>` : emptyCard('dates', old.length ? 'Nothing coming up.' : 'No dates yet. Add your next board meeting.')) +
      (old.length ? `<details class="bh-past"><summary>Past (${old.length})</summary><ul class="bh-list">${old.map(dateItem).join('')}</ul></details>` : '') +
      `</section>`;
  }
  function renderDocs() {
    const groups = new Map();
    for (const d of [...state.docs].sort((a, b) => String(a.title).localeCompare(String(b.title)))) {
      const g = (d.group || '').trim() || 'General'; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(d);
    }
    const names = [...groups.keys()].sort((a, b) => a === 'General' ? 1 : b === 'General' ? -1 : a.localeCompare(b));
    const item = d => { const url = safeUrl(d.url); return `<li class="bh-item${rise(d.id)}"><button type="button" class="bh-row" data-action="edit" data-kind="docs" data-id="${d.id}"><span class="bh-row-title">${esc(d.title)}</span>` +
      `<span class="bh-row-meta">${url ? esc(hostLabel(url)) : 'No link'}</span>${d.note ? `<span class="bh-row-note">${esc(d.note)}</span>` : ''}</button>` +
      (url ? `<a class="bh-btn bh-small bh-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(d.title)}">Open ${ICON.open}</a>` : '') + `</li>`; };
    return `<section class="bh-card bh-panel" aria-labelledby="bh-h"><div class="bh-card-head"><div><h2 id="bh-h">Documents and links</h2><p class="bh-sub">Board packages, policies, folders and sites.</p></div>${addBtn('docs')}</div>` +
      (state.docs.length ? names.map(n => `<h3 class="bh-group">${esc(n)}</h3><ul class="bh-list">${groups.get(n).map(item).join('')}</ul>`).join('') : emptyCard('docs', 'No documents yet. Add a link to a board package or folder.')) +
      `</section>`;
  }
  function renderPeople() {
    const list = [...state.people].sort((a, b) => String(a.name).localeCompare(String(b.name)));
    return `<section class="bh-card bh-panel" aria-labelledby="bh-h"><div class="bh-card-head"><div><h2 id="bh-h">People and roles</h2><p class="bh-sub">Who sits where, and who to go to for what.</p></div>${addBtn('people')}</div>` +
      (list.length ? `<ul class="bh-list">${list.map(p => `<li class="bh-item${rise(p.id)}"><span class="bh-avatar" aria-hidden="true">${esc(initials(p.name))}</span><button type="button" class="bh-row" data-action="edit" data-kind="people" data-id="${p.id}"><span class="bh-row-title">${esc(p.name)}</span><span class="bh-row-meta">${esc(p.role || 'No role set')}</span>${p.note ? `<span class="bh-row-note">${esc(p.note)}</span>` : ''}</button></li>`).join('')}</ul>` : emptyCard('people', 'No people yet. Add board members, staff and committee chairs.')) +
      `</section>`;
  }
  function renderNotes() {
    const list = [...state.notes].sort((a, b) => (b.updated || 0) - (a.updated || 0));
    return `<section class="bh-card bh-panel" aria-labelledby="bh-h"><div class="bh-card-head"><div><h2 id="bh-h">Notes</h2><p class="bh-sub">Meeting notes, questions to raise and ideas.</p></div>${addBtn('notes')}</div>` +
      (list.length ? `<ul class="bh-list">${list.map(n => `<li class="bh-item${rise(n.id)}"><button type="button" class="bh-row" data-action="edit" data-kind="notes" data-id="${n.id}"><span class="bh-row-title">${esc(n.title || 'Untitled note')}</span><span class="bh-row-meta">${esc(shortDate(iso(new Date(n.updated || n.created || Date.now()))))}</span>${n.body ? `<span class="bh-row-note">${esc(n.body)}</span>` : ''}</button></li>`).join('')}</ul>` : emptyCard('notes', 'No notes yet. Jot down questions for the next meeting.')) +
      `</section>`;
  }
  const PANELS = {todos: renderTodos, dates: renderDates, docs: renderDocs, people: renderPeople, notes: renderNotes};
  function render() {
    renderFacts(); renderTabs();
    $('#bh-main').innerHTML = PANELS[view.tab]();
    $('#bh-main').setAttribute('aria-labelledby', 'bh-tab-' + view.tab);
    fresh = null; fitSky();
  }

  /* ── Forms ─────────────────────────────────────────────────────────────────────────── */
  const opt = (map, v) => Object.entries(map).map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join('');
  function fields(kind, it) {
    const v = k => esc(it?.[k] ?? '');
    switch (kind) {
      case 'todos': return `<label>To-do<input name="title" required maxlength="200" value="${v('title')}"></label>` +
        `<div class="bh-two"><label>Due<input name="due" type="date" value="${v('due')}"></label><label>Status<select name="status">${opt(STATUS, it?.status || 'todo')}</select></label></div>` +
        `<label>Notes<textarea name="note" maxlength="4000">${v('note')}</textarea></label>`;
      case 'dates': return `<label>What<input name="title" required maxlength="200" value="${v('title')}" placeholder="Board meeting"></label>` +
        `<div class="bh-two"><label>Date<input name="date" type="date" required value="${v('date') || today()}"></label><label>Time<input name="time" type="time" value="${v('time')}"></label></div>` +
        `<div class="bh-two"><label>Kind<select name="kind">${opt(DATE_KINDS, it?.kind || 'meeting')}</select></label><label>Where<input name="where" maxlength="200" value="${v('where')}" placeholder="Room or video call"></label></div>` +
        `<label>Notes<textarea name="note" maxlength="4000">${v('note')}</textarea></label>`;
      case 'docs': return `<label>Name<input name="title" required maxlength="200" value="${v('title')}"></label>` +
        `<label>Link<input name="url" type="url" inputmode="url" maxlength="2000" value="${v('url')}" placeholder="https://"></label>` +
        `<label>Group<input name="group" maxlength="60" value="${v('group')}" placeholder="Governance, Finance, Meetings" list="bh-groups"></label><datalist id="bh-groups">${[...new Set(state.docs.map(d => d.group).filter(Boolean))].map(g => `<option value="${esc(g)}">`).join('')}</datalist>` +
        `<label>Notes<textarea name="note" maxlength="4000">${v('note')}</textarea></label>`;
      case 'people': return `<label>Name<input name="name" required maxlength="120" value="${v('name')}"></label>` +
        `<label>Role<input name="role" maxlength="160" value="${v('role')}" placeholder="Board chair, CEO, committee member"></label>` +
        `<label>Notes<textarea name="note" maxlength="4000">${v('note')}</textarea></label>`;
      case 'notes': return `<label>Title<input name="title" maxlength="200" value="${v('title')}"></label>` +
        `<label>Note<textarea name="body" maxlength="20000" style="min-height:200px">${v('body')}</textarea></label>`;
    }
    return '';
  }
  function openForm(kind, id) {
    const it = id ? state[kind].find(x => x.id === id) : null;
    const dlg = $('#bh-dialog');
    dlg.innerHTML = `<form class="bh-form" method="dialog" data-form="item" data-kind="${kind}" data-id="${it ? it.id : ''}" autocomplete="off" novalidate>` +
      `<h2 id="bh-dialog-title">${it ? 'Edit' : 'Add'} ${TABS[kind].one}</h2>${fields(kind, it)}<p class="bh-error" hidden></p>` +
      `<div class="bh-actions">${it ? `<button type="button" class="bh-btn bh-danger bh-left" data-action="delete">Delete</button>` : ''}<button type="button" class="bh-btn" data-action="cancel">Cancel</button><button type="submit" class="bh-btn bh-fill">Save</button></div></form>`;
    dlg.showModal();
    const first = dlg.querySelector('input,textarea');
    if (!it || kind === 'notes') first?.focus();
  }
  function ask(title, words, yes, danger) {
    return new Promise(done => {
      const dlg = $('#bh-dialog');
      dlg.innerHTML = `<form class="bh-form" method="dialog" data-form="ask"><h2 id="bh-dialog-title">${esc(title)}</h2><p class="bh-msg">${esc(words)}</p>` +
        `<div class="bh-actions"><button type="button" class="bh-btn" value="no">Cancel</button><button type="button" class="bh-btn ${danger ? 'bh-danger' : 'bh-fill'}" value="yes">${esc(yes)}</button></div></form>`;
      const finish = ok => { dlg.removeEventListener('close', onClose); if (dlg.open) dlg.close(); done(ok); };
      const onClose = () => finish(false);
      dlg.addEventListener('close', onClose);
      dlg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => finish(b.value === 'yes')));
      dlg.showModal();
    });
  }
  function readForm(form) {
    const kind = form.dataset.kind, f = Object.fromEntries(new FormData(form));
    for (const k in f) f[k] = String(f[k]).trim();
    const need = kind === 'people' ? 'name' : kind === 'notes' ? null : 'title';
    if (need && !f[need]) return {error: 'Please add a ' + (need === 'name' ? 'name' : 'title') + '.'};
    if (kind === 'notes' && !f.title && !f.body) return {error: 'The note is empty.'};
    if (kind === 'dates' && !validDate(f.date)) return {error: 'Please pick a date.'};
    if (kind === 'docs' && f.url && !safeUrl(f.url)) {
      if (/^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(f.url)) f.url = 'https://' + f.url; else return {error: 'The link should start with https://'};
    }
    if ('due' in f && f.due && !validDate(f.due)) f.due = '';
    if (kind === 'todos' && !STATUS[f.status]) f.status = 'todo';
    if (kind === 'dates' && !DATE_KINDS[f.kind]) f.kind = 'meeting';
    return {kind, data: f};
  }

  /* ── Changes ───────────────────────────────────────────────────────────────────────── */
  function put(kind, id, data) {
    const now = Date.now();
    if (id) {
      const it = state[kind].find(x => x.id === id); if (!it) return;
      if (kind === 'todos') { if (data.status === 'done' && it.status !== 'done') data.doneAt = now; if (data.status !== 'done') data.doneAt = null; }
      Object.assign(it, data, {updated: now});
    } else {
      const it = {id: uid(), created: now, updated: now, ...data};
      if (kind === 'todos') { it.status = it.status || 'todo'; if (it.status === 'done') it.doneAt = now; }
      state[kind].push(it); fresh = it.id;
    }
    const ok = save(); render(); toast(ok ? 'Saved' : 'Not saved on this browser');
  }
  function tick(id) {
    const t = state.todos.find(x => x.id === id); if (!t) return;
    const was = t.status;
    if (t.status === 'done') { t.status = t.before && t.before !== 'done' ? t.before : 'todo'; t.doneAt = null; }
    else { t.before = t.status; t.status = 'done'; t.doneAt = Date.now(); }
    t.updated = Date.now();
    const ok = save();
    // A ticked row shows its check for a moment before it leaves the Open list.
    const btn = document.querySelector(`.bh-tick[data-id="${id}"]`);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (btn && t.status === 'done' && view.filter === 'open' && !still) { btn.setAttribute('aria-pressed', 'true'); btn.closest('.bh-item')?.classList.add('bh-done'); setTimeout(render, 420); }
    else render();
    if (ok && t.status === 'done') toast('Done: ' + t.title, () => { t.status = was; t.doneAt = null; t.updated = Date.now(); save(); render(); });
    else if (!ok) toast('Not saved on this browser');
  }
  function remove(kind, id) {
    const i = state[kind].findIndex(x => x.id === id); if (i < 0) return;
    const [it] = state[kind].splice(i, 1); undo = {kind, it, i};
    save(); render();
    toast('Deleted', () => { if (!undo) return; state[undo.kind].splice(undo.i, 0, undo.it); undo = null; save(); render(); });
  }
  function loadStarter() {
    const s = C.starter || {};
    let added = 0;
    for (const k of KINDS) for (const src of s[k] || []) {
      const key = k === 'people' ? 'name' : 'title';
      if (state[k].some(x => String(x[key]).toLowerCase() === String(src[key]).toLowerCase())) continue;
      const now = Date.now();
      state[k].push({id: uid(), created: now, updated: now, ...(k === 'todos' ? {status: 'todo'} : {}), ...src}); added++;
    }
    state.starterLoaded = true; save(); render();
    toast(added ? `Added ${added} starter item${added === 1 ? '' : 's'}` : 'Starter items are already here');
  }

  /* ── Backup, restore, reset ────────────────────────────────────────────────────────── */
  function exportState() {
    const payload = {tool: C.slug, app: C.name, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), state};
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${C.slug}-${today()}.json`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Backup downloaded');
  }
  async function importFile(file) {
    if (!file) return;
    let payload;
    try { if (file.size > 5 * 1024 * 1024) throw new Error('big'); payload = JSON.parse(await file.text()); }
    catch { toast('That file could not be read'); return; }
    if (!payload || payload.tool !== C.slug || !payload.state) { toast(`That is not a ${C.short || C.name} backup`); return; }
    const next = upgrade(payload.state, payload.schemaVersion);
    if (!next) { toast('That backup is from a newer version'); return; }
    const count = KINDS.reduce((n, k) => n + next[k].length, 0);
    const ok = await ask('Restore this backup?', `It holds ${count} item${count === 1 ? '' : 's'} from ${String(payload.exportedAt || '').slice(0, 10) || 'an unknown date'}. It replaces everything in this hub on this device.`, 'Restore');
    if (!ok) return;
    state = next; save(); SuiteSettings?.close?.(); render(); toast('Backup restored');
  }
  async function resetAll() {
    const ok = await ask(`Clear ${C.short || C.name}?`, 'This removes every to-do, date, document, person and note in this hub on this device. Your other apps are not touched. Back up first if you may want them again.', 'Clear hub', true);
    if (!ok) return;
    store.clearTool(); state = blank(); SuiteSettings?.close?.(); render(); toast('Hub cleared');
  }
  function settingsPage() {
    const s = C.starter || {}, names = KINDS.flatMap(k => (s[k] || []).map(x => x.title || x.name));
    return SuiteSettings.html({
      customize: `<div class="suite-settings-row"><button type="button" data-action="starter">Load starter items</button></div><p class="suite-settings-fine">Adds ${names.length} general items to get you going: ${esc(names.join('; '))}. Items you already have are skipped.</p>`,
      backup: `<div class="suite-settings-row"><button type="button" data-action="export">Back up</button><button type="button" data-action="import">Restore</button><input class="bh-file" type="file" accept="application/json,.json" data-action="file" tabindex="-1" aria-hidden="true"></div><p class="suite-settings-fine">This hub saves only on this device. Download a backup to Files or iCloud Drive now and then. The Atlas backup includes this hub too.</p>`,
      reset: `<div class="suite-settings-row"><button type="button" data-action="reset">Clear this hub</button></div>`
    }, {app: C.name});
  }

  /* ── Toast ─────────────────────────────────────────────────────────────────────────── */
  let toastTimer = 0;
  function toast(words, undoFn) {
    const el = $('#bh-toast'); if (!el) return;
    clearTimeout(toastTimer);
    el.innerHTML = `<span>${esc(words)}</span>${undoFn ? '<button type="button">Undo</button>' : ''}`;
    el.hidden = false;
    if (undoFn) el.querySelector('button').addEventListener('click', () => { el.hidden = true; undoFn(); }, {once: true});
    toastTimer = setTimeout(() => { el.hidden = true; }, undoFn ? 6000 : 1800);
  }

  /* ── Event wiring ──────────────────────────────────────────────────────────────────── */
  function go(tab) {
    if (!TABS[tab]) return;
    view.tab = tab; history.replaceState(null, '', '#' + tab); render();
    $('#bh-tab-' + tab)?.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
  }
  function wire() {
    document.addEventListener('click', e => {
      const t = e.target.closest?.('[data-tab],[data-go],[data-filter],[data-action]'); if (!t) return;
      if (t.dataset.tab) return go(t.dataset.tab);
      if (t.dataset.go) return go(t.dataset.go);
      if (t.dataset.filter) { view.filter = t.dataset.filter; render(); return; }
      const a = t.dataset.action, form = t.closest('form');
      if (a === 'tick') return tick(t.dataset.id);
      if (a === 'edit') return openForm(t.dataset.kind, t.dataset.id);
      if (a === 'add') return openForm(t.dataset.kind);
      if (a === 'cancel') return $('#bh-dialog').close();
      if (a === 'delete' && form) { const {kind, id} = form.dataset; $('#bh-dialog').close(); return remove(kind, id); }
      if (a === 'starter') return loadStarter();
      if (a === 'export') return exportState();
      if (a === 'import') return t.closest('.suite-settings-group')?.querySelector('input[type=file]')?.click();
      if (a === 'reset') return resetAll();
    });
    document.addEventListener('change', e => {
      if (e.target.matches?.('input[data-action="file"]')) { importFile(e.target.files[0]); e.target.value = ''; }
    });
    document.addEventListener('submit', e => {
      const form = e.target;
      if (form.dataset.form === 'quick') {
        e.preventDefault();
        const title = form.title.value.trim(), due = form.due.value;
        if (!title) { form.title.focus(); return; }
        put('todos', null, {title, due: validDate(due) ? due : '', status: 'todo', note: ''});
        $('#bh-quick')?.focus();
        return;
      }
      if (form.dataset.form === 'item') {
        e.preventDefault();
        const r = readForm(form);
        if (r.error) { const p = form.querySelector('.bh-error'); p.textContent = r.error; p.hidden = false; return; }
        $('#bh-dialog').close(); put(r.kind, form.dataset.id || null, r.data);
      }
    });
    const dlg = $('#bh-dialog');
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    window.addEventListener('resize', fitSky);
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS[h] && h !== view.tab) { view.tab = h; render(); } });
    window.addEventListener('storage', e => { if (e.key === store.key('state')) { state = load(); render(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { paintSky(); render(); } });
    setInterval(paintSky, 5 * 60 * 1000);
  }

  /* ── Init ──────────────────────────────────────────────────────────────────────────── */
  function start(config) {
    C = config;
    const root = document.documentElement, q = new URLSearchParams(location.search);
    root.dataset.bh = C.id;
    const mode = (() => { try { return localStorage.getItem('atlas.appearance.v1') || 'system'; } catch { return 'system'; } })();
    const card = q.get('card');
    const theme = card === 'dark' || card === 'light' ? card : mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    root.dataset.theme = theme;
    root.dataset.suiteName = C.name;
    saving = probe();
    state = load();
    const h = location.hash.slice(1); if (TABS[h]) view.tab = h;
    const run = () => {
      shell(); banner(); paintSky(); wire();
      if (window.SuiteSettings) SuiteSettings.useSheet(settingsPage);
      let arrive = false; try { arrive = !sessionStorage.getItem(`${C.slug}:arrived`); sessionStorage.setItem(`${C.slug}:arrived`, '1'); } catch {}
      if (arrive && !navigator.webdriver) { root.classList.add('bh-arrive'); setTimeout(() => root.classList.remove('bh-arrive'), 1600); }
      render();
      if (document.fonts?.ready) document.fonts.ready.then(fitSky);
    };
    if (document.body) run(); else document.addEventListener('DOMContentLoaded', run, {once: true});
  }

  window.BoardHub = Object.freeze({start, version: SCHEMA_VERSION});
})();

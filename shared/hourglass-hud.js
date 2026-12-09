/* The Hourglass HUD. Decorative layer only: it reads the rendered page and never
   touches dates, milestones, bonds or settings. Everything it adds is aria-hidden and pointer-transparent,
   pauses when the page is hidden, and holds still under reduced motion.
   Shares its engine with shared/hud-core.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset?.atlasApp !== 'the-hourglass' || !window.AtlasHUDCore || window.HourglassHUD) return;
  window.HourglassHUD = {replayBoot: () => boot(true)};

  const hud = window.AtlasHUDCore.engine({title: 'The Hourglass', tagline: 'OS 5.0 // Chronometer', bootKey: 'hourglass:hud-boot', bootLines: ['Calibrating the chronometer', 'Counting your weeks', 'Marking what matters', 'All systems nominal'], tilt: '#app .hourglass-opening'});
  const {node, svgNode, still, pad, started, automated, startExtras, startField, startFrame, frameTick, buildReactor, paintArcs, burstAt, boot} = hud;

  /* ── Life-clock rings: this year lived, and life against the planning horizon ── */
  function clockArcs() {
    const label = document.querySelector('#app .hg-progress-label')?.textContent || '';
    const note = document.querySelector('#app .hg-note')?.textContent || '';
    const year = Number((label.match(/(\d+)%/) || [])[1]);
    const age = Number((label.match(/Age\s+(\d+)/i) || [])[1]);
    const horizon = Number((note.match(/age\s+(\d+)/i) || [])[1]);
    const arcs = [];
    if (age && horizon) arcs.push({color: 'var(--hud-hue)', pct: Math.min(100, 100 * (age + (year || 0) / 100) / horizon), letter: '', label: 'Lifetime', value: 'Age ' + age + ' of ' + horizon});
    if (!Number.isNaN(year) && label) arcs.push({color: '#8cc8ff', pct: year, letter: '', label: 'This year', value: year + '% lived'});
    return arcs.length ? arcs : [{color: 'var(--hud-hue)', pct: 100, letter: ''}];
  }
  function mountRing(hero) {
    const face = hero.querySelector('.hourglass-opening-face');
    const art = face?.querySelector('.hourglass-title-art');
    if (!face || !art) return;
    let svg = face.querySelector(':scope>.hud-reactor');
    if (!svg) { svg = buildReactor(face, ''); face.append(svg); }
    face.classList.add('hud-reactor-host');
    const a = art.getBoundingClientRect(), f = face.getBoundingClientRect();
    if (!a.width) return;
    const size = Math.min(Math.hypot(a.width, a.height) * 1.18, f.width * 1.02, 340);
    Object.assign(svg.style, {width: size + 'px', height: size + 'px', left: (a.left - f.left + (a.width - size) / 2) + 'px', top: (a.top - f.top + (a.height - size) / 2) + 'px'});
    paintArcs(svg, clockArcs());
  }

  /* ── Live clock in the opening rail ──────────────────────────────────────── */
  let heroClock = null;
  function mountTelemetry() {
    const rail = document.querySelector('#app .hourglass-opening .hourglass-opening-rail');
    if (!rail) return;
    let tele = rail.querySelector('.hud-telemetry');
    if (!tele) {
      tele = node('span', 'hud-telemetry', rail);
      node('i', 'hud-live', tele);
      tele.append('T ');
      node('b', '', tele);
    }
    heroClock = tele.querySelector('b');
    tick();
  }
  function tick() {
    const now = new Date();
    const clock = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
    if (heroClock?.isConnected) heroClock.textContent = clock;
    frameTick(now);
  }

  /* ── Life wall: the weeks grid projected as a tilted 3D hologram ──────────
     Reads each week's state from the rendered grid (which stays in place, unseen,
     underneath) and draws it on a plane that leans back as it scrolls into view.
     Lived weeks glow amber, this week is a beam of light, milestones stand as
     pillars, and on first view your years fill in from birth to now. */
  let wall = null;
  function mountWall() {
    const grid = document.querySelector('#app .grid-wrap');
    if (!grid) { wall = null; return; }
    const cells = grid.querySelectorAll('.cell');
    const sig = cells.length + ':' + (grid.querySelector('.cell.now') ? [...cells].indexOf(grid.querySelector('.cell.now')) : -1);
    if (wall && wall.grid === grid && wall.sig === sig) return;
    const host = grid.parentElement;
    host.classList.add('hud-wall-host');
    grid.classList.add('hud-wall-grid');
    let canvas = host.querySelector(':scope>.hud-wall');
    if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'hud-wall'; canvas.setAttribute('aria-hidden', 'true'); grid.after(canvas); }
    const types = [...cells].map(c => {
      const tag = c.dataset.tag || '';
      const custom = c.getAttribute('style') && c.style.background;
      if (c.classList.contains('now')) return {t: 'now'};
      if (c.classList.contains('goal')) return {t: 'goal', tag};
      if (c.classList.contains('retire')) return {t: 'retire', tag};
      if (custom) return {t: 'mark', color: c.style.backgroundColor || '#f5a3c7', tag};
      if (c.classList.contains('mile')) return {t: 'mile', tag};
      if (c.classList.contains('lived')) return {t: 'lived'};
      if (c.classList.contains('build')) return {t: 'build'};
      return {t: 'free'};
    });
    const first = !wall;
    if (window.IntersectionObserver) new IntersectionObserver(e => { wallVisible = e[0].isIntersecting; kickWall(); }).observe(grid);
    if (!canvas.__pick) { canvas.__pick = true; canvas.addEventListener('click', pickWall); }
    wall = {grid, sig, canvas, types, pick: wall?.grid === grid ? wall.pick : -1, pickAt: 0, rows: Math.ceil(types.length / 52), born: first && !still() ? performance.now() : -1e9, glow: wall?.canvas === canvas ? wall.glow : window.AtlasHUDCore.bloom(canvas, {strength: 1.5, threshold: .3})};
    drawWall();
  }
  let wallRaf = 0, wallLast = 0;
  function drawWall(stamp) {
    wallRaf = 0;
    // Full speed while the years fill in; a gentle 25 frames a second after that.
    if (stamp && wall && stamp - wall.born > 1800 && stamp - wallLast < 40) { if (!still() && wallVisible) wallRaf = requestAnimationFrame(drawWall); return; }
    wallLast = stamp || 0;
    if (!wall || !wall.canvas.isConnected || document.hidden) return;
    const {grid, canvas, types, rows} = wall;
    const box = grid.getBoundingClientRect();
    const w = box.width, h = box.height;
    if (!w || !h) return;
    canvas.style.left = grid.offsetLeft + 'px'; canvas.style.top = grid.offsetTop + 'px';
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // A road of weeks: the years ahead nearest you, birth receding to the horizon,
    // so what is left reads large. Depth eases with the wall's place on screen.
    const centre = (box.top + h / 2) / window.innerHeight;
    const depth = still() ? 1.15 : .95 + Math.max(0, Math.min(1, centre)) * .5;
    const now = performance.now(), t = now / 1000;
    const grow = Math.min(1, (now - wall.born) / 1800);
    const ink = getComputedStyle(root).getPropertyValue('--hud-hue').trim() || '#ffb347';
    const gutter = 28, span = w - gutter - 10, cellNear = span / 52;
    const yNear = h - 6, rise = h - 22;
    const fAt = v => 1 / (1 + v / rows * depth), fFar = fAt(rows);
    const proj = (u, v) => {
      const f = fAt(rows - v);
      return [gutter + span / 2 + (u - 26) * cellNear * f, yNear - rise * (1 - f) / (1 - fFar), f];
    };
    const nowIndex = types.findIndex(x => x.t === 'now');
    const reach = grow < 1 ? Math.floor(grow * (nowIndex < 0 ? types.length : nowIndex)) : Infinity;
    const draws = [];
    for (let i = 0; i < types.length; i++) { // far rows (birth) first
      const v = Math.floor(i / 52), u = i % 52;
      const [x, y, f] = proj(u + .5, v + .5);
      const s = cellNear * f * .8, sh = Math.max(1, Math.abs(proj(u + .5, v + 1)[1] - proj(u + .5, v)[1]) * .74);
      let kind = types[i].t;
      if (kind !== 'now' && i > reach && (kind === 'lived' || kind === 'mile' || kind === 'mark')) kind = 'free';
      draws.push([kind, x, y, s, f, types[i].color, sh, i, types[i].tag]);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const [kind, x, y, s, f, , sh] of draws) {
      if (kind === 'free' || kind === 'build') {
        ctx.fillStyle = kind === 'build' ? 'rgba(69,200,216,' + (.14 + .16 * f) + ')' : 'rgba(47,209,128,' + (.10 + .16 * f) + ')';
        ctx.fillRect(x - s / 2, y - sh / 2, s, sh);
      }
    }
    // Lived weeks and markers, then a glow pass.
    ctx.globalCompositeOperation = 'lighter';
    for (const [kind, x, y, s, f, color, sh] of draws) {
      if (kind === 'lived') { ctx.fillStyle = ink; ctx.globalAlpha = .4 + .4 * f; ctx.fillRect(x - s / 2, y - sh / 2, s, sh); }
      else if (kind === 'mile' || kind === 'mark' || kind === 'goal' || kind === 'retire') {
        const c = kind === 'mile' ? '#b591ff' : kind === 'goal' ? '#f0683e' : kind === 'retire' ? '#45d8e8' : color;
        ctx.globalAlpha = 1; ctx.fillStyle = c; ctx.fillRect(x - s / 2, y - sh / 2, s, sh);
        // A short pillar of light.
        const g = ctx.createLinearGradient(x, y, x, y - s * 6);
        g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.globalAlpha = .7; ctx.fillRect(x - s * .18, y - s * 6, s * .36, s * 6);
      }
    }
    ctx.globalAlpha = 1;
    // Glow: a blurred copy of what is drawn so far.
    if (!still() && !wall.glow) { ctx.filter = 'blur(' + Math.max(2, cellNear * .45) + 'px)'; ctx.globalAlpha = .28; ctx.drawImage(canvas, 0, 0, w, h); ctx.filter = 'none'; ctx.globalAlpha = 1; }
    // This week: a beam rising off the wall with a pulsing ring.
    const here = draws.find(d => d[0] === 'now');
    if (here) {
      const [, x, y, s, , , sh] = here;
      const pulse = still() ? .5 : .5 + .5 * Math.sin(t * 3);
      const beam = ctx.createLinearGradient(x, y, x, y - h * .26);
      beam.addColorStop(0, 'rgba(255,255,255,.95)'); beam.addColorStop(.3, 'rgba(255,214,150,.35)'); beam.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(x - s * 1.4, y); ctx.lineTo(x - s * .25, y - h * .26); ctx.lineTo(x + s * .25, y - h * .26); ctx.lineTo(x + s * 1.4, y); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,' + (.35 + .5 * pulse) + ')'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x, y, s * (1.6 + pulse * 1.6), s * (.7 + pulse * .7), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(x - s / 2, y - sh / 2, s, sh);
    }
    ctx.globalCompositeOperation = 'source-over';
    { const [xl, y] = proj(0, 0), [xr] = proj(52, 0); const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,200,140,0)'); g.addColorStop(.5, 'rgba(255,200,140,.55)'); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(xl - 40, y - 1, xr - xl + 80, 1.5); }
    // Decade labels down the left edge.
    ctx.font = "500 10px 'JetBrains Mono',ui-monospace,monospace"; ctx.fillStyle = root.dataset.atlasTheme === 'dark' ? 'rgba(255,220,170,.75)' : ink; ctx.textAlign = 'right';
    for (let v = 0; v < rows; v += 10) { const [x, y, f] = proj(0, v + .5); ctx.globalAlpha = .4 + .6 * f; ctx.fillText(String(v), x - 5, y + 3); }
    ctx.globalAlpha = 1;
    // A scan line rides up the wall while it fills.
    if (grow < 1 && nowIndex >= 0) { const v = Math.floor(nowIndex * grow / 52), [xl, y] = proj(0, v), [xr] = proj(52, v); ctx.fillStyle = 'rgba(255,230,190,.7)'; ctx.fillRect(xl, y - 1, xr - xl, 2); }
    // The line where building ends and the free years begin.
    const retireIdx = types.findIndex(x => x.t === 'retire');
    if (retireIdx >= 0) {
      const v = Math.floor(retireIdx / 52), [xl, y] = proj(0, v), [xr] = proj(52, v);
      const g = ctx.createLinearGradient(xl, 0, xr, 0); g.addColorStop(0, 'rgba(69,216,232,.9)'); g.addColorStop(1, 'rgba(69,216,232,.1)');
      ctx.fillStyle = g; ctx.fillRect(xl, y - .75, xr - xl, 1.5);
      ctx.font = "600 10px 'JetBrains Mono',ui-monospace,monospace"; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(69,216,232,.95)';
      ctx.fillText('Free from ' + v, xl + 4, y - 5);
    }
    // A tag riding the top of this week's beam.
    if (here) {
      const [, x, y] = here, top = Math.max(20, y - h * .26 - 4), label = 'Now · ' + Math.floor(nowIndex / 52);
      ctx.font = "700 10px 'JetBrains Mono',ui-monospace,monospace"; const tw = ctx.measureText(label).width + 12;
      const tx = Math.max(gutter, Math.min(w - tw - 4, x - tw / 2));
      ctx.fillStyle = ink; ctx.fillRect(tx, top - 14, tw, 15); ctx.fillStyle = '#1d1a2e'; ctx.textAlign = 'left'; ctx.fillText(label, tx + 6, top - 3);
    }
    // Name tags on the pillars ahead, nudged apart so none overlap.
    { const placed = [], dark = root.dataset.atlasTheme === 'dark';
      ctx.font = "600 9.5px 'JetBrains Mono',ui-monospace,monospace"; ctx.textAlign = 'left';
      for (const d of draws.filter(d => d[8] && d[0] !== 'free').sort((a, b) => b[2] - a[2])) {
        const [kind, x, y, s, , color, , , tag] = d, c = kind === 'mile' ? '#b591ff' : kind === 'goal' ? '#f0683e' : kind === 'retire' ? '#45d8e8' : color;
        const tw = ctx.measureText(tag).width + 10, th = 14;
        let tx = Math.max(gutter, Math.min(w - tw - 2, x - tw / 2)), ty = y - s * 6 - th - 2;
        for (let n = 0; n < 6 && placed.some(r => tx < r[0] + r[2] + 3 && tx + tw + 3 > r[0] && ty < r[1] + r[3] + 2 && ty + th + 2 > r[1]); n++) ty -= th + 3;
        placed.push([tx, ty, tw, th]);
        ctx.strokeStyle = c; ctx.globalAlpha = .55; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - s * 6); ctx.lineTo(x, ty + th); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = dark ? 'rgba(20,18,34,.86)' : 'rgba(255,250,242,.92)'; ctx.fillRect(tx, ty, tw, th);
        ctx.strokeStyle = c; ctx.strokeRect(tx + .5, ty + .5, tw - 1, th - 1); ctx.fillStyle = dark ? '#f3ecdf' : '#2b2318'; ctx.fillText(tag, tx + 5, ty + 10);
      }
    }
    // Lock-on: brackets that snap onto the week you tapped.
    const picked = wall.pick >= 0 ? draws.find(d => d[7] === wall.pick) : null;
    if (picked) {
      const [, x, y, s, , , sh] = picked, k = still() ? 1 : Math.min(1, (now - wall.pickAt) / 260), e = 1 - Math.pow(1 - k, 3);
      const rw = Math.max(7, s * 1.6) * (1 + (1 - e) * 2.4), rh = Math.max(7, sh * 1.6) * (1 + (1 - e) * 2.4), L = Math.max(3, rw * .35);
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.globalAlpha = e; ctx.shadowColor = ink; ctx.shadowBlur = 8; ctx.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const cx = x + sx * rw / 2, cy = y + sy * rh / 2; ctx.moveTo(cx - sx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy - sy * L); }
      ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    wall.draws = draws;
    wall.glow?.render();
    if (!still() && wallVisible) wallRaf = requestAnimationFrame(drawWall);
    else if (picked && !still() && now - wall.pickAt < 300) wallRaf = requestAnimationFrame(drawWall);
  }
  function pickWall(e) {
    if (!wall?.draws) return;
    const r = wall.canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    let best = null, bd = Infinity;
    for (const d of wall.draws) { const dx = (d[1] - px) / Math.max(d[3], 3), dy = (d[2] - py) / Math.max(d[6], 3), q = dx * dx + dy * dy; if (q < bd) { bd = q; best = d; } }
    if (!best || bd > 9) return;
    wall.pick = best[7]; wall.pickAt = performance.now(); kickWall();
    window.HourglassPickWeek?.(best[7]);
  }
  let wallVisible = true;
  const kickWall = () => { if (!wallRaf && wall) wallRaf = requestAnimationFrame(drawWall); };
  addEventListener('scroll', kickWall, {passive: true});
  addEventListener('resize', kickWall);
  document.addEventListener('visibilitychange', kickWall);

  /* ── Re-attach after every render ────────────────────────────────────────── */
  let pending = 0, mutating = false, lastView = '';
  function decorate() {
    pending = 0; mutating = true;
    try {
      const hero = document.querySelector('#app .hourglass-opening');
      if (hero) mountRing(hero);
      mountTelemetry();
      mountWall();
      const view = document.querySelector('#app .tabbar button.on')?.dataset.tab || hero?.dataset.opening || '';
      if (lastView && view !== lastView) arriveView(view, lastView);
      lastView = view;
    } finally { mutating = false; }
  }

  /* ── HUD-native Hourglass. Motion that makes the app itself the instrument:
     - each tab's cards sweep in from the side of the tab you chose;
     - panels build in the first time they scroll into view;
     - figures decode like a readout, digits scrambling before they lock;
     - progress bars fill from empty.
     The decode only cycles the digits of text already on screen and always lands
     on the exact original, so nothing is ever left changed. Motion is off under
     reduced motion and left out for automated browsers, like the boot sequence. */
  const TABS = ['weeks', 'reckon', 'climb', 'setup'];
  const motionOK = () => !still() && !automated;
  const afterRender = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
  const BLOCK = '.hourglass-opening,.panel,.hg-overview';
  const blocks = () => [...document.querySelectorAll('#app :is(' + BLOCK + ')')].filter(b => !b.parentElement.closest(BLOCK) && !b.closest('[hidden],.atlas-page-source'));
  function arriveView(view, from) {
    if (!motionOK()) return;
    const dir = TABS.indexOf(view) >= TABS.indexOf(from) ? 'hud-warp-right' : 'hud-warp-left';
    for (const b of blocks()) {
      b.classList.remove('hud-warp-left', 'hud-warp-right'); void b.offsetWidth; b.classList.add(dir);
      setTimeout(() => b.classList.remove(dir), 650);
    }
    afterRender(() => stackIn(true));
  }

  const seen = new WeakSet();
  let stackObserver = null;
  function stackIn(fresh) {
    if (!motionOK() || !window.IntersectionObserver) return;
    stackObserver ||= new IntersectionObserver(entries => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting || seen.has(e.target)) continue;
        seen.add(e.target); stackObserver.unobserve(e.target);
        const t = e.target, d = Math.min(n++, 6) * 70;
        // Blocks already on screen as a tab opens are carried by the sweep; only rise the rest.
        if (!t.dataset.hudSwept) {
          t.style.setProperty('--hud-d', d + 'ms');
          t.classList.add('hud-rise');
          setTimeout(() => t.classList.remove('hud-rise'), 900 + d);
        }
        delete t.dataset.hudSwept;
        setTimeout(() => { decode(t); fill(t); }, d + 120);
      }
    }, {rootMargin: '0px 0px -8% 0px'});
    for (const b of blocks()) {
      if (seen.has(b) || b.matches('.hourglass-opening')) continue;
      if (fresh) { const r = b.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) b.dataset.hudSwept = '1'; }
      stackObserver.observe(b);
    }
  }

  // Figures: short numbers, percentages, years and "N days away" style counts.
  const FIGURE = /^(?:[\d][\d,.]*\s?(?:%|y)?|\d[\d,]*\s+(?:days?|weeks?|years?)(?:\s+(?:away|left))?)$/i;
  const decoding = new WeakSet();
  function decode(scope) {
    for (const el of scope.querySelectorAll('strong,b,span,div,p')) {
      if (el.children.length || decoding.has(el) || el.closest('.grid-wrap,.hud-telemetry,.hud-reactor,input,select,textarea')) continue;
      const text = el.textContent.trim();
      if (!text || text.length > 20 || !FIGURE.test(text)) continue;
      scramble(el, el.textContent);
    }
  }
  function scramble(el, final) {
    decoding.add(el);
    const digits = [...final].map((c, i) => /\d/.test(c) ? i : -1).filter(i => i >= 0);
    const t0 = performance.now(), D = 760, gap = 300 / Math.max(digits.length, 1);
    el.classList.add('hud-decoding');
    const step = now => {
      if (!el.isConnected) return;
      const k = now - t0;
      const chars = [...final];
      digits.forEach((i, n) => { if (k < D - (digits.length - n) * gap * .4) chars[i] = String(Math.floor(Math.random() * 10)); });
      el.textContent = chars.join('');
      if (k < D) requestAnimationFrame(step);
      else { el.textContent = final; el.classList.remove('hud-decoding'); }
    };
    requestAnimationFrame(step);
  }
  function fill(scope) {
    for (const bar of scope.querySelectorAll('.bar,.hg-meter')) {
      bar.classList.remove('hud-fill'); void bar.offsetWidth; bar.classList.add('hud-fill');
      setTimeout(() => bar.classList.remove('hud-fill'), 1300);
    }
  }

  const schedule = () => { if (!pending) pending = requestAnimationFrame(decorate); };
  function watchApp() {
    const app = document.getElementById('app');
    if (!app) return;
    new MutationObserver(records => {
      if (mutating) return;
      for (const r of records) {
        if (r.target.closest?.('.hud-telemetry,.hud-reactor,.hud-decoding')) continue;
        if (r.type === 'attributes' || r.addedNodes.length) { schedule(); break; }
      }
    }).observe(app, {childList: true, subtree: true, attributes: true, attributeFilter: ['data-opening']});
    window.addEventListener('resize', schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  }

  /* ── Logging feedback: a shockwave from the control you pressed ──────────── */
  document.addEventListener('click', e => {
    const control = e.target.closest?.('#app :is(.btn,button)');
    if (!control || control.closest('.atlas-page-dock,.atlas-header-actions')) return;
    const text = control.textContent.trim().toLowerCase();
    if (/^(save|add|done)\b/.test(text) && control.closest('form,dialog,.modal,[role=dialog]')) burstAt(control, 'Logged');
    else if (control.id === 'makeWall') burstAt(control, 'Rendering');
  }, true);

  function init() {
    root.classList.add('hud-on');
    startField();
    startExtras();
    startFrame();
    boot();
    node('div', 'hud-scan', document.body);
    watchApp(); schedule();
    afterRender(() => { stackIn(false); const top = document.querySelector('#app .hg-overview'); if (top && motionOK()) setTimeout(() => { decode(top); fill(top); }, 400); });
    setInterval(() => { if (!document.hidden) tick(); }, 1000);
    tick();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

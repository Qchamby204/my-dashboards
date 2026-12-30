/* Life Ledger HUD. Decorative layer only: it reads the rendered page and never
   touches Ledger records. Everything it adds is aria-hidden and pointer-transparent,
   pauses when the page is hidden, and holds still under reduced motion.
   In the Daylight look (shared/ledger-daylight.js) only the motion runs: the unlock
   moment, logging bursts, habit beams, view and card entrances and badge states.
   The field, frame, boot, reactor rings, telemetry and holograms stay off. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (root.dataset.atlasApp !== 'life-ledger' || !window.AtlasHUDCore || window.LedgerHUD) return;
  const daylight = root.dataset.ledgerLook === 'daylight';
  window.LedgerHUD = {replayBoot: () => boot(true)};

  const hud = window.AtlasHUDCore.engine({title: 'Life Ledger', tagline: 'OS 5.0 // Value matrix online', bootKey: 'lifeledger:hud-boot', bootLines: ['Calibrating value matrix', 'Restoring check-in state', 'Projecting hologram', 'All systems nominal'], accentVars: ['--neo-accent'], tilt: '.ledger-opening'});
  const {node, svgNode, still, pad, started, automated, startExtras, startField, startFrame, frameTick, buildReactor, paintArcs, boot} = hud;

  /* ── Reactor rings around the hologram ───────────────────────────────────── */
  function mountReactor(host, arcs, label) {
    const canvas = host.querySelector('.ledger-projector');
    if (!canvas) return;
    let svg = host.querySelector(':scope>.hud-reactor');
    if (!svg) { svg = buildReactor(host, label); host.append(svg); }
    host.classList.add('hud-reactor-host');
    const place = () => {
      if (!canvas.isConnected) return;
      Object.assign(svg.style, {left: canvas.offsetLeft + 'px', top: canvas.offsetTop + 'px', width: canvas.offsetWidth + 'px', height: canvas.offsetHeight + 'px'});
    };
    place(); requestAnimationFrame(place);
    paintArcs(svg, arcs);
  }
  function todayArcs() {
    return [...document.querySelectorAll('#ledger-view-today .ledger-value-jump')].map(b => ({
      color: b.style.getPropertyValue('--ledger-value').trim() || 'var(--neo-accent)',
      pct: Math.max(0, Math.min(100, parseFloat(b.style.getPropertyValue('--value-done')) || 0)),
      letter: (b.querySelector('span')?.textContent || '').trim().charAt(0).toUpperCase(),
      label: (b.querySelector('span')?.textContent || '').trim(),
      value: (b.textContent.match(/(\d+)\s*\/\s*(\d+)/) || []).slice(1).join(' of ') + ' done',
      done: (b.querySelector('span')?.textContent || 'Value').trim() + ' complete',
    }));
  }

  /* ── Live readouts inside the check-in card ──────────────────────────────── */
  let heroClock = null;
  function mountTelemetry() {
    const title = document.querySelector('#ledger-view-today .ledger-day-title');
    if (!title || title.querySelector('.hud-telemetry')) { heroClock = title?.querySelector('.hud-telemetry b') || heroClock; return; }
    const tele = node('div', 'hud-telemetry', title);
    node('i', 'hud-live', tele);
    tele.append('Live ');
    heroClock = node('b', '', tele);
    node('span', 'hud-sync', tele).textContent = ' // Sync OK';
    tick();
  }
  function tick() {
    const now = new Date();
    const clock = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
    if (heroClock?.isConnected) hud.put(heroClock, clock);
    frameTick(now);
  }

  /* ── Holographic stage under each activity's art ─────────────────────────── */
  function mountHolo() {
    for (const art of document.querySelectorAll('#ledger-log .ledger-card-art')) {
      if (art.querySelector(':scope>.hud-holo')) continue;
      const holo = node('span', 'hud-holo', art);
      node('i', 'hud-holo-beam', holo); node('i', 'hud-holo-pad', holo); node('i', 'hud-holo-pad b', holo);
    }
  }

  /* ── Unlock moment: light gathers, the badge lands on the flash, then sparks and
     slow rays. Drawn once inside the award dialog, which sits in the browser's top
     layer above every other effect. Level-ups and rewards share it. Stops itself
     after six seconds; reduced motion shows the finished card. */
  function playMoment() {
    const dialog = document.querySelector('dialog.ledger-reward[open][data-moment]');
    if (!dialog || dialog.dataset.played || still()) return;
    dialog.dataset.played = 'true';
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'ledger-moment-fx'; canvas.setAttribute('aria-hidden', 'true');
    dialog.prepend(canvas);
    const W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const probe = node('i', '', dialog), css = name => { probe.style.color = 'var(' + name + ',#5ff4ff)'; const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [95, 244, 255]; return m.slice(0, 3).map(Number); };
    const hue = css('--award-hue'), metal = css('--tier-hi'), tier = Number(dialog.dataset.tier) || 2;
    probe.remove();
    const ink = (c, a) => 'rgba(' + c.join(',') + ',' + Math.max(0, a) + ')';
    const badge = dialog.querySelector('.ledger-achievement-badge') || dialog.querySelector('.panel');
    // Layout position, so the landing animation's own transform does not move the centre.
    let cx = W / 2, cy = H * .36;
    if (badge) { let x = badge.offsetWidth / 2, y = badge.offsetHeight / 2, n = badge; while (n && n !== dialog) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } cx = x; cy = y - dialog.scrollTop; }
    const R = Math.hypot(W, H) * .55, HIT = .78, END = 6, rnd = (a, b) => a + Math.random() * (b - a);
    const motes = Array.from({length: 70}, () => ({a: rnd(0, 6.283), d: rnd(.35, 1), t: rnd(0, .3), w: rnd(.8, 2.2)}));
    const sparks = Array.from({length: 60 + tier * 25}, () => ({a: rnd(0, 6.283), v: rnd(.15, 1), w: rnd(.8, 2.6), life: rnd(1, 2.6), metal: Math.random() < .55}));
    const t0 = performance.now();
    const frame = now => {
      if (!canvas.isConnected) return;
      const k = (now - t0) / 1000, h = k - HIT, fade = Math.min(1, (END - k) / 1.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (k >= END) { canvas.remove(); return; }
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      if (h < 0) {
        const p = k / HIT;
        for (const m of motes) {
          const q = Math.max(0, Math.min(1, (p - m.t) / (1 - m.t))), e = q * q * q, r = m.d * R * .75 * (1 - e), a = m.a + e * 2.4, r2 = r + 26 * q;
          ctx.strokeStyle = ink(hue, q * .9); ctx.lineWidth = m.w;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a - .05) * r2, cy + Math.sin(a - .05) * r2); ctx.stroke();
        }
        ctx.strokeStyle = ink(metal, p); ctx.lineWidth = 1 + p * 2;
        ctx.beginPath(); ctx.arc(cx, cy, 40 + (1 - p) * 210, -1.57, -1.57 + p * 6.283); ctx.stroke();
      } else {
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 230);
        glow.addColorStop(0, ink(hue, (.34 + Math.max(0, .6 - h)) * fade)); glow.addColorStop(1, ink(hue, 0));
        ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(h * .16);
        const rays = 10 + tier * 2, len = R * Math.min(1, h * 2.2);
        for (let i = 0; i < rays; i++) {
          ctx.rotate(6.283 / rays);
          const ray = ctx.createLinearGradient(0, 0, len || 1, 0); ray.addColorStop(0, ink(i % 2 ? hue : metal, .2 * fade)); ray.addColorStop(1, ink(hue, 0));
          ctx.fillStyle = ray; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, -9 - (i % 3) * 9); ctx.lineTo(len, 9 + (i % 3) * 9); ctx.fill();
        }
        ctx.restore();
        for (let i = 0; i < 3; i++) {
          const q = h - i * .14; if (q <= 0 || q > 1.2) continue;
          ctx.strokeStyle = ink(i === 1 ? metal : hue, .9 - q * .8); ctx.lineWidth = 4 - i;
          ctx.beginPath(); ctx.arc(cx, cy, 60 + (1 - Math.pow(1 - q / 1.2, 3)) * R * .9, 0, 6.283); ctx.stroke();
        }
        for (const s of sparks) {
          const q = h / s.life; if (q >= 1) continue;
          const d = 60 + (1 - Math.pow(1 - q, 3)) * R * .6 * s.v, drop = 120 * q * q, x = cx + Math.cos(s.a) * d, y = cy + Math.sin(s.a) * d + drop, tail = 20 * (1 - q) * s.v;
          ctx.strokeStyle = h < .1 ? 'rgba(255,255,255,.95)' : ink(s.metal ? metal : hue, 1 - q); ctx.lineWidth = s.w * (1 - q * .5);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(s.a) * tail, y - Math.sin(s.a) * tail - drop * .08); ctx.stroke();
        }
        if (h < .32) { ctx.fillStyle = 'rgba(255,255,255,' + (.75 * (1 - h / .32)) + ')'; ctx.fillRect(0, 0, W, H); }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ── Re-attach after every Ledger render ─────────────────────────────────── */
  let pending = 0, mutating = false;
  function decorate() {
    pending = 0; mutating = true;
    try {
      if (!daylight) {
        const today = document.getElementById('ledger-today-readout');
        if (today && !today.closest('[hidden]')) mountReactor(today, todayArcs());
        const award = document.getElementById('ledger-achievement-readout');
        if (award && !award.closest('[hidden]')) {
          const frac = Math.max(0, Math.min(1, Number(award.dataset.fraction) || 0));
          mountReactor(award, [{color: 'var(--hud-amber)', pct: frac * 100, letter: '', label: 'Next award', value: Math.round(frac * 100) + '% of the way', done: 'Award unlocked', scene: true}], '');
        }
        mountTelemetry();
        mountHolo();
      }
      markBadges();
      playMoment();
    } finally { mutating = false; }
  }
  const schedule = () => { if (!pending) pending = requestAnimationFrame(decorate); };

  function watchApp(app) {
    new MutationObserver(records => {
      if (mutating) return;
      for (const r of records) {
        if (r.type === 'attributes') {
          const card = r.target;
          if (card.classList?.contains('ledger-habit-card') && card.getAttribute('aria-hidden') === 'false' && !still()) {
            card.classList.remove('hud-materialize'); void card.offsetWidth; card.classList.add('hud-materialize');
            setTimeout(() => card.classList.remove('hud-materialize'), 520);
          }
          continue;
        }
        if ([...r.addedNodes].some(n => n.nodeType === 1 && !n.matches?.('.hud-reactor,.hud-telemetry,.hud-holo'))) { schedule(); break; }
        if (r.target.nodeType === 1 && !r.target.closest?.('.hud-telemetry,.hud-reactor,.hud-holo') && r.addedNodes.length) { schedule(); break; }
      }
    }).observe(app, {childList: true, subtree: true, attributes: true, attributeFilter: ['aria-hidden', 'hidden']});
    // Switching tabs only toggles hidden; reactors need measuring once visible.
    app.addEventListener('click', e => { if (e.target.closest('.ledger-nav button,.ledger-value-jump,[data-view]')) schedule(); });
    window.addEventListener('resize', schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  }

  /* ── Logging feedback: a shockwave from the control you pressed ──────────── */
  function burstAt(control) {
    if (still()) return;
    const box = control.getBoundingClientRect();
    if (!box.width) return;
    const card = control.closest('.ledger-habit-card,.row');
    const accent = card ? getComputedStyle(card).getPropertyValue('--ledger-card-accent').trim() || getComputedStyle(card).getPropertyValue('--ledger-list-accent').trim() : '';
    const xp = (card?.querySelector('.ledger-card-xp strong')?.textContent || '').trim();
    const burst = node('div', 'hud-burst', document.body);
    burst.style.left = box.left + box.width / 2 + 'px';
    burst.style.top = box.top + box.height / 2 + 'px';
    if (accent) burst.style.setProperty('--burst', accent);
    node('i', 'hud-burst-ring', burst); node('i', 'hud-burst-ring b', burst); node('i', 'hud-burst-flash', burst);
    const tag = node('span', 'hud-burst-tag', burst);
    tag.textContent = 'Logged' + (xp ? '  ' + xp : '');
    setTimeout(() => burst.remove(), 1100);
  }
  document.addEventListener('click', e => {
    const control = e.target.closest?.('#ledger-log [data-act="toggle"]');
    if (control && control.getAttribute('aria-pressed') !== 'true') burstAt(control);
  }, true);

  /* ── Habit beams: marking a habit done fires light from the card to its value's
     star, which flares, then on into the projector core. Only fires when the value's
     count actually rises; reads the page and changes nothing. */
  const valueTile = name => [...document.querySelectorAll('#ledger-view-today .ledger-value-jump')].find(b => (b.querySelector('span')?.textContent || '').trim() === name);
  const doneCount = tile => Number((tile?.textContent.match(/(\d+)\s*\/\s*\d+/) || [])[1] || 0);
  function fireBeam(from, tile) {
    const color = tile.style.getPropertyValue('--ledger-value').trim() || 'var(--hud-hue)';
    tile.classList.remove('hud-value-hit'); void tile.offsetWidth; tile.classList.add('hud-value-hit');
    setTimeout(() => tile.classList.remove('hud-value-hit'), 1400);
    if (still()) return;
    const to = tile.getBoundingClientRect();
    const core = document.querySelector('#ledger-today-readout .ledger-projector')?.getBoundingClientRect();
    const W = innerWidth, H = innerHeight;
    const clampY = y => Math.max(8, Math.min(H - 8, y));
    const a = [from.left + from.width / 2, clampY(from.top + from.height / 2)];
    const b = [to.left + to.width / 2, clampY(to.top + to.height / 2)];
    const svg = svgNode('svg', {class: 'hud-beam', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true'});
    svg.style.setProperty('--beam', color);
    const bend = (x1, y1, x2, y2) => 'M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2 + (x1 < x2 ? -60 : 60)) + ' ' + Math.min(y1, y2) + ' ' + x2 + ' ' + y2;
    const legs = [bend(a[0], a[1], b[0], b[1])];
    if (core && core.width) legs.push(bend(b[0], b[1], core.left + core.width / 2, clampY(core.top + core.height / 2)));
    legs.forEach((d, i) => {
      const glow = svgNode('path', {d, class: 'hud-beam-glow', pathLength: 100}, svg);
      const line = svgNode('path', {d, class: 'hud-beam-line', pathLength: 100}, svg);
      for (const n of [glow, line]) n.style.animationDelay = (i * .55) + 's';
    });
    document.body.append(svg);
    setTimeout(() => svg.remove(), 1700);
  }
  function watchBeams() {
    document.addEventListener('click', e => {
      const btn = e.target.closest?.('#ledger-log .ledger-habit-card .btn.tap');
      if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
      const card = btn.closest('.ledger-habit-card');
      const name = (card.querySelector('.ledger-card-value, .eyebrow')?.textContent || '').trim();
      const tile = valueTile(name);
      if (!tile) return;
      const before = doneCount(tile), from = btn.getBoundingClientRect();
      // The count rises once the Ledger has saved the mark, a few hundred ms later.
      let tries = 0;
      const check = () => { const now = valueTile(name); if (now && doneCount(now) > before) fireBeam(from, now); else if (++tries < 10) setTimeout(check, 100); };
      setTimeout(check, 120);
    }, true);
  }

  /* ── HUD-native Ledger (pilot). Motion that makes the app itself feel like the
     display, not just its opening card:
     - views warp in from the side of the tab you chose;
     - the next habit card builds in like a hologram after you act on one;
     - Progress panels, value rows and badges materialise as they scroll in;
     - earned badges are lit, locked ones are wireframe.
     Entrance motion uses only opacity, clipping and light (nothing moves layout),
     is skipped under reduced motion, and is left out for automated browsers, like
     the boot sequence, so layout checks never measure a half-drawn view. */
  const VIEWS = ['today', 'timeline', 'progress', 'achievements'];
  const motionOK = () => !still() && !automated;
  // The Ledger rebuilds its views and cards on each render, so these follow taps,
  // then look at whatever is on screen a couple of frames later.
  const afterRender = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
  let lastIndex = 0;
  function watchViews() {
    document.addEventListener('click', e => {
      const btn = e.target.closest?.('.ledger-nav button[id^="ledger-nav-"]');
      if (!btn) return;
      const i = VIEWS.indexOf(btn.id.replace('ledger-nav-', ''));
      if (i < 0 || i === lastIndex) return;
      const from = lastIndex; lastIndex = i;
      if (!motionOK()) return;
      afterRender(() => {
        const v = document.getElementById('ledger-view-' + VIEWS[i]);
        if (!v || v.hidden) return;
        v.classList.add(i > from ? 'hud-warp-right' : 'hud-warp-left');
        setTimeout(() => v.classList.remove('hud-warp-left', 'hud-warp-right'), 650);
        stackIn(v);
      });
    }, true);
  }
  // The habit cards sit side by side; the current one is whichever is on screen.
  const visibleCard = () => [...document.querySelectorAll('#ledger-log .ledger-habit-card')].find(c => { const r = c.getBoundingClientRect(); return r.width && r.left > -r.width / 2 && r.left < innerWidth - r.width / 2; });
  const currentHabit = () => visibleCard()?.querySelector('[data-habit]')?.dataset.habit || '';
  function watchHabitCard() {
    document.addEventListener('click', e => {
      if (!e.target.closest?.('#ledger-log button')) return;
      const before = currentHabit();
      // The Ledger moves to the next habit after a short beat; watch for it for a second.
      let tries = 0;
      const check = () => afterRender(() => {
        const card = visibleCard();
        if (card && motionOK() && currentHabit() !== before) {
          card.classList.add('hud-materialize');
          setTimeout(() => card.classList.remove('hud-materialize'), 900);
        } else if (++tries < 8) setTimeout(check, 120);
      });
      setTimeout(check, 30);
    }, true);
  }
  // Panels, value rows and badges materialise the first time they scroll in.
  const seen = new WeakSet();
  let stackObserver = null;
  const STACK = '#ledger-view-progress .panel, #ledger-view-achievements .panel, .ledger-achievement-record';
  function stackIn(scope) {
    if (!motionOK() || !window.IntersectionObserver) return;
    stackObserver ||= new IntersectionObserver(entries => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting || seen.has(e.target)) continue;
        seen.add(e.target); stackObserver.unobserve(e.target);
        e.target.style.setProperty('--hud-d', (n++ * 55) + 'ms');
        e.target.classList.add('hud-rise');
        setTimeout(() => e.target.classList.remove('hud-rise'), 900 + n * 55);
      }
    }, {rootMargin: '0px 0px -6% 0px'});
    for (const n of (scope || document).querySelectorAll(STACK)) if (!seen.has(n)) stackObserver.observe(n);
  }
  function markBadges() {
    for (const rec of document.querySelectorAll('.ledger-achievement-record')) {
      const earned = rec.dataset.earned === 'true';
      rec.classList.toggle('hud-earned', earned);
      rec.classList.toggle('hud-locked', !earned);
    }
  }

  function init() {
    if (!daylight) {
      root.classList.add('hud-on');
      startField();
      startExtras();
      startFrame();
      boot();
    }
    const app = document.getElementById('app');
    if (app) { watchApp(app); schedule(); }
    watchBeams();
    watchViews();
    watchHabitCard();
    // Continuous decorative motion (the badge emblems' slow turn) only where motion is wanted.
    const syncMotion = () => root.classList.toggle('hud-live-motion', motionOK());
    syncMotion(); window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', syncMotion);
    markBadges(); stackIn();
    if (daylight) return;
    setInterval(() => { if (!document.hidden) tick(); }, 1000);
    tick();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

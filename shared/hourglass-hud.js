/* The Hourglass HUD. Decorative layer only: it reads the rendered page and never
   touches dates, milestones, bonds or settings. Everything it adds is aria-hidden and pointer-transparent,
   pauses when the page is hidden, and holds still under reduced motion.
   Shares its engine with shared/hud-core.js.
   In the Daylight look (shared/hourglass-daylight.js) only the life wall and the motion run:
   the wall, the page sweep, panels rising, bars filling and the ripple on save. The field,
   frame, boot, scanlines, reactor rings and telemetry clock stay off. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset?.atlasApp !== 'the-hourglass' || !window.AtlasHUDCore || window.HourglassHUD) return;
  window.HourglassHUD = {replayBoot: () => boot(true)};
  const daylight = root.dataset.hourglassLook === 'daylight';
  const WALL_FONT = daylight ? "'Hanken Grotesk',system-ui,sans-serif" : "'JetBrains Mono',ui-monospace,monospace";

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
    if (heroClock?.isConnected) hud.put(heroClock, clock);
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
    if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'hud-wall'; canvas.setAttribute('role', 'img'); grid.after(canvas); }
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
    if (!canvas.__pick) { canvas.__pick = true; canvas.tabIndex = 0; canvas.setAttribute('aria-label', 'Life wall. Tap a week to read it. Use the time rail beside it, or the arrow keys, to move through the years.'); wireWall(canvas); }
    const nowAt = types.findIndex(x => x.t === 'now'), keep = wall?.grid === grid;
    wall = {grid, sig, canvas, types, focus: keep ? wall.focus : (nowAt >= 0 ? Math.floor(nowAt / 52) + .5 : 0), vel: 0, drag: false, tween: null,
      birthYear: +(grid.dataset.birthYear || 0), pick: keep ? wall.pick : -1, pickAt: 0, rows: Math.ceil(types.length / 52), born: first && !still() ? performance.now() : -1e9, glow: wall?.canvas === canvas ? wall.glow : window.AtlasHUDCore.bloom(canvas, daylight ? {strength: .55, threshold: .5} : {strength: 1.5, threshold: .3})};
    drawWall();
  }
  let wallRaf = 0, wallLast = 0;
  function drawWall(stamp) {
    wallRaf = 0;
    if (!wall || !wall.canvas.isConnected || document.hidden) return;
    const now = performance.now(), t = now / 1000;
    // Momentum and tweens on the focus row.
    let moving = false;
    if (wall.tween) {
      const k = Math.min(1, (now - wall.tween.t0) / 650), e = 1 - Math.pow(1 - k, 3);
      wall.focus = wall.tween.from + (wall.tween.to - wall.tween.from) * e;
      window.HourglassWallMoved?.(wall.focus);
      if (k >= 1) wall.tween = null; else moving = true;
    } else if (!wall.drag && Math.abs(wall.vel) > .002) {
      wall.focus += wall.vel * 16; wall.vel *= .93; moving = true;
      window.HourglassWallMoved?.(Math.max(0, Math.min(wall.rows, wall.focus)));
    }
    wall.focus = Math.max(0, Math.min(wall.rows, wall.focus));
    // Idle frames run gently once the years have filled in.
    if (!moving && !wall.drag && stamp && stamp - wall.born > 1800 && stamp - wallLast < 40) { if (!still() && wallVisible) wallRaf = requestAnimationFrame(drawWall); return; }
    wallLast = stamp || 0;
    const {grid, canvas, types, rows} = wall;
    const box = grid.getBoundingClientRect();
    const w = box.width, h = box.height;
    if (!w || !h) return;
    // Write the canvas box only when it moved, so still frames dirty no layout.
    for (const [k, v] of [['left', grid.offsetLeft + 'px'], ['top', grid.offsetTop + 'px'], ['width', w + 'px'], ['height', h + 'px']]) if (canvas.style[k] !== v) canvas.style[k] = v;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const ctx = canvas.getContext('2d');
    const dark = root.dataset.atlasTheme === 'dark';
    const grow = Math.min(1, (now - wall.born) / 1800);
    const ink = getComputedStyle(root).getPropertyValue('--hud-hue').trim() || '#ffb347';
    const bg = getComputedStyle(root).getPropertyValue('--neo-content-surface').trim();
    // Daylight colours come from the page's own week tokens, so the wall, bands and key agree:
    // lived weeks are warm sand that deepens toward birth, the years ahead are sky and sage.
    const toneKey = daylight ? (dark ? 'd' : 'l') + (root.dataset.hourglassSky || '') : '';
    const tone = !daylight ? null : wall.toneKey === toneKey ? wall.tone : (wall.toneKey = toneKey, wall.tone = (() => { const cs = getComputedStyle(root), rgb = v => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = '#000'; c.fillStyle = cs.getPropertyValue(v).trim() || '#000'; const m = c.fillStyle.match(/[\da-f]{2}/gi); return c.fillStyle[0] === '#' ? m.slice(0, 3).map(x => parseInt(x, 16)) : (c.fillStyle.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
      return {lived: rgb('--hgx-lived'), deep: rgb('--hd-wall-deep'), build: rgb('--hd-wall-build'), free: rgb('--hd-wall-free'), mile: rgb('--hgx-mile'), goal: rgb('--hgx-goal'), retire: rgb('--hgx-retire')}; })());
    const hex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    const pill = (c, x, y, w2, h2) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w2, h2, h2 / 2); else c.rect(x, y, w2, h2); };
    // Once the wall is still, only this week's beam changes from frame to frame. The weeks
    // under it and the labels over it are kept as two layers and redrawn only when the wall
    // moves, resizes, changes theme or a week is picked; the picture is the same either way.
    const settled = grow >= 1 && !moving && !wall.drag && !(wall.pick >= 0 && now - wall.pickAt < 300);
    const key = [canvas.width, canvas.height, w, h, wall.focus, dark, ink, bg, wall.pick, wall.sig, root.dataset.hourglassSky || ''].join('|');
    const device = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
    // While the wall moves or fills in, paint straight onto it; layers are built only for a still wall.
    const layer = n => {
      if (!settled) return ctx;
      const layers = wall.layers || (wall.layers = {}), c = layers[n] || (layers[n] = document.createElement('canvas'));
      if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; }
      const x = c.getContext('2d'); device(x); x.clearRect(0, 0, c.width, c.height); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      return x;
    };
    const stamp2 = (img) => { if (img === canvas) return; device(ctx); ctx.drawImage(img, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    if (settled && wall.layerKey === key && wall.paintBeam) {
      // Repaint just the beam's box; every other pixel already holds this picture.
      const r = wall.beamBox;
      if (r) {
        device(ctx); ctx.save(); ctx.beginPath(); ctx.rect(r[0], r[1], r[2], r[3]); ctx.clip(); ctx.clearRect(r[0], r[1], r[2], r[3]);
        stamp2(wall.layers.base);
        wall.paintBeam(ctx, t);
        ctx.globalCompositeOperation = 'source-over';
        stamp2(wall.layers.top);
        wall.paintEnd(ctx, now);
        ctx.restore(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        wall.glow?.render();
      }
      if (!still() && wallVisible) wallRaf = requestAnimationFrame(drawWall);
      return;
    }
    wall.layerKey = null;
    device(ctx); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = layer('base');
    // A drum of weeks: birth at the bottom, the horizon at the top, and the years
    // around the focus row turned toward you. Drag to roll it through time.
    const gutter = 28, span = w - gutter - 10, cellNear = span / 52;
    const cy = h / 2, R = h * .48, arc = rows * .5, F = wall.focus;
    const ang = v => Math.max(-1.5, Math.min(1.5, (v - F) / arc * (Math.PI / 2)));
    const proj = (u, v) => {
      const a = ang(v), f = .5 + .5 * Math.cos(a);
      return [gutter + span / 2 + (u - 26) * cellNear * f, cy - R * Math.sin(a), f, Math.abs((v - F) / arc) < 1.02];
    };
    wall.proj = proj;
    const nowIndex = types.findIndex(x => x.t === 'now');
    const reach = grow < 1 ? Math.floor(grow * (nowIndex < 0 ? types.length : nowIndex)) : Infinity;
    const draws = [];
    for (let i = 0; i < types.length; i++) {
      const v = Math.floor(i / 52), u = i % 52;
      const [x, y, f, vis] = proj(u + .5, v + .5);
      if (!vis) continue;
      const s = cellNear * f * .8, sh = Math.max(.8, Math.abs(proj(u + .5, v + 1)[1] - proj(u + .5, v)[1]) * .74);
      let kind = types[i].t;
      if (kind !== 'now' && i > reach && (kind === 'lived' || kind === 'mile' || kind === 'mark')) kind = 'free';
      draws.push([kind, x, y, s, f, types[i].color, sh, i, types[i].tag]);
    }
    draws.sort((a, b) => a[4] - b[4]); // the back of the drum first
    base.globalCompositeOperation = 'source-over';
    for (const [kind, x, y, s, f, , sh] of draws) {
      if ((kind === 'free' || kind === 'build') && tone) {
        base.fillStyle = 'rgba(' + tone[kind].join(',') + ',' + (.14 + .5 * f * f) + ')';
        base.fillRect(x - s / 2, y - sh / 2, s, sh);
      } else if (kind === 'free' || kind === 'build') {
        base.fillStyle = kind === 'build' ? 'rgba(69,200,216,' + (.06 + .26 * f * f) + ')' : 'rgba(47,209,128,' + (.05 + .22 * f * f) + ')';
        base.fillRect(x - s / 2, y - sh / 2, s, sh);
      }
    }
    base.globalCompositeOperation = dark && !tone ? 'lighter' : 'source-over';
    const nowRow = Math.max(1, Math.floor(Math.max(0, types.findIndex(x => x.t === 'now')) / 52));
    for (const [kind, x, y, s, f, color, sh, i] of draws) {
      if (kind === 'lived' && tone) { const k = Math.min(1, Math.floor(i / 52) / nowRow); base.fillStyle = hex(tone.deep.map((d, n) => d + (tone.lived[n] - d) * k)); base.globalAlpha = .3 + .7 * f * f; base.fillRect(x - s / 2, y - sh / 2, s, sh); }
      else if (kind === 'lived') { base.fillStyle = ink; base.globalAlpha = .15 + .75 * f * f; base.fillRect(x - s / 2, y - sh / 2, s, sh); }
      else if (kind === 'mile' || kind === 'mark' || kind === 'goal' || kind === 'retire') {
        const c = tone && kind !== 'mark' ? hex(tone[kind]) : kind === 'mile' ? '#b591ff' : kind === 'goal' ? '#f0683e' : kind === 'retire' ? '#45d8e8' : color;
        base.globalAlpha = .4 + .6 * f; base.fillStyle = c; base.fillRect(x - s / 2, y - sh / 2, s, sh);
        const g = base.createLinearGradient(x, y, x, y - s * 6);
        g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
        base.fillStyle = g; base.globalAlpha = .7 * f; base.fillRect(x - s * .18, y - s * 6, s * .36, s * 6);
      }
    }
    base.globalAlpha = 1;
    if (!still() && !wall.glow && dark) { base.filter = 'blur(' + Math.max(2, cellNear * .45) + 'px)'; base.globalAlpha = .28; base.drawImage(base.canvas, 0, 0, w, h); base.filter = 'none'; base.globalAlpha = 1; }
    if (tone) {
      // Daylight: the wheel is lit from the front. Weeks turned toward you catch the light; the
      // years rolling away over the top and under the bottom fall into soft shade.
      base.globalCompositeOperation = 'source-atop';
      const lit = base.createLinearGradient(0, cy - R, 0, cy + R);
      lit.addColorStop(0, dark ? 'rgba(6,10,22,.55)' : 'rgba(70,52,30,.28)');
      lit.addColorStop(.38, 'rgba(255,255,255,0)');
      lit.addColorStop(.5, dark ? 'rgba(255,240,210,.16)' : 'rgba(255,255,255,.3)');
      lit.addColorStop(.62, 'rgba(255,255,255,0)');
      lit.addColorStop(1, dark ? 'rgba(6,10,22,.55)' : 'rgba(70,52,30,.28)');
      base.fillStyle = lit; base.fillRect(0, 0, w, h);
      base.globalCompositeOperation = 'source-over';
    }
    stamp2(base.canvas);
    ctx.globalCompositeOperation = dark && !tone ? 'lighter' : 'source-over';
    // This week: a beam with a pulsing ring.
    const here = draws.find(d => d[0] === 'now');
    // The box the beam and its widest ring can reach, in canvas pixels, with a margin.
    wall.beamBox = here ? (() => { const [, x, y, s, f, , sh] = here, L = h * .16 * f, x0 = Math.floor((x - s * 3.2 - 4) * dpr), y0 = Math.floor((y - L - 4) * dpr);
      return [x0, y0, Math.ceil((x + s * 3.2 + 4) * dpr) - x0, Math.ceil((y + Math.max(s * 1.4, sh / 2) + 4) * dpr) - y0]; })() : null;
    wall.paintBeam = (ctx, t) => {
      ctx.globalCompositeOperation = dark || tone ? 'lighter' : 'source-over';
      if (!here) return;
      const [, x, y, s, f, , sh] = here;
      // A grid narrower than its gutter (a very narrow window) leaves no room for a cell; skip the beam.
      if (!(s > 0)) return;
      const pulse = still() ? .5 : .5 + .5 * Math.sin(t * 3), L = h * .16 * f;
      const beam = ctx.createLinearGradient(x, y, x, y - L);
      beam.addColorStop(0, 'rgba(255,255,255,.95)'); beam.addColorStop(.3, 'rgba(255,214,150,.35)'); beam.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(x - s * 1.4, y); ctx.lineTo(x - s * .25, y - L); ctx.lineTo(x + s * .25, y - L); ctx.lineTo(x + s * 1.4, y); ctx.fill();
      if (tone) {
        // Daylight: this week is a small sun on the wall, with a warm halo that breathes.
        const r = s * (2.2 + pulse * 1.4), halo = ctx.createRadialGradient(x, y, 0, x, y, r);
        halo.addColorStop(0, 'rgba(255,244,214,.95)'); halo.addColorStop(.35, 'rgba(255,206,130,.55)'); halo.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.arc(x, y, Math.max(2.2, s * .75), 0, Math.PI * 2); ctx.fill();
        return;
      }
      ctx.strokeStyle = dark ? 'rgba(255,255,255,' + (.35 + .5 * pulse) + ')' : ink; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x, y, s * (1.6 + pulse * 1.6), s * (.7 + pulse * .7), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = dark ? '#fff' : '#1d1712'; ctx.fillRect(x - s / 2, y - sh / 2, s, sh);
    };
    wall.paintBeam(ctx, t);
    ctx.globalCompositeOperation = 'source-over';
    const over = layer('top');
    // Age labels down the left edge, every five years, brightest at the focus.
    over.font = "500 10px " + WALL_FONT; over.textAlign = 'right';
    for (let v = 0; v <= rows; v += 5) {
      const [x, y, f, vis] = proj(0, v + .5); if (!vis || f < .55) continue;
      over.globalAlpha = (v % 10 ? .45 : 1) * (f - .4) / .6; over.fillStyle = dark ? 'rgba(255,220,170,.9)' : ink; over.fillText(String(v), x - 5, y + 3);
    }
    over.globalAlpha = 1;
    // Retirement: where building ends and the free years begin.
    const retireIdx = types.findIndex(x => x.t === 'retire');
    if (retireIdx >= 0) {
      const v = Math.floor(retireIdx / 52), [xl, y, f, vis] = proj(0, v), [xr] = proj(52, v);
      if (vis) {
        const rc = tone ? tone.retire.join(',') : '69,216,232', g = over.createLinearGradient(xl, 0, xr, 0); g.addColorStop(0, 'rgba(' + rc + ',.9)'); g.addColorStop(1, 'rgba(' + rc + ',.1)');
        over.globalAlpha = f; over.fillStyle = g; over.fillRect(xl, y - .75, xr - xl, 1.5);
        over.font = "600 10px " + WALL_FONT; over.textAlign = 'left'; over.fillStyle = tone ? hex(tone.retire) : dark ? 'rgba(69,216,232,.95)' : '#1f7f8c';
        over.fillText('Free from ' + v, xl + 4, y + 12); over.globalAlpha = 1;
      }
    }
    // Name tags on every marked week, nudged apart so none overlap.
    { const placed = [];
      // Keep the reticle's "Age N · year" badge clear: tags are nudged away from it like any other tag.
      { const age = Math.floor(F), label = 'Age ' + age + (wall.birthYear ? ' · ' + ((wall.birthYear || 0) + age) : '');
        over.font = "700 10px " + WALL_FONT; const lw = over.measureText(label).width + 12; placed.push([w - lw - 14, cy - 11, lw + 14, 22]); }
      over.font = "600 9.5px " + WALL_FONT; over.textAlign = 'left';
      const tagged = draws.filter(d => d[8] && d[4] > .6 && d[2] > 14 && d[2] < h - 4).sort((a, b) => b[4] - a[4]);
      for (const d of tagged) {
        const [kind, x, y, s, f, color, , i, tag] = d, c = tone && /^(mile|goal|retire)$/.test(kind) ? hex(tone[kind]) : kind === 'mile' ? '#b591ff' : kind === 'goal' ? '#f0683e' : kind === 'retire' ? '#45d8e8' : kind === 'now' ? ink : color;
        const past = nowIndex >= 0 && i < nowIndex, tw = over.measureText(tag).width + (tone ? 14 : 10), th = 14;
        let tx = Math.max(gutter, Math.min(w - tw - 2, x - tw / 2)), ty = y - s * 4 - th - 2, ok = false;
        for (let n = 0; n < 8; n++) {
          if (!placed.some(r => tx < r[0] + r[2] + 3 && tx + tw + 3 > r[0] && ty < r[1] + r[3] + 2 && ty + th + 2 > r[1])) { ok = true; break; }
          ty += (n % 2 ? -1 : 1) * (th + 3) * (n + 1);
        }
        if (!ok || ty < 0 || ty > h - th) continue;
        placed.push([tx, ty, tw, th]);
        const a = past ? .8 : 1, fade = Math.min(1, (f - .6) / .25);
        over.globalAlpha = .5 * a * fade; over.strokeStyle = c; over.lineWidth = 1; over.beginPath(); over.moveTo(x, y); over.lineTo(x, ty + (ty < y ? th : 0)); over.stroke();
        if (tone) {
          // Daylight: a soft pill with a dot of the mark's colour, no frame.
          over.globalAlpha = a * fade; over.fillStyle = dark ? 'rgba(14,20,36,.9)' : 'rgba(255,253,248,.96)'; pill(over, tx - 4, ty - 1, tw + 8, th + 2); over.fill();
          over.fillStyle = c; over.beginPath(); over.arc(tx + 3, ty + th / 2, 2.6, 0, Math.PI * 2); over.fill();
          over.fillStyle = dark ? '#f3ecdf' : '#2b2318'; over.fillText(tag, tx + 9, ty + 10);
        } else {
        over.globalAlpha = a * fade; over.fillStyle = dark ? 'rgba(20,18,34,.88)' : 'rgba(255,250,242,.94)'; over.fillRect(tx, ty, tw, th);
        over.strokeStyle = c; over.strokeRect(tx + .5, ty + .5, tw - 1, th - 1); over.fillStyle = dark ? '#f3ecdf' : '#2b2318'; over.fillText(tag, tx + 5, ty + 10);
        }
      }
      over.globalAlpha = 1;
    }
    // The reticle: which year sits at the front of the drum.
    { const age = Math.floor(F), yr = (wall.birthYear || 0) + age;
      over.strokeStyle = ink; over.globalAlpha = .55; over.setLineDash([3, 4]); over.beginPath(); over.moveTo(gutter - 2, cy); over.lineTo(w - 4, cy); over.stroke(); over.setLineDash([]);
      over.globalAlpha = 1; const label = 'Age ' + age + (wall.birthYear ? ' · ' + yr : ''); over.font = "700 10px " + WALL_FONT;
      const lw = over.measureText(label).width + 12; over.fillStyle = ink; if (tone) { pill(over, w - lw - 4, cy - 9, lw, 18); over.fill(); } else over.fillRect(w - lw - 4, cy - 8, lw, 16); over.fillStyle = dark ? '#1d1a2e' : '#fffaf2'; over.textAlign = 'left'; over.fillText(label, w - lw + 2, cy + 4);
    }
    stamp2(over.canvas);
    // Edge fades, so the drum turns away into the dark; then the grow line and the lock-on.
    const picked = wall.pick >= 0 ? draws.find(d => d[7] === wall.pick) : null;
    wall.paintEnd = (ctx, now) => {
      if (bg) for (const [y0, y1] of [[0, h * .12], [h, h * .88]]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, bg); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.globalAlpha = .9; ctx.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0)); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      if (grow < 1 && nowIndex >= 0) { const v = Math.floor(nowIndex * grow / 52), [xl, y, , vis] = proj(0, v), [xr] = proj(52, v); if (vis) { ctx.fillStyle = 'rgba(255,230,190,.7)'; ctx.fillRect(xl, y - 1, xr - xl, 2); } }
      // Lock-on: brackets that snap onto the week you tapped.
      if (picked) {
        const [, x, y, s, , , sh] = picked, k = still() ? 1 : Math.min(1, (now - wall.pickAt) / 260), e = 1 - Math.pow(1 - k, 3);
        const rw = Math.max(7, s * 1.6) * (1 + (1 - e) * 2.4), rh = Math.max(7, sh * 1.6) * (1 + (1 - e) * 2.4), L = Math.max(3, rw * .35);
        ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.globalAlpha = e; ctx.shadowColor = ink; ctx.shadowBlur = 8; ctx.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const cx = x + sx * rw / 2, cy2 = y + sy * rh / 2; ctx.moveTo(cx - sx * L, cy2); ctx.lineTo(cx, cy2); ctx.lineTo(cx, cy2 - sy * L); }
        ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      }
    };
    wall.paintEnd(ctx, now);
    wall.draws = draws;
    if (settled) wall.layerKey = key;
    wall.glow?.render();
    if (moving || wall.drag || (picked && now - wall.pickAt < 300)) wallRaf = requestAnimationFrame(drawWall);
    else if (!still() && wallVisible) wallRaf = requestAnimationFrame(drawWall);
  }
  function pickAt(px, py) {
    if (!wall?.draws) return;
    let best = null, bd = Infinity;
    for (const d of wall.draws) { if (d[4] < .45) continue; const dx = (d[1] - px) / Math.max(d[3], 3), dy = (d[2] - py) / Math.max(d[6], 3), q = dx * dx + dy * dy; if (q < bd) { bd = q; best = d; } }
    if (!best || bd > 9) return;
    wall.pick = best[7]; wall.pickAt = performance.now(); kickWall();
    window.HourglassPickWeek?.(best[7]);
  }
  // On touch the wall scrolls the page like any other content and a tap reads a
  // week; travelling through time belongs to the rail beside it. A mouse or pen
  // can still drag the drum directly, since that never competes with scrolling.
  function wireWall(canvas) {
    let y0 = 0, x0 = 0, f0 = 0, lastY = 0, lastT = 0, moved = false, active = false, touch = false;
    canvas.addEventListener('pointerdown', e => {
      if (!wall) return; active = true; moved = false; touch = e.pointerType === 'touch';
      y0 = lastY = e.clientY; x0 = e.clientX; f0 = wall.focus; lastT = performance.now();
      if (!touch) { wall.drag = true; wall.tween = null; wall.vel = 0; canvas.setPointerCapture?.(e.pointerId); kickWall(); }
    });
    canvas.addEventListener('pointermove', e => {
      if (!active) return;
      if (Math.abs(e.clientY - y0) > 6 || Math.abs(e.clientX - x0) > 6) moved = true;
      if (touch || !wall?.drag) return;
      const rowsPerPx = (wall.rows * .5) / (canvas.clientHeight * .48 * Math.PI / 2);
      wall.focus = Math.max(0, Math.min(wall.rows, f0 + (e.clientY - y0) * rowsPerPx));
      const tn = performance.now(); if (tn > lastT) wall.vel = (e.clientY - lastY) * rowsPerPx / (tn - lastT); lastY = e.clientY; lastT = tn;
      window.HourglassWallMoved?.(wall.focus); kickWall();
    });
    canvas.addEventListener('pointerup', e => {
      if (!active || !wall) return; active = false; wall.drag = false;
      if (!moved) { const r = canvas.getBoundingClientRect(); pickAt(e.clientX - r.left, e.clientY - r.top); wall.vel = 0; }
      else if (still() || touch) wall.vel = 0;
      kickWall();
    });
    // The browser took the gesture for scrolling: let it go, pick nothing.
    canvas.addEventListener('pointercancel', () => { active = false; if (wall) { wall.drag = false; wall.vel = 0; } });
    canvas.addEventListener('keydown', e => {
      if (!wall) return; const step = {ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10}[e.key];
      if (step) { e.preventDefault(); focusWall(wall.focus + step - .5); }
      if (e.key === 'Home') { e.preventDefault(); focusWall(-1); }
    });
  }
  // Set the focus row directly, for the rail's live drag.
  window.HourglassWallSet = row => { if (!wall) return; wall.tween = null; wall.vel = 0; wall.focus = Math.max(0, Math.min(wall.rows, row)); kickWall(); };
  function focusWall(row) {
    if (!wall) return;
    const nowIndex = wall.types.findIndex(x => x.t === 'now');
    const to = row < 0 ? (nowIndex >= 0 ? Math.floor(nowIndex / 52) + .5 : 0) : Math.max(0, Math.min(wall.rows, row + .5));
    if (still()) { wall.focus = to; wall.tween = null; } else wall.tween = {from: wall.focus, to, t0: performance.now()};
    wall.vel = 0; kickWall(); window.HourglassWallMoved?.(to);
  }
  window.HourglassWallFocus = focusWall;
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
      if (hero && !daylight) mountRing(hero);
      if (!daylight) mountTelemetry();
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
  // Figures appear as they are: a scrambling readout showed wrong numbers for a moment.
  function decode(scope) {
    return;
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
    if (!daylight) {
      root.classList.add('hud-on');
      startField();
      startExtras();
      startFrame();
      boot();
      node('div', 'hud-scan', document.body);
    }
    watchApp(); schedule();
    afterRender(() => { stackIn(false); const top = document.querySelector('#app .hg-overview'); if (top && motionOK()) setTimeout(() => { decode(top); fill(top); }, 400); });
    if (daylight) return;
    setInterval(() => { if (!document.hidden) tick(); }, 1000);
    tick();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();

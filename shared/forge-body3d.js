/* The Forge, 3D body for the muscle heat figure. A lit, athletic body built from
   rounded muscle shapes, each coloured by its heat. It takes the place of the flat
   front and back drawings inside every turntable ([data-fh-spin]) that forge-heat.js
   draws, follows the same drag angle, and answers a tap with the muscle under it.

   Reads only what forge-heat.js writes on the turntable element (data-heat, data-focus,
   data-sel). Never reads or writes records or storage. If WebGL or the module cannot
   load, the flat figure stays, so the heat map always works.
   three.js r170 (MIT, see forge-three-LICENSE.txt) is loaded on first use. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'workout-forge' || window.ForgeBody3D) return;
  const q = new URLSearchParams(location.search);
  if (q.get('figure') !== '3d') return;   // preview only until it is switched on
  const src = document.currentScript?.src || location.href;
  const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // WebGL first: without it the flat figure stays.
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } })();
  // ?debug=1 shows why the 3D body did not appear.
  const note = msg => { root.dataset.fh3dState = msg; if (q.get('debug') === '1') { const p = document.querySelector('#forge-heat .fh-hint'); if (p) p.textContent = '3D: ' + msg; } };
  if (!gl) { setTimeout(() => note('no WebGL'), 1500); return; }

  let THREE = null, loading = null, failed = false;
  function load() {
    if (THREE || failed) return Promise.resolve(THREE);
    if (!loading) loading = import(new URL('forge-three.js?v=08fd7545d13d', src).href).then(m => (THREE = m)).catch(e => { failed = true; note('load failed ' + (e && e.message || e)); return null; });
    return loading;
  }

  /* ── Body plan (metres, y up, +z is the front) ─────────────────────────────── */
  // Each part: [muscle key or null for the body, shape]. Shapes are ellipsoids
  // {e: centre, r: radii, rot: euler} or limbs {a, b, ra, rb} (tapered, round ends).
  function plan() {
    const P = [], lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), add = (a, d) => a.map((v, i) => v + d[i]);
    const E = (m, e, r, rot = [0, 0, 0], o = {}) => P.push({m, e, r, rot, ...o});
    const L = (m, a, b, ra, rb) => P.push({m, a, b, ra, rb});
    const along = (m, a, b, t, off, r, o) => P.push({m, e: add(lerp(a, b, t), off), r, along: [a, b], ...o});
    // Head and neck.
    E(null, [0, 1.668, 0.004], [0.084, 0.108, 0.097]);
    E(null, [0, 1.603, 0.028], [0.066, 0.052, 0.068]);
    E(null, [0, 1.655, 0.094], [0.016, 0.024, 0.014]);          // nose
    for (const s of [-1, 1]) E(null, [s * 0.084, 1.66, -0.004], [0.012, 0.026, 0.018]);  // ears
    L(null, [0, 1.515, -0.008], [0, 1.6, 0.002], 0.052, 0.047);
    // Trunk.
    E(null, [0, 1.335, -0.004], [0.163, 0.19, 0.112]);
    E(null, [0, 1.125, 0.002], [0.128, 0.13, 0.093]);
    E(null, [0, 0.955, -0.006], [0.158, 0.1, 0.104]);
    E('neck', [0, 1.552, -0.046], [0.046, 0.05, 0.028]);
    for (const s of [-1, 1]) {
      const S = [s * 0.2, 1.43, -0.012], El = [s * 0.262, 1.15, -0.024], W = [s * 0.302, 0.9, 0.014];
      const H = [s * 0.09, 0.935, 0], K = [s * 0.104, 0.52, 0.014], A = [s * 0.108, 0.11, -0.012];
      // Limbs underneath the muscles.
      L(null, S, El, 0.047, 0.038);
      L(null, El, W, 0.04, 0.027);
      E(null, [s * 0.312, 0.818, 0.02], [0.027, 0.056, 0.041]);
      L(null, H, K, 0.084, 0.054);
      L(null, K, A, 0.05, 0.03);
      E(null, add(K, [0, 0, 0.04]), [0.035, 0.04, 0.024]);      // kneecap
      E(null, [s * 0.11, 0.046, 0.046], [0.042, 0.03, 0.108]);  // foot
      // Neck and traps.
      E('neck', [s * 0.03, 1.552, 0.032], [0.016, 0.058, 0.017], [-0.3, 0, s * 0.32]);
      E('traps', [s * 0.078, 1.474, -0.028], [0.085, 0.043, 0.055], [0, 0, -s * 0.42]);
      E('traps', [s * 0.046, 1.36, -0.098], [0.05, 0.095, 0.03], [0, 0, s * 0.18]);
      // Shoulders.
      E('frontdelts', [s * 0.198, 1.41, 0.044], [0.05, 0.072, 0.045], [0.15, 0, s * 0.34]);
      E('sidedelts', [s * 0.236, 1.395, -0.006], [0.044, 0.078, 0.055], [0, 0, s * 0.28]);
      E('reardelts', [s * 0.198, 1.405, -0.056], [0.05, 0.066, 0.04], [-0.15, 0, s * 0.34]);
      // Chest and front of the trunk.
      E('chest', [s * 0.083, 1.37, 0.082], [0.094, 0.068, 0.046], [0.1, 0, -s * 0.12]);
      E('chest', [s * 0.062, 1.318, 0.086], [0.07, 0.035, 0.036], [0.2, 0, -s * 0.05]);
      for (const [y, ry] of [[1.238, 0.03], [1.172, 0.031], [1.106, 0.031]]) E('abs', [s * 0.034, y, 0.091], [0.03, ry, 0.019]);
      E('abs', [s * 0.03, 1.032, 0.086], [0.028, 0.048, 0.019]);
      E('obliques', [s * 0.114, 1.125, 0.042], [0.044, 0.1, 0.055], [0, 0, s * 0.1]);
      E('obliques', [s * 0.128, 1.255, 0.046], [0.03, 0.05, 0.04], [0, 0, s * 0.25]);  // serratus
      // Back.
      E('lats', [s * 0.123, 1.245, -0.068], [0.074, 0.15, 0.045], [0, 0, -s * 0.24]);
      E('rhomboids', [s * 0.055, 1.34, -0.106], [0.044, 0.056, 0.022]);
      E('lowerback', [s * 0.038, 1.06, -0.088], [0.034, 0.088, 0.03]);
      E('glutes', [s * 0.084, 0.902, -0.084], [0.087, 0.09, 0.068]);
      E('glutes', [s * 0.13, 0.962, -0.036], [0.044, 0.055, 0.05]);
      // Arms.
      along('biceps', S, El, 0.56, [0, 0, 0.03], [0.037, 0.088, 0.035]);
      along('triceps', S, El, 0.46, [s * 0.004, 0, -0.035], [0.042, 0.102, 0.038]);
      along('forearms', El, W, 0.3, [0, 0, 0.008], [0.04, 0.092, 0.036]);
      // Legs.
      along('quads', H, K, 0.45, [0, 0, 0.055], [0.045, 0.172, 0.04]);
      along('quads', H, K, 0.55, [s * 0.046, 0, 0.018], [0.042, 0.162, 0.045]);
      along('quads', H, K, 0.82, [-s * 0.036, 0, 0.034], [0.04, 0.072, 0.04]);
      along('hams', H, K, 0.5, [s * 0.026, 0, -0.05], [0.04, 0.17, 0.04]);
      along('hams', H, K, 0.5, [-s * 0.024, 0, -0.048], [0.038, 0.165, 0.038]);
      along('calves', K, A, 0.3, [s * 0.018, 0, -0.035], [0.035, 0.092, 0.038]);
      along('calves', K, A, 0.3, [-s * 0.02, 0, -0.036], [0.037, 0.102, 0.04]);
      along('calves', K, A, 0.42, [s * 0.016, 0, 0.03], [0.02, 0.12, 0.02]);  // shin
    }
    return P;
  }

  /* ── One renderer per turntable kind, moved into each new element ────────────── */
  const rigs = {};   // kind -> {renderer, scene, camera, group, meshes, mats, el}
  function build(kind) {
    const T = THREE;
    const renderer = new T.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'low-power'});
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(24, 200 / 440, 0.1, 20);
    camera.position.set(0, 0.95, 4.6);
    camera.lookAt(0, 0.93, 0);
    scene.add(new T.HemisphereLight(0x9aaac4, 0x0a0b0e, 0.75));
    const key = new T.DirectionalLight(0xfff3e6, 1.9); key.position.set(1.4, 2.6, 3.2); scene.add(key);
    const ember = new T.DirectionalLight(0xff9a3c, 1.2); ember.position.set(-2.4, 1.6, -2.2); scene.add(ember);
    const cool = new T.DirectionalLight(0x7fb0ff, 0.8); cool.position.set(2.4, 1.1, -2.4); scene.add(cool);
    const fill = new T.DirectionalLight(0xbfd0ff, 0.35); fill.position.set(-2, 0.6, 2.4); scene.add(fill);
    const group = new T.Group(); scene.add(group);
    const sphere = new T.SphereGeometry(1, 40, 28), up = new T.Vector3(0, 1, 0);
    const bodyMat = new T.MeshStandardMaterial({color: 0x15171c, roughness: 0.62, metalness: 0.08});
    const mats = {}, meshes = [];
    const matFor = m => mats[m] || (mats[m] = new T.MeshStandardMaterial({color: 0x2a2d35, roughness: 0.42, metalness: 0.06, emissive: 0x000000}));
    for (const p of plan()) {
      const mat = p.m ? matFor(p.m) : bodyMat;
      let mesh;
      if (p.a) {
        const a = new T.Vector3(...p.a), b = new T.Vector3(...p.b), len = a.distanceTo(b);
        const g = new T.Group();
        const cyl = new T.Mesh(new T.CylinderGeometry(p.rb, p.ra, len, 28, 1, true), mat);
        g.add(cyl);
        const ea = new T.Mesh(sphere, mat); ea.scale.setScalar(p.ra); ea.position.y = -len / 2; g.add(ea);
        const eb = new T.Mesh(sphere, mat); eb.scale.setScalar(p.rb); eb.position.y = len / 2; g.add(eb);
        g.position.copy(a.clone().add(b).multiplyScalar(0.5));
        g.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
        group.add(g);
        continue;
      }
      mesh = new T.Mesh(sphere, mat);
      mesh.position.set(...p.e);
      mesh.scale.set(...p.r);
      if (p.along) {
        const [a, b] = p.along.map(v => new T.Vector3(...v));
        mesh.quaternion.setFromUnitVectors(up, b.sub(a).normalize());
      } else mesh.rotation.set(...p.rot);
      if (p.m) { mesh.userData.m = p.m; meshes.push(mesh); }
      group.add(mesh);
    }
    renderer.domElement.className = 'fh-3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    return {renderer, scene, camera, group, meshes, mats, el: null, kind, pending: false};
  }

  const COLD = [0x2a / 255, 0x2d / 255, 0x35 / 255];
  function colour(rig, spin) {
    const T = THREE;
    let heat = {}; try { heat = JSON.parse(spin.dataset.heat || '{}'); } catch {}
    const focus = spin.dataset.focus ? new Set(spin.dataset.focus.split(',')) : null, sel = spin.dataset.sel || '';
    const rgb = window.ForgeHeat?.heatRGB;
    for (const [m, mat] of Object.entries(rig.mats)) {
      const h = Math.max(0, Math.min(1, heat[m] || 0));
      const c = new T.Color(COLD[0], COLD[1], COLD[2]);
      const e = new T.Color(0, 0, 0);
      if (h > 0.02 && rgb) {
        const hc = new T.Color(rgb(h));
        c.lerp(hc, Math.min(1, 0.25 + h * 1.1));
        e.copy(hc).multiplyScalar(0.18 + h * 0.55);
      }
      if (focus) {
        if (focus.has(m)) { if (h <= 0.02) { c.set(0x6a4a34); e.set(0x3a1c08); } }
        else { c.multiplyScalar(0.55); e.multiplyScalar(0.3); }
      }
      if (sel === m) e.add(new T.Color(0x5a4a3a));
      mat.color.copy(c); mat.emissive.copy(e);
      mat.roughness = h > 0.02 ? 0.36 : 0.42;
    }
  }
  function size(rig) {
    const el = rig.el, cv = rig.renderer.domElement;
    if (!el) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const cur = rig.renderer.getSize(new THREE.Vector2());
    if (cur.x !== w || cur.y !== h) {
      rig.renderer.setSize(w, h, false);
      rig.camera.aspect = w / h;
      // Keep the whole body in view whatever the box shape.
      const fitH = 1.98, fitW = 0.98, v = Math.max(fitH, fitW / rig.camera.aspect);
      rig.camera.position.z = (v / 2) / Math.tan(THREE.MathUtils.degToRad(rig.camera.fov / 2));
      rig.camera.updateProjectionMatrix();
    }
  }
  function draw(rig) {
    if (rig.pending) return;
    rig.pending = true;
    requestAnimationFrame(() => {
      rig.pending = false;
      if (!rig.el || !rig.el.isConnected) return;
      size(rig);
      const a = Number(rig.el.dataset.angle || rig.el.getAttribute('aria-valuenow') || 0);
      rig.group.rotation.y = a * Math.PI / 180;
      rig.renderer.render(rig.scene, rig.camera);
    });
  }

  function attach(spin) {
    if (!spin || spin.dataset.fh3d === 'on') { if (spin) refresh(spin); return; }
    spin.dataset.fh3d = 'wait';
    load().then(T => {
      if (!T || !spin.isConnected) { if (spin.isConnected) delete spin.dataset.fh3d; return; }
      const kind = spin.dataset.fhSpin || 'hero';
      let rig = rigs[kind];
      try { if (!rig) rig = rigs[kind] = build(kind); } catch (e) { failed = true; delete spin.dataset.fh3d; note('build failed ' + (e && e.message)); return; }
      rig.el = spin;
      spin.prepend(rig.renderer.domElement);
      spin.dataset.fh3d = 'on';
      spin.classList.add('is-3d');
      colour(rig, spin);
      draw(rig);
      note('on');
    });
  }
  function refresh(spin) {
    const rig = THREE && rigs[spin.dataset.fhSpin || 'hero'];
    if (!rig || rig.el !== spin) return;
    colour(rig, spin);
    draw(rig);
  }
  function turn(spin, a) {
    const rig = THREE && rigs[spin.dataset.fhSpin || 'hero'];
    spin.dataset.angle = String(a);
    if (rig && rig.el === spin) draw(rig);
  }
  // The muscle under a point on the canvas, if any.
  function pick(spin, x, y) {
    const rig = THREE && rigs[spin.dataset.fhSpin || 'hero'];
    if (!rig || rig.el !== spin) return null;
    const box = rig.renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((x - box.left) / box.width) * 2 - 1, -((y - box.top) / box.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(v, rig.camera);
    const hit = ray.intersectObjects(rig.group.children, true)[0];
    return hit?.object.userData.m || null;
  }
  window.addEventListener('resize', () => Object.values(rigs).forEach(draw));
  // Keep drawing correct when the page hides and returns, or the context is lost.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Object.values(rigs).forEach(draw); });

  window.ForgeBody3D = Object.freeze({attach, refresh, turn, pick, get ready() { return !!THREE; }});
})();

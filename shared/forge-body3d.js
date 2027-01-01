/* The Forge, 3D body for the muscle heat figure. One smooth, lit body whose muscles
   warm with the heat map. It takes the place of the flat front and back drawings in
   every turntable ([data-fh-spin]) that forge-heat.js draws, follows the same drag
   angle, and answers a tap with the muscle under it.

   The body is a mesh built ahead of time from tools/forge-body (shared/forge-body.bin.gz:
   positions, normals and a muscle label for each vertex). Here it is only coloured.
   Reads only what forge-heat.js writes on the turntable (data-heat, data-focus,
   data-sel, data-angle). Never reads or writes records or storage. Without WebGL, gzip
   streams or the files, the flat figure stays, so the heat map always works.
   three.js r170 (MIT, see forge-three-LICENSE.txt) loads on first use. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'workout-forge' || window.ForgeBody3D) return;
  const q = new URLSearchParams(location.search);
  if (q.get('figure') === 'flat') return;   // ?figure=flat shows the flat drawings
  const src = document.currentScript?.src || location.href;
  const note = msg => { root.dataset.fh3dState = msg; if (q.get('debug') === '1') { const p = document.querySelector('#forge-heat .fh-hint'); if (p) p.textContent = '3D: ' + msg; } };
  // three.js r170 needs WebGL 2 (Safari 15 and later).
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext && c.getContext('webgl2')); } catch { return false; } })();
  if (!gl || typeof DecompressionStream !== 'function') { setTimeout(() => note(gl ? 'no gzip streams' : 'no WebGL'), 1500); return; }

  // Same order as tools/forge-body/anatomy.mjs. Index 0 is bare body between muscles.
  const MUSCLES = ['', 'chest', 'frontdelts', 'sidedelts', 'reardelts', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'traps', 'rhomboids', 'lats', 'lowerback', 'glutes', 'quads', 'hams', 'calves', 'neck'];

  let THREE = null, body = null, loading = null, failed = false;
  async function readBody() {
    const res = await fetch(new URL('forge-body.bin.gz?v=2', src).href);
    if (!res.ok) throw new Error('body ' + res.status);
    let buf = await res.arrayBuffer();
    // Unzip here unless the server already did.
    const head = new Uint8Array(buf, 0, 2);
    if (head[0] === 0x1f && head[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const dv = new DataView(buf);
    if (String.fromCharCode(...new Uint8Array(buf, 0, 4)) !== 'FBD2') throw new Error('body format');
    const n = dv.getUint32(4, true), t = dv.getUint32(8, true);
    const bmin = [0, 1, 2].map(i => dv.getFloat32(16 + i * 4, true)), bmax = [0, 1, 2].map(i => dv.getFloat32(28 + i * 4, true));
    let o = 40;
    const qp = new Uint16Array(buf.slice(o, o + n * 6)); o += n * 6;
    const qn = new Int8Array(buf, o, n * 3); o = (o + n * 3 + 3) & ~3;
    const lab = new Uint8Array(buf.slice(o, o + n * 4)); o += n * 4;
    const idx = new Uint16Array(buf.slice(o, o + t * 6));
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let v = 0; v < n * 3; v++) { const a = v % 3; pos[v] = bmin[a] + qp[v] / 65535 * (bmax[a] - bmin[a]); nor[v] = qn[v] / 127; }
    return {n, pos, nor, lab, idx};
  }
  function load() {
    if (failed) return Promise.resolve(null);
    if (!loading) loading = Promise.all([import(new URL('forge-three.js?v=08fd7545d13d', src).href), readBody()])
      .then(([m, b]) => { THREE = m; body = b; return m; })
      .catch(e => { failed = true; note('load failed ' + (e && e.message || e)); return null; });
    return loading;
  }

  /* ── One renderer per turntable kind, moved into each new element ────────────── */
  const rigs = {};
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
    scene.add(new T.HemisphereLight(0x9aaac4, 0x0a0b0e, 0.8));
    const key = new T.DirectionalLight(0xfff3e6, 2.0); key.position.set(1.4, 2.6, 3.2); scene.add(key);
    const ember = new T.DirectionalLight(0xff9a3c, 1.3); ember.position.set(-2.4, 1.6, -2.2); scene.add(ember);
    const cool = new T.DirectionalLight(0x7fb0ff, 0.9); cool.position.set(2.4, 1.1, -2.4); scene.add(cool);
    const fill = new T.DirectionalLight(0xbfd0ff, 0.4); fill.position.set(-2, 0.6, 2.4); scene.add(fill);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(body.pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(body.nor, 3));
    geo.setAttribute('color', new T.BufferAttribute(new Float32Array(body.n * 3), 3));
    geo.setIndex(new T.BufferAttribute(body.idx, 1));
    geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.5, metalness: 0.06}));
    // Heat glows: the same surface again, its glow colour added on top of the lit body.
    const glowGeo = new T.BufferGeometry();
    glowGeo.setAttribute('position', geo.attributes.position);
    glowGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(body.n * 3), 3));
    glowGeo.setIndex(geo.index);
    glowGeo.boundingSphere = geo.boundingSphere;
    const glowMesh = new T.Mesh(glowGeo, new T.MeshBasicMaterial({vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthFunc: T.LessEqualDepth}));
    glowMesh.raycast = () => {};
    const group = new T.Group(); group.add(mesh, glowMesh); scene.add(group);
    renderer.domElement.className = 'fh-3d-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    return {renderer, scene, camera, group, mesh, glowMesh, el: null, kind, pending: false, key: ''};
  }

  // Colours in linear light. Bare body is near black; muscles read a shade lighter.
  function colour(rig, spin) {
    const T = THREE, lin = hex => new T.Color(hex);
    let heat = {}; try { heat = JSON.parse(spin.dataset.heat || '{}'); } catch {}
    const focus = spin.dataset.focus ? new Set(spin.dataset.focus.split(',')) : null, sel = spin.dataset.sel || '';
    const key = JSON.stringify([heat, spin.dataset.focus || '', sel]);
    if (key === rig.key) return;
    rig.key = key;
    const rgb = window.ForgeHeat?.heatRGB, skin = lin(0x16181d), cold = lin(0x2c2f37);
    const tone = MUSCLES.map((m, i) => {
      if (!i) return {c: skin, g: new T.Color(0, 0, 0)};
      const h = Math.max(0, Math.min(1, heat[m] || 0));
      const c = cold.clone(), g = new T.Color(0, 0, 0);
      if (h > 0.02 && rgb) { const hc = new T.Color(rgb(h)); c.lerp(hc, Math.min(1, 0.25 + h * 1.1)); g.copy(hc).multiplyScalar(0.18 + h * 0.55); }
      if (focus) {
        if (focus.has(m)) { if (h <= 0.02) { c.copy(lin(0x6a4a34)); g.copy(lin(0x2a1206)); } }
        else { c.multiplyScalar(0.55); g.multiplyScalar(0.3); }
      }
      if (sel === m) g.add(lin(0x4a3a2c));
      return {c, g};
    });
    const col = rig.mesh.geometry.attributes.color.array, glow = rig.glowMesh.geometry.attributes.color.array, L = body.lab;
    for (let v = 0; v < body.n; v++) {
      const a = tone[L[v * 4]], b = tone[L[v * 4 + 1]], w = L[v * 4 + 2] / 255, cov = L[v * 4 + 3] / 255;
      col[v * 3] = skin.r * (1 - cov) + (a.c.r * (1 - w) + b.c.r * w) * cov;
      col[v * 3 + 1] = skin.g * (1 - cov) + (a.c.g * (1 - w) + b.c.g * w) * cov;
      col[v * 3 + 2] = skin.b * (1 - cov) + (a.c.b * (1 - w) + b.c.b * w) * cov;
      glow[v * 3] = (a.g.r * (1 - w) + b.g.r * w) * cov;
      glow[v * 3 + 1] = (a.g.g * (1 - w) + b.g.g * w) * cov;
      glow[v * 3 + 2] = (a.g.b * (1 - w) + b.g.b * w) * cov;
    }
    rig.mesh.geometry.attributes.color.needsUpdate = true;
    rig.glowMesh.geometry.attributes.color.needsUpdate = true;
  }
  function size(rig) {
    const cv = rig.renderer.domElement, w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const cur = rig.renderer.getSize(new THREE.Vector2());
    if (cur.x === w && cur.y === h) return;
    rig.renderer.setSize(w, h, false);
    rig.camera.aspect = w / h;
    // Keep the whole body in view whatever the box shape.
    const v = Math.max(1.96, 0.9 / rig.camera.aspect);
    rig.camera.position.set(0, 0.92, (v / 2) / Math.tan(THREE.MathUtils.degToRad(rig.camera.fov / 2)));
    rig.camera.lookAt(0, 0.92, 0);
    rig.camera.updateProjectionMatrix();
  }
  function draw(rig) {
    if (rig.pending) return;
    rig.pending = true;
    requestAnimationFrame(() => {
      rig.pending = false;
      if (!rig.el || !rig.el.isConnected) return;
      size(rig);
      rig.group.rotation.y = Number(rig.el.dataset.angle || 0) * Math.PI / 180;
      rig.renderer.render(rig.scene, rig.camera);
    });
  }
  function attach(spin) {
    if (!spin) return;
    if (spin.dataset.fh3d === 'on') { refresh(spin); return; }
    spin.dataset.fh3d = 'wait';
    load().then(T => {
      if (!T || !spin.isConnected) { if (spin.isConnected) delete spin.dataset.fh3d; return; }
      const kind = spin.dataset.fhSpin || 'hero';
      let rig = rigs[kind];
      try { if (!rig) rig = rigs[kind] = build(kind); } catch (e) { failed = true; delete spin.dataset.fh3d; note('build failed ' + (e && e.message)); return; }
      rig.el = spin; rig.key = '';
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
    spin.dataset.angle = String(a);
    const rig = THREE && rigs[spin.dataset.fhSpin || 'hero'];
    if (rig && rig.el === spin) draw(rig);
  }
  // The muscle under a point on the canvas, if any.
  function pick(spin, x, y) {
    const rig = THREE && rigs[spin?.dataset.fhSpin || 'hero'];
    if (!rig || rig.el !== spin) return null;
    const box = rig.renderer.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((x - box.left) / box.width) * 2 - 1, -((y - box.top) / box.height) * 2 + 1), rig.camera);
    const hit = ray.intersectObject(rig.mesh)[0];
    if (!hit) return null;
    const L = body.lab, best = [hit.face.a, hit.face.b, hit.face.c].sort((p, r) => L[r * 4 + 3] - L[p * 4 + 3])[0];
    return L[best * 4 + 3] > 90 ? MUSCLES[L[best * 4]] || null : null;
  }
  window.addEventListener('resize', () => Object.values(rigs).forEach(draw));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) Object.values(rigs).forEach(draw); });

  window.ForgeBody3D = Object.freeze({attach, refresh, turn, pick, get ready() { return !!THREE; }});
})();

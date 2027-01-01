/* The Forge, muscle heat. A sculpted front and back figure whose muscles warm with
   the sets you log and cool over the following days, a cold-muscle callout, weekly
   sets per muscle against a guide range, a live pulse in focus mode, and an editable
   exercise-to-muscle mapping in Settings.

   Records: reads sessions, the workout draft and goal plans; never writes them. The
   only thing it stores is the optional mapping override in forge:muscle-map:v1. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset.atlasApp !== 'workout-forge' || window.ForgeHeat) return;
  const app = document.getElementById('app');
  if (!app || typeof state === 'undefined') return;

  const MAPKEY = 'forge:muscle-map:v1';
  const DAY = 86400000, HALF_LIFE = 3, WINDOW = 21, SCALE = 6;

  /* ── Muscles ─────────────────────────────────────────────────────────────── */
  // [key, label, plural, side, guide range of weekly sets]
  const MUSCLES = [
    ['chest', 'Chest', false, 'front', [10, 20]],
    ['frontdelts', 'Front delts', true, 'front', [4, 10]],
    ['sidedelts', 'Side delts', true, 'both', [8, 16]],
    ['reardelts', 'Rear delts', true, 'back', [6, 12]],
    ['biceps', 'Biceps', true, 'front', [8, 16]],
    ['triceps', 'Triceps', true, 'back', [8, 16]],
    ['forearms', 'Forearms', true, 'both', [4, 10]],
    ['abs', 'Abs', true, 'front', [6, 12]],
    ['obliques', 'Obliques', true, 'front', [4, 10]],
    ['traps', 'Traps', true, 'back', [4, 10]],
    ['rhomboids', 'Rhomboids', true, 'back', [8, 16]],
    ['lats', 'Lats', true, 'back', [10, 20]],
    ['lowerback', 'Lower back', false, 'back', [4, 10]],
    ['glutes', 'Glutes', true, 'back', [10, 20]],
    ['quads', 'Quads', true, 'front', [10, 20]],
    ['hams', 'Hamstrings', true, 'back', [10, 20]],
    ['calves', 'Calves', true, 'both', [8, 16]],
    ['neck', 'Neck', false, 'both', [0, 6]]
  ];
  const INFO = Object.fromEntries(MUSCLES.map(([k, label, plural, side, range]) => [k, {k, label, plural, side, range}]));
  const KEYS = MUSCLES.map(m => m[0]);
  const label = k => INFO[k]?.label || k;

  /* ── Default mapping: main muscles first, helpers second ──────────────────── */
  const M = (p, s = []) => ({p, s});
  const DEFAULTS = {
    'Med-ball chest pass / plyo push-up': M(['chest'], ['triceps', 'frontdelts']),
    'Dumbbell speed floor press': M(['chest'], ['triceps', 'frontdelts']),
    'Barbell bench press': M(['chest'], ['triceps', 'frontdelts']),
    'Dumbbell bench press': M(['chest'], ['triceps', 'frontdelts']),
    'Paused dumbbell bench press': M(['chest'], ['triceps', 'frontdelts']),
    'Incline dumbbell press': M(['chest'], ['frontdelts', 'triceps']),
    'Standing overhead press': M(['frontdelts'], ['sidedelts', 'triceps', 'traps']),
    'Standing dumbbell shoulder press': M(['frontdelts'], ['sidedelts', 'triceps', 'traps']),
    'Seated dumbbell shoulder press': M(['frontdelts'], ['sidedelts', 'triceps']),
    'Cable fly': M(['chest'], ['frontdelts']),
    'Dumbbell fly': M(['chest'], ['frontdelts']),
    'Dumbbell lateral raise': M(['sidedelts'], ['traps']),
    'Cable lateral raise': M(['sidedelts'], ['traps']),
    'Overhead rope triceps extension': M(['triceps']),
    'Overhead dumbbell extension': M(['triceps']),
    'Lying dumbbell triceps extension': M(['triceps']),
    'Rope triceps pushdown': M(['triceps']),
    'Box jump / broad jump': M(['quads'], ['glutes', 'calves']),
    'Dumbbell squat to calf raise': M(['quads'], ['calves', 'glutes']),
    'Back squat': M(['quads'], ['glutes', 'abs']),
    'Goblet squat': M(['quads'], ['glutes', 'abs']),
    'Dumbbell goblet squat': M(['quads'], ['glutes', 'abs']),
    'Romanian deadlift': M(['hams'], ['glutes', 'lowerback', 'forearms']),
    'Dumbbell RDL': M(['hams'], ['glutes', 'lowerback', 'forearms']),
    'Dumbbell Romanian deadlift': M(['hams'], ['glutes', 'lowerback', 'forearms']),
    'Staggered-stance dumbbell Romanian deadlift': M(['hams'], ['glutes', 'lowerback']),
    'Bulgarian split squat': M(['quads'], ['glutes']),
    'Dumbbell rear-foot-elevated split squat': M(['quads'], ['glutes']),
    'Dumbbell split squat': M(['quads'], ['glutes']),
    'Leg press': M(['quads'], ['glutes']),
    'Dumbbell reverse lunge': M(['quads'], ['glutes']),
    'Dumbbell glute bridge': M(['glutes'], ['hams']),
    'Lying hamstring curl': M(['hams']),
    'Standing calf raise': M(['calves']),
    'Standing dumbbell calf raise': M(['calves']),
    'Seated dumbbell calf raise': M(['calves']),
    'Kettlebell swing': M(['glutes'], ['hams', 'lowerback']),
    'Dumbbell hip hinge': M(['glutes'], ['hams', 'lowerback']),
    'Weighted pull-up (or lat pulldown)': M(['lats'], ['biceps', 'rhomboids']),
    'Barbell / Pendlay row': M(['lats', 'rhomboids'], ['reardelts', 'biceps']),
    'Seated cable row': M(['rhomboids', 'lats'], ['biceps', 'reardelts']),
    'Chest-supported dumbbell row': M(['lats', 'rhomboids'], ['reardelts', 'biceps']),
    'Bench-supported one-arm dumbbell row': M(['lats'], ['rhomboids', 'biceps']),
    'Dumbbell pullover': M(['lats'], ['chest', 'triceps']),
    'Face pull': M(['reardelts'], ['rhomboids', 'traps']),
    'Incline dumbbell reverse fly': M(['reardelts'], ['rhomboids', 'traps']),
    'Barbell curl': M(['biceps'], ['forearms']),
    'EZ-bar curl': M(['biceps'], ['forearms']),
    'Dumbbell curl': M(['biceps'], ['forearms']),
    'Incline dumbbell curl': M(['biceps']),
    'Hammer curl': M(['biceps', 'forearms']),
    'Dumbbell hammer curl': M(['biceps', 'forearms']),
    'Hanging leg raise': M(['abs'], ['forearms']),
    'Ab-wheel rollout': M(['abs'], ['lats', 'obliques']),
    'Kneeling ab-wheel rollout': M(['abs'], ['lats', 'obliques']),
    'Weighted plank': M(['abs'], ['obliques']),
    'Dumbbell dead bug': M(['abs'], ['obliques']),
    'Cable woodchopper': M(['obliques'], ['abs']),
    'Dumbbell diagonal lift': M(['obliques'], ['abs', 'frontdelts']),
    'Pallof press': M(['obliques'], ['abs']),
    'Dumbbell suitcase march': M(['obliques'], ['forearms', 'traps']),
    'Standing vertical jump': M(['quads'], ['glutes', 'calves']),
    'Standing jump retest': M(['quads'], ['glutes', 'calves']),
    'Bodyweight squat jump and stick': M(['quads'], ['glutes', 'calves'])
  };
  // Older coarse records (the 13-group map) still translate for names not listed above.
  function fromCoarse(name, list) {
    const out = [], lower = name.toLowerCase();
    for (const m of list) {
      if (m === 'shoulders') out.push(/lateral/.test(lower) ? 'sidedelts' : /face pull|rear|reverse/.test(lower) ? 'reardelts' : 'frontdelts');
      else if (m === 'core') out.push(/chop|pallof|twist|rotation|suitcase|side plank|diagonal|landmine|carry/.test(lower) ? 'obliques' : 'abs');
      else if (m === 'traps' && /row/.test(lower)) out.push('rhomboids');
      else if (INFO[m]) out.push(m);
    }
    const uniq = [...new Set(out)];
    return uniq.length ? M(uniq.slice(0, 1), uniq.slice(1)) : null;
  }
  let overrides = {};
  try { const raw = localStorage.getItem(MAPKEY); const v = raw ? JSON.parse(raw) : null; if (v && typeof v === 'object' && !Array.isArray(v)) overrides = v; } catch { overrides = {}; }
  const validMap = v => v && Array.isArray(v.p) && Array.isArray(v.s) && [...v.p, ...v.s].every(k => INFO[k]);
  function defaultFor(name) {
    if (!name) return null;
    if (DEFAULTS[name]) return DEFAULTS[name];
    const coarse = typeof MUSCLE_MAP !== 'undefined' && MUSCLE_MAP[name];
    return coarse ? fromCoarse(name, coarse) : null;
  }
  function musclesFor(name) {
    const o = overrides[name];
    return validMap(o) ? o : defaultFor(name);
  }
  function saveOverrides() {
    try { localStorage.setItem(MAPKEY, JSON.stringify(overrides)); return true; } catch { return false; }
  }

  /* ── Heat from logged sets ───────────────────────────────────────────────── */
  const done = s => !!s && (Number(s.r) > 0 || (s.w !== '' && s.w != null && Number(s.w) > 0));
  const dayIndex = iso => { const p = String(iso).split('-'); const d = new Date(+p[0], +p[1] - 1, +p[2]); return Math.round(d.getTime() / DAY); };
  const isoOf = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function nameForRecord(k) {
    try { return typeof canonicalName === 'function' ? canonicalName(k) : null; } catch { return null; }
  }
  // Every logged set in the window as {name, date, n}.
  function events() {
    const today = todayISO(), out = [], floor = dayIndex(today) - WINDOW;
    for (const s of state.sessions || []) {
      if (!s || !s.date || dayIndex(s.date) < floor) continue;
      for (const k of Object.keys(s.items || {})) {
        const it = s.items[k], n = it && Array.isArray(it.sets) ? it.sets.filter(done).length : 0;
        if (n) out.push({name: nameForRecord(k), date: s.date, n});
      }
    }
    // The workout in progress counts as today.
    for (const k of Object.keys(state.draft || {})) {
      const it = state.draft[k], n = it && Array.isArray(it.sets) ? it.sets.filter(done).length : 0;
      if (n) out.push({name: nameForRecord(k), date: today, n});
    }
    // Goal plan sessions (bench, deadlift, jump).
    try {
      const snap = window.ForgeGoals && !window.ForgeGoals.failed ? window.ForgeGoals.snapshot() : null, model = window.ForgeGoalModel;
      if (snap && model) {
        for (const [records, catalog] of [[snap.plans, window.ForgeGoalPlans], [snap.gymPlans, window.ForgeGymGoalPlans]]) {
          if (!records || !catalog) continue;
          for (const [id, p] of Object.entries(records)) {
            for (const [key, entry] of Object.entries(p.done || {})) {
              if (!done(entry) || !entry.at) continue;
              const at = model.locate(id, key, p.base, catalog), date = isoOf(Date.parse(entry.at));
              if (at && dayIndex(date) >= floor) out.push({name: at.e.n, date, n: 1});
            }
          }
        }
      }
    } catch { /* goal records unreadable: regular workouts still count */ }
    return out.filter(e => e.name);
  }
  function compute() {
    const today = dayIndex(todayISO()), load = {}, week = {}, last = {};
    let weekSets = 0;
    for (const e of events()) {
      const map = musclesFor(e.name);
      if (!map) continue;
      const age = Math.max(0, today - dayIndex(e.date)), fade = Math.pow(0.5, age / HALF_LIFE), inWeek = age <= 6;
      if (inWeek) weekSets += e.n;
      const add = (k, w) => {
        load[k] = (load[k] || 0) + e.n * w * fade;
        if (inWeek) week[k] = (week[k] || 0) + e.n * w;
        if (last[k] == null || e.date > last[k]) last[k] = e.date;
      };
      map.p.forEach(k => add(k, 1));
      map.s.forEach(k => add(k, 0.5));
    }
    const heat = {};
    KEYS.forEach(k => { heat[k] = load[k] ? 1 - Math.exp(-load[k] / SCALE) : 0; });
    return {heat, week, last, weekSets};
  }
  // Muscles the plan trains: regular split plus the goal plans' exercises.
  function planNames() {
    const names = new Set();
    try { PROGRAM.forEach(d => allItems(d).forEach(it => { if (it.track === 'load') names.add(it.n); })); } catch {}
    try {
      for (const plan of Object.values(window.ForgeGoalPlans || {})) {
        if (plan.id === 'run') continue;
        const built = plan.build('28:00');
        built.weeks.forEach(w => ['d1', 'd2'].forEach(d => (w[d] || []).forEach(e => names.add(e.n))));
      }
    } catch {}
    return [...names];
  }
  function planMuscles() {
    const set = new Set();
    planNames().forEach(n => { const m = musclesFor(n); if (m) [...m.p, ...m.s].forEach(k => set.add(k)); });
    return set;
  }
  // The regular workout that gives a muscle the most main-muscle sets.
  function dayFor(k) {
    let best = null, bestSets = 0;
    try {
      PROGRAM.forEach(d => {
        let sets = 0;
        allItems(d).forEach(it => { if (it.track !== 'load') return; const m = musclesFor(it.n); if (!m) return; if (m.p.includes(k)) sets += it.sets || 3; else if (m.s.includes(k)) sets += (it.sets || 3) * 0.5; });
        if (sets > bestSets) { bestSets = sets; best = d; }
      });
    } catch {}
    return best;
  }

  /* ── Colour ──────────────────────────────────────────────────────────────── */
  const STOPS = [[0, [58, 18, 10]], [0.18, [110, 22, 10]], [0.38, [178, 38, 12]], [0.58, [236, 92, 18]], [0.78, [255, 166, 40]], [0.92, [255, 214, 120]], [1, [255, 236, 190]]];
  function heatRGB(t) {
    t = Math.max(0, Math.min(1, t));
    for (let i = 1; i < STOPS.length; i++) {
      if (t <= STOPS[i][0]) {
        const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], u = (t - a) / (b - a);
        return 'rgb(' + ca.map((v, j) => Math.round(v + (cb[j] - v) * u)).join(',') + ')';
      }
    }
    return 'rgb(255,236,190)';
  }

  /* ── Figure geometry (viewer's left half, mirrored for the right) ────────── */
  const SIL = [[100, 56], ['Q', 96, 56, 93, 57], ['Q', 92, 66, 88, 71], ['Q', 76, 74, 64, 78], ['Q', 47, 82, 42, 98], ['Q', 36, 114, 37, 132], ['Q', 37, 148, 38, 160], ['Q', 33, 182, 31, 206], ['Q', 30, 220, 31, 230], ['Q', 27, 242, 30, 252], ['Q', 35, 259, 39, 252], ['Q', 41, 242, 42, 232], ['Q', 46, 210, 50, 188], ['Q', 54, 172, 55, 160], ['Q', 58, 142, 61, 122], ['Q', 63, 140, 64, 156], ['Q', 67, 180, 68, 200], ['Q', 64, 212, 63, 224], ['Q', 58, 254, 62, 288], ['Q', 65, 316, 69, 334], ['Q', 63, 358, 67, 384], ['Q', 70, 406, 72, 420], ['Q', 66, 430, 71, 436], ['L', 93, 436], ['Q', 95, 428, 89, 420], ['Q', 90, 400, 88, 378], ['Q', 90, 356, 92, 338], ['Q', 96, 310, 97, 280], ['Q', 98, 250, 100, 238]];
  const silhouette = (() => {
    const end = s => s[0] === 'L' ? [s[1], s[2]] : s[0] === 'Q' ? [s[3], s[4]] : s;
    const fwd = SIL.map((p, i) => i === 0 ? `M${p[0]} ${p[1]}` : p[0] === 'L' ? `L${p[1]} ${p[2]}` : `Q${p[1]} ${p[2]} ${p[3]} ${p[4]}`).join(' ');
    const back = [];
    for (let i = SIL.length - 1; i >= 1; i--) {
      const s = SIL[i], start = end(SIL[i - 1]);
      back.push(s[0] === 'L' ? `L${200 - start[0]} ${start[1]}` : `Q${200 - s[1]} ${s[2]} ${200 - start[0]} ${start[1]}`);
    }
    const last = end(SIL[SIL.length - 1]);
    return fwd + ` L${200 - last[0]} ${last[1]} ` + back.join(' ') + ' Z';
  })();
  const SHAPES = {
    front: [
      ['neck', 'M95.5 57 Q93.5 65 88.5 74 L93 76 Q97.5 66 98.5 58 Z'],
      ['traps', 'M91 64 Q79 72 66 77.5 Q77 81 88 76.5 Q91 71 92.5 66 Z'],
      ['sidedelts', 'M63 79 Q47 83 42.5 98 Q40 110 41.5 121 Q47 114 51.5 104 Q54 92 60 84.5 Z'],
      ['frontdelts', 'M66 79.5 Q58 86 54.5 98 Q52.5 110 54.5 121 Q61 112 67 103 Q73 93 75 84.5 Q71 80.5 66 79.5 Z'],
      ['chest', 'M77 83.5 Q89 80 99 83.5 L99 117 Q90 124 78 120.5 Q66 117 60.5 110 Q64 98 70 90 Q73 85.5 77 83.5 Z'],
      ['biceps', 'M55 121 Q44 128 41 145 Q41 159 49 166 Q57 160 59 146 Q60.5 132 59 121 Z'],
      ['forearms', 'M42.5 169 Q36.5 186 34.5 204 Q34 218 36.5 227 L42 227 Q46 207 50 190 Q52.5 177 50.5 169 Z'],
      ['abs', 'M89.5 124.5 Q94 122.5 99 123.5 L99 140 L89.5 141 Q88.5 132 89.5 124.5 Z'],
      ['abs', 'M89.5 144 L99 143 L99 160 L89.5 161 Q88.5 152 89.5 144 Z'],
      ['abs', 'M89.5 164 L99 163 L99 181 L89.5 182 Q88.5 173 89.5 164 Z'],
      ['abs', 'M89.5 185 L99 184 L99 222 Q94 220 91.5 212 Q88.5 198 89.5 185 Z'],
      ['obliques', 'M80 122.5 Q70 120.5 66.5 128 Q66 150 68 172 Q70 192 78 206 Q84 212 87.5 212 Q86 196 86 176 Q86 150 86.5 130 Q84.5 124 80 122.5 Z'],
      ['quads', 'M69 226 Q59 250 62.5 284 Q65 312 71.5 330 L77.5 322 Q74 292 76 262 Q78 240 76.5 228 Z'],
      ['quads', 'M80 228 Q76 252 78 286 Q80 310 86 324 Q92 304 92 276 Q92 248 88 230.5 Z'],
      ['quads', 'M92 289 Q86 304 88 326 Q94 334 97.5 326 Q98 308 96 293 Z'],
      ['calves', 'M69.5 347 Q62.5 366 67.5 392 L74 397 Q79 372 78 349 Z'],
      ['calves', 'M80.5 349 Q86.5 368 86 394 L82 400 Q80 376 79.5 351 Z']
    ],
    back: [
      ['neck', 'M93.5 48 Q92.5 54 90.5 60 Q95 61 100 61 L100 48 Z'],
      ['traps', 'M100 54 L94.5 56 Q91 64 86.5 70 Q76 74 64.5 78.5 Q76 84 86 92 Q94 104 98 128 L100 132 Z'],
      ['reardelts', 'M64 80.5 Q49 84 43.5 98 Q42 106 44 112 Q54 102 64 96 Q70 90 70.5 84 Z'],
      ['sidedelts', 'M42.5 101 Q38.5 110 40 122 Q45 118 47.5 110 Q48.5 105 49 100 Z'],
      ['rhomboids', 'M86 94 Q75 91 69 98 Q66.5 106 70 112 Q82 120 94 116 Q92 104 86 94 Z'],
      ['lats', 'M66 114 Q61 126 63 146 Q67 168 79 184 Q89 192 98 195 L98 162 Q91 148 87 134 Q81 120 66 114 Z'],
      ['triceps', 'M50 113 Q41 124 39.5 143 Q40 158 48 165 Q55 156 57 142 Q59 128 57 116 Z'],
      ['forearms', 'M42.5 169 Q36.5 186 34.5 204 Q34 218 36.5 227 L42 227 Q46 207 50 190 Q52.5 177 50.5 169 Z'],
      ['lowerback', 'M92 165 Q88 186 90 206 Q94 212 99 212.5 L99 165.5 Q96 163.5 92 165 Z'],
      ['glutes', 'M99 214.5 Q84 210 72 220 Q66 236 70 254 Q82 266 99 262 Z'],
      ['hams', 'M68.5 262 Q61 290 66.5 320 Q71 334 78 336 Q80 306 82 270 Z'],
      ['hams', 'M86 270 Q84 300 88 330 Q94 336 97.5 330 Q98 300 98 270 Z'],
      ['calves', 'M69.5 343 Q61 366 67.5 390 Q76 398 82 388 Q84 366 82 346 Z'],
      ['calves', 'M86 346 Q86 366 86 388 Q92 396 96 386 Q98 364 94 346 Z']
    ]
  };
  const DETAIL = {
    front: ['M98 90 Q82 92 66 106', 'M98 102 Q84 106 68 113', 'M60 86 Q57 98 57 112', 'M83 236 Q82 270 85 310', 'M68 136 Q74 138 80 135', 'M68 150 Q74 152 80 149', 'M68 164 Q74 166 80 163'],
    back: ['M98 200 L98 212', 'M76 136 Q84 150 94 160', 'M88 124 Q96 140 97 150', 'M74 232 Q84 242 97 244', 'M76 300 Q78 320 80 330']
  };
  const onSide = (k, view) => SHAPES[view].some(([m]) => m === k);

  let uid = 0;
  // opts: {flash: Set of muscles to pulse, flashAge: ms already elapsed, focus: Set to outline,
  //        dim: bool (dim muscles outside focus), selected: key, ignite: bool}
  function figure(view, heat, opts = {}) {
    const id = 'fh' + (++uid) + view[0], shapes = SHAPES[view], mir = 'matrix(-1 0 0 1 200 0)';
    const both = fn => `<g>${fn()}</g><g transform="${mir}">${fn()}</g>`;
    const buckets = new Set();
    shapes.forEach(([m]) => { if ((heat[m] || 0) > 0.02) buckets.add(Math.round(heat[m] * 20)); });
    let s = `<svg class="fh-figure" viewBox="0 0 200 440" role="img" aria-label="${view === 'front' ? 'Front' : 'Back'} of the body, coloured by recent training"><defs>` +
      `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2d33"/><stop offset=".55" stop-color="#1c1e23"/><stop offset="1" stop-color="#111215"/></linearGradient>` +
      `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0d10"/><stop offset=".5" stop-color="#1a1c21"/><stop offset="1" stop-color="#0c0d10"/></linearGradient>` +
      `<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a8f9c" stop-opacity=".55"/><stop offset=".45" stop-color="#3a3d45" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>` +
      `<radialGradient id="${id}e" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".17"/><stop offset=".35" stop-color="#fff" stop-opacity=".035"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>` +
      `<filter id="${id}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6.5"/></filter>` +
      [...buckets].map(b => { const h = b / 20; return `<radialGradient id="${id}h${b}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${heatRGB(Math.min(1, h + .1))}"/><stop offset=".6" stop-color="${heatRGB(h)}"/><stop offset="1" stop-color="${heatRGB(Math.max(0, h - .25))}"/></radialGradient>`; }).join('') +
      `</defs>`;
    s += `<ellipse cx="100" cy="36" rx="15.5" ry="19.5" fill="url(#${id}b)" stroke="url(#${id}r)" stroke-width="1"/>`;
    s += `<path d="${silhouette}" fill="url(#${id}b)" stroke="url(#${id}r)" stroke-width="1"/>`;
    // Glow spills onto the neighbours.
    s += `<g class="fh-glow" filter="url(#${id}g)">` + both(() => shapes.map(([m, d]) => { const h = heat[m] || 0; return h > 0.05 ? `<path d="${d}" fill="${heatRGB(h)}" opacity="${Math.min(1, h * h * 1.15).toFixed(2)}"/>` : ''; }).join('')) + `</g>`;
    let order = 0;
    s += both(() => shapes.map(([m, d]) => {
      const h = heat[m] || 0, b = Math.round(h * 20), cls = ['fh-m'];
      if (opts.focus && opts.dim && !opts.focus.has(m)) cls.push('is-dim');
      if (opts.selected === m) cls.push('is-selected');
      if (opts.focus && opts.focus.has(m)) cls.push('is-focus');
      const delay = opts.ignite ? ` style="animation-delay:${(order++ % 18) * 28}ms"` : '';
      return `<g class="${cls.join(' ')}" data-m="${m}"><path d="${d}" fill="url(#${id}s)" stroke="#07080a" stroke-width="1.3" stroke-linejoin="round"/>` +
        (h > 0.02 ? `<path class="fh-heat${opts.ignite ? ' is-ignite' : ''}"${delay} d="${d}" fill="url(#${id}h${b})" opacity="${Math.min(1, h * 3.2).toFixed(2)}"/>` : '') +
        `<path d="${d}" fill="url(#${id}e)"/><path class="fh-ring" d="${d}" fill="none"/></g>`;
    }).join(''));
    s += both(() => DETAIL[view].map(d => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".7" stroke-linecap="round"/>`).join(''));
    s += `<g class="fh-bloom" filter="url(#${id}g)">` + both(() => shapes.map(([m, d]) => { const h = heat[m] || 0; return h > 0.5 ? `<path d="${d}" fill="${heatRGB(h)}" opacity="${((h - .5) * 1.6).toFixed(2)}"/>` : ''; }).join('')) + `</g>`;
    if (opts.flash && opts.flash.size) {
      const age = Math.max(0, Math.round(opts.flashAge || 0));
      s += `<g class="fh-flash" style="animation-delay:-${age}ms" filter="url(#${id}g)">` + both(() => shapes.map(([m, d]) => opts.flash.has(m) ? `<path d="${d}" fill="#fff2d2"/>` : '').join('')) + `</g>`;
      s += `<g class="fh-flash fh-flash-core" style="animation-delay:-${age}ms">` + both(() => shapes.map(([m, d]) => opts.flash.has(m) ? `<path d="${d}" fill="#fff6e2"/>` : '').join('')) + `</g>`;
    }
    return s + '</svg>';
  }

  /* ── Turntable: front and back on one figure you can spin ─────────────────
     The front and back drawings sit on the two faces of a thin body. A stack of
     dark silhouettes between them gives the body depth as it turns. */
  const SIL_URI = 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 440"><ellipse cx="100" cy="36" rx="15.5" ry="19.5" fill="#000"/><path d="${silhouette}" fill="#000"/></svg>`) + '")';
  const LAYERS = 12;
  // Side view, drawn across the body's depth (chest at the left edge). It faces you
  // when the front and back are edge-on.
  const PROFILE_D = 'M14 56 Q12 70 10 78 Q1 92 2 112 Q3 135 6 150 Q3 170 5 190 Q8 208 9 222 Q5 250 7 285 Q9 315 11 335 Q14 375 15 410 Q15 422 14 428 Q2 430 1 436 L30 436 Q31 426 26 418 Q27 400 32 380 Q36 358 30 340 Q34 310 36 280 Q42 258 43 238 Q44 220 38 205 Q34 190 36 170 Q39 145 41 120 Q43 95 38 80 Q33 72 31 66 Q30 60 30 56 Z';
  const PROFILE = `<svg viewBox="0 0 44 440" preserveAspectRatio="none"><defs><linearGradient id="fhpf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f2126"/><stop offset=".5" stop-color="#15171b"/><stop offset="1" stop-color="#0d0e11"/></linearGradient></defs>` +
    `<ellipse cx="22" cy="35" rx="16" ry="20" fill="url(#fhpf)"/><path d="${PROFILE_D}" fill="url(#fhpf)"/>` +
    `<g style="opacity:var(--sp,0)"><ellipse cx="22" cy="35" rx="16" ry="20"/><path d="${PROFILE_D}"/></g></svg>`;
  function spinMarkup(kind, angle, front, back, label, meta = {}) {
    let layers = '';
    for (let i = 0; i < LAYERS; i++) {
      const z = (-1 + (2 * i + 1) / LAYERS) * 0.92, rim = i === 0 || i === LAYERS - 1;
      layers += `<i style="--z:${z.toFixed(3)}" class="${rim ? 'is-rim' : ''}"></i>`;
    }
    const side = sideAt(angle);
    const heat3d = esc(JSON.stringify(Object.fromEntries(Object.entries(meta.heat || {}).map(([k, v]) => [k, Math.round(v * 100) / 100]))));
    const extra = ` data-heat="${heat3d}"` + (meta.focus ? ` data-focus="${esc([...meta.focus].join(','))}"` : '') + (meta.selected ? ` data-sel="${esc(meta.selected)}"` : '') + ` data-angle="${angle}"`;
    return `<div class="fh-spin" data-fh-spin="${kind}"${extra} data-face="${side}" tabindex="0" role="slider" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="359" aria-valuenow="${norm(angle)}" aria-valuetext="${side === 'front' ? 'Front' : 'Back'}" style="--sil:${SIL_URI.replace(/"/g, '&quot;')}">` +
      `<span class="fh-floor" aria-hidden="true"></span>` +
      `<div class="fh-rig" style="--a:${angle}deg">` +
      `<div class="fh-slab" aria-hidden="true">${layers}</div>` +
      `<div class="fh-side" aria-hidden="true">${PROFILE}</div>` +
      `<div class="fh-face fh-face-front" data-view="front">${front}<span class="fh-shade"></span></div>` +
      `<div class="fh-face fh-face-back" data-view="back">${back}<span class="fh-shade"></span></div>` +
      `</div></div>`;
  }
  const norm = a => ((Math.round(a) % 360) + 360) % 360;
  const sideAt = a => { const n = norm(a); return n > 90 && n < 270 ? 'back' : 'front'; };

  /* ── Words ───────────────────────────────────────────────────────────────── */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const verb = k => INFO[k]?.plural ? 'are' : 'is';
  const them = k => INFO[k]?.plural ? 'them' : 'it';
  const fmt = v => String(Math.round(v * 10) / 10);
  const setsWord = v => fmt(v) + ' set' + (Math.round(v * 10) / 10 === 1 ? '' : 's');
  const ago = iso => { try { return daysAgo(iso); } catch { return iso; } };
  function story(c) {
    const plan = planMuscles(), pool = KEYS.filter(k => plan.has(k));
    if (!c.weekSets && !Object.values(c.heat).some(h => h > 0)) {
      return {headline: 'Your body is cold.', callout: 'Log a set and the muscles it works light up here. Heat fades over a few days, so the figure always shows what you trained lately.', cold: null};
    }
    // Coldest first; among equally cold muscles, the big ones matter more, then the longest wait.
    const band = k => Math.floor(c.heat[k] * 8);
    const coldest = pool.slice().sort((a, b) => (band(a) - band(b)) || (INFO[b].range[1] - INFO[a].range[1]) || String(c.last[a] || '').localeCompare(String(c.last[b] || '')) || (c.heat[a] - c.heat[b]))[0];
    const total = c.weekSets, lead = total + ' set' + (total === 1 ? '' : 's') + ' this week.';
    if (!coldest) return {headline: lead, callout: '', cold: null};
    const L = label(coldest), day = dayFor(coldest);
    const when = c.last[coldest] ? ', last worked ' + ago(c.last[coldest]) : ', with nothing logged in three weeks';
    if (c.heat[coldest] > 0.5) {
      return {headline: lead + ' Everything’s warm.', callout: 'Every muscle in your plan has been worked recently. The coolest right now ' + verb(coldest) + ' your ' + L.toLowerCase() + '.', cold: coldest};
    }
    const fix = day ? ' Your ' + day.tag + ' workout trains ' + them(coldest) + '.' : '';
    return {headline: lead + ' ' + L + ' next.', callout: L + ' ' + verb(coldest) + ' your coldest' + when + '.' + fix, cold: coldest, day};
  }

  /* ── Hero ────────────────────────────────────────────────────────────────── */
  const ui = {side: 'front', angle: 0, focus: {name: null, angle: 0}, selected: null, open: false, editing: null, ignited: false, lastHeat: null, groups: {}};
  let pulse = null; // {muscles:Set, at:number}
  const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function legend() {
    return '<div class="fh-legend" aria-hidden="true"><span>Cold</span><i></i><span>Hot</span></div>';
  }
  function weeklyRows(c) {
    const plan = planMuscles();
    const rows = KEYS.filter(k => plan.has(k) || c.week[k]).map(k => {
      const v = c.week[k] || 0, [lo, hi] = INFO[k].range, top = Math.max(hi * 1.25, v, 1);
      const status = v < lo ? 'under' : v > hi ? 'over' : 'in';
      const words = status === 'in' ? 'in range' : status === 'under' ? 'under ' + lo + '–' + hi : 'over ' + lo + '–' + hi;
      return {k, v, lo, hi, top, status, words};
    });
    return rows;
  }
  function weeklyMarkup(c) {
    const rows = weeklyRows(c), inRange = rows.filter(r => r.status === 'in').length;
    let h = `<details class="fh-weekly"${ui.open ? ' open' : ''} data-fh-weekly><summary><span>Sets per muscle this week</span><small>${inRange} of ${rows.length} in range</small></summary>`;
    h += '<ul class="fh-rows">' + rows.map(r =>
      `<li class="is-${r.status}"><span class="fh-row-name">${esc(label(r.k))}</span>` +
      `<span class="fh-bar"><i class="fh-band" style="left:${(r.lo / r.top * 100).toFixed(1)}%;width:${((r.hi - r.lo) / r.top * 100).toFixed(1)}%"></i>` +
      `<i class="fh-fill" style="width:${Math.min(100, r.v / r.top * 100).toFixed(1)}%;background:${heatRGB(Math.max(.25, c.heat[r.k] || 0))}"></i></span>` +
      `<span class="fh-row-val mono"><b>${fmt(r.v)}</b> ${esc(r.words)}</span></li>`).join('') + '</ul>';
    h += '<p class="fh-fine">Ranges are a common guide for building muscle: about 10 to 20 hard sets a week for big muscles and fewer for small helpers. A muscle that only assists an exercise counts as half a set. This is a training log, not medical advice.</p></details>';
    return h;
  }
  function readout(c) {
    const k = ui.selected;
    if (!k) return 'Tap a muscle to see its week.';
    const last = c.last[k] ? 'last worked ' + ago(c.last[k]) : 'nothing logged lately';
    return '<b>' + esc(label(k)) + '</b> · ' + setsWord(c.week[k] || 0) + ' this week · ' + esc(last);
  }
  function heroMarkup() {
    const c = compute(), st = story(c);
    const ignite = !ui.ignited && !reduced() && Object.values(c.heat).some(h => h > 0.02);
    // Muscles that warmed since the last paint pulse once.
    let flash = null;
    if (ui.lastHeat && !reduced()) {
      flash = new Set(KEYS.filter(k => (c.heat[k] || 0) - (ui.lastHeat[k] || 0) > 0.04));
      if (!flash.size) flash = null;
    }
    ui.ignited = true; ui.lastHeat = c.heat;
    const opts = side => ({selected: ui.selected, ignite, flash: flash && new Set([...flash].filter(k => onSide(k, side))), flashAge: 0});
    let h = '<section id="forge-heat" class="fh-hero" aria-labelledby="fh-title">';
    h += '<div class="fh-head"><div class="fh-titles"><p class="fh-eyebrow" id="fh-title">Muscle heat</p>';
    h += '<h2 class="fh-headline">' + esc(st.headline) + '</h2></div>';
    h += '<div class="fh-toggle" role="group" aria-label="Figure side">' + ['front', 'back'].map(v => `<button type="button" data-fh-side="${v}" aria-pressed="${ui.side === v}">${v === 'front' ? 'Front' : 'Back'}</button>`).join('') + '</div></div>';
    h += `<div class="fh-stage" data-side="${ui.side}">${spinMarkup('hero', ui.angle, figure('front', c.heat, opts('front')), figure('back', c.heat, opts('back')), 'Turn the figure. Drag sideways or use the arrow keys.', {heat: c.heat, selected: ui.selected})}<p class="fh-hint" aria-hidden="true"><span>↻</span> Drag to turn</p></div>`;
    if (st.callout) h += '<p class="fh-callout">' + esc(st.callout) + '</p>';
    h += '<p class="fh-readout" aria-live="polite">' + readout(c) + '</p>';
    h += legend();
    h += weeklyMarkup(c);
    h += '</section>';
    return h;
  }

  /* ── Focus mode ──────────────────────────────────────────────────────────── */
  const PULSE_MS = 1400;
  function focusMarkup(name) {
    const map = musclesFor(name);
    if (!map) return '';
    const c = compute(), all = new Set([...map.p, ...map.s]);
    const side = map.p.some(k => onSide(k, 'front') && !onSide(k, 'back')) ? 'front' : map.p.some(k => onSide(k, 'back')) ? 'back' : 'front';
    let flash = null, age = 0;
    if (pulse && !reduced()) {
      age = performance.now() - pulse.at;
      if (age < PULSE_MS) flash = true; else pulse = null;
    }
    const words = 'Works <b>' + esc(map.p.map(label).join(', ').toLowerCase()) + '</b>' + (map.s.length ? ' · helps ' + esc(map.s.map(label).join(', ').toLowerCase()) : '');
    const k = map.p[0];
    const sets = c.week[k] ? setsWord(c.week[k]) + ' for ' + label(k).toLowerCase() + ' this week' : 'First ' + label(k).toLowerCase() + ' work this week';
    if (ui.focus.name !== name) ui.focus = {name, angle: side === 'back' ? 180 : 0};
    const fl = v => flash && new Set([...pulse.muscles].filter(k => onSide(k, v)));
    return '<div class="fh-focus" aria-label="Muscles this exercise works">' +
      spinMarkup('focus', ui.focus.angle, figure('front', c.heat, {focus: all, dim: true, flash: fl('front'), flashAge: age}), figure('back', c.heat, {focus: all, dim: true, flash: fl('back'), flashAge: age}), 'Turn the figure. Drag sideways, tap or use the arrow keys.', {heat: c.heat, focus: all}) +
      '<p><span>' + words + '</span><small class="mono">' + esc(sets) + '</small></p></div>';
  }
  function pulseFor(name) {
    const map = musclesFor(name);
    if (!map) return;
    pulse = {muscles: new Set(map.p.concat(map.s)), at: performance.now()};
  }

  /* ── Settings: mapping editor ────────────────────────────────────────────── */
  function summary(map) {
    if (!map || !map.p.length && !map.s.length) return 'Not counted';
    const main = map.p.map(label).join(', ');
    return main.charAt(0) + main.slice(1).toLowerCase() + (map.s.length ? ' · helps ' + map.s.map(label).join(', ').toLowerCase() : '');
  }
  function regularNames() {
    const names = new Set();
    try { PROGRAM.forEach(d => allItems(d).forEach(it => { if (it.track === 'load') names.add(it.n); })); } catch {}
    return names;
  }
  function mapItem(n) {
    const map = musclesFor(n), open = ui.editing === n, custom = validMap(overrides[n]);
    let h = `<li class="fh-map-item${open ? ' is-open' : ''}"><button type="button" class="fh-map-row" data-fh-edit="${esc(n)}" aria-expanded="${open}"><span><b>${esc(n)}</b><small>${esc(summary(map))}${custom ? ' · edited' : ''}</small></span><i aria-hidden="true">›</i></button>`;
    if (open) {
      h += '<div class="fh-chips" role="group" aria-label="Muscles for ' + esc(n) + '">' + KEYS.map(k => {
        const role = map?.p.includes(k) ? 'main' : map?.s.includes(k) ? 'helps' : 'off';
        return `<button type="button" class="fh-chip is-${role}" data-fh-chip="${k}" data-fh-name="${esc(n)}" aria-label="${esc(label(k))}: ${role === 'off' ? 'not counted' : role === 'main' ? 'main muscle' : 'helper'}">${esc(label(k))}${role === 'off' ? '' : '<small>' + (role === 'main' ? 'Main' : 'Helps') + '</small>'}</button>`;
      }).join('') + '</div>';
      if (custom) h += `<button type="button" class="fh-reset" data-fh-reset="${esc(n)}">Use the default muscles</button>`;
    }
    return h + '</li>';
  }
  function mapMarkup() {
    const regular = regularNames(), all = planNames().filter(n => defaultFor(n) || overrides[n]);
    const goals = all.filter(n => !regular.has(n)), group = (key, title, names) => {
      const open = names.includes(ui.editing) || ui.groups[key];
      return `<details class="fh-map-more"${open ? ' open' : ''} data-fh-group="${esc(key)}"><summary>${esc(title)} <small>${names.length}</small></summary><ul>` + names.map(mapItem).join('') + '</ul></details>';
    };
    let h = '<div class="fh-map"><p class="suite-settings-fine">Tap a muscle to cycle it: main, helper, off. Main muscles count a full set, helpers half.</p>';
    const seen = new Set();
    try {
      PROGRAM.forEach(d => {
        const names = [];
        allItems(d).forEach(it => { if (it.track === 'load' && all.includes(it.n) && !seen.has(it.n)) { seen.add(it.n); names.push(it.n); } });
        if (names.length) h += group(d.key, d.tag || d.key, names);
      });
    } catch {}
    if (goals.length) h += group('goals', 'Goal plan exercises', goals);
    return h + '<p class="fh-map-status" role="status"></p></div>';
  }
  function cycle(name, k) {
    const base = musclesFor(name) || {p: [], s: []}, next = {p: base.p.filter(x => x !== k), s: base.s.filter(x => x !== k)};
    if (base.p.includes(k)) next.s.push(k); else if (!base.s.includes(k)) next.p.push(k);
    next.p.sort((a, b) => KEYS.indexOf(a) - KEYS.indexOf(b)); next.s.sort((a, b) => KEYS.indexOf(a) - KEYS.indexOf(b));
    const d = defaultFor(name), same = d && JSON.stringify([d.p.slice().sort(), d.s.slice().sort()]) === JSON.stringify([next.p.slice().sort(), next.s.slice().sort()]);
    const before = overrides[name];
    if (same) delete overrides[name]; else overrides[name] = next;
    if (!saveOverrides()) { if (before) overrides[name] = before; else delete overrides[name]; return false; }
    return true;
  }

  /* ── Painting ────────────────────────────────────────────────────────────── */
  function place(hero) {
    const prompt = app.querySelector(':scope > .fg-starting-point');
    if (prompt && hero.previousElementSibling !== prompt) prompt.after(hero);
  }
  let drawn = null;
  function paintHero() {
    const mount = document.getElementById('forge-heat');
    if (!mount) return;
    // The page redraws on every tap; when nothing about the heat changed, the figure already
    // drawn is put back as it is, so it never flashes or recomputes its glow.
    // Gradient ids are numbered per draw, so they are left out of the comparison.
    const html = heroMarkup(), same = html.replace(/\bfh\d+/g, 'fh');
    let hero = drawn && drawn.same === same && drawn.node !== mount ? drawn.node : null;
    if (!hero) {
      const wrap = document.createElement('div');
      wrap.innerHTML = html;
      hero = wrap.firstElementChild;
      drawn = {same, node: hero};
    }
    mount.replaceWith(hero);
    if (hero.parentElement === app) place(hero);
  }
  function paintMap() {
    const host = document.getElementById('forge-muscle-map');
    if (host) host.innerHTML = mapMarkup();
  }
  function paint() { paintHero(); paintMap(); }

  // Keep the hero directly under the opening card when the goal layer re-lays the page.
  new MutationObserver(() => { const hero = document.getElementById('forge-heat'); if (hero && hero.parentElement === app) place(hero); }).observe(app, {childList: true});

  function selectMuscle(m) {
    ui.selected = ui.selected === m ? null : m;
    app.querySelectorAll('#forge-heat .fh-m').forEach(g => g.classList.toggle('is-selected', g.dataset.m === ui.selected));
    const r = app.querySelector('#forge-heat .fh-readout');
    if (r) r.innerHTML = readout(compute());
    const spin = app.querySelector('#forge-heat [data-fh-spin]');
    if (spin) { if (ui.selected) spin.dataset.sel = ui.selected; else delete spin.dataset.sel; window.ForgeBody3D?.refresh(spin); }
  }
  app.addEventListener('click', ev => {
    if (ev.target.closest?.('#forge-heat .fh-3d-canvas')) {
      const m = window.ForgeBody3D?.pick(ev.target.closest('[data-fh-spin]'), ev.clientX, ev.clientY);
      if (m) selectMuscle(m);
      return;
    }
    const t = ev.target.closest('[data-fh-side],[data-m],[data-fh-edit],[data-fh-chip],[data-fh-reset]');
    if (!t) return;
    if (t.dataset.fhSide) {
      const spin = app.querySelector('#forge-heat [data-fh-spin]');
      if (spin) turnTo(spin, nearest(ui.angle, t.dataset.fhSide));
      return;
    }
    if (t.dataset.m && t.closest('#forge-heat')) {
      selectMuscle(t.dataset.m);
      return;
    }
    if (t.dataset.fhEdit) { ui.editing = ui.editing === t.dataset.fhEdit ? null : t.dataset.fhEdit; paintMap(); app.querySelector(`[data-fh-edit="${CSS.escape(t.dataset.fhEdit)}"]`)?.focus(); return; }
    if (t.dataset.fhChip) {
      const ok = cycle(t.dataset.fhName, t.dataset.fhChip), k = t.dataset.fhChip, n = t.dataset.fhName;
      paintMap();
      app.querySelector(`[data-fh-chip="${k}"][data-fh-name="${CSS.escape(n)}"]`)?.focus();
      const s = app.querySelector('.fh-map-status');
      if (s) s.textContent = ok ? 'Saved. ' + n + ': ' + summary(musclesFor(n)) + '.' : 'Could not save in this browser. Nothing changed.';
      return;
    }
    if (t.dataset.fhReset) {
      const n = t.dataset.fhReset, before = overrides[n];
      delete overrides[n];
      if (!saveOverrides()) overrides[n] = before;
      paintMap();
      const s = app.querySelector('.fh-map-status');
      if (s) s.textContent = before && !overrides[n] ? 'Back to the default muscles for ' + n + '.' : 'Could not save in this browser. Nothing changed.';
    }
  });
  app.addEventListener('toggle', ev => { if (ev.target.matches?.('[data-fh-weekly]')) ui.open = ev.target.open; if (ev.target.matches?.('[data-fh-group]')) ui.groups[ev.target.dataset.fhGroup] = ev.target.open; }, true);

  /* ── Turntable motion ────────────────────────────────────────────────────── */
  const DEG_PER_PX = 0.6;
  const getA = kind => kind === 'focus' ? ui.focus.angle : ui.angle;
  const setA = (kind, a) => { if (kind === 'focus') ui.focus.angle = a; else ui.angle = a; };
  // The angle with the chosen side facing you that is closest to where the figure is now.
  function nearest(a, side) {
    const base = Math.round(a / 360) * 360, opts = side === 'back' ? [base - 180, base + 180] : [base - 360, base, base + 360];
    return opts.reduce((b, x) => Math.abs(x - a) < Math.abs(b - a) ? x : b);
  }
  function apply(spin, a) {
    const kind = spin.dataset.fhSpin, rig = spin.querySelector('.fh-rig');
    setA(kind, a);
    if (rig) rig.style.setProperty('--a', a + 'deg');
    window.ForgeBody3D?.turn(spin, a);
    const r = a * Math.PI / 180, cos = Math.cos(r);
    spin.style.setProperty('--sf', (Math.min(1, 1 - cos) * 0.62).toFixed(3));
    spin.style.setProperty('--sb', (Math.min(1, 1 + cos) * 0.62).toFixed(3));
    spin.style.setProperty('--sp', ((1 - Math.abs(Math.sin(r))) * 0.7).toFixed(3));
    spin.style.setProperty('--sl', Math.min(1, Math.abs(cos) * 3).toFixed(3));
    spin.style.setProperty('--ff', Math.min(1, Math.abs(cos) * 4).toFixed(3));
    const side = sideAt(a);
    if (spin.dataset.face !== side) spin.dataset.face = side;
    spin.setAttribute('aria-valuenow', String(norm(a)));
    spin.setAttribute('aria-valuetext', side === 'front' ? 'Front' : 'Back');
    if (kind === 'hero') {
      ui.side = side;
      const hero = spin.closest('#forge-heat');
      hero?.querySelector('.fh-stage')?.setAttribute('data-side', side);
      hero?.querySelectorAll('[data-fh-side]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fhSide === side)));
    }
  }
  const anims = new WeakMap();
  function stop(spin) { const id = anims.get(spin); if (id) cancelAnimationFrame(id); anims.delete(spin); }
  // Ease to an angle. With reduced motion, jump there.
  function turnTo(spin, target, ms = 620) {
    stop(spin);
    const from = getA(spin.dataset.fhSpin);
    if (reduced() || Math.abs(target - from) < 0.5) { apply(spin, target); return; }
    const t0 = performance.now(), ease = u => 1 - Math.pow(1 - u, 3);
    const step = now => {
      const u = Math.min(1, (now - t0) / ms);
      apply(spin, from + (target - from) * ease(u));
      if (u < 1) anims.set(spin, requestAnimationFrame(step)); else anims.delete(spin);
    };
    anims.set(spin, requestAnimationFrame(step));
  }
  // After a flick, coast with friction, then settle on whichever side faces you.
  function coast(spin, v) {
    stop(spin);
    if (reduced()) { turnTo(spin, nearest(getA(spin.dataset.fhSpin), sideAt(getA(spin.dataset.fhSpin)))); return; }
    let last = performance.now();
    const step = now => {
      const dt = Math.min(40, now - last); last = now;
      v *= Math.pow(0.9955, dt);
      const a = getA(spin.dataset.fhSpin) + v * dt;
      apply(spin, a);
      if (Math.abs(v) > 0.09) anims.set(spin, requestAnimationFrame(step));
      else turnTo(spin, nearest(a, sideAt(a)), 520);
    };
    anims.set(spin, requestAnimationFrame(step));
  }
  let drag = null, swallow = 0;
  app.addEventListener('pointerdown', ev => {
    const spin = ev.target.closest('[data-fh-spin]');
    if (!spin || ev.button > 0) return;
    stop(spin);
    drag = {spin, id: ev.pointerId, x: ev.clientX, y: ev.clientY, a: getA(spin.dataset.fhSpin), on: false, lx: ev.clientX, lt: performance.now(), v: 0};
  });
  app.addEventListener('pointermove', ev => {
    if (!drag || ev.pointerId !== drag.id) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 10) drag = null; return; }
      drag.on = true;
      drag.spin.classList.add('is-turning');
      try { drag.spin.setPointerCapture(ev.pointerId); } catch {}
    }
    ev.preventDefault();
    const now = performance.now(), dt = Math.max(1, now - drag.lt);
    drag.v = drag.v * 0.6 + ((ev.clientX - drag.lx) * DEG_PER_PX / dt) * 0.4;
    drag.lx = ev.clientX; drag.lt = now;
    apply(drag.spin, drag.a + dx * DEG_PER_PX);
  }, {passive: false});
  const release = ev => {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.on) return;
    d.spin.classList.remove('is-turning');
    swallow = performance.now();
    const idle = performance.now() - d.lt > 90;
    coast(d.spin, idle ? 0 : Math.max(-2.4, Math.min(2.4, d.v)));
  };
  app.addEventListener('pointerup', release);
  app.addEventListener('pointercancel', release);
  // A drag ends in a click; that click should not select a muscle or flip the figure.
  app.addEventListener('click', ev => {
    if (performance.now() - swallow < 350 && ev.target.closest('[data-fh-spin]')) { ev.stopPropagation(); ev.preventDefault(); return; }
    const spin = ev.target.closest('[data-fh-spin="focus"]');
    if (spin) { const a = getA('focus'); turnTo(spin, nearest(a + 180, sideAt(a + 180))); }
  }, true);
  app.addEventListener('keydown', ev => {
    const spin = ev.target.closest?.('[data-fh-spin]');
    if (!spin || ev.target !== spin) return;
    const a = getA(spin.dataset.fhSpin);
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); turnTo(spin, a + (ev.key === 'ArrowRight' ? 45 : -45), 320); }
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); const to = sideAt(a) === 'front' ? 'back' : 'front'; turnTo(spin, nearest(a, to)); }
  });
  // New markup (a repaint or focus mode moving on) keeps its shading in step with its angle.
  const shadeAll = () => app.querySelectorAll('[data-fh-spin]').forEach(sp => {
    if (!anims.has(sp) && !(drag && drag.spin === sp)) apply(sp, getA(sp.dataset.fhSpin));
    if (window.ForgeBody3D && sp.dataset.fh3d !== 'on' && sp.dataset.fh3d !== 'wait') window.ForgeBody3D.attach(sp);
  });
  new MutationObserver(shadeAll).observe(app, {childList: true, subtree: true});

  window.ForgeHeat = Object.freeze({paint, focusMarkup, pulse: pulseFor, musclesFor, compute, heatRGB, MUSCLES: KEYS.slice(), label, plan: () => [...planMuscles()], range: k => INFO[k]?.range.slice()});
  paint();
  // Goal plans load after the page; repaint once they are readable so their sets count.
  if (!window.ForgeGoals) { let tries = 0; const wait = setInterval(() => { if (window.ForgeGoals || ++tries > 40) { clearInterval(wait); if (window.ForgeGoals) { ui.lastHeat = null; paintHero(); } } }, 250); }
})();

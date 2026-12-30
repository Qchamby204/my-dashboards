/* Atlas chart: the landing map for every dashboard.
   It reads the gazetteer's launch cards and draws the islands from them. The one
   thing it keeps is which tools you moved to My country (atlas:my-country:v1, in
   this browser): no records, no activity. Links open the same pages the cards do.
   Motion stops under reduced motion. */
(() => {
  'use strict';
  const doc = document, root = doc.documentElement;
  const $ = (s, r = doc) => r.querySelector(s), $$ = (s, r = doc) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}, parent) => {
    const n = doc.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.append(n);
    return n;
  };
  const el = (tag, cls, text, parent) => {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.append(n);
    return n;
  };
  const scriptSrc = doc.currentScript?.src || location.href;
  const SPRITE = new URL('atlas-regions.webp', scriptSrc).href;
  const PREVIEWS = new URL('atlas-previews/', scriptSrc).href;
  const PAGES = 'https://qchamby204.github.io';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 759px)');
  const clean = t => t.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* ── Landmarks: one line pictogram per province, drawn on a 24 grid ─────── */
  const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const ICONS = {
    'life-map': 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
    'life-map-yearbook-studio': 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M9 17l4.5-4.5 2 2L11 19H9z',
    'atlas-yearbook': 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 13h2M12 13h2M16 13h.5M8 16.5h2M12 16.5h2',
    'life-ledger': 'M5 5a2 2 0 012-2h12v15H7a2 2 0 00-2 2zM5 20a2 2 0 002 1h12v-3M9 9l2 2 4-4',
    'northplan': 'M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z' + c(12, 12, 1.4),
    'aqueduct-household': 'M3 11l9-7 9 7M5.5 9.5V20h13V9.5M10 20v-4.5a2 2 0 014 0V20',
    'yourwealth': 'M5 7c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5',
    'workout-forge': 'M3 8h13c0 3-2 5-5 5H9.5v3H13l2 3H6l2-3h1.5v-3M16 8h5l-2 2.5',
    'the-chef': 'M4 11h16M5.5 11v6a3 3 0 003 3h7a3 3 0 003-3v-6M8.5 7.5c0-1.6 1.5-1.6 1.5-3.2M12 7.5c0-1.6 1.5-1.6 1.5-3.2M15.5 7.5c0-1.6 1.5-1.6 1.5-3.2',
    'baby-brain': 'M10 3h4M9 6h6l-.5 2v11a2.5 2.5 0 01-5 0V8zM9.5 12h5M9.5 15.5h5',
    'auggie-together': 'M12 20s-7.5-4.6-7.5-10.2A4 4 0 0112 7.3a4 4 0 017.5 2.5C19.5 15.4 12 20 12 20z',
    'roles-neural-map': c(6, 6, 2.2) + c(18, 6, 2.2) + c(12, 18, 2.2) + 'M8.2 6h7.6M7.2 8l3.7 7.9M16.8 8l-3.7 7.9',
    'the-hourglass': 'M6 3h12M6 21h12M7.5 3c0 5 9 5.5 9 9s-9 4-9 9M16.5 3c0 5-9 5.5-9 9s9 4 9 9M10 18.5h4',
    'bannerfall': 'M3 21V8h4v4h10V8h4v13H3ZM10 21v-4a2 2 0 0 1 4 0v4M12 12V2l6 2.5L12 7',
    'portfolio-studio': 'M11 4a8 8 0 108.9 9H11zM14 2.8a8 8 0 017.2 7.2H14z',
    'advisor-guild': 'M12 3l8 3v5.5c0 5-3.6 8.4-8 9.5-4.4-1.1-8-4.5-8-9.5V6zM8.8 12l2.2 2.2 4.2-4.4',
    'the-herald': 'M5 21V3.5M5 4h12.5l-2.5 4 2.5 4H5',
    'market-replay': 'M3 18l5-5.5 4 3 8-9M15.5 6.5H20V11',
    'practice-goal-chart': c(12, 12, 8.5) + c(12, 12, 4.8) + c(12, 12, 1.2),
    'prospecting-command-center': 'M3.5 14.5l11-6 2.3 4.2-11 6zM14.5 8.5l3.2-1.8 2.3 4.2-3.2 1.8M9.5 17.5L8 21.5M11.5 16.5l2 5',
    'operations-cadence': 'M19.5 12a7.5 7.5 0 01-13.3 4.8M4.5 12a7.5 7.5 0 0113.3-4.8M18 3.5v4h-4M6 20.5v-4h4',
    'atlas-saved-tools': 'M3 5h18v4H3zM5 9v11h14V9M10 13h4',
    'the-aqueduct': 'M2.5 6h19M4 6v14M20 6v14M4 9.5h16M7 20v-4.5a2.5 2.5 0 015 0V20M12 20v-4.5a2.5 2.5 0 015 0V20',
    'portfolio-outcomes-lab': 'M9 3h6M10 3v6.5l-5.2 8.6A2 2 0 006.5 21h11a2 2 0 001.7-2.9L14 9.5V3M7.3 15h9.4',
    'clearbill': 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 11.5h6M9 15h3.5',
    'united-way': 'M12 11s-3.5-2-3.5-4.6a2 2 0 013.5-1.3 2 2 0 013.5 1.3C15.5 9 12 11 12 11zM3 14h3.5l3 2h4.2a1.8 1.8 0 010 3.6H9M13.6 17.6l4.8-2.1a1.8 1.8 0 012 2.9L15 21H8l-5-2',
    'biz-for-climate': 'M5 19.5C5 11 10.5 5 20 4.5c.2 9.5-5.3 15-13.8 15M5 19.5l8.5-8.5',
    'mr-everywhere': 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z' + c(12, 10, 2.3),
    'the-library': 'M3 8l9-5 9 5zM4 20.5h16M5.5 18V10M9.8 18V10M14.2 18V10M18.5 18V10',
    'courier': 'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4M9 21h6',
    'communication-trainer': 'M4 5h16v11H9.5L4 20zM8 9h8M8 12.3h5',
    'neural-map': c(5.5, 6, 1.6) + c(18.5, 5, 1.6) + c(12, 12, 2.2) + c(6, 18.5, 1.6) + c(18, 18, 1.6) + 'M6.8 7.1l3.6 3.4M17.2 6.1l-3.6 4.3M10.4 13.6l-3.4 3.6M13.7 13.7l3.1 3.1',
    'reminders': 'M6 16.5V11a6 6 0 0112 0v5.5l1.8 2H4.2zM10 21h4',
    'quinton-os': c(12, 12, 8.5) + 'M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z',
    'review': c(10.5, 10.5, 6.5) + 'M15.3 15.3L21 21M7.8 12l2-2 1.8 1.8 2.2-2.6'
  };
  const FALLBACK_ICON = 'M12 3l9 9-9 9-9-9z';
  const REGIONS = {
    home: {label: 'My country', icon: 'M4 21V4M4 4.5h11l-2 3.5 2 3.5H4M17 21h4M19 21v-6.5M17.5 14.5h3', tile: 1, mirror: 'xy', place: [500, 316, 340]},
    life: {label: 'Life & home', icon: 'M12 3 5 12h4l-5 6h7v3h2v-3h7l-5-6h4z', tile: 0, place: [240, 168, 400]},
    work: {label: 'Work', icon: 'M3 21h18M5 20V9h5v11M11 20V3h7v17M14 7h1m-1 4h1m-1 4h1', tile: 1, place: [762, 160, 400]},
    community: {label: 'Community', icon: 'M2 15h20M4 20V8m16 12V8M4 10q8 10 16 0M8 14v-2m8 2v-2', tile: 2, place: [505, 570, 252]},
    learning: {label: 'Learning', icon: 'M2 19 9 7l4 6 3-9 7 15zM7 10l2 3 2-3', tile: 3, place: [250, 452, 360]},
    system: {label: 'System', icon: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10', tile: 4, place: [764, 452, 352]}
  };
  const icon = (d, cls = 'ax-icon') => {
    const s = svg('svg', {viewBox: '0 0 24 24', class: cls, 'aria-hidden': 'true'});
    svg('path', {d}, s);
    return s;
  };

  /* ── Geography: coastlines traced from the relief tiles; named seats keep a
     dashboard in the same place when the directory order changes. ──────── */
  const GEO = {
    life: {coast: 'M220,35L230,35L230,40L260,35L265,50L320,55L325,65L335,65L345,75L345,85L355,95L370,95L370,100L385,100L390,90L405,95L415,80L440,85L445,75L470,75L480,65L480,75L490,80L490,90L505,95L505,105L495,110L495,130L490,135L475,130L470,145L460,150L460,160L470,160L470,170L485,175L495,190L490,195L480,185L470,190L475,180L455,180L455,185L440,180L430,190L440,200L440,220L465,215L470,240L455,245L455,250L440,250L440,260L430,260L430,255L415,255L410,245L390,245L385,235L375,235L375,230L360,225L360,230L345,230L340,235L335,260L315,260L315,265L290,270L270,295L255,290L245,300L215,305L215,295L200,290L195,305L185,305L175,320L160,320L145,305L145,290L135,280L125,280L120,270L110,270L105,260L95,260L95,235L110,225L110,215L120,210L125,195L115,185L110,190L95,185L95,190L75,190L70,200L60,200L60,195L45,190L45,175L50,175L45,160L50,160L50,145L60,145L60,110L70,105L70,85L100,75L100,80L125,80L125,85L160,80L165,90L185,90L200,75L205,50L220,45Z',
      seats: {'life-map': [198, 118, 'Life Map'], 'life-map-yearbook-studio': [248, 78, 'Meridian'], 'atlas-yearbook': [318, 103, 'Yearbook'], 'life-ledger': [448, 123, 'Life Ledger'], 'northplan': [84, 176, 'NorthPlan'], 'aqueduct-household': [138, 138, 'Household'], 'yourwealth': [193, 193, 'YourWealth'], 'workout-forge': [268, 163, 'Forge'], 'the-chef': [368, 153, 'Le Chef'], 'baby-brain': [153, 258, 'Baby Brain'], 'auggie-together': [243, 258, 'Auggie'], 'roles-neural-map': [318, 218, 'Roles'], 'the-hourglass': [418, 213, 'Hourglass'], 'bannerfall': [94, 99, 'Bannerfall']}},
    work: {coast: 'M330,40L340,40L350,50L370,50L375,60L385,60L385,75L390,80L470,75L470,80L500,80L500,85L515,80L520,85L520,115L525,115L525,135L520,140L515,135L500,135L500,140L465,135L465,140L455,140L445,150L420,155L420,170L430,180L435,175L440,180L460,180L460,185L510,180L505,210L490,215L480,225L480,235L465,230L450,250L425,245L415,235L385,235L385,230L375,230L370,240L345,240L330,255L330,265L320,270L320,280L305,290L305,300L290,300L290,305L275,300L275,290L255,290L245,280L230,280L230,270L220,275L215,270L215,255L200,240L195,245L170,240L160,250L160,265L150,265L140,275L135,270L115,270L110,280L100,280L100,275L70,270L65,245L60,245L60,225L50,220L50,210L55,210L60,195L70,195L70,180L80,175L80,165L95,160L110,145L120,95L130,95L130,90L140,90L140,95L160,95L160,90L170,90L170,95L195,95L195,90L210,95L210,90L220,90L230,80L245,80L245,75L255,75L255,70L295,55L295,45L330,45Z',
      seats: {'portfolio-studio': [223, 123, 'Portfolio Studio'], 'advisor-guild': [313, 83, 'Advisor Guild'], 'the-herald': [383, 123, 'Herald'], 'market-replay': [473, 108, 'Market Replay'], 'practice-goal-chart': [143, 148, 'Practice Goals'], 'prospecting-command-center': [283, 168, 'Prospecting'], 'operations-cadence': [108, 228, 'Operations'], 'atlas-saved-tools': [208, 213, 'Saved Tools'], 'the-aqueduct': [283, 243, 'Aqueduct'], 'portfolio-outcomes-lab': [353, 203, 'Outcomes Lab'], 'clearbill': [448, 208, 'Clearbill']}},
    community: {coast: 'M330,30L345,30L350,40L360,40L370,50L365,55L355,55L355,50L320,55L320,45L325,45ZM225,50L250,50L260,60L300,65L300,80L310,80L310,90L315,90L315,105L320,110L300,115L300,125L280,125L280,130L265,130L260,140L240,140L240,150L235,150L235,160L275,200L295,200L295,195L310,195L315,200L315,195L330,195L330,190L345,190L350,195L350,185L370,175L370,160L375,160L380,145L370,140L365,115L375,110L375,100L390,85L395,65L405,70L405,80L410,80L410,70L415,75L425,70L425,80L450,75L450,90L470,90L480,80L480,100L490,100L490,105L480,105L480,115L495,120L500,125L500,140L515,150L510,160L515,160L515,185L520,190L505,195L500,210L485,210L485,215L470,210L475,220L450,225L450,235L440,235L440,245L430,245L425,255L395,260L385,275L380,270L375,275L355,275L350,285L340,285L340,280L310,285L300,275L300,285L290,290L290,275L265,270L265,265L245,265L240,275L225,275L215,290L205,290L205,300L195,305L195,315L150,320L145,305L135,305L135,295L125,295L125,280L110,265L115,240L130,235L125,230L130,225L125,220L130,210L115,215L115,200L85,200L85,210L75,210L75,200L60,185L50,185L45,170L60,160L55,140L60,135L75,135L75,120L90,120L90,110L105,105L115,95L115,85L145,80L155,70L155,60L175,60L180,70L190,70L185,80L195,85L200,65L220,60ZM70,215L80,215L80,230L100,245L85,260L90,275L65,270L45,250L50,235L55,235L55,225L70,220Z',
      seats: {'united-way': [178, 128, 'United Way'], 'biz-for-climate': [413, 173, 'Biz for Climate'], 'mr-everywhere': [196, 214, 'Mr. Everywhere']}},
    learning: {coast: 'M325,40L335,50L355,55L355,65L375,65L375,70L395,70L395,75L425,70L415,85L405,85L405,100L390,115L395,125L405,125L420,140L435,140L440,135L440,145L450,150L450,145L460,145L460,135L470,135L490,115L500,115L515,130L510,135L510,170L500,170L500,175L475,170L465,180L465,175L450,175L440,160L435,165L415,165L410,170L410,185L400,185L400,195L395,195L395,220L380,220L375,230L365,230L365,245L320,245L320,250L310,245L295,260L295,275L285,280L285,295L280,290L260,295L265,285L255,285L245,265L215,260L215,255L200,260L200,265L155,255L155,260L140,265L145,280L130,285L125,280L120,230L115,230L115,215L110,210L105,210L105,220L110,220L105,240L95,250L85,250L80,265L40,270L35,225L45,215L40,195L55,180L75,180L75,170L95,170L100,160L125,160L125,150L150,145L155,135L165,135L165,125L170,130L180,130L180,125L215,130L220,120L245,120L250,110L270,105L270,95L295,70L310,70L310,55Z',
      seats: {'the-library': [288, 128, 'Library'], 'courier': [398, 153, 'Courier'], 'communication-trainer': [133, 203, 'Communicator'], 'neural-map': [273, 223, 'Neural Map']}},
    system: {coast: 'M285,40L300,40L300,55L305,60L320,60L325,70L375,65L385,75L385,90L365,105L365,120L375,120L375,125L390,125L405,110L440,110L440,105L450,105L455,115L475,110L475,115L510,120L520,130L520,140L510,150L485,155L485,150L465,150L465,140L455,140L450,150L435,150L435,165L440,170L470,170L470,175L490,170L500,185L510,185L515,210L500,210L485,230L480,225L470,230L470,220L455,220L440,235L440,230L425,230L420,220L405,220L400,205L390,205L380,215L380,225L390,225L395,245L405,245L420,265L415,265L415,280L375,285L380,300L370,300L370,310L355,305L360,285L325,275L325,265L315,255L305,255L305,245L290,245L285,250L280,300L230,305L230,300L210,300L200,290L205,285L210,235L180,235L180,245L160,245L160,260L155,260L145,250L145,235L135,230L140,205L135,210L120,210L115,205L115,210L85,210L80,215L75,205L65,205L65,195L50,200L45,185L30,175L30,150L35,145L45,145L45,140L75,140L75,135L95,135L95,130L100,135L120,130L120,120L125,120L125,85L120,85L125,70L150,65L150,60L170,60L175,75L220,80L220,75L245,70L250,55L280,50Z',
      seats: {'reminders': [143, 158, 'Reminders'], 'quinton-os': [273, 173, 'Strengths Compass'], 'review': [408, 183, 'Review']}}
  };
  const TILE_W = 570, TILE_H = 356;
  const mirrorPath = (d, m) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => (m.includes('x') ? TILE_W - x : +x) + ',' + (m.includes('y') ? TILE_H - y : +y));
  GEO.home = {coast: mirrorPath(GEO.work.coast, REGIONS.home.mirror), seats: {}};
  function newSeat(coast, seats) {
    const ctx = doc.createElement('canvas').getContext('2d'), outline = new Path2D(coast);
    let best = [285, 178], clearance = -1;
    for (let y = 24; y < 336; y += 12) for (let x = 24; x < 550; x += 12) {
      if (y > TILE_H * .66 && Math.abs(x - TILE_W / 2) < 140) continue; // the island's name sits here
      if (![[0, 0], [-9, 0], [9, 0], [0, -9], [0, 9]].every(([dx, dy]) => ctx.isPointInPath(outline, x + dx, y + dy))) continue;
      const d = Math.min(...seats.map(([a, b]) => (a - x) ** 2 + (b - y) ** 2));
      if (d > clearance) { best = [x, y]; clearance = d; }
    }
    return best;
  }
  // Each province is its seat's Voronoi cell, with hand-drawn wobble on shared edges.
  function provincePath(seat, seats) {
    let poly = [[0, 0], [TILE_W, 0], [TILE_W, TILE_H], [0, TILE_H]];
    for (const o of seats) {
      if (o === seat) continue;
      const dx = o[0] - seat[0], dy = o[1] - seat[1], mid = (o[0] ** 2 + o[1] ** 2 - seat[0] ** 2 - seat[1] ** 2) / 2, next = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], s = a[0] * dx + a[1] * dy - mid, e = b[0] * dx + b[1] * dy - mid;
        if (s <= 0) next.push(a);
        if ((s <= 0) !== (e <= 0)) { const t = s / (s - e); next.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
      }
      poly = next;
    }
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const r = p => p.map(n => Math.round(n * 10) / 10), a = r(poly[i]), b = r(poly[(i + 1) % poly.length]);
      const rev = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), [st, en] = rev ? [b, a] : [a, b];
      const dx = en[0] - st[0], dy = en[1] - st[1], len = Math.hypot(dx, dy);
      if (len < .1) continue;
      const parts = Math.max(1, Math.ceil(len / 17)), line = [], ph = st[0] * .071 + st[1] * .037 + en[1] * .053;
      for (let k = 0; k <= parts; k++) {
        const t = k / parts, bend = Math.sin(Math.PI * t) * Math.min(5, len * .065) * (Math.sin(ph + 6 * t) + .45 * Math.sin(ph + 15 * t));
        line.push([(st[0] + t * dx - bend * dy / len).toFixed(1), (st[1] + t * dy + bend * dx / len).toFixed(1)]);
      }
      if (rev) line.reverse();
      out.push(...line.slice(0, -1));
    }
    return 'M' + out.map(p => p.join(',')).join('L') + 'Z';
  }

  /* ── Inventory, read from the gazetteer cards ───────────────────────────── */
  const directory = $('#hub-directory'), chart = $('#atlas-chart'), swipe = $('#atlas-swipe');
  if (!directory || !chart) return;

  /* ── My country: the tools you use most, moved off their home islands ──── */
  const HOME_KEY = 'atlas:my-country:v1';
  const appOf = card => card.dataset.hubId || new URL(card.href).pathname.split('/').pop().replace(/\.html$/, '');
  const readHome = () => {
    try {
      const v = JSON.parse(localStorage.getItem(HOME_KEY) || 'null');
      return v && v.version === 1 && Array.isArray(v.apps) ? v.apps.filter(a => typeof a === 'string') : [];
    } catch { return []; }
  };
  const writeHome = apps => { try { localStorage.setItem(HOME_KEY, JSON.stringify({version: 1, apps})); return true; } catch { return false; } };
  const homeSection = $('section[data-area="home"]', directory);
  // Every card remembers its own island and place, so it can go back exactly.
  $$('a.hub-card', directory).forEach((card, i) => {
    if (card.dataset.homeFrom) return;
    card.dataset.homeFrom = card.closest('section[data-area]').dataset.area;
    card.dataset.homeOrder = String(i);
  });
  function placeCards(apps) {
    if (!homeSection) return;
    const cards = $$('a.hub-card', directory), grid = $('.hub-grid', homeSection);
    for (const card of cards) {
      if (apps.includes(appOf(card))) continue;
      const from = $(`section[data-area="${card.dataset.homeFrom}"] .hub-grid`, directory);
      if (card.parentElement === from) continue;
      const after = $$('a.hub-card', from).find(c => +c.dataset.homeOrder > +card.dataset.homeOrder);
      from.insertBefore(card, after || null);
    }
    for (const app of apps) { const card = cards.find(c => appOf(c) === app); if (card) grid.append(card); }
    homeSection.classList.toggle('is-empty', !grid.children.length);
  }
  placeCards(readHome());
  let session;
  function moveTool(app, toHome) {
    let apps = readHome().filter(a => a !== app);
    if (toHome) apps.push(app);
    if (!writeHome(apps)) return;
    placeCards(apps);
    const keep = session.snapshot();
    session.teardown();
    session = boot({...keep, moved: app, toHome});
  }
  function boot(opts = {}) {
  const ac = new AbortController(), sig = {signal: ac.signal}, cleanups = [];
  const regions = [], tools = [], byRegion = new Map();
  for (const section of $$('section[data-area]', directory)) {
    const id = section.dataset.area, meta = REGIONS[id] || {label: section.querySelector('h2').textContent.trim(), icon: FALLBACK_ICON, tile: 4, place: [500, 300, 300]};
    const region = {id, ...meta, n: regions.length + 1, title: section.querySelector('h2').textContent.trim(), tools: []};
    const [cx, cy, w] = meta.place, h = w * TILE_H / TILE_W;
    region.box = [cx - w / 2, cy - h / 2, w, h];
    region.scale = w / TILE_W;
    for (const card of $$('a.hub-card', section)) {
      const url = new URL(card.href);
      const app = card.dataset.hubId || url.pathname.split('/').pop().replace(/\.html$/, '');
      const name = [...card.querySelector('h3').childNodes].filter(n => !n.classList?.contains('hub-away')).map(n => n.textContent).join('').trim();
      const tool = {app, name, href: card.href, region, about: card.querySelector('p').textContent.trim(),
        short: GEO[id]?.seats[app]?.[2] || GEO[card.dataset.homeFrom]?.seats[app]?.[2] || name, external: url.origin !== PAGES, private: Boolean(card.querySelector('.hub-private')),
        n: region.tools.length + 1, nodes: []};
      tool.search = clean([name, tool.short, tool.about, region.label, region.title].join(' ')).replace(/[^a-z0-9]+/g, ' ');
      card.dataset.atlasAppLink = app;
      const glyph = card.querySelector('.hub-icon');
      if (glyph) { glyph.replaceChildren(icon(ICONS[app] || FALLBACK_ICON)); }
      if (tool.external && !card.querySelector('.hub-away')) card.querySelector('h3').append(el('span', 'hub-away', ' ↗'));
      section.dataset.region = id;
      tool.from = card.dataset.homeFrom;
      region.tools.push(tool); tools.push(tool);
    }
    const geo = GEO[id], placed = new Map();
    for (const t of region.tools) if (geo?.seats[t.app]) placed.set(t, geo.seats[t.app].slice(0, 2));
    for (const t of region.tools.filter(t => !placed.has(t)).sort((a, b) => a.app.localeCompare(b.app))) placed.set(t, geo ? newSeat(geo.coast, [...placed.values()]) : [285, 178]);
    const seats = [...placed.values()];
    for (const t of region.tools) { t.seat = placed.get(t); t.cell = provincePath(t.seat, seats); }
    region.coast = geo?.coast || `M0 0H${TILE_W}V${TILE_H}H0Z`;
    regions.push(region); byRegion.set(id, region);
    const heading = section.querySelector('h2');
    if (heading && !heading.querySelector('svg')) heading.prepend(icon(region.icon));
  }
  const refs = (() => { try { return JSON.parse($('#atlas-reference-index').textContent); } catch { return []; } })();
  const neural = tools.find(t => t.app === 'neural-map')?.href || 'neural-map.html';
  const refKinds = {saved: 'Saved file or prototype', device: 'Mac file location', external: 'Source or external resource', unresolved: 'Original file to locate'};
  for (const r of refs) {
    const url = new URL(neural, location.href); url.searchParams.set('tool', r.id);
    r.record = url.href; r.href = r.launch?.url || url.href; r.search = clean(r.name + ' ' + r.group).replace(/[^a-z0-9]+/g, ' ');
  }
  const INKS = ['#96d4be', '#dfbf84', '#9dbed8', '#a4b891', '#c3aaca', '#a9c8ce'];

  /* Island recolours are SVG filters, not CSS: Safari ignores CSS filters on
     elements inside an SVG. One hidden sheet serves the map and the phone cards. */
  const TINTS = {
    home: '<feColorMatrix type="hueRotate" values="-32"/><feColorMatrix type="saturate" values="1.3"/><feComponentTransfer><feFuncR type="linear" slope="1.06"/><feFuncB type="linear" slope=".9"/></feComponentTransfer>',
    community: '<feColorMatrix type="saturate" values=".5"/><feColorMatrix type="hueRotate" values="-12"/>'
  };
  const tintSheet = doc.createElementNS(NS, 'svg');
  tintSheet.setAttribute('aria-hidden', 'true');
  tintSheet.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
  tintSheet.innerHTML = '<defs>' + Object.entries(TINTS).map(([id, f]) => `<filter id="ax-tint-${id}" color-interpolation-filters="sRGB">${f}</filter>`).join('') + '</defs>';
  doc.body.append(tintSheet);
  cleanups.push(() => tintSheet.remove());

  /* ── Shared island drawing: relief, provinces and pins ─────────────────── */
  let uid = 0;
  function drawIsland(region, host, {labels}) {
    const id = 'ax' + (++uid);
    const g = svg('g', {class: 'isle', 'data-region': region.id}, host);
    const defs = svg('defs', {}, g), clip = svg('clipPath', {id: id + 'c'}, defs);
    svg('path', {d: region.coast, 'clip-rule': 'evenodd'}, clip);
    const relief = svg('svg', {class: 'relief', width: TILE_W, height: TILE_H, viewBox: `0 ${region.tile * TILE_H} ${TILE_W} ${TILE_H}`, 'aria-hidden': 'true'}, g);
    const img = svg('image', {href: SPRITE, width: TILE_W, height: TILE_H * 5, preserveAspectRatio: 'none'}, relief);
    if (region.mirror) {
      const mx = region.mirror.includes('x'), my = region.mirror.includes('y'), cy = region.tile * TILE_H + TILE_H / 2;
      img.setAttribute('transform', `translate(${mx ? TILE_W : 0} ${my ? 2 * cy : 0}) scale(${mx ? -1 : 1} ${my ? -1 : 1})`);
    }
    if (TINTS[region.id]) img.setAttribute('filter', `url(#ax-tint-${region.id})`);
    if (!region.tools.length) g.classList.add('unclaimed');
    const cells = svg('g', {'clip-path': `url(#${id}c)`, class: 'cells'}, g);
    const pins = svg('g', {class: 'pins'}, g);
    region.tools.forEach((t, i) => {
      const cell = svg('path', {d: t.cell, class: 'cell', fill: INKS[i % INKS.length], 'data-app': t.app}, cells);
      const pin = svg('g', {class: 'pin', transform: `translate(${t.seat[0]} ${t.seat[1]})`, 'data-app': t.app}, pins);
      const s = svg('g', {class: 'ps'}, pin);
      svg('circle', {r: 13, class: 'pin-dot'}, s);
      const glyph = svg('svg', {x: -8, y: -8, width: 16, height: 16, viewBox: '0 0 24 24', class: 'pin-icon', 'aria-hidden': 'true'}, s);
      svg('path', {d: ICONS[t.app] || FALLBACK_ICON}, glyph);
      if (labels) {
        const text = svg('text', {y: 27, class: 'pin-label'}, s);
        text.textContent = t.short + (t.external ? ' ↗' : '');
      }
      t.nodes.push(cell, pin);
    });
    return g;
  }

  /* ── Desktop chart: one world, one camera ───────────────────────────────── */
  const WORLD = [0, 0, 1000, 660];
  const world = svg('svg', {class: 'chart-world', viewBox: WORLD.join(' '), preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'Six islands, with My country at the centre'});
  chart.prepend(world);
  cleanups.push(() => world.remove());
  {
    const defs = svg('defs', {}, world);
    const grid = svg('pattern', {id: 'ax-grid', width: 40, height: 40, patternUnits: 'userSpaceOnUse'}, defs);
    svg('path', {d: 'M40 0H0V40', class: 'grid-line'}, grid);
    const major = svg('pattern', {id: 'ax-grid-major', width: 200, height: 200, patternUnits: 'userSpaceOnUse'}, defs);
    svg('path', {d: 'M200 0H0V200', class: 'grid-major'}, major);
    const light = svg('radialGradient', {id: 'ax-light', cx: '50%', cy: '50%', r: '75%'}, defs);
    svg('stop', {offset: '0', class: 'light-a'}, light); svg('stop', {offset: '1', class: 'light-b'}, light);
    svg('rect', {x: -3000, y: -3000, width: 7000, height: 7000, class: 'sea'}, world);
    svg('rect', {x: -3000, y: -3000, width: 7000, height: 7000, fill: 'url(#ax-grid)', class: 'grid'}, world);
    svg('rect', {x: -3000, y: -3000, width: 7000, height: 7000, fill: 'url(#ax-grid-major)', class: 'grid'}, world);
    const stars = svg('g', {class: 'stars', 'aria-hidden': 'true'}, world);
    for (let i = 0; i < 70; i++) svg('circle', {cx: (i * 137.5) % 1000, cy: (i * 89.3 + (i % 7) * 31) % 600, r: (i % 5 === 0) ? 1.3 : .7}, stars);
    // Faint swell marks on open water, set by hand so they avoid the coasts.
    const waves = svg('g', {class: 'waves', 'aria-hidden': 'true'}, world);
    for (const [x, y] of [[470, 70], [530, 110], [60, 330], [120, 600], [890, 320], [940, 600], [680, 620], [330, 640], [610, 480], [395, 470], [45, 60], [960, 60], [690, 330], [300, 330]])
      svg('path', {d: `M${x - 14} ${y}q3.5-4 7 0t7 0t7 0t7 0`}, waves);
    const routes = svg('g', {class: 'routes', 'aria-hidden': 'true'}, world);
    svg('path', {d: 'M340 180Q430 230 470 280M660 175Q580 225 535 280M340 440Q420 400 465 360M675 440Q590 400 540 360M505 410Q500 460 505 510'}, routes);
    svg('path', {d: 'M200 230Q130 330 220 410M800 230Q880 330 800 410', class: 'faint'}, routes);
  }
  for (const region of regions) {
    const [x, y] = region.box;
    const holder = svg('g', {transform: `translate(${x} ${y}) scale(${region.scale})`, class: 'isle-holder'}, world);
    region.g = drawIsland(region, holder, {labels: true});
    const cap = svg('g', {class: 'cap', transform: `translate(${TILE_W / 2} ${TILE_H * .9})`, 'data-region': region.id, role: 'button', tabindex: '0', 'aria-label': `${region.label}, ${region.tools.length} tools. Island ${region.n}.`}, region.g);
    const cs = svg('g', {class: 'ps'}, cap);
    const rect = svg('rect', {class: 'cap-bg', y: -15, height: 30, rx: 15}, cs);
    const ci = svg('svg', {x: 0, y: -9, width: 18, height: 18, viewBox: '0 0 24 24', class: 'cap-icon'}, cs);
    svg('path', {d: region.icon}, ci);
    const label = svg('text', {class: 'cap-label', y: 5.5}, cs); label.textContent = region.label;
    const num = svg('text', {class: 'cap-num', y: 5}, cs); num.textContent = region.tools.length;
    region.cap = {cap, rect, ci, label, num};
    cap.addEventListener('click', e => { e.stopPropagation(); go(region.id); });
    cap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(region.id); } });
  }
  svg('rect', {x: -3000, y: -3000, width: 7000, height: 7000, fill: 'url(#ax-light)', class: 'daylight', 'pointer-events': 'none'}, world);
  // Captions size to their text once fonts are in.
  function sizeCaptions() {
    for (const r of regions) {
      const {rect, ci, label, num} = r.cap;
      let w = 0;
      try { w = label.getComputedTextLength(); } catch {}
      if (!w) w = r.label.length * 8.6;
      const total = 12 + 18 + 7 + w + 9 + 16 + 12;
      rect.setAttribute('x', -total / 2); rect.setAttribute('width', total);
      ci.setAttribute('x', -total / 2 + 12);
      label.setAttribute('x', -total / 2 + 12 + 18 + 7);
      num.setAttribute('x', -total / 2 + 12 + 18 + 7 + w + 9);
    }
  }
  sizeCaptions();
  doc.fonts?.ready.then(sizeCaptions);

  /* ── Camera ─────────────────────────────────────────────────────────────── */
  let vb = WORLD.slice(), frame = 0;
  const panel = $('.isle-panel', chart), tip = $('.chart-tip', chart);
  function panelWidth() { const W = chart.clientWidth; return W >= 900 ? Math.min(380, W * .36) + 28 : 0; }
  function shotFor(view) {
    const W = chart.clientWidth || 1000, H = chart.clientHeight || 600;
    if (view === 'overview') {
      const top = 16, bottom = W < 900 ? 70 : 78, room = H - top - bottom;
      const s = Math.min(W / 1010, room / WORLD[3]), w = W / s, h = H / s;
      return [500 - w / 2, WORLD[3] / 2 - (top + room / 2) / s, w, h];
    }
    const [x, y, w, h] = byRegion.get(view).box, room = W - panelWidth(), top = 70, bottom = 80, tall = H - top - bottom;
    const s = Math.min(room * .9 / w, tall * .96 / h);
    return [x + w / 2 - (room / 2) / s, y + h / 2 - (top + tall / 2) / s, W / s, H / s];
  }
  function apply(v) {
    vb = v;
    world.setAttribute('viewBox', v.map(n => n.toFixed(2)).join(' '));
    const upp = v[2] / (chart.clientWidth || 1000);
    for (const r of regions) r.g.style.setProperty('--k', (upp / r.scale).toFixed(4));
  }
  function fly(view, instant) {
    cancelAnimationFrame(frame);
    const to = shotFor(view), from = vb.slice();
    if (instant || reduce.matches) { apply(to); return; }
    const t0 = performance.now(), dur = 720;
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      apply(from.map((v, i) => v + (to[i] - v) * e));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  const camRO = new ResizeObserver(() => fly(state.view, true)); camRO.observe(chart);
  cleanups.push(() => { camRO.disconnect(); cancelAnimationFrame(frame); });

  /* ── State and views ────────────────────────────────────────────────────── */
  const state = {view: 'overview', lit: null, query: ''};
  function go(view, {push = true, focusPanel = true, instant = false} = {}) {
    if (view !== 'overview' && !byRegion.has(view)) view = 'overview';
    const changed = view !== state.view;
    state.view = view;
    chart.dataset.view = view;
    for (const r of regions) {
      r.g.classList.toggle('current', r.id === view);
      for (const t of r.tools) t.nodes[1].setAttribute('tabindex', r.id === view ? '0' : '-1');
    }
    tip.hidden = true;
    fly(view, instant);
    renderPanel(view);
    if (push && changed) {
      const hash = view === 'overview' ? '#atlas-chart' : '#island-' + view;
      try { history[view === 'overview' ? 'replaceState' : 'pushState']({atlasView: view}, '', hash); } catch {}
    }
    if (view !== 'overview' && focusPanel && !phone.matches) requestAnimationFrame(() => $('.isle-title', panel)?.focus({preventScroll: true}));
    if (changed) announce(view === 'overview' ? 'All islands' : byRegion.get(view).label + ' island');
  }
  const live = el('p', 'ax-sr', '', chart); live.setAttribute('role', 'status');
  cleanups.push(() => live.remove());
  const announce = t => { live.textContent = t; };

  /* The + / return control beside each tool, shared by the panel, the preview
     and the phone list. */
  const PLUS = 'M12 5v14M5 12h14', BACK = 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11';
  function moveButton(t, cls) {
    const home = t.region.id === 'home', origin = byRegion.get(t.from)?.label || 'its island';
    const b = el('button', cls); b.type = 'button';
    const label = home ? `Return ${t.name} to ${origin}` : `Move ${t.name} to My country`;
    b.setAttribute('aria-label', label); b.title = home ? 'Return to ' + origin : 'Move to My country';
    b.append(icon(home ? BACK : PLUS));
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); moveTool(t.app, !home); });
    return b;
  }

  /* Island panel: a two-tap list of the island's tools, plus the preview. */
  function renderPanel(view) {
    if (view === 'overview') { panel.hidden = true; panel.replaceChildren(); return; }
    const r = byRegion.get(view);
    panel.hidden = false;
    panel.dataset.region = r.id;
    const top = el('div', 'isle-top');
    const back = el('button', 'isle-back', null, top); back.type = 'button';
    back.append(el('span', '', '←'), document.createTextNode(' All islands'));
    back.addEventListener('click', () => go('overview'));
    el('p', 'isle-kicker', `${r.n} of ${regions.length} · ${r.tools.length} ${r.tools.length === 1 ? 'tool' : 'tools'}`, top);
    const head = el('div', 'isle-head');
    const title = el('h2', 'isle-title'); title.tabIndex = -1; title.append(icon(r.icon), document.createTextNode(r.label));
    head.append(title);
    if (r.id === 'home') el('p', 'isle-note', r.tools.length ? 'Your everyday suite. The arrow sends a tool back to its island.' : 'Nothing here yet. Open any island and press + beside a tool you use every week.', head);
    const preview = el('div', 'isle-preview'); preview.hidden = true;
    const list = el('ol', 'isle-list');
    for (const t of r.tools) {
      const li = el('li', '', null, list), a = el('a', 'isle-row', null, li);
      a.href = t.href; a.dataset.atlasAppLink = t.app; a.dataset.app = t.app;
      a.append(el('span', 'row-num', String(t.n).padStart(2, '0')), icon(ICONS[t.app] || FALLBACK_ICON, 'ax-icon row-icon'));
      const words = el('span', 'row-words', null, a);
      el('strong', '', t.name + (t.external ? ' ↗' : ''), words); el('small', '', t.about, words);
      if (t.private) a.append(el('span', 'row-badge', 'Private'));
      li.append(moveButton(t, 'row-move'));
      a.addEventListener('pointerenter', () => light(t, true));
      a.addEventListener('pointerleave', () => light(t, false));
      a.addEventListener('focus', () => light(t, true));
      a.addEventListener('blur', () => light(t, false));
      t.row = a;
    }
    panel.replaceChildren(top, head, preview, list);
    panel.scrollTop = 0;
  }
  function light(t, on) {
    for (const n of t.nodes) n.classList.toggle('lit', on);
    t.row?.classList.toggle('lit', on);
    state.lit = on ? t : null;
  }

  /* Preview: thumbnail, what it is, and the door. */
  function previewArt(t) {
    const art = el('div', 'pv-art');
    art.dataset.region = t.region.id;
    art.append(icon(ICONS[t.app] || FALLBACK_ICON, 'pv-glyph'));
    if (!t.external) {
      const img = new Image();
      img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
      img.src = PREVIEWS + t.app + '.webp' + (t.app === 'the-chef' ? '?v=le-chef' : '');
      img.addEventListener('load', () => art.classList.add('has-shot'));
      img.addEventListener('error', () => img.remove());
      art.append(img);
    }
    return art;
  }
  function previewBody(t, host, onClose) {
    host.replaceChildren();
    host.dataset.region = t.region.id;
    const close = el('button', 'pv-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Close preview');
    close.addEventListener('click', onClose);
    const words = el('div', 'pv-words');
    el('p', 'pv-kicker', `${t.region.label} · ${String(t.n).padStart(2, '0')}`, words);
    el('h3', 'pv-name', t.name, words);
    el('p', 'pv-about', t.about, words);
    const badges = el('p', 'pv-badges', null, words);
    if (t.private) el('span', '', 'Private site', badges);
    if (t.external) el('span', '', 'Opens outside the suite', badges);
    badges.hidden = !badges.children.length;
    const open = el('a', 'pv-open', 'Open ' + t.name, words);
    open.href = t.href; open.dataset.atlasAppLink = t.app;
    open.append(el('span', '', ' →'));
    const acts = el('div', 'pv-actions', null, words);
    acts.append(open);
    const mv = moveButton(t, 'pv-move');
    mv.append(el('span', '', t.region.id === 'home' ? 'Return to ' + (byRegion.get(t.from)?.label || 'island') : 'Add to My country'));
    acts.append(mv);
    host.append(close, previewArt(t), words);
    return open;
  }
  const sheet = el('dialog', 'ax-sheet', null, doc.body);
  cleanups.push(() => { if (sheet.open) sheet.close(); sheet.remove(); });
  sheet.setAttribute('aria-label', 'Tool preview');
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  function preview(t) {
    if (phone.matches) {
      const open = previewBody(t, sheet, () => sheet.close());
      if (!sheet.open) sheet.showModal();
      open.focus({preventScroll: true});
      return;
    }
    if (state.view !== t.region.id) go(t.region.id, {focusPanel: false});
    const box = $('.isle-preview', panel);
    const open = previewBody(t, box, () => { box.hidden = true; t.nodes[1].focus?.({preventScroll: true}); });
    box.hidden = false;
    for (const x of tools) x.nodes.forEach(n => n.classList.toggle('chosen', x === t));
    $$('.isle-row', panel).forEach(a => a.classList.toggle('chosen', a.dataset.app === t.app));
    panel.scrollTop = 0;
    open.focus({preventScroll: true});
  }

  /* Pointer and keyboard on the provinces. */
  function showTip(t, e) {
    if (!e || phone.matches) return;
    const box = chart.getBoundingClientRect();
    tip.replaceChildren(el('strong', '', t.name + (t.external ? ' ↗' : '')), el('span', '', t.region.label));
    tip.hidden = false;
    tip.style.transform = `translate(${Math.round(e.clientX - box.left + 14)}px, ${Math.round(e.clientY - box.top + 16)}px)`;
  }
  for (const t of tools) {
    const [cell, pin] = t.nodes;
    pin.setAttribute('role', 'button');
    pin.setAttribute('aria-label', `${t.name}. ${t.about}`);
    pin.setAttribute('tabindex', '-1');
    for (const n of [cell, pin]) {
      n.addEventListener('pointerenter', e => { light(t, true); showTip(t, e); });
      n.addEventListener('pointermove', e => showTip(t, e));
      n.addEventListener('pointerleave', () => { light(t, false); tip.hidden = true; });
      n.addEventListener('click', e => { e.stopPropagation(); tip.hidden = true; preview(t); });
    }
    pin.addEventListener('focus', () => light(t, true));
    pin.addEventListener('blur', () => light(t, false));
    pin.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); preview(t); return; }
      const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
      if (!step) return;
      e.preventDefault();
      const list = t.region.tools, next = list[(list.indexOf(t) + step + list.length) % list.length];
      next.nodes[1].focus();
    });
  }
  // A click on another island's land (not a province) travels there.
  for (const r of regions) r.g.addEventListener('click', () => { if (state.view !== r.id) go(r.id); });
  cleanups.push(() => { tip.hidden = true; panel.hidden = true; panel.replaceChildren(); });

  /* ── Phone: one island per page, swiped ─────────────────────────────────── */
  if (swipe) {
    cleanups.push(() => swipe.replaceChildren());
    const edits = [];
    if (opts.choosing) swipe.classList.add('choosing'); else swipe.classList.remove('choosing');
    const chips = el('nav', 'swipe-chips', null, swipe); chips.setAttribute('aria-label', 'Jump to an island');
    const track = el('div', 'swipe-track', null, swipe);
    const dots = el('div', 'swipe-dots', null, swipe); dots.setAttribute('aria-hidden', 'true');
    for (const r of regions) {
      const chip = el('button', 'swipe-chip', null, chips); chip.type = 'button'; chip.dataset.region = r.id;
      chip.append(icon(r.icon), el('span', '', r.label));
      el('i', '', null, dots).dataset.region = r.id;
      const slide = el('section', 'swipe-slide', null, track);
      slide.dataset.region = r.id; slide.id = 'swipe-' + r.id;
      slide.setAttribute('aria-label', `${r.label}, island ${r.n} of ${regions.length}`);
      const head = el('header', 'slide-head', null, slide);
      head.append(icon(r.icon), el('h2', '', r.label), el('small', '', `${r.tools.length} ${r.tools.length === 1 ? 'tool' : 'tools'}`));
      const edit = el('button', 'slide-edit', null, head); edit.type = 'button';
      const editLabel = () => { const on = swipe.classList.contains('choosing'); edit.textContent = on ? 'Done' : (r.id === 'home' ? 'Edit' : 'Choose');
        edit.setAttribute('aria-label', on ? 'Done choosing' : r.id === 'home' ? 'Edit My country' : 'Choose tools for My country'); edit.setAttribute('aria-pressed', String(on)); };
      editLabel(); edits.push(editLabel);
      if (r.id === 'home' && !r.tools.length) edit.hidden = true;
      edit.addEventListener('click', () => { swipe.classList.toggle('choosing'); edits.forEach(f => f()); });
      const map = svg('svg', {class: 'slide-map', viewBox: `0 0 ${TILE_W} ${TILE_H}`, 'aria-hidden': 'true'}, slide);
      const before = tools.map(t => t.nodes.length);
      drawIsland(r, map, {labels: false});
      r.slideMap = map;
      // Phone pins open the preview sheet; the list below opens tools directly.
      tools.forEach((t, i) => {
        for (const n of t.nodes.slice(before[i])) {
          n.addEventListener('click', e => { e.stopPropagation(); preview(t); });
        }
      });
      if (r.id === 'home' && !r.tools.length) el('p', 'slide-empty', 'Nothing here yet. Swipe to any island, tap Choose, then press + beside the tools you use every week.', slide);
      const list = el('ol', 'slide-list', null, slide);
      for (const t of r.tools) {
        const li = el('li', '', null, list), a = el('a', 'slide-row', null, li);
        a.href = t.href; a.dataset.atlasAppLink = t.app;
        a.append(icon(ICONS[t.app] || FALLBACK_ICON, 'ax-icon row-icon'), el('span', '', t.name));
        if (t.external) a.append(el('small', 'row-badge', '↗'));
        li.append(moveButton(t, 'slide-move'));
      }
      chip.addEventListener('click', () => slide.scrollIntoView({behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'start'}));
      r.slide = slide; r.chip = chip;
    }
    const sizePins = () => { for (const r of regions) { const w = r.slideMap.clientWidth; if (w) r.slideMap.querySelector('.isle').style.setProperty('--k', (TILE_W / w * .82).toFixed(3)); } };
    const pinRO = new ResizeObserver(sizePins); pinRO.observe(track);
    cleanups.push(() => pinRO.disconnect());
    const seen = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) {
        const id = en.target.dataset.region;
        $$('.swipe-chip', chips).forEach(c2 => c2.setAttribute('aria-current', String(c2.dataset.region === id)));
        $$('i', dots).forEach(d => d.classList.toggle('on', d.dataset.region === id));
      }
    }, {root: track, threshold: .6});
    $$('.swipe-slide', track).forEach(s => seen.observe(s));
    cleanups.push(() => seen.disconnect());
  }

  /* ── Search: one box, and the map lights up ─────────────────────────────── */
  const input = $('#atlas-search'), results = $('#atlas-results');
  let options = [], active = -1;
  function matches(q) {
    const words = clean(q).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean);
    if (!words.length) return {tools: [], refs: []};
    const hit = s => words.every(w => (' ' + s).includes(' ' + w));
    const rank = t => (clean(t.name).startsWith(words[0]) ? 0 : clean(t.name).includes(words[0]) ? 1 : 2);
    return {tools: tools.filter(t => hit(t.search)).sort((a, b) => rank(a) - rank(b)), refs: refs.filter(r => hit(r.search)).slice(0, 5)};
  }
  function setActive(i) {
    active = i;
    options.forEach((o, j) => o.setAttribute('aria-selected', String(j === i)));
    if (i >= 0) { input.setAttribute('aria-activedescendant', options[i].id); options[i].scrollIntoView({block: 'nearest'}); }
    else input.removeAttribute('aria-activedescendant');
  }
  function search() {
    const q = input.value.trim();
    state.query = q;
    tip.hidden = true;
    const found = matches(q), on = Boolean(q);
    root.classList.toggle('ax-searching', on);
    for (const t of tools) t.nodes.forEach(n => n.classList.toggle('match', on && found.tools.includes(t)));
    for (const r of regions) {
      const n = found.tools.filter(t => t.region === r).length;
      r.g.classList.toggle('has-match', on && n > 0);
      r.slide?.querySelector('.slide-map .isle')?.classList.toggle('has-match', on && n > 0);
    }
    if (on && state.view !== 'overview' && !found.tools.some(t => t.region.id === state.view)) go('overview');
    if (on && phone.matches && found.tools[0]) found.tools[0].region.slide?.scrollIntoView({block: 'nearest', inline: 'start'});
    results.replaceChildren(); options = [];
    if (!on) { results.hidden = true; input.setAttribute('aria-expanded', 'false'); setActive(-1); return; }
    const add = (item, kind) => {
      const li = el('li', 'res', null, results);
      li.id = 'ax-opt-' + options.length; li.setAttribute('role', 'option');
      li.dataset.href = item.href;
      if (kind === 'tool') {
        li.dataset.region = item.region.id;
        li.append(icon(ICONS[item.app] || FALLBACK_ICON, 'ax-icon res-icon'));
        const w = el('span', 'res-words', null, li); el('strong', '', item.name + (item.external ? ' ↗' : ''), w); el('small', '', item.region.label, w);
        li.dataset.app = item.app;
      } else {
        li.classList.add('res-ref');
        li.append(icon('M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5', 'ax-icon res-icon'));
        const w = el('span', 'res-words', null, li); el('strong', '', item.name, w); el('small', '', 'Reference · ' + (refKinds[item.type] || item.group), w);
      }
      li.addEventListener('pointerdown', e => e.preventDefault());
      li.addEventListener('click', () => launch(li));
      li.addEventListener('pointerenter', () => setActive(options.indexOf(li)));
      options.push(li);
    };
    found.tools.slice(0, 8).forEach(t => add(t, 'tool'));
    if (found.refs.length) { const h = el('li', 'res-head', 'References', results); h.setAttribute('role', 'presentation'); }
    found.refs.forEach(r => add(r, 'ref'));
    if (!options.length) { const none = el('li', 'res-empty', 'No tool by that name', results); none.setAttribute('role', 'presentation'); }
    results.hidden = false; input.setAttribute('aria-expanded', 'true');
    setActive(options.length ? 0 : -1);
  }
  function launch(li) {
    if (!li) return;
    const app = li.dataset.app;
    if (app) {
      const t = tools.find(x => x.app === app);
      if (t && dive(t, t.href)) { input.blur(); return; }
      const a = $(`#hub-directory a.hub-card[data-atlas-app-link="${CSS.escape(app)}"]`); if (a) { a.click(); return; }
    }
    location.href = li.dataset.href;
  }
  input.addEventListener('input', search, sig);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && options.length) { e.preventDefault(); setActive((active + 1) % options.length); }
    else if (e.key === 'ArrowUp' && options.length) { e.preventDefault(); setActive((active - 1 + options.length) % options.length); }
    else if (e.key === 'Enter') { e.preventDefault(); launch(options[active] || options[0]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (input.value) { input.value = ''; search(); } else input.blur(); }
  }, sig);
  input.addEventListener('blur', () => setTimeout(() => { if (doc.activeElement !== input) { results.hidden = true; input.setAttribute('aria-expanded', 'false'); } }, 120), sig);
  input.addEventListener('focus', () => { if (input.value.trim()) search(); }, sig);

  /* ── Fly to a tool before it opens ──────────────────────────────────────────
     A tap on a tool's link dives the camera into its province, then a circle of
     sky opens from the pin and the app loads. About 0.45 s in all. Reduced
     motion, modified clicks and new-tab links open at once. */
  const veil = el('div', 'ax-veil', null, doc.body); veil.setAttribute('aria-hidden', 'true');
  cleanups.push(() => veil.remove());
  let diving = 0;
  function settle() {
    clearTimeout(diving); diving = 0;
    veil.classList.remove('on'); veil.style.removeProperty('--vx'); veil.style.removeProperty('--vy');
    $$('.ax-diving').forEach(n => n.classList.remove('ax-diving'));
    $$('.slide-map').forEach(m => { m.style.removeProperty('transform-origin'); m.style.removeProperty('transform'); });
    fly(state.view, true);
  }
  window.addEventListener('pageshow', e => { if (e.persisted || diving) settle(); }, sig);
  function dive(t, href) {
    if (diving) return true;
    const onPhone = phone.matches, pin = onPhone ? t.nodes[3] : t.nodes[1];
    if (!pin || reduce.matches) return false;
    let at;
    if (onPhone) {
      const map = t.region.slideMap, box = map.getBoundingClientRect();
      if (!box.width || box.right < 0 || box.left > innerWidth) return false;
      const fx = t.seat[0] / TILE_W, fy = t.seat[1] / TILE_H;
      map.style.transformOrigin = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
      map.closest('.swipe-slide')?.classList.add('ax-diving');
      requestAnimationFrame(() => { map.style.transform = 'scale(2.6)'; });
      at = [box.left + fx * box.width, box.top + fy * box.height];
    } else {
      const [x, y] = t.region.box, s0 = t.region.scale, px = x + t.seat[0] * s0, py = y + t.seat[1] * s0;
      const W = chart.clientWidth || 1000, H = chart.clientHeight || 600, room = W - (state.view === 'overview' ? 0 : panelWidth());
      const w = Math.max(120, Math.min(vb[2] / 3.2, t.region.box[2] * .42)), s = W / w;
      const to = [px - (room / 2) / s, py - (H / 2) / s, w, H / s], from = vb.slice();
      cancelAnimationFrame(frame);
      const t0 = performance.now(), dur = 420;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = k * k * (3 - 2 * k);
        apply(from.map((v, i) => v + (to[i] - v) * e));
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
      const box = chart.getBoundingClientRect();
      at = [box.left + room / 2, box.top + H / 2];
    }
    for (const n of t.nodes) n.classList.add('ax-diving');
    // The sky opens from wherever the pin is on screen at that moment.
    setTimeout(() => {
      const r = pin.getBoundingClientRect(), x = r.width ? r.left + r.width / 2 : at[0], y = r.height ? r.top + r.height / 2 : at[1];
      veil.style.setProperty('--vx', Math.round(x) + 'px');
      veil.style.setProperty('--vy', Math.round(y) + 'px');
      void veil.offsetWidth; // start the circle at the pin, not where it was last time
      veil.classList.add('on');
    }, 200);
    diving = setTimeout(() => { location.assign(href); }, 440);
    return true;
  }
  const byHref = new Map(tools.map(t => [t.app, t]));
  doc.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[data-atlas-app-link]');
    if (!a || a.target === '_blank' || !a.closest('#atlas-chart,#atlas-swipe,.ax-sheet')) return;
    const t = byHref.get(a.dataset.atlasAppLink);
    if (!t) return;
    if (sheet.open && a.closest('.ax-sheet')) sheet.close();
    if (dive(t, a.href)) e.preventDefault();
  }, sig);

  /* ── Keyboard shortcuts ─────────────────────────────────────────────────── */
  doc.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const typing = e.target.closest?.('input,textarea,select,[contenteditable="true"]');
    if (typing) return;
    if (doc.querySelector('dialog[open]') && e.key !== 'Escape') return;
    if (e.key === '/') { e.preventDefault(); input.focus(); input.select(); return; }
    if (/^[1-9]$/.test(e.key) && regions[+e.key - 1]) {
      e.preventDefault();
      const r = regions[+e.key - 1];
      if (phone.matches) r.slide?.scrollIntoView({block: 'nearest', inline: 'start'}); else { go(r.id); chart.scrollIntoView({block: 'nearest'}); }
      return;
    }
    if (e.key === 'Escape' || e.key === '0') {
      if (sheet.open) return;
      const box = $('.isle-preview', panel);
      if (box && !box.hidden) { box.hidden = true; tools.forEach(t => t.nodes.forEach(n => n.classList.remove('chosen'))); $$('.isle-row.chosen', panel).forEach(a => a.classList.remove('chosen')); return; }
      if (state.view !== 'overview') { e.preventDefault(); const was = state.view; go('overview'); byRegion.get(was).cap.cap.focus({preventScroll: true}); }
    }
  }, sig);

  /* ── Hash routing: #island-work opens an island; Back returns ───────────── */
  function follow() {
    const m = location.hash.match(/^#island-([\w-]+)$/);
    if (m && byRegion.has(m[1])) go(m[1], {push: false, focusPanel: false});
    else if (state.view !== 'overview' && !location.hash.startsWith('#group-')) go('overview', {push: false});
  }
  window.addEventListener('popstate', follow, sig);
  window.addEventListener('hashchange', follow, sig);

  /* ── Greeting and the light on the water ────────────────────────────────── */
  function daylight() {
    const now = new Date(), h = now.getHours();
    root.dataset.daylight = h >= 5 && h < 10 ? 'dawn' : h >= 10 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
    $('#hub-greeting').textContent = (h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + ', Quinton.';
    $('#hub-date').textContent = now.toLocaleDateString(undefined, {weekday: 'long', month: 'long', day: 'numeric'});
  }
  daylight();
  const tick = setInterval(() => { if (!doc.hidden) daylight(); }, 5 * 60 * 1000);
  cleanups.push(() => clearInterval(tick));
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) daylight(); }, sig);

  const total = $('.hub-roster');
  if (total) total.textContent = `${tools.length} apps and tools · ${regions.length} areas`;
  root.classList.add('ax-ready');
  apply(shotFor('overview'));
  if (opts.view && opts.view !== 'overview' && byRegion.has(opts.view)) go(opts.view, {push: false, focusPanel: false, instant: true});
  else follow();
  if (opts.slide && phone.matches) byRegion.get(opts.slide)?.slide?.scrollIntoView({block: 'nearest', inline: 'start'});
  if (opts.moved) {
    const t = tools.find(x => x.app === opts.moved);
    if (t) {
      announce(opts.toHome ? `${t.name} moved to My country` : `${t.name} returned to ${t.region.label}`);
      for (const n of t.nodes) n.classList.add('arrived');
      setTimeout(() => t.nodes.forEach(n => n.classList.remove('arrived')), 1600);
      const focusAfter = phone.matches ? null : $('.isle-title', panel);
      focusAfter?.focus({preventScroll: true});
    }
  }
  window.AtlasChart = Object.freeze({go: id => go(id), regions: regions.map(r => r.id)});
  return {
    snapshot: () => ({view: state.view, choosing: swipe?.classList.contains('choosing'), slide: $$('.swipe-chip[aria-current="true"]', swipe || doc)[0]?.dataset.region}),
    teardown() { ac.abort(); for (const f of cleanups.splice(0)) { try { f(); } catch {} } }
  };
  }
  session = boot();
})();

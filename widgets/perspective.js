// Perspective | the weeks left before you retire, what your goals need from them, and who you spend them with.
// Reads two things and changes neither: the dates The Hourglass sends, and the pillar counts Life Ledger sends to Glance.
// Paste into a Scriptable script named Perspective. Sizes: small, medium, large, and Lock Screen.
// The look is Daylight, the same as Glance and the Daylight apps: the sky follows the real time of day, with the sun or
// the moon in its place. Titles and the big number sit on the sky; everything else sits on panes of dark glass.
const API = "https://fdkvbsdmvngajbmtmdjb.supabase.co/rest/v1/rpc/";
const PUBLIC_KEY = "sb_publishable_47i5YunB-NlWDwjwLkgOBQ_kAqeoMi0"; // public by design, opens nothing without a widget code
const KEY_NAME = "atlas.perspective.widget.v1", GLANCE_KEY = "atlas.glance.widget.v3";
const SITE = "https://qchamby204.github.io/my-dashboards/";
// iOS gives a widget no way to open a Home Screen web app, and the Safari copy of The Hourglass keeps its own records,
// which never reach this widget. So a tap opens this script in Scriptable, which shows the same view with the newest data.
const OPEN = URLScheme.forRunningScript();
const fm = FileManager.local(), FILE = fm.joinPath(fm.documentsDirectory(), "perspective-v1.json");
// Pictures only: the skies, sun, moon and frosted core, shared with Glance. Downloaded once, then kept on this iPhone.
const ART = SITE + "shared/glance-daylight-art.json?v=cf191d491b19", ART_NAME = "glance-daylight-art-cf191d491b19.json";
// Daylight: white type, soft white for notes, a sky blue for your free years, warm gold for goals.
// line is drawn as faint white; bg and night are the dark glass behind small marks.
const P = { bg: "#203650", panel: "#0a1828", line: "#ffffff", ink: "#ffffff", mut: "#e4ecf3", dim: "#c9d6e0", cyan: "#cfe9ff", gold: "#ffd27f", violet: "#ffcf8a", ember: "#ffb787", night: "#203650" };
const W = 360;

// ---------- Dates ----------
const MS_DAY = 86400000, MS_WEEK = 7 * MS_DAY, YEAR = 365.2425 * MS_DAY;
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const isDay = x => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
const at = s => new Date(s + "T00:00:00");
const NOW = new Date(), TODAY = iso(NOW);

// ---------- Sky ----------
// Sun times for Winnipeg, the same sum as Glance and Life Ledger.
function sky(now) {
  const start = new Date(now.getFullYear(), 0, 1), day = (now - start) / 864e5, length = 12 - 4.1 * Math.cos(2 * Math.PI * (day + 10) / 365);
  const dst = now.getTimezoneOffset() < Math.max(start.getTimezoneOffset(), new Date(now.getFullYear(), 6, 1).getTimezoneOffset());
  const noon = 12.6 + (dst ? 1 : 0), rise = noon - length / 2, set = noon + length / 2, h = now.getHours() + now.getMinutes() / 60;
  const phase = h >= rise - .6 && h < rise + 1.6 ? "morning" : h >= rise + 1.6 && h < set - 1.2 ? "day" : h >= set - 1.2 && h < set + 1 ? "evening" : "night";
  const moon = h < rise || h >= set, t = moon ? ((h - set + 24) % 24) / (24 - (set - rise)) : (h - rise) / (set - rise);
  return { phase, body: moon ? "moon" : "sun", t: Math.max(0, Math.min(1, t)) };
}
let art = null; const made = new Map();
async function loadArt() {
  const file = fm.joinPath(fm.documentsDirectory(), ART_NAME);
  const read = () => { try { const a = JSON.parse(fm.readString(file)); return a && a.sky && a.core ? a : null; } catch { return null; } };
  if (fm.fileExists(file)) art = read();
  if (art) return;
  try { const r = new Request(ART); r.timeoutInterval = 20; const t = await r.loadString(); if (r.response.statusCode === 200 && JSON.parse(t).sky) { fm.writeString(file, t); art = JSON.parse(t); } } catch {}
}
function pic(base64) { if (!made.has(base64)) made.set(base64, Image.fromData(Data.fromBase64String(base64))); return made.get(base64); }
const comma = n => Math.round(n).toLocaleString("en-CA");
const plural = (n, one, many) => n === 1 ? one : many;
// Summers you will see: each July 1 from now until the end date.
function summers(to) { let n = 0; for (let y = NOW.getFullYear(); y <= to.getFullYear(); y++) { const s = new Date(y, 6, 1); if (s >= NOW && s < to) n++; } return n; }
const month = d => d.toLocaleDateString("en-CA", { month: "short", year: "numeric" });

// ---------- Data ----------
const txt = (x, n) => typeof x === "string" ? Array.from(x.replace(/[\x00-\x1f\x7f]/g, " ").trim()).slice(0, n).join("") : "";
function validLife(l) {
  if (!l || l.v !== 1 || ![l.born, l.end, l.retire].every(isDay)) return null;
  const goals = Array.isArray(l.goals) ? l.goals.filter(g => g && ["book", "grid"].includes(g.kind) && typeof g.label === "string" && typeof g.status === "string").map(g => ({ kind: g.kind, label: txt(g.label, 32), status: g.status, date: isDay(g.date) ? g.date : null, target: txt(g.at, 8), pct: Number.isInteger(g.pct) && g.pct >= 0 && g.pct <= 100 ? g.pct : null, hh: Array.isArray(g.hh) ? g.hh.filter(h => h && Number.isInteger(h.n) && h.n > 0 && Number.isFinite(h.per)).slice(0, 2).map(h => ({ size: txt(h.size, 8), n: h.n, per: Math.max(0, h.per) })) : [] })) : [];
  const people = Array.isArray(l.people) ? l.people.filter(p => p && typeof p.label === "string" && p.label).slice(0, 4).map(p => ({ label: txt(p.label, 24), emoji: txt(p.emoji, 8), to: isDay(p.to) ? p.to : null })) : [];
  const child = l.child && isDay(l.child.date) ? { name: txt(l.child.name, 24), emoji: txt(l.child.emoji, 8) || "👶", date: l.child.date } : null;
  const next = Array.isArray(l.next) ? l.next.filter(m => m && isDay(m.date) && m.date > TODAY).slice(0, 2).map(m => ({ label: txt(m.label, 32), emoji: txt(m.emoji, 8), date: m.date })) : [];
  return { born: l.born, end: l.end, retire: l.retire, retireAge: Number(l.retireAge) || 50, practice: isDay(l.practice) ? l.practice : null, goals, people, child, next };
}
function validPillars(b) {
  const ok = b && b.v === 1 && isDay(b.day) && Array.isArray(b.pillars) ? b.pillars.filter(p => p && typeof p.title === "string" && Number.isInteger(p.d7) && Number.isInteger(p.d28)) : [];
  const age = ok.length ? Math.round((at(TODAY) - at(b.day)) / MS_DAY) : -1;
  return ok.length && age >= 0 && age <= 6 ? { day: b.day, list: ok.slice(0, 6).map(p => ({ key: txt(p.key, 24), title: txt(p.title, 16), color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : P.cyan, d7: Math.max(0, Math.min(7, p.d7)), d28: Math.max(0, Math.min(28, p.d28)) })) } : null;
}
function load() { try { if (fm.fileExists(FILE)) return JSON.parse(fm.readString(FILE)) || {}; } catch {} return {}; }
async function ask(name, body) {
  const r = new Request(API + name); r.timeoutInterval = 12; r.method = "POST";
  r.headers = { apikey: PUBLIC_KEY, "Content-Type": "application/json" }; r.body = JSON.stringify(body);
  const out = JSON.parse(await r.loadString()); // loadJSON refuses a bare null
  if (r.response.statusCode !== 200) throw Error(out && out.message === "not connected" ? "NOT_CONNECTED" : "OFFLINE");
  return out;
}
async function refresh(s, code) {
  const life = ask("glance_life", { p_widget: code }).then(r => { s.life = r && r.life || null; return validLife(s.life) ? null : "EMPTY"; })
    .catch(e => e.message === "NOT_CONNECTED" ? "NOT_CONNECTED" : "OFFLINE");
  // Pillars come through Glance's own code, if Glance is set up on this iPhone. Missing ones just leave that part out.
  const glance = Keychain.contains(GLANCE_KEY) ? ask("glance_board", { p_widget: Keychain.get(GLANCE_KEY) }).then(r => { if (r && r.board) s.board = r.board; }).catch(() => {}) : null;
  const problem = await life; await glance;
  if (problem !== "NOT_CONNECTED") fm.writeString(FILE, JSON.stringify(s));
  return problem;
}

// ---------- What it says ----------
function view(s) {
  const l = validLife(s.life); if (!l) return null;
  const born = at(l.born), end = at(l.end), retire = at(l.retire), free = NOW >= retire;
  const weeks = Math.max(0, Math.floor((retire - NOW) / MS_WEEK)), age = (NOW - born) / YEAR;
  const span = end - born, pos = d => Math.max(0, Math.min(1, (d - born) / span));
  let practice = null;
  if (l.practice && !free) { const p0 = at(l.practice), total = Math.max(1, Math.round((retire - p0) / YEAR)); practice = { year: Math.min(total, Math.floor((NOW - p0) / YEAR) + 1), total, done: Math.max(0, Math.min(1, (NOW - p0) / (retire - p0))) }; }
  const goals = l.goals.map(g => {
    const d = g.date ? at(g.date) : null, gap = d ? (retire - d) / YEAR : null;
    let note = "";
    if (g.status === "reached") note = "Reached";
    else if (g.status === "unconfigured") note = "Add your pace in The Climb";
    else if (!d) note = "Not reached at this pace";
    else if (d < NOW) note = "Due " + month(d) + ", update The Climb";
    else if (gap >= 1) note = month(d) + ", " + Math.floor(gap) + plural(Math.floor(gap), " year", " years") + " before " + l.retireAge;
    else if (gap >= 0) note = month(d) + ", the year you turn " + l.retireAge;
    else note = month(d) + ", after " + l.retireAge;
    return { ...g, d, at: d ? pos(d) : null, note, late: !!d && gap < 0 };
  });
  const people = l.people.map(p => {
    const to = p.to ? at(p.to) : end, n = summers(to);
    return { emoji: p.emoji || "🤝", name: p.label, n, note: n + plural(n, " summer", " summers") + (p.to ? " left" : " together"), ends: !!p.to, to, line: p.to ? n + plural(n, " more summer", " more summers") + " with " + p.label + "." : n + " more summers with " + p.label + ", if the years hold." };
  });
  if (l.child) {
    const grown = new Date(at(l.child.date)); grown.setFullYear(grown.getFullYear() + 18);
    if (grown > NOW) { const n = summers(grown), who = l.child.name; people.push({ emoji: l.child.emoji, name: who || "Your child", n, note: n + plural(n, " summer", " summers") + " at home", ends: true, to: grown, line: n + plural(n, " summer", " summers") + " with " + (who || "your child") + " at home." }); }
  }
  // The ones that end soonest matter most, so they come first. A span that is over drops out.
  for (let i = people.length - 1; i >= 0; i--) if (people[i].to <= NOW) people.splice(i, 1); else if (!people[i].n) { people[i].note = "Less than a summer left"; people[i].line = "Less than a summer left with " + people[i].name + "."; }
  people.sort((a, b) => (b.ends - a.ends) || (a.to - b.to));
  const board = validPillars(s.board), pillars = board && board.list;
  // The road: the grid step first, then the book, each as months at the pace set in The Climb.
  const p0 = l.practice ? at(l.practice) : null;
  const road = goals.filter(g => g.status === "projected" && g.d && g.d > NOW).sort((a, b) => (a.kind === "grid" ? 0 : 1) - (b.kind === "grid" ? 0 : 1)).map(g => {
    const days = Math.ceil((g.d - NOW) / MS_DAY), months = Math.round(days / 30.4375);
    const short = days < 46, big = short ? String(days) : String(months), unit = short ? plural(days, "day", "days") : plural(months, "month", "months");
    const name = g.kind === "grid" ? g.label : g.label.replace(/ book$/, "") + " book";
    const travelled = g.pct !== null ? g.pct / 100 : p0 && g.d > p0 ? Math.max(0, Math.min(1, (NOW - p0) / (g.d - p0))) : null;
    return { ...g, days, months, big, unit, name, travelled, when: month(g.d), road: g.kind === "grid" && g.target ? "Road to " + g.target : g.kind === "grid" ? "Road to the grid step" : "Road to " + (g.target || g.label.replace(/ book$/, "")) };
  });
  const reached = goals.filter(g => g.status === "reached");
  const stops = [...road.map(g => ({ emoji: g.kind === "grid" ? "📈" : "💼", label: g.kind === "grid" ? g.label : g.target || g.label, big: g.big, unit: g.unit, d: g.d, work: true })),
    ...l.next.map(m => { const d = at(m.date), days = Math.ceil((d - NOW) / MS_DAY), mo = Math.round(days / 30.4375); return { emoji: m.emoji || "📌", label: m.label, big: String(days < 46 ? days : mo), unit: days < 46 ? plural(days, "day", "days") : plural(mo, "month", "months"), d, work: false }; })]
    .sort((a, b) => a.d - b.d).slice(0, 4);
  return { road, reached, stops, l, born, end, retire, free, weeks, age, pos, practice, goals, people, pillars, now: pos(NOW), retireAt: pos(retire), horizon: Math.round(span / YEAR), summersLeft: summers(end) };
}
const lowest = v => v.pillars ? v.pillars.reduce((a, b) => b.d7 < a.d7 ? b : a) : null;
// The one thing to take from today: the part of life that got the least, set against the time it is for.
function insight(v) {
  const low = lowest(v), book = v.goals.find(g => g.kind === "book"), left = comma(v.weeks) + " weeks";
  if (!low) return [pick(reframes(v).slice(1)), ""];
  if (low.d7 >= 5) return ["Every part of your life got 5 of the last 7 days.", "That is what a good week looks like."];
  const head = low.title + " got " + low.d7 + " of the last 7 days.", key = (low.key || low.title).toUpperCase();
  let why = v.free ? "" : left + " to " + v.l.retireAge + ". This is one of them.";
  if (/WEALTH|GROWTH/.test(key) && v.road.length) why = "The " + v.road[0].name + " is " + v.road[0].big + " " + v.road[0].unit + " out at this pace.";
  else if (/WEALTH|GROWTH/.test(key) && !v.free) why = book && book.late ? "At this pace your " + book.label + " lands after " + v.l.retireAge + "." : book ? left + " left to build your " + book.label + "." : left + " left in your practice.";
  else if (/CONNECTION/.test(key) && v.people.length) why = v.people[0].line;
  else if (/HEALTH/.test(key)) why = "Healthy to " + v.horizon + " is built in weeks like this one.";
  return [head, why];
}
// One plain sentence that changes each day, so the widget is worth a look.
function reframes(v) {
  const out = [];
  if (!v.free) out.push(comma(v.weeks) + " weeks to " + v.l.retireAge + ". This is one of them.");
  const book = v.goals.find(g => g.kind === "book");
  if (book && book.d) out.push(book.late ? "At this pace your " + book.label + " lands after " + v.l.retireAge + "." : "Your " + book.label + " lands " + book.note.replace(/^[^,]+, /, "") + ".");
  for (const p of v.people) out.push(p.line);
  const low = lowest(v);
  if (low) out.push(low.d7 >= 5 ? "Every part of your life got 5 of the last 7 days." : low.title + " got " + low.d7 + " of the last 7 days.");
  out.push(comma(v.summersLeft) + " summers left, if the years hold.");
  return out;
}
const DAY_N = Math.floor((NOW - new Date(NOW.getFullYear(), 0, 1)) / MS_DAY);
const pick = (list, salt = 0) => list.length ? list[(DAY_N + salt) % list.length] : "";

// ---------- Drawing ----------
function units(t, bold) {
  let w = 0;
  for (const c of Array.from(t)) w += /[\ufe0e\ufe0f\u200d]|[\u{1f3fb}-\u{1f3ff}]/u.test(c) ? 0 : c === " " ? .27 : /[MW@%&]/.test(c) ? .88 : /[A-Z]/.test(c) ? .67 : /[0-9]/.test(c) ? .62 : /[ijltfrI.,:;!|'-]/.test(c) ? .3 : /[mw]/.test(c) ? .85 : c.charCodeAt(0) < 128 ? .56 : 1.15;
  return w * (bold ? 1.07 : 1.01);
}
// Daylight type is a plain grotesk, so the system font, not the rounded one. The big numbers are light.
const FONT = { light: s => Font.lightSystemFont(s), heavy: s => Font.boldSystemFont(s), bold: s => Font.semiboldSystemFont(s), semibold: s => Font.semiboldSystemFont(s), medium: s => Font.mediumSystemFont(s) };
// Colour along a list of stops, t from 0 to 1.
function mix(stops, t) {
  if (stops.length === 1) return stops[0];
  const f = Math.max(0, Math.min(1, t)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)), u = f - i;
  const rgb = h => [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16)), A = rgb(stops[i]), B = rgb(stops[i + 1]);
  return "#" + A.map((v, j) => Math.round(v + (B[j] - v) * u).toString(16).padStart(2, "0")).join("");
}
// Sunrise colours for the road: pale gold, gold, warm peach, coral.
const HEAT = ["#ffe9c7", "#ffcf8a", "#ffb787", "#ff9d7a"];
function canvas(h) {
  const k = 3, ctx = new DrawContext(); ctx.size = new Size(W * k, h * k); ctx.opaque = true; ctx.respectScreenScale = false;
  const col = (c, a = 1) => new Color(c, a), R = (x, y, w, hh) => new Rect(x * k, y * k, w * k, hh * k);
  const c = {
    image: () => ctx.getImage(),
    fill(x, y, w, hh, color, a = 1, r = 0) { if (w <= 0 || hh <= 0) return; if (color === P.line) a *= .24; const p = new Path(); p.addRoundedRect(R(x, y, w, hh), r * k, r * k); ctx.addPath(p); ctx.setFillColor(col(color, a)); ctx.fillPath(); },
    dot(x, y, d, color, a = 1) { ctx.setFillColor(col(color, a)); ctx.fillEllipse(R(x - d / 2, y - d / 2, d, d)); },
    ring(x, y, d, color, w, a = 1) { ctx.setStrokeColor(col(color, a)); ctx.setLineWidth(w * k); ctx.strokeEllipse(R(x - d / 2, y - d / 2, d, d)); },
    // A thick arc from a0 to a1 degrees (0 is 3 o'clock, clockwise), its colour moving through stops as it goes.
    arc(x, y, r, a0, a1, w, stops, a = 1) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3));
      for (let i = 0; i < n; i++) {
        const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * Math.min(1, (i + 1.35) / n), p = new Path(), pts = [];
        for (let j = 0; j <= 3; j++) { const t = (t0 + (t1 - t0) * j / 3) * Math.PI / 180; pts.push(new Point((x + r * Math.cos(t)) * k, (y + r * Math.sin(t)) * k)); }
        p.addLines(pts); ctx.addPath(p); ctx.setStrokeColor(col(mix(stops, n > 1 ? i / (n - 1) : 0), stops.length === 1 && stops[0] === P.line ? a * .24 : a)); ctx.setLineWidth(w * k); ctx.strokePath();
      }
    },
    pic(b, x, y, w, hh) { ctx.drawImageInRect(pic(b), R(x, y, w, hh)); },
    // A pane of dark glass, the Daylight panel: everything but titles and the big number sits on one.
    glass(x, y, w, hh, r = 18) { c.fill(x, y, w, hh, P.panel, .36, r); c.fill(x + r, y, w - 2 * r, 1, "#ffffff", .16, .5); },
    // Soft light behind the hero number, made of faint layers.
    glow(x, y, r, color, a) { for (let i = 8; i >= 1; i--) c.dot(x, y, r * 2 * i / 8, color, a / 8); },
    diamond(x, y, s, color) { const p = new Path(); p.addLines([new Point(x * k, (y - s) * k), new Point((x + s) * k, y * k), new Point(x * k, (y + s) * k), new Point((x - s) * k, y * k)]); p.closeSubpath(); ctx.addPath(p); ctx.setFillColor(col(color)); ctx.fillPath(); },
    // One line of text that shrinks a little, then ends in … rather than wrapping.
    text(t, x, y, w, size, color, weight = "medium", align = "left", least = .8) {
      t = String(t).replace(/\s+/g, " "); const bold = weight !== "medium", s = Math.max(size * least, Math.min(size, (w - 1) / Math.max(.1, units(t, bold))));
      if (units(t, bold) * s > w) { const a = Array.from(t); while (a.length && units(a.join("") + "…", bold) * s > w) a.pop(); t = a.join("").trimEnd() + "…"; }
      ctx.setFont(FONT[weight](s * k)); ctx.setTextColor(col(color));
      if (align === "center") ctx.setTextAlignedCenter(); else if (align === "right") ctx.setTextAlignedRight(); else ctx.setTextAlignedLeft();
      ctx.drawTextInRect(t, R(x, y + (size - s) * .55, w, s * 1.4));
    },
    // Up to two lines, broken between words.
    lines(t, x, y, w, size, color, weight, gap = 1.25) {
      const words = String(t).split(" "), bold = weight !== "medium"; let one = "";
      while (words.length && units((one + " " + words[0]).trim(), bold) * size <= w) one = (one + " " + words.shift()).trim();
      c.text(one, x, y, w, size, color, weight); if (words.length) c.text(words.join(" "), x, y + size * gap, w, size, color, weight);
    },
  };
  // The sky for this size and hour, with the sun or the moon on its arc. Without the pictures, a plain night blue.
  const family = h === 168 ? "medium" : h === 378 ? "large" : "small";
  if (art) {
    const s = sky(new Date()), top = family === "medium" ? 22 : 30, low = { large: 210, medium: 84, small: 200 }[family];
    c.pic(art.sky[s.phase][family], 0, 0, W, h);
    // On the medium size it crosses behind the right-hand pane, so it never sits under the big number.
    const z = (s.body === "sun" ? 140 : 100) * (family === "medium" ? .7 : 1), x = family === "medium" ? 196 + s.t * 148 : W * (.08 + s.t * .84), y = top + (1 - Math.sin(Math.PI * s.t)) * (low - top);
    c.pic(art[s.body], x - z / 2, y - z / 2, z, z);
  } else c.fill(0, 0, W, h, "#0e2c55");
  return c;
}
// Your life from birth to your healthy horizon: lived, the working years left, then free.
function lifeLine(c, v, x, y, w, labels) {
  const X = f => x + f * w, h = 8, split = Math.max(v.now, v.retireAt);
  c.fill(x, y, w, h, P.line, 1, h / 2);
  c.fill(x, y, X(v.now) - x + h / 2, h, P.dim, 1, h / 2);
  c.fill(X(split), y, X(1) - X(split), h, P.gold, .5, h / 2);
  if (!v.free) c.fill(X(v.now), y, X(v.retireAt) - X(v.now), h, P.cyan, 1, h / 2);
  for (const g of v.goals) if (g.at !== null && g.at > v.now) c.diamond(X(g.at), y + h / 2, 6, g.late ? P.gold : "#ffffff");
  c.dot(X(v.now), y + h / 2, 16, P.bg); c.dot(X(v.now), y + h / 2, 11, "#ffffff");
  if (!labels) return;
  const ny = y + h + 6;
  c.text("Now, " + Math.floor(v.age), X(v.now) - 50, ny, 100, 11, P.ink, "semibold", "center");
  if (!v.free && v.retireAt - v.now > .1) c.text("Free at " + v.l.retireAge, X(v.retireAt) - 40, ny, 80, 11, P.cyan, "semibold", "center");
  c.text(String(v.horizon), X(1) - 40, ny, 40, 11, P.mut, "semibold", "right");
  const book = v.goals.find(g => g.kind === "book" && g.at !== null && g.at > v.now);
  if (book) c.text(book.label, Math.min(X(1) - 100, Math.max(x, X(book.at) - 50)), y - 18, 100, 11, book.late ? P.gold : P.ink, "semibold", "center");
}
function practiceBar(c, v, x, y, w, size) {
  if (!v.practice) return false;
  c.fill(x, y, w, 5, P.line, 1, 2.5); c.fill(x, y, Math.max(5, w * v.practice.done), 5, P.cyan, 1, 2.5);
  c.text("Year " + v.practice.year + " of " + v.practice.total + " in your practice", x, y + 11, w, size, P.mut, "medium");
  return true;
}
function pillarRow(c, v, x, y, w) {
  const n = v.pillars.length, colW = w / n, pitch = Math.min(8.2, (colW - 8) / 7);
  v.pillars.forEach((p, i) => {
    const cx = x + colW * i;
    c.text(p.title, cx, y, colW - 3, 10.5, P.mut, "semibold", "left", .74);
    for (let d = 0; d < 7; d++) { const dx = cx + 3 + d * pitch; if (d < p.d7) c.dot(dx, y + 22, 6, p.color); else c.ring(dx, y + 22, 5, p.color, 1, .45); }
  });
}
function plain(h, title, detail) { const c = canvas(h); c.text(title, 20, h / 2 - 28, 320, 24, P.ink, "bold", "center"); c.text(detail, 20, h / 2 + 8, 320, 14, P.mut, "medium", "center"); return c.image(); }
function hero(c, v, x, y, size, w) { c.text(v.free ? "Free" : comma(v.weeks), x, y, w, size, v.free ? P.gold : P.ink, "light"); }
function paintWeeks(v, family, problem) {
  const H = { large: 378, medium: 168, small: 360 }[family];
  if (!v) return plain(H, "Perspective", problem === "NOT_CONNECTED" ? "Run Perspective in Scriptable to connect" : problem === "EMPTY" ? "Open The Hourglass once to send your dates" : "Waiting for a connection");
  const c = canvas(H), off = problem ? "Offline, showing saved dates" : "";

  if (family === "small") {
    hero(c, v, 26, 40, 92, 310);
    c.glass(14, 146, 332, 200);
    c.text(v.free ? "past " + v.l.retireAge : "weeks to " + v.l.retireAge, 28, 152, 300, 26, P.cyan, "semibold");
    if (!practiceBar(c, v, 28, 206, 304, 19)) lifeLine(c, v, 28, 210, 304, false);
    c.lines(off || pick(reframes(v)), 28, 266, 304, 21, off ? P.dim : P.gold, "semibold");
    return c.image();
  }
  if (family === "medium") {
    hero(c, v, 16, 16, 48, 152);
    c.glass(8, 104, 162, 56, 14); c.glass(180, 8, 172, 152, 16);
    c.text(v.free ? "past " + v.l.retireAge : "weeks to " + v.l.retireAge, 17, 74, 150, 14, P.cyan, "semibold");
    if (!practiceBar(c, v, 17, 116, 142, 10.5)) lifeLine(c, v, 17, 122, 142, false);
    const rows = [], book = v.goals.find(g => g.kind === "book"), low = lowest(v);
    if (book) rows.push({ icon: "💼", title: book.label, note: book.note, color: book.late ? P.gold : P.ink });
    if (low) rows.push({ pillar: low, title: low.title + ", " + low.d7 + " of 7 days", note: low.d7 >= 5 ? "Every part of life is covered" : "Least time this week", color: low.color });
    // People take turns by day, so each one comes round.
    const people = v.people, first = people.length ? DAY_N % people.length : 0;
    for (let i = 0; i < people.length && rows.length < 3; i++) { const p = people[(first + i) % people.length]; rows.push({ icon: p.emoji, title: p.name, note: p.note, color: P.ink }); }
    for (const m of v.l.next) if (rows.length < 3) { const d = Math.ceil((at(m.date) - NOW) / MS_DAY); rows.push({ icon: m.emoji || "📌", title: m.label, note: d + plural(d, " day", " days") + " to go", color: P.ink }); }
    rows.slice(0, 3).forEach((r, i) => {
      const y = 16 + i * 47;
      if (r.pillar) { c.dot(197, y + 9, 13, r.pillar.color, .22); c.dot(197, y + 9, 7, r.pillar.color); }
      else c.text(r.icon, 187, y + 1, 26, 15, P.ink, "medium");
      c.text(r.title, 214, y, 132, 14.5, r.color, "semibold");
      c.text(off && i === 2 ? off : r.note, 214, y + 19, 132, 11.5, P.mut, "medium");
    });
    return c.image();
  }
  // Large
  hero(c, v, 16, 10, 60, 210);
  c.glass(8, 100, 344, 270);
  c.text(v.free ? "You are past " + v.l.retireAge + ". The weeks are yours." : "weeks until you are free at " + v.l.retireAge, 18, 78, 230, 13.5, P.cyan, "semibold");
  if (v.practice) {
    c.text("Year " + v.practice.year, 222, 18, 120, 22, P.ink, "bold", "right");
    c.text("of " + v.practice.total + " in your practice", 202, 45, 140, 12, P.mut, "medium", "right");
    c.fill(262, 64, 80, 4, P.line, 1, 2); c.fill(262, 64, Math.max(4, 80 * v.practice.done), 4, P.cyan, 1, 2);
  }
  lifeLine(c, v, 18, 124, 324, true);
  c.fill(18, 160, 324, 1, P.line);
  const rows = [];
  for (const g of v.goals) rows.push([g.kind === "book" ? "💼" : "📈", g.label, g.note, g.late ? P.gold : P.ink]);
  for (const p of v.people) rows.push([p.emoji, p.name, p.note, P.ink]);
  // Work goals first, then people, but always room for at least two people.
  const room = v.pillars ? 4 : 6, people = Math.min(v.people.length, Math.max(2, room - v.goals.length)), shown = [...rows.slice(0, Math.min(v.goals.length, room - people)), ...rows.slice(v.goals.length, v.goals.length + people)];
  shown.slice(0, room).forEach(([e, title, note, color], i) => {
    const y = 169 + i * 21;
    c.text(e, 18, y, 26, 13.5, P.ink, "medium");
    c.text(title, 44, y, 118, 13.5, color, "semibold");
    c.text(note, 164, y + 1, 178, 12.5, P.mut, "medium", "right");
  });
  const [head, why] = insight(v);
  if (v.pillars) {
    c.fill(18, 257, 324, 1, P.line);
    c.text("Last 7 days", 18, 265, 160, 10.5, P.dim, "semibold");
    pillarRow(c, v, 18, 281, 324);
  }
  c.text(off || head, 18, why && !off ? 320 : 330, 324, 14, off ? P.dim : P.gold, "semibold", "center");
  if (!off && why) c.text(why, 18, 341, 324, 12, P.mut, "medium", "center");
  return c.image();
}

// The gauge: how far along the road you are, and the months left at its centre.
function gauge(c, x, y, d, g, size) {
  const r = d / 2, w = Math.max(8, d * .1), a0 = 135, a1 = 405, t = g.travelled;
  // The frosted core from Glance sits inside the arc, so the number reads on any sky.
  if (art) { const s = r * 1.83; c.dot(x, y, r * 1.36, P.panel, .32); c.pic(art.core.c, x - s / 2, y - s / 2, s, s); }
  c.arc(x, y, r, a0, a1, w, [P.line]);
  if (t !== null) {
    const end = a0 + (a1 - a0) * Math.max(.02, t), stops = HEAT.slice(0, 1 + Math.max(1, Math.round(t * 3)));
    c.arc(x, y, r, a0, end, w, stops);
    const e = end * Math.PI / 180, ex = x + r * Math.cos(e), ey = y + r * Math.sin(e), s0 = a0 * Math.PI / 180, last = stops[stops.length - 1];
    c.dot(x + r * Math.cos(s0), y + r * Math.sin(s0), w, HEAT[0]);
    c.dot(ex, ey, w * 2.1, last, .25); c.dot(ex, ey, w * 1.05, "#ffffff"); c.dot(ex, ey, w * .55, last);
  }
  c.text(g.big, x - r, y - size * .78, d, size, P.ink, "light", "center", .6);
  c.text(g.unit, x - r, y + size * .5, d, size * .26, P.mut, "semibold", "center");
}
const there = g => g.pct !== null ? g.pct + "% of the way" : "";
const perMonth = h => String(Math.round(h.per * 10) / 10) + " a month";
// The household countdown: how many it takes at each size, and how many a month to land on the date.
function households(c, g, x, y, w, big) {
  const col = w / g.hh.length;
  g.hh.forEach((h, i) => {
    const cx = x + col * i, n = comma(h.n), nw = Math.min(col * .5, units(n, true) * big + 4);
    c.text(n, cx, y, nw, big, i ? HEAT[1] : HEAT[2], "heavy", "left", .7);
    c.text("at " + h.size, cx + nw + 5, y + big * .05, col - nw - 8, big * .44, P.ink, "bold");
    c.text(perMonth(h), cx + nw + 5, y + big * .55, col - nw - 8, big * .4, P.mut, "medium");
  });
}
function paint(v, family, problem) {
  if (!v || !v.road.length) return paintWeeks(v, family, problem);
  const H = { large: 378, medium: 168, small: 360 }[family], c = canvas(H), off = problem ? "Offline, showing saved dates" : "";
  const g = v.road[0], next = v.road[1];
  if (family === "small") {
    // The title sits on its own small pane, so the sun can pass behind it at noon.
    const tw = Math.min(330, units(g.road, true) * 20 + 32); c.glass(180 - tw / 2, 14, tw, 34, 17);
    c.text(g.road, 24, 20, 312, 20, P.gold, "heavy", "center", .7);
    gauge(c, 180, 186, 236, g, 104);
    const h0 = g.hh[0];
    c.text(off || (h0 ? comma(h0.n) + " households at " + h0.size + ", " + perMonth(h0) : g.name + ", " + g.when), 24, 318, 312, 22, off ? P.dim : P.mut, "semibold", "center", .7);
    return c.image();
  }
  if (family === "medium") {
    gauge(c, 84, 88, 132, g, 56);
    const X = 174, RW = 170;
    c.glass(X - 10, 8, RW + 18, 152, 16);
    c.text(g.road, X, 17, RW, 11.5, P.gold, "heavy", "left", .75);
    c.text(g.name, X, 33, RW, 25, P.ink, "heavy", "left", .7);
    c.text(off || [g.when, there(g)].filter(Boolean).join(" · "), X, 66, RW, 12.5, off ? P.dim : P.mut, "semibold");
    c.fill(X, 94, RW, 1, P.line);
    if (g.hh.length) {
      c.text("Households to go", X, 103, RW, 10.5, P.dim, "heavy");
      g.hh.forEach((h, i) => {
        const y = 121 + i * 20, n = comma(h.n), nw = units(n, true) * 16 + 5;
        c.text(n, X, y - 1, nw, 16, i ? HEAT[1] : HEAT[2], "heavy");
        c.text("at " + h.size, X + nw + 2, y + 1, 70, 13, P.ink, "bold");
        c.text(perMonth(h), X + RW - 72, y + 1.5, 72, 12, P.mut, "medium", "right");
      });
    } else if (next) {
      c.text(next.name, X, 104, RW - 62, 15, P.ink, "bold");
      c.text(next.big + " " + (next.unit === "months" ? "mo" : next.unit), X + RW - 62, 104, 62, 15, HEAT[2], "heavy", "right");
      c.text(next.when + (there(next) ? " · " + there(next) : ""), X, 126, RW, 12, P.mut, "medium");
    } else {
      const p = v.people[0];
      if (p) { c.text(p.emoji + "  " + p.name, X, 104, RW, 15, P.ink, "bold"); c.text(p.note, X, 126, RW, 12, P.mut, "medium"); }
    }
    return c.image();
  }
  // Large
  gauge(c, 90, 104, 140, g, 58);
  const X = 186, RW = 158;
  c.glass(X - 10, 12, RW + 16, 166, 18); c.glass(8, 190, 344, 180, 18);
  c.text(g.road, X, 24, RW, 12, P.gold, "heavy", "left", .75);
  c.text(g.name, X, 41, RW, 27, P.ink, "heavy", "left", .7);
  c.text(g.when + (g.pct !== null ? " · " + g.pct + "% there" : " at this pace"), X, 77, RW, 12.5, P.mut, "semibold");
  if (v.practice) c.text("Year " + v.practice.year + " of your practice", X, 96, RW, 12, P.mut, "medium");
  // Households left at this pace, right under the practice year: how many, at each size, and how many a month.
  if (g.hh.length) c.text("Households left", X, 116, RW, 10.5, P.dim, "heavy");
  g.hh.forEach((h, i) => {
    const yy = 131 + i * 20, n = comma(h.n), nw = units(n, true) * 17 + 5;
    c.text(n, X, yy - 1.5, nw, 17, i ? HEAT[1] : HEAT[2], "heavy");
    c.text("at " + h.size, X + nw + 2, yy + 1, 64, 12.5, P.ink, "bold");
    c.text(perMonth(h), X + RW - 70, yy + 1.5, 70, 11.5, P.mut, "medium", "right");
  });
  // The road ahead: work and life stops in the order they come, spaced evenly so near ones stay readable.
  const st = v.stops, y = 242, x0 = 36, x1 = 324;
  c.text("The road ahead", 18, 200, 200, 11, P.dim, "heavy");
  if (st.length) {
    const X0 = i => st.length === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (st.length - 1);
    for (let i = 1; i < st.length; i++) { const a = X0(i - 1), b = X0(i); c.fill(a, y - 1.5, b - a, 3, mix(HEAT, (i + 1) / st.length), .85, 1.5); }
    st.forEach((s, i) => {
      const cx = X0(i), col = s.work ? mix(HEAT, (i + 1) / st.length) : P.cyan, cw = Math.min(120, (x1 - x0) / Math.max(1, st.length - 1) + 20);
      const lx = Math.max(4, Math.min(W - 4 - cw, cx - cw / 2));
      c.dot(cx, y, 36, P.night); c.dot(cx, y, 36, col, .22); c.ring(cx, y, 32, col, 2);
      c.text(s.emoji, cx - 15, y - 9.5, 30, 14, P.ink, "medium", "center");
      c.text(s.big + " " + (s.unit === "months" ? "mo" : s.unit), lx, y + 20, cw, 14, s.work ? P.ink : P.cyan, "heavy", "center", .7);
      c.text(s.label, lx, y + 37, cw, 10.5, P.mut, "medium", "center", .7);
    });
  }
  // The people you have the time for, last, so the work numbers sit beside what they are for.
  const ppl = v.people.slice(0, 2);
  if (ppl.length) c.fill(18, 304, 324, 1, P.line);
  ppl.forEach((p, i) => {
    const x = 18 + i * 166;
    c.text(p.emoji, x, 318, 24, 15, P.ink, "medium");
    c.text(p.name, x + 26, 316, 132, 13, P.ink, "bold");
    c.text(p.note, x + 26, 334, 132, 11.5, P.mut, "medium");
  });
  if (off) c.text(off, 18, 356, 324, 11.5, P.dim, "medium", "center");
  return c.image();
}
// ---------- Lock Screen ----------
function accessory(v, family) {
  const w = new ListWidget(); w.url = OPEN;
  const add = (t, f, op = 1) => { const x = w.addText(t); x.font = f; x.textOpacity = op; x.minimumScaleFactor = .6; x.lineLimit = 1; return x; };
  if (!v) { add("Perspective", Font.semiboldSystemFont(13)); return w; }
  const g = v.road[0];
  if (g) {
    if (family === "accessoryInline") { add(g.big + " " + g.unit + " to " + g.name, Font.semiboldSystemFont(13)); return w; }
    if (family === "accessoryCircular") {
      w.addAccessoryWidgetBackground = true; w.addSpacer();
      const a = add(g.big, Font.boldRoundedSystemFont(17)); a.centerAlignText();
      const b = add(g.unit === "months" ? "mo" : g.unit, Font.mediumSystemFont(10), .7); b.centerAlignText();
      w.addSpacer(); return w;
    }
    add(g.big + " " + g.unit + " to " + g.name, Font.boldRoundedSystemFont(15));
    const h0 = g.hh[0], n = v.road[1], r = add(h0 ? comma(h0.n) + " households at " + h0.size + ", " + perMonth(h0) : n ? n.big + " " + n.unit + " to the " + n.name : g.when + " at this pace", Font.mediumSystemFont(12), .85); r.lineLimit = 2;
    return w;
  }
  const big = v.free ? "Free" : comma(v.weeks);
  if (family === "accessoryInline") { add(v.free ? "Past " + v.l.retireAge : big + " weeks to " + v.l.retireAge, Font.semiboldSystemFont(13)); return w; }
  if (family === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true; w.addSpacer();
    const a = add(big, Font.boldRoundedSystemFont(15)); a.centerAlignText();
    const b = add(v.free ? "free" : "weeks", Font.mediumSystemFont(10), .7); b.centerAlignText();
    w.addSpacer(); return w;
  }
  add(v.free ? "Past " + v.l.retireAge : big + " weeks to " + v.l.retireAge, Font.boldRoundedSystemFont(15));
  const r = add(pick(reframes(v)), Font.mediumSystemFont(12), .85); r.lineLimit = 2;
  return w;
}

// ---------- Widget ----------
function build(v, family, problem) {
  if (family.startsWith("accessory")) return accessory(v, family);
  const w = new ListWidget(); w.setPadding(0, 0, 0, 0);
  w.backgroundImage = paint(v, family, problem);
  w.url = OPEN;
  w.addSpacer();
  // Asks iOS to look again in 5 minutes, the shortest gap it honours. iOS treats this as a request, not a promise.
  const midnight = new Date(); midnight.setHours(24, 0, 30, 0);
  w.refreshAfterDate = new Date(Math.min(Date.now() + 5 * 60000, +midnight));
  return w;
}

// ---------- First run: paste the code The Hourglass copied ----------
const isCode = x => /^[a-f0-9]{64}$/.test(x);
async function say(title, message) { const a = new Alert(); a.title = title; a.message = message; a.addAction("OK"); await a.presentAlert(); }
async function connect() {
  let copied = ""; try { copied = String(Pasteboard.paste() || "").trim(); } catch {}
  const a = new Alert(); a.title = "Connect Perspective"; a.message = "In The Hourglass, open Setup, tap Perspective widget, then Copy widget code. Paste it here.";
  a.addTextField("Widget code", isCode(copied) && copied !== (Keychain.contains(GLANCE_KEY) ? Keychain.get(GLANCE_KEY) : "") ? copied : "");
  a.addAction("Connect"); a.addCancelAction("Cancel");
  if (await a.presentAlert() !== 0) return null;
  const code = a.textFieldValue(0).trim().toLowerCase();
  if (isCode(code)) return code;
  await say("That is not the widget code", "Copy it again from Perspective widget in The Hourglass, then run this script again."); return null;
}

async function main() {
  const inWidget = config.runsInWidget; let code = Keychain.contains(KEY_NAME) ? Keychain.get(KEY_NAME) : null, made = false;
  if (!code && !inWidget) { code = await connect(); made = true; if (!code) return Script.complete(); }
  const s = load(), [problem] = await Promise.all([code ? refresh(s, code) : "NOT_CONNECTED", loadArt()]);
  if (!inWidget && problem === "NOT_CONNECTED") {
    if (!made) Keychain.remove(KEY_NAME);
    await say("Not connected", "The Hourglass did not accept this code. Copy a new one from Perspective widget there, then run this script again."); return Script.complete();
  }
  if (made) Keychain.set(KEY_NAME, code);
  const family = config.widgetFamily || "large", w = build(view(s), family, problem);
  if (inWidget) Script.setWidget(w); else await w.presentLarge();
  Script.complete();
}
await main();

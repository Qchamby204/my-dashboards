// Glance | what is left today, from Life Ledger, plus your week, Workout Forge and Meridian.
// This widget only reads. Habits are ticked in Life Ledger, which sends its list here.
// Tapping the widget runs a shortcut named Life Ledger, so the Home Screen app opens and not Safari.
// Your time and your goals live in the Perspective widget now, so Glance stays on today.
const API = "https://fdkvbsdmvngajbmtmdjb.supabase.co/rest/v1/rpc/";
const PUBLIC_KEY = "sb_publishable_47i5YunB-NlWDwjwLkgOBQ_kAqeoMi0"; // public by design, opens nothing without the widget code
const KEY_NAME = "atlas.glance.widget.v3";
const OPEN = "shortcuts://run-shortcut?name=Life%20Ledger";
// Workout Forge and Meridian open the same pages as your first Glance. Either can use a shortcut like the one above.
const SITE = "https://qchamby204.github.io/my-dashboards/";
const PANELS = { forge: SITE + "workout-forge.html", meridian: "https://life-map-yearbook-studio.qchambers123018.chatgpt.site" };
// Workout Forge and Meridian come through the same read key your first Glance uses.
const RELAY = "https://glance-sync-atlas.qchambers123018.chatgpt.site/v1/summary", RELAY_KEY = "atlas.glance.read.v1";
// Pictures only: glow, icons and lettering. Downloaded once, then kept on this iPhone.
const ART = SITE + "shared/glance-art.json?v=917f0761b0c4", ART_NAME = "glance-art-917f0761b0c4.json";
const fm = FileManager.local(), FILE = fm.joinPath(fm.documentsDirectory(), "glance3-v1.json");
const P = { bg:"#03080d", ink:"#f2fbff", mut:"#86a3b3", dim:"#4d6675", line:"#17303d", cyan:"#5fe6ff", gold:"#ffc77e", mint:"#5df2b3" };
const W = 360;

// ---------- Dates ----------
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const noon = s => new Date(s + "T12:00:00");
const daysTo = (from, to) => Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000);
const today = iso(new Date()), weekday = (new Date().getDay() + 6) % 7;

// ---------- Data ----------
const isDay = x => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
function valid(d) {
  return d && d.v === 1 && isDay(d.day) && Array.isArray(d.habits) && d.habits.length <= 30 && d.habits.every(h => h && typeof h.label === "string" && typeof h.done === "boolean")
    && Array.isArray(d.week) && d.week.length === 7 && d.week.every(w => w && Number.isInteger(w.done) && typeof w.workout === "boolean") ? d : null;
}
function load() {
  let s = null;
  try { if (fm.fileExists(FILE)) s = JSON.parse(fm.readString(FILE)); } catch {}
  return { data: valid(s && s.data), at: s && s.at || null, others: s && s.others || null };
}
async function ask(url, headers, body) {
  const r = new Request(url); r.timeoutInterval = 12; r.headers = headers;
  if (body) { r.method = "POST"; r.body = JSON.stringify(body); }
  const out = JSON.parse(await r.loadString()); // loadJSON refuses a bare true, false or null
  if (r.response.statusCode !== 200) throw Error(out && out.message === "not connected" ? "NOT_CONNECTED" : "OFFLINE");
  return out;
}
// Each part stands alone: one that is missing or malformed leaves the rest in place.
const whole = n => Number.isInteger(n) && n >= 0;
function others(r) {
  const part = f => { try { return f() || null; } catch { return null; } };
  return {
    forge: part(() => { const d = r.forge.data; return whole(d.count) && isDay(d.weekStart) && Array.isArray(d.days) && d.days.length === 7 ? { count: d.count, days: d.days.map(Boolean), weekStart: d.weekStart, last: isDay(d.last) ? d.last : null } : null; }),
    meridian: part(() => { const d = r.meridian.data.days.find(x => x.date === today); return d && whole(d.remaining) && whole(d.completed) ? { day: today, remaining: d.remaining, completed: d.completed } : null; }),
  };
}
async function refresh(s, code) {
  const ledger = ask(API + "glance_board", { apikey: PUBLIC_KEY, "Content-Type": "application/json" }, { p_widget: code })
    .then(r => { s.data = valid(r && r.board); s.at = r && r.at || null; return s.data ? null : "EMPTY"; })
    .catch(e => e.message === "NOT_CONNECTED" ? "NOT_CONNECTED" : "OFFLINE");
  const relay = !Keychain.contains(RELAY_KEY) ? null : ask(RELAY, { Authorization: "Bearer " + Keychain.get(RELAY_KEY) })
    .then(r => { s.others = others(r.summaries || {}); }).catch(() => {}); // keeps the last ones
  const problem = await ledger; await relay;
  if (problem !== "NOT_CONNECTED") fm.writeString(FILE, JSON.stringify(s));
  return problem;
}
// What to draw. A list from an earlier day comes back as a fresh one, never as today's ticks.
// Used until Life Ledger sends each habit's own key.
const BY_LABEL = { "Work out": "Run / Work Out", "Supplements": "Supplements", "Meditation": "Meditation", "Read": "Read", "Content": "YouTube Strategy", "YouTube": "YouTube Strategy", "Comm drill": "Communication Drill", "Chambers Wealth": "Chambers Wealth", "Prep tomorrow": "Prep For Next Day", "Chore": "Household Chore", "Money check-in": "Money Check-In", "No social": "No Social Media", "Walk Hudson": "Walk Hud", "August": "August’s Development" };
function view(s) {
  if (!s.data) return null;
  const age = daysTo(s.data.day, today), same = age === 0, sameWeek = age >= 0 && age <= weekday;
  const habits = s.data.habits.map(h => ({ key: h.key || BY_LABEL[h.label] || "*", label: h.label, done: same && h.done })), done = habits.filter(h => h.done).length;
  const week = s.data.week.map((w, i) => sameWeek && (i < weekday || same && i === weekday) ? { ...w } : { done: 0, workout: false });
  if (same) week[weekday] = { ...week[weekday], done };
  const o = s.others || {}, monday = new Date(noon(today)); monday.setDate(monday.getDate() - weekday);
  // A workout counts if either app has it, so one that is only ticked in Life Ledger is not lost.
  const f = o.forge && o.forge.weekStart === iso(monday) ? o.forge : null, days = week.map((w, i) => w.workout || !!(f && f.days[i]));
  return { habits, done, total: habits.length, left: habits.length - done, fresh: !same, at: s.at, week,
    forge: { days, count: Math.max(f ? f.count : 0, days.filter(Boolean).length) },
    meridian: o.meridian && o.meridian.day === today ? o.meridian : null };
}

// ---------- Artwork ----------
let art = null; const made = new Map();
async function loadArt() {
  const file = fm.joinPath(fm.documentsDirectory(), ART_NAME);
  const read = () => { try { const a = JSON.parse(fm.readString(file)); return a && a.stage && a.icon ? a : null; } catch { return null; } };
  if (fm.fileExists(file)) art = read();
  if (art) return;
  try { const r = new Request(ART); r.timeoutInterval = 20; const t = await r.loadString(); if (r.response.statusCode === 200 && JSON.parse(t).stage) { fm.writeString(file, t); art = JSON.parse(t); } } catch {}
}
function pic(base64) { if (!made.has(base64)) made.set(base64, Image.fromData(Data.fromBase64String(base64))); return made.get(base64); }

// ---------- Drawing ----------
function units(t, bold) {
  let w = 0;
  for (const c of Array.from(t)) w += c === " " ? .28 : /[MW@%&]/.test(c) ? .9 : /[A-Z]/.test(c) ? .68 : /[0-9]/.test(c) ? .63 : /[ijltfrI.,:;!|'-]/.test(c) ? .34 : /[mw]/.test(c) ? .84 : c.charCodeAt(0) < 128 ? .56 : 1;
  return w * (bold ? 1.1 : 1.07);
}
function canvas(h) {
  const k = 3, ctx = new DrawContext(); ctx.size = new Size(W * k, h * k); ctx.opaque = true; ctx.respectScreenScale = false;
  const col = (c, a = 1) => new Color(c, a);
  const path = pts => { const p = new Path(); pts.forEach(([x, y], i) => i ? p.addLine(new Point(x * k, y * k)) : p.move(new Point(x * k, y * k))); return p; };
  const c = {
    image: () => ctx.getImage(),
    pic(b, x, y, w, hh) { ctx.drawImageInRect(pic(b), new Rect(x * k, y * k, w * k, hh * k)); },
    center(b, x, y, s) { c.pic(b, x - s / 2, y - s / 2, s, s); },
    line(pts, color, w, a) { ctx.addPath(path(pts)); ctx.setStrokeColor(col(color, a)); ctx.setLineWidth(w * k); ctx.strokePath(); },
    arc(x, y, r, a1, a2, color, w, a) { const pts = [], n = Math.max(2, Math.ceil((a2 - a1) / 3)); for (let i = 0; i <= n; i++) pts.push(at(x, y, r, a1 + (a2 - a1) * i / n)); c.line(pts, color, w, a); },
    fill(x, y, w, hh, color, a = 1, r = 0) { if (w <= 0 || hh <= 0) return; const p = new Path(); p.addRoundedRect(new Rect(x * k, y * k, w * k, hh * k), r * k, r * k); ctx.addPath(p); ctx.setFillColor(col(color, a)); ctx.fillPath(); },
    dot(x, y, d, color, a = 1) { ctx.setFillColor(col(color, a)); ctx.fillEllipse(new Rect((x - d / 2) * k, (y - d / 2) * k, d * k, d * k)); },
    // Lettering from the artwork. x is the left edge, the middle or the right edge.
    word(set, t, x, y, scale, size, align) {
      const parts = Array.from(String(t)).map(ch => set[ch]).filter(Boolean), tight = size * scale * .02, w = parts.reduce((n, p) => n + p[1] * scale - tight, tight); let px = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
      for (const [b, pw] of parts) { c.pic(b, px, y, (Math.ceil(pw) + 1) * scale, size * scale); px += pw * scale - tight; } return w;
    },
    text(t, x, y, w, size, color, weight = "medium", align = "left") {
      t = String(t).replace(/\s+/g, " "); const bold = weight === "bold", s = Math.max(size * .72, Math.min(size, (w - 1) / Math.max(.1, units(t, bold))));
      if (units(t, bold) * s > w) { const a = Array.from(t); while (a.length && units(a.join("") + "…", bold) * s > w) a.pop(); t = a.join("").trimEnd() + "…"; }
      ctx.setFont((bold ? Font.boldSystemFont : Font.mediumSystemFont)(s * k)); ctx.setTextColor(col(color));
      if (align === "center") ctx.setTextAlignedCenter(); else if (align === "right") ctx.setTextAlignedRight(); else ctx.setTextAlignedLeft();
      ctx.drawTextInRect(t, new Rect(x * k, (y + (size - s) * .6) * k, w * k, s * 1.35 * k));
    },
  };
  return c;
}
const at = (x, y, r, a) => { a *= Math.PI / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; };
// One habit: lit when done, gold when it is next, quiet otherwise. z is its size.
function node(c, h, x, y, z, state, gold) {
  const i = art.icon[h.key] || art.icon["*"];
  if (state === "done") { c.center(art.lit[gold ? "g" : "c"], x, y, 80 * z); c.center(i[0], x, y, 22 * z); }
  else if (state === "next") { c.center(art.next, x, y, 92 * z); c.center(i[1], x, y, 27 * z); }
  else { c.center(art.dim, x, y, 44 * z); c.center(i[2], x, y, 20 * z); }
}
// This week in Life Ledger, Monday to Sunday: each bar fills with the share of habits done that day.
// Today is outlined, a mint dot marks a workout, and days still to come stay empty.
function weekBars(c, v, x, y, w, h, letters) {
  const pitch = w / 7, bw = Math.min(10, pitch - 5), total = Math.max(1, v.total);
  v.week.forEach((d, i) => {
    const cx = x + pitch * (i + .5), share = Math.min(1, d.done / total), now = i === weekday, future = i > weekday;
    c.fill(cx - bw / 2, y, bw, h, P.line, future ? .5 : 1, bw / 2);
    if (share > 0) { const fh = Math.max(bw, h * share); c.fill(cx - bw / 2, y + h - fh, bw, fh, share >= 1 ? P.gold : P.cyan, now ? 1 : .8, bw / 2); }
    if (now) c.fill(cx - bw / 2 - 1.5, y - 1.5, bw + 3, 1.2, P.ink, .9, .6);
    if (letters) c.text("MTWTFSS"[i], cx - 6, y + h + 3, 12, 9.5, now ? P.ink : P.dim, now ? "bold" : "medium", "center");
    if (v.forge.days[i]) c.dot(cx, y + h + (letters ? 18 : 5), 3.2, P.mint);
  });
}
// Says something only when it matters. The last change can be hours old and still be right.
function clock(v, problem) { return problem === "NOT_CONNECTED" ? "Run to connect" : problem ? "Offline" : v.fresh ? "Fresh day" : ""; }
// Meridian: tasks left, or how many were finished, or that there is no list.
function tasks(m) {
  if (!m) return ["–", "Meridian"];
  if (m.remaining) return [m.remaining, m.remaining === 1 ? "task left" : "tasks left"];
  return m.completed ? [m.completed, "all done"] : ["–", "no tasks"];
}
function plain(h, title, detail) { const c = canvas(h); c.line([[0, h / 2], [W, h / 2]], P.bg, h, 1); c.text(title, 20, h / 2 - 26, 320, 26, P.ink, "bold", "center"); c.text(detail, 20, h / 2 + 12, 320, 14, P.mut, "medium", "center"); return c.image(); }
function paint(v, family, problem) {
  const H = { large: 378, medium: 168, small: 360 }[family];
  if (!v) return plain(H, "Glance", problem === "NOT_CONNECTED" ? "Run Glance in Scriptable to connect" : problem === "EMPTY" ? "Open Life Ledger once to start" : "Waiting for a connection");
  if (!art) return plain(H, v.left ? v.left + " left today" : "Day complete", "Artwork loads when you are online");
  const day = noon(today), done = v.total > 0 && !v.left, k = done ? "g" : "c", hue = done ? P.gold : P.cyan, count = done ? v.total : v.left, warn = problem ? P.gold : P.mut;
  const upNext = v.habits.find(h => !h.done), stateOf = h => h.done ? "done" : h === upNext ? "next" : "open";
  const c = canvas(H); c.pic(art.stage[family][k], 0, 0, W, H);

  if (family === "small") {
    const n = Math.max(1, v.total), step = 360 / n;
    for (let i = 0; i < n; i++) { const a = -90 + i * step + 1.6, b = a + step - 3.2, on = i < v.done; if (on) { c.arc(180, 162, 140, a, b, hue, 24, .14); c.arc(180, 162, 140, a, b, hue, 17, .22); } c.arc(180, 162, 140, a, b, on ? hue : "#1c3d4d", 11, 1); }
    c.word(art.big[k], count, 180, 88, 1.35, 92, "center"); c.text(done ? "all done" : "left", 110, 206, 140, 22, P.mut, "medium", "center");
    c.text(problem ? clock(v, problem) : upNext ? "Next: " + upNext.label : "Day complete", 20, 322, 320, 24, P.gold, "bold", "center");
    return c.image();
  }
  if (family === "medium") {
    c.word(art.big[k], count, 84, 45, .68, 92, "center"); c.text(done ? "done" : "left", 54, 103, 60, 12, P.mut, "medium", "center");
    c.text(done ? "Every habit done" : "Next up", 176, 13, 92, 11.5, P.mut); c.text(clock(v, problem), 270, 13, 74, 10.5, warn, "medium", "right");
    c.text(done ? "Day complete" : upNext.label, 176, 28, 168, 24, P.gold, "bold");
    const show = v.habits.slice(0, 16), cols = Math.ceil(show.length / 2), pitch = Math.min(25, 168 / cols), z = pitch / 47;
    show.forEach((h, i) => node(c, h, 176 + pitch * (i % cols + .5), 74 + Math.floor(i / cols) * 25, z, stateOf(h), done));
    // Two numbers with room to breathe: workouts this week and Meridian's tasks.
    const [left, words] = tasks(v.meridian);
    c.word(art.num.mint, v.forge.count, 176, 117, .75, 30, "left"); c.text(v.forge.count === 1 ? "workout this week" : "workouts this week", 176, 141, 86, 10, P.mut);
    c.word(art.num.violet, left, 344, 117, .75, 30, "right"); c.text(words, 268, 141, 76, 10, P.mut, "medium", "right");
    return c.image();
  }
  // The habits run clockwise from the bottom left and leave a gap at the bottom, where the next one is named,
  // so no glow ever sits on that line.
  const X = 180, Y = 189, R = 130, n = v.habits.length, z = Math.min(1, 14 / Math.max(1, n)), GAP = 64, a0 = 90 + GAP / 2, a1 = 450 - GAP / 2, step = n > 1 ? (a1 - a0) / (n - 1) : 0;
  c.arc(X, Y, R, a0, a1, hue, 1, .5); c.arc(X, Y, 157, a0 - 8, a1 + 8, hue, 1, .16);
  const order = v.habits.map((h, i) => ({ h, a: n > 1 ? a0 + i * step : 270, s: stateOf(h) }));
  order.forEach((o, i) => { const after = order[i + 1]; if (after && o.s === "done" && after.s === "done") { for (const [w, a] of [[11, .12], [6, .26], [3, 1]]) c.arc(X, Y, R, o.a, after.a, hue, w, a); } });
  // The next one is drawn last so that its glow sits on top.
  for (const s of ["open", "done", "next"]) for (const o of order) if (o.s === s) node(c, o.h, ...at(X, Y, R, o.a), z, s, done);
  c.word(art.big[k], count, X, Y - 52, 1, 92, "center"); c.text(done ? "all done" : "left", X - 45, Y + 33, 90, 15, done ? P.gold : P.mut, "medium", "center");
  const [db, dw] = art.day[day.getDay()]; c.pic(db, 17, 14, Math.ceil(dw) + 1, 25);
  c.text(day.toLocaleDateString("en-CA", { month: "short", day: "numeric" }), 17, 41, 60, 12.5, P.cyan); c.text(clock(v, problem), 17, 57, 62, 10, warn);
  // Top right: your week so far, in the corner the ring leaves free.
  weekBars(c, v, 262, 16, 82, 26, true);
  c.word(art.num.mint, v.forge.count, 17, 325, 1, 30, "left"); c.text(v.forge.count === 1 ? "workout" : "workouts", 17, 354, 70, 11, P.mut);
  const [left, words] = tasks(v.meridian); c.word(art.num.violet, left, 344, 325, 1, 30, "right"); c.text(words, 274, 354, 70, 11, P.mut, "medium", "right");
  c.text(done ? "Day complete" : upNext ? "Next: " + upNext.label : "", 96, 350, 168, 15, P.gold, "bold", "center");
  return c.image();
}

// ---------- Widget ----------
function points() { // size of a large widget on this iPhone, to line up the two tap areas
  const z = Device.screenSize(), h = Math.round(Math.max(z.width, z.height));
  return { 956:[378,396], 932:[364,382], 926:[364,382], 896:[360,379], 874:[349,364], 852:[338,354], 844:[338,354], 812:[329,345], 780:[329,345], 736:[348,357], 667:[321,324], 568:[292,311] }[h] || [338, 354];
}
function build(v, family, problem) {
  const w = new ListWidget(); w.setPadding(0, 0, 0, 0); w.spacing = 0;
  w.backgroundImage = paint(v, family, problem);
  const off = problem === "NOT_CONNECTED"; w.url = off ? URLScheme.forRunningScript() : OPEN;
  if (family === "large" && v && !off) {
    const [pw, ph] = points(), X = x => Math.round(x * pw / W), Y = y => Math.round(y * ph / 378);
    const dc = new DrawContext(); dc.size = new Size(2, 2); dc.opaque = false; dc.setFillColor(new Color("#000000", .01)); dc.fillRect(new Rect(0, 0, 2, 2)); const clear = dc.getImage();
    // Forge bottom left, Meridian bottom right. Everywhere else opens Life Ledger.
    let down = 0;
    for (const [y0, y1, areas] of [[310, 372, [[8, 84, PANELS.forge], [276, 352, PANELS.meridian]]]]) {
      w.addSpacer(Y(y0) - down); down = Y(y1);
      const row = w.addStack(), high = Y(y1) - Y(y0); row.layoutHorizontally(); row.spacing = 0; row.setPadding(0, 0, 0, 0); row.size = new Size(0, high); let right = 0;
      for (const [x0, x1, url] of areas) { row.addSpacer(X(x0) - right); right = X(x1); const b = row.addStack(); b.setPadding(0, 0, 0, 0); b.size = new Size(X(x1) - X(x0), high); b.url = url; const im = b.addImage(clear); im.imageSize = b.size; }
      row.addSpacer();
    }
    w.addSpacer();
  } else w.addSpacer();
  const midnight = new Date(); midnight.setHours(24, 0, 30, 0);
  w.refreshAfterDate = new Date(Math.min(Date.now() + 10 * 60000, +midnight));
  return w;
}

// ---------- First run: paste the code Life Ledger copied ----------
const isCode = x => /^[a-f0-9]{64}$/.test(x);
async function say(title, message) { const a = new Alert(); a.title = title; a.message = message; a.addAction("OK"); await a.presentAlert(); }
async function connect() {
  let copied = ""; try { copied = String(Pasteboard.paste() || "").trim(); } catch {}
  const a = new Alert(); a.title = "Connect Glance"; a.message = "In Life Ledger, tap Glance widget, then Copy widget code. Paste it here.";
  a.addTextField("Widget code", isCode(copied) ? copied : ""); a.addAction("Connect"); a.addCancelAction("Cancel");
  if (await a.presentAlert() !== 0) return null;
  const code = a.textFieldValue(0).trim().toLowerCase();
  if (isCode(code)) return code;
  await say("That is not the widget code", "Copy it again from Glance widget in Life Ledger, then run this script again."); return null;
}

async function main() {
  const inWidget = config.runsInWidget; let code = Keychain.contains(KEY_NAME) ? Keychain.get(KEY_NAME) : null, made = false;
  if (!code && !inWidget) { code = await connect(); made = true; if (!code) return Script.complete(); }
  const s = load(), [problem] = await Promise.all([code ? refresh(s, code) : "NOT_CONNECTED", loadArt()]);
  if (!inWidget && problem === "NOT_CONNECTED") {
    if (!made) Keychain.remove(KEY_NAME);
    await say("Not connected", "Life Ledger did not accept this code. Copy a new one from Glance widget there, then run this script again."); return Script.complete();
  }
  if (made) Keychain.set(KEY_NAME, code);
  const w = build(view(s), ["small", "medium", "large"].includes(config.widgetFamily) ? config.widgetFamily : "large", problem);
  if (inWidget) Script.setWidget(w); else await w.presentLarge();
  Script.complete();
}
await main();

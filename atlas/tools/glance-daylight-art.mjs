// Draws shared/glance-daylight-art.json: the Daylight pictures for the Glance iPhone widget (Scriptable cannot blur,
// draw gradients or load fonts). Same sky as Life Ledger and Forge (shared/ledger-daylight.*): four phases, far
// hills to near ground, a frosted core, paper and sunlit nodes, Hanken Grotesk lettering. No personal data.
// The habit icons are the Lucide ones already in shared/glance-art.json, recoloured. Lettering: Hanken Grotesk (OFL).
// Usage: node atlas/tools/glance-daylight-art.mjs <Hanken Grotesk 300 ttf> <Hanken Grotesk 600 ttf>
//   Make the two static weights from shared/fonts/hanken-grotesk-var.ttf with fontTools:
//   python3 -m fontTools.varLib.instancer shared/fonts/hanken-grotesk-var.ttf wght=300 -o hg300.ttf (and wght=600)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let napi; try { napi = require('@napi-rs/canvas'); } catch { napi = require('/opt/node-tools/node_modules/@napi-rs/canvas'); }
const { createCanvas, loadImage, GlobalFonts } = napi;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const [light, semi] = process.argv.slice(2);
GlobalFonts.registerFromPath(light, 'HGL'); GlobalFonts.registerFromPath(semi, 'HGS');
const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'shared/glance-art.json'), 'utf8'));

// Sky phases, copied from shared/ledger-daylight.css: s0 to s3 run from the top of the sky to the horizon,
// h1 to h4 are the hills from far to near, ground is the land the bottom line of text sits on.
const SKY = {
  morning: { s: ['#4f74ad', '#8d9fc4', '#eab7a2', '#f6a77e'], h: ['#a6b0c6', '#8191ad', '#5b6d8d', '#3a4d6c'], ground: '#22344f', stars: 0, clouds: .26 },
  day: { s: ['#3d77ad', '#79a6c8', '#e8c79c', '#f3ae78'], h: ['#a9b9c0', '#7e9ba0', '#54797a', '#2f5a56'], ground: '#173f3c', stars: 0, clouds: .28 },
  evening: { s: ['#1c1b4b', '#553a7c', '#c4607f', '#ffab74'], h: ['#7a4a7e', '#53366b', '#352757', '#201b41'], ground: '#141233', stars: .5, clouds: .07 },
  night: { s: ['#061632', '#0e2c55', '#24507f', '#3f6a96'], h: ['#284667', '#1d3656', '#152a46', '#0f2039'], ground: '#0a182d', stars: 1, clouds: .07 },
};
// Each widget size: its height, where the horizon glow sits, and how tall the hills are.
const FAM = { large: { h: 378, hills: 150 }, medium: { h: 168, hills: 74 }, small: { h: 360, hills: 140 } };
const W = 360, K = 2; // drawn at twice the widget's points, then scaled up by the widget

const seeded = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// The same seeded ridge and waves as Life Ledger, in its 400 by 200 box.
function ridge(x, y, amp, seed, step) {
  const r = seeded(seed), pts = []; for (let px = -20; px <= 440; px += step) pts.push([px, y - r() * amp]);
  x.moveTo(-20, 200); x.lineTo(-20, y);
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1]; x.lineTo(a, b); x.quadraticCurveTo(a, b, (a + c) / 2, (b + e) / 2); }
  x.lineTo(440, 200); x.closePath();
}
function wave(x, y, amp, ph, k) {
  x.moveTo(-20, 200); x.lineTo(-20, y);
  for (let px = -20; px <= 420; px += 8) x.lineTo(px, y - amp * (Math.sin(px / k + ph) + .45 * Math.sin(px / (k * .43) + ph * 2.1)));
  x.lineTo(420, 200); x.closePath();
}
const shape = (x, fill, draw) => { x.beginPath(); draw(); x.fillStyle = fill; x.fill(); };

function sky(phase, fam) {
  const S = SKY[phase], { h, hills } = FAM[fam], c = createCanvas(W * K, h * K), x = c.getContext('2d'); x.scale(K, K);
  const horizon = h - hills * .55;
  const g = x.createLinearGradient(0, 0, 0, horizon + 10);
  g.addColorStop(0, S.s[0]); g.addColorStop(.46, S.s[1]); g.addColorStop(.78, S.s[2]); g.addColorStop(1, S.s[3]);
  x.fillStyle = g; x.fillRect(0, 0, W, h);
  if (S.stars) { const r = seeded(7); x.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { const sx = r() * W, sy = r() * horizon * .8, sr = .4 + r() * .9, a = (.25 + r() * .6) * S.stars; x.globalAlpha = a; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill(); } x.globalAlpha = 1; }
  x.filter = 'blur(7px)'; x.globalAlpha = S.clouds; x.fillStyle = '#ffffff';
  for (const [cx, cy, rx, ry] of [[70, .3, 90, 6], [270, .2, 120, 7], [180, .58, 150, 7]]) { x.beginPath(); x.ellipse(cx, horizon * cy, rx, ry, 0, 0, 7); x.fill(); }
  x.filter = 'none'; x.globalAlpha = 1;
  // Hills: Life Ledger's box, stretched to the widget's width and the chosen height.
  x.save(); x.translate(0, h - hills); x.scale(W / 400, hills / 200);
  shape(x, S.h[0], () => ridge(x, 92, 64, 9, 34));
  shape(x, S.h[1], () => wave(x, 116, 11, 1.1, 46));
  const mist = x.createLinearGradient(0, 40, 0, 150); mist.addColorStop(0, S.s[2] + '00'); mist.addColorStop(1, S.s[2] + '73'); x.fillStyle = mist; x.fillRect(-20, 40, 460, 110);
  shape(x, S.h[2], () => wave(x, 144, 12, 3, 60));
  shape(x, S.h[3], () => wave(x, 170, 9, 5, 70));
  const r = seeded(3); x.beginPath(); for (let i = 0; i < 34; i++) { const tx = r() * 400, ty = 180 + r() * 10, th = 7 + r() * 13; x.moveTo(tx, ty - th); x.lineTo(tx + th * .2, ty); x.lineTo(tx - th * .2, ty); x.closePath(); } x.fillStyle = S.ground; x.fill();
  shape(x, S.ground, () => wave(x, 190, 5, 2, 80));
  x.restore();
  // The land below the hills, where the bottom line of text sits.
  x.fillStyle = S.ground; x.fillRect(0, h - hills + hills * .96, W, h);
  // A soft shade over the near hills, so the bottom line of text reads on every sky.
  const shade = x.createLinearGradient(0, h - 64, 0, h); shade.addColorStop(0, S.ground + '00'); shade.addColorStop(1, S.ground + 'b3');
  x.fillStyle = shade; x.fillRect(0, h - 64, W, 64);
  return c.toBuffer('image/jpeg', 88).toString('base64');
}

const png = c => c.toBuffer('image/png').toString('base64');
const canvas = (w, h, k = 3) => { const c = createCanvas(Math.round(w * k), Math.round(h * k)), x = c.getContext('2d'); x.scale(k, k); return [c, x]; };
const disc = (x, cx, cy, r, fill) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fillStyle = fill; x.fill(); };
const ring = (x, cx, cy, r, color, w) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.strokeStyle = color; x.lineWidth = w; x.stroke(); };
const glow = (x, cx, cy, r, color, blur, a) => { x.save(); x.filter = `blur(${blur}px)`; x.globalAlpha = a; disc(x, cx, cy, r, color); x.restore(); };

// The sun and the moon, placed by the widget at the real time of day.
function sun() { const [c, x] = canvas(140, 140, 2); glow(x, 70, 70, 34, '#fff3cf', 22, .5); glow(x, 70, 70, 22, '#fff3cf', 8, .75); disc(x, 70, 70, 15, '#fff6dc'); return png(c); }
function moon() { const [c, x] = canvas(100, 100, 2); glow(x, 50, 50, 22, '#9fc0ea', 14, .4); disc(x, 50, 50, 10, '#f2f0e6'); x.globalCompositeOperation = 'destination-out'; disc(x, 55, 46, 8.5, '#000'); return png(c); }

// The core: a frosted pane with the old dial ticks, warm once every habit is done.
function core(k) {
  const [c, x] = canvas(220, 220, 2), C = 110, warm = k === 'g';
  if (warm) glow(x, C, C, 92, '#ffcf7a', 26, .55);
  ring(x, C, C, 96, warm ? 'rgba(255,224,170,.5)' : 'rgba(255,255,255,.34)', 1);
  x.strokeStyle = warm ? 'rgba(255,224,170,.6)' : 'rgba(255,255,255,.4)'; x.lineWidth = .9;
  for (let i = 0; i < 120; i++) { const a = i * 3 * Math.PI / 180, r2 = i % 5 ? 92 : 88; x.beginPath(); x.moveTo(C + 96 * Math.cos(a), C + 96 * Math.sin(a)); x.lineTo(C + r2 * Math.cos(a), C + r2 * Math.sin(a)); x.stroke(); }
  glow(x, C, C + 6, 82, 'rgba(4,14,26,1)', 14, .22);
  disc(x, C, C, 82, warm ? 'rgba(46,24,10,.34)' : 'rgba(10,24,40,.32)');
  const sheen = x.createLinearGradient(0, C - 82, 0, C + 40); sheen.addColorStop(0, 'rgba(255,255,255,.2)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  disc(x, C, C, 82, sheen);
  ring(x, C, C, 81.3, warm ? 'rgba(255,228,184,.85)' : 'rgba(255,255,255,.55)', 1.4);
  return png(c);
}
// Habit nodes. Done: paper white, or sunlit gold once the day is complete. Next: a warm ring. Open: dark frosted glass.
function lit(k) {
  const [c, x] = canvas(80, 80, 2.4);
  if (k === 'g') { glow(x, 40, 40, 21, '#ffcf7a', 7, .75); const g = x.createLinearGradient(20, 20, 60, 60); g.addColorStop(0, '#fff1d6'); g.addColorStop(.5, '#ffd28a'); g.addColorStop(1, '#f0a35c'); disc(x, 40, 40, 20, g); }
  else { glow(x, 40, 40, 21, '#ffffff', 7, .5); const g = x.createLinearGradient(0, 20, 0, 60); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#eef1f2'); disc(x, 40, 40, 20, g); }
  ring(x, 40, 40, 19.5, 'rgba(255,255,255,.7)', 1);
  return png(c);
}
function next() { const [c, x] = canvas(92, 92, 2.4); glow(x, 46, 46, 26, '#ffb787', 9, .7); disc(x, 46, 46, 24.6, 'rgba(36,20,24,.62)'); ring(x, 46, 46, 24.6, '#ffc49c', 2.6); return png(c); }
function dim() { const [c, x] = canvas(44, 44, 3); disc(x, 22, 22, 19, 'rgba(10,24,40,.36)'); ring(x, 22, 22, 18.4, 'rgba(255,255,255,.5)', 1.3); return png(c); }

// The Lucide icons already drawn for Glance, recoloured from their shape.
async function tint(base64, color, alpha = 1) {
  const img = await loadImage(Buffer.from(base64, 'base64')), c = createCanvas(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.globalAlpha = alpha; x.fillStyle = color; x.fillRect(0, 0, img.width, img.height);
  return png(c);
}
// Lettering: a tight picture of each character, with its width, so the widget can set any number.
function word(t, size, family, fill) {
  const m = createCanvas(4, 4).getContext('2d'); m.font = `${size}px ${family}`; const w = m.measureText(t).width;
  const [c, x] = canvas(Math.ceil(w) + 1, size, 3); x.font = `${size}px ${family}`; x.textBaseline = 'alphabetic';
  if (Array.isArray(fill)) { const g = x.createLinearGradient(0, 0, 0, size); g.addColorStop(0, fill[0]); g.addColorStop(1, fill[1]); x.fillStyle = g; } else x.fillStyle = fill;
  x.fillText(t, 0, size * .8);
  return [png(c), Math.round(w * 100) / 100];
}
const digits = (s, size, fam, fill) => Object.fromEntries(Array.from(s).map(d => [d, word(d, size, fam, fill)]));

const icon = {};
for (const [k, set] of Object.entries(old.icon)) icon[k] = [await tint(set[1], '#1c2a2f'), await tint(set[1], '#ffe2cc'), await tint(set[1], '#ffffff', .92)];
const art = {
  look: 'daylight',
  sky: Object.fromEntries(Object.keys(SKY).map(p => [p, Object.fromEntries(Object.keys(FAM).map(f => [f, sky(p, f)]))])),
  sun: sun(), moon: moon(), core: { c: core('c'), g: core('g') },
  lit: { c: lit('c'), g: lit('g') }, next: next(), dim: dim(), icon,
  big: { c: digits('0123456789', 92, 'HGL', ['#ffffff', '#e7eef4']), g: digits('0123456789', 92, 'HGL', ['#fff6e6', '#ffd9a0']) },
  num: { w: digits('0123456789–', 30, 'HGL', '#ffffff') },
  day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => word(d, 25, 'HGS', '#ffffff')),
};
const out = path.join(ROOT, 'shared/glance-daylight-art.json');
fs.writeFileSync(out, JSON.stringify(art)); console.log(fs.statSync(out).size, 'bytes');

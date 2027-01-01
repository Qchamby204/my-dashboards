// Builds the Forge 3D body mesh from anatomy.mjs: a signed distance field of blended
// shapes, surface nets, projection onto the surface, and a muscle label per vertex.
// Output: a compact binary read by shared/forge-body3d.js.
import {parts, MUSCLES} from './anatomy.mjs';
import {writeFileSync} from 'node:fs';
const VOX = Number(process.argv[2] || 0.0075), OUT = process.argv[3] || 'body.bin';
const P = parts();
// ── shape distance functions ──
const rotMat = ([x, y, z]) => { // R = Rz*Ry*Rx (three.js XYZ order), return inverse (transpose)
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  const m = [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz, cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz, -sy, sx * cy, cx * cy];
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
};
const axisMat = (a, b) => { // rotation taking +y to (b-a); return inverse
  let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d); d = d.map(v => v / l);
  const y = [0, 1, 0], v = [y[1] * d[2] - y[2] * d[1], y[2] * d[0] - y[0] * d[2], y[0] * d[1] - y[1] * d[0]], c = y[0] * d[0] + y[1] * d[1] + y[2] * d[2];
  const k = 1 / (1 + c), [vx, vy, vz] = v;
  const m = [1 - k * (vy * vy + vz * vz), k * vx * vy - vz, k * vx * vz + vy, k * vx * vy + vz, 1 - k * (vx * vx + vz * vz), k * vy * vz - vx, k * vx * vz - vy, k * vy * vz + vx, 1 - k * (vx * vx + vy * vy)];
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
};
for (const p of P) {
  if (p.t === 'e') {
    p.inv = p.axis ? axisMat(...p.axis) : rotMat(p.rot || [0, 0, 0]);
    const R = Math.max(...p.r);
    p.lo = p.c.map(v => v - R - p.k); p.hi = p.c.map(v => v + R + p.k);
  } else {
    const R = Math.max(p.ra, p.rb);
    p.lo = p.a.map((v, i) => Math.min(v, p.b[i]) - R - p.k); p.hi = p.a.map((v, i) => Math.max(v, p.b[i]) + R + p.k);
    const ba = p.b.map((v, i) => v - p.a[i]); p.ba = ba; p.l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2;
  }
}
function dist(p, x, y, z) {
  if (p.t === 'e') {
    const dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2], m = p.inv;
    const lx = m[0] * dx + m[1] * dy + m[2] * dz, ly = m[3] * dx + m[4] * dy + m[5] * dz, lz = m[6] * dx + m[7] * dy + m[8] * dz;
    const k0 = Math.hypot(lx / p.r[0], ly / p.r[1], lz / p.r[2]), k1 = Math.hypot(lx / (p.r[0] * p.r[0]), ly / (p.r[1] * p.r[1]), lz / (p.r[2] * p.r[2]));
    return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(...p.r);
  }
  // round cone (iq)
  const pa = [x - p.a[0], y - p.a[1], z - p.a[2]], ba = p.ba, l2 = p.l2, rr = p.ra - p.rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  const yv = pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2], zv = yv - l2;
  const xv = [pa[0] * l2 - ba[0] * yv, pa[1] * l2 - ba[1] * yv, pa[2] * l2 - ba[2] * yv], x2 = xv[0] ** 2 + xv[1] ** 2 + xv[2] ** 2;
  const y2 = yv * yv * l2, z2 = zv * zv * l2, k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(zv) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - p.rb;
  if (Math.sign(yv) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - p.ra;
  return (Math.sqrt(x2 * a2 * il2) + yv * rr) * il2 - p.ra;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const near = (p, x, y, z, pad = 0) => x >= p.lo[0] - pad && x <= p.hi[0] + pad && y >= p.lo[1] - pad && y <= p.hi[1] + pad && z >= p.lo[2] - pad && z <= p.hi[2] + pad;
const sd = (p, x, y, z) => dist(p, x, y, z) + (p.shrink || 0);
function sdf(x, y, z) { let f = 1; for (const p of P) if (near(p, x, y, z)) f = smin(f, sd(p, x, y, z), p.k); return f; }
// ── grid ──
const lo = [-0.36, -0.01, -0.2], hi = [0.36, 1.84, 0.2];
const N = lo.map((v, i) => Math.ceil((hi[i] - v) / VOX) + 1), [nx, ny, nz] = N;
const G = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => (k * ny + j) * nx + i;
for (const p of P) {
  const i0 = Math.max(0, Math.floor((p.lo[0] - lo[0]) / VOX)), i1 = Math.min(nx - 1, Math.ceil((p.hi[0] - lo[0]) / VOX));
  const j0 = Math.max(0, Math.floor((p.lo[1] - lo[1]) / VOX)), j1 = Math.min(ny - 1, Math.ceil((p.hi[1] - lo[1]) / VOX));
  const k0 = Math.max(0, Math.floor((p.lo[2] - lo[2]) / VOX)), k1 = Math.min(nz - 1, Math.ceil((p.hi[2] - lo[2]) / VOX));
  for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = lo[0] + i * VOX, y = lo[1] + j * VOX, z = lo[2] + k * VOX, q = at(i, j, k);
    G[q] = smin(G[q], sd(p, x, y, z), p.k);
  }
}
// ── surface nets ──
const vid = new Int32Array(nx * ny * nz).fill(-1), V = [];
const E12 = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
  const c = []; let m = 0;
  for (let n = 0; n < 8; n++) { const v = G[at(i + (n & 1), j + ((n >> 1) & 1), k + ((n >> 2) & 1))]; c.push(v); if (v < 0) m |= 1 << n; }
  if (m === 0 || m === 255) continue;
  let sx = 0, sy = 0, sz = 0, cnt = 0;
  for (const [a, b] of E12) {
    if ((c[a] < 0) === (c[b] < 0)) continue;
    const t = c[a] / (c[a] - c[b]);
    sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; cnt++;
  }
  vid[at(i, j, k)] = V.length / 3;
  V.push(lo[0] + (i + sx / cnt) * VOX, lo[1] + (j + sy / cnt) * VOX, lo[2] + (k + sz / cnt) * VOX);
}
const I = [];
const quad = (a, b, c, d, flip) => { if ([a, b, c, d].some(v => v < 0)) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
  const inside = G[at(i, j, k)] < 0;
  if (inside !== (G[at(i + 1, j, k)] < 0)) quad(vid[at(i, j, k)], vid[at(i, j - 1, k)], vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], !inside);
  if (inside !== (G[at(i, j + 1, k)] < 0)) quad(vid[at(i, j, k)], vid[at(i, j, k - 1)], vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], !inside);
  if (inside !== (G[at(i, j, k + 1)] < 0)) quad(vid[at(i, j, k)], vid[at(i - 1, j, k)], vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], !inside);
}
const n = V.length / 3;
// ── project onto the surface, normals, muscle labels ──
const NOR = new Float32Array(n * 3), ID1 = new Uint8Array(n), ID2 = new Uint8Array(n), WT = new Uint8Array(n), COV = new Uint8Array(n), e = 0.0012;
const grad = (x, y, z) => [sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)];
for (let v = 0; v < n; v++) {
  let x = V[v * 3], y = V[v * 3 + 1], z = V[v * 3 + 2];
  for (let it = 0; it < 2; it++) { const d = sdf(x, y, z), g = grad(x, y, z), l = Math.hypot(...g) || 1; x -= d * g[0] / l; y -= d * g[1] / l; z -= d * g[2] / l; }
  V[v * 3] = x; V[v * 3 + 1] = y; V[v * 3 + 2] = z;
  const g = grad(x, y, z), l = Math.hypot(...g) || 1; NOR.set([g[0] / l, g[1] / l, g[2] / l], v * 3);
  // Nearest shapes: the closest muscle, and whether bare body lies closer.
  let best = [1, 0], second = [1, 0], baseD = 1;
  for (const p of P) {
    if (!near(p, x, y, z, 0.01)) continue;
    const d = sd(p, x, y, z);
    if (!p.m) { baseD = Math.min(baseD, d); continue; }
    const id = MUSCLES.indexOf(p.m);
    if (d < best[0]) { if (best[1] !== id) second = best; best = [d, id]; } else if (d < second[0] && id !== best[1]) second = [d, id];
  }
  // A muscle owns the skin over it; bare body shows between and away from muscles.
  // Coverage fades the muscle colour into the bare body over a few millimetres.
  const cov = Math.max(0, Math.min(1, (0.024 - best[0]) / 0.02));
  ID1[v] = cov > 0 ? best[1] : 0;
  ID2[v] = cov > 0 && second[1] && second[0] - best[0] < 0.016 ? second[1] : 0;
  WT[v] = ID2[v] ? Math.round(255 * 0.5 * (1 - (second[0] - best[0]) / 0.016)) : 0;
  COV[v] = Math.round(255 * cov * cov * (3 - 2 * cov));
}
// ── write ──
const bmin = [Infinity, Infinity, Infinity], bmax = [-Infinity, -Infinity, -Infinity];
for (let v = 0; v < n; v++) for (let a = 0; a < 3; a++) { bmin[a] = Math.min(bmin[a], V[v * 3 + a]); bmax[a] = Math.max(bmax[a], V[v * 3 + a]); }
const t = I.length / 3, pad4 = x => (x + 3) & ~3;
const size = 16 + 24 + n * 6 + pad4(n * 3) + n * 4 + t * 6;
const buf = Buffer.alloc(pad4(size)); let o = 0;
buf.write('FBD2', 0); buf.writeUInt32LE(n, 4); buf.writeUInt32LE(t, 8); buf.writeUInt32LE(MUSCLES.length, 12); o = 16;
for (const v of [...bmin, ...bmax]) { buf.writeFloatLE(v, o); o += 4; }
for (let v = 0; v < n; v++) for (let a = 0; a < 3; a++) { buf.writeUInt16LE(Math.round((V[v * 3 + a] - bmin[a]) / (bmax[a] - bmin[a]) * 65535), o); o += 2; }
for (let v = 0; v < n * 3; v++) buf.writeInt8(Math.round(NOR[v] * 127), o++); o = pad4(o);
for (let v = 0; v < n; v++) { buf[o++] = ID1[v]; buf[o++] = ID2[v]; buf[o++] = WT[v]; buf[o++] = COV[v]; }
if (n > 65535) throw new Error('too many vertices: ' + n);
for (const x of I) { buf.writeUInt16LE(x, o); o += 2; }
writeFileSync(OUT, buf.subarray(0, pad4(o)));
console.log('voxel', VOX, 'grid', N.join('x'), 'verts', n, 'tris', t, 'bytes', pad4(o));

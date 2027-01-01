// Offline preview of body.bin (no WebGL here): z-buffer raster, same lights as the page.
import {readFileSync, writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {MUSCLES} from './anatomy.mjs';
const [, , angArg = '0,35,90,180', heatArg = '{}', out = '/tmp/body.png', file = 'body.bin', scaleArg = '1'] = process.argv;
const angles = angArg.split(',').map(Number), heat = JSON.parse(heatArg), S = Number(scaleArg);
const b = readFileSync(file);
const n = b.readUInt32LE(4), t = b.readUInt32LE(8); let o = 16;
const bmin = [0, 1, 2].map(i => b.readFloatLE(16 + i * 4)), bmax = [0, 1, 2].map(i => b.readFloatLE(28 + i * 4)); o = 40;
const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), id1 = new Uint8Array(n), id2 = new Uint8Array(n), wt = new Uint8Array(n), cov = new Uint8Array(n);
for (let v = 0; v < n; v++) for (let a = 0; a < 3; a++) { pos[v * 3 + a] = bmin[a] + b.readUInt16LE(o) / 65535 * (bmax[a] - bmin[a]); o += 2; }
for (let v = 0; v < n * 3; v++) nor[v] = b.readInt8(o++) / 127; o = (o + 3) & ~3;
for (let v = 0; v < n; v++) { id1[v] = b[o++]; id2[v] = b[o++]; wt[v] = b[o++]; cov[v] = b[o++]; }
const idx = new Uint16Array(t * 3); for (let i = 0; i < t * 3; i++) { idx[i] = b.readUInt16LE(o); o += 2; }
const STOPS = [[0,[58,18,10]],[.18,[110,22,10]],[.38,[178,38,12]],[.58,[236,92,18]],[.78,[255,166,40]],[.92,[255,214,120]],[1,[255,236,190]]];
const heatRGB = h => { for (let i = 1; i < STOPS.length; i++) if (h <= STOPS[i][0]) { const [a, ca] = STOPS[i-1], [bb, cb] = STOPS[i], u = (h - a) / (bb - a); return ca.map((v, j) => (v + (cb[j] - v) * u) / 255); } return [1, .92, .75]; };
const SKIN = [0x16/255, 0x18/255, 0x1d/255], COLD = [0x2b/255, 0x2e/255, 0x36/255];
const mcol = MUSCLES.map((m, i) => { if (!i) return {c: SKIN, e: [0,0,0]}; const h = heat[m] || 0; if (h <= .02) return {c: COLD, e: [0,0,0]}; const hc = heatRGB(h), k = Math.min(1, .25 + h * 1.1); return {c: COLD.map((c, j) => c + (hc[j] - c) * k), e: hc.map(c => c * (.18 + h * .55))}; });
const lin = c => Math.pow(c, 2.2);
const W = Math.round(300 * S), H = Math.round(660 * S), WW = W * angles.length, img = Buffer.alloc(WW * H * 3);
const L = [[[1.4, 2.6, 3.2], [1, .95, .9], 1.9], [[-2.4, 1.6, -2.2], [1, .6, .24], 1.2], [[2.4, 1.1, -2.4], [.5, .69, 1], .8], [[-2, .6, 2.4], [.75, .82, 1], .35]].map(([d, c, i]) => { const l = Math.hypot(...d); return [d.map(v => v / l), c, i]; });
const fov = 24 * Math.PI / 180, asp = W / H, vfit = Math.max(1.98, .98 / asp), dist = (vfit / 2) / Math.tan(fov / 2), f = 1 / Math.tan(fov / 2);
angles.forEach((deg, ai) => {
  const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
  const P = new Float32Array(n * 2), Z = new Float32Array(n), Nw = new Float32Array(n * 3);
  for (let v = 0; v < n; v++) {
    const x = pos[v*3], y = pos[v*3+1], z = pos[v*3+2];
    const wx = x * cs + z * sn, wz = -x * sn + z * cs, wy = y;
    const cx = wx, cy = wy - .95, cz = wz - dist; // camera at (0,.95,dist) looking -z (look target .93 ~ same)
    P[v*2] = (f / asp * cx / -cz + 1) / 2 * W; P[v*2+1] = (1 - f * (cy + .02) / -cz) / 2 * H; Z[v] = -cz;
    const nx = nor[v*3], ny = nor[v*3+1], nz = nor[v*3+2]; Nw[v*3] = nx * cs + nz * sn; Nw[v*3+1] = ny; Nw[v*3+2] = -nx * sn + nz * cs;
  }
  const zb = new Float32Array(W * H).fill(Infinity);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = (y * WW + ai * W + x) * 3; img[q] = 18; img[q+1] = 30; img[q+2] = 62; }
  for (let i = 0; i < t * 3; i += 3) {
    const a = idx[i], bq = idx[i+1], c = idx[i+2];
    const ax = P[a*2], ay = P[a*2+1], bx = P[bq*2], by = P[bq*2+1], cx = P[c*2], cy = P[c*2+1];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + .5, py = y + .5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * Z[a] + w1 * Z[bq] + w2 * Z[c], k = y * W + x; if (z >= zb[k]) continue; zb[k] = z;
      let nx = w0*Nw[a*3]+w1*Nw[bq*3]+w2*Nw[c*3], ny = w0*Nw[a*3+1]+w1*Nw[bq*3+1]+w2*Nw[c*3+1], nz = w0*Nw[a*3+2]+w1*Nw[bq*3+2]+w2*Nw[c*3+2]; const nl = Math.hypot(nx, ny, nz) || 1; nx/=nl; ny/=nl; nz/=nl;
      // colour: nearest-vertex muscle blend
      const col = [0, 0, 0], em = [0, 0, 0];
      for (const [v, w] of [[a, w0], [bq, w1], [c, w2]]) { const m1 = mcol[id1[v]], m2 = mcol[id2[v]], s2 = wt[v] / 255, cv = cov[v] / 255, sk = mcol[0]; for (let j = 0; j < 3; j++) { const mc = m1.c[j] * (1 - s2) + m2.c[j] * s2, me = m1.e[j] * (1 - s2) + m2.e[j] * s2; col[j] += w * (sk.c[j] * (1 - cv) + mc * cv); em[j] += w * me * cv; } }
      const lc = col.map(lin), le = em.map(lin), mus = id1[a] + id1[bq] + id1[c] > 0;
      const hemi = .5 + .5 * ny; let rgb = lc.map((cc, j) => cc * 0.75 * ([.6, .67, .77][j] * hemi + [.04, .043, .055][j] * (1 - hemi)));
      for (const [d, lcol, li] of L) { const dd = Math.max(0, nx*d[0]+ny*d[1]+nz*d[2]); const hx = d[0], hy = d[1], hz = d[2] + 1, hl = Math.hypot(hx, hy, hz); const sp = Math.pow(Math.max(0, (nx*hx+ny*hy+nz*hz)/hl), mus ? 36 : 22) * (mus ? .3 : .16); rgb = rgb.map((cc, j) => cc + (lc[j] * dd + sp) * lcol[j] * li * .55); }
      rgb = rgb.map((cc, j) => cc + le[j]);
      const q = (y * WW + ai * W + x) * 3;
      rgb.forEach((cc, j) => { const tm = (cc * (2.51 * cc + .03)) / (cc * (2.43 * cc + .59) + .14); img[q + j] = Math.round(255 * Math.pow(Math.max(0, Math.min(1, tm)), 1 / 2.2)); });
    }
  }
});
const raw = Buffer.alloc((WW * 3 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (WW * 3 + 1)] = 0; img.copy(raw, y * (WW * 3 + 1) + 1, y * WW * 3, (y + 1) * WW * 3); }
const tbl = []; for (let k = 0; k < 256; k++) { let c = k; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tbl[k] = c >>> 0; }
const crc = d => { let x = 0xffffffff; for (const v of d) x = tbl[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
const chunk = (ty, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(ty), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(WW, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', out, n, 'verts', t, 'tris');

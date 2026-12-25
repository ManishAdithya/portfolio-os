/* Sculpts both dragon heads as distance fields and writes them as small mesh files.  node tools/bake.mjs */
import fs from 'node:fs'; import { registerHooks } from 'node:module';
const R = new URL('../', import.meta.url).href; registerHooks({ resolve: (s, c, n) => (s === 'three' ? { url: R + 'shared/vendor/three.module.min.js', format: 'module', shortCircuit: true } : n(s, c)), load: (u, c, n) => (u.startsWith(R) && u.endsWith('.js') ? { format: 'module', source: fs.readFileSync(new URL(u)), shortCircuit: true } : n(u, c)) });
const THREE = await import(R + 'shared/vendor/three.module.min.js'), { smin, smax, ell, cone, mix, ss } = await import(R + 'storm/dragon.js');
const { min, max, abs, sqrt, sin, cos, PI, hypot, floor, atan2 } = Math, JAW = 0.36;
function headSDF(x, y, z0) {
  const z = abs(z0); let d = ell(x, y, z, -0.15, 0.12, 0, 0.95, 0.62, 0.66);
  d = smin(d, cone(x, y / 0.86, z / 1.12, 0.35, 0.1, 0, 1.75, -0.04, 0, 0.5, 0.31), 0.28);           // muzzle
  d = smin(d, cone(x, y, z, 0.5, 0.36, 0, 1.85, 0.2, 0, 0.17, 0.12), 0.18);                           // bridge of the nose
  d = smin(d, ell(x, y, z, 1.98, 0.13, 0.17, 0.27, 0.23, 0.2), 0.13);                                 // nose
  d = smin(d, cone(x, y, z, 0.45, -0.2, 0.4, 1.9, -0.17, 0.27, 0.13, 0.11), 0.13);                    // lip
  d = smin(d, cone(x, y, z, -0.4, 0.74, 0.5, 0.98, 0.33, 0.4, 0.21, 0.1), 0.1); d = smin(d, cone(x, y, z, 0.98, 0.33, 0.4, 1.5, 0.36, 0.2, 0.09, 0.05), 0.12);                   // brow
  d = smin(d, cone(x, y, z, -0.95, 1.02, 0.66, -0.3, 0.68, 0.5, 0.015, 0.19), 0.1); d = smin(d, cone(x, y, z, 0.25, 0.86, 0.5, 0.35, 0.55, 0.46, 0.01, 0.1), 0.07);                    // brow horn
  d = smin(d, ell(x, y, z, 0.0, -0.18, 0.5, 0.52, 0.34, 0.24), 0.2);                                  // cheek
  d = smin(d, cone(x, y, z, 0.55, 0.0, 0.5, -0.1, -0.02, 0.63, 0.06, 0.09), 0.08);                    // cheek bone
  for (const [a, b, c, e] of [[-0.75, 0.28, 0.78, 0.1], [-0.95, -0.02, 0.84, 0.12], [-0.8, -0.34, 0.76, 0.1]]) d = smin(d, cone(x, y, z, -0.2, b * 0.6 - 0.05, 0.5, a - 0.25, b, c + 0.1, e + 0.05, 0.015), 0.07); // frill
  d = smax(d, -ell(x, y, z, 0.66, 0.16, 0.6, 0.27, 0.13, 0.19), 0.06); d = smin(d, cone(x, y, z, 0.3, -0.02, 0.55, 0.98, 0.04, 0.42, 0.07, 0.05), 0.05); d = smin(d, cone(x, y, z, 0.38, 0.4, 0.56, 1.0, 0.2, 0.46, 0.1, 0.06), 0.04);                                 // eye socket
  d = smin(d, cone(x, y, z, 1.75, 0.34, 0.3, 2.12, 0.3, 0.27, 0.04, 0.09), 0.07); for (const [q, h] of [[1.0, 0.16], [1.3, 0.14], [1.58, 0.12]]) d = smin(d, cone(x, y, z, q - 0.13, 0.42 + h, 0, q, 0.32, 0, 0.008, 0.085), 0.05); // nostril wing, spines on the nose
  d = smax(d, -ell(x, y, z, 2.17, 0.17, 0.27, 0.12, 0.07, 0.1), 0.05);                                // nostril
  { // scaled skin on the back of the head and along the cheeks
    const k = 8.5, row = floor(x * k), th = Math.atan2(y - 0.05, z) * 4.6 + (row & 1) * 0.5, a = x * k - row - 0.35, b = th - floor(th) - 0.5, q = 1 - min(1, sqrt(a * a * 0.9 + b * b * 2.6) * 1.45), w = ss(1.75, 0.7, x) * ss(-1.2, -0.8, x); d -= 0.03 * q ** 0.6 * w * (1 - ss(0.24, 0.1, hypot(x - 0.66, y - 0.16, (z - 0.55) * 0.8))); }
  d += 0.016 * sin(x * 21 + 6 * z * z) * ss(0.75, 1.1, x) * ss(1.85, 1.6, x) * ss(0.0, 0.25, y);      // wrinkles
  d = smax(d, -(y + 0.27 + 0.05 * sin(x * 2.6)), 0.05 + 0 * x) > d && x > 0.35 ? smax(d, -(y + 0.3 + 0.04 * sin(x * 3.1)), 0.05) : d; // palate
  const c = cos(-JAW), s = sin(-JAW), px = x + 0.05, py = y + 0.32, jx = px * c + py * s, jy = -px * s + py * c;   // the open jaw, hinged
  let j = cone(jx, jy, z / 1.2, 0.0, -0.2, 0, 1.85, -0.16, 0, 0.36, 0.17);
  j = smin(j, cone(jx, jy, z, 0.15, -0.1, 0.36, 1.75, -0.05, 0.19, 0.12, 0.07), 0.1); j = smin(j, ell(jx, jy, z, 1.85, -0.2, 0, 0.2, 0.2, 0.2), 0.1);
  j = smax(j, -cone(jx, jy, z / 1.3, 0.45, 0.06, 0, 1.8, 0.05, 0, 0.21, 0.12), 0.05);
  return smin(d, j, 0.07);
}
/* surface nets: distance field to mesh */
function meshSDF(f, lo, hi, step) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / step) + 1), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k), g = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[at(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const id = new Int32Array(g.length).fill(-1), P = [], I = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], O = [...Array(8)].map((_, q) => [q & 1, (q >> 1) & 1, q >> 2]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const v = O.map((o) => g[at(i + o[0], j + o[1], k + o[2])]); let m = 0; for (const x of v) m += x < 0; if (!m || m === 8) continue; let c = 0, s = [0, 0, 0];
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) s[q] += mix(O[a][q], O[b][q], t); c++; }
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + s[0] / c) * step, lo[1] + (j + s[1] / c) * step, lo[2] + (k + s[2] / c) * step); }
  const quad = (a, b, c, d, flip) => { if (min(a, b, c, d) < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = g[at(i, j, k)] < 0; if (s !== g[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s); if (s !== g[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s); if (s !== g[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s); }
  const geo = new THREE.BufferGeometry(), N = new Float32Array(P.length), h = step * 0.6; for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = f(x + h, y, z) - f(x - h, y, z), b = f(x, y + h, z) - f(x, y - h, z), c = f(x, y, z + h) - f(x, y, z - h), l = 1 / (hypot(a, b, c) || 1); N[i] = a * l; N[i + 1] = b * l; N[i + 2] = c * l; }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setIndex(I); return geo;
}
const groove = (d, p, w = 0.015, deep = 0.05) => max(d, -max(abs(p) - w, -d - deep));
const plates = (d, u, v, k, amt) => { const row = floor(v), a = v - row - 0.35, b0 = u + (row & 1) * 0.5, b = b0 - floor(b0) - 0.5, q = 1 - min(1, sqrt(a * a * 0.9 + b * b * 2.4) * 1.4); return d - k * q ** 0.6 * amt; };
function head(x0, y, z) { const x = abs(x0);
  let d = ell(x, y, z, 0, 0.18, -0.22, 0.78, 0.6, 0.86);
  d = smin(d, cone(x / 1.3, y / 0.84, z, 0, -0.1, 0.25, 0, -0.3, 1.46, 0.5, 0.235), 0.24);
  d = smin(d, cone(x, y, z, 0.07, 0.36, 0.4, 0.09, 0.02, 1.42, 0.13, 0.1), 0.14);
  d = smin(d, ell(x, y, z, 0.17, -0.13, 1.56, 0.15, 0.12, 0.2), 0.12);
  d = smin(d, cone(x, y, z, 0.58, -0.2, 0.45, 0.84, -0.12, -0.45, 0.17, 0.2), 0.16);
  { const w = ss(0.0, -0.35, z) * ss(-1.0, -0.6, z); d = plates(d, atan2(y - 0.1, x) * 2.8, z * 5.5, 0.022, w); }
  { const c = 0.93, q = 0.37, ex = x - 0.52, ey = y - 0.1, u = ex * c + ey * q, v = -ex * q + ey * c; d = smax(d, -ell(u, v, z, 0, 0, 0.72, 0.38, 0.105, 0.34), 0.04); }
  { const c = 0.91, q = 0.41, bx = x - 0.5, by = y - 0.3, u = bx * c + by * q, v = -bx * q + by * c; let b = ell(u, v, z, 0, 0.02, 0.48, 0.56, 0.14, 0.5); b = smax(b, -(v + 0.045), 0.03); d = smin(d, b, 0.13); }
  d = smin(d, cone(x, y, z, 0.78, 0.46, 0.15, 1.3, 0.74, -0.8, 0.17, 0.012), 0.16);
  d = smin(d, cone(x, y, z, 0.8, -0.05, -0.3, 1.36, -0.02, -1.1, 0.17, 0.012), 0.1);
  { const u = (x - 0.24) * 0.8 + (y + 0.09) * 0.6, v = -(x - 0.24) * 0.6 + (y + 0.09) * 0.8; d = smax(d, -ell(u, v, z, 0, 0, 1.71, 0.06, 0.02, 0.11), 0.03); }
  d = smax(d, -(y + 0.5 + 0.045 * sin(z * 3.2) + 0.5 * ss(0.1, -0.35, z)), 0.04);
  return d; }
function jaw(x0, y, z) { const x = abs(x0);
  let d = cone(x / 1.42, y / 0.8, z, 0, -0.06, 0.05, 0, -0.02, 1.28, 0.34, 0.185);
  d = smin(d, cone(x, y, z, 0, -0.14, 1.24, 0, -0.4, 1.22, 0.14, 0.02), 0.12);
  d = smin(d, cone(x, y, z, 0.5, -0.06, 0.2, 0.84, -0.3, -0.45, 0.15, 0.012), 0.12);
  d = smax(d, -cone(x / 1.4, y, z, 0, 0.17, 0.0, 0, 0.17, 1.28, 0.28, 0.17), 0.03);
  return d; }

const save = (n, f, lo, hi, step) => { const g = meshSDF(f, lo, hi, step), p = g.attributes.position.array, q = g.attributes.normal.array, ix = g.index.array, nv = p.length / 3, big = nv > 65535, size = hi.map((v, i) => v - lo[i]);
  const P = new Uint16Array(nv * 3), N = new Int8Array(nv * 3); for (let i = 0; i < nv * 3; i++) { P[i] = Math.round(((p[i] - lo[i % 3]) / size[i % 3]) * 65535); N[i] = Math.round(q[i] * 127); }
  const pad = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]), I = big ? new Uint32Array(ix) : new Uint16Array(ix); fs.writeFileSync(new URL(`${R}storm/${n}.bin`), Buffer.concat([Buffer.from(new Uint32Array([nv, ix.length]).buffer), Buffer.from(new Float32Array([...lo, ...size]).buffer), pad(Buffer.from(I.buffer)), pad(Buffer.from(P.buffer)), Buffer.from(N.buffer)])); console.log(n, nv, 'points'); };
for (const [s, k] of [['', 1], ['-s', 1.55]]) { save('dragon' + s, headSDF, [-1.5, -1.75, -1.15], [2.45, 1.05, 1.15], 0.027 * k); save('porunga' + s, head, [-1.5, -0.85, -1.25], [1.5, 1.1, 1.9], 0.025 * k); save('jaw' + s, jaw, [-1, -0.6, -0.6], [1, 0.35, 1.6], 0.027 * k); }

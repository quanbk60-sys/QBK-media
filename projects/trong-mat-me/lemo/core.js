// Bộ cọ của phim: nét mực dạng dải, mảng màu nước, nướng nền, mặt nạ loang.
import { rng, n2, fbm, clamp, lerp, ss, spline, mix3, rgba, hex, INK, PAPER, penStroke, drawPen, wash, ellipse, TAU } from './engine.js';
export { rng, n2, fbm, clamp, lerp, ss, spline, mix3, rgba, hex, INK, PAPER, penStroke, drawPen, wash, ellipse, TAU };
export const W = 1080, H = 1920;
export const G = { mono: false, t: 0, lw: 1, fade: 0, night: 0, pale: 0 };   // trạng thái vẽ chung của khung hiện tại
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const INKC = [84, 50, 44];   // nét nâu ấm ở các trang có màu
const HX = {};
export const hx = c => typeof c === 'string' ? (HX[c] ??= hex(c)) : c;
// Màu theo ánh nhìn: mono = xám giấy nhạt; night = ngả chàm
export function C(c) {
  c = hx(c);
  if (G.mono) { const L = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255; c = mix3([250, 246, 238], [104, 100, 106], Math.pow(clamp((.98 - L) * 1.12), 1.35) * .92); }
  else if (G.night) c = mix3(c, [c[0] * .42, c[1] * .5, c[2] * .78], G.night);
  if (G.pale && !G.mono) c = mix3(mix3(c, [188, 182, 172], G.pale * .55), [246, 240, 226], G.pale * .62);
  if (G.fade) c = mix3(c, PAPER, G.fade);
  return c;
}
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ez = (t, a, b) => ss(seg(t, a, b));                               // êm hai đầu
export const eo = (t, a, b) => 1 - Math.pow(1 - seg(t, a, b), 3);              // dừng êm
export const bump = (t, a, b) => { const u = seg(t, a, b); return Math.sin(Math.PI * ss(u)); };
export const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = ss((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
export const mixA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// ---- hạt giấy ----
function pn(x, y, p, s) { const r = rng, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), m = a => ((a % p) + p) % p; const h = (i, j) => { let n = Math.sin(m(i) * 127.1 + m(j) * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); }; const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function tile(n, f) { const c = cv(n, n), x = c.getContext('2d'), I = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = f(i / n, j / n), k = (j * n + i) * 4; I.data[k] = v[0]; I.data[k + 1] = v[1]; I.data[k + 2] = v[2]; I.data[k + 3] = v[3] ?? 255; } x.putImageData(I, 0, 0); return c; }
let GRAIN, PAPERIMG, TOOTH;
export function initPaper() {
  GRAIN = tile(384, (u, v) => { const a = pn(u * 4, v * 4, 4, 1) * .5 + pn(u * 11, v * 11, 11, 2) * .3 + pn(u * 70, v * 70, 70, 3) * .2; const g = 255 * (1 - .30 * clamp((a - .28) * 1.7)); return [g, g, g]; });
  TOOTH = tile(256, (u, v) => { const a = pn(u * 64, v * 64, 64, 5) * .55 + pn(u * 128, v * 24, 128, 6) * .0 + pn(u * 128, v * 128, 128, 7) * .45; const g = 255 * (1 - .045 * clamp((a - .3) * 1.8)); return [g, g, g * .995]; });
  const s = cv(270, 480), x = s.getContext('2d'), I = x.createImageData(270, 480);
  for (let j = 0; j < 480; j++) for (let i = 0; i < 270; i++) { const m = fbm(i * .012, j * .012, 4) * .6 + fbm(i * .05, j * .05, 9) * .4, g = 1 - .06 * (m - .4), k = (j * 270 + i) * 4; I.data[k] = 246 * g; I.data[k + 1] = 239 * g; I.data[k + 2] = 224 * g; I.data[k + 3] = 255; }
  x.putImageData(I, 0, 0);
  PAPERIMG = cv(W, H); const p = PAPERIMG.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(s, 0, 0, W, H);
}
export const paper = ctx => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(PAPERIMG, 0, 0); ctx.restore(); };
export const tooth = ctx => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = ctx.createPattern(TOOTH, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore(); };
export const paperImg = () => PAPERIMG;

// ---- đường ----
export function toPath(P, p = new Path2D()) { p.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) p.lineTo(P[i][0], P[i][1]); p.closePath(); return p; }
export const loop = (P, n = 7) => spline(P, n, true);
export const curve = (P, n = 7) => spline(P, n);
export const bbox = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, c, d]; };
// Một mảng màu nước trên hình khép kín: chừa giấy, lớp màu lệch nét, bóng lưỡi liềm, hạt màu, mép khô
export function paint(ctx, P, col, o = {}) {
  const c = C(col), path = toPath(P), [x0, y0, x1, y1] = bbox(P), w = x1 - x0, h = y1 - y0, m = Math.min(w, h);
  if (o.knock !== 0) { ctx.fillStyle = rgba(G.fade ? PAPER : PAPER, o.knock ?? 1); ctx.fill(path); }
  ctx.save(); ctx.clip(path);
  const off = o.off ?? Math.min(3, m * .05);
  ctx.save(); ctx.translate(off, off * .8); ctx.fillStyle = rgba(c, o.a ?? .94); ctx.fill(path); ctx.restore();
  if (o.light !== 0) { const g = ctx.createLinearGradient(x0, y0, x0 + w * .75, y1); g.addColorStop(0, `rgba(255,250,235,${o.light ?? .18})`); g.addColorStop(.6, 'rgba(255,250,235,0)'); ctx.fillStyle = g; ctx.fillRect(x0 - 5, y0 - 5, w + 10, h + 10); }
  const sh = o.sh ?? .24;
  if (sh > 0) {
    const k = o.k ?? m * .2, kx = o.kx ?? 1, ky = o.ky ?? .45, q = new Path2D(); q.rect(x0 - 60, y0 - 60, w + 120, h + 120);
    toPath(P.map(p => [p[0] - k * kx, p[1] - k * ky]), q);
    ctx.globalCompositeOperation = 'multiply'; const sc = C(G.mono ? [150, 146, 142] : mix3(c, [118, 70, 104], .55)); if (o.fadeIn) { const [a, b] = o.fadeIn, g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, rgba(sc, 0)); g.addColorStop(1, rgba(sc, sh * 1.5)); ctx.fillStyle = g; } else ctx.fillStyle = rgba(sc, sh * 1.5); ctx.fill(q, 'evenodd');
  }
  if (o.grain !== 0) { ctx.globalCompositeOperation = 'multiply'; ctx.save(); ctx.translate(o.ax ?? P[0][0], o.ay ?? P[0][1]); const z = o.gz ?? 1; ctx.scale(z, z); ctx.globalAlpha *= (o.grain ?? .8) * (G.mono ? .55 : .50); ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); const d = (Math.max(w, h) * 1.5 + 900) / z; ctx.fillRect(-d, -d, 2 * d, 2 * d); ctx.restore(); }
  if (o.pool !== 0 && m > 26) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(x0, y0, x0 + w * .25, y1), pc = mix3(c, [150, 70, 80], .22); g.addColorStop(0, rgba(pc, 0)); g.addColorStop(.55, rgba(pc, .04)); g.addColorStop(1, rgba(pc, G.mono ? .30 : .34)); ctx.fillStyle = g; ctx.fillRect(x0 - 5, y0 - 5, w + 10, h + 10); ctx.restore(); }
  if (o.rim !== 0) { ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = rgba(mix3(c, [90, 70, 60], .3), (o.rim ?? .4) * .95); ctx.lineWidth = o.rimW ?? Math.min(7, m * .06 + 1.5); ctx.stroke(path); }
  if (o.inside) { ctx.globalCompositeOperation = 'source-over'; o.inside(ctx); }
  ctx.restore();
}
// Nét mực: dải có đậm nhạt; run theo vị trí trên nét, thở rất chậm (không nhảy khung)
export function ink(ctx, P, w = 3, o = {}) {
  if (P.length < 2) return;
  const Q0 = o.raw ? P : spline(P, 7), S = [0]; for (let i = 1; i < Q0.length; i++) S.push(S[i - 1] + Math.hypot(Q0[i][0] - Q0[i - 1][0], Q0[i][1] - Q0[i - 1][1]));
  const L = S[S.length - 1]; if (L < 1) return;
  const n = clamp(Math.ceil(L / 9), 5, 110), seed = o.seed ?? 1, wob = o.wob ?? .9, u0 = o.from ?? 0, u1 = o.to ?? 1, A = [], B = [];
  let k = 1; const pt = u => { const s = clamp(u) * L; while (k > 1 && S[k - 1] > s) k--; while (k < S.length - 1 && S[k] < s) k++; const f = (s - S[k - 1]) / (S[k] - S[k - 1] || 1); return [lerp(Q0[k - 1][0], Q0[k][0], f), lerp(Q0[k - 1][1], Q0[k][1], f)]; };
  const R = []; for (let i = 0; i <= n; i++) R.push(pt(lerp(u0, u1, i / n)));
  const taper = o.taper ?? 1;
  for (let i = 0; i <= n; i++) {
    const a = R[Math.max(0, i - 1)], b = R[Math.min(n, i + 1)], u = lerp(u0, u1, i / n), v = i / n; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const d = (n2(u * 9 + seed * 3.7, 0, seed) - .5) * 2 * wob + (n2(u * 5 + seed, G.t * 1.6 + seed, 5) - .5) * .9;
    const ww = w * .5 * (.62 + .52 * n2(u * 2.3 + seed * .7, 3, seed + 9)) * 1.05 * (1 - taper * .72 * Math.pow(Math.abs(2 * v - 1), 3.2)) * (.78 + .5 * n2(u * 6 + seed * 1.3, 7, seed));
    const x = R[i][0] + nx * d, y = R[i][1] + ny * d; A.push([x + nx * ww, y + ny * ww]); B.push([x - nx * ww, y - ny * ww]);
  }
  ctx.fillStyle = rgba(G.fade ? mix3(o.col ? hx(o.col) : INK, PAPER, o.col ? 0 : G.fade) : hx(o.col ?? (G.mono ? INK : INKC)), o.alpha ?? .93); ctx.fill(toPath(A.concat(B.reverse())));
}
export const inkLoop = (ctx, P, w, o = {}) => ink(ctx, [...P, P[0], P[Math.min(2, P.length - 1)]], w, { raw: true, taper: .8, ...o });
// Ống mềm qua các khớp: trả hai mép và đa giác
export function tube(pts, wd, n = 9) {
  const Q = spline(pts, n), N = Q.length, m = pts.length - 1, L = [], R = [];
  for (let i = 0; i < N; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const u = i / (N - 1) * m, k = Math.min(m - 1, Math.floor(u)), w = lerp(wd[k], wd[k + 1], ss(u - k)); L.push([Q[i][0] + nx * w, Q[i][1] + ny * w]); R.push([Q[i][0] - nx * w, Q[i][1] - ny * w]); }
  const cap = (c, r, a0) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [c[0] + Math.cos(a0 + i * Math.PI / 5) * r, c[1] + Math.sin(a0 + i * Math.PI / 5) * r]);
  const e = Q[N - 1], p = Q[N - 2], ae = Math.atan2(e[1] - p[1], e[0] - p[0]), s = Q[0], q = Q[1], as = Math.atan2(q[1] - s[1], q[0] - s[0]);
  return { Q, L, R, poly: [...L, ...cap(e, wd[m], ae + Math.PI / 2).map((_, i, a) => { const t = ae + Math.PI / 2 - (i + 1) * Math.PI / 10; return [e[0] + Math.cos(t) * wd[m], e[1] + Math.sin(t) * wd[m]]; }), ...R.slice().reverse(), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const t = as - Math.PI / 2 - i * Math.PI / 10; return [s[0] + Math.cos(t) * wd[0], s[1] + Math.sin(t) * wd[0]]; })] };
}
export function blob(ctx, x, y, rx, ry, col, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx), c = C(col); g.addColorStop(0, rgba(c, a)); g.addColorStop(.55, rgba(c, a * .6)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx); ctx.restore(); }
export const shadow = (ctx, x, y, rx, ry, a = .28) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; blob(ctx, x, y, rx, ry, G.mono ? [150, 146, 142] : [112, 98, 128], a * 1.6); ctx.restore(); };
// Hơi nước: các dải mềm bay lên, liên tục theo thời gian
export function steam(ctx, x, y, h, t, o = {}) {
  const n = o.n ?? 3; ctx.save(); if (!G.mono) ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const P = [], sx = x + (i - (n - 1) / 2) * (o.gap ?? 60), hh = h * (.8 + .2 * Math.sin(i * 3)); for (let k = 0; k <= 12; k++) { const u = k / 12; P.push([sx + (Math.sin(u * 4.2 - t * 1.5 + i * 2.1) * 26 + Math.sin(u * 7.5 - t * 2.3 + i) * 9) * u * (o.amp ?? 1), y - u * hh]); }
    ctx.filter = `blur(${9 * (o.w ?? 1)}px)`; const T = tube(P, P.map((_, k) => (4 + 15 * Math.pow(Math.sin(Math.PI * Math.min(1, (k + .6) / 13)), .8) * (.5 + k / 12)) * (o.w ?? 1)), 3), g = ctx.createLinearGradient(0, y, 0, y - hh), al = .42 * (o.a ?? 1);
    for (const [p, k] of [[0, 0], [.14, 1], [.5, .72], [1, 0]]) g.addColorStop(p, `rgba(255,247,232,${al * k})`); ctx.fillStyle = g; ctx.fill(toPath(T.poly)); ctx.filter = 'none'; }
  ctx.restore();
}

// ---- nướng nền (LRU) ----
const CACHE = new Map();
export function bake(name, w, h, fn, max = 14) {
  const id = name + (G.mono ? '|m' : '|c'); if (CACHE.has(id)) { const c = CACHE.get(id); CACHE.delete(id); CACHE.set(id, c); return c; }
  const c = cv(w, h), x = c.getContext('2d'); const sv = { t: G.t, fade: G.fade, night: G.night }; G.t = 0; G.fade = 0; fn(x, w, h); Object.assign(G, sv); CACHE.set(id, c);
  while (CACHE.size > max) { const k = CACHE.keys().next().value; const d = CACHE.get(k); d.width = d.height = 1; CACHE.delete(k); }
  return c;
}
// cọ cho nền tĩnh
export const line = (x, pts, w = 2.4, o = {}) => drawPen(x, penStroke(pts, { w, wob: o.wob ?? 1.2, over: o.over ?? 5, gap: o.gap ?? .4, seed: o.seed ?? (((pts[0][0] * 7 + pts[0][1] * 13 + pts[1][0]) | 0) || 1), smooth: o.smooth }), 1, G.mono ? INK : INKC, (o.alpha ?? .9) * .72);
export const wsh = (x, poly, col, a = .55, o = {}) => wash(x, poly, C(col), { a, j: 5, layers: 3, edge: .35, dx: 3, dy: 2, seed: (poly[0][0] * 3 + poly[0][1]) | 0, ...o });
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export function poly(x, P, col, o = {}) { // khối: chừa giấy, tô, viền từng cạnh
  if (o.knock !== 0) { x.fillStyle = rgba(PAPER, 1); x.fill(toPath(P)); }
  if (col) wsh(x, P, col, o.a ?? .6, o.w);
  if (o.ink !== 0) for (let i = 0; i < P.length; i++) line(x, [P[i], P[(i + 1) % P.length]], o.ink ?? 2.6, { alpha: o.alpha });
}
export const box = (x, X, Y, w, h, col, o) => poly(x, rect(X, Y, w, h), col, o);
export function round(x, P, col, w = 3, o = {}) { const Q = o.raw ? P : loop(P); paint(x, Q, col, { k: 10, ...o }); if (w) inkLoop(x, Q, w, { seed: o.seed ?? 3 }); return Q; }

// ---- loang ----
let NZ; const MW = 270, MH = 480;
function noise() { if (!NZ) { NZ = new Float32Array(MW * MH); for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) NZ[j * MW + i] = (fbm(i * .011, j * .011, 17, 4) - .5) * 520 + (fbm(i * .06, j * .06, 23, 3) - .5) * 130; } return NZ; }
const mk = []; 
// trả canvas mặt nạ: alpha=1 nơi màu đã tới. r = bán kính (px) quanh nguồn src
export function bloomMask(src, r, soft = 26, slot = 0, band = 0) {
  const N = noise(), c = mk[slot] ??= cv(MW, MH), x = c.getContext('2d'), I = x.createImageData(MW, MH), D = I.data;
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { let d = 1e9; const X = i * 4 + 2, Y = j * 4 + 2; for (const s of src) d = Math.min(d, Math.hypot(X - s[0], (Y - s[1]) * (s[2] ?? 1)) - (s[3] ?? 0)); d += N[j * MW + i] * Math.min(1, r / 260); const e = r - d; let a = clamp(e / soft); a = a * a * (3 - 2 * a); if (band) a *= Math.exp(-Math.pow((e - soft) / band, 2)); D[(j * MW + i) * 4 + 3] = a * 255; }
  x.putImageData(I, 0, 0); return c;
}
const TMP = [];
export const tmp = i => (TMP[i] ??= cv(W, H));
// dán ảnh B lên ctx theo mặt nạ loang; viền sẫm ở mép ướt
export function bloomOver(ctx, B, src, r) {
  const m = tmp(8), x = m.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(bloomMask(src, r), 0, 0, W, H); x.globalCompositeOperation = 'source-in'; x.drawImage(B, 0, 0);
  ctx.drawImage(m, 0, 0);
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(bloomMask(src, r, 14, 1, 26), 0, 0, W, H); x.globalCompositeOperation = 'source-in'; x.drawImage(B, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .55; ctx.drawImage(m, 0, 0); ctx.restore();
}
// mép giấy loang quanh rìa trang
let VIG; export function vignette(ctx) {
  if (!VIG) { const s = cv(540, 960), x = s.getContext('2d'), I = x.createImageData(540, 960); for (let j = 0; j < 960; j++) for (let i = 0; i < 540; i++) { const X = i * 2, Y = j * 2, d = Math.min(X, W - X, Y * .8, (H - Y) * .75) + (fbm(X * .006, Y * .006, 31, 4) - .5) * 95 + (fbm(X * .05, Y * .05, 8, 2) - .5) * 26, a = 1 - ss(clamp((d - 12) / 16)), k = (j * 540 + i) * 4; I.data[k] = 245; I.data[k + 1] = 238; I.data[k + 2] = 223; I.data[k + 3] = a * 255; } x.putImageData(I, 0, 0); VIG = cv(W, H); const v = VIG.getContext('2d'); v.imageSmoothingQuality = 'high'; v.drawImage(s, 0, 0, W, H); }
  ctx.drawImage(VIG, 0, 0);
}

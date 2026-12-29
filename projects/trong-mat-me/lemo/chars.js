// Nhân vật: khớp 3D (xoay liên tục mọi góc) nhưng da áo dựng bằng đường cong mềm liền khối.
import { R3, ik } from './engine.js';
import { G, C, hx, clamp, lerp, ss, mix3, rgba, INK, PAPER, TAU, n2, spline, loop, curve, tube, paint, ink, inkLoop, toPath, ellipse, blob, bbox } from './core.js';
import { head } from './head.js';
export { head };
const { add3, sc3 } = R3;
const cos = Math.cos, sin = Math.sin;

// ---------- dáng người ----------
export const ADULT = { R: .080, sh: .094, hw: .046, hip: .515, T: .305, ua: .16, fa: .15, th: .245, sn: .235, tw: 1, lw: 1 };
export const WOMAN = { ...ADULT, R: .082, sh: .086, tw: .93, lw: .92, T: .295 };
export const KID = { R: .108, sh: .088, hw: .052, hip: .42, T: .315, ua: .135, fa: .12, th: .195, sn: .185, tw: 1.08, lw: 1.12 };
export const TOD = { R: .138, sh: .112, hw: .06, hip: .335, T: .34, ua: .12, fa: .105, th: .15, sn: .145, tw: 1.32, lw: 1.35 };
export const SKIN = '#f0c9a6', YEL = '#eeb01f';
export const mom = (age = 0, o = {}) => ({ B: WOMAN, skin: mix3(hx('#f2caa8'), hx('#e6bd9c'), age), hair: 'bun', hairC: mix3(hx('#43322b'), hx('#b9b2ad'), Math.pow(age, 1.4)), age, top: '#bd7f72', pants: '#6a5a5c', shoe: '#8a6a55', collar: 'lapel', dots: 1, coat: .16, ...o });
export const ban = (o = {}) => ({ B: ADULT, skin: SKIN, hair: 'short', hairC: '#3f302a', top: YEL, pants: '#5f6b80', shoe: '#6b5146', collar: 'hood', coat: .2, thick: 1.05, ...o, ...(G.mono ? { top: '#f6ecd6', pants: '#b9b6b4' } : {}) });
const TOPS = ['#8f9aa8', '#a58f86', '#7f8f86', '#9b8aa0', '#b0a08a', '#6f7a8c', '#a6b0b8', '#8d7f78'];
export const other = i => ({ blush: .12, B: i % 3 ? ADULT : WOMAN, skin: ['#ecc6a4', '#dcb08c', '#f0cdb0'][i % 3], hair: ['man', 'long', 'man', 'bunhi', 'man', 'man', 'long'][i % 7], hairC: ['#4a3b34', '#5b463a', '#6a605a', '#3a302c'][i % 4], top: TOPS[i % 8], pants: ['#5e5f68', '#6d625c', '#555c6a'][i % 3], shoe: '#4d4642', collar: ['shirt', 'round', 'suit'][i % 3], coat: [.13, .28, .2][i % 3], thick: 1 + (i % 3) * .07, bag: i % 2 });

// ---------- bàn tay ----------
// ngón: a góc gốc, c độ cong, l độ dài. +y là phía ngón cái (side=1)
const HP = {
  relax: { f: [[.10, .28, .92], [.02, .32, .95], [-.06, .38, .93], [-.16, .44, .88]], t: [.62, -.35, .92] },
  open: { f: [[.26, .02, 1], [.07, .0, 1.03], [-.12, .02, 1], [-.34, .04, .95]], t: [.95, -.1, 1] },
  flat: { f: [[.07, .06, 1], [.02, .05, 1.02], [-.03, .05, 1], [-.09, .06, .96]], t: [.42, -.22, .95] },
  point: { f: [[.04, .06, 1.05], [-.02, 1.25, .8], [-.05, 1.35, .78], [-.10, 1.4, .74]], t: [.42, -.75, .85] },
  grip: { f: [[.22, .98, .84], [.12, 1.08, .86], [.0, 1.14, .84], [-.10, 1.18, .8]], t: [.72, -.72, .95] },
  hold: { f: [[.30, .50, .78], [.18, .55, .82], [.06, .58, .82], [-.06, .62, .78]], t: [.95, -.55, .95] },
};
export const handPose = p => typeof p === 'string' ? HP[p] : p;
export const mixHand = (a, b, u) => { a = handPose(a); b = handPose(b); const m = (p, q) => p.map((v, i) => lerp(v, q[i], u)); return { f: a.f.map((v, i) => m(v, b.f[i])), t: m(a.t, b.t) }; };
export function hand(ctx, x, y, ang, s, o = {}) {
  const p = handPose(o.pose ?? 'relax'), side = o.side ?? 1, skin = o.skin ?? SKIN, lw = o.lw ?? 3, wd = o.fat ?? 1, sx = o.wide ?? 1;
  const M = ([u, v]) => { v *= side * sx; return [x + s * (u * cos(ang) - v * sin(ang)), y + s * (u * sin(ang) + v * cos(ang))]; };
  const by = [.155, .055, -.05, -.145], bx = [.47, .50, .485, .44], len = [.40, .45, .42, .33], w0 = .060 * wd;
  const fing = i => { let [a, c, l] = p.f[i], P = [[bx[i] - .12, by[i] * .92], [bx[i], by[i]]], [px, py] = P[1]; const L = len[i] * l * (o.flen ?? 1); a -= 0; [.46, .30, .24].forEach((k, j) => { a -= c * [.45, 1.0, .75][j]; const fx = o.flex ? cos((Array.isArray(o.flex) ? o.flex[i] : o.flex) * [1.45, 2.75, 3.0][j]) : 1; px += cos(a) * L * k * fx; py += sin(a) * L * k * fx; P.push([px + (o.flex ? j * .004 : 0), py]); }); return P; };
  const thumb = () => { let [a, c, l] = p.t, P = [[.12, .10], [.26, .20 * (.7 + .3 * wd)]], [px, py] = P[1]; [.21, .15].forEach((k, j) => { px += cos(a) * k * l; py += sin(a) * k * l; P.push([px, py]); a += c; }); return P; };
  const W5 = [w0 * 1.05, w0 * 1.1, w0, w0 * .92, w0 * .74], draw = (P, W, seed, nail) => { const T = tube(P.map(M), W.map(v => v * s), 5); paint(ctx, T.poly, skin, { k: s * w0 * .5, gz: .5, rim: .28, light: .2, sh: .2, off: 0, ax: x, ay: y }); const n = T.L.length, cut = o.cut ?? .3; ink(ctx, [...T.L.slice(Math.floor(n * cut)), ...T.poly.slice(n, n + 9), ...T.R.slice(Math.floor(n * cut)).reverse()], lw, { raw: true, seed, wob: .4, taper: .9 });
    if (s > 130 && nail !== false && o.nails !== false) { const e = T.Q[T.Q.length - 1], q = T.Q[T.Q.length - 4], an = Math.atan2(e[1] - q[1], e[0] - q[0]); const N = ellipse(0, 0, s * w0 * .72, s * w0 * .52, 12).map(([a, b]) => [e[0] - cos(an) * s * .012 + a * cos(an) - b * sin(an), e[1] - sin(an) * s * .012 + a * sin(an) + b * cos(an)]); ctx.fillStyle = rgba(C('#f8dccb'), .8); ctx.fill(toPath(N)); inkLoop(ctx, N, lw * .45, { alpha: .5, seed: seed + 3, wob: .1 });
      const m = T.Q[Math.floor(T.Q.length * .58)], m2 = T.Q[Math.floor(T.Q.length * .58) + 1], a2 = Math.atan2(m2[1] - m[1], m2[0] - m[0]) + Math.PI / 2, hw = s * w0 * .5; ink(ctx, [[m[0] - cos(a2) * hw, m[1] - sin(a2) * hw], [m[0] + cos(a2 - .4) * 2, m[1] + sin(a2 - .4) * 2], [m[0] + cos(a2) * hw, m[1] + sin(a2) * hw]], lw * .45, { alpha: .45, seed: seed + 4, wob: .2 }); } };
  const RET = { M, tip: i => { const P = i < 0 ? thumb() : fing(i); return M(P[P.length - 1]); }, base: i => M([bx[i], by[i]]) }; if (o.dry) return RET;
  if (o.fingersOnly) { for (const i of [3, 2, 1, 0]) { const P = fing(i), dx = cos(p.f[i][0]), dy = sin(p.f[i][0]), q = P.slice(1).map(v => (v[0] - bx[i]) * dx + (v[1] - by[i]) * dy), hi = Math.max(...q, .045), lo = Math.min(...q); draw([hi, lerp(hi, lo, .33), lerp(hi, lo, .66), lo].map(u => [bx[i] + dx * u, by[i] + dy * u]), [w0 * lerp(.76, .98, clamp(o.flex * 1.6)), w0 * lerp(.95, 1.08, clamp(o.flex * 1.6)), w0 * 1.06, w0 * 1.02], 81 + i, false); } draw(thumb(), [w0 * 1.6, w0 * 1.35, w0 * 1.08, w0 * .85], 91, false); return RET; }
  if (o.thumbFirst && !o.noThumb) draw(thumb(), [w0 * 1.7, w0 * 1.35, w0 * 1.08, w0 * .85], 91);
  for (const i of (o.order ?? [3, 2, 1, 0])) if (!(o.skip ?? []).includes(i)) draw(fing(i), W5, 81 + i);
  // lòng bàn tay phủ gốc ngón, không viền ở phía ngón
  const pl = loop([[-.10, .088], [.08, .115], [.28, .19], [.46, .195], [.545, .11], [.56, .0], [.53, -.11], [.44, -.19], [.24, -.175], [.06, -.12], [-.10, -.088]].map(([a, b]) => M([a, b * (.75 + .25 * wd)])), 6);
  paint(ctx, pl, skin, { k: s * .05, gz: .6, rim: 0, sh: .16, light: .15, off: 0, ax: x, ay: y });
  const E = [[-.10, -.088], [.06, -.12], [.24, -.175], [.42, -.195]].map(([a, b]) => M([a, b * (.75 + .25 * wd)])), F = [[-.10, .088], [.08, .115], [.20, .15]].map(([a, b]) => M([a, b * (.75 + .25 * wd)]));
  ink(ctx, E, lw, { seed: 95, wob: .4 }); ink(ctx, F, lw, { seed: 96, wob: .4 }); ink(ctx, [M([.44, .195]), M([.36, .195])], lw * .8, { seed: 98, wob: .2 });
  if (s > 90) for (const i of [0, 1, 2, 3]) ink(ctx, [M([bx[i] + .035, by[i] - .035]), M([bx[i] + .05, by[i]]), M([bx[i] + .035, by[i] + .035])], lw * .5, { alpha: .45, seed: 99 + i, wob: .2 });
  if (!o.thumbFirst && !o.noThumb) draw(thumb(), [w0 * 1.6, w0 * 1.35, w0 * 1.08, w0 * .85], 91);
  return RET;
}

// ---------- bước đi: bàn chân ghim đất theo quãng đường d (đơn vị chiều cao) ----------
export function walk(d, st = .3, k = 1) {
  const f = off => { const p = (((d / (2 * st) + off) % 1) + 1) % 1; if (p < .6) return [lerp(.6, -.6, p / .6) * st, 0, p < .1 ? lerp(-.3, 0, p / .1) : p > .42 ? lerp(0, .75, (p - .42) / .18) : 0]; const q = (p - .6) / .4, e = q * q * (3 - 2 * q); return [lerp(-.6, .6, e) * st, .075 * sin(Math.PI * q) * Math.min(1, st / .3), lerp(.75, -.3, e)]; };
  const a = f(0), b = f(.5), ph = d / (2 * st) * TAU;
  return { l: [a[0] * k, a[1] * k, a[2] * k], r: [b[0] * k, b[1] * k, b[2] * k], bob: k * .010 * cos(ph * 2 + .6), swing: k * cos(ph - .55), sway: k * sin(ph - .3) * .010 };
}
// vẽ ống tay trên lớp riêng rồi làm tan phần đầu vai, để tay liền vào thân không lộ đĩa tròn
let ARM; const melt = (ctx, c, r, on, fn, TP, out) => { if (!on) return fn(ctx); const W0 = ctx.canvas.width, H0 = ctx.canvas.height; if (!ARM) ARM = document.createElement('canvas'); if (ARM.width < W0 || ARM.height < H0) { ARM.width = Math.max(ARM.width, W0); ARM.height = Math.max(ARM.height, H0); } const x = ARM.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, ARM.width, ARM.height); x.setTransform(ctx.getTransform()); fn(x); x.globalCompositeOperation = 'destination-out'; const g = x.createRadialGradient(c[0], c[1], r * .5, c[0], c[1], r * 1.3); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; const er = () => x.fillRect(c[0] - r * 1.4, c[1] - r * 1.4, r * 2.8, r * 2.8); if (TP) { x.save(); x.clip(toPath(TP)); er(); x.restore(); } if (out > 0 || !TP) { x.globalAlpha = TP ? out : 1; er(); x.globalAlpha = 1; } ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ARM, 0, 0, W0, H0, 0, 0, W0, H0); ctx.restore(); };
const noCap = T => [...T.L, ...T.R.slice().reverse(), ...T.poly.slice(-9)];
const resamp = P => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = o[o.length - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 9)); for (let k = 1; k <= n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } return o; };
// ---------- toàn thân ----------
export function proj(o) { const yaw = o.yaw ?? 0, p = o.pitch ?? 0, S = o.S, cy = cos(yaw), sy = sin(yaw), cp = cos(p), sp = sin(p); const f = ([X, Y, Z]) => { const a = X * cy + Z * sy, b = Z * cy - X * sy; return [o.x + a * S, o.y - (Y * cp - b * sp) * S, b * cp + Y * sp]; };
  // điểm màn hình (sx,sy) ở độ sâu z (thân) → toạ độ thân
  f.inv = (sx, sy2, zb) => { const a = (sx - o.x) / S, v = (o.y - sy2) / S, b = zb; const Y = (v + b * sp) / cp; return [a * cy - b * sy, Y, a * sy + b * cy]; }; return f; }
export function skel(o) {
  const B = o.look.B, pr = proj(o), w = o.walk, sit = o.sit ?? 0, J = { pr };
  const hipY = (o.hipY ?? (w ? B.hip - .012 : B.hip)) + (w?.bob ?? 0), pel = [(o.hipX ?? 0) + (w?.sway ?? 0), hipY, o.hipZ ?? 0];
  const lean = o.lean ?? (w ? .05 : 0), side = o.side ?? 0, tw = (o.twist ?? 0) + (w ? -.10 * w.swing : 0), br = .004 * sin(G.t * 1.9 + (o.seed ?? 0));
  const dir = (l, s) => [sin(s) * cos(l), cos(l) * cos(s), sin(l)];
  const chest = add3(pel, sc3(dir(lean * .7, side * .7), B.T * .55)), neck = add3(chest, sc3(dir(lean * 1.25, side * 1.2), B.T * .45 + br));
  const u1 = dir(lean * 1.25, side * 1.2), sx = [cos(tw), -sin(side * 1.2), -sin(tw)], sc = add3(neck, sc3(u1, -.052));
  J.pel = pel; J.chest = chest; J.neck = neck; J.tw = tw; J.lean = lean;
  const shr = o.shrug ?? 0; J.sL = add3(add3(sc, sc3(sx, B.sh)), [0, shr * .03, 0]); J.sR = add3(add3(sc, sc3(sx, -B.sh)), [0, shr * .03, 0]);
  const hd = dir(lean * .8 + (o.neckF ?? .12), side + (o.headRoll ?? 0) * .4); J.head = add3(neck, add3(sc3(hd, .006 * (B.R < .09 ? 1 : 0) + B.R * .98), [0, 0, .012]));
  const H = (s, k) => { const h = o[k]; const S0 = s > 0 ? J.sL : J.sR; let T; if (h?.scr) { T = pr.inv(h.scr[0], h.scr[1], h.z ?? .1); } else if (h?.p) T = h.p; else { const sw = w ? w.swing * s : 0; T = [S0[0] + s * .045, S0[1] - (B.ua + B.fa) * (.965 - .03 * Math.abs(sw)), S0[2] + .03 - sw * .13 * (o.armK ?? 1)]; } return ik(S0, T, B.ua, B.fa, h?.pole ?? [s * .5, -.6, -.8]); };
  [J.eL, J.hL] = H(1, 'hl'); [J.eR, J.hR] = H(-1, 'hr');
  const Fo = (s, k, wk) => { const f = o[k], hj = [pel[0] + s * B.hw, pel[1] - .01, pel[2]], A = f ? f : [s * B.hw * .9, .042 + (wk?.[1] ?? 0), (wk?.[0] ?? 0)]; const pit = f ? (f[3] ?? 0) : (wk?.[2] ?? 0); const P = [A[0], A[1] + (pit > 0 ? sin(pit) * .05 : 0), A[2] + (pit > 0 ? (1 - cos(pit)) * .06 : 0)]; const [kn, an] = ik(hj, P, B.th, B.sn, o.knee?.[s > 0 ? 0 : 1] ?? [s * .12, .05, 1]); return [hj, kn, an, pit]; };
  J.lL = Fo(1, 'fl', w?.l); J.lR = Fo(-1, 'fr', w?.r); return J;
}
export function fig(ctx, o) {
  const K = o.look, B = K.B, S = o.S, J = skel(o), pr = J.pr, yaw = o.yaw ?? 0, pit = o.pitch ?? 0, lw = o.lw ?? clamp(S * .0032, 1.5, 5.2), th = K.thick ?? 1, facing = cos(yaw);
  const P2 = p => { const q = pr(p); return [q[0], q[1]]; };
  const ax = pr(J.pel);
  const leg = (L, s) => { if (o.noLegs) return; const [h, k, a, fp] = L, w = B.lw * (K.wide ?? 1), kid = B.R > .1;
    // giày
    const cf = cos(fp), sf = sin(fp), q = (y, z) => P2([a[0] + s * z * .12, a[1] + y * cf - z * sf, a[2] + z * cf + y * sf]), F = B.R > .1 ? .8 : 1;
    const T = tube([q(-.012, -.030 * F), q(-.016, .02 * F), q(-.021, .050 * F), q(-.027, .080 * F)], [.023 * S * w, .025 * S * w, .023 * S * w, .014 * S * w], 5); if (!K.barefoot || true) { paint(ctx, T.poly, K.barefoot ? K.skin : K.shoe, { k: S * .01, ax: ax[0], ay: ax[1] }); inkLoop(ctx, T.poly, lw * .8, { seed: 101 + s }); }
    const pts = [P2(h), P2(k), P2(a)], wd = [.053, .040, .031].map(v => v * S * w * (K.legs ?? 1)); const M = (p, q2, u) => [lerp(p[0], q2[0], u), lerp(p[1], q2[1], u)];
    const U = tube([pts[0], M(pts[0], pts[1], .55), M(pts[1], pts[0], .06), M(pts[1], pts[2], .5), pts[2]], [wd[0], wd[0] * .95, wd[1], wd[1] * .92, wd[2]], 6);
    paint(ctx, U.poly, K.pants, { k: S * .018, ax: ax[0], ay: ax[1] }); ink(ctx, U.L, lw, { raw: true, seed: 103 + s, taper: .6 }); ink(ctx, U.R, lw, { raw: true, seed: 107 + s, taper: .6 }); const n = U.L.length; ink(ctx, [U.L[n - 1], [(U.L[n - 1][0] + U.R[n - 1][0]) / 2, (U.L[n - 1][1] + U.R[n - 1][1]) / 2 + S * .004], U.R[n - 1]], lw * .8, { seed: 109 });
    if (S > 420) { const kq = pts[1]; ink(ctx, [M(U.R[Math.floor(n * .46)], kq, .1), M(U.R[Math.floor(n * .5)], kq, .7)], lw * .5, { alpha: .6, seed: 111 }); ink(ctx, [M(U.L[Math.floor(n * .54)], kq, .1), M(U.L[Math.floor(n * .52)], kq, .6)], lw * .5, { alpha: .6, seed: 112 }); } };
  // thân áo: các lát cắt e-líp dọc sống lưng → đường viền mềm
  const coat = K.coat ?? .15, tw = B.tw * th, sec = [[1.0, .034, .034], [.965, .050, .042], [.925, .072, .050], [.865, B.sh * .97 / B.tw, .060], [.77, B.sh * 1.04 / B.tw, .068], [.62, .089, .066], [.38, .080, .060], [.10, .090, .066], [-coat * .55, .098, .070], [-coat, .103 + (K.flare ?? 0), .078 + (K.flare ?? 0) * .7]];
  const spine = u => { if (u >= .55) { const f = (u - .55) / .45; return J.chest.map((v, i) => lerp(v, J.neck[i], f)); } if (u >= 0) { const f = u / .55; return J.pel.map((v, i) => lerp(v, J.chest[i], f)); } const d = o.coatDir ?? [0, -1, 0]; return J.pel.map((v, i) => v - u * d[i] * B.T); };
  let TP = null; const inT = p => { let c = false; for (let i = 0, j = TP.length - 1; i < TP.length; j = i++) { const a = TP[i], b = TP[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const SEC = sec.map(([u, a, b]) => { const y2 = yaw + (u > .3 ? J.tw : J.tw * u / .3), c = pr(spine(u)), up = pr(spine(Math.min(1, u + .06))), dn = pr(spine(u - .06)); let tx = up[0] - dn[0], ty = up[1] - dn[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const e = Math.hypot(a * cos(y2), b * sin(y2)) * tw * S; const shift = sin(y2) * (u > .5 ? .012 : .0) * S; return { u, c: [c[0] + shift, c[1]], n: [-ty, tx], e, y2, a: a * tw, b: b * tw }; });
  const at = (u, lon, out = 1) => { let i = 0; while (i < SEC.length - 2 && SEC[i + 1].u > u) i++; const A = SEC[i], D = SEC[i + 1], f = clamp((A.u - u) / (A.u - D.u)), L = (p, q) => lerp(p, q, f), y2 = L(A.y2, D.y2), v = (L(A.a, D.a) * sin(lon) * cos(y2) + L(A.b, D.b) * cos(lon) * sin(y2)) * S * out; const nx = L(A.n[0], D.n[0]), ny = L(A.n[1], D.n[1]); return [L(A.c[0], D.c[0]) + nx * v, L(A.c[1], D.c[1]) + ny * v + cos(lon + y2) * sin(pit) * .07 * S, cos(lon + y2)]; };
  const torso = () => {
    const Lf = SEC.map(s => [s.c[0] - s.n[0] * s.e, s.c[1] - s.n[1] * s.e]), Rt = SEC.map(s => [s.c[0] + s.n[0] * s.e, s.c[1] + s.n[1] * s.e]), h = SEC[SEC.length - 1], hem = [-.5, 0, .5].map(v => [h.c[0] + h.n[0] * h.e * v, h.c[1] + h.n[1] * h.e * v + (.012 + .06 * Math.max(0, sin(pit))) * S * (1 - v * v)]);
    const A = spline(Lf, 6), D = spline(Rt, 6), Hm = spline([Lf[Lf.length - 1], ...hem, Rt[Rt.length - 1]], 5), Pp = [...A, ...Hm, ...D.slice().reverse()]; TP = Pp;
    paint(ctx, Pp, K.top, { k: S * .026, light: .10, rim: .25, off: 0, ax: ax[0], ay: ax[1], inside: x => { if (K.dots && S > 380) { const c = C('#f3ddd0'); for (let i = 0; i < 10; i++) for (let j = 0; j < 12; j++) { const q = at(.9 - i * .115, j / 12 * TAU + (i % 2) * .26); if (q[2] < .12) continue; x.fillStyle = rgba(c, .75); x.beginPath(); x.ellipse(q[0], q[1], S * .0036 * (.4 + .6 * q[2]), S * .0036, 0, 0, TAU); x.fill(); } } o.torsoInside?.(x, at); } });
    ink(ctx, A, lw * 1.1, { raw: true, seed: 121, taper: .5 }); ink(ctx, D, lw * 1.1, { raw: true, seed: 122, taper: .5 }); ink(ctx, Hm, lw, { raw: true, seed: 123, taper: .3 });
    if (S > 260 && facing > .2) { const F = (a, l) => { const q = at(a, l); return [q[0], q[1]]; }; if (K.collar !== 'hood' || true) { if (K.collar !== 'round' || K.dots) { ink(ctx, [F(.93, .0), F(.6, .02), F(.25, .0), F(-coat * .98, .02)], lw * .6, { seed: 125, alpha: .75 }); if (S > 420) for (let i = 0; i < 5; i++) { const q = F(.8 - i * .19, .12); ctx.fillStyle = rgba(G.fade ? mix3(INK, PAPER, G.fade) : INK, .8); ctx.beginPath(); ctx.arc(q[0], q[1], S * .0042, 0, TAU); ctx.fill(); } } } }
    if (S > 380) for (const s of [-1, 1]) { const q = (a, l) => at(a, l), f = [q(.36, s * 1.15), q(.33, s * .75), q(.30, s * .4)], g = [q(.24, s * 1.2), q(.20, s * .9), q(.17, s * .66)]; if (f[1][2] > .1) ink(ctx, f.map(p => [p[0], p[1]]), lw * .55, { seed: 127 + s, alpha: .55 }); if (g[1][2] > .1) ink(ctx, g.map(p => [p[0], p[1]]), lw * .5, { seed: 129 + s, alpha: .5 }); }
    if (S > 260 && facing < -.2) { const q = (a, l) => at(a, l); ink(ctx, [q(.84, Math.PI), q(.55, Math.PI + .03), q(.2, Math.PI)].map(p => [p[0], p[1]]), lw * .45, { seed: 131, alpha: .4 }); }
  };
  const neck = () => { const a = P2(add3(J.neck, [0, -.004, .004 * Math.abs(sin(yaw))])), hC = P2(J.head), w = B.R * .40 * S, T = tube([a, [lerp(a[0], hC[0], .5), lerp(a[1], hC[1], .5)], hC], [w * 1.12, w * .94, w * .92], 6); paint(ctx, T.poly.slice(0, -9), mix3(hx(K.skin), [200, 118, 104], .14), { k: S * .014, rim: 0, off: 0, light: 0, grain: 0, sh: .30, ky: -.9, kx: .2 }); ink(ctx, T.L.slice(0, 10), lw * .8, { raw: true, seed: 133 }); ink(ctx, T.R.slice(0, 10), lw * .8, { raw: true, seed: 134 }); };
  const collar = front => {
    const ring = (u, k, l0, l1, n = 7) => [...Array(n)].map((_, i) => { const q = at(u, lerp(l0, l1, i / (n - 1)), k); return [q[0], q[1]]; }); const t = K.collar;
    if (t === 'hood') { const back = facing < 0; const cc = pr(add3(J.neck, [0, -.004, back ? -.03 : -.012])), w = S * B.sh * .70 * (.72 + .28 * Math.abs(facing)), h = S * .025; if (front) { // mũ áo ôm cổ
        const sd = sin(yaw) * S * .022, Q = back ? loop([[cc[0] - w, cc[1] - h * .5], [cc[0] - w * .5, cc[1] - h * 1.1], [cc[0] + w * .5, cc[1] - h * 1.1], [cc[0] + w, cc[1] - h * .5], [cc[0] + w * .75, cc[1] + h * 1.6], [cc[0] - sd, cc[1] + h * 3.1], [cc[0] - w * .75, cc[1] + h * 1.6]]) : loop([[cc[0] - w * .86 - sd, cc[1] - h * .30], [cc[0] - w * .5 + sd, cc[1] + h * .28], [cc[0] + sd * 1.6, cc[1] + h * .78], [cc[0] + w * .5 + sd, cc[1] + h * .28], [cc[0] + w * .86 - sd, cc[1] - h * .30], [cc[0] + w * 1.02 - sd * .6, cc[1] + h * .25], [cc[0] + w * .84, cc[1] + h * 1.15], [cc[0] + w * .4 + sd, cc[1] + h * 1.95], [cc[0] + sd * 1.8, cc[1] + h * 2.25], [cc[0] - w * .4 + sd, cc[1] + h * 1.95], [cc[0] - w * .84, cc[1] + h * 1.15], [cc[0] - w * 1.02 - sd * .6, cc[1] + h * .25]]);
        paint(ctx, Q, K.top, { k: S * .012, ax: ax[0], ay: ax[1] }); inkLoop(ctx, Q, lw * .85, { seed: 141 }); if (!back && S > 420) for (const s of [-1, 1]) { ink(ctx, [[cc[0] + s * w * .22 + sd * 1.6, cc[1] + h * 1.9], [cc[0] + s * w * .26 + sd * 1.6, cc[1] + h * 3.4], [cc[0] + s * w * .2 + sd * 1.6, cc[1] + h * 4.8]], lw * .8, { seed: 143 + s }); } } }
    else if (front) { if (facing > -.1) { if (t === 'lapel') { const f = (a, l, k = 1) => { const q = at(a, l, k); return [q[0], q[1]]; }, V = [f(1.0, -1.2, 1.05), f(.97, -.5, 1.05), f(.86, .0), f(.97, .5, 1.05), f(1.0, 1.2, 1.05)]; paint(ctx, V, mix3(hx(K.skin), [200, 118, 104], .14), { pool: 0, k: S * .008, rim: 0, off: 0, light: 0, sh: 0, knock: 0, a: 1, grain: 0 }); for (const s of [-1, 1]) { const Q = [...curve([f(1.012, s * 1.75, 1.22), f(1.0, s * .85, 1.24), f(.85, s * .02, 1.0)], 6), ...curve([f(.85, s * .02), f(.80, s * .42), f(.835, s * .80)], 5), ...curve([f(.835, s * .80), f(.93, s * 1.25, 1.02), f(1.012, s * 1.75, 1.22)], 5)]; paint(ctx, Q, mix3(hx(K.top), [255, 238, 226], .62), { k: S * .005, off: 0, light: 0, rim: .1 }); inkLoop(ctx, Q, lw * .75, { seed: 145 + s }); } }
      else if (t === 'shirt' || t === 'suit') for (const s of [-1, 1]) { const Q = loop([at(1.0, s * 1.2, 1.15), at(.985, s * .4, 1.2), at(.92, s * .06, 1), at(.86, s * .5, .8), at(.93, s * 1.0, 1.05)].map(p => [p[0], p[1]]), 4); paint(ctx, Q, t === 'suit' ? '#e9e4da' : K.top, { k: 3 }); inkLoop(ctx, Q, lw * .6, { seed: 145 + s }); } else { const q = ring(.972, 1.12, -1.62, 1.62, 9), T = tube(q.map((p, i) => [p[0], p[1] + S * .016 * (1 - ((i - 4) / 4) ** 2)]), q.map(() => S * .0125), 5); paint(ctx, T.poly, mix3(hx(K.top), [255, 240, 230], .28), { k: S * .004, ax: ax[0], ay: ax[1], off: 0 }); inkLoop(ctx, T.poly, lw * .75, { seed: 147 }); } } else { const q = ring(.978, 1.1, Math.PI - 1.4, Math.PI + 1.4, 9), T = tube(q.map((p, i) => [p[0], p[1] - S * .006 * (1 - ((i - 4) / 4) ** 2)]), q.map(() => S * .014), 5); paint(ctx, T.poly, mix3(hx(K.top), [255, 240, 230], .28), { k: S * .004, ax: ax[0], ay: ax[1], off: 0 }); inkLoop(ctx, T.poly, lw * .75, { seed: 148 }); } }
  };
  const arm = (s) => {
    const A = s > 0 ? J.sL : J.sR, E = s > 0 ? J.eL : J.eR, Hd = s > 0 ? J.hL : J.hR, h = o[s > 0 ? 'hl' : 'hr'] ?? {}, a = P2(A), e = P2(E), d = P2(Hd), kid = B.R > .1, w = [.0290, .0295, .0265, .0250, .0240].map(v => v * S * th * (kid ? 1.12 : 1) * (K.arm ?? 1));
    const M = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], pts = [a, M(a, e, .5), M(e, M(a, d, .5), .1), M(e, d, .5), M(e, d, .93)]; const cc = P2(J.chest); pts[0] = [lerp(a[0], cc[0], .20), lerp(a[1], cc[1], .10) + S * .020]; const fold = ((a[0] - e[0]) * (d[0] - e[0]) + (a[1] - e[1]) * (d[1] - e[1])) / ((Math.hypot(a[0] - e[0], a[1] - e[1]) * Math.hypot(d[0] - e[0], d[1] - e[1])) || 1), T = tube(pts, w, 6), n = T.L.length;
    const fa0 = Math.atan2(d[1] - e[1], d[0] - e[0]), ang = h.angf ? h.angf(fa0) : h.ang ?? fa0 + (h.dang ?? 0), hs = S * .090 * (kid ? .92 : 1) * (h.size ?? 1), side = h.side ?? (s * (facing >= 0 ? 1 : -1));
    const wr = M(e, d, .97);
    const HO = { pose: h.pose ?? 'relax', side, skin: K.skin, lw: Math.max(1.2, lw * .8), fat: kid ? 1.3 : 1.08, thumbFirst: h.thumbFirst, skip: h.skip, wide: h.wide ?? .86, nails: h.nails, noThumb: h.noThumb }, info = { wr, ang, hs, HO };
    if (!h.hTop) h.under?.(ctx, d, ang, J);
    if (!h.noHand && !h.hTop) { if (K.short) { const F = tube([M(e, d, 0), M(e, d, .5), d], [w[2] * .72, w[3] * .7, w[4] * .66], 5); paint(ctx, F.poly, K.skin, { k: S * .01 }); ink(ctx, F.L, lw * .8, { raw: true, seed: 151 }); ink(ctx, F.R, lw * .8, { raw: true, seed: 152 }); }
      hand(ctx, wr[0], wr[1], ang, hs, { pose: h.pose ?? 'relax', side, skin: K.skin, lw: Math.max(1.2, lw * .8), fat: kid ? 1.3 : 1.08, thumbFirst: h.thumbFirst, skip: h.skip, wide: h.wide ?? .86, nails: h.nails }); }
    h.over?.(ctx, d, ang, J);
    const dots = (Tb, u0, u1, ctx) => { if (!K.dots || S <= 380) return; const N = Tb.L.length - 1; ctx.fillStyle = rgba(C('#f3ddd0'), .75); for (let i = 0; i < 7; i++) for (const v of i % 2 ? [-.55, .55] : [0]) { const u = (i + .5) / 7; if (u < u0 || u > u1) continue; const k = Math.min(N - 1, Math.floor(u * N)), f = u * N - k, l = M(Tb.L[k], Tb.L[k + 1], f), r = M(Tb.R[k], Tb.R[k + 1], f), p = M(l, r, .5 + v * .5); ctx.beginPath(); ctx.arc(p[0], p[1], S * .0036, 0, TAU); ctx.fill(); } };
    if (fold > .05) { // khuỷu gập gắt: hai ống nối ở khuỷu tròn, viền chỉ ở mép ngoài khối
      const po = { k: S * .014, ax: ax[0], ay: ax[1], rim: 0, off: 0, light: 0, pool: 0, ky: .1, knock: 0, a: 1, sh: .13 }, UA = tube([pts[0], M(a, e, .5), e], [w[0], w[1], w[2] * .93], 8), FA = tube([e, M(e, d, .5), M(e, d, .93)], [w[2] * 1.05, w[3], w[4]], 8), ins = (p, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const a = Q[i], b = Q[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const runs = (Pl, hide, sd, al = .93) => { let R = []; const fl = () => { if (R.length > 2) ink(ctx, R, lw, { raw: true, seed: sd, taper: .35, alpha: al }); R = []; }; for (const p of Pl) hide(p) ? fl() : R.push(p); fl(); };
       const rt = p => TP && inT(p) && Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) < w[0] * 1.7; const sm = resamp([...UA.poly, UA.poly[0]]); melt(ctx, pts[0], w[0], S > 380 && s * facing > -2, x => { paint(x, UA.poly, K.top, { ...po, sh: .24, fadeIn: [M(a, e, .1), M(a, e, .8)] }); dots(UA, .12, 1, x); }, TP, ss((.94 - Math.abs(facing)) / .08)); runs(sm, p => ins(p, FA.poly) || rt(p), 181); paint(ctx, noCap(FA), K.top, po); dots(FA, .1, .85, ctx); const fp = noCap(FA), sf = resamp([...fp, fp[0]]), k0 = sf.length >> 1, sg = [...sf.slice(k0), ...sf.slice(0, k0)]; runs(sg, p => ins(p, UA.poly), 182); runs(sg, p => !ins(p, UA.poly) || Math.hypot(p[0] - e[0], p[1] - e[1]) < w[2] * 1.5, 183, .9 * clamp((fold - .05) * 5));
      if (S > 380) { const c = M(e, d, .80), an = Math.atan2(d[1] - e[1], d[0] - e[0]) + Math.PI / 2, r = w[4] * .95; ink(ctx, [[c[0] - Math.cos(an) * r, c[1] - Math.sin(an) * r], [c[0] + (d[0] - e[0]) * .03, c[1] + (d[1] - e[1]) * .03], [c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r]], lw * .5, { seed: 184, alpha: .6 }); }
    } else {
    melt(ctx, pts[0], w[0], S > 380, x => { paint(x, noCap(T), K.top, { k: S * .012, ax: ax[0], ay: ax[1], rim: 0, off: 0, light: 0, pool: 0, ky: .1, knock: 0, a: 1, sh: .24, fadeIn: [M(a, e, .1), M(a, e, .8)] }); dots(T, .1, .93, x); }, TP, ss((.94 - Math.abs(facing)) / .08));
    const c0 = Math.floor(n * .10), c1 = Math.floor(n * (s * facing > 0 ? .10 : .10));
    // vai: nối liền vào thân, chỉ vẽ mép ngoài từ mỏm vai, mép trong từ nách
    const midx = ax[0], outL = Math.abs(T.L[4][0] - pr(J.chest)[0]) > Math.abs(T.R[4][0] - pr(J.chest)[0]), prof = Math.abs(facing) < .45;
    const kk = Math.floor(n * .24); let i0 = prof ? 1 : kk, i1 = i0; if (TP) { while (i0 > 0 && !inT(T.L[i0 - 1])) i0--; while (i1 > 0 && !inT(T.R[i1 - 1])) i1--; } if (TP && i0 === 0 && !inT(T.L[0])) ink(ctx, [T.L[1], ...T.poly.slice(-9).reverse().filter(p => !inT(p))], lw, { raw: true, seed: 153, taper: .3 }); else if (TP && i1 === 0 && !inT(T.R[0])) ink(ctx, [T.R[1], ...T.poly.slice(-9).filter(p => !inT(p))], lw, { raw: true, seed: 153, taper: .3 });
    ink(ctx, T.L.slice(i0), lw, { raw: true, seed: 155 + s, taper: .55 }); ink(ctx, T.R.slice(i1), lw, { raw: true, seed: 158 + s, taper: .55 });
    const l = T.L[n - 1], r = T.R[n - 1]; ink(ctx, [l, [(l[0] + r[0]) / 2 + (d[0] - e[0]) * .02, (l[1] + r[1]) / 2 + (d[1] - e[1]) * .02], r], lw * .9, { seed: 161 });
    if (S > 380) { const l2 = T.L[n - 4], r2 = T.R[n - 4]; ink(ctx, [l2, [(l2[0] + r2[0]) / 2 + (d[0] - e[0]) * .02, (l2[1] + r2[1]) / 2 + (d[1] - e[1]) * .02], r2], lw * .5, { seed: 162, alpha: .6 }); const m = Math.floor(n * .5), bend = (e[0] - a[0]) * (d[1] - e[1]) - (e[1] - a[1]) * (d[0] - e[0]) > 0 ? T.L : T.R; for (const k of [-3, 0, 3]) { const q = bend[clamp(m + k, 0, n - 1)], c = T.Q[clamp(m + k, 0, n - 1)]; ink(ctx, [q, M(q, c, .5), [lerp(q[0], c[0], 1.1), lerp(q[1], c[1], 1.1) + S * .006]], lw * .5, { seed: 165 + k, alpha: .55 }); } }
    }
    if (h.hTop) { h.under?.(ctx, d, ang, J); hand(ctx, wr[0], wr[1], ang, hs, HO); // bàn tay trên ống tay, cổ tay áo trùm lại chân bàn tay
      const Cf = tube([M(e, d, .56), M(e, d, .78), M(e, d, .955)], [w[3], w[4] * 1.02, w[4] * 1.02], 5); paint(ctx, Cf.poly.slice(0, Cf.L.length + 9 + Cf.R.length), K.top, { k: S * .008, ax: ax[0], ay: ax[1], rim: 0, off: 0, light: .06, knock: 0, a: 1, sh: .12 }); ink(ctx, Cf.L.slice(2), lw, { raw: true, seed: 191, taper: .3 }); ink(ctx, Cf.R.slice(2), lw, { raw: true, seed: 192, taper: .3 }); const n2 = Cf.L.length; ink(ctx, [Cf.L[n2 - 1], ...Cf.poly.slice(n2, n2 + 9), Cf.R[n2 - 1]], lw * .9, { raw: true, seed: 193, taper: .3 }); }
    h.top?.(ctx, d, ang, J, info);
  };
  const dk = L => pr(L[1])[2], legs = [[J.lL, 1], [J.lR, -1]].sort((a, b) => dk(a[0]) - dk(b[0]));
  const dep = s => { const h = o[s > 0 ? 'hl' : 'hr'], E = pr(s > 0 ? J.eL : J.eR)[2], D = pr(s > 0 ? J.hL : J.hR)[2], c = pr(J.chest)[2]; return h?.order ?? ((D * .6 + E * .4) - c > (Math.abs(facing) < .5 ? .0 : -.13) ? 1 : -1); };
  const bagF = o.bagBack;
  for (const s of [1, -1]) if (dep(s) < 0) arm(s);
  o.back?.(ctx, J, at);
  if (!o.legsFront) for (const [L, s] of legs) leg(L, s);
  torso(); if (o.legsFront) for (const [L, s] of legs) leg(L, s); o.mid?.(ctx, J, at);
  const hd = () => { const q = pr(J.head), B0 = o.head ?? {}; if (!o.noHead) return head(ctx, { x: q[0], y: q[1], R: B.R * S, look: K, yaw: yaw + J.tw * .4 + (B0.yaw ?? 0), pitch: (B0.pitch ?? 0) + J.lean * .3, cam: pit * .8, roll: (B0.roll ?? 0) + (o.side ?? 0) * cos(yaw) + J.lean * sin(yaw) * .5, lw: lw * (S * B.R > 60 ? .95 : .85), ex: o.ex }); };
  if (facing > -.25) { if (K.collar === 'hood') { const c = P2(add3(J.neck, [0, .012, -.05])), w = S * B.sh * .72, h = S * .024, Q = loop([[c[0] - w, c[1] + h * .9], [c[0] - w * .8, c[1] - h * .3], [c[0], c[1] - h * .9], [c[0] + w * .8, c[1] - h * .3], [c[0] + w, c[1] + h * .9], [c[0], c[1] + h * 1.6]]); paint(ctx, Q, mix3(hx(K.top), [90, 50, 40], .25), { k: S * .01 }); inkLoop(ctx, Q, lw * .8, { seed: 171 }); } neck(); if (o.preHead) o.preHead(ctx, J, at); if (K.collar === 'hood' ) { hd(); collar(true); } else { collar(true); hd(); } } else { neck(); hd(); if (K.collar === 'hood') collar(true); else collar(true); }
  o.postHead?.(ctx, J, at);
  for (const s of (o.armOrder ?? (sin(yaw) > 0 ? [1, -1] : [-1, 1]))) if (dep(s) > 0) arm(s);
  o.post?.(ctx, J, at);
  return J;
}

// Nhân vật: khớp 3D (xoay liên tục mọi góc) nhưng da áo dựng bằng đường cong mềm liền khối.
import { R3, ik } from './engine.js';
import { G, C, hx, clamp, lerp, ss, mix3, rgba, INK, PAPER, TAU, n2, spline, loop, curve, tube, paint, ink, inkLoop, toPath, ellipse, blob, bbox } from './core.js';
const { add3, sc3 } = R3;
const cos = Math.cos, sin = Math.sin;

// ---------- dáng người ----------
export const ADULT = { R: .073, sh: .108, hw: .05, hip: .515, T: .305, ua: .16, fa: .15, th: .245, sn: .235, tw: 1, lw: 1 };
export const WOMAN = { ...ADULT, R: .076, sh: .097, tw: .95, lw: .92, T: .295 };
export const KID = { R: .108, sh: .1, hw: .052, hip: .42, T: .315, ua: .135, fa: .12, th: .195, sn: .185, tw: 1.08, lw: 1.12 };
export const TOD = { R: .138, sh: .112, hw: .06, hip: .335, T: .34, ua: .12, fa: .105, th: .15, sn: .145, tw: 1.32, lw: 1.35 };
export const SKIN = '#f0c9a6', YEL = '#eeb01f';
export const mom = (age = 0, o = {}) => ({ B: WOMAN, skin: mix3(hx('#f2caa8'), hx('#e6bd9c'), age), hair: 'bun', hairC: mix3(hx('#43322b'), hx('#b9b2ad'), Math.pow(age, 1.4)), age, top: '#bd7f72', pants: '#6a5a5c', shoe: '#8a6a55', collar: 'round', dots: 1, coat: .16, ...o });
export const ban = (o = {}) => ({ B: ADULT, skin: SKIN, hair: 'short', hairC: '#3f302a', top: YEL, pants: '#5f6b80', shoe: '#6b5146', collar: 'hood', coat: .2, thick: 1.12, ...o, ...(G.mono ? { top: '#f6ecd6', pants: '#b9b6b4' } : {}) });
const TOPS = ['#8f9aa8', '#a58f86', '#7f8f86', '#9b8aa0', '#b0a08a', '#6f7a8c', '#a6b0b8', '#8d7f78'];
export const other = i => ({ blush: .12, B: i % 3 ? ADULT : WOMAN, skin: ['#ecc6a4', '#dcb08c', '#f0cdb0'][i % 3], hair: ['man', 'long', 'man', 'bunhi', 'cap', 'man', 'long'][i % 7], hairC: ['#4a3b34', '#5b463a', '#6a605a', '#3a302c'][i % 4], top: TOPS[i % 8], pants: ['#5e5f68', '#6d625c', '#555c6a'][i % 3], shoe: '#4d4642', collar: ['shirt', 'round', 'suit'][i % 3], coat: [.13, .28, .2][i % 3], thick: 1 + (i % 3) * .07, bag: i % 2 });

// ---------- đầu ----------
const FACE = [[0, .60, .80], [0, .30, .93], [0, .10, .95], [0, -.03, .92], [0, -.17, 1.02], [0, -.27, 1.10], [0, -.35, 1.0], [0, -.42, .94], [0, -.50, .985], [0, -.56, .94], [0, -.63, .97], [0, -.72, .90], [0, -.86, .91], [0, -.96, .82], [0, -1.0, .70]];
const EDGE = [[.13, -1.0, .64], [.32, -.94, .50], [.52, -.78, .36], [.68, -.52, .22], [.76, -.22, .14], [.80, .05, .20], [.76, .28, .38], [.60, .46, .60], [.32, .57, .74]];
const fz = (x, y) => .94 * Math.sqrt(Math.max(.05, 1 - (x / .98) ** 2 - (Math.min(0, y) / 1.5) ** 2 - (Math.max(0, y) / 1.1) ** 2));
export function head(ctx, o) {
  const { x, y, R, look: K } = o, yaw = o.yaw ?? 0, ph = o.pitch ?? 0, cp = o.cam ?? 0, roll = o.roll ?? 0, lw = o.lw ?? 3, ex = o.ex ?? {}, age = K.age ?? 0, det = R > 60;
  const cr = cos(roll), sr = sin(roll);
  const pr = p => { const y1 = p[1] * cos(ph) - p[2] * sin(ph), z1 = p[2] * cos(ph) + p[1] * sin(ph), X = p[0] * cos(yaw) + z1 * sin(yaw), z2 = z1 * cos(yaw) - p[0] * sin(yaw), Y = y1 * cos(cp) - z2 * sin(cp), Z = z2 * cos(cp) + y1 * sin(cp); return [x + R * (X * cr + Y * sr), y - R * (Y * cr - X * sr), Z]; };
  const hc = K.hairC, front = cos(yaw) * cos(ph + cp) > -.55, farK = ss((Math.abs(sin(yaw)) - .64) / .24), farS1 = sin(yaw) > 0 ? 1 : -1;
  const surf = (a, b, dz = 0) => pr([a, b, fz(a, b) + dz]);
  // khối tóc
  const cap = () => {
    const big = K.hair === 'man' || K.hair === 'cap' ? 1.0 : K.hair === 'short' ? 1.1 : 1.045, c = pr([0, .14, -.1]), n = 54, P = [];
    const low = K.hair === 'long' ? 1.22 : K.hair === 'short' ? .98 : K.hair === 'man' || K.hair === 'cap' ? .82 : .92;
    const nap = pr([0, -.55, -.62]);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, dx = cos(a), dy = sin(a); let r = big * (1 + (K.hair === 'short' ? .020 * sin(a * 5 + 1) + (dy > .1 ? .055 * dy * Math.abs(sin(a * 9)) : .012 * sin(a * 11)) : .012 * sin(a * 5) + .010 * sin(a * 14)));
      let X = dx * r, Y = dy * r * (dy > 0 ? low : 1.0); if (dy > .0) { const back = -sin(yaw) * .22 * dy; X = X * (1 - .28 * dy * dy) + back; }
      P.push([c[0] + R * (X * cr - Y * -sr * -1), c[1] + R * (Y * cr + X * sr)]); }
    return P;
  };
  const strands = (P, seed) => { if (R < 26) return; };
  const hairMass = () => {
    if (K.hair === 'bun' || K.hair === 'bunhi') { const b = pr(K.hair === 'bun' ? [-.66 * Math.tanh(3 * sin(yaw + .45)), -.40, -.86] : [0, .72, -.85]), r = R * (K.hair === 'bun' ? .47 : .4); const bun = () => { const Q = loop([...Array(9)].map((_, i) => { const a = i / 9 * TAU; return [b[0] + cos(a) * r * (1 + .05 * sin(i * 4)), b[1] + sin(a) * r * .92]; })); paint(ctx, Q, hc, { k: r * .4, gz: .6 }); inkLoop(ctx, Q, lw * .9, { seed: 5 }); for (const k of [.68, .36]) ink(ctx, [...Array(7)].map((_, i) => { const a = 2.2 + i * .7; return [b[0] + cos(a) * r * k, b[1] + sin(a) * r * k * .9]; }), lw * .5, { seed: 6 + k * 9, alpha: .6 }); };
      if (b[2] < 0) { bun(); capDraw(); } else { capDraw(); bun(); } } else capDraw();
  };
  const capDraw = () => {
    const P = loop(cap(), 4); paint(ctx, P, hc, { k: R * .2, gz: .7, light: .34 }); inkLoop(ctx, P, lw, { seed: 11 });
    if (R > 22) { // sợi tóc chạy theo khối, bám vào đầu
      const N = det ? 13 : 5; ctx.save(); ctx.clip(toPath(P));
      for (let i = 0; i < N; i++) { const a = lerp(-2.6, 2.6, i / (N - 1)) + (i % 3) * .06; const Q = []; for (let k = 0; k <= 6; k++) { const u = k / 6; let q; if (K.hair === 'bun') { const f = [sin(a) * .98, .25 + cos(a) * .75, .35], b = [-.6 * Math.tanh(3 * sin(yaw + .45)), -.38, -.80]; const m = [lerp(f[0], b[0], u), lerp(f[1], b[1], u) + .42 * sin(Math.PI * u) * (cos(a) > -.2 ? 1 : .2), lerp(f[2], b[2], u)]; const l = Math.hypot(...m) || 1; q = m.map(v => v / l * 1.03); } else { const e = lerp(.1, K.hair === 'long' ? 2.4 : 1.9, u); q = [sin(a) * sin(e) * 1.02, cos(e) * 1.05 + .08, cos(a) * sin(e) * 1.02 - .08]; } Q.push(pr(q)); }
        const vis = Q.reduce((s, q) => s + q[2], 0) / 7; if (vis < -.05) continue; ink(ctx, Q, lw * (.32 + .25 * (i % 2)), { seed: 20 + i, alpha: .5 * clamp(vis * 4 + .2), from: .06 * (i % 4), to: .8 + .05 * (i % 4) }); }
      // mảng sáng trên tóc
      for (const [l0, l1, e0, wd2, al] of [[-1.0, -.1, .72, .07, .30], [.15, .55, .62, .045, .24], [-.7, -.3, .95, .04, .20]]) { const Q = [0, .25, .5, .75, 1].map(u => { const l = lerp(l0, l1, u), e = e0 + .10 * sin(u * 3.1); return pr([sin(l) * sin(e) * 1.03, cos(e) * 1.06 + .08, cos(l) * sin(e) * 1.03 - .05]); }); const v = clamp(Q[2][2] * 3); if (v > 0) { const Tt = tube(Q, [0, .8, 1, .8, 0].map(k => k * wd2 * R), 5); ctx.fillStyle = rgba(mix3(C(hc), [255, 236, 210], .55), al * v); ctx.fill(toPath(Tt.poly)); } }
      if (age > .1 && det) for (let i = 0; i < 7; i++) { const a = -1.3 + i * .43, Q = []; for (let k = 0; k <= 5; k++) { const u = k / 5, m = [lerp(sin(a), -.6 * Math.tanh(3 * sin(yaw + .45)), u), lerp(.3 + cos(a) * .7, -.38, u) + .4 * sin(Math.PI * u), lerp(.4, -.75, u)], l = Math.hypot(...m) || 1; Q.push(pr(m.map(v => v / l * 1.03))); } if (Q[2][2] > 0) ink(ctx, Q, lw * .9, { seed: 60 + i, col: C('#efe9e2'), alpha: .5 * age }); }
      ctx.restore();
    }
  };
  const ear = s => { const e = pr([s * .84, -.12, -.02]); const vis = clamp((s * -sin(yaw) * -1 * -1 + .55) * 3); const f = Math.abs(sin(yaw)); if (e[2] < -.25) return; const rx = R * (.10 + .10 * f), ry = R * .2, Q = loop([...Array(8)].map((_, i) => { const a = i / 8 * TAU; return [e[0] + cos(a) * rx * (1 + .1 * sin(a)), e[1] + sin(a) * ry]; })); paint(ctx, Q, K.skin, { k: rx * .5, gz: .5 }); inkLoop(ctx, Q, lw * .75, { seed: 31 }); if (R > 40) ink(ctx, [[e[0] + rx * .3, e[1] - ry * .5], [e[0] - rx * .25, e[1] - ry * .1], [e[0] + rx * .2, e[1] + ry * .4]], lw * .5, { seed: 32, alpha: .6 }); };
  const face = () => {
    const cN = FACE.map(pr), half = s => [...FACE.map(p => pr([p[0] - s * .012, p[1], p[2]])), ...EDGE.map((p, i) => pr([p[0] * s, p[1], p[2] + .22 * clamp(s * sin(yaw) * 1.6) * Math.min(1, 1.15 * sin(2 * yaw) ** 2) * [0, 0, .15, .55, 1, .9, .45, .1, 0][i]]))];
    const A = loop(half(1), 4), B = loop(half(-1), 4);
    // viền trước, tô sau: hợp hai nửa mặt thành một khối
    if (Math.abs(sin(yaw)) < .96 || true) { if (sin(yaw) > 0) ear(-1); else ear(1); if (Math.abs(sin(yaw)) < .5) { if (sin(yaw) > 0) ear(1); else ear(-1); } }
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(G.fade ? mix3(INK, PAPER, G.fade) : INK, .9); ctx.lineWidth = lw * 1.75; const pa = toPath(A), pb = toPath(B); ctx.stroke(pa); ctx.stroke(pb); ctx.restore();
    const u = new Path2D(); { const ar = Q => Q.reduce((k, p, i) => { const q = Q[(i + 1) % Q.length]; return k + p[0] * q[1] - q[0] * p[1]; }, 0); u.addPath(pa); u.addPath(ar(A) * ar(B) < 0 ? toPath(B.slice().reverse()) : pb); } const sk = C(K.skin); ctx.fillStyle = rgba(PAPER); ctx.fill(pa); ctx.fill(pb); ctx.fillStyle = rgba(sk, 1); ctx.fill(pa); ctx.fill(pb); { const cl = new Path2D(); spline(cN, 4).forEach((p, i) => i ? cl.lineTo(p[0], p[1]) : cl.moveTo(p[0], p[1])); ctx.strokeStyle = rgba(sk, 1); ctx.lineWidth = 2; ctx.stroke(cl); }
    ctx.save(); ctx.clip(u, 'nonzero');
    // má, bóng bên phải, hạt
    ctx.globalCompositeOperation = 'multiply'; const bx = bbox([...A, ...B]), g = ctx.createLinearGradient(bx[0], bx[1], bx[2], bx[3]); g.addColorStop(.45, rgba(C('#ffffff'), 0)); g.addColorStop(1, rgba(C(G.mono ? '#cfc8c0' : '#dc9f8c'), .5)); ctx.fillStyle = g; ctx.fillRect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]);
    const hs = pr([0, .5, .8]); blob(ctx, hs[0], hs[1], R * .95, R * .42, G.mono ? '#c9c2ba' : '#d69a7c', .38);
    if (!G.mono) for (const s of [-1, 1]) { const q = surf(s * .5, -.32); const v = clamp(q[2] * 2.2); if (v > 0) blob(ctx, q[0], q[1], R * .30 * (.5 + .5 * v), R * .22, '#ec7f74', (ex.blush ?? K.blush ?? .5) * v); }
    ctx.restore();
    feats(u);
  };
  const feats = FP => { const surf = (a, b, dz = 0) => { const z0 = fz(a, b), k = clamp(a * sin(yaw) * 5) * clamp(Math.abs(sin(yaw)) * 2); return pr([a, b, lerp(z0, Math.min(z0, .93 - .6 * Math.abs(a) - .12 * b * b), k) + dz]); };
    const E = ex.eye ?? 1, hap = ex.happy ?? 0, gx = ex.gx ?? 0, gy = ex.gy ?? 0, br = ex.brow ?? 0, sad = ex.sad ?? 0, sm = ex.smile ?? 0, op = ex.open ?? 0;
    for (const s of [-1, 1]) {
      const farS = s * sin(yaw), c = surf(s * .37, -.06), v = clamp((c[2] - .12) * 3.2) * (1 - ss((farS - .60) / .12)); if (v <= 0) continue; ctx.save(); if (farS > .1) ctx.clip(FP, 'nonzero'); const hw = .165, top = [], bot = [], ln = [];
      for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, q = 1 - u * u, open = -.055 + .135 * q + .012 * u * s, shut = lerp(-.10 - .055 * q, -.10 + .07 * q, hap); top.push(surf(s * .37 + u * hw, lerp(shut, open, E) - .0)); bot.push(surf(s * .37 + u * hw * .9, -.10 - .055 * q)); }
      if (E > .12) { ctx.save(); const cl = new Path2D(); toPath([...top, ...bot.slice().reverse()], cl); ctx.fillStyle = rgba(mix3(PAPER, C(K.skin), .15), v * .95); ctx.fill(cl); ctx.clip(cl); const ic = surf(s * .37 + gx * .075, -.045 + gy * .06), rr = R * .098 * (.45 + .55 * clamp(c[2] * 1.3)); ctx.fillStyle = rgba(G.fade ? mix3(INK, PAPER, G.fade) : [52, 36, 30], v * .95); ctx.beginPath(); ctx.ellipse(ic[0], ic[1], rr, R * .13, roll, 0, TAU); ctx.fill(); if (R > 30) { ctx.fillStyle = `rgba(255,252,244,${v * .95})`; ctx.beginPath(); ctx.arc(ic[0] - rr * .3, ic[1] - R * .045, R * .03, 0, TAU); ctx.fill(); if (ex.wet) { ctx.beginPath(); ctx.ellipse(ic[0] + rr * .1, ic[1] + R * .075, R * .05, R * .018, 0, 0, TAU); ctx.fill(); } } ctx.restore(); }
      ink(ctx, top, lw * 1.25, { alpha: v * .95, seed: 41, wob: .3, taper: .75 });
      if (det) { const o0 = s > 0 ? top[8] : top[0], o1 = s > 0 ? top[7] : top[1], dx = o0[0] - o1[0], dir = Math.sign(dx || s); for (let k = 0; k < 3; k++) { const b = s > 0 ? top[8 - k] : top[k]; ink(ctx, [b, [b[0] + dir * R * .035, b[1] + R * (lerp(.045, -.03, E) - k * .005)], [b[0] + dir * R * (.08 - k * .015), b[1] + R * lerp(.075, -.06, E)]], lw * .6, { alpha: v * .85, seed: 44 + k, wob: .2 }); }
        if (E > .3) { ink(ctx, bot.slice(3, 8), lw * .4, { alpha: v * .4, seed: 47, wob: .2 }); ink(ctx, top.slice(1, 8).map(p => [p[0], p[1] - R * .055]), lw * .4, { alpha: v * .45 * E, seed: 48, wob: .2 }); } }
      // lông mày
      ink(ctx, [0, .25, .5, .75, 1].map(u => surf(s * lerp(.19, .60, u), .20 + .055 * sin(u * 2.4) + br * .07 + sad * .085 * (1 - u) - sad * .035 * u)), lw * (K.hair === 'man' ? 1.4 : 1.05), { alpha: v * .8, seed: 51, wob: .3, taper: 1 });
      if (age > .3 && R > 45) { ink(ctx, [surf(s * .30, -.24), surf(s * .42, -.265), surf(s * .54, -.23)], lw * .4, { alpha: v * .5 * age, seed: 52 }); for (const k of [-1, 0, 1]) ink(ctx, [surf(s * .60, -.08 + k * .045), surf(s * .70, -.08 + k * .09)], lw * .4, { alpha: v * .5 * age, seed: 53 + k }); ink(ctx, [surf(s * .24, -.38), surf(s * .33, -.5), surf(s * .34, -.62)], lw * .4, { alpha: v * .42 * age, seed: 57 }); }
      if (ex.tear) for (const [k, u0] of ex.tear) if (k === s && v > .6 && (Math.abs(sin(yaw)) < .22 || s * sin(yaw) < 0)) { const u = clamp(u0); if (u > 0) { const q = i => surf(s * lerp(.44, .50, i), lerp(-.17, -.80, i)); const h = [], n = 8; for (let i = 0; i <= n; i++) h.push(q(u * i / n)); if (u > .04) { const T = tube(h, h.map((_, i) => R * (.012 + .012 * i / n)), 2); ctx.fillStyle = rgba(C('#cfe6f2'), .85 * v); ctx.fill(toPath(T.poly)); } const e = q(u), rr = R * .062 * Math.min(1, u * 5); const D = loop([[e[0], e[1] - rr * 1.7], [e[0] + rr * .8, e[1] + rr * .1], [e[0], e[1] + rr], [e[0] - rr * .8, e[1] + rr * .1]], 5); ctx.fillStyle = rgba(C('#d6ecf7'), .97 * v); ctx.fill(toPath(D)); inkLoop(ctx, D, lw * .5, { alpha: .75 * v, seed: 66 }); ctx.fillStyle = `rgba(255,255,255,${.9 * v})`; ctx.beginPath(); ctx.arc(e[0] - rr * .25, e[1], rr * .25, 0, TAU); ctx.fill(); } }
      ctx.restore(); }
    const sy = sin(yaw), sg = sy >= 0 ? 1 : -1, f = clamp((cos(yaw)) * 2.4);
    // mũi
    if (f > 0) { const w = clamp(1 - Math.abs(sy) * 1.05); ink(ctx, [pr([sg * -.10, -.27, .93]), pr([sg * -.07, -.355, .95]), pr([sg * .02, -.355, 1.0]), pr([sg * .07, -.31, 1.0])], lw * .8, { alpha: .8 * Math.min(1, f), seed: 58, wob: .2 }); if (Math.abs(sy) > .25 && Math.abs(sy) < .93) ink(ctx, [pr([sg * .04, .02, .93]), pr([sg * .05, -.12, 1.0]), pr([sg * .06, -.26, 1.09])], lw * .6, { alpha: .55 * clamp((Math.abs(sy) - .25) * 4), seed: 59, wob: .2 }); }
    // miệng
    const mw = .19 + .05 * sm, mv = clamp(pr([0, -.56, .93])[2] * 3); if (mv > 0) {
      const mz = x => .95 - x * x * 2.2, m = u => pr([u * mw, -.56 + sm * .075 * (u * u) - sm * .03 - .035 * (ex.tremble ?? 0) * sin(u * 7 + G.t * 9) * .5, mz(u * mw)]), top = [-1, -.6, -.25, 0, .25, .6, 1].map(m);
      if (op > .03) { const lo = [-1, -.6, 0, .6, 1].map(u => pr([u * mw * .92, -.56 + sm * .045 * u * u - sm * .03 - op * .19 * (1 - u * u), mz(u * mw) - .02])); const Q = [...spline(top, 4), ...spline(lo, 4).reverse()]; ctx.fillStyle = rgba(C('#a04e48'), .9 * mv); ctx.fill(toPath(Q)); ink(ctx, lo, lw * .6, { alpha: .75 * mv, seed: 62, wob: .2 }); }
      ink(ctx, top, lw * 1.0, { alpha: .9 * mv, seed: 61, wob: .3, taper: .9 });
      if (det) ink(ctx, [pr([-.07, -.70, .90]), pr([0, -.715, .91]), pr([.07, -.70, .90])], lw * .5, { alpha: .4 * mv, seed: 63, wob: .2 });
    }
  };
  const wisps = (L, seed) => { if (R > 24) L.forEach((q, i) => { const P = q.map(pr); if (P[1][2] > -.05) ink(ctx, P, lw * .5, { alpha: .75, seed: seed + i, taper: 1.2, wob: .3, col: mix3(INK, C(hc), .35) }); }); };
  const parted = () => { // tóc rẽ ngôi, hai mảng chải ra sau tai
    if (!front) return; const al0 = 1, px = K.hair === 'long' ? -.22 : .16;
    for (const s of (sin(yaw) > 0 ? [1, -1] : [-1, 1])) { const al = s === farS1 ? al0 * (1 - farK) : al0; if (al <= 0) continue; const lo = K.hair === 'long' ? .1 : 0; const T = [[px, 1.10, .02], [px, .92, .50], [px, .66, .83], [lerp(px, s * .40, .55), .58 - lo * .6, .87], [s * .44, .42 - lo, .84], [s * .64, .20 - lo, .68], [s * .78, -.06 - lo, .44], [s * .86, -.24 - lo * 3, .14], [s * 1.0, .10, -.02], [s * .92, .55, .02], [s * .6, .92, .02]];
      const Pj = T.map(p => { const z = p[2] * cos(yaw) - p[0] * sin(yaw), k = clamp((.16 - z) / .4); return pr([p[0], lerp(p[1], Math.max(p[1], .55), k), p[2]]); }), Q = loop(Pj, 5); ctx.save(); ctx.globalAlpha = al; paint(ctx, Q, hc, { gz: .7, light: .10, rim: .12, sh: 0, off: 0, knock: 0, a: 1 }); ctx.restore();
      ink(ctx, Pj.slice(2, 8), lw * .85, { alpha: .9 * al, seed: 71 + s }); if (s === 1) ink(ctx, Pj.slice(0, 3), lw * .7, { alpha: .8 * al, seed: 70 });
      if (R > 24) for (let i = 1; i < (det ? 6 : 3); i++) { const u = i / (det ? 6 : 3), A = [px, lerp(.72, 1.06, u), lerp(.78, .12, u)], B = [s * lerp(.80, .98, u), lerp(-.10, .15, u), lerp(.42, .02, u)], m = [s * lerp(.46, .62, u), lerp(.50, .86, u), lerp(.80, .28, u)]; const Pp = [A, [lerp(A[0], m[0], .5), (A[1] + m[1]) / 2 + .04, (A[2] + m[2]) / 2 + .06], m, [(m[0] + B[0]) / 2 + s * .05, (m[1] + B[1]) / 2 + .05, (m[2] + B[2]) / 2 + .04], B].map(pr); if (Pp[2][2] > 0) { ink(ctx, Pp, lw * (.35 + .2 * (i % 2)), { alpha: .55 * al, seed: 73 + i + s * 9, from: .04 * i, to: .97 - .06 * (i % 3) }); if (age > .25 && i % 2) ink(ctx, Pp, lw * .9, { alpha: .55 * age * al, seed: 88 + i, col: C('#f1ece6'), from: .1, to: .85 }); } }
      wisps([[[s * .70, .16, .62], [s * .80, -.10, .55], [s * .74, -.34, .56]], [[s * .77, .05, .5], [s * .90, -.22, .40], [s * .85, -.46, .38]]], 95 + s * 4); }
    wisps([[[px + .1, 1.08, 0], [px + .28, 1.20, 0], [px + .46, 1.17, -.02]], [[-.45, .98, -.1], [-.66, 1.03, -.1], [-.80, .92, -.12]], [[.62, .90, -.1], [.82, .90, -.1], [.92, .74, -.1]]], 105);
  };
  const fringe = () => {
    if (K.hair === 'bun' || K.hair === 'bunhi' || K.hair === 'long') return parted();
    if (!front) return; let T = null;
    if (K.hair === 'short') T = [[-.88, -.18, .16], [-.86, .20, .42], [-.70, .55, .62], [-.35, .92, .52], [0, 1.02, .42], [.35, .92, .52], [.70, .55, .62], [.86, .20, .42], [.88, -.18, .16], [.76, -.02, .5], [.66, .22, .74], [.52, .10, .86], [.40, .30, .94], [.22, .14, .99], [.05, .34, 1.0], [-.12, .15, 1.0], [-.30, .33, .96], [-.48, .12, .88], [-.62, .25, .76], [-.76, -.02, .5]];
    else if (K.hair === 'man' || K.hair === 'cap') T = [[-.84, -.1, .12], [-.80, .30, .40], [-.62, .66, .55], [0, 1.0, .45], [.62, .66, .55], [.80, .30, .40], [.84, -.1, .12], [.76, .10, .52], [.64, .34, .70], [.44, .30, .86], [.10, .46, .92], [-.22, .62, .84], [-.48, .50, .78], [-.72, .16, .56]];
    else T = [[-.88, -.12, .08], [-.86, .25, .36], [-.62, .68, .52], [-.1, .98, .42], [.5, .78, .50], [.86, .25, .36], [.88, -.12, .08], [.76, .08, .46], [.62, .32, .70], [.36, .50, .84], [.10, .66, .84], [-.2, .52, .88], [-.52, .32, .78], [-.74, .06, .48]];
    T = T.map(p => p[0] * farS1 > 0 ? [lerp(p[0], 0, farK), lerp(p[1], Math.max(p[1], .30), farK), lerp(p[2], Math.max(p[2], .95 - .42 * Math.max(0, p[1]) ** 2), farK)] : Math.abs(p[0]) < .7 && p[1] < .4 ? [p[0], p[1] + .17 * farK, p[2]] : p);
    const Pj = T.map(p => { const z = p[2] * cos(yaw) - p[0] * sin(yaw), k = clamp((.22 - z) / .4); return pr([p[0], lerp(p[1], Math.max(p[1], .55), k), p[2]]); }), Q = loop(Pj, 5); ctx.save(); const a = 1; ctx.globalAlpha = a;
    paint(ctx, Q, hc, { k: R * .1, gz: .7, light: .12, rim: .2, sh: .14, off: 0, knock: 0, a: 1 }); ctx.restore();
    const lowA = K.hair === 'short' ? Pj.slice(8) : K.hair === 'man' || K.hair === 'cap' ? Pj.slice(6) : Pj.slice(6); if (lowA.length > 2) ink(ctx, [...lowA, Pj[0]], lw * .75, { alpha: .85 * a, seed: 71 });
    if (R > 26) { const mid = K.hair === 'short' ? [[.52, .10, .86], [.22, .14, .99], [-.12, .15, 1.0], [-.48, .12, .88]] : [[.36, .5, .84], [.1, .66, .84], [-.2, .52, .88], [-.52, .32, .78]]; for (const [i, m] of mid.entries()) ink(ctx, [pr([m[0] * .5, 1.0, .42]), pr([m[0] * .85, .75, .74]), pr([m[0], m[1] + .04, m[2]])], lw * .5, { alpha: .55 * a, seed: 74 + i, from: .1 }); }
    wisps(K.hair === 'short' ? [[[.05, 1.10, .1], [-.06, 1.30, .05], [-.26, 1.36, .02]], [[.12, 1.10, .1], [.20, 1.26, .05], [.38, 1.27, .02]], [[-.82, .1, .42], [-.92, -.25, .36], [-.84, -.50, .34]], [[.82, .1, .42], [.92, -.25, .36], [.84, -.50, .34]], [[-.76, .0, .52], [-.80, -.2, .5], [-.72, -.36, .5]], [[.76, .0, .52], [.80, -.2, .5], [.72, -.36, .5]]] : [[[.2, 1.04, .1], [.36, 1.18, .1], [.56, 1.14, .1]], [[-.78, .1, .45], [-.84, -.12, .4], [-.80, -.28, .4]], [[.78, .1, .45], [.84, -.12, .4], [.80, -.28, .4]]], 112);
    if (K.hair === 'cap') { const V = loop([[-.8, .28, .5], [-.7, .75, .5], [0, 1.12, .35], [.7, .75, .5], [.8, .28, .5], [.5, .3, 1.2], [0, .28, 1.38], [-.5, .3, 1.2]].map(pr), 5); paint(ctx, V, K.top, { k: R * .15 }); inkLoop(ctx, V, lw, { seed: 78 }); }
  };
  if (front) { hairMass(); face(); fringe(); } else { face(); hairMass(); }
  return { pr, surf };
}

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
    const T = tube([q(-.012, -.030 * F), q(-.016, .02 * F), q(-.020, .058 * F), q(-.026, .098 * F)], [.026 * S * w, .029 * S * w, .027 * S * w, .016 * S * w], 5); if (!K.barefoot || true) { paint(ctx, T.poly, K.barefoot ? K.skin : K.shoe, { k: S * .01, ax: ax[0], ay: ax[1] }); inkLoop(ctx, T.poly, lw * .8, { seed: 101 + s }); }
    const pts = [P2(h), P2(k), P2(a)], wd = [.058, .044, .034].map(v => v * S * w * (K.legs ?? 1)); const M = (p, q2, u) => [lerp(p[0], q2[0], u), lerp(p[1], q2[1], u)];
    const U = tube([pts[0], M(pts[0], pts[1], .55), M(pts[1], pts[0], .06), M(pts[1], pts[2], .5), pts[2]], [wd[0], wd[0] * .95, wd[1], wd[1] * .92, wd[2]], 6);
    paint(ctx, U.poly, K.pants, { k: S * .018, ax: ax[0], ay: ax[1] }); ink(ctx, U.L, lw, { raw: true, seed: 103 + s, taper: .6 }); ink(ctx, U.R, lw, { raw: true, seed: 107 + s, taper: .6 }); const n = U.L.length; ink(ctx, [U.L[n - 1], [(U.L[n - 1][0] + U.R[n - 1][0]) / 2, (U.L[n - 1][1] + U.R[n - 1][1]) / 2 + S * .004], U.R[n - 1]], lw * .8, { seed: 109 });
    if (S > 420) { const kq = pts[1]; ink(ctx, [M(U.R[Math.floor(n * .46)], kq, .1), M(U.R[Math.floor(n * .5)], kq, .7)], lw * .5, { alpha: .6, seed: 111 }); ink(ctx, [M(U.L[Math.floor(n * .54)], kq, .1), M(U.L[Math.floor(n * .52)], kq, .6)], lw * .5, { alpha: .6, seed: 112 }); } };
  // thân áo: các lát cắt e-líp dọc sống lưng → đường viền mềm
  const coat = K.coat ?? .15, tw = B.tw * th, sec = [[1.0, .040, .036], [.965, .058, .044], [.925, .078, .052], [.865, B.sh * .97 / B.tw, .060], [.77, B.sh * 1.04 / B.tw, .068], [.62, .098, .070], [.38, .088, .064], [.10, .098, .070], [-coat * .55, .104, .074], [-coat, .108 + (K.flare ?? 0), .078 + (K.flare ?? 0) * .7]];
  const spine = u => { if (u >= .55) { const f = (u - .55) / .45; return J.chest.map((v, i) => lerp(v, J.neck[i], f)); } if (u >= 0) { const f = u / .55; return J.pel.map((v, i) => lerp(v, J.chest[i], f)); } const d = o.coatDir ?? [0, -1, 0]; return J.pel.map((v, i) => v - u * d[i] * B.T); };
  let TP = null; const inT = p => { let c = false; for (let i = 0, j = TP.length - 1; i < TP.length; j = i++) { const a = TP[i], b = TP[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const SEC = sec.map(([u, a, b]) => { const y2 = yaw + (u > .3 ? J.tw : J.tw * u / .3), c = pr(spine(u)), up = pr(spine(Math.min(1, u + .06))), dn = pr(spine(u - .06)); let tx = up[0] - dn[0], ty = up[1] - dn[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const e = Math.hypot(a * cos(y2), b * sin(y2)) * tw * S; const shift = sin(y2) * (u > .5 ? .012 : .0) * S; return { u, c: [c[0] + shift, c[1]], n: [-ty, tx], e, y2, a: a * tw, b: b * tw }; });
  const at = (u, lon, out = 1) => { let i = 0; while (i < SEC.length - 2 && SEC[i + 1].u > u) i++; const A = SEC[i], D = SEC[i + 1], f = clamp((A.u - u) / (A.u - D.u)), L = (p, q) => lerp(p, q, f), y2 = L(A.y2, D.y2), v = (L(A.a, D.a) * sin(lon) * cos(y2) + L(A.b, D.b) * cos(lon) * sin(y2)) * S * out; const nx = L(A.n[0], D.n[0]), ny = L(A.n[1], D.n[1]); return [L(A.c[0], D.c[0]) + nx * v, L(A.c[1], D.c[1]) + ny * v + cos(lon + y2) * sin(pit) * .07 * S, cos(lon + y2)]; };
  const torso = () => {
    const Lf = SEC.map(s => [s.c[0] - s.n[0] * s.e, s.c[1] - s.n[1] * s.e]), Rt = SEC.map(s => [s.c[0] + s.n[0] * s.e, s.c[1] + s.n[1] * s.e]), h = SEC[SEC.length - 1], hem = [-.5, 0, .5].map(v => [h.c[0] + h.n[0] * h.e * v, h.c[1] + h.n[1] * h.e * v + (.012 + .06 * Math.max(0, sin(pit))) * S * (1 - v * v)]);
    const A = spline(Lf, 6), D = spline(Rt, 6), Hm = spline([Lf[Lf.length - 1], ...hem, Rt[Rt.length - 1]], 5), Pp = [...A, ...Hm, ...D.slice().reverse()]; TP = Pp;
    paint(ctx, Pp, K.top, { k: S * .03, ax: ax[0], ay: ax[1], inside: x => { if (K.dots && S > 380) { const c = C('#f3ddd0'); for (let i = 0; i < 10; i++) for (let j = 0; j < 12; j++) { const q = at(.9 - i * .115, j / 12 * TAU + (i % 2) * .26); if (q[2] < .12) continue; x.fillStyle = rgba(c, .75); x.beginPath(); x.ellipse(q[0], q[1], S * .0052 * (.4 + .6 * q[2]), S * .0052, 0, 0, TAU); x.fill(); } } o.torsoInside?.(x, at); } });
    ink(ctx, A, lw * 1.1, { raw: true, seed: 121, taper: .5 }); ink(ctx, D, lw * 1.1, { raw: true, seed: 122, taper: .5 }); ink(ctx, Hm, lw, { raw: true, seed: 123, taper: .3 });
    if (S > 260 && facing > .2) { const F = (a, l) => { const q = at(a, l); return [q[0], q[1]]; }; if (K.collar !== 'hood' || true) { if (K.collar !== 'round' || K.dots) { ink(ctx, [F(.93, .0), F(.6, .02), F(.25, .0), F(-coat * .98, .02)], lw * .6, { seed: 125, alpha: .75 }); if (S > 420) for (let i = 0; i < 5; i++) { const q = F(.8 - i * .19, .12); ctx.fillStyle = rgba(G.fade ? mix3(INK, PAPER, G.fade) : INK, .8); ctx.beginPath(); ctx.arc(q[0], q[1], S * .0042, 0, TAU); ctx.fill(); } } } }
    if (S > 380) for (const s of [-1, 1]) { const q = (a, l) => at(a, l), f = [q(.36, s * 1.15), q(.33, s * .75), q(.30, s * .4)], g = [q(.24, s * 1.2), q(.20, s * .9), q(.17, s * .66)]; if (f[1][2] > .1) ink(ctx, f.map(p => [p[0], p[1]]), lw * .55, { seed: 127 + s, alpha: .55 }); if (g[1][2] > .1) ink(ctx, g.map(p => [p[0], p[1]]), lw * .5, { seed: 129 + s, alpha: .5 }); }
    if (S > 260 && facing < -.2) { const q = (a, l) => at(a, l); ink(ctx, [q(.84, Math.PI), q(.55, Math.PI + .03), q(.2, Math.PI)].map(p => [p[0], p[1]]), lw * .45, { seed: 131, alpha: .4 }); }
  };
  const neck = () => { const a = P2(add3(J.neck, [0, .022, -.002])), hC = P2(J.head), w = B.R * .52 * S, T = tube([a, [lerp(a[0], hC[0], .5), lerp(a[1], hC[1], .5)], hC], [w * 1.12, w * .95, w], 5); paint(ctx, T.poly, K.skin, { k: S * .012, rim: .15, sh: .34, ky: -.6, kx: .4 }); ink(ctx, T.L.slice(0, 8), lw * .8, { raw: true, seed: 133 }); ink(ctx, T.R.slice(0, 8), lw * .8, { raw: true, seed: 134 }); };
  const collar = front => {
    const ring = (u, k, l0, l1, n = 7) => [...Array(n)].map((_, i) => { const q = at(u, lerp(l0, l1, i / (n - 1)), k); return [q[0], q[1]]; }); const t = K.collar;
    if (t === 'hood') { const back = facing < 0; const cc = pr(add3(J.neck, [0, -.004, back ? -.03 : -.012])), w = S * B.sh * .74 * (.72 + .28 * Math.abs(facing)), h = S * .034; if (front) { // mũ áo ôm cổ
        const sd = sin(yaw) * S * .022, Q = back ? loop([[cc[0] - w, cc[1] - h * .5], [cc[0] - w * .5, cc[1] - h * 1.1], [cc[0] + w * .5, cc[1] - h * 1.1], [cc[0] + w, cc[1] - h * .5], [cc[0] + w * .75, cc[1] + h * 1.6], [cc[0] - sd, cc[1] + h * 3.1], [cc[0] - w * .75, cc[1] + h * 1.6]]) : loop([[cc[0] - w * .86 - sd, cc[1] - h * .30], [cc[0] - w * .5 + sd, cc[1] + h * .28], [cc[0] + sd * 1.6, cc[1] + h * .78], [cc[0] + w * .5 + sd, cc[1] + h * .28], [cc[0] + w * .86 - sd, cc[1] - h * .30], [cc[0] + w * 1.02 - sd * .6, cc[1] + h * .25], [cc[0] + w * .84, cc[1] + h * 1.15], [cc[0] + w * .4 + sd, cc[1] + h * 1.95], [cc[0] + sd * 1.8, cc[1] + h * 2.25], [cc[0] - w * .4 + sd, cc[1] + h * 1.95], [cc[0] - w * .84, cc[1] + h * 1.15], [cc[0] - w * 1.02 - sd * .6, cc[1] + h * .25]]);
        paint(ctx, Q, K.top, { k: S * .012, ax: ax[0], ay: ax[1] }); inkLoop(ctx, Q, lw * .85, { seed: 141 }); if (!back && S > 420) for (const s of [-1, 1]) { ink(ctx, [[cc[0] + s * w * .22 + sd * 1.6, cc[1] + h * 1.9], [cc[0] + s * w * .26 + sd * 1.6, cc[1] + h * 3.4], [cc[0] + s * w * .2 + sd * 1.6, cc[1] + h * 4.8]], lw * .8, { seed: 143 + s }); } } }
    else if (front) { if (facing > -.1) { if (t === 'shirt' || t === 'suit') for (const s of [-1, 1]) { const Q = loop([at(1.0, s * 1.2, 1.15), at(.985, s * .4, 1.2), at(.92, s * .06, 1), at(.86, s * .5, .8), at(.93, s * 1.0, 1.05)].map(p => [p[0], p[1]]), 4); paint(ctx, Q, t === 'suit' ? '#e9e4da' : K.top, { k: 3 }); inkLoop(ctx, Q, lw * .6, { seed: 145 + s }); } else { const q = ring(.972, 1.12, -1.62, 1.62, 9), T = tube(q.map((p, i) => [p[0], p[1] + S * .016 * (1 - ((i - 4) / 4) ** 2)]), q.map(() => S * .0125), 5); paint(ctx, T.poly, mix3(hx(K.top), [255, 240, 230], .28), { k: S * .004, ax: ax[0], ay: ax[1], off: 0 }); inkLoop(ctx, T.poly, lw * .75, { seed: 147 }); } } else { const q = ring(.978, 1.1, Math.PI - 1.7, Math.PI + 1.7, 9), T = tube(q.map((p, i) => [p[0], p[1] - S * .006 * (1 - ((i - 4) / 4) ** 2)]), q.map(() => S * .014), 5); paint(ctx, T.poly, mix3(hx(K.top), [255, 240, 230], .28), { k: S * .004, ax: ax[0], ay: ax[1], off: 0 }); inkLoop(ctx, T.poly, lw * .75, { seed: 148 }); } }
  };
  const arm = (s) => {
    const A = s > 0 ? J.sL : J.sR, E = s > 0 ? J.eL : J.eR, Hd = s > 0 ? J.hL : J.hR, h = o[s > 0 ? 'hl' : 'hr'] ?? {}, a = P2(A), e = P2(E), d = P2(Hd), kid = B.R > .1, w = [.034, .036, .034, .031, .029].map(v => v * S * th * (kid ? 1.12 : 1) * (K.arm ?? 1));
    const M = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], pts = [a, M(a, e, .5), M(e, M(a, d, .5), .1), M(e, d, .5), M(e, d, .93)]; const cc = P2(J.chest); pts[0] = [lerp(a[0], cc[0], .13), a[1] + S * .026]; const fold = ((a[0] - e[0]) * (d[0] - e[0]) + (a[1] - e[1]) * (d[1] - e[1])) / ((Math.hypot(a[0] - e[0], a[1] - e[1]) * Math.hypot(d[0] - e[0], d[1] - e[1])) || 1), T = tube(pts, w, 6), n = T.L.length;
    const fa0 = Math.atan2(d[1] - e[1], d[0] - e[0]), ang = h.angf ? h.angf(fa0) : h.ang ?? fa0 + (h.dang ?? 0), hs = S * .098 * (kid ? .92 : 1) * (h.size ?? 1), side = h.side ?? (s * (facing >= 0 ? 1 : -1));
    const wr = M(e, d, .97);
    const HO = { pose: h.pose ?? 'relax', side, skin: K.skin, lw: Math.max(1.2, lw * .8), fat: kid ? 1.3 : 1.08, thumbFirst: h.thumbFirst, skip: h.skip, wide: h.wide ?? .86, nails: h.nails, noThumb: h.noThumb }, info = { wr, ang, hs, HO };
    if (!h.hTop) h.under?.(ctx, d, ang, J);
    if (!h.noHand && !h.hTop) { if (K.short) { const F = tube([M(e, d, 0), M(e, d, .5), d], [w[2] * .72, w[3] * .7, w[4] * .66], 5); paint(ctx, F.poly, K.skin, { k: S * .01 }); ink(ctx, F.L, lw * .8, { raw: true, seed: 151 }); ink(ctx, F.R, lw * .8, { raw: true, seed: 152 }); }
      hand(ctx, wr[0], wr[1], ang, hs, { pose: h.pose ?? 'relax', side, skin: K.skin, lw: Math.max(1.2, lw * .8), fat: kid ? 1.3 : 1.08, thumbFirst: h.thumbFirst, skip: h.skip, wide: h.wide ?? .86, nails: h.nails }); }
    h.over?.(ctx, d, ang, J);
    const dots = (Tb, u0, u1) => { if (!K.dots || S <= 380) return; const N = Tb.L.length - 1; ctx.fillStyle = rgba(C('#f3ddd0'), .75); for (let i = 0; i < 7; i++) for (const v of i % 2 ? [-.55, .55] : [0]) { const u = (i + .5) / 7; if (u < u0 || u > u1) continue; const k = Math.min(N - 1, Math.floor(u * N)), f = u * N - k, l = M(Tb.L[k], Tb.L[k + 1], f), r = M(Tb.R[k], Tb.R[k + 1], f), p = M(l, r, .5 + v * .5); ctx.beginPath(); ctx.arc(p[0], p[1], S * .0050, 0, TAU); ctx.fill(); } };
    if (fold > .05) { // khuỷu gập gắt: hai ống nối ở khuỷu tròn, viền chỉ ở mép ngoài khối
      const po = { k: S * .014, ax: ax[0], ay: ax[1], rim: 0, off: 0, light: .06, ky: .1, knock: 0, a: 1, sh: .14 }, UA = tube([pts[0], M(a, e, .5), e], [w[0], w[1], w[2] * .93], 8), FA = tube([e, M(e, d, .5), M(e, d, .93)], [w[2] * 1.05, w[3], w[4]], 8), ins = (p, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const a = Q[i], b = Q[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const runs = (Pl, hide, sd, al = .93) => { let R = []; const fl = () => { if (R.length > 2) ink(ctx, R, lw, { raw: true, seed: sd, taper: .35, alpha: al }); R = []; }; for (const p of Pl) hide(p) ? fl() : R.push(p); fl(); };
      paint(ctx, UA.poly, K.top, po); const rt = p => TP && inT(p) && Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) < w[0] * 1.7; const sm = resamp([...UA.poly, UA.poly[0]]); dots(UA, 0, 1); runs(sm, p => ins(p, FA.poly) || rt(p), 181); paint(ctx, FA.poly, K.top, po); dots(FA, .1, .85); const sf = resamp([...FA.poly, FA.poly[0]]), k0 = sf.length >> 1, sg = [...sf.slice(k0), ...sf.slice(0, k0)]; runs(sg, p => ins(p, UA.poly), 182); runs(sg, p => !ins(p, UA.poly) || Math.hypot(p[0] - e[0], p[1] - e[1]) < w[2] * 1.5, 183, .9 * clamp((fold - .05) * 5));
      if (S > 380) { const c = M(e, d, .80), an = Math.atan2(d[1] - e[1], d[0] - e[0]) + Math.PI / 2, r = w[4] * .95; ink(ctx, [[c[0] - Math.cos(an) * r, c[1] - Math.sin(an) * r], [c[0] + (d[0] - e[0]) * .03, c[1] + (d[1] - e[1]) * .03], [c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r]], lw * .5, { seed: 184, alpha: .6 }); }
    } else {
    paint(ctx, T.poly, K.top, { k: S * .014, ax: ax[0], ay: ax[1], rim: 0, off: 0, light: .06, ky: .1, knock: 0, a: 1, sh: .14 }); dots(T, 0, .93);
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
  if (facing > -.25) { if (K.collar === 'hood') { const c = P2(add3(J.neck, [0, .012, -.05])), w = S * B.sh * .78, h = S * .03, Q = loop([[c[0] - w, c[1] + h * .9], [c[0] - w * .8, c[1] - h * .3], [c[0], c[1] - h * .9], [c[0] + w * .8, c[1] - h * .3], [c[0] + w, c[1] + h * .9], [c[0], c[1] + h * 1.6]]); paint(ctx, Q, mix3(hx(K.top), [90, 50, 40], .25), { k: S * .01 }); inkLoop(ctx, Q, lw * .8, { seed: 171 }); } neck(); if (o.preHead) o.preHead(ctx, J, at); if (K.collar === 'hood' ) { hd(); collar(true); } else { collar(true); hd(); } } else { neck(); hd(); if (K.collar === 'hood') collar(true); else collar(true); }
  o.postHead?.(ctx, J, at);
  for (const s of (o.armOrder ?? (sin(yaw) > 0 ? [1, -1] : [-1, 1]))) if (dep(s) > 0) arm(s);
  o.post?.(ctx, J, at);
  return J;
}

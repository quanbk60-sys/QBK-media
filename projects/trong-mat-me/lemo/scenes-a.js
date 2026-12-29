// Cảnh 1–4
import { G, W, H, C, paper, clamp, lerp, ss, seg, ez, eo, bump, key, mixA, ink, inkLoop, paint, loop, tube, ellipse, shadow, steam, blob, toPath, rgba, INK, PAPER, line, wsh, poly, box, rect, round, tmp, bloomOver, TAU, mix3, hx } from './core.js';
import { fig, mom, ban, other, walk, hand, head, mixHand, handPose, skel, ADULT } from './chars.js';
import { bg, layer, street, st, farWalker, waiting, CH, kitchen, clockFace, pot, counter, leaves } from './sets.js';
export const cam = (ctx, cx, cy, z, rot = 0) => { ctx.translate(540, 960); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy); };
// đi theo đường: P các điểm [x, sâu], trả vị trí + hướng theo quãng đường
export function along(P, s) { const Q = loopless(P); let L = 0; for (let i = 1; i < Q.length; i++) { const d = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (L + d >= s || i === Q.length - 1) { const f = clamp((s - L) / (d || 1)), a = Q[Math.max(0, i - 3)], b = Q[Math.min(Q.length - 1, i + 3)], p = Q[Math.max(0, i - 4)], q = Q[Math.min(Q.length - 1, i + 2)]; const ang = (u, v) => Math.atan2(v[0] - u[0], v[1] - u[1]); return { x: lerp(Q[i - 1][0], Q[i][0], f), z: lerp(Q[i - 1][1], Q[i][1], f), yaw: lerp(ang(p, q), ang(a, b), f) }; } L += d; } }
const loopless = P => { const o = []; for (let i = 0; i < P.length - 1; i++) { const g = j => P[clamp(j, 0, P.length - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < 14; k++) { const t = k / 14, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P[P.length - 1]); return o; };

// ---- người trên phố: X (m), Z0, v (m/s, dương = đi về phía máy) ----
export const CROWD = [[-1.35, 13, 1.15], [1.25, 11.5, 1.25], [-.95, 3.0, -1.05], [1.0, 2.7, -1.2], [-2.0, 9.5, 1.2], [2.2, 14.5, 1.3], [.75, 15, 1.05], [-.7, 17.5, 1.25], [1.75, 6.4, -1.0], [-1.7, 5.6, -1.15], [.2, 21, 1.2], [-2.7, 15.5, 1.0], [2.9, 9, -1.1], [-1.15, 21.5, 1.3], [1.5, 22, 1.2]];
export function crowdDraw(ctx, t, hero, o = {}) { // hero: {Z, draw}
  const L = CROWD.map(([X, Z0, v], i) => ({ i, X, Z: Z0 - v * t, v })).filter(p => p.Z > 1.55 && p.Z < 26); for (let i = 0; i < 40; i++) { const r = k => { const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return n - Math.floor(n); }, away = r(3) < .5, v = (away ? -1 : 1) * (.75 + r(4) * .45); L.push({ far: 1, i, X: (((i * .618) % 1) - .5) * 7.4, Z: 17.5 + i * .46 + r(2) * 1.2 - v * (t - 2.5), v, away, r: r(5) }); }
  L.push({ hero: 1, Z: hero.Z }); L.sort((a, b) => b.Z - a.Z);
  for (const p of L) { if (p.hero) { hero.draw(); continue; } const q = st(p.X, p.Z); if (p.far) { if (p.Z < 14.5) continue; farWalker(ctx, q.x, q.y, (1.56 + p.r * .16) * q.s, Math.abs(p.v) * t / 1.65 / .58 * Math.PI * 2 + p.i * 1.7, p.i, p.away); continue; } const S = 1.65 * q.s * (.96 + (p.i * 37 % 10) * .009); if (q.x < -S * .3 || q.x > 1080 + S * .3) continue; const d = Math.abs(p.v) * t / 1.65 + p.i * .23, toward = p.v > 0; o.before?.(p);
    shadow(ctx, q.x + S * .05, q.y, S * .16, S * .035, .3); const L2 = other(p.i); fig(ctx, { x: q.x, y: q.y, S, yaw: toward ? (p.i % 2 ? .12 : -.12) : Math.PI + .1, pitch: q.pitch, look: L2, walk: walk(d, .29), head: { yaw: toward ? (p.X > 0 ? .28 : -.28) : .2, pitch: .05 }, ex: { eye: .8, blush: .1 }, seed: p.i, lw: clamp(S * .0034, 1.6, 4.6),
      mid: toward && p.i % 3 === 0 ? (c, J, at) => { const a = at(.93, -.5), b = at(.1, .9); ink(c, [[a[0], a[1]], [(a[0] + b[0]) / 2 + S * .015, (a[1] + b[1]) / 2], [b[0], b[1]]], S * .012, { taper: .2 }); } : null, hr: p.i % 4 === 1 ? { p: [-.13, .60, .2], pose: 'hold', over: (c, d2, a) => { const Q = loop([[-.026, -.075], [.026, -.075], [.026, .025], [-.026, .025]].map(([u, v]) => [d2[0] + u * S, d2[1] + v * S - S * .01]), 3); paint(c, Q, '#5b5f68', { k: 3 }); inkLoop(c, Q, 2); } } : undefined }); }
}
export function s1(ctx, t) {
  cam(ctx, 540, lerp(900, 960, ez(t, 0, 4.6)), key(t, [[0, 1.22], [4.9, 1.03]]));
  bg(ctx, 'street', street); const Z = 9.4 - .78 * t, q = st(0, Z), S = 1.65 * q.s;
  crowdDraw(ctx, t, { Z, draw: () => { shadow(ctx, q.x + S * .05, q.y, S * .17, S * .04, .34); fig(ctx, { x: q.x, y: q.y, S, yaw: .06, pitch: q.pitch, look: ban(), walk: walk(.78 * t / 1.65, .26), head: { yaw: key(t, [[0, 0], [2.6, 0], [3.4, -.42], [4.1, -.35], [4.8, .1]]), pitch: key(t, [[0, .08], [2.6, .05], [3.5, -.02], [4.8, .2]]) }, ex: { eye: .95, sad: key(t, [[2.5, .1], [4.5, .7]]), smile: -.2, blush: .3 } }); } });
}
export function s2(ctx, t) { // cận: dòng người trôi, bạn nhạt vào giấy
  const u = seg(t, 4.7, 7.8); cam(ctx, 540, 960, lerp(1.0, 1.07, ss(u)));
  ctx.save(); ctx.translate(540, 700); ctx.scale(1.5, 1.5); ctx.translate(-560, -430); bg(ctx, 'street', street); ctx.restore(); ctx.fillStyle = rgba(PAPER, .5); ctx.fillRect(-200, -200, 1500, 2400);
  const pass = (x0, v, S, y, i, f) => { const x = x0 + v * (t - 4.6); if (x < -500 || x > 1580) return; G.fade = f; fig(ctx, { x, y, S, yaw: v > 0 ? 1.42 : -1.42, look: other(i), walk: walk(Math.abs(v) * (t - 4.6) / S + i * .2, .29), ex: { eye: .75 }, lw: 4.2 }); G.fade = 0; };
  pass(-560, 520, 1750, 2050, 1, .45); pass(1500, -470, 1800, 2080, 4, .4); pass(-1250, 540, 1700, 2030, 3, .42); pass(2350, -560, 1760, 2060, 2, .45);
  const fd = ez(t, 5.9, 7.5) * .86; G.fade = fd;
  fig(ctx, { x: 540, y: 2330, S: 2080, yaw: key(t, [[4.6, -.32], [6.0, -.2], [7.5, -.1]]), look: ban(), lw: 5.4, walk: { l: [0, 0, 0], r: [0, 0, 0], bob: .004 * Math.sin(t * 5.6), swing: .2 * Math.sin(t * 2.8), sway: .004 * Math.sin(t * 2.8) }, head: { yaw: key(t, [[4.7, -.25], [5.6, .3], [6.6, .1]]), pitch: key(t, [[5.0, .02], [6.4, .28]]) }, ex: { eye: key(t, [[4.8, 1], [5.55, 1], [5.65, .05], [5.8, 1], [6.3, .75], [6.95, .2], [7.4, .1]]), gx: key(t, [[4.8, -.6], [5.5, .7], [6.4, .1]]), gy: key(t, [[5.8, 0], [6.4, .5]]), sad: key(t, [[4.8, .4], [6.4, 1]]), smile: -.35, blush: .25 } });
  G.fade = 0; pass(1750, -640, 2500, 2960, 5, .22); pass(-1500, 700, 2450, 2960, 6, .25);
}
// ngồi ↔ đứng: k=0 đứng, 1 ngồi
const sitP = (k, z = .06) => ({ hipY: lerp(ADULT.hip, .292, k), hipZ: lerp(z, -.17, k), lean: .06 + .55 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0), fl: [.058, .042, z], fr: [-.058, .042, z + .02], knee: [[.16, .05, 1], [-.16, .05, 1]] });
const lap = (k, S0) => { const e = ss(clamp(k * 1.4 - .2)); return { l: mixA([.15, .27, .06], [.055, .335, .06], e), r: mixA([-.15, .27, .05], [-.05, .345, .07], e) }; };
export function s3(ctx, t) {
  cam(ctx, key(t, [[7.4, 540], [9.7, 540], [11.0, 575], [13, 545]]), 1005, key(t, [[7.4, 1.0], [9.6, 1.09], [11.2, 1.0], [13.6, 1.06]])); bg(ctx, 'waiting', waiting); const S = CH.s, g = CH.g, pitch = .1, day = ez(t, 10.95, 11.7);
  const seated = (x, look, o = {}) => { const p = sitP(1); fig(ctx, { x, y: g, S, pitch, look, ...p, hl: { p: lap(1).l, pose: 'relax', ang: 2.2, side: -1 }, hr: { p: lap(1).r, pose: 'relax', ang: .9, side: 1 }, ...o }); };
  // hai người hàng xóm: xem báo, xem điện thoại
  seated(CH.xs[1], other(0), { yaw: .1, seed: 2, head: { pitch: .32 + .03 * Math.sin(t * 1.3), yaw: -.1 }, ex: { eye: .55, blush: .1 }, hl: { p: [.095, .440, .20], pose: 'hold', ang: -1.75, side: -1, order: 1, pole: [.5, -1, -.2], noThumb: 1 }, hr: { p: [-.095, .440, .20], pose: 'hold', ang: -1.39, side: 1, order: 1, pole: [-.5, -1, -.2], noThumb: 1 }, post: (c, J) => { const y = J.pr([0, .47, .23]), f = 3 * Math.sin(t * 2.1), Q = [[y[0] - 152, y[1] - 98 + f], [y[0], y[1] - 74], [y[0] + 152, y[1] - 98 - f], [y[0] + 154, y[1] + 98], [y[0], y[1] + 112], [y[0] - 154, y[1] + 98]]; paint(c, Q, '#f3eee2', { k: 8, sh: .14 }); inkLoop(c, Q, 3.4); ink(c, [[y[0], y[1] - 74], [y[0], y[1] + 112]], 2.4); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) ink(c, [[y[0] + s * 16, y[1] - 48 + k * 24], [y[0] + s * 130, y[1] - 62 + k * 24]], k ? 2 : 6, { alpha: .45, seed: k }); } });
  seated(CH.xs[3], other(3), { yaw: -.12, seed: 5, head: { pitch: .42, yaw: -.12 + .1 * Math.sin(t * .8) }, ex: { eye: .5, blush: .1 }, hl: { p: lap(1).l, pose: 'relax', ang: 2.2, side: -1 } });
  // bạn: ngẩng nhìn số, đứng dậy, rời ghế
  const mover = (P, s, k, look, o) => { const q = along(P, s), S2 = S * (1 + q.z * .26), wk = walk(s, .24, clamp(s * 5) * (1 - k)), p = sitP(k); const w = clamp(s * 4) * (1 - k); const yawW = (o.yawK ?? 1) * q.yaw; const L = lap(k), sw = wk.swing * .10 * w;
    shadow(ctx, 540 + q.x * S, g + q.z * 330 + 6, S * .17, S * .032, .3 * (1 - k)); fig(ctx, { x: 540 + q.x * S, y: g + q.z * 330, S: S2, pitch, look, yaw: yawW, hipY: p.hipY + wk.bob * w - .012 * w, hipZ: lerp(p.hipZ, 0, w), lean: p.lean, knee: p.knee, fl: [lerp(.058, .045, w), .042 + wk.l[1] * w, lerp(.06, wk.l[0], w), wk.l[2] * w], fr: [lerp(-.058, -.045, w), .042 + wk.r[1] * w, lerp(.08, wk.r[0], w), wk.r[2] * w], hl: { p: [L.l[0], L.l[1] + .25 * (1 - k), L.l[2] - sw], pose: 'relax', pole: [.12, -.7, -1], side: 1 }, hr: { p: [L.r[0], L.r[1] + .25 * (1 - k), L.r[2] + sw], pose: 'relax', pole: [-.12, -.7, -1], side: -1 }, ...o }); };
  const k1 = 1 - ez(t, 9.75, 10.55), d1 = 1.05 * (t > 10.35 ? (() => { const u = t - 10.35; return u < .5 ? u * u : u - .25; })() : 0);
  if (d1 < 1.35) mover([[0, 0], [0, .16], [.16, .30], [.5, .34], [1.6, .34]], d1, k1, ban(), { yawK: 1, head: { yaw: key(t, [[7.6, 0], [10.3, 0], [10.9, .1]]), pitch: key(t, [[7.7, .3], [8.2, -.32], [9.0, -.3], [9.5, .3], [10.6, .1]]) }, ex: { eye: key(t, [[7.7, .5], [8.1, 1], [9.1, 1], [9.5, .5], [10.5, .8]]), gy: key(t, [[7.7, .3], [8.2, -.6], [9.4, .4]]), sad: .5, smile: -.2, blush: .25 } });
  // người khác vào ngồi
  const N = [[-1.5, .34], [-.5, .34], [-.12, .30], [0, .17], [0, 0]]; const Ln = 1.71, d2 = Ln * key(t, [[10.6, 0], [12.25, 1]]) , tn = ez(t, 11.75, 12.3), k2 = ez(t, 12.2, 12.95);
  if (t > 10.6) { const q = along(N, d2), yw = lerp(Math.PI / 2, 0, tn), wk = walk(d2, .24, 1 - ez(t, 11.95, 12.25)), p = sitP(k2), w = 1 - ez(t, 11.95, 12.25), L = lap(k2), look = other(5); shadow(ctx, 540 + q.x * S, g + q.z * 330 + 6, S * .17, S * .032, .3 * (1 - k2));
    fig(ctx, { x: 540 + q.x * S, y: g + q.z * 330, S: S * (1 + q.z * .26), pitch, look, yaw: yw, hipY: p.hipY + wk.bob, hipZ: lerp(p.hipZ, 0, w), lean: p.lean, knee: p.knee, fl: [.058, .042 + wk.l[1], wk.l[0] + .06 * (1 - w), wk.l[2]], fr: [-.058, .042 + wk.r[1], wk.r[0] + .08 * (1 - w), wk.r[2]], hl: { p: [L.l[0], L.l[1] + .25 * (1 - k2), L.l[2] - .1 * wk.swing], pole: [.12, -.7, -1] }, hr: { p: [L.r[0], L.r[1] + .25 * (1 - k2), L.r[2] + .1 * wk.swing], pole: [-.12, -.7, -1] }, head: { yaw: key(t, [[12.2, 0], [12.9, .1]]), pitch: key(t, [[12.4, .05], [13.1, .2]]) }, ex: { eye: .8, blush: .1 } }); }
  // tiền cảnh: chậu cây
  layer(ctx, 'waitfg', x => { round(x, [[-90, 1690], [130, 1690], [100, 1990], [-70, 1990]], '#a79a8d', 5); for (let i = 0; i < 9; i++) { const a = -2.6 + i * .28, L = 250 + i % 3 * 60; const T = tube([[20, 1700], [20 + Math.cos(a) * L * .5, 1700 + Math.sin(a) * L * .62], [20 + Math.cos(a) * L, 1700 + Math.sin(a) * L * .8 + 30]], [6, 32, 3], 8); paint(x, T.poly, '#93a08c', { k: 14 }); inkLoop(x, T.poly, 4); ink(x, T.Q, 2.4, { alpha: .6 }); } });
}
// ---- cảnh 4 ----
export function s4(ctx, t) {
  const col = c => { cam(c, key(t, [[13.2, 520], [15.4, 540], [18.8, 570]]), key(t, [[13.2, 980], [18.8, 930]]), key(t, [[13.2, 1.0], [18.8, 1.1]])); bg(c, 'kitchen4', x => kitchen(x, { clock: 1 })); clockFace(c, 850, 455, 118, 22 + t * .1);
    const st2 = 1 - ez(t, 15.3, 15.75), a = 3.6 * t, stir = [Math.cos(a) * 52 * st2, Math.sin(a) * 14 * st2]; const PX = 760, PY = 1130;
    const up = ez(t, 15.45, 16.15), back = ez(t, 17.35, 18.0); const hx0 = PX - 74 + stir[0], hy0 = PY - 150 + stir[1];
    const front4 = () => {
    layer(c, 'counter4', x => { counter(x, 1262); box(x, 560, 1246, 420, 34, '#6d6a70', { ink: 3.4 }); });
    for (let i = 0; i < 5; i++) { const x0 = 690 + i * 36, f = 13 + 4 * Math.sin(t * 9 + i * 2); const Q = loop([[x0 - 8, 1250], [x0 - 7, 1250 - f * .7], [x0, 1250 - f * 1.6], [x0 + 7, 1250 - f * .7], [x0 + 8, 1250]], 4); c.fillStyle = rgba(C('#6f9fd0'), .8); c.fill(toPath(Q)); }
    pot(c, PX, PY, 330, 150);
    };
    fig(c, { postHead: front4, x: 400, y: 2090, S: 1720, yaw: lerp(.62, .5, up), look: mom(.62), noLegs: 1, lean: .1 - .05 * up, head: { yaw: key(t, [[13.2, -.14], [15.45, -.14], [16.1, .60], [17.35, .60], [18.0, -.75], [18.8, -.8]]), pitch: key(t, [[13.2, .38], [15.45, .36], [16.15, -.30], [17.35, -.28], [18.0, .06]]), roll: key(t, [[17.3, 0], [18.1, -.06]]) }, ex: { eye: key(t, [[13.2, .7], [15.5, .65], [16.0, 1], [16.9, 1], [17.0, .05], [17.14, 1], [18.2, .9]]), gx: key(t, [[15.4, .2], [15.8, .6], [17.4, .6], [17.8, -.6]]), gy: key(t, [[15.4, .5], [15.8, -.5], [17.5, -.4], [17.9, 0]]), smile: key(t, [[16, .1], [17.5, .1], [18.2, .65]]), sad: key(t, [[15.6, .1], [16.4, .5], [18, .25]]), brow: .3 * up * (1 - back) },
      hr: { scr: [hx0, hy0], z: .2, order: 1, pole: [-.7, -.8, -.3], pose: 'grip', side: -1, dang: .55, under: (cc, d, HA) => { const gr = [d[0] + Math.cos(HA) * 92, d[1] + Math.sin(HA) * 92]; ink(c, [[gr[0] - 26, gr[1] - 92], gr, [PX + stir[0] * .9 - 20, PY + 6 + stir[1]]], 13, { taper: .1, wob: .2, col: [122, 84, 60] }); } }, hl: { scr: [560, 1215], z: .22, pose: 'flat', ang: .5, order: -1 } });
    steam(c, PX, PY - 10, 420, t, { n: 3, gap: 78, w: 1.3 });
    layer(c, 'fg4', x => { round(x, [[90, 1250], [250, 1250], [276, 1190], [64, 1190]], '#d5dbd4', 4, { k: 14 }); for (const [X, Y, r, q] of [[120, 1172, 34, '#8fae6e'], [180, 1160, 40, '#7fa04a'], [222, 1178, 30, '#a8bd74']]) round(x, ellipse(X, Y, r, r * .8, 9).map((p, i) => [p[0] + (i % 2 ? 5 : -5), p[1]]), q, 3, { k: 8 }); });
  };
  const r = 2600 * Math.pow(seg(t, 13.75, 16.2), 1.5);
  if (r < 2550) { G.mono = true; ctx.save(); col(ctx); ctx.restore(); G.mono = false; if (r > 0) { const b = tmp(2), x = b.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); paper(x); x.save(); col(x); x.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); bloomOver(ctx, b, [[760, 1080]], r); ctx.restore(); } } else col(ctx);
}

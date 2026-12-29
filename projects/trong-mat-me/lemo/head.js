// Đầu nhân vật (vòng 2): mắt to có ánh sáng, tóc từng lọn nhọn, bóng tóc đổ lên trán, nét màu nâu mảnh.
import { G, C, hx, clamp, lerp, ss, mix3, rgba, INK, PAPER, TAU, spline, loop, tube, ink, inkLoop, toPath, blob, bbox } from './core.js';
const cos = Math.cos, sin = Math.sin;
const FACE = [[0, .60, .80], [0, .30, .91], [0, .10, .92], [0, -.04, .90], [0, -.18, .95], [0, -.28, 1.05], [0, -.35, .98], [0, -.43, .91], [0, -.51, .94], [0, -.57, .91], [0, -.64, .93], [0, -.74, .87], [0, -.88, .86], [0, -.965, .76], [0, -1.0, .64]];
const EDGE = [[.10, -1.0, .60], [.25, -.945, .50], [.46, -.80, .36], [.63, -.56, .22], [.74, -.26, .14], [.79, .03, .20], [.76, .28, .38], [.60, .46, .60], [.32, .57, .74]];
const fz = (x, y) => .93 * Math.sqrt(Math.max(.05, 1 - (x / .98) ** 2 - (Math.min(0, y) / 1.5) ** 2 - (Math.max(0, y) / 1.1) ** 2));
// nối các đoạn cong, giữ góc nhọn ở điểm nối
const cusp = (...S) => S.flatMap((s, i) => { const q = s.length > 2 ? spline(s, 6) : s; return i ? q.slice(1) : q; });
const softFill = (ctx, path, c, a) => { ctx.fillStyle = rgba(c, a); ctx.fill(path); };
export function head(ctx, o) {
  const { x, y, R, look: K } = o, yaw = o.yaw ?? 0, ph = o.pitch ?? 0, cp = o.cam ?? 0, roll = o.roll ?? 0, lw = (o.lw ?? 3) * .8, ex = o.ex ?? {}, age = K.age ?? 0, det = R > 60, kid = K.B?.R > .1;
  const cr = cos(roll), sr = sin(roll), sy = sin(yaw), cy = cos(yaw);
  const pr = p => { const y1 = p[1] * cos(ph) - p[2] * sin(ph), z1 = p[2] * cos(ph) + p[1] * sin(ph), X = p[0] * cy + z1 * sy, z2 = z1 * cy - p[0] * sy, Y = y1 * cos(cp) - z2 * sin(cp), Z = z2 * cos(cp) + y1 * sin(cp); return [x + R * (X * cr + Y * sr), y - R * (Y * cr - X * sr), Z]; };
  const hc = hx(K.hairC), front = cy * cos(ph + cp) > -.55, farK = ss((Math.abs(sy) - .64) / .24), farS1 = sy > 0 ? 1 : -1;
  const bunny = K.hair === 'bun' || K.hair === 'bunhi', man = K.hair === 'man' || K.hair === 'cap', short = K.hair === 'short', long = K.hair === 'long';
  const HC = C(hc), HD = mix3(HC, G.mono ? [70, 66, 70] : [40, 22, 34], .42), HL = mix3(HC, G.mono ? [250, 246, 240] : [255, 214, 170], .42), LINE = G.fade ? mix3(INK, PAPER, G.fade) : G.mono ? INK : mix3([58, 36, 32], HC, .15);
  const hink = (P, w, q = {}) => ink(ctx, P, w, { col: LINE, ...q });
  const fadeInk = c => G.fade ? mix3(c, PAPER, G.fade) : c;
  const bunS = K.hair === 'bun' ? -.66 * Math.tanh(3 * sin(yaw + .45)) : 0;
  // ---- khối tóc sau ----
  const cap = () => {
    const big = man ? .97 : short ? 1.03 : .99, c = pr([0, .13, -.10]), n = 48, P = [], low = long ? 1.25 : short ? .98 : man ? .90 : .92;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, dx = cos(a), dy = sin(a); let r = big * (1 + (short ? .014 * sin(a * 5 + 1) : .008 * sin(a * 5))), X = dx * r, Y = dy * r * (dy > 0 ? low : 1.02); if (dy > 0) X = X * (1 - (long ? .12 : .30) * dy * dy) - sy * .22 * dy; P.push([c[0] + R * (X * cr - Y * sr), c[1] + R * (Y * cr + X * sr)]); }
    return P;
  };
  // một lọn tóc: ống thuôn, đuôi nhọn
  const lock = (L, w, q = {}) => {
    const P = L.map(pr); if (P[Math.floor(P.length / 2)][2] < (q.min ?? -.12)) return;
    const m = P.length - 1, T = tube(P, P.map((_, i) => R * w * (i === m ? .02 : i === 0 ? (q.w0 ?? .55) : 1 - .55 * Math.max(0, i / m - .4))), 6), n = T.L.length;
    softFill(ctx, toPath([...T.L, ...T.R.slice().reverse()]), HC, 1);
    if (R > 24) { hink(T.L.slice(q.cut ?? 3), lw * .75, { raw: true, seed: 7, taper: 1, wob: .3 }); hink(T.R.slice(q.cut ?? 3), lw * .6, { raw: true, seed: 9, taper: 1, wob: .3 }); if (det) hink(T.Q.slice(4, n - 3), lw * .4, { raw: true, alpha: .4, seed: 5, taper: 1.2, wob: .2 }); }
  };
  // tối dần xuống gáy
  const shade = (path, [x0, y0, x1, y1]) => { ctx.save(); ctx.clip(path); const g = ctx.createLinearGradient(x0, y0, lerp(x0, x1, .35), y1); g.addColorStop(0, rgba(HL, .30)); g.addColorStop(.35, rgba(HL, 0)); g.addColorStop(.55, rgba(HD, 0)); g.addColorStop(1, rgba(HD, .75)); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); };
  // dải bóng răng cưa mềm trên đỉnh tóc
  const gloss = () => {
    if (R < 26) return;
    for (const [e0, a, w] of [[.80, .55, .085], [.98, .28, .035]]) {
      const U = [], D = []; let z = 0;
      for (let i = 0; i <= 26; i++) { const l = lerp(-1.15, 1.15, i / 26), k = Math.pow(Math.max(0, Math.sin(Math.PI * i / 26)), .7), zz = (i % 2 ? .45 : 1) * w * k, e = e0 + .06 * cos(l * 2), p = d => pr([sin(l) * sin(e + d) * 1.045, cos(e + d) * 1.07 + .07, cos(l) * sin(e + d) * 1.045 - .04]); const q0 = p(0), vis = clamp(q0[2] * 3.5); z += Math.max(0, q0[2]); if (vis > 0) { U.push(p(-w * .5 * k * vis)); D.push(p(zz * vis)); } }
      if (z / 27 < .12 || U.length < 4) continue; softFill(ctx, toPath([...spline(U, 3), ...D.reverse()]), HL, a * clamp((z / 27 - .12) * 3));
    }
  };
  const capDraw = () => {
    const P = loop(cap(), 3), pa = toPath(P); softFill(ctx, pa, HC, 1); shade(pa, bbox(P)); inkLoop(ctx, P, lw, { seed: 11, col: LINE });
    if (short && R > 20) { for (const s of [1, -1]) { lock([[s * .74, .0, -.42], [s * .84, -.34, -.38], [s * .80, -.62, -.30], [s * .92, -.80, -.24]], .13, { min: -.7 }); lock([[s * .42, -.25, -.78], [s * .46, -.60, -.72], [s * .36, -.92, -.62]], .16, { min: -.9 }); } lock([[0, -.2, -.88], [0, -.62, -.82], [.08, -.98, -.70]], .17, { min: -.2 }); }
    if (R > 22) {
      const N = det ? 11 : 5; ctx.save(); ctx.clip(pa);
      for (let i = 0; i < N; i++) {
        const a = lerp(-2.7, 2.7, i / (N - 1)) + (i % 3) * .06, Q = [];
        for (let k = 0; k <= 6; k++) { const u = k / 6; let q; if (bunny) { const by = K.hair === 'bun' ? -.38 : .62, f = [sin(a) * .98, .25 + cos(a) * .75, .35], b = [bunS * .9, by, -.80], m = [lerp(f[0], b[0], u), lerp(f[1], b[1], u) + .42 * sin(Math.PI * u) * (cos(a) > -.2 ? 1 : .2), lerp(f[2], b[2], u)], l = Math.hypot(...m) || 1; q = m.map(v => v / l * 1.02); } else { const e = lerp(.1, long ? 2.4 : 1.9, u); q = [sin(a) * sin(e) * 1.02, cos(e) * 1.05 + .08, cos(a) * sin(e) * 1.02 - .08]; } Q.push(pr(q)); }
        const vis = Q.reduce((s, q) => s + q[2], 0) / 7; if (vis < -.05) continue;
        hink(Q, lw * (.35 + .2 * (i % 2)), { seed: 20 + i, alpha: .42 * clamp(vis * 4 + .2), from: .06 * (i % 4), to: .8 + .05 * (i % 4), wob: .4 });
        if (age > .1 && det && i % 2) ink(ctx, Q, lw * 1.1, { seed: 60 + i, col: C('#f4eee6'), alpha: .55 * age * clamp(vis * 4 + .2), from: .05, to: .9 });
      }
      ctx.restore();
    }
  };
  const bun = b => {
    const r = R * (K.hair === 'bun' ? .44 : .38), Q = loop([...Array(10)].map((_, i) => { const a = i / 10 * TAU; return [b[0] + cos(a) * r * (1 + .04 * sin(i * 4)), b[1] + sin(a) * r * .94]; })), pa = toPath(Q); softFill(ctx, pa, HC, 1); shade(pa, bbox(Q)); inkLoop(ctx, Q, lw * .9, { seed: 5, col: LINE });
    if (R > 24) for (const [k, a0] of [[.72, 2.3], [.46, 2.9], [.2, 3.4]]) hink([...Array(7)].map((_, i) => { const a = a0 + i * .62; return [b[0] + cos(a) * r * k, b[1] + sin(a) * r * k * .92]; }), lw * .5, { seed: 6 + k * 9, alpha: .55 });
  };
  const hairMass = () => { if (!bunny) return capDraw(); const b = pr(K.hair === 'bun' ? [bunS, -.34, -.88] : [0, .74, -.82]); if (b[2] < 0) { bun(b); capDraw(); } else { capDraw(); bun(b); } };
  const ear = s => {
    const e = pr([s * .82, -.14, -.02]), f = Math.abs(sy); if (e[2] < -.25) return;
    const rx = R * (.09 + .09 * f), ry = R * .18, Q = loop([...Array(8)].map((_, i) => { const a = i / 8 * TAU; return [e[0] + cos(a) * rx * (1 + .1 * sin(a)), e[1] + sin(a) * ry]; })); softFill(ctx, toPath(Q), C(mix3(hx(K.skin), [226, 140, 120], .18)), 1); inkLoop(ctx, Q, lw * .75, { seed: 31 });
    if (R > 40) ink(ctx, [[e[0] + rx * .3, e[1] - ry * .5], [e[0] - rx * .25, e[1] - ry * .1], [e[0] + rx * .2, e[1] + ry * .4]], lw * .45, { seed: 32, alpha: .5 });
  };
  // ---- mái tóc: hình để tô và để đổ bóng ----
  const lift = (p, k0) => { const z = p[2] * cy - p[0] * sy, k = clamp((k0 - z) / .4); return pr([p[0], lerp(p[1], Math.max(p[1], .55), k), p[2]]); };
  const nearK = ss((Math.abs(sy) - .25) / .55), prof = b => .98 - .62 * Math.pow(Math.max(0, b - .3), 1.4);   // near: kéo chân mái ra sau cho liền khối tóc; prof: mặt trước trán khi nhìn nghiêng
  const morph = T => T.map(p => { if (p[0] * farS1 > 0) { const b = lerp(p[1], Math.max(p[1], .30), farK); return lift([lerp(p[0], 0, farK), b, lerp(p[2], prof(b), farK)], .18 - .5 * farK); } return Math.abs(p[0]) > .84 ? lift([p[0], p[1], lerp(p[2], p[1] > .1 ? -.25 : .02, nearK)], .18) : Math.abs(p[0]) > .7 && p[1] > .5 ? lift([p[0], p[1], lerp(p[2], -.1, nearK)], .18) : lift(p, .18); });
  const bang = () => { // mái lởm chởm, đuôi nhọn
    const tips = short ? [[.80, -.44, .44], [.60, -.03, .81], [.31, -.01, .97], [.02, .02, 1.02], [-.29, -.03, .98], [-.57, -.01, .84], [-.80, -.44, .44]] : [[.80, -.26, .36], [.63, .14, .76], [.40, .20, .90], [.12, .26, .97], [-.22, .20, .96], [-.52, .10, .84], [-.80, -.26, .36]];
    const ny = short ? .27 : .46, last = tips.length - 2, S = [morph([tips[last + 1], [-.885, -.05, .32], [-.90, .28, .42], [-.74, .64, .54], [-.40, .97, .50], [0, 1.09, .40], [.40, .97, .50], [.74, .64, .54], [.90, .28, .42], [.885, -.05, .32], tips[0]])];
    for (let i = 0; i <= last; i++) { const a = tips[i], b = tips[i + 1], e = i === 0 || i === last, nx = lerp(a[0], b[0], i === 0 ? .55 : i === last ? .45 : .62), n = [nx, e ? .10 : ny + .05 * (i % 2), fz(nx, .3) + .05]; S.push(morph([a, [lerp(a[0], n[0], .35) - .015, lerp(a[1], n[1], .55), lerp(a[2], n[2], .5) + .03], n]), morph([n, [lerp(n[0], b[0], .62) - .03, lerp(n[1], b[1], .45), lerp(n[2], b[2], .5) + .03], b])); }
    return { Q: cusp(...S), low: S.slice(1).map((s, i) => farK > .35 && lerp(tips[i >> 1][0], tips[(i >> 1) + 1][0], i % 2 ? .75 : .25) * farS1 > .05 ? [] : spline(s, 6)), roots: tips.slice(1, -1) };
  };
  const PX = long ? -.20 : .18;
  const swoop = s => {
    const lo = long ? .10 : 0, T = [[PX, 1.09, .02], [PX, .94, .48], [PX, .60, .86], [lerp(PX, s * .38, .55), .47 - lo * .5, .92], [s * .46, .30 - lo, .87], [s * .68, .06 - lo, .68], [s * .80, -.20 - lo, .44], [s * .86, -.34 - lo * 3, .16], [s * .97, .10, -.02], [s * .91, .55, .02], [s * .6, .92, .02]], P = T.map(p => lift(p, .16)); return { P, Q: loop(P, 5) };
  };
  const fr = !front ? null : bunny || long ? (sy > 0 ? [1, -1] : [-1, 1]).map(s => ({ s, al: s === farS1 ? 1 - farK : 1, ...swoop(s) })).filter(k => k.al > 0) : [{ s: 0, al: 1, ...bang() }];
  const fringe = () => {
    if (!fr) return;
    for (const f of fr) { ctx.save(); ctx.globalAlpha *= f.al; const pa = toPath(f.Q), bx = bbox(f.Q); softFill(ctx, pa, HC, 1); ctx.clip(pa); const g = ctx.createLinearGradient(0, bx[1], 0, bx[3]); g.addColorStop(0, rgba(HL, .16)); g.addColorStop(.4, rgba(HL, .02)); g.addColorStop(1, rgba(HD, .45)); ctx.fillStyle = g; ctx.fillRect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]); ctx.restore(); }
    if (farK > .02) { const n = -farS1, b0 = man ? .44 : short ? .32 : .52, P = loop([[0, b0, prof(b0) - .02], [0, .68, prof(.68) + .02], [0, .88, prof(.88) + .02], [0, 1.06, .34], [n * .3, 1.08, .0], [n * .75, .70, -.1], [n * .70, .45, .35], [n * .35, b0 + .03, .87]].map(pr), 5); ctx.save(); ctx.globalAlpha *= clamp(farK * 4); softFill(ctx, toPath(P), HC, 1); ctx.restore(); hink([[0, .62, prof(.62) + .02], [0, .75, prof(.75) + .02], [0, .90, prof(.9) + .02], [0, 1.04, .38]].map(pr), lw * .8, { alpha: .9 * farK, seed: 77 }); }
    gloss();
    for (const f of fr) if (f.s) {
      const s = f.s; hink(f.P.slice(2, 8), lw * .85, { alpha: .9 * f.al, seed: 71 + s }); if (s === 1) hink(f.P.slice(0, 3), lw * .6, { alpha: .7 * f.al, seed: 70 });
      if (R > 24) for (let i = 1; i < (det ? 6 : 3); i++) {
        const u = i / (det ? 6 : 3), A = [PX, lerp(.66, 1.06, u), lerp(.82, .12, u)], B = [s * lerp(.80, .96, u), lerp(-.18, .12, u), lerp(.42, .02, u)], m = [s * lerp(.46, .62, u), lerp(.42, .84, u), lerp(.85, .28, u)];
        const Q = [A, [lerp(A[0], m[0], .5), (A[1] + m[1]) / 2 + .04, (A[2] + m[2]) / 2 + .06], m, [(m[0] + B[0]) / 2 + s * .05, (m[1] + B[1]) / 2 + .05, (m[2] + B[2]) / 2 + .04], B].map(pr); if (Q[2][2] <= 0) continue;
        hink(Q, lw * (.35 + .2 * (i % 2)), { alpha: .45 * f.al, seed: 73 + i + s * 9, from: .04 * i, to: .97 - .06 * (i % 3) }); if (age > .25 && i % 2) ink(ctx, Q, lw * 1.1, { alpha: .6 * age * f.al, seed: 88 + i, col: C('#f6f1ea'), from: .1, to: .85 });
      }
      if (f.al > .5) { if (bunny && R > 24) lock([[s * .70, .10, .66], [s * .80, -.16, .58], [s * .76, -.42, .56], [s * .84, -.66, .50]], .035, { cut: 1, w0: .8, min: .05 }); if (long) lock([[s * .80, .1, .50], [s * .90, -.4, .42], [s * .86, -.95, .40], [s * .78, -1.4, .36]], .15, { cut: 1, min: -.1 }); }
    } else {
      if (cy > .02) for (const [i, L] of f.low.entries()) hink(L, lw * .72, { raw: true, seed: 71 + i, taper: .7, wob: .3, alpha: .9 });
      if (R > 26 && cy > .02) for (const [i, m] of f.roots.entries()) if (!(farK > .1 && m[0] * farS1 > -.1)) hink([pr([m[0] * .35, 1.02, .42]), pr([m[0] * .8, .72, .76]), pr([m[0] * .96, m[1] + .12, m[2]])], lw * .45, { alpha: .42, seed: 74 + i, from: .1 });
    }
    if (short && R > 24) { lock([[.04, 1.04, .1], [-.02, 1.20, .06], [-.20, 1.30, .02]], .035, { cut: 0, w0: 1 }); lock([[.10, 1.04, .1], [.20, 1.16, .05], [.36, 1.19, .02]], .030, { cut: 0, w0: 1 }); }
    if (K.hair === 'cap') { const V = loop([[-.86, .22, .4], [-.8, .75, .4], [0, 1.18, .25], [.8, .75, .4], [.86, .22, .4], [.5, .26, 1.18], [0, .24, 1.34], [-.5, .26, 1.18]].map(pr), 5); softFill(ctx, toPath(V), C(K.top), 1); inkLoop(ctx, V, lw, { seed: 78 }); }
  };
  // ---- mặt ----
  const face = () => {
    const cN = FACE.map(pr), half = s => [...FACE.map(p => pr([p[0] - s * .012, p[1], p[2]])), ...EDGE.map((p, i) => pr([p[0] * s, p[1], p[2] + .22 * clamp(s * sy * 1.6) * Math.min(1, 1.15 * sin(2 * yaw) ** 2) * [0, 0, .15, .55, 1, .9, .45, .1, 0][i]]))], A = loop(half(1), 4), B = loop(half(-1), 4);
    if (sy > 0) ear(-1); else ear(1); if (Math.abs(sy) < .5) { if (sy > 0) ear(1); else ear(-1); }
    const pa = toPath(A), pb = toPath(B); ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(fadeInk(G.mono ? INK : [92, 52, 46]), .92); ctx.lineWidth = lw * 1.7; ctx.stroke(pa); ctx.stroke(pb); ctx.restore();
    const ar = Q => Q.reduce((k, p, i) => { const q = Q[(i + 1) % Q.length]; return k + p[0] * q[1] - q[0] * p[1]; }, 0), u = new Path2D(); u.addPath(pa); u.addPath(ar(A) * ar(B) < 0 ? toPath(B.slice().reverse()) : pb);
    const sk = C(K.skin), sd = C(mix3(hx(K.skin), [206, 112, 108], .42)); softFill(ctx, pa, sk, 1); softFill(ctx, pb, sk, 1);
    { const cl = new Path2D(); spline(cN, 4).forEach((p, i) => i ? cl.lineTo(p[0], p[1]) : cl.moveTo(p[0], p[1])); ctx.strokeStyle = rgba(sk, 1); ctx.lineWidth = 2.4; ctx.stroke(cl); }
    ctx.save(); ctx.clip(u, 'nonzero');
    const bx = bbox([...A, ...B]), g = ctx.createLinearGradient(bx[0], bx[1], bx[2], bx[3]); g.addColorStop(0, rgba(mix3(sk, [255, 248, 236], .5), .55)); g.addColorStop(.5, rgba(sk, 0)); g.addColorStop(1, rgba(sd, .55)); ctx.fillStyle = g; ctx.fillRect(bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]);
    if (fr) for (const f of fr) { ctx.save(); ctx.globalAlpha *= .62 * f.al; ctx.translate(R * .035, R * (.095 + .03 * clamp(ph * 2))); softFill(ctx, toPath(f.Q), sd, 1); ctx.restore(); }   // bóng tóc
    if (!G.mono) for (const s of [-1, 1]) {
      const q = pr([s * .47, -.40, fz(.47, -.4)]), v = clamp(q[2] * 2.2), bl = ex.blush ?? K.blush ?? .5; if (v <= 0) continue; blob(ctx, q[0], q[1], R * .27 * (.5 + .5 * v), R * .16, '#f0776f', bl * v * .95);
      if (det && bl > .25) for (const k of [-1, 0, 1]) ink(ctx, [[q[0] + k * R * .065 + R * .02, q[1] - R * .035], [q[0] + k * R * .065, q[1]], [q[0] + k * R * .065 - R * .02, q[1] + R * .035]], lw * .38, { alpha: .38 * v, col: C('#c9554e'), seed: 90 + k, wob: .1 });
    }
    ctx.restore(); feats(u);
  };
  const feats = FP => {
    const surf = (a, b, dz = 0) => { const z0 = fz(a, b), k = clamp(a * sy * 5) * clamp(Math.abs(sy) * 2); return pr([a, b, lerp(z0, Math.min(z0, .93 - .6 * Math.abs(a) - .12 * b * b), k) + dz]); };
    const E = ex.eye ?? 1, hap = ex.happy ?? 0, gx = ex.gx ?? 0, gy = ex.gy ?? 0, br = ex.brow ?? 0, sad = ex.sad ?? 0, sm = ex.smile ?? 0, op = ex.open ?? 0, EE = E >= 1 ? 1 : lerp(ss(clamp((E - .12) / .5)) * .5, E, clamp((E - .3) / .4)), wide = Math.max(0, E - 1);
    const LC = fadeInk(G.mono ? INK : [54, 30, 30]), sz = (kid ? 1.12 : 1) * (age > .3 ? lerp(1, .86, age) : 1) * (man ? .84 : 1), ey = kid ? -.23 : -.17, hw = .192 * sz, HU = .165 * sz, HD2 = .125 * sz;
    for (const s of [-1, 1]) {
      const ex0 = s * .375, farS = s * sy, c = surf(ex0, ey), v = clamp((c[2] - .02) * 7) * (1 - ss((farS - .75) / .08)); if (v <= 0) continue;
      ctx.save(); if (farS > .1) ctx.clip(FP, 'nonzero'); const top = [], bot = [], n = 10;
      for (let i = 0; i <= n; i++) {
        const u = i / n * 2 - 1, w = u * s, a = Math.abs(u), q = Math.pow(1 - Math.pow(a, 2.6), .72), low = ey - .055 - .075 * (1 - u * u), open = ey + HU * (1 + wide) * q - .03 * w - sad * .035 * Math.max(0, w), shut = lerp(low, ey - .06 + .10 * (1 - u * u), hap);
        top.push(surf(ex0 + u * hw, lerp(shut, open, EE))); bot.push(surf(ex0 + u * hw * .93, lerp(low, ey - HD2 * Math.pow(1 - Math.pow(a, 2.2), .8) - .03 * w, Math.max(.35, EE))));
      }
      if (EE > .1) {
        ctx.save(); ctx.globalAlpha *= clamp((EE - .1) * 5); const cl = toPath([...spline(top, 3), ...spline(bot, 3).reverse()]); softFill(ctx, cl, mix3([255, 253, 249], C(K.skin), .06), v); ctx.clip(cl);
        const ic = surf(ex0 + gx * .07, ey + .012 - gy * .055), fw = clamp(.30 + .78 * Math.max(0, c[2])), rx = R * .122 * sz * fw, ry = R * .160 * sz, iris = fadeInk(G.mono ? [96, 90, 92] : [112, 66, 42]);
        const g = ctx.createLinearGradient(0, ic[1] - ry, 0, ic[1] + ry); g.addColorStop(0, rgba(mix3(iris, LC, .85), 1)); g.addColorStop(.5, rgba(iris, 1)); g.addColorStop(1, rgba(mix3(iris, G.mono ? [220, 214, 206] : [236, 164, 92], .62), 1));
        ctx.globalAlpha *= v; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ic[0], ic[1], rx, ry, roll, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(LC, .9); ctx.lineWidth = Math.max(.8, R * .016); ctx.stroke();
        ctx.fillStyle = rgba(LC, .95); ctx.beginPath(); ctx.ellipse(ic[0], ic[1] - ry * .06, rx * .46, ry * .48, roll, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(0, R * .05); softFill(ctx, toPath([...top, [top[n][0], top[n][1] - R * .4], [top[0][0], top[0][1] - R * .4]]), G.mono ? [120, 114, 120] : [92, 60, 84], .32); ctx.restore();   // bóng mi
        ctx.fillStyle = 'rgba(255,255,255,.97)'; ctx.beginPath(); ctx.ellipse(ic[0] - rx * .36, ic[1] - ry * .40, rx * .34, ry * .27, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ic[0] + rx * .38, ic[1] + ry * .42, rx * .16 * (ex.wet ? 1.5 : 1), 0, TAU); ctx.fill(); ctx.restore();
      }
      { // mí trên: dải dày, thuôn ở khóe trong, hất nhẹ ở khóe ngoài
        const Q = s > 0 ? top : top.slice().reverse(), e = Q[n], d = Q[n - 1], dir = Math.sign(e[0] - d[0]) || s, shut = EE < .4 && hap < .5, wg = [e[0] + dir * R * .045, e[1] + R * (hap > .5 ? .035 : lerp(.03, -.030, EE))], S0 = spline([...Q, wg], 3), N = S0.length, th = R * (.030 + .016 * EE) * (man ? .8 : 1), Up = S0.map((p, i) => [p[0], p[1] - th * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(i / (N - 1), 1.25) * .97 + .03)), .8)]), band = toPath([...S0, ...Up.reverse()]);
        softFill(ctx, band, LC, v); ctx.strokeStyle = rgba(LC, v); ctx.lineWidth = Math.max(.7, R * .008); ctx.lineJoin = 'round'; ctx.stroke(band);
        if (det && !man) for (const k of [0, 1, 2]) { const b = Q[n - k]; ink(ctx, [b, [b[0] + dir * R * .03, b[1] + R * (shut ? .035 : -.03)], [b[0] + dir * R * (.062 - k * .014), b[1] + R * (shut ? .055 : -.068)]], lw * .55, { alpha: v * .85, seed: 44 + k, wob: .1, col: LC }); }
        if (det && EE > .3) { ink(ctx, (s > 0 ? bot : bot.slice().reverse()).slice(4, 10), lw * .5, { alpha: v * .55, seed: 47, wob: .15, col: LC }); ink(ctx, Q.slice(2, 10).map(p => [p[0], p[1] - R * .072 - th]), lw * .42, { alpha: v * .5 * EE, seed: 48, wob: .15, col: C('#b06a58') }); }
      }
      ink(ctx, [0, .25, .5, .75, 1].map(u => surf(s * lerp(.20, .58, u), ey + .355 * (.6 + .4 * sz) + .05 * sin(u * 2.5) + br * .07 + sad * .10 * (1 - u) - sad * .05 * u)), lw * (man ? 1.5 : 1.05), { alpha: v * .85, seed: 51, wob: .2, taper: 1, col: fadeInk(mix3(LC, HC, .45)) });
      if (age > .3 && R > 45) { const wc = C('#a8604e'); ink(ctx, [surf(s * .28, ey - .20), surf(s * .40, ey - .235), surf(s * .53, ey - .20)], lw * .5, { alpha: v * .5 * age, seed: 52, col: wc }); for (const k of [-1, 0, 1]) ink(ctx, [surf(s * .60, ey - .02 + k * .05), surf(s * .70, ey - .02 + k * .095)], lw * .5, { alpha: v * .55 * age, seed: 53 + k, col: wc }); ink(ctx, [surf(s * .22, -.42), surf(s * .31, -.52), surf(s * .32, -.63)], lw * .5, { alpha: v * .5 * age, seed: 57, col: wc }); }
      if (ex.tear) for (const [k, u0] of ex.tear) if (k === s && v > .6 && u0 > 0 && (Math.abs(sy) < .22 || s * sy < 0)) {
        const u = clamp(u0), q = i => surf(s * lerp(.42, .47, i), lerp(ey - .12, -.80, i)), h = [], N = 8; for (let i = 0; i <= N; i++) h.push(q(u * i / N));
        if (u > .04) { const T = tube(h, h.map((_, i) => R * (.010 + .012 * i / N)), 2); softFill(ctx, toPath(T.poly), C('#d9eefa'), .8 * v); }
        const e = q(u), rr = R * .058 * Math.min(1, u * 5), D = loop([[e[0], e[1] - rr * 1.7], [e[0] + rr * .8, e[1] + rr * .1], [e[0], e[1] + rr], [e[0] - rr * .8, e[1] + rr * .1]], 5); softFill(ctx, toPath(D), C('#dff1fb'), .97 * v); inkLoop(ctx, D, lw * .4, { alpha: .6 * v, seed: 66, col: C('#6f94b0') }); ctx.fillStyle = `rgba(255,255,255,${.95 * v})`; ctx.beginPath(); ctx.arc(e[0] - rr * .25, e[1], rr * .28, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    const sg = sy >= 0 ? 1 : -1, f = clamp(cy * 2.4), nc = fadeInk(G.mono ? INK : [160, 84, 70]);
    if (f > 0 && R > 14) { ink(ctx, [pr([sg * -.055, -.335, .93]), pr([sg * .01, -.365, .97]), pr([sg * .065, -.335, .96])], lw * .7, { alpha: .75 * f, seed: 58, wob: .15, col: nc }); if (Math.abs(sy) > .3 && Math.abs(sy) < .9) ink(ctx, [pr([sg * .05, -.10, .97]), pr([sg * .055, -.2, 1.02]), pr([sg * .05, -.29, 1.07])], lw * .5, { alpha: .45 * clamp((Math.abs(sy) - .3) * 4), seed: 59, wob: .15, col: nc }); }
    const mw = .135 + .055 * Math.max(0, sm), my = -.60, mv = clamp(pr([0, my, .92])[2] * 3); if (mv <= 0) return;
    const mz = q => .92 - q * q * 2.2, m = u => pr([u * mw, my + sm * .072 * (u * u) - sm * .03 - .0175 * (ex.tremble ?? 0) * sin(u * 7 + G.t * 9), mz(u * mw)]), top = [-1, -.6, -.25, 0, .25, .6, 1].map(m), mc = fadeInk(G.mono ? INK : [124, 48, 46]);
    if (op > .03) { const lo = [-1, -.6, 0, .6, 1].map(u => pr([u * mw * .9, my + sm * .045 * u * u - sm * .03 - op * .21 * (1 - u * u), mz(u * mw) - .02])), Q = toPath([...spline(top, 4), ...spline(lo, 4).reverse()]); softFill(ctx, Q, C('#9c3f42'), mv); ctx.save(); ctx.clip(Q); const tg = pr([0, my - op * .20, .9]); blob(ctx, tg[0], tg[1], R * mw * .8, R * op * .12, '#ee8f86', 1); ctx.restore(); ink(ctx, lo, lw * .5, { alpha: .75 * mv, seed: 62, wob: .15, col: mc }); }
    else if (!man && !G.mono && det) { const Q = [...top, ...[.7, .25, -.25, -.7].map(u => pr([u * mw, my - .045 - sm * .025 + sm * .03 * u * u, mz(u * mw)]))]; softFill(ctx, toPath(loop(Q, 3)), C('#e08478'), .55 * mv); }
    ink(ctx, top, lw * .95, { alpha: .92 * mv, seed: 61, wob: .2, taper: .9, col: mc });
  };
  if (cy * cos(ph + cp) > -.12) { hairMass(); face(); fringe(); } else { face(); fringe(); hairMass(); if (short || long) gloss(); }
  return { pr, surf: (a, b, dz = 0) => pr([a, b, fz(a, b) + dz]) };
}

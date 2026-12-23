// Lịch sử cây thương · bộ vẽ minh họa chi tiết bằng nét mực (QBK viết cho phim này, dùng engine ink.js của Lemo-Opuscar, MIT).
// Mỗi vật là một "bức" (Dw): danh sách nét, mảng mực, chấm, mảng son, vẽ theo thứ tự trong hệ tọa độ riêng của vật; progress p ∈ [0,1].
import { mk, draw, mass, blot } from './ink.js';
import { mulberry, clamp, lerp, vnoise } from '/core/lib.js';

export const VERM = [176, 46, 34];

export class Dw {
  constructor(seed = 1) { this.ops = []; this.R = mulberry(seed); this.sd = seed * 1000; }
  s(pts, o = {}, wgt) { const st = mk(pts, { seed: this.sd++, ...o }); this.ops.push({ k: 's', st, w: wgt ?? st.len + 20 }); return this; }
  m(poly, a, o = {}) { this.ops.push({ k: 'm', poly, a, jit: o.jit ?? 3, g: o.g || null, layer: o.layer || 'wet', seed: this.sd++, w: o.w ?? 50 }); return this; }
  c(poly, a, col = VERM, w = 30) { this.ops.push({ k: 'c', poly, a, col, w }); return this; }
  b(x, y, r, a, o = {}) { this.ops.push({ k: 'b', x, y, r, a, rot: o.rot || 0, sq: o.sq ?? 1, layer: o.layer || 'wet', seed: this.sd++, w: o.w ?? 6 }); return this; }
  f(fn, w = 30) { this.ops.push({ k: 'f', fn, w }); return this; }
  // vẽ tới p; am = độ đậm chung; xf = [x, y, rot, scale]
  draw(L, p = 1, am = 1, xf = null) {
    if (p <= 0 || am <= 0) return;
    const C = [L.cw, L.cd, L.cc];
    if (xf) for (const c of C) { c.save(); c.translate(xf[0], xf[1]); if (xf[2]) c.rotate(xf[2]); if (xf[3] && xf[3] !== 1) c.scale(xf[3], xf[3]); }
    const tot = this.ops.reduce((a, o) => a + o.w, 0); let acc = 0;
    for (const o of this.ops) {
      const t0 = acc / tot, t1 = (acc + o.w) / tot; acc += o.w;
      const u = p >= 1 ? 1 : clamp((p - t0) / ((t1 - t0) * 1.25 + 1e-6));
      if (u <= 0) continue;
      if (o.k === 's') draw(L.ink, o.st, u, am);
      else if (o.k === 'm') mass(o.layer === 'dry' ? L.cd : L.cw, o.poly, o.a * am * Math.min(1, u * 1.6), o.jit, o.seed, o.g);
      else if (o.k === 'b') blot(o.layer === 'dry' ? L.cd : L.cw, o.x, o.y, o.r * Math.min(1, .3 + u), o.a * am, o.rot, o.sq, o.seed);
      else if (o.k === 'c') { const c = L.cc; c.save(); c.globalAlpha = clamp(o.a * am * Math.min(1, u * 1.5)); c.fillStyle = `rgb(${o.col})`; c.beginPath(); o.poly.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.restore(); }
      else if (o.k === 'f') o.fn(L, u, am);
    }
    if (xf) for (const c of C) c.restore();
  }
}

// ——— hình học ———
const pathPts = (fn, n) => { const P = []; for (let i = 0; i <= n; i++) P.push(fn(i / n)); return P; };
function outlineFromHalfwidth(len, hw, n = 24, x0 = 0) {     // trục +x từ x0 tới x0+len; hw(u) = nửa bề rộng
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + u * len, h = hw(u); top.push([x, -h]); bot.push([x, h]); }
  return { top, bot, poly: [...top, ...bot.reverse()] };
}

// ——— cán gỗ: thân nhạt, hai mép mực có cạnh đậm, thớ gỗ, mắt gỗ ———
export function shaft(D, x0, len, r, o = {}) {
  const R = D.R, tone = o.tone ?? 1, taperTip = o.tip ?? 0, taperButt = o.butt ?? .15;
  const hw = u => r * (u > 1 - taperTip ? Math.pow((1 - u) / Math.max(1e-3, taperTip), .85) : 1) * (u < taperButt ? .78 + .22 * u / taperButt : 1) * (1 + .05 * Math.sin(u * 23 + r));
  const { top, bot, poly } = outlineFromHalfwidth(len, hw, 30, x0);
  D.m(poly, .26 * tone, { jit: 1.2, g: [0, -r, 0, r, .55, 1.25] });
  D.s(top.filter((_, i) => i % 3 === 0 || i === top.length - 1), { w: Math.max(3, r * .5), tone: .88 * tone, darkDir: [0, -1], side: .8, dry: .45, wet: .3, prof: 'even' });
  D.s(bot.slice().reverse().filter((_, i) => i % 3 === 0 || i === 30), { w: Math.max(4, r * .7), tone: .92 * tone, darkDir: [0, 1], side: .85, dry: .4, wet: .35, prof: 'even' });
  const nG = o.grain ?? Math.round(len / 120);
  for (let i = 0; i < nG; i++) {
    const a = R() * .85, b = Math.min(1, a + .08 + R() * .2), off = (R() - .5) * 1.2;
    D.s(pathPts(u => { const uu = lerp(a, b, u); return [x0 + uu * len, off * hw(uu) + Math.sin(uu * 40 + i) * r * .06, .6]; }, 6), { w: Math.max(1.2, r * .16), tone: .55 * tone, dry: .75, wet: 0, prof: 'tip', nb: 4 }, 8);
  }
  const nK = o.knots ?? Math.round(len / 400);
  for (let i = 0; i < nK; i++) {
    const u = .12 + R() * .7, x = x0 + u * len, y = (R() - .5) * hw(u) * .8;
    D.b(x, y, r * .28, .55 * tone, { sq: .55, layer: 'dry' });
    D.s(pathPts(t => [x + Math.cos(t * 5.6) * r * .55, y + Math.sin(t * 5.6) * r * .3], 10), { w: Math.max(1.2, r * .12), tone: .7 * tone, dry: .5, prof: 'brush', nb: 4 }, 6);
  }
  return hw;
}

// ——— 1. giáo gỗ Schöningen: một thân gỗ vót, nhọn và nặng ở phía trước, đầu mũi có vết dao vót ———
export function woodSpear(seed, len = 900, r = 13) {
  const D = new Dw(seed);
  shaft(D, 0, len, r, { tip: .22, butt: .14, grain: 9, knots: 3 });
  const R = D.R;
  for (let i = 0; i < 9; i++) {      // vết vót ở mũi
    const u = .8 + R() * .17, x = u * len, side = i % 2 ? 1 : -1, h = r * (1 - u) / .22;
    D.s([[x - 26, side * h * .9], [x - 6, side * h * .3], [x + 20, side * h * .05]], { w: 2.6, tone: .8, dry: .6, prof: 'tip', nb: 5 }, 6);
  }
  D.s([[len - 4, 0, .5], [len + 6, 0, .2]], { w: 3, tone: .95, dry: .2, prof: 'tip' }, 4);
  return D;
}

// ——— 2. mũi đá Kathu Pan: hình tam giác lá, vết ghè (sẹo lõm) từ hai mép, gờ giữa ———
export function stonePoint(seed, s = 1) {
  const D = new Dw(seed), R = D.R;
  const L0 = 300 * s, W0 = 120 * s;      // trục +x, đáy ở x=0, mũi ở x=L0
  const hw = u => W0 * Math.pow(1 - u, .9) * (u < .12 ? .82 + 1.5 * u : 1);
  const { top, bot, poly } = outlineFromHalfwidth(L0, hw, 20, 0);
  D.m(poly, .2, { jit: 3 * s, g: [0, -W0, 0, W0, .6, 1.4] });
  // sẹo ghè: mỗi mép 6 vết lõm hình vỏ sò, đậm ở mép, nhạt vào trong
  for (const sgn of [-1, 1]) for (let i = 0; i < 7; i++) {
    const u = .06 + i * .13 + R() * .03, x = u * L0, h = hw(u) * sgn, d = hw(u) * (.55 + R() * .25);
    D.m([[x - 22 * s, h], [x + 24 * s, hw(u + .08) * sgn], [x + 10 * s, h - sgn * d], [x - 16 * s, h - sgn * d * .8]], .08 + R() * .06, { jit: 2 * s, w: 14 });
    D.s([[x - 18 * s, h - sgn * d * .75], [x, h - sgn * d * 1.0], [x + 14 * s, h - sgn * d * .78]], { w: 3 * s, tone: .65, dry: .55, prof: 'tip', nb: 5 }, 8);
    for (let k = 0; k < 2; k++) { const yy = h - sgn * d * (.35 + k * .25); D.s([[x - 10 * s, yy], [x + 8 * s, yy - sgn * 2 * s]], { w: 1.6 * s, tone: .5, dry: .7, prof: 'lens', nb: 4 }, 4); }
  }
  D.s([[10 * s, 0, .7], [L0 * .5, (R() - .5) * 6 * s, 1], [L0 * .96, 0, .4]], { w: 4 * s, tone: .7, dry: .6, prof: 'tip' });   // gờ giữa
  D.s(top.filter((_, i) => i % 2 === 0), { w: 5 * s, tone: .92, darkDir: [0, -1], side: .85, dry: .45, wet: .3, prof: 'brush' });
  D.s(bot.slice().reverse().filter((_, i) => i % 2 === 0), { w: 5.5 * s, tone: .95, darkDir: [0, 1], side: .85, dry: .45, wet: .3, prof: 'brush' });
  D.s([[2 * s, -hw(0) * .95], [-6 * s, 0], [2 * s, hw(0) * .95]], { w: 5 * s, tone: .9, dry: .5, prof: 'even' });
  return { D, L0, hw };
}
// dây buộc: các vòng chéo quấn quanh cán
export function binding(D, x0, x1, r, n = 9, tone = .85) {
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)); D.s([[x - r * .5, -r * 1.05], [x + r * .1, 0], [x + r * .5, r * 1.05]], { w: Math.max(2, r * .32), tone, dry: .35, wet: .2, prof: 'lens', nb: 5 }, 6); }
  D.s([[x0 - 4, -r * 1.1], [x1 + 4, -r * 1.1]], { w: 1.6, tone: tone * .7, dry: .6, prof: 'even', nb: 3 }, 6);
}

// ——— lưỡi lá bằng đồng (mâu, giáo Đông Sơn): gờ sống giữa, hai mặt nhạt/đậm, họng tra cán, khuyên ———
export function leafBlade(D, x0, len, wid, o = {}) {
  const R = D.R, sock = o.socket ?? len * .38, sr = o.sockR ?? wid * .28;
  const hw = u => u < 0 ? sr : wid * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, .7) * .98 + .02)), 1.1) * (u < .12 ? (sr / wid) + (1 - sr / wid) * u / .12 : 1) * (o.waist ? 1 - .25 * Math.exp(-Math.pow((u - .25) / .1, 2)) : 1);
  const B = outlineFromHalfwidth(len, u => Math.max(sr * .6, hw(u)), 26, x0);
  // họng (ống) tra cán
  const so = outlineFromHalfwidth(sock, u => sr * (1 + .14 * (1 - u)), 6, x0 - sock);
  D.m(so.poly, .34, { jit: 1, g: [0, -sr, 0, sr, .6, 1.3] });
  D.s([[x0 - sock, -sr * 1.14], [x0, -sr]], { w: 3.5, tone: .9, darkDir: [0, -1], side: .8, dry: .4, prof: 'even' }, 10);
  D.s([[x0 - sock, sr * 1.14], [x0, sr]], { w: 4.5, tone: .95, darkDir: [0, 1], side: .8, dry: .35, prof: 'even' }, 10);
  for (const k of (o.bands || [.15, .3])) { const x = x0 - sock * (1 - k); D.s([[x, -sr * 1.1], [x + 2, 0], [x, sr * 1.1]], { w: 2.4, tone: .85, dry: .4, prof: 'even', nb: 4 }, 5); }
  if (o.pattern) for (let i = 0; i < 5; i++) { const x = x0 - sock * (.5 + i * .09); D.s([[x, -sr * .8], [x + sock * .045, -sr * .2], [x, sr * .3], [x + sock * .045, sr * .8]], { w: 1.6, tone: .7, dry: .5, prof: 'even', nb: 3 }, 4); }
  if (o.loop) { const x = x0 - sock * .55; D.s(pathPts(t => [x + Math.cos(t * 6.1) * sr * .35, sr * 1.25 + Math.sin(t * 6.1) * sr * .3], 10), { w: 3, tone: .9, dry: .4, prof: 'even' }, 8); }
  // lưỡi: mặt trên nhạt, mặt dưới đậm hơn (đúc đồng, ánh sáng từ trên)
  const upper = [...B.top, ...pathPts(u => [x0 + (1 - u) * len, 0], 6)], lower = [...B.bot, ...pathPts(u => [x0 + (1 - u) * len, 0], 6)];
  D.m(upper, .12, { jit: 1.2 });
  D.m(lower, .3, { jit: 1.2, g: [0, 0, 0, wid, .7, 1.2] });
  D.s(B.top.filter((_, i) => i % 2 === 0), { w: 4, tone: .9, darkDir: [0, -1], side: .85, dry: .35, wet: .25, prof: 'brush' });
  D.s(B.bot.slice().reverse().filter((_, i) => i % 2 === 0), { w: 5, tone: .95, darkDir: [0, 1], side: .85, dry: .35, wet: .25, prof: 'brush' });
  D.s([[x0 - sock * .2, 0, .9], [x0 + len * .5, 0, 1], [x0 + len * .97, 0, .3]], { w: Math.max(4, sr * .55), tone: .85, darkDir: [0, 1], side: .7, dry: .4, wet: .2, prof: 'cone' });   // sống giữa
  D.s([[x0 + len * .08, sr * .5], [x0 + len * .6, wid * .25], [x0 + len * .93, 1]], { w: 1.6, tone: .5, dry: .6, prof: 'tip', nb: 3 }, 6);      // vệt mài
  D.s([[x0 + len * .08, -sr * .5], [x0 + len * .6, -wid * .25], [x0 + len * .93, -1]], { w: 1.4, tone: .4, dry: .7, prof: 'tip', nb: 3 }, 6);
  return { hw, sock, sr };
}

// ——— 3. qua (戈) nhà Thương: lưỡi dao ngang gắn vuông góc cán; chuôi (nội) xuyên cán; phần hồ ôm xuống cán có lỗ buộc ———
export function ge(seed, s = 1) {
  const D = new Dw(seed);
  // cán dọc: trục +x của shaft quay thành dọc: vẽ cán trong hệ xoay
  D.f((L, u, am) => { GE_SHAFT.draw(L, u, am, [0, 0, Math.PI / 2, 1]); }, 120);
  const bl = [[0, -16], [60, -24], [200, -30], [330, -22], [430, -6], [470, 8], [420, 14], [300, 22], [180, 26], [60, 28], [0, 26]].map(p => [p[0] * s, p[1] * s]);
  D.m(bl, .22, { jit: 1.5, g: [0, -30 * s, 0, 30 * s, .5, 1.3] });
  D.s([[0, -16 * s], [200 * s, -30 * s], [430 * s, -6 * s], [470 * s, 8 * s]], { w: 4.5 * s, tone: .92, darkDir: [0, -1], side: .85, dry: .35, wet: .25, prof: 'brush' });
  D.s([[470 * s, 8 * s], [300 * s, 22 * s], [60 * s, 28 * s]], { w: 5.5 * s, tone: .95, darkDir: [0, 1], side: .85, dry: .35, wet: .25, prof: 'brush' });
  D.s([[20 * s, 5 * s, .8], [250 * s, 2 * s, 1], [455 * s, 6 * s, .3]], { w: 5 * s, tone: .8, dry: .45, prof: 'cone' });     // sống
  // hồ (胡) ôm xuống cán
  const hu = [[0, 26], [40, 40], [46, 140], [24, 190], [0, 196]].map(p => [p[0] * s, p[1] * s]);
  D.m([...hu, [-10 * s, 196 * s], [-10 * s, 26 * s]], .26, { jit: 1.2 });
  D.s(hu, { w: 4.5 * s, tone: .92, darkDir: [1, 0], side: .8, dry: .4, prof: 'brush' });
  for (const y of [70, 120, 165]) D.b(22 * s, y * s, 6 * s, .9, { sq: .7, layer: 'dry' });
  // nội (内): chuôi xuyên qua cán ra sau, có hoa văn
  const nei = [[-14, -14], [-120, -18], [-130, 0], [-120, 20], [-14, 22]].map(p => [p[0] * s, p[1] * s]);
  D.m(nei, .3, { jit: 1.2 });
  D.s(nei, { w: 4 * s, tone: .9, dry: .4, prof: 'even' });
  D.s(pathPts(t => [(-60 + Math.cos(t * 6.2) * 22) * s, (2 + Math.sin(t * 6.2) * 10) * s], 12), { w: 2.4 * s, tone: .8, dry: .5, prof: 'even', nb: 4 }, 8);
  D.s([[-100 * s, -8 * s], [-88 * s, 2 * s], [-100 * s, 12 * s]], { w: 2.2 * s, tone: .8, dry: .5, prof: 'even', nb: 4 }, 5);
  // dây buộc chéo qua cán
  for (let i = 0; i < 4; i++) { const y = (40 + i * 40) * s; D.s([[-26 * s, y - 14 * s], [0, y], [26 * s, y + 14 * s]], { w: 3 * s, tone: .85, dry: .4, prof: 'lens', nb: 4 }, 6); }
  return D;
}
let GE_SHAFT = null;
export function initGe(seed, len) { GE_SHAFT = new Dw(seed); shaft(GE_SHAFT, -120, len, 15, { tip: 0, butt: .05, grain: 8, knots: 2 }); }

// ——— rìu chiến Đông Sơn (lưỡi xéo, họng tra cán) ———
export function axe(seed, s = 1) {
  const D = new Dw(seed);
  const sh = new Dw(seed + 1); shaft(sh, 0, 360 * s, 9 * s, { tip: 0, butt: .1, grain: 3, knots: 1 });
  D.f((L, u, am) => sh.draw(L, u, am, [0, 0, Math.PI / 2 * 0 + .0, 1]), 60);
  const head = [[40, -14], [40, -60], [70, -110], [130, -150], [150, -120], [120, -70], [100, -14]].map(p => [p[0] * s, p[1] * s]);
  D.m([...head], .3, { jit: 1.5, g: [0, -150 * s, 0, 0, 1.2, .6] });
  D.s([[40 * s, -60 * s], [70 * s, -110 * s], [130 * s, -150 * s]], { w: 4 * s, tone: .9, darkDir: [-1, -1], side: .8, dry: .4, prof: 'brush' });
  D.s([[130 * s, -150 * s], [152 * s, -122 * s], [122 * s, -70 * s], [100 * s, -14 * s]], { w: 5.5 * s, tone: .95, dry: .35, prof: 'brush' });
  D.s([[30 * s, -14 * s], [30 * s, 14 * s], [110 * s, 14 * s], [110 * s, -14 * s], [30 * s, -14 * s]], { w: 4 * s, tone: .9, dry: .4, prof: 'even' });
  for (const x of [50, 70, 90]) D.s([[x * s, -12 * s], [x * s, 12 * s]], { w: 2 * s, tone: .8, dry: .5, prof: 'even', nb: 3 }, 4);
  D.s([[60 * s, -40 * s], [90 * s, -80 * s], [120 * s, -110 * s]], { w: 1.6 * s, tone: .6, dry: .6, prof: 'tip', nb: 3 }, 5);
  return D;
}
// ——— dao găm: lưỡi thẳng gờ giữa, chuôi, đốc ———
export function dagger(seed, s = 1) {
  const D = new Dw(seed);
  leafBlade(D, 0, 230 * s, 26 * s, { socket: 1, sockR: 14 * s, bands: [] });
  const g = [[-8, -36], [8, -36], [8, 36], [-8, 36]].map(p => [p[0] * s, p[1] * s]);
  D.m(g, .55, { jit: 1 }); D.s(g.concat([g[0]]), { w: 3 * s, tone: .9, dry: .4, prof: 'even' });
  const hilt = [[-8, -11], [-110, -12], [-116, 0], [-110, 12], [-8, 11]].map(p => [p[0] * s, p[1] * s]);
  D.m(hilt, .4, { jit: 1 }); D.s(hilt, { w: 3.5 * s, tone: .9, dry: .4, prof: 'even' });
  for (let i = 0; i < 5; i++) { const x = (-24 - i * 18) * s; D.s([[x, -11 * s], [x - 6 * s, 11 * s]], { w: 2 * s, tone: .8, dry: .5, prof: 'even', nb: 3 }, 4); }
  D.b(-128 * s, 0, 18 * s, .5, { sq: 1 }); D.s(pathPts(t => [-128 * s + Math.cos(t * 6.28) * 18 * s, Math.sin(t * 6.28) * 18 * s], 14), { w: 3 * s, tone: .9, dry: .45, prof: 'even' }, 8);
  return D;
}
// ——— nỏ: báng, cánh cung cong, dây, mũi tên, lẫy ———
export function crossbow(seed, s = 1) {
  const D = new Dw(seed);
  const stock = [[-150, -10], [120, -12], [130, 0], [120, 12], [-150, 14], [-170, 30], [-178, 4]].map(p => [p[0] * s, p[1] * s]);
  D.m(stock, .3, { jit: 1.2, g: [0, -12 * s, 0, 14 * s, .7, 1.3] });
  D.s([[-178 * s, 4 * s], [-150 * s, -10 * s], [120 * s, -12 * s], [130 * s, 0]], { w: 4 * s, tone: .9, darkDir: [0, -1], side: .8, dry: .4, prof: 'even' });
  D.s([[130 * s, 0], [120 * s, 12 * s], [-150 * s, 14 * s], [-170 * s, 30 * s]], { w: 5 * s, tone: .95, darkDir: [0, 1], side: .8, dry: .4, prof: 'even' });
  D.s(pathPts(t => [(100 - 50 * Math.sin(Math.PI * t)) * s, (-150 + 300 * t) * s, .6 + .6 * Math.sin(Math.PI * t)], 14), { w: 9 * s, tone: .92, darkDir: [1, 0], side: .8, dry: .4, wet: .2, prof: 'tip' });
  D.s([[100 * s, -150 * s], [-40 * s, 0], [100 * s, 150 * s]], { w: 1.8 * s, tone: .8, dry: .3, prof: 'even', nb: 3 });
  D.s([[-40 * s, -3 * s], [190 * s, -3 * s]], { w: 3.4 * s, tone: .9, dry: .4, prof: 'even' });
  D.s([[190 * s, -10 * s], [214 * s, -3 * s], [190 * s, 4 * s]], { w: 3 * s, tone: .95, dry: .3, prof: 'even' }, 6);
  D.s([[-60 * s, 14 * s], [-66 * s, 50 * s], [-52 * s, 56 * s]], { w: 4 * s, tone: .9, dry: .4, prof: 'brush' }, 8);
  D.s([[-30 * s, -14 * s], [-26 * s, -32 * s]], { w: 3.5 * s, tone: .9, dry: .4, prof: 'tip' }, 5);
  return D;
}

// ——— khiên tròn hoplon: vành dày, mặt lồi, bóng mực; mũ Corinth có bờm ———
export function hoplon(D, x, y, r, seed, emblem = 0) {
  const R = mulberry(seed);
  D.m(pathPts(t => [x + Math.cos(t * 6.283) * r, y + Math.sin(t * 6.283) * r * .96], 28), .2, { jit: 1.5, g: [x - r, y - r, x + r, y + r, .5, 1.3], w: 20 });
  D.s(pathPts(t => [x + Math.cos(-1.9 + t * 5.9) * r, y + Math.sin(-1.9 + t * 5.9) * r * .96, .7 + .4 * Math.sin(t * 3.1)], 22), { w: r * .11, tone: .92, darkDir: [1, 1], side: .8, dry: .4, wet: .25, prof: 'brush' }, 40);
  D.s(pathPts(t => [x + Math.cos(-1.7 + t * 5.6) * r * .84, y + Math.sin(-1.7 + t * 5.6) * r * .8], 18), { w: r * .035, tone: .7, dry: .55, prof: 'brush', nb: 5 }, 14);
  if (emblem === 1) D.s([[x - r * .35, y + r * .4], [x, y - r * .4], [x + r * .35, y + r * .4]], { w: r * .12, tone: .9, dry: .35, prof: 'even' }, 14);   // chữ lambda
  else if (emblem === 2) for (let i = 0; i < 3; i++) D.b(x + (i - 1) * r * .25, y + (i === 1 ? -r * .15 : r * .1), r * .09, .8, { layer: 'dry' });
  else D.s(pathPts(t => [x + Math.cos(t * 6.28) * r * .25, y + Math.sin(t * 6.28) * r * .25], 10), { w: r * .06, tone: .8, dry: .5, prof: 'brush', nb: 5 }, 10);
  D.b(x + r * .3, y + r * .35, r * .5, .06, { sq: .8 });
}
export function helmet(D, x, y, s, seed) {
  const P = [[-30, 30], [-34, -6], [-24, -32], [0, -42], [24, -32], [34, -6], [30, 30], [12, 34], [10, 6], [4, 0], [-4, 0], [-10, 6], [-12, 34]].map(p => [x + p[0] * s, y + p[1] * s]);
  D.m(P, .5, { jit: 1, w: 14 });
  D.s([[x - 30 * s, y + 30 * s], [x - 34 * s, y - 6 * s], [x - 24 * s, y - 32 * s], [x, y - 42 * s], [x + 24 * s, y - 32 * s], [x + 34 * s, y - 6 * s], [x + 30 * s, y + 30 * s]], { w: 3.5 * s, tone: .92, dry: .35, prof: 'even' }, 20);
  D.s([[x - 26 * s, y - 2 * s], [x - 6 * s, y - 4 * s], [x - 8 * s, y + 28 * s]], { w: 2.4 * s, tone: .3, dry: .7, prof: 'even', nb: 3 }, 6);
  // bờm lông ngựa
  D.s(pathPts(t => [x + (-40 + 80 * t) * s, y + (-50 - 26 * Math.sin(Math.PI * t)) * s, .7 + .5 * Math.sin(Math.PI * t)], 10), { w: 16 * s, tone: .8, darkDir: [0, -1], side: .7, dry: .55, wet: .4, prof: 'press' }, 20);
  for (let i = 0; i < 6; i++) { const u = .1 + i * .15, cx = x + (-40 + 80 * u) * s, cy = y + (-50 - 26 * Math.sin(Math.PI * u)) * s; D.s([[cx, cy], [cx - 14 * s, cy - 8 * s + i]], { w: 1.6 * s, tone: .8, dry: .6, prof: 'tip', nb: 3 }, 3); }
}

// ——— súng hỏa mai: báng, nòng dài, khóa, cò; lưỡi lê ống cắm ———
export function musket(seed, s = 1) {
  const D = new Dw(seed);
  const stock = [[-420, 10], [-300, -8], [-150, -12], [380, -10], [380, 10], [-150, 14], [-240, 24], [-420, 70], [-436, 40]].map(p => [p[0] * s, p[1] * s]);
  D.m(stock, .28, { jit: 1.2, g: [0, -12 * s, 0, 70 * s, .6, 1.4] });
  D.s([[-436 * s, 40 * s], [-420 * s, 10 * s], [-300 * s, -8 * s], [-150 * s, -12 * s], [380 * s, -10 * s]], { w: 4.5 * s, tone: .9, darkDir: [0, -1], side: .8, dry: .4, prof: 'even' });
  D.s([[380 * s, 10 * s], [-150 * s, 14 * s], [-240 * s, 24 * s], [-420 * s, 70 * s], [-436 * s, 40 * s]], { w: 5.5 * s, tone: .95, darkDir: [0, 1], side: .8, dry: .4, prof: 'even' });
  // nòng: ống sắt dài, đậm
  D.s([[-150 * s, -14 * s, 1], [620 * s, -12 * s, .9]], { w: 12 * s, tone: .95, darkDir: [0, 1], side: .75, dry: .25, wet: .2, prof: 'even' });
  D.s([[-140 * s, -18 * s], [610 * s, -17 * s]], { w: 1.6 * s, tone: .35, dry: .6, prof: 'even', nb: 3 }, 8);
  for (const x of [80, 260, 400]) D.s([[x * s, -22 * s], [x * s, 10 * s]], { w: 3 * s, tone: .85, dry: .45, prof: 'even', nb: 4 }, 4);   // đai giữ nòng
  D.s([[-240 * s, -6 * s], [-230 * s, -34 * s], [-212 * s, -30 * s]], { w: 4 * s, tone: .9, dry: .4, prof: 'brush' }, 6);    // khóa (cò mổ)
  D.s(pathPts(t => [(-230 + Math.cos(t * 6.28) * 26) * s, (4 + Math.sin(t * 6.28) * 10) * s], 12), { w: 2.4 * s, tone: .8, dry: .5, prof: 'even', nb: 4 }, 6);
  D.s(pathPts(t => [(-272 + 26 * Math.sin(Math.PI * t)) * s, (14 + 34 * t) * s], 8), { w: 3 * s, tone: .9, dry: .4, prof: 'even' }, 6);   // vành cò
  D.s([[-258 * s, 16 * s], [-262 * s, 40 * s]], { w: 3 * s, tone: .9, dry: .4, prof: 'tip' }, 4);
  D.s([[-430 * s, 22 * s], [-424 * s, 62 * s]], { w: 3.4 * s, tone: .9, dry: .4, prof: 'even' }, 4);
  return D;
}
export function bayonet(seed, s = 1) {     // gốc ở x=0 (miệng ống), lưỡi hướng +x
  const D = new Dw(seed);
  const tube = [[-90, -12], [0, -12], [0, 12], [-90, 12]].map(p => [p[0] * s, p[1] * s]);
  D.m(tube, .5, { jit: 1 }); D.s(tube.concat([tube[0]]), { w: 3 * s, tone: .92, dry: .4, prof: 'even' }, 20);
  D.s([[-70 * s, -12 * s], [-50 * s, 2 * s], [-30 * s, 2 * s]], { w: 2.6 * s, tone: .3, dry: .6, prof: 'even', nb: 3 }, 6);   // khe chữ Z
  D.s([[-10 * s, -12 * s], [-4 * s, -38 * s], [20 * s, -46 * s]], { w: 7 * s, tone: .92, dry: .35, prof: 'even' }, 16);   // cổ khuỷu
  const bl = [[20, -36], [360, -46], [20, -58]].map(p => [p[0] * s, p[1] * s]);
  D.m(bl, .32, { jit: 1 });
  D.s([[20 * s, -58 * s], [360 * s, -46 * s]], { w: 4 * s, tone: .9, darkDir: [0, -1], side: .8, dry: .35, prof: 'brush' });
  D.s([[20 * s, -36 * s], [360 * s, -46 * s]], { w: 4.5 * s, tone: .95, darkDir: [0, 1], side: .8, dry: .35, prof: 'brush' });
  D.s([[24 * s, -47 * s], [340 * s, -46 * s]], { w: 2 * s, tone: .7, dry: .55, prof: 'tip', nb: 3 }, 8);
  return D;
}

// ——— tua đỏ (lớp son): chùm sợi bay theo hướng gió ———
export function tassel(L, x, y, len, ang, wave, am = 1, seed = 1) {
  if (am <= 0) return;
  const c = L.cc, R = mulberry(seed);
  c.save(); c.lineCap = 'round'; c.strokeStyle = `rgb(${VERM})`;
  for (let i = 0; i < 26; i++) {
    const spread = (R() - .5) * .9, l = len * (.65 + R() * .45), ph = R() * 6;
    c.globalAlpha = clamp(am * (.45 + R() * .4)); c.lineWidth = 2 + R() * 3.5;
    c.beginPath(); c.moveTo(x, y);
    for (let k = 1; k <= 10; k++) {
      const u = k / 10, a = ang + spread * u + Math.sin(wave + ph + u * 3) * .35 * u;
      c.lineTo(x + Math.cos(a) * l * u, y + Math.sin(a) * l * u);
    }
    c.stroke();
  }
  c.globalAlpha = clamp(am * .9); c.fillStyle = `rgb(${VERM})`; c.beginPath(); c.ellipse(x, y, 9, 12, ang, 0, 7); c.fill();
  c.restore();
}

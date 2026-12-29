// Bối cảnh nướng sẵn: mỗi hàm vẽ trên khung 1080x1920 (có tràn lề), nướng ở 1,2 lần.
import { G, W, H, C, cv, bake, line, wsh, poly, box, rect, round, rng, n2, clamp, lerp, ss, TAU, ellipse, loop, paint, ink, inkLoop, blob, toPath, rgba, INK, PAPER, mix3, hx, shadow, tube, spline } from './core.js';
import { foliage } from './engine.js';
const K = 1.2, PADX = 120, PADY = 160;
// nền có lề tràn để máy lia mà không hở
export function bg(ctx, name, fn) { const c = bake(name, (W + 2 * PADX) * K, (H + 2 * PADY) * K, x => { x.scale(K, K); x.translate(PADX, PADY); x.fillStyle = rgba(PAPER); x.fillRect(-PADX, -PADY, W + 2 * PADX, H + 2 * PADY); fn(x); }); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, -PADX, -PADY, W + 2 * PADX, H + 2 * PADY); }
export const layer = (ctx, name, fn) => { const c = bake(name, (W + 2 * PADX) * K, (H + 2 * PADY) * K, x => { x.scale(K, K); x.translate(PADX, PADY); fn(x); }); ctx.drawImage(c, -PADX, -PADY, W + 2 * PADX, H + 2 * PADY); };
const X0 = -PADX, X1 = W + PADX, Y0 = -PADY, Y1 = H + PADY;
export const leaves = (x, crown, o = {}) => { if (G.mono) { for (const c of crown) wsh(x, ellipse(c.x, c.y, c.r * .95, c.r * .85, 20), '#a9b09a', .3, { j: c.r * .12 }); const R = rng(o.seed ?? 5); for (const c of crown) for (let i = 0; i < 14; i++) { const a = R() * TAU, r = c.r * (.35 + R() * .65), p = [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * .9], s = 9 + R() * 12; line(x, [[p[0] - s, p[1]], [p[0] - s * .4, p[1] - s * .8], [p[0] + s * .4, p[1] - s * .7], [p[0] + s, p[1]]], 2, { over: 0, alpha: .75 }); } }
  else { foliage(x, crown, { scale: 1.3, dens: .8, ...o }); const R = rng(o.seed ?? 5); for (const c of crown) for (let i = 0; i < 8; i++) { const a = R() * TAU, r = c.r * (.6 + R() * .4), p = [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * .9], s = 9 + R() * 12; line(x, [[p[0] - s, p[1]], [p[0] - s * .4, p[1] - s * .8], [p[0] + s * .4, p[1] - s * .7], [p[0] + s, p[1]]], 2, { over: 0, alpha: .7 }); } } };
export const sky = (x, c1, c2, y1 = 700, a = .35) => { wsh(x, [[X0, Y0], [X1, Y0], [X1, y1 * .55], [700, y1 * .7], [300, y1 * .5], [X0, y1 * .66]], c1, a, { j: 40, edge: .08, freq: .004, step: 24 }); wsh(x, [[X0, y1 * .45], [400, y1 * .55], [X1, y1 * .4], [X1, y1], [X0, y1]], c2, a, { j: 34, edge: .06, freq: .005, step: 24 }); };
export const cloud = (x, cx, cy, r) => { x.save(); x.fillStyle = 'rgba(250,246,236,.85)'; x.fill(toPath(loop([[-1.6, .3], [-1.2, -.25], [-.6, -.35], [-.2, -.8], [.5, -.7], [.8, -.25], [1.4, -.2], [1.7, .3]].map(p => [cx + p[0] * r, cy + p[1] * r])))); x.restore(); line(x, [[cx - 1.2 * r, cy - .25 * r], [cx - .6 * r, cy - .38 * r], [cx - .2 * r, cy - .8 * r], [cx + .5 * r, cy - .7 * r], [cx + .8 * r, cy - .25 * r]], 2, { alpha: .5, over: 0 }); };

// ---------- phố (cảnh 1, 2, 12) ----------
export const ST = { hy: 430, H: 1.8, f: 2700 };
export const st = (X, Z, c = ST) => { const s = c.f / Z; return { x: 540 + X * s, y: c.hy + c.H * s, s, pitch: Math.atan2(c.H - .85, Z) }; };
export function street(x) {
  const p = (X, Y, Z) => { const s = ST.f / Z; return [540 + X * s, ST.hy + (ST.H - Y) * s]; }, R = rng(21);
  sky(x, '#9fbfd6', '#e9d8bc', 620, .4); cloud(x, 600, 130, 70);
  // khối nhà xa ở cuối phố
  for (let i = 0; i < 9; i++) { const X = 360 + i * 42, h = 90 + R() * 170; box(x, X, 430 - h, 40, h + 40, ['#b9c0cc', '#cdbfae', '#c5b5b0'][i % 3], { ink: 1.6, a: .5 }); for (let k = 0; k < h / 26; k++) line(x, [[X + 8, 440 - h + k * 24], [X + 30, 440 - h + k * 24]], 1.3, { alpha: .5, over: 1 }); }
  // mặt đường
  poly(x, [p(-4.2, 0, 90), p(4.2, 0, 90), p(4.2, 0, 2.2), p(-4.2, 0, 2.2)], '#cfc4b4', { ink: 0, a: .5 }); wsh(x, [[X0, 760], [X1, 700], [X1, Y1], [X0, Y1]], '#c9b9a6', .32, { j: 40, step: 26, freq: .004, edge: 0 }); wsh(x, [[X0, 1000], [500, 1120], [X1, 980], [X1, 1300], [600, 1380], [X0, 1290]], '#a9a0ae', .22, { j: 50, step: 26, freq: .004, edge: .1 });
  // vạch sang đường
  for (let i = -7; i <= 7; i++) { const a = i * .62; const Q = [p(a, 0, 8.6), p(a + .34, 0, 8.6), p(a + .34, 0, 6.2), p(a, 0, 6.2)]; x.fillStyle = 'rgba(252,248,240,.85)'; x.fill(toPath(Q)); line(x, [Q[0], Q[3]], 2, { alpha: .6 }); line(x, [Q[1], Q[2]], 2, { alpha: .6 }); line(x, [Q[3], Q[2]], 2.2, { alpha: .6 }); }
  for (const Z of [4.6, 3.9, 3.4, 3.05, 2.8, 11, 14, 19]) line(x, [[X0, p(0, 0, Z)[1]], [300, p(0, 0, Z)[1] + 4], [X1, p(0, 0, Z)[1] - 3]], Z < 6 ? 2.2 : 1.6, { alpha: .35, gap: 1 });
  for (let i = -5; i <= 5; i++) line(x, [p(i * .42, 0, 5.2), p(i * .42, 0, 2.2)], 2, { alpha: .3 });
  // nhà phố hai bên: mặt tiền theo phối cảnh, đổi nhịp cao thấp
  const cols = ['#e2a873', '#d28a74', '#a4ba93', '#e6c383', '#8fafc8', '#de9d82', '#bd9cbb'];
  for (const s of [-1, 1]) { const Zs = [15.5, 19.5, 24.5, 31, 40, 54, 80]; for (let i = Zs.length - 2; i >= 0; i--) { const a = Zs[i], b = Zs[i + 1], w = s * 4.0, h = 11 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 1.3; const c = cols[(i * 2 + (s > 0 ? 3 : 0)) % 7];
      poly(x, [p(w, 0, a), p(w, h, a), p(w, h, b), p(w, 0, b)], mix3(hx(c), [185, 192, 204], i * .1), { a: .6, ink: 3 - i * .25 }); if (s > 0) wsh(x, [p(w, 0, a), p(w, h, a), p(w, h, b), p(w, 0, b)], '#7f7896', .22, { edge: 0 });
      // mặt hồi nhìn thấy
      if (i === 0) poly(x, [p(w, 0, a), p(w, h, a), p(w + s * 5, h, a), p(w + s * 5, 0, a)], mix3(hx(c), [255, 240, 220], .3), { a: .5, ink: 3 });
      const q = (u, y) => { const Z = 1 / lerp(1 / a, 1 / b, u); return p(w, y, Z); };
      for (let fl = 0; fl < 3; fl++) for (const u of [.16, .42, .68]) { const y0 = 4.1 + fl * 2.5; const W1 = [q(u, y0), q(u, y0 + 1.6), q(u + .17, y0 + 1.6), q(u + .17, y0)]; poly(x, W1, '#8f9fb0', { a: .5, ink: 2 - i * .2, knock: 0 }); if (fl < 2 && u === .42) { const B = [q(u - .1, y0 - .1), q(u - .1, y0 + .65), q(u + .28, y0 + .65), q(u + .28, y0 - .1)]; poly(x, B, '#b9a690', { a: .35, ink: 1.8 - i * .15, knock: 0 }); for (let k = 1; k < 6; k++) { const v = lerp(u - .1, u + .28, k / 6); line(x, [q(v, y0 - .1), q(v, y0 + .65)], 1.3, { over: 1, alpha: .6 }); } } }
      // mái hiên + cửa tiệm
      poly(x, [q(.06, .1), q(.06, 2.6), q(.92, 2.6), q(.92, .1)], '#8c8490', { a: .42, ink: 2, knock: 0 });
      const AW = ['#b8685a', '#7f9a90', '#a88a9c', '#8a9ab4'][(i + (s > 0 ? 1 : 0)) % 4]; const ou = (u, y, o) => { const Z = 1 / lerp(1 / a, 1 / b, u); return p(w - s * o, y, Z); }; poly(x, [q(.02, 3.5), q(.96, 3.5), ou(.96, 2.7, 1.1), ou(.02, 2.7, 1.1)], AW, { a: .62, ink: 2.4 }); for (let k = 1; k < 6; k++) line(x, [q(k / 6, 3.5), ou(k / 6, 2.7, 1.1)], 1.5, { over: 1, alpha: .7 }); } }
  // cây, dây điện, cột đèn
  leaves(x, [{ x: 120, y: 330, r: 120 }, { x: 20, y: 240, r: 120 }, { x: 205, y: 250, r: 70 }], { seed: 5 }); poly(x, [[96, 430], [122, 430], [128, 735], [88, 735]], '#8b7362', { ink: 2.6 });
  leaves(x, [{ x: 985, y: 300, r: 100 }, { x: 1080, y: 230, r: 120 }], { seed: 9 }); poly(x, [[985, 390], [1006, 390], [1012, 700], [980, 700]], '#8b7362', { ink: 2.6 });
  poly(x, [[812, 40], [822, 40], [826, 660], [808, 660]], '#80797c', { ink: 2.2 }); line(x, [[817, 60], [760, 46], [735, 62]], 4, { over: 0 }); round(x, [[712, 60], [758, 58], [750, 82], [720, 84]], '#efe5cf', 2);
  for (const k of [0, 1, 2, 3]) line(x, [[X0, 40 + k * 26], [250, 120 + k * 22], [560, 150 + k * 16], [817, 74 + k * 9], [X1, 20 + k * 20]], 1.8, { alpha: .7, gap: 1 });
}
// người đi xa: đầu, tóc, vai xuôi, thân thuôn, tay buông, hai ống quần có bước
export function farWalker(x, fx, fy, h, ph, i, away) {
  const c = ['#8f9aa8', '#a58f86', '#7f8f86', '#9b8aa0', '#b0a08a', '#8a93a6', '#a89a92'][i % 7], pt = ['#5e5f68', '#6d625c', '#555c6a'][i % 3], w = 1 + (i % 4) * .05, lw = clamp(h * .009, 1.2, 2.4), sw = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * h * .008, y = v => fy - bob - v * h, sd = sw * h * .004;
  for (const s of (sw > 0 ? [1, -1] : [-1, 1])) { const up = Math.max(0, s * Math.cos(ph)) * .055 * h, st = s * sw * .014 * h, a = [fx + s * h * .042 * w, y(.50)], k = [fx + s * h * .046 * w, y(.27) - up * .5], f = [fx + s * h * .040 * w, fy - h * .035 - up + st]; const T = tube([a, k, f], [h * .047 * w, h * .036, h * .027], 4); paint(x, T.poly, pt, { k: h * .012, grain: 0, light: .1 }); inkLoop(x, T.poly, lw, { wob: .3, seed: i }); const sh = ellipse(f[0] + s * h * .004, f[1] + h * .018, h * .027, h * .019, 9); paint(x, sh, '#4d4642', { grain: 0, k: 1 }); inkLoop(x, sh, lw * .7, { wob: .2 }); }
  for (const s of [-1, 1]) { const T = tube([[fx + s * h * .098 * w + sd, y(.785)], [fx + s * h * .125 * w, y(.62)], [fx + s * h * .120 * w, y(.475) + s * sw * h * .012]], [h * .030, h * .028, h * .022], 4); paint(x, T.poly, c, { k: h * .01, grain: 0, light: .1 }); inkLoop(x, T.poly, lw, { wob: .3, seed: i + s }); const hd = ellipse(fx + s * h * .120 * w, y(.448) + s * sw * h * .012, h * .017, h * .022, 8); paint(x, hd, '#ecc6a4', { grain: 0, k: 1 }); inkLoop(x, hd, lw * .6, { wob: .2 }); }
  const B = loop([[-.030, .845], [.030, .845], [.075, .822], [.112, .785], [.108, .70], [.092, .60], [.100, .475], [.0, .462], [-.100, .475], [-.092, .60], [-.108, .70], [-.112, .785], [-.075, .822]].map(([a, b]) => [fx + a * h * w + sd * (b - .4) * 2, y(b)]), 3); paint(x, B, c, { k: h * .03, grain: .5, light: .12 }); inkLoop(x, B, lw, { wob: .4, seed: i });
  const hx1 = fx + sd * 1.2, D = ellipse(hx1, y(.905), h * .052, h * .066, 14); paint(x, D, away ? '#4a3b34' : '#ecc6a4', { k: h * .012, grain: 0 }); inkLoop(x, D, lw, { wob: .3 }); if (!away) { const Hh = loop([[-.056, .90], [-.054, .945], [-.02, .982], [.025, .982], [.055, .945], [.056, .90], [.036, .932], [-.01, .944], [-.040, .930]].map(([a, b]) => [hx1 + a * h, y(b)]), 3); paint(x, Hh, ['#4a3b34', '#5b463a', '#6a605a'][i % 3], { grain: 0, k: h * .01 }); inkLoop(x, Hh, lw * .8, { wob: .2 }); } else if (i % 3 === 0) { const b = ellipse(hx1, y(.955), h * .026, h * .022, 10); paint(x, b, '#4a3b34', { grain: 0, k: 1 }); inkLoop(x, b, lw * .7, { wob: .2 }); }
}
// ---------- phòng chờ (cảnh 3) ----------
export function chair(x, cx, gy, s, col = '#9aa5ae') { // s = px mỗi đơn vị người
  const w = .150 * s, sy = gy - .262 * s; for (const k of [-1, 1]) { poly(x, [[cx + k * w * .82 - 5, sy], [cx + k * w * .82 + 5, sy], [cx + k * w * .9 + 5, gy - .045 * s], [cx + k * w * .9 - 4, gy - .045 * s]], '#7b7d84', { ink: 2.4 }); }
  round(x, [[cx - w * .95, sy - .37 * s], [cx, sy - .385 * s], [cx + w * .95, sy - .37 * s], [cx + w, sy - .2 * s], [cx + w * .92, sy - .03 * s], [cx, sy - .02 * s], [cx - w * .92, sy - .03 * s], [cx - w, sy - .2 * s]], col, 3.4, { k: 14 }); line(x, [[cx - w * .7, sy - .31 * s], [cx, sy - .32 * s], [cx + w * .7, sy - .31 * s]], 2, { alpha: .5 }); line(x, [[cx - w * .7, sy - .1 * s], [cx, sy - .09 * s], [cx + w * .7, sy - .1 * s]], 2, { alpha: .5 });
  round(x, [[cx - w * .98, sy - .035 * s], [cx, sy - .045 * s], [cx + w * .98, sy - .035 * s], [cx + w * 1.08, sy + .03 * s], [cx, sy + .045 * s], [cx - w * 1.08, sy + .03 * s]], mix3(hx(col), [255, 255, 255], .2), 3.4, { k: 10 });
}
export const CH = { s: 1010, g: 1330, xs: [-255, 142, 540, 938, 1335] };
export function waiting(x) {
  box(x, X0, Y0, X1 - X0, 1130 - Y0, '#dcd3c4', { ink: 0, a: .35 }); wsh(x, rect(X0, 760, X1 - X0, 370), '#aab0ae', .4, { edge: .2 }); line(x, [[X0, 760], [X1, 757]], 3); line(x, [[X0, 1128], [X1, 1131]], 3.4); line(x, [[X0, 1106], [X1, 1108]], 2, { alpha: .6 });
  box(x, X0, 1130, X1 - X0, Y1 - 1130, '#c2b8aa', { ink: 0, a: .4 }); for (const y of [1215, 1330, 1490, 1700]) line(x, [[X0, y], [X1, y + 3]], 2, { alpha: .35 }); for (let i = -4; i < 14; i++) line(x, [[540 + (i - 5) * 150, 1130], [540 + (i - 5) * 290, Y1]], 2, { alpha: .32 });
  // cửa sổ lớn, bóng nắng
  for (const X of [-60, 700]) { box(x, X, 380, 440, 330, '#c3d0d8', { a: .4, ink: 3.4 }); line(x, [[X + 220, 380], [X + 220, 710]], 3); line(x, [[X, 545], [X + 440, 545]], 2.4); for (let k = 0; k < 5; k++) box(x, X + 16 + k * 84, 590 - (k * 53 % 90), 70, 120 + (k * 53 % 90) - 4, '#aeb4bd', { ink: 1.5, a: .3, knock: 0 }); line(x, [[X - 16, 716], [X + 456, 716]], 5); }
  for (const X of [80, 760]) wsh(x, [[X, 1180], [X + 300, 1180], [X + 180, 1600], [X - 200, 1600]], '#efe6d2', .5, { edge: 0 });
  // dãy đèn trần, bảng số
  for (const X of [40, 480, 920]) { poly(x, [[X, 60], [X + 210, 60], [X + 190, 84], [X + 20, 84]], '#efe8d8', { ink: 2.4 }); line(x, [[X + 40, 60], [X + 40, Y0]], 2); line(x, [[X + 170, 60], [X + 170, Y0]], 2); }
  line(x, [[X0, 185], [X1, 187]], 6); for (const [i, X] of CH.xs.entries()) { const n = 25 + i; line(x, [[X - 50, 186], [X - 50, 214]], 2.4, { over: 0 }); line(x, [[X + 50, 186], [X + 50, 214]], 2.4, { over: 0 }); box(x, X - 92, 212, 184, 136, '#f1eadb', { ink: 3.6, a: .3 }); x.save(); x.font = '700 104px Playpen'; x.textAlign = 'center'; x.fillStyle = rgba(INK, .92); x.fillText(n, X, 318); x.restore(); }
  // chậu cây trái phải
  for (const X of CH.xs) { x.save(); x.globalCompositeOperation = 'multiply'; blob(x, X, CH.g - 20, 210, 44, '#96929a', .6); x.restore(); chair(x, X, CH.g, CH.s); }
}
// ---------- bếp (cảnh 4, 10, 13) ----------
export function kitchen(x, o = {}) {
  const night = o.night; wsh(x, rect(X0, Y0, X1 - X0, Y1 - Y0), night ? '#e0b48a' : '#efcf9f', night ? .6 : .5, { j: 20, step: 30, edge: 0 }); wsh(x, [[X0, Y0], [X1, Y0], [X1, 420], [760, 520], [300, 380], [X0, 520]], night ? '#8f6f78' : '#d9a27c', .35, { j: 50, step: 30, freq: .004, edge: .05 });
  // gạch ốp
  for (let j = 0; j < 5; j++) for (let i = -2; i < 13; i++) { const X = i * 104 + (j % 2) * 52, Y = 800 + j * 74, k = n2(i * 3.1, j * 2.7, 4); if (k > .3) wsh(x, rect(X + 4, Y + 4, 96, 66), ['#d8c0a0', '#bccab8', '#e3cdb4'][(i * 5 + j * 3 + 20) % 3], .45, { edge: .2, j: 3 }); line(x, [[X, Y], [X + 104, Y]], 1.8, { alpha: .5 }); line(x, [[X, Y], [X, Y + 74]], 1.8, { alpha: .5 }); }
  // cửa sổ trái
  box(x, -40, 250, 300, 420, night ? '#5f6a92' : '#f0c89a', { a: night ? .8 : .5, ink: 4 }); if (!night) { wsh(x, rect(-34, 470, 288, 190), '#c79aa0', .4, { edge: 0, j: 24 }); } leaves(x, [{ x: 30, y: 600, r: 70 }, { x: 160, y: 630, r: 60 }], { seed: 4, ...(night ? { pal: { sun: hx('#7f8a78'), light: hx('#66756c'), mid: hx('#55665f'), dark: hx('#465652'), deep: hx('#3a4846') } } : {}) }); line(x, [[110, 250], [110, 670]], 5); line(x, [[-40, 450], [260, 450]], 4); poly(x, [[-60, 668], [282, 668], [290, 696], [-60, 696]], '#b98a66', { ink: 3 });
  // rèm
  round(x, [[200, 226], [330, 226], [326, 420], [300, 600], [262, 690], [246, 470]], '#e2c9b8', 3, { k: 20 }); for (const k of [0, 1, 2]) line(x, [[236 + k * 26, 236], [256 + k * 22, 440], [262 + k * 14, 620]], 1.8, { alpha: .5 }); line(x, [[-60, 224], [350, 222]], 6);
  // kệ trên: hũ, bát
  poly(x, [[330, 640], [X1, 636], [X1, 664], [330, 668]], '#a8754f', { ink: 3.4 }); const jar = (X, w, h, c, lid) => { round(x, [[X, 636], [X - 3, 636 - h * .5], [X + 5, 636 - h], [X + w - 5, 636 - h], [X + w + 3, 636 - h * .5], [X + w, 636]], c, 3, { k: 12 }); box(x, X + 3, 636 - h - 18, w - 6, 18, lid, { ink: 2.4 }); line(x, [[X + 14, 636 - h * .8], [X + 12, 636 - h * .3]], 3, { alpha: .25 }); };
  jar(368, 66, 92, '#b5c4b0', '#9b6f55'); jar(450, 58, 74, '#cf9d86', '#8a6a5a'); jar(524, 72, 108, '#ddc7ab', '#9b6f55'); 
  if (!o.clock) { for (let i = 0; i < 4; i++) round(x, [[640 + i * 6, 632 - i * 20], [760 - i * 6, 632 - i * 20], [778 - i * 6, 604 - i * 20], [622 + i * 6, 604 - i * 20]], '#dfe4e2', 2.6, { k: 8 }); jar(830, 62, 96, '#c0a9b4', '#7a6158'); jar(910, 76, 70, '#b5c4b0', '#9b6f55'); }
  // đồ treo
  line(x, [[330, 716], [X1, 714]], 4); for (const [X, r, c] of [[420, 40, '#8b8f98'], [530, 30, '#a87c62'], [850, 44, '#7f848e'], [960, 34, '#a87c62']]) { line(x, [[X, 715], [X + 1, 762]], 6, { over: 0 }); const Q = ellipse(X, 762 + r, r, r, 22); paint(x, Q, c, { k: r * .3 }); inkLoop(x, Q, 3); inkLoop(x, ellipse(X, 762 + r, r * .72, r * .72, 18), 1.6, { alpha: .5 }); }
}
export function clockFace(ctx, X, Y, r, tm) { const Q = ellipse(X, Y, r, r, 40); paint(ctx, Q, '#a5684a', { k: 8 }); inkLoop(ctx, Q, 4.4, { seed: 2 }); const D = ellipse(X, Y, r * .82, r * .82, 36); paint(ctx, D, '#fbf4e4', { k: 10, sh: .12 }); inkLoop(ctx, D, 2.6, { seed: 4 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, k = i % 3 ? .70 : .64; ink(ctx, [[X + Math.sin(a) * r * k, Y - Math.cos(a) * r * k], [X + Math.sin(a) * r * .75, Y - Math.cos(a) * r * .75]], i % 3 ? 3 : 5, { raw: true, wob: 0, seed: i, taper: .2 }); } const h = (a, l, w) => ink(ctx, [[X - Math.sin(a) * r * .08, Y + Math.cos(a) * r * .08], [X + Math.sin(a) * r * l, Y - Math.cos(a) * r * l]], w, { raw: true, wob: .2, taper: .4 }); const m = tm; h((6 + m / 60) / 12 * TAU, .40, 8); h(m / 60 * TAU, .58, 5.5); const s = Math.floor(G.t) + ss((G.t % 1) * 7); h(s / 60 * TAU, .6, 2.4); ctx.fillStyle = rgba(INK, .9); ctx.beginPath(); ctx.arc(X, Y, 6, 0, TAU); ctx.fill(); }
export function pot(ctx, X, Y, w, h, col = '#8d9299') { // miệng nồi ở Y
  for (const s of [-1, 1]) { const Q = tube([[X + s * w * .48, Y + h * .2], [X + s * w * .62, Y + h * .22], [X + s * w * .6, Y + h * .42], [X + s * w * .47, Y + h * .4]], [9, 9, 9, 9], 5); paint(ctx, Q.poly, '#5d5a5e', { k: 4 }); inkLoop(ctx, Q.poly, 3); }
  const b = loop([[X - w * .5, Y], [X - w * .49, Y + h * .55], [X - w * .43, Y + h * .93], [X - w * .2, Y + h], [X + w * .2, Y + h], [X + w * .43, Y + h * .93], [X + w * .49, Y + h * .55], [X + w * .5, Y]], 6); paint(ctx, b, col, { k: w * .12 }); inkLoop(ctx, b, 4.4, { seed: 5 }); const E = ellipse(X, Y, w * .5, w * .13, 36); paint(ctx, E, '#c98f5f', { k: 14 }); inkLoop(ctx, E, 4, { seed: 7 }); inkLoop(ctx, ellipse(X, Y + 2, w * .46, w * .11, 32), 1.8, { alpha: .5, seed: 8 }); ink(ctx, [[X - w * .4, Y + h * .3], [X - w * .39, Y + h * .7]], 5, { col: [255, 250, 240], alpha: .5 }); }
export function counter(x, Y = 1240) { poly(x, [[X0, Y], [X1, Y - 6], [X1, Y + 66], [X0, Y + 72]], '#c99a70', { ink: 4 }); box(x, X0, Y + 70, X1 - X0, Y1 - Y - 70, '#a8785a', { ink: 0, a: .62 }); for (const X of [90, 430, 780]) { box(x, X, Y + 120, 300, 420, '#b98a66', { ink: 3.4, a: .45, knock: 0 }); line(x, [[X + 270, Y + 280], [X + 270, Y + 330]], 7, { over: 0 }); } for (let i = 0; i < 9; i++) line(x, [[i * 130 - 60, Y + 20 + i % 3 * 9], [i * 130 + 60, Y + 22 + i % 3 * 9]], 1.8, { alpha: .4 }); }

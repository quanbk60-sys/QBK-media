// Lâm Xung · Báo Tử Đầu · Chinese Ink Wash (Lemo-Opuscar ink-wash), 9:16. QBK viết cho phim này.
// 13 cảnh theo 13 đoạn lời. 6 cảnh dùng ảnh người dùng (giữ nguyên ảnh, chỉ lia/zoom trong khung giấy, phủ tuyết, ánh lửa ở đám cháy);
// 7 cảnh vẽ bằng nét mực (không vẽ người: sao trời, Bạch Hổ Đường và bảo đao, rừng Dã Trư, bến nước Lương Sơn, ngọn nến, cờ, cây thương trong tuyết).
import { mk, draw, drawSeq, mass, blot } from './ink.js';
import { makeComp, layerSet } from './comp.js';
import { mountainLayer, ridgeFn, ripple, reed, pine } from './land.js';
import { mulberry, vnoise, clamp, lerp } from '/core/lib.js';
import { CAPS } from './caps.js';
import { Dw, VERM, shaft, leafBlade, tassel, binding } from './draw.js';

export const W = 1080, H = 1920;
export const DUR = 171.6;
const PH = 1470;                 // chiều cao khung ảnh (ảnh 3:4 phủ kín bề ngang), mép dưới loang vào giấy
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = u => u * u * (3 - 2 * u);
const bell = (t, a, b, f = .3) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));

// cảnh đổi ở đầu câu đầu của mỗi đoạn (captions-audio.json)
const CUTS = [9.33, 28.92, 45.56, 61.41, 75.7, 87.02, 102.14, 116.88, 122.45, 137.34, 148.16, 161.65];
const BL0 = .35, BL1 = .6;
const BLOOM_AT = [[540, 700], [540, 760], [540, 900], [540, 700], [540, 900], [700, 500], [400, 800], [540, 760], [540, 900], [540, 700], [540, 800], [540, 900]];

export let EV = [];
let out, comp, A, B, scratch, PC, MASK, THUMB = false;
const M = {}, S = {}, IMG = {};
const GC = new Map();

// ——— tiện ích chung (theo phim lich-su-cay-thuong) ———
function glyphCanvas(ch, size) {
  const k = ch + size; if (GC.has(k)) return GC.get(k);
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 1.3);
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${size}px "MaShan"`; x.fillText(ch, c.width / 2, c.height / 2 + size * .04);
  GC.set(k, c); return c;
}
function glyphMask(ch, size, p) {
  const G = glyphCanvas(ch, size), n = G.width;
  scratch.width = n; scratch.height = n; const s = scratch.getContext('2d');
  s.drawImage(G, 0, 0);
  if (p < 1) {
    s.globalCompositeOperation = 'destination-in'; s.beginPath(); s.moveTo(0, 0);
    const yh = lerp(n * .12, n * 1.02, p);
    for (let i = 0; i <= 16; i++) { const u = i / 16; s.lineTo(u * n, yh + (vnoise(i * .7 + ch.charCodeAt(0)) - .5) * n * .1 - (1 - u) * n * .08); }
    s.lineTo(n, 0); s.closePath(); s.fill();
  }
  return n;
}
function glyph(L, ch, x, y, size, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  const n = glyphMask(ch, size, p);
  const wetK = 1 - seg(p, 0, 1);
  L.cd.globalAlpha = a * .93; L.cd.drawImage(scratch, x - n / 2, y - n / 2);
  L.cw.globalAlpha = a * (.25 + .35 * wetK); L.cw.drawImage(scratch, x - n / 2, y - n / 2);
  L.cd.globalAlpha = 1; L.cw.globalAlpha = 1;
}
// chữ trên lớp màu (đè lên ảnh): mực đậm
function glyphC(L, ch, x, y, size, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  const n = glyphMask(ch, size, p);
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(a * .9); c.drawImage(scratch, x - n / 2, y - n / 2); c.restore();
}
function inscr(L, text, x, y, size, a, align = 'center', t0 = null, t = 0) {
  if (a <= 0) return;
  const wetK = t0 == null ? 0 : 1 - seg(t, t0, t0 + .35);
  for (const [ctx, k] of [[L.cw, wetK * .8], [L.cd, 1 - wetK * .5]]) {
    ctx.save(); ctx.globalAlpha = clamp(a * k * .92); ctx.fillStyle = '#000'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.font = `italic 600 ${size}px "Cormorant VN"`; ctx.fillText(text, x, y); ctx.restore();
  }
}
const lab = (L, text, x, y, t, t0, size = 54, align = 'center', a = 1) => inscr(L, text, x, y, size, a * ease(seg(t, t0, t0 + .3)), align, t0, t);
function seal(L, x, y, s, a, seed) {
  if (a <= 0) return;
  const c = L.cc; c.save(); c.translate(x, y);
  c.beginPath(); for (let i = 0; i < 24; i++) { const t = i / 24 * 4, sd = Math.floor(t), u = t - sd; let px = [u, 1, 1 - u, 0][sd] * s, py = [0, u, 1, 1 - u][sd] * s; px += (vnoise(seed + i) - .5) * s * .05; py += (vnoise(seed + 40 + i) - .5) * s * .05; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fillStyle = `rgba(${VERM},${Math.min(.96, a)})`; c.fill();
  c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineWidth = s * .085; c.lineCap = 'round';
  c.beginPath(); c.moveTo(s * .2, s * .24); c.lineTo(s * .8, s * .22); c.moveTo(s * .5, s * .22); c.lineTo(s * .5, s * .8); c.lineTo(s * .38, s * .72);
  c.moveTo(s * .22, s * .52); c.lineTo(s * .78, s * .5); c.moveTo(s * .26, s * .66); c.lineTo(s * .34, s * .82); c.moveTo(s * .74, s * .64); c.lineTo(s * .66, s * .8); c.stroke();
  const R = mulberry(seed); for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(R() * s, R() * s, 1 + R() * 2.2, 0, 7); c.fill(); }
  c.restore();
}
function caption(L, t) {
  const cp = CAPS.find(c => t >= c[0] && t < c[1]); if (!cp || THUMB) return;
  const [t0, t1, ...lines] = cp;
  const a = Math.min(seg(t, t0, t0 + .2), 1 - seg(t, t1 - .15, t1)), wetK = 1 - seg(t, t0, t0 + .35);
  let size = 56; const y0 = 1530;
  const c0 = L.cd; c0.save(); c0.setTransform(1, 0, 0, 1, 0, 0); c0.font = `italic 600 ${size}px "Cormorant VN"`;
  const wmax = Math.max(...lines.map(l => c0.measureText(l).width)); c0.restore();
  if (wmax > 900) size = Math.floor(size * 900 / wmax);
  for (const [ctx, k] of [[L.cw, wetK * .8], [L.cd, 1 - wetK * .5]]) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.max(0, a * k * .95); ctx.fillStyle = '#000'; ctx.textAlign = 'center';
    ctx.font = `italic 600 ${size}px "Cormorant VN"`;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * size * 1.3)); ctx.restore();
  }
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a * .9; c.fillStyle = `rgb(${VERM})`;
  c.font = `italic 600 ${size}px "Cormorant VN"`; const w0 = c.measureText(lines[0]).width; c.fillRect(W / 2 - w0 / 2 - 32, y0 - 30, 15, 15); c.restore();
}
function paintRange(L, cvs, p, a, cx = null, x0 = 0, x1 = W) {
  if (p <= 0 || a <= 0) return;
  const c = L.cw; c.save();
  const l = cx == null ? x0 : lerp(cx, x0, ease(p)), r = cx == null ? lerp(x0, x1, ease(p)) : lerp(cx, x1, ease(p));
  c.beginPath(); c.rect(l, 0, r - l, H); c.clip(); c.globalAlpha = a; c.drawImage(cvs, 0, 0); c.restore();
}
function wash(L, x, y, r, a, seed, sq = .8) { for (const k of [1, .78, .55]) blot(L.cw, x, y, r * k, a, 0, sq, seed + k * 10); }
function cam(L, s, cx, cy) { const tx = cx - s * cx, ty = cy - s * cy; L.xf(s, tx, ty); return [-tx, -ty, s]; }
function ring(L, x, y, r, p, seed) { if (p <= 0) return; const P = []; for (let i = 0; i <= 26; i++) { const a = -1.2 + i / 26 * 5.9; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .8]); } if (!S['ring' + seed]) S['ring' + seed] = mk(P, { w: 7, tone: .8, dry: .55, wet: .3, prof: 'brush', seed }); draw(L.ink, S['ring' + seed], p); }
// vẽ sẵn một lớp mực tĩnh (rừng thông, lau sậy) để khỏi dựng nét mỗi khung
function pre(fn) { const P = layerSet(W, H); P.clear(); fn(P); return P; }
function drawPre(L, P, a = 1, p = 1, cx = 540) {
  if (a <= 0 || p <= 0) return;
  for (const [c, src] of [[L.cw, P.wet], [L.cd, P.dry], [L.cc, P.col]]) {
    c.save(); const l = lerp(cx, 0, ease(p)), r = lerp(cx, W, ease(p)); c.beginPath(); c.rect(l, 0, r - l, H); c.clip(); c.globalAlpha = a; c.drawImage(src, 0, 0); c.restore();
  }
}
// cây thương: cán gỗ + mũi lá, trục +x, gốc ở 0
function makeQiang(seed, len, r = 11) {
  const D = new Dw(seed);
  shaft(D, 0, len, r, { tip: 0, butt: .06, grain: Math.round(len / 110), knots: 2 });
  D.s([[len - 6, -r * 1.2], [len + 4, 0], [len - 6, r * 1.2]], { w: 5, tone: .92, dry: .4, prof: 'even' }, 8);
  leafBlade(D, len + 70, 190, 30, { socket: 70, sockR: r * 1.05, bands: [.2, .7] });
  return D;
}
function qiangWithTassel(L, Dq, p, am, x, y, rot, len, t, k = 1) {
  Dq.draw(L, p, am, [x, y, rot, k]);
  const u = seg(p, .9, 1); if (u <= 0) return;
  const c = Math.cos(rot), s = Math.sin(rot), bx = x + c * (len + 4) * k, by = y + s * (len + 4) * k;
  tassel(L, bx, by, 120 * k * ease(u), rot + Math.PI * .82 + Math.sin(t * 2.1) * .12, t * 3, am * ease(u), 7);
}

// ——— ảnh người dùng: lia/zoom trong khung, mép dưới loang vào giấy ———
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; });
function makeMask() {
  const c = document.createElement('canvas'); c.width = W; c.height = PH; const x = c.getContext('2d');
  const img = x.createImageData(W, PH), D = img.data;
  for (let i = 0; i < W; i++) {
    const e = 1395 + (vnoise(i * .006 + 3) - .5) * 70 + (vnoise(i * .03 + 9) - .5) * 22;
    for (let j = 0; j < PH; j++) {
      const n = (vnoise(i * .05 + j * .013) - .5) * 26;
      const a = clamp(1 - (j - (e - 70) + n) / 100);
      D[(j * W + i) * 4 + 3] = a * 255;
    }
  }
  x.putImageData(img, 0, 0); return c;
}
// keys: [[t, cx, cy, zoom]] (cx, cy theo tỉ lệ ảnh; zoom 1 = ảnh vừa phủ khung); over(ctx, iw, ih, t) vẽ thêm trong hệ tọa độ ảnh
function photo(L, im, t, keys, over = null, shake = [0, 0], a = 1) {
  let k = 0; while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
  const A0 = keys[k], B0 = keys[k + 1], u = ease(seg(t, A0[0], B0[0]));
  const cx = lerp(A0[1], B0[1], u), cy = lerp(A0[2], B0[2], u), z = lerp(A0[3], B0[3], u);
  const s = Math.max(W / im.width, PH / im.height) * z;
  const ox = clamp(W / 2 - cx * im.width * s, W - im.width * s, 0), oy = clamp(PH / 2 - cy * im.height * s, PH - im.height * s, 0);
  const c = PC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, PH);
  c.setTransform(s, 0, 0, s, ox + shake[0], oy + shake[1]); c.drawImage(im, 0, 0);
  if (over) { c.save(); over(c, im.width, im.height, t); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(MASK, 0, 0); c.globalCompositeOperation = 'source-over';
  const d = L.cc; d.save(); d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = a; d.drawImage(PC, 0, 0); d.restore();
  return [s, ox, oy];
}
// mảnh giấy ghi chú (lớp màu, đè lên ảnh)
function tag(L, lines, x, y, t, t0, t1, size = 40) {
  const a = bell(t, t0, t1, .3); if (a <= 0 || THUMB) return;
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = `italic 600 ${size}px "Cormorant VN"`;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 56, h = lines.length * size * 1.22 + 30;
  const x0 = x - w / 2, y0 = y - 24;
  c.globalAlpha = a * .95; c.fillStyle = 'rgb(243,235,218)';
  c.beginPath(); const R = mulberry(Math.round(x + y));
  c.moveTo(x0, y0); for (let i = 1; i <= 8; i++) c.lineTo(x0 + w * i / 8, y0 + (R() - .5) * 4);
  for (let i = 1; i <= 4; i++) c.lineTo(x0 + w + (R() - .5) * 4, y0 + h * i / 4);
  for (let i = 7; i >= 0; i--) c.lineTo(x0 + w * i / 8, y0 + h + (R() - .5) * 4);
  for (let i = 3; i >= 1; i--) c.lineTo(x0 + (R() - .5) * 4, y0 + h * i / 4);
  c.closePath(); c.fill();
  c.fillStyle = `rgb(${VERM})`; c.fillRect(x0 + 14, y0 + 20, 11, 11);
  c.fillStyle = 'rgb(30,26,22)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  lines.forEach((l, i) => c.fillText(l, x + 8, y0 + 12 + size * (i + 1) * 1.1));
  c.restore();
}
// tuyết rơi (lớp màu, trắng); tuyết là chấm tròn, không có âm thanh
let FLAKES = [];
function snow(L, t, n = 120, wind = 30, ymax = H, a = .85, speed = 1) {
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff';
  for (let i = 0; i < Math.min(n, FLAKES.length); i++) {
    const f = FLAKES[i], y = ((f.y0 + f.sp * speed * t * 60) % (H + 60)) - 30;
    if (y > ymax) continue;
    const x = ((f.x0 + wind * f.sp * t + Math.sin(t * f.w + f.ph) * f.dr) % (W + 40) + W + 40) % (W + 40) - 20;
    c.globalAlpha = a * f.a; c.beginPath(); c.arc(x, y, f.r, 0, 7); c.fill();
  }
  c.restore();
}

export async function init(g, qs) {
  THUMB = qs && qs.get('thumb') === '1';
  out = document.createElement('canvas'); out.width = W; out.height = H; comp = makeComp(out);
  A = layerSet(W, H); B = layerSet(W, H); scratch = document.createElement('canvas');
  PC = document.createElement('canvas'); PC.width = W; PC.height = PH; MASK = makeMask();
  for (const k of ['0743', '0744', '0745', '0746', '0747', '0748']) IMG[k] = await loadImg(`img/${k}.jpg`);
  { const R = mulberry(77); FLAKES = Array.from({ length: 260 }, () => ({ x0: R() * W, y0: R() * H, sp: .6 + R() * 1.4, r: 1.6 + R() * R() * 4.5, ph: R() * 6, w: .6 + R(), dr: 8 + R() * 22, a: .55 + R() * .45 })); }

  // 1 · 108 vì sao trên Lương Sơn
  M.s1 = mountainLayer({ W, H, ridge: ridgeFn([[260, 170, 200], [640, 250, 240], [960, 150, 200]], 1360, 5, 18), depth: 170, tone: .18, rim: .55, mist: 1.1, seed: 5 });
  S.water1 = [[120, 1300, 420], [520, 1330, 900], [260, 1370, 640]].map(([a, y, b], i) => mk([[a, y, .4], [b, y + 2, .2]], { w: 4, tone: .4, dry: .75, prof: 'tip', seed: 14 + i }));
  { const R = mulberry(108); S.stars = []; while (S.stars.length < 108) { const x = 70 + R() * 940, y = 160 + Math.pow(R(), .8) * 900; if (Math.hypot(x - 700, y - 520) < 60) continue; S.stars.push([x, y, 2.2 + R() * R() * 7, R()]); } S.stars.sort((a, b) => a[3] - b[3]);
    S.links = []; for (let i = 0; i < 40; i++) { const a = S.stars[i * 2]; let best = null, bd = 1e9; for (const b of S.stars) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 20 && d < bd) { bd = d; best = b; } } if (bd < 160) S.links.push(mk([[a[0], a[1], .6], [best[0], best[1], .6]], { w: 1.6, tone: .45, dry: .7, prof: 'even', nb: 3, seed: 900 + i })); } }

  // 4 · Bạch Hổ Tiết Đường: mái, biển, cột, bậc; bảo đao
  S.hall = new Dw(41);
  S.hall.s([[30, 400, .6], [280, 350, 1], [800, 350, 1], [1050, 400, .6], [1075, 365, .4]], { w: 26, tone: .95, darkDir: [0, 1], side: .8, dry: .35, wet: .3, prof: 'press' });
  S.hall.m([[30, 400], [280, 350], [800, 350], [1050, 400], [1050, 210], [30, 210]], .24, { jit: 3, g: [0, 210, 0, 400, .5, 1.3] });
  for (let i = 0; i < 24; i++) { const x = 52 + i * 42; S.hall.s([[x, 222], [x + (x - 540) * .03, 380 - 30 * Math.cos((x - 540) / 600)]], { w: 6, tone: .7, dry: .55, prof: 'even', nb: 4 }, 6); }
  S.hall.s([[30, 210, .6], [1050, 210, .6]], { w: 18, tone: .9, dry: .4, prof: 'even' });
  S.hall.s([[120, 425, .7], [960, 425, .7]], { w: 12, tone: .85, dry: .45, prof: 'even' });
  for (const x of [170, 910]) { S.hall.m([[x - 26, 430], [x + 26, 430], [x + 26, 1290], [x - 26, 1290]], .2, { jit: 1.5, g: [x - 26, 0, x + 26, 0, .6, 1.4] }); S.hall.s([[x - 26, 430], [x - 26, 1290]], { w: 6, tone: .9, darkDir: [-1, 0], side: .8, dry: .4, prof: 'even' }); S.hall.s([[x + 26, 430], [x + 26, 1290]], { w: 9, tone: .95, darkDir: [1, 0], side: .8, dry: .4, prof: 'even' }); }
  for (let i = 0; i < 3; i++) { const y = 1300 + i * 38, e = 60 + i * 40; S.hall.s([[e, y, .6], [W - e, y, .6]], { w: 7, tone: .75 - i * .12, dry: .6, prof: 'tip' }); }
  S.plaque = new Dw(42);
  { const x0 = 300, x1 = 780, y0 = 470, y1 = 600; S.plaque.m([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], .1, { jit: 1.2 }); S.plaque.s([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], { w: 9, tone: .92, dry: .4, prof: 'even' }); S.plaque.s([[x0 + 14, y0 + 14], [x1 - 14, y0 + 14], [x1 - 14, y1 - 14], [x0 + 14, y1 - 14], [x0 + 14, y0 + 14]], { w: 2.5, tone: .7, dry: .5, prof: 'even', nb: 4 }); S.plaque.s([[x0 + 60, y0], [x0 + 90, 432]], { w: 3, tone: .8, dry: .5, prof: 'even' }); S.plaque.s([[x1 - 60, y0], [x1 - 90, 432]], { w: 3, tone: .8, dry: .5, prof: 'even' }); }
  S.sabre = makeSabre(43, 1);

  // 6 · rừng Dã Trư: núi mờ, rừng thông vẽ sẵn, gốc cây có dây trói, côn, thiền trượng
  M.s6 = mountainLayer({ W, H, ridge: ridgeFn([[200, 200, 260], [620, 150, 240], [980, 230, 240]], 700, 61, 18), depth: 240, tone: .14, rim: .45, mist: 1.2, seed: 61 });
  S.forest = pre(P => { pine(P.ink, 60, 1250, 1.5, 61, 0, 0, 1); pine(P.ink, 1030, 1200, 1.4, 62, 0, 0, -1); pine(P.ink, 760, 780, 1.1, 63, 0, 0, -1); pine(P.ink, 180, 760, .9, 64, 0, 0, 1); pine(P.ink, 920, 620, .7, 65, 0, 0, -1); });
  S.trunk = new Dw(66);
  { const x = 400; S.trunk.m([[x - 60, 1340], [x - 44, 900], [x - 40, 420], [x + 36, 420], [x + 44, 900], [x + 70, 1340]], .3, { jit: 3, g: [x - 60, 0, x + 70, 0, .7, 1.5] });
    S.trunk.s([[x - 60, 1340], [x - 46, 1000], [x - 42, 700], [x - 40, 420]], { w: 12, tone: .9, darkDir: [-1, 0], side: .8, dry: .55, wet: .3, prof: 'press' });
    S.trunk.s([[x + 70, 1340], [x + 46, 1000], [x + 42, 700], [x + 36, 420]], { w: 16, tone: .95, darkDir: [1, 0], side: .85, dry: .5, wet: .35, prof: 'press' });
    for (let i = 0; i < 22; i++) { const y = 460 + i * 40, xx = x - 30 + ((i * 37) % 60); S.trunk.s([[xx, y], [xx - 6, y + 34], [xx + 2, y + 60]], { w: 7, tone: .55, dry: .7, wet: .3, prof: 'nail', nb: 6 }, 5); }
    for (let i = 0; i < 12; i++) { const y = 480 + i * 70; S.trunk.s([[x - 30 + (i % 3) * 10, y], [x - 10 + (i % 3) * 10, y + 28]], { w: 3, tone: .7, dry: .65, prof: 'lens', nb: 4 }, 4); }
    S.trunk.s([[x - 40, 430], [x - 140, 330], [x - 210, 300]], { w: 14, tone: .9, dry: .5, wet: .3, prof: 'tip' });
    S.trunk.s([[x + 36, 470], [x + 160, 380], [x + 260, 360]], { w: 12, tone: .9, dry: .5, wet: .3, prof: 'tip' }); }
  S.rope = new Dw(67); for (let i = 0; i < 5; i++) { const y = 880 + i * 34; S.rope.s([[330, y - 8], [400, y + 10, 1.1], [474, y - 6]], { w: 7, tone: .85, dry: .4, wet: .2, prof: 'lens', nb: 6 }, 10); }
  S.rope.s([[474, 1030], [520, 1120], [500, 1210]], { w: 5, tone: .8, dry: .45, prof: 'tip' });
  S.con = new Dw(68); shaft(S.con, 0, 760, 13, { tip: 0, butt: .04, grain: 6, knots: 2 });
  S.spade = makeSpade(69);
  // 10 · Lương Sơn Bạc: đảo núi giữa nước, lau sậy, thuyền, cuộn giấy
  M.s10 = mountainLayer({ W, H, ridge: ridgeFn([[420, 330, 200], [600, 420, 180], [800, 260, 170]], 900, 101, 22), depth: 220, tone: .24, rim: .6, mist: 1.0, seed: 101 });
  M.s10b = mountainLayer({ W, H, ridge: ridgeFn([[120, 120, 200], [1000, 140, 220]], 760, 102, 14), depth: 160, tone: .1, rim: .4, mist: 1.2, seed: 102 });
  S.water10 = [[60, 960, 380], [560, 990, 1010], [200, 1050, 560], [640, 1110, 940], [90, 1180, 420]].map(([a, y, b], i) => mk([[a, y, .4], [b, y + 2, .2]], { w: 4, tone: .4, dry: .75, prof: 'tip', seed: 104 + i }));
  S.reeds = pre(P => { const R = mulberry(105); for (let i = 0; i < 9; i++) reed(P.ink, 20 + i * 22 + R() * 14, 1360, 220 + R() * 160, 1.2, 110 + i, -.25 + R() * .2, .85); for (let i = 0; i < 8; i++) reed(P.ink, 870 + i * 24 + R() * 14, 1360, 200 + R() * 150, 1.2, 130 + i, .2 + R() * .2, .85); });
  S.boat = new Dw(106);
  { const x = 0, y = 0; S.boat.m([[-110, 0], [110, 0], [80, 24], [-80, 24]], .55, { jit: 1 }); S.boat.s([[-130, -10], [-90, 6], [90, 6], [134, -12]], { w: 7, tone: .95, dry: .35, prof: 'brush' });
    S.boat.m([[-50, 0], [-40, -46], [40, -46], [50, 0]], .22, { jit: 1 }); S.boat.s([[-54, 0], [-44, -48], [44, -48], [54, 0]], { w: 4, tone: .9, dry: .4, prof: 'even' });
    S.boat.s([[100, 0], [190, -150]], { w: 3, tone: .85, dry: .4, prof: 'even' }); }
  S.scroll = new Dw(107);
  { const x0 = 250, x1 = 830, y0 = 1110, y1 = 1260; S.scroll.m([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], .06, { jit: 1 }); S.scroll.s([[x0, y0, .7], [x1, y0, .7]], { w: 3, tone: .7, dry: .5, prof: 'even', nb: 4 }); S.scroll.s([[x0, y1, .7], [x1, y1, .7]], { w: 3, tone: .7, dry: .5, prof: 'even', nb: 4 });
    for (const x of [x0 - 10, x1 + 10]) { S.scroll.m([[x - 14, y0 - 16], [x + 14, y0 - 16], [x + 14, y1 + 16], [x - 14, y1 + 16]], .6, { jit: 1 }); S.scroll.s([[x, y0 - 30], [x, y1 + 30]], { w: 9, tone: .95, dry: .35, prof: 'even' }); } }
  S.slash = mk([[180, 1290, .4], [450, 1180, 1], [900, 1060, .3]], { w: 30, tone: .95, dry: .5, wet: .3, prof: 'nail', seed: 108 });
  // 11 · Đông Kinh: khung cửa sổ, ngọn nến, cành mai
  S.win = new Dw(111);
  { const x0 = 230, x1 = 850, y0 = 330, y1 = 1150; for (const q of [[[x0 - 10, y0], [x1 + 10, y0]], [[x1, y0 - 10], [x1, y1 + 10]], [[x1 + 10, y1], [x0 - 10, y1]], [[x0, y1 + 10], [x0, y0 - 10]]]) S.win.s(q, { w: 16, tone: .9, darkDir: [1, 1], side: .7, dry: .4, prof: 'even' });
    for (let i = 1; i < 5; i++) { const x = lerp(x0, x1, i / 5); S.win.s([[x, y0], [x, y0 + 150]], { w: 5, tone: .7, dry: .5, prof: 'even', nb: 4 }, 8); S.win.s([[x, y1 - 150], [x, y1]], { w: 5, tone: .7, dry: .5, prof: 'even', nb: 4 }, 8); }
    S.win.s([[x0, y0 + 150], [x1, y0 + 150]], { w: 5, tone: .7, dry: .5, prof: 'even', nb: 4 }, 8); S.win.s([[x0, y1 - 150], [x1, y1 - 150]], { w: 5, tone: .7, dry: .5, prof: 'even', nb: 4 }, 8); }
  S.candle = new Dw(112);
  { const x = 640, yb = 1080; S.candle.m([[x - 70, yb], [x + 70, yb], [x + 40, yb - 30], [x - 40, yb - 30]], .45, { jit: 1 }); S.candle.s([[x, yb - 30], [x, yb - 120]], { w: 14, tone: .9, dry: .4, prof: 'even' });
    S.candle.m([[x - 50, yb - 120], [x + 50, yb - 120], [x + 30, yb - 140], [x - 30, yb - 140]], .45, { jit: 1 });
    S.candle.m([[x - 22, yb - 140], [x + 22, yb - 140], [x + 22, yb - 330], [x - 22, yb - 330]], .06, { jit: .8 });
    S.candle.s([[x - 22, yb - 140], [x - 22, yb - 330]], { w: 4, tone: .8, dry: .5, prof: 'even', nb: 4 }); S.candle.s([[x + 22, yb - 140], [x + 22, yb - 330]], { w: 5, tone: .85, dry: .5, prof: 'even', nb: 4 });
    S.candle.s([[x - 22, yb - 330], [x - 6, yb - 336], [x + 22, yb - 330]], { w: 3, tone: .8, dry: .5, prof: 'even', nb: 4 }); S.candle.s([[x, yb - 334], [x + 2, yb - 352]], { w: 3, tone: .95, dry: .3, prof: 'tip' }); }
  S.smoke = mk([[642, 724, .5], [630, 650, .8], [660, 570, .6], [640, 480, .3]], { w: 5, tone: .4, dry: .7, prof: 'tip', seed: 113 });
  S.plum = new Dw(114);
  S.plum.s([[0, 520, 1], [140, 560], [260, 520], [380, 600, .6]], { w: 22, tone: .9, darkDir: [0, 1], side: .8, dry: .55, wet: .3, prof: 'press' });
  S.plum.s([[140, 560], [190, 680], [170, 780, .5]], { w: 10, tone: .85, dry: .6, prof: 'tip' }); S.plum.s([[260, 520], [300, 430], [360, 390, .5]], { w: 9, tone: .85, dry: .6, prof: 'tip' });
  S.blossoms = [[380, 600], [360, 390], [300, 430], [170, 780], [190, 680], [230, 530], [90, 540], [330, 570]];
  // 12 · cờ Thế thiên hành đạo, ngũ hổ; chùa Lục Hòa
  S.pole = new Dw(121); shaft(S.pole, 0, 1150, 12, { tip: 0, butt: .03, grain: 8, knots: 2 });
  S.pagoda = makePagoda(122);
  M.s12 = mountainLayer({ W, H, ridge: ridgeFn([[150, 140, 220], [900, 180, 260]], 1250, 123, 16), depth: 180, tone: .14, rim: .45, mist: 1.2, seed: 123 });
  // 13 · kết: đồng tuyết, cây thương cắm
  M.s13 = mountainLayer({ W, H, ridge: ridgeFn([[200, 230, 240], [560, 330, 260], [930, 210, 230]], 1080, 131, 20), depth: 260, tone: .2, rim: .55, mist: 1.1, seed: 131 });
  S.q13 = makeQiang(132, 820, 12);
  S.ground13 = [mk([[0, 1340, .4], [400, 1328, 1], [800, 1346, .7], [1080, 1334, .3]], { w: 16, tone: .5, dry: .8, prof: 'tip', seed: 133 })];

  EV = [{ t: .2, type: 'drop', v: .4 }, { t: 6.0, type: 'drop', v: .6 }, { t: 8.0, type: 'seal' }, { t: 10.6, type: 'seal' }, { t: 50.2, type: 'drop', v: .6 },
    { t: 55.6, type: 'seal' }, { t: 57.4, type: 'seal' }, { t: 79.0, type: 'drop', v: .5 }, { t: 83.0, type: 'drop', v: .9 }, { t: 113.6, type: 'drop', v: 1 },
    { t: 128.6, type: 'drop', v: .4 }, { t: 134.6, type: 'drop', v: .8 }, { t: 136.0, type: 'seal' }, { t: 143.1, type: 'drop', v: .35 }, { t: 150.0, type: 'seal' },
    { t: 160.4, type: 'drop', v: .4 }, { t: 169.4, type: 'seal' }];
}

// ——— đồ vật vẽ riêng cho phim này ———
// bảo đao: lưỡi cong một cạnh, rãnh máu, chắn tay, chuôi quấn dây, khâu đốc; trục +x, lưỡi hướng +x, chắn tay ở 0
function makeSabre(seed, s = 1) {
  const D = new Dw(seed), len = 600 * s;
  const back = u => [u * len, (-20 - 46 * u * u) * s], edge = u => [u * len, (22 - 74 * Math.pow(u, 2.3)) * s];
  const top = [], bot = []; for (let i = 0; i <= 24; i++) { top.push(back(i / 24)); bot.push(edge(i / 24)); }
  const tip = [len + 26 * s, -78 * s];
  D.m([...top, tip, ...bot.slice().reverse()], .14, { jit: 1, g: [0, -60 * s, 0, 22 * s, .7, 1.3] });
  D.m([...bot.map(p => [p[0], p[1] - 10 * s]).slice(0, 23), ...bot.slice(0, 23).reverse()], .28, { jit: .6 });
  D.s([...top.filter((_, i) => i % 3 === 0), tip], { w: 7 * s, tone: .95, darkDir: [0, -1], side: .85, dry: .35, wet: .25, prof: 'even' });
  D.s([...bot.filter((_, i) => i % 3 === 0), tip], { w: 3.5 * s, tone: .9, darkDir: [0, 1], side: .8, dry: .4, prof: 'brush' });
  D.s(Array.from({ length: 9 }, (_, i) => { const u = .04 + i * .085, p = back(u); return [p[0], p[1] + 11 * s, .8]; }), { w: 3 * s, tone: .75, dry: .5, prof: 'tip', nb: 4 });
  D.s([[30 * s, 6 * s], [300 * s, -6 * s], [520 * s, -40 * s]], { w: 1.4 * s, tone: .35, dry: .7, prof: 'tip', nb: 3 }, 6);
  // chắn tay
  D.m([[-6 * s, -50 * s], [10 * s, -54 * s], [14 * s, 0], [10 * s, 54 * s], [-6 * s, 50 * s], [-12 * s, 0]], .7, { jit: .8 });
  D.s([[-8 * s, -52 * s], [12 * s, -50 * s], [14 * s, 52 * s], [-8 * s, 52 * s], [-10 * s, -50 * s]], { w: 3.5 * s, tone: .95, dry: .3, prof: 'even' });
  // chuôi
  const hx0 = -14 * s, hx1 = -230 * s, hr = 17 * s;
  D.m([[hx0, -hr], [hx1, -hr * .9], [hx1, hr * .9], [hx0, hr]], .35, { jit: .8 });
  D.s([[hx0, -hr], [hx1, -hr * .9]], { w: 4 * s, tone: .9, dry: .4, prof: 'even' }); D.s([[hx0, hr], [hx1, hr * .9]], { w: 5 * s, tone: .95, dry: .4, prof: 'even' });
  binding(D, hx1 + 20 * s, hx0 - 16 * s, hr, 11, .85);
  D.m([[hx1, -hr * 1.1], [hx1 - 30 * s, -hr * 1.2], [hx1 - 34 * s, 0], [hx1 - 30 * s, hr * 1.2], [hx1, hr * 1.1]], .6, { jit: .6 });
  D.s([[hx1 - 52 * s, 0], [hx1 - 34 * s, 0]], { w: 3 * s, tone: .9, dry: .4, prof: 'even' }, 4);
  D.s(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 6.28; return [hx1 - 64 * s + Math.cos(a) * 13 * s, Math.sin(a) * 13 * s]; }), { w: 3.4 * s, tone: .9, dry: .4, prof: 'even' }, 8);
  return D;
}
// thiền trượng (nguyệt nha sạn): cán sắt dài, một đầu lưỡi trăng khuyết, một đầu xẻng; tâm ở 0, trục +x
function makeSpade(seed) {
  const D = new Dw(seed), hl = 420;
  shaft(D, -hl, hl * 2, 12, { tip: 0, butt: 0, grain: 3, knots: 0, tone: 1.4 });
  for (const x of [-hl + 30, -hl + 60, hl - 60, hl - 30, 0]) D.s([[x, -15], [x + 2, 15]], { w: 4, tone: .95, dry: .35, prof: 'even', nb: 4 }, 4);
  // lưỡi trăng khuyết ở +x
  const cr = []; for (let i = 0; i <= 16; i++) { const a = -1.25 + i / 16 * 2.5; cr.push([hl + 70 - Math.cos(a) * 30 + 60 * Math.cos(a) - 30, Math.sin(a) * 92]); }
  const cr2 = cr.map(([x, y]) => [x + 36 - Math.abs(y) * .25, y * .78]).reverse();
  D.m([...cr, ...cr2], .45, { jit: .8 });
  D.s(cr, { w: 5, tone: .95, dry: .35, prof: 'brush' }); D.s(cr2, { w: 4, tone: .9, dry: .35, prof: 'brush' });
  D.s([[hl, 0], [hl + 40, 0]], { w: 12, tone: .95, dry: .3, prof: 'even' }, 6);
  // xẻng ở -x
  const sp = [[-hl, -16], [-hl - 30, -22], [-hl - 120, -48], [-hl - 134, 0], [-hl - 120, 48], [-hl - 30, 22], [-hl, 16]];
  D.m(sp, .4, { jit: .8 }); D.s(sp, { w: 5, tone: .95, dry: .35, prof: 'even' });
  D.s([[-hl - 20, 0], [-hl - 110, 0]], { w: 2.2, tone: .6, dry: .6, prof: 'tip', nb: 3 }, 6);
  return D;
}
// tháp nhiều tầng (minh họa chùa Lục Hòa), đáy giữa ở (540, 1250)
function makePagoda(seed) {
  const D = new Dw(seed), cx = 540; let y = 1250, w = 210;
  for (let i = 0; i < 7; i++) {
    const h = 120 - i * 8, wb = w * .72;
    D.m([[cx - wb, y], [cx + wb, y], [cx + wb, y - h], [cx - wb, y - h]], .12 + i * .01, { jit: 1.5, g: [cx - wb, 0, cx + wb, 0, .7, 1.3] });
    D.s([[cx - wb, y - h], [cx - wb, y]], { w: 4, tone: .8, dry: .5, prof: 'even', nb: 4 }, 8); D.s([[cx + wb, y - h], [cx + wb, y]], { w: 5, tone: .85, dry: .5, prof: 'even', nb: 4 }, 8);
    for (const dx of [-.35, 0, .35]) D.s([[cx + dx * wb * 2 - 10, y - h * .25], [cx + dx * wb * 2 - 10, y - h * .7], [cx + dx * wb * 2 + 10, y - h * .7], [cx + dx * wb * 2 + 10, y - h * .25]], { w: 2.4, tone: .7, dry: .5, prof: 'even', nb: 3 }, 4);
    const ey = y - h;
    D.s([[cx - w - 30, ey - 26, .5], [cx - w + 30, ey, 1], [cx + w - 30, ey, 1], [cx + w + 30, ey - 26, .5]], { w: 15 - i, tone: .92, darkDir: [0, 1], side: .8, dry: .4, wet: .3, prof: 'press' });
    D.m([[cx - w + 20, ey], [cx + w - 20, ey], [cx + wb * .9, ey - 30], [cx - wb * .9, ey - 30]], .3, { jit: 1.5 });
    y = ey - 30; w *= .86;
  }
  D.s([[cx, y], [cx, y - 140]], { w: 7, tone: .9, dry: .4, prof: 'tip' });
  for (let i = 0; i < 4; i++) D.b(cx, y - 30 - i * 26, 9 - i, .8, { layer: 'dry' });
  return D;
}

// ——— các cảnh ———
function sc1(L, t) {      // 0–9.33: 108 vì sao, ngôi thứ sáu, Lâm Xung
  const pa = cam(L, 1 + .04 * seg(t, 0, 9.7), 540, 800);
  paintRange(L, M.s1, seg(t, 0, 1.6), .9, 540, 0, W);
  drawSeq(L.ink, S.water1, seg(t, .8, 2.2), .8);
  const n = Math.floor(108 * ease(seg(t, 1.8, 5.4)));
  for (let i = 0; i < n; i++) { const [x, y, r] = S.stars[i]; blot(L.cd, x, y, r, .85, 0, 1, i); blot(L.cw, x, y, r * 1.8, .12, 0, 1, i + 500); }
  drawSeq(L.ink, S.links, seg(t, 3.6, 5.6), .7 * (1 - .6 * seg(t, 5.8, 6.6)));
  '一百零八'.split('').forEach((ch, i) => glyph(L, ch, 120, 330 + i * 110, 96, seg(t, 2.0 + i * .2, 2.3 + i * .2), .9));
  lab(L, '108 vì sao', 120, 820, t, 3.7, 40);
  // ngôi thứ sáu: một sao lớn, khoanh son
  const u6 = seg(t, 5.77, 6.2);
  if (u6 > 0) { blot(L.cd, 700, 520, 13 * ease(u6), .95, 0, 1, 66); blot(L.cw, 700, 520, 34 * ease(u6), .2, 0, 1, 67);
    const c = L.cc; c.save(); c.strokeStyle = `rgb(${VERM})`; c.globalAlpha = .85 * ease(u6); c.lineWidth = 5; c.beginPath(); c.arc(700, 520, 46, -1.4, -1.4 + 6.1 * ease(seg(t, 5.8, 6.4))); c.stroke(); c.restore(); }
  '天雄星'.split('').forEach((ch, i) => glyph(L, ch, 860, 470 + i * 112, 100, seg(t, 6.64 + i * .15, 6.95 + i * .15)));
  lab(L, 'Thiên Hùng tinh · ngôi thứ 6', 560, 620, t, 6.7, 40);
  glyph(L, '林', 430, 1110, 210, seg(t, 7.4, 7.9)); glyph(L, '沖', 650, 1110, 210, seg(t, 7.6, 8.1));
  seal(L, 760, 1210, 58, ease(seg(t, 8.0, 8.15)), 1);
  lab(L, 'Báo Tử Đầu', 540, 1300, t, 8.0, 56);
  return pa;
}
function sc2(L, t) {      // 9.33–28.92: chân dung (IMG_0746)
  L.xf(1, 0, 0);
  photo(L, IMG['0746'], t, [[9.0, .5, .5, 1.0], [11.0, .5, .44, 1.08], [13.7, .47, .34, 1.42], [16.8, .48, .4, 1.22], [22.5, .5, .55, 1.05], [29.3, .5, .5, 1.14]]);
  snow(L, t, 90, 25, PH, .8);
  ['豹', '子', '頭'].forEach((ch, i) => glyphC(L, ch, 118, 250 + i * 118, 110, seg(t, 10.3 + i * .18, 10.6 + i * .18)));
  seal(L, 88, 610, 56, ease(seg(t, 10.6, 10.75)), 2);
  tag(L, ['giáo đầu thương bổng', 'tám mươi vạn cấm quân'], 690, 200, t, 14.0, 21.0);
  return [0, 0, 1];
}
function sc3(L, t) {      // 28.92–45.56: Cao Nha Nội trêu ghẹo, nắm đấm buông (IMG_0743)
  L.xf(1, 0, 0);
  photo(L, IMG['0743'], t, [[28.5, .74, .46, 1.32], [32.6, .72, .43, 1.38], [34.4, .33, .42, 1.36], [37.6, .3, .38, 1.46], [41.5, .5, .5, 1.06], [46, .5, .5, 1.0]]);
  snow(L, t, 110, 30, PH, .8);
  tag(L, ['Cao Nha Nội', 'con nuôi Thái úy Cao Cầu'], 560, 200, t, 29.3, 33.4);
  return [0, 0, 1];
}
function sc4(L, t) {      // 45.56–61.41: bảo đao, Bạch Hổ Tiết Đường
  const pa = cam(L, 1 + .04 * seg(t, 45.2, 61.8), 540, 900);
  lab(L, 'Phú An · Lục Khiêm', 540, 700, t, 45.8, 52, 'center', 1 - seg(t, 48.6, 49.2));
  lab(L, 'hiến kế cho nhà họ Cao', 540, 770, t, 48.0, 44, 'center', 1 - seg(t, 48.6, 49.2));
  if (t > 45.7) wash(L, 540, 760, 260 * ease(seg(t, 45.7, 47.5)), .03 * (1 - seg(t, 48.6, 49.4)), 41, .5);
  // bảo đao nằm ngang giữa trang
  const sx = 460 + 20 * ease(seg(t, 53.9, 55.3));
  S.sabre.draw(L, seg(t, 49.0, 50.6), 1, [sx - 80, 1010, -.06, 1]);
  lab(L, 'bảo đao', 540, 1160, t, 50.1, 50, 'center', 1 - seg(t, 52.8, 53.3));
  if (t > 50.2) tassel(L, sx - 80 - 294 * Math.cos(-.06), 1010 - 294 * Math.sin(-.06), 110 * ease(seg(t, 50.2, 50.7)), Math.PI * .55 + Math.sin(t * 1.7) * .1, t * 2, 1, 4);
  // sảnh Bạch Hổ
  S.hall.draw(L, seg(t, 51.4, 54.6), 1);
  S.plaque.draw(L, seg(t, 54.6, 55.4), 1);
  ['白', '虎', '節', '堂'].forEach((ch, i) => glyph(L, ch, 360 + i * 120, 538, 92, seg(t, 55.4 + i * .15, 55.7 + i * .15)));
  lab(L, 'Bạch Hổ Tiết Đường · nơi bàn quân cơ', 540, 680, t, 56.0, 42);
  seal(L, 820, 760, 70, ease(seg(t, 57.4, 57.55)), 4);
  lab(L, 'mang binh khí vào: tội chết', 540, 1250, t, 57.4, 44);
  ring(L, sx + 140, 990, 170, seg(t, 59.0, 59.8), 45);
  return pa;
}
function sc5(L, t) {      // 61.41–75.7: đeo gông đi đày (IMG_0744)
  L.xf(1, 0, 0);
  photo(L, IMG['0744'], t, [[61.0, .5, .42, 1.04], [64.4, .5, .3, 1.36], [68.2, .5, .36, 1.2], [70.2, .77, .52, 1.55], [73.0, .73, .55, 1.48], [76.0, .5, .55, 1.06]]);
  snow(L, t, 140, 40, PH, .85);
  tag(L, ['thích chữ lên mặt', 'đày đi Thương Châu'], 330, 190, t, 62.9, 67.6);
  tag(L, ['hai sai nhân', 'Đổng Siêu · Tiết Bá'], 560, 230, t, 69.9, 74.3);
  return [0, 0, 1];
}
function sc6(L, t) {      // 75.7–87.02: rừng Dã Trư, côn giơ lên, thiền trượng bay ra
  const sh = t > 83.0 && t < 83.5 ? [(vnoise(t * 60) - .5) * 14 * (1 - seg(t, 83, 83.5)), (vnoise(t * 60 + 9) - .5) * 14 * (1 - seg(t, 83, 83.5))] : [0, 0];
  const pa = cam(L, 1 + .03 * seg(t, 75.4, 87.4), 540, 900); L.xf(pa[2], -pa[0] + sh[0], -pa[1] + sh[1]);
  paintRange(L, M.s6, seg(t, 75.8, 77.2), 1, 540, 0, W);
  drawPre(L, S.forest, 1, seg(t, 76.0, 77.6));
  S.trunk.draw(L, seg(t, 76.4, 77.8), 1);
  S.rope.draw(L, seg(t, 77.4, 78.4), 1);
  ['野', '豬', '林'].forEach((ch, i) => glyph(L, ch, 960, 240 + i * 112, 100, seg(t, 76.0 + i * .15, 76.3 + i * .15)));
  lab(L, 'rừng Dã Trư', 960, 600, t, 76.4, 40);
  // côn: gốc ở dưới phải, giơ lên rồi bị đánh văng
  const P0 = [820, 1320];
  let ang = lerp(-1.62, -2.02, ease(seg(t, 78.6, 79.5)));
  let px = P0[0], py = P0[1], ca = 1;
  if (t > 83.0) { const u = seg(t, 83.0, 84.2); ang += 7 * u; px -= 700 * u; py -= 900 * u; ca = 1 - ease(u); }
  if (ca > 0) S.con.draw(L, seg(t, 78.4, 79.0), ca, [px, py, ang, 1]);
  // thiền trượng bay vào, chặn côn, rồi cắm xuống đất
  if (t > 81.9) {
    const u = seg(t, 82.0, 83.0), v = 1 - Math.pow(1 - u, 2);
    const cx = lerp(1500, 610, v), cy = lerp(160, 700, v), a = -1.2 + Math.pow(1 - u, 1.5) * 7.5;
    let fx = cx, fy = cy, fa = a;
    if (t > 83.0) { const w = ease(seg(t, 83.0, 83.9)); fx = lerp(610, 660, w); fy = lerp(700, 900, w); fa = lerp(-1.2, -1.32, w); }
    S.spade.draw(L, 1, 1, [fx, fy, fa, 1]);
    if (t < 83.0) drawSeq(L.ink, [mk([[lerp(1500, 610, Math.max(0, v - .35)), lerp(160, 700, Math.max(0, v - .35)), .3], [cx, cy, .8]], { w: 6, tone: .4, dry: .85, prof: 'tip', seed: 690 })], 1, .5);
    lab(L, 'thiền trượng của Lỗ Trí Thâm', 540, 300, t, 82.6, 44);
  }
  if (t > 83.0) { const u = ease(seg(t, 83.0, 84.0)); wash(L, 560, 760, 150 * u, .05 * (1 - seg(t, 84.5, 86)), 63, .7); }
  return pa;
}
function fire(c, iw, ih, t) {      // ánh lửa trên đám cháy (xa, không có người), tia lửa bay lên
  const fx = .27 * iw, fy = .26 * ih, k = .55 + .45 * vnoise(t * 7) * (.6 + .4 * vnoise(t * 2.3 + 4)), boost = .6 + .4 * seg(t, 94.8, 97.8);
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(fx, fy, 0, fx, fy, .2 * iw); g.addColorStop(0, `rgba(255,120,30,${.22 * k * boost})`); g.addColorStop(1, 'rgba(255,90,20,0)');
  c.fillStyle = g; c.fillRect(fx - .2 * iw, fy - .2 * iw, .4 * iw, .4 * iw);
  const R = mulberry(45);
  for (let i = 0; i < 46; i++) {
    const life = 2.2 + R() * 2, ph = R() * life, u = ((t + ph) % life) / life, x = fx + (R() - .5) * .18 * iw + Math.sin(t * 2 + i) * 14 * u, y = fy + .02 * ih - u * .2 * ih;
    c.fillStyle = `rgba(255,${150 + R() * 70 | 0},60,${(1 - u) * .8 * boost})`; c.beginPath(); c.arc(x, y, 2 + R() * 3, 0, 7); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}
function sc7(L, t) {      // 87.02–102.14: miếu Sơn Thần, kho thảo liệu cháy (IMG_0745)
  L.xf(1, 0, 0);
  photo(L, IMG['0745'], t, [[86.7, .7, .62, 1.36], [92.0, .73, .6, 1.48], [95.0, .7, .6, 1.3], [98.4, .3, .3, 1.42], [101.2, .36, .35, 1.22], [102.6, .45, .42, 1.1]], fire);
  snow(L, t, 170, 70, PH, .85, 1.2);
  tag(L, ['kho thảo liệu · Thương Châu'], 540, 190, t, 88.1, 91.4);
  tag(L, ['miếu Sơn Thần'], 380, 300, t, 91.7, 95.0);
  return [0, 0, 1];
}
function spatter(c, iw, ih, t) {    // giọt son loang trên tuyết, xa mặt nhân vật
  const u = ease(seg(t, 113.6, 114.5)); if (u <= 0) return;
  const R = mulberry(81);
  for (let i = 0; i < 26; i++) { const x = (.04 + R() * .3) * iw, y = (.6 + R() * .12) * ih, r = (3 + R() * R() * 16) * Math.min(1, u * (1 + R())); c.fillStyle = `rgba(${VERM},${.8 * u})`; c.beginPath(); c.ellipse(x, y, r * 1.4, r, R() * 3, 0, 7); c.fill(); }
}
function sc8(L, t) {      // 102.14–116.88: nghe âm mưu, đâm thương (IMG_0747)
  L.xf(1, 0, 0);
  const sk = t > 113.55 && t < 114.3 ? 1 - seg(t, 113.55, 114.3) : 0;
  const sh = [(vnoise(t * 50) - .5) * 26 * sk, (vnoise(t * 50 + 5) - .5) * 26 * sk];
  photo(L, IMG['0747'], t, [[101.8, .55, .45, 1.24], [108.4, .55, .42, 1.34], [111.6, .5, .45, 1.2], [113.5, .44, .5, 1.12], [113.8, .36, .56, 1.3], [117.2, .42, .55, 1.24]], spatter, sh);
  snow(L, t, 180, 80, PH, .85, 1.3);
  // chữ 忍 hiện lên rồi nứt đôi
  const ua = seg(t, 109.7, 110.2), crack = ease(seg(t, 110.8, 111.6)), ga = ua * (1 - seg(t, 111.4, 112.2));
  if (ga > 0) {
    const n = glyphMask('忍', 230, ua), c = L.cc;
    for (const sd of [-1, 1]) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath();
      const x0 = 200 - n / 2, y0 = 360 - n / 2;
      if (sd < 0) { c.moveTo(x0, y0); c.lineTo(x0 + n * .62, y0); c.lineTo(x0 + n * .42, y0 + n * .4); c.lineTo(x0 + n * .56, y0 + n * .6); c.lineTo(x0 + n * .38, y0 + n); c.lineTo(x0, y0 + n); }
      else { c.moveTo(x0 + n, y0); c.lineTo(x0 + n * .62, y0); c.lineTo(x0 + n * .42, y0 + n * .4); c.lineTo(x0 + n * .56, y0 + n * .6); c.lineTo(x0 + n * .38, y0 + n); c.lineTo(x0 + n, y0 + n); }
      c.closePath(); c.clip(); c.globalAlpha = .9 * ga; c.drawImage(scratch, x0 + sd * 26 * crack, y0 + sd * 10 * crack); c.restore(); }
  }
  return [0, 0, 1];
}
function sc9(L, t) {      // 116.88–122.45: một mình vào núi tuyết (IMG_0748)
  L.xf(1, 0, 0);
  photo(L, IMG['0748'], t, [[116.5, .45, .25, 1.34], [119.2, .55, .5, 1.15], [122.8, .74, .74, 1.42]]);
  snow(L, t, 230, 110, PH, .9, 1.5);
  ['梁', '山'].forEach((ch, i) => glyphC(L, ch, 120, 260 + i * 120, 110, seg(t, 120.9 + i * .18, 121.2 + i * .18)));
  return [0, 0, 1];
}
function sc10(L, t) {     // 122.45–137.34: Lương Sơn Bạc, Vương Luân, đầu danh trạng, giết Vương Luân
  const pa = cam(L, 1 + .03 * seg(t, 122.1, 137.7), 540, 900);
  paintRange(L, M.s10b, seg(t, 122.5, 124.0), 1, 540, 0, W);
  paintRange(L, M.s10, seg(t, 122.8, 124.4), 1, 540, 0, W);
  drawSeq(L.ink, S.water10, seg(t, 123.3, 124.6), .8);
  drawPre(L, S.reeds, 1, seg(t, 123.8, 125.2));
  const bx = 300 + 9 * (t - 122.45), by = 1010 + Math.sin(t * 1.3) * 3;
  S.boat.draw(L, seg(t, 124.0, 125.0), 1, [bx, by, Math.sin(t * 1.1) * .02, .9]);
  if (t > 124.4) { const u = ((t - 124.4) % 3) / 3; ripple(L.ink, bx, by + 30, 40 + 110 * u, .5 * (1 - u), 7, .18); }
  ['梁', '山', '泊'].forEach((ch, i) => glyph(L, ch, 960, 240 + i * 112, 100, seg(t, 122.8 + i * .15, 123.1 + i * .15)));
  lab(L, 'Lương Sơn Bạc', 960, 600, t, 123.4, 40);
  const fa = 1 - ease(seg(t, 135.0, 135.8));
  lab(L, 'chủ trại Vương Luân', 540, 1260 - 160, t, 125.5, 50, 'center', fa * (1 - seg(t, 127.8, 128.2)));
  S.scroll.draw(L, seg(t, 128.0, 128.8), fa);
  lab(L, 'đầu danh trạng', 540, 1180, t, 128.6, 50, 'center', fa);
  lab(L, 'trong ba ngày', 540, 1236, t, 128.9, 40, 'center', fa);
  glyph(L, '忍', 160, 1050, 130, seg(t, 131.2, 131.7), .85 * fa);
  draw(L.ink, S.slash, seg(t, 134.5, 134.8), 1 - ease(seg(t, 135.6, 136.4)));
  seal(L, 760, 1120, 64, ease(seg(t, 136.0, 136.15)), 10);
  lab(L, 'tôn Tiều Cái làm chủ trại', 540, 1180, t, 136.0, 48);
  return pa;
}
function sc11(L, t) {     // 137.34–148.16: Đông Kinh, ngọn nến tắt, cánh mai rơi
  const pa = cam(L, 1 + .03 * seg(t, 137.0, 148.5), 540, 800);
  const wa = 1 - .55 * ease(seg(t, 146.2, 147.8));
  S.win.draw(L, seg(t, 137.4, 138.8), wa);
  S.plum.draw(L, seg(t, 138.0, 139.4), 1, [0, -60, 0, 1]);
  lab(L, 'Đông Kinh', 540, 290, t, 138.4, 52);
  S.candle.draw(L, seg(t, 138.6, 139.6), wa);
  // ngọn lửa (son), tắt ở câu "thắt cổ tự vẫn"
  const fl = seg(t, 139.4, 139.8) * (1 - ease(seg(t, 143.0, 143.5)));
  if (fl > 0) { const c = L.cc, x = 642, y = 712, k = 1 + .08 * Math.sin(t * 13) + .05 * Math.sin(t * 21); c.save(); c.globalAlpha = .9 * fl; c.fillStyle = `rgb(${VERM})`; c.beginPath(); c.moveTo(x, y - 46 * k * fl); c.quadraticCurveTo(x + 18, y - 10, x, y + 8); c.quadraticCurveTo(x - 18, y - 10, x, y - 46 * k * fl); c.fill(); c.restore(); }
  if (t > 143.2) draw(L.ink, S.smoke, seg(t, 143.2, 144.6), .7 * (1 - seg(t, 145.6, 147)));
  // nụ mai son trên cành; rụng ở "vợ đã mất, nhà đã tan"
  const R = mulberry(115);
  S.blossoms.forEach(([x, y], i) => {
    const ap = seg(t, 139.2 + i * .1, 139.6 + i * .1); if (ap <= 0) return;
    const fall = seg(t, 146.0 + i * .12, 148.4 + i * .12), dx = Math.sin(t * 1.5 + i) * 30 * fall, dy = fall * 700;
    const c = L.cc; c.save(); c.globalAlpha = .85 * ap * (1 - .5 * fall); c.fillStyle = `rgb(${VERM})`;
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + R(); c.beginPath(); c.arc(x + dx + Math.cos(a) * 9, y - 60 + dy + Math.sin(a) * 9, 8, 0, 7); c.fill(); }
    c.restore();
  });
  snow(L, t, 60, 20, H, .9, .7);
  return pa;
}
function sc12(L, t) {     // 148.16–161.65: cờ Thế thiên hành đạo, ngũ hổ, Cao Cầu được tha; chùa Lục Hòa
  const pa = cam(L, 1 + .03 * seg(t, 147.8, 162), 540, 800);
  const fA = 1 - ease(seg(t, 155.0, 155.9));
  if (fA > 0) {
    S.pole.draw(L, seg(t, 148.2, 149.0), fA, [300, 1350, -Math.PI / 2, 1]);
    // lá cờ dọc bay trong gió
    const up = ease(seg(t, 148.7, 149.6)), x0 = 312, y0 = 250, fw = 380 * up, fh = 820;
    if (up > 0) {
      const wv = (x, y) => Math.sin(t * 2.4 - x * .012 + y * .004) * 16 * (x - x0) / 380;
      const top = [], bot = [], right = [];
      for (let i = 0; i <= 10; i++) { const x = x0 + fw * i / 10; top.push([x, y0 + wv(x, y0)]); bot.push([x, y0 + fh + wv(x, y0 + fh)]); }
      for (let i = 0; i <= 10; i++) { const y = y0 + fh * i / 10, x = x0 + fw; right.push([x + wv(x, y) * .6, y + wv(x, y)]); }
      mass(L.cw, [...top, ...right, ...bot.slice().reverse()], .1 * fA, 2, 121);
      draw(L.ink, mk(top, { w: 5, tone: .85, dry: .45, prof: 'even', seed: 1210 }), 1, fA); draw(L.ink, mk(bot, { w: 6, tone: .9, dry: .45, prof: 'even', seed: 1211 }), 1, fA); draw(L.ink, mk(right, { w: 4, tone: .8, dry: .5, prof: 'even', seed: 1212 }), 1, fA);
      ['替', '天', '行', '道'].forEach((ch, i) => { const y = y0 + 120 + i * 190, x = x0 + fw / 2; glyph(L, ch, x + wv(x, y) * .5, y + wv(x, y), 160 * up, seg(t, 149.4 + i * .18, 149.7 + i * .18), fA); });
    }
    ['五', '虎', '將'].forEach((ch, i) => glyph(L, ch, 900, 300 + i * 120, 104, seg(t, 149.7 + i * .15, 150.0 + i * .15), fA));
    lab(L, 'Ngũ hổ tướng', 900, 680, t, 150.0, 42, 'center', fA);
    // Cao Cầu: bị bắt, rồi được tha (chữ tan vào sương)
    const ga = 1 - ease(seg(t, 153.8, 155.0));
    glyph(L, '高', 820, 900, 130, seg(t, 151.3, 151.7), ga); glyph(L, '俅', 820, 1040, 130, seg(t, 151.5, 151.9), ga);
    lab(L, 'bị bắt rồi được tha', 820, 1170, t, 152.9, 40, 'center', ga);
    if (t > 153.8) wash(L, 820, 980, 200 * ease(seg(t, 153.8, 155.0)), .03 * fA, 124, .7);
  }
  paintRange(L, M.s12, seg(t, 155.3, 156.8), 1, 540, 0, W);
  S.pagoda.draw(L, seg(t, 155.6, 157.8), 1);
  ['六', '和', '寺'].forEach((ch, i) => glyph(L, ch, 920, 300 + i * 112, 100, seg(t, 156.6 + i * .15, 156.9 + i * .15)));
  lab(L, 'chùa Lục Hòa · Hàng Châu', 540, 1370, t, 158.8, 46);
  lab(L, 'theo bản trăm hồi', 540, 1430, t, 155.6, 38);
  return pa;
}
function sc13(L, t) {     // 161.65–171.6: cây thương cắm trong tuyết
  const pa = cam(L, 1 + .025 * seg(t, 161.3, 171.6), 540, 900);
  paintRange(L, M.s13, seg(t, 161.7, 163.2), 1, 540, 0, W);
  drawSeq(L.ink, S.ground13, seg(t, 162.2, 163.0), 1);
  const ang = -Math.PI / 2 + .16;
  qiangWithTassel(L, S.q13, seg(t, 163.0, 164.6), 1, 560 - Math.cos(ang) * 40, 1360, ang, 820, t, 1);
  ['豹', '子', '頭'].forEach((ch, i) => glyph(L, ch, 180, 320 + i * 125, 112, seg(t, 163.5 + i * .18, 163.8 + i * .18)));
  const ga = .45 * seg(t, 167.4, 168.2) * (1 - .6 * seg(t, 169.3, 170.4));
  glyph(L, '恨', 860, 520, 200, seg(t, 167.4, 168.0), ga);
  seal(L, 150, 700, 60, ease(seg(t, 169.4, 169.55)), 13);
  lab(L, 'Lâm Xung · Báo Tử Đầu', 540, 1560, t, 169.9, 70);
  lab(L, '108 anh hùng Lương Sơn Bạc · thứ 6', 540, 1630, t, 170.2, 40);
  snow(L, t, 200, 60, H, .9, 1.1);
  return pa;
}
const SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9, sc10, sc11, sc12, sc13];

function paint(L, k, t) { L.clear(); const pa = SCENES[k](L, t); caption(L, t); return pa; }

function renderThumb(g) {
  A.clear(); A.xf(1, 0, 0);
  photo(A, IMG['0746'], 0, [[0, .48, .38, 1.12], [1, .48, .38, 1.12]]);
  snow(A, 3, 120, 20, PH, .8);
  ['豹', '子', '頭'].forEach((ch, i) => glyphC(A, ch, 118, 250 + i * 118, 110, 1));
  seal(A, 88, 610, 56, 1, 2);
  inscr(A, 'Lâm Xung', 540, 1610, 150, 1);
  inscr(A, 'Báo Tử Đầu · 108 anh hùng Lương Sơn', 540, 1700, 52, 1);
  A.cc.save(); A.cc.fillStyle = `rgb(${VERM})`; A.cc.globalAlpha = .9; A.cc.fillRect(230, 1505, 22, 22); A.cc.restore();
  comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .25 });
  g.drawImage(out, 0, 0);
}

export function render(g, t) {
  if (THUMB) return renderThumb(g);
  let k = 0; while (k < CUTS.length && t >= CUTS[k] + BL1) k++;
  const c = CUTS[k];
  let flash = 0; if (t > 113.55 && t < 114.1) flash = .35 * (1 - seg(t, 113.55, 114.1));
  if (c !== undefined && t >= c - BL0) {
    const pa = paint(A, k, t), pb = paint(B, k + 1, t), u = ease(seg(t, c - BL0, c + BL1));
    const [bx, by] = BLOOM_AT[k];
    comp(A, B, { paper: pa, paperB: pb, bleed: 5, bleedB: 5, trans: [bx, by, 20 + 3300 * u, 1], vig: .25, flash });
  } else {
    const pa = paint(A, k, t);
    comp(A, null, { paper: pa, bleed: 5, rim: .8, vig: .25, flash });
  }
  g.drawImage(out, 0, 0);
}

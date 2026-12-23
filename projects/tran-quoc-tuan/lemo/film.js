// Trần Quốc Tuấn · Hưng Đạo Đại Vương · Chinese Ink Wash (Lemo-Opuscar ink-wash), 9:16. QBK viết cho phim này (theo mẫu Lâm Xung).
// 12 cảnh = 12 đoạn lời = 12 ảnh người dùng (img/01..12.jpg, 1080×1920). Ảnh phủ kín khung 9:16, giữ nguyên nội dung,
// máy đẩy/lia nhẹ trong ảnh; hiệu ứng code nhẹ (sương, hơi nước, mưa, nước triều, ánh lửa, tia lửa, đèn); chữ Hán, ấn son, mảnh giấy ở vùng trống.
// Chuyển cảnh: mực loang (compositor). Phụ đề trên dải giấy mờ, trong vùng an toàn TikTok (x 50–930, y 1440–1610).
import { makeComp, layerSet } from './comp.js';
import { mulberry, vnoise, clamp, lerp } from '/core/lib.js';
import { CAPS } from './caps.js';
import { VERM } from './draw.js';

export const W = 1080, H = 1920;
export const DUR = 182.5;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = u => u * u * (3 - 2 * u);
const bell = (t, a, b, f = .35) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));

// cảnh đổi ở đầu câu đầu của mỗi đoạn (build_caps.py), thêm mốc thẻ kết
const CUTS = [14.2, 33.04, 49.12, 65.74, 76.77, 91.42, 104.43, 120.74, 135.75, 148.77, 163.21, 179.0];
const BL0 = .4, BL1 = .7;
// tâm vết mực loang của cảnh mới (chọn ở vùng không có mặt người)
const BLOOM_AT = [[880, 900], [820, 300], [300, 1200], [540, 1100], [200, 600], [540, 1300], [260, 300], [540, 600], [540, 1500], [880, 500], [860, 400], [540, 900]];
const SAFE_X = 930;         // cột phải 140 px dành cho nút TikTok

export let EV = [];
let out, comp, A, B, scratch, PC, THUMB = false;
const IMG = {};
const GC = new Map();

// ——— chữ, ấn, giấy (theo mẫu Lâm Xung) ———
function glyphCanvas(ch, size) {
  const k = ch + size; if (GC.has(k)) return GC.get(k);
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 1.3);
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${size}px "MaShan"`; x.fillText(ch, c.width / 2, c.height / 2 + size * .04);
  GC.set(k, c); return c;
}
function glyphMask(ch, size, p, col = '#000') {
  const G = glyphCanvas(ch, size), n = G.width;
  scratch.width = n; scratch.height = n; const s = scratch.getContext('2d');
  s.drawImage(G, 0, 0);
  if (col !== '#000') { s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, n, n); s.globalCompositeOperation = 'source-over'; }
  if (p < 1) {
    s.globalCompositeOperation = 'destination-in'; s.beginPath(); s.moveTo(0, 0);
    const yh = lerp(n * .12, n * 1.02, p);
    for (let i = 0; i <= 16; i++) { const u = i / 16; s.lineTo(u * n, yh + (vnoise(i * .7 + ch.charCodeAt(0)) - .5) * n * .1 - (1 - u) * n * .08); }
    s.lineTo(n, 0); s.closePath(); s.fill(); s.globalCompositeOperation = 'source-over';
  }
  return n;
}
// chữ mực trên giấy (lớp mực ướt + khô): dùng ở thẻ kết
function glyph(L, ch, x, y, size, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  const n = glyphMask(ch, size, p), wetK = 1 - p;
  L.cd.globalAlpha = a * .93; L.cd.drawImage(scratch, x - n / 2, y - n / 2);
  L.cw.globalAlpha = a * (.25 + .35 * wetK); L.cw.drawImage(scratch, x - n / 2, y - n / 2);
  L.cd.globalAlpha = 1; L.cw.globalAlpha = 1;
}
// chữ trên ảnh (lớp màu): quầng giấy mờ phía sau cho dễ đọc, rồi nét mực đậm
function glyphC(L, ch, x, y, size, p, a = 1, halo = .55) {
  if (p <= 0 || a <= 0) return;
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (halo > 0) { const g = c.createRadialGradient(x, y, 0, x, y, size * .75); g.addColorStop(0, `rgba(243,235,218,${halo * a * ease(Math.min(1, p * 2))})`); g.addColorStop(1, 'rgba(243,235,218,0)'); c.fillStyle = g; c.fillRect(x - size, y - size, size * 2, size * 2); }
  const n = glyphMask(ch, size, p, 'rgb(22,19,16)');
  c.globalAlpha = clamp(a); c.drawImage(scratch, x - n / 2, y - n / 2); c.restore();
}
const vglyphs = (L, s, x, y, size, t, t0, a = 1, gap = 1.08) => s.split('').forEach((ch, i) => glyphC(L, ch, x, y + i * size * gap, size, seg(t, t0 + i * .18, t0 + .32 + i * .18), a));
function inscr(L, text, x, y, size, a, align = 'center') {
  if (a <= 0) return;
  for (const [ctx, k] of [[L.cw, .3], [L.cd, 1]]) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a * k * .92); ctx.fillStyle = '#000'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.font = `italic 600 ${size}px "Cormorant VN"`; ctx.fillText(text, x, y); ctx.restore();
  }
}
function seal(L, x, y, s, a, seed) {
  if (a <= 0) return;
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(x, y);
  c.beginPath(); for (let i = 0; i < 24; i++) { const t = i / 24 * 4, sd = Math.floor(t), u = t - sd; let px = [u, 1, 1 - u, 0][sd] * s, py = [0, u, 1, 1 - u][sd] * s; px += (vnoise(seed + i) - .5) * s * .05; py += (vnoise(seed + 40 + i) - .5) * s * .05; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fillStyle = `rgba(${VERM},${Math.min(.96, a)})`; c.fill();
  c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineWidth = s * .085; c.lineCap = 'round';
  c.beginPath(); c.moveTo(s * .2, s * .24); c.lineTo(s * .8, s * .22); c.moveTo(s * .5, s * .22); c.lineTo(s * .5, s * .8); c.lineTo(s * .38, s * .72);
  c.moveTo(s * .22, s * .52); c.lineTo(s * .78, s * .5); c.moveTo(s * .26, s * .66); c.lineTo(s * .34, s * .82); c.moveTo(s * .74, s * .64); c.lineTo(s * .66, s * .8); c.stroke();
  const R = mulberry(seed); for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(R() * s, R() * s, 1 + R() * 2.2, 0, 7); c.fill(); }
  c.restore();
}
// mảnh giấy rách mép (lớp màu)
function paperPath(c, x0, y0, w, h, seed) {
  const R = mulberry(seed); c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i <= 12; i++) c.lineTo(x0 + w * i / 12, y0 + (R() - .5) * 6);
  for (let i = 1; i <= 4; i++) c.lineTo(x0 + w + (R() - .5) * 6, y0 + h * i / 4);
  for (let i = 11; i >= 0; i--) c.lineTo(x0 + w * i / 12, y0 + h + (R() - .5) * 6);
  for (let i = 3; i >= 1; i--) c.lineTo(x0 + (R() - .5) * 6, y0 + h * i / 4);
  c.closePath();
}
function tag(L, lines, x, y, t, t0, t1, size = 42) {
  const a = bell(t, t0, t1, .3); if (a <= 0 || THUMB) return;
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = `italic 600 ${size}px "Cormorant VN"`;
  const w = Math.max(...lines.map(l => c.measureText(l).width)) + 64, h = lines.length * size * 1.22 + 30;
  let x0 = Math.max(40, Math.min(SAFE_X - w, x - w / 2)); const y0 = y - 24, cx = x0 + w / 2;
  c.globalAlpha = a * .9; c.fillStyle = 'rgb(243,235,218)'; paperPath(c, x0, y0, w, h, Math.round(x + y)); c.fill();
  c.globalAlpha = a; c.fillStyle = `rgb(${VERM})`; c.fillRect(x0 + 16, y0 + 20, 11, 11);
  c.fillStyle = 'rgb(28,24,20)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  lines.forEach((l, i) => c.fillText(l, cx + 8, y0 + 12 + size * (i + 1) * 1.1));
  c.restore();
}
// phụ đề: dải giấy mờ, chữ mực đậm, ô son nhỏ; tránh 250 px đáy và cột phải 140 px
function caption(L, t) {
  const cp = CAPS.find(c => t >= c[0] && t < c[1]); if (!cp || THUMB) return;
  const [t0, t1, ...lines] = cp;
  const a = Math.min(seg(t, t0, t0 + .18), 1 - seg(t, t1 - .12, t1));
  if (a <= 0) return;
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  let size = 60; c.font = `italic 600 ${size}px "Cormorant VN"`;
  const wmax = Math.max(...lines.map(l => c.measureText(l).width));
  if (wmax > 780) { size = Math.floor(size * 780 / wmax); c.font = `italic 600 ${size}px "Cormorant VN"`; }
  const lh = size * 1.24, cx = (50 + SAFE_X) / 2, yb = 1606;      // đáy dải giấy
  const hh = lines.length * lh + 34, y0 = yb - hh;
  const bw = Math.min(SAFE_X - 50, Math.max(...lines.map(l => c.measureText(l).width)) + 110);
  c.globalAlpha = a * .84; c.fillStyle = 'rgb(242,234,216)'; paperPath(c, cx - bw / 2, y0, bw, hh, 7); c.fill();
  c.globalAlpha = a; c.fillStyle = `rgb(${VERM})`; c.fillRect(cx - bw / 2 + 18, y0 + 22, 13, 13);
  c.fillStyle = 'rgb(24,20,17)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  lines.forEach((l, i) => c.fillText(l, cx + 6, y0 + 14 + size * .9 + i * lh));
  c.restore();
}

// ——— ảnh người dùng phủ kín khung, máy đẩy/lia trong ảnh ———
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; });
// keys: [[t, cx, cy, zoom]] (cx, cy theo tỉ lệ ảnh; zoom 1 = vừa khít khung); over(ctx, iw, ih, t) vẽ thêm trong hệ tọa độ ảnh
function photo(L, im, t, keys, over = null, shake = [0, 0]) {
  let k = 0; while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
  const A0 = keys[k], B0 = keys[k + 1], u = ease(seg(t, A0[0], B0[0]));
  const cx = lerp(A0[1], B0[1], u), cy = lerp(A0[2], B0[2], u), z = lerp(A0[3], B0[3], u);
  const s = Math.max(W / im.width, H / im.height) * z;
  const ox = clamp(W / 2 - cx * im.width * s, W - im.width * s, 0), oy = clamp(H / 2 - cy * im.height * s, H - im.height * s, 0);
  const c = L.cc; c.save();
  c.setTransform(s, 0, 0, s, ox + shake[0], oy + shake[1]); c.globalAlpha = 1; c.drawImage(im, 0, 0);
  if (over) { c.save(); over(c, im.width, im.height, t, s); c.restore(); }
  c.restore();
  return [s, ox, oy];
}
// ——— hiệu ứng (trong hệ tọa độ ảnh 1080×1920) ———
// sương: các mảng trắng mềm trôi ngang trong một dải
function mist(c, t, y0, y1, n = 7, a = .22, seed = 3, speed = 9) {
  const R = mulberry(seed); c.save(); c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) {
    const r = 180 + R() * 220, y = lerp(y0, y1, R()), x = ((R() * 1500 + speed * (.6 + R()) * t) % 1700) - 310;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(246,242,232,${a * (.6 + .4 * R())})`); g.addColorStop(1, 'rgba(246,242,232,0)');
    c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1.9, .55); c.translate(-x, -y); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  c.restore();
}
// hơi nước bốc lên từ một điểm
function steam(c, t, x, y, w, a = .3, seed = 11) {
  const R = mulberry(seed);
  for (let i = 0; i < 12; i++) {
    const life = 3 + R() * 2, u = ((t + R() * life) % life) / life, r = 26 + u * 70;
    const px = x + (R() - .5) * w + Math.sin(t * .8 + i) * 18 * u, py = y - u * 240;
    const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(250,248,242,${a * Math.sin(u * Math.PI)})`); g.addColorStop(1, 'rgba(250,248,242,0)');
    c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2);
  }
}
// mưa: vệt mảnh xiên
function rain(c, t, a = .35, n = 170) {
  const R = mulberry(88); c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = 1400 + R() * 900, len = 30 + R() * 46, x0 = R() * 1300 - 110, y = ((R() * 2100 + sp * t) % 2100) - 90, x = x0 - y * .16;
    c.strokeStyle = `rgba(214,222,230,${a * (.45 + .55 * R())})`; c.lineWidth = .9 + R() * 1.4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * .16, y + len); c.stroke();
  }
  c.restore();
}
// quầng đèn nhấp nháy (không chạm mặt)
function lamp(c, t, x, y, r, a = .22, seed = 1) {
  const k = .7 + .3 * vnoise(t * 6 + seed) * (.6 + .4 * vnoise(t * 1.7 + seed * 3));
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,180,90,${a * k})`); g.addColorStop(1, 'rgba(255,140,50,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
// nước triều: vệt sáng ngang trôi trên mặt nước
function tide(c, t, y0, y1, a = .28, dir = 1, seed = 5) {
  const R = mulberry(seed); c.save(); c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const y = lerp(y0, y1, R()), d = (y - y0) / (y1 - y0), len = 30 + d * 90 * R(), sp = (14 + 30 * d) * dir;
    const x = ((R() * 1300 + sp * t) % 1300 + 1300) % 1300 - 110, al = a * (.4 + .6 * Math.sin(t * (1 + R()) + i) ** 2);
    c.strokeStyle = `rgba(248,246,238,${al})`; c.lineWidth = 1.5 + d * 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y + (R() - .5) * 3); c.stroke();
  }
  c.restore();
}
// ánh lửa + tia lửa bay lên
function fire(c, t, fx, fy, rad, n = 50, boost = 1, seed = 45) {
  const k = .6 + .4 * vnoise(t * 7 + seed) * (.6 + .4 * vnoise(t * 2.3 + 4));
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(fx, fy, 0, fx, fy, rad); g.addColorStop(0, `rgba(255,130,40,${.26 * k * boost})`); g.addColorStop(1, 'rgba(255,90,20,0)');
  c.fillStyle = g; c.fillRect(fx - rad, fy - rad, rad * 2, rad * 2);
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const life = 1.8 + R() * 2, ph = R() * life, u = ((t + ph) % life) / life, x = fx + (R() - .5) * rad * .9 + Math.sin(t * 2 + i) * 22 * u, y = fy - u * rad * 1.6;
    c.fillStyle = `rgba(255,${150 + R() * 80 | 0},70,${(1 - u) * .85 * boost})`; c.beginPath(); c.arc(x, y, 1.6 + R() * 3, 0, 7); c.fill();
  }
  c.restore();
}

export async function init(g, qs) {
  THUMB = qs && qs.get('thumb') === '1';
  out = document.createElement('canvas'); out.width = W; out.height = H; comp = makeComp(out);
  A = layerSet(W, H); B = layerSet(W, H); scratch = document.createElement('canvas');
  for (let i = 1; i <= 12; i++) { const k = String(i).padStart(2, '0'); IMG[k] = await loadImg(`img/${k}.jpg`); }
  EV = [{ t: .15, type: 'drop', v: .5 }, { t: 9.0, type: 'seal' }, { t: 15.0, type: 'seal' }, { t: 29.0, type: 'seal' }, { t: 33.6, type: 'drop', v: .4 },
    { t: 49.6, type: 'drop', v: .4 }, { t: 66.6, type: 'seal' }, { t: 71.8, type: 'drop', v: .8 }, { t: 77.3, type: 'drop', v: .5 }, { t: 93.0, type: 'seal' },
    { t: 104.9, type: 'drop', v: .5 }, { t: 111.0, type: 'drop', v: .9 }, { t: 121.2, type: 'drop', v: .4 }, { t: 136.3, type: 'drop', v: .6 },
    { t: 142.2, type: 'drop', v: 1 }, { t: 146.5, type: 'seal' }, { t: 149.4, type: 'seal' }, { t: 168.5, type: 'seal' }, { t: 179.3, type: 'drop', v: .7 }, { t: 180.6, type: 'seal' }];
}

// ——— 12 cảnh ———
function sc1(L, t) {      // 0–14.2: sông Bạch Đằng, bãi cọc lúc nước ròng: lùi từ gốc cọc ra toàn cảnh
  photo(L, IMG['01'], t, [[0, .32, .72, 1.45], [5.5, .38, .62, 1.22], [14.6, .5, .5, 1.0]], (c, iw, ih, t) => { mist(c, t, 250, 700, 7, .26, 3, 10); mist(c, t, 1150, 1500, 5, .16, 4, 7); });
  vglyphs(L, '白藤江', 860, 210, 104, t, 2.2);
  tag(L, ['sông Bạch Đằng'], 520, 820, t, 2.6, 7.5);
  seal(L, 828, 560, 60, ease(seg(t, 9.0, 9.15)), 1);
  return [0, 0, 1];
}
function sc2(L, t) {      // 14.2–33.04: chân dung: đẩy chậm từ toàn thân lên mặt
  photo(L, IMG['02'], t, [[13.8, .5, .5, 1.0], [18.0, .5, .4, 1.06], [24.0, .52, .24, 1.3], [30.0, .52, .2, 1.36], [33.4, .5, .3, 1.2]], (c, iw, ih, t) => mist(c, t, 760, 1100, 5, .14, 6, 8));
  vglyphs(L, '陳國峻', 882, 520, 96, t, 14.5, 1 - seg(t, 27.9, 28.4));
  seal(L, 854, 360, 56, ease(seg(t, 15.0, 15.15)), 2);
  tag(L, ['Trần Quốc Tuấn', 'tước Hưng Đạo Vương'], 290, 1180, t, 14.6, 19.0);
  tag(L, ['Quốc công Tiết chế'], 290, 1240, t, 24.4, 27.4);
  const ga = seg(t, 28.5, 29.0) * (1 - seg(t, 32.2, 32.8));
  if (ga > 0) vglyphs(L, '興道大王', 882, 470, 86, t, 28.5, ga);
  return [0, 0, 1];
}
function sc3(L, t) {      // 33.04–49.12: tương truyền, Trần Quốc Tảng: đẩy từ người quỳ sang ông cầm kiếm
  photo(L, IMG['03'], t, [[32.6, .5, .5, 1.0], [36.5, .56, .58, 1.2], [39.2, .4, .4, 1.26], [44.0, .36, .36, 1.3], [49.5, .5, .5, 1.06]], (c, iw, ih, t) => lamp(c, t, 792, 860, 230, .26, 1));
  tag(L, ['tương truyền'], 540, 150, t, 33.2, 48.6, 40);
  glyphC(L, '忠', 880, 330, 130, seg(t, 40.4, 40.9), 1 - seg(t, 47.8, 48.4), .75);
  return [0, 0, 1];
}
function sc4(L, t) {      // 49.12–65.74: tương truyền, tắm nước thơm cho Trần Quang Khải: lia từ bến sông sang hai người
  photo(L, IMG['04'], t, [[48.7, .7, .28, 1.3], [53.0, .66, .3, 1.22], [57.0, .5, .32, 1.16], [61.0, .45, .4, 1.1], [66.1, .5, .5, 1.0]], (c, iw, ih, t) => { mist(c, t, 120, 420, 6, .2, 8, 9); steam(c, t, 310, 760, 160, .32, 11); });
  tag(L, ['tương truyền'], 760, 130, t, 49.4, 65.2, 40);
  tag(L, ['Thượng tướng Trần Quang Khải'], 560, 1250, t, 53.0, 56.6, 40);
  glyphC(L, '讓', 880, 300, 110, seg(t, 62.4, 62.9), 1 - seg(t, 64.9, 65.5));
  return [0, 0, 1];
}
function sc5(L, t) {      // 65.74–76.77: Hội nghị Diên Hồng: máy lùi từ bô lão ra toàn điện; "đánh" rung nhẹ
  const sk = t > 71.8 && t < 72.6 ? 1 - seg(t, 71.8, 72.6) : 0, sh = [(vnoise(t * 40) - .5) * 14 * sk, (vnoise(t * 40 + 5) - .5) * 14 * sk];
  photo(L, IMG['05'], t, [[65.3, .5, .72, 1.3], [70.0, .5, .6, 1.16], [77.1, .5, .5, 1.0]], null, sh);
  tag(L, ['điện Diên Hồng · 1284'], 540, 130, t, 66.4, 71.4);
  const ua = seg(t, 71.8, 72.2);
  if (ua > 0) { glyphC(L, '戰', 220, 560, 170, ua, 1 - seg(t, 75.6, 76.3), .8); seal(L, 300, 650, 54, ease(seg(t, 72.1, 72.25)) * (1 - seg(t, 75.6, 76.3)), 5); }
  return [0, 0, 1];
}
function sc6(L, t) {      // 76.77–91.42: Hịch tướng sĩ: máy hạ từ lá cờ, ông giơ cuộn giấy, xuống hàng quân
  photo(L, IMG['06'], t, [[76.3, .4, .2, 1.35], [80.5, .5, .2, 1.3], [85.0, .5, .45, 1.15], [91.8, .5, .62, 1.12]], (c, iw, ih, t) => mist(c, t, 700, 1200, 6, .18, 13, 12));
  vglyphs(L, '檄將士', 150, 560, 100, t, 77.2, 1 - seg(t, 90.4, 91.0));
  tag(L, ['Hịch tướng sĩ'], 300, 920, t, 77.2, 83.0);
  return [0, 0, 1];
}
function sc7(L, t) {      // 91.42–104.43: cánh tay thích Sát Thát: đẩy chậm vào hai chữ, không rung
  photo(L, IMG['07'], t, [[91.0, .5, .5, 1.0], [96.0, .42, .55, 1.18], [104.8, .4, .55, 1.26]]);
  tag(L, ['Sát Thát · giết giặc Thát'], 520, 160, t, 93.0, 99.5, 42);
  seal(L, 830, 300, 60, ease(seg(t, 93.0, 93.15)), 7);
  return [0, 0, 1];
}
function sc8(L, t) {      // 104.43–120.74: đêm mưa trên thuyền, "chém đầu thần trước": đẩy vào hộp gỗ rồi ông quỳ
  photo(L, IMG['08'], t, [[104.0, .5, .5, 1.0], [108.0, .58, .62, 1.18], [112.5, .5, .55, 1.22], [117.0, .5, .5, 1.08], [121.1, .5, .5, 1.02]], (c, iw, ih, t) => { lamp(c, t, 520, 730, 200, .3, 4); rain(c, t, .38); });
  tag(L, ['1285'], 300, 200, t, 104.8, 109.5);
  tag(L, ['Hàm Tử · Chương Dương · Tây Kết'], 480, 200, t, 113.8, 117.4, 40);
  return [0, 0, 1];
}
function sc9(L, t) {      // 120.74–135.75: đóng cọc Bạch Đằng: lia theo hàng cọc, nước triều trôi
  photo(L, IMG['09'], t, [[120.3, .5, .3, 1.3], [125.0, .5, .4, 1.22], [130.0, .45, .65, 1.25], [136.1, .5, .5, 1.04]], (c, iw, ih, t) => { tide(c, t, 300, 640, .3, 1, 5); mist(c, t, 120, 380, 5, .2, 21, 8); });
  vglyphs(L, '白藤', 150, 340, 100, t, 128.2);
  tag(L, ['vùng biển Vân Đồn', 'thuyền lương giặc bị đánh chìm'], 540, 150, t, 123.4, 127.8, 38);
  tag(L, ['bãi cọc ngầm · 1288'], 540, 150, t, 129.8, 134.8);
  return [0, 0, 1];
}
function sc10(L, t) {     // 135.75–148.77: trận Bạch Đằng 1288: thuyền va cọc, cháy; rung nhẹ, máy lùi ra
  const sk = t > 142.1 && t < 143.0 ? 1 - seg(t, 142.1, 143.0) : 0, sh = [(vnoise(t * 50) - .5) * 20 * sk, (vnoise(t * 50 + 5) - .5) * 20 * sk];
  const boost = .55 + .45 * seg(t, 142.0, 144.5);
  photo(L, IMG['10'], t, [[135.3, .55, .55, 1.3], [142.0, .55, .5, 1.22], [144.5, .52, .48, 1.12], [149.1, .5, .5, 1.0]], (c, iw, ih, t) => {
    tide(c, t, 1150, 1700, .22, -1, 9);
    fire(c, t, 600, 880, 260, 60, boost, 45); fire(c, t, 230, 870, 120, 18, boost * .7, 46); fire(c, t, 860, 680, 110, 14, boost * .7, 47);
  }, sh);
  tag(L, ['Bạch Đằng · 1288'], 300, 140, t, 146.4, 148.4);
  seal(L, 520, 116, 54, ease(seg(t, 146.5, 146.65)) * (1 - seg(t, 148.2, 148.7)), 10);
  return [0, 0, 1];
}
function sc11(L, t) {     // 148.77–163.21: tướng giặc bị bắt: đẩy từ tướng bị trói lên ông
  photo(L, IMG['11'], t, [[148.3, .52, .6, 1.25], [153.4, .5, .5, 1.12], [158.0, .38, .28, 1.24], [163.6, .45, .4, 1.06]], (c, iw, ih, t) => mist(c, t, 300, 640, 5, .18, 31, 9));
  tag(L, ['Ô Mã Nhi · Phàn Tiếp', 'bị bắt sống'], 700, 470, t, 149.4, 155.0, 40);
  seal(L, 820, 590, 52, ease(seg(t, 149.4, 149.55)) * (1 - seg(t, 154.7, 155.1)), 11);
  return [0, 0, 1];
}
function sc12(L, t) {     // 163.21–179: lời dặn 1300: đẩy rất chậm vào hai người; chữ khoan thư sức dân
  photo(L, IMG['12'], t, [[162.8, .5, .5, 1.0], [170.0, .42, .46, 1.12], [179.5, .4, .45, 1.18]], (c, iw, ih, t) => lamp(c, t, 720, 760, 240, .2, 6));
  tag(L, ['1300'], 300, 150, t, 163.5, 167.4);
  vglyphs(L, '寬紓民力', 860, 230, 96, t, 168.4);
  seal(L, 830, 660, 54, ease(seg(t, 168.5, 168.65)), 12);
  tag(L, ['khoan thư sức dân'], 600, 790, t, 168.6, 173.6, 40);
  return [0, 0, 1];
}
function sc13(L, t) {     // 179–182.5: thẻ kết trên giấy: tên bằng mực, ấn son
  L.xf(1, 0, 0);
  ['陳', '國', '峻'].forEach((ch, i) => glyph(L, ch, 540, 520 + i * 230, 220, seg(t, 179.4 + i * .25, 179.8 + i * .25)));
  seal(L, 700, 1100, 70, ease(seg(t, 180.6, 180.75)), 13);
  inscr(L, 'Trần Quốc Tuấn', 490, 1330, 92, ease(seg(t, 180.2, 180.7)));
  inscr(L, 'Hưng Đạo Đại Vương', 490, 1410, 52, ease(seg(t, 180.5, 181.0)));
  return [0, 0, 1];
}
const SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9, sc10, sc11, sc12, sc13];

function paint(L, k, t) { L.clear(); L.xf(1, 0, 0); const pa = SCENES[k](L, t); caption(L, t); return pa; }

function renderThumb(g) {
  A.clear(); A.xf(1, 0, 0);
  photo(A, IMG['02'], 0, [[0, .5, .36, 1.12], [1, .5, .36, 1.12]], (c, iw, ih) => mist(c, 3, 760, 1100, 5, .14, 6, 8));
  vglyphs(A, '興道大王', 870, 330, 92, 9, 0);
  seal(A, 842, 200, 56, 1, 2);
  const c = A.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = .88; c.fillStyle = 'rgb(242,234,216)'; paperPath(c, 70, 1390, 860, 270, 9); c.fill();
  c.globalAlpha = 1; c.fillStyle = `rgb(${VERM})`; c.fillRect(100, 1420, 20, 20);
  c.fillStyle = 'rgb(24,20,17)'; c.textAlign = 'center'; c.font = 'italic 700 124px "Cormorant VN"'; c.fillText('Trần Quốc Tuấn', 500, 1530);
  c.font = 'italic 600 54px "Cormorant VN"'; c.fillText('Hưng Đạo Đại Vương', 500, 1615); c.restore();
  comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .22 });
  g.drawImage(out, 0, 0);
}

export function render(g, t) {
  if (THUMB) return renderThumb(g);
  // mở đầu: ảnh cảnh 1 loang ra từ một giọt mực trên giấy trắng
  if (t < 1.3) {
    B.clear(); paint(A, 0, t); const u = ease(seg(t, 0, 1.3));
    comp(B, A, { paper: [0, 0, 1], paperB: [0, 0, 1], bleed: 5, bleedB: 5, trans: [540, 820, 20 + 2600 * u, 1], vig: .22 });
    g.drawImage(out, 0, 0); return;
  }
  let k = 0; while (k < CUTS.length && t >= CUTS[k] + BL1) k++;
  const c = CUTS[k];
  if (c !== undefined && t >= c - BL0) {
    paint(A, k, t); paint(B, k + 1, t); const u = ease(seg(t, c - BL0, c + BL1));
    const [bx, by] = BLOOM_AT[k];
    comp(A, B, { paper: [0, 0, 1], paperB: [0, 0, 1], bleed: 5, bleedB: 5, trans: [bx, by, 20 + 3000 * u, 1], vig: .22 });
  } else {
    paint(A, k, t);
    comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .22 });
  }
  g.drawImage(out, 0, 0);
}

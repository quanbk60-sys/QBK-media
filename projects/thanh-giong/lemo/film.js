// Thánh Gióng · Chinese Ink Wash (Lemo-Opuscar ink-wash), 9:16. QBK viết cho phim này (theo mẫu tran-quoc-tuan).
// 6 ảnh người dùng (img/01..06.jpg, 1530×2720, đã xóa dấu sao Gemini), giữ nguyên nội dung; "cắt storyboard": mỗi ảnh tách
// thành nhiều shot (khung cắt cận vào từng vùng chi tiết, máy đẩy/lia trong ảnh). Đoạn truyện không có ảnh thì vẽ mực bằng code
// (núi, sương, tre, vầng trăng, ao, lửa, chữ quốc ngữ viết mực, ấn son trơn), không vẽ người. Chuyển cảnh: mực loang (compositor).
// Phụ đề trên dải giấy mờ, trong vùng an toàn TikTok (x 50–930, y 1440–1610).
import { makeComp, layerSet } from './comp.js';
import { mulberry, vnoise, clamp, lerp } from '/core/lib.js';
import { mk, draw, blot } from './ink.js';
import { ridgeFn, mountainLayer, cun, pine, ripple } from './land.js';
import { CAPS } from './caps.js';
import { VERM } from './draw.js';

export const W = 1080, H = 1920;
export const DUR = 146.5;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = u => u * u * (3 - 2 * u);
const bell = (t, a, b, f = .35) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));
const SAFE_X = 930;         // cột phải 140 px dành cho nút TikTok
const END = 143.18;         // hết lời

export let EV = [];
let out, comp, A, B, scratch, THUMB = false;
const IMG = {};
const GC = new Map(), SC = new Map();

// ——— chữ, ấn, giấy (theo mẫu) ———
// chữ quốc ngữ viết mực (Cormorant VN), hiện dần từ trái sang phải với mép mực lởm chởm (vòng 2: bỏ chữ Hán)
function textCanvas(txt, size) {
  const k = txt + size; if (GC.has(k)) return GC.get(k);
  const c = document.createElement('canvas'), x0 = c.getContext('2d'), font = `italic 600 ${size}px "Cormorant VN"`;
  x0.font = font; const w = Math.ceil(x0.measureText(txt).width + size * .6), h = Math.ceil(size * 1.5);
  c.width = w; c.height = h; const x = c.getContext('2d');
  x.font = font; x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2);
  GC.set(k, c); return c;
}
function textMask(txt, size, p, col = '#000') {
  const G = textCanvas(txt, size), w = G.width, h = G.height;
  scratch.width = w; scratch.height = h; const s = scratch.getContext('2d');
  s.drawImage(G, 0, 0);
  if (col !== '#000') { s.globalCompositeOperation = 'source-in'; s.fillStyle = col; s.fillRect(0, 0, w, h); s.globalCompositeOperation = 'source-over'; }
  if (p < 1) {
    s.globalCompositeOperation = 'destination-in'; s.beginPath(); s.moveTo(0, 0);
    const xr = lerp(w * .04, w * 1.06, p), sd = txt.charCodeAt(0);
    for (let i = 0; i <= 12; i++) { const u = i / 12; s.lineTo(xr + (vnoise(i * .7 + sd) - .5) * h * .25 - (1 - u) * h * .1, u * h); }
    s.lineTo(0, h); s.closePath(); s.fill(); s.globalCompositeOperation = 'source-over';
  }
  return [w, h];
}
// chữ mực trên giấy (lớp mực ướt + khô): cảnh vẽ mực, thẻ kết
function inkText(L, txt, x, y, size, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  const [w, h] = textMask(txt, size, p), wetK = 1 - p;
  L.cd.save(); L.cw.save(); L.cd.setTransform(1, 0, 0, 1, 0, 0); L.cw.setTransform(1, 0, 0, 1, 0, 0);
  L.cd.globalAlpha = a * .93; L.cd.drawImage(scratch, x - w / 2, y - h / 2);
  L.cw.globalAlpha = a * (.25 + .35 * wetK); L.cw.drawImage(scratch, x - w / 2, y - h / 2);
  L.cd.restore(); L.cw.restore();
}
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
  c.globalCompositeOperation = 'destination-out';     // ấn son trơn (vòng 2: không nét khắc), chỉ rỗ mực
  const R = mulberry(seed); for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(R() * s, R() * s, 1 + R() * 2.2, 0, 7); c.fill(); }
  c.restore();
}
function paperPath(c, x0, y0, w, h, seed) {
  const R = mulberry(seed); c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i <= 12; i++) c.lineTo(x0 + w * i / 12, y0 + (R() - .5) * 6);
  for (let i = 1; i <= 4; i++) c.lineTo(x0 + w + (R() - .5) * 6, y0 + h * i / 4);
  for (let i = 11; i >= 0; i--) c.lineTo(x0 + w * i / 12, y0 + h + (R() - .5) * 6);
  for (let i = 3; i >= 1; i--) c.lineTo(x0 + (R() - .5) * 6, y0 + h * i / 4);
  c.closePath();
}
// mảnh giấy ghi chú (lớp màu)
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
  const lh = size * 1.24, cx = (50 + SAFE_X) / 2, yb = 1606;
  const hh = lines.length * lh + 34, y0 = yb - hh;
  const bw = Math.min(SAFE_X - 50, Math.max(...lines.map(l => c.measureText(l).width)) + 110);
  c.globalAlpha = a * .84; c.fillStyle = 'rgb(242,234,216)'; paperPath(c, cx - bw / 2, y0, bw, hh, 7); c.fill();
  c.globalAlpha = a; c.fillStyle = `rgb(${VERM})`; c.fillRect(cx - bw / 2 + 18, y0 + 22, 13, 13);
  c.fillStyle = 'rgb(24,20,17)'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  lines.forEach((l, i) => c.fillText(l, cx + 6, y0 + 14 + size * .9 + i * lh));
  c.restore();
}

// ——— ảnh người dùng phủ kín khung; keys [[t, cx, cy, zoom]] (cx, cy theo tỉ lệ ảnh; zoom 1 = vừa khít khung) ———
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + src)); i.src = src; });
function photo(L, im, t, keys, over = null, shake = [0, 0]) {
  let k = 0; while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
  const A0 = keys[k], B0 = keys[k + 1] || keys[k], u = ease(seg(t, A0[0], B0[0]));
  const cx = lerp(A0[1], B0[1], u), cy = lerp(A0[2], B0[2], u), z = lerp(A0[3], B0[3], u);
  const s = Math.max(W / im.width, H / im.height) * z;
  const ox = clamp(W / 2 - cx * im.width * s, W - im.width * s, 0), oy = clamp(H / 2 - cy * im.height * s, H - im.height * s, 0);
  const c = L.cc; c.save();
  c.setTransform(s, 0, 0, s, ox + shake[0], oy + shake[1]); c.globalAlpha = 1; c.drawImage(im, 0, 0);
  if (over) { c.save(); over(c, im.width, im.height, t, s); c.restore(); }
  c.restore();
}
const shakeAt = (t, t0, d = .8, amp = 16) => { const k = t > t0 && t < t0 + d ? 1 - seg(t, t0, t0 + d) : 0; return [(vnoise(t * 45) - .5) * amp * k, (vnoise(t * 45 + 5) - .5) * amp * k]; };
// ——— hiệu ứng trong hệ tọa độ ảnh (1530×2720) hoặc khung (1080×1920) ———
function mist(c, t, y0, y1, n = 7, a = .22, seed = 3, speed = 9, span = 1700, rk = 1) {
  const R = mulberry(seed); c.save();
  for (let i = 0; i < n; i++) {
    const r = (180 + R() * 220) * rk, y = lerp(y0, y1, R()), x = ((R() * span + speed * (.6 + R()) * t) % span) - 310 * rk;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(246,242,232,${a * (.6 + .4 * R())})`); g.addColorStop(1, 'rgba(246,242,232,0)');
    c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1.9, .55); c.translate(-x, -y); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  c.restore();
}
function rain(c, t, a = .3, n = 160, wk = 1530, hk = 2720) {
  const R = mulberry(88); c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = (1400 + R() * 900) * hk / 1920, len = (30 + R() * 46) * hk / 1920, x0 = R() * wk * 1.2 - 110, y = ((R() * hk * 1.1 + sp * t) % (hk * 1.1)) - 90, x = x0 - y * .12;
    c.strokeStyle = `rgba(214,222,230,${a * (.45 + .55 * R())})`; c.lineWidth = 1.2 + R() * 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * .12, y + len); c.stroke();
  }
  c.restore();
}
function lamp(c, t, x, y, r, a = .22, seed = 1) {
  const k = .7 + .3 * vnoise(t * 6 + seed) * (.6 + .4 * vnoise(t * 1.7 + seed * 3));
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,180,90,${a * k})`); g.addColorStop(1, 'rgba(255,140,50,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function fire(c, t, fx, fy, rad, n = 50, boost = 1, seed = 45, dx = 0) {
  const k = .6 + .4 * vnoise(t * 7 + seed) * (.6 + .4 * vnoise(t * 2.3 + 4));
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(fx, fy, 0, fx, fy, rad); g.addColorStop(0, `rgba(255,130,40,${.26 * k * boost})`); g.addColorStop(1, 'rgba(255,90,20,0)');
  c.fillStyle = g; c.fillRect(fx - rad, fy - rad, rad * 2, rad * 2);
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const life = 1.8 + R() * 2, ph = R() * life, u = ((t + ph) % life) / life, x = fx + (R() - .5) * rad * .9 + Math.sin(t * 2 + i) * 22 * u + dx * u, y = fy - u * rad * 1.6;
    c.fillStyle = `rgba(255,${150 + R() * 80 | 0},70,${(1 - u) * .85 * boost})`; c.beginPath(); c.arc(x, y, 1.6 + R() * 3, 0, 7); c.fill();
  }
  c.restore();
}
function rays(c, t, x, y, a = .14) {     // vệt sáng trời (cảnh bay về trời)
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const ang = 1.75 + i * .13 + Math.sin(t * .3 + i) * .02, len = 2600;
    const g = c.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.addColorStop(0, `rgba(255,236,190,${a * (.6 + .4 * Math.sin(t * .8 + i * 1.7) ** 2)})`); g.addColorStop(1, 'rgba(255,236,190,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - .035) * len, y + Math.sin(ang - .035) * len); c.lineTo(x + Math.cos(ang + .035) * len, y + Math.sin(ang + .035) * len); c.fill();
  }
  c.restore();
}

// ——— cảnh vẽ mực bằng code (không người): núi xa, tre, vầng trăng, ao, khói ———
const cached = (k, f) => { if (!SC.has(k)) SC.set(k, f()); return SC.get(k); };
function mountains(L, set, t, drift = 0) {
  for (const m of set) {
    const cv = cached('mt' + m.seed, () => mountainLayer({ W: W + 200, H, ridge: ridgeFn(m.peaks, m.base, m.seed, m.rough || 18), depth: m.depth, tone: m.tone, rim: m.rim ?? .6, mist: m.mist ?? 1, seed: m.seed }));
    L.cw.save(); L.cw.setTransform(1, 0, 0, 1, 0, 0); L.cw.globalAlpha = m.a ?? 1; L.cw.drawImage(cv, -100 - drift * (m.par ?? 1) * t, 0); L.cw.restore();
  }
}
// cây tre: đốt thân (nét dọc ngắt ở mắt), mắt tre, chùm lá hình lưỡi mác; p = mức đã vẽ (0..1)
function bambooStrokes(x, y, h, seed, lean = 0, tone = .8, gold = null) {
  return cached(`bb${x},${y},${h},${seed},${gold}`, () => {
    const R = mulberry(seed), S = [], n = 7 + (R() * 3 | 0), w = 30 + R() * 10;
    let px = x, py = y;
    for (let i = 0; i < n; i++) {
      const sl = h / n * (.85 + R() * .3), nx = px + lean * sl + (R() - .5) * 3, ny = py - sl;
      if (gold) S.push(mk([[px, py - 3], [lerp(px, nx, .5), py - sl * .5], [nx, ny + 5]], { w: w * 1.05, tone: .5, color: gold, dry: .15, wet: 0, prof: 'press', seed: seed * 100 + i + 50 }));
      S.push(mk([[px, py - 3], [lerp(px, nx, .5) + (R() - .5) * 2, py - sl * .5], [nx, ny + 5]], { w, tone: gold ? .38 : tone, darkDir: [1, 0], side: .6, dry: .45, wet: .35, prof: 'press', body: gold ? .25 : 1, seed: seed * 100 + i }));
      S.push(mk([[nx - w * .7, ny + 2], [nx, ny - 1], [nx + w * .7, ny + 2]], { w: 6, tone: .95, dry: .3, prof: 'lens', seed: seed * 100 + i + 30 }));
      if (i > n * .35 && R() < .9) {     // cành + chùm lá
        const dir = R() < .5 ? -1 : 1, bx = nx + dir * (60 + R() * 60), by = ny - 40 - R() * 40;
        S.push(mk([[nx, ny], [lerp(nx, bx, .5), lerp(ny, by, .6)], [bx, by]], { w: 6, tone: tone * .9, dry: .4, prof: 'tip', seed: seed * 100 + i + 60 }));
        const nl = 5 + (R() * 3 | 0);
        for (let j = 0; j < nl; j++) {
          const a = (dir > 0 ? .25 : Math.PI - .25) + (R() - .5) * 1.5 + .5 * dir, len = 140 + R() * 90;
          const lx = bx + Math.cos(a) * len, ly = by + Math.sin(a) * len * .8 + 20;
          S.push(mk([[bx, by], [lerp(bx, lx, .5) + (R() - .5) * 8, lerp(by, ly, .5)], [lx, ly]], { w: 30 + R() * 12, tone: gold ? .6 : tone * (.75 + R() * .25), dry: .3, wet: .45, prof: 'lens', seed: seed * 100 + i * 10 + j + 200, color: gold && R() < .5 ? [150, 128, 60] : null }));
        }
      }
      px = nx; py = ny;
    }
    return S;
  });
}
function bamboo(L, x, y, h, seed, p = 1, lean = 0, tone = .8, gold = null) {
  const S = bambooStrokes(x, y, h, seed, lean, tone, gold), n = S.length;
  S.forEach((s, i) => draw(L.ink, s, clamp(p * n * 1.25 - i * 1.0), 1));
}
function moonPhase(L, x, y, r, k, a) {      // vầng trăng mực: k = 0..1 (khuyết → tròn)
  if (a <= 0) return;
  const c = L.cw; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .5 * a; c.fillStyle = '#000';
  c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2); c.ellipse(x, y, r * Math.abs(1 - 2 * k), r, 0, Math.PI / 2, -Math.PI / 2, k > .5); c.fill(); c.restore();
  ripple(L.ink, x, y, r, a * .9, 3 + Math.round(k * 20), 1, 2.6);
}
function smoke(L, t, x, y, a = 1, seed = 7) {   // khói mực bốc lên
  const R = mulberry(seed);
  for (let i = 0; i < 14; i++) {
    const life = 4 + R() * 3, u = ((t + R() * life) % life) / life, px = x + (R() - .5) * 120 + Math.sin(t * .6 + i) * 40 * u + 60 * u, py = y - u * 520;
    blot(L.cw, px, py, 40 + u * 110, .09 * a * Math.sin(u * Math.PI), R() * 3, .5, seed * 10 + i);
  }
}
const SET_FAR = [
  { peaks: [[120, 520, 260], [520, 680, 320], [900, 560, 240], [1180, 620, 260]], base: 1080, depth: 360, tone: .22, mist: 1.2, seed: 21, par: .3 },
  { peaks: [[-40, 380, 300], [360, 300, 220], [760, 420, 300], [1150, 340, 220]], base: 1290, depth: 380, tone: .42, mist: 1.1, seed: 22, par: .6 },
];
const SET_TRAU = [
  { peaks: [[200, 420, 260], [640, 520, 300], [1050, 460, 260]], base: 1060, depth: 380, tone: .26, mist: 1.2, seed: 31, par: .3 },
  { peaks: [[420, 760, 250], [880, 520, 220]], base: 1360, depth: 460, tone: .55, mist: .9, seed: 32, par: .7 },
];

export async function init(g, qs) {
  THUMB = qs && qs.get('thumb') === '1';
  out = document.createElement('canvas'); out.width = W; out.height = H; comp = makeComp(out);
  A = layerSet(W, H); B = layerSet(W, H); scratch = document.createElement('canvas');
  for (let i = 1; i <= 6; i++) { const k = String(i).padStart(2, '0'); IMG[k] = await loadImg(`img/${k}.jpg`); }
  // âm thanh có cao độ: giọt mực ở mỗi lần đổi ảnh/cảnh, ấn son khi ấn hiện
  EV = [{ t: .15, type: 'drop', v: .5 }];
  SHOTS.forEach((s, i) => { if (i && s.big) EV.push({ t: s.t + .1, type: 'drop', v: .45 }); });
  for (const t of SEALS) EV.push({ t, type: 'seal' });
  EV.sort((a, b) => a.t - b.t);
}
const SEALS = [6.4, 8.8, 47.7, 55.4, 74.6, 106.6, 115.9, 137.6, 144.1];

// ——— shot: t bắt đầu (khớp đầu câu lời), big = đổi ảnh/cảnh (mực loang lớn); cùng ảnh thì mực loang ngắn ———
const SHOTS = [
  // 1 · móc mở: tráng sĩ cưỡi ngựa sắt giữa trận (ảnh 4327): từ đầu ngựa phun lửa lùi ra toàn cảnh
  { t: 0, big: 1, at: [540, 820], f: (L, t) => {
    photo(L, IMG['04'], t, [[0, .74, .42, 2.0], [3.6, .62, .38, 1.55], [8.4, .5, .45, 1.0]], (c, iw, ih, t) => { fire(c, t, 1350, 1180, 230, 40, .9, 45, 60); mist(c, t, 2000, 2600, 5, .14, 4, 10, 1900, 1.4); });
    seal(L, 834, 1260, 52, ease(seg(t, 6.4, 6.55)), 1);
    tag(L, ['Truyền thuyết Thánh Gióng'], 470, 130, t, 6.1, 8.0, 46);
  } },
  // 2 · đời Hùng Vương thứ sáu, làng Gióng: vẽ mực núi xa, sương, khóm tre (không có ảnh cho đoạn này)
  { t: 8.09, big: 1, at: [540, 900], f: (L, t) => {
    mountains(L, SET_FAR, t - 8, 6);
    const p = seg(t, 8.3, 11.5);
    bamboo(L, 150, 1560, 900, 3, p, .02); bamboo(L, 250, 1600, 760, 4, seg(t, 8.8, 12), -.03, .7); bamboo(L, 900, 1640, 980, 5, seg(t, 9.2, 12.5), -.02);
    seal(L, 600, 560, 58, ease(seg(t, 8.8, 8.95)), 2);
    tag(L, ['đời Hùng Vương thứ sáu'], 540, 760, t, 8.4, 12.0);
    tag(L, ['làng Gióng · nay là làng Phù Đổng'], 540, 880, t, 9.3, 15.0, 40);
    const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); mist(c, t, 1050, 1350, 6, .55, 9, 14); c.restore();
  } },
  // 3 · bà ra đồng (ảnh 4324): toàn cảnh, mưa nhẹ
  { t: 15.34, big: 1, at: [800, 400], f: (L, t) => {
    photo(L, IMG['01'], t, [[14.9, .5, .45, 1.08], [18.6, .45, .5, 1.25]], (c, iw, ih, t) => { rain(c, t, .22); mist(c, t, 900, 1200, 5, .2, 6, 9, 1900, 1.4); });
  } },
  // 3b · cận vết chân khổng lồ và bàn chân bà ướm thử
  { t: 18.2, at: [880, 600], f: (L, t) => {
    photo(L, IMG['01'], t, [[17.8, .62, .74, 2.0], [21.0, .5, .76, 1.85], [23.8, .4, .78, 1.7]], (c, iw, ih, t) => rain(c, t, .18));
    tag(L, ['vết chân rất to'], 600, 300, t, 18.4, 21.6);
  } },
  // 3c · mười hai tháng: mười hai vầng trăng mực (vẽ bằng code)
  { t: 23.44, big: 1, at: [540, 600], f: (L, t) => {
    mountains(L, [SET_FAR[0]], t - 23, 4);
    for (let i = 0; i < 12; i++) { const a = -Math.PI * .92 + i / 11 * Math.PI * .84, x = 540 + Math.cos(a) * 400, y = 900 + Math.sin(a) * 400; moonPhase(L, x, y, 34, i / 11, ease(seg(t, 23.5 + i * .09, 23.8 + i * .09))); }
    tag(L, ['mười hai tháng'], 540, 760, t, 23.7, 26.5, 48);
    const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); mist(c, t, 1000, 1300, 5, .45, 12, 12); c.restore();
  } },
  // 4 · lên ba vẫn không nói, không cười, không đi (ảnh 4325): cận cậu bé trên chõng tre
  { t: 26.62, big: 1, at: [900, 1300], f: (L, t) => {
    photo(L, IMG['02'], t, [[26.2, .3, .62, 2.2], [29.6, .3, .6, 2.0], [33.0, .32, .58, 1.85]], (c, iw, ih, t) => lamp(c, t, 566, 980, 260, .22, 1));
    tag(L, ['lên ba tuổi'], 520, 240, t, 27.9, 31.4);
  } },
  // 5 · giặc Ân (ảnh 4328: cận hàng quân giặc cầm khiên phía sau): chữ Ân
  { t: 32.69, big: 1, at: [300, 600], f: (L, t) => {
    photo(L, IMG['05'], t, [[32.3, .12, .6, 2.7], [36.6, .16, .61, 2.4]], (c, iw, ih, t) => mist(c, t, 1300, 1900, 5, .16, 7, 12, 1900, 1.4), shakeAt(t, 33.6, .7, 10));
    tag(L, ['giặc Ân'], 760, 560, t, 33.8, 36.3, 46);
  } },
  // 5b · sứ giả cầm chiếu (ảnh 4325)
  { t: 36.24, big: 1, at: [800, 300], f: (L, t) => {
    photo(L, IMG['02'], t, [[35.8, .66, .44, 2.0], [40.6, .62, .48, 1.75]], (c, iw, ih, t) => lamp(c, t, 566, 980, 260, .2, 2));
    tag(L, ['sứ giả rao tìm người tài'], 470, 260, t, 37.2, 40.2, 42);
  } },
  // 6 · đứa bé nghe tiếng rao, cất tiếng nói (cận mẹ và bé)
  { t: 40.33, at: [700, 400], f: (L, t) => {
    photo(L, IMG['02'], t, [[39.9, .3, .5, 2.1], [44.8, .3, .48, 1.8]], (c, iw, ih, t) => lamp(c, t, 566, 980, 260, .24, 3));
    tag(L, ['tiếng nói đầu tiên'], 560, 250, t, 41.8, 44.3);
  } },
  // 6b · toàn cảnh gian nhà: bé giơ tay về phía sứ giả; ba món đồ sắt
  { t: 44.51, at: [540, 400], f: (L, t) => {
    photo(L, IMG['02'], t, [[44.1, .45, .5, 1.45], [48.0, .48, .48, 1.25], [53.0, .5, .5, 1.1]], (c, iw, ih, t) => lamp(c, t, 566, 980, 260, .22, 4));
    tag(L, ['ngựa sắt'], 300, 200, t, 47.9, 52.4, 44);
    tag(L, ['roi sắt'], 560, 300, t, 49.0, 52.4, 44);
    tag(L, ['áo giáp sắt'], 800, 400, t, 50.2, 52.4, 44);
    seal(L, 900, 1250, 46, ease(seg(t, 47.7, 47.85)) * (1 - seg(t, 52.0, 52.5)), 6);
  } },
  // 7 · nhà vua truyền thợ ngày đêm làm gấp: lò rèn bằng mực (chữ "Ngựa sắt", ánh lửa, tia lửa), không vẽ người
  { t: 52.59, big: 1, at: [540, 1000], f: (L, t) => {
    const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); fire(c, t, 540, 1250, 520, 90, 1, 61); fire(c, t, 380, 1300, 240, 30, .7, 62); c.restore();
    inkText(L, 'Ngựa sắt', 490, 720, 200, seg(t, 52.9, 54.2));
    inkText(L, 'roi sắt · áo giáp sắt', 490, 930, 84, seg(t, 54.0, 55.0), .9);
    seal(L, 700, 1180, 60, ease(seg(t, 55.4, 55.55)), 7);
    tag(L, ['ngày đêm làm gấp'], 540, 240, t, 56.4, 59.0, 46);
  } },
  // 8 · lớn nhanh như thổi (ảnh 4326): máy ngước từ chân lên mặt chàng trai
  { t: 59.16, big: 1, at: [200, 300], f: (L, t) => {
    photo(L, IMG['03'], t, [[58.8, .58, .66, 1.6], [61.6, .58, .5, 1.6], [64.9, .6, .3, 1.75]]);
    tag(L, ['lớn nhanh như thổi'], 300, 1250, t, 61.7, 64.5);
  } },
  // 8b · nhà tranh trong làng, đôi vợ chồng làm lụng không đủ nuôi con (cận mái nhà, chum vại)
  { t: 64.67, at: [880, 500], f: (L, t) => {
    photo(L, IMG['03'], t, [[64.3, .14, .44, 2.1], [69.2, .22, .46, 1.9]], (c, iw, ih, t) => mist(c, t, 400, 800, 4, .16, 14, 8, 1900, 1.4));
    tag(L, ['cơm ăn mấy cũng không no'], 520, 250, t, 64.8, 68.2, 42);
  } },
  // 8c · bà con góp gạo: lia qua những thúng gạo, chum, rổ cà
  { t: 68.91, at: [540, 300], f: (L, t) => {
    photo(L, IMG['03'], t, [[68.5, .24, .84, 1.9], [71.6, .5, .78, 1.8], [74.7, .78, .8, 1.85]]);
    tag(L, ['cả làng góp gạo nuôi Gióng'], 520, 1290, t, 70.2, 74.0, 42);
  } },
  // 9 · giặc đến chân núi Trâu: núi mực, khói, tre
  { t: 74.38, big: 1, at: [540, 500], f: (L, t) => {
    mountains(L, SET_TRAU, t - 74, 10);
    const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); fire(c, t, 420, 1200, 260, 30, .7, 71); fire(c, t, 780, 1120, 180, 20, .6, 72); mist(c, t, 1240, 1500, 6, .5, 16, 16); c.restore();
    seal(L, 860, 430, 50, ease(seg(t, 74.6, 74.75)), 9);
    tag(L, ['chân núi Trâu'], 420, 320, t, 74.6, 78.1, 48);
  } },
  // 9b · sứ giả đem ngựa sắt, roi sắt, áo giáp sắt đến (cận roi sắt, giáp, ngựa sắt trong ảnh 4327)
  { t: 78.09, big: 1, at: [540, 1300], f: (L, t) => {
    photo(L, IMG['04'], t, [[77.7, .22, .2, 2.4], [79.8, .38, .34, 2.2], [81.6, .7, .42, 2.0]]);
    tag(L, ['ngựa sắt · roi sắt · áo giáp sắt'], 520, 1250, t, 78.6, 81.1, 40);
  } },
  // 9c · vươn vai thành tráng sĩ (ảnh 4326): ngước từ chân lên, rồi lùi ra thấy người cao vượt cả làng
  { t: 81.29, big: 1, at: [540, 1500], f: (L, t) => {
    photo(L, IMG['03'], t, [[80.9, .6, .7, 1.7], [82.8, .6, .45, 1.6], [84.6, .6, .26, 1.45], [87.9, .5, .42, 1.0]], null, shakeAt(t, 82.7, .6, 10));
    tag(L, ['vươn vai thành tráng sĩ'], 300, 1260, t, 82.9, 87.3, 42);
  } },
  // 10 · vỗ mông ngựa, ngựa hí vang (ảnh 4327: cận đầu ngựa)
  { t: 87.56, big: 1, at: [300, 500], f: (L, t) => {
    photo(L, IMG['04'], t, [[87.2, .76, .42, 2.3], [90.8, .7, .4, 2.1]], (c, iw, ih, t) => fire(c, t, 1350, 1180, 200, 30, .7, 46, 60), shakeAt(t, 88.8, .6, 8));
  } },
  // 10b · mặc giáp, cầm roi, nhảy lên ngựa (cận tráng sĩ, roi sắt)
  { t: 90.45, at: [800, 300], f: (L, t) => {
    photo(L, IMG['04'], t, [[90.1, .4, .3, 2.0], [93.5, .32, .24, 1.85]], (c, iw, ih, t) => mist(c, t, 0, 600, 4, .12, 17, 10, 1900, 1.4));
  } },
  // 10c · ngựa phun lửa lao vào giặc: toàn cảnh, rung ở "đánh giết"
  { t: 93.21, at: [900, 700], f: (L, t) => {
    const boost = .7 + .5 * seg(t, 93.2, 95.5);
    photo(L, IMG['04'], t, [[92.8, .66, .42, 1.5], [95.4, .55, .45, 1.2], [98.9, .5, .5, 1.02]], (c, iw, ih, t) => { fire(c, t, 1350, 1180, 280, 60, boost, 47, 80); fire(c, t, 230, 1650, 160, 20, .7, 48); }, shakeAt(t, 95.45, .9, 14));
  } },
  // 11 · roi sắt gãy (ảnh 4328: cận hai khúc gãy dưới đất)
  { t: 98.54, big: 1, at: [540, 400], f: (L, t) => {
    photo(L, IMG['05'], t, [[98.2, .55, .9, 2.4], [100.6, .55, .88, 2.2]], null, shakeAt(t, 98.6, .5, 10));
    tag(L, ['roi sắt gãy'], 540, 400, t, 98.8, 100.2, 46);
  } },
  // 11b · nhổ cụm tre: từ rễ tre bật đất ngước lên ngọn tre
  { t: 100.22, at: [300, 300], f: (L, t) => {
    photo(L, IMG['05'], t, [[99.9, .6, .76, 2.1], [101.4, .6, .5, 1.8], [103.3, .6, .22, 1.7]]);
  } },
  // 11c · quật vào giặc, giặc tan vỡ chạy trốn: lùi ra toàn cảnh, lia sang tàn quân
  { t: 102.95, at: [800, 1200], f: (L, t) => {
    photo(L, IMG['05'], t, [[102.6, .56, .4, 1.4], [104.2, .5, .5, 1.0], [106.7, .18, .62, 1.5]], (c, iw, ih, t) => mist(c, t, 1500, 2000, 5, .16, 19, 22, 1900, 1.4), shakeAt(t, 103.0, .8, 16));
    tag(L, ['giặc tan vỡ'], 700, 240, t, 103.2, 105.8, 46);
  } },
  // 12 · đuổi đến chân núi Sóc (ảnh 4329: núi đá, sương)
  { t: 106.36, big: 1, at: [540, 600], f: (L, t) => {
    photo(L, IMG['06'], t, [[106.0, .78, .56, 1.8], [109.2, .6, .58, 1.6]], (c, iw, ih, t) => mist(c, t, 1100, 1700, 7, .24, 23, 12, 1900, 1.4));
    seal(L, 172, 560, 50, ease(seg(t, 106.6, 106.75)), 12);
    tag(L, ['núi Sóc'], 560, 240, t, 106.6, 108.7, 48);
  } },
  // 12b · lên đỉnh núi, cởi giáp sắt bỏ lại (cận bộ giáp trên tảng đá)
  { t: 108.85, at: [800, 400], f: (L, t) => {
    photo(L, IMG['06'], t, [[108.5, .3, .7, 2.3], [112.6, .33, .67, 2.0]], (c, iw, ih, t) => mist(c, t, 1600, 2100, 5, .2, 24, 10, 1900, 1.4));
    tag(L, ['cởi giáp sắt bỏ lại'], 560, 260, t, 110.9, 112.1, 42);
  } },
  // 12c · cả người lẫn ngựa bay lên trời: ngước từ tảng đá lên trời, vệt sáng
  { t: 112.23, at: [540, 1600], f: (L, t) => {
    photo(L, IMG['06'], t, [[111.9, .4, .62, 1.6], [113.6, .55, .35, 1.4], [115.1, .6, .24, 1.55]], (c, iw, ih, t) => { rays(c, t, 1500, 0, .12); mist(c, t, 800, 1400, 6, .24, 25, 16, 1900, 1.4); });
  } },
  // 13 · phong Phù Đổng Thiên Vương, lập đền thờ: dân làng bái vọng (ảnh 4329, góc dưới phải) + ấn son
  { t: 114.79, big: 1, at: [300, 400], f: (L, t) => {
    photo(L, IMG['06'], t, [[114.4, .8, .84, 2.2], [119.1, .76, .82, 2.0]], (c, iw, ih, t) => mist(c, t, 1900, 2300, 5, .2, 26, 9, 1900, 1.4));
    seal(L, 140, 720, 52, ease(seg(t, 115.9, 116.05)), 13);
    tag(L, ['Phù Đổng Thiên Vương'], 600, 260, t, 116.0, 118.6, 44);
  } },
  // 14 · dấu tích: tre đằng ngà vàng óng (Gia Bình) bằng mực và màu vàng
  { t: 118.74, big: 1, at: [540, 900], f: (L, t) => {
    mountains(L, [SET_FAR[0]], t - 118, 5);
    const G = [196, 160, 72];
    bamboo(L, 230, 1700, 1250, 41, seg(t, 118.9, 122.0), .03, .8, G); bamboo(L, 470, 1720, 1100, 42, seg(t, 119.3, 122.4), -.02, .8, G);
    bamboo(L, 760, 1700, 1320, 43, seg(t, 119.7, 122.8), .01, .8, G); bamboo(L, 900, 1740, 980, 44, seg(t, 120.1, 123.2), -.04, .8, G);
    tag(L, ['tre đằng ngà · huyện Gia Bình'], 520, 220, t, 119.5, 123.8, 42);
  } },
  // 14b · vết chân ngựa thành những ao hồ liên tiếp: vòng mực loang trên mặt nước
  { t: 123.98, at: [540, 1200], f: (L, t) => {
    mountains(L, [SET_FAR[1]], t - 123, 5);
    const P = [[260, 820, 70], [470, 960, 95], [300, 1130, 120], [600, 1280, 150], [380, 1460, 180]];
    P.forEach(([x, y, r], i) => {
      const a = ease(seg(t, 124.1 + i * .3, 124.6 + i * .3));
      if (a > 0) { blot(L.cw, x, y, r, .3 * a, 0, .32, 60 + i); for (let k = 0; k < 3; k++) { const rr = r * (.5 + ((t * .25 + k / 3) % 1) * .7); ripple(L.ink, x, y, rr, a * .7 * (1 - ((t * .25 + k / 3) % 1)), 70 + i * 3 + k, .3, 2.4); } }
    });
    pine(L.ink, 820, 1280, 1.4, 81, t, 1, -1);
    tag(L, ['vết chân ngựa thành ao hồ'], 560, 240, t, 124.2, 126.3, 42);
  } },
  // 14c · lửa ngựa thiêu cháy một làng: làng Cháy (lửa, khói mực, núi)
  { t: 126.45, at: [540, 600], f: (L, t) => {
    mountains(L, SET_TRAU, t - 126, 6);
    smoke(L, t, 360, 1280, 1, 9); smoke(L, t, 640, 1220, 1, 10); smoke(L, t, 860, 1300, .8, 11);
    const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const b = .6 + .5 * seg(t, 126.5, 128.5);
    fire(c, t, 360, 1320, 300, 40, b, 91); fire(c, t, 650, 1260, 340, 50, b, 92); fire(c, t, 880, 1340, 220, 30, b, 93); mist(c, t, 1380, 1560, 5, .5, 27, 14); c.restore();
    tag(L, ['làng Cháy'], 520, 260, t, 128.9, 130.6, 50);
  } },
  // 15 · đền Phù Đổng, hội tháng Tư: ảnh 4329 toàn cảnh, mây, vệt sáng
  { t: 130.83, big: 1, at: [540, 300], f: (L, t) => {
    photo(L, IMG['06'], t, [[130.4, .6, .3, 1.4], [135.7, .5, .5, 1.0]], (c, iw, ih, t) => { rays(c, t, 1500, 0, .1); mist(c, t, 900, 1500, 6, .22, 28, 12, 1900, 1.4); });
    tag(L, ['đền Phù Đổng · hội tháng Tư'], 520, 1250, t, 131.5, 135.0, 42);
  } },
  // 15b · Hội Gióng, UNESCO 2010: giấy, chữ "Hội Gióng" viết mực, mảnh giấy ghi chú
  { t: 135.31, big: 1, at: [540, 900], f: (L, t) => {
    mountains(L, [SET_FAR[0]], t - 135, 4);
    inkText(L, 'Hội Gióng', 490, 420, 190, seg(t, 135.5, 136.6));
    seal(L, 760, 540, 62, ease(seg(t, 137.6, 137.75)), 15);
    tag(L, ['đền Phù Đổng và đền Sóc'], 540, 950, t, 136.8, 142.9, 42);
    tag(L, ['UNESCO ghi danh · 2010'], 540, 1060, t, 138.3, 142.9, 42);
    bamboo(L, 120, 1700, 900, 51, seg(t, 135.5, 138), .02, .6); bamboo(L, 960, 1720, 860, 52, seg(t, 135.8, 138.3), -.02, .6);
  } },
  // 16 · thẻ kết: "Phù Đổng Thiên Vương" bằng mực, ấn son, tên truyện
  { t: END, big: 1, at: [540, 900], f: (L, t) => {
    ['Phù Đổng', 'Thiên Vương'].forEach((w, i) => inkText(L, w, 490, 560 + i * 230, 170, seg(t, 143.5 + i * .44, 143.95 + i * .44)));
    seal(L, 680, 1100, 66, ease(seg(t, 144.1, 144.25)), 16);
    inscr(L, 'Thánh Gióng', 520, 1330, 96, ease(seg(t, 144.3, 144.8)));
    inscr(L, 'truyền thuyết', 520, 1410, 50, ease(seg(t, 144.6, 145.1)));
  } },
];

function paint(L, k, t) { L.clear(); L.xf(1, 0, 0); SHOTS[k].f(L, t); caption(L, t); }

function renderThumb(g) {
  A.clear(); A.xf(1, 0, 0);
  photo(A, IMG['04'], 0, [[0, .55, .4, 1.15], [1, .55, .4, 1.15]], (c, iw, ih) => fire(c, 3, 1350, 1180, 260, 40, 1, 45, 60));
  seal(A, 904, 560, 54, 1, 2);
  const c = A.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = .9; c.fillStyle = 'rgb(242,234,216)'; paperPath(c, 70, 1390, 860, 270, 9); c.fill();
  c.globalAlpha = 1; c.fillStyle = `rgb(${VERM})`; c.fillRect(100, 1420, 20, 20);
  c.fillStyle = 'rgb(24,20,17)'; c.textAlign = 'center'; c.font = 'italic 700 132px "Cormorant VN"'; c.fillText('Thánh Gióng', 500, 1530);
  c.font = 'italic 600 52px "Cormorant VN"'; c.fillText('truyền thuyết · kể chi tiết', 500, 1615); c.restore();
  comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .22 });
  g.drawImage(out, 0, 0);
}

export function render(g, t) {
  if (THUMB) return renderThumb(g);
  if (t < 1.3) {      // mở đầu: ảnh đầu loang ra từ một giọt mực trên giấy trắng
    B.clear(); paint(A, 0, t); const u = ease(seg(t, 0, 1.3));
    comp(B, A, { paper: [0, 0, 1], paperB: [0, 0, 1], bleed: 5, bleedB: 5, trans: [540, 820, 20 + 2600 * u, 1], vig: .22 });
    g.drawImage(out, 0, 0); return;
  }
  // shot hiện tại; vùng chuyển: [c - b0, c + b1] (đổi ảnh: .4/.7 s; cùng ảnh: .2/.4 s)
  let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1].t + (SHOTS[k + 1].big ? .7 : .4)) k++;
  const nx = SHOTS[k + 1];
  if (nx) {
    const b0 = nx.big ? .4 : .2, b1 = nx.big ? .7 : .4;
    if (t >= nx.t - b0) {
      paint(A, k, t); paint(B, k + 1, t); const u = ease(seg(t, nx.t - b0, nx.t + b1));
      const [bx, by] = nx.at;
      comp(A, B, { paper: [0, 0, 1], paperB: [0, 0, 1], bleed: 5, bleedB: 5, trans: [bx, by, 20 + 3000 * u, 1], vig: .22 });
      g.drawImage(out, 0, 0); return;
    }
  }
  paint(A, k, t);
  comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .22 });
  g.drawImage(out, 0, 0);
}

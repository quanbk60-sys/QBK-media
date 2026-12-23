// Lịch sử tranh thủy mặc · Chinese Ink Wash (Lemo-Opuscar), 9:16. QBK viết cho phim này.
// Cấu trúc "giọt mực mở và khép": giọt mực → núi; mỗi cảnh mọc ra từ một vết mực loang của cảnh trước; kết về tờ giấy trống với một giọt mực.
import { mk, draw, drawSeq, mass, blot, TONE } from './ink.js';
import { makeComp, layerSet } from './comp.js';
import { mountainLayer, ridgeFn, ripple } from './land.js';
import { mulberry, vnoise, clamp, lerp } from '/core/lib.js';

export const W = 1080, H = 1920;
export const DUR = 49.2;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = u => u * u * (3 - 2 * u);
const VERM = [176, 46, 34];

// ranh giới cảnh = khoảng lặng thật giữa hai câu (captions-audio.json + silencedetect)
const CUTS = [4.55, 7.85, 15.55, 23.15, 25.87, 29.85, 38.62, 44.4];
const BL0 = .3, BL1 = .55;                    // vết mực loang bắt đầu trước lời mới 0,3 s, phủ kín sau 0,55 s
const BLOOM_AT = [[540, 560], [300, 1000], [540, 760], [330, 1300], [540, 650], [300, 1000], [300, 360], [540, 820]];   // tâm vết loang = chủ thể của cảnh sau

// phụ đề đề từ: [t0, t1, dòng 1, dòng 2?]  (giờ bắt đầu = lúc tiếng nói thật bắt đầu)
const CAPS = [
  [0.23, 2.32, 'Một giọt mực rơi xuống tờ giấy trắng.'],
  [2.41, 4.52, 'Vài nét bút,', 'cả dãy núi hiện ra.'],
  [4.77, 7.84, 'Đó là tranh thủy mặc, loại hình', 'hội họa truyền thống của Trung Quốc.'],
  [8.11, 11.42, 'Tranh xuất hiện từ thời Đường,', 'năm 618 đến 907,'],
  [11.46, 15.5, 'rồi phát triển mạnh vào thời Tống,', 'năm 960 đến 1279.'],
  [15.8, 20.1, 'Chất liệu chủ yếu chỉ là mực tàu,', 'nước và bút lông, trên giấy hoặc lụa.'],
  [20.19, 23.12, 'Người xưa dùng chúng vẽ cảnh vật,', 'con người, thiên nhiên.'],
  [23.51, 25.85, 'Nét bút phóng khoáng,', 'mực đậm nhạt hài hòa.'],
  [26.07, 29.82, 'Họa sĩ chú trọng thần thái và ý nghĩa,', 'hơn là tả từng chi tiết.'],
  [30.18, 32.6, 'Thời Đường, Vương Duy', 'là tên tuổi thường được nhắc đến'],
  [32.6, 34.0, 'bên tranh sơn thủy mực.'],
  [34.06, 36.3, 'Về sau, Tô Thức đời Tống', 'khen tranh ông:'],
  [36.34, 38.6, 'thơ trong có họa,', 'họa trong có thơ.'],
  [38.88, 41.06, 'Rồi lối vẽ ấy đi xa,', 'sang Nhật Bản,'],
  [41.1, 44.38, 'nơi gọi là suiboku-ga,', 'sang Hàn Quốc và Việt Nam.'],
  [44.81, 49.2, 'Nếu chỉ có một giọt mực,', 'bạn sẽ vẽ điều gì?'],
];

export let EV = [];
let out, comp, A, B, scratch, IMG = {}, THUMB = false;
const M = {}, S = {};            // lớp núi (canvas), nét (stroke)
const GC = new Map();

// ——— tiện ích ———
function glyphCanvas(ch, size) {
  const k = ch + size; if (GC.has(k)) return GC.get(k);
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 1.3);
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${size}px "MaShan"`; x.fillText(ch, c.width / 2, c.height / 2 + size * .04);
  GC.set(k, c); return c;
}
// chữ Hán bằng bút lông: hình chữ của font làm khung, hiện từ trên xuống theo một mép mực có răng cưa; khô vào lớp dry, quầng ướt vào lớp wet
function glyph(L, ch, x, y, size, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  const G = glyphCanvas(ch, size), n = G.width;
  scratch.width = n; scratch.height = n; const s = scratch.getContext('2d');
  s.drawImage(G, 0, 0);
  if (p < 1) {
    s.globalCompositeOperation = 'destination-in'; s.beginPath(); s.moveTo(0, 0);
    const yh = lerp(n * .12, n * 1.02, p);
    for (let i = 0; i <= 16; i++) { const u = i / 16; s.lineTo(u * n, yh + (vnoise(i * .7 + ch.charCodeAt(0)) - .5) * n * .1 - (1 - u) * n * .08); }
    s.lineTo(n, 0); s.closePath(); s.fill();
  }
  const wetK = 1 - seg(p, 0, 1);
  L.cd.globalAlpha = a * .93; L.cd.drawImage(scratch, x - n / 2, y - n / 2);
  L.cw.globalAlpha = a * (.25 + .35 * wetK); L.cw.drawImage(scratch, x - n / 2, y - n / 2);
  L.cd.globalAlpha = 1; L.cw.globalAlpha = 1;
}
// đề từ trên tranh: chữ nghiêng màu mực, hiện ướt rồi khô
function inscr(L, text, x, y, size, a, align = 'center', t0 = null, t = 0) {
  if (a <= 0) return;
  const wetK = t0 == null ? 0 : 1 - seg(t, t0, t0 + .35);
  for (const [ctx, k] of [[L.cw, wetK * .8], [L.cd, 1 - wetK * .5]]) {
    ctx.save(); ctx.globalAlpha = clamp(a * k * .92); ctx.fillStyle = '#000'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.font = `italic 600 ${size}px "Cormorant VN"`; ctx.fillText(text, x, y); ctx.restore();
  }
}
function seal(L, x, y, s, a, seed) {    // ấn son 白文: ô đỏ hơi méo, nét khắc trắng, hạt son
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
  const a = Math.min(seg(t, t0, t0 + .22), 1 - seg(t, t1 - .18, t1)), wetK = 1 - seg(t, t0, t0 + .35);
  let size = 54, y0 = 1478;
  const c0 = L.cd; c0.save(); c0.setTransform(1, 0, 0, 1, 0, 0); c0.font = `italic 600 ${size}px "Cormorant VN"`;
  const wmax = Math.max(...lines.map(l => c0.measureText(l).width)); c0.restore();
  if (wmax > 930) size = Math.floor(size * 930 / wmax);
  for (const [ctx, k] of [[L.cw, wetK * .8], [L.cd, 1 - wetK * .5]]) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.max(0, a * k * .93); ctx.fillStyle = '#000'; ctx.textAlign = 'center';
    ctx.font = `italic 600 ${size}px "Cormorant VN"`;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * size * 1.28)); ctx.restore();
  }
  const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a * .9; c.fillStyle = `rgb(${VERM})`;
  c.font = `italic 600 ${size}px "Cormorant VN"`; const w0 = c.measureText(lines[0]).width; c.fillRect(W / 2 - w0 / 2 - 32, y0 - 30, 15, 15); c.restore();
}
// núi hiện theo nét sống núi: lộ dần từ tâm cx ra hai bên (hoặc từ trái sang khi cx = null)
function paintRange(L, cvs, p, a, cx = null, x0 = 0, x1 = W) {
  if (p <= 0 || a <= 0) return;
  const c = L.cw; c.save();
  const l = cx == null ? x0 : lerp(cx, x0, ease(p)), r = cx == null ? lerp(x0, x1, ease(p)) : lerp(cx, x1, ease(p));
  c.beginPath(); c.rect(l, 0, r - l, H); c.clip(); c.globalAlpha = a; c.drawImage(cvs, 0, 0); c.restore();
}
function ridgeStrokes(ridge, x0, x1, cx, o) {    // nét sống núi (một hoặc hai nét đi ra từ tâm)
  const pts = (a, b) => { const P = [], n = Math.max(3, Math.round(Math.abs(b - a) / 28)); for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); P.push([x, ridge(x) + 2, 1 - .5 * i / n]); } return P; };
  const base = { w: (o.w ?? 9) * .8, tone: (o.tone ?? .8) * .75, dry: o.dry ?? .68, wet: .6, darkDir: [0, -1], side: .7, brWet: true, body: .6, prof: 'brush', seed: o.seed ?? 1 };
  return cx == null ? [mk(pts(x0, x1), base)] : [mk(pts(cx, x1), base), mk(pts(cx, x0), { ...base, seed: base.seed + 1 })];
}
function cunList(ridge, x0, x1, seed, o = {}) {  // 披麻皴 + 苔点, tính sẵn để vẽ theo thứ tự
  const R = mulberry(seed), L = [], nC = Math.round((x1 - x0) / 100 * (o.cun ?? 1.4));
  for (let i = 0; i < nC; i++) {
    const x = lerp(x0 + 20, x1 - 20, R()), y = ridge(x) + 4 + R() * 30;
    const sl = (ridge(x + 8) - ridge(x - 8)) / 16, len = (25 + R() * 55) * (o.len || 1), dx = clamp(sl * len * .8, -len * .7, len * .7);
    L.push({ x, s: mk([[x, y], [x + dx * .45 + (R() - .5) * 6, y + len * .5], [x + dx * .8, y + len]], { w: 7 + R() * 9, tone: (o.tone ?? .3) * (1.3 + R() * .8), darkDir: [-1, 0], side: .7, brWet: true, body: .25, dry: .6 + R() * .2, wet: .8, prof: 'tip', seed: seed * 1000 + i }) });
  }
  const moss = [], nM = Math.round((x1 - x0) / 100 * (o.moss ?? 1.6));
  for (let i = 0; i < nM; i++) { const x = lerp(x0 + 10, x1 - 10, R()), y = ridge(x) + R() * 8; for (let k = 0; k < 3; k++) moss.push([x + (R() - .5) * 14, y + R() * 5, 1.4 + R() * 2.2, R() * 3, .6 + R() * .3, seed + i * 3 + k]); }
  L.sort((a, b) => a.x - b.x); moss.sort((a, b) => a[0] - b[0]);
  return { cun: L.map(e => e.s), moss };
}
function drawCun(L, C, p, a = 1) {
  if (p <= 0) return;
  drawSeq(L.ink, C.cun, p, .75 * a, .2);
  const n = Math.floor(C.moss.length * seg(p, .4, 1));
  for (let i = 0; i < n; i++) { const m = C.moss[i]; blot(L.cw, m[0], m[1], m[2], .9 * a, m[3], m[4], m[5]); }
}
// giọt mực rơi rồi loang
function inkDrop(L, x, y, t, tFall, tHit, r1, seed) {
  if (t < tFall) return;
  if (t < tHit) {
    const u = seg(t, tFall, tHit), yy = lerp(y - 620, y, u * u);
    for (let k = 3; k >= 0; k--) blot(L.cd, x, yy - k * 22 * u, 7 - k * 1.2, k ? .12 : .95, 0, 1.7, seed);
    return;
  }
  const u = ease(seg(t, tHit, tHit + .9)), R = mulberry(seed);
  blot(L.cw, x, y, r1 * (.25 + .75 * u), .82, 0, .92, seed);
  blot(L.cd, x, y, r1 * .32 * (.5 + .5 * u), .85, 0, .9, seed + 1);
  for (let i = 0; i < 7; i++) { const an = R() * 6.28, d = r1 * (.9 + R() * .9) * Math.min(1, seg(t, tHit, tHit + .12) * 1.4); blot(L.cw, x + Math.cos(an) * d, y + Math.sin(an) * d * .9, 2 + R() * 5, .8, 0, 1, seed + i * 3); }
}
// tranh lồng trong khung lụa, hai trục cuốn; ảnh hiện trong vết mực loang
const PX = 140, PY = 330, PW = 800, PH = Math.round(800 * 1312 / 1199);
function scroll(L, img, t, tIn, tRev, cx, cy, seed) {
  const am = ease(seg(t, tIn, tIn + .4)); if (am <= 0) return;
  const c = L.cc;
  c.save(); c.globalAlpha = .82 * am; c.fillStyle = 'rgb(206,194,168)'; c.fillRect(PX - 32, PY - 44, PW + 64, PH + 88); c.restore();
  c.save(); c.globalAlpha = .9 * am; c.fillStyle = 'rgb(232,224,206)'; c.fillRect(PX - 9, PY - 9, PW + 18, PH + 18); c.restore();
  draw(L.ink, S.rollTop, seg(t, tIn, tIn + .35)); draw(L.ink, S.rollBot, seg(t, tIn + .05, tIn + .4));
  const u = ease(seg(t, tRev, tRev + 1.3)); if (u <= 0) return;
  const R = 40 + 820 * u;
  scratch.width = PW; scratch.height = PH; const s = scratch.getContext('2d');
  s.drawImage(img, 0, 0, PW, PH);
  const path = new Path2D();
  for (let i = 0; i < 120; i++) { const an = i / 120 * 6.283, r = R * (1 + (vnoise(i * .11 + seed) - .5) * .4 + (vnoise(i * .5 + seed * 3) - .5) * .1); const X = cx - PX + Math.cos(an) * r, Y = cy - PY + Math.sin(an) * r; i ? path.lineTo(X, Y) : path.moveTo(X, Y); }
  path.closePath();
  if (u < 1) { s.globalCompositeOperation = 'destination-in'; s.fill(path); }
  c.save(); c.globalAlpha = 1; c.drawImage(scratch, PX, PY); c.restore();
  if (u < 1) {     // mép nước mực ở đầu vết loang
    const w = L.cw; w.save(); w.beginPath(); w.rect(PX - 9, PY - 9, PW + 18, PH + 18); w.clip(); w.translate(PX, PY);
    w.globalAlpha = .45 * (1 - u); w.strokeStyle = '#000'; w.lineWidth = 34; w.stroke(path); w.restore();
  }
}
function wash(L, x, y, r, a, seed) { for (const k of [1, .78, .55]) blot(L.cw, x, y, r * k, a, 0, .8, seed + k * 10); }
function cam(L, s, cx, cy) { const tx = cx - s * cx, ty = cy - s * cy; L.xf(s, tx, ty); return [-tx, -ty, s]; }

// ——— nét tính sẵn ———
function pineStrokes(x, y, s, seed) {   // thông: thân già cong + chùm lá kim (theo land.pine, trả về danh sách nét để vẽ theo thứ tự)
  const R = mulberry(seed), T = p => [x + p[0] * s, y + p[1] * s], out = [];
  const trunk = [[0, 0], [-6, -40], [4, -90], [-10, -140], [10, -185], [40, -215], [80, -226]];
  out.push(mk(trunk.map(T), { w: 14 * s, tone: .75, darkDir: [1, 0], side: .8, brWet: true, body: .3, dry: .6, wet: .8, prof: 'press', seed: seed * 11 }));
  [[[4, -90], [-40, -110], [-80, -112]], [[-10, -140], [-50, -160], [-70, -175]], [[10, -185], [50, -190], [90, -186]], [[40, -215], [70, -240], [110, -245]]].forEach((b, i) => out.push(mk(b.map(T), { w: 5 * s, tone: .8, dry: .55, wet: .3, prof: 'tip', seed: seed * 20 + i })));
  [[-80, -114, 1], [-70, -178, .9], [90, -190, 1], [55, -196, .8], [110, -248, 1.1], [75, -244, .8]].forEach(([cx, cy, k], i) => {
    for (let layer = 0; layer < 2; layer++) for (let j = 0; j < 9; j++) {
      const a = -Math.PI / 2 + (j / 8 - .5) * 2.7 + (layer ? .12 : 0), rr = (layer ? 22 : 28) * k, c0 = T([cx, cy + (layer ? 4 : 0)]);
      out.push(mk([c0, [c0[0] + Math.cos(a) * rr * s, c0[1] + Math.sin(a) * rr * s * .55 + rr * s * .18]], { w: 2.1 * s, tone: layer ? .9 : .7, dry: .35, wet: .35, prof: 'tip', seed: seed * 1000 + i * 40 + layer * 20 + j }));
    }
  });
  return out;
}

export async function init(g, qs) {
  THUMB = qs && qs.get('thumb') === '1';
  out = document.createElement('canvas'); out.width = W; out.height = H; comp = makeComp(out);
  A = layerSet(W, H); B = layerSet(W, H); scratch = document.createElement('canvas');
  for (const k of ['2592', '2593']) { const im = new Image(); im.src = `img/${k}.png`; await im.decode(); IMG[k] = im; }
  // cảnh 1: ba lớp núi mọc ra từ giọt mực
  const rFar = ridgeFn([[220, 240, 260], [640, 300, 300], [980, 200, 220]], 880, 2, 22);
  const rMid = ridgeFn([[540, 330, 230], [140, 140, 200], [920, 170, 220]], 1080, 4, 24);
  const rNear = ridgeFn([[170, 190, 210], [880, 230, 250]], 1290, 6, 26);
  M.far = mountainLayer({ W, H, ridge: rFar, depth: 260, tone: .24, rim: .55, mist: 1.1, seed: 2 });
  M.mid = mountainLayer({ W, H, ridge: rMid, depth: 240, tone: .4, rim: .75, mist: 1, seed: 4 });
  M.near = mountainLayer({ W, H, ridge: rNear, depth: 180, tone: .48, rim: .85, mist: .9, seed: 6 });
  S.dropY = rMid(540) + 10;
  S.midR = ridgeStrokes(rMid, 40, 1040, 540, { w: 10, tone: .85, seed: 3 });
  S.nearR = ridgeStrokes(rNear, 0, 1080, null, { w: 12, tone: .9, seed: 7 });
  S.nearC = cunList(rNear, 0, 1080, 8, { tone: .32 });
  // cảnh 2: núi xa mờ góc dưới
  M.s2 = mountainLayer({ W, H, ridge: ridgeFn([[200, 190, 220], [450, 120, 170]], 1320, 9, 18), depth: 170, tone: .18, rim: .5, mist: 1.1, seed: 9, xmask: x => clamp((720 - x) / 200) });
  // cảnh 3: dòng thời gian Đường → Tống
  S.line = mk([[80, 1004, .7], [400, 998, 1], [720, 1006, 1], [1000, 1000, .6]], { w: 16, tone: .85, dry: .62, wet: .2, prof: 'even', seed: 21 });
  const rTang = ridgeFn([[300, 170, 120]], 985, 11, 12), rTong = ridgeFn([[700, 340, 150], [880, 250, 130], [580, 190, 110]], 985, 12, 20);
  M.tang = mountainLayer({ W, H, ridge: rTang, depth: 150, tone: .28, rim: .5, mist: .8, seed: 11, xmask: x => clamp(1 - Math.abs(x - 300) / 190) });
  M.tong = mountainLayer({ W, H, ridge: rTong, depth: 200, tone: .44, rim: .85, mist: .8, seed: 12, xmask: x => clamp(1 - Math.abs(x - 740) / 320) });
  S.tongR = ridgeStrokes(rTong, 470, 1030, 700, { w: 11, tone: .9, seed: 13 });
  S.tongC = cunList(rTong, 500, 1000, 14, { tone: .34, cun: 1.8 });
  // cảnh 4, 6: trục cuốn tranh
  S.rollTop = mk([[PX - 60, PY - 52, .8], [540, PY - 54, 1], [PX + PW + 60, PY - 52, .8]], { w: 22, tone: .9, dry: .25, wet: .3, prof: 'even', seed: 31 });
  S.rollBot = mk([[PX - 60, PY + PH + 52, .8], [540, PY + PH + 54, 1], [PX + PW + 60, PY + PH + 52, .8]], { w: 24, tone: .9, dry: .25, wet: .3, prof: 'even', seed: 32 });
  // cảnh 4: giọt nước và ngọn bút quanh khung
  const by = PY + PH + 140;
  S.drop4 = [mk([[205, by - 70, .4], [180, by - 20], [176, by + 6], [190, by + 26], [210, by + 28], [226, by + 10], [222, by - 20], [205, by - 70, .4]], { w: 6, tone: .55, dry: .45, wet: .5, prof: 'even', seed: 41 })];
  S.brush4 = [mk([[960, by - 70, 1], [620, by + 20, 1]], { w: 15, tone: .78, darkDir: [0, -1], side: .7, dry: .35, wet: .4, prof: 'even', seed: 42 }),
    mk([[625, by + 19, .7], [585, by + 31, 1], [548, by + 44, .2]], { w: 26, tone: .96, dry: .3, wet: .45, prof: 'cone', seed: 43 })];
  // cảnh 5: trúc một nét, đậm rồi nhạt dần
  S.stalk = mk([[300, 1340, 1], [318, 1060, 1], [338, 780, .9], [360, 520, .7], [372, 300, .4]], { w: 40, tone: .92, darkDir: [-1, 0], side: .75, dry: .5, wet: .45, fade: .85, prof: 'brush', seed: 51 });
  S.joints = [1150, 900, 650, 420].map((y, i) => mk([[300 + (1340 - y) * .065 - 24, y], [300 + (1340 - y) * .065, y + 6], [300 + (1340 - y) * .065 + 24, y]], { w: 9, tone: .9 - i * .12, dry: .4, prof: 'lens', seed: 52 + i }));
  S.branch = mk([[340, 760], [480, 690], [640, 600], [760, 560]], { w: 6, tone: .8, dry: .5, wet: .3, prof: 'tip', seed: 57 });
  const leaf = (x, y, an, len, tone, sd) => mk([[x, y, .5], [x + Math.cos(an) * len * .5, y + Math.sin(an) * len * .5, 1], [x + Math.cos(an) * len, y + Math.sin(an) * len, .2]], { w: len * .2, tone, dry: .2, wet: .4, prof: 'nail', seed: sd });
  S.leafD = [leaf(640, 600, -.5, 190, .95, 61), leaf(650, 598, .25, 210, .95, 62), leaf(700, 578, .7, 170, .92, 63), leaf(760, 560, -.1, 160, .95, 64), leaf(480, 690, .9, 170, .9, 65)];
  S.leafP = [leaf(560, 650, -1.0, 180, .36, 66), leaf(600, 630, 1.25, 200, .34, 67), leaf(720, 570, -.8, 150, .32, 68), leaf(430, 720, 1.5, 150, .3, 69)];
  S.ground5 = mk([[110, 1360, .5], [420, 1352, 1], [920, 1366, .4]], { w: 22, tone: .7, dry: .8, wet: .1, prof: 'tip', seed: 70 });
  // cảnh 6: mực loang mờ mép khung
  S.edge6 = [[PX - 50, PY - 70, PX + PW + 50, PY - 74], [PX + PW + 50, PY - 60, PX + PW + 56, PY + PH + 60], [PX + PW + 50, PY + PH + 78, PX - 50, PY + PH + 74], [PX - 52, PY + PH + 60, PX - 56, PY - 60]]
    .map(([a, b, c, d], i) => mk([[a, b, .6], [(a + c) / 2, (b + d) / 2, 1], [c, d, .6]], { w: 46, tone: .2, dry: .3, wet: 1, prof: 'lens', seed: 80 + i }));
  // cảnh 7: sơn thủy Vương Duy
  const rW1 = ridgeFn([[170, 330, 190], [400, 200, 150]], 1160, 15, 20), rW2 = ridgeFn([[830, 250, 220]], 1090, 16, 16);
  M.w1 = mountainLayer({ W, H, ridge: rW1, depth: 230, tone: .36, rim: .75, mist: 1, seed: 15, xmask: x => clamp((640 - x) / 160) });
  M.w2 = mountainLayer({ W, H, ridge: rW2, depth: 210, tone: .18, rim: .5, mist: 1.1, seed: 16, xmask: x => clamp((x - 480) / 200) });
  S.w1R = ridgeStrokes(rW1, 0, 620, null, { w: 10, tone: .85, seed: 17 });
  S.w1C = cunList(rW1, 20, 560, 18, { tone: .3 });
  S.stream = [[560, 1240, 760], [640, 1290, 900], [520, 1335, 700]].map(([a, y, b], i) => mk([[a, y, .5], [b, y + 3, .2]], { w: 4, tone: .55, dry: .7, prof: 'tip', seed: 90 + i }));
  S.boat = [mk([[690, 1268, .6], [740, 1282, 1], [800, 1266, .5]], { w: 9, tone: .9, dry: .3, wet: .3, prof: 'lens', seed: 95 }), mk([[722, 1268], [740, 1250], [762, 1266]], { w: 5, tone: .8, dry: .4, prof: 'tip', seed: 96 })];
  // cảnh 8: ba vết mực đi xa
  const O = [300, 360];
  S.paths = [[790, 560], [290, 900], [730, 1170]].map(([x, y], i) => mk([[O[0], O[1], 1], [lerp(O[0], x, .5) + (i === 1 ? -60 : 60), lerp(O[1], y, .5), .8], [x, y, .3]], { w: 7, tone: .7, dry: .7, wet: .1, prof: 'tip', seed: 100 + i }));
  M.jp = mountainLayer({ W, H, ridge: ridgeFn([[790, 190, 120]], 600, 21, 10), depth: 110, tone: .34, rim: .8, mist: .7, seed: 21, xmask: x => clamp(1 - Math.abs(x - 790) / 190) });
  S.pine = pineStrokes(300, 900, .85, 7);
  S.boat8 = [mk([[640, 1150, .6], [720, 1168, 1], [810, 1146, .5]], { w: 12, tone: .92, dry: .3, wet: .3, prof: 'lens', seed: 110 }),
    mk([[680, 1150], [700, 1118], [745, 1112], [768, 1146]], { w: 7, tone: .8, dry: .45, wet: .3, prof: 'press', seed: 111 }),
    mk([[825, 1132, .4], [880, 1176, 1]], { w: 4, tone: .8, dry: .5, prof: 'tip', seed: 112 })];
  EV = [{ t: 1.05, type: 'drop' }, { t: 6.3, type: 'seal' }, { t: 8.75, type: 'drop', v: .5 }, { t: 11.9, type: 'drop', v: .6 }, { t: 14.0, type: 'seal' },
    { t: 28.3, type: 'seal' }, { t: 38.15, type: 'seal' }, { t: 40.95, type: 'seal' }, { t: 43.15, type: 'seal' }, { t: 43.95, type: 'seal' }, { t: 45.35, type: 'drop' }, { t: 47.6, type: 'seal' }];
}

// ——— các cảnh: mỗi hàm vẽ vào bộ lớp L, trả về toạ độ giấy (giấy neo theo thế giới) ———
function sc1(L, t) {
  const pa = cam(L, 1 + .025 * seg(t, 0, 4.6), 540, 800);
  const k = ease(seg(t, 3.3, 4.3)); paintRange(L, M.far, 1, .9 * k);
  paintRange(L, M.mid, seg(t, 2.45, 3.25), 1, 540, 0, W);
  for (const s of S.midR) draw(L.ink, s, seg(t, 2.45, 3.2));
  paintRange(L, M.near, seg(t, 2.95, 3.8), 1, null, 0, W);
  draw(L.ink, S.nearR[0], seg(t, 2.95, 3.75));
  drawCun(L, S.nearC, seg(t, 3.6, 4.4));
  inkDrop(L, 540, S.dropY, t, .6, 1.05, 46, 5);
  return pa;
}
function sc1final(L) { L.xf(1, 0, 0); paintRange(L, M.far, 1, .9); paintRange(L, M.mid, 1, 1); for (const s of S.midR) draw(L.ink, s, 1); paintRange(L, M.near, 1, 1); draw(L.ink, S.nearR[0], 1); drawCun(L, S.nearC, 1); inkDrop(L, 540, S.dropY, 9, .6, 1.05, 46, 5); }
function sc2(L, t) {
  const pa = cam(L, 1 + .04 * seg(t, 4.2, 8.2), 540, 700);
  L.cw.drawImage(M.s2, 0, 0);
  glyph(L, '水', 540, 450, 290, seg(t, 4.85, 5.4));
  glyph(L, '墨', 540, 760, 290, seg(t, 5.3, 6.05));
  seal(L, 700, 900, 72, ease(seg(t, 6.3, 6.45)), 3);
  inscr(L, 'Thủy mặc', 540, 1020, 66, ease(seg(t, 6.0, 6.3)), 'center', 6.0, t);
  return pa;
}
function sc3(L, t) {
  const pa = cam(L, 1, 540, 960);
  draw(L.ink, S.line, seg(t, 7.95, 8.7));
  // Đường
  if (t > 8.75) blot(L.cw, 300, 1002, 34 * ease(seg(t, 8.75, 9.2)), .85, 0, .8, 3);
  glyph(L, '唐', 300, 560, 170, seg(t, 8.9, 9.5));
  paintRange(L, M.tang, seg(t, 9.0, 9.9), 1, 300, 100, 500);
  inscr(L, '618–907', 300, 1105, 64, ease(seg(t, 9.4, 9.7)), 'center', 9.4, t);
  // Tống: mốc đậm hơn, núi to hơn
  if (t > 11.9) { blot(L.cw, 760, 1002, 52 * ease(seg(t, 11.9, 12.4)), .9, 0, .8, 9); blot(L.cd, 760, 1002, 16 * ease(seg(t, 11.9, 12.2)), .9, 0, .8, 10); }
  glyph(L, '宋', 760, 370, 220, seg(t, 12.3, 13.0));
  paintRange(L, M.tong, seg(t, 12.4, 13.4), 1, 700, 420, 1080);
  for (const s of S.tongR) draw(L.ink, s, seg(t, 12.4, 13.3));
  drawCun(L, S.tongC, seg(t, 13.2, 14.4));
  inscr(L, '960–1279', 760, 1105, 64, ease(seg(t, 13.1, 13.4)), 'center', 13.1, t);
  seal(L, 900, 1150, 54, ease(seg(t, 14.0, 14.15)), 13);
  return pa;
}
const LABEL4 = [['Mực', 16.8], ['Nước', 17.5], ['Bút', 17.95], ['Giấy', 18.7]];
function sc4(L, t) {
  const pa = cam(L, 1 + .06 * ease(seg(t, 15.4, 23.6)), 540, 800);
  scroll(L, IMG['2592'], t, 15.45, 15.7, 540, 760, 4);
  // nhãn: từng chữ hiện đúng lúc lời đọc
  const c = L.cd; c.save(); c.font = 'italic 600 62px "Cormorant VN"';
  const sep = ' · ', ws = LABEL4.map(([w]) => c.measureText(w).width), sw = c.measureText(sep).width; c.restore();
  let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + sw * 3) / 2;
  LABEL4.forEach(([w, t0], i) => { inscr(L, (i ? sep : '') + w, x - (i ? sw : 0), 220, 62, ease(seg(t, t0, t0 + .25)), 'left', t0, t); x += ws[i] + sw; });
  drawSeq(L.ink, S.drop4, seg(t, 17.5, 18.0));
  if (t > 17.9) blot(L.cw, 202, PY + PH + 150, 16 * ease(seg(t, 17.9, 18.3)), .16, 0, .9, 4);
  drawSeq(L.ink, S.brush4, seg(t, 17.95, 18.6));
  return pa;
}
function sc5(L, t) {
  const pa = cam(L, 1, 540, 900);
  draw(L.ink, S.stalk, seg(t, 23.4, 24.15));
  S.joints.forEach((s, i) => draw(L.ink, s, seg(t, 23.6 + i * .14, 23.75 + i * .14)));
  draw(L.ink, S.ground5, seg(t, 24.0, 24.3));
  draw(L.ink, S.branch, seg(t, 24.15, 24.45));
  S.leafD.forEach((s, i) => draw(L.ink, s, seg(t, 24.45 + i * .1, 24.62 + i * .1)));
  S.leafP.forEach((s, i) => draw(L.ink, s, seg(t, 25.0 + i * .12, 25.2 + i * .12)));
  return pa;
}
function sc6(L, t) {
  const pa = cam(L, 1.08 - .08 * ease(seg(t, 25.6, 30.0)), 540, 760);
  S.edge6.forEach((s, i) => draw(L.ink, s, seg(t, 27.4 + i * .2, 27.8 + i * .2)));
  scroll(L, IMG['2593'], t, 25.6, 25.95, 540, 650, 6);
  inscr(L, 'Thần thái hơn chi tiết', 540, 220, 62, ease(seg(t, 27.0, 27.3)), 'center', 27.0, t);
  seal(L, 870, PY + PH + 90, 58, ease(seg(t, 28.3, 28.45)), 23);
  return pa;
}
function sc7(L, t) {
  const pa = cam(L, 1 + .03 * seg(t, 29.6, 38.9), 540, 900);
  paintRange(L, M.w2, 1, ease(seg(t, 30.2, 31.2)));
  paintRange(L, M.w1, seg(t, 30.5, 31.9), 1, null, 0, 640);
  draw(L.ink, S.w1R[0], seg(t, 30.5, 31.8));
  drawCun(L, S.w1C, seg(t, 31.7, 32.9));
  S.stream.forEach((s, i) => draw(L.ink, s, seg(t, 32.6 + i * .15, 32.9 + i * .15)));
  drawSeq(L.ink, S.boat, seg(t, 33.0, 33.5));
  inscr(L, 'Vương Duy · đời Đường', 90, 300, 54, ease(seg(t, 30.4, 30.7)), 'left', 30.4, t);
  inscr(L, 'Tô Thức · đời Tống', 90, 375, 54, ease(seg(t, 34.15, 34.45)), 'left', 34.15, t);
  // 诗中有画 · 画中有诗: hai cột dọc, đọc từ phải sang trái
  '诗中有画'.split('').forEach((ch, i) => glyph(L, ch, 830, 330 + i * 135, 120, seg(t, 36.34 + i * .24, 36.6 + i * .24)));
  '画中有诗'.split('').forEach((ch, i) => glyph(L, ch, 680, 330 + i * 135, 120, seg(t, 37.56 + i * .2, 37.8 + i * .2)));
  seal(L, 572, 800, 52, ease(seg(t, 38.15, 38.3)), 31);
  return pa;
}
function sc8(L, t) {
  const pa = cam(L, 1, 540, 900);
  if (t > 38.85) blot(L.cw, 300, 360, 26 * ease(seg(t, 38.85, 39.3)), .85, 0, .9, 41);
  // Nhật Bản
  draw(L.ink, S.paths[0], seg(t, 39.2, 40.3));
  if (t > 40.3) wash(L, 790, 520, 150 * ease(seg(t, 40.3, 41.0)), .055, 42);
  paintRange(L, M.jp, seg(t, 40.4, 41.0), 1, 790, 590, 990);
  inscr(L, 'Nhật Bản', 790, 690, 58, ease(seg(t, 40.35, 40.6)), 'center', 40.35, t);
  inscr(L, 'suiboku-ga', 790, 760, 54, ease(seg(t, 41.1, 41.35)), 'center', 41.1, t);
  '水墨画'.split('').forEach((ch, i) => glyph(L, ch, 990, 330 + i * 95, 80, seg(t, 41.4 + i * .25, 41.65 + i * .25)));
  seal(L, 920, 650, 44, ease(seg(t, 40.95, 41.05)), 43);
  // Hàn Quốc
  draw(L.ink, S.paths[1], seg(t, 41.9, 42.75));
  if (t > 42.7) wash(L, 300, 800, 150 * ease(seg(t, 42.7, 43.3)), .055, 44);
  drawSeq(L.ink, S.pine, seg(t, 42.75, 43.5));
  inscr(L, 'Hàn Quốc', 300, 990, 58, ease(seg(t, 42.75, 43.0)), 'center', 42.75, t);
  seal(L, 420, 950, 44, ease(seg(t, 43.15, 43.25)), 45);
  // Việt Nam
  draw(L.ink, S.paths[2], seg(t, 42.9, 43.55));
  if (t > 43.5) wash(L, 730, 1160, 140 * ease(seg(t, 43.5, 44.1)), .055, 46);
  drawSeq(L.ink, S.boat8, seg(t, 43.55, 44.1));
  ripple(L.ink, 720, 1185, 60 * ease(seg(t, 43.8, 44.4)), .6 * (1 - .5 * seg(t, 44.2, 44.9)), 3, .18, 3);
  inscr(L, 'Việt Nam', 730, 1290, 58, ease(seg(t, 43.58, 43.83)), 'center', 43.58, t);
  seal(L, 850, 1250, 44, ease(seg(t, 43.95, 44.05)), 47);
  return pa;
}
function sc9(L, t) {
  const pa = cam(L, 1 + .02 * seg(t, 44, 49.2), 540, 820);
  inkDrop(L, 540, 820, t, 44.95, 45.35, 30, 9);
  seal(L, 840, 1250, 50, ease(seg(t, 47.6, 47.75)), 53);
  return pa;
}
const SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9];

function paint(L, k, t) { L.clear(); const pa = SCENES[k](L, t); caption(L, t); return pa; }

function renderThumb(g) {
  A.clear(); sc1final(A);
  A.xf(1, 0, 0);
  glyph(A, '水', 880, 250, 200, 1); glyph(A, '墨', 880, 470, 200, 1);
  seal(A, 820, 610, 66, 1, 3);
  inscr(A, 'Lịch sử', 540, 1470, 124, 1);
  inscr(A, 'tranh thủy mặc', 540, 1610, 124, 1);
  A.cc.save(); A.cc.fillStyle = `rgb(${VERM})`; A.cc.globalAlpha = .9; A.cc.fillRect(320, 1385, 22, 22); A.cc.restore();
  comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .25 });
  g.drawImage(out, 0, 0);
}

export function render(g, t) {
  if (THUMB) return renderThumb(g);
  let k = 0; while (k < CUTS.length && t >= CUTS[k] + BL1) k++;
  const c = CUTS[k];
  if (c !== undefined && t >= c - BL0) {      // vết mực loang: cảnh sau mọc trong một giọt mực có viền nước
    const pa = paint(A, k, t), pb = paint(B, k + 1, t), u = ease(seg(t, c - BL0, c + BL1));
    const [bx, by] = BLOOM_AT[k];
    comp(A, B, { paper: pa, paperB: pb, bleed: 5, bleedB: 5, trans: [bx, by, 20 + 3300 * u, 1], vig: .25 });
  } else {
    const pa = paint(A, k, t);
    comp(A, null, { paper: pa, bleed: 5, rim: .8, vig: .25 });
  }
  g.drawImage(out, 0, 0);
}

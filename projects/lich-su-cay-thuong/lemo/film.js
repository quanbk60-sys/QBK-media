// Lịch sử ra đời của cây thương · Chinese Ink Wash (Lemo-Opuscar ink-wash), 9:16. QBK viết cho phim này.
// Cấu trúc "một nét mực đi qua thời gian": mỗi cảnh là một trang giấy, cảnh sau mọc trong vết mực loang của cảnh trước;
// mở bằng một nét mực thành cây thương, kết bằng cùng nét mực đó. Son chỉ dùng cho ấn và tua thương.
import { mk, draw, drawSeq, mass, blot } from './ink.js';
import { makeComp, layerSet } from './comp.js';
import { mountainLayer, ridgeFn, ripple, reed } from './land.js';
import { mulberry, vnoise, clamp, lerp } from '/core/lib.js';
import { CAPS } from './caps.js';
import { Dw, VERM, shaft, woodSpear, stonePoint, binding, leafBlade, ge, initGe, axe, dagger, crossbow, hoplon, helmet, musket, bayonet, tassel } from './draw.js';

export const W = 1080, H = 1920;
export const DUR = 118.4;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = u => u * u * (3 - 2 * u);

// cảnh đổi ở đầu câu đầu của mỗi đoạn (captions-audio.json)
const CUTS = [6.91, 23.65, 36.44, 47.44, 56.95, 67.29, 75.76, 89.54, 93.81, 103.2, 110.24];
const BL0 = .35, BL1 = .6;
const BLOOM_AT = [[540, 900], [540, 700], [400, 760], [540, 800], [540, 900], [540, 700], [540, 760], [540, 800], [540, 800], [540, 700], [540, 900]];

export let EV = [];
let out, comp, A, B, scratch, THUMB = false;
const M = {}, S = {};
const GC = new Map();

// ——— tiện ích chung (theo mẫu tranh thủy mặc) ———
function glyphCanvas(ch, size) {
  const k = ch + size; if (GC.has(k)) return GC.get(k);
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 1.3);
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${size}px "MaShan"`; x.fillText(ch, c.width / 2, c.height / 2 + size * .04);
  GC.set(k, c); return c;
}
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
  let size = 56; const y0 = 1500;
  const c0 = L.cd; c0.save(); c0.setTransform(1, 0, 0, 1, 0, 0); c0.font = `italic 600 ${size}px "Cormorant VN"`;
  const wmax = Math.max(...lines.map(l => c0.measureText(l).width)); c0.restore();
  if (wmax > 920) size = Math.floor(size * 920 / wmax);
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
function camTo(L, s, cx, cy, fx, fy) { const tx = fx - s * cx, ty = fy - s * cy; L.xf(s, tx, ty); return [-tx, -ty, s]; }   // điểm (cx,cy) của tranh nằm ở (fx,fy) trên màn hình
// vòng mực khoanh một chi tiết
function ring(L, x, y, r, p, seed) { if (p <= 0) return; const P = []; for (let i = 0; i <= 26; i++) { const a = -1.2 + i / 26 * 5.9; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .8]); } if (!S['ring' + seed]) S['ring' + seed] = mk(P, { w: 7, tone: .8, dry: .55, wet: .3, prof: 'brush', seed }); draw(L.ink, S['ring' + seed], p); }
// thước đo: nét ngang có hai đầu chặn
function ruler(L, x0, x1, y, p, a = 1, seed = 1) {
  const k = 'rul' + seed; if (!S[k]) S[k] = [mk([[x0, y, .8], [x1, y, .8]], { w: 4, tone: .8, dry: .55, prof: 'even', seed }), mk([[x0, y - 18], [x0, y + 18]], { w: 4, tone: .85, dry: .4, prof: 'even', seed: seed + 1 }), mk([[x1, y - 18], [x1, y + 18]], { w: 4, tone: .85, dry: .4, prof: 'even', seed: seed + 2 })];
  drawSeq(L.ink, S[k], p, a);
}
// cây thương hoàn chỉnh (cán gỗ + mũi lá + tua đỏ), trục +x, gốc ở 0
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

export async function init(g, qs) {
  THUMB = qs && qs.get('thumb') === '1';
  out = document.createElement('canvas'); out.width = W; out.height = H; comp = makeComp(out);
  A = layerSet(W, H); B = layerSet(W, H); scratch = document.createElement('canvas');
  // 1 · nét mực mở đầu → cây thương
  S.open = mk([[150, 1330, .5], [400, 1000, 1], [700, 640, .9], [900, 400, .3]], { w: 26, tone: .9, darkDir: [1, 1], side: .8, dry: .5, wet: .35, prof: 'brush', seed: 11 });
  S.q1 = makeQiang(12, 760, 12);
  M.s1 = mountainLayer({ W, H, ridge: ridgeFn([[250, 160, 220], [820, 230, 260]], 1360, 3, 18), depth: 160, tone: .16, rim: .5, mist: 1.1, seed: 3 });
  // 2 · Schöningen: hồ, lau sậy, núi xa; ba cây giáo gỗ
  M.s2far = mountainLayer({ W, H, ridge: ridgeFn([[200, 160, 260], [700, 200, 300], [1000, 120, 200]], 700, 21, 18), depth: 220, tone: .2, rim: .5, mist: 1.1, seed: 21 });
  S.shore = [mk([[0, 1180, .4], [300, 1168, 1], [700, 1186, .8], [1080, 1172, .4]], { w: 20, tone: .5, dry: .75, wet: .2, prof: 'tip', seed: 22 }),
    mk([[60, 1230, .3], [500, 1236, .8], [1000, 1226, .3]], { w: 12, tone: .4, dry: .8, prof: 'tip', seed: 23 })];
  S.water2 = [[180, 860, 420], [560, 900, 860], [300, 960, 640], [700, 1010, 980]].map(([a, y, b], i) => mk([[a, y, .4], [b, y + 2, .2]], { w: 4, tone: .4, dry: .75, prof: 'tip', seed: 24 + i }));
  S.grass = []; { const R = mulberry(9); for (let i = 0; i < 16; i++) { const x = 30 + i * 68 + R() * 30, y = 1186 + R() * 50; for (let k = 0; k < 4; k++) { const h = 50 + R() * 70, lean = (k - 1.5) * 12 + (R() - .5) * 10; S.grass.push(mk([[x + k * 5, y, .8], [x + k * 5 + lean * .4, y - h * .55], [x + k * 5 + lean, y - h, .2]], { w: 4, tone: .55, dry: .45, wet: .3, prof: 'tip', seed: 300 + i * 4 + k })); } } }
  S.sp2 = [woodSpear(31, 900, 14), woodSpear(32, 820, 12), woodSpear(33, 760, 11)];
  // 3 · Kathu Pan
  S.pt = stonePoint(41, 1.25);
  S.haft = new Dw(42); shaft(S.haft, -900, 860, 20, { tip: 0, butt: .06, grain: 7, knots: 2 });
  S.bind = new Dw(43); binding(S.bind, -110, 30, 30, 9, .85);
  S.ground3 = mk([[80, 1290, .4], [540, 1280, 1], [1000, 1294, .4]], { w: 18, tone: .55, dry: .78, prof: 'tip', seed: 44 });
  // 4 · nhà Thương: qua và mâu
  initGe(51, 1080); S.ge = ge(52, 1.05);
  S.maoShaft = new Dw(53); shaft(S.maoShaft, 0, 760, 13, { tip: 0, butt: .05, grain: 6, knots: 1 });
  S.mao = new Dw(54); leafBlade(S.mao, 0, 250, 40, { socket: 120, sockR: 15, bands: [.1, .25, .9], loop: true, waist: false });
  // 5 · Đông Sơn: hoa văn mặt trống mờ phía sau, mũi giáo đồng lớn, rìu, dao găm, nỏ
  S.ds = new Dw(61); leafBlade(S.ds, 0, 420, 72, { socket: 210, sockR: 26, bands: [.08, .22, .78, .92], pattern: true, waist: true });
  S.axe = axe(62, .95); S.dag = dagger(63, .8); S.xb = crossbow(64, .72);
  S.drum = new Dw(65);
  { const cx = 540, cy = 360, D = S.drum; D.b(cx, cy, 46, .5, { layer: 'dry' });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; D.m([[cx + Math.cos(a - .1) * 40, cy + Math.sin(a - .1) * 40], [cx + Math.cos(a) * 120, cy + Math.sin(a) * 120], [cx + Math.cos(a + .1) * 40, cy + Math.sin(a + .1) * 40]], .45, { jit: 1, w: 8 }); }
    for (const r of [150, 175, 260, 285]) D.s(Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 6.283; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .99, .9]; }), { w: 3, tone: .6, dry: .55, prof: 'even', nb: 4 }, 30);
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, x = cx + Math.cos(a) * 218, y = cy + Math.sin(a) * 218; D.s(Array.from({ length: 11 }, (_, k) => { const b = k / 10 * 6.283; return [x + Math.cos(b) * 15, y + Math.sin(b) * 15]; }), { w: 2.2, tone: .55, dry: .5, prof: 'even', nb: 3 }, 4); D.b(x, y, 3, .6, { layer: 'dry' }); }
  }
  // 6 · phalanx: hàng khiên + mũ + giáo dory; khối sarissa nhiều hàng
  S.ph = new Dw(71); S.phSp = new Dw(72);
  for (let i = 0; i < 6; i++) { const x = 130 + i * 150, y = 760; helmet(S.ph, x + 6, y - 120, 1.15, 80 + i); hoplon(S.ph, x, y, 98, 90 + i, i % 3); }
  for (let i = 0; i < 6; i++) { const x0 = 70 + i * 150, y0 = 700; S.phSp.s([[x0, y0, .9], [x0 + 300, y0 - 190, .9]], { w: 7, tone: .85, darkDir: [0, 1], side: .7, dry: .45, prof: 'even' }, 30); S.phSp.m([[x0 + 296, y0 - 182], [x0 + 350, y0 - 226], [x0 + 300, y0 - 200]], .7, { jit: .5, w: 8 }); }
  S.sar = new Dw(73);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) {
    const x0 = 60 + i * 34 + row * 40, y0 = 1260 - row * 40 - i * 4, ang = -.12 - row * .1, len = 820 - row * 60;
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    S.sar.s([[x0, y0, .8], [x1, y1, .9]], { w: 4, tone: .75 - row * .08, dry: .5, prof: 'even', nb: 5 }, 14);
    S.sar.m([[x1, y1 - 5], [x1 + Math.cos(ang) * 36, y1 + Math.sin(ang) * 36], [x1, y1 + 5]], .7 - row * .1, { jit: .4, w: 3 });
  }
  for (let i = 0; i < 7; i++) { const x = 60 + i * 34; S.sar.m([[x - 16, 1250], [x - 16, 1300], [x + 18, 1300], [x + 18, 1250]], .14, { jit: 2, w: 4 }); }
  // 7 · nhà Hán: giá binh khí năm chỗ, cây thương ở giữa đậm
  S.rack = new Dw(81);
  S.rack.s([[180, 1220, .8], [900, 1220, .8]], { w: 18, tone: .85, darkDir: [0, 1], side: .8, dry: .4, prof: 'even' });
  S.rack.s([[180, 560, .8], [900, 560, .8]], { w: 14, tone: .85, darkDir: [0, 1], side: .8, dry: .4, prof: 'even' });
  for (const x of [200, 880]) S.rack.s([[x, 520], [x, 1300]], { w: 20, tone: .9, darkDir: [1, 0], side: .8, dry: .4, prof: 'even' });
  S.rack.s([[150, 1300, .6], [930, 1300, .6]], { w: 22, tone: .6, dry: .8, prof: 'tip' });
  S.five = [300, 420, 540, 660, 780].map((x, i) => { const D = new Dw(82 + i); shaft(D, 0, 700, 8, { tip: 0, butt: .05, grain: 3, knots: 0 }); if (i === 2) leafBlade(D, 760, 150, 22, { socket: 60, sockR: 9, bands: [.3] }); else D.m([[700, -10], [700 + 120, i % 2 ? -26 : -6], [700 + 160, 0], [700 + 110, 14], [700, 10]], .3, { jit: 2 }); return D; });
  S.heads = [0, 1, 2].map(i => { const D = new Dw(90 + i); leafBlade(D, 0, [210, 180, 240][i], [34, 26, 40][i], { socket: 80, sockR: 13, bands: [.3, .8], loop: i === 0, waist: i === 2 }); return D; });
  // 8 · vua của trăm binh khí: cây thương lớn nằm ngang
  S.q8 = makeQiang(101, 700, 13);
  S.thrust = [0, 1, 2, 3].map(i => mk([[120, 935 + i * 22, .3], [520, 937 + i * 22, 1], [760, 936 + i * 22, .2]], { w: 3, tone: .6, dry: .85, prof: 'tip', seed: 110 + i }));
  // 9 · trường thương và hỏa mai: rừng cán thương đứng; khói súng
  S.pikes = new Dw(121);
  { const R = mulberry(5); for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) {
    const x = 330 + i * 46 + row * 10 + (R() - .5) * 8, yb = 1250 - row * 26, top = 300 + row * 20 + R() * 40, lean = (R() - .5) * 18;
    S.pikes.s([[x, yb, .8], [x + lean, top, .8]], { w: 5 - row * .4, tone: .9 - row * .1, dry: .5, prof: 'even', nb: 5 }, 10);
    S.pikes.m([[x + lean - 5, top + 4], [x + lean, top - 34], [x + lean + 5, top + 4]], .8 - row * .1, { jit: .3, w: 2 });
  } for (let i = 0; i < 9; i++) S.pikes.m([[320 + i * 46, 1180], [318 + i * 46, 1262], [352 + i * 46, 1262], [350 + i * 46, 1180]], .16, { jit: 3, w: 4 }); }
  S.mus9 = [musket(131, .55), musket(132, .55)];
  // 10 · súng và lưỡi lê ống cắm; hàng thương tan vào sương
  S.mus = musket(141, 1); S.bay = bayonet(142, 1);
  S.fade10 = new Dw(143); for (let i = 0; i < 14; i++) { const x = 80 + i * 66; S.fade10.s([[x, 1330, .8], [x + 6, 1040, .8]], { w: 4, tone: .7, dry: .55, prof: 'even', nb: 4 }, 10); S.fade10.m([[x + 2, 1046], [x + 6, 1012], [x + 10, 1046]], .6, { jit: .3, w: 2 }); }
  // 11 · sân tập võ: mái ngói cong, nền gạch, giá thương; cây thương múa
  S.roof = new Dw(151);
  S.roof.s([[40, 470, .6], [300, 430, 1], [780, 430, 1], [1040, 470, .6], [1070, 440, .4]], { w: 22, tone: .92, darkDir: [0, 1], side: .8, dry: .35, wet: .3, prof: 'press' });
  S.roof.m([[40, 470], [300, 430], [780, 430], [1040, 470], [1040, 300], [40, 300]], .2, { jit: 3, g: [0, 300, 0, 470, .5, 1.3] });
  for (let i = 0; i < 24; i++) { const x = 60 + i * 42; S.roof.s([[x, 310], [x + (x - 540) * .03, 455 - 30 * Math.cos((x - 540) / 600)]], { w: 6, tone: .7, dry: .55, prof: 'even', nb: 4 }, 6); }
  S.roof.s([[40, 300, .6], [1040, 300, .6]], { w: 16, tone: .9, dry: .4, prof: 'even' });
  for (let i = 0; i < 8; i++) { const y = 1080 + i * 30 + i * i * 3; S.roof.s([[0, y, .5], [1080, y, .5]], { w: 2.4, tone: .45, dry: .8, prof: 'tip', nb: 3 }, 6); }
  for (let i = -6; i <= 6; i++) S.roof.s([[540 + i * 50, 1080], [540 + i * 170, 1400]], { w: 2.2, tone: .4, dry: .8, prof: 'tip', nb: 3 }, 6);
  S.rack11 = new Dw(152);
  S.rack11.s([[860, 560], [860, 1120]], { w: 12, tone: .85, dry: .4, prof: 'even' }); S.rack11.s([[1040, 560], [1040, 1120]], { w: 12, tone: .85, dry: .4, prof: 'even' });
  S.rack11.s([[850, 640], [1050, 640]], { w: 10, tone: .85, dry: .4, prof: 'even' }); S.rack11.s([[850, 1040], [1050, 1040]], { w: 10, tone: .85, dry: .4, prof: 'even' });
  for (let i = 0; i < 4; i++) { const x = 885 + i * 45; S.rack11.s([[x, 1100, .8], [x, 530, .8]], { w: 5, tone: .8, dry: .5, prof: 'even' }); S.rack11.m([[x - 7, 532], [x, 470], [x + 7, 532]], .7, { jit: .3, w: 3 }); }
  S.q11 = makeQiang(161, 560, 10);
  S.arcs = [0, 1, 2].map(i => mk(Array.from({ length: 19 }, (_, k) => { const a = -2.6 + i * .5 + k / 18 * 2.4; return [470 + Math.cos(a) * (330 + i * 40), 820 + Math.sin(a) * (330 + i * 40) * .72, 1 - k / 18 * .7]; }), { w: 8, tone: .5, dry: .88, prof: 'tip', seed: 170 + i }));
  // 12 · nét mực kết: núi xa + một nét thương
  M.s12 = mountainLayer({ W, H, ridge: ridgeFn([[180, 220, 230], [560, 300, 280], [940, 200, 220]], 1120, 31, 20), depth: 260, tone: .2, rim: .55, mist: 1.1, seed: 31 });
  S.close = mk([[110, 1240, .5], [380, 960, 1], [680, 650, .9], [900, 430, .3]], { w: 26, tone: .9, darkDir: [1, 1], side: .8, dry: .5, wet: .35, prof: 'brush', seed: 181 });
  S.q12 = makeQiang(182, 720, 12);
  EV = [{ t: .9, type: 'seal' }, { t: 3.45, type: 'drop', v: .6 }, { t: 5.9, type: 'seal' }, { t: 10.6, type: 'seal' }, { t: 26.0, type: 'seal' },
    { t: 41.9, type: 'drop', v: .5 }, { t: 45.6, type: 'drop', v: .5 }, { t: 48.7, type: 'seal' }, { t: 53.5, type: 'drop', v: .6 },
    { t: 58.7, type: 'drop', v: .4 }, { t: 63.8, type: 'drop', v: .4 }, { t: 68.6, type: 'seal' }, { t: 79.3, type: 'seal' }, { t: 86.7, type: 'drop', v: .7 },
    { t: 92.1, type: 'drop', v: .4 }, { t: 94.6, type: 'drop', v: .6 }, { t: 106.8, type: 'drop', v: .5 }, { t: 108.4, type: 'drop', v: .5 }, { t: 115.4, type: 'seal' }];
}

// ——— các cảnh ———
function sc1(L, t) {      // 0–6.91: câu hỏi, chữ 槍, nét mực thành cây thương
  const pa = cam(L, 1 + .03 * seg(t, 0, 7.2), 540, 860);
  paintRange(L, M.s1, 1, .9 * ease(seg(t, 0, 1.2)));
  glyph(L, '槍', 860, 400, 230, seg(t, .2, .9));
  '百兵之王'.split('').forEach((ch, i) => glyph(L, ch, 700, 330 + i * 92, 80, seg(t, 1.6 + i * .2, 1.85 + i * .2), .85));
  seal(L, 820, 560, 66, ease(seg(t, .9, 1.05)), 3);
  // nét mực chéo (gậy vót) → cây thương
  const k = 1 - ease(seg(t, 5.6, 6.2));
  draw(L.ink, S.open, seg(t, 3.45, 4.5), k);
  const ang = Math.atan2(400 - 1330, 900 - 150);
  if (t > 5.6) qiangWithTassel(L, S.q1, seg(t, 5.6, 6.6), 1, 150, 1330, ang, 760, t, 1);
  return pa;
}
function sc2(L, t) {      // 6.91–23.65: Schöningen
  // máy: toàn cảnh → đẩy vào mũi giáo (15.5–18.7) → lùi lại
  const zin = ease(seg(t, 15.4, 16.6)) * (1 - ease(seg(t, 18.6, 19.8)));
  const tip = [920, 1015];
  const s = 1 + .02 * seg(t, 6.6, 24) + 1.0 * zin, pa = camTo(L, s, lerp(540, tip[0], zin), lerp(900, tip[1], zin), 540, lerp(900, 820, zin));
  paintRange(L, M.s2far, seg(t, 6.6, 8.2), 1, 540, 0, W);
  drawSeq(L.ink, S.water2, seg(t, 7.6, 9.0), .8);
  drawSeq(L.ink, S.shore, seg(t, 8.0, 9.4));
  drawSeq(L.ink, S.grass, seg(t, 8.4, 9.6), .8);
  const lk2 = 1 - zin;
  lab(L, 'Schöningen · Đức', 540, 300, t, 10.5, 60, 'center', lk2);
  seal(L, 820, 330, 46, ease(seg(t, 10.6, 10.75)) * lk2, 21);
  // ba cây giáo gỗ nằm chéo trên bãi
  S.sp2[0].draw(L, seg(t, 12.2, 13.6), 1, [90, 1110, -.12, 1]);
  S.sp2[1].draw(L, seg(t, 12.6, 13.9), .85, [150, 1210, -.08, 1]);
  S.sp2[2].draw(L, seg(t, 13.0, 14.2), .7, [220, 1290, -.05, 1]);
  lab(L, 'khoảng 300.000 năm', 540, 380, t, 14.0, 56, 'center', lk2);
  ring(L, tip[0], tip[1] - 6, 70, seg(t, 16.7, 17.4) * (1 - seg(t, 18.5, 18.9)), 25);
  lab(L, 'Người cổ ở châu Âu', 540, 520, t, 19.0, 52, 'center', 1);
  lab(L, 'chưa rõ thuộc loài nào', 540, 585, t, 21.3, 46);
  return pa;
}
function sc3(L, t) {      // 23.65–36.44: Kathu Pan: mũi đá, cán là phỏng đoán
  const zin = ease(seg(t, 34.2, 35.2));
  const s = 1 + .02 * seg(t, 23.3, 36.8) + .7 * zin, pa = camTo(L, s, lerp(540, 450, zin), lerp(760, 760, zin), 540, 760);
  const px = 420, py = 760;
  S.pt.D.draw(L, seg(t, 23.7, 25.2), 1, [px, py, -.35, 1]);
  draw(L.ink, S.ground3, seg(t, 24.6, 25.2), 1 - ease(seg(t, 33.9, 34.4)));
  const lk3 = 1 - ease(seg(t, 33.9, 34.4));
  lab(L, 'Kathu Pan · Nam Phi', 540, 300, t, 25.8, 60, 'center', lk3);
  seal(L, 860, 330, 46, ease(seg(t, 26.0, 26.15)) * lk3, 31);
  // cán: nét nhạt, vẽ như phác thảo (chưa tìm thấy cán)
  const haftA = .55 * (1 - .75 * ease(seg(t, 32.6, 33.6)));
  S.haft.draw(L, seg(t, 27.4, 28.8), haftA, [px, py, -.35, 1]);
  S.bind.draw(L, seg(t, 28.4, 29.2), haftA * 1.3, [px, py, -.35, 1]);
  lab(L, 'khoảng 500.000 năm', 540, 380, t, 29.1, 56, 'center', lk3);
  lab(L, 'tuổi chính xác: còn tranh cãi', 540, 1090, t, 30.2, 46, 'center', lk3);
  lab(L, 'cán: minh họa, chưa tìm thấy', 540, 1160, t, 32.5, 46, 'center', lk3);
  ring(L, px + 12, py + 2, 70, seg(t, 35.4, 36.1), 35);
  return pa;
}
function sc4(L, t) {      // 36.44–47.44: đúc đồng, qua và mâu nhà Thương
  const pa = cam(L, 1 + .03 * seg(t, 36, 47.8), 540, 800);
  glyph(L, '商', 620, 250, 130, seg(t, 40.7, 41.3));
  lab(L, 'Nhà Thương', 620, 360, t, 40.8, 50);
  seal(L, 700, 190, 40, ease(seg(t, 41.9, 42.0)), 41);
  // mở cảnh: giọt đồng (mực đậm) rơi, loang thành lưỡi
  if (t > 36.6) wash(L, 360, 420, 140 * ease(seg(t, 36.6, 37.6)), .05, 3);
  // qua: cán dọc x=330, lưỡi ngang ở trên
  S.ge.draw(L, seg(t, 37.0, 39.6), 1, [330, 420, 0, 1]);
  glyph(L, '戈', 600, 640, 120, seg(t, 41.8, 42.3));
  lab(L, 'qua', 600, 760, t, 41.9, 54);
  // mâu: cán dọc bên phải, mũi lên trên
  S.maoShaft.draw(L, seg(t, 45.5, 46.2), 1, [900, 1330, -Math.PI / 2, 1]);
  S.mao.draw(L, seg(t, 45.6, 46.5), 1, [900, 570 - 120 + 120, -Math.PI / 2, 1]);
  glyph(L, '矛', 600, 940, 120, seg(t, 45.7, 46.2));
  lab(L, 'mâu', 600, 1060, t, 45.8, 54);
  if (t > 46.6) drawSeq(L.ink, [S.thrust[0], S.thrust[1]], seg(t, 46.6, 47.1), .6 * (1 - seg(t, 47.2, 47.6)));
  return pa;
}
function sc5(L, t) {      // 47.44–56.95: Đông Sơn
  const pa = cam(L, 1 + .03 * seg(t, 47, 57.3), 540, 760);
  S.drum.draw(L, seg(t, 47.5, 49.5), .45);
  lab(L, 'Đông Sơn · Việt Nam', 540, 720, t, 48.6, 60);
  seal(L, 860, 740, 46, ease(seg(t, 48.7, 48.85)), 51);
  lab(L, 'khoảng 500 năm TCN', 540, 790, t, 50.7, 52);
  S.ds.draw(L, seg(t, 52.4, 54.2), 1, [270, 1010, -.08, 1]);
  lab(L, 'mũi giáo đồng', 860, 1070, t, 53.5, 46);
  S.axe.draw(L, seg(t, 54.7, 55.3), 1, [130, 1340, -1.2, .7]);
  S.dag.draw(L, seg(t, 55.1, 55.7), 1, [420, 1250, -.3, .9]);
  S.xb.draw(L, seg(t, 55.6, 56.4), 1, [800, 1260, -.2, .95]);
  return pa;
}
function sc6(L, t) {      // 56.95–67.29: phalanx, dory, sarissa
  const pa = cam(L, 1 + .03 * seg(t, 56.6, 67.6), 540, 900);
  lab(L, 'Hy Lạp · phalanx', 540, 310, t, 57.5, 58);
  S.ph.draw(L, seg(t, 57.4, 59.6), 1);
  S.phSp.draw(L, seg(t, 59.5, 60.6), 1);
  ruler(L, 520, 860, 470, seg(t, 61.0, 61.5), 1, 61);
  lab(L, 'dory · 2–3 m', 690, 445, t, 61.1, 46);
  // sarissa phía dưới
  S.sar.draw(L, seg(t, 62.7, 64.8), 1);
  lab(L, 'Macedonia · sarissa', 300, 980, t, 62.8, 50, 'left');
  ruler(L, 140, 960, 1360, seg(t, 64.0, 64.8), 1, 64);
  lab(L, '5–7 m', 550, 1340, t, 64.1, 46);
  return pa;
}
function sc7(L, t) {      // 67.29–75.76: Hán
  const pa = cam(L, 1 + .03 * seg(t, 67, 76.1), 540, 860);
  glyph(L, '漢', 540, 330, 160, seg(t, 67.4, 68.0));
  seal(L, 660, 380, 44, ease(seg(t, 68.6, 68.75)), 71);
  lab(L, 'Thời Hán', 540, 470, t, 67.6, 54);
  const fade = 1 - ease(seg(t, 70.6, 71.3));
  if (fade > 0) {
    S.rack.draw(L, seg(t, 68.0, 69.0), fade);
    S.five.forEach((D, i) => D.draw(L, seg(t, 69.3 + i * .25, 69.9 + i * .25), (i === 2 ? 1 : .45) * fade, [300 + i * 120, 1240, -Math.PI / 2, 1]));
  }
  // ba mũi: mâu · thương · giáo
  if (t > 70.8) {
    const names = [['mâu', 71.0], ['thương', 71.6], ['giáo', 72.2]];
    S.heads.forEach((D, i) => { const x = 270 + i * 270; D.draw(L, seg(t, names[i][1], names[i][1] + .6), 1, [x, 1180, -Math.PI / 2, 1.3]); lab(L, names[i][0], x, 1360, t, names[i][1] + .2, 52); });
    lab(L, 'mỗi nơi, mỗi thời một tên', 540, 560, t, 73.7, 46);
  }
  return pa;
}
function sc8(L, t) {      // 75.76–89.54: "vua của trăm binh khí"
  const pa = cam(L, 1 + .03 * seg(t, 75.4, 89.9), 540, 800);
  const R0 = 780;
  ['百', '兵', '之', '王'].forEach((ch, i) => glyph(L, ch, R0, 330 + i * 150, 140, seg(t, 79.3 + i * .3, 79.6 + i * .3)));
  seal(L, R0 - 160, 870, 60, ease(seg(t, 80.7, 80.85)), 81);
  glyph(L, '槍', 300, 480, 260, seg(t, 76.0, 76.8), .9);
  lab(L, 'lời người đời truyền lại', 300, 760, t, 81.0, 46);
  // cây thương lớn nằm ngang, đâm tới khi "mũi nhọn đâm thẳng"
  const th = ease(seg(t, 86.7, 86.95)) * (1 - ease(seg(t, 87.6, 88.4)) * .6);
  const x = 60 + 120 * th;
  qiangWithTassel(L, S.q8, seg(t, 85.0, 86.3), 1, x, 1060, 0, 700, t, 1);
  ruler(L, 70, 760, 1180, seg(t, 85.8, 86.5) * (1 - seg(t, 89, 89.4)), .8, 85);
  lab(L, 'giữ địch ở xa', 420, 1250, t, 85.9, 46);
  if (t > 86.7) drawSeq(L.ink, S.thrust.map(s => s), seg(t, 86.7, 87.0), .7 * (1 - seg(t, 87.3, 88)));
  return pa;
}
function sc9(L, t) {      // 89.54–93.81: trường thương cạnh hỏa mai
  const pa = cam(L, 1 + .04 * seg(t, 89.2, 94.2), 540, 800);
  S.pikes.draw(L, seg(t, 89.7, 91.6), 1);
  lab(L, 'trường thương', 540, 250, t, 91.0, 54);
  // hai cánh lính súng: súng chĩa ra, khói súng loang
  S.mus9[0].draw(L, seg(t, 92.0, 92.8), 1, [110, 1060, -.3, .55]);
  S.mus9[1].draw(L, seg(t, 92.0, 92.8), 1, [970, 1060, Math.PI + .3, .55]);
  if (t > 92.1) { const u = ease(seg(t, 92.1, 93.4)); wash(L, 230, 900, 120 * u, .05, 91, .6); wash(L, 850, 900, 120 * u, .05, 92, .6); }
  lab(L, 'hỏa mai', 200, 1210, t, 92.2, 50); lab(L, 'hỏa mai', 880, 1210, t, 92.2, 50);
  return pa;
}
function sc10(L, t) {     // 93.81–103.2: lưỡi lê ống cắm
  const pa = cam(L, 1 + .02 * seg(t, 93.5, 103.5), 540, 800);
  S.mus.draw(L, seg(t, 93.9, 95.0), 1, [345, 700, 0, .7]);
  const slide = 1 - ease(seg(t, 94.6, 95.4));
  const mx = 345 + 620 * .7;   // miệng nòng
  S.bay.draw(L, seg(t, 94.0, 94.6), 1, [mx - 7 + 200 * slide, 700 - 3, 0, .7]);
  lab(L, 'đầu thế kỷ XVIII', 540, 360, t, 96.1, 56);
  lab(L, 'lưỡi lê ống cắm', 540, 860, t, 97.1, 52);
  ring(L, mx - 20, 690, 100, seg(t, 97.2, 97.9), 105);
  // hàng trường thương tan vào sương
  S.fade10.draw(L, seg(t, 98.4, 99.6), 1 - .9 * ease(seg(t, 100.8, 102.6)));
  if (t > 100.8) wash(L, 540, 1180, 300 * ease(seg(t, 100.8, 102.4)), .04, 101, .4);
  return pa;
}
function sc11(L, t) {     // 103.2–110.24: sân tập võ, thương múa, tua đỏ
  const pa = cam(L, 1 + .03 * seg(t, 102.9, 110.6), 540, 800);
  S.roof.draw(L, seg(t, 103.3, 105.0), 1);
  S.rack11.draw(L, seg(t, 104.6, 105.6), 1);
  if (t > 104.7) for (let i = 0; i < 4; i++) tassel(L, 885 + i * 45, 532, 46 * ease(seg(t, 105.4, 105.9)), Math.PI / 2 + .2, t * 2 + i, .9, 20 + i);
  // thương múa: xoay quanh tâm, kèm nét vệt
  const u = seg(t, 106.0, 110.2), rot = -2.4 + 3.4 * ease(seg(t, 106.0, 107.6)) + 1.2 * Math.sin(seg(t, 107.6, 110.2) * 4) * seg(t, 107.6, 108.2);
  const cx = 470, cy = 820, Lq = 560 + 260;
  if (t > 105.9) {
    const x0 = cx - Math.cos(rot) * Lq * .45, y0 = cy - Math.sin(rot) * Lq * .45 * .9;
    qiangWithTassel(L, S.q11, seg(t, 105.9, 106.6), 1, x0, y0, rot, 560, t * 1.6, 1);
    S.arcs.forEach((s, i) => draw(L.ink, s, seg(t, 106.5 + i * .25, 107.4 + i * .25), .7 * (1 - seg(t, 108.4, 109.4))));
    // mũi sáng: một chấm giấy trắng lóe ở đầu mũi
    if (t > 108.3 && t < 109.4) { const k = Math.sin(Math.PI * seg(t, 108.3, 109.4)); const tx = x0 + Math.cos(rot) * (560 + 250), ty = y0 + Math.sin(rot) * (560 + 250); for (const c of [L.cw, L.cd]) { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = k; c.beginPath(); c.arc(tx, ty, 18 * k, 0, 7); c.fill(); c.restore(); } }
  }
  return pa;
}
function sc12(L, t) {     // 110.24–118.4: nét mực kết
  const pa = cam(L, 1 + .025 * seg(t, 110, 118.4), 540, 820);
  paintRange(L, M.s12, seg(t, 110.4, 112.0), 1, 540, 0, W);
  const k = 1 - ease(seg(t, 113.9, 114.6));
  draw(L.ink, S.close, seg(t, 113.4, 114.3), k);
  const ang = Math.atan2(430 - 1240, 900 - 110);
  if (t > 113.9) qiangWithTassel(L, S.q12, seg(t, 113.9, 115.0), 1, 110, 1240, ang, 720, t, 1);
  glyph(L, '槍', 880, 360, 200, seg(t, 114.6, 115.2));
  seal(L, 820, 520, 60, ease(seg(t, 115.4, 115.55)), 121);
  return pa;
}
const SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9, sc10, sc11, sc12];

function paint(L, k, t) { L.clear(); const pa = SCENES[k](L, t); caption(L, t); return pa; }

function renderThumb(g) {
  A.clear(); A.xf(1, 0, 0);
  paintRange(A, M.s12, 1, 1);
  const ang = Math.atan2(430 - 1240, 900 - 110);
  qiangWithTassel(A, S.q12, 1, 1, 110, 1240, ang, 720, 1.3, 1);
  glyph(A, '槍', 860, 330, 240, 1);
  '百兵之王'.split('').forEach((ch, i) => glyph(A, ch, 700, 270 + i * 92, 80, 1, .85));
  seal(A, 800, 520, 66, 1, 3);
  inscr(A, 'Lịch sử', 540, 1480, 120, 1);
  inscr(A, 'cây thương', 540, 1620, 130, 1);
  A.cc.save(); A.cc.fillStyle = `rgb(${VERM})`; A.cc.globalAlpha = .9; A.cc.fillRect(330, 1395, 22, 22); A.cc.restore();
  comp(A, null, { paper: [0, 0, 1], bleed: 5, rim: .8, vig: .25 });
  g.drawImage(out, 0, 0);
}

export function render(g, t) {
  if (THUMB) return renderThumb(g);
  let k = 0; while (k < CUTS.length && t >= CUTS[k] + BL1) k++;
  const c = CUTS[k];
  if (c !== undefined && t >= c - BL0) {
    const pa = paint(A, k, t), pb = paint(B, k + 1, t), u = ease(seg(t, c - BL0, c + BL1));
    const [bx, by] = BLOOM_AT[k];
    comp(A, B, { paper: pa, paperB: pb, bleed: 5, bleedB: 5, trans: [bx, by, 20 + 3300 * u, 1], vig: .25 });
  } else {
    const pa = paint(A, k, t);
    comp(A, null, { paper: pa, bleed: 5, rim: .8, vig: .25 });
  }
  g.drawImage(out, 0, 0);
}

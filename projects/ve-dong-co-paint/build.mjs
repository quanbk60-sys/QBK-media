// Video "Vẽ động cơ ô tô bằng chuột": phần mềm vẽ (QBK Paint, giao diện riêng), con trỏ vẽ mặt cắt động cơ 4 kỳ
// theo 5 bước (phác nét → đổ màu → tô khối → chi tiết & ghi chú → lưu PNG), rồi bức vẽ "nổ máy".
// Chạy:  node build.mjs                 → output/final.mp4 (+ audio)
//        node build.mjs --stills 3,12,20 → output/check-<t>.png (khung kiểm tra)
//        node build.mjs --thumb          → output/thumbnail.png
import fs from 'node:fs';
import path from 'node:path';
import {spawn, spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENGINE = path.resolve(HERE, '../../studio/engine');
const require = createRequire(path.join(ENGINE, 'package.json'));
const {createCanvas, GlobalFonts} = require('@napi-rs/canvas');
const {synth, SR, writeWav} = await import(pathToFileURL(path.join(ENGINE, 'lib/audio.mjs')).href);
GlobalFonts.registerFromPath(path.join(ENGINE, 'fonts/NotoSans.ttf'), 'Sans');
GlobalFonts.registerFromPath(path.join(ENGINE, 'fonts/Inter-Bold.otf'), 'QBKBold');
GlobalFonts.registerFromPath(path.join(ENGINE, 'fonts/InterDisplay-Black.otf'), 'QBKBlack');
const OUT = path.join(HERE, 'output');
fs.mkdirSync(OUT, {recursive: true});

// ---------------------------------------------------------------- math
const W = 1080, H = 1920, FPS = 30;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const backOut = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const D2R = Math.PI / 180;
const wrap180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const I = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [m[0]*n[0] + m[2]*n[1], m[1]*n[0] + m[3]*n[1], m[0]*n[2] + m[2]*n[3], m[1]*n[2] + m[3]*n[3], m[0]*n[4] + m[2]*n[5] + m[4], m[1]*n[4] + m[3]*n[5] + m[5]];
const Tm = (x, y) => [1, 0, 0, 1, x, y];
const Rm = r => [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
const rotAbout = (c, r) => mul(Tm(c[0], c[1]), mul(Rm(r), Tm(-c[0], -c[1])));
const ap = (m, p) => [m[0]*p[0] + m[2]*p[1] + m[4], m[1]*p[0] + m[3]*p[1] + m[5]];

const arcPts = (cx, cy, r, a0, a1, n = 24) => Array.from({length: n + 1}, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D2R; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const circ = (cx, cy, r) => arcPts(cx, cy, r, 0, 360, Math.max(16, Math.round(r * 1.2))).slice(0, -1);
const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const quad = (p0, c, p1, n = 8) => Array.from({length: n}, (_, i) => { const t = (i + 1) / n, u = 1 - t; return [u*u*p0[0] + 2*u*t*c[0] + t*t*p1[0], u*u*p0[1] + 2*u*t*c[1] + t*t*p1[1]]; });
const roundRectPts = (x, y, w, h, r) => [[x + r, y], [x + w - r, y], ...quad([x + w - r, y], [x + w, y], [x + w, y + r]),
  [x + w, y + h - r], ...quad([x + w, y + h - r], [x + w, y + h], [x + w - r, y + h]),
  [x + r, y + h], ...quad([x + r, y + h], [x, y + h], [x, y + h - r]),
  [x, y + r], ...quad([x, y + r], [x, y], [x + r, y]).slice(0, -1)];

function dens(pts, closed, step = 4) {
  const P = closed ? [...pts, pts[0]] : pts, out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const n = Math.max(1, Math.ceil(dist(P[i - 1], P[i]) / step));
    for (let k = 1; k <= n; k++) out.push([lerp(P[i - 1][0], P[i][0], k / n), lerp(P[i - 1][1], P[i][1], k / n)]);
  }
  return out;
}
function cumLen(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i - 1], pts[i])); return c; }
// mouse wobble: smooth perpendicular offset; periodic along closed outlines so they still close
function wob(pts, seed, amp, closed) {
  if (!amp || pts.length < 3) return pts;
  const c = cumLen(pts), L = c[c.length - 1] || 1, k1 = Math.max(1, Math.round(L / 95)), k2 = Math.max(1, Math.round(L / 37));
  const p1 = seed * 2.39, p2 = seed * 5.11, n = pts.length;
  return pts.map((p, i) => {
    let a = pts[i - 1], b = pts[i + 1];
    if (!a) a = closed ? pts[n - 2] : p; if (!b) b = closed ? pts[1] : p;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = c[i] / L * 2 * Math.PI;
    const o = amp * (0.62 * Math.sin(k1 * s + p1) + 0.38 * Math.sin(k2 * s + p2));
    return [p[0] - dy / l * o, p[1] + dx / l * o];
  });
}
function pointAt(pts, cum, d) {
  if (d <= 0) return pts[0];
  let lo = 0, hi = cum.length - 1;
  if (d >= cum[hi]) return pts[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; cum[m] <= d ? lo = m : hi = m; }
  const u = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
  return [lerp(pts[lo][0], pts[hi][0], u), lerp(pts[lo][1], pts[hi][1], u)];
}

// ---------------------------------------------------------------- layout (screen)
const WIN = {x: 24, y: 250, w: 1032, h: 1370};
const Y_MENU = 306, Y_RIB = 346, Y_WORK = 486, Y_STATUS = 1576, Y_END = 1620;
const CV = {x: 70, y: 520, w: 940, h: 1020};
const PAL = ['#1f1f24', '#4a4f57', '#6b7480', '#9aa3ad', '#c9d0d8', '#ffffff', '#efe9de', '#8a5a2b', '#e75a9a', '#7b3fb0',
  '#8b1e1e', '#d23a3a', '#c0532d', '#e0a526', '#f5c518', '#1f6f43', '#2f9e5b', '#4aa3df', '#bfe3f5', '#2747a8'];
const palPos = c => { const i = PAL.indexOf(c); if (i < 0) throw new Error('màu không có trong bảng: ' + c); return [600 + (i % 10) * 44 + 18, 360 + Math.floor(i / 10) * 44 + 18]; };
const TOOLS = {pencil: [73, 381], bucket: [129, 381], text: [185, 381], eraser: [73, 437], picker: [129, 437], zoom: [185, 437], brush: [265, 409], line: [345, 381], ellipse: [401, 381], rect: [457, 381], size: [401, 437]};
const toScreen = p => [p[0] + CV.x, p[1] + CV.y];
const INK = '#1f1f24';

// ---------------------------------------------------------------- engine geometry (canvas coords, θ = crank angle, 0 = TDC start of intake)
const C = [470, 860], R = 90, LROD = 300, PIN = 95, TH0 = 60;
function kin(thDeg) {
  const th = thDeg * D2R, P = [C[0] + R * Math.sin(th), C[1] - R * Math.cos(th)];
  const Wy = P[1] - Math.sqrt(LROD * LROD - (R * Math.sin(th)) ** 2);
  return {P, W: [C[0], Wy], phi: Math.atan2(-(P[0] - C[0]), P[1] - Wy)};
}
function mkValve(S, aDeg) {
  const a = aDeg * D2R, d = [Math.sin(a), Math.cos(a)], n = [Math.cos(a), -Math.sin(a)];
  const P0 = [S[0] - d[0] * 150, S[1] - d[1] * 150], cam = [P0[0] - d[0] * 30, P0[1] - d[1] * 30];
  return {d, n, P0, cam, ang0: Math.atan2(d[1], d[0]) / D2R, uv: (u, v) => [P0[0] + d[0] * u + n[0] * v, P0[1] + d[1] * u + n[1] * v]};
}
const VI = mkValve([385, 315.5], 12), VE = mkValve([555, 315.5], -12);
const camDelta = (th, off) => wrap180(th / 2 - off);
const lift = dl => Math.abs(dl) < 45 ? 22 * Math.cos(2 * dl * D2R) : 0;

const parts = {};
function part(id, z, tf = () => I) { parts[id] = {id, z, tf, items: []}; }
part('bg', 1); part('gas', 1.5); part('oil', 2);
part('crank', 3, th => rotAbout(C, th * D2R));
part('piston', 4, th => Tm(0, kin(th).W[1] - (C[1] - R - LROD)));
part('rod', 5, th => { const k = kin(th); return mul(Tm(k.W[0], k.W[1]), Rm(k.phi)); });
part('crankcase', 6); part('block', 7); part('jacket', 7.5); part('head', 8); part('ports', 8.5); part('cover', 9);
part('valveI', 10, th => { const l = lift(camDelta(th, 45)); return Tm(VI.d[0] * l, VI.d[1] * l); });
part('valveE', 10, th => { const l = lift(camDelta(th, 315)); return Tm(VE.d[0] * l, VE.d[1] * l); });
part('camI', 11, th => rotAbout(VI.cam, camDelta(th, 45) * D2R));
part('camE', 11, th => rotAbout(VE.cam, camDelta(th, 315) * D2R));
part('plug', 12); part('labels', 13);

const SK = [], FL = [], SH = [], DT = [], TX = [], LD = [];
let seed = 1;
function line(pid, pts, closed = true, o = {}) {
  const P = wob(dens(pts, closed), seed++, o.amp ?? 0.9, closed);
  const it = {k: 'line', pid, pts: P, cum: cumLen(P), w: o.w ?? 3.2, color: o.color ?? INK};
  parts[pid].items.push(it); (o.seq ?? SK).push(it); return it;
}
function fill(pid, pts, color, click) {
  const it = {k: 'fill', pid, pts, color, click: click ?? pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0])};
  it.maxR = Math.max(...pts.map(p => dist(p, it.click)));
  parts[pid].items.push(it); FL.push(it); return it;
}
function shade(pid, pts, w, color, clip, seq = SH) {
  const P = wob(dens(pts, false, 4), seed++, 0.6, false);
  const it = {k: 'shade', pid, pts: P, cum: cumLen(P), w, color, clip};
  parts[pid].items.push(it); seq.push(it); return it;
}
function dot(pid, c, r, color) { const it = {k: 'dot', pid, c, r, color}; parts[pid].items.push(it); DT.push(it); return it; }

// --- bg (cylinder + crankcase interior), oil
const BG = [[305, 298], [635, 298], [635, 720], [760, 862], [742, 998], [198, 998], [180, 862], [305, 720]];
const OIL = [[195, 975], [745, 975], [742, 998], [198, 998]];
// --- head
const HEAD = [[200, 150], [740, 150], [740, 335], [635, 335], [635, 330], [470, 300], [305, 330], [305, 335], [200, 335]];
line('head', HEAD);
const COVER = [[230, 150], [230, 100], ...quad([230, 100], [230, 70], [260, 70]), [680, 70], ...quad([680, 70], [710, 70], [710, 100]), [710, 150]];
line('cover', COVER);
const RUNNER = [[40, 198], [200, 210], [200, 262], [40, 262]], PORTI = [[200, 210], [290, 214], [352, 244], [420, 305], [352, 322], [330, 284], [290, 262], [200, 262]];
const MANI = RUNNER.map(([x, y]) => [940 - x, y]), PORTE = PORTI.map(([x, y]) => [940 - x, y]);
line('ports', RUNNER); line('ports', PORTI); line('ports', MANI); line('ports', PORTE);
// --- block, jackets, crankcase
const BL = [[230, 335], [305, 335], [305, 720], [230, 720]], BR = [[635, 335], [710, 335], [710, 720], [635, 720]];
line('block', BL); line('block', BR);
const JL = roundRectPts(248, 365, 39, 235, 12), JR = roundRectPts(653, 365, 39, 235, 12);
line('jacket', JL); line('jacket', JR);
const CASE = [[230, 720], [150, 860], [170, 1014], [770, 1014], [790, 860], [710, 720], [635, 720], [760, 862], [742, 998], [198, 998], [180, 862], [305, 720]];
line('crankcase', CASE);
line('oil', [[195, 975], [745, 975]], false);
// --- piston (local = θ 0, crown top y 375)
const PT = C[1] - R - LROD - PIN; // 375
const PISTON = [[308, PT], [632, PT], [632, PT + 140], [600, PT + 140], [600, PT + 50], [340, PT + 50], [340, PT + 140], [308, PT + 140]];
line('piston', PISTON);
for (const dy of [14, 28, 42]) line('piston', [[308, PT + dy], [632, PT + dy]], false, {w: 2.6});
// --- connecting rod (local: small end (0,0), big end (0,300))
const sA = Math.atan2(21.3, 11) / D2R, bA = Math.atan2(-36.2, 17) / D2R; // attach angles
const ROD = [[11, 21.3], [17, 263.8], ...arcPts(0, 300, 40, bA, 180 - bA, 30).slice(1, -1), [-17, 263.8], [-11, 21.3], ...arcPts(0, 0, 24, 180 - sA, 360 + sA, 26).slice(1, -1)];
line('rod', ROD);
line('rod', circ(0, 0, 11)); line('rod', circ(0, 300, 22));
line('rod', [[-40, 300], [-22, 300]], false, {w: 2.6}); line('rod', [[22, 300], [40, 300]], false, {w: 2.6});
// --- crankshaft (local = θ 0, pin at top)
const CRANK = [...arcPts(470, 770, 36, 180, 360, 14), [512, 845], ...arcPts(470, 860, 120, -5, 185, 40), [428, 845]];
line('crank', CRANK); line('crank', circ(470, 860, 30));
// --- valves + springs
const VPOLY = [[0, -18], [0, 18], [16, 18], [16, 4], [136, 4], [144, 33], [150, 33], [150, -33], [144, -33], [136, -4], [16, -4], [16, -18]];
const spring = V => Array.from({length: 11}, (_, k) => V.uv(24 + k * 6.6, k % 2 ? 15 : -15));
for (const [pid, V] of [['valveI', VI], ['valveE', VE]]) line(pid, VPOLY.map(([u, v]) => V.uv(u, v)));
const SPI = line('valveI', spring(VI), false, {w: 2.4, amp: 0}), SPE = line('valveE', spring(VE), false, {w: 2.4, amp: 0});
// --- cams
const camPoly = V => Array.from({length: 90}, (_, i) => { const psi = i * 4, rel = wrap180(psi - V.ang0), r = Math.abs(rel) < 45 ? 30 + 22 * Math.cos(2 * rel * D2R) : 30; return [V.cam[0] + r * Math.cos(psi * D2R), V.cam[1] + r * Math.sin(psi * D2R)]; });
const CAMI = camPoly(VI), CAME = camPoly(VE);
line('camI', CAMI); line('camE', CAME); line('camI', circ(...VI.cam, 9)); line('camE', circ(...VE.cam, 9));
// --- spark plug
const P_TERM = rectPts(463, 46, 14, 16), P_INS = rectPts(455, 62, 30, 88), P_HEX = rectPts(444, 150, 52, 28), P_BODY = rectPts(455, 178, 30, 122);
for (const p of [P_TERM, P_INS, P_HEX, P_BODY]) line('plug', p);
for (const y of [84, 104, 124]) line('plug', [[455, y], [485, y]], false, {w: 2.4});
for (const y of [200, 222, 244, 266]) line('plug', [[455, y], [485, y + 7]], false, {w: 2.2});
line('plug', [[466, 300], [466, 310], [474, 310], [474, 300]], false, {w: 2.6}); line('plug', [[482, 300], [482, 318], [466, 318]], false, {w: 2.6});

// fills (sequence sorted by colour later; within a part, definition order = paint order)
fill('bg', BG, '#efe9de', [470, 365]);
fill('oil', OIL, '#e0a526', [470, 988]);
const CRANKF = fill('crank', CRANK, '#4a4f57', [470, 940]); fill('crank', circ(470, 860, 30), '#9aa3ad', [470, 860]);
const PISTF = fill('piston', PISTON, '#c9d0d8', [470, PT + 22]);
const RODF = fill('rod', ROD, '#6b7480', [0, 150]); fill('rod', circ(0, 0, 11), '#efe9de', [0, 0]); fill('rod', circ(0, 300, 22), '#4a4f57', [0, 300]);
const CASEF = fill('crankcase', CASE, '#9aa3ad', [170, 900]);
const BLF = fill('block', BL, '#9aa3ad', [267, 680]), BRF = fill('block', BR, '#9aa3ad', [673, 680]);
fill('jacket', JL, '#4aa3df', [267, 480]); fill('jacket', JR, '#4aa3df', [673, 480]);
const HEADF = fill('head', HEAD, '#9aa3ad', [260, 300]);
const RUNF = fill('ports', RUNNER, '#bfe3f5', [120, 235]); fill('ports', PORTI, '#bfe3f5', [300, 240]);
const MANF = fill('ports', MANI, '#c0532d', [820, 235]); fill('ports', PORTE, '#c0532d', [640, 240]);
const COVF = fill('cover', COVER, '#d23a3a', [270, 100]);
fill('valveI', VPOLY.map(([u, v]) => VI.uv(u, v)), '#c9d0d8', VI.uv(8, 0)); fill('valveE', VPOLY.map(([u, v]) => VE.uv(u, v)), '#c9d0d8', VE.uv(8, 0));
fill('camI', CAMI, '#4a4f57', [VI.cam[0] - 18, VI.cam[1] - 14]); fill('camE', CAME, '#4a4f57', [VE.cam[0] + 18, VE.cam[1] - 14]);
fill('camI', circ(...VI.cam, 9), '#9aa3ad', VI.cam); fill('camE', circ(...VE.cam, 9), '#9aa3ad', VE.cam);
fill('plug', P_TERM, '#4a4f57'); fill('plug', P_INS, '#efe9de'); fill('plug', P_HEX, '#9aa3ad'); fill('plug', P_BODY, '#6b7480');

// shading (brush), light from top-left
shade('head', [[212, 161], [728, 161]], 12, '#c9d0d8', HEADF);
shade('block', [[238, 345], [238, 712]], 10, '#c9d0d8', BLF); shade('block', [[642, 345], [642, 712]], 10, '#c9d0d8', BRF);
shade('piston', [[316, PT + 7], [624, PT + 7]], 8, '#ffffff', PISTF);
shade('head', [[208, 327], [300, 327]], 12, '#6b7480', HEADF); shade('head', [[640, 327], [732, 327]], 12, '#6b7480', HEADF);
shade('block', [[298, 345], [298, 712]], 10, '#6b7480', BLF); shade('block', [[703, 345], [703, 712]], 10, '#6b7480', BRF);
shade('crank', arcPts(470, 860, 104, 18, 162, 30), 12, '#6b7480', CRANKF);
shade('crankcase', [[200, 1007], [740, 1007]], 10, '#6b7480', CASEF);
shade('piston', [[621, PT + 48], [621, PT + 134]], 12, '#9aa3ad', PISTF); shade('rod', [[-6, 40], [-9, 250]], 7, '#9aa3ad', RODF);
shade('cover', [[262, 80], [680, 80]], 10, '#e75a9a', COVF);
shade('cover', [[236, 142], [704, 142]], 10, '#8b1e1e', COVF); shade('ports', [[748, 254], [895, 254]], 10, '#8b1e1e', MANF);
shade('ports', [[48, 210], [192, 216]], 6, '#ffffff', RUNF);
shade('jacket', [[256, 380], [256, 586]], 6, '#bfe3f5', {pts: JL}); shade('jacket', [[661, 380], [661, 586]], 6, '#bfe3f5', {pts: JR});

// details: springs, flow arrows, bolts
const DSEQ = [];
shade('valveI', SPI.pts, 5, '#f5c518', null, DSEQ); shade('valveE', SPE.pts, 5, '#f5c518', null, DSEQ);
shade('ports', [[60, 236], [168, 236]], 6, '#2747a8', null, DSEQ); shade('ports', [[148, 222], [172, 236], [148, 250]], 6, '#2747a8', null, DSEQ);
shade('ports', [[772, 236], [880, 236]], 6, '#f5c518', null, DSEQ); shade('ports', [[858, 222], [882, 236], [858, 250]], 6, '#f5c518', null, DSEQ);
for (const c of [[222, 312], [718, 312]]) dot('head', c, 9, '#4a4f57');
for (const c of [[252, 132], [688, 132]]) dot('cover', c, 8, '#4a4f57');
dot('crank', [470, 860], 7, INK);

// labels (text tool) + leaders (line tool). Leader end = point on a (moving) part, in that part's local coords
const mctx = createCanvas(10, 10).getContext('2d');
const LFONT = '26px QBKBold', LSIZE = 26, LLH = 31;
const tw = s => { mctx.font = LFONT; return mctx.measureText(s).width; };
function label(lines, x, y, align, to) {
  const w = Math.max(...lines.map(tw)), X = align === 'right' ? x - w : x;
  const it = {k: 'text', pid: 'labels', lines, x: X, y, w, h: LLH * (lines.length - 1) + LSIZE, chars: lines.join('').length};
  parts.labels.items.push(it); TX.push(it);
  if (to) {
    const from = align === 'right' ? [X - 8, y - 9] : [X + w + 8, y - 9];
    const ld = {k: 'leader', pid: 'labels', from, to}; parts.labels.items.push(ld); LD.push(ld);
  }
}
label(['TRỤC CAM'], 16, 52, 'left', {pid: 'camI', p: [VI.cam[0] - 16, VI.cam[1] - 20]});
label(['BUGI'], 506, 50, 'left', null);
label(['XU-PÁP NẠP'], 16, 312, 'left', {pid: 'valveI', p: VI.uv(66, 0)});
label(['XU-PÁP XẢ'], 924, 312, 'right', {pid: 'valveE', p: VE.uv(66, 0)});
label(['PISTON'], 16, 470, 'left', {pid: 'piston', p: [332, PT + 21]});
label(['THANH', 'TRUYỀN'], 924, 600, 'right', {pid: 'rod', p: [0, 150]});
label(['TRỤC', 'KHUỶU'], 16, 790, 'left', {pid: 'crank', p: [442, 860]});

// ---------------------------------------------------------------- timeline
const motion = [], clicks = [], toolCh = [{t: -1, v: 'pencil'}], colorCh = [{t: -1, v: INK}], sfx = [], steps = [];
let T = 0, cur = [860, 1780], tool = 'pencil', color = INK;
function moveTo(p, dur) {
  const d = dist(cur, p); dur ??= clamp(0.05 + d / 4600, 0.06, 0.24);
  if (d < 1) return;
  const a = cur, b = p, bend = (seed++ % 2 ? 1 : -1) * Math.min(40, d * 0.08);
  const nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1);
  motion.push({t0: T, t1: T + dur, down: false, at: u => { const e = ease(u), s = Math.sin(Math.PI * e) * bend; return [lerp(a[0], b[0], e) + nx * s, lerp(a[1], b[1], e) + ny * s]; }});
  T += dur; cur = p;
}
function click(p, gain = 0.32) { moveTo(p); clicks.push({t: T, p}); sfx.push({kind: 'tap', t: T, gain}); T += 0.07; }
function useTool(name) { if (tool === name) return; click(TOOLS[name]); toolCh.push({t: T - 0.07, v: name}); tool = name; T += 0.03; }
function useColor(c) { if (color === c) return; click(palPos(c)); colorCh.push({t: T - 0.07, v: c}); color = c; T += 0.03; }
const SP_PENCIL = 3900, SP_BRUSH = 3000, SP_LINE = 3000;
function dragItem(it, speed) {
  const M = parts[it.pid].tf(TH0), pts = it.pts.map(p => toScreen(ap(M, p))), cum = it.cum, L = cum[cum.length - 1];
  moveTo(pts[0]);
  const dur = Math.max(0.1, L / speed);
  it.t0 = T; it.t1 = T + dur;
  motion.push({t0: T, t1: T + dur, down: true, at: u => pointAt(pts, cum, L * u)});
  T += dur + 0.01;
}
const step = (text) => { steps.push({t: T, text}); sfx.push({kind: 'whoosh', t: T, gain: 0.12}); };

// intro: hook, cursor comes in
const HOOK_END = 1.9;
T = 0.25; moveTo(toScreen([420, 150]), 0.55);
// 1. sketch
T = Math.max(T, 0.95); const tSketch = T; step('1 · PHÁC NÉT');
for (const it of SK) dragItem(it, SP_PENCIL);
// 2. bucket fill: front parts first so a later fill (lower z) only shows in the gaps, like a real flood fill
T += 0.15; step('2 · ĐỔ MÀU'); const tFill = T;
useTool('bucket');
const ORDER = ['#4a4f57', '#6b7480', '#c9d0d8', '#efe9de', '#bfe3f5', '#c0532d', '#4aa3df', '#e0a526', '#9aa3ad', '#d23a3a'];
const fills = [...FL].sort((a, b) => ORDER.indexOf(a.color) - ORDER.indexOf(b.color));
if (fills.some(f => ORDER.indexOf(f.color) < 0)) throw new Error('fill colour missing from ORDER');
for (const f of fills) {
  useColor(f.color);
  const M = parts[f.pid].tf(TH0); click(toScreen(ap(M, f.click)), 0.25); f.tf = T - 0.07;
  sfx.push({kind: 'pop', t: f.tf + 0.02, gain: 0.16});
  T += 0.03;
}
// 3. brush shading
T += 0.15; step('3 · TÔ KHỐI SÁNG TỐI'); const tShade = T;
useTool('brush');
for (const s of SH) { useColor(s.color); dragItem(s, SP_BRUSH); }
// 4. details: springs, arrows, bolts, then labels + leaders
T += 0.15; step('4 · CHI TIẾT & GHI CHÚ'); const tDetail = T;
for (const s of DSEQ) { useColor(s.color); dragItem(s, SP_BRUSH); }
for (const d of DT) { useColor(d.color); const M = parts[d.pid].tf(TH0); click(toScreen(ap(M, d.c)), 0.22); d.tf = T - 0.07; }
useTool('text'); useColor(INK);
for (const tx of TX) {
  click(toScreen([tx.x, tx.y - LSIZE]));
  tx.t0 = T; tx.t1 = T + tx.chars * 0.032; T = tx.t1 + 0.04;
  for (let i = 0; i < tx.chars; i += 2) sfx.push({kind: 'tap', t: tx.t0 + i * 0.032, gain: 0.07});
}
useTool('line');
for (const ld of LD) {
  const to = ap(parts[ld.to.pid].tf(TH0), ld.to.p), P = [ld.from, to];
  ld.pts = P; ld.cum = cumLen(P); ld.pid2 = ld.to.pid;
  dragItem(ld, SP_LINE);
}
// 5. save as PNG
T += 0.2; step('5 · LƯU FILE PNG'); const tSave = T;
const MENU = {file: [66, 326], items: ['Mới', 'Mở…', 'Lưu', 'Lưu thành', 'In…'], sub: ['Ảnh PNG', 'Ảnh JPEG', 'Ảnh BMP']};
click(MENU.file); const tMenuOpen = T - 0.07;
moveTo([190, 528], 0.32); T += 0.12; const tSubOpen = T - 0.05;
moveTo([470, 528], 0.28); click([470, 528]); const tSaved = T - 0.07;
sfx.push({kind: 'chime', t: tSaved + 0.12, gain: 0.3});
T += 0.55; click([790, 1090]); const tOK = T - 0.07;
// 6. run
T += 0.25; const tRun = T;
const RUN_LEN = 5.8, tEndCard = tRun + 3.3, DUR = tRun + RUN_LEN;
moveTo([930, 1700], 0.5);
const RAMP = 0.7, OMEGA = 720 / 1.25; // deg/s at full speed
const thetaAt = t => { if (t < tRun) return TH0; const s = t - tRun; return TH0 + (s < RAMP ? OMEGA * s * s / (2 * RAMP) : OMEGA * (s - RAMP / 2)); };
for (let f = 1, prev = thetaAt(tRun); f <= RUN_LEN * FPS; f++) {
  const t = tRun + f / FPS, th = thetaAt(t);
  if (Math.floor((prev - 360) / 720) !== Math.floor((th - 360) / 720)) { const tc = t - (th - (Math.floor((th - 360) / 720) * 720 + 360)) / OMEGA; sfx.push({kind: 'drum', t: tc, gain: 0.55}); sfx.push({kind: 'thud', t: tc, gain: 0.35}); }
  prev = th;
}
console.log(`timeline: sketch ${tSketch.toFixed(1)} fill ${tFill.toFixed(1)} shade ${tShade.toFixed(1)} detail ${tDetail.toFixed(1)} save ${tSave.toFixed(1)} run ${tRun.toFixed(1)} end ${DUR.toFixed(1)}s`);

const lastBefore = (arr, t) => { let v = arr[0].v; for (const e of arr) if (e.t <= t) v = e.v; return v; };
function cursorAt(t) {
  let p = [860, 1780], down = false;
  for (const m of motion) { if (m.t0 > t) break; if (t <= m.t1) { p = m.at((t - m.t0) / (m.t1 - m.t0)); down = m.down; return {p, down}; } p = m.at(1); }
  return {p, down};
}

// ---------------------------------------------------------------- rendering: drawing
const tr = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
function strokePartial(ctx, pts, cum, frac, w, color) {
  if (frac <= 0) return;
  const L = cum[cum.length - 1], d = L * frac;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  let i = 1; for (; i < pts.length && cum[i] <= d; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (i < pts.length) { const q = pointAt(pts, cum, d); ctx.lineTo(q[0], q[1]); }
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
const prog = (it, t) => it.t0 === undefined ? 0 : clamp((t - it.t0) / (it.t1 - it.t0));
function drawEngine(ctx, t) {
  const th = thetaAt(t), running = t >= tRun;
  const Ms = {}; for (const id in parts) Ms[id] = parts[id].tf(th);
  const X = (it, M) => it.pts.map(p => ap(M, p));
  for (const pt of Object.values(parts).sort((a, b) => a.z - b.z)) {
    const M = Ms[pt.id];
    if (pt.id === 'gas') { if (running) drawGas(ctx, th); continue; }
    for (const it of pt.items) {
      if (it.k === 'fill') {
        if (t < it.tf) continue;
        const P = X(it, M), u = running ? 1 : clamp((t - it.tf) / 0.28);
        ctx.save();
        if (u < 1) { const c = ap(M, it.click); ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1, it.maxR * easeOut(u) + 2), 0, Math.PI * 2); ctx.clip(); }
        ctx.fillStyle = it.color; tr(ctx, P); ctx.closePath(); ctx.fill(); ctx.restore();
      } else if (it.k === 'shade') {
        const f = running ? 1 : prog(it, t); if (f <= 0) continue;
        ctx.save();
        if (it.clip) { tr(ctx, it.clip.pts.map(p => ap(M, p))); ctx.closePath(); ctx.clip(); }
        strokePartial(ctx, X(it, M), it.cum, f, it.w, it.color); ctx.restore();
      }
    }
    for (const it of pt.items) {
      if (it.k === 'line') strokePartial(ctx, X(it, M), it.cum, running ? 1 : prog(it, t), it.w, it.color);
      else if (it.k === 'dot' && t >= it.tf) { const s = running ? 1 : backOut(clamp((t - it.tf) / 0.18)); const c = ap(M, it.c); ctx.fillStyle = it.color; ctx.beginPath(); ctx.arc(c[0], c[1], it.r * s, 0, Math.PI * 2); ctx.fill(); }
      else if (it.k === 'text' && t >= it.t0 - 0.06) {
        const n = running ? it.chars : Math.floor(prog(it, t) * it.chars + 1e-6);
        ctx.font = LFONT; ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
        let left = n; it.lines.forEach((ln, i) => { const chars = [...ln], k = clamp(left, 0, chars.length); left -= chars.length; if (k > 0) ctx.fillText(chars.slice(0, k).join(''), it.x, it.y + i * LLH); });
        if (!running && t < it.t1 + 0.18) { // text box while typing
          ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = '#2747a8'; ctx.lineWidth = 1.6; ctx.strokeRect(it.x - 6, it.y - LSIZE - 6, it.w + 14, it.h + 14); ctx.restore();
        }
      } else if (it.k === 'leader') {
        const f = running ? 1 : prog(it, t); if (f <= 0) continue;
        const to = ap(Ms[it.to.pid], it.to.p), P = [it.from, to];
        strokePartial(ctx, P, cumLen(P), f, 2.6, INK);
        if (f >= 1) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(to[0], to[1], 4.5, 0, Math.PI * 2); ctx.fill(); }
      }
    }
  }
  if (running) drawSpark(ctx, th);
}
const phaseOf = th => ((th % 720) + 720) % 720;
function drawGas(ctx, th) {
  const ph = phaseOf(th), top = kin(th).W[1] - PIN + 1;
  const poly = [[307, 329.5], [470, 301], [633, 329.5], [633, top], [307, top]];
  ctx.save(); tr(ctx, poly); ctx.closePath();
  if (ph < 180) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(ph * D2R); ctx.fillStyle = '#9fd3f0'; }
  else if (ph < 360) { ctx.globalAlpha = 0.55 + 0.35 * (ph - 180) / 180; ctx.fillStyle = '#7cc0ea'; }
  else if (ph < 540) { const u = (ph - 360) / 180; const g = ctx.createRadialGradient(470, 320, 10, 470, 340, 260); g.addColorStop(0, '#fff3a8'); g.addColorStop(0.35, '#ffb02e'); g.addColorStop(1, '#e2541c'); ctx.globalAlpha = 1 - 0.75 * u; ctx.fillStyle = g; }
  else { ctx.globalAlpha = 0.6 - 0.4 * (ph - 540) / 180; ctx.fillStyle = '#8d8f94'; }
  ctx.fill(); ctx.restore();
}
function drawSpark(ctx, th) {
  const ph = phaseOf(th); if (ph < 350 || ph > 374) return;
  const a = 1 - Math.abs(ph - 360) / 14;
  ctx.save(); ctx.globalAlpha = clamp(a); const g = ctx.createRadialGradient(470, 318, 2, 470, 318, 46); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#fff27a'); g.addColorStop(1, 'rgba(255,200,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(470, 318, 46, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- rendering: UI
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function icon(ctx, name, cx, cy) {
  ctx.save(); ctx.translate(cx, cy); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#33363d'; ctx.lineWidth = 2.4;
  switch (name) {
    case 'pencil': ctx.rotate(-Math.PI / 4); ctx.fillStyle = '#f5c518'; ctx.fillRect(-14, -5, 22, 10); ctx.strokeRect(-14, -5, 22, 10); ctx.fillStyle = '#efc9a0'; ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(17, 0); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e75a9a'; ctx.fillRect(-19, -5, 5, 10); ctx.strokeRect(-19, -5, 5, 10); break;
    case 'bucket': ctx.rotate(-0.35); ctx.fillStyle = '#c9d0d8'; ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(9, -8); ctx.lineTo(7, 12); ctx.lineTo(-9, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-1, -8, 10, Math.PI, 0); ctx.stroke(); ctx.rotate(0.35); ctx.fillStyle = '#4aa3df'; ctx.beginPath(); ctx.moveTo(14, 2); ctx.quadraticCurveTo(19, 10, 14, 14); ctx.quadraticCurveTo(9, 10, 14, 2); ctx.fill(); break;
    case 'text': ctx.fillStyle = '#33363d'; ctx.font = '30px QBKBold'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', 0, 1); break;
    case 'eraser': ctx.rotate(-Math.PI / 5); ctx.fillStyle = '#f29ab5'; ctx.fillRect(-13, -8, 26, 16); ctx.strokeRect(-13, -8, 26, 16); ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke(); break;
    case 'picker': ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke(); ctx.fillStyle = '#33363d'; ctx.fillRect(-5, -16, 10, 9); break;
    case 'zoom': ctx.beginPath(); ctx.arc(-3, -3, 9, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(13, 13); ctx.lineWidth = 4; ctx.stroke(); break;
    case 'brush': ctx.rotate(-Math.PI / 4); ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-24, -4, 26, 8); ctx.fillStyle = '#9aa3ad'; ctx.fillRect(2, -6, 7, 12); ctx.fillStyle = '#d23a3a'; ctx.beginPath(); ctx.moveTo(9, -6); ctx.quadraticCurveTo(24, -4, 26, 0); ctx.quadraticCurveTo(24, 4, 9, 6); ctx.closePath(); ctx.fill(); break;
    case 'line': ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(12, -12); ctx.stroke(); break;
    case 'ellipse': ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2); ctx.stroke(); break;
    case 'rect': ctx.strokeRect(-13, -10, 26, 20); break;
    case 'size': [1.5, 3.5, 6].forEach((w, i) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-16, -9 + i * 9); ctx.lineTo(16, -9 + i * 9); ctx.stroke(); }); break;
  }
  ctx.restore();
}
function drawBase() {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2440'); g.addColorStop(1, '#31406b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 30; y < H; y += 44) for (let x = 30 + ((y / 44) % 2) * 22; x < W; x += 44) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
  // taskbar
  ctx.fillStyle = 'rgba(12,16,30,0.75)'; ctx.fillRect(0, 1836, W, 84);
  [['#4aa3df', 360], ['#f5c518', 450], ['#d23a3a', 540], ['#2f9e5b', 630]].forEach(([col, x]) => { rr(ctx, x - 28, 1850, 56, 56, 14); ctx.fillStyle = col; ctx.fill(); });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(522, 1912, 36, 4);
  // window
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; rr(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 18); ctx.fillStyle = '#f3f4f7'; ctx.fill(); ctx.restore();
  ctx.save(); rr(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 18); ctx.clip();
  ctx.fillStyle = '#e9ebf0'; ctx.fillRect(WIN.x, WIN.y, WIN.w, 56);
  // app icon: palette
  ctx.fillStyle = '#f5c518'; ctx.beginPath(); ctx.arc(60, 278, 15, 0, Math.PI * 2); ctx.fill(); [['#d23a3a', -6, -5], ['#2747a8', 5, -6], ['#2f9e5b', 6, 5]].forEach(([col, dx, dy]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(60 + dx, 278 + dy, 3.6, 0, Math.PI * 2); ctx.fill(); });
  // window buttons
  ctx.strokeStyle = '#33363d'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(880, 278); ctx.lineTo(900, 278); ctx.stroke(); ctx.strokeRect(942, 268, 19, 19);
  ctx.beginPath(); ctx.moveTo(1004, 268); ctx.lineTo(1022, 286); ctx.moveTo(1022, 268); ctx.lineTo(1004, 286); ctx.stroke();
  // menu
  ctx.fillStyle = '#ffffff'; ctx.fillRect(WIN.x, Y_MENU, WIN.w, 40);
  ctx.font = '24px Sans'; ctx.fillStyle = '#26282e'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  [['Tệp', 44], ['Sửa', 120], ['Xem', 196], ['Ảnh', 274], ['Trợ giúp', 350]].forEach(([s, x]) => ctx.fillText(s, x, 326));
  // ribbon
  ctx.fillStyle = '#f8f9fb'; ctx.fillRect(WIN.x, Y_RIB, WIN.w, 140); ctx.fillStyle = '#d9dce3'; ctx.fillRect(WIN.x, Y_RIB, WIN.w, 1); ctx.fillRect(WIN.x, Y_WORK - 1, WIN.w, 1);
  for (const x of [214, 312, 496]) ctx.fillRect(x, 356, 1, 120);
  for (const [name, [x, y]] of Object.entries(TOOLS)) {
    if (name === 'brush') { rr(ctx, 232, 357, 66, 105, 8); } else rr(ctx, x - 24, y - 24, 48, 48, 8);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#d9dce3'; ctx.lineWidth = 1.2; ctx.stroke();
    icon(ctx, name, x, name === 'brush' ? 395 : y);
  }
  ctx.font = '17px Sans'; ctx.fillStyle = '#6b6f78'; ctx.textAlign = 'center';
  ctx.fillText('Cọ', 265, 442); ctx.fillText('Công cụ', 129, 476); ctx.fillText('Hình · Cỡ', 401, 476); ctx.fillText('Màu', 545, 476);
  PAL.forEach((col, i) => { const [x, y] = palPos(col); rr(ctx, x - 17, y - 17, 34, 34, 6); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#b9bdc6'; ctx.lineWidth = 1.2; ctx.stroke(); });
  // workspace
  ctx.fillStyle = '#cfd6e2'; ctx.fillRect(WIN.x, Y_WORK, WIN.w, Y_STATUS - Y_WORK);
  ctx.save(); ctx.shadowColor = 'rgba(30,40,70,0.25)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4; ctx.fillStyle = '#fff'; ctx.fillRect(CV.x, CV.y, CV.w, CV.h); ctx.restore();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(CV.x + CV.w - 3, CV.y + CV.h - 3, 7, 7); ctx.strokeStyle = '#6b7480'; ctx.lineWidth = 1; ctx.strokeRect(CV.x + CV.w - 3, CV.y + CV.h - 3, 7, 7);
  // status
  ctx.fillStyle = '#eceef2'; ctx.fillRect(WIN.x, Y_STATUS, WIN.w, 44); ctx.fillStyle = '#d9dce3'; ctx.fillRect(WIN.x, Y_STATUS, WIN.w, 1);
  ctx.font = '20px Sans'; ctx.fillStyle = '#4a4f57'; ctx.textAlign = 'left'; ctx.fillText(`${CV.w} × ${CV.h}px`, 430, 1598);
  ctx.textAlign = 'right'; ctx.fillText('100%', 1036, 1598); ctx.fillStyle = '#b9bdc6'; ctx.fillRect(820, 1596, 140, 4); ctx.fillStyle = '#4a4f57'; ctx.fillRect(886, 1588, 8, 20);
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1; rr(ctx, WIN.x + 0.5, WIN.y + 0.5, WIN.w - 1, WIN.h - 1, 18); ctx.stroke();
  return c;
}
const BASE = drawBase();

function drawCursor(ctx, p, down, t) {
  // click ripples
  for (const c of clicks) { const u = (t - c.t) / 0.32; if (u < 0 || u > 1) continue; ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.p[0], c.p[1], 10 + 26 * easeOut(u), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  const tl = lastBefore(toolCh, t), col = lastBefore(colorCh, t);
  const inCanvas = p[0] > CV.x && p[0] < CV.x + CV.w && p[1] > CV.y && p[1] < CV.y + CV.h;
  if (inCanvas && t < tSave) { // tool badge next to arrow
    ctx.save(); ctx.translate(p[0] + 34, p[1] + 50); rr(ctx, -20, -20, 40, 40, 10); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    icon(ctx, tl, p[0] + 34, p[1] + 50);
  }
  if (down) { ctx.save(); ctx.fillStyle = 'rgba(255,183,3,0.35)'; ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  const A = [[0, 0], [0, 27], [6.5, 21], [11, 31.5], [15.5, 29.5], [11, 19.5], [19.5, 19.5]];
  ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1.55, 1.55);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  tr(ctx, A); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.5; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
function drawPill(ctx, text, t0, t, color = '#ffd23f') {
  const s = backOut(clamp((t - t0) / 0.28)); if (s <= 0) return;
  ctx.save(); ctx.font = '44px QBKBlack'; const w = ctx.measureText(text).width + 64;
  ctx.translate(540, 196); ctx.scale(s, s); rr(ctx, -w / 2, -38, w, 76, 38); ctx.fillStyle = color; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#1f1f24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.restore();
}
function drawStrokeChips(ctx, th, t) {
  const names = ['NẠP', 'NÉN', 'NỔ', 'XẢ'], act = Math.floor(phaseOf(th) / 180), s = backOut(clamp((t - tRun) / 0.3));
  ctx.save(); ctx.translate(540, 196); ctx.scale(s, s); ctx.font = '40px QBKBlack'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  names.forEach((n, i) => {
    const x = (i - 1.5) * 222; rr(ctx, x - 100, -36, 200, 72, 36);
    ctx.fillStyle = i === act ? (i === 2 ? '#ff8a1f' : '#ffd23f') : 'rgba(255,255,255,0.16)'; ctx.fill();
    ctx.fillStyle = i === act ? '#1f1f24' : 'rgba(255,255,255,0.75)'; ctx.fillText(n, x, 3);
  });
  ctx.restore();
}
function drawMenus(ctx, t, p) {
  if (t >= tMenuOpen && t < tSaved) { rr(ctx, 32, 308, 68, 36, 6); ctx.fillStyle = '#dce8fb'; ctx.fill(); ctx.font = '24px Sans'; ctx.fillStyle = '#26282e'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Tệp', 44, 326); }
  if (t < tMenuOpen || t >= tSaved) return;
  const panel = (x, y, w, items, hiFn) => {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; rr(ctx, x, y, w, items.length * 50 + 16, 10); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
    items.forEach((s, i) => { const iy = y + 8 + i * 50; if (hiFn(iy)) { rr(ctx, x + 6, iy, w - 12, 48, 6); ctx.fillStyle = '#dce8fb'; ctx.fill(); }
      ctx.font = '24px Sans'; ctx.fillStyle = '#26282e'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + 24, iy + 25);
      if (s === 'Lưu thành') ctx.fillText('›', x + w - 34, iy + 25); });
  };
  const inRow = (x0, x1) => iy => p[0] >= x0 && p[0] <= x1 && p[1] >= iy && p[1] < iy + 50;
  panel(36, 346, 300, MENU.items, iy => (t >= tSubOpen && iy === 346 + 8 + 3 * 50) || inRow(36, 336)(iy));
  if (t >= tSubOpen) panel(336, 346 + 8 + 3 * 50 - 8, 280, MENU.sub, inRow(336, 616));
}
function drawDialog(ctx, t) {
  if (t < tSaved + 0.12 || t >= tOK + 0.05) return;
  const s = backOut(clamp((t - tSaved - 0.12) / 0.22));
  ctx.save(); ctx.fillStyle = 'rgba(15,20,35,0.25)'; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  ctx.translate(540, 990); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; rr(ctx, -370, -150, 740, 300, 16); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.font = '22px Sans'; ctx.fillStyle = '#6b6f78'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Lưu ảnh', -340, -115);
  ctx.fillStyle = '#2f9e5b'; ctx.beginPath(); ctx.arc(-270, -10, 44, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-290, -10); ctx.lineTo(-275, 6); ctx.lineTo(-248, -24); ctx.stroke();
  ctx.fillStyle = '#1f1f24'; ctx.font = '34px QBKBold'; ctx.fillText('Đã lưu dong-co-4-ky.png', -200, -28);
  ctx.font = '24px Sans'; ctx.fillStyle = '#4a4f57'; ctx.fillText(`${CV.w} × ${CV.h} px · PNG`, -200, 18);
  rr(ctx, 160, 70, 180, 60, 10); ctx.fillStyle = '#2747a8'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '26px QBKBold'; ctx.textAlign = 'center'; ctx.fillText('OK', 250, 101);
  ctx.restore();
}
function drawHook(ctx, t) {
  if (t > HOOK_END) return;
  const a = t < HOOK_END - 0.35 ? 1 : 1 - (t - (HOOK_END - 0.35)) / 0.35;
  const s = backOut(clamp(t / 0.35));
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(540, 1010); ctx.scale(s, s);
  rr(ctx, -440, -150, 880, 300, 28); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 24; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1f1f24'; ctx.font = '76px QBKBlack'; ctx.fillText('VẼ ĐỘNG CƠ Ô TÔ', 0, -48);
  ctx.fillStyle = '#d23a3a'; ctx.font = '58px QBKBlack'; ctx.fillText('CHỈ BẰNG CHUỘT', 0, 52);
  ctx.restore();
}
function renderFrame(ctx, t) {
  ctx.drawImage(BASE, 0, 0);
  const {p, down} = cursorAt(t);
  // title
  ctx.font = '24px Sans'; ctx.fillStyle = '#26282e'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`QBK Paint — ${t >= tSaved ? 'dong-co-4-ky.png' : 'Chưa đặt tên'}`, 90, 279);
  // active tool + colour
  const tl = lastBefore(toolCh, t), col = lastBefore(colorCh, t);
  if (t < tSave) { if (tl === 'brush') rr(ctx, 232, 357, 66, 105, 8); else rr(ctx, TOOLS[tl][0] - 24, TOOLS[tl][1] - 24, 48, 48, 8);
    ctx.fillStyle = 'rgba(39,71,168,0.16)'; ctx.fill(); ctx.strokeStyle = '#2747a8'; ctx.lineWidth = 2.4; ctx.stroke(); }
  rr(ctx, 512, 362, 66, 66, 10); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#33363d'; ctx.lineWidth = 2; ctx.stroke();
  { const [x, y] = palPos(col); rr(ctx, x - 20, y - 20, 40, 40, 8); ctx.strokeStyle = '#2747a8'; ctx.lineWidth = 3; ctx.stroke(); }
  // canvas
  ctx.save(); ctx.beginPath(); ctx.rect(CV.x, CV.y, CV.w, CV.h); ctx.clip(); ctx.translate(CV.x, CV.y); drawEngine(ctx, t); ctx.restore();
  // status: cursor position
  if (!(t >= tMenuOpen && t < tOK + 0.05) && p[0] > CV.x && p[0] < CV.x + CV.w && p[1] > CV.y && p[1] < CV.y + CV.h) { ctx.font = '20px Sans'; ctx.fillStyle = '#4a4f57'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(`Vị trí: ${Math.round(p[0] - CV.x)}, ${Math.round(p[1] - CV.y)}px`, 44, 1598); }
  drawMenus(ctx, t, p); drawDialog(ctx, t); drawHook(ctx, t);
  // top label
  if (t >= tEndCard) drawPill(ctx, 'BẠN MUỐN XEM VẼ GÌ TIẾP?', tEndCard, t, '#ffffff');
  else if (t >= tRun) drawStrokeChips(ctx, thetaAt(t), t);
  else { let cur = null; for (const s of steps) if (s.t <= t) cur = s; if (cur) drawPill(ctx, cur.text, cur.t, t); }
  if (!NO_CURSOR) drawCursor(ctx, p, down, t);
}

// ---------------------------------------------------------------- audio
function music(dur) {
  const N = Math.ceil(dur * SR), out = new Float32Array(N), beat = 0.5;
  const chords = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]];
  const note = (f, t0, len, g, decay, harm = 0.25) => { const o = Math.round(t0 * SR), n = Math.round(len * SR);
    for (let i = 0; i < n && o + i < N; i++) { const t = i / SR, env = Math.min(1, t / 0.012) * Math.exp(-t * decay); out[o + i] += g * env * (Math.sin(2 * Math.PI * f * t) + harm * Math.sin(4 * Math.PI * f * t)); } };
  for (let bar = 0; bar * 4 * beat < dur; bar++) {
    const ch = chords[bar % 4], t0 = bar * 4 * beat;
    note(ch[0] / 2, t0, 1.9, 0.11, 1.6, 0.1); note(ch[0] / 2, t0 + 2 * beat, 0.9, 0.08, 2.5, 0.1);
    for (const f of ch) { const o = Math.round(t0 * SR), n = Math.round(4 * beat * SR); for (let i = 0; i < n && o + i < N; i++) { const t = i / SR, env = Math.min(1, t / 0.4) * Math.min(1, (4 * beat - t) / 0.4); out[o + i] += 0.018 * env * Math.sin(2 * Math.PI * f * t + Math.sin(2 * Math.PI * 0.3 * t) * 0.4); } }
    const arp = [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[1] * 2];
    for (let k = 0; k < 8; k++) note(arp[k % 4], t0 + k * beat / 2, 0.5, 0.035, 7, 0.35);
  }
  return out;
}
function buildAudio(file) {
  const N = Math.ceil(DUR * SR), buf = new Float32Array(N);
  const add = (s, t, g) => { const o = Math.round(t * SR); for (let i = 0; i < s.length && o + i < N; i++) if (o + i >= 0) buf[o + i] += s[i] * g; };
  for (const e of sfx) add(synth(e.kind, e.dur), e.t, e.gain);
  const m = music(DUR); for (let i = 0; i < N; i++) { const t = i / SR, fadeOut = clamp((DUR - t) / 1.2), duck = t > tRun ? 0.7 : 1; buf[i] += m[i] * fadeOut * duck * clamp(t / 0.3); }
  // engine hum while running
  let ph = 0; for (let i = Math.round(tRun * SR); i < N; i++) { const t = i / SR, s = t - tRun, sp = clamp(s / RAMP), f = 38 + 30 * sp; ph += 2 * Math.PI * f / SR;
    buf[i] += (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)) * 0.07 * clamp(s / 0.4) * clamp((DUR - t) / 0.8); }
  let pk = 0; for (const v of buf) pk = Math.max(pk, Math.abs(v)); const g = pk > 0.95 ? 0.95 / pk : 1; for (let i = 0; i < N; i++) buf[i] *= g;
  writeWav(file, buf);
}

// ---------------------------------------------------------------- main
const args = process.argv.slice(2);
const NO_CURSOR = args[0] === '--thumb';
const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');
if (args[0] === '--stills') {
  for (const s of (args[1] || '1,5,12,20,28,34,38,42').split(',')) { const t = s === 'end' ? DUR - 0.1 : +s; renderFrame(ctx, t); fs.writeFileSync(path.join(OUT, `check-${s}.png`), canvas.toBuffer('image/png')); }
  console.log('stills ok, DUR', DUR.toFixed(2));
} else if (args[0] === '--thumb') {
  renderFrame(ctx, tRun + 0.62);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '96px QBKBlack'; ctx.lineWidth = 14; ctx.strokeStyle = '#1f1f24'; ctx.lineJoin = 'round';
  ctx.strokeText('VẼ ĐỘNG CƠ', 540, 1690); ctx.fillStyle = '#ffd23f'; ctx.fillText('VẼ ĐỘNG CƠ', 540, 1690);
  ctx.font = '70px QBKBlack'; ctx.strokeText('BẰNG CHUỘT', 540, 1778); ctx.fillStyle = '#ffffff'; ctx.fillText('BẰNG CHUỘT', 540, 1778); ctx.restore();
  fs.writeFileSync(path.join(OUT, 'thumbnail.png'), canvas.toBuffer('image/png')); console.log('thumbnail ok');
} else {
  const wav = path.join(OUT, 'audio.wav'), vid = path.join(OUT, 'video-noaudio.mp4'), fin = path.join(OUT, 'final.mp4');
  buildAudio(wav);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-maxrate', '3M', '-bufsize', '6M', '-preset', 'medium', '-tune', 'animation', vid], {stdio: ['pipe', 'inherit', 'inherit']});
  const n = Math.round(DUR * FPS);
  for (let f = 0; f < n; f++) {
    renderFrame(ctx, f / FPS);
    const ok = ff.stdin.write(Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer));
    if (!ok) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) process.stdout.write(`frame ${f}/${n}\n`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', vid, '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-shortest', '-movflags', '+faststart', fin], {stdio: 'inherit'});
  if (r.status) process.exit(r.status);
  fs.rmSync(vid); console.log('done', fin);
}

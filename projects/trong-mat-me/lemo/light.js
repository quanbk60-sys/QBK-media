// Ánh sáng từng cảnh: nguồn sáng ấm, tia nắng qua cửa, góc tối dịu, bụi sáng trôi chậm.
import { W, H, cv, clamp, lerp, ss, ez, rgba, TAU } from './core.js';
// src: vị trí nguồn, r bán kính, c màu, a mạnh yếu; dark: màu và độ tối góc xa; ray: [x, góc, rộng, dài, mạnh]; mote: số hạt bụi
const L = {
  s1: { src: [540, 260], r: 1500, c: [255, 250, 238], a: .20, dark: [96, 100, 124], d: .30 }, s2: { src: [540, 560], r: 1300, c: [255, 250, 240], a: .16, dark: [96, 100, 124], d: .26 }, s3: { src: [540, 520], r: 1400, c: [255, 250, 240], a: .18, dark: [96, 100, 124], d: .26 }, s11: { src: [540, 640], r: 1100, c: [255, 252, 246], a: .24, dark: [84, 86, 110], d: .42 },
  s4: { src: [120, 420], r: 1500, c: [255, 214, 140], a: .42, dark: [120, 62, 74], d: .34, ray: [40, .62, 300, 1500, .20], mote: 16 },
  s5a: { src: [420, 420], r: 1500, c: [255, 232, 170], a: .40, dark: [150, 74, 40], d: .34, mote: 10 },
  s5b: { src: [980, 380], r: 1600, c: [255, 226, 160], a: .44, dark: [116, 66, 92], d: .32, ray: [1040, 2.45, 360, 1700, .24], mote: 18 },
  s6: { src: [130, 660], r: 1000, c: [255, 196, 120], a: .46, dark: [40, 36, 84], d: .36 },
  s7: { src: [900, 60], r: 1900, c: [255, 232, 170], a: .40, dark: [120, 72, 84], d: .26, ray: [1040, 2.3, 420, 2000, .17], mote: 12 },
  s8: { src: [820, 60], r: 1900, c: [255, 234, 176], a: .40, dark: [96, 70, 96], d: .28, ray: [980, 2.2, 380, 2000, .16], mote: 12 },
  s9a: { src: [640, 900], r: 1300, c: [255, 196, 120], a: .50, dark: [96, 62, 108], d: .36 },
  s9b: { src: [140, 380], r: 1500, c: [255, 210, 140], a: .40, dark: [112, 58, 70], d: .36, ray: [60, .62, 300, 1500, .16], mote: 12 },
  s11b: { src: [280, 330], r: 1500, c: [255, 220, 150], a: .44, dark: [116, 56, 60], d: .38, ray: [150, .66, 340, 1500, .20], mote: 14 },
  s12: { src: [540, 640], r: 1200, c: [255, 224, 140], a: .52, dark: [92, 84, 118], d: .34, from: 55.0, to: 57.4, mote: 26 },
  s13a: { src: [500, 780], r: 1000, c: [255, 206, 140], a: .34, dark: [28, 26, 72], d: .40 },
  s13b: { src: [640, 300], r: 1350, c: [255, 206, 128], a: .50, dark: [88, 42, 74], d: .42, mote: 18 },
};
const RAY = {};
function ray(id, [x, a, w, len, k], c) { // chùm nắng mép mềm, nướng một lần
  if (RAY[id]) return RAY[id]; const q = 4, s = cv(W / q, H / q), g = s.getContext('2d'); g.filter = 'blur(9px)'; g.scale(1 / q, 1 / q); g.translate(x, 200); g.rotate(a);
  for (const [o, ww, m] of [[-w * .55, w * .42, .8], [0, w * .5, 1], [w * .55, w * .30, .65]]) { const G = g.createLinearGradient(0, 0, len, 0); G.addColorStop(0, rgba(c, 0)); G.addColorStop(.12, rgba(c, k * m)); G.addColorStop(.6, rgba(c, k * m * .5)); G.addColorStop(1, rgba(c, 0)); g.fillStyle = G; g.beginPath(); g.moveTo(0, o - ww * .35); g.lineTo(len, o * 1.9 - ww * .8); g.lineTo(len, o * 1.9 + ww * .8); g.lineTo(0, o + ww * .35); g.fill(); }
  return RAY[id] = s;
}
export function light(x, id, t) {
  const o = L[id]; if (!o) return; const on = o.from ? ez(t, o.from, o.to) : 1; if (on <= 0) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = on;
  const [sx, sy] = o.src, rad = (r, s) => { const g = x.createRadialGradient(sx, sy, 0, sx, sy, r); for (const [p, c, a] of s) g.addColorStop(p, rgba(c, a)); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  x.globalCompositeOperation = 'multiply'; rad(o.r * 1.25, [[0, [255, 255, 255], 0], [.38, o.dark, 0], [.75, o.dark, o.d * .55], [1, o.dark, o.d]]);
  x.globalCompositeOperation = 'soft-light'; rad(o.r * .9, [[0, o.c, o.a * 1.05], [.5, o.c, o.a * .5], [1, o.c, 0]]);
  x.globalCompositeOperation = 'screen'; rad(o.r * .55, [[0, o.c, o.a * .20], [.5, o.c, o.a * .05], [1, o.c, 0]]);
  if (o.ray) { x.imageSmoothingQuality = 'high'; x.globalAlpha = on * (.9 + .1 * Math.sin(t * .9)); x.drawImage(ray(id, o.ray, o.c), 0, 0, W, H); x.globalAlpha = on; }
  for (let i = 0; i < (o.mote ?? 0); i++) { const r = k => { const n = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return n - Math.floor(n); }, px = r(1) * W + 40 * Math.sin(t * (.25 + r(2) * .3) + i), py = ((r(3) * 1500 - t * (14 + 16 * r(4))) % 1500 + 1500) % 1500 + 40, R = 5 + 11 * r(5), a = (.28 + .3 * Math.sin(t * (.8 + r(6)) + i * 2)) * Math.min(1, py / 200, (1540 - py) / 200); if (a <= 0) continue; const g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(255,240,200,${a})`); g.addColorStop(.35, `rgba(255,232,180,${a * .5})`); g.addColorStop(1, 'rgba(255,232,180,0)'); x.fillStyle = g; x.fillRect(px - R, py - R, 2 * R, 2 * R); }
  x.restore();
}

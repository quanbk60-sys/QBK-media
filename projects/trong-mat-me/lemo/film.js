// Dòng thời gian: vẽ cảnh, chuyển trang, phụ đề. Mọi thứ là hàm của t.
import { G, W, H, cv, clamp, ss, lerp, seg, ez, initPaper, paper, tooth, vignette, tmp, bloomOver, rgba, PAPER, INK, ink, paperImg } from './core.js';
import { captions, prepCaps } from './caps.js';
import { light } from './light.js';
import * as A from './scenes-a.js'; import * as B from './scenes-b.js'; import * as D from './scenes-c.js';
const F = { ...A, ...B, ...D };
// [tên, giờ bắt đầu, kiểu chuyển vào, độ dài, tham số]
export const CUT = [
  ['s1', 0], ['s2', 4.72, 'left', .62], ['s3', 7.24, 'bloom', .62, [[540, 700]]], ['s4', 13.02, 'turn', .72], ['s5a', 18.52, 'turn', .72], ['s5b', 21.96, 'up', .64], ['s6', 24.36, 'left', .72],
  ['s7', 27.62, 'bloom', .72, [[860, 380]]], ['s8', 31.28, 'turn', .76], ['s9a', 36.92, 'left', .8], ['s9b', 39.72, 'up', .7], ['s10', 42.52, 'turn', .74], ['s11', 47.98, 'left', .74], ['s11b', 50.72, 'bloom', .7, [[540, 900]]], ['s12', 53.16, 'turn', .8], ['s13a', 58.9, 'left', .8], ['s13b', 61.72, 'up', .8]];
const ctx = document.getElementById('c').getContext('2d'); const q = new URLSearchParams(location.search);
window.DUR = 65.5; let caps = [];
const page = (i, t, slot) => { const c = tmp(slot), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; G.t = t; G.fade = 0; G.night = 0; G.pale = 0; G.mono = ['s1', 's2', 's3', 's11'].includes(CUT[i][0]); paper(x); x.save(); if (F[CUT[i][0]]) F[CUT[i][0]](x, t); x.restore(); G.mono = false; G.fade = 0; G.night = 0; light(x, CUT[i][0], t); vignette(x); return c; };
window.render = t => {
  t = clamp(t, 0, 65.5); let i = CUT.length - 1; while (i > 0 && CUT[i][1] > t) i--; const [, t0, kind, d, prm] = CUT[i], u = kind ? seg(t, t0, t0 + d) : 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const b = page(i, t, 0);
  if (u >= 1) ctx.drawImage(b, 0, 0);
  else { const a = page(i - 1, t, 1);
    if (kind === 'left' || kind === 'up') { const e = u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2, L = kind === 'left' ? W + 30 : H + 30, m = Math.round(e * L * 10) / 10; ctx.drawImage(paperImg(), 0, 0); if (kind === 'left') { ctx.drawImage(a, -m, 0); ctx.drawImage(b, L - m, 0); shade(L - m - 15, 0, 0); } else { ctx.drawImage(a, 0, -m); ctx.drawImage(b, 0, L - m); } }
    else if (kind === 'bloom') { ctx.drawImage(a, 0, 0); bloomOver(ctx, b, prm, 40 + 2300 * u * u * (1.6 - .6 * u)); }
    else turn(a, b, ss(u)); }
  tooth(ctx); if (!q.get('nocap')) captions(ctx, t, caps);
};
function shade(x) { const g = ctx.createLinearGradient(x - 70, 0, x + 70, 0); g.addColorStop(0, 'rgba(90,70,60,0)'); g.addColorStop(.5, 'rgba(90,70,60,.22)'); g.addColorStop(1, 'rgba(90,70,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 70, 0, 140, H); }
// lật trang: nếp gấp nghiêng quét từ phải sang trái, mặt sau tờ giấy lộ ra
function turn(a, b, u) {
  const f = lerp(W + 330, -430, u), k = .22 * (1 - u * .6), X = y => f + (y - H * .5) * -k, wd = Math.min(420, (W + 330 - f) * .55); ctx.drawImage(b, 0, 0);
  const poly = P => { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); };
  ctx.save(); let g = ctx.createLinearGradient(f, 0, f + 190, 0); g.addColorStop(0, 'rgba(70,52,44,.42)'); g.addColorStop(1, 'rgba(70,52,44,0)'); ctx.fillStyle = g; poly([[X(0), 0], [X(0) + 230, 0], [X(H) + 230, H], [X(H), H]]); ctx.fill(); ctx.restore();
  ctx.save(); poly([[-600, 0], [X(0), 0], [X(H), H], [-600, H]]); ctx.clip(); ctx.drawImage(a, 0, 0);
  g = ctx.createLinearGradient(f - wd - 130, 0, f - wd + 20, 0); g.addColorStop(0, 'rgba(70,52,44,0)'); g.addColorStop(1, 'rgba(70,52,44,.34)'); ctx.fillStyle = g; poly([[X(0) - wd - 160, 0], [X(0), 0], [X(H), H], [X(H) - wd * .8 - 160, H]]); ctx.fill();
  const c0 = [[X(0) - wd, 0], [X(0) + 2, 0], [X(H) + 2, H], [X(H) - wd * .8, H]]; g = ctx.createLinearGradient(f - wd, 0, f, 0); g.addColorStop(0, '#efe6d2'); g.addColorStop(.35, '#fbf6ea'); g.addColorStop(.75, '#e9dfca'); g.addColorStop(1, '#cbbda6'); ctx.fillStyle = g; poly(c0); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,84,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...c0[0]); ctx.lineTo(...c0[3]); ctx.stroke(); ctx.restore();
}
(async () => { await Promise.all([document.fonts.load('700 62px Playpen', 'ắệữ'), document.fonts.load('600 62px Playpen', 'ẹ')]); caps = await (await fetch('captions.json')).json(); initPaper(); prepCaps(ctx, caps); window.READY = true; })();

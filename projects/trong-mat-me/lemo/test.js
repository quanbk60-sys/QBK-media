import { initPaper, paper, tooth, G, W, H, TAU } from './core.js';
import { fig, hand, head, mom, ban, other, walk, KID, TOD, YEL } from './chars.js';
const ctx = document.getElementById('c').getContext('2d'); initPaper(); window.DUR = 9;
window.render = t => { G.t = t; paper(ctx); G.mono = false;
  if (t > 5) { const ys = [0, .4, .8, 1.1, 1.42, 1.7, 2.1, 2.6, -.8, -1.1, -1.42, -1.8]; ys.forEach((y, i) => { const k = Math.floor(t - 5); head(ctx, { x: 190 + (i % 3) * 350, y: 280 + (i / 3 | 0) * 460, R: 140, yaw: y, look: [ban(), mom(.4), other(0), other(1), other(3), ban({ B: TOD, hairC: '#5a4236' })][k], lw: 4 }); }); }
  else if (t < 1) { [0, .7, 1.45, 2.4, 3.14, -.8].forEach((y, i) => fig(ctx, { x: 180 + (i % 3) * 360, y: 920 + (i / 3 | 0) * 940, S: 830, yaw: y, look: i % 2 ? mom(.3) : ban(), walk: walk(i * .13), pitch: .08 })); }
  else if (t < 2) { [0, .5, 1.0, 1.5, -.6, 3.1].forEach((y, i) => fig(ctx, { x: 280 + (i % 2) * 520, y: 1500 + (i / 2 | 0) * 620, S: 1500, yaw: y, look: i % 2 ? mom(.2 + .15 * i) : ban(), noLegs: 1, ex: { smile: i % 3 - .5, eye: i == 3 ? 0 : 1, tear: i == 1 ? [[1, .6]] : null, sad: i == 4 ? 1 : 0 } })); }
  else if (t < 3) { ['relax', 'open', 'flat', 'point', 'grip', 'hold'].forEach((p, i) => hand(ctx, 200 + (i % 2) * 520, 300 + (i / 2 | 0) * 600, -.3, 420, { pose: p, lw: 4, fat: 1.05 })); }
  else { G.mono = t > 4; for (let i = 0; i < 6; i++) fig(ctx, { x: 180 + (i % 3) * 360, y: 900 + (i / 3 | 0) * 940, S: 800, yaw: i * .5, look: i == 5 ? mom(0, { B: KID, hair: 'short', top: YEL }) : i == 4 ? ban({ B: TOD, hairC: '#5a4236' }) : other(i), walk: walk(i * .2 + .3) }); }
  tooth(ctx); };
window.READY = true;

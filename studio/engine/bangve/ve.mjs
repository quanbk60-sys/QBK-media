#!/usr/bin/env node
// Bảng vẽ QBK: dòng lệnh. Chạy trong studio/engine (cần npm ci một lần trong studio/engine/bangve).
//   node bangve/ve.mjs BUC_VE.json|.mjs --out ve.png               ảnh hoàn chỉnh
//        --stages THU_MUC        ảnh sau từng bước (01-phac-net.png ...), để họa sĩ tự soát từng bước
//        --upto N                chỉ vẽ N bước đầu
//        --transparent           nền trong suốt (không giấy), để ghép vào cảnh
//        --timelapse ve.mp4      video phát lại từng nét  [--secs 20] [--scale 0.5] [--fps 30] [--no-label] [--no-cursor]
//        --json ra.json          (với .mjs) ghi doc JSON đã sinh ra
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createCanvas, renderDoc, renderSteps, newLayers, flatten, drawStroke, dense, strokeLength} from './bangve.mjs';

const argv = process.argv.slice(2);
const flag = k => argv.includes(k);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; };
const input = argv[0];
if (!input || input.startsWith('--')) { console.log(fs.readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 9).join('\n')); process.exit(2); }

async function loadDoc(file) {
  const abs = path.resolve(file);
  if (abs.endsWith('.json')) return JSON.parse(fs.readFileSync(abs, 'utf8'));
  const mod = await import(pathToFileURL(abs).href);
  const d = mod.default; return typeof d === 'function' ? await d() : d;
}
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const savePng = (cv, file) => { fs.mkdirSync(path.dirname(path.resolve(file)), {recursive: true}); fs.writeFileSync(file, cv.toBuffer('image/png')); console.log('đã ghi', file); };

const doc = await loadDoc(input);
if (!doc?.steps?.length) throw new Error('Bức vẽ cần "steps": [{name, strokes: [...]}]');
const nStrokes = doc.steps.reduce((a, s) => a + s.strokes.length, 0);
console.log(`${doc.title || path.basename(input)}: ${doc.steps.length} bước, ${nStrokes} nét`);

if (opt('--json')) { fs.writeFileSync(opt('--json'), JSON.stringify(doc)); console.log('đã ghi', opt('--json')); }
const upto = Number(opt('--upto', Infinity));
const transparent = flag('--transparent');
if (opt('--out')) savePng(renderDoc(doc, {upto, transparent}), opt('--out'));
if (opt('--stages')) {
  const dir = opt('--stages');
  renderSteps(doc, (i, cv) => savePng(cv, path.join(dir, `${String(i).padStart(2, '0')}-${slug(doc.steps[i - 1].name || 'buoc')}.png`)), {transparent});
}
if (opt('--timelapse')) await timelapse(opt('--timelapse'));

async function timelapse(file) {
  const fps = Number(opt('--fps', 30)), secs = Number(opt('--secs', 20)), scale = Number(opt('--scale', 0.5));
  const label = !flag('--no-label'), cursor = !flag('--no-cursor');
  const items = flatten(doc), L = newLayers(doc), art = L.art.getContext('2d');
  const OW = Math.round(L.W * scale / 2) * 2, OH = Math.round(L.H * scale / 2) * 2;
  // thời lượng mỗi nét theo độ dài, rồi co giãn cho vừa tổng thời gian
  const SPEED = {line: 900, ink: 650, brush: 900, wash: 1400, erase: 1200};
  const raw = items.map(({s}) => s.t === 'fill' ? 0.5 : s.t === 'seal' ? 0.5 : Math.min(2.5, Math.max(0.12, strokeLength(s) / (SPEED[s.t] || 900))));
  const HOLD = 2, PAUSE = 0.35, avail = Math.max(1, secs - HOLD - PAUSE * doc.steps.length);
  // chia thời gian giữa các bước theo căn bậc ba của khối lượng: bước có hàng chục nghìn nét nhỏ (chi tiết)
  // không được nuốt hết video, bước phác nét ít nét vẫn đủ lâu để người xem kịp thấy
  const stepRaw = doc.steps.map(() => 0); items.forEach((it, i) => { stepRaw[it.step] += raw[i]; });
  const stepW = stepRaw.map(r => r > 0 ? Math.cbrt(r) : 0), sumW = stepW.reduce((a, b) => a + b, 0) || 1;
  const kStep = stepRaw.map((r, si) => r > 0 ? avail * stepW[si] / sumW / r : 0);
  const sched = []; let t = 0, prevStep = -1;
  items.forEach((it, i) => { if (it.step !== prevStep) { t += PAUSE; prevStep = it.step; } const d = raw[i] * kStep[it.step]; sched.push({...it, t0: t, t1: t + d}); t += d; });
  const total = t + HOLD, frames = Math.ceil(total * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', path.resolve(file)], {stdio: ['pipe', 'inherit', 'inherit']});
  const done = new Promise((ok, bad) => ff.on('close', c => c === 0 ? ok() : bad(new Error('ffmpeg lỗi ' + c))));
  const frame = createCanvas(L.W, L.H), f = frame.getContext('2d'), out = createCanvas(OW, OH), o = out.getContext('2d');
  let next = 0;
  for (let n = 0; n < frames; n++) {
    const now = n / fps;
    while (next < sched.length && sched[next].t1 <= now) { drawStroke(art, sched[next].s, sched[next].seed); next++; }
    f.clearRect(0, 0, L.W, L.H); f.drawImage(L.paper, 0, 0); f.drawImage(L.art, 0, 0);
    const cur = sched[next], tip = [];
    if (cur && now >= cur.t0) {
      const frac = (now - cur.t0) / (cur.t1 - cur.t0);
      if (cur.s.t !== 'erase') drawStroke(f, cur.s, cur.seed, frac);
      if (cur.s.p?.length) { const D = dense(cur.s.p, 4, cur.s.t === 'fill'); const q = D[Math.min(D.length - 1, Math.floor(D.length * frac))]; tip.push(q.x, q.y); }
      else if (cur.s.t === 'seal') tip.push(cur.s.x, cur.s.y);
    }
    o.drawImage(frame, 0, 0, OW, OH);
    if (cursor && tip.length) { // con trỏ chữ thập như trong Paint
      const x = tip[0] * scale, y = tip[1] * scale, r = 9;
      o.lineWidth = 3; o.strokeStyle = 'rgba(255,255,255,.85)'; o.beginPath(); o.moveTo(x - r, y); o.lineTo(x + r, y); o.moveTo(x, y - r); o.lineTo(x, y + r); o.stroke();
      o.lineWidth = 1.4; o.strokeStyle = '#111'; o.beginPath(); o.moveTo(x - r, y); o.lineTo(x + r, y); o.moveTo(x, y - r); o.lineTo(x, y + r); o.stroke();
    }
    const stepNow = cur ? cur.step : doc.steps.length - 1;
    if (label && now < total - HOLD + 0.2) {
      const txt = `Bước ${stepNow + 1}/${doc.steps.length} · ${doc.steps[stepNow].name || ''}`, fs2 = Math.round(26 * scale / 0.5);
      o.font = `${fs2}px BVSans`; const tw = o.measureText(txt).width, px = Math.round(16 * scale / 0.5);
      o.fillStyle = 'rgba(20,18,15,.72)'; o.beginPath(); o.roundRect(px, px, tw + px * 1.6, fs2 * 1.7, fs2 * 0.5); o.fill();
      o.fillStyle = '#fff'; o.textBaseline = 'middle'; o.fillText(txt, px * 1.8, px + fs2 * 0.86);
    }
    const pix = o.getImageData(0, 0, OW, OH).data, buf = Buffer.from(pix.buffer, pix.byteOffset, pix.byteLength);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done;
  console.log(`đã ghi ${file} (${total.toFixed(1)} giây, ${OW}x${OH})`);
}

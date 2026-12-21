// QBK: render MỘT KHOẢNG KHUNG của trang Lemo thành một đoạn mp4, để chia render ra nhiều máy (21/12/2026).
//   node studio/tools/lemo_range.mjs <thư mục lemo> --from <khung đầu> --to <khung cuối, không tính> [--fps 24] [--workers 4]
//        [--size 1080x1920] [--q ch=a] [--capture screenshot|canvas] --out <đoạn>.mp4
// Mã hóa y hệt core/render/video.mjs của Lemo-Opuscar (mjpeg chất lượng 95 -> libx264 preset medium crf 14 yuv420p), nên các đoạn
// của nhiều máy nối được bằng `ffmpeg -f concat -c copy` và ra đúng hình như render một máy.
// --capture canvas: lấy ảnh thẳng từ canvas lớn nhất của trang thay vì chụp màn hình. CHỈ dùng khi trang vẽ mọi thứ vào một canvas
// đúng kích thước khung (không có chữ hay ảnh HTML đè lên) VÀ đã qua phép thử so ảnh trong skill lemo-opuscar mục "Render nhanh".
// Cần biến môi trường LIB (thư mục Lemo-Opuscar, mặc định ~/lemo-opuscar) như các lệnh khác của skill.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { pathToFileURL } from 'url';

const LIB = process.env.LIB || path.join(os.homedir(), 'lemo-opuscar');
const P = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const args = process.argv.slice(2), { w: W, h: H } = P.takeSize(args);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; P.requireDemo(dir);
const FPS = +opt('--fps', 24), WK = +opt('--workers', 4), Q = opt('--q', ''), CAP = opt('--capture', 'screenshot');
const FROM = Number(opt('--from', NaN)), TO_ARG = opt('--to', 'end'), OUT = opt('--out', '');
const die = m => { console.error(m); process.exit(2); };
if (!(FPS > 0) || !Number.isInteger(WK) || WK < 1) die('sai --fps / --workers');
if (!Number.isInteger(FROM) || FROM < 0) die('thiếu --from <số khung đầu, số nguyên ≥ 0>');
if (TO_ARG !== 'end' && !Number.isInteger(Number(TO_ARG))) die('--to phải là số khung nguyên hoặc "end"');
if (!['screenshot', 'canvas'].includes(CAP)) die('--capture chỉ nhận screenshot hoặc canvas');
if (!OUT) die('thiếu --out <đoạn>.mp4');
const out = path.resolve(OUT); fs.mkdirSync(path.dirname(out), { recursive: true });

const probe = await P.openDemo(dir, { w: W, h: H, q: Q });
const DUR = await probe.page.evaluate(() => window.DUR); await probe.browser.close();
if (!(DUR > 0)) die(`window.DUR phải là số giây dương (đang là ${DUR})`);
const TOTAL = Math.round(DUR * FPS), TO = TO_ARG === 'end' ? TOTAL : Math.min(TOTAL, Number(TO_ARG));
if (FROM >= TO) die(`khoảng rỗng: --from ${FROM} --to ${TO} (phim có ${TOTAL} khung)`);
const N = TO - FROM, per = Math.ceil(N / WK), t0 = Date.now();
const seg = fs.mkdtempSync(path.join(path.dirname(out), `.${path.basename(out, '.mp4')}_part-`));
let failed = null;
const grab = CAP === 'canvas'
  ? async page => {
      const r = await page.evaluate(([w, h]) => {
        const cs = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height);
        const c = cs[0]; if (!c) return { err: 'trang không có canvas' };
        if (c.width !== w || c.height !== h) return { err: `canvas lớn nhất là ${c.width}x${c.height}, khác khung ${w}x${h}` };
        return { url: c.toDataURL('image/jpeg', 0.95) };
      }, [W, H]);
      if (r.err) throw new Error(r.err + ': dùng --capture screenshot');
      return Buffer.from(r.url.slice(r.url.indexOf(',') + 1), 'base64');
    }
  : page => page.screenshot({ type: 'jpeg', quality: 95 });
await Promise.all([...Array(WK)].map(async (_, w) => {
  const a = FROM + w * per, b = Math.min(TO, a + per); if (a >= b) return;
  const { browser, page } = await P.openDemo(dir, { w: W, h: H, q: Q });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', `seg_${w}.mp4`], { cwd: seg, stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => { ff.on('close', r); ff.on('error', () => r(-1)); });
  ff.stdin.on('error', () => { failed ??= `ffmpeg của luồng ${w} đóng sớm`; });
  try {
    for (let f = a; f < b && !failed; f++) {
      await page.evaluate(t => window.render(t), f / FPS);
      const buf = await grab(page);
      if (!ff.stdin.write(buf)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), closed]);
      if ((f - a) % 60 === 0) console.log(`w${w} ${f - a}/${b - a}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      if ((f - a) % 60 === 59 || f === b - 1) { const lost = await P.glLost(page); if (lost) { failed ??= `mất WebGL (${lost}) ở khung ${f}: ${P.GL_LOST_HELP}`; break; } }
    }
  } catch (e) { failed ??= `luồng ${w} dừng: ${String(e.message || e).split('\n')[0]}`; }
  ff.stdin.end(); const code = await closed; await browser.close();
  if (!failed && code !== 0) failed = `ffmpeg của luồng ${w} lỗi (mã ${code})`;
}));
if (failed) { fs.rmSync(seg, { recursive: true, force: true }); console.error(failed); P.closeServer(); process.exit(1); }
const parts = [...Array(WK)].map((_, w) => w).filter(w => FROM + w * per < TO);
fs.writeFileSync(path.join(seg, 'list.txt'), parts.map(w => `file 'seg_${w}.mp4'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'merged.mp4'], { cwd: seg, stdio: ['ignore', 'inherit', 'inherit'] });
const got = Number(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', path.join(seg, 'merged.mp4')]).toString().trim());
if (got !== N) { fs.rmSync(seg, { recursive: true, force: true }); console.error(`đoạn ra ${got} khung, cần ${N}`); P.closeServer(); process.exit(1); }
fs.renameSync(path.join(seg, 'merged.mp4'), out); fs.rmSync(seg, { recursive: true, force: true });
console.log('xong', out, `khung ${FROM}–${TO - 1} (${N} khung / tổng ${TOTAL})`, ((Date.now() - t0) / 1000).toFixed(0) + 's');
P.closeServer();

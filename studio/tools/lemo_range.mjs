// QBK: render trang Lemo theo TỪNG KHÚC, khúc nào xong giữ khúc đó; bị dừng thì chạy lại đúng lệnh cũ là làm tiếp chỗ dở (21/12/2026).
//   node studio/tools/lemo_range.mjs <thư mục lemo> --out <video>.mp4 [--from 0] [--to end] [--chunk 400] [--fps 24] [--workers 4]
//        [--size 1080x1920] [--q ch=a] [--capture screenshot|canvas]
// Lý do: 21/12 lệnh render chạy nền bị dừng ở mốc 30 phút khi đã xong 2400/3167 khung, bản cũ chỉ ghép ở cuối nên mất trắng 34 phút.
// - Các khúc nằm ở <out>.parts/c_<đầu>_<cuối>.mp4. Một khúc chỉ được giữ khi đếm đủ số khung; khúc dở bị bỏ và làm lại.
// - Xong hết thì nối các khúc (ffmpeg concat -c copy), kiểm tổng số khung, rồi mới xóa thư mục khúc.
// - Mã hóa y hệt core/render/video.mjs của Lemo-Opuscar (mjpeg chất lượng 95 -> libx264 preset medium crf 14 yuv420p), nên hình như render một lèo.
// - --capture canvas: lấy ảnh thẳng từ canvas lớn nhất thay vì chụp màn hình. CHỈ dùng khi trang vẽ mọi thứ vào một canvas đúng kích thước khung
//   và đã qua phép so ảnh ở skill lemo-opuscar mục 8. Mặc định là screenshot.
// Cần biến môi trường LIB (thư mục Lemo-Opuscar, mặc định ~/lemo-opuscar) như các lệnh khác của skill.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { pathToFileURL } from 'url';

const LIB = process.env.LIB || path.join(os.homedir(), 'lemo-opuscar');
const P = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const args = process.argv.slice(2), { w: W, h: H } = P.takeSize(args);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; P.requireDemo(dir);
const FPS = +opt('--fps', 24), WK = +opt('--workers', 4), Q = opt('--q', ''), CAP = opt('--capture', 'screenshot'), CHUNK = +opt('--chunk', 400);
const FROM = Number(opt('--from', 0)), TO_ARG = opt('--to', 'end'), OUT = opt('--out', '');
const die = m => { console.error(m); P.closeServer(); process.exit(2); };
if (!(FPS > 0) || !Number.isInteger(WK) || WK < 1) die('sai --fps / --workers');
if (!Number.isInteger(CHUNK) || CHUNK < 24) die('--chunk phải là số nguyên ≥ 24 khung');
if (!Number.isInteger(FROM) || FROM < 0) die('--from phải là số khung nguyên ≥ 0');
if (TO_ARG !== 'end' && !Number.isInteger(Number(TO_ARG))) die('--to phải là số khung nguyên hoặc "end"');
if (!['screenshot', 'canvas'].includes(CAP)) die('--capture chỉ nhận screenshot hoặc canvas');
if (!OUT) die('thiếu --out <video>.mp4');
const out = path.resolve(OUT); fs.mkdirSync(path.dirname(out), { recursive: true });

const frames = f => { try { return Number(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', f], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()); } catch { return -1; } };

const probe = await P.openDemo(dir, { w: W, h: H, q: Q });
const DUR = await probe.page.evaluate(() => window.DUR); await probe.browser.close();
if (!(DUR > 0)) die(`window.DUR phải là số giây dương (đang là ${DUR})`);
const TOTAL = Math.round(DUR * FPS), TO = TO_ARG === 'end' ? TOTAL : Math.min(TOTAL, Number(TO_ARG));
if (FROM >= TO) die(`khoảng rỗng: --from ${FROM} --to ${TO} (phim có ${TOTAL} khung)`);
const N = TO - FROM;

// Thư mục khúc gắn với đúng lệnh này: đổi kích thước, fps, q, capture, khoảng hay cỡ khúc thì không dùng lại khúc cũ.
// Chỉ một lệnh được làm trên một --out: lệnh cũ còn sống thì dừng, lệnh cũ đã chết (ví dụ bị dừng do hết giờ) thì làm tiếp.
const parts = out + '.parts', lock = path.join(parts, 'pid'), key = JSON.stringify({ W, H, FPS, Q, CAP, FROM, TO, CHUNK, TOTAL });
if (fs.existsSync(parts)) {
  let pid = NaN; try { pid = Number(fs.readFileSync(lock, 'utf8')); } catch {}
  if (Number.isInteger(pid) && pid > 0 && pid !== process.pid) {
    let alive = false; try { process.kill(pid, 0); alive = true; } catch (e) { alive = e.code === 'EPERM'; }
    if (alive) die(`lệnh khác (pid ${pid}) đang render vào ${out}: chờ nó xong hoặc dừng nó trước`);
  }
  let old = ''; try { old = fs.readFileSync(path.join(parts, 'key.json'), 'utf8'); } catch {}
  if (old !== key) { console.log('thông số khác lần trước: bỏ các khúc cũ'); fs.rmSync(parts, { recursive: true, force: true }); }
}
fs.mkdirSync(parts, { recursive: true }); fs.writeFileSync(path.join(parts, 'key.json'), key); fs.writeFileSync(lock, String(process.pid));
for (const n of fs.readdirSync(parts)) if (n.endsWith('.tmp.mp4')) fs.rmSync(path.join(parts, n), { force: true });   // khúc dở của lượt bị dừng

const chunks = []; for (let a = FROM; a < TO; a += CHUNK) chunks.push([a, Math.min(TO, a + CHUNK)]);
const name = ([a, b]) => path.join(parts, `c_${String(a).padStart(6, '0')}_${String(b).padStart(6, '0')}.mp4`);
const todo = chunks.filter(c => { const f = name(c); if (!fs.existsSync(f)) return true; if (frames(f) === c[1] - c[0]) return false; fs.rmSync(f, { force: true }); return true; });
console.log(`phim ${TOTAL} khung; khoảng ${FROM}–${TO - 1}: ${chunks.length} khúc, đã có ${chunks.length - todo.length}, còn ${todo.length}`);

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

let failed = null, done = 0; const t0 = Date.now(), queue = [...todo];
async function renderChunk(page, [a, b]) {
  const final = name([a, b]), tmp = final.replace(/\.mp4$/, '.tmp.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', path.basename(tmp)], { cwd: parts, stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => { ff.on('close', r); ff.on('error', () => r(-1)); });
  let dead = false; ff.stdin.on('error', () => { dead = true; });
  try {
    for (let f = a; f < b && !failed && !dead; f++) {
      await page.evaluate(t => window.render(t), f / FPS);
      const buf = await grab(page);
      if (!ff.stdin.write(buf)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), closed]);
      if ((f - a) % 60 === 59 || f === b - 1) { const lost = await P.glLost(page); if (lost) { failed ??= `mất WebGL (${lost}) ở khung ${f}: ${P.GL_LOST_HELP}`; break; } }
    }
  } catch (e) { failed ??= `khúc ${a}–${b - 1} dừng: ${String(e.message || e).split('\n')[0]}`; }
  ff.stdin.end(); const code = await closed;
  if (failed) { fs.rmSync(tmp, { force: true }); return; }
  const got = frames(tmp);
  if (code !== 0 || got !== b - a) { fs.rmSync(tmp, { force: true }); failed ??= `khúc ${a}–${b - 1} lỗi (ffmpeg mã ${code}, ${got}/${b - a} khung)`; return; }
  fs.renameSync(tmp, final); done += b - a;
  console.log(`xong khúc ${a}–${b - 1} · đã dựng thêm ${done} khung · ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await Promise.all([...Array(Math.min(WK, queue.length))].map(async () => {
  const { browser, page } = await P.openDemo(dir, { w: W, h: H, q: Q });
  try { while (!failed && queue.length) await renderChunk(page, queue.shift()); } finally { await browser.close(); }
}));
if (failed) { console.error(failed + `\nCác khúc đã xong vẫn giữ ở ${parts}: chạy lại đúng lệnh này để làm tiếp.`); P.closeServer(); process.exit(1); }

fs.writeFileSync(path.join(parts, 'list.txt'), chunks.map(c => `file '${path.basename(name(c))}'`).join('\n'));
const merged = path.join(parts, 'merged.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', 'merged.mp4'], { cwd: parts, stdio: ['ignore', 'inherit', 'inherit'] });
const got = frames(merged);
if (got !== N) { fs.rmSync(merged, { force: true }); console.error(`bản nối có ${got} khung, cần ${N}; các khúc vẫn giữ ở ${parts}`); P.closeServer(); process.exit(1); }
fs.renameSync(merged, out); fs.rmSync(parts, { recursive: true, force: true });
console.log('xong', out, `khung ${FROM}–${TO - 1} (${N} khung / tổng ${TOTAL})`, ((Date.now() - t0) / 1000).toFixed(0) + 's');
P.closeServer();

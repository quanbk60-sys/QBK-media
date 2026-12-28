#!/usr/bin/env node
// Thay riêng dải phụ đề trên bản đã dựng, không cần ảnh gốc: vẽ lại nền navy + phụ đề từ scene.json rồi đè lên y 1490–1640.
// Dải này chỉ có nền và phụ đề, nên hình, nhãn, tiếng giữ nguyên. node recaption.mjs ban-cu.mp4 ban-moi.mp4
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawn} from 'node:child_process';
import {loadScene, makeRenderer, fitCaptions, preloadImages} from '../../studio/engine/lib/scene.mjs';
const [src, dst] = process.argv.slice(2), here = path.dirname(new URL(import.meta.url).pathname), Y = 1490, H = 150;
const j = JSON.parse(fs.readFileSync(path.join(here, 'scene.json'), 'utf8')); delete j.narration; delete j.headline;
j.shots = [{start: 0, end: j.duration, elements: []}];
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'recap-')), 'scene.json'); fs.writeFileSync(f, JSON.stringify(j));
const s = loadScene(f); fitCaptions(s); await preloadImages(s); const R = makeRenderer(s), W = s.width, N = Math.round(s.duration * s.fps);
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', `${s.fps}`, '-i', '-', '-filter_complex', `[1:v]format=yuv420p[b];[0:v][b]overlay=0:${Y}:eof_action=repeat[v]`, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', '-c:a', 'copy', '-movflags', '+faststart', dst], {stdio: ['pipe', 'inherit', 'inherit']});
let buf, last = null; // khung chỉ đổi khi sang dòng khác
for (let i = 0; i < N; i++) {
  const T = i / s.fps, cue = s.captionItems.find(c => T >= c.start && T < c.end);
  if (!buf || cue !== last) { R.frame(T); buf = Buffer.from(R.ctx.getImageData(0, Y, W, H).data); last = cue; }
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end(); process.exitCode = await new Promise(r => ff.on('close', r));
console.log(JSON.stringify({frames: N, lines: s.captionItems.length}));

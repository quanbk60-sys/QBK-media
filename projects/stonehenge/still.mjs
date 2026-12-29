// Khung tĩnh để soát: node still.mjs out.jpg [giây ...] -> tờ ghép (mặc định: 85% mỗi cảnh)
import fs from 'node:fs'; import {createCanvas} from '../../studio/engine/node_modules/@napi-rs/canvas/index.js';
import {loadScene, makeRenderer, fitCaptions, preloadImages} from '../../studio/engine/lib/scene.mjs';
const [out, ...a] = process.argv.slice(2), s = loadScene('scene.json'); fitCaptions(s); await preloadImages(s); const R = makeRenderer(s);
const T = a.length ? a.map(Number) : s.shots.map(x => x.start + (x.end - x.start) * 0.85), n = Math.min(T.length, 7), w = 480, h = 853, C = createCanvas(n * w, Math.ceil(T.length / n) * h), c = C.getContext('2d');
T.forEach((t, i) => { R.frame(t); c.drawImage(R.ctx.canvas, i % n * w, Math.floor(i / n) * h, w - 4, h - 4); }); fs.writeFileSync(out, C.toBuffer('image/jpeg', 88));

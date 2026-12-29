// Ảnh bìa 1080×1920 từ thumb.json: node thumb.mjs
import fs from 'node:fs'; import {loadScene, makeRenderer, preloadImages} from '../../studio/engine/lib/scene.mjs';
const s = loadScene('thumb.json'); await preloadImages(s); const R = makeRenderer(s); R.frame(5); fs.writeFileSync('output/thumb.jpg', R.ctx.canvas.toBuffer('image/jpeg', 90));

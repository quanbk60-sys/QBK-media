import test from 'node:test';
import assert from 'node:assert';
import {createCanvas, drawStroke, renderDoc, dense, flatten, PAPERS} from '../bangve/bangve.mjs';
import mau from '../bangve/mau/ngu-phu-thuy-mac.mjs';

const inked = cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n; };

test('mọi loại nét đều vẽ ra mực, kể cả nét đang vẽ dở', () => {
  const pts = [[20, 100], [100, 60], [180, 110], [260, 80]];
  const strokes = [{t: 'line', w: 4, p: pts}, {t: 'line', w: 3, jit: 2, p: pts}, {t: 'ink', w: 30, p: pts.map(q => [...q, 1])}, {t: 'brush', w: 30, c: '#2E6E8E', p: pts},
    {t: 'wash', w: 50, c: '#777777', a: 0.5, p: pts}, {t: 'fill', c: '#C8402A', fade: [60, 120], p: pts}, {t: 'seal', x: 150, y: 100, size: 60, text: 'QBK'}, {t: 'ink', w: 20, p: [[50, 50]]}];
  for (const s of strokes) for (const frac of [0.3, 1]) {
    const cv = createCanvas(300, 200); drawStroke(cv.getContext('2d'), s, 3, frac);
    assert.ok(inked(cv) > 30, `${s.t} frac=${frac}`);
  }
});
test('tẩy xóa được nét đã vẽ', () => {
  const cv = createCanvas(200, 100), g = cv.getContext('2d');
  drawStroke(g, {t: 'line', w: 30, p: [[10, 50], [190, 50]]}, 1); const before = inked(cv);
  drawStroke(g, {t: 'erase', w: 40, p: [[10, 50], [190, 50]]}, 2);
  assert.ok(before > 3000 && inked(cv) < before / 10);
});
test('nội suy nét giữ đúng điểm đầu cuối và lực bút', () => {
  const D = dense([[0, 0, 0.5], [100, 0, 1], [200, 50, 0.2]], 2);
  assert.deepStrictEqual([D[0].x, D[0].y, D[0].p], [0, 0, 0.5]);
  assert.deepStrictEqual([D.at(-1).x, D.at(-1).y, D.at(-1).p], [200, 50, 0.2]);
  assert.ok(D.at(-1).L > 200 && D.every(q => Number.isFinite(q.nx)));
});
test('bức vẽ mẫu: đủ bước, vẽ dần thêm mực qua từng bước', () => {
  assert.ok(mau.steps.length === 5 && flatten(mau).length > 50);
  const small = {...mau, paper: 'none'};
  const a = inked(renderDoc(small, {upto: 2, transparent: true})), b = inked(renderDoc(small, {transparent: true}));
  assert.ok(a > 1000 && b > a, `${a} → ${b}`);
  for (const k of Object.keys(PAPERS)) assert.ok(renderDoc({w: 64, h: 64, paper: k, steps: [{name: 'x', strokes: []}]}).width === 64);
});
test('băng keo che: clip chỉ giữ trong vùng, clipOut chừa vùng', () => {
  const sq = [[0, 0], [100, 0], [100, 100], [0, 100]], box = [[20, 20], [80, 20], [80, 80], [20, 80]];
  const a = createCanvas(100, 100); drawStroke(a.getContext('2d'), {t: 'fill', c: '#000000', soft: 0, p: sq, clip: box}, 1);
  const b = createCanvas(100, 100); drawStroke(b.getContext('2d'), {t: 'fill', c: '#000000', soft: 0, p: sq, clipOut: [box]}, 1);
  const px = (cv, x, y) => cv.getContext('2d').getImageData(x, y, 1, 1).data[3];
  assert.ok(px(a, 50, 50) > 200 && px(a, 5, 5) < 30, 'clip');
  assert.ok(px(b, 50, 50) < 30 && px(b, 5, 5) > 200, 'clipOut');
});

test('tẩy mảng (fill erase) xóa nét bên dưới theo vùng, ngoài vùng giữ nguyên', () => {
  const cv = createCanvas(100, 100), g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 100, 100);
  drawStroke(g, {t: 'fill', erase: true, a: 1, soft: 0, p: [[30, 30], [70, 30], [70, 70], [30, 70]]}, 1);
  const al = (x, y) => g.getImageData(x, y, 1, 1).data[3];
  assert.ok(al(50, 50) < 10 && al(5, 5) > 250);
});

test('tranh tự vẽ Võ Tòng đánh hổ: đủ 5 bước, nét nào cũng hợp lệ', async () => {
  const {default: doc} = await import('../bangve/mau/vo-tong-danh-ho.mjs');
  assert.strictEqual(doc.steps.length, 5);
  for (const it of flatten(doc)) {
    const s = it.s;
    if (s.t === 'seal') continue;
    assert.ok(Array.isArray(s.p) && s.p.length > 0 && s.p.every(q => Number.isFinite(q[0]) && Number.isFinite(q[1])), `nét ${s.t} ở bước ${it.step + 1}`);
  }
});

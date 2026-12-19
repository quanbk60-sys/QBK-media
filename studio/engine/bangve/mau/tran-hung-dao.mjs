// Họa sĩ tự vẽ từ đầu, không ảnh mẫu: "Hưng Đạo Vương trên bến Bạch Đằng", màu nước viền mực, 1080x1920.
// Hình tượng nghệ thuật (không phải chân dung thật): tướng già râu dài, áo bào, giáp vai, áo choàng đỏ bay,
// hai tay đặt trên chuôi kiếm cắm trước mặt; sau lưng là sông Bạch Đằng có hàng cọc, trời giông. Nắng chiếu từ trái.
// Mỗi hình được khai báo một lần (đa giác) rồi dùng lại cho cả 5 bước: phác nét, mảng phẳng, khối, chi tiết, viền mực.
const INK = '#2B2420';
const ell = (cx, cy, rx, ry, n = 28, a0 = 0, a1 = Math.PI * 2) => Array.from({length: n}, (_, i) => { const a = a0 + (a1 - a0) * i / (n - (a1 - a0 >= 6.28 ? 0 : 1)); return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))]; });
const mirror = (pts, cx = 540) => pts.map(([x, y]) => [2 * cx - x, y]).reverse();
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- hình khối (đa giác) ----------
const S = {
  cape: [[330, 650], [610, 640], [780, 650], [880, 700], [975, 800], [1050, 930], [1080, 1080], [1062, 1230], [1010, 1360], [1050, 1500], [1000, 1660], [940, 1800], [900, 1920], [690, 1920], [700, 1300], [690, 800]],
  capeL: [[350, 680], [300, 760], [262, 900], [246, 1100], [236, 1350], [250, 1600], [272, 1920], [340, 1920], [360, 1300], [380, 760]],
  robe: [[378, 990], [702, 990], [738, 1300], [770, 1600], [800, 1920], [280, 1920], [306, 1600], [338, 1300]],
  panel: [[468, 1030], [612, 1030], [632, 1500], [646, 1920], [434, 1920], [448, 1500]],
  chest: [[430, 598], [650, 598], [690, 680], [686, 840], [668, 990], [412, 990], [394, 840], [390, 680]],
  collarL: [[482, 592], [540, 596], [560, 760], [522, 790]],
  collarR: [[540, 596], [598, 592], [576, 700], [552, 740]],
  padL: [[300, 712], [326, 660], [388, 630], [450, 642], [466, 690], [436, 742], [364, 756], [312, 742]],
  padR: [[780, 712], [754, 660], [692, 630], [630, 642], [614, 690], [644, 742], [716, 756], [768, 742]],
  sleeveL: [[318, 720], [440, 700], [470, 820], [516, 970], [540, 1036], [512, 1100], [430, 1152], [330, 1166], [282, 1122], [286, 960], [298, 820]],
  sleeveR: [[762, 720], [640, 700], [610, 820], [564, 970], [540, 1036], [568, 1100], [650, 1152], [750, 1166], [798, 1122], [794, 960], [782, 820]],
  sash: [[380, 985], [700, 985], [706, 1032], [374, 1032]],
  knot: [[420, 1030], [452, 1030], [470, 1140], [458, 1270], [440, 1262], [434, 1150], [404, 1270], [388, 1262], [410, 1140]],
  neck: [[506, 548], [574, 548], [582, 612], [498, 612]],
  face: [[540, 380], [588, 388], [620, 422], [628, 468], [622, 514], [602, 548], [572, 570], [540, 576], [508, 570], [478, 548], [458, 514], [452, 468], [460, 422], [492, 388]],
  earL: [[456, 450], [438, 446], [432, 470], [438, 500], [458, 508]],
  earR: [[624, 450], [642, 446], [648, 470], [642, 500], [622, 508]],
  hair: [[452, 470], [448, 425], [468, 388], [504, 366], [540, 360], [576, 366], [612, 388], [632, 425], [628, 470], [616, 438], [592, 414], [540, 404], [488, 414], [464, 438]],
  bun: ell(540, 330, 44, 36, 24),
  band: [[452, 420], [490, 398], [540, 392], [590, 398], [628, 420], [630, 440], [590, 420], [540, 414], [490, 420], [450, 440]],
  ribbon: [[626, 420], [690, 392], [760, 400], [830, 372], [900, 392], [860, 410], [800, 420], [740, 436], [680, 440], [630, 440]],
  beard: [[482, 540], [500, 560], [520, 572], [540, 576], [560, 572], [580, 560], [598, 540], [606, 600], [596, 670], [572, 740], [548, 800], [538, 808], [526, 760], [498, 690], [480, 610]],
  handL: [[470, 1030], [520, 1020], [552, 1036], [556, 1078], [528, 1098], [484, 1092], [466, 1066]],
  handR: [[610, 1034], [560, 1026], [532, 1046], [532, 1086], [562, 1104], [600, 1098], [614, 1070]],
  pommel: ell(540, 1012, 20, 18, 16),
  grip: [[528, 1020], [552, 1020], [554, 1150], [526, 1150]],
  guard: [[470, 1146], [610, 1146], [600, 1172], [480, 1172]],
  blade: [[524, 1172], [556, 1172], [550, 1800], [540, 1836], [530, 1800]],
};
// nền
const BG = {
  sky: [[0, 0], [1080, 0], [1080, 1180], [0, 1180]],
  cloudDark: [[0, 120], [180, 80], [360, 140], [560, 90], [760, 150], [960, 110], [1080, 160], [1080, 420], [860, 380], [640, 440], [420, 380], [200, 430], [0, 390]],
  light: [[0, 560], [300, 520], [620, 560], [900, 520], [1080, 560], [1080, 900], [0, 900]],
  mtFar: [[0, 1010], [90, 960], [170, 980], [260, 930], [340, 975], [430, 950], [520, 990], [640, 940], [760, 985], [860, 945], [980, 990], [1080, 960], [1080, 1120], [0, 1120]],
  mtNear: [[0, 1080], [120, 1040], [230, 1075], [310, 1050], [380, 1100], [0, 1130]],
  river: [[0, 1110], [1080, 1110], [1080, 1560], [0, 1560]],
  bankL: [[0, 1500], [160, 1470], [300, 1520], [340, 1620], [320, 1920], [0, 1920]],
  bankR: [[1080, 1490], [900, 1530], [820, 1640], [840, 1920], [1080, 1920]],
};
const C = {
  sky: '#8C99A3', sky2: '#D9D0BC', cloud: '#5D6770', mtFar: '#8FA0A6', mtNear: '#6E7F80', river: '#9DAAA5', river2: '#6F8582', bank: '#6B5A45',
  cape: '#9B2F24', capeDk: '#5E1B16', robe: '#2F5662', robeDk: '#1C3540', panel: '#C9A24A', chest: '#8C6A3A', chestDk: '#4F3B22', pad: '#9A7440',
  sleeve: '#33606C', sash: '#B8362A', skin: '#E2B58C', skinDk: '#B98262', hair: '#2E2826', band: '#7A1F1A', beard: '#3B3532', grey: '#9A948C',
  gold: '#D2A94E', grip: '#3A2A20', steel: '#C9CDD0', steelDk: '#7E878C', collar: '#EDE4D0',
};

// ---------- tiện ích nét ----------
const close = p => [...p, p[0]];
const fill = (p, c, o = {}) => ({t: 'fill', c, a: 0.96, soft: 1.5, p, ...o});
const sketch = (p, closed = true) => ({t: 'line', w: 2, c: '#7A6E62', a: 0.3, jit: 1.2, p: closed ? close(p) : p});
const outline = (p, w = 5, closed = true, c = INK, a = 0.9) => ({t: 'ink', w, c, a, dry: 0.12, bleed: 0.25, rough: 0.1,
  p: (closed ? close(p) : p).map((q, i, arr) => [q[0], q[1], 0.65 + 0.45 * Math.abs(Math.sin(i * 1.7 + arr.length))])});
const stroke = (p, w, c, a = 0.85, o = {}) => ({t: 'ink', w, c, a, dry: 0.08, bleed: 0.2, rough: 0.08, p, ...o});
const wash = (p, w, c, a = 0.35, o = {}) => ({t: 'wash', w, c, a, soft: 0.18, core: 0.4, p, ...o});
const fold = (x0, y0, x1, y1, c, w = 6, a = 0.45) => stroke([[x0, y0, 0.3], [(x0 + x1) / 2 + (rnd() - 0.5) * 14, (y0 + y1) / 2, 1], [x1, y1, 0.2]], w, c, a);

// ---------- 1. phác nét ----------
const step1 = {name: 'Phác dáng', strokes: [
  sketch([[0, 1110], [1080, 1110]], false), sketch(BG.mtFar.slice(0, 12), false),
  ...['cape', 'capeL', 'robe', 'chest', 'padL', 'padR', 'sleeveL', 'sleeveR', 'face', 'hair', 'bun', 'beard', 'blade', 'guard', 'handL', 'handR'].map(k => sketch(S[k])),
  // đường dựng: trục giữa người và vạch tỷ lệ đầu (cao khoảng 8 đầu)
  {t: 'line', w: 1.5, c: '#7A6E62', a: 0.18, p: [[540, 300], [540, 1920]]},
  ...[380, 576, 772, 968, 1164].map(y => ({t: 'line', w: 1.5, c: '#7A6E62', a: 0.15, p: [[470, y], [610, y]]})),
]};

// ---------- lớp vẽ từ sau ra trước, kèm băng keo che ----------
// Thứ tự che khuất: phần đứng sau trong danh sách nằm trước mặt. on(id, nét): nét chỉ tô trong phần id và
// chừa các phần đứng trước nó, như họa sĩ màu nước dán băng keo. bg(nét): tô nền, chừa cả người.
const Z = ['cape', 'capeL', 'robe', 'panel', 'chest', 'collarL', 'collarR', 'sash', 'knot', 'sleeveL', 'sleeveR', 'padL', 'padR',
  'blade', 'guard', 'grip', 'pommel', 'handL', 'handR', 'neck', 'earL', 'earR', 'face', 'bun', 'hair', 'band', 'ribbon', 'beard'];
const front = id => Z.slice(Z.indexOf(id) + 1).map(k => S[k]);
const FIG = Z.map(k => S[k]);
const on = (id, st) => ({...st, clip: S[id], clipOut: front(id)});
const bg = st => ({...st, clipOut: FIG});
const COL = {cape: C.cape, capeL: C.cape, robe: C.robe, panel: C.panel, chest: C.chest, collarL: C.collar, collarR: C.collar, sleeveL: C.sleeve, sleeveR: C.sleeve,
  padL: C.pad, padR: C.pad, sash: C.sash, knot: C.sash, blade: C.steel, guard: C.gold, grip: C.grip, pommel: C.gold, handL: C.skin, handR: C.skin,
  neck: C.skin, earL: C.skin, earR: C.skin, face: C.skin, bun: C.hair, hair: C.hair, band: C.band, ribbon: C.band, beard: C.beard};

// ---------- 2. mảng màu phẳng ----------
const step2 = {name: 'Mảng màu', strokes: [
  fill(BG.sky, C.sky, {grad: [0, 0, 0, 1100, C.sky2], soft: 0}),
  bg(fill(BG.mtFar, C.mtFar, {soft: 4, a: 0.85})), bg(fill(BG.mtNear, C.mtNear, {soft: 3, a: 0.85})),
  bg(fill(BG.river, C.river, {grad: [0, 1110, 0, 1560, C.river2], soft: 0})),
  bg(fill(BG.bankL, C.bank, {soft: 3})), bg(fill(BG.bankR, C.bank, {soft: 3})),
  ...Z.map(k => fill(S[k], COL[k], {a: 1, soft: 1, edge: 3})),
]};
// sắc độ loang trong mảng như màu nước: vài vệt đậm nhạt mềm, chỉ trong phần đó
const BIG = ['cape', 'capeL', 'robe', 'panel', 'chest', 'sleeveL', 'sleeveR', 'padL', 'padR', 'face'];
const bloom = () => BIG.flatMap(k => { const P = S[k], xs = P.map(q => q[0]), ys = P.map(q => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], n = k === 'face' ? 2 : 4;
  return Array.from({length: n}, () => { const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), r = Math.min(x1 - x0, y1 - y0) * (0.25 + rnd() * 0.3);
    return on(k, wash([[x - r * 0.4, y], [x + r * 0.4, y + r * 0.2]], r, rnd() < 0.5 ? '#FFF6E0' : '#2A2018', 0.1 + rnd() * 0.08, {soft: 0.35})); }); });

// ---------- 3. khối sáng tối (nắng từ trái) ----------
const step3 = {name: 'Khối sáng tối', strokes: [
  ...bloom(),
  bg(fill(BG.cloudDark, C.cloud, {soft: 40, a: 0.55})),
  bg(wash([[0, 260], [300, 240], [600, 300], [1080, 250]], 160, '#4E5861', 0.3)),
  bg(wash([[0, 760], [400, 720], [800, 760], [1080, 730]], 220, '#F2E8CF', 0.35)),
  bg(wash([[0, 1250], [1080, 1250]], 60, '#E8E2D0', 0.3)),
  bg(fill([[240, 1800], [860, 1800], [900, 1920], [200, 1920]], '#2B241D', {soft: 30, a: 0.4})), // bóng người đổ xuống bờ
  on('cape', fill([[700, 760], [880, 740], [1010, 900], [1040, 1100], [990, 1380], [1020, 1560], [940, 1780], [880, 1920], [700, 1920]], C.capeDk, {soft: 40, a: 0.5})),
  on('capeL', fill(S.capeL, C.capeDk, {grad: [240, 0, 380, 0, C.cape], a: 0.6, soft: 0})),
  on('robe', fill(S.robe, C.robe, {grad: [300, 0, 800, 0, C.robeDk], a: 0.8, soft: 0})),
  on('robe', fill([[280, 1700], [800, 1700], [800, 1920], [280, 1920]], C.robeDk, {soft: 60, a: 0.4})),
  on('panel', fill(S.panel, '#E3C46E', {grad: [434, 0, 646, 0, '#8E6E2C'], a: 0.75, soft: 0})),
  on('chest', fill(S.chest, '#B08A4E', {grad: [390, 620, 700, 940, C.chestDk], a: 0.85, soft: 0})),
  on('sleeveL', fill(S.sleeveL, '#4F8290', {grad: [280, 0, 540, 0, C.sleeve], a: 0.7, soft: 0})),
  on('sleeveL', fill([[290, 1060], [520, 1040], [520, 1170], [290, 1170]], C.robeDk, {soft: 30, a: 0.35})),
  on('sleeveR', fill(S.sleeveR, C.sleeve, {grad: [560, 0, 800, 0, C.robeDk], a: 0.85, soft: 0})),
  on('padL', fill(S.padL, '#CDA25E', {grad: [300, 630, 466, 756, C.chestDk], a: 0.85, soft: 0})),
  on('padR', fill(S.padR, '#B08A4E', {grad: [614, 630, 780, 756, C.chestDk], a: 0.9, soft: 0})),
  on('sash', fill(S.sash, '#D24A3A', {grad: [374, 0, 706, 0, '#7A1F1A'], a: 0.8, soft: 0})),
  on('blade', fill(S.blade, '#F4F6F7', {grad: [524, 0, 556, 0, C.steelDk], a: 0.9, soft: 0})),
  on('guard', fill(S.guard, '#F0CC70', {grad: [470, 1146, 610, 1172, '#8A6A2A'], a: 0.8, soft: 0})),
  on('handL', fill(S.handL, '#EBC39C', {grad: [466, 1020, 556, 1098, C.skinDk], a: 0.6, soft: 0})),
  on('handR', fill(S.handR, C.skin, {grad: [532, 0, 614, 0, C.skinDk], a: 0.7, soft: 0})),
  on('neck', fill(S.neck, C.skinDk, {a: 0.7, soft: 0})),
  on('face', fill([[592, 380], [640, 420], [640, 520], [600, 580], [560, 580], [586, 520], [598, 468], [590, 420]], C.skinDk, {soft: 14, a: 0.6})), // má phải khuất nắng
  on('face', fill([[450, 400], [630, 400], [630, 452], [450, 452]], C.skinDk, {soft: 16, a: 0.35})), // bóng khăn trên trán
  on('face', fill([[470, 488], [500, 482], [512, 520], [484, 530]], '#D99A7A', {soft: 12, a: 0.35})), // má hồng
  on('face', fill([[492, 455], [612, 455], [612, 482], [492, 482]], C.skinDk, {soft: 8, a: 0.25})), // hốc mắt sâu
  on('hair', fill(S.hair, '#4A4440', {grad: [450, 380, 630, 460, C.hair], a: 0.6, soft: 0})),
  on('beard', fill(S.beard, '#5A534E', {grad: [480, 560, 600, 760, '#1E1A18'], a: 0.7, soft: 0})),
]};

// ---------- 4. chi tiết ----------
const arc = (cx, cy, rx, ry, a0, a1, w, c, a = 0.6) => stroke(ell(cx, cy, rx, ry, 14, a0, a1).map((q, i, arr) => [...q, 0.4 + 0.6 * Math.sin(Math.PI * i / (arr.length - 1))]), w, c, a);
const scales = (id, rows, cols, x0, y0, dx, dy, c) => { const out = []; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
  const x = x0 + k * dx + (r % 2) * dx / 2, y = y0 + r * dy; out.push(on(id, stroke([[x - dx * 0.45, y, 0.4], [x, y + dy * 0.7, 1], [x + dx * 0.45, y, 0.4]], 3.2, c, 0.5))); } return out; };
const step4 = {name: 'Chi tiết', strokes: [
  // cọc Bạch Đằng, thuyền xa, gợn sóng
  ...Array.from({length: 16}, (_, i) => { const x = 30 + i * 22 + rnd() * 10, y = 1310 + rnd() * 40 + (i % 3) * 30;
    return bg(stroke([[x, y - 60 - rnd() * 30, 0.6], [x + 2, y, 1]], 7 + rnd() * 3, '#3C2F24', 0.85)); }),
  ...Array.from({length: 10}, (_, i) => { const x = 830 + i * 24 + rnd() * 8, y = 1330 + rnd() * 50;
    return bg(stroke([[x, y - 50 - rnd() * 25, 0.6], [x + 2, y, 1]], 6 + rnd() * 3, '#3C2F24', 0.8)); }),
  ...[[120, 1190, 1], [950, 1215, 0.8], [230, 1165, 0.6]].map(([x, y, k]) => bg(fill([[x - 50 * k, y], [x + 50 * k, y], [x + 34 * k, y + 14 * k], [x - 34 * k, y + 14 * k]], '#3A3230', {a: 0.7, soft: 1}))),
  ...[[120, 1190, 1], [950, 1215, 0.8]].map(([x, y, k]) => bg(fill([[x - 4 * k, y], [x + 30 * k, y - 50 * k], [x + 36 * k, y]], '#6A5E52', {a: 0.6, soft: 1}))),
  ...Array.from({length: 30}, () => { const x = rnd() * 1080, y = 1140 + rnd() * 380, l = 30 + rnd() * 60; return bg(stroke([[x, y, 0.3], [x + l / 2, y + 2, 1], [x + l, y, 0.3]], 3, '#E9E6DA', 0.5)); }),
  // áo choàng: nếp gió
  ...[[760, 700, 900, 1000], [830, 760, 1010, 1200], [740, 900, 870, 1500], [790, 1100, 960, 1700], [720, 1300, 800, 1900]].map(([a, b, c, d]) => on('cape', fold(a, b, c, d, C.capeDk, 10, 0.55))),
  ...[[870, 1000, 1040, 1080], [900, 1300, 1030, 1420], [860, 820, 960, 860]].map(([a, b, c, d]) => on('cape', fold(a, b, c, d, '#C8574A', 7, 0.5))),
  // áo bào, tay áo: nếp vải
  ...[[350, 1100, 320, 1900], [410, 1060, 392, 1900], [670, 1060, 704, 1900], [730, 1150, 768, 1900]].map(([a, b, c, d]) => on('robe', fold(a, b, c, d, C.robeDk, 8, 0.5))),
  ...[[330, 780, 306, 1120], [384, 800, 360, 1150], [440, 880, 410, 1150]].map(([a, b, c, d]) => on('sleeveL', fold(a, b, c, d, C.robeDk, 7, 0.5))),
  ...[[750, 780, 774, 1120], [696, 800, 720, 1150], [640, 880, 670, 1150]].map(([a, b, c, d]) => on('sleeveR', fold(a, b, c, d, C.robeDk, 7, 0.55))),
  on('sleeveL', stroke([[292, 1124, 0.6], [400, 1160, 1], [508, 1104, 0.6]], 9, '#DCC07A', 0.85)), on('sleeveR', stroke([[788, 1124, 0.6], [680, 1160, 1], [572, 1104, 0.6]], 9, '#DCC07A', 0.85)),
  // vạt áo: viền và hoa văn mây
  on('panel', stroke([[470, 1030], [450, 1500], [436, 1920]], 6, '#7E5E22', 0.7)), on('panel', stroke([[610, 1030], [630, 1500], [644, 1920]], 6, '#7E5E22', 0.7)),
  ...Array.from({length: 7}, (_, i) => { const y = 1210 + i * 105; return on('panel', arc(540, y, 30, 20, Math.PI * 0.1, Math.PI * 1.9, 3.5, '#7E5E22', 0.6)); }),
  // vảy giáp ngực, giáp vai nhiều lớp
  ...scales('chest', 8, 7, 408, 630, 44, 44, C.chestDk),
  ...[0, 1, 2].map(i => on('padL', arc(386, 640 + i * 34, 80, 40, Math.PI * 0.05, Math.PI * 0.95, 4, C.chestDk, 0.6))),
  ...[0, 1, 2].map(i => on('padR', arc(694, 640 + i * 34, 80, 40, Math.PI * 0.05, Math.PI * 0.95, 4, C.chestDk, 0.7))),
  // thắt lưng
  on('sash', stroke([[380, 1008], [540, 1014], [700, 1008]], 4, '#7A1F1A', 0.6)),
  // kiếm: gờ lưỡi, chuôi quấn
  on('blade', stroke([[540, 1180, 1], [540, 1790, 0.4]], 3, C.steelDk, 0.6)),
  ...Array.from({length: 7}, (_, i) => on('grip', stroke([[526, 1030 + i * 17], [554, 1040 + i * 17]], 3, '#6E5440', 0.8))),
  // ngón tay
  ...[[492, 1032, 490, 1088], [510, 1026, 508, 1094], [528, 1030, 528, 1094]].map(([a, b, c, d]) => on('handL', stroke([[a, b, 0.4], [c, d, 0.8]], 3, C.skinDk, 0.7))),
  ...[[590, 1036, 592, 1098], [572, 1032, 572, 1102]].map(([a, b, c, d]) => on('handR', stroke([[a, b, 0.4], [c, d, 0.8]], 3, C.skinDk, 0.7))),
  // mặt: lông mày rậm, mắt có mí, mũi, nếp nhăn, môi
  on('face', stroke([[476, 440, 0.5], [502, 443, 1.1], [528, 455, 0.7]], 11, '#231C18', 0.92)), on('face', stroke([[604, 440, 0.5], [578, 443, 1.1], [552, 455, 0.7]], 11, '#231C18', 0.92)), // mày xếch, đầu mày chau lại: nghiêm nghị
  on('face', fill(ell(505, 471, 13, 4.5, 16), '#EFE6D6', {a: 0.9, soft: 0.5})), on('face', fill(ell(575, 471, 13, 4.5, 16), '#E2D6C4', {a: 0.9, soft: 0.5})),
  on('face', fill(ell(506, 471, 5, 4.5, 12), '#3A2418', {a: 1, soft: 0.4})), on('face', fill(ell(574, 471, 5, 4.5, 12), '#3A2418', {a: 1, soft: 0.4})),
  on('face', stroke([[489, 468, 0.4], [504, 464, 1], [521, 469, 0.4]], 4, '#2A1E18', 0.9)), on('face', stroke([[591, 468, 0.4], [576, 464, 1], [559, 469, 0.4]], 4, '#2A1E18', 0.9)),
  on('face', stroke([[492, 482, 0.3], [506, 486, 0.7], [520, 481, 0.3]], 2.4, '#9A6248', 0.55)), on('face', stroke([[588, 482, 0.3], [574, 486, 0.7], [560, 481, 0.3]], 2.4, '#9A6248', 0.55)),
  on('face', stroke([[550, 462, 0.3], [554, 500, 0.8], [548, 514, 1], [532, 512, 0.6]], 5, '#9A6248', 0.7)),
  on('face', stroke([[526, 514, 0.5], [540, 519, 1], [556, 514, 0.5]], 3.5, '#7A4A36', 0.7)),
  on('face', stroke([[478, 500, 0.3], [488, 528, 0.8]], 3, '#A87058', 0.5)), on('face', stroke([[602, 500, 0.3], [592, 528, 0.8]], 3, '#A87058', 0.5)),
  on('face', stroke([[512, 425, 0.3], [540, 421, 0.8], [568, 425, 0.3]], 2.4, '#A87058', 0.45)), on('face', stroke([[516, 433, 0.3], [540, 430, 0.7], [564, 433, 0.3]], 2, '#A87058', 0.4)),
  on('face', stroke([[532, 548, 0.4], [540, 551, 1], [548, 548, 0.4]], 5, '#8A4A3A', 0.7)),
  // ria và râu dài: từng sợi, xen sợi bạc
  stroke([[540, 524, 0.6], [512, 534, 1], [492, 556, 0.9], [484, 600, 0.4]], 12, '#2A2422', 0.95),
  stroke([[540, 524, 0.6], [568, 534, 1], [588, 556, 0.9], [596, 600, 0.4]], 12, '#2A2422', 0.95),
  ...Array.from({length: 30}, (_, i) => { const t = i / 29, x0 = 492 + t * 96, x1 = 518 + t * 40 + (rnd() - 0.5) * 16, yb = 690 + (1 - Math.abs(t - 0.5) * 2) * 110;
    return stroke([[x0, 562 + rnd() * 20, 0.5], [(x0 + x1) / 2 + (rnd() - 0.5) * 10, (562 + yb) / 2, 1], [x1, yb, 0.2]], 2.2 + rnd() * 1.6, i % 4 === 0 ? C.grey : '#1E1A18', 0.7); }),
  // tóc chải ngược, búi tó, nếp khăn
  ...Array.from({length: 12}, (_, i) => { const x = 466 + i * 13; return on('hair', stroke([[x, 452, 0.3], [x + (540 - x) * 0.3, 400, 1], [540 + (x - 540) * 0.2, 368, 0.3]], 2.4, '#6A6460', 0.55)); }),
  ...Array.from({length: 5}, (_, i) => on('bun', arc(540, 330, 40 - i * 7, 32 - i * 6, 3.4, 6.0, 2.2, '#6A6460', 0.5))),
  on('band', stroke([[456, 430], [540, 404], [624, 430]], 3, '#4E1410', 0.6)), ...[[700, 404, 800, 396], [760, 420, 860, 388]].map(([a, b, c, d]) => on('ribbon', stroke([[a, b, 0.3], [c, d, 0.8]], 3, '#4E1410', 0.6))),
]};

// ---------- 5. viền mực, điểm sáng, mưa ----------
const step5 = {name: 'Viền mực', strokes: [
  ...Z.map(k => ({...outline(S[k], ['blade', 'grip', 'pommel', 'collarL', 'collarR', 'earL', 'earR'].includes(k) ? 3.5 : 5,
    !['cape', 'capeL', 'hair', 'beard', 'ribbon', 'earL', 'earR'].includes(k),
    k.startsWith('cape') || k === 'ribbon' ? '#3A1410' : ['handL', 'handR', 'face', 'earL', 'earR', 'neck'].includes(k) ? '#5A3424' : k === 'beard' ? '#1E1A18' : INK,
    k === 'beard' ? 0.5 : 0.85), clipOut: front(k)})),
  stroke([[528, 1190, 0.6], [534, 1780, 0.2]], 3, '#FFFFFF', 0.7), on('padL', stroke([[320, 666, 0.3], [380, 640, 1], [430, 650, 0.3]], 5, '#F5DDA6', 0.75)),
  on('face', stroke([[550, 472, 0.3], [552, 498, 0.8]], 3, '#F7DCC0', 0.7)), fill(ell(509, 469, 2, 2, 8), '#FFFFFF', {a: 0.9, soft: 0}), fill(ell(577, 469, 2, 2, 8), '#FFFFFF', {a: 0.8, soft: 0}),
  ...Array.from({length: 80}, () => { const x = rnd() * 1180 - 50, y = rnd() * 1700, l = 40 + rnd() * 50; return {t: 'line', w: 1.4, c: '#EEF0EC', a: 0.3, p: [[x, y], [x + l * 0.25, y + l]]}; }),
  {t: 'seal', x: 120, y: 1810, size: 90, text: 'QBK'},
]};

export default {title: 'Hưng Đạo Vương trên bến Bạch Đằng', style: 'mau-nuoc', w: 1080, h: 1920, paper: 'giay-muc', steps: [step1, step2, step3, step4, step5]};

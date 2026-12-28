// Sơ đồ vẽ bằng code cho phim tượng moai. Mỗi hàm (ctx, e, k, dur, F): k = giây tính từ e.from.
const GOLD = '#F5C842', W = 1080, RED = '#FF5A4E', LINE = 'rgba(255,255,255,.75)';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ez = q => q * q * (3 - 2 * q);
const txt = (c, F, s, x, y, size, col = '#fff', al = 'center') => { c.font = `${size}px ${F.black}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
const line = (c, pts, col, w, dash) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.setLineDash(dash || []); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]); };
function arrow(c, x0, y0, x1, y1, col, w = 7) { const a = Math.atan2(y1 - y0, x1 - x0), h = w * 3; line(c, [[x0, y0], [x1 - Math.cos(a) * h * 0.7, y1 - Math.sin(a) * h * 0.7]], col, w); c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - h * Math.cos(a - 0.5), y1 - h * Math.sin(a - 0.5)); c.lineTo(x1 - h * Math.cos(a + 0.5), y1 - h * Math.sin(a + 0.5)); c.fill(); }
// Tượng nhìn nghiêng, mặt quay phải; gốc ở mép trước của đế, cao h.
function side(c, h, fill = '#A79C8A') {
  const p = (x, y) => [x * h, -y * h]; c.beginPath(); c.moveTo(...p(-0.36, 0)); c.lineTo(...p(0, 0));
  c.bezierCurveTo(...p(0.03, 0.12), ...p(0.05, 0.28), ...p(-0.02, 0.44)); c.lineTo(...p(0.01, 0.52)); c.lineTo(...p(0.03, 0.56)); c.lineTo(...p(-0.005, 0.6)); c.lineTo(...p(0.02, 0.64)); c.lineTo(...p(0.0, 0.67)); c.lineTo(...p(0.055, 0.7)); c.lineTo(...p(0.0, 0.84)); c.lineTo(...p(0.03, 0.88)); c.lineTo(...p(0.0, 1)); c.lineTo(...p(-0.2, 1));
  c.bezierCurveTo(...p(-0.27, 0.85), ...p(-0.25, 0.6), ...p(-0.25, 0.5)); c.bezierCurveTo(...p(-0.36, 0.36), ...p(-0.36, 0.2), ...p(-0.36, 0)); c.closePath();
  c.fillStyle = fill; c.fill(); c.strokeStyle = '#2B2620'; c.lineWidth = Math.max(3, h * 0.012); c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(...p(-0.13, 0.62)); c.lineTo(...p(-0.15, 0.82)); c.moveTo(...p(-0.2, 0.42)); c.bezierCurveTo(...p(-0.2, 0.25), ...p(-0.14, 0.2), ...p(-0.03, 0.18)); c.stroke(); c.fillStyle = 'rgba(30,25,20,.75)'; c.beginPath(); c.ellipse(-0.035 * h, -0.79 * h, 0.028 * h, 0.02 * h, 0, 0, 7); c.fill();
}
// Tượng nhìn thẳng; gốc ở giữa đế.
function front(c, h, fill = '#A79C8A') {
  c.beginPath(); c.moveTo(-0.22 * h, 0); c.lineTo(0.22 * h, 0); c.bezierCurveTo(0.23 * h, -0.2 * h, 0.27 * h, -0.4 * h, 0.13 * h, -0.5 * h); c.lineTo(0.15 * h, -0.6 * h); c.lineTo(0.13 * h, -h); c.lineTo(-0.13 * h, -h); c.lineTo(-0.15 * h, -0.6 * h); c.lineTo(-0.13 * h, -0.5 * h); c.bezierCurveTo(-0.27 * h, -0.4 * h, -0.23 * h, -0.2 * h, -0.22 * h, 0); c.closePath();
  c.fillStyle = fill; c.fill(); c.strokeStyle = '#2B2620'; c.lineWidth = Math.max(3, h * 0.012); c.lineJoin = 'round'; c.stroke();
  c.fillStyle = 'rgba(30,25,20,.7)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.06 * h, -0.83 * h, 0.032 * h, 0.022 * h, 0, 0, 7); c.fill(); }
  c.beginPath(); c.moveTo(0, -0.86 * h); c.lineTo(-0.032 * h, -0.68 * h); c.lineTo(0.032 * h, -0.68 * h); c.closePath(); c.stroke(); line(c, [[-0.05 * h, -0.61 * h], [0.05 * h, -0.61 * h]], '#2B2620', Math.max(3, h * 0.012)); line(c, [[-0.14 * h, -0.4 * h], [-0.16 * h, -0.16 * h], [-0.02 * h, -0.12 * h]], '#2B2620', Math.max(2, h * 0.009)); line(c, [[0.14 * h, -0.4 * h], [0.16 * h, -0.16 * h], [0.02 * h, -0.12 * h]], '#2B2620', Math.max(2, h * 0.009));
}
const at = (c, x, y, deg, f) => { c.save(); c.translate(x, y); c.rotate(deg * Math.PI / 180); f(); c.restore(); };
// nghiêng qua lại quanh mép đế (đứng trên một mép rồi mép kia)
function rock(c, x, y, h, deg, f = front) { const s = Math.sign(deg) || 1, p = 0.22 * h * s; c.save(); c.translate(x + p, y); c.rotate(deg * Math.PI / 180); c.translate(-p, 0); f(c, h); c.restore(); }
const wave = k => Math.sin(k * 3.6);
// ghim nhỏ thay người: chấm tròn + thân bo tròn (biểu tượng số người, không phải nhân vật)
function pin(c, x, y, h, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y - h * 0.83, h * 0.16, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - h * 0.19, y - h * 0.62, h * 0.38, h * 0.62, h * 0.17); c.fill(); }
function ground(c, y, H) { const g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, '#20395E'); g.addColorStop(1, '#6E8296'); c.fillStyle = g; c.fillRect(0, 0, W, y); c.fillStyle = '#6A6B45'; c.fillRect(0, y, W, H - y); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y, W, 10); }

const mh = (c, F, x = 1050) => { c.save(); c.globalAlpha = 0.8; txt(c, F, 'MINH HỌA', x, 1243, 29, '#fff', 'right'); c.restore(); };

export const SK = {
  // ---- dải nền dưới cùng: hàng tượng nét mờ ----
  emblem(c) { c.globalAlpha *= 0.13; [150, 340, 540, 740, 930].forEach((x, i) => at(c, x, 1890, 0, () => front(c, [150, 180, 210, 180, 150][i], '#F5C842'))); },
  // ---- nửa dưới (y 1225–1475) ----
  big(c, e, k, d, F) { const s = 0.85 + 0.15 * ez(cl(k / 0.3)); c.translate(W / 2, e.y ?? 1370); c.scale(s, s); txt(c, F, e.text, 0, 0, e.size ?? 84, e.color ?? GOLD); if (e.sub) txt(c, F, e.sub, 0, 58, 34, 'rgba(255,255,255,.85)'); },
  walkers(c, e, k, d, F) { mh(c, F); line(c, [[90, 1462], [990, 1462]], 'rgba(255,255,255,.35)', 5); for (let i = 0; i < 4; i++) rock(c, 200 + i * 215 + k * 14, 1460, 205, 9 * wave(k + i * 0.45)); },
  height(c, e, k, d, F) { // tượng gần 10 m cạnh cột người 1,7 m
    mh(c, F);
    const H = 225, y = 1468, q = ez(cl(k / 0.8)); line(c, [[80, y], [1000, y]], 'rgba(255,255,255,.35)', 5); at(c, 330, y, 0, () => front(c, H)); pin(c, 190, y, H * 0.17, '#fff'); line(c, [[425, y - 4], [425, y - H * q]], GOLD, 6); line(c, [[408, y - H * q], [442, y - H * q]], GOLD, 6);
    txt(c, F, 'GẦN 10 MÉT', 470, 1338, 66, GOLD, 'left'); if (k > (e.t2 ?? 1.5)) txt(c, F, '≈ 74 TẤN', 470, 1432, 84, GOLD, 'left'); },
  dbase(c, e, k, d, F) { // trái: đế chữ D nhìn từ trên; phải: thân chúi
    mh(c, F);
    const a = cl(k / 0.4), b = cl((k - (e.t2 ?? 2)) / 0.4), y = 1348; c.save(); c.globalAlpha *= a; c.fillStyle = '#A79C8A'; c.strokeStyle = GOLD; c.lineWidth = 7; c.beginPath(); c.moveTo(120, y - 62); c.lineTo(340, y - 62); c.bezierCurveTo(350, y + 75, 110, y + 75, 120, y - 62); c.closePath(); c.fill(); c.stroke(); txt(c, F, 'ĐẾ HÌNH CHỮ D', 230, 1462, 36); txt(c, F, 'nhìn từ trên', 230, y - 4, 25, '#1B1712'); c.restore();
    c.globalAlpha *= b; const deg = 10 * ez(cl((k - (e.t2 ?? 2)) / 0.8)); line(c, [[600, 1428], [860, 1428]], 'rgba(255,255,255,.4)', 5); at(c, 760, 1428, deg, () => side(c, 175)); line(c, [[727, 1428], [727, 1228]], '#fff', 4, [10, 12]); { const L = 200, r = deg * Math.PI / 180; line(c, [[727, 1428], [727 + L * Math.sin(r), 1428 - L * Math.cos(r)]], GOLD, 5); c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.arc(727, 1428, 178, -Math.PI / 2, -Math.PI / 2 + r); c.stroke(); } txt(c, F, '5–15°', 925, 1335, 54, GOLD); txt(c, F, 'THÂN CHÚI TRƯỚC', 770, 1468, 34); },
  road(c, e, k, d, F) { // mặt cắt ngang lòng đường lõm
    mh(c, F);
    const y = 1330, q = ez(cl(k / 0.7)); c.fillStyle = '#6A6B45'; c.beginPath(); c.moveTo(60, y); c.lineTo(300, y); c.quadraticCurveTo(540, y + 92, 780, y); c.lineTo(1020, y); c.lineTo(1020, y + 84); c.lineTo(60, y + 84); c.fill(); line(c, [[300, y], [380, y + 26], [460, y + 41], [540, y + 46], [620, y + 41], [700, y + 26], [780, y]], GOLD, 6);
    arrow(c, 540, y - 45, 540 - 238 * q, y - 45, '#fff', 6); arrow(c, 540, y - 45, 540 + 238 * q, y - 45, '#fff', 6); txt(c, F, 'RỘNG ≈ 4,5 MÉT', 540, y - 62, 44, GOLD); if (k > (e.t2 ?? 1.8)) txt(c, F, 'LÒNG ĐƯỜNG LÕM', 540, 1462, 38); },
  choice(c, e, k, d, F) { mh(c, F); const y = 1424; line(c, [[540, 1235], [540, 1460]], 'rgba(255,255,255,.3)', 4); rock(c, 270, y, 185, 9 * wave(k)); txt(c, F, 'ĐI BỘ?', 270, 1472, 42, GOLD);
    if (k < (e.t2 ?? 1)) return; for (let i = 0; i < 6; i++) { c.fillStyle = '#8A5A33'; c.beginPath(); c.arc(665 + i * 56, y - 13, 13, 0, 7); c.fill(); c.strokeStyle = '#2B2620'; c.lineWidth = 3; c.stroke(); }
    const dx = 8 * Math.sin(k * 2); c.fillStyle = '#A9743F'; c.fillRect(645 + dx, y - 44, 325, 18); at(c, 668 + dx, y - 58, 90, () => side(c, 270)); txt(c, F, 'NẰM TRÊN GỖ?', 805, 1472, 42, GOLD); },
  quest(c, e, k, d, F) { mh(c, F, 620); const y = 1440; line(c, [[250, y], [830, y]], GOLD, 6, [18, 18]); c.fillStyle = '#6A6B45'; c.beginPath(); c.moveTo(60, y); c.lineTo(150, y - 150); c.lineTo(215, y - 120); c.lineTo(300, y); c.fill(); txt(c, F, 'MỎ ĐÁ', 175, y - 166, 34); c.fillStyle = '#7C756A'; c.fillRect(820, y - 34, 200, 34); [865, 920, 975].forEach(x => at(c, x, y - 34, 0, () => front(c, 110))); txt(c, F, 'BỆ TƯỢNG', 920, y - 166, 34); const s = 1 + 0.07 * Math.sin(k * 5); c.translate(540, y - 40); c.scale(s, s); txt(c, F, '?', 0, 0, 170, GOLD); },
  // ---- ô hình phía trên, vẽ kín 1080×1077 ----
  sway(c, e, k, d, F) { // lắc qua lắc lại rồi nhích tới: nhìn thẳng (trái), vết đế nhìn từ trên (phải)
    ground(c, 800, 1077); const a = 9 * wave(k); rock(c, 300, 850, 540, a); const y = 330; if (Math.abs(a) > 2) arrow(c, 300 - Math.sign(a) * 90, y - 50, 300 + Math.sign(a) * 130, y - 50, GOLD, 10);
    c.fillStyle = 'rgba(11,17,28,.72)'; c.beginPath(); c.roundRect(610, 250, 420, 640, 24); c.fill(); txt(c, F, 'NHÌN TỪ TRÊN', 820, 305, 34); const n = 5, step = cl(k / Math.max(1.5, d * 0.8)) * n; for (let i = 0; i < n; i++) { if (step < i) break; const s = i % 2 ? 1 : -1, x = 820 + s * 26, yy = 830 - i * 108, dD = () => { c.beginPath(); c.moveTo(-88, 22); c.lineTo(88, 22); c.bezierCurveTo(92, -62, -92, -62, -88, 22); c.closePath(); }; c.save(); c.globalAlpha *= i + 1 > step ? 1 : 0.42; at(c, x, yy, s * 13, () => { dD(); c.fillStyle = '#A79C8A'; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke(); }); c.restore(); } },
  ropes(c, e, k) { // buộc dây kéo hai bên + dây giữ phía sau
    ground(c, 760, 1077); const a = 7 * wave(k), x = 540, y = 860, h = 600; c.save(); const s = Math.sign(a) || 1, p = 0.22 * h * s, r = a * Math.PI / 180, hx = x + p + (-p) * Math.cos(r) + 0.86 * h * Math.sin(r), hy = y - 0.86 * h * Math.cos(r) - p * Math.sin(r); c.restore();
    for (const q of [-1, 1]) { const tight = a * q > 0, ex = 540 + q * 455, ey = 800; c.strokeStyle = '#E9D3A0'; c.lineWidth = 9; c.beginPath(); c.moveTo(hx + q * 70, hy); c.quadraticCurveTo((hx + ex) / 2, (hy + ey) / 2 + (tight ? 0 : 60), ex, ey); c.stroke(); }
    rock(c, x, y, h, a); line(c, [[hx - 78, hy + 4], [hx + 78, hy + 4 + a * 1.2]], '#E9D3A0', 16);
    for (const q of [-1, 1]) { const tight = a * q > 0; for (let i = 0; i < 3; i++) pin(c, 540 + q * (380 + i * 58), 895 + (i % 2) * 18, 130, tight ? GOLD : '#E8E4DA'); } },
  trek(c, e, k, d, F) { // 18 người, 100 mét
    ground(c, 700, 1077); const q = ez(cl((k - e.t0) / e.run)), x0 = 120, x1 = 960, x = x0 + (x1 - x0) * q; line(c, [[x0, 935], [x1, 935]], 'rgba(255,255,255,.45)', 12); line(c, [[x0, 935], [x, 935]], GOLD, 12); txt(c, F, '0 MÉT', x0 + 40, 1005, 36); txt(c, F, '100 MÉT', x1 - 50, 1005, 36, GOLD);
    at(c, x0 + 150 + (x1 - x0 - 130) * q, 860, 7, () => { c.rotate(wave(k * 1.4) * 0.05); side(c, 360); }); for (let i = 0; i < 18; i++) pin(c, 135 + (i % 9) * 101, 365 + (i > 8 ? 122 : 0), 104, k > i * 0.05 ? GOLD : 'rgba(255,255,255,.3)'); },
};

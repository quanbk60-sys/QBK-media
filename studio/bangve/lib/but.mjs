// Hộp bút của họa sĩ: bút mực (nét có đậm nhạt, thon hai đầu), bút chì phác, màu nước loang,
// bóng mềm (ướt chồng ướt), gạch bóng, chấm khô. Mọi hàm vẽ thẳng lên ctx của @napi-rs/canvas.
import { rng, gauss, noise2 } from './ngau.mjs';
import { catmull, resample, norm, perp, sub, add, mul, dist, smooth, inflate, cungChieu } from './hinh.mjs';

export const MUC = '#2B1E14'; // mực nâu đen, học từ mẫu (đường viền #482C1B, chỗ đậm nhất #291E13)

// PHA MÀU: màu đo trên ảnh mẫu là màu ĐÃ nằm trên giấy (hoặc trên lớp dưới).
// Màu nước chồng lên theo kiểu nhân (multiply), nên màu cần pha = màu muốn thấy / màu nền, từng kênh.
// Ví dụ: muốn da trông #EBCBA9 trên giấy #F3E8D3 thì pha(#EBCBA9, #F3E8D3).
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function pha(muon, nen = '#F3E8D3') {
  const a = hx(muon), b = hx(nen);
  return '#' + a.map((v, i) => Math.max(0, Math.min(255, Math.round(v / Math.max(1, b[i]) * 255))).toString(16).padStart(2, '0')).join('');
}

export function path(ctx, pts, closed = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (closed) ctx.closePath();
}

// Cắt vùng vẽ theo một hoặc nhiều đa giác (dùng để màu không tràn khỏi khối).
export function clip(ctx, polys) {
  ctx.beginPath();
  for (const p0 of (Array.isArray(polys[0][0]) ? polys : [polys])) {
    const p = cungChieu(p0);
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    ctx.closePath();
  }
  ctx.clip('nonzero');
}

// BÚT MỰC: nét cọ có độ dày thay đổi.
//  w: độ dày lớn nhất (px). taper: [đoạn thon đầu, đoạn thon cuối] theo tỉ lệ độ dài.
//  ap: lực ấn theo t (0..1) trả về 0..1, ví dụ t => 1 - t để nét nhẹ dần.
//  run: độ rung tay (px). dut: xác suất nét đứt quãng nhỏ (mực khô).
export function net(ctx, pts, o = {}) {
  const { w = 3, color = MUC, alpha = 1, taper = [0.12, 0.22], ap = null, run = 0.5, seed = 1, min = 0.18, smoothIt = true, blend = 'source-over' } = o;
  if (!pts || pts.length < 2) return;
  const r = rng(seed);
  const p = resample(smoothIt ? catmull(pts, false, 8) : pts, Math.max(0.8, w * 0.35));
  const n = p.length;
  if (n < 2) return;
  const nz = r() * 100, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    let k = 1;
    if (taper[0] > 0 && t < taper[0]) k = smooth(t / taper[0]);
    if (taper[1] > 0 && t > 1 - taper[1]) k = Math.min(k, smooth((1 - t) / taper[1]));
    k = min + (1 - min) * k;
    if (ap) k *= ap(t);
    const wv = w * k * (0.82 + 0.36 * noise2(i * 0.09 + nz, 0.5));
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
    const nn = norm(perp(sub(b, a)));
    const j = (noise2(i * 0.05 + nz, 3.3) - 0.5) * run * 2;
    const c = add(p[i], mul(nn, j));
    L.push(add(c, mul(nn, wv / 2)));
    R.push(add(c, mul(nn, -wv / 2)));
  }
  ctx.save();
  ctx.globalCompositeOperation = blend;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  path(ctx, [...L, ...R.reverse()]);
  ctx.fill();
  ctx.restore();
}

// Nhiều nét mực song song ngắn (nếp vải, cỏ, rơm). Mỗi phần tử của list là một đường.
export function nets(ctx, list, o = {}) { list.forEach((pts, i) => net(ctx, pts, { ...o, seed: (o.seed || 1) + i * 7 })); }

// BÚT CHÌ PHÁC: 2 lượt nét mảnh run tay, nhạt. Dùng cho bước dựng khối.
export function chi(ctx, pts, o = {}) {
  const { w = 1.6, color = '#5E554B', alpha = 0.5, seed = 3, passes = 2 } = o;
  for (let k = 0; k < passes; k++) net(ctx, pts, { w, color, alpha: alpha * (k ? 0.6 : 1), taper: [0.1, 0.1], run: 1.6, seed: seed + k * 13, min: 0.3 });
}

// Biến dạng mép (Tyler Hobbs): chèn điểm giữa mỗi cạnh, đẩy lệch theo phân phối chuẩn.
function deform(poly, depth, vars, r, maxD) {
  let P = poly, V = vars;
  for (let d = 0; d < depth; d++) {
    const NP = [], NV = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], va = V[i], vb = V[(i + 1) % P.length];
      const L = dist(a, b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const mv = (va + vb) / 2 * (0.6 + 0.8 * r());
      const off = Math.max(-maxD, Math.min(maxD, gauss(r) * L * mv));
      const ang = r() * Math.PI * 2;
      NP.push(a, [m[0] + Math.cos(ang) * off, m[1] + Math.sin(ang) * off]);
      NV.push(va, mv * 0.9);
    }
    P = NP; V = NV;
  }
  return { P, V };
}
function simplify(poly, step) { return resample([...poly, poly[0]], step).slice(0, -1); }

// MÀU NƯỚC LOANG: nhiều lớp mỏng mép lệch nhau chồng lên nhau, mép đậm hơn lòng như màu nước thật.
//  op: độ đậm cuối cùng mong muốn. lop: số lớp. tan: độ loang mép (0.01..0.12).
//  vung: đa giác cắt (màu không tràn khỏi khối). mep: độ đậm viền mép khô (0..1).
export function loang(ctx, poly, o = {}) {
  const { color = '#C9A27E', op = 0.85, lop = 18, tan = 0.05, seed = 5, vung = null, mep = 0.35, blend = 'multiply', maxD = 30, buoc = 18 } = o;
  const r = rng(seed);
  // Nhiều đa giác (các khối dính nhau như sọ và mặt) được tô chung trong một lượt, chỗ giao không bị đậm gấp đôi.
  const list = Array.isArray(poly[0][0]) ? poly : [poly];
  const bases = list.map(p => simplify(cungChieu(p), buoc)).filter(p => p.length >= 3)
    .map(b0 => deform(b0, 2, b0.map(() => tan * (0.5 + r())), r, maxD));
  if (!bases.length) return;
  const a = 1 - Math.pow(1 - op, 1 / lop);
  ctx.save();
  if (vung) clip(ctx, vung);
  ctx.globalCompositeOperation = blend;
  ctx.fillStyle = color;
  for (let i = 0; i < lop; i++) {
    ctx.globalAlpha = a;
    ctx.beginPath();
    for (const base of bases) {
      const { P } = deform(base.P, 3, base.V, r, maxD);
      ctx.moveTo(P[0][0], P[0][1]);
      for (let k = 1; k < P.length; k++) ctx.lineTo(P[k][0], P[k][1]);
      ctx.closePath();
    }
    ctx.fill('nonzero');
  }
  if (mep > 0) {
    ctx.globalAlpha = 0.18 * mep;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    for (const base of bases) { path(ctx, deform(base.P, 2, base.V, r, maxD).P); ctx.stroke(); }
  }
  ctx.restore();
}

// BÓNG MỀM (ướt chồng ướt): tô hình rồi làm nhòe mép. mo: độ nhòe px. Có thể cắt theo vung.
export function mem(ctx, poly, o = {}) {
  const { color = '#B37F5B', op = 0.5, mo = 8, vung = null, blend = 'multiply' } = o;
  ctx.save();
  if (vung) clip(ctx, vung);
  ctx.globalCompositeOperation = blend;
  ctx.globalAlpha = op;
  ctx.filter = `blur(${mo}px)`;
  ctx.fillStyle = color;
  path(ctx, poly);
  ctx.fill();
  ctx.filter = 'none';
  ctx.restore();
}

// BÓNG SẮC: một lớp màu mép rõ, hơi loang, cho bóng đổ dứt khoát (dưới cằm, dưới ngực, khe cơ).
export function bongSac(ctx, poly, o = {}) {
  loang(ctx, poly, { lop: 8, tan: 0.025, mep: 0.6, maxD: 6, buoc: 10, ...o });
}

// GẠCH BÓNG: các nét mảnh song song trong vùng (góc ang, cách nhau gap).
export function gach(ctx, vung, o = {}) {
  const { ang = -0.9, gap = 7, w = 1.1, color = MUC, alpha = 0.35, seed = 9, len = 1 } = o;
  const xs = vung.map(p => p[0]), ys = vung.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 4;
  const d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]], r = rng(seed);
  ctx.save();
  clip(ctx, vung);
  for (let s = -R; s <= R; s += gap * (0.8 + 0.4 * r())) {
    const c = add([cx, cy], mul(nn, s)), h = R * len * (0.7 + 0.3 * r());
    net(ctx, [add(c, mul(d, -h)), add(c, mul(d, h))], { w, color, alpha, taper: [0.2, 0.2], run: 0.4, seed: seed + Math.round(s * 10), smoothIt: false });
  }
  ctx.restore();
}

// CHẤM KHÔ: điểm hạt (rơm, đất, vân gỗ).
export function cham(ctx, vung, o = {}) {
  const { n = 60, r: rad = 1.4, color = MUC, alpha = 0.35, seed = 11 } = o;
  const r = rng(seed), xs = vung.map(p => p[0]), ys = vung.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.save();
  clip(ctx, vung);
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = alpha * (0.4 + 0.6 * r());
    ctx.beginPath();
    ctx.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), rad * (0.5 + r()), rad * (0.4 + 0.6 * r()), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ĐIỂM SÁNG: màu bột trắng ngà (gouache) chấm lên chỗ bắt sáng, dùng ở bước chi tiết.
export function sang(ctx, poly, o = {}) {
  const { color = '#FFF6E6', op = 0.45, mo = 3 } = o;
  mem(ctx, poly, { color, op, mo, blend: 'source-over' });
}

export { inflate };

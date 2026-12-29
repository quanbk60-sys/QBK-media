// Hình học cho họa sĩ: đường cong qua điểm, chia đều, dựng khối chi theo xương có độ dày từng đoạn.
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const len = a => Math.hypot(a[0], a[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const norm = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
export const perp = a => [-a[1], a[0]];
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const fromAngle = (a, l = 1) => [Math.cos(a) * l, Math.sin(a) * l];

// Catmull-Rom: đường cong mượt đi qua đúng các điểm đã đặt (như tay người vẽ nối các điểm mốc).
export function catmull(pts, closed = false, seg = 10) {
  if (pts.length < 3) return seg > 1 && pts.length === 2 ? resampleN(pts, seg) : pts.slice();
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  const out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  if (!closed) out.push(pts[pts.length - 1].slice());
  return out;
}
function resampleN(pts, n) { return Array.from({ length: n + 1 }, (_, i) => lerp2(pts[0], pts[1], i / n)); }

export function polyLen(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]); return s; }

// Chia lại đường theo bước đều (px), để nét mực có độ dày đổi đều.
export function resample(pts, step = 3) {
  if (pts.length < 2) return pts.slice();
  const out = [pts[0].slice()];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = dist(a, b);
    let pos = step - carry;
    while (pos <= d) { out.push(lerp2(a, b, pos / d)); pos += step; }
    carry = d - (pos - step);
  }
  const last = pts[pts.length - 1];
  if (dist(out[out.length - 1], last) > step * 0.3) out.push(last.slice());
  return out;
}

export function bez(p0, p1, p2, p3, n = 24) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  });
}
export function quad(p0, c, p1, n = 16) {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * p0[k] + 2 * u * t * c[k] + t * t * p1[k]); });
}
export function ellipse(cx, cy, rx, ry, rot = 0, a0 = 0, a1 = Math.PI * 2, n = 48) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(a0, a1, i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    return [cx + x * c - y * s, cy + x * s + y * c];
  });
}

// Biến đổi điểm theo hệ tọa độ cục bộ: phóng s, lật ngang fx, xoay r, dời tới (x, y).
export function tf(pts, { x = 0, y = 0, s = 1, r = 0, fx = false } = {}) {
  const c = Math.cos(r), sn = Math.sin(r);
  return pts.map(([px, py]) => { px *= fx ? -s : s; py *= s; return [x + px * c - py * sn, y + px * sn + py * c]; });
}
export const tfp = (p, o) => tf([p], o)[0];

// Nội suy hồ sơ độ dày: [[t, w], ...] với t từ 0 đến 1, đường cong mượt giữa các mốc.
export function profile(stops) {
  return t => {
    if (t <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const [t0, w0] = stops[i - 1], [t1, w1] = stops[i];
        return lerp(w0, w1, smooth((t - t0) / (t1 - t0)));
      }
    }
    return stops[stops.length - 1][1];
  };
}

// Dựng khối chi theo xương: spine là các điểm xương (đi qua bằng Catmull-Rom),
// wl/wr là hồ sơ độ dày bên trái/phải tính theo chiều đi của xương (px).
// Trả về hai đường viền L, R (cùng chiều xương) và đa giác kín poly.
export function limb(spine, wl, wr, n = 40) {
  const sp = resample(catmull(spine, false, 12), Math.max(1, polyLen(catmull(spine, false, 12)) / n));
  const L = [], R = [];
  const fl = Array.isArray(wl) ? profile(wl) : wl, fr = Array.isArray(wr) ? profile(wr) : wr;
  for (let i = 0; i < sp.length; i++) {
    const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)];
    const nn = norm(perp(sub(b, a))), t = i / (sp.length - 1);
    L.push(add(sp[i], mul(nn, -fl(t))));
    R.push(add(sp[i], mul(nn, fr(t))));
  }
  return { L, R, spine: sp, poly: [...L, ...R.slice().reverse()] };
}

// Cắt một đoạn của đường theo tỉ lệ độ dài (0..1): để đi nét chỉ một phần viền.
export function part(pts, t0, t1) {
  const total = polyLen(pts), a = total * t0, b = total * t1, out = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], d = dist(p, q);
    if (acc + d >= a && acc <= b) {
      const s = clamp((a - acc) / (d || 1)), e = clamp((b - acc) / (d || 1));
      if (!out.length) out.push(lerp2(p, q, s));
      out.push(lerp2(p, q, e));
    }
    acc += d;
  }
  return out;
}

// Nới hoặc thu đa giác theo pháp tuyến (gần đúng, đủ cho vùng cắt màu).
export function inflate(poly, d) {
  const n = poly.length, out = [];
  let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const a = poly[(i - 1 + n) % n], b = poly[(i + 1) % n];
    const nn = norm(perp(sub(b, a)));
    out.push(add(poly[i], mul(nn, -d * sgn)));
  }
  return out;
}

export function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

// Đưa đa giác về cùng một chiều (cùng dấu diện tích). Tô nhiều đa giác chồng nhau theo luật nonzero
// mà ngược chiều thì chỗ chồng bị khuyết trắng, nên mọi đa giác đều phải qua hàm này trước khi tô.
export function cungChieu(poly) {
  let a = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a < 0 ? poly.slice().reverse() : poly;
}

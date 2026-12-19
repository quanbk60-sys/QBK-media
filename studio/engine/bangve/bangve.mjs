// Bảng vẽ QBK: họa sĩ vẽ bằng nét cọ (giống người vẽ trên Paint), không dựng hình bằng code hình học.
// Một bức vẽ = doc JSON gồm các bước (phác nét → mảng màu → khối → chi tiết → hoàn thiện), mỗi bước là danh sách nét.
// Nét: line (bút phác), ink (bút lông thủy mặc), brush (cọ sơn), wash (mực loang, màu nước), fill (mảng màu), erase (tẩy), seal (dấu son).
// Xem README.md cùng thư mục. Xuất PNG, ảnh từng bước, và timelapse MP4 phát lại từng nét.
import {createCanvas, GlobalFonts} from '@napi-rs/canvas'; // bản riêng của bangve/ (xem package.json)
export {createCanvas};

const FONT_DIR = new URL('../fonts/', import.meta.url).pathname;
GlobalFonts.registerFromPath(FONT_DIR + 'Inter-Bold.otf', 'BVSans');

// ---------- tiện ích ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed = 1) { // mulberry32
  let s = (seed * 2654435761) >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// nhiễu 1 chiều mượt (value noise), trả về -1..1
function noise1(seed) {
  const r = rng(seed), tab = Array.from({length: 256}, () => r() * 2 - 1);
  return x => { const i = Math.floor(x), f = x - i, a = tab[i & 255], b = tab[(i + 1) & 255], u = f * f * (3 - 2 * f); return a + (b - a) * u; };
}
function hexRgb(c) {
  const h = c.replace('#', ''); const v = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
const shade = (c, k) => { const [r, g, b] = hexRgb(c); const f = v => Math.round(clamp(k >= 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; };

// Điểm nét: [x, y] hoặc [x, y, lực]. Nội suy Catmull-Rom thành chuỗi điểm dày, có độ dài tích lũy.
export function dense(P, step = 2, closed = false) {
  const pts = P.map(p => [p[0], p[1], p[2] ?? 1]);
  if (closed && pts.length > 2) pts.push(pts[0]);
  if (pts.length === 1) return [{x: pts[0][0], y: pts[0][1], p: pts[0][2], L: 0, nx: 0, ny: 1}]; // một chấm
  const out = [], n = pts.length;
  const get = i => closed ? pts[((i % (n - 1)) + (n - 1)) % (n - 1)] : pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1), p1 = pts[i], p2 = pts[i + 1], p3 = get(i + 2);
    const m = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      const cr = k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push({x: cr(0), y: cr(1), p: Math.max(0, cr(2))});
    }
  }
  const last = pts[n - 1]; out.push({x: last[0], y: last[1], p: last[2]});
  let L = 0; out[0].L = 0;
  for (let i = 1; i < out.length; i++) { L += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y); out[i].L = L; }
  for (let i = 0; i < out.length; i++) { // pháp tuyến
    const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)];
    let tx = b.x - a.x, ty = b.y - a.y; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    out[i].nx = -ty; out[i].ny = tx;
  }
  return out;
}
export const strokeLength = s => s.t === 'seal' ? 60 : (s.p && s.p.length > 1 ? dense(s.p, 6, s.t === 'fill').at(-1).L : 30);

function bbox(S, pad) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const q of S) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
  return {x: Math.floor(x0 - pad), y: Math.floor(y0 - pad), w: Math.ceil(x1 - x0 + 2 * pad) + 1, h: Math.ceil(y1 - y0 + 2 * pad) + 1};
}

// Dải nét có bề rộng thay đổi (cho ink, brush, wash). Trả về {left, right} theo hệ tọa độ đã trừ gốc ox, oy.
function ribbon(S, s, ox, oy, seed, rough) {
  const w = s.w ?? 20, taper = s.taper !== false && S.at(-1).L > 0, Lt = S.at(-1).L || 1;
  const nl = noise1(seed + 11), nr = noise1(seed + 29), sc = 1 / Math.max(4, w * 0.7);
  const left = [], right = [];
  for (const q of S) {
    let hw = w * 0.5 * q.p;
    if (taper) hw *= (0.3 + 0.7 * smooth(0, w * 0.9, q.L)) * (0.25 + 0.75 * smooth(0, w * 1.3, Lt - q.L));
    const el = hw * (1 + rough * nl(q.L * sc)), er = hw * (1 + rough * nr(q.L * sc));
    left.push([q.x - ox + q.nx * el, q.y - oy + q.ny * el, hw]);
    right.push([q.x - ox - q.nx * er, q.y - oy - q.ny * er, hw]);
  }
  return {left, right};
}
function fillRibbon(g, rb, S, ox, oy, taper = true) {
  const {left, right} = rb;
  g.beginPath(); g.moveTo(left[0][0], left[0][1]);
  for (const p of left) g.lineTo(p[0], p[1]);
  for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
  g.closePath(); g.fill();
  // đầu tròn để nét ngắn không bị nhọn méo
  for (const i of (taper ? [0] : [0, S.length - 1])) { const r = left[i][2]; if (r > 0.5) { g.beginPath(); g.arc(S[i].x - ox, S[i].y - oy, r, 0, Math.PI * 2); g.fill(); } }
}
// Tấm nháp cho từng nét, đúng cỡ khung bao của nét. Không dùng chung một tấm lớn: thư viện canvas bản mới vẽ trễ (deferred),
// dán một tấm lớn rồi xóa đi dùng tiếp buộc nó chép cả tấm mỗi nét, rất chậm.
function scratch(w, h) { const off = createCanvas(w, h); return {off, g: off.getContext('2d')}; }
// Dán tấm nháp lên ctx tại B.x, B.y. blur > 0: làm mờ ngay trên một tấm nhỏ cỡ nét rồi mới dán
// (đặt filter trên canvas lớn khiến thư viện làm mờ cả khổ 1080x1920 mỗi nét, chậm hơn khoảng 40 lần).
function paste(ctx, off, B, blur = 0) {
  if (blur > 0) { const t = createCanvas(B.w, B.h), g = t.getContext('2d'); g.filter = `blur(${blur.toFixed(1)}px)`; g.drawImage(off, 0, 0); off = t; }
  ctx.drawImage(off, B.x, B.y);
}
function cut(S, frac) { if (frac >= 1) return S; const n = Math.max(1, Math.round(S.length * clamp(frac))); return S.slice(0, n); }

// ---------- vẽ một nét ----------
// frac < 1: nét đang vẽ dở (timelapse). Độ dài và độ khô tính theo cả nét để nét dở trùng với nét xong.
// Băng keo che (masking) như họa sĩ màu nước: clip = chỉ tô trong vùng, clipOut = tô quanh, chừa vùng.
// Mỗi cái là một đa giác hoặc danh sách đa giác; mép được làm mượt giống hệt nét fill nên khớp với hình đã tô.
const polys = v => !v || !v.length ? [] : Array.isArray(v[0]?.[0]) ? v.filter(P => P.length > 2) : v.length > 2 ? [v] : [];
function maskPath(g, poly) { const D = dense(poly, 3, true); g.moveTo(D[0].x, D[0].y); for (const q of D) g.lineTo(q.x, q.y); g.closePath(); }
// Khung bao một nét (đã cộng lề cho bề rộng, độ nhòe, viền), cắt theo khổ tranh. null nếu nét nằm ngoài tranh.
function strokeBox(s, W, H) {
  if (!s.p || !s.p.length) return null;
  const xs = s.p.map(q => q[0]), ys = s.p.map(q => q[1]);
  const pad = Math.ceil((s.w ?? 60) * 1.6 + (s.soft ?? 0) * 4 + (s.edge ?? 0) * 3 + 40);
  const x0 = Math.max(0, Math.floor(Math.min(...xs) - pad)), y0 = Math.max(0, Math.floor(Math.min(...ys) - pad));
  const x1 = Math.min(W, Math.ceil(Math.max(...xs) + pad)), y1 = Math.min(H, Math.ceil(Math.max(...ys) + pad));
  return x1 > x0 && y1 > y0 ? {x: x0, y: y0, w: x1 - x0, h: y1 - y0} : null;
}
export function drawStroke(ctx, s, seed = 1, frac = 1) {
  if (s.clip || s.clipOut) {
    // tấm nháp chỉ to bằng khung bao của nét (không lấy cả khổ tranh: nghìn nét có băng keo sẽ ngốn hàng chục GB bộ nhớ)
    const W = ctx.canvas.width, H = ctx.canvas.height, B = strokeBox(s, W, H);
    if (!B) return;
    const tmp = createCanvas(B.w, B.h), g = tmp.getContext('2d');
    g.translate(-B.x, -B.y);
    drawStroke(g, {...s, clip: undefined, clipOut: undefined}, seed, frac);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000';
    const ins = polys(s.clip);
    if (ins.length) { // giữ phần trong hợp các vùng clip
      const keep = createCanvas(B.w, B.h), k = keep.getContext('2d'); k.fillStyle = '#000'; k.translate(-B.x, -B.y);
      for (const P of ins) { k.beginPath(); maskPath(k, P); k.fill(); }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(keep, 0, 0);
    }
    g.globalCompositeOperation = 'destination-out'; g.translate(-B.x, -B.y);
    for (const P of polys(s.clipOut)) { g.beginPath(); maskPath(g, P); g.fill(); }
    ctx.drawImage(tmp, B.x, B.y);
    return;
  }
  const a = s.a ?? 1, c = s.c ?? '#1B1A17';
  if (s.t === 'seal') return drawSeal(ctx, s, frac);
  if (!s.p || !s.p.length) return;
  const closed = s.t === 'fill';
  const full = dense(s.p, 2, closed), S = cut(full, frac);
  if (S.length < 1) return;
  const Ltot = full.at(-1).L || 1;
  ctx.save();
  switch (s.t) {
    case 'line': case 'erase': {
      if (s.t === 'erase') ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = s.w ?? 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const jit = s.jit ?? 0, passes = jit ? 3 : 1, r = rng(seed);
      for (let k = 0; k < passes; k++) {
        if (jit) { ctx.globalAlpha = a * 0.55; ctx.lineWidth = (s.w ?? 4) * (0.6 + r() * 0.5); }
        const dx = jit ? (r() - 0.5) * jit : 0, dy = jit ? (r() - 0.5) * jit : 0;
        ctx.beginPath(); ctx.moveTo(S[0].x + dx, S[0].y + dy);
        for (const q of S) ctx.lineTo(q.x + dx, q.y + dy);
        if (S.length === 1) { ctx.arc(S[0].x, S[0].y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); } else ctx.stroke();
      }
      break;
    }
    case 'ink': case 'brush': {
      const w = s.w ?? 20, pad = w * 2 + 12, B = bbox(full, pad);
      const {off, g} = scratch(B.w, B.h);
      const rough = s.rough ?? (s.t === 'ink' ? 0.16 : 0.1);
      const rb = ribbon(S, s, B.x, B.y, seed, rough);
      g.fillStyle = c; fillRibbon(g, rb, S, B.x, B.y, s.taper !== false && frac >= 1);
      const K = Math.max(6, Math.min(26, Math.round(w / 2.2))), r = rng(seed + 3);
      if (s.t === 'brush') { // vệt lông cọ sáng tối trong nét sơn
        g.lineCap = 'round'; g.globalCompositeOperation = 'source-atop';
        for (let k = 0; k < K; k++) {
          const o = -0.9 + 1.8 * (k + r()) / K, tone = (r() - 0.5) * (s.vary ?? 0.35);
          g.strokeStyle = shade(c, tone); g.globalAlpha = 0.35 + r() * 0.3; g.lineWidth = Math.max(1, w / K * (0.6 + r()));
          g.beginPath();
          for (let i = 0; i < S.length; i++) { const L = rb.left[i], R = rb.right[i], t = (o + 1) / 2; const x = R[0] + (L[0] - R[0]) * t, y = R[1] + (L[1] - R[1]) * t; i ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.stroke();
        }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      }
      const dry = s.dry ?? (s.t === 'ink' ? 0.25 : 0.12);
      if (dry > 0) { // bút khô: các sợi lông hết mực để lại vệt trắng, nhiều dần về cuối nét
        g.globalCompositeOperation = 'destination-out'; g.lineCap = 'butt';
        for (let k = 0; k < K; k++) {
          const t = (k + 0.2 + r() * 0.6) / K, start = 1 - dry * (0.35 + 1.6 * r()), gapSeed = noise1(seed * 7 + k);
          g.lineWidth = Math.max(0.8, (w / K) * (0.35 + r() * 0.5)); g.globalAlpha = 0.7 + r() * 0.3;
          let on = false; g.beginPath();
          for (let i = 0; i < S.length; i++) {
            const u = S[i].L / Ltot, dryHere = u > start || gapSeed(S[i].L / 9) > 1.05 - dry * 0.9;
            const L = rb.left[i], R = rb.right[i], x = R[0] + (L[0] - R[0]) * t, y = R[1] + (L[1] - R[1]) * t;
            if (dryHere) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false;
          }
          g.stroke();
        }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      }
      const bleed = s.bleed ?? (s.t === 'ink' ? 0.35 : 0);
      if (bleed > 0) { ctx.globalAlpha = a * bleed; paste(ctx, off, B, Math.max(1.5, w * 0.14)); }
      ctx.globalAlpha = a; paste(ctx, off, B);
      break;
    }
    case 'wash': { // mực loang, màu nước: mảng mềm, mép nhòe
      const w = s.w ?? 60, soft = s.soft ?? 0.14, pad = w * 1.2 + 20, B = bbox(full, pad);
      const {off, g} = scratch(B.w, B.h);
      g.fillStyle = c;
      const rb = ribbon(S, {...s, taper: s.taper ?? false}, B.x, B.y, seed, s.rough ?? 0.25);
      fillRibbon(g, rb, S, B.x, B.y, false);
      // lõi mềm loang ra + một lớp gần sắc giữ hình, mép đọng mực nhẹ như giấy dó thấm nước
      ctx.globalAlpha = a; paste(ctx, off, B, Math.max(1, w * soft));
      ctx.globalAlpha = a * (s.core ?? 0.45); paste(ctx, off, B, Math.max(0.8, w * 0.035));
      break;
    }
    case 'fill': { // mảng màu kín. erase: tẩy theo mảng. soft: mép mềm (px). edge: viền đậm kiểu màu nước khô. fade: [y0, y1] mờ dần theo chiều dọc. grad: chuyển màu
      const soft = s.soft ?? 0, edge = s.edge && frac >= 1 ? s.edge : 0, B = bbox(S, soft * 3 + edge * 2 + 4);
      const {off, g} = scratch(B.w, B.h);
      g.translate(-B.x, -B.y); g.fillStyle = c;
      if (s.grad) { // grad: [x0, y0, x1, y1, màu2]: chuyển màu từ c sang màu2 (tô khối sáng tối)
        const [x0, y0, x1, y1, c2] = s.grad, gr = g.createLinearGradient(x0, y0, x1, y1);
        gr.addColorStop(0, c); gr.addColorStop(1, c2); g.fillStyle = gr;
      } else if (s.fade) { // chân núi tan vào sương
        const [r0, g0, b0] = hexRgb(c), gr = g.createLinearGradient(0, s.fade[0], 0, s.fade[1]);
        gr.addColorStop(0, `rgba(${r0},${g0},${b0},1)`); gr.addColorStop(1, `rgba(${r0},${g0},${b0},0)`); g.fillStyle = gr;
      }
      const path = () => { g.beginPath(); g.moveTo(S[0].x, S[0].y); for (const q of S) g.lineTo(q.x, q.y); g.closePath(); };
      path(); g.fill();
      if (s.erase) ctx.globalCompositeOperation = 'destination-out'; // tẩy mảng: xóa nét bên dưới, lộ giấy thật (che vật phía sau)
      ctx.globalAlpha = a; paste(ctx, off, B, soft);
      if (edge) {
        const e = scratch(B.w, B.h); e.g.translate(-B.x, -B.y); e.g.strokeStyle = shade(c, -0.25); e.g.lineWidth = edge;
        e.g.beginPath(); e.g.moveTo(S[0].x, S[0].y); for (const q of S) e.g.lineTo(q.x, q.y); e.g.closePath(); e.g.stroke();
        ctx.globalAlpha = a * 0.5; paste(ctx, e.off, B, Math.max(0.6, edge * 0.4));
      }
      break;
    }
    default: throw new Error(`Nét không rõ loại "${s.t}"`);
  }
  ctx.restore();
}

function drawSeal(ctx, s, frac) { // dấu son: ô vuông đỏ mép sần, chữ khắc trắng
  const sz = s.size ?? 70, x = s.x - sz / 2, y = s.y - sz / 2, r = rng(s.seed ?? 5);
  const off = createCanvas(Math.ceil(sz + 8), Math.ceil(sz + 8)), g = off.getContext('2d');
  g.fillStyle = s.c ?? '#B8312A'; g.beginPath();
  const pts = [], n = 28;
  for (let i = 0; i < n; i++) { const t = i / n * 4, side = Math.floor(t), f = t - side, j = (r() - 0.5) * sz * 0.04;
    const P = [[0, 0], [sz, 0], [sz, sz], [0, sz]], A = P[side], B = P[(side + 1) % 4];
    pts.push([4 + A[0] + (B[0] - A[0]) * f + j, 4 + A[1] + (B[1] - A[1]) * f + j]); }
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  if (s.text) {
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(s.text).split('\n');
    let fs = sz * (lines.length > 1 ? 0.36 : 0.5);
    g.font = `${fs}px BVSans`;
    const wid = Math.max(...lines.map(ln => g.measureText(ln).width)); // chữ dài thì thu nhỏ cho nằm gọn trong dấu
    if (wid > sz * 0.8) { fs *= sz * 0.8 / wid; g.font = `${fs}px BVSans`; }
    lines.forEach((ln, i) => g.fillText(ln, 4 + sz / 2, 4 + sz / 2 + (i - (lines.length - 1) / 2) * fs * 1.05));
  }
  for (let i = 0; i < 40; i++) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${(r() * 0.6).toFixed(2)})`; g.fillRect(4 + r() * sz, 4 + r() * sz, 1 + r() * 3, 1 + r() * 2); }
  ctx.save(); ctx.globalAlpha = (s.a ?? 0.92) * clamp(frac); ctx.drawImage(off, x - 4, y - 4); ctx.restore();
}

// ---------- giấy ----------
export const PAPERS = {
  'giay-do':  {color: '#EEE6D3', grain: 0.6, fiber: 0.7, vignette: 0.25},
  'giay-muc': {color: '#F3EADB', grain: 0.5, fiber: 0.3, vignette: 0.15},
  'trang':    {color: '#FFFFFF', grain: 0.15, fiber: 0, vignette: 0},
  'kraft':    {color: '#D8C3A0', grain: 0.7, fiber: 0.5, vignette: 0.2},
  'bang-phan':{color: '#2F4A3A', grain: 0.5, fiber: 0, vignette: 0.3},
  'toi':      {color: '#14202B', grain: 0.3, fiber: 0, vignette: 0.35},
};
export function paintPaper(ctx, W, H, paper = 'giay-do') {
  const P = typeof paper === 'string' ? (PAPERS[paper] || {color: paper, grain: 0.3}) : {...PAPERS['giay-do'], ...paper};
  ctx.fillStyle = P.color; ctx.fillRect(0, 0, W, H);
  const r = rng(17), dark = hexRgb(P.color).reduce((a, b) => a + b) < 384;
  const tone = dark ? '255,255,255' : '60,45,25';
  for (let i = 0; i < W * H / 900 * (P.grain ?? 0); i++) { ctx.fillStyle = `rgba(${tone},${(r() * 0.05).toFixed(3)})`; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
  for (let i = 0; i < 260 * (P.fiber ?? 0); i++) { // sợi giấy dó
    ctx.strokeStyle = `rgba(${tone},${(0.03 + r() * 0.05).toFixed(3)})`; ctx.lineWidth = 0.6 + r() * 0.8;
    const x = r() * W, y = r() * H, a = r() * Math.PI, l = 10 + r() * 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 8, y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 8, x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
  }
  for (let i = 0; i < 14 * (P.grain ?? 0); i++) { // vết ố lớn rất nhạt
    const x = r() * W, y = r() * H, rad = 80 + r() * 260, g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${tone},${(r() * 0.035).toFixed(3)})`); g.addColorStop(1, `rgba(${tone},0)`); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  if (P.vignette) { // tối góc rất êm, không để lộ vòng tròn
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2), v = P.vignette * 0.4;
    for (let i = 0; i <= 8; i++) { const t = i / 8; g.addColorStop(t, `rgba(40,30,15,${(v * Math.pow(t, 2.2)).toFixed(4)})`); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // nhiễu hạt từng điểm ảnh: xóa vệt bậc thang (banding) của các lớp chuyển màu rất nhạt
  const im = ctx.getImageData(0, 0, W, H), d = im.data, rr = rng(23);
  for (let i = 0; i < d.length; i += 4) { const n = (rr() + rr() - 1) * 3.2; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  ctx.putImageData(im, 0, 0);
}

// ---------- bức vẽ ----------
// doc = {w, h, paper, steps: [{name, strokes: [...]}]}. Mỗi nét có thể có seed riêng; mặc định theo thứ tự.
export function flatten(doc) {
  const list = []; let i = 0;
  doc.steps.forEach((st, si) => st.strokes.forEach(s => { list.push({s, step: si, seed: s.seed ?? (i * 7919 + 13)}); i++; }));
  return list;
}
export function newLayers(doc) {
  const W = doc.w ?? 1080, H = doc.h ?? 1920;
  const paper = createCanvas(W, H); if (doc.paper !== 'none') paintPaper(paper.getContext('2d'), W, H, doc.paper ?? 'giay-do');
  return {W, H, paper, art: createCanvas(W, H)};
}
// Vẽ một lượt, gọi onStep(i, canvas đã ghép) sau mỗi bước (i tính từ 1). Dùng cho --stages: không vẽ lại từ đầu mỗi bước.
export function renderSteps(doc, onStep, {transparent = false} = {}) {
  const L = newLayers(doc), g = L.art.getContext('2d'), items = flatten(doc);
  const out = transparent ? null : createCanvas(L.W, L.H), o = out?.getContext('2d');
  let k = 0;
  doc.steps.forEach((st, si) => {
    while (k < items.length && items[k].step === si) { drawStroke(g, items[k].s, items[k].seed); k++; }
    if (transparent) return onStep(si + 1, L.art);
    o.clearRect(0, 0, L.W, L.H); o.drawImage(L.paper, 0, 0); o.drawImage(L.art, 0, 0); onStep(si + 1, out);
  });
}
// Vẽ đến hết bước `upto` (tính từ 1). Trả về canvas đã ghép giấy + nét.
export function renderDoc(doc, {upto = Infinity, transparent = false} = {}) {
  const L = newLayers(doc), g = L.art.getContext('2d');
  for (const it of flatten(doc)) if (it.step < upto) drawStroke(g, it.s, it.seed);
  if (transparent) return L.art;
  const out = createCanvas(L.W, L.H), o = out.getContext('2d'); o.drawImage(L.paper, 0, 0); o.drawImage(L.art, 0, 0);
  return out;
}

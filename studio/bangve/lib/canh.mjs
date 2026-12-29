// BỐI CẢNH LÀNG QUÊ VIỆT (học từ thu-vien/lang-que-nguoi-khong-lo):
// tre, chuối, cây lớn, nhà tranh, chum, rổ, đất, núi xa, chim, dân làng nhỏ (trung cảnh), người quay lưng (tiền cảnh).
// Luật chiều sâu học từ mẫu: càng xa càng nhạt, nét càng mảnh, màu càng ngả xám xanh; gần thì đậm, nét dày.
import { rng } from './ngau.mjs';
import { add, mul, catmull, ellipse, lerp2, limb } from './hinh.mjs';
import { net, loang, mem, gach, cham, sang, pha, chi } from './but.mjs';

export const MAU = {
  tre: '#A6A784', treDam: '#6E7352', laXa: '#C1B894', la: '#92906B', laDam: '#5F5E3E',
  rom: '#C6AD7F', romSang: '#E2CDA6', romToi: '#978861', vach: '#A69273', vachToi: '#7A6A52', cua: '#5E5A52',
  dat: '#E7CC9E', datToi: '#C4A983', chum: '#C2825A', chumToi: '#8E5A3C',
  // áo học từ mẫu: nâu đất, hồng tím, xám xanh, ô liu, nâu sáng (màu nhìn thấy trên giấy)
  ao: ['#A88A70', '#B38E86', '#8E8E88', '#A39A72', '#BFA283', '#968AA0'],
  nui: '#C9C4B0',
};

// ---- ĐẤT ----
export function dat({ W, Hc, ngang, seed = 1 }) {
  const r = rng(seed);
  const vung = [[-20, ngang], [W + 20, ngang - 10], [W + 20, Hc + 20], [-20, Hc + 20]];
  return {
    ten: 'dat', che: false,
    phac: c => chi(c, [[0, ngang], [W, ngang - 8]], { alpha: 0.3 }),
    mau: [c => loang(c, vung, { color: pha(MAU.dat), op: 0.75, lop: 10, tan: 0.03, maxD: 20, buoc: 60, seed })],
    khoi: [
      // vệt đất đậm nhạt nằm ngang (theo phối cảnh), đậm dần về phía trước
      ...Array.from({ length: 14 }, (_, i) => c => {
        const y = ngang + 30 + Math.pow(i / 13, 1.4) * (Hc - ngang - 60), x = r() * W, w = 120 + r() * 260, h = 8 + i * 2.2;
        mem(c, ellipse(x, y, w, h, (r() - 0.5) * 0.1), { color: pha(MAU.datToi, MAU.dat), op: 0.25 + 0.25 * r(), mo: 10 });
      }),
      c => mem(c, [[-20, Hc - 260], [W + 20, Hc - 300], [W + 20, Hc + 20], [-20, Hc + 20]], { color: pha(MAU.datToi, MAU.dat), op: 0.35, mo: 60 }),
    ],
    net: [
      ...Array.from({ length: 18 }, (_, i) => c => {
        const y = ngang + 40 + r() * (Hc - ngang - 80), x = r() * W, L = 20 + r() * 50;
        net(c, [[x, y], [x + L, y + (r() - 0.5) * 4]], { w: 1.2 + (y - ngang) / 500, alpha: 0.35, seed: seed + i, taper: [0.3, 0.4] });
      }),
    ],
    chitiet: [c => cham(c, [[0, ngang + 20], [W, ngang + 20], [W, Hc], [0, Hc]], { n: 260, r: 1.3, alpha: 0.25, seed: seed + 9 })],
  };
}

// ---- NÚI XA (rất nhạt, không nét) ----
export function nuiXa({ W, ngang, seed = 2 }) {
  const r = rng(seed);
  const pts = [[-20, ngang + 10]];
  for (let x = -20; x <= W + 20; x += 60) pts.push([x, ngang - 40 - 50 * Math.sin(x / 260 + 1) - r() * 25]);
  pts.push([W + 20, ngang + 10]);
  return { ten: 'nui', che: false, mau: c => loang(c, pts, { color: pha(MAU.nui), op: 0.35, lop: 10, tan: 0.04, maxD: 20, buoc: 30, seed }) };
}

// ---- CHIM (vài nét chữ V xa) ----
export function chim(list) {
  return { ten: 'chim', che: false, net: list.map(([x, y, s], i) => c => net(c, catmull([[x - 14 * s, y - 5 * s], [x - 6 * s, y - 2 * s], [x, y + 2 * s], [x + 6 * s, y - 3 * s], [x + 15 * s, y - 7 * s]], false, 4), { w: 2.2 * s, seed: 900 + i, taper: [0.4, 0.4] })) };
}

// ---- BỤI TRE ----
// goc: [x, y] chân bụi, cao: px, n: số cây, xa: 0 (gần) .. 1 (rất xa)
export function buiTre({ goc, cao, n = 7, ngieng = -0.08, seed = 3, xa = 0.3, rong = 260 }) {
  const r = rng(seed), w = 2.4 - xa * 1.2, alphaNet = 0.9 - xa * 0.4;
  const thans = Array.from({ length: n }, (_, i) => {
    const x0 = goc[0] - rong / 2 + (i + r() * 0.6) * rong / n, h = cao * (0.62 + 0.38 * r()), lean = ngieng + (r() - 0.5) * 0.45;
    const top = [x0 + Math.sin(lean) * h * 1.25, goc[1] - h * 0.97], mid = [x0 + Math.sin(lean) * h * 0.35 + (r() - 0.5) * 10, goc[1] - h * 0.5];
    return { pts: catmull([[x0, goc[1]], mid, top], false, 10), day: 6 + r() * 5, h };
  });
  // chùm lá: tán ở nửa trên mỗi cây, lá thuôn mọc thành quạt
  const chum = [];
  thans.forEach(t => {
    const L = t.pts.length;
    for (let k = 0; k < 7; k++) {
      const p = t.pts[Math.floor(L * (0.25 + 0.74 * r()))];
      if (p[1] > goc[1] - 60) continue;
      chum.push({ p, dir: r() < 0.5 ? -1 : 1, n: 5 + Math.floor(r() * 4), s: 0.8 + r() * 0.5 });
    }
  });
  const la = (p, ang, len, wid) => {
    const d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]];
    return catmull([p, add(add(p, mul(d, len * 0.35)), mul(nn, wid)), add(p, mul(d, len)), add(add(p, mul(d, len * 0.4)), mul(nn, -wid * 0.6))], true, 5);
  };
  const laList = [];
  chum.forEach(cm => {
    for (let j = 0; j < cm.n; j++) {
      const ang = (cm.dir > 0 ? 0.35 : Math.PI - 0.35) + (j - cm.n / 2) * 0.22 * cm.dir + (r() - 0.5) * 0.3 + 0.35;
      const len = (38 + r() * 22) * cm.s * (1 - xa * 0.3), base = add(cm.p, [(r() - 0.5) * 6, (r() - 0.5) * 6]);
      laList.push({ poly: la(base, ang, len, len * 0.13), dam: r(), ink: r() < 0.35 - xa * 0.3 });
    }
  });
  const sd = seed * 31;
  return {
    ten: 'tre', che: false,
    phac: thans.map(t => c => chi(c, t.pts, { alpha: 0.35 })),
    mau: [
      ...thans.map((t, i) => c => net(c, t.pts, { w: t.day, color: pha(MAU.tre), alpha: 0.8 - xa * 0.3, taper: [0, 0.3], seed: sd + i, blend: 'multiply' })),
      c => laList.forEach((l, i) => loang(c, l.poly, { color: pha(l.dam > 0.5 ? MAU.la : MAU.laXa), op: 0.6 - xa * 0.25, lop: 4, tan: 0.02, maxD: 3, buoc: 8, seed: sd + 50 + i, mep: 0.5 })),
    ],
    khoi: [c => laList.forEach((l, i) => { if (l.dam > 0.7) loang(c, l.poly, { color: pha(MAU.laDam, MAU.la), op: 0.45, lop: 3, tan: 0.02, maxD: 3, buoc: 8, seed: sd + 300 + i, mep: 0.3 }); })],
    net: [
      ...thans.flatMap((t, i) => [
        c => net(c, t.pts.map(([x, y]) => [x - t.day / 2, y]), { w, alpha: alphaNet, seed: sd + 100 + i, taper: [0.02, 0.3] }),
        c => net(c, t.pts.map(([x, y]) => [x + t.day / 2, y]), { w: w * 0.8, alpha: alphaNet * 0.8, seed: sd + 120 + i, taper: [0.02, 0.3] }),
        // đốt tre
        ...[0.1, 0.22, 0.35, 0.48, 0.6, 0.72].map((f, k) => c => { const p = t.pts[Math.floor(f * (t.pts.length - 1))]; net(c, [[p[0] - t.day * 0.7, p[1] + 1], [p[0] + t.day * 0.7, p[1] - 1]], { w: w * 0.9, alpha: alphaNet, seed: sd + 140 + i * 9 + k, taper: [0.2, 0.2] }); }),
      ]),
      c => laList.forEach((l, i) => { if (l.ink) net(c, l.poly.slice(0, Math.round(l.poly.length * 0.7)), { w: w * 0.6, alpha: alphaNet * 0.8, seed: sd + 500 + i, taper: [0.2, 0.3] }); }),
    ],
  };
}

// ---- CÂY CHUỐI ----
export function cayChuoi({ goc, cao, seed = 4, xa = 0.2 }) {
  const r = rng(seed), w = 2.3 - xa;
  const than = [[goc[0] - 14, goc[1]], [goc[0] - 10, goc[1] - cao * 0.35], [goc[0] + 10, goc[1] - cao * 0.35], [goc[0] + 16, goc[1]]];
  const dinh = [goc[0], goc[1] - cao * 0.33];
  const laDefs = [[-2.5, 0.75], [-2.0, 0.95], [-1.65, 1.0], [-1.25, 0.95], [-0.75, 0.85], [-0.35, 0.7], [-2.9, 0.55]];
  const las = laDefs.map(([ang, k], i) => {
    const L = cao * 0.72 * k, d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]];
    const sag = (Math.abs(Math.cos(ang)) * 0.35) * L;          // lá xòe ngang thì rủ xuống
    const gan = catmull([dinh, add(add(dinh, mul(d, L * 0.5)), [0, -sag * 0.1]), add(add(dinh, mul(d, L)), [0, sag * 0.4])], false, 12);
    const W2 = L * 0.17;
    const side = s => gan.map((p, j) => { const t = j / (gan.length - 1), wv = W2 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (0.9 + 0.2 * r()); return add(p, mul(nn, s * wv)); });
    const A = side(1), B = side(-1);
    return { gan, A, B, poly: [...A, ...B.slice().reverse()], i };
  });
  const sd = seed * 37;
  return {
    ten: 'chuoi', che: false,
    phac: las.map(l => c => chi(c, l.gan, { alpha: 0.35 })),
    mau: [
      c => loang(c, than, { color: pha('#A9A47A'), op: 0.75, lop: 6, tan: 0.02, maxD: 3, buoc: 8, seed: sd }),
      ...las.map(l => c => loang(c, l.poly, { color: pha(l.i % 2 ? MAU.la : '#A3A574'), op: 0.75 - xa * 0.2, lop: 8, tan: 0.025, maxD: 5, buoc: 10, seed: sd + l.i, mep: 0.5 })),
    ],
    khoi: las.map(l => c => loang(c, [...l.gan, ...l.B.slice().reverse()], { color: pha(MAU.laDam, MAU.la), op: 0.35, lop: 5, tan: 0.02, maxD: 3, buoc: 10, seed: sd + 40 + l.i, vung: l.poly })),
    net: [
      c => { net(c, [than[0], than[1]], { w, seed: sd + 60 }); net(c, [than[3], than[2]], { w, seed: sd + 61 }); },
      ...las.flatMap(l => [
        c => net(c, l.gan, { w: w * 0.8, seed: sd + 70 + l.i, taper: [0.05, 0.3] }),
        c => net(c, l.A, { w: w * 0.9, seed: sd + 80 + l.i, taper: [0.1, 0.3] }),
        c => net(c, l.B.slice(0, Math.round(l.B.length * 0.8)), { w: w * 0.7, seed: sd + 90 + l.i, alpha: 0.8, taper: [0.1, 0.3] }),
        // vết rách mép lá: đường xiên từ mép vào gân
        ...[0.35, 0.55, 0.72].map((f, k) => c => { const j = Math.floor(f * (l.gan.length - 1)); net(c, [l.A[j], lerp2(l.A[j], l.gan[Math.min(l.gan.length - 1, j + 2)], 0.75)], { w: w * 0.55, seed: sd + 100 + l.i * 5 + k, alpha: 0.8, taper: [0.1, 0.5] }); }),
      ]),
    ],
  };
}

// ---- CÂY LỚN XA (tán nhiều cụm lá, cành mảnh) ----
// Học từ mẫu: tán không phải hình tròn mà là nhiều cụm, mỗi cụm gồm nhiều vệt lá nhỏ chồng nhau,
// mặt trên cụm sáng, mặt dưới tối, vài nét mực vỏ sò ở mép dưới cụm, cành mảnh lộ giữa các cụm.
export function cayLon({ goc, cao, rong, seed = 5, xa = 0.5 }) {
  const r = rng(seed), sd = seed * 41, w = 2.2 - xa;
  const than = catmull([[goc[0] - 10, goc[1]], [goc[0] - 4, goc[1] - cao * 0.3], [goc[0] - 18, goc[1] - cao * 0.55]], false, 8);
  const canh = [
    catmull([[goc[0] - 6, goc[1] - cao * 0.35], [goc[0] + rong * 0.2, goc[1] - cao * 0.55], [goc[0] + rong * 0.38, goc[1] - cao * 0.72]], false, 8),
    catmull([[goc[0] - 14, goc[1] - cao * 0.5], [goc[0] - rong * 0.22, goc[1] - cao * 0.68], [goc[0] - rong * 0.4, goc[1] - cao * 0.74]], false, 8),
    catmull([[goc[0] - 18, goc[1] - cao * 0.55], [goc[0] + rong * 0.02, goc[1] - cao * 0.8], [goc[0] + rong * 0.08, goc[1] - cao * 0.92]], false, 8),
  ];
  const cums = Array.from({ length: 8 }, (_, i) => {
    const cx = goc[0] + (r() - 0.5) * rong * 0.95, cy = goc[1] - cao * (0.6 + r() * 0.32), rr = rong * (0.12 + r() * 0.08);
    const vet = Array.from({ length: 34 }, () => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()), px = cx + Math.cos(a) * rr * d, py = cy + Math.sin(a) * rr * 0.7 * d;
      return { poly: ellipse(px, py, 6 + r() * 7, 4 + r() * 4, r() * 3, 0, Math.PI * 2, 8), duoi: py > cy + rr * 0.15 };
    });
    const mepDuoi = ellipse(cx, cy, rr * 1.02, rr * 0.72, 0, 0.15, Math.PI - 0.15, 14);
    return { cx, cy, rr, vet, mepDuoi, i };
  });
  return {
    ten: 'cay-lon', che: false,
    phac: [c => chi(c, than, { alpha: 0.3 }), ...cums.map(cm => c => chi(c, ellipse(cm.cx, cm.cy, cm.rr, cm.rr * 0.7), { alpha: 0.22 }))],
    mau: [
      c => net(c, than, { w: 20, color: pha('#8F8068'), alpha: 0.6, taper: [0, 0.5], seed: sd, blend: 'multiply' }),
      ...cums.map(cm => c => loang(c, ellipse(cm.cx, cm.cy, cm.rr * 0.9, cm.rr * 0.62), { color: pha(MAU.laXa), op: 0.35, lop: 8, tan: 0.08, maxD: 10, buoc: 12, seed: sd + cm.i })),
      ...cums.map(cm => c => cm.vet.forEach((v, j) => loang(c, v.poly, { color: pha(j % 3 ? MAU.la : '#A9A57E'), op: 0.45, lop: 3, tan: 0.05, maxD: 3, buoc: 5, seed: sd + 100 + cm.i * 50 + j, mep: 0.6 }))),
    ],
    khoi: cums.map(cm => c => cm.vet.forEach((v, j) => { if (v.duoi) loang(c, v.poly, { color: pha(MAU.laDam, MAU.la), op: 0.45, lop: 3, tan: 0.05, maxD: 3, buoc: 5, seed: sd + 600 + cm.i * 50 + j, mep: 0.4 }); })),
    net: [
      c => net(c, than.map(([x, y]) => [x - 9, y]), { w, alpha: 0.7, seed: sd + 40 }), c => net(c, than.map(([x, y]) => [x + 9, y]), { w, alpha: 0.6, seed: sd + 41 }),
      ...canh.map((p, i) => c => net(c, p, { w: w * 0.8, alpha: 0.7, seed: sd + 50 + i, taper: [0.05, 0.6] })),
      ...cums.map(cm => c => {
        // nét vỏ sò đứt quãng ở mép dưới cụm lá
        const m = cm.mepDuoi;
        for (let j = 0; j + 3 < m.length; j += 3) if (r() < 0.6) net(c, catmull([m[j], [(m[j][0] + m[j + 3][0]) / 2, (m[j][1] + m[j + 3][1]) / 2 + 5], m[j + 3]], false, 4), { w: w * 0.7, alpha: 0.6, seed: sd + 70 + cm.i * 10 + j, taper: [0.3, 0.3] });
      }),
    ],
  };
}

// ---- NHÀ TRANH ----
// x0..x1: bề ngang mái; noc: y nóc; diem: y diềm mái; nen: y chân vách; cua: có cửa tối hay không.
export function nhaTranh({ x0, x1, noc, diem, nen, seed = 6, xa = 0.3, cua = true }) {
  const r = rng(seed), sd = seed * 43, w = 2.4 - xa;
  const nocL = x0 + (x1 - x0) * 0.18, nocR = x1 - (x1 - x0) * 0.18;
  const tua = []; // diềm rơm tua rua
  for (let x = x0 - 10; x <= x1 + 10; x += 14) tua.push([x, diem + 6 + r() * 10]);
  const mai = [[nocL, noc], [nocR, noc - 4], [x1 + 14, diem - 6], ...tua.slice().reverse(), [x0 - 14, diem - 4]];
  const vach = [[x0 + 24, diem - 2], [x1 - 24, diem - 2], [x1 - 24, nen], [x0 + 24, nen]];
  const cuaX = x0 + (x1 - x0) * 0.22, cuaW = (x1 - x0) * 0.2;
  const cuaP = [[cuaX, diem + 8], [cuaX + cuaW, diem + 8], [cuaX + cuaW, nen], [cuaX, nen]];
  return {
    ten: 'nha', sil: [mai, vach],
    phac: [c => chi(c, mai, { alpha: 0.35 }), c => chi(c, vach, { alpha: 0.35 })],
    mau: [
      c => loang(c, vach, { color: pha(MAU.vach), op: 0.7, lop: 8, tan: 0.02, maxD: 4, buoc: 16, seed: sd }),
      c => loang(c, mai, { color: pha(MAU.rom), op: 0.8, lop: 10, tan: 0.03, maxD: 8, buoc: 16, seed: sd + 1 }),
      ...(cua ? [c => loang(c, cuaP, { color: pha(MAU.cua), op: 0.8, lop: 8, tan: 0.02, maxD: 3, buoc: 10, seed: sd + 2 })] : []),
    ],
    khoi: [
      // mái: phía dưới diềm tối hơn, vệt rơm theo chiều dốc
      c => mem(c, [[x0 - 14, diem - 40], [x1 + 14, diem - 44], [x1 + 14, diem + 10], [x0 - 14, diem + 10]], { color: pha(MAU.romToi, MAU.rom), op: 0.55, mo: 14, vung: mai }),
      c => mem(c, [[x0 + 24, diem - 2], [x1 - 24, diem - 2], [x1 - 24, diem + 40], [x0 + 24, diem + 40]], { color: pha(MAU.vachToi, MAU.vach), op: 0.8, mo: 10, vung: vach }),   // bóng mái đổ lên vách
      ...Array.from({ length: 10 }, (_, i) => c => { const x = x0 + r() * (x1 - x0); mem(c, [[x, noc + 10], [x + 18, noc + 10], [x + 30, diem - 10], [x + 8, diem - 10]], { color: pha(MAU.romToi, MAU.rom), op: 0.25, mo: 6, vung: mai }); }),
    ],
    net: [
      c => net(c, [[x0 - 14, diem - 4], [nocL, noc], [nocR, noc - 4], [x1 + 14, diem - 6]], { w: w * 1.1, seed: sd + 3, taper: [0.05, 0.05] }),
      // cọc chéo trên nóc
      ...[0.15, 0.45, 0.75].map((f, i) => c => { const x = nocL + (nocR - nocL) * f; net(c, [[x - 12, noc - 22], [x + 10, noc + 18]], { w, seed: sd + 10 + i }); net(c, [[x + 12, noc - 22], [x - 10, noc + 18]], { w, seed: sd + 20 + i }); }),
      // nét rơm: nhiều nét ngắn xuôi theo dốc mái, dày ở diềm
      ...Array.from({ length: 70 }, (_, i) => c => {
        const t = r(), x = x0 + t * (x1 - x0), yTop = noc + 10 + r() * (diem - noc - 20), L = 14 + r() * 26, slope = (x < (x0 + x1) / 2 ? -0.35 : 0.35);
        net(c, [[x, yTop], [x + slope * L, yTop + L]], { w: w * 0.7, alpha: 0.55 + 0.3 * r(), seed: sd + 30 + i, taper: [0.2, 0.5] });
      }),
      ...tua.map((p, i) => c => net(c, [[p[0] + (r() - 0.5) * 6, diem - 14], [p[0], p[1] + 6]], { w: w * 0.8, alpha: 0.85, seed: sd + 200 + i, taper: [0.1, 0.6] })),
      // vách nan tre
      c => net(c, [[x0 + 24, diem], [x0 + 24, nen]], { w, seed: sd + 300 }),
      c => net(c, [[x1 - 24, diem], [x1 - 24, nen]], { w, seed: sd + 301 }),
      c => net(c, [[x0 + 24, (diem + nen) / 2 + 10], [x1 - 24, (diem + nen) / 2 + 12]], { w: w * 0.8, seed: sd + 302 }),
      ...Array.from({ length: Math.floor((x1 - x0) / 22) }, (_, i) => c => { const x = x0 + 30 + i * 22 + r() * 4; if (cua && x > cuaX - 4 && x < cuaX + cuaW + 4) return; net(c, [[x, diem + 30], [x, nen - 2]], { w: w * 0.5, alpha: 0.6, seed: sd + 310 + i }); }),
      ...(cua ? [c => { net(c, [cuaP[0], cuaP[3]], { w, seed: sd + 400 }); net(c, [cuaP[1], cuaP[2]], { w, seed: sd + 401 }); }] : []),
    ],
    chitiet: [c => cham(c, mai, { n: 120, r: 1.2, alpha: 0.3, color: '#6B5A3C', seed: sd + 500 })],
  };
}

// ---- CHUM, RỔ ----
export function chum({ x, y, s = 1, seed = 7 }) {
  const P = ellipse(x, y - 34 * s, 30 * s, 34 * s, 0, 0, Math.PI * 2, 30), mieng = ellipse(x, y - 64 * s, 15 * s, 5 * s, 0, 0, Math.PI * 2, 16);
  const sil = [P, [[x - 16 * s, y - 66 * s], [x + 16 * s, y - 66 * s], [x + 14 * s, y - 58 * s], [x - 14 * s, y - 58 * s]]];
  return {
    ten: 'chum', sil,
    mau: c => loang(c, sil, { color: pha(MAU.chum), op: 0.85, lop: 8, tan: 0.02, maxD: 3, buoc: 8, seed }),
    khoi: [c => mem(c, ellipse(x + 12 * s, y - 28 * s, 22 * s, 30 * s), { color: pha(MAU.chumToi, MAU.chum), op: 0.7, mo: 6 * s, vung: sil })],
    net: [c => net(c, P.slice(10, 31).concat(P.slice(0, 6)), { w: 2.2 * s, seed: seed + 1 }), c => net(c, mieng, { w: 1.6 * s, seed: seed + 2 })],
    chitiet: [c => sang(c, ellipse(x - 12 * s, y - 44 * s, 5 * s, 10 * s, 0.3), { op: 0.5 })],
  };
}

export function ro({ x, y, s = 1, seed = 8, gao = true }) {
  const than = [[x - 40 * s, y - 34 * s], [x + 40 * s, y - 34 * s], [x + 30 * s, y], [x - 30 * s, y]];
  const mieng = ellipse(x, y - 34 * s, 40 * s, 9 * s, 0, 0, Math.PI * 2, 24);
  const sil = [than, mieng];
  return {
    ten: 'ro', sil,
    mau: [c => loang(c, than, { color: pha('#B89A6C'), op: 0.85, lop: 6, tan: 0.02, maxD: 3, buoc: 8, seed }),
      c => loang(c, mieng, { color: pha(gao ? '#F4EEE2' : '#9A7E58'), op: 0.8, lop: 6, tan: 0.02, maxD: 2, buoc: 6, seed: seed + 1 })],
    khoi: [c => mem(c, [[x + 5 * s, y - 34 * s], [x + 40 * s, y - 34 * s], [x + 30 * s, y], [x, y]], { color: pha('#7E6644', '#B89A6C'), op: 0.6, mo: 5 * s, vung: than })],
    net: [c => net(c, [...than, than[0]], { w: 2 * s, seed: seed + 2, smoothIt: false }), c => net(c, mieng, { w: 1.6 * s, seed: seed + 3 }),
      c => gach(c, than, { ang: 1.0, gap: 6 * s, w: 1, alpha: 0.4, seed: seed + 4 }), c => gach(c, than, { ang: -1.0, gap: 6 * s, w: 1, alpha: 0.3, seed: seed + 5 })],
  };
}

// ---- DÂN LÀNG (trung cảnh) ----
// Học từ mẫu: mặt nghiêng 3/4, cười tươi mắt cong; đầu to (người lớn cao ~5.6 đầu, trẻ em ~4.2);
// áo cánh có cổ chéo, thắt lưng vải, quần xắn ống hoặc váy; chân trần; ôm rổ gạo, ôm chum, chỉ tay, vẫy tay.
// chan: [x, y] giữa hai bàn chân; h: chiều cao đầu (px); huong: 1 nhìn sang phải, -1 sang trái.
// tay: 'chi' | 'vay' | 'om-ro' | 'om-chum' | 'thong'. toc: 'bui' (nữ búi tóc) | 'khan' (khăn vấn) | 'ngan' (trẻ em).
// vay: true thì mặc váy dài (nữ). xa: 0 gần .. 1 xa (nét mảnh, màu nhạt).
export function danLang({ chan, h = 34, huong = 1, tay = 'thong', toc = 'bui', ao = 0, seed = 10, tre = false, vay = false, xa = 0.4 }) {
  const r = rng(seed), sd = seed * 53, k = huong, w = Math.max(1.1, h * (0.07 - xa * 0.025));
  const cao = tre ? 4.3 : 5.6;
  const U = (x, y) => [chan[0] + x * h * k, chan[1] - (cao - y) * h];
  const UU = pts => pts.map(([x, y]) => U(x, y));
  const L = (pts, n = 6) => catmull(UU(pts), false, n), C = (pts, n = 6) => catmull(UU(pts), true, n);
  // --- đầu 3/4 ---
  const dauP = C([[-0.36, 0.45], [-0.3, 0.12], [0.0, -0.02], [0.3, 0.1], [0.4, 0.4], [0.38, 0.62], [0.3, 0.84], [0.14, 0.98], [-0.05, 0.96], [-0.25, 0.82], [-0.38, 0.62]]);
  const tai = C([[-0.3, 0.48], [-0.4, 0.46], [-0.42, 0.6], [-0.33, 0.66]], 4);
  const tocP = toc === 'khan'
    ? [C([[-0.42, 0.42], [-0.4, 0.1], [0.0, -0.1], [0.36, 0.02], [0.44, 0.3], [0.3, 0.33], [0.0, 0.3], [-0.3, 0.36]]),
       C([[-0.4, 0.2], [-0.62, 0.32], [-0.7, 0.5], [-0.52, 0.42], [-0.42, 0.34]], 4)]
    : toc === 'ngan'
      ? [C([[-0.4, 0.5], [-0.38, 0.12], [0.0, -0.06], [0.32, 0.06], [0.42, 0.28], [0.28, 0.26], [0.05, 0.22], [-0.25, 0.3], [-0.32, 0.48]])]
      : [C([[-0.4, 0.55], [-0.4, 0.12], [0.0, -0.05], [0.33, 0.06], [0.41, 0.32], [0.3, 0.26], [0.08, 0.22], [-0.2, 0.3], [-0.3, 0.5]]),
         C([[-0.38, 0.62], [-0.62, 0.55], [-0.66, 0.78], [-0.45, 0.85], [-0.33, 0.74]], 5)];
  // --- tay theo tư thế (vai, khuỷu, bàn tay) ---
  const vaiT = [-0.55, 1.35], vaiP = [0.55, 1.3];
  const TAY = {
    thong: [[vaiT, [-0.72, 2.25], [-0.7, 3.0]], [vaiP, [0.74, 2.25], [0.72, 3.0]]],
    chi: [[vaiT, [-0.72, 2.25], [-0.68, 3.0]], [vaiP, [0.98, 0.75], [1.3, 0.05]]],
    vay: [[vaiT, [-0.72, 2.25], [-0.68, 3.0]], [vaiP, [1.05, 1.5], [1.15, 0.55]]],
    'om-ro': [[vaiT, [-0.75, 2.2], [-0.62, 2.75]], [vaiP, [0.85, 2.15], [0.78, 2.7]]],
    'om-chum': [[vaiT, [-0.72, 2.15], [-0.45, 2.55]], [vaiP, [0.85, 2.1], [0.72, 2.6]]],
  }[tay];
  const tayG = TAY.map(([a, e, hnd]) => limb(UU([a, e, hnd]), [[0, 0.24 * h], [0.5, 0.18 * h], [1, 0.14 * h]], [[0, 0.24 * h], [0.5, 0.18 * h], [1, 0.14 * h]], 24));
  const banTay = TAY.map(([, , hnd]) => { const p = U(hnd[0], hnd[1]); return ellipse(p[0], p[1], 0.16 * h, 0.18 * h, 0, 0, Math.PI * 2, 12); });
  // --- áo, quần/váy, chân ---
  const aoP = C([[-0.28, 1.08], [0.28, 1.06], [0.68, 1.3], [0.74, 2.2], [0.78, 3.15], [0.4, 3.3], [-0.4, 3.3], [-0.78, 3.15], [-0.72, 2.2], [-0.66, 1.32]]);
  const day = tre ? 3.65 : 4.85;
  const quan = vay
    ? C([[-0.62, 2.85], [0.62, 2.85], [0.7, cao - 0.35], [-0.72, cao - 0.35]])
    : C([[-0.6, 2.9], [0.6, 2.9], [0.62, day], [0.14, day], [0.02, 3.7], [-0.12, day], [-0.6, day]]);
  const ong = vay ? [] : [C([[-0.52, day], [-0.2, day], [-0.22, cao - 0.15], [-0.45, cao - 0.15]], 4), C([[0.2, day], [0.52, day], [0.46, cao - 0.15], [0.22, cao - 0.15]], 4)];
  const banChan = [C([[-0.5, cao - 0.2], [-0.2, cao - 0.2], [-0.12, cao], [-0.6, cao]], 3), C([[0.2, cao - 0.2], [0.48, cao - 0.2], [0.62, cao], [0.14, cao]], 3)];
  // --- đồ cầm ---
  let doVat = null;
  if (tay === 'om-ro') doVat = { loai: 'ro', x: U(0.08, 3.0)[0], y: U(0.08, 3.0)[1], s: h / 34 };
  if (tay === 'om-chum') doVat = { loai: 'chum', x: U(0.12, 3.25)[0], y: U(0.12, 3.25)[1], s: h / 40 };
  const mauAo = MAU.ao[ao % MAU.ao.length], da = pha('#E3BA95'), daToi = pha('#B98760', '#E3BA95'), aoToi = pha('#6A5D52', mauAo);
  const silThan = [dauP, tai, aoP, quan, ...ong, ...banChan, ...tocP];
  const parts = [];
  // bóng đổ dưới chân (ánh sáng từ trái nên lệch phải)
  parts.push({ ten: 'bong-chan', che: false, khoi: c => mem(c, ellipse(chan[0] + h * 0.35, chan[1] - h * 0.02, h * 1.1, h * 0.16), { color: pha('#9C8462', '#E7CC9E'), op: 0.55, mo: h * 0.08 }) });
  parts.push({
    ten: 'dan-lang', sil: silThan,
    phac: [c => chi(c, [U(0, 0), U(0, cao)], { alpha: 0.3 }), c => chi(c, dauP, { alpha: 0.3 }), c => chi(c, aoP, { alpha: 0.3 })],
    mau: [
      c => loang(c, [dauP, tai, ...ong, ...banChan], { color: da, op: 0.88, lop: 6, tan: 0.015, maxD: 2, buoc: 6, seed: sd }),
      c => loang(c, aoP, { color: pha(mauAo), op: 0.88, lop: 8, tan: 0.02, maxD: 3, buoc: 8, seed: sd + 1 }),
      c => loang(c, quan, { color: pha(vay ? '#5E5750' : '#7E766A'), op: 0.85, lop: 6, tan: 0.02, maxD: 3, buoc: 8, seed: sd + 2 }),
      c => loang(c, tocP, { color: pha(toc === 'khan' ? '#8C7558' : '#3A322B'), op: 0.9, lop: 6, tan: 0.015, maxD: 2, buoc: 6, seed: sd + 3 }),
    ],
    khoi: [
      c => mem(c, C([[0.15, 1.2], [0.7, 1.3], [0.78, 3.15], [0.3, 3.3], [0.35, 2.2]]), { color: aoToi, op: 0.35, mo: h * 0.12, vung: aoP }),
      c => mem(c, C([[-0.3, 1.1], [0.3, 1.1], [0.3, 1.35], [-0.3, 1.35]]), { color: aoToi, op: 0.4, mo: h * 0.08, vung: aoP }),
      c => mem(c, C([[-0.38, 0.5], [-0.12, 0.62], [-0.1, 0.9], [-0.3, 0.84]]), { color: daToi, op: 0.55, mo: h * 0.08, vung: dauP }),
      c => mem(c, C([[0.0, 0.62], [0.1, 0.62], [0.1, 0.72], [0.0, 0.72]]), { color: pha('#D98F70', '#E3BA95'), op: 0.4, mo: h * 0.05, vung: dauP }),
      c => mem(c, C([[0.26, 0.62], [0.36, 0.62], [0.35, 0.72], [0.26, 0.72]]), { color: pha('#D98F70', '#E3BA95'), op: 0.35, mo: h * 0.05, vung: dauP }),
      c => mem(c, C([[-0.6, 2.9], [0.6, 2.9], [0.6, 3.1], [-0.6, 3.1]]), { color: pha('#2E2A26', '#6B6359'), op: 0.5, mo: h * 0.08, vung: quan }),
    ],
    net: [
      c => net(c, L([[0.3, 0.1], [0.4, 0.4], [0.38, 0.62], [0.3, 0.84], [0.14, 0.98], [-0.05, 0.96], [-0.25, 0.82]]), { w, seed: sd + 4, taper: [0.1, 0.2] }),
      c => net(c, tai, { w: w * 0.8, seed: sd + 5 }),
      ...tocP.map((p, i) => c => net(c, p, { w, seed: sd + 6 + i })),
      // mặt: mắt cười cong, lông mày, mũi, miệng cười
      c => { for (const [x, ww] of [[0.02, 0.11], [0.25, 0.08]]) net(c, L([[x - ww / 2, 0.53], [x, 0.49], [x + ww / 2, 0.53]], 4), { w: w * 0.85, seed: sd + 10 + x * 100, taper: [0.2, 0.2] }); },
      c => { for (const [x, ww] of [[0.02, 0.13], [0.26, 0.09]]) net(c, L([[x - ww / 2, 0.43], [x + ww / 2, 0.41]], 3), { w: w * 0.7, seed: sd + 12 + x * 100, alpha: 0.8 }); },
      c => net(c, L([[0.2, 0.55], [0.25, 0.66], [0.19, 0.69]], 4), { w: w * 0.7, seed: sd + 14 }),
      c => { const P = C([[0.04, 0.77], [0.16, 0.79], [0.27, 0.76], [0.22, 0.85], [0.13, 0.88], [0.07, 0.84]], 5); c.save(); c.fillStyle = '#5A2E22'; c.globalAlpha = 0.85; c.beginPath(); P.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.fillStyle = '#FBF3E6'; c.globalAlpha = 0.9; c.beginPath(); const T1 = UU([[0.07, 0.78], [0.25, 0.775], [0.23, 0.8], [0.09, 0.805]]); T1.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.restore(); net(c, L([[0.03, 0.765], [0.16, 0.785], [0.28, 0.755]], 4), { w: w * 0.8, seed: sd + 15 }); },
      // áo: viền, cổ áo chéo, thắt lưng, nếp
      c => net(c, [...aoP, aoP[0]], { w, seed: sd + 16, taper: [0.02, 0.02] }),
      c => net(c, L([[-0.25, 1.1], [0.05, 1.5], [0.35, 2.05]], 5), { w: w * 0.85, seed: sd + 17 }),
      c => net(c, L([[0.28, 1.08], [0.1, 1.3]], 3), { w: w * 0.7, seed: sd + 18 }),
      c => net(c, L([[-0.74, 2.55], [0.0, 2.6], [0.76, 2.55]], 4), { w: w * 1.1, seed: sd + 19, color: '#3B2D21' }),
      c => net(c, L([[0.1, 2.62], [0.16, 3.1]], 3), { w: w * 0.7, seed: sd + 20 }),
      c => net(c, L([[-0.4, 2.75], [-0.45, 3.2]], 3), { w: w * 0.6, seed: sd + 21, alpha: 0.7 }),
      c => net(c, [...quan, quan[0]], { w: w * 0.95, seed: sd + 22, taper: [0.02, 0.02] }),
      ...ong.map((p, i) => c => net(c, p, { w: w * 0.85, seed: sd + 23 + i })),
      ...banChan.map((p, i) => c => net(c, p.slice(0, Math.round(p.length * 0.85)), { w: w * 0.85, seed: sd + 25 + i })),
    ],
    chitiet: [c => sang(c, C([[0.05, 0.25], [0.25, 0.2], [0.25, 0.3], [0.05, 0.33]], 4), { op: 0.2, mo: h * 0.05 })],
  });
  // tay (trước thân)
  parts.push({
    ten: 'tay-dan-lang', sil: tayG.map(g => g.poly),
    mau: c => loang(c, tayG.map(g => g.poly), { color: pha(mauAo), op: 0.88, lop: 6, tan: 0.02, maxD: 2, buoc: 6, seed: sd + 30 }),
    khoi: c => tayG.forEach(g => mem(c, [...g.R, ...g.spine.slice().reverse()], { color: aoToi, op: 0.45, mo: h * 0.05, vung: g.poly })),
    net: tayG.flatMap((g, i) => [c => net(c, g.L, { w: w * 0.9, seed: sd + 31 + i, taper: [0.05, 0.05] }), c => net(c, g.R, { w: w * 0.9, seed: sd + 33 + i, taper: [0.05, 0.05] })]),
  });
  if (doVat) parts.push(doVat.loai === 'ro' ? ro({ x: doVat.x, y: doVat.y, s: doVat.s, seed: sd + 40 }) : chum({ x: doVat.x, y: doVat.y, s: doVat.s, seed: sd + 40 }));
  parts.push({
    ten: 'ban-tay-dan-lang', sil: banTay,
    mau: c => loang(c, banTay, { color: da, op: 0.88, lop: 5, tan: 0.015, maxD: 2, buoc: 5, seed: sd + 50 }),
    khoi: c => banTay.forEach(p => mem(c, p.map(([x, y]) => [x + h * 0.06, y + h * 0.06]), { color: daToi, op: 0.4, mo: h * 0.04, vung: p })),
    net: banTay.map((p, i) => c => net(c, p, { w: w * 0.8, seed: sd + 51 + i })),
  });
  return parts;
}

// ---- NGƯỜI QUAY LƯNG (tiền cảnh, lớn, bị cắt ở mép dưới khung hình) ----
// Học từ mẫu: thấy lưng và 3/4 sau đầu, lộ một phần má, tai, sống mũi ở phía người đó đang nhìn;
// khăn vấn quanh đầu có nút và hai đuôi buông; búi tóc thấp sau gáy; vai áo rộng, nếp vải nét dày; ôm rổ gạo bên hông.
// dau: [x, y] tâm đầu; h: nửa chiều cao đầu (px); huong: 1 nhìn sang phải màn hình, -1 sang trái.
export function nguoiLung({ dau, h = 70, huong = 1, ao = 1, khan = true, seed = 20, Hc = 1920, ro: coRo = true }) {
  const sd = seed * 59, k = huong, [x, y] = dau;
  const P = (a, b) => [x + a * h * k, y + b * h];
  const C = (pts, n = 6) => catmull(pts.map(([a, b]) => P(a, b)), true, n);
  const L = (pts, n = 6) => catmull(pts.map(([a, b]) => P(a, b)), false, n);
  // Đầu nhìn từ sau lệch 3/4: khối sọ tròn phủ tóc, mặt nghiêng hẳn về phía huong (trán, mũi, môi, cằm nhô ra khỏi khối đầu).
  const dauP = C([[-0.86, 0.05], [-0.74, -0.68], [0.0, -1.0], [0.66, -0.74], [0.84, -0.3], [0.8, 0.3], [0.6, 0.7], [0.1, 0.86], [-0.55, 0.72]]);
  const matNghieng = [[0.56, -0.66], [0.8, -0.45], [0.88, -0.2], [0.9, -0.12], [1.04, 0.04], [0.93, 0.12], [0.96, 0.22], [0.92, 0.3], [0.94, 0.38], [0.86, 0.5], [0.66, 0.66], [0.45, 0.72]];
  const ma = C([...matNghieng, [0.3, 0.5], [0.28, 0.0], [0.4, -0.45]], 5);
  const taiP = C([[0.28, -0.08], [0.44, -0.14], [0.5, 0.12], [0.34, 0.24]], 4);
  const tocP = C([[-0.88, 0.05], [-0.76, -0.7], [0.0, -1.02], [0.6, -0.76], [0.5, -0.5], [0.36, -0.36], [0.28, -0.1], [0.24, 0.3], [0.1, 0.74], [-0.55, 0.74]]);
  const bui = C([[-0.62, 0.3], [-0.2, 0.36], [0.02, 0.56], [-0.08, 0.9], [-0.45, 0.96], [-0.72, 0.7]]);
  const khanP = C([[-0.88, -0.36], [-0.5, -0.62], [0.2, -0.72], [0.66, -0.62], [0.7, -0.46], [0.2, -0.52], [-0.5, -0.4], [-0.86, -0.16]]);
  const nut = C([[-0.92, -0.42], [-0.72, -0.46], [-0.66, -0.26], [-0.86, -0.18]], 4);
  const duoi = [C([[-0.86, -0.24], [-0.76, -0.22], [-0.8, 0.3], [-0.92, 0.26]], 5), C([[-0.92, -0.28], [-0.84, -0.22], [-1.02, 0.18], [-1.1, 0.12]], 5)];
  const co = C([[-0.38, 0.75], [0.42, 0.75], [0.48, 1.35], [-0.44, 1.35]], 3);
  const aoP = C([[-0.55, 1.12], [-1.7, 1.45], [-2.45, 2.1], [-2.7, (Hc + 60 - y) / h], [2.7, (Hc + 60 - y) / h], [2.45, 2.1], [1.7, 1.45], [0.55, 1.12]]);
  const coAo = L([[-0.6, 1.1], [0.0, 1.28], [0.6, 1.1]], 5);
  const mauAo = MAU.ao[ao % MAU.ao.length], aoToi = pha('#4A423A', mauAo);
  const da = pha('#E0B590'), daToi = pha('#A9764F', '#E0B590');
  const silDau = [dauP, tocP, bui];
  const silMat = [ma, taiP];
  const silKhan = [khanP, nut, ...duoi];
  const parts = [{
    ten: 'nguoi-lung', sil: [aoP, co, ...silDau],
    phac: [c => chi(c, dauP, { alpha: 0.3 }), c => chi(c, aoP, { alpha: 0.3 })],
    mau: [
      c => loang(c, [co], { color: da, op: 0.88, lop: 8, tan: 0.02, maxD: 3, buoc: 10, seed: sd }),
      c => loang(c, aoP, { color: pha(mauAo), op: 0.9, lop: 10, tan: 0.02, maxD: 4, buoc: 14, seed: sd + 1 }),
      c => loang(c, [dauP, tocP, bui], { color: pha('#3A322B'), op: 0.92, lop: 8, tan: 0.02, maxD: 3, buoc: 10, seed: sd + 2 }),
    ],
    khoi: [
      c => mem(c, C([[-0.45, 0.75], [0.45, 0.75], [0.45, 1.1], [-0.45, 1.1]]), { color: daToi, op: 0.6, mo: h * 0.1, vung: co }),
      // nếp áo lưng: mảng tối xuôi theo vai xuống
      ...[[-1.6, -0.9], [0.2, 0.9], [1.5, 2.2]].map(([a, b], i) => c => mem(c, C([[a, 1.6], [b, 1.55], [b + 0.3, 4.5], [a - 0.2, 4.5]]), { color: aoToi, op: 0.35 + i * 0.07, mo: h * 0.18, vung: aoP })),
      c => mem(c, C([[1.9, 1.5], [2.5, 2.1], [2.8, 4.5], [2.1, 4.5]]), { color: aoToi, op: 0.55, mo: h * 0.18, vung: aoP }),
    ],
    net: [
      c => net(c, L([[-0.6, 1.12], [-1.7, 1.45], [-2.45, 2.1], [-2.7, (Hc + 60 - y) / h]]), { w: 4.6, seed: sd + 4, taper: [0.1, 0.02] }),
      c => net(c, L([[0.6, 1.12], [1.7, 1.45], [2.45, 2.1], [2.7, (Hc + 60 - y) / h]]), { w: 4.6, seed: sd + 5, taper: [0.1, 0.02] }),
      c => net(c, coAo, { w: 3.4, seed: sd + 6 }),
      c => net(c, L([[0.6, -0.76], [0.0, -1.02], [-0.76, -0.7], [-0.88, 0.05], [-0.7, 0.5]]), { w: 4, seed: sd + 7 }),
      c => net(c, bui, { w: 3.4, seed: sd + 12 }),
      c => net(c, L([[-0.4, 0.78], [-0.42, 1.2]], 3), { w: 3, seed: sd + 13 }), c => net(c, L([[0.44, 0.78], [0.46, 1.2]], 3), { w: 3, seed: sd + 14 }),
      // nếp vải lưng (nét dày có lực như mẫu)
      ...[[[-1.2, 1.7], [-1.45, 2.6], [-1.5, 3.4]], [[0.45, 1.6], [0.62, 2.5]], [[1.35, 1.8], [1.65, 2.8], [1.7, 3.6]], [[-0.35, 1.7], [-0.55, 2.4]], [[-1.9, 2.4], [-2.1, 3.3]]]
        .map((p, i) => c => net(c, L(p, 5), { w: 2.6, alpha: 0.85, seed: sd + 20 + i, taper: [0.3, 0.5] })),
      ...Array.from({ length: 7 }, (_, i) => c => net(c, L([[0.4 - i * 0.16, -0.75 + Math.abs(i - 3) * 0.04], [0.1 - i * 0.12, -0.1], [-0.2 - i * 0.03, 0.4]], 4), { w: 1.6, alpha: 0.45, color: '#9C9182', seed: sd + 30 + i, taper: [0.3, 0.5] })),
    ],
    chitiet: [c => sang(c, C([[-0.5, -0.75], [0.1, -0.9], [0.1, -0.8], [-0.45, -0.65]], 4), { op: 0.22, mo: 6 }),
      ...Array.from({ length: 5 }, (_, i) => c => net(c, L([[-0.55 + i * 0.22, -0.82 + Math.abs(i - 2) * 0.06], [-0.4 + i * 0.2, -0.62]], 3), { w: 1.8, color: '#A79C8C', alpha: 0.45, seed: sd + 40 + i, taper: [0.3, 0.4] }))],
  }, {
    // má, quai hàm, tai, chóp mũi lộ ra ở phía người đó đang nhìn (vẽ đè lên tóc)
    ten: 'ma-lung', sil: silMat,
    mau: c => loang(c, silMat, { color: da, op: 0.88, lop: 8, tan: 0.02, maxD: 3, buoc: 8, seed: sd + 45 }),
    khoi: [c => mem(c, C([[0.3, 0.3], [0.7, 0.45], [0.6, 0.72], [0.3, 0.6]]), { color: daToi, op: 0.5, mo: h * 0.08, vung: silMat }),
      c => mem(c, C([[0.62, 0.0], [0.82, 0.0], [0.8, 0.2], [0.62, 0.2]]), { color: pha('#D7906F', '#E0B590'), op: 0.35, mo: h * 0.06, vung: silMat }),
      c => mem(c, C([[0.3, -0.05], [0.46, -0.1], [0.5, 0.14], [0.36, 0.24]], 4), { color: daToi, op: 0.4, mo: h * 0.04, vung: silMat })],
    net: [c => net(c, L(matNghieng), { w: 3.6, seed: sd + 9, taper: [0.1, 0.15] }),
      c => net(c, L([[0.66, -0.16], [0.76, -0.2], [0.84, -0.14]], 3), { w: 3.2, seed: sd + 10 }),          // mi mắt (nhìn lên)
      c => net(c, L([[0.62, -0.33], [0.74, -0.38], [0.86, -0.32]], 3), { w: 2.6, seed: sd + 46 }),         // lông mày
      c => net(c, L([[0.8, 0.2], [0.93, 0.22]], 2), { w: 2.2, seed: sd + 48 }),                            // khóe miệng
      c => net(c, taiP, { w: 2.8, seed: sd + 11 }), c => net(c, L([[0.34, 0.0], [0.4, 0.08], [0.36, 0.18]], 3), { w: 1.8, seed: sd + 47 })],
  }];
  if (khan) parts.push({
    ten: 'khan', sil: silKhan,
    mau: c => loang(c, silKhan, { color: pha('#A88A68'), op: 0.9, lop: 6, tan: 0.02, maxD: 3, buoc: 8, seed: sd + 3 }),
    khoi: [c => mem(c, C([[-0.88, -0.3], [0.7, -0.52], [0.7, -0.46], [-0.86, -0.16]]), { color: pha('#6A5440', '#A88A68'), op: 0.5, mo: h * 0.05, vung: silKhan }),
      c => mem(c, C([[-0.95, -0.2], [-0.8, -0.2], [-0.9, 0.3], [-1.1, 0.15]]), { color: pha('#6A5440', '#A88A68'), op: 0.4, mo: h * 0.05, vung: silKhan })],
    net: [c => net(c, khanP, { w: 3.4, seed: sd + 15 }), c => net(c, nut, { w: 3, seed: sd + 16 }), ...duoi.map((p, i) => c => net(c, p, { w: 2.8, seed: sd + 17 + i })),
      c => net(c, L([[-0.6, -0.5], [0.5, -0.62]], 3), { w: 1.8, alpha: 0.6, seed: sd + 19 })],
  });
  if (coRo) {
    parts.push(ro({ x: x + 2.3 * h * k, y: y + 3.4 * h, s: h / 48, seed: sd + 60 }));
    const tay = ellipse(x + 1.75 * h * k, y + 3.0 * h, 0.32 * h, 0.26 * h, 0.3 * k, 0, Math.PI * 2, 14);
    parts.push({ ten: 'tay-lung', sil: tay, mau: c => loang(c, tay, { color: da, op: 0.88, lop: 5, tan: 0.015, maxD: 2, buoc: 5, seed: sd + 70 }), khoi: c => mem(c, tay.map(([a, b]) => [a + 6, b + 8]), { color: daToi, op: 0.45, mo: 6, vung: tay }), net: c => net(c, tay, { w: 3, seed: sd + 71 }) });
  }
  return parts;
}

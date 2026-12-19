// NGƯỜI: dựng cơ thể người theo giải phẫu, học tỉ lệ từ thư viện mẫu (thu-vien/*/hoc.json).
// Đơn vị là "đầu" (H = chiều cao từ đỉnh sọ tới cằm, tính bằng px). Gốc tọa độ là đỉnh sọ khi đứng thẳng.
// Tỉ lệ mặc định học từ mẫu lang-que-nguoi-khong-lo (người trưởng thành cao 6,7 đầu):
//   cằm 1.0 · hõm cổ 1.28 · khớp vai 1.48 · núm ngực 1.86 · rốn 2.70 · đáy chậu 3.85 · gối 4.85 · mắt cá 6.28 · gót 6.6
//   vai rộng 1.9 đầu · eo 1.2 · cổ 0.6 · mặt rộng 0.6 · nắm tay 0.36 x 0.4
// Mỗi bộ phận trả về một "mảng" cho BangVe: sil (bóng hình) + hàm vẽ cho 5 bước.
import { limb, part, catmull, ellipse, tf, inflate } from './hinh.mjs';
import { net, chi, loang, mem, bongSac, sang, pha, gach } from './but.mjs';

// Bảng màu da học từ mẫu (màu đã nằm trên giấy): sáng, trung gian, tối, sâu, hồng (má, khớp ngón).
export const DA = { sang: '#EDCFAE', trung: '#DDB088', toi: '#B47E5A', sau: '#8A5A3C', hong: '#D99A7A' };
export const TOC = { nen: '#3A322B', sang: '#6B6157' };

export function boNguoi({ cx, y0, H, giay = '#F3E8D3', seed = 100 }) {
  const N = {
    H, cx, y0, seed,
    U: p => [cx + p[0] * H, y0 + p[1] * H],
    UU: pts => pts.map(p => [cx + p[0] * H, y0 + p[1] * H]),
    c: {
      da: pha(DA.sang, giay),
      trung: pha(DA.trung, DA.sang),
      toi: pha(DA.toi, DA.trung),
      sau: pha(DA.sau, DA.toi),
      hong: pha(DA.hong, DA.sang),
    },
    w: { ngoai: H * 0.045, trong: H * 0.018, manh: H * 0.012 },   // nét viền ngoài, nét cơ bên trong, nét rất mảnh
    s: () => (N.seed += 13),
  };
  return N;
}

// ---- tiện ích vẽ da ----
// Nền da: một lớp màu nước sáng phủ kín bóng hình.
export function nenDa(N, sil, op = 0.95) {
  const polys = Array.isArray(sil[0][0]) ? sil : [sil];
  const sd = N.s();
  return c => loang(c, polys.map(p => inflate(p, 4)), { color: N.c.da, op, lop: 10, tan: 0.02, maxD: 5, buoc: 12, vung: polys, seed: sd, mep: 0.15 });
}
// Bóng: loai = 'trung' (mặt chuyển hướng, mềm), 'toi' (bóng lõi, nửa mềm), 'sac' (bóng đổ, mép rõ), 'sau' (khe sâu)
export function bong(N, sil, pts, loai = 'toi', o = {}) {
  const P = N.UU(catmull(pts, true, 6)), sd = N.s();
  const color = { trung: N.c.trung, toi: N.c.toi, sac: N.c.toi, sau: N.c.sau, hong: N.c.hong }[loai];
  if (loai === 'sac' || loai === 'sau') return c => bongSac(c, P, { color, op: o.op ?? 0.85, vung: sil, seed: sd });
  return c => mem(c, P, { color, op: o.op ?? (loai === 'trung' ? 0.85 : loai === 'hong' ? 0.35 : 0.75), mo: o.mo ?? N.H * (loai === 'trung' ? 0.09 : 0.05), vung: sil });
}
// Nét mực theo tọa độ đơn vị đầu.
export function muc(N, pts, w = 'trong', o = {}) {
  const W = typeof w === 'number' ? w * N.H : N.w[w], sd = N.s();
  return c => net(c, N.UU(pts), { w: W, seed: sd, ...o });
}
export function mucPx(N, pts, w = 'ngoai', o = {}) {
  const W = typeof w === 'number' ? w : N.w[w], sd = N.s();
  return c => net(c, pts, { w: W, seed: sd, ...o });
}
export const phac = (N, pts, o = {}) => c => chi(c, N.UU(pts), { seed: N.seed, ...o });
export const phacPx = (pts, o = {}) => c => chi(c, pts, o);

// ---- CHI (tay, chân) ----
// Dựng một đoạn chi theo xương (điểm đơn vị đầu) với hồ sơ độ dày trái/phải (đơn vị đầu).
// Trả về { mang, L, R, poly } – L/R là đường viền px để đi nét, mang là mảng cho BangVe.
export function chi_(N, ten, spine, wl, wr, o = {}) {
  const sc = s => s.map(([t, w]) => [t, w * N.H]);
  const g = limb(N.UU(spine), sc(wl), sc(wr), o.n || 46);
  const sil = o.them ? [g.poly, ...o.them] : g.poly;
  return {
    ...g, sil,
    mang: {
      ten, sil,
      phac: [phacPx(N.UU(spine), { w: 1.2, alpha: 0.4 }), phacPx([...g.L], { alpha: 0.3 }), phacPx([...g.R], { alpha: 0.3 })],
      mau: nenDa(N, sil),
      khoi: o.khoi || [], net: o.net || [], chitiet: o.chitiet || [],
    },
  };
}

// ---- NẮM TAY ----
// Nắm tay nhìn từ phía mu bàn tay. Trục x đi dọc cẳng tay về phía khớp ngón, góc ang (rad). Gốc ở giữa mu bàn tay.
// Cấu trúc học từ mẫu: mu bàn tay hình thang, 4 ngón gập thành 4 đốt xếp chồng (ngón út ngắn nhất), ngón cái ôm dưới.
// cam: 'day' (móc dây, ngón cái phía dưới) hoặc 'cung' (nắm chuôi cung, ngón cái phía trên).
export function namTay(N, ten, tam, ang, o = {}) {
  const { s = 1, cam = 'cung' } = o;
  const k = cam === 'cung' ? -1 : 1;                   // lật dọc để ngón cái nằm phía trên khi cầm cung
  const T = pts => tf(pts.map(([x, y]) => [x, y * k]), { x: N.cx + tam[0] * N.H, y: N.y0 + tam[1] * N.H, s: N.H * s, r: ang });
  const mu = catmull([[-0.19, -0.105], [-0.06, -0.135], [0.07, -0.155], [0.08, 0.0], [0.07, 0.13], [-0.06, 0.12], [-0.19, 0.095]], true, 5);
  const ngonDai = [[-0.155, -0.08, 0.205], [-0.083, -0.007, 0.218], [-0.01, 0.062, 0.207], [0.059, 0.122, 0.186]];
  const ngon = ngonDai.map(([y0, y1, x1]) => catmull([[0.05, y0 + 0.004], [x1 - 0.03, y0], [x1, (y0 + y1) / 2 - 0.006], [x1 - 0.025, y1], [0.05, y1 - 0.002]], true, 5));
  const cai = catmull([[-0.13, 0.085], [-0.02, 0.15], [0.08, 0.175], [0.155, 0.165], [0.15, 0.128], [0.06, 0.118], [-0.04, 0.1]], true, 5);
  const silL = [mu, ...ngon, cai].map(T);
  const sd = N.s();
  return {
    sil: silL,
    mang: {
      ten, sil: silL,
      phac: [phacPx(T(catmull([[-0.19, -0.13], [0.22, -0.16], [0.22, 0.18], [-0.19, 0.12]], true, 3)), { alpha: 0.4 })],
      mau: nenDa(N, silL),
      khoi: [
        // mặt trước của các ngón gập quay khỏi ánh sáng, khe giữa các ngón tối
        c => mem(c, T([[0.12, -0.16], [0.23, -0.12], [0.23, 0.13], [0.12, 0.14]]), { color: N.c.trung, op: 0.85, mo: N.H * 0.025, vung: silL }),
        ...ngonDai.slice(0, 3).map(([, y1], i) => c => mem(c, T([[0.06, y1 - 0.012], [0.21, y1 - 0.016], [0.21, y1 + 0.008], [0.06, y1 + 0.008]]), { color: N.c.toi, op: 0.6, mo: N.H * 0.008, vung: silL })),
        c => mem(c, T([[-0.19, 0.05], [0.07, 0.08], [0.15, 0.17], [-0.05, 0.16]]), { color: N.c.toi, op: 0.5, mo: N.H * 0.02, vung: silL }),
        c => mem(c, T([[0.04, -0.15], [0.1, -0.15], [0.1, 0.12], [0.04, 0.12]]), { color: N.c.hong, op: 0.35, mo: N.H * 0.02, vung: silL }),   // khớp ngón ửng đỏ
      ],
      net: [
        c => net(c, T([[-0.19, -0.105], [-0.06, -0.135], [0.06, -0.155]]), { w: N.w.ngoai * 0.8, seed: sd, taper: [0.3, 0.05] }),
        c => net(c, T([[-0.19, 0.095], [-0.12, 0.09]]), { w: N.w.ngoai * 0.7, seed: sd + 1, taper: [0.3, 0.3] }),
        ...ngon.map((p, i) => c => net(c, T(p.slice(0, Math.round(p.length * 0.82))), { w: (i === 0 ? N.w.ngoai * 0.75 : N.w.trong * 1.25), seed: sd + 2 + i, taper: [0.25, 0.2] })),
        c => net(c, T(cai.slice(0, Math.round(cai.length * 0.75))), { w: N.w.trong * 1.5, seed: sd + 9, taper: [0.2, 0.2] }),
        ...[-0.12, -0.045, 0.027, 0.09].map((y, i) => c => net(c, T([[0.035, y - 0.02], [0.05, y], [0.035, y + 0.02]]), { w: N.w.manh, seed: sd + 12 + i, alpha: 0.6 })),   // gờ khớp
        c => net(c, T([[-0.12, -0.06], [0.0, -0.09]]), { w: N.w.manh, seed: sd + 20, alpha: 0.4 }),                                                                   // gân mu tay
      ],
      chitiet: [c => sang(c, T([[-0.12, -0.1], [0.05, -0.13], [0.05, -0.08], [-0.12, -0.06]]), { op: 0.3, mo: N.H * 0.015 })],
    },
  };
}

// ---- THÂN TRƯỚC (cổ, ngực, bụng) cho tư thế hai tay giơ lên (dương cung, giơ vũ khí) ----
// Ánh sáng chéo từ trên bên trái màn hình: bóng nằm bên phải mỗi khối và dưới mỗi khối.
// Thân có sẵn cơ delta vai trái màn hình: tay bên đó đi ra sau (kéo dây), vai còn lại do tay vẽ sau che.
export function thanTruoc(N) {
  const outline = [
    [-0.25, 0.82], [-0.29, 1.12], [-0.5, 1.24], [-0.72, 1.3], [-0.9, 1.4], [-1.0, 1.56], [-0.95, 1.72], [-0.84, 1.8],
    [-0.8, 2.05], [-0.68, 2.38], [-0.6, 2.62], [-0.66, 2.86], [-0.64, 3.05],
    [0.64, 3.05], [0.66, 2.86], [0.6, 2.62], [0.68, 2.38], [0.8, 2.05], [0.84, 1.8], [0.9, 1.62], [0.86, 1.42],
    [0.66, 1.28], [0.46, 1.2], [0.28, 1.12], [0.24, 0.84],
  ];
  const sil = N.UU(catmull(outline, true, 6));
  const B = (pts, loai, op) => bong(N, sil, pts, loai, op);
  return {
    ten: 'than', sil,
    phac: [
      phac(N, [[0, 1.0], [0, 3.0]], { alpha: 0.35 }),                              // trục giữa
      phac(N, [[-0.95, 1.48], [0.95, 1.48]], { alpha: 0.35 }),                      // đường vai
      phac(N, catmull([[-0.78, 1.5], [-0.45, 1.38], [-0.05, 1.45], [-0.05, 2.0], [-0.5, 2.05], [-0.82, 1.78]], true, 6), { alpha: 0.4 }), // khối ngực trái
      phac(N, catmull([[0.78, 1.5], [0.45, 1.38], [0.05, 1.45], [0.05, 2.0], [0.5, 2.05], [0.82, 1.78]], true, 6), { alpha: 0.4 }),
      phac(N, catmull([[-0.62, 2.1], [0, 2.02], [0.62, 2.1], [0.58, 2.9], [0, 3.05], [-0.58, 2.9]], true, 6), { alpha: 0.35 }), // khối bụng chậu
      phac(N, catmull(outline, true, 6), { alpha: 0.45 }),
    ],
    mau: nenDa(N, sil),
    khoi: [
      // mặt chuyển hướng (trung gian): sườn hai bên, dưới ngực, cổ
      B([[0.42, 1.9], [0.86, 1.78], [0.7, 2.5], [0.62, 2.95], [0.38, 2.9], [0.5, 2.3]], 'trung'),
      B([[-0.86, 1.8], [-0.62, 1.95], [-0.62, 2.5], [-0.62, 2.95], [-0.7, 2.6]], 'trung', { op: 0.5 }),
      B([[-0.27, 0.95], [0.25, 0.95], [0.27, 1.18], [0.05, 1.3], [-0.29, 1.15]], 'trung'),
      // bóng đổ của đầu lên cổ (mép rõ)
      B([[-0.2, 0.92], [0.24, 0.9], [0.26, 1.06], [0.1, 1.12], [-0.12, 1.06]], 'sac'),
      // bóng dưới ngực (cong như lưỡi liềm, đậm phía ngoài)
      B([[0.02, 1.96], [0.3, 2.04], [0.6, 1.98], [0.84, 1.76], [0.8, 1.98], [0.5, 2.12], [0.08, 2.06]], 'toi'),
      B([[-0.04, 1.96], [-0.3, 2.04], [-0.6, 1.98], [-0.82, 1.8], [-0.7, 2.06], [-0.35, 2.1], [-0.06, 2.04]], 'toi', { op: 0.45 }),
      // hõm nách dưới tay cầm cung
      B([[0.62, 1.62], [0.9, 1.55], [0.88, 1.8], [0.72, 1.92], [0.6, 1.8]], 'toi', { op: 0.7 }),
      // sườn phải: bóng lõi theo cơ lưng xô và cơ răng cưa
      B([[0.62, 1.95], [0.84, 1.8], [0.78, 2.12], [0.66, 2.42], [0.6, 2.7], [0.55, 2.4]], 'toi'),
      // khối bụng: bóng dưới mỗi múi và mép phải
      ...[2.2, 2.4, 2.58].flatMap((y, i) => [
        B([[0.05, y], [0.27, y + 0.02], [0.3, y + 0.07], [0.06, y + 0.06]], 'toi', { op: 0.45, mo: N.H * 0.025 }),
        B([[-0.05, y], [-0.27, y + 0.02], [-0.28, y + 0.06], [-0.06, y + 0.05]], 'toi', { op: 0.25, mo: N.H * 0.025 }),
        B([[0.25, y - 0.15], [0.33, y - 0.14], [0.33, y + 0.04], [0.26, y + 0.02]], 'toi', { op: 0.4, mo: N.H * 0.025 }),
      ]),
      // rãnh giữa bụng và đường chữ V xuống háng
      B([[-0.025, 2.05], [0.03, 2.05], [0.03, 2.82], [-0.02, 2.82]], 'toi', { op: 0.35, mo: N.H * 0.015 }),
      B([[0.52, 2.55], [0.58, 2.62], [0.3, 3.0], [0.22, 2.98]], 'toi', { op: 0.55, mo: N.H * 0.025 }),
      B([[-0.52, 2.55], [-0.58, 2.62], [-0.3, 3.0], [-0.22, 2.98]], 'toi', { op: 0.3, mo: N.H * 0.025 }),
      // xương quai xanh: bóng mảnh bên dưới
      B([[0.06, 1.33], [0.3, 1.31], [0.56, 1.35], [0.3, 1.37]], 'toi', { op: 0.4, mo: N.H * 0.015 }),
      B([[-0.06, 1.33], [-0.3, 1.31], [-0.56, 1.35], [-0.3, 1.37]], 'toi', { op: 0.25, mo: N.H * 0.015 }),
      // khối ngực: nửa dưới mỗi bên ngực quay xuống, ngực bên phải xa nguồn sáng nên đậm hơn
      B([[0.06, 1.72], [0.45, 1.7], [0.84, 1.66], [0.66, 1.98], [0.32, 2.04], [0.05, 1.96]], 'trung', { op: 0.6 }),
      B([[-0.06, 1.74], [-0.45, 1.72], [-0.8, 1.7], [-0.62, 1.98], [-0.32, 2.03], [-0.05, 1.96]], 'trung', { op: 0.3 }),
      // cơ delta vai trái màn hình: mặt dưới và mặt ngoài
      B([[-0.98, 1.52], [-1.0, 1.62], [-0.93, 1.75], [-0.8, 1.76], [-0.86, 1.6]], 'trung', { op: 0.6 }),
            // ửng hồng ở ngực và vai (da rám nắng)
      B([[-0.6, 1.45], [-0.2, 1.42], [-0.25, 1.75], [-0.6, 1.7]], 'hong', { op: 0.18 }),
      B([[0.2, 1.42], [0.6, 1.45], [0.6, 1.7], [0.25, 1.75]], 'hong', { op: 0.18 }),
    ],
    net: [
      // viền ngoài: hai bên sườn (đậm), không đi nét chỗ bị tay che
      muc(N, [[-0.84, 1.82], [-0.8, 2.05], [-0.68, 2.38], [-0.6, 2.62], [-0.66, 2.86], [-0.64, 3.02]], 'ngoai', { taper: [0.15, 0.1] }),
      muc(N, [[0.84, 1.8], [0.8, 2.05], [0.68, 2.38], [0.6, 2.62], [0.66, 2.86], [0.64, 3.02]], 'ngoai', { taper: [0.15, 0.1] }),
      // cổ và cơ thang
      muc(N, [[-0.26, 0.86], [-0.28, 1.1], [-0.36, 1.18]], 'ngoai', { taper: [0.2, 0.4] }),
      muc(N, [[0.24, 0.88], [0.27, 1.1], [0.46, 1.2], [0.66, 1.28], [0.84, 1.4]], 'ngoai', { taper: [0.15, 0.2] }),
      muc(N, [[-0.22, 0.86], [-0.1, 1.08], [-0.04, 1.27]], 'trong', { taper: [0.3, 0.4], alpha: 0.8 }),       // cơ ức đòn chũm
      muc(N, [[0.18, 0.95], [0.1, 1.12], [0.04, 1.27]], 'manh', { taper: [0.3, 0.4], alpha: 0.7 }),
      muc(N, [[-0.05, 1.27], [0, 1.31], [0.05, 1.27]], 'trong'),                                               // hõm cổ
      // xương quai xanh
      muc(N, [[0.07, 1.31], [0.3, 1.28], [0.58, 1.32]], 'trong', { taper: [0.2, 0.5] }),
      muc(N, [[-0.07, 1.31], [-0.3, 1.28], [-0.58, 1.32]], 'trong', { taper: [0.2, 0.5] }),
      // cơ ngực: mép dưới (nét đậm dần ra ngoài)
      muc(N, [[0.03, 1.96], [0.3, 2.04], [0.58, 1.98], [0.82, 1.78]], 'trong', { w: N.H * 0.028, ap: t => 0.5 + 0.5 * t, taper: [0.1, 0.25] }),
      muc(N, [[-0.03, 1.96], [-0.3, 2.04], [-0.58, 1.98], [-0.82, 1.8]], 'trong', { w: N.H * 0.024, ap: t => 0.5 + 0.5 * t, taper: [0.1, 0.25] }),
      muc(N, [[0, 1.45], [0, 1.9]], 'manh', { alpha: 0.6 }),                                                    // rãnh giữa ngực
      // núm ngực
      muc(N, catmull([[0.43, 1.83], [0.47, 1.82], [0.48, 1.86], [0.44, 1.87]], true, 4), 'manh'),
      muc(N, catmull([[-0.43, 1.83], [-0.47, 1.82], [-0.48, 1.86], [-0.44, 1.87]], true, 4), 'manh'),
      // múi bụng
      muc(N, [[0, 2.08], [0.01, 2.45], [0, 2.78]], 'manh', { alpha: 0.75 }),
      ...[2.22, 2.42, 2.6].flatMap(y => [
        muc(N, [[0.05, y], [0.16, y + 0.02], [0.27, y + 0.01]], 'manh', { taper: [0.3, 0.5] }),
        muc(N, [[-0.05, y], [-0.16, y + 0.02], [-0.27, y + 0.01]], 'manh', { taper: [0.3, 0.5] }),
      ]),
      muc(N, [[0.3, 2.08], [0.33, 2.4], [0.3, 2.72]], 'manh', { taper: [0.3, 0.3], alpha: 0.8 }),
      muc(N, [[-0.3, 2.08], [-0.33, 2.4], [-0.3, 2.72]], 'manh', { taper: [0.3, 0.3], alpha: 0.7 }),
      // cơ răng cưa (3 nét ngắn chéo)
      ...[0, 1, 2].map(i => muc(N, [[0.72, 1.92 + i * 0.1], [0.62, 1.98 + i * 0.1]], 'manh', { taper: [0.2, 0.5] })),
      ...[0, 1].map(i => muc(N, [[-0.72, 1.95 + i * 0.1], [-0.63, 2.0 + i * 0.1]], 'manh', { taper: [0.2, 0.5], alpha: 0.7 })),
      // đường chữ V
      muc(N, [[0.54, 2.55], [0.42, 2.78], [0.24, 2.98]], 'trong', { taper: [0.2, 0.3] }),
      muc(N, [[-0.54, 2.55], [-0.42, 2.78], [-0.24, 2.98]], 'trong', { taper: [0.2, 0.3] }),
      // rốn
      muc(N, catmull([[-0.03, 2.69], [0.0, 2.66], [0.03, 2.7], [0.0, 2.74]], false, 4), 'trong'),
    ],
    chitiet: [
      c => sang(c, N.UU(catmull([[-0.55, 1.5], [-0.25, 1.45], [-0.2, 1.62], [-0.5, 1.66]], true, 5)), { op: 0.25, mo: N.H * 0.05 }),
      c => sang(c, N.UU(catmull([[-0.24, 2.12], [-0.08, 2.12], [-0.08, 2.2], [-0.24, 2.2]], true, 4)), { op: 0.22, mo: N.H * 0.03 }),
      c => sang(c, N.UU(catmull([[-0.24, 2.3], [-0.08, 2.3], [-0.08, 2.38], [-0.24, 2.38]], true, 4)), { op: 0.2, mo: N.H * 0.03 }),
    ],
  };
}

// ---- ĐẦU NGHIÊNG 3/4 nhìn sang phải màn hình (lat=true thì nhìn sang trái) ----
// goc: điểm đỉnh sọ (đơn vị đầu), xoay: ngửa/cúi (rad, âm là ngửa lên), net mặt: cau mày tập trung.
export function dau34(N, o = {}) {
  const { goc = [0, 0], xoay = 0, lat = false } = o;
  const T = pts => tf(pts, { x: N.cx + goc[0] * N.H, y: N.y0 + goc[1] * N.H, s: N.H, r: xoay, fx: lat });
  const so = ellipse(-0.06, 0.43, 0.4, 0.44, 0, 0, Math.PI * 2, 40);
  const mat = catmull([[0.28, 0.26], [0.335, 0.42], [0.325, 0.56], [0.3, 0.66], [0.25, 0.8], [0.17, 0.93], [0.08, 1.0], [-0.02, 1.0], [-0.13, 0.93], [-0.23, 0.8], [-0.29, 0.62], [-0.3, 0.4]], true, 6);
  const sil = [T(so), T(mat)];
  const tai = catmull([[-0.2, 0.52], [-0.27, 0.48], [-0.31, 0.53], [-0.3, 0.62], [-0.26, 0.69], [-0.21, 0.68]], false, 6);
  const chanToc = [[-0.22, 0.47], [-0.19, 0.33], [-0.05, 0.24], [0.12, 0.22], [0.26, 0.26], [0.31, 0.33]];
  const toc = catmull([...chanToc, [0.3, 0.12], [0.14, -0.0], [-0.1, -0.02], [-0.32, 0.08], [-0.43, 0.26], [-0.46, 0.45], [-0.42, 0.6], [-0.34, 0.67], [-0.31, 0.5], [-0.27, 0.47]], true, 6);
  const buiToc = ellipse(-0.13, -0.08, 0.14, 0.11, -0.3, 0, Math.PI * 2, 24);
  const sd = N.s();
  const B = (pts, loai, op) => c => {
    const P = T(catmull(pts, true, 6));
    const color = { trung: N.c.trung, toi: N.c.toi, sau: N.c.sau, hong: N.c.hong }[loai];
    if (loai === 'sau') bongSac(c, P, { color, op: op ?? 0.8, vung: sil, seed: sd });
    else mem(c, P, { color, op: op ?? 0.7, mo: N.H * (loai === 'trung' ? 0.06 : 0.035), vung: sil });
  };
  const M = (pts, w, o2 = {}) => c => net(c, T(catmull(pts, false, 6)), { w: w * N.H, seed: sd + pts.length * 3 + Math.round(pts[0][0] * 100), ...o2 });
  const tocSil = [T(toc), T(buiToc)];
  return [
    {
      ten: 'dau', sil,
      phac: [
        phacPx(T(so), { alpha: 0.45 }), phacPx(T(mat), { alpha: 0.4 }),
        phacPx(T([[0.13, 0.15], [0.16, 0.5], [0.12, 1.0]]), { alpha: 0.35 }),        // trục giữa mặt (cong theo khối)
        phacPx(T([[-0.18, 0.52], [0.33, 0.52]]), { alpha: 0.35 }),                    // đường mắt
        phacPx(T([[-0.1, 0.67], [0.3, 0.67]]), { alpha: 0.3 }),                       // đường mũi
        phacPx(T([[-0.05, 0.8], [0.27, 0.8]]), { alpha: 0.3 }),                       // đường miệng
      ],
      mau: [nenDa(N, sil)],
      khoi: [
        B([[-0.3, 0.45], [-0.12, 0.6], [-0.1, 0.78], [-0.15, 0.92], [-0.26, 0.8], [-0.3, 0.6]], 'trung', 0.5),   // má gần: mặt nghiêng khỏi sáng
        B([[0.28, 0.3], [0.335, 0.45], [0.31, 0.64], [0.24, 0.8], [0.2, 0.62], [0.24, 0.42]], 'trung', 0.5), // mép má xa
        B([[-0.02, 0.6], [0.06, 0.72], [-0.04, 0.84], [-0.14, 0.8], [-0.16, 0.66]], 'toi', 0.3),              // hõm dưới gò má
        B([[-0.12, 0.44], [0.1, 0.45], [0.06, 0.5], [-0.12, 0.5]], 'toi', 0.3),                             // hốc mắt gần
        B([[0.15, 0.46], [0.29, 0.45], [0.28, 0.5], [0.16, 0.5]], 'toi', 0.28),                               // hốc mắt xa
        B([[0.1, 0.5], [0.15, 0.54], [0.15, 0.66], [0.1, 0.68], [0.07, 0.6]], 'trung', 0.45),                   // sống mũi phía tối
        B([[0.06, 0.67], [0.2, 0.67], [0.16, 0.71], [0.07, 0.7]], 'sau', 0.45),                               // dưới mũi
        B([[0.02, 0.83], [0.2, 0.83], [0.16, 0.87], [0.05, 0.87]], 'toi', 0.35),                              // dưới môi dưới
        B([[-0.12, 0.92], [0.17, 0.92], [0.1, 1.0], [-0.04, 1.0]], 'trung', 0.6),                            // dưới cằm
        B([[-0.22, 0.42], [0.3, 0.3], [0.3, 0.38], [-0.2, 0.5]], 'toi', 0.22),                                // bóng tóc đổ lên trán
        B([[0.02, 0.6], [0.12, 0.6], [0.12, 0.72], [0.0, 0.72]], 'hong', 0.25),                              // má hồng nhẹ
        B([[0.02, 0.78], [0.22, 0.78], [0.2, 0.84], [0.04, 0.84]], 'hong', 0.35),                            // môi
        B([[-0.29, 0.5], [-0.21, 0.52], [-0.2, 0.68], [-0.27, 0.69]], 'hong', 0.3),                          // tai
      ],
      net: [
        // viền mặt: má xa (đậm), quai hàm gần, cằm
        M([[0.29, 0.3], [0.335, 0.45], [0.32, 0.6], [0.28, 0.72], [0.22, 0.85], [0.14, 0.95], [0.07, 1.0]], 0.042, { taper: [0.2, 0.15] }),
        M([[-0.25, 0.7], [-0.22, 0.82], [-0.13, 0.93], [-0.02, 1.0], [0.07, 1.0]], 0.04, { taper: [0.25, 0.1] }),
        // tai
        M(tai.map(p => p), 0.026, { taper: [0.1, 0.3] }),
        M([[-0.23, 0.55], [-0.27, 0.56], [-0.27, 0.62], [-0.24, 0.64]], 0.014),
        // lông mày (cau lại, đầu trong thấp và đậm)
        M([[-0.17, 0.425], [-0.07, 0.405], [0.02, 0.425], [0.075, 0.455]], 0.03, { taper: [0.3, 0.12], ap: t => 0.7 + 0.5 * t }),
        M([[0.15, 0.46], [0.21, 0.43], [0.28, 0.425], [0.31, 0.44]], 0.026, { taper: [0.12, 0.35], ap: t => 1.1 - 0.4 * t }),
        M([[0.08, 0.44], [0.1, 0.475]], 0.012, { taper: [0.3, 0.3] }),                // nếp cau giữa mày
        // mắt gần: mí trên đậm, đuôi mắt kéo dài, mí dưới mảnh
        M([[-0.13, 0.525], [-0.08, 0.5], [-0.02, 0.493], [0.03, 0.505], [0.05, 0.52]], 0.024, { taper: [0.15, 0.3] }),
        M([[-0.1, 0.483], [-0.03, 0.472], [0.03, 0.485]], 0.01, { alpha: 0.7, taper: [0.3, 0.3] }),   // nếp mí
        M([[-0.11, 0.535], [-0.05, 0.545], [0.03, 0.535]], 0.011, { alpha: 0.7, taper: [0.3, 0.3] }),
        // mắt xa (hẹp hơn vì nghiêng)
        M([[0.17, 0.525], [0.2, 0.505], [0.245, 0.5], [0.285, 0.515]], 0.022, { taper: [0.15, 0.3] }),
        M([[0.185, 0.535], [0.23, 0.54], [0.27, 0.53]], 0.01, { alpha: 0.7 }),
        // mũi: sống mũi mảnh, cánh mũi và lỗ mũi
        M([[0.115, 0.49], [0.14, 0.56], [0.175, 0.635], [0.2, 0.66]], 0.012, { alpha: 0.65, taper: [0.4, 0.2] }),
        M([[0.2, 0.655], [0.19, 0.68], [0.15, 0.69], [0.12, 0.683]], 0.026, { taper: [0.2, 0.3] }),
        M([[0.06, 0.64], [0.045, 0.665], [0.065, 0.685], [0.095, 0.687]], 0.022, { taper: [0.3, 0.2] }),
        // miệng: khép chặt, khóe hơi trễ
        M([[0.015, 0.805], [0.06, 0.797], [0.12, 0.802], [0.175, 0.795], [0.22, 0.805]], 0.026, { taper: [0.25, 0.3] }),
        M([[0.08, 0.85], [0.14, 0.848]], 0.012, { alpha: 0.6, taper: [0.4, 0.4] }),
        M([[0.12, 0.72], [0.125, 0.765]], 0.009, { alpha: 0.5 }),                       // nhân trung
        M([[0.03, 0.7], [0.0, 0.76]], 0.01, { alpha: 0.45, taper: [0.3, 0.5] }),        // rãnh mũi má
        M([[0.08, 0.9], [0.14, 0.905]], 0.012, { alpha: 0.6 }),                         // hõm cằm
      ],
      chitiet: [
        // tròng mắt nhìn sang phải: tô trong lòng mắt (mí trên che một phần), đốm sáng, rồi vẽ lại mí trên đè lên
        c => {
          const mats = [
            { ho: [[-0.13, 0.525], [-0.08, 0.5], [-0.02, 0.493], [0.03, 0.505], [0.05, 0.52], [0.03, 0.535], [-0.05, 0.545], [-0.11, 0.535]], tam: [0.0, 0.517], r: 0.031, mi: [[-0.13, 0.525], [-0.08, 0.5], [-0.02, 0.493], [0.03, 0.505], [0.05, 0.52]] },
            { ho: [[0.17, 0.525], [0.2, 0.505], [0.245, 0.5], [0.285, 0.515], [0.27, 0.53], [0.23, 0.54], [0.185, 0.535]], tam: [0.252, 0.518], r: 0.026, mi: [[0.17, 0.525], [0.2, 0.505], [0.245, 0.5], [0.285, 0.515]] },
          ];
          mats.forEach((m, i) => {
            const ho = T(catmull(m.ho, true, 5)), p = T([m.tam])[0], r = m.r * N.H;
            c.save(); c.beginPath(); ho.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.clip();
            c.fillStyle = '#FBF3E6'; c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
            c.fillStyle = '#3A2618'; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#140C07'; c.beginPath(); c.arc(p[0] + r * 0.1, p[1], r * 0.5, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#FFF8EC'; c.beginPath(); c.arc(p[0] + r * 0.35, p[1] - r * 0.35, r * 0.26, 0, Math.PI * 2); c.fill();
            c.restore();
            net(c, T(catmull(m.mi, false, 6)), { w: (i ? 0.022 : 0.026) * N.H, seed: sd + 90 + i, taper: [0.15, 0.3] });
          });
        },
        c => sang(c, T(catmull([[0.13, 0.55], [0.16, 0.55], [0.18, 0.64], [0.15, 0.64]], true, 4)), { op: 0.4, mo: N.H * 0.012 }),   // sáng sống mũi
        c => sang(c, T(catmull([[-0.05, 0.27], [0.12, 0.25], [0.15, 0.32], [-0.02, 0.34]], true, 4)), { op: 0.22, mo: N.H * 0.03 }),  // sáng trán
        c => sang(c, T(catmull([[0.05, 0.93], [0.12, 0.93], [0.11, 0.96], [0.05, 0.96]], true, 4)), { op: 0.3, mo: N.H * 0.012 }),   // sáng cằm
      ],
    },
    {
      ten: 'toc', sil: tocSil,
      phac: [phacPx(T(toc), { alpha: 0.4 }), phacPx(T(buiToc), { alpha: 0.4 })],
      mau: [c => loang(c, tocSil.map(p => inflate(p, 2)), { color: pha(TOC.nen), op: 0.9, lop: 12, tan: 0.02, maxD: 4, vung: tocSil, seed: sd })],
      khoi: [
        c => mem(c, T(catmull([[-0.4, 0.3], [-0.3, 0.12], [-0.25, 0.35], [-0.35, 0.55]], true, 5)), { color: pha('#1E1814', '#3A322B'), op: 0.8, mo: N.H * 0.04, vung: tocSil }),
      ],
      net: [
        M([...chanToc].reverse().slice(0, 4).reverse(), 0.022, { taper: [0.2, 0.2] }),
        M([[0.31, 0.33], [0.3, 0.12], [0.14, -0.0], [-0.02, -0.03]], 0.04, { taper: [0.1, 0.2] }),
        M([[-0.26, 0.02], [-0.32, 0.08], [-0.43, 0.26], [-0.46, 0.45], [-0.42, 0.6], [-0.34, 0.67]], 0.045, { taper: [0.2, 0.2] }),
        c => net(c, T(catmull([[-0.02, -0.04], [-0.05, -0.15], [-0.15, -0.19], [-0.26, -0.12], [-0.27, -0.02], [-0.2, 0.01]], false, 6)), { w: N.H * 0.035, seed: sd + 40 }),
        // sợi tóc chải ngược về búi (nét mảnh có lực, đi từ chân tóc)
        ...[[0.26, 0.27], [0.18, 0.23], [0.08, 0.22], [-0.02, 0.23], [-0.1, 0.27], [-0.17, 0.33], [-0.2, 0.42]].map(([x, y], i) =>
          M([[x, y], [x * 0.6 - 0.08, y * 0.5 + 0.02], [-0.12 + i * 0.012, 0.02]], 0.013, { taper: [0.1, 0.6], alpha: 0.85 })),
        ...[[-0.38, 0.42], [-0.33, 0.3], [-0.4, 0.34]].map(([x, y]) => M([[x, y], [x + 0.06, y - 0.15], [-0.16, 0.03]], 0.012, { taper: [0.1, 0.6], alpha: 0.8 })),
        // dây buộc búi tóc (vải nâu)
        M([[-0.04, -0.02], [-0.13, 0.02], [-0.24, 0.0]], 0.04, { color: '#7A5A3A', taper: [0.1, 0.1] }),
        M([[-0.24, 0.0], [-0.33, 0.03], [-0.42, 0.0]], 0.026, { color: '#7A5A3A', taper: [0.05, 0.4] }),
        // vài sợi tóc rủ ở thái dương
        M([[-0.2, 0.4], [-0.24, 0.52], [-0.23, 0.66]], 0.011, { taper: [0.1, 0.7] }),
      ],
      chitiet: [
        ...[[0.2, 0.17], [0.05, 0.12], [-0.1, 0.1]].map(([x, y], i) => c => net(c, T(catmull([[x, y], [x - 0.1, y - 0.05], [x - 0.2, y - 0.06]], false, 5)), { w: N.H * 0.02, color: '#9C9182', alpha: 0.55, seed: sd + 70 + i, taper: [0.4, 0.4] })),
        c => net(c, T(catmull([[-0.08, -0.12], [-0.14, -0.16], [-0.21, -0.14]], false, 5)), { w: N.H * 0.018, color: '#9C9182', alpha: 0.5, seed: sd + 80 }),
      ],
    },
  ];
}

// ---- CHÂN NHÌN TRƯỚC: đùi, gối, cẳng chân. trai=true là chân bên trái màn hình ----
export function chanTruoc(N, ten, hong, goi, coChan, trai = true) {
  const ngoai = [[0, 0.44], [0.08, 0.47], [0.22, 0.42], [0.42, 0.3], [0.52, 0.25], [0.6, 0.27], [0.68, 0.26], [0.85, 0.17], [1, 0.14]];
  const trong = [[0, 0.32], [0.1, 0.36], [0.25, 0.28], [0.42, 0.28], [0.5, 0.24], [0.58, 0.31], [0.7, 0.25], [0.88, 0.14], [1, 0.13]];
  const g = chi_(N, ten, [hong, goi, coChan], trai ? trong : ngoai, trai ? ngoai : trong, { n: 60 });
  const sil = g.sil, s = trai ? 1 : -1;      // s: hướng ra ngoài về phía trái màn hình là -x
  const out = trai ? g.R : g.L, inn = trai ? g.L : g.R;
  const kx = goi[0], ky = goi[1];
  const B = (pts, loai, op) => bong(N, sil, pts, loai, op);
  g.mang.khoi = [
    // ánh sáng từ trái: chân phải màn hình tối hơn, mặt trong đùi trái tối
    B(trai ? [[kx + 0.05, ky - 1.5], [kx + 0.35, ky - 1.6], [kx + 0.25, ky - 0.4], [kx + 0.12, ky + 0.1], [kx + 0.15, ky + 1.3], [kx + 0.3, ky + 1.3], [kx + 0.32, ky - 0.2]]
           : [[kx + 0.0, ky - 1.5], [kx + 0.42, ky - 1.55], [kx + 0.28, ky - 0.2], [kx + 0.3, ky + 1.3], [kx + 0.05, ky + 1.35], [kx + 0.1, ky - 0.3]], 'trung', trai ? 0.6 : 0.85),
    B([[kx - 0.17, ky - 0.02], [kx + 0.17, ky - 0.04], [kx + 0.12, ky + 0.14], [kx - 0.12, ky + 0.15]], 'trung', 0.5),        // khối gối
    B([[kx + 0.05, ky + 0.15], [kx + 0.2, ky + 0.1], [kx + 0.24, ky + 0.6], [kx + 0.12, ky + 0.7]], 'toi', trai ? 0.45 : 0.6), // bắp chân trong
    B([[coChan[0] - 0.02, coChan[1] - 0.6], [coChan[0] + 0.16, coChan[1] - 0.62], [coChan[0] + 0.16, coChan[1] + 0.05], [coChan[0] + 0.0, coChan[1] + 0.05]], 'trung', trai ? 0.55 : 0.8),  // mặt ngoài cổ chân
    B([[coChan[0] - 0.16, coChan[1] - 0.15], [coChan[0] + 0.16, coChan[1] - 0.15], [coChan[0] + 0.16, coChan[1] + 0.05], [coChan[0] - 0.16, coChan[1] + 0.05]], 'trung', 0.4),
    B([[kx - 0.1 * s, ky - 0.25], [kx + 0.15, ky - 0.32], [kx + 0.16, ky - 0.08], [kx - 0.02, ky - 0.05]], 'toi', 0.45),     // cơ đùi trong hình giọt
    B([[kx - 0.14, ky + 0.12], [kx + 0.12, ky + 0.12], [kx + 0.08, ky + 0.2], [kx - 0.1, ky + 0.2]], 'toi', 0.4),           // dưới bánh chè
  ];
  g.mang.net = [
    mucPx(N, part(out, 0.02, 0.99), 'ngoai', { taper: [0.05, 0.05] }),
    mucPx(N, part(inn, 0.1, 0.99), 'ngoai', { taper: [0.15, 0.05] }),
    // bánh chè và cơ đùi trong (giọt nước), xương ống chân
    muc(N, catmull([[kx - 0.1, ky - 0.08], [kx, ky - 0.13], [kx + 0.1, ky - 0.07], [kx + 0.08, ky + 0.08], [kx - 0.06, ky + 0.09]], false, 5), 'trong', { taper: [0.3, 0.3] }),
    muc(N, [[kx + 0.06 * (trai ? 1 : -1) + 0.1, ky - 0.5], [kx + (trai ? 0.2 : -0.04), ky - 0.25], [kx + 0.12, ky - 0.08]], 'trong', { taper: [0.4, 0.3] }),
    muc(N, [[kx - 0.04, ky + 0.25], [kx - 0.02, ky + 0.7], [coChan[0] + 0.0, coChan[1] - 0.4]], 'manh', { alpha: 0.6, taper: [0.3, 0.4] }),
    muc(N, [[hong[0] + 0.05 * s, hong[1] + 0.3], [kx - 0.05 * s, ky - 0.4]], 'manh', { alpha: 0.5, taper: [0.4, 0.4] }),  // rãnh cơ đùi ngoài
  ];
  g.mang.chitiet = [c => sang(c, N.UU(catmull([[kx - 0.12, ky - 0.9], [kx - 0.04, ky - 0.9], [kx - 0.06, ky - 0.3], [kx - 0.14, ky - 0.35]], true, 4)), { op: trai ? 0.25 : 0.12, mo: N.H * 0.04 })];
  return g.mang;
}

// ---- BÀN CHÂN nhìn trước, mũi chân hướng ra ngoài. coChan: tâm mắt cá (đơn vị đầu) ----
export function banChan(N, ten, coChan, trai = true) {
  const T = pts => tf(pts, { x: N.cx + coChan[0] * N.H, y: N.y0 + coChan[1] * N.H, s: N.H, fx: !trai });
  const vo = catmull([[-0.14, -0.06], [-0.17, 0.1], [-0.3, 0.22], [-0.4, 0.3], [-0.38, 0.35], [-0.28, 0.37], [-0.14, 0.39], [0.0, 0.4], [0.13, 0.39], [0.19, 0.34], [0.17, 0.2], [0.13, 0.06], [0.12, -0.06]], true, 6);
  const sil = T(vo), sd = N.s();
  return {
    ten, sil,
    phac: [phacPx(T(vo), { alpha: 0.4 })],
    mau: nenDa(N, sil),
    khoi: [
      c => mem(c, T([[-0.4, 0.28], [-0.1, 0.3], [0.18, 0.3], [0.18, 0.4], [-0.38, 0.38]]), { color: N.c.trung, op: 0.75, mo: N.H * 0.03, vung: sil }),
      c => mem(c, T([[0.05, 0.0], [0.13, 0.0], [0.18, 0.3], [0.06, 0.25]]), { color: N.c.toi, op: 0.5, mo: N.H * 0.03, vung: sil }),
      c => mem(c, T([[-0.1, 0.33], [0.15, 0.33], [0.12, 0.38], [-0.08, 0.38]]), { color: N.c.hong, op: 0.35, mo: N.H * 0.02, vung: sil }),
    ],
    net: [
      c => net(c, T(catmull([[-0.14, -0.06], [-0.17, 0.1], [-0.3, 0.22], [-0.4, 0.3], [-0.38, 0.35], [-0.28, 0.37], [-0.14, 0.39], [0.0, 0.4], [0.13, 0.39], [0.19, 0.34], [0.17, 0.2], [0.13, 0.06], [0.12, -0.06]], false, 6)), { w: N.w.ngoai * 0.9, seed: sd, taper: [0.1, 0.1] }),
      ...[[-0.3, 0.3], [-0.2, 0.32], [-0.09, 0.33], [0.03, 0.33]].map(([x, y], i) => c => net(c, T([[x, y], [x + 0.01, y + 0.06]]), { w: N.w.trong, seed: sd + i + 1, taper: [0.2, 0.4] })),
      c => net(c, T(catmull([[0.02, 0.33], [0.08, 0.29], [0.15, 0.31]], false, 4)), { w: N.w.manh, seed: sd + 8, alpha: 0.7 }),   // móng ngón cái
      c => net(c, T(catmull([[-0.15, 0.03], [-0.19, 0.0], [-0.15, -0.03]], false, 4)), { w: N.w.manh, seed: sd + 9, alpha: 0.7 }), // mắt cá ngoài
      c => net(c, T([[-0.05, 0.12], [-0.12, 0.25]]), { w: N.w.manh, seed: sd + 10, alpha: 0.5 }),                                   // gân mu bàn chân
    ],
    chitiet: [c => sang(c, T([[-0.05, 0.05], [0.05, 0.05], [0.0, 0.22], [-0.1, 0.2]]), { op: 0.25, mo: N.H * 0.025 })],
  };
}

// ---- KHỐ (vải quấn hông, vạt trước buông dài) ----
export function kho(N, o = {}) {
  const { mau = '#A48669', toi = '#7F6A53' } = o;   // học từ mẫu: khố #A48669, nếp #7F6A53
  const dai = catmull([[-0.7, 2.78], [-0.3, 2.84], [0.05, 2.86], [0.4, 2.82], [0.72, 2.76], [0.74, 2.96], [0.4, 3.0], [0.0, 3.02], [-0.4, 3.0], [-0.72, 2.98]], true, 6);
  const vay = catmull([[-0.7, 2.92], [-0.73, 3.25], [-0.62, 3.5], [-0.3, 3.6], [-0.12, 3.62], [0.15, 3.62], [0.32, 3.58], [0.62, 3.48], [0.74, 3.22], [0.72, 2.92]], true, 6);
  const vat = catmull([[-0.24, 2.92], [-0.28, 3.3], [-0.26, 3.75], [-0.2, 4.0], [-0.1, 3.95], [0.0, 4.05], [0.1, 3.96], [0.2, 4.02], [0.27, 3.7], [0.26, 3.3], [0.22, 2.92]], true, 6);
  const nut = catmull([[-0.14, 2.8], [0.0, 2.76], [0.16, 2.8], [0.18, 2.98], [0.0, 3.04], [-0.16, 2.98]], true, 6);
  const sil = [N.UU(dai), N.UU(vay), N.UU(vat), N.UU(nut)];
  const sd = N.s();
  const w = pha(mau), wt = pha(toi, mau);
  return {
    ten: 'kho', sil,
    phac: [phacPx(N.UU(dai)), phacPx(N.UU(vay)), phacPx(N.UU(vat)), phacPx(N.UU(nut))],
    mau: [c => loang(c, sil.map(p => inflate(p, 3)), { color: w, op: 0.9, lop: 14, tan: 0.03, maxD: 6, vung: sil, seed: sd })],
    khoi: [
      // nếp vải: các dải tối chạy xuống từ nút thắt
      ...[[[-0.1, 3.05], [-0.04, 3.05], [-0.08, 3.95], [-0.16, 3.9]], [[0.08, 3.05], [0.14, 3.05], [0.18, 3.9], [0.1, 3.9]],
          [[0.3, 3.02], [0.42, 3.0], [0.6, 3.4], [0.5, 3.48]], [[0.45, 2.98], [0.7, 2.94], [0.72, 3.2], [0.62, 3.4]],
          [[-0.5, 3.02], [-0.4, 3.04], [-0.55, 3.45], [-0.62, 3.4]], [[0.0, 2.85], [0.4, 2.84], [0.7, 2.8], [0.72, 2.95], [0.3, 2.98]]]
        .map(p => c => mem(c, N.UU(catmull(p, true, 5)), { color: wt, op: 0.6, mo: N.H * 0.03, vung: sil })),
      c => mem(c, N.UU(catmull([[-0.3, 3.5], [0.3, 3.5], [0.3, 3.62], [-0.3, 3.62]], true, 4)), { color: wt, op: 0.5, mo: N.H * 0.04, vung: sil }),
    ],
    net: [
      ...[[[-0.7, 2.78], [-0.3, 2.84], [0.05, 2.86], [0.4, 2.82], [0.72, 2.76]], [[0.72, 2.76], [0.74, 2.96], [0.74, 3.22], [0.62, 3.48], [0.32, 3.58]],
          [[-0.7, 2.8], [-0.73, 3.25], [-0.62, 3.5], [-0.3, 3.6]], [[-0.24, 2.98], [-0.28, 3.3], [-0.26, 3.75], [-0.2, 4.0], [-0.1, 3.95], [0.0, 4.05], [0.1, 3.96], [0.2, 4.02], [0.27, 3.7], [0.26, 3.3], [0.22, 3.0]],
]
        .map((p, i) => muc(N, p, 'ngoai', { w: N.w.ngoai * 0.85, taper: [0.08, 0.08] })),
      // nếp gấp: nét mảnh có đứt
      // nút thắt: vải xoắn, vài nét cong thay vì viền khung
      muc(N, [[-0.15, 2.82], [-0.02, 2.88], [0.1, 2.99], [0.16, 2.95]], 'trong', { w: N.H * 0.028, taper: [0.2, 0.3] }),
      muc(N, [[-0.14, 2.95], [-0.02, 2.9], [0.12, 2.8]], 'trong', { taper: [0.2, 0.3] }),
      muc(N, [[0.14, 2.8], [0.18, 2.88], [0.16, 2.97]], 'trong', { taper: [0.2, 0.3] }),
      ...[[[-0.06, 3.06], [-0.1, 3.5], [-0.12, 3.85]], [[0.1, 3.06], [0.15, 3.45], [0.14, 3.8]], [[0.36, 3.0], [0.5, 3.25], [0.55, 3.42]],
          [[-0.45, 3.02], [-0.52, 3.3]], [[0.5, 2.84], [0.62, 2.9]], [[-0.5, 2.85], [-0.2, 2.9]], [[0.02, 2.9], [0.05, 2.98]]]
        .map(p => muc(N, p, 'trong', { taper: [0.3, 0.4], alpha: 0.85 })),
    ],
    chitiet: [
      c => gach(c, N.UU(vay), { ang: 1.3, gap: N.H * 0.07, w: N.H * 0.008, alpha: 0.18, color: '#3B2D21', seed: sd + 3 }),
      c => sang(c, N.UU(catmull([[-0.22, 3.1], [-0.14, 3.1], [-0.18, 3.6], [-0.24, 3.55]], true, 4)), { op: 0.18, mo: N.H * 0.03 }),
    ],
  };
}

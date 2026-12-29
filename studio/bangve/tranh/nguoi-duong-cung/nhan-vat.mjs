// Nhân vật: tráng sĩ cởi trần đóng khố, búi tóc, dương cung bắn chếch lên trời bên phải.
// Tỉ lệ, bảng màu da, cách đi nét học từ thu-vien/lang-que-nguoi-khong-lo.
// Thân hướng về người xem; tay trái (bên phải màn hình) đẩy cung, tay phải kéo dây về sát quai hàm.
import { add, sub, mul, norm, catmull, ellipse, limb, part } from '../../lib/hinh.mjs';
import { net, loang, mem, sang, pha } from '../../lib/but.mjs';
import { boNguoi, thanTruoc, dau34, chanTruoc, banChan, kho, chi_, namTay, bong, muc, mucPx, phacPx } from '../../lib/nguoi.mjs';

export function nhanVat({ cx, y0, H, gocTen = -0.314 }) {
  const N = boNguoi({ cx, y0, H, seed: 300 });
  const dir = [Math.cos(gocTen), Math.sin(gocTen)];         // hướng mũi tên (chếch lên phải)
  const ngang = [-dir[1], dir[0]];                            // trục cây cung (vuông góc mũi tên, chĩa xuống phải)

  // --- khung xương (đơn vị đầu) ---
  const D = [-0.18, 1.0];          // tay kéo dây: sát quai hàm phía gần
  const Sl = [0.72, 1.48];         // khớp vai trái (bên phải màn hình)
  const Sr = [-0.72, 1.48];        // khớp vai phải (bên trái màn hình)
  // Tay cầm cung nằm trên đường tên, cách vai đúng chiều dài cả tay (2.55 đầu): giải phương trình bậc hai.
  const dx = D[0] - Sl[0], dy = D[1] - Sl[1], Ltay = 2.55;
  const bq = 2 * (dx * dir[0] + dy * dir[1]), cq = dx * dx + dy * dy - Ltay * Ltay;
  const tB = (-bq + Math.sqrt(bq * bq - 4 * cq)) / 2;
  const B = add(D, mul(dir, tB));                             // tâm nắm tay cầm cung
  const huongTay = norm(sub(B, Sl));
  const xuong = [-huongTay[1], huongTay[0]];                 // pháp tuyến hướng xuống của cánh tay cầm cung
  const El = add(add(Sl, mul(huongTay, 1.36)), mul(xuong, 0.04));
  const Wl = add(Sl, mul(huongTay, 2.46));                    // cổ tay luồn vào trong nắm tay, không để lộ đầu vuông
  const Ed = add(D, mul(dir, -1.25));                         // khuỷu tay kéo dây, thẳng hàng với mũi tên
  const Wd = add(D, mul(dir, -0.08));
  const hongT = [-0.36, 3.15], hongP = [0.36, 3.15], goiT = [-0.7, 4.85], goiP = [0.72, 4.85], caT = [-0.98, 6.25], caP = [1.0, 6.25];

  const parts = [];

  // 1. Bắp tay kéo dây (nằm sau vai vì khuỷu đi ra sau lưng)
  {
    const g = chi_(N, 'bap-tay-keo', [add(Sr, [0.15, 0.02]), Ed], [[0, 0.4], [0.5, 0.37], [0.85, 0.29], [1, 0.24]], [[0, 0.38], [0.4, 0.39], [0.8, 0.31], [1, 0.24]],
      { them: [N.UU(ellipse(Ed[0] - 0.04, Ed[1] + 0.01, 0.2, 0.22, 0, 0, Math.PI * 2, 30))] });
    const sil = g.sil;
    // mặt dưới bắp tay (cơ tam đầu) quay xuống, khuỷu tay tối hơn
    const goc0 = add(Sr, [0.15, 0.02]), dd = norm(sub(Ed, goc0)), xd = [dd[1], -dd[0]];   // xd: phía dưới bắp tay (bắp tay chĩa sang trái)
    const o2 = (t, d) => add(add(goc0, mul(sub(Ed, goc0), t)), mul(xd, d));
    g.mang.khoi = [
      bong(N, sil, [o2(0, 0.05), o2(1, 0.02), o2(1.2, 0.2), o2(0.9, 0.32), o2(0, 0.42)], 'trung', { op: 0.85 }),
      bong(N, sil, [o2(0.3, 0.2), o2(1.0, 0.12), o2(1.1, 0.22), o2(0.6, 0.32)], 'toi', { op: 0.45 }),
    ];
    g.mang.net = [
      mucPx(N, part(g.L, 0.15, 1), 'ngoai'),
      mucPx(N, part(g.R, 0.3, 1), 'ngoai', { taper: [0.3, 0.05] }),
      muc(N, catmull([[Ed[0] + 0.1, Ed[1] - 0.2], [Ed[0] - 0.12, Ed[1] - 0.2], [Ed[0] - 0.23, Ed[1] + 0.02], [Ed[0] - 0.12, Ed[1] + 0.22], [Ed[0] + 0.08, Ed[1] + 0.24]], false, 6), 'ngoai', { taper: [0.2, 0.2] }),
      muc(N, [[Ed[0] - 0.1, Ed[1] - 0.04], [Ed[0] - 0.04, Ed[1] + 0.06]], 'manh', { alpha: 0.7 }),
    ];
    parts.push(g.mang);
  }

  // 2. Hai chân và bàn chân
  parts.push(chanTruoc(N, 'chan-trai', hongT, goiT, caT, true));
  parts.push(chanTruoc(N, 'chan-phai', hongP, goiP, caP, false));
  parts.push(banChan(N, 'ban-chan-trai', caT, true));
  parts.push(banChan(N, 'ban-chan-phai', caP, false));

  // 3. Thân, khố
  parts.push(thanTruoc(N));
  parts.push(kho(N));

  // 4. Tay cầm cung (thẳng, cơ delta nhô ở vai, cơ tam đầu chảy xuống dưới)
  {
    const tE = 1.46 / 2.43;
    const g = chi_(N, 'tay-cung', [add(Sl, mul(huongTay, -0.1)), El, Wl],
      [[0, 0.36], [0.1, 0.4], [0.26, 0.3], [0.45, 0.25], [tE, 0.21], [tE + 0.07, 0.26], [0.82, 0.2], [0.96, 0.155], [1, 0.15]],
      [[0, 0.44], [0.14, 0.37], [0.32, 0.31], [0.5, 0.23], [tE, 0.2], [tE + 0.1, 0.23], [0.86, 0.17], [1, 0.15]], { n: 60 });
    const sil = g.sil;
    const A = t => add(Sl, mul(huongTay, -0.1 + 2.43 * t));
    const off = (t, d) => add(A(t), mul(xuong, d));
    g.mang.khoi = [
      // mặt dưới cánh tay (quay khỏi ánh sáng) và bóng lõi cơ tam đầu
      bong(N, sil, [off(0.05, 0.1), off(0.5, 0.05), off(1, 0.04), off(1, 0.2), off(0.5, 0.26), off(0.08, 0.45)], 'trung', { op: 0.95 }),
      bong(N, sil, [off(0.12, 0.2), off(0.45, 0.14), off(0.55, 0.18), off(0.3, 0.3), off(0.12, 0.38)], 'toi', { op: 0.65 }),
      bong(N, sil, [off(0.68, 0.08), off(0.95, 0.06), off(0.95, 0.15), off(0.7, 0.2)], 'toi', { op: 0.45 }),
      bong(N, sil, [off(tE - 0.04, -0.05), off(tE + 0.04, -0.05), off(tE + 0.03, 0.12), off(tE - 0.03, 0.12)], 'toi', { op: 0.35 }),   // nếp khuỷu
      bong(N, sil, [off(0.02, -0.35), off(0.2, -0.32), off(0.2, -0.1), off(0.04, -0.08)], 'hong', { op: 0.25 }),
      bong(N, sil, [off(-0.04, 0.12), off(0.14, 0.18), off(0.12, 0.46), off(-0.04, 0.5)], 'toi', { op: 0.55 }),   // nách
    ];
    g.mang.net = [
      mucPx(N, part(g.L, 0.04, 1), 'ngoai', { taper: [0.12, 0.03] }),
      mucPx(N, part(g.R, 0.16, 1), 'ngoai', { taper: [0.12, 0.03] }),
      muc(N, [off(0.04, -0.28), off(0.16, -0.18), off(0.24, 0.0), off(0.2, 0.2)], 'trong', { taper: [0.3, 0.3] }),   // rãnh cơ delta
      muc(N, [off(0.3, 0.05), off(0.45, 0.06)], 'manh', { alpha: 0.6 }),                                           // rãnh cơ nhị đầu
      muc(N, [off(tE - 0.02, -0.02), off(tE + 0.04, 0.06)], 'trong', { taper: [0.3, 0.3] }),                        // nếp khuỷu
      muc(N, [off(tE + 0.05, -0.18), off(0.8, -0.08), off(0.92, -0.06)], 'manh', { alpha: 0.6, taper: [0.3, 0.4] }), // cơ cẳng tay
    ];
    g.mang.chitiet = [c => sang(c, N.UU(catmull([off(0.06, -0.3), off(0.2, -0.25), off(0.2, -0.15), off(0.06, -0.2)], true, 4)), { op: 0.3, mo: N.H * 0.04 })];
    parts.push(g.mang);
  }

  // 5. Đầu và tóc
  parts.push(...dau34(N, { goc: [0.05, 0.0], xoay: -0.05 }));

  // 6. Cây cung (gỗ, uốn cong về phía người bắn khi dương), dây cung, mũi tên
  const Lb = 2.75, cong = 0.62;
  const cungPt = s => add(add(B, mul(ngang, s * Lb)), mul(dir, -cong * s * s + 0.14 * Math.max(0, Math.abs(s) - 0.86) / 0.14));
  const spineCung = Array.from({ length: 41 }, (_, i) => cungPt(-1 + i / 20));
  const dauTren = cungPt(-1), dauDuoi = cungPt(1);
  const go = limb(N.UU(spineCung), [[0, 0.018 * H], [0.35, 0.04 * H], [0.5, 0.055 * H], [0.65, 0.04 * H], [1, 0.018 * H]], [[0, 0.018 * H], [0.35, 0.04 * H], [0.5, 0.055 * H], [0.65, 0.04 * H], [1, 0.018 * H]], 80);
  parts.push({
    ten: 'cung', sil: go.poly,
    phac: [phacPx(N.UU(spineCung), { alpha: 0.5 }), phacPx(N.UU([dauTren, D, dauDuoi]), { alpha: 0.35 })],
    mau: c => loang(c, go.poly, { color: pha('#A0703F'), op: 0.95, lop: 8, tan: 0.01, maxD: 2, buoc: 8, vung: go.poly, seed: 701 }),
    khoi: [
      c => mem(c, part(go.R, 0, 1).concat(part(go.spine, 0, 1).reverse()), { color: pha('#6E4A2A', '#A0703F'), op: 0.7, mo: 2, vung: go.poly }),
      c => mem(c, N.UU(catmull([add(B, mul(ngang, -0.22)), add(B, mul(ngang, 0.22)), add(add(B, mul(ngang, 0.22)), mul(dir, 0.12)), add(add(B, mul(ngang, -0.22)), mul(dir, 0.12))], true, 3)), { color: pha('#4A3524'), op: 0.85, mo: 1, vung: go.poly }), // quấn chuôi
    ],
    net: [mucPx(N, go.L, N.H * 0.022, { taper: [0.05, 0.05] }), mucPx(N, go.R, N.H * 0.028, { taper: [0.05, 0.05] })],
    chitiet: [c => net(c, N.UU(part(spineCung, 0.08, 0.4)), { w: N.H * 0.012, color: '#F1D9B0', alpha: 0.5, seed: 702 })],
  });

  // nắm tay cầm cung (ngón tay quấn quanh chuôi)
  const tayCung = namTay(N, 'nam-tay-cung', B, Math.atan2(huongTay[1], huongTay[0]), { s: 1.0, cam: 'cung' });
  parts.push(tayCung.mang);

  // dây cung: hai đoạn thẳng từ đầu cung về tay kéo
  parts.push({
    ten: 'day-cung', che: false,
    phac: phacPx(N.UU([dauTren, D, dauDuoi]), { alpha: 0.4 }),
    net: [mucPx(N, N.UU([dauTren, D]), N.H * 0.011, { taper: [0, 0], smoothIt: false, run: 0.2, color: '#4A4036' }),
      mucPx(N, N.UU([D, dauDuoi]), N.H * 0.011, { taper: [0, 0], smoothIt: false, run: 0.2, color: '#4A4036' })],
  });

  // mũi tên: thân tre, lông đuôi, mũi đồng hình lá
  const Nk = add(D, mul(dir, -0.1)), Mui = add(B, mul(dir, 0.55));
  const lt = s => add(Nk, mul(dir, s));
  const longDuoi = [0.06, 0.4];
  const long = k => N.UU(catmull([lt(longDuoi[0]), add(lt(0.1), mul(ngang, 0.05 * k)), add(lt(0.33), mul(ngang, 0.045 * k)), lt(longDuoi[1])], true, 5));
  const muiDong = N.UU(catmull([add(Mui, mul(dir, -0.04)), add(add(Mui, mul(dir, 0.05)), mul(ngang, 0.055)), add(Mui, mul(dir, 0.22)), add(add(Mui, mul(dir, 0.05)), mul(ngang, -0.055))], true, 5));
  parts.push({
    ten: 'mui-ten', sil: [long(1), long(-1), muiDong],
    phac: phacPx(N.UU([Nk, Mui]), { alpha: 0.4 }),
    mau: [c => loang(c, long(1), { color: pha('#B9A58A'), op: 0.85, lop: 6, tan: 0.01, maxD: 2, buoc: 6, seed: 711 }),
      c => loang(c, long(-1), { color: pha('#8C7860'), op: 0.85, lop: 6, tan: 0.01, maxD: 2, buoc: 6, seed: 712 }),
      c => loang(c, muiDong, { color: pha('#B07A3E'), op: 0.95, lop: 6, tan: 0.01, maxD: 2, buoc: 6, seed: 713 })],
    khoi: [c => mem(c, muiDong.slice(0, Math.ceil(muiDong.length / 2)).concat([N.U(add(Mui, mul(dir, 0.05)))]), { color: pha('#7A5028', '#B07A3E'), op: 0.6, mo: 1.5, vung: muiDong })],
    net: [
      mucPx(N, N.UU([Nk, Mui]), N.H * 0.024, { taper: [0.02, 0.0], smoothIt: false, run: 0.15, color: '#5A4632' }),
      c => { net(c, long(1), { w: N.H * 0.012, seed: 714, taper: [0.1, 0.1] }); net(c, long(-1), { w: N.H * 0.012, seed: 715, taper: [0.1, 0.1] }); },
      ...[0.14, 0.22, 0.3].map((s, i) => mucPx(N, N.UU([lt(s), add(lt(s - 0.05), mul(ngang, 0.045))]), N.H * 0.006, { alpha: 0.6, seed: 716 + i })),
      ...[0.14, 0.22, 0.3].map((s, i) => mucPx(N, N.UU([lt(s), add(lt(s - 0.05), mul(ngang, -0.04))]), N.H * 0.006, { alpha: 0.6, seed: 726 + i })),
      mucPx(N, muiDong, N.H * 0.016, { taper: [0.05, 0.05] }),
    ],
    chitiet: [c => net(c, N.UU([add(Mui, mul(dir, 0.02)), add(Mui, mul(dir, 0.17))]), { w: N.H * 0.01, color: '#F5D79A', alpha: 0.7, seed: 730 })],
  });

  // 7. Cẳng tay và bàn tay kéo dây (ở trước cổ và quai hàm)
  {
    const g = chi_(N, 'cang-tay-keo', [Ed, Wd], [[0, 0.22], [0.2, 0.27], [0.5, 0.22], [1, 0.15]], [[0, 0.23], [0.25, 0.25], [0.6, 0.19], [1, 0.15]]);
    const sil = g.sil;
    const A = t => add(Ed, mul(sub(Wd, Ed), t));
    const d1 = norm(sub(Wd, Ed)), dn = [-d1[1], d1[0]]; // dn: phía dưới cẳng tay
    const off = (t, d) => add(A(t), mul(dn, d));
    g.mang.khoi = [
      bong(N, sil, [off(0, 0.02), off(1, 0.0), off(1, 0.16), off(0, 0.26)], 'trung', { op: 0.9 }),
      bong(N, sil, [off(0.05, 0.1), off(0.7, 0.07), off(0.6, 0.18), off(0.1, 0.24)], 'toi', { op: 0.55 }),
      bong(N, sil, [off(0.0, -0.2), off(0.4, -0.18), off(0.35, -0.1), off(0.0, -0.1)], 'hong', { op: 0.25 }),
    ];
    g.mang.net = [
      mucPx(N, g.L, 'ngoai', { taper: [0.02, 0.1] }),
      mucPx(N, g.R, 'ngoai', { taper: [0.02, 0.1] }),
      muc(N, [off(0.12, -0.18), off(0.45, -0.1), off(0.75, -0.06)], 'manh', { alpha: 0.6, taper: [0.3, 0.4] }),
    ];
    parts.push(g.mang);
  }
  parts.push(namTay(N, 'nam-tay-keo', D, gocTen, { s: 0.95, cam: 'day' }).mang);

  return { parts, B, D, dir, dauTren, dauDuoi, chan: [caT, caP], N };
}

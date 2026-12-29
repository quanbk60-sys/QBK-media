// Tranh: "Người dương cung" — tráng sĩ giữa làng quê, dân làng vây xem.
// Học từ: thu-vien/lang-que-nguoi-khong-lo (bố cục, tỉ lệ, bảng màu, cách đi nét, bối cảnh). Đổi nhân vật đứng thành người dương cung.
// Chạy: node tranh/nguoi-duong-cung/ve.mjs   → out/: buoc-1..5, tranh.png, qua-trinh.png, qua-trinh.mp4
import { BangVe } from '../../lib/bang.mjs';
import { mem, pha } from '../../lib/but.mjs';
import { dat, nuiXa, buiTre, cayChuoi, cayLon, nhaTranh, chum, ro, danLang, nguoiLung, chim, MAU } from '../../lib/canh.mjs';
import { nhanVat } from './nhan-vat.mjs';

const W = 1080, Hc = 1920, NGANG = 1000;
const b = new BangVe({ W, H: Hc, ra: new URL('./out', import.meta.url).pathname });
const nv = nhanVat({ cx: 450, y0: 450, H: 135 });

// bóng người đổ xuống đất: ánh sáng từ trên trái nên bóng ngả về phải, đậm nhất ngay dưới bàn chân
const bongDo = {
  ten: 'bong-do', che: false,
  khoi: [
    c => mem(c, [[300, 1332], [610, 1328], [880, 1372], [860, 1402], [580, 1392], [290, 1358]], { color: pha(MAU.datToi, MAU.dat), op: 0.6, mo: 12 }),
    c => mem(c, [[268, 1336], [352, 1334], [356, 1352], [262, 1352]], { color: pha('#8E7656', MAU.dat), op: 0.6, mo: 5 }),
    c => mem(c, [[545, 1336], [636, 1334], [640, 1352], [540, 1352]], { color: pha('#8E7656', MAU.dat), op: 0.6, mo: 5 }),
  ],
};

const parts = [
  dat({ W, Hc, ngang: NGANG }),
  nuiXa({ W, ngang: NGANG - 40 }),
  cayLon({ goc: [930, 1000], cao: 440, rong: 330, xa: 0.5 }),
  buiTre({ goc: [150, 1000], cao: 660, n: 9, rong: 320, seed: 3, xa: 0.25 }),
  nhaTranh({ x0: 700, x1: 1130, noc: 865, diem: 990, nen: 1085, seed: 61, xa: 0.35 }),
  cayChuoi({ goc: [330, 1020], cao: 340, seed: 4 }),
  nhaTranh({ x0: -70, x1: 330, noc: 845, diem: 975, nen: 1078, seed: 62, xa: 0.3 }),
  chum({ x: 1060, y: 1098, s: 0.75, seed: 71 }), ro({ x: 260, y: 1106, s: 0.7, seed: 72 }),
  // hàng sau (xa, nhỏ), đứng lệch nhau thành cụm
  ...danLang({ chan: [40, 1186], h: 30, huong: 1, tay: 'chi', toc: 'khan', ao: 0, seed: 11, xa: 0.6 }),
  ...danLang({ chan: [102, 1192], h: 29, huong: 1, tay: 'om-ro', toc: 'bui', vay: true, ao: 2, seed: 12, xa: 0.6 }),
  ...danLang({ chan: [178, 1200], h: 27, huong: 1, tay: 'vay', toc: 'ngan', ao: 3, seed: 13, tre: true, xa: 0.6 }),
  ...danLang({ chan: [730, 1190], h: 30, huong: -1, tay: 'thong', toc: 'khan', ao: 1, seed: 14, xa: 0.6 }),
  ...danLang({ chan: [790, 1182], h: 29, huong: -1, tay: 'om-chum', toc: 'bui', vay: true, ao: 4, seed: 15, xa: 0.6 }),
  ...danLang({ chan: [868, 1198], h: 30, huong: -1, tay: 'chi', toc: 'khan', ao: 2, seed: 16, xa: 0.6 }),
  ...danLang({ chan: [950, 1192], h: 26, huong: -1, tay: 'vay', toc: 'ngan', ao: 3, seed: 17, tre: true, xa: 0.6 }),
  ...danLang({ chan: [1040, 1200], h: 30, huong: -1, tay: 'om-ro', toc: 'khan', ao: 5, seed: 18, xa: 0.6 }),
  bongDo,
  ...nv.parts,
  // hàng giữa (gần hơn, to hơn), chừa lối giữa nhìn thấy chân tráng sĩ
  ...danLang({ chan: [62, 1468], h: 44, huong: 1, tay: 'om-ro', toc: 'bui', vay: true, ao: 2, seed: 31, xa: 0.2 }),
  ...danLang({ chan: [158, 1446], h: 42, huong: 1, tay: 'chi', toc: 'khan', ao: 0, seed: 32, xa: 0.2 }),
  ...danLang({ chan: [815, 1460], h: 43, huong: -1, tay: 'om-chum', toc: 'khan', ao: 4, seed: 33, xa: 0.2 }),
  ...danLang({ chan: [915, 1444], h: 42, huong: -1, tay: 'chi', toc: 'bui', vay: true, ao: 1, seed: 34, xa: 0.2 }),
  ...danLang({ chan: [1010, 1476], h: 34, huong: -1, tay: 'vay', toc: 'ngan', ao: 3, seed: 35, tre: true, xa: 0.2 }),
  ...danLang({ chan: [236, 1480], h: 32, huong: 1, tay: 'vay', toc: 'ngan', ao: 4, seed: 36, tre: true, xa: 0.2 }),
  ...danLang({ chan: [740, 1486], h: 40, huong: -1, tay: 'vay', toc: 'bui', vay: true, ao: 5, seed: 37, xa: 0.2 }),
  // tiền cảnh: người quay lưng ôm rổ gạo, cắt ở mép dưới
  ...nguoiLung({ dau: [150, 1660], h: 74, huong: 1, ao: 1, seed: 21, Hc, khan: false }),
  ...nguoiLung({ dau: [935, 1640], h: 70, huong: -1, ao: 3, seed: 22, Hc }),
  chim([[975, 300, 1], [1025, 345, 0.8], [930, 352, 0.7], [1045, 268, 0.6]]),
];

console.log('Vẽ "Người dương cung" theo 5 bước...');
b.ve(parts);
console.log('Ảnh các bước:', b.tongHop());
console.log('Video quá trình:', b.video());

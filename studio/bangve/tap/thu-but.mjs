// Bài tập 1: thử từng cây bút trên bảng vẽ.  node tap/thu-but.mjs
import { BangVe } from '../lib/bang.mjs';
import { net, chi, loang, mem, bongSac, gach, cham, sang } from '../lib/but.mjs';
import { ellipse, bez } from '../lib/hinh.mjs';
const b = new BangVe({ W: 1080, H: 1080, ra: 'tap/out/thu-but' });
const tron = ellipse(300, 300, 170, 170);
b.ve([{ ten: 'cau', sil: tron,
  phac: [c => chi(c, ellipse(300, 300, 170, 170)), c => chi(c, bez([130, 300], [200, 360], [400, 360], [470, 300]))],
  mau: c => loang(c, tron, { color: '#DBAC84', op: 0.8, vung: tron }),
  khoi: [c => mem(c, ellipse(360, 360, 150, 150), { color: '#B37F5B', op: 0.6, mo: 18, vung: tron }),
         c => bongSac(c, ellipse(390, 400, 90, 60), { color: '#8E5E40', op: 0.5, vung: tron })],
  net: c => net(c, ellipse(300, 300, 170, 170, 0, -2.2, 3.5), { w: 7, taper: [0.15, 0.3] }),
  chitiet: c => sang(c, ellipse(240, 230, 40, 25, -0.6), { op: 0.6, mo: 6 }) },
 { ten: 'la', mau: c => loang(c, ellipse(760, 300, 200, 110, -0.4), { color: '#92906B', op: 0.7, tan: 0.09, maxD: 40 }),
   khoi: c => loang(c, ellipse(800, 330, 120, 60, -0.4), { color: '#4F4C31', op: 0.4, tan: 0.08 }) },
 { ten: 'net', net: [c => net(c, [[100, 650], [300, 600], [500, 700], [700, 620], [950, 680]], { w: 9 }),
   c => net(c, [[100, 750], [500, 780], [950, 740]], { w: 3, run: 1 }),
   c => gach(c, [[600, 820], [950, 820], [950, 1020], [600, 1020]], { gap: 9 }),
   c => cham(c, [[100, 850], [500, 850], [500, 1020], [100, 1020]], { n: 200 })] },
]);
b.tongHop();

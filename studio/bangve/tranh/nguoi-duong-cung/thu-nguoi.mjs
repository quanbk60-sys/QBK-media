// Vẽ thử riêng nhân vật trên giấy trơn để soát giải phẫu.  node tranh/nguoi-duong-cung/thu-nguoi.mjs
import { BangVe } from '../../lib/bang.mjs';
import { nhanVat } from './nhan-vat.mjs';
const b = new BangVe({ ra: new URL('./out/thu-nguoi', import.meta.url).pathname });
const nv = nhanVat({ cx: 450, y0: 450, H: 135 });
console.log('tay cung', nv.B.map(v => v.toFixed(2)), 'đầu cung trên', nv.dauTren.map(v => v.toFixed(2)));
b.ve(nv.parts);
b.tongHop();

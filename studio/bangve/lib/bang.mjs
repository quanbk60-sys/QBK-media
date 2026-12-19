// BẢNG VẼ: vẽ một bức tranh theo đúng trình tự của họa sĩ, mỗi bước một lớp riêng:
//   1 phac    phác khối bằng chì (xương, khối cầu, trụ, đường hành động)
//   2 mau     mảng màu nền (màu nước phẳng, loang)
//   3 khoi    sáng tối theo khối (bóng mềm, bóng sắc, phản quang)
//   4 net     đi nét mực (viền ngoài đậm, nét trong mảnh)
//   5 chitiet chi tiết và điểm sáng (mắt, tóc, vân vải, bột trắng)
// Bức tranh là danh sách "mảng" (part) xếp từ xa đến gần. Mỗi mảng có:
//   ten, sil (bóng hình: đa giác hoặc mảng đa giác, dùng để che phần phía sau),
//   phac/mau/khoi/net/chitiet: hàm (ctx, bang) hoặc mảng hàm.
// Mảng gần che mảng xa ở mọi lớp (trừ lớp phác): trước khi vẽ một mảng, bảng xóa bóng hình của nó
// trên lớp đó, nên nét và màu của vật phía sau không lộ qua vật phía trước.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { veGiay, hatGiayQuaMau } from './giay.mjs';
import { cungChieu } from './hinh.mjs';

export const BUOC = ['phac', 'mau', 'khoi', 'net', 'chitiet'];
export const TEN_BUOC = { phac: 'Phác khối', mau: 'Mảng màu nền', khoi: 'Sáng tối theo khối', net: 'Đi nét mực', chitiet: 'Chi tiết, điểm sáng' };
const FONT = new URL('../../engine/fonts/NotoSans.ttf', import.meta.url).pathname;
if (fs.existsSync(FONT)) GlobalFonts.registerFromPath(FONT, 'Noto');

const arr = v => (v ? (Array.isArray(v) ? v : [v]) : []);
const polys = sil => (Array.isArray(sil[0][0]) ? sil : [sil]);

export class BangVe {
  constructor({ W = 1080, H = 1920, ra = 'out', giay = {}, phacMo = 0.12 } = {}) {
    Object.assign(this, { W, H, ra: path.resolve(ra), phacMo });
    fs.mkdirSync(this.ra, { recursive: true });
    this.giay = createCanvas(W, H);
    veGiay(this.giay.getContext('2d'), W, H, giay);
    this.lop = Object.fromEntries(BUOC.map(b => [b, createCanvas(W, H)]));
    this.anh = [];
  }

  xoa(ctx, sil) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    for (const p0 of polys(sil)) { const p = cungChieu(p0); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); }
    ctx.fill('nonzero');
    ctx.restore();
  }

  // Vẽ cả bức theo từng bước. Sau mỗi bước chụp lại một ảnh để soát và làm video quá trình.
  ve(parts, { buoc = BUOC, chup = true } = {}) {
    for (const b of buoc) {
      const ctx = this.lop[b].getContext('2d');
      for (const p of parts) {
        if (b !== 'phac' && p.sil && p.che !== false) this.xoa(ctx, p.sil);
        for (const fn of arr(p[b])) { ctx.save(); fn(ctx, this); ctx.restore(); }
      }
      if (chup) this.chup(b);
    }
  }

  // Ghép các lớp đã vẽ đến bước `den` thành một ảnh.
  ghep(den = 'chitiet', hoanThien = false) {
    const out = createCanvas(this.W, this.H), c = out.getContext('2d');
    c.drawImage(this.giay, 0, 0);
    const k = BUOC.indexOf(den);
    c.globalAlpha = k === 0 ? 1 : this.phacMo;
    c.drawImage(this.lop.phac, 0, 0);
    c.globalAlpha = 1;
    const mode = { mau: 'multiply', khoi: 'multiply', net: 'multiply', chitiet: 'source-over' };
    for (const b of BUOC.slice(1, k + 1)) { c.globalCompositeOperation = mode[b]; c.drawImage(this.lop[b], 0, 0); }
    c.globalCompositeOperation = 'source-over';
    if (hoanThien) hatGiayQuaMau(c, this.W, this.H);
    return out;
  }

  chup(b) {
    const i = BUOC.indexOf(b) + 1, f = path.join(this.ra, `buoc-${i}-${b}.png`);
    const img = this.ghep(b, b === 'chitiet');
    fs.writeFileSync(f, img.toBuffer('image/png'));
    this.anh.push({ b, f, img });
    if (b === 'chitiet') fs.writeFileSync(path.join(this.ra, 'tranh.png'), img.toBuffer('image/png'));
    console.log('  xong bước', i, TEN_BUOC[b], '→', path.relative(process.cwd(), f));
  }

  // Ảnh tổng hợp các bước cạnh nhau có ghi tên bước: để soát nhanh và gửi người dùng.
  tongHop(ten = 'qua-trinh.png') {
    const w = 360, h = Math.round(w * this.H / this.W), n = this.anh.length;
    const out = createCanvas(w * n + 10 * (n + 1), h + 70), c = out.getContext('2d');
    c.fillStyle = '#FBF7EF'; c.fillRect(0, 0, out.width, out.height);
    this.anh.forEach(({ b, img }, i) => {
      const x = 10 + i * (w + 10);
      c.drawImage(img, x, 10, w, h);
      c.fillStyle = '#2B1E14'; c.font = '26px Noto'; c.textAlign = 'center';
      c.fillText(`${i + 1}. ${TEN_BUOC[b]}`, x + w / 2, h + 50);
    });
    const f = path.join(this.ra, ten);
    fs.writeFileSync(f, out.toBuffer('image/png'));
    return f;
  }

  // Video quá trình vẽ: các bước hòa dần vào nhau (ffmpeg xfade). giu: số giây mỗi bước, chuyen: số giây hòa.
  video(ten = 'qua-trinh.mp4', { giu = 1.6, chuyen = 0.9, cuoi = 3 } = {}) {
    const files = this.anh.map(a => a.f), n = files.length;
    if (n < 2) return null;
    const args = ['-y'];
    files.forEach((f, i) => args.push('-loop', '1', '-t', String(i === n - 1 ? giu + cuoi + chuyen : giu + chuyen), '-i', f));
    let fc = '', last = '[0:v]';
    // Đoạn ghép sau lần hòa thứ i dài i*giu + chuyen + ..., nên lần hòa thứ i bắt đầu ở giây i*giu.
    for (let i = 1; i < n; i++) {
      fc += `${last}[${i}:v]xfade=transition=fade:duration=${chuyen}:offset=${(i * giu).toFixed(2)}[v${i}];`;
      last = `[v${i}]`;
    }
    const f = path.join(this.ra, ten);
    args.push('-filter_complex', fc + `${last}format=yuv420p,scale=${this.W}:${this.H}[out]`, '-map', '[out]', '-r', '30', '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', f);
    const r = spawnSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    if (r.status !== 0) { console.error(String(r.stderr).slice(-800)); return null; }
    return f;
  }
}


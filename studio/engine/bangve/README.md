# Bảng vẽ QBK

Họa sĩ vẽ nhân vật và bối cảnh **bằng nét cọ**, giống người cầm chuột vẽ trên Paint. Không ghép hình học như cách vẽ bằng code cũ. Mỗi bức vẽ ghi lại từng nét, nên xuất được:
- ảnh PNG hoàn chỉnh (có giấy hoặc nền trong suốt để ghép vào cảnh);
- ảnh sau từng bước, để họa sĩ tự soát và sửa;
- video timelapse phát lại từng nét, có con trỏ chữ thập và nhãn "Bước k/N".

Giai đoạn 1: có bảng vẽ và bức thử `mau/ngu-phu-thuy-mac.mjs`. Bước ghép nhân vật vẽ tay vào engine để cử động (tách bộ phận, khớp xoay) để dành cho giai đoạn 2.

## Chạy
Chạy trong `studio/engine`, sau khi đã `npm ci` một lần.
```
node bangve/ve.mjs bangve/mau/ngu-phu-thuy-mac.mjs --out ve.png --stages buoc/ --timelapse ve.mp4 --secs 24
```
| Tham số | Ý nghĩa |
|---|---|
| `--out F.png` | Ảnh hoàn chỉnh |
| `--stages DIR` | Ảnh sau mỗi bước: `01-phac-bo-cuc.png`, ... |
| `--upto N` | Chỉ vẽ N bước đầu |
| `--transparent` | Bỏ giấy, nền trong suốt |
| `--timelapse F.mp4` | Video vẽ từng nét. Kèm `--secs` (mặc định 20), `--scale` (0.5), `--fps` (30), `--no-label`, `--no-cursor` |
| `--json F.json` | Với file `.mjs`: ghi ra doc JSON |

## Định dạng bức vẽ
File `.json`, hoặc `.mjs` có `export default` (dùng hàm và vòng lặp cho nét lặp như điểm rêu, lau sậy):
```js
{ title, style: 'thuy-mac', w: 1080, h: 1920, paper: 'giay-do',
  steps: [ {name: 'Phác bố cục', strokes: [ ... ]}, ... ] }
```
Điểm của nét là `[x, y]` hoặc `[x, y, lực]`. Lực 0–1.5 làm nét phình hoặc thon. Đường đi được làm mượt tự động.

| `t` | Dụng cụ | Tham số chính |
|---|---|---|
| `line` | Bút phác, bút mực đều nét | `w`, `c`, `a`, `jit` (rung tay như bút chì) |
| `ink` | Bút lông thủy mặc: mép sần, đầu và cuối nét vuốt nhọn, bút khô để vệt trắng, mực thấm | `w`, `dry` (0–1), `bleed`, `rough`, `taper: false` |
| `brush` | Cọ sơn: vệt lông sáng tối trong nét | `w`, `vary`, `dry` |
| `wash` | Mực loang, màu nước: mảng mềm, mép nhòe | `w`, `soft`, `core` |
| `fill` | Mảng màu kín | `soft` (px), `edge` (viền đọng màu), `fade: [y0, y1]` (mờ dần, như chân núi tan vào sương) |
| `erase` | Tẩy | `w` |
| `seal` | Dấu son | `x`, `y`, `size`, `text` |

Mọi nét đều nhận `c` (màu), `a` (độ đậm) và `seed` (để nét sần giống hệt nhau mỗi lần vẽ).
Giấy: `giay-do`, `giay-muc`, `trang`, `kraft`, `bang-phan`, `toi`, một mã màu, hoặc `{color, grain, fiber, vignette}`.

## Cách họa sĩ vẽ
Vẽ theo trình tự người vẽ thật. Xong mỗi bước thì xuất `--stages`, xem ảnh, sửa rồi mới sang bước sau:
1. **Phác bố cục**: nét mảnh và nhạt (`line`, `a` khoảng 0.2), đặt vị trí núi, nhân vật, đường chéo chính.
2. **Mảng lớn, cảnh xa**: `fill` và `wash` nhạt. Xa thì nhạt, gần thì đậm.
3. **Khối, cảnh gần**: sống núi và mép vật dùng `ink` đậm, rồi thêm vân và khối tối.
4. **Nhân vật**: tô mảng trước, sau đó viền bằng bút lông, nhấn lực ở chỗ gập.
5. **Chi tiết, hoàn thiện**: gợn nước, chim, cây cỏ, dấu son. Nhớ chừa khoảng trống.

Vẽ theo **phong cách của video**:

| Phong cách | Giấy | Dụng cụ chính |
|---|---|---|
| Thủy mặc | `giay-do` | `ink`, `wash` xám, `seal` |
| Giấy mực | `giay-muc` | `line` hoặc `ink` khô, `fill` phẳng |
| Bảng phấn | `bang-phan` | `line` có `jit`, màu phấn |
| Tranh dân gian | `kraft` | `fill` màu điệp, viền `ink` |

Phong cách khác thì chọn giấy và dụng cụ theo ảnh xem trước của phong cách đó trong app.

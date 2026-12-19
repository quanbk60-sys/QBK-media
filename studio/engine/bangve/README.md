# Bảng vẽ QBK

Họa sĩ vẽ nhân vật và bối cảnh **bằng nét cọ**, giống người cầm chuột vẽ trên Paint. Không ghép hình học như cách vẽ bằng code cũ. Mỗi bức vẽ ghi lại từng nét, nên xuất được:
- ảnh PNG hoàn chỉnh (có giấy hoặc nền trong suốt để ghép vào cảnh);
- ảnh sau từng bước, để họa sĩ tự soát và sửa;
- video timelapse phát lại từng nét, có con trỏ chữ thập và nhãn "Bước k/N".

Giai đoạn 1: có bảng vẽ và bức thử `mau/ngu-phu-thuy-mac.mjs`. Bước ghép nhân vật vẽ tay vào engine để cử động (tách bộ phận, khớp xoay) để dành cho giai đoạn 2.

## Vẽ theo mẫu (cách họa sĩ vẽ tranh chi tiết)
Họa sĩ thật nhìn mẫu mà vẽ. `studio/tools/ve_theo_mau.py` cũng vậy: nhìn một ảnh mẫu rồi vẽ lại bằng hàng chục nghìn nét cọ theo 5 bước. Bước đầu phác nét. Bước 2 nheo mắt nhìn mẫu, chỉ thấy vài khối lớn (trời, tán cây, áo...), gộp còn 8 màu theo sắc, tô phẳng rồi đi lại nét phác. Tiếp theo lên khối bằng cọ vừa, chỉ dùng khay 24 màu, rồi thêm chi tiết bằng cọ nhỏ dần (ưu tiên mặt, tay, lá). Cuối cùng viền mực và đi các vệt sáng mảnh như mưa, ánh nước. Mỗi nét cọ đi dọc theo vân màu của mẫu. Đây là kỹ thuật vẽ nhiều lớp từ thô đến mịn (Hertzmann 1998).
```
pip install opencv-python-headless numpy
python3 studio/tools/ve_theo_mau.py MAU.jpg ra.json --style mau-nuoc --detail 2
cd studio/engine && node bangve/ve.mjs ra.json --out ve.png --stages buoc/ --timelapse ve.mp4 --secs 40
```
- `--style`: `mau-nuoc` (màu nước viền mực), `son-dau` (cọ sơn phủ kín), `thuy-mac` (mực trên giấy dó: vùng sáng lùi về màu giấy, vùng đậm giữ đậm, giữ chút đỏ son, mép tranh tan vào giấy, bỏ vệt vân vải vụn).
- `--fit contain`: giữ trọn tranh mẫu, chừa giấy hai đầu. `--crop 0.025`: cắt khung viền tranh mẫu. `--seal "VÕ|TÒNG"`: dấu son góc dưới phải (`|` để xuống dòng).
- `--detail`: số nét ở bước chi tiết. Mặc định 1; dùng 2 khi cần thấy rõ mặt người.
- Mẫu có thể là ảnh người dùng gửi hoặc ảnh họ tạo bên Gemini. Không vẽ lại tranh có bản quyền của người khác.
- Mẫu miễn phí khác: tranh cổ thuộc phạm vi công cộng trên Wikimedia Commons. Ghi rõ tác giả và nguồn.
- Ví dụ thủy mặc: `mau/vo-tong-mau-kuniyoshi.jpg` (Utagawa Kuniyoshi, 1798–1861, phạm vi công cộng, https://commons.wikimedia.org/wiki/File:Utagawa_Kuniyoshi_-_水滸傳_-_武松.jpg) cho ra `mau/out/vo-tong-thuy-mac*`. Lệnh: `--style thuy-mac --fit contain --crop 0.025 --detail 2 --seal "VÕ|TÒNG"`. Khoảng 51 nghìn nét.
- Ví dụ: `mau/ba-me-giong-mau.jpg` cho ra `mau/out/ba-me-giong*.jpg` và timelapse. Bức này 5 bước, khoảng 62 nghìn nét, vẽ xong trong khoảng 2 phút.

## Tự vẽ không cần mẫu (họa sĩ nghe truyện rồi vẽ)
Ví dụ: `mau/vo-tong-danh-ho.mjs`, cảnh Võ Tòng đánh hổ trên đồi Cảnh Dương, khoảng 1.600 nét, không dùng ảnh mẫu, không dùng AI tạo ảnh. Cách làm:
1. **Dựng dáng**: chọn khoảnh khắc mạnh nhất của truyện, đặt khung xương theo tỉ lệ người thật, bố cục theo đường chéo. Rồi vẽ bóng hình bằng đa giác cong theo cơ và theo vải, không dùng ống tròn.
2. **Mảng mực lớn**: không tô phẳng. Rải hàng trăm nét cọ nhỏ theo thớ bằng hàm `thớ()` (lông hổ chạy dọc mình, đậm ở lưng, nhạt ở bụng). Vật đứng trước thì `fill` với `erase: true` theo bóng hình để che vật phía sau.
3. **Khối và thớ**: vằn hổ ôm theo khối mình, dài ngắn khác nhau. Áo dùng mực ướt đậm nhạt, nếp áo tạo bằng nét `erase` khô (phi bạch).
4. **Nét và chi tiết**: viền đứt quãng, nhấn lực ở khớp, rồi đến mặt, mắt, răng, ria, tay.
5. **Hoàn thiện**: cảnh xa nhạt tan trong sương, cận cảnh đậm (gò đất, cỏ rạp theo gió), mực vẩy cho trận đánh có lực, một điểm đỏ son và dấu son.

## Chạy
Chạy trong `studio/engine`. Lần đầu cài thư viện riêng của bảng vẽ: `cd bangve && npm ci`. Bảng vẽ dùng `@napi-rs/canvas` 1.2.1, khác bản 0.1.x của engine. Bản cũ rò bộ nhớ khi dán canvas lên canvas: một bức khoảng 56 nghìn nét ăn hết hơn 13 GB RAM.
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
| `fill` | Mảng màu kín | `soft` (px), `edge` (viền đọng màu), `fade: [y0, y1]` (mờ dần, như chân núi tan vào sương), `grad: [x0, y0, x1, y1, màu2]` (chuyển màu để lên khối), `erase: true` (tẩy theo mảng, lộ giấy: vật đứng trước che vật phía sau) |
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

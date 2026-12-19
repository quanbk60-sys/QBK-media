# Bài 1: Học bảng vẽ (`studio/bangve`)

## Tờ giấy và 5 lớp
`new BangVe({ W: 1080, H: 1920, ra, giay, phacMo })` tạo giấy kem có vân loang, hạt giấy, tối dần ở mép (`lib/giay.mjs`). Mỗi bước vẽ một lớp riêng, ghép theo kiểu màu nước:

| Bước | Lớp | Ghép lên giấy | Vẽ gì |
|---|---|---|---|
| 1 | `phac` | thường (còn mờ `phacMo` = 0.12 ở bức cuối) | xương, khối cầu, trụ, đường hành động, đường mắt mũi miệng |
| 2 | `mau` | nhân (multiply) | mảng màu nền phẳng, loang mép |
| 3 | `khoi` | nhân | sáng tối theo khối: bóng mềm, bóng sắc, ửng hồng |
| 4 | `net` | nhân | nét mực: viền ngoài đậm, nét trong mảnh |
| 5 | `chitiet` | thường | tròng mắt, sợi tóc, vân vải, điểm sáng bột trắng; cuối cùng là hạt giấy lộ qua màu |

## Bức tranh là danh sách mảng, xếp từ xa tới gần
```js
{ ten, sil, che, phac, mau, khoi, net, chitiet }
```
- `sil` là bóng hình: một đa giác hoặc mảng đa giác (px).
- Mỗi bước là một hàm `(ctx, bang) => ...` hoặc mảng hàm.
- **Che vật phía sau:** trước khi vẽ một mảng, bảng xóa `sil` của nó trên lớp đang vẽ. Nhờ vậy nét và màu của vật phía sau không lộ qua vật phía trước.
  - Thứ tự trong danh sách chính là thứ tự trước sau.
  - Muốn một mảng không che gì (đất, chim, dây cung) thì đặt `che: false`.
- **Đa giác chồng nhau phải cùng chiều.** `loang`, `clip` và `xoa` đã tự gọi `cungChieu()`. Bài học: mảnh vải khố từng bị sọc trắng vì hai đa giác ngược chiều tự triệt tiêu chỗ chồng.
- **Vật đè lên vật trong cùng một khối thì tách thành mảng riêng:**
  - khăn vấn đè lên tóc;
  - má lộ ra cạnh tóc;
  - bàn tay đè lên cẳng tay.

  Hai lớp màu cùng một mảng sẽ nhân vào nhau thành màu bẩn. Ví dụ: khăn nâu trên tóc đen thành đen.

## Hộp bút (`lib/but.mjs`)
| Bút | Hàm | Dùng cho |
|---|---|---|
| Mực | `net(ctx, pts, { w, taper, ap, run, color, alpha })` | mọi đường viền; `taper` thon đầu cuối, `ap` lực ấn theo t, `run` độ rung tay |
| Chì | `chi(ctx, pts)` | bước phác |
| Màu nước | `loang(ctx, poly hoặc [poly...], { color, op, lop, tan, vung })` | mảng màu; nhiều đa giác tô chung một lượt, chỗ giao không đậm gấp đôi |
| Bóng mềm | `mem(ctx, poly, { color, op, mo, vung })` | chuyển sắc trên da, nếp vải (ướt chồng ướt) |
| Bóng sắc | `bongSac(ctx, poly, ...)` | bóng đổ mép rõ: dưới cằm, dưới mũi |
| Gạch | `gach(ctx, vung, { ang, gap })` | rổ đan, vân vải |
| Chấm | `cham(ctx, vung, { n })` | đất, rơm |
| Sáng | `sang(ctx, poly)` | điểm bắt sáng bằng bột trắng (bước 5) |

`vung` là đa giác cắt: màu không tràn khỏi khối. Bóng trên da luôn cắt theo `sil` của bộ phận đó.

## Pha màu đúng
Màu đo trên ảnh mẫu là màu **đã nằm trên giấy**. Màu nước chồng theo kiểu nhân, nên:
- màu cần pha = màu muốn thấy ÷ màu nền, tính theo từng kênh: `pha('#EBCBA9', '#F3E8D3')`;
- lớp bóng đặt lên lớp trung gian thì pha theo lớp đó: `pha(DA.toi, DA.trung)`.

Đây là lỗi đầu tiên bảng vẽ mắc: lấy thẳng màu đo được để tô thì da cam đậm.

## Công cụ đo hình mẫu (`tools/`)
- `python3 -I tools/luoi.py ANH RA.png --buoc 50 --vung x0,y0,x1,y1 --rong 900` kẻ lưới tọa độ (nhãn là tọa độ ảnh gốc).
  - Dùng để đọc vị trí khớp, đo tỉ lệ.
  - Dùng để soi bức của mình khi tự chấm.
- `python3 -I tools/hoc_hinh.py ANH RA.json --diem da:800,900 ... --vung khoi_da:x0,y0,x1,y1` đo:
  - màu giấy, màu mực, bảng màu 10 màu;
  - màu từng điểm;
  - 4 sắc độ trong một vùng (sáng, trung gian, tối, nét).

## Bài tập
`node tap/thu-but.mjs` vẽ một khối cầu đủ 5 bước, một mảng lá loang, nét mực, gạch, chấm. Mở `tap/out/thu-but/qua-trinh.png` để xem từng bút.

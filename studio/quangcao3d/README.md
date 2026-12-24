# Quảng cáo sản phẩm: kiểu khối 3D (`quang-cao-25d`)

Một kiểu dựng của phong cách `quang-cao-25d`, đứng cạnh kiểu đèn rọi (`studio/engine3d/`). Một ảnh sản phẩm đã xóa nền thành khối 3D thật: xoay đủ vòng, thấy cạnh, mặt trong hoặc mặt sau, có bóng và phản chiếu. Lấy từ video ốp Giáng sinh 24/12/2026, người dùng đồng ý gộp vào phong cách này.

## Chọn kiểu nào
| Hàng | Kiểu |
|---|---|
| Ốp điện thoại, ốp máy tính bảng | khối 3D, `"hinh": "op"` (vỏ mỏng, lưng rỗng, ô camera khoét thật) |
| Thẻ, bìa, tranh, móc khóa phẳng | khối 3D, `"hinh": "the"` |
| Hộp, sách, gói vuông vức chụp thẳng mặt | khối 3D, `"hinh": "hop"` + `do_day` (độ dày chia bề ngang thật). Không biết độ dày thì hỏi, không đoán |
| Chai, hũ, tai nghe, giày, quần áo, túi, đồ ăn, hàng tròn hoặc mềm | **đèn rọi** (`studio/engine3d`, `photo`/`product`): kéo dày ảnh sẽ sai hình thật |
| Ảnh chụp chéo góc, bị che, hoặc xóa nền không sạch | **đèn rọi**, hoặc xin ảnh chụp thẳng mặt |
| Người dùng ghi "kiểu đèn rọi" / "tối giản" trong phiếu | **đèn rọi** |

Cạnh và mặt sau là màu trơn lấy từ mép ảnh, vì ảnh không chụp tới. Ghi rõ điều đó trong `report`.

## Chủ đề (`chu_de`)
- `giang-sinh`: tuyết, quả châu, đèn lung linh; cảnh giới thiệu nền hồng, cảnh giá nền đỏ. Chỉ dùng khi hàng hoặc phiếu nói Giáng sinh.
- `tet`: đỏ vàng, cánh đào và mai bay.
- `trung-tinh`: xám đậm, trắng sáng, xanh đậm; bụi sáng nhẹ. **Mặc định** cho hàng không gắn mùa.
- Hàng đỏ dễ chìm vào cảnh nền đỏ của `giang-sinh`, `tet`: xem tờ soát, chìm thì đổi `trung-tinh`.
- Thêm chủ đề: chép một mục trong `chu_de.py`. Đèn chính giữ gần trung tính để không ám màu sản phẩm.

## Cách làm
```bash
sh studio/quangcao3d/cai-dat.sh                                            # một lần mỗi máy: moderngl, opencv, scipy, libegl1
python3 studio/quangcao3d/san_pham.py tach inputs/anh/x.jpg op.png --khung x0,y0,x1,y1   # nếu ảnh còn nền; MỞ op-soat.jpg xem viền
python3 studio/quangcao3d/dung.py projects/<slug>/quangcao.json --soat     # tờ 16 khung, dưới 1 phút. Soát xong mới dựng
python3 studio/quangcao3d/dung.py projects/<slug>/quangcao.json            # output/final.mp4 + thumb.jpg; phim 17 giây mất khoảng 15 phút trên máy 4 nhân (24/12)
```
- `--khung` ôm **sát mép** sản phẩm (lệch vài điểm ảnh). Khung rộng thì bóng đổ dính theo thành một mảng thừa, thấy rõ trong ảnh `-soat.jpg`; còn dính thì siết khung hoặc xin ảnh nền trơn hơn.
- Mẫu: `examples/mau.json` (không kèm ảnh; ảnh sản phẩm không lưu trong repo vì repo công khai).
- **Mã thoát 3** = máy thiếu đồ mà cài không được: dựng kiểu đèn rọi, ghi vào `log` và `report` là đã đổi kiểu và vì sao.
- Bị dừng giữa chừng thì chạy lại đúng lệnh, máy làm tiếp các khung còn thiếu. Cứ 20 giây in số khung đã xong, dùng để cập nhật `heartbeat`.

## quangcao.json
- Mọi mốc là **giây tính từ đầu phim**, lấy từ phụ đề (`align.py`): chữ và số hiện đúng lúc giọng đọc tới.
- `san_pham`: `anh`, `hinh`, `do_day`, `mau_canh` (`#rrggbb`, khi biết màu cạnh thật).
- `gia`: `goc`, `moi`, `giam` (%), `don_vi`. **Chỉ số người dùng gửi.** Không có giá gốc thì bỏ `goc`, `giam`; không có giá nào thì bỏ cả cảnh `gia`. Phần trăm lệch quá 1 điểm so với hai giá thì công cụ dừng: hỏi lại người dùng.
- `canh`: `mo-dau` (đầu tiên, từ 2,2 giây), `gioi-thieu` (dùng nhiều lần được), `gia` (từ 3 giây), `ket`. `den` = giây hết cảnh. `chu`: tối đa 2 dòng, mỗi dòng `text`, `tu`, `den` (chữ cuối hiện xong), tự thu nhỏ khi dài.
- `moc` (tùy chọn): cảnh `gia` có `goc`, `gach`, `nhan`, `chi_con`, `moi`; cảnh `ket` có `gia`, `nut`, `mui_ten`, `xoay` (vòng xoay 360 độ, cần 1,6 giây).
- `nut`: chữ trên nút cuối. `mui_ten: false` ở cảnh `ket` để bỏ mũi tên chỉ xuống giỏ hàng.
- `am`: `giong` (wav), `tu`, `nhac` (`auto` theo chủ đề, `none`, `jingle`, `bright`, `warm`, `chill`, `cinematic` hoặc tệp), `tieng: false` để bỏ tiếng chạm. Hoặc `{"san": "am.wav"}` khi đã trộn xong.
- `minh_hoa: true`: hiện "Quảng cáo minh họa", bắt buộc khi hàng là hư cấu.

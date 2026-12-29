# Kiểm định độc lập: Đội quân đất nung (final.mp4, 77,8 s, 1080×1920, 30 fps)

**Kết luận: CẦN SỬA · 7,5/10** (chưa tới ngưỡng 8, không hạng mục nào 0 điểm).

## Phải sửa
| Mốc (s) | Mô tả | Cách sửa |
|---|---|---|
| 32,5–35,4 | Ba ô 57 + 109 + 157 = 323, lớn hơn "283 TƯỢNG CÓ DẤU", không có chú thích; người xem dễ tưởng sai số | Thêm dòng nhỏ "một tượng có thể có nhiều loại dấu" (theo sources.md) |
| 63,8–68,5 và 35,4–38,6 | Biểu đồ thủy ngân và lưới 66 ô tên không có chữ "Minh họa" (brief: sơ đồ nào cũng ghi) | Thêm "MINH HỌA" như các sơ đồ khác |
| 1,0–4,5; 7,9–11,2; 24,4–30,8 | Hàng tượng vẽ dưới số đếm và tiêu đề không ghi "Minh họa" | Thêm "MINH HỌA" |

## Nên sửa
| Mốc (s) | Mô tả | Cách sửa |
|---|---|---|
| 10,5–11,0 | Phụ đề "Trung Quốc." chỉ hiện 0,47 s | Gộp "ở gần thành phố Tây An, Trung Quốc." hoặc hai dòng cùng khối |
| 9,45–11,2 | Lời nói "Trung Quốc" nhưng bản đồ chỉ có ghim Tây An, không viền hay tên nước | Thêm nhãn "TRUNG QUỐC" |
| 11,2–15,5 | Ghim "Nơi tìm thấy" đặt theo mái hầm số 1, không phải vị trí giếng đo được | Ghi "Nơi tìm thấy (gần đúng)" |
| 50,2–54,2 | 30 hình "tai trái" quá nhỏ, khó nhận ra là tai; ảnh chưa phóng vào tai | Phóng to biểu tượng (3 hàng 10); đẩy máy vào tai trái trên ảnh |
| 56,4–60,8 | Nhãn "ĐÃ ĐO: 30 TƯỢNG" lệch chữ với lời "so tai trái" | Đổi "ĐÃ SO TAI: 30 TƯỢNG" |
| 63,8–65,3 | Hai thanh biểu đồ trống khoảng 1,5 s | Cho thanh chạy sớm hơn |
| toàn phim | Nửa dưới là nền xanh phẳng; dải tượng mờ ở đáy lặp y nguyên; dòng ghi ảnh rất nhỏ | Thêm lớp chiều sâu hoặc đổi nhẹ theo cảnh |

## Chấm điểm (0–2)
| Hạng mục | Điểm | Lý do nếu dưới 2 |
|---|---|---|
| Nhân vật (chủ thể) chính | 2 | |
| Bố cục | 1 | Nửa dưới thưa ở cảnh chỉ có chữ; dải đáy lặp |
| Góc nhìn, dáng | 2 | |
| Nền, chiều sâu | 1 | Nửa dưới nền phẳng một màu |
| Nét, độ chi tiết | 1 | Biểu tượng tai, đầu người, tượng nhỏ còn thô |
| Đúng tạo hình, ảnh | 2 | |
| Chữ trên hình | 1 | Thiếu "Minh họa" ở vài sơ đồ; chú số 283 thiếu |
| Lỗi nhìn thấy | 2 | |
| **Tổng** | **12/16 = 7,5** | |

## Đã soát, đạt
- Phụ đề trắng hết, đủ dấu, ngắt theo cụm, không đè nhau (khung 2 hình/giây, q0–q2, khung đủ cỡ).
- Nửa dưới: chỗ chỉ còn tiêu đề và phụ đề đều dưới 0,5 s (7,7; 11,2; 54,2; 73,6).
- Số trên hình khớp lời và sources.md. hold.py: các số nó đo đứng yên 1,63–3,47 s. do_khung_trong: 156 khung, trống trung vị 24%, không khung trống.
- Không đoạn đen (blackdetect). Âm lượng -14,2 LUFS, đỉnh -1,3 dB.
- Không thấy nói chắc chân dung người thật hay sông thủy ngân; không có mạ crom, 700.000.
- Ảnh mờ ở 4,5–7,6 và 35,4–38,6: đã biết, không tính.

Chưa làm: không nghe tiếng, không soát độ khớp phụ đề với giọng.

## Vòng 2
**ĐẠT · 8,1/10 (13/16). Không còn lỗi "Phải sửa".** Vừa đủ ngưỡng.

Lỗi vòng 1:
- Đã hết: chú thích dưới 57/109/157; "Minh họa" ở mọi sơ đồ và hàng tượng; gộp dòng "Tây An, Trung Quốc."; nhãn "Tây An · Trung Quốc"; "gần đúng"; tai to hơn, có ảnh cận tai (khoảng 54–56 s); "Đã so tai"; biểu đồ thủy ngân chạy sớm; ảnh cảnh 2 và 10 đã nét.
- Đỡ một phần: dải tượng đáy có sáng tối, nhưng nửa dưới vẫn là nền xanh phẳng và dải vẫn lặp; dòng ghi ảnh to hơn chút, vẫn nhỏ.

Lỗi mới (Nên sửa):
- Các cảnh có sơ đồ (ví dụ 3, 10, 37, 67, 77 s): "MINH HỌA" sát đuôi tiêu đề (cách khoảng 8 px, đọc dễ thành "BẰNG CHỨNG THẬT MINH HỌA") và sát mép phải (khoảng 30 px), có thể bị nút TikTok che. Cách sửa: dời xuống dưới tiêu đề, lùi vào ít nhất 120 px từ mép phải.

| Hạng mục | Vòng 1 | Vòng 2 |
|---|---|---|
| Chủ thể | 2 | 2 |
| Bố cục | 1 | 1 (đáy khung là dải lặp mờ) |
| Góc nhìn | 2 | 2 |
| Nền, chiều sâu | 1 | 1 (nửa dưới phẳng) |
| Nét, chi tiết | 1 | 1 (tượng nhỏ, tai, gò mộ vẽ đơn giản) |
| Đúng ảnh | 2 | 2 |
| Chữ trên hình | 1 | 2 |
| Lỗi nhìn thấy | 2 | 2 |

Soát: khung 2 hình/giây, q0–q2, 18 khung đủ cỡ. hold.py 1,63–3,47 s; do_khung_trong trống trung vị 24%, không khung trống; blackdetect không báo; -14,2 LUFS; 77,8 s. Không nghe tiếng, không soát độ khớp phụ đề với giọng.

## Sau vòng 2 (đoàn phim sửa và tự soát)
- Nhãn "Minh họa" dời xuống dưới phụ đề, ở giữa khung; số 283 nhích lên khỏi ba ô. Soát lại 4 khung. Chưa có vòng chấm độc lập thứ ba.
- Tiếng: máy chép lại đủ 20 câu từ phim; soát từng dòng phụ đề bằng nghe-dong.py.

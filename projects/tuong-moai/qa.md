# Kiểm định: Tượng moai đảo Phục Sinh (28/12/2026)

## CẦN SỬA: 6,4/10 (9/14, hạng mục nhân vật không áp dụng)

Đã xem: 3 tờ khung (đủ 61 dòng phụ đề), 28 khung trích từ final.mp4 (xem ở cỡ thu nhỏ khoảng một nửa), shots.py, sketch.mjs, sources.md. Chưa xem chuyển động liền khung, không nghe âm thanh, không tra web.

## Phải sửa
| # | Mốc | Lỗi | Bộ phận | Gợi ý |
|---|---|---|---|---|
| 1 | 0–3,0; 12,2–16,0; 31,3–34,2; 43,5–48,5; 58,3–63,2; 70,3–76,1 s | Sơ đồ ở nửa dưới (tượng lắc, cột 10 mét, mỏ đá → bệ tượng, đế chữ D và góc 5–15°, mặt cắt đường, đi bộ/nằm trên gỗ) **không ghi "Minh họa"**, trái yêu cầu. Chỉ ba sơ đồ lớn 48,5–58,3 s có ghi. Nặng nhất là 43,5–48,5 và 58,3–63,2 s: chip nguồn đứng cùng cảnh, dễ tưởng là hình của bài nghiên cứu. | dao-dien | Thêm chữ "Minh họa" khoảng 30 px, trắng, ở chỗ trống cạnh sơ đồ trong 6 hàm `walkers, height, quest, dbase, road, choice` của sketch.mjs |
| 2 | 34,2–38,4 s | Chip ghi "Wikipedia, mục Moai" nhưng sources.md câu 11 ghi nguồn là **truyền khẩu Rapa Nui**. Sai nguồn trên hình. | dao-dien | Đổi `SRC(WK, 0.6)` thành `SRC('Truyền khẩu Rapa Nui', 0.6)` |
| 3 | 63,2–65,2 s | "CÒN TRANH CÃI / MỚI LÀ GIẢ THUYẾT" nói rõ, nhưng **không có chip nguồn** dù sources.md câu 18 có. Đây là câu người dùng dặn riêng. | dao-dien | Thêm `SRC('Wikipedia; Live Science', 0.3, 940)`, đặt trên ảnh để không đụng chữ y=1385 |
| 4 | 43,5–48,5 s | Ảnh moai nằm đổ **đen kịt**, mất hết chi tiết dù ghi "đã tăng sáng". Lời đang nói về đế và thân mà ảnh không thấy được gì. | dao-dien | Đổi ảnh khác đã có giấy phép (xem `cand/`, `wt/`), hoặc nâng vùng tối từ ảnh gốc |

## Nên sửa
| Mốc | Lỗi | Gợi ý |
|---|---|---|
| 38,4–40 và 65,2–67 s | Phụ đề ngắt giữa con số năm: "Năm hai nghìn / không trăm hai mươi lăm", "Năm một nghìn chín trăm / tám mươi sáu". | Để trọn năm trong một lượt phụ đề, xuống 2 dòng nếu dài |
| 14,5–16 s | "82 TẤN": sources.md tự ghi Guinness là 74,39 tấn (82 tấn Mỹ), có thể nhầm đơn vị. Lời do người dùng chốt nên không tự đổi. | Hỏi người dùng; nếu giữ thì ghi "82 TẤN (theo Wikipedia)" |
| 65,2–70,3 s | Nhãn "BỨC MOAI TỪNG ĐƯỢC HEYERDAHL ĐEM THỬ" đè lên đỉnh đầu tượng, vật chính của cảnh. | Dời khung ảnh xuống, hoặc đặt nhãn bên phải đầu tượng |
| 34,2–38,4 s | Nhãn "TRUYỀN THUYẾT" che đầu hàng tượng, phần chính của ảnh đêm. | Đưa nhãn lên y ≈ 600 |
| 46–48,5 s | Đường thẳng đứng làm mốc bị thân tượng che, nên "5–15°" không rõ đo từ đâu. Đế chữ D không chỉ đâu là phía trước, lại quay ngược với hình ở 48,5 s. | Vẽ đường mốc sau cùng, thêm cung góc và chữ "trước" |
| 55–58,3 s | "100 MÉT" đã đếm xong khi thanh quãng đường mới khoảng 78%; "PHÚT" đếm trước lời đọc. | Cho thanh và số chạy cùng nhịp; bỏ `- 0.6` ở COUNT 40 |
| 28,1–31,3 s | Tên "Te Tokanga" có trong mô tả ảnh Commons nhưng chưa có dòng trong sources.md; hình không chỉ ra bức đó. | Thêm dòng nguồn; thêm mũi tên nếu xác định được vị trí |
| Cả phim | Khoảng 8/20 cảnh là Ahu Tongariki; các ảnh `tongariki, row, piro, crater` dùng hai lần. | Thay 1–2 cảnh bằng ảnh khác |

## Dẫn chứng
- Số trên hình khớp sources.md: > 900; gần 10 m; 82 tấn; 1250–1500; 53; 394; ≈ 21 m; 962; 62; 5–15°; 4,35 tấn; 18 người; 100 m; 40 phút; ≈ 4,5 m; 1986.
- sources.md tự ghi chưa mở được trang gốc và **"chưa tra"** ở: 1250–1500; 53 bức; góc 5–15°; đường 4,5 m; "dừng sớm" năm 1986. Cần nói rõ với người dùng.
- Câu 14 (dáng giúp tượng nhích tới) chưa có dòng riêng trong sources.md.

## Đạt
- Phụ đề trắng ở mọi dòng, khớp narration.txt; không thấy lỗi dấu tiếng Việt, không chữ tràn mép.
- Nhãn góc trên ở y ≈ 170–220, không bị giao diện che. Ba sơ đồ lớn có ghi "Minh họa".
- 1080×1920, 30 fps, H.264, AAC; hình 76,07 s, tiếng 76,10 s. Trống trung vị 39%, không có khung trống hoàn toàn.
- Âm thanh: theo số đo của người dựng (−14,3 LUFS, đủ 20 câu), phiên này không đo lại.

## Bảng chấm
| Hạng mục | Điểm | Lý do khi dưới 2 |
|---|---|---|
| Nhân vật chính | không áp dụng | Phim ảnh tư liệu |
| Bố cục | 2 | |
| Góc nhìn, dáng | 1 | Lặp Tongariki và 4 ảnh dùng hai lần |
| Nền, chiều sâu | 1 | Ảnh thật tốt; sơ đồ và nửa dưới phẳng |
| Nét, chi tiết | 2 | |
| Đúng tạo hình/đúng ảnh | 1 | Sơ đồ thiếu "Minh họa", sơ đồ góc chưa rõ |
| Chữ trên hình | 1 | Sai và thiếu chip nguồn, nhãn che tượng |
| Lỗi nhìn thấy | 1 | Moai đen kịt 43,5–48,5 s |
| **Tổng** | **9/14 = 6,4/10** | Chưa đạt ngưỡng 8 |

---

## Vòng 2 (28/12/2026): CẦN SỬA nhẹ, 7,9/10 (11/14)

Đã xem: 18 khung trích từ final.mp4 mới, tờ q1 mới, 5 khung đo riêng. Không xem chuyển động liền khung, không nghe, không đo lại âm thanh, không tra web.

### Lỗi vòng 1
| Lỗi | Kết quả |
|---|---|
| Sơ đồ nửa dưới thiếu "Minh họa" | **Hết**: có ở cả 6 sơ đồ |
| Chip nguồn cảnh 11 | **Hết**: "Truyền khẩu Rapa Nui · Wikipedia, mục Moai" |
| "Còn tranh cãi" không có nguồn | **Hết**: có chip "Wikipedia, mục Moai" |
| Ảnh moai đen kịt cảnh 13 | **Hết**: ảnh 1914–1915, mô tả Commons ghi đúng moai trên Ara Moai, PD-old |
| Phụ đề ngắt giữa số năm | **Hết ngắt**, nhưng sinh lỗi mới số 1 |
| Nhãn che tượng 34,2 và 65,2 s | **Hết** với hai nhãn đã nêu |
| Góc 5–15° không rõ mốc | **Hết**: có đường mốc và cung góc |
| Đế chữ D không ghi phía trước | Còn, nhẹ |
| Thanh 100 mét lệch số đếm | **Chưa hết**, xem lỗi 2 |
| sources.md thiếu Te Tokanga, câu 14 | **Hết** |
| Lặp ảnh | Bớt Tongariki một cảnh, nhưng `south` nay dùng hai lần (20 và 63 s) |
| "82 tấn" | Giữ theo lời người dùng, Nhà sản xuất báo riêng |

### Lỗi còn lại
| # | Mốc | Mức | Lỗi | Gợi ý |
|---|---|---|---|---|
| 1 | 38,4–40; khoảng 42,8; 65,2–67 s | **phải sửa** (nhỏ) | Ba dòng phụ đề dài gần kín khung: chữ từ x ≈ 35 đến x ≈ 1043, chỉ cách mép khoảng 35 px, ở y ≈ 1560. Mép phải dễ bị cột nút TikTok che; hai dòng số năm còn bị thu nhỏ hơn các dòng khác. | Xuống 2 dòng trong cùng lượt: "Năm hai nghìn / không trăm hai mươi lăm,"; "Năm một nghìn chín trăm / tám mươi sáu,"; "trên chín trăm sáu mươi hai / bức tượng." |
| 2 | 56,3–58,3 s | nên sửa | Số đếm và thanh chưa khớp: "3 MÉT" khi thanh khoảng 59%, "56 MÉT" khi 75%; đến "100 MÉT" thanh dừng ở 93%, vì `x` trong `trek` chỉ chạy tới x1 − 60. | Cho đầu thanh chạy từ x0 tới x1, bắt đầu cùng lúc COUNT 100 |
| 3 | 43,5–48,5 s | nên sửa | Nhãn "nằm BÊN đường cổ", mô tả ảnh gốc là nằm TRÊN đường (Ara Moai). | "Moai nằm trên đường cổ · 1914–1915" |

### Điểm
Bố cục 2 · Góc nhìn 1 (vẫn lặp ảnh) · Nền, chiều sâu 1 (sơ đồ, nửa dưới phẳng) · Nét 2 · Đúng ảnh 2 · Chữ trên hình 1 (lỗi 1) · Lỗi nhìn thấy 2. **Tổng 11/14 = 7,9/10.** Sửa xong lỗi 1 thì đạt (12/14 = 8,6); chỉ cần soát lại ba mốc đó.

Kiểm lại: phụ đề ghép lại khớp narration.txt từng chữ, trắng hết; hình 76,07 s, tiếng 76,10 s. sources.md vẫn "chưa tra" 1250–1500, 53 bức, góc 5–15°, đường 4,5 m, "dừng sớm" 1986: cần nói rõ với người dùng.

## Sau vòng 2 (Nhà sản xuất sửa và tự soát khung, 28/12/2026)
- Phụ đề dài thu chữ còn tối đa 900 px bề ngang (lề 90 px mỗi bên), không cắt đôi con số.
- Thanh quãng đường chạy cùng số đếm: "30 mét" khi thanh khoảng 30%, "100 mét" khi thanh đầy.
- Nhãn đổi thành "Moai nằm trên đường cổ". Theo thang của người kiểm định, sửa xong lỗi phụ đề là 12/14 = 8,6. Chưa có vòng chấm độc lập thứ ba.

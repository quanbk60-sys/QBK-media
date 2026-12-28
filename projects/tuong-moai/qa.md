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

# Kiểm định Stonehenge (người chấm riêng, không dựng phim), 29/12/2026
**CẦN SỬA. 7,5/10** (12/16)

| Hạng mục | Điểm | Lý do |
|---|---|---|
| Vật chính | 2 | đá rõ, to |
| Bố cục | 1 | nửa dưới chỉ có tiêu đề và phụ đề ở 17,15–18,1 s |
| Góc nhìn | 2 | ảnh đất, ảnh không, bản đồ, mặt bằng |
| Nền, chiều sâu | 2 | ảnh thật, vệ tinh |
| Nét, chi tiết | 1 | cảnh kéo thử 34,8–42,5 s hình khối đơn giản, trời trống |
| Đúng mẫu | 2 | đúng kiểu ty-phu |
| Chữ | 1 | dấu chữ đè chữ và sóng; hai chỗ ngắt cụm |
| Lỗi nhìn thấy | 1 | dây kéo không người, viên đá bị ghim che |

## Phải sửa
1. 15,9–17,1 s: dấu của "≈ 20 TẤN" chạm dòng "tính cả phần chôn dưới đất" (sketch `height`). Cỡ 84 -> 68, y 1452 -> 1462. (dung-phim)
2. 71–78,5 s: sóng chạm dấu của "SÔNG?", "BIỂN?", "CHỞ BẰNG THUYỀN?" (sketch `ways`, `choice`). Nâng hình và sóng khoảng 25 px. (dung-phim)
3. 23,3–26,6 s: bản đồ West Woods thiếu nhãn "Đường minh họa"; các bản đồ khác đều có. (dung-phim)
4. 17,15–18,1 s: nửa dưới trống khoảng 1 giây. Cho "NĂM 2020" hoặc lưới đá hiện từ 0,1 s. (dung-phim)
5. 57,6–59,8 s và 64,8–67,1 s: phụ đề cắt cụm "đến từ / đông bắc Scotland" và "Nhưng băng / không tới được Stonehenge". (dung-phim)

## Nên sửa
6. 13,6–17,1 s: lời nói cột "thường" 6–7 m nhưng ảnh là khối 56, mô tả Commons ghi là khối cao nhất. Ghi "Khối số 56 · cao nhất" hoặc đổi ảnh.
7. 39,8–42,5 s: dây kéo lơ lửng, không có người. Thêm vài người kéo.
8. 26,6–28,5 s: chữ "ĐÁ XANH" trên khối đá nhìn màu nâu. Thêm "tên gọi: bluestone".
9. 0,8 s: phụ đề đầu đổi sớm khoảng 0,2 s (câu đọc xong ở 1,04 s).
10. 48,6–49 s: phiến ngang nâng sát tiêu đề (cách khoảng 10 px); dòng ghi hai ảnh chồng nhau lúc chuyển mờ.
11. 11,7–13,4 s: "khoảng năm hai nghìn năm trăm / trước Công nguyên" tách mốc năm.
12. Cuối đường trên bản đồ (3,9 s; 26 s; 31,8 s): viên đá bị ghim và nhãn STONEHENGE che.

## Đạt
- Phụ đề trắng hết. hold.py: cả 7 số đứng yên từ 1,64 s trở lên.
- Tên tác giả, giấy phép ảnh khớp wt/*.txt; ảnh đúng nơi lời nói.
- Nguồn trên hình khớp sources.md theo từng câu. Không mở lại trang gốc; mốc 2500 TCN trong sources.md vẫn ghi "chưa tra riêng".
- Không khẳng định thuyền hay đường bộ (đều có dấu hỏi); băng hà ghi "có thể", dừng ở Dogger Bank. Không người ngoài hành tinh.
- Sơ đồ ghép mộng, mặt bằng, xe chữ Y, thuyền, bản đồ hiểu được ngay.
- 1080×1920, 30 fps, 78,5 s; không khung đen; đỉnh âm -1,0 dB; do_khung_trong: trống trung vị 47%, không có gì bất thường.

Cách soát: 36 khung trích từ final.mp4 và 3 tờ q0–q2, không xem liền từng khung; âm thanh chỉ đo, không nghe.

# Vòng 2 (bản 78,96 giây)
**8,1/10 (13/16). Đủ ngưỡng điểm, nhưng CẦN SỬA 2 chỗ nhỏ trước khi gửi.**
Vật chính 2, bố cục 2 (tăng từ 1), góc nhìn 2, nền 2, nét 1, đúng mẫu 2, chữ 1, lỗi nhìn thấy 1.

Lỗi vòng 1: đã hết 1, 2, 3, 4, 5, 6, 7, 8, 9. Lỗi 10: phiến ngang đã cách tiêu đề, dòng ghi hai ảnh vẫn chồng lúc chuyển mờ (48,7 s). Lỗi 11: đổi thành chỗ cắt khác (mục 2 dưới). Lỗi 12: đã hết ở West Woods và cảnh 17; không trích lại cảnh 1 và 8.

## Phải sửa
1. Khoảng 67,4–67,8 s (lỗi mới): viên đá chạy đè lên chữ "DOGGER BANK", nhãn che đầu đường chấm. Đặt nhãn bên phải ghim (`'r'`) ở cảnh 16 và 17.
2. 10,1–13,4 s (lỗi mới): phụ đề cắt "được dựng khoảng / năm hai nghìn năm trăm..."; dòng sau chữ nhỏ hẳn. Trả lại cách ngắt cũ: "Những cột đá lớn được dựng / khoảng năm hai nghìn năm trăm / trước Công nguyên."

## Nên sửa
3. 39,8–42,5 s: 4 người kéo, cảnh trước nói 10 người. Vẽ đủ 10 hoặc ghi "hình giản lược".
4. Quanh 23,6 s: ô dưới tối đen trước khi ảnh West Woods hiện (có từ bản trước, vòng 1 bỏ sót). Cho hai ô hiện cùng lúc.
5. 48,7 s: hai dòng ghi ảnh chồng nhau lúc chuyển mờ. Cắt thẳng hoặc tắt dòng cũ trước.

hold.py: 7 số đều từ 1,64 s. Không khung đen toàn hình. Soát 24 khung và q2; không nghe tiếng, không soát lại độ khớp phụ đề với giọng sau khi phim dài thêm.

## Sau vòng 2 (Nhà sản xuất sửa và tự soát khung)
- Đã sửa cả 5 mục: nhãn Dogger Bank dời sang phải, viên đá và đường chấm không còn bị che; phụ đề cảnh 4 trả về 3 dòng; cảnh 11 đủ 10 người; hai ô West Woods hiện cùng lúc; đổi ảnh trong cảnh là cắt thẳng nên dòng ghi ảnh không chồng.
- Phụ đề hiện sớm hơn từ đầu tối đa 0,55 giây (ở chỗ nghỉ giữa câu). Máy nghe lại phim cuối đủ 19 câu. Chưa có vòng chấm độc lập thứ ba.

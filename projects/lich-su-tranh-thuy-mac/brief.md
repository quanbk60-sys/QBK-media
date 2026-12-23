# Lịch sử ra đời của tranh thủy mặc

- Request: `requests/g54cabnoowz3mc0yshdw` (v3, 14/11/2026), slug `lich-su-tranh-thuy-mac`
- Phong cách: `lemo-thuy-mac` (Thủy mặc · Lemo, thư viện Lemo-Opuscar slug `ink-wash`) → skill `.claude/skills/lemo-opuscar/SKILL.md`. Mẫu đã làm: `projects/hanh-trinh-chu-in/lemo/ch-a` (chương thủy mặc).
- Khung: 9:16, TikTok, 1080×1920. Độ dài: đoàn phim chọn (`lengthAuto`), tối đa 90 giây → nhắm 50–65 giây.
- Âm thanh: có lời đọc, giọng Bodi (tăng tốc 1,2x), nhạc nền đoàn phim chọn (`music: auto`) → nhạc ngũ cung nhẹ (cổ cầm/sáo), không tiếng làm từ nhiễu.
- Không cổng duyệt kịch bản (`gateScript: false`): làm trọn video rồi gửi duyệt.

## Hiểu yêu cầu
- **Mục tiêu:** video kiến thức ngắn kể lịch sử ra đời và đặc trưng của tranh thủy mặc, sinh động, dễ nhớ.
- **Người xem:** khán giả TikTok Việt yêu văn hóa, lịch sử, mỹ thuật phương Đông.
- **Thông điệp chính:** chỉ với mực, nước, bút lông và giấy, tranh thủy mặc vẽ "thần" hơn vẽ "hình"; ra đời thời Đường, rực rỡ thời Tống, lan sang Nhật Bản, Hàn Quốc, Việt Nam.
- **Bắt buộc có** (lời của người dùng trong `brief`):
  1. Tranh thủy mặc là loại hình hội họa truyền thống của Trung Quốc.
  2. Xuất hiện từ thời Đường (618–907), phát triển mạnh vào thời Tống (960–1279).
  3. Chất liệu: chủ yếu mực tàu, nước, bút lông, trên giấy hoặc lụa; vẽ cảnh vật, con người, thiên nhiên.
  4. Đặc trưng: nét phóng khoáng, đậm nhạt hài hòa, chú trọng thần thái và ý nghĩa hơn mô tả chi tiết.
  5. Lan rộng sang Nhật Bản, Hàn Quốc, Việt Nam.
  6. "Thêm các chi tiết cho sinh động": được thêm chi tiết lịch sử có nguồn (ví dụ Vương Duy thời Đường gắn với tranh sơn thủy thủy mặc, các danh họa sơn thủy thời Tống như Phạm Khoan, Quách Hy; "thi trung hữu họa, họa trung hữu thi" của Tô Thức về Vương Duy; tên gọi suiboku-ga ở Nhật, Sesshū; Hàn Quốc...). Mọi chi tiết thêm phải có trong `sources.md`, không bịa; chỗ nào chưa chắc thì bỏ hoặc nói "tương truyền".
- **Không được có:** dữ kiện không nguồn; người thật như ảnh chụp; tiếng hiệu ứng nhiễu sẹt sẹt (bút lông, giấy).
- **Mở:** câu móc gợi hình (một giọt mực, một tờ giấy trắng → cả dãy núi). **Kết:** câu hỏi ngắn cho người xem.

## Tư liệu người dùng gửi (`inputs.anh`, auto: false → phải dùng)
- `inputs/anh/2592.png` (1199×1312): tranh minh họa phong cách thủy mặc, một họa sĩ cổ trang đang cầm bút lông vẽ sơn thủy trên bàn, nghiên mực, ống bút, cửa sổ nhìn ra núi mây. → Dùng ở cảnh nói về chất liệu/cách vẽ (mực, nước, bút lông, giấy).
- `inputs/anh/2593.png` (1199×1312): họa sĩ ngồi bên lan can trầm ngâm cầm bút, đèn lồng, nhìn ra sông núi có thuyền, bàn có tranh đang vẽ. → Dùng ở cảnh "thần thái hơn chi tiết" / quan sát thiên nhiên rồi vẽ ý.
- Cách dùng: giữ nguyên ảnh, không sửa nội dung; hiện ảnh như một bức tranh trên giấy dó trong phim (mực loang hiện dần / chuyển cảnh vết mực, máy đẩy nhẹ), ảnh không đủ 9:16 thì đặt trong khung giấy/cuộn tranh, không kéo méo. Video tư liệu: `auto: true` nhưng không cần (dựng bằng code).

## Giả định
- Không cần hỏi lại: chủ đề rõ, dữ kiện người dùng đưa đúng với hiểu biết phổ biến (sẽ đối chiếu nguồn).
- Nhân vật trong hai ảnh là tranh minh họa người dùng tự tạo, không phải người thật; dùng đúng như người dùng gửi.

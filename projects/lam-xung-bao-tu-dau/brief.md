# Lâm Xung · Báo Tử Đầu (108 anh hùng Lương Sơn Bạc)

- Request: `requests/coqbv7e9xod0wzfvvd9k`, slug `lam-xung-bao-tu-dau`
- Phong cách: `lemo-thuy-mac` (Thủy mặc · Lemo, thư viện Lemo-Opuscar slug `ink-wash`) → skill `.claude/skills/lemo-opuscar`. Pipeline tái dùng từ phim `lich-su-cay-thuong` (engine `ink.js`, `comp.js`, `land.js`, bộ vẽ `draw.js`, `mix.py`, render từng đoạn).
- Khung: 9:16, TikTok, 1080×1920, 24 fps. Độ dài: đoàn phim tự chọn trong 2–3 phút (lengthAuto) → 13 đoạn lời, giọng Bodi 1,2x.
- Âm thanh: giọng Bodi (Gemini TTS `tts.py`, tăng tốc 1,2x theo `studio/lessons.md`), nhạc nền tự sáng tác ngũ cung (cổ cầm mô hình vật lý, sáo tổng hợp, trống trầm có cao độ). Không tiếng làm từ nhiễu (không bút, giấy, gió, sẹt sẹt). Master −14 LUFS.
- Phụ đề: kiểu đề từ thủy mặc (Cormorant Garamond nghiêng, ô son đầu dòng), y 1500–1640, ngoài vùng giao diện TikTok.
- Không có cổng duyệt kịch bản (`gateScript: false`): viết xong làm luôn.

## Hiểu yêu cầu
- **Mục tiêu:** một tập trong loạt 108 anh hùng Lương Sơn Bạc, kể Báo Tử Đầu Lâm Xung theo đoạn văn người dùng gửi, "tìm hiểu sâu hơn, làm thật chi tiết", dài 2–3 phút.
- **Thông điệp (của người dùng):** chữ "nhẫn" của người lương thiện bị kẻ quyền thế dồn tới đường cùng; nỗi đau lớn nhất là không tự tay trả được thù Cao Cầu.
- **Giữ lời người dùng:** gần như toàn bộ câu chữ được giữ (Báo Tử Đầu, giáo đầu tám mươi vạn cấm quân, nắm đấm giơ lên rồi buông, cái nhẫn là lưỡi dao mở đường, bẫy Bạch Hổ Đường, thích chữ đày Thương Châu, rừng Dã Trư, Lỗ Trí Thâm, đêm tuyết Sơn Thần Miếu, ngọn lửa kho thảo liệu, mũi thương nhuộm đỏ tuyết, áo tơi vác thương lên Lương Sơn, vợ mất nhà tan, câu kết).
- **Bổ sung theo nguyên tác (Thủy hử, Thi Nại Am):** 108 vị ứng 108 sao, Lâm Xung thứ sáu sao Thiên Hùng; tướng mạo "đầu báo mắt tròn, cằm én râu hổ"; Cao Cầu là Thái úy, Cao Nha Nội là con nuôi; Phú An, Lục Khiêm hiến kế; mua bảo đao, bị dẫn mang đao vào Bạch Hổ Tiết Đường; viết hưu thư; Đổng Siêu, Tiết Bá nhận vàng, dội nước sôi vào chân; trói vào cây ở rừng Dã Trư, thiền trượng sắt bay ra; trông kho thảo liệu, tuyết đè sập nhà cỏ, trú miếu Sơn Thần, chặn cửa bằng đá; nghe Lục Khiêm, Phú An, sai bát; Vương Luân đòi đầu danh trạng, sau Lâm Xung giết Vương Luân, tôn Tiều Cái; vợ bị ép gả nên thắt cổ, cha vợ mất; Ngũ hổ tướng; Cao Cầu bị bắt rồi được Tống Giang tha; theo bản trăm hồi, trúng phong, mất ở chùa Lục Hòa.
- **Sửa nhẹ lời người dùng:** "trêu ghẹo vợ mình giữa phố" → "giữa chốn đông người" (nguyên tác: ở miếu Nhạc, nơi đông người; ảnh 0743 là cảnh phố nên vẫn khớp). "Đêm đó… lên Lương Sơn" → "Từ đêm tuyết ấy… tìm đường lên Lương Sơn" (nguyên tác: vài ngày sau, qua nhà Sài Tiến, mới lên núi; hồi 11 tên là "Lâm Xung đêm tuyết lên Lương Sơn"). "Mũi thương… nhuộm đỏ" giữ nguyên (nguyên tác đâm bằng thương rồi dùng dao; lời không sai).
- **Không được có:** dữ kiện không chắc; người que; người thật; ảnh/video AI do đoàn phim tạo (cấm `genimage.py`, `genvideo.py`); vẽ thêm lên mặt nhân vật trong ảnh; tiếng nhiễu.
- **Giả định:** cảnh vẽ bằng code không vẽ người, gợi bằng đồ vật (đao, biển, thiền trượng, côn, gông, thuyền, cờ, sao, ngọn nến).

## Tư liệu và cách dùng từng ảnh (6 ảnh người dùng, 1728×2304, tranh thủy mặc màu nhạt)
| Ảnh | Nội dung | Dùng ở |
|---|---|---|
| `IMG_0746.png` | Chân dung Lâm Xung nón tre, áo tơi, cầm đao | Đoạn 2, giới thiệu Báo Tử Đầu (zoom chậm từ toàn thân vào mặt, đề 豹子頭 bên lề) |
| `IMG_0743.png` | Phố tuyết, Lâm Xung vác thương, Cao Nha Nội áo vàng | Đoạn 3, Cao Nha Nội trêu ghẹo, nắm đấm buông (lia từ Lâm Xung sang Cao Nha Nội) |
| `IMG_0744.png` | Đeo gông đi đày trong tuyết, hai sai nhân phía sau | Đoạn 5, thích chữ, đày Thương Châu (máy đẩy dần vào gông rồi lia ra hai sai nhân) |
| `IMG_0745.png` | Miếu Sơn Thần trong tuyết, kho thảo liệu cháy phía xa | Đoạn 7, đêm tuyết, kho cháy (máy đi từ miếu lên đám cháy, ánh lửa nhấp nháy bằng code trên lớp màu, không vẽ lên người) |
| `IMG_0747.png` | Đâm thương, máu trên tuyết | Đoạn 8, cao trào (đẩy vào, rung nhẹ khi đâm, son loang) |
| `IMG_0748.png` | Một mình vác thương vào núi tuyết | Đoạn 9, lên Lương Sơn (máy hạ từ núi cao xuống bóng người nhỏ) |

Mọi ảnh giữ nguyên nội dung, đặt trong khung giấy, chỉ crop/lia/zoom, phủ tuyết rơi bằng code. Cảnh vẽ bằng code: 1 (sao trời, 一百零八), 4 (Bạch Hổ Tiết Đường, bảo đao), 6 (rừng Dã Trư: rừng thông, côn, thiền trượng), 10 (Lương Sơn bạc nước, lau sậy, thuyền), 11 (ngọn nến tắt, cành mai), 12 (cờ 替天行道, sao Thiên Hùng), 13 (kết: cây thương cắm trong tuyết, 恨).

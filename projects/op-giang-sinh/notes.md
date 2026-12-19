# Ghi chú đoàn phim: op-giang-sinh

- **Xóa nền:** `cutout.py` cũ chỉ làm nền trắng (colour-to-alpha): chạy thử trên ảnh nền đen thì nền đen vẫn còn, còn màu xanh nhạt sẽ bị làm trong suốt nếu đổi nền sang trắng. Đã thêm chế độ `--dark [--holes]` vào `studio/tools/cutout.py` (tùy chọn mới, chế độ cũ giữ nguyên): xóa vùng gần đen nối với mép ảnh và lỗ camera kín, viền mềm khử viền đen, **không đổi màu sản phẩm** (đã soát bằng mắt trên nền sáng và nền tối: xanh giữ nguyên, ví dụ điểm (177,214,238)).
- **Engine:** (1) `lib3d.js`: phụ đề vẽ sau cùng, trước đó ảnh sản phẩm (`photo`) nằm đè lên phụ đề. Phim cũ chỉ được lợi (phụ đề luôn nổi). (2) `adui.js`: `txt` có thêm `halo` (quầng trắng sau chữ) để chữ đen đọc rõ trên ảnh cận; README cập nhật.
- **Không đặt chữ "QUẢNG CÁO MINH HỌA":** thẻ phong cách chỉ bắt buộc khi sản phẩm hư cấu; đây là ảnh sản phẩm thật của người dùng. Người dùng muốn có thì thêm `"watermark"` vào scene.json.
- **Không tiếng hiệu ứng** (whoosh, pop, tap): không có `sfx` nào. Nhạc `music.synth` mood `chill` 100 bpm (ít trống, hi-hat rất nhỏ) thay cho `hype` để tránh tiếng "sẹt sẹt" và hợp không khí Noel sang trọng; nhạc nhỏ hơn giọng khoảng 9 dB.
- **Giọng (vòng 1, cũ):** Bodi, tăng 1,2x (retime.py).
- **Âm lượng:** chuẩn hóa −14 LUFS, đỉnh −1,2 dBFS (loudnorm 2 lượt, chỉ chép lại hình).
- Màu phụ đề từ khóa vẫn là vàng mặc định của engine (chưa có tùy chọn đổi sang đỏ cho theme mini).
- Chạy lại: `cd studio/engine3d && node render3d.mjs ../../projects/op-giang-sinh/scene.json` (~1 phút), rồi chuẩn hóa âm lượng như trên.

## Vòng sửa 1 (19/12/2026)
- **Giá:** dùng đúng số người dùng đưa: giá gốc 55.000đ, -68%, còn 17.500đ. Lưu ý: 55.000đ giảm 68% thực ra ≈ 17.600đ (giảm 17.500đ là ≈ 68,2%); không tự sửa số, chỉ ghi lại để người dùng biết.
- **Bỏ các cảnh cận chi tiết** (cây thông, hạt châu, ngôi sao, tuyết, chữ Merry Christmas) và lời tả chúng. Thay bằng **ốp xoay 3D**: `photo` có thêm `ry` (độ, đặt trong `keys` để quay; 360 = một vòng), `spin`, `sway`, `glint`, `thick` (adui.js). Dùng CSS `perspective` + `rotateY` thật (phối cảnh hình thang, không chỉ co sx), 10 lớp ảnh tối dần lùi sau làm gờ dày, bóng đổ co theo |cos|, dải sáng lướt theo góc xoay. Ảnh chỉ có mặt lưng nên quá 90° vẫn hiện mặt trước (kiểu xoay đồng xu), không lật gương chữ, không bịa mặt trong. Ở góc chính diện ảnh giữ nguyên màu (không lọc màu, dải sáng tắt).
- **Khối mới:** `adprice` (giá cũ gạch đỏ chạy dần, nhãn -68% bật, giá mới to, chữ "đ" đỏ; `compact` một hàng; `dark`) và `cartcue` (giỏ hàng + mũi tên nhảy xuống) trong adui.js, CSS trong page.html. Phụ đề khổ toàn màn có thêm `word-spacing` cho dễ đọc (trước đó chữ dính nhau).
- **Giọng:** thử Puck, Leda, Aoede, Laomedeia, Achird bằng tts.py. Chỉ dẫn phong cách đặt đầu văn bản ("Đọc tự nhiên, vui tươi, như người bán hàng livestream TikTok:") **bị đọc thành tiếng** (chép lời bằng Gemini 3.8 Flash xác nhận) → bỏ, tts.py không có trường chỉ dẫn riêng. Máy không nghe được chất giọng nên nhờ Gemini chấm (tự nhiên/vui tươi/phát âm): Leda cao nhất; chọn bản Leda đọc đúng "nhé", ngắt nghỉ rõ giữa các câu. **Tốc độ gốc 1,0x** (13,8 giây, đã đủ nhanh; không retime).
- **Phụ đề:** align.py chạy trên bản chữ số đọc thành chữ, rồi đổi hiển thị ba dòng giá sang số; dời đầu 3 câu về điểm giọng cất lên (silencedetect).
- **Âm thanh:** vẫn `music.synth` chill 100 bpm, không sfx; chuẩn hóa −14 LUFS như vòng 1.

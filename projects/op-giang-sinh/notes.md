# Ghi chú đoàn phim: op-giang-sinh

- **Xóa nền:** `cutout.py` cũ chỉ làm nền trắng (colour-to-alpha): chạy thử trên ảnh nền đen thì nền đen vẫn còn, còn màu xanh nhạt sẽ bị làm trong suốt nếu đổi nền sang trắng. Đã thêm chế độ `--dark [--holes]` vào `studio/tools/cutout.py` (tùy chọn mới, chế độ cũ giữ nguyên): xóa vùng gần đen nối với mép ảnh và lỗ camera kín, viền mềm khử viền đen, **không đổi màu sản phẩm** (đã soát bằng mắt trên nền sáng và nền tối: xanh giữ nguyên, ví dụ điểm (177,214,238)).
- **Engine:** (1) `lib3d.js`: phụ đề vẽ sau cùng, trước đó ảnh sản phẩm (`photo`) nằm đè lên phụ đề. Phim cũ chỉ được lợi (phụ đề luôn nổi). (2) `adui.js`: `txt` có thêm `halo` (quầng trắng sau chữ) để chữ đen đọc rõ trên ảnh cận; README cập nhật.
- **Không đặt chữ "QUẢNG CÁO MINH HỌA":** thẻ phong cách chỉ bắt buộc khi sản phẩm hư cấu; đây là ảnh sản phẩm thật của người dùng. Người dùng muốn có thì thêm `"watermark"` vào scene.json.
- **Không tiếng hiệu ứng** (whoosh, pop, tap): không có `sfx` nào. Nhạc `music.synth` mood `chill` 100 bpm (ít trống, hi-hat rất nhỏ) thay cho `hype` để tránh tiếng "sẹt sẹt" và hợp không khí Noel sang trọng; nhạc nhỏ hơn giọng khoảng 9 dB.
- **Giọng:** Bodi, tăng 1,2x (retime.py). Bốn câu phụ đề được dời điểm bắt đầu về lúc giọng thật sự cất lên (align.py đặt ở đầu khoảng lặng, sớm 0,3–0,6 giây).
- **Âm lượng:** chuẩn hóa −14 LUFS, đỉnh −1,2 dBFS (loudnorm 2 lượt, chỉ chép lại hình).
- Màu phụ đề từ khóa vẫn là vàng mặc định của engine (chưa có tùy chọn đổi sang đỏ cho theme mini).
- Chạy lại: `cd studio/engine3d && node render3d.mjs ../../projects/op-giang-sinh/scene.json` (~1 phút), rồi chuẩn hóa âm lượng như trên.

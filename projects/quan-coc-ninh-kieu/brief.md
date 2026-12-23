# Quán Cóc · Ninh Kiều, Cần Thơ

- **Chủ đề:** video giới thiệu vị trí Quán Cóc (Ninh Kiều, Cần Thơ): quán ở đâu, đi tới đâu mất bao lâu.
- **Phong cách:** `bds-geo` (BĐS · Vệ tinh Geolayers): vệ tinh sáng, zoom nhòe hướng tâm, ranh giới hành chính neon xanh lá vẽ dần, phường vàng gạch chéo, ghim trắng chấm đỏ "Vị trí", bán kính radar vàng, nhãn đỏ tiện ích, mũi tên khúc trắng ghi km, quốc lộ cyan, khoanh vùng vàng ở cuối.
- **Khung hình / độ dài:** 9:16 TikTok, đề xuất 40-45 giây (lời đọc khoảng 28-30 giây ở 1,2x, còn lại là cảnh hình).
- **Giọng:** Gemini Bodi, tăng tốc 1,2x (lessons.md). Nhạc nền tự sáng tác (`studio/tools/music.py`), **không tiếng hiệu ứng** (whoosh, pop).
- **Cổng duyệt:** kịch bản (đang chờ), sau đó animatic.

## Hiểu yêu cầu
- Người dùng: "Link vị trí [maps.app.goo.gl, bị chặn]. Làm video giới thiệu về Quán Cóc, tìm ảnh trên các phương tiện".
- Bổ sung: Plus Code "2QPP+WQ Ninh Kiều, Cần Thơ" -> 10.0373125, 105.7869375 (ô ~14 m). Link rút gọn không mở được nên vị trí dựa hoàn toàn vào Plus Code.
- Hai câu hỏi người dùng để trống, đoàn phim tự giả định:
  - (a) Ảnh: tự tìm ảnh giấy phép tự do (Wikimedia, `commons.py`) quanh khu vực, không có thì chỉ dùng vệ tinh. KHÔNG dùng ảnh Facebook, Google Maps, báo. (Commons API đang báo 429 nên chưa có ảnh nào; bản dựng mặc định chỉ vệ tinh.)
  - (b) Nội dung: chỉ vị trí, đường đi, tiện ích xung quanh. KHÔNG bịa món, giá, giờ mở cửa.
- **Bắt buộc có:** vị trí đúng Plus Code, 5 điểm mốc kèm km/phút (ước tính OSRM), kết kêu gọi lưu vị trí.
- **Không được có:** món ăn, giá, giờ mở cửa, đánh giá chất lượng, ảnh không rõ giấy phép.

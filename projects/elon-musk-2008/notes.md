# Ghi chú dựng (đạo diễn, 16/11/2026)
- scene.json sinh bằng `build_scene.py` (LEAD 0,2 s; 15 shot: 14 câu + 1,9 s khung kết "DÁM THỬ THÊM MỘT LẦN"). Tổng 58,9 s.
- Phụ đề: giữ mặc định gói ty-phu (phụ đề y 1500, từ khóa vàng) theo SCENE_FORMAT/thẻ mục Đề xuất 2. Muốn tắt như video mẫu: bỏ `captions` trong build_scene.py.
- Không sfx: `boom`/`rocket` của gói là nhiễu trắng lọc (lessons: không "sẹt sẹt").
- Nhạc: `music.py --mood cinematic --rise 37.72` (thêm mood mới, chỉ sin/răng cưa, không nhiễu). Trộn: sidechain theo giọng, nhạc tăng từ 37,7 s, loudnorm −14 LUFS.
- Engine: thêm đạo cụ `box`, `labelBox`, `orbitTry`, `stages`, `cashChart`, `money` (lib/props.mjs); headline nhận "\n" ép xuống dòng (lib/typhu.mjs). Không đổi hành vi cũ.
- Ảnh câu 11 (Falcon 1 Flight 4 liftoff) chỉ có bản 640×480, hơi mềm khi phóng; giấy phép GFDL ghi rõ trên ảnh.
- Thumbnail: khung 9,6 s (ảnh Musk 7/11/2008 + 869 tỷ USD theo Forbes 1/11/2026), bỏ phụ đề.

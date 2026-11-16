# Ghi chú dựng (đạo diễn, 16/11/2026)
- Chọn "ford" = Henry Ford (phong cách tỉ phú/doanh nhân). Không nêu tài sản (không có ước tính có ngày đáng tin), không câu trích của Ford (nhiều câu nổi tiếng là giai thoại).
- Giọng Bodi bản gốc 66,8 s; tempo 1,2 theo lessons → 55,7 s, cộng khung kết ≈ 58 s.
- scene.json sinh bằng `build_scene.py` (LEAD 0,2 s; 16 shot: 15 câu + 2,0 s khung kết "DÁM THỬ LẦN THỨ BA"). Tổng 57,71 s, render 44,5 s máy.
- Engine: thêm đạo cụ `oldCar` (xe đời đầu nhìn ngang, minh họa chung, không phải mẫu xe cụ thể), `carGrid`, `stampText`, `conveyor`, `clock` (lib/props.mjs); `labelBox` nhận `strike` 0..1 (gạch đỏ). Không đổi hành vi cũ. Lý do: các khoảnh khắc "≈20 xe rồi giải thể", "ba công ty", "12 giờ → 93 phút", "260 USD" không có ảnh tự do.
- Không sfx. Nhạc: `music.py --mood cinematic --dur 57.71 --rise 32.8 --seed 3` (dâng từ câu Model T). Trộn: nhạc ×0,30, sidechain theo giọng, loudnorm 2 lượt (đích −14, đỉnh −1,5) → −15,3 LUFS, đỉnh −1,0 dBFS. Dải >8 kHz của nhạc −53,8 LUFS: không tiếng xì.
- Render: `node render.mjs scene.json --name raw` (giọng) rồi ffmpeg trộn nhạc ra output/final.mp4.
- Thumbnail: khung 6,0 s (Ford với Model T thứ 10 triệu, 4/6/1924 + "HƠN 15 TRIỆU"), bỏ phụ đề.

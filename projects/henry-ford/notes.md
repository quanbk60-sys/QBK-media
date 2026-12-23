# Ghi chú dựng (đạo diễn, 16/11/2026)
- Chọn "ford" = Henry Ford (phong cách tỉ phú/doanh nhân). Không nêu tài sản (không có ước tính có ngày đáng tin), không câu trích của Ford (nhiều câu nổi tiếng là giai thoại).
- Giọng Bodi bản gốc 66,8 s; tempo 1,2 theo lessons → 55,7 s, cộng khung kết ≈ 58 s.
- scene.json sinh bằng `build_scene.py` (LEAD 0,2 s; 16 shot: 15 câu + 2,0 s khung kết "DÁM THỬ LẦN THỨ BA"). Tổng 57,71 s, render 44,5 s máy.
- Engine: thêm đạo cụ `oldCar` (xe đời đầu nhìn ngang, minh họa chung, không phải mẫu xe cụ thể), `carGrid`, `stampText`, `conveyor`, `clock` (lib/props.mjs); `labelBox` nhận `strike` 0..1 (gạch đỏ). Không đổi hành vi cũ. Lý do: các khoảnh khắc "≈20 xe rồi giải thể", "ba công ty", "12 giờ → 93 phút", "260 USD" không có ảnh tự do.
- Không sfx. Nhạc: `music.py --mood cinematic --dur 57.71 --rise 32.8 --seed 3` (dâng từ câu Model T). Trộn: nhạc ×0,30, sidechain theo giọng, loudnorm 2 lượt (đích −14, đỉnh −1,5) → −15,3 LUFS, đỉnh −1,0 dBFS. Dải >8 kHz của nhạc −53,8 LUFS: không tiếng xì.
- Render: `node render.mjs scene.json --name raw` (giọng) rồi ffmpeg trộn nhạc ra output/final.mp4.
- Thumbnail: khung 6,0 s (Ford với Model T thứ 10 triệu, 4/6/1924 + "HƠN 15 TRIỆU"), bỏ phụ đề.

# Vòng 2 (16/11/2026): theo cuộc đời Henry Ford
- Góp ý: "Bỏ kịch bản là mấy lần thất bại đi. Cứ đi theo cuộc đời ông". Viết lại 29 câu theo trình tự thời gian; độ dài vừa nội dung (146,6 s, người dùng cho 90–150 s).
- Giọng Bodi gốc 173,3 s → tempo 1,2 → 144,4 s. LEAD 0,2 s, khung kết 2,2 s.
- Hình: 28 ảnh Commons; chỉ câu 4 (Edison Illuminating Co.) là thẻ chữ Minh họa vì không có ảnh tự do. Bỏ hết cảnh vẽ đạo cụ của vòng 1.
- Upload.wikimedia.org báo 429 với ảnh gốc: tải bản thumb 960px (kích thước chuẩn) chậm từng ảnh thì qua.
- Bưu thiếp River Rouge (Tichnor) có dấu "OFFICE FILE": cắt bằng ffmpeg ra `river-rouge-postcard-crop.jpg` (chỉ cắt khung, không sửa nội dung).
- Nhạc: `music.py audio/music.wav --dur 146.6 --mood cinematic --rise 59.6 --seed 5 --bpm 72` (dâng từ câu Model T). Trộn bằng `mix.sh` (nhạc ×0,30, sidechain, loudnorm 2 lượt) → −15,0 LUFS.
- Render: `node render.mjs scene.json --name raw` (khoảng 127 s máy) rồi `./mix.sh`.

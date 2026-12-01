# Ghi chú họa sĩ: đồ vật 3D cho esp32-robot-3d

Đồ vật mới trong `studio/engine3d`: `qbkrobo`, `esp32board`, `drone`, `house`, `relay`, `thermo`, `phone`, `router`, `packet`, `wave`, `obstacle`, `facebox`. Tham số: bảng trong `studio/engine3d/README.md`. Ảnh thử: `output/test/` (robo-1..3, robo-drive, p-01..p-14). Cảnh thử: `test-art.json` (robot), `test-art-props.json` (các đồ vật khác); render `node render3d.mjs ... --fps 1 --name test`.

## Đã làm khác / cần biết
- Port hình học robot nguyên văn từ mach-noi-3d.html (mm, co 0,01 thành mét). Dây vẫn dựng từ chân thật; khi `explode` > 0 dây mờ dần rồi ẩn (không bám theo linh kiện).
- Camera nên lùi xa: robot dài 1 m, ở fov 32 cần cách ~4 m để thấy trọn trong khung 9:16.
- Đèn Edison trên nóc có PointLight nhỏ (`lamps`).
- `facebox`, `house` dùng khối đơn giản (không bịa thương hiệu). Chữ trên đồ vật chỉ là tên chung (ESP32-S3-WROOM-1, MX1508, SRD-05VDC-SL-C).
- Gói tin `packet`: dùng `from`/`to` thế giới, nên đặt `at` = [0,0,0].

## Toạ độ tâm module `qbkrobo` (mét, khi `at` = [0,0,0], scale 1, chưa explode; x ra trước mặt TFT, z âm = vách có MX1508)
Cộng `at`, nhân `scale` (với `scale` thì nhân cả toạ độ này). Khi explode, cộng thêm độ dời trong `EXP` (robo3d.js): nhãn nên chỉ gắn lúc explode 0, hoặc nâng y thêm explode*0,26 và dời theo bảng EXP.
| id (tên gọi chấp nhận) | x | y | z |
|---|---|---|---|
| esp (esp32, board) | 0.10 | 0.86 | 0.00 |
| perf (đế nóc) | 0.12 | 0.78 | 0.00 |
| cam (camera, ov3660) | 0.51 | 0.90 | 0.00 |
| irtx | 0.39 | 0.86 | -0.23 |
| irrx | -0.14 | 0.75 | -0.23 |
| touch | -0.14 | 0.73 | 0.23 |
| mic (inmp441) | 0.37 | 0.83 | 0.23 |
| lamp1 / lamp2 (đèn) | -0.29 / -0.37 | 0.74 / 0.72 | 0.00 |
| tft (màn, mặt) | 0.49 | 0.62 | 0.00 |
| tof (tof050c) | 0.51 | 0.15 | 0.00 |
| sht (sht31) | 0.51 | 0.15 | -0.21 |
| bus (thanh nguồn) | -0.37 | 0.33 | -0.31 |
| mx (mx1508) | -0.08 | 0.47 | -0.31 |
| cap1 / cap2 (tụ) | -0.21 / 0.11 | 0.56 / 0.31 | -0.26 / 0.26 |
| amp (max98357a) | 0.01 | 0.23 | 0.33 |
| spk (loa) | -0.17 | 0.47 | 0.28 |
| chg (mạch sạc) | -0.50 | 0.33 | -0.06 |
| sw (công tắc) | -0.51 | 0.44 | 0.09 |
| bat1 / bat2 (pin) | -0.10 | 0.20 | 0.11 / -0.11 |
| motor1 / motor2 (n20) | 0.22 | 0.37 | 0.19 / -0.19 |
`highlight` nhận cả nhóm: `ir`, `pin`/`battery`, `motor`, `lamp`, `cap`.

## Ghi chú đạo diễn kiêm dựng phim (30/11/2026)
Dựng bằng `build_scene3d.py` -> `scene3d.json` (33 shot, 73,22 s, layout full 1080×1920, 30 fps). Ranh giới shot đặt ở đầu cụm lời đọc (captions-audio.json + lead 0,15 s).

Đã làm khác gợi ý / sửa engine (đều chỉ tác động layout `full`, chưa phim cũ nào dùng full nên không hỏng phim cũ):
- **Chữ ở layout full** (`page.html`, `lib3d.js`): cỡ chữ trước đây nhân theo chiều cao 1920 nên phụ đề 138 px và nằm sát đáy (vùng giao diện TikTok). Thêm đơn vị `--u` = 1100 px cho full, phụ đề nâng lên 25,5% từ đáy (khoảng y 1330–1420), nhãn to hơn (50 px), nhãn bật lên (scale) khi xuất hiện, có `hot: true` (nhãn vàng) cho ý chính. Nhãn tự đẩy vào vùng an toàn (lề trái 40 px, không vượt 84% chiều ngang để chừa cột nút bên phải), mũi nhọn vẫn chỉ đúng điểm 3D. Tiêu đề mặc định y = 170 px.
- **Gói tin `packet`** (`props3d.js`): khối vàng phát sáng cũ khó đọc trên nền sáng (glow cộng màu bị chìm). Đổi thành phong bì (sprite luôn quay mặt về camera, không bị vật che) + vệt chấm phía sau.
- **Sóng `wave`**: vòng dày hơn (tham số `thick`, mặc định 0,07) + quầng mờ, không bị tone-map làm nhạt.
- **`drive`**: kiểm tra hình học: offset dương làm mặt trên xích chạy về trước, mặt dưới chạy lùi, bánh quay đúng chiều; khớp khi dời `at` 0,54 m/s với drive 0,45 (1 ≈ 1,2 m/s). Không cần sửa.
- Bo ESP32 dựng **dọc khung** (xoay 90°, anten ở trên) cho hợp 9:16; nhãn thông số gắn đúng chỗ: chip (2 nhân · 240 MHz, 16 MB flash, 8 MB PSRAM), anten (WiFi 2,4 GHz, Bluetooth 5 + sóng), hàng chân (45 GPIO).
- Mở màn: hook là bo ESP32 cận cảnh + tiêu đề "ESP32 / Chỉ một bo mạch" (0–2 s), rồi lướt ra robot + drone + nhà; "Cùng mổ xẻ nhé" = robot **tách linh kiện** (explode), sau đó đoạn "lắp thử" cho robot **ráp lại** (explode 1 -> 0).
- Pin 18650: highlight + explode 0,7 để thấy hai viên pin bên trong.
- Nhà thông minh: đặt ESP32 + rơ-le trên bệ gỗ trước nhà (để không rơi vào vùng phụ đề), đèn bật-tắt-bật theo LED rơ-le, cảnh "dusk" cho thấy rõ đèn.
- Camera: dùng camera bo DVP của chính robot (module cam có trong mô hình), nhãn chỉ ghi "Cổng camera DVP", không ghi tên cảm biến vì sources.md không có.
- ESP-NOW: ba bo xếp tam giác dọc màn, phong bì bay giữa các bo; shot "không cần router" có router bị gạch chéo.
- Kết: robot lắc qua lại (không có tay để vẫy) + mặt vui -> mặt tim, drone và nhà phía sau, tiêu đề "Lắp con nào trước? / Bình luận cho mình nhé".
- SFX tổng hợp (pop, whoosh, tap, chime, wind, thud, crack) gain 0,09–0,22, nhỏ hơn giọng; pop đặt sớm ~0,15 s trước nhãn.
- Render song song 3 đoạn (cắt ở mốc khung 24,6 s và 47,6 s), ghép video bằng concat, âm thanh ghép từ wav từng đoạn rồi mã hoá AAC một lần.

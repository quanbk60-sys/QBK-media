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

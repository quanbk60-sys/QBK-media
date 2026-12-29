# Ghi chú dựng Đi nhờ
- Hình 2D vector bằng @napi-rs/canvas của studio/engine: `dung/fig.js` (xe, người, tóc, tay dài, bóng cao), `dung/scenes.js` (đồi mộ, mưa, đường, 7 cảnh), `dung/render.mjs` (still / seg / marks). Khoảng 0,1 giây mỗi khung, cả phim 1080p vài phút trên 4 nhân.
- Phiếu ghi trời xám chì, mưa, không cam nên không dùng nền hoàng hôn của silhouette-rhythm, chỉ giữ bóng đen trên nền sáng.
- Chân dài ra, tay, tóc, thân đều là hàm liên tục theo thời gian chung (legL, armK, fingK, hairK, grow), qua chỗ cắt cảnh vẫn liền cỡ.
- Giọng: `audio/thu/ke_Aoede_p5` (kể và Lan, một lượt), `be_Autonoe_q1` (cô bé, một lượt), `me_Gacrux_q1`. Máy gemini-3.8-flash-lite-tts. Riêng tiếng cười khúc khích dùng gemini-3.8-flash-tts vì bản lite đã hết 100 lượt trong ngày.
- Chạy lại: `tools/timeline.py` → `tools/mix.py` → `sh tools/render.sh 1080 out/phim.mp4` → `tools/soat.py <mp4>`. Cần venv của lemo-opuscar thêm scipy, soundfile. Phông dung/fonts/BVN.ttf là Be Vietnam Pro Medium (OFL).

# Ghi chú dựng (bản viết lại 25/12/2026)
- Một quả địa cầu duy nhất, các mảng ảnh nét chồng dần theo độ cao (lemo/main.js, PT). Bóng núi nướng sẵn trong ảnh, nên mỗi khung chỉ mất ~0,8 giây.
- Máy quay: camera.js, khóa thưa, làm mượt Gauss; đo bằng tools/do-muot.mjs, đo video thật bằng tools/do-giat.py.
- Giọng: giữ bản cũ, tách câu bằng tools/align2 (voice/align2.json), thu lại một câu Congo/Réunion, nới khoảng nghỉ ở chặng bay xa (tools/relay.py, `warp`).
- Tuyến biển dò đường trên mặt nước thật (tools/routes.py). Ảnh nền không commit: tạo lại bằng tools/fetch.py rồi tools/prep.py (world 00..31 và từng vùng), khoảng 2 phút, tối đa 2 tiến trình prep cùng lúc vì tốn bộ nhớ.
- Phong cách dựng theo Lemo-Opuscar của Lemomo (LemoLab), github.com/lemomo-ai/lemo-opuscar. Phông Barlow Condensed (OFL).

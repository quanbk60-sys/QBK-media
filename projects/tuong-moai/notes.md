# Ghi chú dựng
- Thứ tự: tts.py -> atempo 1.04 -> asr.py (nghe lại) -> align2.py -> photos.py -> build_scene.py -> render.mjs --name raw -> mix.sh.
- TTS bỏ mất hai câu ở 2 trong 3 lần thu ("Vậy bằng chứng đâu? Đây là đảo Phục Sinh..."); align.py không phát hiện. Luôn chạy asr.py đối chiếu.
- Engine: phần tử `sketch` mới trong typhu.mjs, hàm vẽ nằm ở scene.sketches (sketch.mjs).
- Wikimedia trả 429, Retry-After 10: dl.py tải mỗi lượt cách 15 giây.

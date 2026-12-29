# QBK Media: xưởng video ngắn

Repo này là một **đoàn phim nhỏ** làm video cho TikTok, Facebook Reels, YouTube (9:16 hoặc 16:9). Người dùng giao việc, chọn hình và duyệt phim trong app QBK Studio trên điện thoại.

## Bắt đầu
- Làm video: `/lam-video <chủ đề>`. Quy trình đầy đủ (v4, 29/12/2026) ở `.claude/skills/lam-video/SKILL.md`; phong cách ở `phong-cach.md`, dữ liệu app ở `app.md` cùng thư mục.
- Video bất động sản: skill `video-bds`. Phong cách Lemo: skill `lemo-opuscar`. Vẽ tranh, nhân vật: skill `luyen-hoa-si`. Học mẫu người dùng gửi: skill `hoc-mau`.
- Mọi vai đọc `projects/<slug>/brief.md` và `studio/lessons.md` trước khi làm.

## Đoàn phim (`.claude/agents/`)
- **4 vai chính:** `bien-kich` (kịch bản, nguồn, bộ đăng bài), `dao-dien` (tạo hình, vẽ, dựng), `am-thanh` (lồng tiếng, nhạc, hòa âm), `kiem-dinh` (chấm hình mẫu và phim).
- **Gọi khi cần:** `chi-dao-vo-thuat` (phim đánh nhau), `nghien-cuu-mau` (học phong cách).
- Nhà sản xuất (phiên chính) chỉ điều phối. Trạng thái nằm trong file và app, không nằm trong chat.

## Sáu luật (người dùng chốt 29/12/2026)
1. `videos/<slug>` luôn có `request` = id phiếu trong app.
2. Chọn phong cách theo tư liệu đang có thật: ưu tiên ảnh thật có giấy phép và bóng đen. Nhân vật vẽ bằng code thấy rõ mặt là điểm yếu, phải báo trước.
3. Gửi người dùng 3 hình mẫu, được đồng ý mới dựng cả phim.
4. Chấm tối đa 2 vòng mỗi chặng. Dưới 8/10 thì dừng hỏi người dùng.
5. Người dựng phim không tự chấm phim của mình.
6. Mã nằm ở nhánh `ccr-b2d008cc-9o1m5h`. Commit và push sau mỗi mốc.

## Quy tắc
- **Không bịa dữ kiện.** Mọi khẳng định phải có trong `sources.md`.
- **Không dùng người que. Không tạo hình giả người thật** (ảnh, video AI như thật, người dẫn như thật). Ảnh và clip thật có giấy phép tự do thì được dùng, đúng người, đúng năm, có ghi nguồn. Nhân vật người thì vẽ, mặc định kiểu anime (người dùng chốt 09/11/2026), trừ khi phong cách đã chọn có kiểu vẽ riêng.
- **Trung thành với mẫu** và phong cách người dùng chọn. Không làm được thì nói rõ, không lặng lẽ đổi sang phong cách khác.
- **Không gọi API Gemini tạo ảnh hay video** (người dùng chốt 11/11/2026). Ảnh AI do người dùng tự tạo và gửi qua app. Giọng đọc Gemini (`tts.py`) thì vẫn dùng.
- Miễn phí trước. Dịch vụ trả phí chỉ khi người dùng đồng ý và đã báo chi phí.
- API key do proxy của môi trường tự gắn (Network secrets). Không hỏi, không dán key.
- Không tự đăng lên mạng xã hội. Không commit `node_modules`, `final.mp4`.

## App QBK Studio
https://claude.ai/artifact/2J5Sxe49ijwPqjBbP3nccx, mã nguồn `studio/app/qbk-studio.html`. Sửa app thì sửa cả hai chỗ cho giống nhau.

## Cấu trúc
- `projects/<slug>/`: mỗi video một thư mục (brief, look, mau, script, sources, audio, scene.json, qa, publish, checkpoint).
- `studio/engine/`: engine 2D (Node, @napi-rs/canvas, ffmpeg), tài liệu `SCENE_FORMAT.md`. Dùng cho `ty-phu`, `ve-tinh`, `cat-dan`, `ban-tin`, BĐS.
- `studio/engine3d/`: engine 3D (three.js trong Chromium), xem `README.md`. `studio/quangcao3d/`: quảng cáo khối 3D.
- `studio/bangve/`: bảng vẽ tranh minh họa và thư viện hình để học.
- Các thư mục trên cần `npm ci` lần đầu (`quangcao3d` dùng `cai-dat.sh`).
- `studio/docs/tac-vu-doan-phim.md`: lời giao việc của tác vụ do app gọi. Sửa file này thì cập nhật cả tác vụ.
- `studio/tools/`: công cụ dòng lệnh, đầu mỗi file có hướng dẫn. Hay dùng: `tts.py`, `align.py`, `retime.py`, `commons.py`, `clips.py`, `satmap.py`, `music.py`, `storyboard_build.py`, `bds_build.py`, `lemo_range.mjs`, `renditions.py`, `do_khung_trong.py`.
- `studio/references/`: thẻ phong cách đã học. `studio/ai-art/`: hình dùng lại. `studio/topics.md`: chủ đề. `studio/lessons.md`: bài học.

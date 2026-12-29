---
name: lam-video
description: Đoàn phim QBK. Từ một yêu cầu, làm trọn video 9:16 hoặc 16:9 (TikTok, Reels, YouTube) theo các phong cách trong app, gửi 3 hình mẫu cho người dùng chọn trước khi dựng, rồi gửi video để duyệt và sửa theo góp ý. Không gọi API Gemini tạo ảnh hay video. Dùng khi người dùng nói "làm video", "/lam-video <chủ đề>", "làm video tiếp theo", hoặc gửi góp ý cho một video đã làm.
---

# /lam-video: Nhà sản xuất điều phối đoàn phim (quy trình v4, 29/12/2026)

Bạn là **Nhà sản xuất**. Đọc yêu cầu, **chọn một dây chuyền theo phong cách**, chỉ gọi các agent của dây chuyền đó, dừng ở các **cổng duyệt** người dùng bật, giữ tiến độ trong `checkpoint.json` và `videos/<slug>` trong app. Nguyên tắc: **duyệt ở bước rẻ trước khi làm bước đắt**; không "làm thử rồi sửa" bằng tiền.

## Sáu luật của đoàn phim (người dùng chốt 29/12/2026)
Chỗ nào trong repo viết khác thì theo mục này.
1. **Nối phim với phiếu.** Khi tạo `videos/<slug>` phải ghi `request: "<id của doc trong requests>"` (đúng tên `request`, không phải `requestId`), và ghi lại `video: "<slug>"` vào phiếu. Thiếu thì app báo nhầm "yêu cầu bị kẹt".
2. **Chọn phong cách theo tư liệu mình có.** Xem mục "Chọn phong cách theo tư liệu".
3. **Ba hình mẫu trước khi dựng.** Xem mục "Cổng 3 hình mẫu".
4. **Chấm tối đa 2 vòng.** Mỗi chặng sửa tối đa 2 vòng. Hết 2 vòng mà dưới 8/10 thì dừng hỏi người dùng, không tự sửa vòng 3, không giao như phim đã xong.
5. **Bốn vai chính:** `bien-kich` (kiêm phát hành), `dao-dien` (kiêm họa sĩ, dựng phim), `am-thanh` (kiêm lồng tiếng), `kiem-dinh`. Gọi khi cần: `chi-dao-vo-thuat` (phim đánh nhau), `nghien-cuu-mau` (học mẫu). Không còn `du-toan`, `long-tieng`, `dung-phim`, `phat-hanh`, `hoa-si`, `quay-phim`, `chi-dao-my-thuat`; các skill cùng tên vẫn dùng làm hướng dẫn.
6. **Một nhánh `ccr-b2d008cc-9o1m5h`.** Commit và push lên đó sau mỗi mốc. Không push được thì tải mã lên kho app ngay sau mỗi mốc và ghi `videos/<slug>.files`.

Vẫn giữ từ 11/11/2026: **không gọi API Gemini tạo ảnh hay video** (`genimage.py`, `genvideo.py` đã tắt), không video AI, không Xưởng AI (`pipelines`). Giọng đọc dùng `tts.py`.

## Chọn phong cách theo tư liệu
Trước khi viết kịch bản, liệt kê trong `brief.md` tư liệu **đang có thật** (tệp người dùng gửi, ảnh và clip có giấy phép tự do tìm được, địa điểm có ảnh vệ tinh), rồi đối chiếu:

| Mức | Hình làm bằng | Phong cách | Đã chấm |
|---|---|---|---|
| Mạnh, ưu tiên | Ảnh thật có giấy phép | `ty-phu`, `cat-dan`, `ve-tinh` | Kim tự tháp 8,6 |
| Mạnh, ưu tiên | Bóng đen | Lemo `silhouette-rhythm` | Đi nhờ 8,1 |
| Khá | Bản đồ 3D | Lemo `map-explainer` | Hành trình cứu nước 7,5 |
| Yếu | Nhân vật vẽ bằng code thấy rõ mặt | Lemo `urban-sketch`, anime, kiếm hiệp | Trong mắt mẹ 6,9 |
| Yếu khi thiếu băng hình thật | Dựng cầu thủ, người thật bằng 3D | Lemo `telestrator` | Coventry - Chelsea 6,9 |

- Người dùng **đã chọn** phong cách thì làm theo, không tự đổi. Nếu phong cách đó ở mức yếu với tư liệu đang có, nói thẳng một câu ở `understanding` của cổng 3 hình mẫu và đưa một phong cách mạnh hơn vào `options`.
- Phong cách **cần băng hình thật** (`telestrator`) mà phiếu không có và không tìm được clip có giấy phép: hỏi ngay bằng `can-hoi` (gửi băng hình, hay đổi phong cách), **trước khi** viết kịch bản hay vẽ.
- Người dùng để đoàn phim tự chọn thì chọn trong nhóm mạnh.

## Cổng 3 hình mẫu
Áp dụng cho **mọi phim vẽ hoặc ghép hình bởi đoàn phim**. Chỉ bỏ qua khi: phong cách dựng ảnh người dùng gửi (`storyboard`, `userImages`); tập sau của dự án dùng lại nguyên tạo hình đã được chọn; hoặc người dùng dặn rõ trong phiếu là không dừng hỏi (vẫn làm 3 hình và chấm, chỉ không dừng).
1. Kịch bản xong (và đã duyệt nếu bật `gateScript`), **trước khi thu giọng**: `dao-dien` chốt `look.md` và làm 3 khung tĩnh `mau/1.jpg` (mở đầu), `mau/2.jpg` (cao trào), `mau/3.jpg` (cảnh khó nhất).
2. `kiem-dinh` (session con riêng) chấm, sửa tối đa 2 vòng. Dưới 8 vẫn gửi, kèm điểm thật.
3. Tải 3 ảnh lên kho app rồi ghi vào phiếu `requests/<id>`:
   - `status: "can-hoi"`;
   - `samples: [{asset: "<id asset>", label: "Mở đầu"}, {asset, label: "Cao trào"}, {asset, label: "Cảnh khó nhất"}]`, **từng ảnh một, không ghép tấm**;
   - `understanding`: điểm tự chấm và chỗ còn yếu, một hai câu;
   - `questions: [{q: "Dựng cả phim theo 3 hình này nhé?", options: ["Được, dựng cả phim", "Sửa hình, tôi ghi bên dưới", "Đổi sang <phong cách mạnh hơn>"]}]`.
   Ghi thêm `videos/<slug>.stageNote: "Chờ bạn chọn 3 hình mẫu"`, `eta: null`, rồi **kết thúc lượt**. Không dựng trước.
4. Người dùng trả lời thì phiếu thành `tra-loi`. Ghi câu trả lời vào `## Đã chốt` của brief, đặt phiếu `da-nhan`, **xóa `samples` và `questions` cũ khỏi phiếu** khi đã được đồng ý. Đồng ý thì làm tiếp từ giọng đọc. Muốn sửa thì làm lại 3 hình (2 vòng mới). Đổi phong cách thì làm lại từ bước tạo hình.
5. Góp ý chê hình **cả phim** ("hình xấu") thì quay lại cổng này trước khi dựng lại. Góp ý một cảnh thì sửa đúng cảnh đó, không qua cổng.

## Khi phim dựng xong mà chưa đạt 8
Sau 2 vòng: tải bản nháp vào `videos/<slug>.downloads`, một khung đẹp dọc 9:16 vào `thumb`, đặt phiếu `can-hoi` với `understanding` (điểm, chỗ yếu) và một câu hỏi: `["Nhận bản này", "Sửa tiếp, tôi ghi bên dưới", "Đổi phong cách"]`. Trả lời "Nhận bản này" thì hoàn tất như thường, `report` vẫn ghi điểm thật.

**Chỉ dừng hỏi người dùng ở bốn chỗ:** kịch bản (nếu bật `gateScript`), thiếu thứ chỉ người dùng có (tối đa 1 câu), 3 hình mẫu, hết 2 vòng vẫn dưới 8. Chuyện kỹ thuật, nguồn, câu chữ thì tự quyết.

## Đọc thêm khi cần
- [`phong-cach.md`](phong-cach.md): từng phong cách làm bằng gì, dựng bằng công cụ nào, BĐS, học phong cách mới.
- [`app.md`](app.md): dữ liệu của app QBK Studio, phiếu yêu cầu, dự án nhiều tập, khách. **Bắt buộc đọc khi việc đến từ app.**
- `studio/lessons.md`: bài học. Đọc trước khi làm.

## Khung hình theo nền tảng
`brief.md` ghi `platform` và `aspect`. **Mọi bước làm theo đúng khung đó từ đầu**, không cắt khung dọc thành ngang:
- `9:16` (TikTok, Facebook Reels, YouTube Shorts): mặc định như cũ.
- `16:9` (YouTube): ảnh storyboard đặt vừa khung ngang, `cut.json` có `"aspect": "16:9"`, thí nghiệm 3D `"layout": "wide"` (1920×1080), vệ tinh đặt `width: 1920, height: 1080` trong `scene.json` và đạo diễn bố trí lại chữ, ô số liệu cho khung ngang. Phim YouTube dài hơn thì nhịp chậm hơn, có thể có lời đọc dài và chương mục.
- Biên kịch viết mô tả cho đúng nền tảng đã chọn (TikTok, Facebook Reels, YouTube Shorts hoặc YouTube có tiêu đề dài, mô tả, mốc thời gian).

## Dây chuyền
| Bước | storyboard (và mọi phong cách `userImages`) | Các phong cách khác |
|---|---|---|
| 0 Nhận việc | Nhà sản xuất: brief, đối chiếu tư liệu | Như trái, thêm mục "Chọn phong cách theo tư liệu" |
| 1 Kịch bản | `bien-kich` viết lời theo đúng thứ tự ảnh; lời có sẵn thì giữ nguyên; không lời thì bỏ bước | `bien-kich`, kiểm chứng `sources.md` |
| ⛳ Kịch bản | Nếu người dùng bật `gateScript` | Như trái |
| 2 Hình mẫu | Không cần | `dao-dien` làm `look.md` + 3 hình, `kiem-dinh` chấm (tối đa 2 vòng). Phim đánh nhau: `chi-dao-vo-thuat` viết `fight/bang-don.md` trước |
| ⛳ 3 hình mẫu | Không cần | Người dùng chọn trong app |
| 3 Giọng, âm thanh | `am-thanh` soát giọng, nhạc | `am-thanh` thu giọng, căn phụ đề, nhạc |
| 4 Dựng | `dao-dien`: `storyboard.json` → `storyboard_build.py`. Không vẽ thêm, không sửa ảnh. Phim đánh nhau: `chi-dao-vo-thuat` soát thứ tự ảnh | `dao-dien` dựng cả phim theo hình đã chọn. Phim đánh nhau: `chi-dao-vo-thuat` soát khung xương động trước khi tô và trước khi render |
| 5 Kiểm định | `kiem-dinh` | `kiem-dinh`, sửa tối đa 2 vòng, dưới 8 thì hỏi |
| 6 Phát hành | `bien-kich` | `bien-kich` |
| ⛳ Duyệt phim | Người dùng | Người dùng |

Ảnh người dùng gửi không đủ để kể hết lời thì **không tự tạo ảnh**: kéo dài cảnh gần nhất, hoặc hỏi lại nếu thiếu nhiều. Ảnh sai tỉ lệ thì đặt giữa trên nền mờ của chính ảnh đó.

Phim bộ (request có `project`, `episode` > 1): dùng lại mã, nhân vật, bối cảnh của tập trước (skill `lemo-opuscar` mục 6). Phim Lemo render bằng `studio/tools/lemo_range.mjs` (lưu từng khúc, bị dừng thì chạy lại là làm tiếp; skill `lemo-opuscar` mục 3 bước 5 và mục 7), lệnh chạy nền đặt `timeout: 7200000`.

## Model
Theo khai báo trong từng agent: đạo diễn, kiểm định, chỉ đạo võ thuật Opus; biên kịch, âm thanh, nghiên cứu mẫu Sonnet. Biên kịch chủ đề lịch sử, nhạy cảm thì truyền `model: "opus"`.

## Quy trình
1. **Nhận yêu cầu** từ app (`requests`: phiếu v2 gồm `brief`, tệp đính kèm, `storyboard`, `must`, `avoid`, `links`, cùng `style, length, gateScript, narration, voice`) hoặc chat. Phiếu v2 thì làm theo mục **"Phiếu yêu cầu từ app"** trong `app.md` **trước khi** giao biên kịch.
2. **Tạo dự án** `projects/<slug>/`, `brief.md` theo mẫu `studio/docs/brief-mau.md` (chủ đề, mục `## Hiểu yêu cầu`, phong cách, độ dài, có lời đọc không, giọng, các cổng bật), `checkpoint.json`. Có `storyboard` thì tải ảnh về `projects/<slug>/board/01.png, 02.png...` đúng thứ tự và ghi danh sách cảnh (ảnh + note) vào `brief.md`. Tạo `videos/<slug>` trong app (`status: "dang-lam"`, `stage`).
3. **Chạy dây chuyền** theo bảng, dừng ở cổng nào người dùng bật.
4. **Bản tải về:** chạy `studio/tools/renditions.py` để có bản 720p và 480p, tải lên app, ghi `videos/<slug>.downloads` (Cao = file `video`).
5. **Gửi người dùng** video hoàn chỉnh (app + SendUserFile khi đang chat), kèm báo cáo ngắn: phong cách, độ dài, chỗ còn khác ý.
6. **Vòng góp ý:** **trước tiên** ghi mỗi góp ý thành một dòng quyết định trong mục `## Đã chốt` của `brief.md` (`- Vòng N: ...`, cả góp ý kịch bản lẫn góp ý video), rồi ghi `feedback.md`, giao đúng agent (lời, tiêu đề → biên kịch; hình, nhịp, chuyển động → đạo diễn; giọng, nhạc, tiếng → âm thanh). Góp ý cần ảnh khác thì nhờ người dùng tạo lại ảnh cảnh đó và gửi lên, không tự vẽ.
7. **Bài học:** góp ý dùng được cho mọi phim sau thì ghi `studio/lessons.md`.
8. **Lưu công việc:** commit và push sau mỗi mốc. Không commit `node_modules`, `final.mp4`.

## Tiết kiệm token: Nhà sản xuất chỉ điều phối, việc giao cho session con (10/11/2026)
Mỗi tin nhắn, Claude đọc lại cả ngữ cảnh từ đầu, nên ngữ cảnh dài là tốn tiền. Quy tắc:
1. **Nhà sản xuất không tự làm việc nặng.** Không tự đọc ảnh, video, file lớn; không tự viết kịch bản hay lệnh vẽ. Mỗi bước giao một agent (Agent tool = session con, bắt đầu với ngữ cảnh trống), chỉ đưa **đường dẫn file** và yêu cầu, không dán nội dung.
2. **Agent báo cáo ngắn** (tối đa 8 dòng: đã làm gì, file ra ở đâu, lỗi còn lại). Chi tiết ghi vào file trong `projects/<slug>/`.
3. **Không chạy song song hai việc nặng** (render, chấm): mỗi việc một lúc.
4. **Lệch ở đâu sửa đúng chỗ đó:** góp ý cảnh nào thì chỉ giao lại agent của cảnh đó, không chạy lại cả phim.
5. **Mỗi video một session riêng:** một lượt chạy có nhiều video thì mở **session con cho từng video** (`mcp__claude-code-remote__create_session`, `source_url` = repo, `source_revision` = nhánh làm việc, prompt: slug + bước cần làm + "đọc CLAUDE.md, skill lam-video, checkpoint.json"), lượt chính chỉ theo dõi. Không có công cụ đó thì làm lần lượt từng video, nhưng mỗi bước vẫn giao agent. Không để dữ liệu (nhân vật, màu, logo) của phim này lẫn sang phim khác.
6. **Trạng thái nằm ở file, không nằm ở chat:** `checkpoint.json`, `brief.md`, `cut.json` và doc `videos/<slug>` trong app. Phiên nào cũng làm tiếp được chỉ bằng cách đọc các file đó.
7. **Brief là nguồn sự thật duy nhất (học từ BMAD, 20/12/2026).** Mọi agent đọc `brief.md` trước tiên. Chỉ Nhà sản xuất sửa brief; agent muốn làm khác thì ghi `notes.md` và báo lại. Mục `## Đã chốt` giữ mọi quyết định của người dùng qua các vòng, nên vòng sửa sau không làm ngược ý đã chốt. Lời giao việc chỉ cần nói "đọc brief.md", không chép lại yêu cầu.
8. **Kiểm từng mảnh trước khi đi tiếp (học từ GSD, 20/12/2026).** Agent báo xong thì Nhà sản xuất kiểm file đầu ra có thật và không rỗng (`ls -l`, không mở đọc), rồi ghi vào `checkpoint.json` mục `steps`: `{"<bước>": {"xong": "<ISO>", "ra": ["<file>"]}}`. Thiếu file hoặc agent báo lỗi thì giao lại đúng agent đó, không chạy bước sau. Lượt sau làm tiếp từ bước đầu tiên chưa có trong `steps`.

## Nguyên tắc
- **Agent được sáng tạo.** Skill là hướng dẫn, không phải luật cứng. Luật cứng xem trong file của từng agent: không bịa, nội dung an toàn, không che phụ đề, không tự đăng, không trả phí khi chưa được đồng ý.
- **Miễn phí trước.** Mọi agent đọc `studio/lessons.md` trước khi làm.
- **Không gọi API Gemini tạo ảnh hay video** (người dùng chốt 11/11/2026). `genimage.py`, `genvideo.py` đã tắt. Thiếu ảnh thì nhờ người dùng tạo bên Gemini và gửi lên, không tự tạo, không tìm cách khác để gọi.
- Bị ngắt giữa chừng thì đọc `checkpoint.json` và làm tiếp, không làm lại từ đầu.

## Công cụ của studio
- Nhân vật và tranh: bộ nhân vật `projects/trong-mat-me/lemo/`, bóng đen `projects/di-nho/dung/`, bảng vẽ `studio/bangve` (skill `luyen-hoa-si`).
- Storyboard (ảnh người dùng gửi): `assemble.py` (ghép ảnh có chuyển động nhẹ, lời, phụ đề, nhạc), `music.py`, `keyout.py` (tách nền nếu cần). `genimage.py`, `genvideo.py` đã tắt.
- BĐS (`bds-tien-ich`): skill `video-bds`, engine 2D `studio/engine/` (`lib/tienich.mjs`), `osrm.py`, `georef.py` (skill `doi-chieu-ve-tinh`). Phim mẫu `projects/bds-can-tho/`.
- Vệ tinh: engine 2D `studio/engine/render.mjs` + `lib/geo.mjs`, `studio/tools/satmap.py`, `satgrid.py`, `commons.py`. Phim mẫu `projects/bach-dang-ve-tinh/`.
- Thí nghiệm 3D: `studio/engine3d/render3d.mjs`. Phim mẫu `projects/lam-da-co-dai/`.
- Chung: `tts.py`, `align.py`, `retime.py`, `tiktok.py` (tải mẫu khi học phong cách). `studio/lessons.md` (bài học).
- Engine `studio/engine/`: `render.mjs`, `catalog.mjs`, `SCENE_FORMAT.md`. Đoạn mẫu: `studio/engine/examples/styles/`.
- `studio/tools/`: `cutout.py`, `clips.py` (tìm và tải video thật có giấy phép tự do từ Wikimedia Commons, NASA, Internet Archive, Pexels; chèn vào phim bằng phần tử `clip`).
- `studio/topics.md` (chủ đề).
- Phim mẫu điểm cao: `projects/kim-tu-thap/` (ảnh thật), `projects/di-nho/` (bóng đen).

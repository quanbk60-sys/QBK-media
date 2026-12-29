# Phong cách: hình làm bằng gì, dựng bằng công cụ nào

Đọc đúng mục của phong cách đang làm, không cần đọc cả file. Chọn phong cách: xem "Chọn phong cách theo tư liệu" trong `SKILL.md`.

## Phong cách (học thêm qua `nghien-cuu-mau`; danh sách app hiển thị nằm ở `app/styles`)
| id | Tên trong app | Hình làm bằng | Hợp với |
|---|---|---|---|
| `storyboard` | Storyboard · ảnh của bạn | **Ảnh từng cảnh người dùng gửi** (ô `storyboard`, đúng thứ tự) + trang storyboard tổng (ô `trang-sb`, không bắt buộc). Request có `reveal`: `ve-tay` (mỗi cảnh hiện dần như đang vẽ, `drawon.py`; hợp tranh chì) hoặc `hien-thang` (ảnh hiện đủ ngay, mờ dần). **Quy trình:** biên kịch viết mỗi cảnh một đoạn lời theo chú thích trên trang storyboard, `note` của ảnh và `brief` (giữ nguyên `script` nếu người dùng gửi) → ghi `storyboard.json` (reveal, ảnh, lời, `move` theo ghi chú máy quay: Zoom in = push, Zoom out = pull, Pan = panL/panR) → `python3 studio/tools/storyboard_build.py projects/<slug>` (lồng tiếng từng cảnh nên hình đổi đúng lúc lời đổi, phụ đề, nhạc, ghép). Không vẽ thêm, không sửa nội dung ảnh. Mẫu: `projects/ve-tay-scene04/`. Request cũ có `style: "ve-tay"` = `storyboard` với `reveal: "ve-tay"` | Mọi chủ đề người dùng đã tự lên storyboard |
| `anime-tinh`, `giay-gap` | Anime · ảnh tĩnh, Bản tin giấy gấp | Như `storyboard` (`userImages: true` trong `app/styles`): ảnh người dùng gửi + khung, chữ, nhịp riêng của phong cách | Kể chuyện nhẹ; động vật, tin vui |
| `ve-tinh` | Vệ tinh · địa lý | Ảnh vệ tinh Esri + ảnh Wikimedia, engine 2D (`lib/geo.mjs`) | Địa lý, trận đánh có địa điểm, công trình |
| `thi-nghiem` | Thí nghiệm 3D · khoa học | 3D thực tế `studio/engine3d/render3d.mjs` | Khoa học đời thường, cách làm, mẹo dân gian |
| `bds-tien-ich`, `bds` | BĐS | Vệ tinh nghiêng 3D (engine 2D `lib/tienich.mjs`). **Quy trình: skill `video-bds`** | Bất động sản |
| `kien-thuc-dong-vat` | Kiến thức động vật · hoạt hình | Con vật vẽ bằng code (engine 2D) | Động vật |
| Lemo (`engine: "lemo"` trong `app/styles`) | Bóng đen, bản đồ 3D, ký họa, thủy mặc… | Vẽ bằng code, thư viện Lemo-Opuscar, theo skill `lemo-opuscar` | Truyện, lịch sử, hành trình |

Không dùng người que. Không tạo hình giả người thật; ảnh, clip thật có giấy phép thì được dùng. Nhân vật người vẽ kiểu anime, trừ khi phong cách có kiểu vẽ riêng.

## Chọn theo thể loại
| Thể loại | Phong cách |
|---|---|
| Khoa học đời thường, cách làm, mẹo dân gian, đồ vật | `thi-nghiem`: **dựng bằng `studio/engine3d/` (3D thực tế; lần đầu chạy `npm ci` trong thư mục đó)**, không dùng người que hay nét vẽ. Xem `studio/engine3d/README.md`, phim mẫu `projects/lam-da-co-dai/` |
| Chuyện có nhân vật cần cảm giác điện ảnh: kể chuyện, tâm lý, tình huống đời sống, thử thách, "điều gì xảy ra nếu…" | `dien-anh-3d`: **dựng bằng `studio/engine3d/`** với `"style": "dien-anh-3d"` (9:16 toàn màn, hậu kỳ chân thật). Nhân vật mặc định là nhân vật VRoid (`actor` có `"vrm"`, xem README mục "Nhân vật VRoid"); yêu cầu từ app có `cast` thì dựng đúng các nhân vật đó, có `standIn` mà không có `castMode: "vroid"` (gồm cả yêu cầu cũ) thì dùng khối thế vai và ghi `"standIn"` ở đầu scene3d.json. Camera dùng `shot.move` (push-in, orbit, dolly-zoom, crane-up, fly-through, follow…). Xem `studio/engine3d/README.md` mục "Điện ảnh 3D", phim mẫu `studio/engine3d/examples/dien-anh-3d-demo.json`, thẻ `studio/references/camera-code/card.md` |
| Bán hàng, giới thiệu sản phẩm, khuyến mãi theo ngày (11.11, 12.12, Tết), affiliate | `quang-cao-25d`, có **hai kiểu dựng**. (1) **Khối 3D** (`studio/quangcao3d/`, đọc README trong đó): ốp, thẻ, hộp chụp thẳng mặt; nền theo mùa `giang-sinh`, `tet` hoặc `trung-tinh`; lần sau chỉ thay ảnh, giá, lời. (2) **Đèn rọi** (`studio/engine3d/`, `"style": "quang-cao-25d"`): chai, hũ, đồ tròn, đồ mềm, ảnh chụp chéo, người dùng xin kiểu đèn rọi, hoặc máy không chạy được khối 3D (mã thoát 3). Kiểu đèn rọi: Sản phẩm là ảnh người dùng gửi (`product` + `src`, nên xóa nền bằng `studio/tools/cutout.py`) hoặc chai, hũ, hộp vẽ bằng code. Giá, voucher, lời khen sản phẩm **chỉ lấy từ người dùng**, không bịa; sản phẩm hư cấu thì để `"watermark": "QUẢNG CÁO MINH HỌA"`. Nhạc `music.synth` để hình nhảy theo phách. Xem README mục "Quảng cáo sản phẩm 2.5D", thẻ `studio/references/quang-cao-25d/card.md` |
| Mẹo hay, hướng dẫn từng bước, giới thiệu công cụ hoặc ứng dụng, kỹ năng | `chibi-dan-chuyen`: **dựng bằng `studio/engine3d/`** với `"style": "chibi-dan-chuyen"`, mọi shot có `"bg"` (cảnh phẳng, dựng nhanh). Nhân vật Bin (`presenter`) đứng dưới, đổi tư thế theo lời đọc; nội dung ở nửa trên (`window`, `card`, `chips`, `stepnum`). Phụ đề tối đa 4 từ mỗi cụm. Xem README mục "Chibi dẫn chuyện", thẻ `studio/references/chibi-dan-chuyen/card.md` |
| Tin tức, công nghệ, kinh tế, giải thích sự kiện, tiểu sử doanh nhân | `ban-tin` (bản tin vẽ tay; xem `studio/references/ai-beat-tin-tuc/card.md`, demo `projects/_demo-ban-tin/build_scene.py`) |
| Vụ án, bí ẩn có thật, lịch sử, tiền và quyền lực, thảm họa (phim tài liệu kiểu Vox, ảnh thật cắt dán, không người que) | `cat-dan`: **làm theo skill `tai-lieu-cat-dan`** (lời kể kiểu Fern, mỗi nhịp một shot, ảnh Wikimedia). Cần mạng tới upload.wikimedia.org; phim mẫu `projects/_demo-cat-dan/` |
| Địa lý, chiến trận có địa điểm thật, công trình, dự án (ảnh vệ tinh + ảnh thật, không người que) | `ve-tinh` (cần mạng tới Esri và upload.wikimedia.org; xem `studio/references/ve-tinh-anh-that/card.md`) |
Khi người dùng để tự chọn thì ưu tiên nhóm mạnh trong bảng "Chọn phong cách theo tư liệu" của SKILL.md. Người dùng đã chọn thì không đổi. Nên xen kẽ phong cách giữa các video liền nhau để kênh không đơn điệu.

Phong cách `ty-phu` (Tỉ phú · ảnh thật; tỉ phú, doanh nhân, "thất bại → thành công"): biên kịch theo cấu trúc 5 nhịp trong `studio/references/ty-phu-anh-that/card.md`, đạo diễn dựng bằng engine 2D (`"style": "ty-phu"`, mục "Phong cách tỉ phú" trong SCENE_FORMAT.md). Chỉ ảnh và clip có giấy phép tự do, đúng sự kiện và đúng năm, ghi nguồn dưới ảnh (`studio/tools/commons.py`); khoảnh khắc không có ảnh tự do thì vẽ bằng code (bóng đen, đồ vật, sơ đồ, không người que) và gắn chip "Minh họa". Đây là video tư liệu về người thật bằng ảnh thật có giấy phép, không tạo hình giả người thật.

## Video bất động sản (`bds`)
Người dùng gửi **tọa độ dự án** (lat, lon hoặc link Google Maps), **ảnh dự án** và thông tin. Không có tọa độ thật thì hỏi, không tự tìm rồi đoán: geocoder hay ra dự án khác trùng tên.
1. Tạo `projects/<slug>/`, chép ảnh vào `photos/`, viết `bds.json` theo `studio/references/vi-tri-ket-noi-bds/bds.example.json`. Tọa độ địa điểm lân cận: người dùng cho, hoặc tra web và đối chiếu tên (Photon bị chặn ở phiên cloud). Mọi số liệu dự án (diện tích, giá, pháp lý, tiện ích) phải do người dùng cung cấp hoặc có trong `sources.md`; không bịa.
2. Biên kịch viết lời đọc theo thứ tự cảnh (mở đầu → ảnh → từng địa điểm → kết), mỗi địa điểm một câu có km/phút lấy từ `routes.json` (chạy builder một lần trước với `--no-fetch` để có số). Ghi "khoảng", vì phút OSRM là xe chạy lúc đường vắng.
3. Lồng tiếng như thường. Ghi `"cue"` (số thứ tự cụm phụ đề) vào từng ảnh, địa điểm để cảnh đổi đúng câu.
4. `python3 studio/tools/bds_build.py projects/<slug>` → `node studio/engine/check_layout.mjs projects/<slug>/scene.json --sheet projects/<slug>/output/check-sheet.png` (0 lỗi) → `node studio/engine/render.mjs projects/<slug>/scene.json`.
5. Chân video luôn giữ dòng nguồn Esri, OpenStreetMap. Ảnh dự án không phải ảnh thật (phối cảnh, ảnh mẫu) thì đặt `"illustration": true`.

## Mẫu tham khảo
Người dùng gửi mẫu thì giao `nghien-cuu-mau`. Đạo diễn và dựng phim đọc thẻ trong `studio/references/` của phong cách định dùng.

Phong cách `bds` (Giới thiệu bất động sản, người dùng gửi tọa độ + ảnh dự án): điền `bds.json`, chạy `studio/tools/bds_build.py`, xem mục "Video bất động sản" bên dưới. Mọi video BĐS (`bds`, `bds-tien-ich`) theo skill `video-bds`.

## Học phong cách từ app (`styleRequests`)
1. Đổi `status` thành `"dang-hoc"`, ghi `result` ngắn ở mỗi bước (app hiện dòng này).
2. Lấy mẫu: `python3 studio/tools/tiktok.py <url> --download projects/_mau/<id>.mp4`. Nếu báo `download_error` vì mạng (máy chủ video của TikTok chưa mở), ghi `status: "loi"`, `result: "Chưa tải được video mẫu: cần mở mạng tới v16-webapp-prime.us.tiktok.com, hoặc gửi file video cho Claude trong chat"`, rồi dừng yêu cầu này.
3. Giao `nghien-cuu-mau` theo skill `hoc-mau` (kèm `name`, `note` của người dùng): viết thẻ trong `studio/references/<slug>/`, thêm gói phong cách vào `studio/engine/lib/styles.mjs` (hoặc module mới như `lib/geo.mjs` của `ve-tinh`), cập nhật `SCENE_FORMAT.md` và bảng chọn phong cách ở trên.
4. Render một đoạn thử khoảng 8 giây bằng phong cách mới để kiểm tra.
   - **Trung thành với mẫu.** Làm đúng phong cách người dùng gửi. **Không dùng người que.** **Không làm người thật** (ảnh, video người như thật, người dẫn như thật). Nhân vật người luôn **vẽ kiểu anime** (người dùng chốt 09/11/2026). Mẫu có người thật thì làm bản anime cùng bố cục, nhịp, không khí; mẫu là tranh AI thì làm phong cách `userImages: true` (người dùng tự tạo ảnh bên Gemini, gửi qua mục Ảnh storyboard), code lo khung, chữ, chuyển động. **Không gọi API Gemini.** Phần nào công cụ hiện có không làm được (ví dụ khẩu hình mượt như video AI) thì làm bản gần nhất có thể và ghi rõ, hoặc đặt `status: "loi"` kèm phương án; **không bao giờ lặng lẽ đổi sang phong cách khác**. Ví dụ đúng: `phong-canh-3d` (tranh AI anime + chuyển động code). Ví dụ **sai, không được lặp lại**: đổi mẫu sang người que khi người dùng không chọn.
   - Mẫu dùng thứ engine 2D không làm được (3D thực tế, quay thật, ảnh AI): dùng engine3d, ảnh thật Wikimedia, hoặc phong cách `userImages` (ảnh người dùng gửi) cho phần hình; giữ bố cục khung, kiểu chữ, màu, nhịp cắt, chuyển động camera. Ghi rõ phần nào còn khác mẫu trong thẻ và trong `result`.
   - Thật sự không làm được gì thì đặt `status: "loi"` (app hiện "Cần bạn xem"), **không bao giờ** đặt `"xong"` khi chưa thêm phong cách vào `app/styles`.
5. Thêm vào `app/styles.list` (doc có `full: true`, tức danh sách này là toàn bộ phong cách app hiển thị) mục `{id, name, thumb, color, note, genres, engine}`. `thumb` là id asset của một ảnh xem trước 270×480 cắt từ đoạn render thử, tải lên bằng Artifact `asset: true`. `engine` nhận `2d`, `3d`, `anh` (ảnh người dùng gửi, kèm `userImages: true`), `ve-tinh`, `bds` hoặc `bds-tien-ich` (`omni` đã bỏ): `color` là mã màu hoặc gradient CSS gợi đúng phong cách, `note` một câu mô tả. Đọc doc trước rồi ghi với `if_version`.
6. Đặt `status: "xong"`, `result` là tóm tắt ngắn (đã có gì, còn thiếu gì). Commit và push.

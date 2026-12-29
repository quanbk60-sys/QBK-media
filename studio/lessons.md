# Bài học của đoàn phim QBK

Mọi agent **đọc file này trước khi làm việc**. Nhà sản xuất thêm bài học mới sau mỗi vòng góp ý của người dùng. Mỗi dòng là một quy tắc ngắn, ghi kèm nguồn.

## Đoàn phim v4 (người dùng chốt 29/12/2026, thay mọi dòng cũ nói khác)
- **Chọn phong cách theo tư liệu có thật.** Ảnh thật có giấy phép và bóng đen đạt trên 8 điểm; nhân vật vẽ bằng code thấy rõ mặt và cảnh 3D dựng thay băng hình thật chỉ 6,9. Không có băng hình trận đấu thì đừng làm `telestrator`.
- **Gửi 3 hình mẫu trước khi dựng**, từng hình một, kèm điểm thật và chỗ yếu.
- **Chấm tối đa 2 vòng mỗi chặng.** "Trong mắt mẹ" sửa nhiều vòng mà điểm không lên theo ý người dùng. Dưới 8 thì dừng hỏi.
- **Ghi `videos/<slug>.request` = id phiếu.** Phim Chelsea - Coventry ghi nhầm thành `requestId` nên app báo "bị kẹt" dù đã làm xong.
- **Mã phim phải nằm trên GitHub.** 7 phim làm cuối tháng 12 từng chỉ nằm trong kho app vì phiên không push được, đã gom lại ngày 29/12.

## Giọng đọc
- Giọng Gemini Bodi ở tốc độ gốc **quá chậm**. Mặc định tăng tốc **1,2 lần** bằng `studio/tools/retime.py` (giữ cao độ). *(Rùa và Thỏ, góp ý của người dùng)*

## Âm thanh
- **Không dùng tiếng bút sột soạt** khi bàn tay vẽ (engine đã mặc định `scribbleGain: 0`). *(Rùa và Thỏ)*
- Tiếng `pop` không được đặt trùng đầu câu thoại quan trọng. Đặt sớm hơn khoảng 0,15 giây. *(QA Rùa và Thỏ)*

## Hình ảnh
- Bàn tay vẽ không được che phụ đề. Engine tự lật bàn tay khi vẽ ở thấp, nhưng đạo diễn vẫn nên tránh vẽ trong vùng y 1100–1470. *(QA Rùa và Thỏ)*
- Keyframe camera đầu tiên phải ghi rõ `x`, `y`. *(QA Rùa và Thỏ)*
- Đuôi bóng nghĩ hoặc bóng nói không được chạm mặt nhân vật. Đặt bóng cao và lệch hẳn khỏi đầu. *(QA Rùa và Thỏ)*
- Nhân vật và khán giả cách lề tối thiểu 40px. *(QA Rùa và Thỏ)*

- Nhân vật chibi con vật vẽ bằng code (dự án Sư Tôn Xúc Xích, đã xóa) bị người dùng chê "xấu quá", dự án bị dừng và xóa hẳn. Khi người dùng gửi ảnh nhân vật kiểu hoạt hình 3D chất lượng cao, đừng mặc định vẽ lại bằng 2D code; hỏi trước hướng làm (3D, ảnh AI có phí, hay 2D) và gửi một bản phác nhỏ trước khi làm cả bộ. *(Người dùng, 10/11/2026)*

## Nội dung
- Truyện ngụ ngôn: đọc tên tác giả theo phiên âm tiếng Việt (Ê-dốp), nói "tương truyền", không khẳng định. *(Rùa và Thỏ)*

## Phong cách vệ tinh (`ve-tinh`)
- Người dùng chọn "Vệ tinh · ảnh thật" trong app thì **không vẽ người que**. Dùng ảnh vệ tinh Esri (`studio/tools/satmap.py`) và ảnh thật Wikimedia (`studio/tools/commons.py`). Làm theo `studio/references/ve-tinh-anh-that/card.md`, mẫu `projects/bach-dang-ve-tinh/build_scene.py`. *(Người dùng, 09/11/2026)*
- Đường sông, đường tiến quân, ghim phải **dò lại trên ảnh vệ tinh** (`satgrid.py`, chồng đường lên ảnh z14) trước khi render. Bản đầu Bạch Đằng vẽ đường cắt ngang đất liền. *(Bạch Đằng ve-tinh)*
- Ảnh thật chỉ dùng khi rõ tác giả và giấy phép (CC0, PD, CC BY, CC BY-SA), ghi ngay dưới ảnh và trong publish.md. API Commons hay báo 429 thì tra trang File: bằng tìm kiếm web, tải ảnh từ upload.wikimedia.org. *(Bạch Đằng ve-tinh)*
- Vị trí không có nguồn chính xác (bãi cọc, hướng tiến quân) thì ghi "minh họa" hoặc "gần đúng" trên hình. *(Bạch Đằng ve-tinh)*
- Bản đăng: nén lại khoảng 1,65 Mbps và chuẩn hóa âm lượng về −14 LUFS (ảnh vệ tinh làm file gốc nặng 70MB). Không commit file gốc. *(Bạch Đằng ve-tinh)*
- Mô tả đăng bài không được nói quá kịch bản (ví dụ "cả ba trận đều dùng cọc" là sai). *(Bạch Đằng ve-tinh)*

## Bất động sản (`bds-tien-ich`, `bds`) (người dùng, 10/11/2026)
- **Không dùng tiếng hiệu ứng** (người dùng gọi là "sẹt sẹt", "rẹt rẹt": cả `whoosh` lẫn `pop`). Video BĐS mặc định không thuyết minh, chỉ **nhạc nền** (`studio/tools/music.py`, nhạc tự sáng tác). *(video mẫu BĐS + Giới thiệu căn hộ vòng 5, 6)*
- **Đoạn kết luôn zoom vào dự án hoặc lô đất và khoanh vùng diện tích** (vệ tinh z18, `area` phát sáng, nhãn diện tích). *(video mẫu BĐS)*
- Ảnh vệ tinh Esri có thể cũ; tìm ảnh quy hoạch, flycam trên web và **đối chiếu** trước khi dựng (skill `doi-chieu-ve-tinh`). Lô A Cần Thơ ban đầu bị gọi nhầm là "nhà phố", đối chiếu flycam mới ra là chung cư nhà ở xã hội. *(bds-can-tho)*
- Diện tích tự đo trên vệ tinh phải ghi "≈ … m²*, đo ước tính". Km, phút ghi "ước tính OSRM". *(bds-can-tho)*
- Người dùng gửi thêm ảnh hoặc video: làm theo skill `video-bds` (phân loại, dùng đúng cảnh, làm lại đúng cảnh đó). *(người dùng, 10/11/2026)*

## Phong cách tỉ phú (`ty-phu`)
- Video mẫu (TikTok 1,6 triệu lượt xem) dùng **ảnh báo chí, clip truyền hình, ảnh AI giả cảnh thật và ảnh sai năm**. QBK **không làm theo**: chỉ dùng ảnh và clip có giấy phép tự do, đúng sự kiện, đúng năm, có dòng ghi nguồn. Khoảnh khắc không có ảnh tự do thì vẽ bằng code và gắn nhãn "Minh họa". *(Học mẫu tỉ phú, 16/11/2026)*
- Tài sản tỉ phú thay đổi từng ngày: luôn ghi "theo Forbes/Bloomberg, ngày …". Câu trích của nhân vật phải có nguồn gốc (phỏng vấn, sách, ngày); không có thì bỏ. *(Học mẫu tỉ phú)*
- **Phụ đề phong cách tỉ phú trắng hết cả phim, không tô vàng từ nào.** Tiêu đề, số đếm, nhãn phía trên đã vàng, tô thêm ở phụ đề là rối. *(Người dùng, Kim tự tháp vòng 2, 28/12/2026)*
- **Máy đọc có thể bỏ mất cả câu mà không báo lỗi** (2 trong 3 lần thu phim Tượng moai thiếu đúng một đoạn, `align.py` không phát hiện). Thu xong phải chạy nhận dạng giọng nói tại chỗ rồi so với `narration.txt`: `projects/tuong-moai/asr.py`; căn phụ đề theo từ nghe được bằng `align2.py`. *(Tượng moai, 28/12/2026)*
- Nửa dưới khung không để trống: dùng phần tử `sketch` (sơ đồ code của riêng phim, `scene.sketches`), sơ đồ nào cũng ghi "Minh họa". *(Người dùng, Tượng moai)*
- Không ngắt đôi năm hay con số trong phụ đề; dòng dài thì thu nhỏ chữ. *(Kiểm định, Tượng moai)*
- Wikimedia giới hạn theo dải mạng chung (429, Retry-After 10): `projects/tuong-moai/dl.py` tải mỗi lượt cách 11 giây, xoay vòng tới khi đủ. *(Tượng moai)*
- API Commons báo 429 thì `commons.py` tự đọc wikitext thô của trang File: (`index.php?action=raw`) để lấy tác giả, ngày, giấy phép. *(Học mẫu tỉ phú)*
- Người dùng muốn **ảnh thật thay minh họa ở mọi chỗ có ảnh tự do**, kể cả khoảnh khắc thất bại (ảnh chụp webcast, ảnh tên lửa trên bệ đúng lần phóng, ghi rõ ngày chụp thật). Chỉ vẽ "Minh họa" khi thật sự không có ảnh. Video tỉ phú kể tới hiện tại dài khoảng 2 phút là được. *(Elon Musk 2008, vòng 1, 17/11/2026)*
- upload.wikimedia.org hay báo 429 với ảnh gốc và cỡ thumbnail lạ: tải thumbnail cỡ chuẩn (960, 1280 px) bằng curl, nghỉ vài giây giữa các file. *(Elon Musk 2008 vòng 2)*

## Phong cách phải khác nhau thật (người dùng, 09/11/2026)
- "Các phong cách giống hệt nhau, chỉ khác nền" là lỗi. Mỗi phong cách có ngữ pháp riêng (nét, cách tô, cách hiện hình, chuyển cảnh, phụ đề), xem SCENE_FORMAT.md, mục "Ngữ pháp phong cách". Đạo diễn còn phải đổi cả bố cục và nhịp cho hợp phong cách.
- Học mẫu thì xem **từng khung của đoạn cần học** (trích dày, 2 khung mỗi giây) trước khi dựng, rồi dựng đúng trình tự cảnh, bảng màu và kiểu chữ của mẫu. Bản quảng cáo đầu dựng theo ấn tượng chung (sân khấu tông cam) nên bị chê "khác bản mẫu quá". *(Người dùng, 16/12/2026)*
- Quảng cáo sản phẩm (`quang-cao-25d`) phải dùng **ảnh sản phẩm thật** người dùng gửi (`product` + `src`), không thay bằng đồ vẽ minh họa khi đã có ảnh. Màu sản phẩm giữ đúng như ảnh: không để đèn màu hay chỉnh màu làm ám (hộp trắng thành vàng là lỗi). *(Người dùng, 16/12/2026)*
- Học từ mẫu 3D thực tế thì dựng bằng `studio/engine3d/`, không thay bằng nét vẽ trên giấy. Video làm đá bản nét vẽ đã bị người dùng chê "khác hoàn toàn mẫu".

## Vận hành
- **Chi phí (người dùng, 11/11/2026):** chạy Claude (phiên chat, đoàn phim do app gọi) chỉ tốn **hạn mức gói** của người dùng, không phải phí; không báo nó như tiền, không đề xuất thêm "chi phí lượt chạy" vào app. **Phí thật** chỉ là dịch vụ ngoài (ảnh Gemini `genimage.py`, video Omni `genvideo.py`…); phải hỏi người dùng trước + cổng duyệt dự toán. Việc thử nghiệm làm ngay trong phiên chat, không kích hoạt tác vụ app chỉ để thử.
- **Một nhánh duy nhất: `ccr-b2d008cc-9o1m5h`** (10/11/2026). Trước đó mỗi phiên làm một nhánh riêng không gộp, phiên sau thiếu code của phiên trước (BĐS, Xưởng AI, gấp giấy) nên app làm lỗi. Mọi phiên checkout và push đúng nhánh này. Phiên không push được thì tải code mới lên app (`videos/<slug>.files`) và báo người dùng, không để mất việc.
- Nhật ký từng bước ghi vào **trường `log` của doc `videos/<slug>`**, không tạo doc riêng `<slug>.log`.
- **Tiết kiệm hạn mức:** dựng video ở session mới (do app gọi), không trong chat dài. Biên kịch dùng Sonnet (Opus cho chủ đề nhạy cảm); đạo diễn kiêm họa sĩ và dựng phim. *(Người dùng, 08/11/2026)*

- **Cảnh chuyển động tới trước (đạp xe, đi bộ, bay):** mọi chi tiết trên mặt đất phải trôi theo phối cảnh. Không để lớp nền có họa tiết đứng yên dưới vật đang chạy, nếu không vật trông như trượt trên nền (góp ý phong cách phong-canh-3d, 09/11/2026). Vật mọc trên đất cần bóng dưới gốc.
- **Nhân vật ảnh AI phải cử động đúng việc đang làm** (góp ý 09/11/2026: người đạp xe mà chân đứng yên). Ảnh AI là ảnh tĩnh: tách lớp (thân trên, xe) và vẽ phần chuyển động bằng code ở giữa (chân đạp, tay vẫy), cùng màu với ảnh. Xem `drawLegs` trong `studio/engine3d/phong-canh.mjs`, lớp `cyclist-top.png`, `cyclist-bike.png`.
- **Không đổi phong cách của mẫu sang người que** (09/11/2026: mẫu "Người thật" là người thật nói chuyện, một phiên đã thay bằng người que, người dùng rất không hài lòng). Mẫu người thật hoặc ảnh AI thì dựng bằng ảnh AI Gemini với nhân vật studio tự tạo, code lo chuyển động. Làm không đủ thì nói rõ, không lặng lẽ thay phong cách.
- **Kênh không làm người thật** (người dùng chốt 09/11/2026). Nhân vật người luôn vẽ kiểu anime, kể cả khi mẫu là người thật. Phong cách người dẫn như thật đã gỡ.
- **Phong cách động thì video phải động** (09/11/2026, video "Cô bé và chú thỏ" ra 6 ảnh tĩnh chỉ zoom/lia, người dùng không chấp nhận). Phong cảnh anime phải dựng bằng `studio/engine3d/phong-canh.mjs`: nhân vật đi trong thế giới chuyển động, tay chân cử động bằng code. Tranh AI chỉ là nguyên liệu (nền, nhân vật tách lớp), không phải từng khung hình.
- **Quy trình v3 (10/11/2026):** 4 phong cách, mỗi phong cách một dây chuyền, chỉ gọi đúng agent cần. Duyệt ở bước rẻ (kịch bản, dự toán, bản dựng thô) trước bước đắt (quay Omni). Không làm thử bằng tiền.
- **Duyệt dự toán phải kéo theo nâng trần** (09/11/2026: phim Cô bé và chú thỏ đã được duyệt 4,97 USD nhưng bị dừng ở bước Mỹ thuật vì trần ảnh cũ 1,06 USD). Ngay khi người dùng duyệt chi phí, cập nhật `studio/budget.json` theo dự toán.
- **Chat càng dài càng tốn** (video @ainativelab, 10/11/2026): Nhà sản xuất chỉ điều phối, giao từng phần cho session con, agent báo cáo ngắn, sửa đúng phần lệch, mỗi video một session.
- **Chủ đề "cách làm X" thì kịch bản là các bước làm, theo đúng khuôn video mẫu**, không phải bài giải thích (09/11/2026, "Làm penicillin bằng quả quýt": hai bản kịch bản giải thích liên miên vì sao không nên làm, người dùng chê). Khuôn của mẫu "Làm đá thời cổ đại": câu móc (thời gian, nơi chốn, điều lạ) → câu hỏi "họ làm bằng cách nào?" → **Bước 1, 2, 3, 4** (mỗi bước một hành động thấy được trên hình 3D) → kết quả bằng con số → một câu hỏi kết. Chủ đề có rủi ro (thuốc, hóa chất) thì kể cách phòng thí nghiệm hoặc người xưa đã làm, theo đúng khuôn đó; chỗ nào cần đính chính thì gói trong **một mệnh đề** ngay ở bước đó; cảnh báo an toàn **một câu** ở cuối. Không bỏ chủ đề người dùng giao, không đổi sang chủ đề "vì sao không được".

## Gấp giấy, cách làm (người dùng, 10/11/2026)
- Video gấp giấy phải **mô phỏng gấp thật bằng code** (`studio/engine3d`, đồ vật `origami`), không dùng ảnh AI minh họa "bước gấp". Lời đọc phải khớp đúng từng nếp trên hình. Vòng 1 chim giấy dùng 5 ảnh AI, các bước gấp không có thật, nên bị yêu cầu làm lại.
- Video dạy gấp: chèn khoảng lặng khoảng 1 giây sau mỗi bước (xem `projects/chim-giay-bay/pad_audio.py`), giọng 1,2x không kịp cho người xem nhìn nếp.

## Bất động sản (`bds`, phiên Giới thiệu căn hộ)
- (10/11/2026, Giới thiệu căn hộ) Video bất động sản: người dùng gửi tọa độ thì **phải có ảnh vệ tinh** (phong cách `bds`, mở đầu và kết trên bản đồ, ghim đúng tọa độ). Plus Code rút gọn (XQVM+VRH) phải giải mã theo ô gần thành phố đã nêu.
- (10/11/2026, Giới thiệu căn hộ) Ảnh thật không được chỉ lia/phóng phẳng ("chỉ là ảnh"): dùng `move` của `bdsPhoto` để ra cảm giác cảnh quay (máy tiến vào phòng, vật gần trôi nhanh hơn, ảnh ngang lia hết bề ngang, rung tay nhẹ).
- (10/11/2026, Giới thiệu căn hộ vòng 4) Cảnh trong nhà phải như **cầm máy quay đi trong nhà**, không phải lia/phóng ảnh, và **không được làm cong tường, cổng vòm**. Dùng `"cam"` (camwalk.py: chiều sâu MiDaS, máy quay ảo 3D), không dùng `move` cho ảnh nội thất.
- (10/11/2026, Giới thiệu căn hộ vòng 5) Video BĐS **không dùng tiếng hiệu ứng** (whoosh, pop: người dùng gọi là "tiếng rẹt rẹt") → `"sfx": false` trong bds.json. Máy quay nội thất kiểu gimbal: êm, không rung, không nhún (`hand` 0,15, `bob` 0), đi cong.
- (10/11/2026, Giới thiệu căn hộ vòng 6) Video căn hộ: người dùng muốn **không thuyết minh, chỉ nhạc nền** (`"narration": false`, `"music": {"generate": true}` → `studio/tools/music.py` tự sáng tác). Cảnh trong nhà phải **mượt, không rung**: camwalk mặc định `hand` 0.
- (10/11/2026, Giới thiệu căn hộ vòng 7) Người dùng muốn đoàn phim **tự tìm tiện ích** (không hỏi lại). Khi Overpass hỏng: quét OSRM `nearest` lấy tên đường/cầu/cổng trường, rồi soi ảnh vệ tinh z17 để xác nhận. Cảnh tiện ích: `poiMode: zoom` (ghim → lao xuống nhìn 3D → kéo ra). Đừng làm nhiều vòng tốn hạn mức: hỏi rõ trước khi làm việc nặng.
- **Bỏ video AI và họa sĩ, không gọi API Gemini tạo ảnh/video** (người dùng chốt 11/11/2026). Phong cách mới `storyboard`: người dùng tự tạo ảnh từng cảnh bên Gemini, tải lên app theo thứ tự (`requests.storyboard`), đoàn phim giữ nguyên ảnh, chỉ dựng (lời, phụ đề, chuyển động máy nhẹ, nhạc). Thiếu ảnh thì nhờ người dùng tạo thêm, không tự tạo. Mục Xưởng AI trong app đã gỡ.
- **Kiểm định phải chấm đẹp xấu trước khi render** (người dùng, 21/12/2026). Tập 1 "Kiếm Không Rút" ghi "kiểm định đạt" nhưng người dùng chê quá xấu: nhân vật nhỏ, nhìn nghiêng suốt, 2/3 khung trống, nền tường trơn, nét trẻ con, kiếm là thanh màu cứng. Người dùng nói "đa số mắc lỗi". Từ nay mọi phong cách vẽ bằng code qua **cổng hình mẫu** (`.claude/agents/kiem-dinh.md`): người kiểm khác người vẽ chấm 8–12 khung theo bảng, từ 8/10 mới render, chấm khắt khe, báo thật chỗ yếu.
- **Nhanh mà vẫn đẹp** (người dùng, 21/12/2026): phim Lemo 60 giây mất khoảng 40 phút (27 phút viết mã), phim 3 phút gần 2 tiếng (render ~0,9 khung/giây trên máy 4 nhân). Phim bộ dùng lại mã tập trước; phim dài chia render ra nhiều máy; không giảm khung hình hay độ phân giải để chạy nhanh.

## Cảnh đánh nhau (người dùng, 23/12/2026)
- Biên đạo hai người cùng lúc, có bảng đòn trước khi dựng. Ghép động tác quay riêng từng người thì không có qua lại.
- Đỡ xong giữ dính 4 đến 8 khung rồi tay đó trả đòn luôn. Hai người luôn trong tầm với.
- Mỗi cú đá ghi rõ bị gì chặn, chân đi trước hay sau người đỡ. Áo, dây, tóc nặng và có giới hạn.
- Khớp dáng với video mẫu chưa đủ đẹp: phải có lực dồn, nhanh chậm, đổi góc máy, khung chạm rõ.
- Xem hình động cạnh mẫu ở tốc độ thật và chậm. Gửi bản thử dưới 15 giây sớm. Lỗi tự thấy thì sửa trước khi gửi.
- **Quảng cáo sản phẩm có hai kiểu, chọn theo hàng:** ốp, thẻ, hộp chụp thẳng mặt thì dựng khối 3D (`studio/quangcao3d/`), nền theo dịp; đồ tròn, mềm, ảnh chụp chéo thì đèn rọi. Không dùng nền tuyết cho hàng không phải Giáng sinh. *(Người dùng đồng ý gộp, 24/12/2026)*
- **Loạt "Ai đã xây, bằng chứng đâu?" (ty-phu), tập 3 Stonehenge, 29/12/2026:** đá, tượng đi từ đâu tới đâu thì vẽ trên bản đồ vệ tinh có ghim và đường chạy (`projects/stonehenge/sat.py` + hàm `route` trong `sketch.mjs`), ghi "Đường minh họa". Số đếm soát bằng `hold.py` (đứng yên ít nhất 1,5 giây). API Commons hay báo 429: đọc trang Category: bằng HTML để tìm tên ảnh, tải bằng `dl.py`.
- **Tập 4 Đội quân đất nung (29/12/2026):** phiên không tải được mô hình nghe tại chỗ thì căn phụ đề bằng `align.py`, `snap.py` rồi soát từng dòng bằng `nghe-dong.py` (cắt tiếng đúng khoảng của dòng, cho máy chép lại). Nhãn "Sơ đồ minh họa" đặt dưới phụ đề, giữa khung, không đặt sát tiêu đề. Tổng các loại lớn hơn số đếm chung thì ghi rõ lý do trên hình. Tên tác giả chữ Hán cần tệp chữ riêng (`han.ttf`).

## Lưu việc dở (29/12/2026, phim Trong mắt mẹ)
- Lượt 28/12 dừng giữa chừng khi phim đã vẽ gần xong mà chưa lưu mã vào kho app, nên lượt sau phải vẽ lại từ đầu. Phiên không push được thì **tải mã, giọng, nhạc lên kho app ngay sau mỗi mốc** (đủ cảnh, trước mỗi lần chấm, trước mỗi lần render) và ghi vào `videos/<slug>.files`.
- Phong cách `urban-sketch` vẽ trên một canvas 2D: `--capture canvas` chạy khoảng 9 khung/giây trên máy 4 nhân, nên render cả phim để chấm chuyển động thay vì chỉ chấm ảnh tĩnh.

## Nhân vật vẽ bằng code phải đẹp ở mặt trước (người dùng, 29/12/2026, phim Trong mắt mẹ)
- Bản được chấm 8,1/10 vẫn bị chê "Hình xấu". Lỗi nằm ở nhân vật: mắt nhỏ trên mặt to, tóc như mũ bảo hiểm, tay và vai như ống, cổ áo như gối, vệt màu loang bẩn, viền đen dày. Người chấm đếm lỗi vỡ hình mà bỏ qua "có đẹp không". Trước khi vẽ cảnh, chốt **tờ mẫu nhân vật** (mặt ở 12 góc quay, dáng đi, bàn tay) rồi mới dựng.
- Bộ nhân vật kiểu anime dùng lại được: `projects/trong-mat-me/lemo/head.js` (mắt có mống, bóng mi, bóng tóc trên trán, tóc từng lọn), `chars.js` (thân, tay), `light.js` (nguồn sáng, tia nắng, bụi sáng từng cảnh). Xem tờ mẫu: mở trang với `?test=1`, giây 5 tới 10.
- Nền làm mềm nhẹ khi nướng, nhân vật nét rõ: tách lớp ngay mà không tốn thời gian dựng.
- **Gói code gửi lên kho app phải dưới 4 MB mỗi tệp** (25/12/2026): gói `hanh-trinh-cuu-nuoc` nặng 4,8 MB dạng văn bản nên lượt sau không đọc lại được, phải viết lại từ đầu. Bỏ ảnh nền và tệp tải lại được, chỉ gói mã, giọng thì tải riêng.
- **Phim bản đồ 3D** (`lemo-map-explainer`): dùng lại `projects/hanh-trinh-cuu-nuoc/lemo/` (địa cầu liền một khối, bóng nướng sẵn, tuyến biển dò trên mặt nước, máy quay làm mượt). Người dùng chê bản nháp ghép ảnh tĩnh là "giật quá": không gửi nháp ảnh tĩnh, gửi đoạn chuyển động thật, dựng 30 khung/giây, đo `do-muot.mjs` và `do-giat.py`. Chụp canvas 4 tiến trình đạt ~4 khung/giây.

## Phim bóng đen vẽ bằng code (Đi nhờ, 26/12/2026)
- Người lớn dần hay kéo dài: giữ giải phẫu người (vai rộng sát đầu, tay mọc từ vai, thấy cả hai tay). Uốn thân thành vòng cung đều thì người xem thấy con sâu, không thấy người. *(kiểm định vòng 1 đến 4)*
- Bóng đen chồng nhau dễ nhập thành một khối: người đi sau vẽ nhạt hơn theo màn mưa, hoặc tách ra khi tới câu quan trọng.
- Máy đọc bản lite chỉ có 100 lượt mỗi ngày. Thu cả vai trong một lượt, nghe lại cả lượt trong ngữ cảnh trước; cắt riêng câu 1 giây thì máy chép hay sai.

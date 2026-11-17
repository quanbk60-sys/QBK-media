# Mark Zuckerberg: cuộc đời 1984 – nay

- Request: `jcdpsqgeoqa91wrav5wk` (`request.json`). Phong cách: `ty-phu` (Tỉ phú · ảnh thật). 9:16, TikTok. Giọng Bodi (tempo 1,2 theo lessons). Nhạc: đoàn phim chọn (nhạc tự sáng tác `music.py --mood cinematic`). Độ dài vừa nội dung (gợi ý 120–170 s; ra khoảng 167 s). Không duyệt kịch bản trước.
- Mẫu bắt chước: `projects/henry-ford/` (vòng 2, kể theo cuộc đời) và thẻ `studio/references/ty-phu-anh-that/card.md`.

## Yêu cầu người dùng (nguyên văn)
"Làm về Mark Zuckerberg. Mở đầu nói về việc bạn lướt facebook mỗi ngày. Kết là bạn muốn video tiếp theo mình làm về nhân vật nào, để lại dưới bình luận nhé. Bỏ thang tính số năm ở dưới. Có sử dụng video."

## Hiểu yêu cầu
- **Móc:** nói thẳng với người xem về việc lướt Facebook mỗi ngày, rồi con số 3,64 tỉ người dùng ứng dụng Meta mỗi ngày (Meta, 9/2026).
- **Thân:** kể theo trình tự cuộc đời 1984 → 2026 (sinh, Harvard, Facemash, TheFacebook, Palo Alto, Yahoo, Bảng tin, ConnectU, Time, Obama 2011, Instagram, IPO, cưới, WhatsApp/Oculus, CZI, GES 2016, Harvard 2017, Cambridge Analytica, điều trần, FTC, Meta, cú giảm 2022, tài sản hôm nay).
- **Kết:** "Bạn muốn video tiếp theo mình làm về nhân vật nào? Để lại dưới bình luận nhé."
- **Bỏ thang năm:** không dùng phần tử `timeline` ở bất kỳ cảnh nào (build_scene.py có assert). Vùng số liệu chỉ dùng `counter` khi có con số.
- **Có video:** 5 cảnh là clip thật từ Wikimedia Commons, do Nhà Trắng quay (PD-USGov-POTUS): buổi hỏi đáp tại trụ sở Facebook 20/4/2011 và buổi thảo luận GES 2016 tại Stanford 24/6/2016.
- **Không được có:** câu trích "Zuckerberg nói" chưa rõ nguồn; ảnh/clip báo chí có bản quyền; ảnh AI; người que; sfx.

## Tư liệu
- Clip: `clips/clips.json` (5 đoạn, cắt từ 2 video Commons, giấy phép PD). Không có clip tự do của phiên điều trần 2018 trên Commons (chỉ có bản tin MSNBC, VOA có thể chứa cảnh của hãng tin khác) nên cảnh điều trần dùng thẻ chữ Minh họa.
- Ảnh: `photos/commons.json` (20 ảnh, CC0 / PD / CC BY / CC BY-SA, đã đọc wikitext từng trang File:).

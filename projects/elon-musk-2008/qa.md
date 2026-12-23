# QA: Elon Musk 2008 → 2026, vòng 2 (17/11/2026)

Kết luận: **ĐẠT**. Máy không nghe được chất lượng giọng đọc (TTS Bodi có thể đọc sai dấu, ngắt sai ở vài chỗ), cần người nghe thử.

| Hạng mục | Kết quả | Chi tiết | Giao cho |
|---|---|---|---|
| 1. Dữ kiện có nguồn | ĐẠT | 29 câu, mỗi câu khẳng định khớp dòng 1–23 của sources.md (script.md cột "Nguồn"). Tài sản 869 tỷ USD kiểm lại 17/11/2026: đúng số Forbes lúc 0 giờ ngày 1/11/2026 (miền Đông Mỹ). "18 năm" = 28/9/2008 → 28/9/2026. Mục "Cố ý KHÔNG đưa vào" không lọt vào lời. Không có câu trích trực tiếp. | bien-kich |
| 2. Ảnh thật, giấy phép, dòng nguồn | ĐẠT | 30 cảnh, 29 ảnh Commons khác nhau (CC0, PD NASA/DARPA, CC BY 2.0, CC BY-SA 2.0/4.0, 1 GFDL), không còn cảnh vẽ "Minh họa", không ảnh AI, không ảnh hãng tin/truyền hình. Mọi ảnh có dòng "mô tả, ngày chụp · tác giả · giấy phép" ở đáy ảnh (chữ đã tăng 19 → 23 px). Ba lần phóng hỏng: 2006 = ảnh chụp màn hình webcast lúc cất cánh; 2007 = ảnh DARPA Falcon 1 trên bệ (ghi "ảnh trong kế hoạch DARPA 2007", không giả ngày 21/3/2007); 2008 = chính tên lửa lần 3 trên bệ 29/7/2008. Câu 28 dùng ảnh chuyến bay 11 (2025), có chip "Ảnh: chuyến bay 11, 2025". | dao-dien |
| 3. Phụ đề, chính tả | ĐẠT | captions-audio.json ghép lại khớp narration.txt (29/29). final.srt 80 dòng (câu dài tự tách đôi). Phụ đề y≈1500, không đè số liệu, không tràn mép (check_layout: 0 lỗi). Lưu ý nhỏ: khi câu tách đôi, nửa không chứa từ khóa *…* tự tô vàng từ dài nhất (ví dụ "chưa" ở 93 s). | dao-dien |
| 4. Bố cục, nhịp | ĐẠT | Xem 30 khung (mỗi shot một khung). Cảnh dài nhất 7,0 s (câu 28) nhưng ảnh có Ken Burns 1,2 + bộ đếm 18 NĂM; không cảnh nào đứng yên. Ngắn nhất 1,1 s (câu 13). Hook 3 s đầu: tiêu đề vàng lớn + ảnh zoom. Đổi tiêu đề ở câu 14 ("TỪ 3 LẦN THẤT BẠI / ĐẾN QUỸ ĐẠO NĂM 2026"). | dao-dien |
| 5. Âm thanh | ĐẠT | −14,2 LUFS tích hợp, đỉnh −0,5 dBTP (volumedetect max −1,3 dB). Không sfx. Băng >8 kHz −25,6 LUFS là tiếng xuýt của giọng (giọng riêng −34,4 LUFS ở băng này trước khi tăng âm lượng; nhạc riêng −52 LUFS): không có tiếng nhiễu "sẹt sẹt". Nhạc cinematic tự sáng tác, nén theo giọng (sidechain), dâng từ 33,7 s. | am-thanh |
| 6. Kỹ thuật | ĐẠT | 1080×1920, 30 fps, h264 + aac 192k, 122,47 s, giải mã không lỗi, có final.srt. final.mp4 37,4 MB (>15 MB) → bản app ≤15 MB là output/dl/final-1080.mp4 (9,2 MB); 720p 5,4 MB; 480p 3,6 MB. | dung-phim |

Lưu ý không chặn:
- 122 s dài hơn mục tiêu kênh 60–90 s nhưng đúng yêu cầu vòng 2 (~2 phút, 110–140 s).
- Ảnh câu 4 (DARPA) chỉ có bản 330 px trên Commons nên hơi mờ dù đã đặt trên nền mờ; ảnh câu 11 bản 640×480.
- Ảnh câu 3 là ảnh chụp màn hình webcast SpaceX của Steve Jurvetson (Commons CC BY 2.0, FlickreviewR đã duyệt). Nếu người dùng coi đây là "hình truyền hình" thì thay bằng ảnh Falcon 1 trên bệ 2005.
- Ngày 4/6/2010 (Falcon 9 lần đầu): đa số nguồn và dữ liệu ảnh ghi 4/6; một bài Space.com ghi 7/6.

# QA: Tâm lý học về tiền, những câu đáng nhớ (kiểm định, 19/11/2026)

Kết luận: **ĐẠT**. Máy không nghe được chất lượng giọng đọc, cần người nghe thử.

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| 1. Đúng yêu cầu người dùng | ĐẠT | "Video về cuốn sách tâm lý học về tiền, có trích dẫn vài đoạn hay": giới thiệu *The Psychology of Money* / *Tâm lý học về tiền* (câu 2), tác giả Morgan Housel (câu 3), 19 câu chuyện (câu 4), chuyện mở đầu sách Ronald Read và vị cựu lãnh đạo Merrill Lynch (câu 1, 5–8), **6 câu trích** (câu 9, 11, 12, 16, 18, 19) hiện bằng thẻ chữ có bản dịch QBK + nguyên văn tiếng Anh + "Morgan Housel · bản dịch: QBK", kết hỏi bình luận (câu 22). Lời đọc đúng 22 câu kịch bản đã duyệt, không đổi chữ. |
| 2. Dữ kiện có nguồn | ĐẠT | 22 câu khớp 22 dòng sources.md. Số Buffett 84,5 / 84,2 / 81,5 tỉ ghi "Theo sách" trên hình. Không nêu tên Richard Fuscone, không doanh số sách, không mã cổ phiếu; dòng "Không phải lời khuyên đầu tư" ở cảnh cuối. |
| 3. Ảnh có giấy phép, credit hiện | ĐẠT | 18 ảnh Commons (CC0, PD, CC BY 2.0/3.0, CC BY-SA 2.0/4.0, GFDL), mỗi ô hình có nhãn "mô tả (năm chụp) · tác giả · giấy phép" (soi 22 khung cuối cảnh: đều có). Ảnh bối cảnh không đúng nơi ghi "minh họa" trong credit (trạm xăng Bellows Falls, giấy chứng nhận cổ phiếu 1907). Không ảnh bìa sách, không ảnh Housel, không ảnh/video AI, không người que. |
| 4. Thẻ chữ có Minh họa | ĐẠT | 10 cảnh thẻ chữ (tên sách, tác giả, 6 trích dẫn, mong muốn/thu nhập, câu hỏi kết) đều có chip "MINH HỌA" góc trên phải. |
| 5. Phụ đề | ĐẠT | final.srt 101 dòng, ghép lại khớp 100% narration.txt; phụ đề ở vùng navy (y≈1500) không che ảnh; từ khóa vàng (cả cụm nhiều từ); check_layout 0 lỗi. Cụm không đánh dấu thì engine tự tô từ dài nhất (một vài chỗ tô từ phụ như "phẩy", "khoảng" khi engine tách đôi cụm dài). |
| 6. Âm lượng, âm thanh | ĐẠT | final.mp4 −14,8 LUFS, đỉnh −0,9 dBFS; app.mp4 −14,9 LUFS, −1,0 dBFS. **Không sfx.** Nhạc cinematic tự sáng tác (music.py: chỉ sóng có cao độ, không tiếng nhiễu sẹt sẹt, không snare/hi-hat/tiếng đĩa than), hạ dưới giọng (sidechain), dâng từ "Bài học thứ ba là thời gian". |
| 7. Không khung đen | ĐẠT | blackdetect trên ô hình (1080×1080) = 0 đoạn. |
| 8. Kỹ thuật | ĐẠT | 1080×1920, 30 fps, h264 + aac, 114,5 s. Bản tải về: 1080p 8,8 MB, 720p 5,7 MB, 480p 3,5 MB (output/renditions/); app.mp4 = bản 1080p 8,8 MB (≤ 15 MB). Thumbnail: thẻ trích dẫn "khoản cổ tức cao nhất trong tài chính", bỏ phụ đề. |

Ghi chú: thời lượng 114,5 s, ngắn hơn ước tính 130 s của kịch bản vì giọng Bodi tăng 1,2 lần (giữ đủ 22 câu).

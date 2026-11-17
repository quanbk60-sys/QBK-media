# QA: Cuộc đời Jensen Huang (kiểm nhẹ, 17/11/2026)

Kết luận: **ĐẠT**. Máy không nghe được chất lượng giọng đọc, cần người nghe thử.

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| 1. Yêu cầu | ĐẠT | Kể theo dòng thời gian 1963 → 12/11/2026, 32 câu, 157,6 s (trong khoảng 140–170 s). Giọng dí dỏm ở phần đời và sự nghiệp ("nào ngờ", "thương vụ đầu tiên", "lại là một quán Denny's", "tự tin chưa", "giám đốc kiêm luôn giao hàng"), không chế giễu; đoạn từ chức nêu trung tính. |
| 2. Dữ kiện có nguồn | ĐẠT | 32 câu khớp 32 dòng trong sources.md. Chỗ nguồn lệch dùng cách nói an toàn: "ở Đài Loan" (Đài Nam/Đài Bắc), "khoảng một tháng", "khoảng một triệu chiếc", "được quảng bá là GPU đầu tiên", "chạm một nghìn tỷ". Tài sản chỉ một con số có ngày (Forbes, cuối ngày 12/11/2026, khoảng 143 tỷ USD). Không câu trích nguyên văn của Jensen. Cuộc điều tra 11/2026 chỉ nêu là "điều tra độc lập", không nêu đời tư, cáo buộc. |
| 3. Ảnh, clip thật, có dòng nguồn | ĐẠT | 23 ảnh Commons (PD, CC0 không dùng, CC BY 2.0/4.0, CC BY-SA 2.0/3.0/4.0) + 3 clip video thật CC BY 3.0 (Computex 2023, New York 2024, Computex 2025). Mỗi ô có nhãn "mô tả, ngày · tác giả · giấy phép". Ảnh khác năm với câu ghi rõ năm chụp. 4 thẻ chữ có chip Minh họa (Thái Lan → Mỹ, đổi chác đọc chữ/tập tạ, hạng 3 bóng bàn, IPO 1999). Clip Computex 2025 cắt khung để bỏ phụ đề tiếng Hàn in sẵn; nguồn 480p nên hơi mềm. Không ảnh AI, không người que. |
| 4. Chữ và phụ đề | ĐẠT | `check_layout.mjs`: 0 lỗi. Vòng soi 1 phát hiện chip phụ chồng dòng nguồn (5 cảnh), bộ đếm "12 USD" chồng dòng thời gian, glyph "⇅" không có trong font, dòng nguồn chữ Hàn hiện ô vuông: đã sửa và dựng lại. Tiêu đề 2 dòng cố định; phụ đề y≈1500 không che ảnh. |
| 5. Âm lượng, âm thanh | ĐẠT | −15,2 LUFS, đỉnh −0,9 dBFS (loudnorm 2 lượt, đích −14). Không sfx, âm thanh gốc của clip bỏ. Nhạc cinematic tự sáng tác, dải >8 kHz của nhạc −52,3 LUFS: không tiếng sẹt/xì. |
| 6. Kỹ thuật | ĐẠT | 1080×1920, 30 fps, h264 + aac, 157,7 s, có final.srt. Bản gốc 65 MB; bản tải lên app ≤14 MB: renditions/final-1080.mp4 (13,4 MB). |

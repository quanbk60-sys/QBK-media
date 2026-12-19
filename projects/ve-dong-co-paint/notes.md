# Ghi chú làm phim

- Không qua scene.json hay engine chung: engine chưa có giao diện phần mềm vẽ và con trỏ chuột, nên Nhà sản xuất tự dựng bằng `build.mjs`. Script dùng lại `@napi-rs/canvas`, font và `lib/audio.mjs` của engine. Chạy `node build.mjs` để ra video, `--stills 3,20,end` để xuất khung kiểm tra, `--thumb` để ra ảnh bìa.
- Bức vẽ gồm nhiều bộ phận, mỗi bộ phận có phép biến đổi riêng theo góc trục khuỷu θ: trục khuỷu quay, piston và thanh truyền chạy theo động học tay quay-thanh truyền, trục cam quay bằng nửa tốc độ trục khuỷu, xu-páp được cam đẩy. Vì vậy cuối video bức vẽ chuyển động được.
- Đổ màu theo thứ tự bộ phận phía trước trước, bộ phận phía sau sau. Nhờ vậy màu nền chỉ lộ ra ở khe hở, trông như xô màu thật dừng ở nét viền.
- Đơn giản hóa: xu-páp không mở chồng nhau (không có góc trùng điệp), bugi đánh lửa đúng điểm chết trên. Thực tế bugi đánh lửa sớm hơn một chút. Hình chỉ để minh họa.
- Bộ đăng bài và kiểm định do Nhà sản xuất tự làm, chưa giao agent, vì video không có lời đọc và không có dữ kiện cần soát nhiều.

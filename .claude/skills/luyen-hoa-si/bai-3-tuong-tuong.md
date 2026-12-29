# Bài 3: Tưởng tượng theo kịch bản

Tưởng tượng ở đây **không phải tự bịa tọa độ**. Họa sĩ làm theo 4 bước sau.

## 1. Đọc câu chuyện, chọn khoảnh khắc
- Đọc `script.md` hoặc yêu cầu của người dùng. Mỗi cảnh chọn **một khoảnh khắc đáng vẽ nhất**: lúc căng nhất (dây cung căng hết), lúc cảm xúc nhất, hoặc lúc hành động rõ nhất.
- Viết ra một câu: *ai, đang làm gì, ở đâu, ai đang nhìn, ánh sáng từ đâu*. Ví dụ: "Tráng sĩ dương cung chếch lên trời bên phải, giữa sân làng, dân làng vây xem, nắng chiều từ trên trái."
- Kiểm tra trang phục và đồ vật đúng thời đại (luật không bịa của repo).
  - Văn Lang, Âu Lạc: cởi trần, đóng khố, búi tóc, mũi tên đồng.
  - Chuyện có thật thì đối chiếu `sources.md`.

## 2. Mượn từ thư viện
- Mở `studio/bangve/thu-vien/index.md`. Chọn mẫu gần nhất về **phong cách**, **dáng người**, **góc nhìn**, **bối cảnh**.
- Lấy số đo và luật trong `hoc.json`, `the-hoc.md`. Bức "người dương cung":
  - **Giữ** từ mẫu: tỉ lệ, mặt, màu da, khố, làng, dân làng, bố cục.
  - **Đổi** theo yêu cầu: dáng đứng thành dáng dương cung, có thêm cung, tên.
- Dáng nào thư viện chưa có thì dựng bằng **ràng buộc vật lý**:
  - độ dài xương không đổi;
  - tay cầm cung nằm trên đường tên;
  - khuỷu tay kéo dây thẳng hàng với mũi tên;
  - trọng tâm nằm giữa hai bàn chân.

  Tính ra khớp, đừng đoán.
- **Thư viện thiếu thì xin thêm hình.** Nói với người dùng cần loại hình nào, ví dụ "dáng ngồi nhìn nghiêng" hoặc "ngựa chạy". Tốt nhất là tranh của chính họ, hoặc tranh phạm vi công cộng trên Wikimedia Commons (`studio/tools/commons.py`, ghi nguồn). Không tự tạo ảnh bằng AI để vẽ lại: người dùng đã không đồng ý cách đó.

## 3. Bố cục 9:16
- Nhân vật chính cao khoảng 45–56% khung, đầu ở khoảng 20–25% từ trên. Hướng nhìn và hướng hành động có khoảng trống phía trước: mũi tên bay vào khoảng trời trống.
- Ba tầng:
  - **xa:** nhạt, nét mảnh (núi, cây lớn);
  - **giữa:** nhà, cây, dân làng nhỏ;
  - **gần:** người quay lưng to, bị mép dưới cắt.

  Dân làng vây hai bên, chừa lối giữa dẫn mắt tới nhân vật.
- Phác cả bố cục ở bước 1 rồi mới tô. Thứ tự mảng là thứ tự trước sau, nên vật gần hơn (chân ở thấp hơn) xếp sau.
- Tranh dùng làm khung video thì tránh để chi tiết quan trọng ở vùng phụ đề (y 1100–1470 trên khung 1920).

## 4. Tự chấm và sửa (bắt buộc trước khi gửi)
Phóng to từng vùng: `python3 -I tools/luoi.py tranh/<slug>/out/tranh.png RA.png --buoc 50 --vung x0,y0,x1,y1`. Soi từng mục:

| Mục | Câu hỏi | Lỗi thường gặp đã gặp |
|---|---|---|
| Tỉ lệ | Đúng số đo của thẻ học? Đầu, tay, chân cân đối? | đầu quá nhỏ so với vai khi giơ tay |
| Dáng | Có động không? Khớp có đúng ràng buộc? | tay kéo dây đặt tọa độ đoán thì gãy |
| Mặt | Có thành mặt nạ không? Mắt, mũi, miệng có đúng đường của khối cầu? | da mặt sẫm vì 2 lớp nền chồng nhau |
| Tay chân | Nắm tay có ra cấu trúc? Cổ tay, cổ chân có hở? | nắm tay cục tròn; cổ tay đầu vuông; cổ chân như đi tất |
| Che khuất | Nét vật phía sau có lộ qua vật phía trước? Có chỗ trắng lạ? | đa giác ngược chiều thành sọc trắng; mảng không có lớp nền nên lộ giấy |
| Sáng tối | Có một nguồn sáng thống nhất? Bóng dưới chân có chạm chân? | bóng đổ lệch xuống, người như bay |
| Màu | Gần bảng màu thẻ học? Có vùng đen bẩn do màu nhân vào nhau? | khăn nâu trên tóc đen thành đen |
| Đọc hình | Nhìn ảnh nhỏ 270x480 có hiểu ngay ai đang làm gì? | đầu quay lưng đọc thành mặt đeo mặt nạ |

Ghi lỗi tìm được và cách sửa vào `the-hoc.md` của mẫu hoặc vào Bài 2, để bức sau không lặp lại.

## Thêm hình vào thư viện
Khi người dùng gửi hình, hoặc khi cần học một thứ thư viện chưa có:
1. Tạo `studio/bangve/thu-vien/<slug>/`, chép ảnh thành `mau.<đuôi>`. Ghi nguồn: người dùng gửi ngày nào, hoặc link Wikimedia và giấy phép.
2. Đo bằng máy:
   ```bash
   python3 -I tools/hoc_hinh.py thu-vien/<slug>/mau.webp thu-vien/<slug>/mau-sac.json --diem ... --vung ...
   ```
3. Kẻ lưới (`tools/luoi.py`), phóng to mặt, tay, chân, vải, bối cảnh. Đo tỉ lệ theo đơn vị đầu và ghi `hoc.json`.
4. Viết `the-hoc.md`: học được gì (tỉ lệ, mặt, màu, nét, bóng, bối cảnh, bố cục), đã làm được gì trong bảng vẽ, còn kém mẫu chỗ nào.
5. Thứ mới chưa có trong `lib/` (một kiểu áo, con vật, kiến trúc) thì viết thành hàm dùng lại được trong `lib/nguoi.mjs` hoặc `lib/canh.mjs`, kèm chú thích học từ mẫu nào.
6. Thêm một dòng vào `thu-vien/index.md`.

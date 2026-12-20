# Mẫu brief.md: nguồn sự thật của một video

Nhà sản xuất tạo `projects/<slug>/brief.md` theo mẫu này khi nhận việc (từ app hoặc chat). **Mọi agent đọc brief trước tiên.** Chỉ Nhà sản xuất được sửa brief. Agent muốn làm khác thì ghi vào `notes.md` và báo trong báo cáo ngắn.

```markdown
# Brief: <tên video>

## Hiểu yêu cầu
- **Mục tiêu video:** <xem xong người xem nhớ được điều gì>
- **Người xem:** <ai>
- **Thông điệp chính:** <1 câu>
- **Mở và kết mong muốn:** <hook 3 giây đầu, câu kết>
- **Bắt buộc có:** <gộp `must` và các ý tách ra từ `brief` của người dùng>
- **Không được có:** <gộp `avoid` và các ý tách ra từ `brief`>
- **Cách dùng từng tệp:** <tệp nào, vào cảnh nào, vai trò dung/mau/tu-lieu>
- **Giả định:** <chỗ người dùng chưa nói, đoàn phim tự chọn>

## Thông số
- **Nguồn yêu cầu:** App QBK Studio (request `<id>`, <ngày>) hoặc chat
- **Phong cách:** `<style>`. Thẻ mẫu: `studio/references/<...>/card.md`
- **Nền tảng, khung hình:** <platform>, <aspect>
- **Độ dài:** <số giây hoặc "tự chọn">
- **Lời đọc:** có / không. **Giọng:** <giọng>, tempo <tempo>
- **Cổng duyệt:** kịch bản có / không

## Đã chốt
<!-- Quyết định của người dùng qua các vòng góp ý. Không agent nào được làm ngược lại. -->
- (chưa có)
```

## Cách ghi mục "Đã chốt"
- Mỗi góp ý của người dùng (góp ý kịch bản lẫn góp ý video) ghi thành **một dòng quyết định**, kèm vòng: `- Vòng 1: giọng nhanh hơn, tempo 1,3`.
- Ghi quyết định, không ghi lời phàn nàn: "bỏ tiếng pop ở cảnh mở đầu", không ghi "tiếng pop khó chịu".
- Góp ý sau trái với dòng cũ thì gạch dòng cũ (`~~...~~`) và ghi dòng mới, để thấy người dùng đã đổi ý.
- Góp ý đúng cho **mọi video** thì còn ghi thêm vào `studio/lessons.md`.

---
name: luyen-hoa-si
description: Luyện họa sĩ QBK vẽ tranh minh họa chân thật bằng code trên bảng vẽ (studio/bangve). Ba bài: học bảng vẽ (bút mực, chì, màu nước, 5 lớp), học cách vẽ (dựng khối, đi nét, mảng màu, sáng tối, chi tiết), học tưởng tượng theo kịch bản bằng thư viện hình mẫu. Dùng khi cần vẽ nhân vật, cảnh minh họa đẹp hơn người que, khi người dùng gửi hình để họa sĩ học, hoặc nói "vẽ", "họa sĩ", "bảng vẽ", "vẽ chân thật".
---

# Luyện họa sĩ: vẽ chân thật bằng code

**Vấn đề cần giải:** code chép lại một ảnh thì giống, nhưng tự tưởng tượng thì rất xấu (dáng cứng, tỉ lệ sai, mặt như mặt nạ).

**Cách giải:** không tưởng tượng suông. Họa sĩ **học từ hình có sẵn** (thư viện `studio/bangve/thu-vien/`), ghi số đo và luật vẽ thành thẻ học. Khi vẽ cảnh mới, họa sĩ **ghép và uốn những gì đã học**, vẽ đúng trình tự của người vẽ tay, rồi tự soi lỗi và sửa.

**Ai vẽ:** `dao-dien` (kiêm họa sĩ, chạy model mạnh) hoặc chính Nhà sản xuất. Không giao cho agent model nhẹ.

## Ba bài học (đọc theo thứ tự trước khi vẽ bức đầu tiên)
1. [Bài 1: Học bảng vẽ](bai-1-bang-ve.md): giấy, các cây bút, 5 lớp, cách che vật phía sau, pha màu, công cụ đo hình mẫu.
2. [Bài 2: Học cách vẽ](bai-2-cach-ve.md): dựng khối theo xương, đi nét, mảng màu, sáng tối theo khối, chi tiết; luật giải phẫu, mặt, tay, vải, bối cảnh.
3. [Bài 3: Tưởng tượng theo kịch bản](bai-3-tuong-tuong.md): từ câu chuyện tới bố cục, mượn dáng và chi tiết từ thư viện, thêm hình mới vào thư viện, tự chấm.

## Quy trình một bức tranh
1. Đọc `studio/lessons.md`, `studio/bangve/thu-vien/index.md` và thẻ học của các mẫu gần với cảnh cần vẽ.
2. Viết `studio/bangve/tranh/<slug>/ve.mjs` (bố cục) và `nhan-vat.mjs` (nhân vật chính), dùng `lib/nguoi.mjs`, `lib/canh.mjs`. Đầu file ghi rõ đã học từ mẫu nào.
3. Vẽ thử **riêng nhân vật** trên giấy trơn trước (`thu-nguoi.mjs`), soi kỹ mặt, tay, khớp rồi mới ghép bối cảnh.
4. `node tranh/<slug>/ve.mjs` (chạy trong `studio/bangve`) ra:
   - `out/buoc-1..5-*.png`: ảnh sau mỗi bước;
   - `out/tranh.png`: bức hoàn chỉnh 1080x1920;
   - `out/qua-trinh.png`: 5 bước cạnh nhau;
   - `out/qua-trinh.mp4`: video các bước hòa vào nhau.
5. **Tự chấm** theo bảng ở Bài 3. Phóng to từng vùng bằng `tools/luoi.py`. Sửa tối đa 2 vòng rồi gửi, kèm điểm thật.
6. Gửi người dùng `tranh.png` và `qua-trinh.png`, nói thật chỗ còn kém mẫu. Góp ý dùng lại được cho mọi bức sau thì ghi vào `studio/lessons.md` và vào bài học tương ứng.
7. Commit và push. Không commit `out/buoc-*.png`, `out/thu-*/` và `node_modules`.

## Lần đầu
```bash
cd studio/bangve && npm ci        # @napi-rs/canvas
node tap/thu-but.mjs              # bài tập bút: tap/out/thu-but/
```

# Camera viết bằng code + khối thế vai (repo GitHub, người dùng gửi 16/12/2026)

- Nguồn: `github.com/sirioberati/ai-filmmaking-camera-control-seedance-2-5` (giấy phép MIT). Repo dựng chuyển động camera và một cảnh 3D xám bằng three.js/Remotion, người được thay bằng khối "viên thuốc" hoặc "con ki" (pill clip). Clip đó cùng prompt được gửi lên **Seedance 2.5 (dịch vụ trả phí của Tein)** để AI vẽ cảnh thật theo đúng đường đi của camera.
- Nếu bỏ Seedance thì repo chỉ còn ra clip khối xám, không ra video hoàn chỉnh. QBK **không dùng Seedance** và **không chép code**, chỉ học hai ý tưởng: (1) camera là code, có tên và tham số rõ ràng; (2) nhân vật là khối thế vai, cùng một chuyển động thì đổi khối nào cũng được.
- Phong cách engine: **`dien-anh-3d`** (`studio/engine3d/cine3d.js`). Phim mẫu: `studio/engine3d/examples/dien-anh-3d-demo.json`. Ảnh khung: `contact.png`.

## Đặc trưng học được
- Từ vựng chuyển động camera: đẩy máy, lùi máy, xoay quanh, nâng kiểu cần cẩu, trượt ngang, dolly zoom (Vertigo), nhìn từ trên xuống, bay xuyên kiểu drone FPV, bám theo nhân vật, góc thấp tôn nhân vật, mở cảnh.
- Mỗi cảnh một chuyển động rõ ràng, tốc độ và khung hình do code quyết định chứ không đoán.
- Khối thế vai có **sọc và một chấm mũi** để biết nó đang quay về hướng nào.

## QBK làm thế nào
- 15 kiểu camera trong `shot.move`, rung tay máy `shot.shake`, lấy nét theo mục tiêu.
- 6 loại khối `body` (pill, pin, block, mannequin, stickman, robot) dùng chung 9 động tác. `standIn` đổi khối cả phim, app cho người dùng chọn khối khi giao việc.
- Thay phần "AI vẽ cảnh thật" bằng **hậu kỳ miễn phí trong three.js**: bầu trời vật lý, phản chiếu khớp bầu trời, bóng che khuất GTAO, xóa phông, bloom, chỉnh màu điện ảnh, hạt phim. Thêm đường phố, nhà, đèn đường để có bối cảnh đời sống.

## Còn thiếu
- Nội thất (bàn ghế trong nhà, giường, cửa) và đồ cầm tay (điện thoại, ly, sách) để nhân vật tương tác.
- Tay cầm đồ vật, hai nhân vật chạm nhau (bắt tay, ôm).
- Khuôn mặt biểu cảm cho ma-nơ-canh (hiện chỉ diễn bằng dáng người).
- Dựng chậm (khoảng 3 s máy mỗi khung), video 60 giây cần khoảng 80–90 phút (`cinematic-fast` khoảng 40 phút).

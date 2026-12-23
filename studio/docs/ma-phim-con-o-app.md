# Mã phim còn nằm trong kho app (23/12/2026)
Từ 23/12/2026 mã của các phim cũ đã được gom về `projects/<slug>/`. Hai phim sau chưa gom, muốn làm lại thì tải tệp `files.codePatch` của phim trong app rồi `git am`:
- `chu-tho-ben-goc-cay`: phần sửa `renditions.py` trong gói đã có sẵn ở nhánh này, bỏ qua phần đó.
- `chuyen-ma-tang-tret`: gói lớn hơn 4 MB.

Phiên nào đẩy được mã thì gom luôn hai gói này. Ảnh và video tư liệu không nằm trong gói: tải lại theo `photos/commons.json` hoặc phiếu trong app.

# Bài 2: Học cách vẽ (dựng khối, đi nét, màu, sáng tối, chi tiết)

Mọi số đo dưới đây tính theo **đơn vị đầu** (H = đỉnh sọ tới cằm). Nguồn số đo là thẻ học trong thư viện; mẫu đầu tiên là `thu-vien/lang-que-nguoi-khong-lo/hoc.json`. Có mẫu mới đo khác thì ghi vào thẻ của mẫu đó, rồi chọn theo phong cách bức đang vẽ.

## 1. Dựng khối (bước `phac`)
1. **Khung xương trước.** Đặt các điểm khớp: đỉnh sọ, cằm, hõm cổ, hai vai, khuỷu, cổ tay, hông, gối, mắt cá.
   - Tỉ lệ người lớn: cằm 1.0 · hõm cổ 1.28 · khớp vai 1.48 · núm ngực 1.86 · rốn 2.7 · đáy chậu 3.85 · gối 4.85 · mắt cá 6.28 · gót 6.6.
   - Bề ngang: vai 1.9 · eo 1.2 · cổ 0.6.
2. **Tính khớp bằng ràng buộc thật, không đặt tọa độ đoán.** Ví dụ tay cầm cung:
   - nằm trên đường tên;
   - cách vai đúng chiều dài cả tay (2.55);
   - giải phương trình bậc hai để ra vị trí (xem `tranh/nguoi-duong-cung/nhan-vat.mjs`).

   Khuỷu tay kéo dây thẳng hàng với mũi tên. Chi chĩa ra trước hoặc ra sau thì trông ngắn lại; đừng kéo cho đủ dài.
3. **Khối quanh xương:**
   - Đầu là khối cầu cộng khối hàm.
   - Ngực là hai khối cơ ngực; bụng và chậu là một khối.
   - Chi là những trụ có hồ sơ độ dày: `chi_(N, ten, spine, wl, wr)` với `[[t, độ dày]]` theo từng bên.
   - Ví dụ cánh tay: cơ delta phồng ở vai, cơ tam đầu chảy ở mặt dưới, eo lại ở khuỷu, cơ cẳng tay phồng ngay dưới khuỷu, thon về cổ tay.
4. Kẻ đường mắt (0.51), mũi (0.66), miệng (0.8) **cong theo khối cầu** của đầu. Trục giữa mặt lệch về phía mặt đang quay.

## 2. Mảng màu nền (bước `mau`)
- Phủ kín mỗi khối bằng một lớp `loang` sáng nhất của nó (da `DA.sang`, vải, tóc), cắt theo `sil`.
- Vật dính nhau tô **chung một lượt**: `nenDa(N, [sọ, mặt])`.
- Vật xa: màu nhạt, ngả xám xanh, độ đậm `op` thấp hơn.

## 3. Sáng tối theo khối (bước `khoi`)
**Một nguồn sáng.** Bức đầu tiên dùng ánh sáng chéo từ trên bên trái màn hình. Giữ nguyên cho mọi vật trong bức.

Ba lớp bóng chồng lên nhau theo thứ tự:
1. **Trung gian** (`'trung'`): mặt quay khỏi ánh sáng. Đó là sườn bên phải, mặt dưới cánh tay, nửa dưới mỗi bên ngực, má gần.
2. **Bóng lõi** (`'toi'`): dưới ngực hình lưỡi liềm, hõm nách, dưới mỗi múi bụng, mép phải mỗi múi, đường chữ V xuống háng, cơ đùi trong hình giọt nước.
3. **Bóng đổ** (`'sac'`, mép rõ): đầu đổ lên cổ, mũi đổ xuống môi, vật đổ xuống đất.
   - Thêm một vệt tối sát bàn chân để nhân vật không "bay".

Thêm vào đó:
- **Ửng hồng** (`'hong'`, nhẹ): má, môi, tai, khớp ngón tay, vai rám nắng.
- **Đừng chồng quá nhiều lớp lên mặt.** Mặt rất dễ bị sẫm như đeo mặt nạ. Mỗi lớp bóng trên mặt chỉ nên có độ đậm 0.2–0.5.

## 4. Đi nét mực (bước `net`)
- **Viền ngoài:** dày khoảng 0.045H, thon hai đầu.
- **Nét cơ bên trong:** 0.018H.
- **Nét rất mảnh:** 0.012H, dùng cho rãnh bụng, nếp mí, sống mũi.
- **Không đi nét chỗ hai khối nối nhau** (vai nối tay, cổ nối thân). Đi nét cả vòng thì trông như búp bê ráp khớp. Dùng `part(L, 0.1, 1)` để chỉ đi một đoạn viền.
- Nét đậm dần về phía trong bóng: mép dưới cơ ngực dùng `ap: t => 0.5 + 0.5 * t`.
- Vật xa: nét mảnh và nhạt hơn (tham số `xa` trong `lib/canh.mjs`).

## 5. Chi tiết và điểm sáng (bước `chitiet`)
- **Mắt:** tô tròng **trong lòng mắt** (cắt theo hình hạnh nhân giữa hai mí), con ngươi, đốm sáng, rồi **vẽ lại mí trên đè lên** tròng.
- Sợi tóc sáng, vệt sáng sống mũi, trán, cằm, vai bằng `sang` (bột trắng ngà).
- Vân vải (`gach` rất nhạt), hạt đất, rơm (`cham`).

## Luật giải phẫu đã học
- **Đầu 3/4:**
  - Mắt xa hẹp hơn mắt gần.
  - Tai nằm ở phía gần, ngang từ mắt tới mũi.
  - Quai hàm gần đi từ dưới tai tới cằm.
  - Má xa là đường viền mặt.
  - Tóc mai không phủ xuống quá ngang tai.
- **Nắm tay nhìn từ mu bàn tay** (`namTay`):
  - mu bàn tay hình thang;
  - 4 ngón gập là 4 đốt xếp chồng, ngón út ngắn nhất;
  - gờ khớp ửng đỏ, ngón cái ôm dưới.

  Không vẽ nắm tay thành cục tròn có sọc.
- **Cổ tay luồn vào trong nắm tay.** Đừng để lộ đầu vuông của cẳng tay.
- **Chân nhìn trước:**
  - mặt ngoài đùi phồng cao, mặt trong phồng thấp (cơ khép, giọt nước trên gối);
  - bắp chân trong phồng thấp hơn bắp chân ngoài;
  - bàn chân xòe ra ngoài, có 5 ngón.
- **Vải (khố, áo):** nếp tỏa ra từ chỗ thắt hoặc chỗ treo. Nút thắt vẽ bằng vài nét cong xoắn, không vẽ khung chữ nhật (trông như khóa thắt lưng).

## Luật bối cảnh đã học (`lib/canh.mjs`)
- **Nhà tranh:**
  - mái màu rơm có 70 nét ngắn xuôi theo dốc, diềm tua rua, nóc có cọc chéo;
  - bóng mái đổ lên vách;
  - vách nan tre dọc, cửa tối.
- **Tre:** thân cong nhẹ, có đốt. Lá thuôn mọc thành quạt, chỉ khoảng 1/3 số lá có viền mực.
- **Chuối:** lá to rủ khi xòe ngang, gân giữa, mép rách.
- **Cây xa:** tán là nhiều cụm. Mỗi cụm là hàng chục vệt lá nhỏ, mặt dưới tối, mép dưới có nét vỏ sò đứt quãng. Không vẽ tán thành hình tròn.
- **Dân làng:**
  - đầu to, mặt cười mắt cong;
  - áo cánh cổ chéo, thắt lưng vải;
  - có đồ cầm (rổ gạo, chum);
  - đứng thành cụm chồng nhau;
  - có bóng dưới chân.
- **Người quay lưng ở tiền cảnh:** mặt nghiêng hẳn về phía nhân vật chính, búi tóc sau gáy, nút khăn ở phía sau. Đặt khăn ngang giữa đầu và búi ở dưới thì trông như mặt người đeo mặt nạ.

# Thẻ học: Làng quê và người khổng lồ (màu nước, mực nâu)

- **Nguồn:** ảnh người dùng gửi trong chat ngày 19/12/2026 (`mau.webp`, 1530x2720, có dấu sao Gemini). Chỉ dùng để học cách vẽ, không đăng lại.
- **Số đo bằng máy:** `mau-sac.json` (bảng màu k-means, màu từng điểm, 4 sắc độ của da). Số đo bằng mắt trên lưới tọa độ: `hoc.json` (tỉ lệ người, mặt, màu, nét, ánh sáng, bố cục).
- **Bức đã vẽ nhờ thẻ này:** `tranh/nguoi-duong-cung/` (đổi người đứng thành người dương cung).

## Học được gì
1. **Tỉ lệ người lớn cao 6,75 đầu, vai rộng 1,9 đầu, eo 1,2 đầu.** Hõm cổ ở 1,28; núm ngực 1,87; rốn 2,7; đáy chậu 4; gối 5.
2. **Mặt:** mắt nằm giữa chiều cao đầu (0,51). Mí trên là nét đậm nhất trên mặt. Lông mày dày, cau vào giữa. Mũi chỉ cần cánh mũi và một nét sống mũi mảnh. Môi trên là một nét, môi dưới là một vệt bóng.
3. **Da có 4 sắc độ:** sáng `#EBCBA9`, trung gian `#DBAC84`, tối `#B37F5B`, sâu `#8A5A3C`. Đường viền da là nâu `#482C1B`, không phải đen. Khớp ngón tay, má, tai ửng hồng.
4. **Nét:** viền ngoài dày gấp 2–3 lần nét cơ bên trong, thon hai đầu. Vật xa thì nét mảnh và nhạt.
5. **Bóng:** một nguồn sáng. Bóng nằm ở mép ngoài và dưới mỗi khối: dưới ngực hình lưỡi liềm, dưới mỗi múi bụng, dưới cằm có bóng đổ lên cổ.
6. **Bối cảnh làng:**
   - Mái tranh màu rơm có nhiều nét ngắn xuôi theo dốc, diềm tua rua, nóc có cọc chéo. Vách là nan tre dọc, cửa tối.
   - Tre: thân mảnh có đốt, lá thuôn mọc thành quạt, lá xa thì không viền.
   - Chuối: lá to có gân, mép rách.
   - Cây xa: nhiều cụm lá, mép dưới cụm tối.
7. **Dân làng:**
   - Đầu to (người lớn 5,6 đầu), mặt cười mắt cong, áo cánh cổ chéo, thắt lưng vải.
   - Ôm rổ gạo, ôm chum, chỉ tay lên. Đứng thành cụm chồng nhau, chừa lối giữa.
   - Người tiền cảnh quay lưng, mặt nghiêng hẳn về phía nhân vật chính.
8. **Bố cục 9:16:** nhân vật chính cao khoảng 56% khung, trời trống ở trên, làng ở giữa, dân làng vây vòng cung ở dưới.

## Đã làm được trong bảng vẽ
`lib/nguoi.mjs` (thân trước, đầu 3/4, chân, bàn chân, nắm tay, khố), `lib/canh.mjs` (tre, chuối, cây, nhà tranh, chum, rổ, dân làng, người quay lưng, đất, núi xa, chim), màu da `DA` và màu `MAU` lấy đúng từ thẻ này.

## Còn kém mẫu
- Dân làng còn cứng, ít tư thế. Chưa có người già, chưa có tay cầm đồ đa dạng.
- Tán tre và cây chưa dày bằng mẫu.
- Thân người chưa có nhiều lớp chuyển sắc như tranh vẽ tay thật.

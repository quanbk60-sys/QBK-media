# engine3d: dựng cảnh 3D thực tế (three.js trong Chromium, miễn phí)

Dùng cho phong cách **`thi-nghiem`** (mẫu TikTok 3D "làm băng bằng diêm tiêu") và mọi video cần đồ vật như thật: chất liệu gỗ, sắt, đất nung, gạch bùn, nước, băng, lửa, ánh sáng mặt trời và bóng đổ.

```bash
cd studio/engine3d && npm ci                       # lần đầu (chỉ cài three)
node render3d.mjs ../../projects/<slug>/scene3d.json --fps 2 --name sketch   # bản phác nhanh để soát bố cục
node render3d.mjs ../../projects/<slug>/scene3d.json                         # bản cuối (~0,7 s máy cho mỗi khung)
```

## scene3d.json
```json
{"fps": 30, "layout": "blurband", "narration": {"path": "audio/narration.wav", "lead": 0.15},
 "captions": {"path": "captions-audio.json", "lead": 0.15},
 "sets": {"san": [{"type": "ground", "material": "stone"}]},
 "shots": [{"start": 0, "end": 3.2, "time": "day", "set": "san",
   "objects": [{"type": "tub", "at": [0, 0, 0], "water": 0.6, "track": [{"t": 0, "water": 0.2}, {"t": 2, "water": 0.8}]}],
   "camera": [{"t": 0, "pos": [3, 3, 4], "target": [0, 0.4, 0]}, {"t": 3.2, "pos": [2.5, 2.6, 3.2], "target": [0, 0.4, 0]}],
   "texts": [{"type": "label", "text": "CHẬU GỖ", "at": [0, 1.1, 0], "from": 0.3}, {"type": "title", "text": "Bước 1", "kicker": "…"}],
   "sfx": [{"t": 0.2, "kind": "splash"}]}]}
```
- `layout`: `blurband` (khung 1080×608 giữa màn, trên dưới là hình mờ phóng to) hoặc `full` (1080×1920).
- `time`: `day` | `dusk` | `night` (trời sao, ánh trăng) | `studio` (nền sáng như phòng chụp).
- Đơn vị là mét, trục y hướng lên. `at` là vị trí, `rot` tính bằng độ, `scale` là tỉ lệ. `track` gồm các keyframe `{t, at, rot, scale, visible}` và tham số riêng của đồ vật: `water`, `level`, `freeze`, `grow`, `on`, `flow`.
- `texts`: `label` (nhãn trắng gắn vào điểm 3D), `title` (kicker vàng + tiêu đề lớn), `note` (ghi chú nhỏ góc dưới), `credit`.
- Phụ đề tự tách 2–3 từ, từ khóa tô vàng (viết `*từ*` để chọn từ khóa).

## Đồ vật (`type`)
| Đồ vật | Tham số |
|---|---|
| `ground` | `material` (sand, stone, dirt, grass, planks…), `size`, `tile`, `hole` (khoét lỗ tròn) |
| `box`, `cylinder` | `size` / `r`, `r2`, `h`, `material` (wood, planks, iron, copper, steel, clay, mudbrick, plaster, stone, rock, sand, straw, water, ice, cloth hoặc mã màu) |
| `tub` | chậu gỗ có đai sắt: `r`, `h`, `water` 0..1 |
| `wok` | chảo gang trên kiềng đá: `r`, `fire`, `level`, `liquid` (màu) |
| `fire`, `steam` | lửa có ánh sáng chập chờn; hơi nước: `on`, `w`, `h`, `size` |
| `ice` | khối băng trong: `size`, `grow` 0..1 |
| `pool` | hồ nông: `size`, `depth`, `freeze` 0..1, `water` |
| `channel` | kênh nước chảy: `length`, `width`, `flow` |
| `dome` | nhà vòm bậc (Yakhchal): `r`, `h`, `steps`, `door` |
| `wall`, `section` | tường; mặt cắt tường dày có thước vàng |
| `pit` | hầm tròn (dùng chung với `ground` có `hole`) |
| `dune`, `rock`, `tree` (`kind: cypress`), `hay`, `jar`, `fence`, `board` (bàn gỗ), `bowl` (`fill`, `ice`, `topping`), `pile` (đống vật liệu), `egg`, `stars`, `moon` | |

Thêm đồ vật mới: viết hàm vào `LIB` trong `lib3d.js`. Hàm trả về `THREE.Group`, và có thể gắn `userData.update(q, t)` để tham số chuyển động được.
Phim mẫu: `projects/lam-da-co-dai/build_scene3d.py`.

### Đồ vật cho video ESP32 (file `robo3d.js`, `props3d.js`)
Kích thước tham chiếu (scale 1): robot dài 1,0 m, esp32board 0,69 m, drone ~0,95 m, phone cao ~1,0 m, router rộng ~1,3 m, house rộng 2,2 m. Đạo diễn chỉnh bằng `scale`. Mọi tham số số/chuỗi dưới đây đều đặt được trong `track` (chuỗi và boolean đổi theo bậc thang).
| Đồ vật | Tham số |
|---|---|
| `qbkrobo` | mô hình QBK-Robo port từ `qbk-robo/design/mach-noi-3d.html`, trục x = hướng ra trước. `tracks` (bool; mặc định ẩn khi explode > 0,3), `frame` (khung ống đồng), `wires` (bool hoặc 0..1), `face` (normal, vui/happy, ngacnhien/surprised, buon/sad, ngu/sleep, yeu/love, gian/angry, nghi/think, quet/scan), `blink`, `drive` (tốc độ xích, 1 ≈ 1,2 m/s ở scale 1; âm là lùi), `turn` (-1..1), `explode` 0..1, `highlight` (id hoặc mảng, ví dụ `"mx1508"`), `hide`, `only`, `lamps`. Bảng toạ độ module: `projects/esp32-robot-3d/notes.md` |
| `esp32board` | `cable` (cáp USB-C), `led` 0..1, `rgb` (màu LED). USB-C ở -x, anten ở +x |
| `drone` | `spin` 0..1 (cánh quay + đĩa mờ), `tilt` [pitch, roll] độ, `lift` (m), `bob`, `led` |
| `relay` | `on` 0/1 (LED xanh sáng) |
| `thermo` | `temp`, `humi` (màn hiện số) |
| `house` | `light` 0..1 (đèn trần phát sáng, phòng sáng/tối), `temp`, `humi` (gắn màn nhiệt độ lên tường), `roof`, `flicker` |
| `phone` | `screen`: `web` (QBK-Robo + nút mũi tên), `drone`, `ha` (nhà thông minh), `blank`; `press` (up/down/left/right/stop), `speed`, `throttle`, `stick`, `alt`, `battery`, `light`, `temp`, `humi` |
| `router` | `cross` 0..1 (dấu X đỏ), `waves` 0..1 (sóng WiFi) |
| `packet` | gói tin bay: `from`, `to` (toạ độ thế giới, đặt đồ vật ở [0,0,0]), `progress` 0..1 hoặc `loop` (giây/chu kỳ), `count`, `arc`, `color`, `size`, `gap` |
| `wave` | vòng sóng lan từ `from` tới `to`: `progress`/`loop`, `rings`, `r`, `color`, `spread` |
| `obstacle` | `kind`: box (carton), block (rào sọc), cone, crate; `size` [x,y,z] |
| `facebox` | `kind`: bust/dummy, `detect` 0..1 (khung xanh thu lại), `scan` 0..1 (vạch quét), `points`, `turn` (độ), `color` |
Track mở rộng: mọi khoá trong `track` (ngoài t, at, rot, scale, visible, ease) được chuyển cho đồ vật. Cần `npm ci` trong `studio/engine3d`.

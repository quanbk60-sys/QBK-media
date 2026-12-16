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

## Điện ảnh 3D (`"style": "dien-anh-3d"`)
Phong cách 3D chân thật cho chuyện có nhân vật. Mặc định `layout: "full"` (1080×1920 toàn màn, phụ đề ở vùng y ~1420 như engine 2D), `look: "cinematic"` và phụ đề 4 từ một lần (`captionWords`). Mã ở `cine3d.js`. Phim mẫu: `examples/dien-anh-3d-demo.json` (12 giây, đủ 4 loại khối, 4 kiểu camera, ngày, hoàng hôn, đêm).

```bash
node render3d.mjs examples/dien-anh-3d-demo.json --fps 2 --name sketch   # phác nhanh
node render3d.mjs examples/dien-anh-3d-demo.json                         # bản cuối, khoảng 3 s máy mỗi khung
```

### Diễn viên thế vai (`type: "actor"`)
Ý tưởng "pill clip": nhân vật là một khối đơn giản, cử động bằng code. Đổi `body` là đổi hình dạng, giữ nguyên vị trí, đường đi và động tác.

| Tham số | Giá trị |
|---|---|
| `body` | `pill` (viên thuốc có sọc), `pin` (con ki), `block` (khối hộp), `mannequin` (ma-nơ-canh gỗ có khớp), `stickman` (người que 3D), `robot` |
| `act` | `idle`, `walk`, `run`, `wave`, `point`, `cheer`, `think`, `sit`, `jump`. Bỏ trống thì tự chọn: đứng yên, đi hoặc chạy theo tốc độ di chuyển |
| `face` | hướng nhìn (độ, 0 = nhìn về +z, 90 = về +x) hoặc `"auto"` (quay theo hướng đi, mặc định) |
| `id`, `h`, `color`, `stripe`, `eyeColor`, `seed`, `keepBody` | tên để camera và nhãn bám theo; chiều cao (mặc định 1,75 m); màu thân; màu sọc; màu mắt robot; lệch nhịp để đám đông không cử động giống hệt nhau; giữ `body` riêng khi đổi cả phim |

- `track` của actor có thêm `act` (đổi động tác tại thời điểm `t`) và `face`. Đi bộ dùng `at` trong `track`, chân bước theo quãng đường nên không bị trượt.
- **Đổi khối cả phim**: `"standIn": "mannequin"` ở đầu scene3d.json, hoặc `standIn` riêng từng shot. Actor có `keepBody: true` thì không bị đổi.
- Nhãn bám nhân vật: `{"type": "label", "text": "AN", "on": "<id>"}`.

### Camera viết bằng code (`shot.move`)
`{"type": "...", "target": [x, y, z], "dist": 6, "height": 1.6, "angle": 0, "fov": 40, "sweep": 90, "amount": …, "from": 0, "to": <hết shot>, "ease": "linear"}`. `angle` là góc phương vị (0 = camera ở phía +z nhìn về −z). `height` là độ cao tuyệt đối của camera. Có `move` thì bỏ qua `camera` keyframe.

| `type` | Chuyển động | `amount` |
|---|---|---|
| `static` | đứng yên | |
| `push-in` / `pull-out` | đẩy máy vào hoặc lùi ra | tỉ lệ quãng (0,45) |
| `orbit` | xoay quanh mục tiêu `sweep` độ | |
| `arc-rise` | vừa xoay vừa nâng | độ nâng (m) |
| `crane-up` / `crane-down` | cần cẩu nâng hoặc hạ, nhìn mục tiêu | độ nâng (m) |
| `pedestal-up` | camera và mục tiêu cùng nâng | mét (2) |
| `truck` | trượt ngang, `parallax` 0..1 | quãng trượt (m) |
| `dolly-zoom` | hiệu ứng Vertigo: tiến vào, góc nhìn mở ra, chủ thể giữ cỡ | tỉ lệ quãng (0,55) |
| `top-down` | nhìn thẳng từ trên, xoay chậm, hạ dần | tỉ lệ hạ (0,25) |
| `fly-through` | bay thấp như drone FPV, nghiêng `bank` độ, `lift`, `past` | |
| `follow` | bám actor `follow: "<id>"` | |
| `low-hero` | góc thấp tôn nhân vật | |
| `reveal` | bắt đầu sát, lùi ra và xoay để lộ toàn cảnh | |

`shot.shake` (0..1, ví dụ 0,5) thêm rung tay máy. `shot.focus` đặt khoảng lấy nét (m); bỏ trống thì nét vào mục tiêu.

### Hình chân thật (`look`)
- `"cinematic"`: bầu trời vật lý (ngày, hoàng hôn) và phản chiếu khớp bầu trời, bóng che khuất (GTAO), xóa phông (Bokeh), bloom nhẹ, chỉnh màu, viền tối, hạt phim.
- `"cinematic-fast"`: bỏ AO và xóa phông, nhanh gấp khoảng 2 lần (đo trên demo: 1,3 s so với 3 s mỗi khung). Dùng cho bản phác hoặc video dài.
- Tùy chỉnh: `{"preset": "cinematic", "grade": "teal-orange" | "warm" | "cool" | "neutral" | "bleach", "grain": 0.035, "vignette": 0.32, "aperture": 0.0025, "maxblur": 0.008, "ao": true, "dof": true, "bloom": true}`. `exposure` (scene hoặc shot) nhân độ sáng.
- Vật liệu mới: `asphalt`, `concrete`, `brick`, `marble`, `glass`, `rubber`. Đồ vật mới: `road` (đường nhựa có vạch, vỉa hè), `building` (mặt tiền có cửa sổ, `lit: true` sáng đèn ban đêm), `lamp` (đèn đường có ánh sáng thật, `on`), `bench`, `crate`.
- Thời gian dựng: khoảng 3 s máy cho mỗi khung 1080×1920 (demo 12 giây mất 16 phút). Video 60 giây (1.800 khung) mất khoảng 80–90 phút, `cinematic-fast` khoảng 40 phút. Nên phác trước bằng `--fps 2`.

## Quảng cáo sản phẩm 2.5D (`"style": "quang-cao-25d"`)
Sân khấu tối, đèn rọi, sản phẩm nổi giữa màn hình, chữ số khổng lồ phía sau, giao diện giá và voucher, hình nhảy theo phách nhạc. Mặc định: 9:16 toàn màn, `time: "stage"`, không sương mù, `look` cinematic-fast màu trung tính (giữ đúng màu sản phẩm), `theme: "promo"` (từ khóa vàng). Thẻ mẫu `studio/references/quang-cao-25d/card.md`, phim mẫu `examples/quang-cao-25d-demo.json`.

Đồ vật (`promo.js`):
| `type` | Mô tả | Tham số chính |
|---|---|---|
| `backdrop` | phông cong liền sàn | `color`, `glossy` |
| `spot` | đèn rọi + vệt sáng hình nón | `at`, `target`, `color`, `intensity` (140), `angle` (độ), `beam` (độ đậm vệt, `false` để tắt) |
| `podium` | bục tròn viền vàng | `r`, `h`, `color` |
| `ring` | vòng neon | `r`, `color`, `glow` |
| `bottle` / `jar` / `pack` | chai, hũ, hộp có nhãn chữ | `brand`, `label`, `small`, `color`, `cap`, `accent` |
| `product` | ảnh sản phẩm thật (PNG nền trong, đường dẫn tương đối với scene3d.json). Mặc định giữ nguyên màu ảnh, không bị đèn màu làm ám | `src`, `h`, `lit` (`true` để đèn sân khấu chiếu lên) |
| `phone` | điện thoại hiện gian hàng | `screen: {shop, title, price, old, voucher, button, color}` |
| `text3d` | chữ khổng lồ trong cảnh | `text` (phần sau `|` tô `accent`), `size`, `color`, `outline` |
| `sparkles` | hạt lấp lánh | `n`, `area`, `color` |

Chuyển động dùng được cho mọi đồ vật: `float` (số mét hoặc `{amp, speed}`), `sway` (độ), `spin` (độ/giây), `enter` (giây bật ra trong cảnh), `pulse` (tỉ lệ phồng mỗi phách nhạc, cần `beat` hoặc `music.synth`).

Thời gian dựng: khoảng 1,3 s máy mỗi khung (demo 12 giây mất 8 phút).

Nhạc: `"music": {"synth": {"bpm": 120, "mood": "hype"}}` tạo nhạc nền không bản quyền (`beat.mjs`, `hype` hoặc `chill`) và đặt luôn `beat` cho hình. Âm lượng mặc định 0,8 khi không có giọng đọc, 0,3 khi có.

### Kiểu tối giản sang trọng (đúng như video mẫu)
Đây là cách dựng chính của `quang-cao-25d`, theo sát video mẫu. Mọi shot là cảnh phẳng (`"bg"`), `"theme": "mini"` (dòng "QUẢNG CÁO MINH HỌA" nhỏ ở đỉnh, cao khoảng 8%). Mẫu: `examples/quang-cao-toi-gian.json`. Dựng 31 s mất khoảng 80 giây.

Mẫu cần 4 ảnh PNG nền trong đặt cạnh file json (ảnh sản phẩm không lưu trong repo):
- `product.png`: sản phẩm đầy đủ (hộp mở có hai tai nghe);
- `bud_r.png`, `bud_l.png`: từng chiếc tai nghe tách riêng;
- `case_open.png`: hộp mở không có tai nghe.

Nếu người dùng chỉ gửi một ảnh, tách các phần từ ảnh đó (cắt theo đường viền, lật gương, vá chỗ bị che). Càng nhiều ảnh góc khác nhau thì càng giống mẫu.

Trình tự 14 shot của mẫu (giống nhịp video gốc):
1. Hai cảnh cận từng chiếc tai nghe tách riêng trên nền tối, có vệt sáng lướt.
2. "01.01" khổng lồ có chấm đỏ sau hộp đóng nắp (hộp to rồi lùi về, có bóng phản chiếu), "SIÊU SALE ĐẦU NĂM" gõ dần.
3. Tên sản phẩm nhỏ ở trên, rồi chớp trắng.
4. Phông sáng: tên sản phẩm rất to, hộp xoay vào.
5. Hộp mở, hai tai nghe bay lên phía trên, "Hộp sạc không dây" gõ dần.
6. "Âm thanh / chất lượng cao": tai nghe to mờ ở tiền cảnh, một chiếc rõ nét, hộp ở đáy khung.
7. Một chiếc tai nghe xoay dưới đèn rọi (thay cho cảnh bung linh kiện của mẫu).
8. Nền xanh đậm: sóng âm mảnh xuyên qua hai tai nghe, công tắc "Chống ồn" bật thì sóng tắt, tai nghe về hộp.
9. Nền hồng: tên sản phẩm căn trái và ảnh sản phẩm, rồi điện thoại trang shop phóng vào banner "01.01".
10. "ƯU ĐÃI 01.01" và 3 thẻ ưu đãi lớn trượt vào.
11. Nền tối: "01.01", hai tai nghe bay vào hộp.
12. Màn kết: nhãn shop, "01.01", sản phẩm có bóng phản chiếu, tên, nút hồng "SĂN DEAL NGAY".

Nền: `dark`, `light`, `deep`, `pink`, `end`. Khối (`adui.js`), đều nhận `keys` [{t, x, y, s, r, o, blur, sx}] để chuyển động:
| `type` | Mô tả | Tham số |
|---|---|---|
| `photo` | ảnh sản phẩm, phóng cận bằng `focus` [fx, fy] (điểm trong ảnh đặt tại x, y) và `s` (bề ngang ảnh so với màn hình) | `src`, `shadow`, `float`, `blur`, `flip` (lật gương), `sx` (co ngang giả xoay), `reflect` (bóng phản chiếu sàn, `true` hoặc độ đậm), `reflectAt` |
| `case` | hộp sạc đóng nắp vẽ SVG, `sx` co ngang để giả xoay | `s`, `sx`, `sk`, `reflect` |
| `bignum` | số khổng lồ xám ánh kim, `"01|01"` thành 01•01 chấm đỏ | `size`, `y` |
| `txt` | chữ, `cps` gõ dần, `spaced` giãn chữ, `font` blk/bld, `sub` | `size`, `color`, `align: "left"` với `x` |
| `streak` / `flash` / `waves` | vệt sáng, chớp trắng, sóng âm | `dur`, `h`; sóng: `n` số đường, `sw` độ dày, `glow` |
| `shopphone` | điện thoại trang sản phẩm | `src`, `name`, `shop`, `big`, `banner` |
| `vstack` | thẻ ưu đãi có ô biểu tượng (`ticket`, `truck`, `tag`) | `items` [{icon, color, title, sub}], `k` (phóng thẻ), `gap` (khoảng cách, tỉ lệ chiều cao), `every` |
| `pill` / `btn` | nhãn shop trắng, nút hồng có dòng phụ | `text`, `sub` |
| `toggle` + `"compact": true` | công tắc dạng viên thuốc | `at` |

Kiểu sân khấu 3D (đèn rọi, bục, chai vẽ bằng code, `examples/quang-cao-25d-demo.json`) vẫn dùng được khi người dùng không có ảnh sản phẩm.

## Chibi dẫn chuyện (`"style": "chibi-dan-chuyen"`)
Cảnh phẳng: ghi `"bg"` trong shot thì engine không dựng 3D, chỉ vẽ nền và lớp giao diện, rất nhanh (12 s video khoảng 30 s máy). Nền: `navy`, `orange`, `cream`, `promo`, `blush`. `theme: "chibi"` (từ khóa cam, phụ đề ở khoảng 52% chiều cao). Thẻ mẫu `studio/references/chibi-dan-chuyen/card.md`, phim mẫu `examples/chibi-dan-chuyen-demo.json`.

Nhân vật Bin (`chibi.js`, SVG vẽ bằng code, nhân vật riêng của QBK): `{"type": "presenter", "x": 0.25, "y": 0.86, "h": 0.27, "outfit": "cam" | "xanh" | "den", "flip": false, "poses": [{"t": 0, "pose": "wave", "expr": "happy"}]}`.
- `pose`: idle, present, point, wave, think, thumbs, shrug, cheer, surprise.
- `expr`: happy, smile, surprise, think, wink, worry, proud.
- Miệng mấp máy theo âm lượng giọng đọc (`narration.path`), không có giọng thì theo phụ đề. `"talk": false` để im.

## Lớp giao diện (`shot.texts`, dùng cho mọi phong cách engine3d)
Vị trí `x`, `y` tính theo tỉ lệ màn hình (0..1). `from`, `to` (giây trong cảnh) để hiện và ẩn. Trong chữ, `*từ*` tô màu nhấn, `|` xuống dòng.
| `type` | Dùng cho | Tham số |
|---|---|---|
| `headline` | tiêu đề lớn | `text`, `kicker` (nhãn nhỏ phía trên), `sub`, `size` (`sm`, `xl`), `y` |
| `price` | giá | `old`, `now`, `unit`, `tag`, `y` |
| `badge` | tem tròn răng cưa | `text`, `x`, `y`, `size`, `color`, `fs` |
| `vouchers` | thẻ voucher trượt vào | `items: [{value, title, note, button}]`, `every`, `y` |
| `toggle` | công tắc bật lên | `text`, `at` (giây bật), `color`, `y` |
| `cta` | nút kêu gọi có sóng chạm, đập theo phách | `text`, `y` |
| `window` | cửa sổ ứng dụng, các dòng hiện dần có dấu tích | `title`, `items`, `every`, `check`, `y` |
| `card` | thẻ ảnh | `src` (ảnh tương đối với scene3d.json) hoặc `placeholder`, `caption`, `w`, `ph`, `tilt`, `y` |
| `chips` | nhãn tính năng | `items`, `every`, `y` |
| `burst` | chữ nổ kiểu truyện tranh | `text`, `x`, `y`, `size`, `color`, `fs` |
| `progress` | thanh bước ở đỉnh | `steps`, `current`, `dur` |
| `presenter` | nhân vật chibi | như trên |
| `bubble` | bong bóng lời thoại | `text`, `x`, `y`, `tail` (`left`, `right`, `bottom`) |
| `stepnum` | số bước lớn + nhãn | `n`, `text`, `y` |

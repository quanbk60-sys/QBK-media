# QBK Studio: định dạng kịch bản dựng (`scene.json`)

Engine vẽ **100% bằng code**, gồm nhân vật có khung xương, đạo cụ, hiệu ứng bàn tay vẽ, phụ đề và âm thanh tổng hợp. Không cần AI tạo ảnh.

```bash
cd studio/engine && npm ci                                    # lần đầu
node catalog.mjs                                              # danh sách tư thế/biểu cảm/đạo cụ/sfx hiện có
node render.mjs ../../projects/<slug>/scene.json --to 20      # bản xem thử 20s → projects/<slug>/output/preview.mp4
node render.mjs ../../projects/<slug>/scene.json              # cả phim → output/final.mp4 (+ .srt, -contact.png)
```

## Khung và vùng an toàn (9:16, 1080×1920 px)

| Vùng | y (px) | Dùng cho |
|---|---|---|
| Tiêu đề | 200–560 | Chữ lớn trên hình (`text`) |
| Hành động | 600–1350 | Nhân vật, đạo cụ. **Mặt đất chuẩn: y = 1330** |
| Phụ đề | ~1420 | Tự vẽ từ `captions`. Không đặt vật thể chính ở 1370–1470 |
| UI TikTok/Shorts | > 1550, x > 960 | Để trống (mô tả, nút bấm che) |

## Phong cách (`style`)
`"style": "giay-muc"` (mặc định) | `bang-phan` | `ban-ve` | `so-tay` | `pop` | `dan-gian` | `phim-cam` | `phac-thao` | `ban-do-toi` | `ve-tinh` (ảnh vệ tinh thật + ảnh thật, xem mục cuối) | `bds-tien-ich` (bất động sản: vệ tinh nghiêng 3D, ghim kim loại có icon, đường neon, khối 3D lô đất; mục "Phong cách BĐS") | `bds` (giới thiệu bất động sản: vệ tinh nghiêng 3D theo `view.tilt`, tuyến đường, ảnh dự án, cảnh quay cầm tay; mục "Phong cách BĐS (`bds`)") | `thi-nghiem` (khung 16:9 giữa màn trên nền mờ, chữ 2–3 từ có từ khóa vàng; khung vẽ 1080×608, render tự ghép 1080×1920; từ khóa chọn bằng `*từ*` trong phụ đề; thẻ `studio/references/thi-nghiem-co/card.md`) | `ty-phu` (ô ảnh/clip thật phía trên, tiêu đề cố định có từ khóa vàng, nền navy; xem mục "Phong cách tỉ phú").
`"style": "giay-muc"` (mặc định) | `bang-phan` | `ban-ve` | `so-tay` | `pop` | `dan-gian` | `phim-cam` | `phac-thao` | `ban-do-toi` | `ve-tinh` (ảnh vệ tinh thật + ảnh thật, xem mục cuối) | `thi-nghiem` (khung 16:9 giữa màn trên nền mờ, chữ 2–3 từ có từ khóa vàng; khung vẽ 1080×608, render tự ghép 1080×1920; từ khóa chọn bằng `*từ*` trong phụ đề; thẻ `studio/references/thi-nghiem-co/card.md`). | `cat-dan` (phim tài liệu cắt dán giấy kiểu Vox: ảnh thật halftone, giấy báo, dấu mộc, dây đỏ; xem mục "Phong cách cắt dán").

Phong cách tự đổi nền, màu mực, màu thân nhân vật, bảng màu tên (`red`, `navy`…), độ dày nét, kiểu chữ tiêu đề, phụ đề và bộ lọc màu (đen trắng, sepia). Không cần đổi gì trong nhân vật hay đạo cụ. Định nghĩa nằm trong `lib/styles.mjs`; thêm phong cách mới thì thêm một mục vào `STYLES`.

## Cấu trúc

```json
{
  "width": 1080, "height": 1920, "fps": 30,
  "narration": {"path": "audio/narration.wav", "lead": 0.15},
  "captions": {"path": "captions-audio.json", "lead": 0.15, "y": 1420, "size": 58},
  "music": {"path": "audio/music.mp3", "gain": 0.06},
  "cast": { "<id>": { costume } },
  "shots": [ { "start": 0, "end": 1.9, "background": "paper", "camera": [...], "elements": [...], "sfx": [...] } ]
}
```

- **Thời gian `shots` tính theo giây của video**, tức thời gian giọng đọc cộng `lead`. Các shot phải nối liền nhau, không hở và không chồng.
- Thời gian **bên trong** một shot (`from`, `to`, `t` của track, acting, sfx) tính tương đối từ đầu shot.
- `captions-audio.json` là mảng `[{start, end, text}]` theo thời gian giọng đọc. Engine tự cộng `lead` và tự tách câu quá dài làm hai.

## Phần tử (`elements`): thuộc tính chung

| Thuộc tính | Ý nghĩa |
|---|---|
| `x`, `y`, `scale`, `rotate`, `alpha` | Vị trí neo: nhân vật và đồ vật neo **ở chân hoặc mặt đất**, chữ neo ở tâm |
| `track: [{t, x, y, scale, rotate, alpha, ease}]` | Chuyển động theo keyframe. `ease`: `ease` \| `linear` \| `out` \| `back` |
| `from`, `to` | Thời điểm hiện và ẩn trong shot |
| `enter` | `pop` \| `fade` \| `slide-left` \| `slide-right` \| `drop` (`enterDur` mặc định 0,4s) |
| `exit: "fade"` | Mờ dần trước `to` |
| `motion` | `rock` (chòng chành) \| `bob` (nhấp nhô) \| `shake` |
| `draw: {at, dur, hand}` | **Hiệu ứng bàn tay vẽ:** vẽ nét trong 78% thời lượng, sau đó tô màu. `hand: false` thì vẽ mà không hiện bàn tay |

### `actor`: nhân vật
```json
{"type": "actor", "cast": "ngoquyen", "x": 540, "y": 1330, "scale": 0.62, "facing": 1,
 "costume": {"prop": "scroll"},
 "track": [{"t": 0, "x": -100}, {"t": 2.2, "x": 600, "ease": "linear"}],
 "acting": [{"t": 0, "pose": "carry", "expr": "determined", "cycle": "walk"},
            {"t": 2.2, "pose": "raise", "expr": "shout", "snap": true, "blend": 0.4}]}
```
- `acting`: từ mốc `t`, nhân vật chuyển sang `pose` trong khoảng `blend` giây (mặc định 0,3). `snap: true` cho động tác có độ nảy. `expr` giữ nguyên cho đến khi đổi. `cycle` là động tác lặp.
- `facing: -1` lật nhân vật sang trái. `scale` 0,6 cao khoảng 500px; 0,45 dùng cho nhân vật phụ hoặc đám đông.
- Khi đi bằng `cycle: walk`, phải cho `x` chạy với `ease: linear` để bước chân khớp tốc độ, khoảng 300 px/s ở scale 0,6.
- `blinks: [giây…]`: các thời điểm chớp mắt.

### `prop`: đạo cụ, bối cảnh
```json
{"type": "prop", "name": "riverSection", "x": 540, "y": 1250, "params": {"w": 1000},
 "ptrack": [{"t": 0, "level": 1}, {"t": 2.6, "level": 0.05}]}
```
`ptrack` dùng để tạo chuyển động cho tham số số (ví dụ `level`, `progress`).

| Đạo cụ | Tham số |
|---|---|
| `warship` (thuyền Nam Hán, mũi bên phải) | `sail` |
| `boat` (thuyền nhỏ có người chèo) | `color` |
| `waves` | `w`, `rows`, `speed`, `fill` |
| `stakes` (cọc bịt sắt) | `n`, `h`, `spacing` |
| `riverSection` (mặt cắt sông có bãi cọc) | `w`, `level` 0..1 |
| `seal`, `scroll`, `citadel` (Cổ Loa), `sun`, `cloud`, `tree`, `grass`, `house`, `mountain`, `hill`, `ground` | `color`, `roof`, `w` |
| `arrow` | `dx`, `dy`, `bend`, `dashed`, `progress`, `color` |
| `stamp` (dấu X đỏ), `panel`, `question`, `map` (minh họa, không phải bản đồ địa lý thật) | |
| `finishLine` (vạch đích ô cờ trên đất + hai cột + băng đích) | `w` (700), `h` cột (330), `broken` 0..1 (băng đứt, hai nửa rủ xuống; tạo hoạt hình bằng `ptrack`), `tape: false` (chỉ vạch), `tapeColor`, `label` (chữ trên bảng ngang, vd. "ĐÍCH"), `labelColor`, `labelSize`, `rows` |
| `startLine` (vạch xuất phát ô cờ, không cột) | `w`, `rows`, `label` (chữ sơn trước vạch), `labelColor`, `labelSize` |
| `checkerFlag` = `finishFlag` (cờ ô cờ cắm đất, tự bay) | `h` cán (420), `size` rộng cờ (200), `wind` biên độ (1) |
| `zzz` (chữ Z bay lên, mờ dần, lặp). Neo ngay trên đầu người ngủ | `size` (1), `color` (navy), `speed` (1) |
| `dust` (bụi + vệt tốc độ sau người chạy, tự hoạt hình). Neo ở chân người chạy; cho `track` chạy cùng `x` với nhân vật | `dir` (1 = người chạy nhìn sang phải, bụi bay sang trái; -1 ngược lại), `size`, `n` số cụm (5), `progress` 0..1 độ mạnh, `lines: false` bỏ vệt tốc độ, `color` |
| `thought` = `thoughtBubble` (bóng nghĩ). Neo gần đầu người nghĩ | `dx`, `dy` tâm bóng (170, -260), `w`, `h`, `text`, `size`, `color`, `icon: "pillow"` (hình gối), `iconColor`, `progress` 0..1 (chấm rồi bóng hiện ra) |
| `infoPanel` (bảng thông tin nền tối cho video bản đồ; neo = GIỮA CẠNH TRÊN, cao tự tính; dùng màu theo style) | `w` (760), `label` (nhãn nhỏ viết hoa, vàng), `title` (`\n` tách dòng), `titleSize`, `big` (số lớn), `bigSize`, `bigColor`, `strike` (gạch đỏ qua số ngộ nhận), `bars` [{`label`, `value` 0..1, `color`, `text`}] (tối đa 4), `progress` 0..1 (thanh mọc dần, so le), `source` (tự thêm "NGUỒN: ") |
| `southAmericaMap` (Nam Mỹ MINH HỌA, đơn giản hóa, không chính xác địa lý; neo tâm, ~600x880) | `fill` 0..1 (Amazon loang dần, mặc định 1), `lost` 0..1 (mép đông nam đỏ gạch), `color`, `land`, `label` (mặc định "BẢN ĐỒ MINH HỌA", "" để ẩn) |
| `pin` (chấm định vị + vòng lan + nhãn; neo = điểm cần chỉ) | `label`, `color` (gold), `side` (1 phải / -1 trái / 0 trên), `size`, `progress` |
| `riverPath` (sông uốn nhìn từ trên, to dần về cửa sông, 2 nhánh phụ; ~560x900) | `progress` 0..1 (vẽ dần), `w` (44), `color` (waterDeep), `branches: false` |
| `vaporFlow` ("sông bay": đường cong nét đứt trôi theo t) | `strength` 0..1 (yếu thì mờ và đứt đoạn), `dx`, `dy` (hướng, 700/-250), `n` (4), `gap` (46), `progress`, `color` (navy) |
| `jungleTree` (cây nhiệt đới cao, tán nhiều tầng, dây leo; neo gốc), `stump` (gốc cây bị chặt, không lửa/cưa), `parrot` (vẹt bay ngang, vỗ cánh) | `h`, `color`, `sway` / `size`, `color` / `dir`, `size`, `color` |

### `text`
`{"type": "text", "text": "938", "x": 540, "y": 330, "size": 300, "color": "red", "font": "hand"|"sans", "enter": "pop"}`

### `image` (tùy chọn, khi buộc phải dùng ảnh ngoài)
`{"type": "image", "path": "art/x.png", "x": 540, "y": 900, "w": 800}` (neo ở tâm).

### `clip`: đoạn video thật
Đoạn phim tư liệu có giấy phép tự do, tải bằng `studio/tools/clips.py` vào `projects/<slug>/clips/`. Người que, đạo cụ, chữ vẫn vẽ đè lên được. Dùng khi hình thật kể chuyện tốt hơn hình vẽ (thiên nhiên, con vật, núi lửa, tên lửa, thành phố, phim tư liệu cũ). Mỗi video **tối đa khoảng 30% thời lượng** là video thật; phần còn lại vẫn vẽ bằng code để giữ chất kênh.

```json
{"type": "clip", "path": "clips/trau-hue.mp4", "in": 2, "x": 540, "y": 620, "w": 860, "ratio": 0.62,
 "credit": "lightwrite · CC BY-SA 2.0 · Wikimedia Commons"}
```

| Thuộc tính | Ý nghĩa |
|---|---|
| `path`, `credit` | **Bắt buộc.** `credit` chép nguyên dòng `credit` trong `clips/clips.json` (tác giả · giấy phép · nguồn); engine in nó nhỏ dưới khung |
| `in` | giây bắt đầu trong file (mặc định 0). Thời gian chạy theo `from` của phần tử |
| `speed` | 1 bình thường, 0,5 quay chậm, 2 tua nhanh |
| `loop` | mặc định `true` (hết file thì quay lại); `false` giữ khung cuối |
| `full` | `true`: phủ kín khung 9:16 (chỉ dùng cho video **dọc** hoặc độ phân giải ≥ 1080p, vì cắt rất nhiều). `"fit"`: **cách nên dùng cho video ngang**: cả khung hình 16:9 nét ở giữa (`y`, mặc định 820), nền là chính video đó phóng to làm mờ. `dim` (0,15 với `true`), `vignette`, `blur` (28) |
| khung (khi không `full`) | `x`, `y` (tâm, mặc định 540, 820), `w` (900), `ratio` (cao/rộng; mặc định theo video), `frame`: `polaroid` (mặc định, thẻ ảnh rơi xuống rồi nghiêng nhẹ) · `film` (dải phim có lỗ) · `rounded` · `none`; `rotate`, `scale`, `track`, `enter`, `exit` như mọi phần tử |
| `tone` | chỉnh màu cho hợp phong cách: `none` (mặc định) · `paper` (dịu, ấm, hợp `giay-muc`, `so-tay`) · `sepia` (chuyện xưa) · `bw` · `old` (đen trắng có hạt, phim tư liệu) · `vivid` (`pop`) · `night` (`phim-cam`, `ban-do-toi`) |
| `kenburns` | mức đẩy máy chậm trong suốt phần tử (1,06 với `full`, 1 với khung); `kenburnsOut: true` kéo ra; `focus` [fx, fy] điểm giữ khi đẩy |
| `volume` | 0 (mặc định, tắt tiếng gốc). 0,1–0,3 để nghe tiếng mưa, sóng, đám đông dưới giọng đọc; file phải tải bằng `clips.py ... --audio` |

- Phụ đề tự đổi sang chữ trắng viền đen khi có clip `full` trong shot.
- Render chậm hơn shot vẽ một chút (giải mã video): khoảng 1,5 s máy cho 1 s phim.
- Video ngang 640×360 hiện ở `w` 860 hơi mềm; nên tải ≥ 720p (`clips.py get … --height 1280`, mặc định).

## Trang phục (`cast`)
`headband`, `hat` (`official` | `crown` | `helmet` | `cone` | `cap`), `hatColor`, `beard`, `sash` (+ `sashX: false` để chỉ có một dải đai), `belt`, `cape`, `robe`, `robeTrim`, `body`, `shoes`, `prop` (`spear` | `sword` | `dagger` | `hammer` | `oar` | `flag` | `scroll` | `seal`), `propColor`.

Hóa trang con vật (v2):
- `ears: "bunny"` (hoặc `"rabbit"`): tai thỏ dài, lòng hồng (`earColor`), nhúc nhích theo `wind` khi chạy. **Tự cụp** theo biểu cảm: `sad` 0,9, `asleep` 0,75, `scared` 0,7, `pain` 0,6, `sleepy` 0,55, `embarrassed` 0,5, `yawn` 0,3. `earsDown: 0..1` (hoặc `true`) ghi đè; `earsDown: 0` giữ tai dựng. Đặt trong `costume` của element để đổi theo cảnh.
- `tail: "bunny"`: đuôi bông tròn sau hông (`tailColor`, mặc định trắng).
- `shell: "turtle"` (hoặc một màu, vd. `"#7A5A30"`): mai rùa vòm sau lưng, vân lục giác, viền mai sẫm; nghiêng theo thân. `shellColor` ghi đè màu. Mặc định xanh lá `#6E9B45`.
- Ví dụ: Thỏ `{"body": "white", "ears": "bunny", "tail": "bunny", "sash": "red"}`, Rùa `{"body": "green", "shell": "turtle", "headband": "green"}`.

Màu có thể là tên: `ink`, `paper`, `red`, `navy`, `gold`, `green`, `wood`, `steel`, `water`, `waterDeep`, `white`, `skin`, `sky`, hoặc mã hex.

## Tư thế, biểu cảm, động tác lặp
Chạy `node catalog.mjs` để xem danh sách mới nhất. Bản v1:
- **pose:** stand, carry, raise, ready, thrust, point, cheer, scared, fall, bow, kneel, plead, crossed, think, hammerUp, hammerDown, rowA, rowB, waveA, waveB, sad
- **expr:** neutral, happy, grin, determined, angry, shout, scared, surprised, sad, smug, sly, pain, calm
- **cycle:** walk, run, shake, hammer, row, wave, breathe

Bổ sung v2 (Rùa và Thỏ):
- **pose:** `sleep` (ngồi bệt tựa lưng, chân co chân duỗi, đầu gục; đặt ngay trước thân `tree` để tựa gốc cây), `lie` (nằm ngửa trên đất, đầu về phía sau), `crouch` (khom thấp, chuẩn bị bật), `celebrate` (hai tay giơ chữ V, gối chùng; dùng với `cycle: jump`), `scratch` = `scratchHead` (tay sau gãi sau đầu, cùi chỏ ló sau gáy, đầu hơi cúi; dùng với `cycle: scratch`). Tư thế có thể có trường tùy chọn `nod` (đầu gục về phía mặt) và `lie` (thân chạm đất).
- **expr:** `sleepy` (mắt lim dim), `asleep` (mắt nhắm, miệng chữ o), `yawn` (ngáp), `embarrassed` (má hồng, mồ hôi, miệng méo).
- **cycle:** `crawl` (đi rất chậm, khom người, bước ngắn; cho `x` chạy `linear` khoảng 55–60 px/s ở scale 0,55), `sprint` (chạy nước rút, thân đổ mạnh; khoảng 600–700 px/s ở scale 0,5; ghép prop `dust`), `jump` (nhảy tại chỗ, chu kỳ 0,62 s; dùng với `celebrate` hoặc `cheer`), `doze` (thở khi ngủ, đầu gật nhẹ; dùng với `sleep`/`lie`), `scratch` (gãi đầu; dùng với `scratch`). `crawl` và `sprint` tự có tiếng bước chân.
- **Thức dậy (`wakeUp`)**: không cần tư thế riêng, dùng key `{"t": …, "pose": "scared", "expr": "surprised", "snap": true, "blend": 0.25}` ngay sau `sleep`.
- Scene mẫu: `examples/rua-tho-kit.json`.

## Âm thanh (`sfx`)
`{"t": 0.3, "kind": "drum", "gain": 0.5}` với `kind` thuộc: pop, tap, whoosh, step, drum, gong, splash, crack, scribble, chime, thud, wind, hammer, cheer, paper (giấy trượt), tape (băng dính) (`dur` cho wind và scribble).

Một số âm được tạo **tự động**: tiếng bút khi bàn tay vẽ, tiếng bước chân khi `walk` hoặc `run`, tiếng búa khi `hammer`.

## Camera
`"camera": [{"t": 0, "zoom": 1}, {"t": 3, "zoom": 1.15, "x": 540, "y": 1000}]`: thiếu `x`, `y`, `zoom` ở keyframe đầu thì mặc định là tâm khung (540, 960) và zoom 1, camera lia dần từ đó: phóng to hoặc lia về một điểm.
- `"textFollowsCamera": true` (cấp scene, nên bật cho phim mới): chữ bên trong đạo cụ và phần tử `text` đi theo camera như mọi nét vẽ khác. Mặc định `false` để giữ nguyên các phim cũ (trước đây chữ bỏ qua camera nên lệch khỏi khung `infoPanel` khi phóng to/lia).

## Ngữ pháp phong cách (styles.mjs)
Mỗi phong cách không chỉ đổi màu. Nó còn đổi cách vẽ, và engine tự áp dụng cho mọi nhân vật và đạo cụ:
| Thuộc tính | Giá trị |
|---|---|
| `stroke` | `wobble` (nét run tay) · `chalk` (phấn, đứt quãng nhiều lớp) · `pencil` (chì nhiều nét mảnh) · `marker` (bút dạ) · `woodcut` (khắc gỗ đậm) · `plotter` (nét kỹ thuật mảnh, đều) · `clean` (vector dày) · `neon` (phát sáng) |
| `fill` | phẳng (mặc định) · `offset` (màu in lệch) · `drop` (bóng đổ đen) · `ghost` (tô mờ) · `chalk` · `hatch` (gạch chì) · `grain` (vân giấy dó) |
| `boil`, `boilEvery` | nét rung nhẹ theo khung (cảm giác vẽ tay sống động) |
| `drawMode` | mặc định là bàn tay vẽ · `pop` (bật ra) · `fade` (hiện dần). `hand: false` thì vẽ nét mà không hiện bàn tay |
| `transition` | chuyển cảnh đầu mỗi shot: `fade` · `flash` · `wipe` · `scan` · `iris` · `page` · `smudge` · `cut` (`transitionDur`). Shot có thể ghi đè bằng `transition` |
| `captionBox` | `note` (giấy nhớ vàng) · `sticker` · `intertitle` (khung phim câm) · `tag` (nhãn bản vẽ), kèm `captionTypewriter` |
Đạo diễn nên dựng cảnh khác nhau theo phong cách (bố cục, nhịp, kiểu chữ), không chỉ đổi `style`. Video cần đồ vật như thật thì dùng `studio/engine3d/`.

## Phong cách vệ tinh (`ve-tinh`, `lib/geo.mjs`)
Nền ảnh vệ tinh thật, không người que. Thẻ kiến thức: `studio/references/ve-tinh-anh-that/card.md`. Phim mẫu: `projects/bach-dang-ve-tinh/` (`build_scene.py`).

- Cấp scene: `"satmap": "sat/satmap.json"` (tạo bằng `studio/tools/satmap.py`). Dòng ghi nguồn Esri tự hiện ở góc trên phải khi shot có `satmap` hoặc `globe`.
- Cấp shot: `"view": [{"t": 0, "lat": 20.9, "lon": 106.77, "zoom": 11}, {"t": 3, "lat": …, "lon": …, "zoom": 13, "ease": "ease"}]`. Zoom theo thang Web Mercator (2 ≈ cả Trái Đất, 6 ≈ Việt Nam, 12 ≈ một con sông, 14 ≈ một phường). Khi zoom vào, điểm đích trôi mượt về giữa khung; khi zoom ra, điểm gốc trôi mượt. Shot vệ tinh **không dùng `camera`**.
- Mọi phần tử có thể đặt theo tọa độ: `"geo": [lat, lon]` (+ `dx`, `dy`) thay cho `x`, `y`.

| Phần tử (`type`) | Thuộc tính |
|---|---|
| `satmap` | nền vệ tinh theo `view`. `dim` 0..1, `shade: false` bỏ dải tối trên/dưới |
| `stars`, `globe` | nền sao; quả địa cầu theo cùng `view` (zoom ≤ ~5,5, rồi cắt sang `satmap` cùng tâm và zoom là liền mạch). Cần mức `world` trong satmap |
| `marker` | ghim trắng + vòng lan, `geo`, `label`, `side` (1 phải, -1 trái, 0 trên), `color`, `size` |
| `tag` | nhãn hộp: `text`, `geo` hoặc `x,y`, `align`, `size`, `icon: true` (ghim nhỏ), `bg` (white/orange/blue/red), `color` |
| `route` | đường đi phát sáng: `path` [[lat,lon],…] (tự làm mượt), `color`, `width`, `dashed`, `head` (`arrow`/`dot`), `grow: {at, dur}` vẽ dần, `label`, `labelAt` 0..1, `labelDx`, `labelDy`, `track` (alpha) |
| `area` | vùng khoanh: `path`, `color`, `fillAlpha`, `pulse`, `dashed`, `width` (0 = không viền) |
| `dots` | chấm (cọc, điểm): `points` [[lat,lon]…], `size`, `stagger`, `color` |
| `title` | `kicker` (cam nghiêng), `title` (trắng siêu đậm, gõ từng chữ; `typing: false` tắt), `sub` (cam), `badge`, `x`, `y`, `size` (108), `align` |
| `photo` | thẻ polaroid bay lên: `path`, `x`, `y`, `w`, `ratio` (cắt khung), `focus` [fx,fy], `rotate`, `kenburns` (1,08), `credit` (**bắt buộc** tác giả · giấy phép), `caption`. `full: true` → ảnh nền toàn khung, `dim` |
| `stats` | ô số liệu: `items` [{`icon`, `value`, `label`}], `y`, `w`, `stagger`, `valueSize`. Icon: calendar, ship, stake, water, sword, crown, clock, pin, people, flag, area, ruler |
| `clouds` | mây trôi: `n`, `y0`, `y1`, `speed`, `opacity` |
| `note` | chú thích nhỏ ("*minh họa"): `text`, `x`, `y` |
| `shade` | dải tối trên/dưới thêm: `top`, `bottom` |

Phụ đề của `ve-tinh`: chữ trắng Inter Display Black viền đen. Nên đặt `captions.y` = 1450; giữ ô số liệu và nhãn trên y ≈ 1340.
Render nặng hơn vẽ tay (địa cầu tính từng điểm ảnh): khoảng 4–5 s máy cho 1 s phim.

## Phong cách tỉ phú (`ty-phu`, `lib/typhu.mjs`)
Học từ mẫu `studio/references/ty-phu-anh-that/card.md`. Đoạn mẫu: `examples/styles/ty-phu/sample.json`.

Bố cục cố định (khung 1920): **ô hình** y 0–1080 (ảnh thật, ảnh ghép đôi, clip, hoặc ô tối cho cảnh vẽ bằng code) · **tiêu đề cố định** khoảng y 1140–1210 · **vùng số liệu** khoảng y 1290–1420 (`counter`, `timeline`) · **phụ đề** y 1500 (chữ trắng, chỉ cụm trong `*…*` tô vàng, xem dưới) · biểu tượng QBK mờ ở đáy. Chuyển cảnh mặc định `cut`.

- Cấp scene: `"headline": "KHI BẠN *MUỐN BỎ CUỘC*, HÃY NHỚ…"` (từ trong `*…*` tô vàng, tự xuống tối đa 2 dòng). Hoặc `{text, y, size, maxLines}`. Shot có thể ghi đè bằng `headline` riêng.
- **Màu phụ đề (luật):** chữ mặc định trắng. Máy **không tự chọn** từ để tô; chỉ cụm trong `*…*` được vàng, viết `*một trăm bốn mươi bảy mét*` (cả cụm trong một cặp dấu). Đánh dấu con số kèm đơn vị, tên riêng, từ khóa chính. Mỗi dòng một cụm; không đánh dấu trọn cả dòng (dòng đó sẽ để trắng). `render.mjs` in cảnh báo khi sai luật và không ngắt dòng giữa cụm. Dòng số quá dài: thêm `"size"` nhỏ hơn cho riêng mục phụ đề đó. Code: `lib/highlight.mjs`.
- Cảnh vẽ bằng code: đặt `panel` với `bg` rồi thêm `actor` và `prop` như thường, chân nhân vật khoảng y 1000, scale 0,8–0,9, **giữ trong y < 1080**. Gắn `chip` "Minh họa".

| Phần tử | Thuộc tính |
|---|---|
| `panel` | ô hình. `path` (ảnh `.jpg/.png` hoặc clip `.mp4/.webm/.mov`), `focus` [fx,fy], `kenburns` (ảnh mặc định 1,1; clip 1), `credit` (**bắt buộc** "Tác giả · Giấy phép", hiện dạng nhãn góc dưới trái), `seek` (giây bắt đầu trong clip), `speed`. Ghép đôi: `paths` [{path, focus, credit}, …] + `split` `"v"` (trên–dưới) hoặc `"h"` (trái–phải), `stagger` (0,35 s). Ô trống cho cảnh vẽ: chỉ `bg` |
| `counter` | số đếm nhảy: `value`, `start` (0), `prefix`, `suffix`, `decimals`, `dur` (1,2), `label` (dòng nhỏ dưới), `size` (120), `color` (vàng; `red`), `x`, `y` (1385) |
| `timeline` | dòng năm: `years` [2006, 2007, 2008], `labels`, `at` (chỉ số mốc dừng), `dur`, `y` (1350), `x0`, `x1` |
| `chip` | nhãn nhỏ: `text`, `x`, `y`, `align`, `bg` (`gold`, `dark`, `red`), `size` |
| `quote` | thẻ chữ trích dẫn trong ô hình (gắn chip "Minh họa"): `text` (từ khóa `*vàng*`, tự xuống dòng), `en` (nguyên văn nhỏ, nghiêng), `by` (dòng tác giả, vàng), `size` (60), `y` (tâm, 540), `maxW` (900). Đặt trên `panel` tối hoặc ảnh có `dim` (0..1, làm tối ảnh). Mẫu: `projects/tam-ly-hoc-ve-tien/` |

Đạo cụ hợp phong cách: `rocket` (`flame` 0..1), `fireball` (`progress` 0..1). Sfx: `boom` (nổ), `rocket` (động cơ gầm, đặt `dur`).

Ảnh và clip: chỉ dùng file có giấy phép tự do (CC0, PD, CC BY, CC BY-SA; NASA là phạm vi công cộng). Tải bằng `studio/tools/commons.py`. Clip Commons (`.webm`) dùng trực tiếp trong `panel`. **Ảnh phải đúng sự kiện và đúng năm**, nếu không thì ghi "minh họa". Engine cắt clip thành chuỗi JPEG trong RAM, nên mỗi clip nên ngắn hơn khoảng 10 giây.
## Phong cách BĐS bản đồ tiện ích (`bds-tien-ich`, `lib/tienich.mjs` + `lib/geo.mjs`)
Bản đồ vị trí và tiện ích dự án trên ảnh vệ tinh. Dùng được **mọi phần tử của `ve-tinh`** (satmap, view, route, title, photo…) cộng các phần tử dưới đây (các phần tử này cũng dùng được trong `ve-tinh`). Thẻ: `studio/references/bds-ban-do-tien-ich/card.md`, `bds-ban-do-ha-tang/card.md`. Demo: `projects/_mau-bds-tien-ich/` (`build_scene.py`).

- Tuyến đường thật: `python3 studio/tools/osrm.py pois.json routes.json` → mỗi địa điểm có `km`, `min`, `path` (dán vào `route`). Ghi "ước tính" và "© OpenStreetMap".
- **Camera nghiêng 3D:** shot có `"tilt": 40` hoặc `"tilt": [{"t": 0, "deg": 10}, {"t": 3, "deg": 40}]`, `tiltY` (hàng điểm trục, mặc định giữa khung). Ảnh vệ tinh, `route`, `area`, `dots`, `rings` nằm trên mặt đất và được chiếu phối cảnh; ghim, nhãn, khối 3D đứng thẳng và bám đúng chỗ. Có sương chân trời. Ảnh vệ tinh phải phủ rộng hơn khung: ở 40°, mức Z phủ được view zoom z khi cao ≥ 3400·2^(Z−z) và rộng ≥ 1500·2^(Z−z) px (xem `projects/_mau-bds-tien-ich/fetch_sat.sh`). Khoảng 0,7 s máy cho mỗi khung.

| Phần tử (`type`) | Thuộc tính |
|---|---|
| `route` (thêm) | `neon: true` (quầng + lõi trắng + vệt sáng chạy, `flow: false` tắt, `flowSpeed`), `name` (tên đường viết dọc theo đường), `nameAt` 0..1, `nameSize`, `nameColor`, `nameOffset` |
| `overlay` | ảnh dự án (quy hoạch, mặt bằng) đã nắn khớp vệ tinh bằng `studio/tools/georef.py`: `path` (file .json georef ra), `alpha` (0,8), `reveal: {at, dur}` hiện dần. Nằm trên mặt đất (nghiêng theo `tilt`) |
| `clip` | đoạn video (flycam, quay thực tế người dùng gửi): `path`, `start` (giây trong file gốc), `speed`, `fit` (`cover` + `focus` [fx,fy], hoặc `band`: giữ khung ngang ở giữa, nền mờ), `y` (tâm khung band), `zoom` (phóng dần, 1,06), `dim`, `credit`. Khung cắt sẵn vào `cache/` (không commit). Đánh dấu lô bằng `frame` đặt lên trên |
| `frame` | khung phát sáng tự vẽ dần trên ảnh (đánh dấu block trên ảnh flycam): `x, y, w, h` hoặc `points` [[x,y]…], `color`, `label`, `sub`, `labelSide` (top/bottom), `drawDur` |
| `poi` | ghim kim loại có icon: `geo`, `icon`, `color` (gold, blue, ruby, green, purple, teal, orange, silver), `label`, `sub` (dòng phụ trắng, ví dụ "cách dự án 0,5 km"), `side` (0 trên, 1 phải, -1 trái, `"below"` dưới chân ghim), `size`, `labelSize`, `labelColor`, `pulse: false`, `instant: true` (hiện sẵn, không rơi) |
| `project` | ghim dự án + vòng radar + hộp tên trắng chữ xanh than: `geo`, `label`, `sub`, `icon` (home), `color` (gold), `size` |
| `rings` | vòng bán kính nét đứt theo km thật: `geo`, `km` [1, 3, 5], `color`, `stagger`, `labelAngle` |
| `block` | khối 3D lô đất/tòa nhà: `path` [[lat,lon]…] hoặc `geo` + `size` [rộng m, sâu m] + `rot` (độ); `height` (px), `color` (blue), `label` ("200 m²"), `dims` (chữ vạch kích thước cạnh trước), `grow` |
| `pcard` | thẻ ảnh nhỏ có dải tên + đường nét đứt về điểm: `geo` (điểm neo), `path` (ảnh, cần `credit`) hoặc `icon`, `label`, `color`, `w`, `ratio`, `cdx`, `cdy` (vị trí đáy thẻ so với điểm, mặc định 0, −110) |
| `info` | thẻ dưới: `cat` (chip), `name`, `km`, `min`, `icon`, `color`, `y` |
| `checklist` | tiêu đề viên thuốc đỏ cam + dòng trắng tích xanh: `title`, `items` [chuỗi], `x`, `y`, `w`, `stagger` |
| `legend` | chú giải: `items` [{`color`, `text`}], `cols` (2), `y`, `w` |
| `chapter` | tiêu đề chương chữ vàng kim viền tối: `text`, `sub`, `y` (290), `size` (86), `color` |
| `cta` | nút kêu gọi: `text` ("BÌNH LUẬN:"), `key` (viên đỏ, ví dụ "SKILL"), `y` |

Icon (`poi`, `info`, `pcard`): home, school, cart, hospital, food, plane, train, bus, park, mall, bank, building, coffee, bridge, road, water, stadium, star, gov, clock.
Vùng an toàn: chữ và nhãn cách mép trái phải 40 px (tự né). Phụ đề nên đặt `captions.y` = 1500; giữ thẻ `info`, `checklist`, `cta` trong khoảng y 1180–1440.

## Phong cách BĐS (`bds`, `lib/bds.mjs`)
Video giới thiệu bất động sản: mở đầu trên ảnh vệ tinh → ảnh thật của dự án (thông số, tiện ích) → từng địa điểm lân cận có tuyến đường, km, phút → thẻ kêu gọi. Phần vị trí học từ skill `map-location-video` (thẻ `studio/references/vi-tri-ket-noi-bds/card.md`).
Builder: `"poiMode": "zoom"` → mỗi địa điểm: ghim, máy lao xuống nghiêng 3D sát điểm (`closeZoom` 17,4, `closeTilt` 55, riêng từng điểm được), rồi kéo ra; `order` thêm `summary` (thẻ "Vị trí kết nối" liệt kê km, phút tới mọi địa điểm, `summaryTitle`) và `descend` (bay xuống sát mái tòa nhà: `descendZoom`, `descendTilt`, `descendCenter`, `descendTitle` [2 dòng], `descendSub`); ảnh đầu sau bản đồ tự lao vào; `"walk": {"xfade": 0.8}` nối các ảnh liền một mạch. `"sfx": false` bỏ mọi tiếng hiệu ứng. `"narration": false` bỏ lời đọc và phụ đề; `"music": {"generate": true, "mood": "chill|warm|bright", "bpm", "seed", "gain"}` tự sáng tác nhạc nền bằng `studio/tools/music.py` dài đúng video. Ảnh có `"cam": {fwd, side, up, yaw:[đầu,cuối], pitch, hand, bob, ease, zoom, focus}` thành cảnh quay cầm tay (`bdsClip`, ưu tiên dùng thay `move`: không làm cong tường). **Không viết tay scene này**: điền `projects/<slug>/bds.json` (mẫu `studio/references/vi-tri-ket-noi-bds/bds.example.json`) rồi chạy `python3 studio/tools/bds_build.py projects/<slug>`. Builder lấy tuyến OSRM, tính zoom, tải ảnh vệ tinh, viết `scene.json`. Kiểm tra: `node studio/engine/check_layout.mjs scene.json --sheet sheet.png` (phải 0 lỗi).

- `view` nhận thêm `tilt` (độ, 0 = nhìn thẳng). Có `tilt` thì `satmap` nghiêng 3D (tâm khung luôn là tâm view) và mọi phần tử `geo` chiếu theo phối cảnh. Dùng được cho cả `ve-tinh`.
- Scene đặt `"credit": ""` để tắt dòng Esri góc trên; nguồn nằm trong `bdsFooter`.
- Kích thước viết theo khung 576 px của skill gốc nhân 1,875. Lề 36 (67 px), đáy thẻ cách đáy 84 (158 px). Phụ đề ở trên: `captions.y` = 250.

| Phần tử | Thuộc tính |
|---|---|
| `bdsShade` | lớp tối, sương ở xa, viền tối (đặt ngay sau `satmap` có `shade: false`). `dim` |
| `bdsRoute` | `path` [[lat,lon]…], `sty`, `grow {at, dur}`, `alpha`, `head` (chấm đầu khi đang vẽ), `width` |
| `bdsPin` | ghim kim loại: `geo`, `sty` (gold, blue, ruby, green, violet), `label`, `project: true` (nhãn vàng, to 1,15), `size`, `pop: false` (hiện ngay), `id`, `bottom`/`top` (giới hạn nhãn). Nhãn tự đặt trên/trái/phải, né nhãn và ghim vẽ trước trong cùng khung → đặt ghim dự án trước |
| `bdsCard` | thẻ địa điểm dưới: `cat`, `name`, `km`, `min`, `extra` (chip thứ ba), `sty`, `index`, `total` |
| `bdsBar` | thanh trên: `name`, `area`, `colors` [sty…], `active` (đoạn đang chạy, đầy dần theo cảnh) |
| `bdsHeadline` | chữ mở đầu: `lines` [dòng trắng, dòng vàng], `sub`, `y` |
| `bdsOutro` | thẻ kết: `name`, `tagline`, `cta` (nút vàng), `note` |
| `bdsFooter` | chân: `text`, `credit` |
| `bdsPhoto` | ảnh dự án: `path`, `mode` (`cover` phủ kín; `card` ảnh nguyên trong khung viền vàng trên nền mờ; mặc định ảnh ngang → `card`), `zoom` [1, 1.1], `focus`, `focusTo`, `dim`, `bottom` (đáy khung `card`), `illustration` (true hoặc chữ: ghi "Ảnh minh họa"), `move` {`push` 0..0,35 (máy tiến), `pan`/`tilt` (lia, tỉ lệ khung), `vp` [x,y] điểm tụ xa nhất, `shake`, `ease: "linear"` (đi đều như đi bộ), `dive`/`diveDur` (lao vào từ bản đồ)}: biến ảnh tĩnh thành cảnh quay (vật gần trôi nhanh hơn vật xa), chỉ ở `mode: cover` |
| `bdsClip` | cảnh quay cầm tay dựng sẵn bằng `studio/tools/camwalk.py` (chiều sâu MiDaS → máy quay ảo 3D, tường thẳng): `dir` (thư mục khung + clip.json), `dive`/`diveDur`, `enterDur`, `fadeOut`, `overlay`, `dim`. Renderer phải gọi `await R.prepare(T)` trước `R.frame(T)` |
| `bdsCaption` | `kicker` (nhãn kim loại), `title`, `sub`, `sty`, `y` (neo đáy) |
| `bdsSpecs` | thẻ thông số: `title`, `items` [{`icon`, `label`, `value`}], `y` (đáy). Icon: area, bed, bath, money, key, doc, building, compass, car, calendar, pool, pin, star |
| `bdsChips` | chip tiện ích: `items` [chữ…], `y` (đáy), `sty` |

Icon thẻ địa điểm chọn theo `cat`: y tế/bệnh viện (chữ thập), mua sắm/chợ/siêu thị (túi), giáo dục/trường (mũ), công viên/hồ/sông (cây), giải trí/thể thao (sao), hành chính (tòa nhà), metro/ga (tàu), còn lại (mũi tên).
## Phong cách bản tin vẽ tay (`ban-tin`, `lib/news.mjs`)
Nền giấy kem, icon nét mực mảnh vẽ dần (không bàn tay), điểm đỏ cam `red` và xanh `navy`/`blue`, vạch tiến độ đỏ→xanh trên cùng (tự chạy theo thời lượng), phụ đề karaoke Mali Bold (phần đã đọc chuyển đỏ), cảnh cắt cứng. Thẻ kiến thức: `studio/references/ai-beat-tin-tuc/card.md`. Phim mẫu: `projects/_demo-ban-tin/` (`build_scene.py`).

- Nhịp chuẩn của mẫu: **mỗi cảnh 4–5 s**, mỗi cảnh có `headline` (gõ chữ, dòng nguồn xám), rồi 2–5 yếu tố bật ra cách nhau 0,4–1,8 s. Vùng nội dung y 345–1210; phụ đề ở y 1340, đừng đặt gì từ 1300 đến 1380.
- Icon nét (`type: "prop"`, nên có `draw: {at, dur: 0.5–1.0, hand: false}`): `chip` (`label`, `size`, `color`, `inner`), `people` (`n`, `size`), `lineChart` (`trend` down/up, `value` "-10%", `note`, `w`, `h`, `color`), `barChart` (`values` 0..1 **đúng tỉ lệ số thật**, `labels`), `donut` (`pct`, `label`), `timeline` (`from`, `to`, `progress`, `ticks`, `flag`), `bank` (`label`), `chatWindow`, `calendar` (`top`, `day`), `check`, `arrowCurve` (`dx`, `dy`, `bend`, `dashed`, `color`), `flame`, `laptop` (`screen`), `money`, `scribbleCircle` (`w`, `h`), `underline` (`w`), `qmark`, `signpost`, `rocket`.

| Phần tử (`type`) | Thuộc tính |
|---|---|
| `headline` | `text` (gõ chữ, `cps` 34), `source` ("Nguồn: … · ngày"), `x` 100, `y` 282, `size` 57 |
| `card` | thẻ ảnh: `path`, `credit` (**bắt buộc**), `label` (chữ viết tay dưới ảnh), `w` 400, `ratio`, `rotate`, `focus`, `tape: false`, `frame` `polaroid`/`screen`. Thẻ chữ (không `path`): `site`, `title`, `lines` (một đoạn; `*cụm từ*` được gạch chân đỏ lúc `markAt`), `textSize`, `titleSize`. `enter: "slide-up"` trượt lên. **Không làm giả ảnh chụp bài báo**: thẻ chữ ghi "(tóm tắt)" kèm nguồn |
| `stamp` | con dấu đỏ đập xuống: `text`, `rotate` (-0,32), `size`, `color` |
| `badge` | huy hiệu tròn: `text`, `r`, `color` |
| `bubble` | bóng thoại viền xanh: `text`, `w`, `tail` [dx, dy] |
| `counter` | số chạy rồi dừng: `from`, `to`, `dur` (0,9), `prefix`, `suffix`, `decimals`, `size` 112, `color` |
| `label` | chữ viết tay gõ dần: `text` (`\n` xuống dòng), `size` 52, `color` (`ink`, `red`, `blue`, `gray`), `align`, `underline: true`, `typing: false`, `font: "sans"` |
| `box` | hộp số liệu tô nhạt, viền vẽ dần: `text`, `sub`, `w` 690, `h` 200, `color` (`red`/`blue`); không `text` thì thành thanh (vẽ cột ngang đúng tỉ lệ) |
| `qbox` | hộp câu hỏi đánh số (kết video): `n`, `text`, `w` 820, `h` 160 |

Mọi phần tử nhận `from`, `to`, `exit: "fade"`. Nhạc nền nên rất nhỏ (`gain` 0,05–0,08). Giọng: khoảng 210 âm tiết/phút (Gemini Charon tăng tốc 1,09 lần).
## Phong cách cắt dán (`cat-dan`, `lib/collage.mjs`)
Phim tài liệu cắt dán giấy kiểu Vox. Cách kể và luật bố cục: skill `tai-lieu-cat-dan`. Thẻ: `studio/references/vox-tai-lieu/card.md`. Phim mẫu: `projects/_demo-cat-dan/scene.json`.

- Nền mặc định là giấy báo cũ (cột chữ mờ, vết cà phê, vân giấy). Phụ đề in trên dải giấy xé, font Oswald. Chuyển cảnh mặc định `cut`; thêm `"transition": "tear"` (tờ giấy xé lên).
- Mọi phần tử chuyển động kiểu stop-motion 12 hình/giây, rung nhẹ khi đã nằm yên (`still: true` để tắt). Thuộc tính chung: `x`, `y` (tâm), `rotate`, `scale`, `alpha`, `from`, `to`, `exit: "fade"`, `enter` (`slide` · `drop` · `pop` · `stamp` · `fade` · `none`), `enterDur`, `dir` (cho `slide`: `left`/`right`/`up`/`down`, mặc định theo phía của `x`), `seed` (đổi hình mép cắt).
- Tiếng giấy khi mỗi mảnh vào cảnh (`paper`, `tape`, `thud`, `tap`, `scribble`) mặc định **tắt**. Bật cả phim: `"paperSfx": true`; khi đã bật, tắt một phần tử: `"sfx": false`.
- Font: `QBKHead` (Oswald Bold, chữ cô đặc), `QBKType` (IBM Plex Mono, chữ đánh máy). Cả hai có đủ dấu tiếng Việt.

| Phần tử (`type`) | Thuộc tính |
|---|---|
| `plate` | nền toàn khung: `kind` = `newsprint` · `tan` · `map` (bản đồ cổ mờ) · `cork` (bảng ghim) · `grid` (giấy kẻ ô) · `white` · `kraft` · `red` · `black`, `seed`. Đặt đầu danh sách, `enter: "none"` |
| `cutout` | ảnh thật in halftone, cắt kéo viền trắng: `path`, `w`, `h` (cắt khung, mặc định theo tỉ lệ ảnh), `focus` [fx,fy], `shape` (`cut` · `torn` · `circle` · `alpha` cho PNG đã tách nền), `border` (12), `borderColor`, `offset` (`red`/`yellow`: bóng màu lệch sau ảnh), `offsetBy` [dx,dy], `tone` (`ink` · `red` · `navy`; `yellow` = nền vàng), `bg`, `dot` (cỡ chấm), `contrast` (1,35), `halftone: false` (ảnh xám hạt thay chấm), `censor` [fx, fy, fw, fh] (dải đen che mắt, tọa độ 0..1 trong ảnh), `credit` (**bắt buộc** với ảnh ngoài). Không có ảnh: `silhouette` (`person` · `building` · `house`) + `fill` |
| `scrap` | giấy xé có chữ: `text` (`\n` xuống dòng), `size` (64), `w`, `h`, `color` (`paper` · `news` · `white` · `red` · `yellow` · `black` · `kraft`), `textColor`, `font` (`head` · `type`), `upper: false`, `edge` (`torn` · `cut`), `sides` |
| `headline` | chữ cô đặc khổng lồ: `text`, `size` (150), `bg` (dải màu sau mọi dòng) hoặc `highlight` (`true` = dòng cuối, số hoặc mảng chỉ số dòng; dải vàng quét qua), `color`, `align`, `maxW` |
| `strip` | dải chữ đánh máy, gõ từng chữ: `text`, `size` (34), `w`, `color`, `typing: false`, `typeDur` |
| `stampbox` | dấu mộc đỏ: `text`, `size` (64), `color`, `rotate` (-0,12) |
| `tape` | băng dính: `w` (170), `h`, `rotate`, `color: "red"` |
| `tack` | đinh ghim: `color`, `size` |
| `yarn` | dây đỏ võng giữa các ghim, tự kéo: `points` [[x,y],…], `grow: {at, dur}`, `sag` (26), `width`, `pins: false`, `pinColor` |
| `scribble` | nét bút dạ đỏ tự vẽ: `kind` (`circle` · `underline` · `arrow` · `cross` · `check` · `bracket`), `x`, `y`, `w`, `h`, `points` (cho `arrow`), `bend`, `grow: {at, dur}`, `color`, `width`, `note` (chữ viết tay cạnh nét), `noteX`, `noteY`, `noteSize` |
| `bigstat` | số lớn đếm lên: `value` ("1.288", "45%", "200.000$"), `size` (230), `color`, `count: false`, `countDur`, `label` (nhãn dải giấy đen), `labelColor`, `underline: false` |
| `timeline` | đường chấm + năm đỏ so le: `y`, `x0`, `x1`, `items` [{`year`, `text`, `up`, `color`, `x`}], `stagger` (0,45), `gap` (110), `size` (96) |
| `icons` | lưới biểu tượng: `n`, `cols`, `icon` (`person` · `house` · `coin`), `size` (70), `gap`, `highlight` [chỉ số], hoặc `highlightFrom` + `highlightAt`, `hlColor`, `caption` ("= 3 trên 10"), `stagger` |
| `shape` | hình hình học giấy màu (poster duotone): `kind` (`triangle` · `circle` · `rect` · `bar` · `burst`), `w`, `h`, `color` |
| `doc` | tài liệu: `w`, `h`, `title`, `lines` (14), `highlight` [dòng], `text` (chữ trên dòng tô), `hlColor`, `hlAt` |
| `chart` | biểu đồ tối giản: `kind` (`line` · `bar`), `values`, `max`, `labels`, `color`, `hl` (cột đỏ), `barColor`, `ghost` (đường xám so sánh), `w`, `h`, `grow` |

Render nhanh (khoảng 1,3 s máy cho 1 s phim). Ảnh halftone được tính một lần cho mỗi ảnh và kích thước.

## Mở rộng engine
- Tư thế mới: thêm vào `POSES` trong `lib/character.mjs` (góc tính bằng radian, 0 là thõng xuống, số dương là xoay về hướng mặt).
- Đạo cụ mới: thêm hàm vào `PROPS` trong `lib/props.mjs`. **Chỉ dùng các lệnh Canvas mà `Recorder` hỗ trợ**: path, arc, ellipse, rect, roundRect, fill, stroke, fillText, save/restore, translate/rotate/scale. **Không dùng `clip`.**
- Sau khi thêm, chạy `node catalog.mjs` và render thử một shot.

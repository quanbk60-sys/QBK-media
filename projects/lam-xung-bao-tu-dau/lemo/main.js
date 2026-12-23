// Lâm Xung · Báo Tử Đầu · một trang (ink-wash). ?thumb=1 vẽ ảnh bìa. ?seg=a,b chỉ dựng khung a..b-1 (24 fps) để render từng đoạn.
const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), g = cv.getContext('2d');
await Promise.all([document.fonts.load('italic 600 40px "Cormorant VN"', 'Chữ ơ ư ặ 1279'), document.fonts.load('40px "MaShan"', '林沖豹子頭梁山泊替天行道白虎節堂寶刀野豬山神廟草料場雄星一百零八滄州雪恨忍五將六和寺高俅')]);
const m = await import('./film.js');
await m.init(g, qs);
const sg = qs.get('seg'), [fa, fb] = sg ? sg.split(',').map(Number) : [0, null], off = fa / 24;
window.DUR = fb != null ? (fb - fa) / 24 : m.DUR; window.EV = m.EV || [];
window.render = t => m.render(g, t + off); window.READY = true;

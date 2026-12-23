// Trần Quốc Tuấn · Hưng Đạo Đại Vương · một trang (ink-wash). ?thumb=1 vẽ ảnh bìa. ?seg=a,b chỉ dựng khung a..b-1 (24 fps) để render từng đoạn.
const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), g = cv.getContext('2d');
await Promise.all([document.fonts.load('italic 600 40px "Cormorant VN"', 'Chữ ơ ư ặ Đ 1288'), document.fonts.load('40px "MaShan"', '陳國峻興道大王白藤江延洪檄將士殺韃寬紓民力深根固蒂傳說雲屯烏馬兒忠讓戰元水火')]);
const m = await import('./film.js');
await m.init(g, qs);
const sg = qs.get('seg'), [fa, fb] = sg ? sg.split(',').map(Number) : [0, null], off = fa / 24;
window.DUR = fb != null ? (fb - fa) / 24 : m.DUR; window.EV = m.EV || [];
window.render = t => m.render(g, t + off); window.READY = true;

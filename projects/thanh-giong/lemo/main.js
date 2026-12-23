// Thánh Gióng · một trang (ink-wash). ?thumb=1 vẽ ảnh bìa. ?seg=a,b chỉ dựng khung a..b-1 (24 fps) để render từng đoạn.
const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), g = cv.getContext('2d');
await document.fonts.load('italic 600 40px "Cormorant VN"', 'Chữ ơ ư ặ Đ 1288');
const m = await import('./film.js');
await m.init(g, qs);
const sg = qs.get('seg'), [fa, fb] = sg ? sg.split(',').map(Number) : [0, null], off = fa / 24;
window.DUR = fb != null ? (fb - fa) / 24 : m.DUR; window.EV = m.EV || [];
window.render = t => m.render(g, t + off); window.READY = true;

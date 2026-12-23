// Lịch sử tranh thủy mặc · một trang, một chương (ink-wash). ?thumb=1 vẽ ảnh bìa.
const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), g = cv.getContext('2d');
await Promise.all([document.fonts.load('italic 600 40px "Cormorant VN"', 'Chữ ơ ư ặ 1279'), document.fonts.load('40px "MaShan"', '水墨唐宋诗中有画')]);
const m = await import('./film.js');
await m.init(g, qs);
window.DUR = m.DUR; window.EV = m.EV || []; window.render = t => m.render(g, t); window.READY = true;

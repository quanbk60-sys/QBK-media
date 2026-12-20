// QBK engine3d: lớp giao diện HTML cho 2 phong cách mới (quảng cáo 2.5D, chibi dẫn chuyện).
// uiHTML(e, t, a, ctx) -> chuỗi HTML hoặc null nếu không phải loại của file này.
// e: mục trong shot.texts; t: giây trong cảnh; a: độ hiện (0..1, đã tính mờ vào/ra); ctx: {W, H, T, beat(T), talk(T), esc, src(path)}
import {chibiSVG} from './chibi.js';
import {adHTML, adBg, AD_BGS} from './adui.js';

export const UI_TYPES = ['headline', 'cta', 'price', 'badge', 'vouchers', 'toggle', 'window', 'card', 'chips', 'burst', 'progress', 'presenter', 'bubble', 'stepnum'];
export const BGS = ['navy', 'orange', 'cream', 'promo', 'blush', ...AD_BGS];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const backOut = k => { const c = 1.70158; k = clamp(k) - 1; return 1 + (c + 1) * k * k * k + c * k * k; };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
// *từ* trong chuỗi -> tô màu nhấn
const accent = (s, esc) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\|/g, '<br>');

export function bgHTML(name, T) {
  if (AD_BGS.includes(name)) return adBg(name, T);
  const drift = Math.sin(T * 0.4) * 4;
  switch (name) {
    case 'orange': return `<div class="bg" style="background:radial-gradient(120% 70% at 50% 35%,#ff9a4a 0%,#ff6a1a 55%,#d9480f 100%)"></div><div class="bg dots"></div>`;
    case 'cream': return `<div class="bg" style="background:radial-gradient(120% 80% at 50% 30%,#fffaf2 0%,#f3e6d4 100%)"></div><div class="bg dots dark"></div>`;
    case 'promo': return `<div class="bg" style="background:radial-gradient(110% 70% at 50% ${38 + drift}%,#ff4d4d 0%,#c4122f 55%,#6d0a1c 100%)"></div><div class="bg rays" style="transform:rotate(${T * 6}deg)"></div>`;
    case 'blush': return `<div class="bg" style="background:radial-gradient(110% 75% at 50% 35%,#ffe3ea 0%,#ffb8c9 60%,#f48aa6 100%)"></div>`;
    default: return `<div class="bg" style="background:radial-gradient(90% 55% at ${80 + drift}% 8%,rgba(255,122,47,.32) 0%,rgba(255,122,47,0) 60%),radial-gradient(80% 50% at ${10 - drift}% 92%,rgba(64,110,255,.22) 0%,rgba(64,110,255,0) 60%),linear-gradient(180deg,#121a33 0%,#0a0f1f 100%)"></div><div class="bg grid"></div>`;
  }
}

export function uiHTML(e, t, a, ctx) {
  const {W, H, T, esc} = ctx, from = e.from ?? 0, k = t - from, pop = backOut(k / 0.35), ease = easeOut(k / 0.4);
  const px = (v, d) => (v ?? d) * W, py = (v, d) => (v ?? d) * H;
  const ad = adHTML(e, t, a, ctx); if (ad !== null) return ad;
  switch (e.type) {
    case 'headline': { // tiêu đề lớn 1-2 dòng + dòng phụ
      const y = py(e.y, 0.09);
      return `<div class="hl ${e.size || ''}" style="top:${y}px;opacity:${a};transform:translateY(${(1 - ease) * H * 0.03}px)">${e.kicker ? `<i>${accent(e.kicker, esc)}</i>` : ''}<b>${accent(e.text, esc)}</b>${e.sub ? `<s>${accent(e.sub, esc)}</s>` : ''}</div>`;
    }
    case 'cta': { // nút kêu gọi, đập theo phách + vòng sóng như ngón tay chạm
      const b = ctx.beat(T), y = py(e.y, 0.64), rip = (t * 1.2) % 1;
      return `<div class="cta" style="top:${y}px;opacity:${a};transform:translateX(-50%) scale(${pop * (1 + 0.06 * b)})"><span>${esc(e.text || 'MUA NGAY')}</span>
        <div class="rip" style="transform:translate(-50%,-50%) scale(${0.4 + rip * 1.4});opacity:${(1 - rip) * 0.8}"></div><div class="tapdot"></div></div>`;
    }
    case 'price': { // giá cũ gạch ngang + giá mới thật to
      const y = py(e.y, 0.6);
      return `<div class="price" style="top:${y}px;opacity:${a}">${e.old ? `<s>${esc(e.old)}</s>` : ''}<b style="transform:scale(${pop})">${esc(e.now || '')}<small>${esc(e.unit || '')}</small></b>${e.tag ? `<i>${esc(e.tag)}</i>` : ''}</div>`;
    }
    case 'badge': { // tem tròn răng cưa "-50%"
      const x = px(e.x, 0.76), y = py(e.y, 0.3), s = W * (e.size ?? 0.26), n = 18, pts = [];
      for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 0.86 : 1, an = i / (n * 2) * Math.PI * 2; pts.push(`${50 + Math.cos(an) * 50 * r},${50 + Math.sin(an) * 50 * r}`); }
      return `<div class="badge" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:${a};transform:translate(-50%,-50%) rotate(${-12 + Math.sin(T * 2) * 4}deg) scale(${pop})">
        <svg viewBox="0 0 100 100"><polygon points="${pts.join(' ')}" fill="${e.color || '#FFD23F'}" stroke="#1E1B22" stroke-width="2.5"/></svg><span style="font-size:${s * (e.fs ?? 0.2)}px">${esc(e.text || '')}</span></div>`;
    }
    case 'vouchers': { // thẻ voucher trượt vào lần lượt
      const y = py(e.y, 0.5), gap = e.every ?? 0.3;
      const cards = (e.items || []).map((it, i) => { const kk = easeOut((k - i * gap) / 0.35); if (kk <= 0) return '';
        return `<div class="vc" style="opacity:${kk};transform:translateX(${(1 - kk) * W * 0.6}px)"><div class="vl">${esc(it.value || '')}</div><div class="vr"><b>${esc(it.title || '')}</b><s>${esc(it.note || '')}</s></div><div class="vbtn">${esc(it.button || 'Lưu')}</div></div>`; }).join('');
      return `<div class="vcs" style="top:${y}px;opacity:${a}">${cards}</div>`;
    }
    case 'toggle': { // dòng cài đặt có công tắc bật lên ở giây `at`
      const y = py(e.y, 0.5), on = clamp((t - (e.at ?? from + 0.6)) / 0.2);
      return `<div class="tg ${e.compact ? 'cmp' : ''}" style="top:${y}px;opacity:${a};transform:translateX(-50%) scale(${pop})"><span>${esc(e.text || '')}</span><div class="sw" style="background:${on > 0.5 ? (e.color || '#34C759') : '#3a3f4d'}"><div class="kn" style="transform:translateX(${on * 100}%)"></div></div></div>`;
    }
    case 'window': { // cửa sổ ứng dụng: các dòng hiện dần, có dấu tích
      const y = py(e.y, 0.2), gap = e.every ?? 0.6;
      const rows = (e.items || []).map((it, i) => { const kk = easeOut((k - 0.3 - i * gap) / 0.3); if (kk <= 0) return '';
        const done = e.check !== false && k > 0.3 + i * gap + 0.35;
        return `<div class="row" style="opacity:${kk};transform:translateX(${(1 - kk) * 30}px)"><span class="ck ${done ? 'on' : ''}"></span><span>${accent(it, esc)}</span></div>`; }).join('');
      return `<div class="win" style="top:${y}px;opacity:${a};transform:translateX(-50%) scale(${0.85 + 0.15 * pop})"><div class="bar"><i></i><i></i><i></i><span>${esc(e.title || '')}</span></div><div class="body">${rows}</div></div>`;
    }
    case 'card': { // thẻ ảnh (ảnh của cảnh, đường dẫn tương đối với scene3d.json)
      const y = py(e.y, 0.2), w = W * (e.w ?? 0.7);
      const img = e.src ? `<img src="${ctx.src(e.src)}">` : `<div class="ph" style="height:${W * (e.ph ?? 0.4)}px">${esc(e.placeholder || 'ẢNH')}</div>`;
      return `<div class="card" style="top:${y}px;width:${w}px;opacity:${a};transform:translateX(-50%) rotate(${e.tilt ?? -2}deg) scale(${0.8 + 0.2 * pop})">${img}${e.caption ? `<b>${accent(e.caption, esc)}</b>` : ''}</div>`;
    }
    case 'chips': { // nhãn viên thuốc hiện lần lượt
      const y = py(e.y, 0.45), gap = e.every ?? 0.2;
      const cs = (e.items || []).map((it, i) => { const kk = backOut((k - i * gap) / 0.3); return kk <= 0 ? '' : `<span style="transform:scale(${kk})">${esc(it)}</span>`; }).join('');
      return `<div class="chips" style="top:${y}px;opacity:${a}">${cs}</div>`;
    }
    case 'burst': { // nổ chữ kiểu truyện tranh
      const x = px(e.x, 0.5), y = py(e.y, 0.3), s = W * (e.size ?? 0.42), n = 14, pts = [];
      for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 0.62 : 1, an = i / (n * 2) * Math.PI * 2 + 0.1; pts.push(`${50 + Math.cos(an) * 50 * r},${50 + Math.sin(an) * 42 * r}`); }
      return `<div class="burst" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:${a};transform:translate(-50%,-50%) rotate(${e.rot ?? -6}deg) scale(${pop})">
        <svg viewBox="0 0 100 100"><polygon points="${pts.join(' ')}" fill="${e.color || '#FFD23F'}" stroke="#1E1B22" stroke-width="2.5"/></svg><span style="font-size:${s * (e.fs ?? 0.2)}px">${esc(e.text || '')}</span></div>`;
    }
    case 'progress': { // thanh bước ở đỉnh màn hình
      const n = e.steps || 3, cur = e.current || 1, y = py(e.y, 0.045);
      const segs = Array.from({length: n}, (_, i) => `<i style="background:${i + 1 < cur ? '#FF7A2F' : i + 1 === cur ? `linear-gradient(90deg,#FF7A2F ${clamp(k / (e.dur || 3)) * 100}%,rgba(255,255,255,.25) 0)` : 'rgba(255,255,255,.25)'}"></i>`).join('');
      return `<div class="prog" style="top:${y}px;opacity:${a}">${segs}</div>`;
    }
    case 'presenter': { // nhân vật chibi dẫn chuyện: `poses` [{t, pose, expr}] (t tính trong cảnh)
      let pose = e.pose || 'present', expr = e.expr || 'smile';
      for (const p of e.poses || []) if (p.t <= t) { pose = p.pose ?? pose; expr = p.expr ?? expr; }
      const hgt = H * (e.h ?? 0.27), w = hgt * 2 / 3, x = px(e.x, 0.24), y = py(e.y, 0.86);
      const enter = e.enter === false ? 1 : easeOut(k / 0.45), talk = e.talk === false ? 0 : ctx.talk(T);
      return `<div class="pres" style="left:${x - w / 2}px;top:${y - hgt}px;width:${w}px;height:${hgt}px;opacity:${a};transform:translateY(${(1 - enter) * hgt * 0.5}px) scaleX(${e.flip ? -1 : 1})">${chibiSVG({pose, expr, talk, T, outfit: e.outfit, seed: e.seed || 0})}</div>`;
    }
    case 'bubble': { // bong bóng lời thoại
      const x = px(e.x, 0.62), y = py(e.y, 0.64);
      return `<div class="bub ${e.tail || 'left'}" style="left:${x}px;top:${y}px;opacity:${a};transform:translate(-50%,-50%) scale(${pop})">${accent(e.text || '', esc)}</div>`;
    }
    case 'stepnum': { // số bước lớn + nhãn
      const y = py(e.y, 0.2);
      return `<div class="stp" style="top:${y}px;opacity:${a}"><b style="transform:scale(${pop})">${esc(String(e.n ?? 1).padStart(2, '0'))}</b><span style="transform:translateX(${(1 - ease) * 40}px)">${accent(e.text || '', esc)}</span></div>`;
    }
  }
  return null;
}

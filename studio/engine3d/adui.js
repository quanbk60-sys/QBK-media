// QBK engine3d: khối giao diện cho quảng cáo sản phẩm kiểu tối giản sang trọng (học từ mẫu quang-cao-25d).
// Dùng trong cảnh phẳng ("bg"). Mọi khối có thể có `keys` [{t, x, y, s, r, o, blur, sx}] để di chuyển theo thời gian trong cảnh.
// adHTML(e, t, a, ctx) -> HTML hoặc null; adBg(name, T) -> HTML nền.
export const AD_TYPES = ['photo', 'case', 'bignum', 'txt', 'streak', 'waves', 'flash', 'shopphone', 'vstack', 'pill', 'btn'];
export const AD_BGS = ['dark', 'light', 'deep', 'pink', 'end'];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = k => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
// giá trị theo khóa thời gian (nội suy mượt), không có khóa thì dùng mặc định
function kv(keys, t, key, def) {
  const ks = (keys || []).filter(k => k[key] !== undefined); if (!ks.length) return def;
  if (t <= ks[0].t) return ks[0][key];
  for (let i = 1; i < ks.length; i++) if (t < ks[i].t) { const A = ks[i - 1], B = ks[i], u = ease((t - A.t) / (B.t - A.t)); return A[key] + (B[key] - A[key]) * u; }
  return ks.at(-1)[key];
}
// chữ hiện dần như gõ phím: cps ký tự mỗi giây
const typed = (s, k, cps) => { const ch = Array.from(String(s).normalize('NFC')); return cps ? ch.slice(0, Math.max(0, Math.floor(k * cps))).join('') : ch.join(''); };

export function adBg(name, T) {
  const cone = (op) => `<div class="adcone" style="opacity:${op}"></div>`;
  switch (name) {
    case 'dark': return `<div class="bg" style="background:linear-gradient(180deg,#0a0a0d 0%,#15151a 58%,#1c1c22 70%,#0d0d10 100%)"></div>${cone(1)}<div class="adfloor dk"></div>`;
    case 'light': return `<div class="bg" style="background:radial-gradient(75% 45% at 50% 38%,#ffffff 0%,#eceef1 60%,#dcdee2 100%)"></div><div class="adfloor lt"></div>`;
    case 'deep': return `<div class="bg" style="background:radial-gradient(85% 55% at 50% 48%,#1d2c4f 0%,#0d1527 62%,#070b15 100%)"></div>`;
    case 'pink': return `<div class="bg" style="background:linear-gradient(165deg,#ffffff 0%,#fff1f4 55%,#ffe0e8 100%)"></div>
      <div class="adblob" style="right:-28%;top:-6%;width:86%;height:62%;background:linear-gradient(160deg,#ff6f8d,#ff3d68);transform:rotate(${18 + Math.sin(T * 0.6) * 2}deg)"></div>
      <div class="adblob" style="left:-30%;bottom:-12%;width:60%;height:34%;background:linear-gradient(160deg,#7fe0dc,#3cc4c4);transform:rotate(${-24 + Math.sin(T * 0.5) * 2}deg)"></div>
      <div class="adblob" style="right:-20%;bottom:-10%;width:58%;height:30%;background:linear-gradient(160deg,#ffb3c3,#ff7d98);transform:rotate(${30 - Math.sin(T * 0.5) * 2}deg)"></div>`;
    case 'end': return `<div class="bg" style="background:linear-gradient(180deg,#0b0b0e 0%,#141418 50%,#1a1216 70%,#2a0d18 100%)"></div>${cone(0.9)}
      <div class="bg" style="background:radial-gradient(70% 30% at 50% 100%,rgba(255,40,90,.35) 0%,rgba(255,40,90,0) 70%)"></div><div class="adfloor dk"></div>`;
  }
  return null;
}

export function adHTML(e, t, a, ctx) {
  if (!AD_TYPES.includes(e.type)) return null;
  const {W, H, T, esc} = ctx, from = e.from ?? 0, k = t - from;
  const K = (key, def) => kv(e.keys, k, key, e[key] ?? def);
  const x = K('x', 0.5), y = K('y', 0.5), s = K('s', 1), r = K('r', 0), o = K('o', 1) * a, blur = K('blur', 0);
  const fl = e.float ? Math.sin(T * 2 * Math.PI * 0.35 + (e.phase || 0)) * e.float * H : 0;
  const filt = blur ? `filter:blur(${blur}px);` : '';
  switch (e.type) {
    case 'photo': { // ảnh sản phẩm: `focus` [fx, fy] (tỉ lệ trong ảnh) đặt tại (x, y); `s` = bề ngang ảnh / bề ngang màn hình
      const [fx, fy] = e.focus || [0.5, 0.5], w = s * W, img = ctx.img(e.src), h = img ? w * img.naturalHeight / img.naturalWidth : w;
      const left = x * W - fx * w, top = y * H - fy * h + fl;
      const sh = e.shadow ? `<div class="adshadow" style="left:${x * W - w * 0.32}px;top:${top + h * (e.shadowAt ?? 0.95)}px;width:${w * 0.64}px;height:${w * 0.07}px;opacity:${o * (e.dark ? 0.9 : 0.5)}"></div>` : '';
      const sx = K('sx', 1) * (e.flip ? -1 : 1), tf = `rotate(${r}deg) scaleX(${sx})`;
      // `reflect`: bóng phản chiếu trên sàn bóng, lật quanh đường y = top + h * reflectAt
      const ra = e.reflectAt ?? 1, y0 = top + h * ra;
      const rf = e.reflect ? `<img class="adph adrf" src="${ctx.src(e.src)}" style="left:${left}px;top:${2 * y0 - top - h}px;width:${w}px;transform-origin:50% 50%;transform:scaleY(-1) ${tf};opacity:${o * (e.reflect === true ? 0.22 : e.reflect)};-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,0) 50%,#000 100%)">` : '';
      return `${sh}${rf}<img class="adph" src="${ctx.src(e.src)}" style="left:${left}px;top:${top}px;width:${w}px;transform-origin:${fx * 100}% ${fy * 100}%;transform:${tf};opacity:${o};${filt}">`;
    }
    case 'case': { // hộp sạc đóng nắp vẽ bằng SVG; `sx` co ngang để giả cảnh hộp xoay
      const w = s * W, hh = w * 0.8, sx = K('sx', 1), sk = K('sk', 0), left = x * W - w / 2, top = y * H - hh / 2 + fl;
      const sh = e.shadow !== false ? `<div class="adshadow" style="left:${x * W - w * 0.4 * sx}px;top:${top + hh * 0.97}px;width:${w * 0.8 * sx}px;height:${w * 0.08}px;opacity:${o * 0.55}"></div>` : '';
      const rf = e.reflect ? `<div class="adcase adrf" style="left:${left}px;top:${top + hh * 0.98}px;width:${w}px;height:${hh}px;opacity:${o * 0.18};transform:scaleY(-1) scaleX(${sx});-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,0) 45%,#000 100%)"><svg viewBox="0 0 200 160" preserveAspectRatio="none"><rect x="4" y="4" width="192" height="152" rx="44" fill="#e8e8ec"/></svg></div>` : '';
      return `${sh}${rf}<div class="adcase" style="left:${left}px;top:${top}px;width:${w}px;height:${hh}px;opacity:${o};transform:rotate(${r}deg) scaleX(${sx}) skewY(${sk}deg);${filt}">
        <svg viewBox="0 0 200 160" preserveAspectRatio="none"><defs>
          <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eeeef1"/><stop offset="1" stop-color="#cfd0d5"/></linearGradient>
          <linearGradient id="cs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
          <radialGradient id="ch" cx=".32" cy=".2" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
          <rect x="4" y="4" width="192" height="152" rx="44" fill="url(#cb)"/><rect x="4" y="4" width="192" height="152" rx="44" fill="url(#cs)"/>
          <ellipse cx="70" cy="34" rx="70" ry="26" fill="url(#ch)"/>
          <path d="M6 50 Q100 54 194 50" stroke="#b9bac0" stroke-width="1.6" fill="none"/><path d="M6 52 Q100 56 194 52" stroke="#fff" stroke-width="1.2" fill="none" opacity=".9"/>
          <circle cx="100" cy="88" r="2.6" fill="${e.led || '#9ea3a8'}"/></svg></div>`;
    }
    case 'bignum': { // "01|01" -> 01•01 với chấm đỏ; chữ xám ánh kim, hiện lên từ dưới
      const [L, R] = String(e.text || '01|01').split('|'), rv = easeOut(k / 0.6), size = (e.size ?? 0.13) * H * s;
      return `<div class="adbig" style="top:${y * H}px;font-size:${size}px;opacity:${o};clip-path:inset(${(1 - rv) * 100}% 0 0 0);transform:translateY(${(1 - rv) * size * 0.3}px)">
        <span>${esc(L)}</span>${R !== undefined ? `<i style="opacity:${clamp((k - 0.35) / 0.2)}"></i><span>${esc(R)}</span>` : ''}</div>`;
    }
    case 'txt': { // chữ: `size` (tỉ lệ chiều cao), `color`, `font` (blk|bld), `spaced` (giãn chữ), `cps` (gõ dần), `sub`
      const size = (e.size ?? 0.045) * H, rise = easeOut(k / 0.5);
      const al = e.align === 'left' ? `text-align:left;left:${(e.x ?? 0.08) * W}px;right:auto;` : '';
      const style = `${al}top:${y * H}px;font-size:${size}px;color:${e.color || '#ffffff'};opacity:${o * (e.cps ? 1 : rise)};transform:translateY(${e.cps ? 0 : (1 - rise) * size * 0.4}px);${e.spaced ? `letter-spacing:${e.spaced}em;` : ''}${filt}`;
      const sub = e.sub ? `<s style="color:${e.subColor || e.color || '#fff'};opacity:${clamp((k - (e.subAt ?? 0.4)) / 0.4)}">${esc(e.sub)}</s>` : '';
      const cur = e.cps && k * e.cps < Array.from(String(e.text)).length + 2 ? '<b class="cur"></b>' : '';
      return `<div class="adtxt ${e.font || 'blk'}" style="${style}">${esc(typed(e.text, k, e.cps)).replace(/\|/g, '<br>')}${cur}${sub}</div>`;
    }
    case 'streak': { // vệt sáng lướt ngang
      const u = clamp(k / (e.dur ?? 0.7)), xx = -0.6 + u * 2.2;
      return `<div class="adstreak" style="top:${y * H}px;left:${xx * W}px;opacity:${Math.sin(u * Math.PI) * o}"></div>`;
    }
    case 'waves': { // sóng âm xanh lượn sau sản phẩm
      const n = e.n || 7, hh = (e.h ?? 0.22) * H, sw = e.sw ?? 1.5, paths = [];
      for (let i = 0; i < n; i++) { let d = ''; const amp = hh * (0.18 + 0.32 * (i / n)), f = 1.4 + i * 0.35, ph = T * (2 + i * 0.4) + i;
        for (let px = 0; px <= W; px += 12) { const u = px / W, env = Math.sin(u * Math.PI), yy = hh / 2 + Math.sin(u * f * Math.PI * 2 + ph) * amp * env; d += (px ? 'L' : 'M') + px + ' ' + yy.toFixed(1); }
        paths.push(`<path d="${d}" stroke="${i % 2 ? '#7fb6ff' : '#3f7dff'}" stroke-opacity="${0.35 + 0.5 * (i / n)}" stroke-width="${sw * (1 + (i % 3) / 2)}" fill="none"/>`); }
      return `<svg class="adwaves" viewBox="0 0 ${W} ${hh}" style="top:${y * H - hh / 2}px;height:${hh}px;opacity:${o};${e.glow ? 'filter:drop-shadow(0 0 6px rgba(90,150,255,.9));' : ''}">${paths.join('')}</svg>`;
    }
    case 'flash': { // chớp sáng trắng chuyển cảnh
      const u = clamp(k / (e.dur ?? 0.35)); return `<div class="bg" style="background:${e.color || '#fff'};opacity:${Math.sin(u * Math.PI) * o}"></div>`;
    }
    case 'pill': return `<div class="adpill" style="top:${y * H}px;opacity:${o * easeOut(k / 0.4)}">${e.dot !== false ? '<i></i>' : ''}${esc(e.text || '')}</div>`;
    case 'btn': { const p = 0.92 + 0.08 * easeOut(k / 0.35) + 0.03 * (ctx.beat?.(T) || 0);
      return `<div class="adbtn" style="top:${y * H}px;opacity:${o * clamp(k / 0.25)};transform:translateX(-50%) scale(${p})">${esc(e.text || 'SĂN DEAL NGAY')}</div>${e.sub ? `<div class="adbtnsub" style="top:${y * H + H * 0.058}px;opacity:${o * clamp((k - 0.3) / 0.4)}">${esc(e.sub)}</div>` : ''}`; }
    case 'vstack': { // thẻ ưu đãi trắng có ô biểu tượng màu, trượt vào lần lượt
      const ICON = {ticket: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" fill="none" stroke="#fff" stroke-width="2"/><path d="M9 9l6 6M9 15l2-2M13 11l2-2" stroke="#fff" stroke-width="1.6"/>',
        truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="17" r="1.8" fill="#fff"/><circle cx="17" cy="17" r="1.8" fill="#fff"/>',
        tag: '<path d="M4 12V5h7l9 9-7 7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="9" r="1.5" fill="#fff"/>'};
      const cards = (e.items || []).map((it, i) => { const u = easeOut((k - i * (e.every ?? 0.35)) / 0.45); if (u <= 0) return '';
        return `<div class="advc" style="top:${i * H * (e.gap ?? 0.088)}px;height:${H * 0.07 * (e.k ?? 1)}px;left:${(i % 2) * W * 0.03}px;opacity:${u};transform:translateX(${(1 - u) * -W * 0.5}px) rotate(${(1 - u) * -6}deg)">
          <div class="ic" style="background:${it.color || '#ff3d68'}"><svg viewBox="0 0 24 24">${ICON[it.icon] || ICON.tag}</svg></div><div class="tx"><b>${esc(it.title || '')}</b><s>${esc(it.sub || '')}</s></div></div>`; }).join('');
      return `<div class="advcs" style="top:${y * H}px;left:${(x - 0.38) * W}px;opacity:${o};--k:${e.k ?? 1}">${cards}</div>`;
    }
    case 'shopphone': { // điện thoại hiện trang sản phẩm của shop (HTML), phóng to bằng `s`
      const pw = W * 0.6 * s, ph = pw * 2.05, left = x * W - pw / 2, top = y * H - ph / 2 + fl;
      const bars = n => Array.from({length: n}, (_, i) => `<i style="width:${92 - (i * 17) % 30}%"></i>`).join('');
      return `<div class="adphone" style="left:${left}px;top:${top}px;width:${pw}px;height:${ph}px;font-size:${pw / 22}px;opacity:${o};transform:rotate(${r}deg)">
        <div class="scr"><div class="sb"><b>9:41</b><span>●●● ▮</span></div>
          <div class="sr"><span class="bk">‹</span><div class="se">${esc(e.name || 'Sản phẩm')}</div></div>
          <div class="tb"><b>${esc(e.shop || 'Shop')}</b><span>Cửa hàng</span><span>Ưu đãi</span></div>
          <div class="im"><img src="${ctx.src(e.src)}"></div>
          <div class="bn"><b>${esc(e.big || '01.01')}</b><span>${esc(e.banner || 'Siêu sale đầu năm')}</span></div>
          <div class="nm">${esc(e.name || '')}</div>
          <div class="vr"><em>${esc(e.voucher || 'Voucher')}</em><span>${esc(e.voucherSub || 'Giảm giá hấp dẫn')}</span><b>›</b></div>
          <div class="inf"><b>Thông tin sản phẩm</b>${bars(9)}</div>
          <div class="bt"><span>Thêm vào giỏ hàng</span><b>Mua ngay</b></div></div></div>`;
    }
  }
  return null;
}

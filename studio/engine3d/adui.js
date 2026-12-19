// QBK engine3d: khối giao diện cho quảng cáo sản phẩm kiểu tối giản sang trọng (học từ mẫu quang-cao-25d).
// Dùng trong cảnh phẳng ("bg"). Mọi khối có thể có `keys` [{t, x, y, s, r, o, blur}] để di chuyển theo thời gian trong cảnh.
// adHTML(e, t, a, ctx) -> HTML hoặc null; adBg(name, T) -> HTML nền.
export const AD_TYPES = ['photo', 'case', 'bignum', 'txt', 'streak', 'waves', 'flash', 'shopphone', 'vstack', 'pill', 'btn', 'adprice', 'cartcue'];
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
      const ry = K('ry', null);
      if (ry !== null) { // xoay quanh trục dọc như 3D: `ry` (độ, đặt trong keys để quay, 0..360 = một vòng), `spin` (độ/giây quay đều thêm), `sway` (độ lắc nhẹ)
        // mặt sau của ảnh không có thật nên khi quay quá 90° vẫn hiện mặt trước (kiểu xoay đồng xu), không lật gương chữ.
        let th = ry + (e.spin || 0) * k + (e.sway ? Math.sin(T * 1.3 + (e.phase || 0)) * e.sway : 0);
        let ph = ((th % 360) + 540) % 360 - 180; if (ph > 90) ph -= 180; if (ph < -90) ph += 180;
        const c = Math.cos(ph * Math.PI / 180), sn = Math.sin(ph * Math.PI / 180);
        const thick = (e.thick ?? 0.05) * w, n = 10, src = ctx.src(e.src);
        const shw = Math.max(Math.abs(c), 0.22);
        const sh = e.shadow ? `<div class="adshadow" style="left:${x * W - w * 0.32 * shw}px;top:${top + h * (e.shadowAt ?? 0.95)}px;width:${w * 0.64 * shw}px;height:${w * 0.07}px;opacity:${o * (e.dark ? 0.9 : 0.5)}"></div>` : '';
        // gờ dày: các lớp ảnh tối dần lùi ra sau, chỉ lộ ra khi ốp nghiêng
        const rim = Array.from({length: n}, (_, i) => `<img src="${src}" style="transform:translateZ(${-thick * (i + 1) / n}px);filter:brightness(${0.78 - 0.18 * i / n})">`).join('');
        // ánh sáng lướt: dải sáng chạy qua mặt ốp theo góc xoay (+ `glint` giây trong cảnh: một vệt lướt khi đứng thẳng); mặt chính diện giữ đúng màu ảnh
        const gl = e.glint !== undefined ? clamp((k - e.glint) / 0.9) : 0, gOn = gl > 0 && gl < 1 ? Math.sin(gl * Math.PI) : 0;
        const band = gOn ? -0.3 + gl * 1.6 : 0.5 - sn * 0.9, bop = Math.max(Math.pow(Math.abs(sn), 0.7) * 0.55, gOn * 0.6);
        const mask = `-webkit-mask-image:url('${src}');-webkit-mask-size:100% 100%;mask-image:url('${src}');mask-size:100% 100%`;
        const shade = `<div class="adsheen" style="${mask};background:linear-gradient(${100 + sn * 10}deg,rgba(255,255,255,0) ${(band - 0.22) * 100}%,rgba(255,255,255,${bop}) ${band * 100}%,rgba(255,255,255,0) ${(band + 0.22) * 100}%)${Math.abs(sn) > 0.02 ? `,linear-gradient(90deg,rgba(0,0,0,${Math.max(0, sn) * 0.22}),rgba(0,0,0,0) 50%,rgba(0,0,0,${Math.max(0, -sn) * 0.22}))` : ''}"></div>`;
        return `${sh}<div class="adpersp" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px;perspective:${W * 1.8}px;perspective-origin:${fx * 100}% ${fy * 100}%;opacity:${o};${filt}">
          <div class="adspin" style="transform-origin:${fx * 100}% ${fy * 100}%;transform:rotate(${r}deg) rotateY(${ph}deg)">${rim}<img src="${src}" style="transform:translateZ(0.5px)">${shade}</div></div>`;
      }
      const sh = e.shadow ? `<div class="adshadow" style="left:${x * W - w * 0.32}px;top:${top + h * (e.shadowAt ?? 0.95)}px;width:${w * 0.64}px;height:${w * 0.07}px;opacity:${o * (e.dark ? 0.9 : 0.5)}"></div>` : '';
      return `${sh}<img class="adph" src="${ctx.src(e.src)}" style="left:${left}px;top:${top}px;width:${w}px;transform-origin:${fx * 100}% ${fy * 100}%;transform:rotate(${r}deg);opacity:${o};${filt}">`;
    }
    case 'case': { // hộp sạc đóng nắp vẽ bằng SVG; `sx` co ngang để giả cảnh hộp xoay
      const w = s * W, hh = w * 0.8, sx = K('sx', 1), sk = K('sk', 0), left = x * W - w / 2, top = y * H - hh / 2 + fl;
      const sh = e.shadow !== false ? `<div class="adshadow" style="left:${x * W - w * 0.4 * sx}px;top:${top + hh * 0.97}px;width:${w * 0.8 * sx}px;height:${w * 0.08}px;opacity:${o * 0.55}"></div>` : '';
      return `${sh}<div class="adcase" style="left:${left}px;top:${top}px;width:${w}px;height:${hh}px;opacity:${o};transform:rotate(${r}deg) scaleX(${sx}) skewY(${sk}deg);${filt}">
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
    case 'txt': { // chữ: `size` (tỉ lệ chiều cao), `color`, `font` (blk|bld), `spaced` (giãn chữ), `cps` (gõ dần), `sub`, `halo` (quầng sáng sau chữ: true = trắng, hoặc mã màu) để chữ đọc rõ trên ảnh cận
      const size = (e.size ?? 0.045) * H, rise = easeOut(k / 0.5);
      const style = `top:${y * H}px;font-size:${size}px;color:${e.color || '#ffffff'};opacity:${o * (e.cps ? 1 : rise)};transform:translateY(${e.cps ? 0 : (1 - rise) * size * 0.4}px);${e.spaced ? `letter-spacing:${e.spaced}em;` : ''}${e.halo ? `text-shadow:0 0 ${0.18 * size}px ${e.halo === true ? 'rgba(255,255,255,.95)' : e.halo},0 0 ${0.06 * size}px ${e.halo === true ? 'rgba(255,255,255,.95)' : e.halo};` : ''}${filt}`;
      const sub = e.sub ? `<s style="color:${e.subColor || e.color || '#fff'};opacity:${clamp((k - (e.subAt ?? 0.4)) / 0.4)}">${esc(e.sub)}</s>` : '';
      const cur = e.cps && k * e.cps < Array.from(String(e.text)).length + 2 ? '<b class="cur"></b>' : '';
      return `<div class="adtxt ${e.font || 'blk'}" style="${style}">${esc(typed(e.text, k, e.cps)).replace(/\|/g, '<br>')}${cur}${sub}</div>`;
    }
    case 'streak': { // vệt sáng lướt ngang
      const u = clamp(k / (e.dur ?? 0.7)), xx = -0.6 + u * 2.2;
      return `<div class="adstreak" style="top:${y * H}px;left:${xx * W}px;opacity:${Math.sin(u * Math.PI) * o}"></div>`;
    }
    case 'waves': { // sóng âm xanh lượn sau sản phẩm
      const n = e.n || 7, hh = (e.h ?? 0.22) * H, paths = [];
      for (let i = 0; i < n; i++) { let d = ''; const amp = hh * (0.18 + 0.32 * (i / n)), f = 1.4 + i * 0.35, ph = T * (2 + i * 0.4) + i;
        for (let px = 0; px <= W; px += 12) { const u = px / W, env = Math.sin(u * Math.PI), yy = hh / 2 + Math.sin(u * f * Math.PI * 2 + ph) * amp * env; d += (px ? 'L' : 'M') + px + ' ' + yy.toFixed(1); }
        paths.push(`<path d="${d}" stroke="${i % 2 ? '#7fb6ff' : '#3f7dff'}" stroke-opacity="${0.35 + 0.5 * (i / n)}" stroke-width="${1.5 + (i % 3)}" fill="none"/>`); }
      return `<svg class="adwaves" viewBox="0 0 ${W} ${hh}" style="top:${y * H - hh / 2}px;height:${hh}px;opacity:${o}">${paths.join('')}</svg>`;
    }
    case 'flash': { // chớp sáng trắng chuyển cảnh
      const u = clamp(k / (e.dur ?? 0.35)); return `<div class="bg" style="background:${e.color || '#fff'};opacity:${Math.sin(u * Math.PI) * o}"></div>`;
    }
    case 'pill': return `<div class="adpill" style="top:${y * H}px;opacity:${o * easeOut(k / 0.4)}">${e.dot !== false ? '<i></i>' : ''}${esc(e.text || '')}</div>`;
    case 'btn': { const p = 0.92 + 0.08 * easeOut(k / 0.35) + 0.03 * (ctx.beat?.(T) || 0);
      return `<div class="adbtn" style="top:${y * H}px;opacity:${o * clamp(k / 0.25)};transform:translateX(-50%) scale(${p})">${esc(e.text || 'SĂN DEAL NGAY')}</div>${e.sub ? `<div class="adbtnsub" style="top:${y * H + H * 0.058}px;opacity:${o * clamp((k - 0.3) / 0.4)}">${esc(e.sub)}</div>` : ''}`; }
    case 'adprice': { // khung giá kiểu tối giản: giá cũ gạch ngang (`old`), nhãn giảm (`off`), giá mới nổi bật (`now`); `oldLabel`, `nowLabel`; mốc `strikeAt`, `offAt`, `nowAt` (giây trong cảnh); `dark` chữ trắng; `compact` một hàng
      const sz = (e.size ?? 1) * H, dk = !!e.dark, strike = easeOut((k - (e.strikeAt ?? 0.4)) / 0.35), offk = k - (e.offAt ?? 0.8), nowk = k - (e.nowAt ?? 1.2);
      const offPop = offk < 0 ? 0 : 1 + 0.25 * Math.sin(clamp(offk / 0.35) * Math.PI), nowPop = nowk < 0 ? 0 : easeOut(nowk / 0.3) * (1 + 0.12 * Math.sin(clamp(nowk / 0.4) * Math.PI)) * (1 + 0.025 * (ctx.beat?.(T) || 0));
      const oldC = dk ? 'rgba(255,255,255,.62)' : '#8b8b94', nowC = dk ? '#ffffff' : '#16161a';
      const oldH = `<span class="o" style="color:${oldC};font-size:${sz * (e.compact ? 0.024 : 0.032)}px;opacity:${clamp(k / 0.3)}">${e.oldLabel ? `<em>${esc(e.oldLabel)}</em> ` : ''}<span class="st">${esc(e.old || '')}<i style="width:${strike * 104}%"></i></span></span>`;
      const offH = `<span class="d" style="font-size:${sz * (e.compact ? 0.022 : 0.034)}px;opacity:${offk < 0 ? 0 : clamp(offk / 0.15)};transform:scale(${offPop}) rotate(-4deg)">${esc(e.off || '')}</span>`;
      const nowH = `<span class="n" style="color:${nowC};font-size:${sz * (e.compact ? 0.05 : 0.088)}px;opacity:${nowk < 0 ? 0 : clamp(nowk / 0.2)};transform:scale(${nowPop})">${e.nowLabel ? `<em style="font-size:${e.compact ? 0.4 : 0.3}em">${esc(e.nowLabel)}</em>` : ''}${esc(String(e.now || '').replace(/đ$/, ''))}<small>${/đ$/.test(e.now || '') ? 'đ' : ''}</small></span>`;
      return e.compact ? `<div class="adpr cmp" style="top:${y * H}px;opacity:${o}">${oldH}${nowH}${offH}</div>`
        : `<div class="adpr" style="top:${y * H}px;opacity:${o}"><div>${oldH}</div><div style="margin:${sz * 0.014}px 0 ${sz * 0.03}px">${offH}</div><div>${nowH}</div></div>`;
    }
    case 'cartcue': { // biểu tượng giỏ hàng + mũi tên nhảy xuống, chỉ người xem tới link giỏ hàng bên dưới video
      const sz = (e.size ?? 0.05) * H, b = Math.abs(Math.sin(T * Math.PI * 1.6)), u = easeOut(k / 0.4);
      const chev = [0, 1].map(i => `<path d="M6 ${4 + i * 9} L16 ${12 + i * 9} L26 ${4 + i * 9}" fill="none" stroke="${e.color || '#ff2d55'}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${0.55 + 0.45 * i}"/>`).join('');
      return `<div class="adcart" style="top:${y * H}px;opacity:${o * u}">
        <svg style="width:${sz}px;height:${sz}px" viewBox="0 0 32 32"><path d="M3 6h4l3.2 14.5h14.6L28 10H9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="26" r="2.3" fill="#fff"/><circle cx="23" cy="26" r="2.3" fill="#fff"/></svg>
        ${e.text ? `<span style="font-size:${sz * 0.36}px">${esc(e.text)}</span>` : ''}
        <svg style="width:${sz * 0.7}px;height:${sz * 0.68}px;transform:translateY(${b * sz * 0.22}px)" viewBox="0 0 32 31">${chev}</svg></div>`;
    }
    case 'vstack': { // thẻ ưu đãi trắng có ô biểu tượng màu, trượt vào lần lượt
      const ICON = {ticket: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z" fill="none" stroke="#fff" stroke-width="2"/><path d="M9 9l6 6M9 15l2-2M13 11l2-2" stroke="#fff" stroke-width="1.6"/>',
        truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="17" r="1.8" fill="#fff"/><circle cx="17" cy="17" r="1.8" fill="#fff"/>',
        tag: '<path d="M4 12V5h7l9 9-7 7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="9" r="1.5" fill="#fff"/>'};
      const cards = (e.items || []).map((it, i) => { const u = easeOut((k - i * (e.every ?? 0.35)) / 0.45); if (u <= 0) return '';
        return `<div class="advc" style="top:${i * H * 0.088}px;left:${(i % 2) * W * 0.03}px;opacity:${u};transform:translateX(${(1 - u) * -W * 0.5}px) rotate(${(1 - u) * -6}deg)">
          <div class="ic" style="background:${it.color || '#ff3d68'}"><svg viewBox="0 0 24 24">${ICON[it.icon] || ICON.tag}</svg></div><div class="tx"><b>${esc(it.title || '')}</b><s>${esc(it.sub || '')}</s></div></div>`; }).join('');
      return `<div class="advcs" style="top:${y * H}px;left:${(x - 0.38) * W}px;opacity:${o}">${cards}</div>`;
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

// QBK engine3d: đồ vật cho phong cách "quảng cáo sản phẩm 2.5D" (sân khấu, đèn rọi, sản phẩm, chữ số khổng lồ phía sau).
// promoLib(THREE, h) trả về các hàm dựng đồ vật; lib3d.js gộp vào LIB. h = {canvasTex, shadow, image(src)}.
// Chuyển động chung (float, spin, pulse theo phách) do lib3d.js áp cho mọi đồ vật, không nằm ở đây.
export function promoLib(THREE, h) {
  const {canvasTex, shadow} = h;
  const gloss = (color, o = {}) => new THREE.MeshPhysicalMaterial({color, roughness: o.roughness ?? 0.28, metalness: o.metalness ?? 0, clearcoat: o.clearcoat ?? 1, clearcoatRoughness: 0.15, envMapIntensity: o.env ?? 1});
  const metal = (color) => new THREE.MeshStandardMaterial({color, metalness: 1, roughness: 0.25, envMapIntensity: 1.2});

  // nhãn chữ vẽ trên canvas (dùng cho chai, hũ, hộp)
  function labelTex(p, w = 512, hgt = 512) {
    return canvasTex(w, hgt, (c, W, H) => {
      c.fillStyle = p.labelColor || '#f6efe6'; c.fillRect(0, 0, W, H);
      c.fillStyle = p.accent || '#c8462b'; c.fillRect(0, H * 0.72, W, H * 0.05);
      c.textAlign = 'center'; c.fillStyle = p.ink || '#231a17';
      c.font = `${Math.round(H * 0.15)}px Blk`; c.fillText(String(p.brand || 'QBK').toUpperCase(), W / 2, H * 0.36);
      c.font = `${Math.round(H * 0.075)}px Bld`; c.fillText(String(p.label || '').toUpperCase(), W / 2, H * 0.52);
      if (p.small) { c.font = `${Math.round(H * 0.05)}px Bld`; c.globalAlpha = 0.7; c.fillText(String(p.small), W / 2, H * 0.64); c.globalAlpha = 1; }
    });
  }

  const L = {
    // phông nền cong liền sàn (cyclorama): `color`, `glossy` (sàn bóng phản chiếu)
    backdrop(p) {
      const w = p.width || 40, R = p.r || 5, floorL = p.depth || 14, wallH = p.h || 30, segs = 64;
      const L1 = floorL, L2 = Math.PI / 2 * R, total = L1 + L2 + wallH;
      const geo = new THREE.PlaneGeometry(w, total, 1, segs), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const s = (pos.getY(i) / total + 0.5) * total; let y, z; // s: 0 at front edge of floor -> up the wall
        if (s <= L1) { y = 0; z = floorL / 2 - s; }
        else if (s <= L1 + L2) { const a = (s - L1) / R; y = R - R * Math.cos(a); z = floorL / 2 - L1 - R * Math.sin(a); }
        else { y = R + (s - L1 - L2); z = floorL / 2 - L1 - R; }
        pos.setXYZ(i, pos.getX(i), y, z);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({color: p.color || '#231a24', roughness: p.glossy ? 0.22 : 0.75, clearcoat: p.glossy ? 0.8 : 0, clearcoatRoughness: 0.25, envMapIntensity: 0.4}));
      m.receiveShadow = true; return new THREE.Group().add(m);
    },
    // đèn rọi từ trên + vệt sáng hình nón (beam): `at` là vị trí cây đèn, `target` điểm rọi
    spot(p) {
      const g = new THREE.Group(), col = p.color || '#fff1dc', tgt = p.target || [0, 0, 0];
      const L = new THREE.SpotLight(col, p.intensity ?? 260, 40, (p.angle ?? 26) * Math.PI / 180, 0.55, 1.6);
      L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0005; L.shadow.radius = 5;
      const tObj = new THREE.Object3D(); g.add(L, tObj); L.target = tObj;
      g.userData.aim = () => { tObj.position.set(tgt[0] - g.position.x, tgt[1] - g.position.y, tgt[2] - g.position.z); };
      if (p.beam !== false) {
        const len = Math.hypot(...tgt.map((v, i) => v - (p.at || [0, 8, 0])[i])), rad = Math.tan((p.angle ?? 26) * Math.PI / 180) * len;
        const tx = canvasTex(4, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, rad, len, 48, 1, true), new THREE.MeshBasicMaterial({map: tx, color: col, transparent: true, opacity: p.beam ?? 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}));
        cone.userData.len = len; cone.name = 'beam'; g.add(cone);
        g.userData.aimBeam = () => { const from = g.position.clone(), to = new THREE.Vector3(...tgt), dir = to.clone().sub(from).normalize();
          cone.position.copy(dir.clone().multiplyScalar(len / 2)); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); };
      }
      g.userData.update = (q) => { g.userData.aim(); g.userData.aimBeam?.(); const on = q.on ?? p.on ?? 1; L.intensity = (p.intensity ?? 260) * on; const b = g.getObjectByName('beam'); if (b) b.material.opacity = (p.beam ?? 0.35) * on; };
      return g;
    },
    // bục trưng bày tròn
    podium(p) {
      const r = p.r || 1.3, hh = p.h || 0.5, g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hh, 96), gloss(p.color || '#f1e7dd', {roughness: 0.35}));
      body.position.y = hh / 2; g.add(body);
      if (p.rim !== false) { const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 12, 128), metal(p.rimColor || '#d6b46a')); rim.rotation.x = Math.PI / 2; rim.position.y = hh; g.add(rim); }
      return shadow(g);
    },
    // vòng neon phía sau sản phẩm (sáng lên với bloom)
    ring(p) {
      const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color: '#000', emissive: p.color || '#ff6a2a', emissiveIntensity: p.glow ?? 3});
      const ring = new THREE.Mesh(new THREE.TorusGeometry(p.r || 1.6, p.t || 0.05, 16, 160), m); g.add(ring);
      g.userData.update = q => { m.emissiveIntensity = (p.glow ?? 3) * (q.on ?? 1); }; return g;
    },
    // chai serum / nước hoa: thân bóng, nắp kim loại, nhãn chữ phía trước
    bottle(p) {
      const g = new THREE.Group(), R = p.r || 0.34, H = p.h || 1.25, pts = [];
      const prof = [[0, 0], [R * 0.92, 0], [R, 0.05], [R, H * 0.78], [R * 0.92, H * 0.86], [R * 0.45, H * 0.92], [R * 0.32, H * 0.94], [R * 0.32, H]];
      for (const [x, y] of prof) pts.push(new THREE.Vector2(x, y));
      const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), gloss(p.color || '#c8462b', {roughness: 0.18})); g.add(body);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.42, R * 0.42, H * 0.3, 64), metal(p.cap || '#d6b46a')); cap.position.y = H + H * 0.15; g.add(cap);
      const capTop = new THREE.Mesh(new THREE.SphereGeometry(R * 0.42, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal(p.cap || '#d6b46a')); capTop.scale.y = 0.35; capTop.position.y = H * 1.3; g.add(capTop);
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.006, R * 1.006, H * 0.5, 64, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({map: labelTex(p, 512, 400), roughness: 0.55}));
      lab.position.y = H * 0.4; g.add(lab);
      return shadow(g);
    },
    // hũ kem: thân thấp + nắp
    jar(p) {
      const g = new THREE.Group(), R = p.r || 0.6, H = p.h || 0.55;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.96, H, 96), gloss(p.color || '#f3ece4', {roughness: 0.2})); body.position.y = H / 2; g.add(body);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.02, R * 1.02, H * 0.45, 96), metal(p.cap || '#d6b46a')); lid.position.y = H + H * 0.22; g.add(lid);
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.004, R * 0.97, H * 0.8, 64, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({map: labelTex(p, 512, 256), roughness: 0.55}));
      lab.position.y = H / 2; g.add(lab);
      return shadow(g);
    },
    // hộp sản phẩm (giày, điện thoại...): mặt trước in nhãn
    pack(p) {
      const [w, hh, d] = p.size || [1.2, 1.5, 0.45], side = gloss(p.color || '#1d1d22', {roughness: 0.4, clearcoat: 0.6});
      const front = new THREE.MeshStandardMaterial({map: labelTex({...p, labelColor: p.color || '#1d1d22', ink: p.ink || '#ffffff'}, 512, 640), roughness: 0.45});
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), [side, side, side, side, front, side]); m.position.y = hh / 2;
      return shadow(new THREE.Group().add(m));
    },
    // ảnh sản phẩm thật của người dùng (PNG nền trong suốt) dựng thành tấm phẳng đứng, có bóng đổ mềm
    product(p) {
      const g = new THREE.Group(), img = h.image(p.src), H = p.h || 1.6;
      const asp = img ? img.naturalWidth / img.naturalHeight : 0.7, Wd = H * asp;
      let map = null; if (img) { map = new THREE.Texture(img); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true; }
      // ảnh chụp thật đã có ánh sáng sẵn: mặc định giữ nguyên màu ảnh (không để đèn màu sân khấu làm ám), `lit: true` để đèn chiếu lên
      const mo = {map, color: map ? (p.lit ? '#ffffff' : '#f4f4f4') : '#bbbbbb', transparent: true, alphaTest: 0.04, side: THREE.DoubleSide};
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(Wd, H), p.lit ? new THREE.MeshStandardMaterial({...mo, roughness: 0.6}) : new THREE.MeshBasicMaterial({...mo, toneMapped: false}));
      plane.position.y = H / 2; plane.castShadow = true; plane.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5});
      g.add(plane);
      const blob = canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(Wd * 1.1, Wd * 0.35), new THREE.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; sh.name = 'blob';
      g.add(sh); return g;
    },
    // chữ khổng lồ đặt trong cảnh (vd "12.12", "-50%"): `text`, `color`, `accent` (tô màu phần sau dấu "|"), `size` (chiều cao, đơn vị cảnh)
    text3d(p) {
      const parts = String(p.text || '').split('|'), fontPx = 220, pad = 30;
      const cv = document.createElement('canvas').getContext('2d'); cv.font = `${fontPx}px ${p.font || 'Blk'}`;
      const ws = parts.map(s => cv.measureText(s).width), tw = ws.reduce((a, b) => a + b, 0) + pad * 2, th = fontPx * 1.25;
      const tx = canvasTex(Math.ceil(tw), Math.ceil(th), (c, W, H) => {
        c.font = `${fontPx}px ${p.font || 'Blk'}`; c.textBaseline = 'middle'; let x = pad;
        parts.forEach((s, i) => { c.fillStyle = i ? (p.accent || '#ff3b30') : (p.color || '#ffffff');
          if (p.outline) { c.lineWidth = 10; c.strokeStyle = c.fillStyle; c.strokeText(s, x, H / 2 + fontPx * 0.04); } else c.fillText(s, x, H / 2 + fontPx * 0.04); x += ws[i]; });
      });
      tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
      const S = p.size || 2.4, Wd = S * tw / th;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(Wd, S), new THREE.MeshStandardMaterial({map: tx, transparent: true, roughness: 0.5, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: p.glow ?? 0.25, depthWrite: false, side: THREE.DoubleSide}));
      m.position.y = S / 2; const g = new THREE.Group().add(m);
      g.userData.update = q => { m.material.opacity = q.on ?? p.on ?? 1; }; return g;
    },
    // hạt lấp lánh trôi chậm
    sparkles(p) {
      const g = new THREE.Group(), n = p.n || 60, [ax, ay, az] = p.area || [6, 4, 3], r = (() => { let s = 99; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
      const tx = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,200,.6)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
      const sp = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tx, color: p.color || '#ffe2a8', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false}));
        s.userData = {x: (r() - 0.5) * ax, y: r() * ay, z: (r() - 0.5) * az, ph: r() * 6.28, sp: 0.2 + r() * 0.4, sz: 0.04 + r() * 0.09}; g.add(s); sp.push(s); }
      g.userData.update = (q, T) => { for (const s of sp) { const u = s.userData, y = (u.y + T * u.sp) % ay, tw = 0.5 + 0.5 * Math.sin(T * 3 + u.ph); s.position.set(u.x + Math.sin(T * 0.7 + u.ph) * 0.15, y, u.z); s.scale.setScalar(u.sz * (0.4 + tw)); s.material.opacity = tw * (q.on ?? 1); } };
      return g;
    },
    // điện thoại có màn hình gian hàng (vẽ bằng canvas): `screen` {shop, title, price, old, button, color}
    phone(p) {
      const g = new THREE.Group(), w = 1.1, hh = 2.25, d = 0.1, sc = p.screen || {};
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), gloss('#1a1a1d', {roughness: 0.25, metalness: 0.3})); body.position.y = hh / 2; g.add(body);
      const tx = canvasTex(540, 1100, (c, W, H) => {
        const acc = sc.color || '#ee4d2d'; c.fillStyle = '#f5f5f5'; c.fillRect(0, 0, W, H);
        c.fillStyle = acc; c.fillRect(0, 0, W, 150); c.fillStyle = '#fff'; c.font = '40px Blk'; c.fillText(String(sc.shop || 'QBK SHOP').toUpperCase(), 30, 100);
        c.fillStyle = '#ffffff'; c.fillRect(20, 170, W - 40, 470); const gr = c.createLinearGradient(0, 170, 0, 640); gr.addColorStop(0, '#fde9df'); gr.addColorStop(1, '#f7cbb8'); c.fillStyle = gr; c.fillRect(30, 180, W - 60, 450);
        // sản phẩm minh họa: chai vẽ đơn giản
        c.fillStyle = sc.productColor || '#c8462b'; c.beginPath(); c.roundRect(W / 2 - 70, 300, 140, 290, 30); c.fill(); c.fillStyle = '#d6b46a'; c.fillRect(W / 2 - 30, 240, 60, 70); c.fillStyle = '#f6efe6'; c.fillRect(W / 2 - 70, 400, 140, 110);
        c.fillStyle = '#222'; c.font = '34px Bld'; c.fillText(String(sc.title || 'Sản phẩm').slice(0, 26), 30, 700);
        c.fillStyle = acc; c.font = '64px Blk'; c.fillText(String(sc.price || ''), 30, 790);
        if (sc.old) { c.fillStyle = '#999'; c.font = '32px Bld'; const x = 40 + c.measureText(String(sc.price || '')).width * 1.9; c.fillText(String(sc.old), Math.min(x, 330), 785); }
        c.fillStyle = '#fff2ee'; c.fillRect(30, 830, W - 60, 70); c.fillStyle = acc; c.font = '30px Bld'; c.fillText(String(sc.voucher || 'Mã giảm giá • Freeship'), 50, 876);
        c.fillStyle = acc; c.beginPath(); c.roundRect(30, 950, W - 60, 110, 20); c.fill(); c.fillStyle = '#fff'; c.font = '44px Blk'; c.textAlign = 'center'; c.fillText(String(sc.button || 'MUA NGAY').toUpperCase(), W / 2, 1022);
      });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, hh * 0.92), new THREE.MeshBasicMaterial({map: tx, color: '#d8d8d8'})); scr.position.set(0, hh / 2, d / 2 + 0.002); g.add(scr);
      return shadow(g);
    },
  };
  return L;
}

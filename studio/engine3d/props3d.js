// QBK engine3d: đồ vật cho video "ESP32 làm robot, drone, nhà thông minh" (esp32board, drone, house, relay, thermo, phone, router,
// packet, wave, obstacle, facebox). Cùng phong cách 3D thực tế với qbkrobo. Kích thước tham chiếu ghi trong README.
import * as THREE from 'three';
await Promise.all([document.fonts.load('700 20px Bld'), document.fonts.load('20px Blk')]).catch(() => {});

const SANS = 'Bld,sans-serif', MONO = 'Bld,monospace', TAU = Math.PI * 2;
const M = (color, rough = 0.6, metal = 0, o = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...o});
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
const tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const add = (g, m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
const bx = (g, w, h, d, mt, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); return add(g, o); };
const cy = (g, r, h, mt, x = 0, y = 0, z = 0, ax = 'y', seg = 32, r2) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, h, seg), mt); o.position.set(x, y, z); if (ax === 'x') o.rotation.z = Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; return add(g, o); };
const sph = (g, r, mt, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mt); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return add(g, o); };
const wrapS = (g, s) => { g.scale.setScalar(s); const r = new THREE.Group(); r.add(g); return r; };
const clamp01 = v => Math.max(0, Math.min(1, v));
function rrPath(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function T_(c, s, x, y, size, col = '#fff', align = 'left', weight = 700, font = SANS) { c.fillStyle = col; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
// hộp bo góc: w (x) h (y, 0..h) d (z), bán kính góc r
function rbox(w, h, d, r, mt, bev = 0.8) { const geo = new THREE.ExtrudeGeometry(rrShape(w - 2 * bev, d - 2 * bev, Math.max(0.1, r - bev)), {depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 12}); geo.rotateX(-Math.PI / 2); geo.translate(0, bev, 0); const m = new THREE.Mesh(geo, mt); m.castShadow = m.receiveShadow = true; return m; }
const glowTex = (() => { let t; return () => t || (t = (() => { const c = cv(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return tx(c); })()); })();
const glow = (color, size, op = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op})); s.scale.setScalar(size); return s; };
const led = (color, on = 1) => new THREE.MeshStandardMaterial({color: 0x1a1a1a, emissive: color, emissiveIntensity: on, roughness: 0.3});

/* ============================== ESP32-S3 DevKit N16R8 ============================== */
// đơn vị mm (nhóm ngoài co 0.01). Dài theo x: USB-C ở -x, anten ở +x. Mặt trên = +y.
const J1 = ['3V3', '3V3', 'RST', '4', '5', '6', '7', '15', '16', '17', '18', '8', '3', '46', '9', '10', '11', '12', '13', '14', '5V', 'G'];
const J3 = ['G', 'TX', 'RX', '1', '2', '42', '41', '40', '39', '38', '37', '36', '35', '0', '45', '48', '47', '21', '20', '19', 'G', 'G'];
export const PROPS = {};

PROPS.esp32board = (p = {}) => {
  const g = new THREE.Group(), W = 69, D = 25.4, T = 1.6, PXX = 28;
  const c = cv(W * PXX, D * PXX), x = c.getContext('2d'), m = v => v * PXX, P = (mx, mz) => [(mx + W / 2) * PXX, (mz + D / 2) * PXX];
  const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#171a21'); gr.addColorStop(1, '#0f1217'); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
  // dải đồng + lỗ chân
  const x0 = -27;
  for (const [row, z, names] of [[0, -11.43, J1], [1, 11.43, J3]]) names.forEach((n, i) => { const [cx, cz] = P(x0 + i * 2.54, z); x.fillStyle = '#d9b45a'; x.beginPath(); x.arc(cx, cz, m(0.95), 0, TAU); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(cx, cz, m(0.45), 0, TAU); x.fill();
    x.save(); x.translate(cx, cz + (row ? -m(2.6) : m(2.6))); x.rotate(-Math.PI / 2); T_(x, n === 'G' ? 'GND' : n, 0, 0, m(1.15), '#e9edf2', row ? 'left' : 'right', 700, MONO); x.restore(); });
  // viền mỏng, lỗ bắt vít, linh kiện dán
  x.strokeStyle = 'rgba(80,140,255,.35)'; x.lineWidth = m(0.25); x.strokeRect(m(0.5), m(0.5), c.width - m(1), c.height - m(1));
  const smd = (mx, mz, w, d, col) => { const [a, b] = P(mx, mz); x.fillStyle = col; x.fillRect(a - m(w / 2), b - m(d / 2), m(w), m(d)); };
  for (let i = 0; i < 12; i++) { smd(-23 + (i % 6) * 2.2, -4 + Math.floor(i / 6) * 8, 1.0, 0.6, i % 3 ? '#8a7a55' : '#bfa86a'); }
  smd(-17, 0, 5, 5, '#0b0b0d'); T_(x, 'USB-UART', ...P(-17, 4.6), m(0.9), '#9aa3ad', 'center', 700, MONO);
  smd(-8, 7, 4, 3, '#0b0b0d'); smd(-8, -7, 4, 3, '#0b0b0d');
  T_(x, 'ESP32-S3 DevKit', ...P(-8, 5.2), m(1.5), '#f3f6fa', 'left', 800); T_(x, 'N16R8 · 16MB · 8MB', ...P(-8, -5.6), m(1.15), '#9ec4ff', 'left', 700, MONO);
  T_(x, 'BOOT', ...P(-23.6, 4.4), m(1.0), '#fff', 'center', 700, MONO); T_(x, 'RST', ...P(-23.6, -4.4), m(1.0), '#fff', 'center', 700, MONO);
  T_(x, 'USB', ...P(-31.3, 12.0 - 0.0), m(0.1), '#fff', 'center');
  const top = new THREE.MeshStandardMaterial({map: tx(c), roughness: 0.42, metalness: 0.1}), sd = M('#10131a', 0.6);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), [sd, sd, top, sd, sd, sd]); pcb.position.y = T / 2; add(g, pcb); const t0 = T;
  // module WROOM: nắp kim loại + vùng anten
  const mc = cv(25.5 * 24, 18 * 24), mx = mc.getContext('2d'), mm = v => v * 24; mx.fillStyle = '#1b1d22'; mx.fillRect(0, 0, mc.width, mc.height);
  mx.strokeStyle = '#d9b45a'; mx.lineWidth = mm(0.45); mx.lineJoin = 'round'; mx.beginPath(); let ax = mm(17.2), ay = mm(2); mx.moveTo(ax, ay); const stepx = mm(1.55); for (let i = 0; i < 8; i++) { ax += stepx; mx.lineTo(ax, ay); ay = ay === mm(2) ? mm(16) : mm(2); mx.lineTo(ax, ay); } mx.stroke();
  mx.beginPath(); mx.moveTo(mm(17.2), mm(2)); mx.lineTo(mm(17.2), mm(9)); mx.lineTo(mm(15), mm(9)); mx.stroke();
  const modTop = new THREE.MeshStandardMaterial({map: tx(mc), roughness: 0.5, metalness: 0.3});
  const mod = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.8, 18), [sd, sd, modTop, sd, sd, sd]); mod.position.set(W / 2 - 25.5 / 2 + 0.2, t0 + 0.5, 0); add(g, mod);
  const sc = cv(15.6 * 30, 17.6 * 30), sx = sc.getContext('2d'), sm = v => v * 30; const sg = sx.createLinearGradient(0, 0, sc.width, sc.height); sg.addColorStop(0, '#dfe3e8'); sg.addColorStop(0.5, '#bfc5cc'); sg.addColorStop(1, '#d6dadf'); sx.fillStyle = sg; sx.fillRect(0, 0, sc.width, sc.height);
  sx.save(); sx.translate(sm(8), sm(9)); sx.rotate(-Math.PI / 2); T_(sx, 'ESP32-S3-WROOM-1', 0, -sm(3.4), sm(1.55), '#2a2f36', 'center', 800, MONO); T_(sx, 'N16R8', 0, 0, sm(1.9), '#1d2127', 'center', 800, MONO); T_(sx, '16 MB · 8 MB PSRAM', 0, sm(3.2), sm(1.2), '#444b54', 'center', 700, MONO); sx.restore();
  sx.strokeStyle = 'rgba(0,0,0,.25)'; sx.lineWidth = sm(0.15); sx.strokeRect(sm(0.4), sm(0.4), sc.width - sm(0.8), sc.height - sm(0.8));
  const shTop = new THREE.MeshStandardMaterial({map: tx(sc), roughness: 0.28, metalness: 0.85}), shSd = M('#aeb4bb', 0.3, 0.9);
  const sh = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.8, 17.6), [shSd, shSd, shTop, shSd, shSd, shSd]); sh.position.set(mod.position.x - 25.5 / 2 + 15.6 / 2, t0 + 0.9 + 1.4, 0); add(g, sh);
  // header 2 hàng 22 chân
  const hdr = M('#0d0e10', 0.55), gold = M('#e8c565', 0.25, 1);
  for (const z of [-11.43, 11.43]) { bx(g, 55.9, 2.5, 2.54, hdr, x0 + 21 * 1.27, t0 + 1.25, z);
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.64, 8.5, 0.64), gold, 22); const d = new THREE.Object3D(); for (let i = 0; i < 22; i++) { d.position.set(x0 + i * 2.54, t0 + 1.0, z); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); } inst.castShadow = true; g.add(inst); }
  // USB-C x2, nút BOOT/RST, LED RGB
  const steel = M('#c9ced4', 0.28, 1), dark = M('#050506', 0.5);
  for (const z of [-6.5, 6.5]) { cy(g, 0.01, 0.01, dark, 0, 0, 0); const shell = rbox(7.4, 3.2, 9, 1.4, steel, 0.4); shell.position.set(-W / 2 + 3.9, t0, z); g.add(shell); bx(g, 0.4, 1.2, 7.2, dark, -W / 2 + 0.2, t0 + 1.6, z); bx(g, 0.3, 0.5, 5.4, M('#d8dce2', 0.3, 1), -W / 2 + 0.55, t0 + 1.6, z); }
  for (const z of [-8.0, 8.0]) { bx(g, 3.6, 1.6, 3.6, M('#2b2e33', 0.5, 0.4), -23.6, t0 + 0.8, z); cy(g, 1.0, 1.0, M('#e9e9e9', 0.5), -23.6, t0 + 1.9, z); }
  const rgbOn = p.led ?? 1; const L = bx(g, 2.2, 0.9, 2.2, led(p.rgb || '#39d98a', rgbOn), -12, t0 + 0.45, 0); L.userData.rgb = true; g.userData.rgb = L;
  const pw = bx(g, 1.6, 0.6, 0.8, led('#ff3b30', 1), -14.6, t0 + 0.3, 7.5); g.userData.pw = pw;
  // cáp USB-C (tuỳ chọn)
  if (p.cable) { const plug = rbox(16, 7, 12, 2.4, M('#17181b', 0.6), 0.8); plug.position.set(-W / 2 - 4.5, t0 + 1.0, -6.5); plug.scale.set(1, 1, 1); g.add(plug); const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-W / 2 - 12, t0 + 2.5, -6.5), new THREE.Vector3(-W / 2 - 40, t0 + 4, -16), new THREE.Vector3(-W / 2 - 80, t0 + 2.5, -8), new THREE.Vector3(-W / 2 - 130, t0 + 1.5, -24)]); add(g, new THREE.Mesh(new THREE.TubeGeometry(path, 40, 1.9, 10), M('#1c1d20', 0.7))); }
  g.position.y = 0; const root = wrapS(g, 0.01);
  root.userData.update = (q, t) => { const k = q.led ?? p.led ?? 1; L.material.emissiveIntensity = k * (0.65 + 0.35 * Math.sin(t * 3)); if (q.rgb || p.rgb) L.material.emissive.set(q.rgb || p.rgb); };
  root.userData.pinsMM = {x0, pitch: 2.54, rowZ: [-11.43, 11.43], top: t0 + 2.5};
  return root;
};

/* ============================== DRONE (kiểu ESP-Drone) ============================== */
PROPS.drone = (p = {}) => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const pcbM = M('#161a22', 0.45, 0.1), blue = M('#0f2f5c', 0.5, 0.1), steel = M('#c9ced4', 0.3, 1), arm = 32.5;
  // khung chữ X bằng mạch
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const bar = bx(body, 104, 1.6, 7, pcbM, 0, 0, 0); bar.rotation.y = a; const st = bx(body, 98, 0.12, 1.0, M('#d9b45a', 0.3, 1), 0, 0.85, 0); st.rotation.y = a; }
  const core = rbox(34, 2, 34, 6, blue, 0.5); core.position.y = -1; body.add(core);
  bx(body, 17, 3, 17, steel, -3, 3.5, 0); bx(body, 10, 0.8, 17, M('#1b1d22'), 9, 2.0, 0); bx(body, 5, 1.2, 5, M('#0b0b0d'), 9, 3, -5);
  const c2 = cv(256, 256), x2 = c2.getContext('2d'); x2.fillStyle = '#c4cad1'; x2.fillRect(0, 0, 256, 256); T_(x2, 'ESP32-S', 128, 100, 38, '#2a2f36', 'center', 800, MONO); T_(x2, 'DRONE', 128, 150, 36, '#2a2f36', 'center', 800, MONO); bx(body, 0.1, 0.1, 0.1, M('#fff'), 0, 0, 0);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({map: tx(c2), roughness: 0.3, metalness: 0.6})); lab.rotation.x = -Math.PI / 2; lab.position.set(-3, 5.02, 0); body.add(lab);
  // pin LiPo dưới thân
  const batt = rbox(34, 7, 20, 2.5, M('#e9b43a', 0.45), 0.8); batt.position.set(-2, -9.5, 0); body.add(batt); bx(body, 12, 0.2, 18, M('#222'), -2, -2.45, 0).visible = false;
  const bc = cv(256, 128), bcx = bc.getContext('2d'); bcx.fillStyle = '#e9b43a'; bcx.fillRect(0, 0, 256, 128); T_(bcx, 'LiPo 3.7V', 128, 50, 42, '#3a2a05', 'center', 800); T_(bcx, '600 mAh', 128, 92, 34, '#3a2a05', 'center', 800);
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), new THREE.MeshStandardMaterial({map: tx(bc), roughness: 0.5})); bl.rotation.x = Math.PI / 2; bl.position.set(-2, -13.02, 0); body.add(bl);
  // 4 motor + cánh
  const props = [], discs = [], leds = [];
  const pshape = new THREE.Shape(); pshape.moveTo(0, -1.6); pshape.bezierCurveTo(8, -3.4, 17, -3.2, 23, -1.2); pshape.bezierCurveTo(24.6, 0, 24.6, 1.6, 22, 2.2); pshape.bezierCurveTo(14, 3.2, 6, 2.6, 0, 1.6); pshape.lineTo(0, -1.6);
  const pg = new THREE.ExtrudeGeometry(pshape, {depth: 0.5, bevelEnabled: false}); pg.rotateX(-Math.PI / 2);
  [[1, 1, 0], [1, -1, 1], [-1, 1, 1], [-1, -1, 0]].forEach(([sx, sz, alt], i) => {
    const mg = new THREE.Group(); mg.position.set(sx * arm, 0, sz * arm); body.add(mg);
    cy(mg, 3.3, 11, steel, 0, 3.5, 0, 'y', 28); cy(mg, 3.4, 1.2, M('#111214', 0.5), 0, -3.6, 0); cy(mg, 0.7, 5, M('#2b2e33', 0.4, 0.9), 0, 11, 0);
    const pr = new THREE.Group(); pr.position.y = 11.5; mg.add(pr);
    const col = M(alt ? '#ff7a2a' : '#f2f3f5', 0.5); for (const k of [0, 1]) { const b = new THREE.Mesh(pg, col); b.rotation.y = k * Math.PI; b.rotation.z = (alt ? 1 : -1) * 0.2; b.castShadow = true; pr.add(b); }
    cy(pr, 1.8, 1.6, M('#222', 0.5), 0, 0.3, 0); props.push([pr, alt ? -1 : 1]);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(23.5, 40), new THREE.MeshBasicMaterial({color: alt ? '#ffb27a' : '#e4ecf6', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide})); disc.rotation.x = -Math.PI / 2; disc.position.y = 12.3; mg.add(disc); discs.push(disc);
    const lm = led(sx > 0 ? '#ff2a2a' : '#32ff6a', 1); bx(mg, 2, 1, 2, lm, sx * 4, 0.2, sz * 4); leds.push(lm);
  });
  const root = wrapS(g, 0.01); const st = {last: null, ang: 0};
  root.userData.update = (q, t) => { const spin = q.spin ?? p.spin ?? 0, dt = st.last === null || t < st.last ? 0 : Math.min(1, t - st.last); st.last = t; st.ang += spin * 38 * dt;
    props.forEach(([pr, dir]) => { pr.rotation.y = st.ang * dir + (spin === 0 ? 0 : 0); }); for (const d of discs) d.material.opacity = clamp01((spin - 0.2) * 0.45);
    const tl = q.tilt ?? p.tilt ?? [0, 0]; body.rotation.set((tl[0] || 0) * Math.PI / 180, 0, (tl[1] || 0) * Math.PI / 180);
    body.position.y = (q.lift ?? p.lift ?? 0) * 100 + (p.bob ? Math.sin(t * 2.2) * p.bob * 100 : 0) + 14; const on = (q.led ?? p.led ?? 1) * (0.6 + 0.4 * Math.sin(t * 8)); leds.forEach(l => l.emissiveIntensity = on); };
  return root;
};

/* ============================== RƠ-LE (module xanh có LED) ============================== */
PROPS.relay = (p = {}) => {
  const g = new THREE.Group(), W = 50, D = 26, T = 1.6, S = 26;
  const c = cv(W * S, D * S), x = c.getContext('2d'), m = v => v * S, P = (a, b) => [(a + W / 2) * S, (b + D / 2) * S];
  x.fillStyle = '#1d4fa8'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = m(0.3); for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(m(5 + i * 3), m(2)); x.lineTo(m(5 + i * 3), m(24)); x.stroke(); }
  for (const [mx, mz] of [[-22.5, -9.5], [22.5, -9.5], [-22.5, 9.5], [22.5, 9.5]]) { const [a, b] = P(mx, mz); x.fillStyle = '#e8c565'; x.beginPath(); x.arc(a, b, m(1.8), 0, TAU); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(a, b, m(1.2), 0, TAU); x.fill(); }
  T_(x, 'RELAY 5V 1CH', ...P(-9, 10.4), m(1.5), '#fff', 'center', 800, MONO); T_(x, 'IN', ...P(-21.5, -4.5), m(1.25), '#fff', 'left', 800, MONO); T_(x, 'VCC', ...P(-21.5, 0), m(1.25), '#fff', 'left', 800, MONO); T_(x, 'GND', ...P(-21.5, 4.5), m(1.25), '#fff', 'left', 800, MONO);
  T_(x, 'NO', ...P(19, 10.4), m(1.15), '#fff', 'center', 800, MONO); T_(x, 'COM', ...P(13, 10.4), m(1.15), '#fff', 'center', 800, MONO); T_(x, 'NC', ...P(7, 10.4), m(1.15), '#fff', 'center', 800, MONO);
  const top = new THREE.MeshStandardMaterial({map: tx(c), roughness: 0.45}), sd = M('#173f88', 0.6);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), [sd, sd, top, sd, sd, sd]); pcb.position.y = T / 2; add(g, pcb); const t0 = T;
  // khối rơ-le xanh
  const rc = cv(19 * 30, 15.5 * 30), rx = rc.getContext('2d'), rm = v => v * 30; rx.fillStyle = '#2a8de0'; rx.fillRect(0, 0, rc.width, rc.height);
  T_(rx, 'SRD-05VDC-SL-C', rm(9.5), rm(3.4), rm(1.5), '#fff', 'center', 800, MONO); T_(rx, '10A 250VAC  10A 30VDC', rm(9.5), rm(6.4), rm(1.05), '#e8f4ff', 'center', 700, MONO); T_(rx, '15A 125VAC  15A 28VDC', rm(9.5), rm(8.3), rm(1.05), '#e8f4ff', 'center', 700, MONO);
  const rt = new THREE.MeshStandardMaterial({map: tx(rc), roughness: 0.35}), rs = M('#2a8de0', 0.4);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(19, 15.5, 15.5), [rs, rs, rt, rs, rs, rs]); cube.position.set(2, t0 + 7.75, -3); add(g, cube);
  // 3 cổng vít xanh lá
  for (let i = 0; i < 3; i++) { const z = M('#2fa84f', 0.5); bx(g, 8, 10, 9.5, z, 7 + i * 6.5 - 6.5 + 6, t0 + 5, 9.2).scale.set(0.62, 1, 1); const hole = cy(g, 1.9, 0.4, M('#9aa0a6', 0.3, 1), 6.6 + i * 6.5 - 0.5, t0 + 10.1, 9.2); hole.scale.set(1, 1, 1); bx(g, 0.5, 0.4, 5, M('#222'), 6.6 + i * 6.5 - 0.5, t0 + 10.3, 9.2); }
  // hàng chân + LED
  bx(g, 2.54, 2.5, 7.62, M('#0d0e10'), -22, t0 + 1.25, 0); for (const z of [-2.54, 0, 2.54]) bx(g, 0.64, 9, 0.64, M('#e8c565', 0.25, 1), -22, t0 + 2, z);
  const Lg = bx(g, 2.2, 1.0, 1.2, led('#33ff77', 1), -9, t0 + 0.5, -9.5), Lr = bx(g, 2.2, 1.0, 1.2, led('#ff3b30', 1), -13, t0 + 0.5, -9.5);
  bx(g, 6, 3.6, 5, M('#0b0b0d'), -9, t0 + 1.8, 2); bx(g, 4.6, 1.2, 3.6, M('#0b0b0d'), -15, t0 + 0.6, 5); bx(g, 4, 2, 3, M('#111'), -4, t0 + 1.0, 8);
  const root = wrapS(g, 0.01); root.userData.update = (q, t) => { const on = q.on ?? p.on ?? 0; Lg.material.emissiveIntensity = on > 0.5 ? 1.4 : 0.05; Lg.material.emissive.set(on > 0.5 ? '#33ff77' : '#0a3a1a'); Lr.material.emissiveIntensity = 1.1; };
  return root;
};

/* ============================== MÀN NHIỆT ĐỘ ============================== */
function drawThermo(c, w, h, temp, humi, on = true) { c.fillStyle = '#0a1a14'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f2a22'); g.addColorStop(1, '#07140f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  T_(c, (+temp).toFixed(1).replace('.', ','), w * 0.42, h * 0.46, h * 0.62, '#7dffc0', 'center', 800); T_(c, '°C', w * 0.84, h * 0.34, h * 0.26, '#7dffc0', 'center', 800);
  T_(c, 'Nhiệt độ', w * 0.08, h * 0.12, h * 0.1, '#9ad8bd', 'left', 700); T_(c, 'Độ ẩm ' + Math.round(humi) + '%', w * 0.08, h * 0.87, h * 0.12, '#bfe9d6', 'left', 700);
  c.fillStyle = '#7dffc0'; rrPath(c, w * 0.84 - 7, h * 0.58, 14, h * 0.26, 7); c.fill(); c.beginPath(); c.arc(w * 0.84, h * 0.86, 15, 0, TAU); c.fill(); }
PROPS.thermo = (p = {}) => {
  const g = new THREE.Group(), body = rbox(100, 16, 62, 8, M('#17191d', 0.45, 0.2), 1.2); body.rotation.x = Math.PI / 2; body.position.set(0, 31, -16.2); g.add(body);
  // tấm đứng nghiêng: thân + chân đế
  const c = cv(480, 270), x = c.getContext('2d'); drawThermo(x, 480, 270, p.temp ?? 26.5, p.humi ?? 62);
  const tex = tx(c), scr = new THREE.Mesh(new THREE.PlaneGeometry(88, 49.5), new THREE.MeshBasicMaterial({map: tex, toneMapped: false})); scr.position.set(0, 31, 0.2); g.add(scr);
  bx(g, 60, 3, 24, M('#17191d', 0.5), 0, 1.5, -6); bx(g, 14, 30, 4, M('#17191d', 0.5), 0, 15, -16);
  const st = {key: ''}; const root = wrapS(g, 0.006);
  root.userData.update = (q) => { const temp = q.temp ?? p.temp ?? 26.5, humi = q.humi ?? p.humi ?? 62, k = temp.toFixed(1) + '|' + Math.round(humi); if (k !== st.key) { st.key = k; drawThermo(x, 480, 270, temp, humi); tex.needsUpdate = true; } };
  root.userData.drawThermo = drawThermo; return root;
};

/* ============================== NGÔI NHÀ CẮT MẶT ============================== */
// đơn vị mét. Rộng 2,4 (x) sâu 1,6 (z), tường cao 1,1, mặt cắt quay về +z. Đèn trần `light` 0..1.
PROPS.house = (p = {}) => {
  const g = new THREE.Group(), WX = 2.2, WZ = 1.4, WH = 1.1, TK = 0.1;
  const cream = M('#eadcc2', 0.9), inMat = M('#f1dcb8', 0.95, 0, {emissive: '#ffb45a', emissiveIntensity: 0});
  const plank = (() => { const c = cv(512, 512), x = c.getContext('2d'); x.fillStyle = '#b07a46'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#a96f3c' : '#b88350'; x.fillRect(0, i * 64, 512, 62); x.fillStyle = 'rgba(60,30,10,.35)'; x.fillRect(0, i * 64 + 62, 512, 2); for (let k = 0; k < 20; k++) { x.fillStyle = 'rgba(70,35,10,.12)'; x.fillRect(Math.random() * 512, i * 64 + Math.random() * 60, 40 + Math.random() * 80, 1.5); } } const t = tx(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.4); return t; })();
  const floorM = new THREE.MeshStandardMaterial({map: plank, roughness: 0.7, emissive: '#ffb45a', emissiveMap: plank, emissiveIntensity: 0});
  bx(g, WX + 0.5, 0.14, WZ + 0.5, M('#c4c8cc', 0.9), 0, 0.07, 0.0); bx(g, WX, 0.05, WZ, floorM, 0, 0.165, 0);
  const wallBack = bx(g, WX + TK * 2, WH, TK, [cream, cream, cream, cream, inMat, cream], 0, 0.14 + WH / 2, -WZ / 2 - TK / 2);
  bx(g, TK, WH, WZ, [cream, inMat, cream, cream, cream, cream], -WX / 2 - TK / 2, 0.14 + WH / 2, 0); bx(g, TK, WH, WZ, [inMat, cream, cream, cream, cream, cream], WX / 2 + TK / 2, 0.14 + WH / 2, 0);
  // đầu hồi + mái (chỉ mái sau để thấy bên trong)
  const gs = new THREE.Shape(); gs.moveTo(-WZ / 2 - TK, 0); gs.lineTo(WZ / 2, 0); gs.lineTo(0.05, 0.62); gs.lineTo(-WZ / 2 - TK, 0); // (z,y)
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ExtrudeGeometry(gs, {depth: TK, bevelEnabled: false}), cream); e.rotation.y = -Math.PI / 2; e.position.set(sx > 0 ? WX / 2 + TK : -WX / 2, 0.14 + WH, 0); add(g, e); }
  if (p.roof !== false) { const rc = cv(512, 256), rx = rc.getContext('2d'); rx.fillStyle = '#a8452e'; rx.fillRect(0, 0, 512, 256); for (let r = 0; r < 8; r++) for (let k = 0; k < 14; k++) { rx.fillStyle = (r + k) % 3 ? '#b34d34' : '#9c3f29'; rx.beginPath(); rx.arc(k * 38 + (r % 2) * 19, r * 30, 20, 0, Math.PI); rx.fill(); rx.strokeStyle = 'rgba(40,10,5,.4)'; rx.lineWidth = 2; rx.stroke(); }
    const rt = tx(rc); const rm = new THREE.MeshStandardMaterial({map: rt, roughness: 0.8}); const len = Math.hypot(0.75, 0.62), ang = Math.atan2(0.62, 0.75);
    const slab = bx(g, WX + 0.45, 0.06, len + 0.08, M('#8a3a26', 0.8), 0, 0, 0); slab.material = [rm, rm, rm, M('#7a5a40', 0.9), rm, rm]; slab.position.set(0, 0.14 + WH + 0.33, -0.36); slab.rotation.x = -ang;
    bx(g, WX + 0.5, 0.06, 0.06, M('#6a2e1e', 0.8), 0, 0.14 + WH + 0.66, 0.0); }
  // cửa sổ trên tường sau + tranh + công tắc
  const zb = -WZ / 2 + 0.002;
  const wc = cv(256, 256), wx = wc.getContext('2d'), wg = wx.createLinearGradient(0, 0, 0, 256); wg.addColorStop(0, '#6aa8e0'); wg.addColorStop(1, '#cfe8f6'); wx.fillStyle = wg; wx.fillRect(0, 0, 256, 256); wx.fillStyle = '#fff'; wx.globalAlpha = 0.8; wx.beginPath(); wx.arc(70, 90, 26, 0, TAU); wx.arc(100, 96, 30, 0, TAU); wx.arc(135, 90, 24, 0, TAU); wx.fill();
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.52), new THREE.MeshBasicMaterial({map: tx(wc), toneMapped: false})); win.position.set(-0.5, 0.9, zb + 0.004); g.add(win);
  const fw = M('#f4f0e6', 0.6); for (const [w, h, x, y] of [[0.7, 0.05, -0.5, 1.185], [0.7, 0.05, -0.5, 0.635], [0.05, 0.6, -0.85, 0.91], [0.05, 0.6, -0.15, 0.91], [0.03, 0.55, -0.5, 0.91], [0.62, 0.03, -0.5, 0.91]]) bx(g, w, h, 0.05, fw, x, y, zb + 0.03);
  const pc = cv(256, 192), px = pc.getContext('2d'); px.fillStyle = '#e7d6a8'; px.fillRect(0, 0, 256, 192); px.fillStyle = '#6fa3d8'; px.fillRect(14, 14, 228, 90); px.fillStyle = '#6a9a52'; px.beginPath(); px.moveTo(14, 150); px.lineTo(90, 70); px.lineTo(160, 140); px.lineTo(210, 100); px.lineTo(242, 150); px.lineTo(242, 178); px.lineTo(14, 178); px.fill();
  bx(g, 0.42, 0.32, 0.03, M('#6a4a2a', 0.7), 0.35, 1.0, zb + 0.02); const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshStandardMaterial({map: tx(pc), roughness: 0.6})); pic.position.set(0.35, 1.0, zb + 0.04); g.add(pic);
  // nội thất
  const sofa = new THREE.Group(); bx(sofa, 0.9, 0.2, 0.42, M('#3f6aa8', 0.9), 0, 0.2, 0); bx(sofa, 0.9, 0.34, 0.1, M('#37609c', 0.9), 0, 0.42, -0.17); for (const sx of [-0.45, 0.45]) bx(sofa, 0.08, 0.3, 0.42, M('#37609c', 0.9), sx, 0.3, 0); for (const sx of [-0.2, 0.2]) bx(sofa, 0.36, 0.1, 0.34, M('#4a76b8', 0.9), sx, 0.35, 0.02); for (const sx of [-0.4, 0.4]) bx(sofa, 0.05, 0.12, 0.05, M('#2a1f14'), sx, 0.06, 0.15);
  sofa.position.set(0.55, 0.19, -0.45); g.add(sofa);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.012, 48), M('#c95a43', 1)); rug.position.set(-0.1, 0.197, 0.12); add(g, rug, false);
  bx(g, 0.4, 0.04, 0.3, M('#7a5230', 0.6), -0.1, 0.34, 0.12); for (const [dx, dz] of [[-0.17, -0.12], [0.17, -0.12], [-0.17, 0.12], [0.17, 0.12]]) bx(g, 0.035, 0.13, 0.035, M('#5a3a20', 0.6), -0.1 + dx, 0.255, 0.12 + dz);
  cy(g, 0.05, 0.1, M('#d6d0c4', 0.6), -0.05, 0.395, 0.1); cy(g, 0.035, 0.1, M('#e8e2d6', 0.5), -0.18, 0.395, 0.18);
  cy(g, 0.07, 0.14, M('#b86b3c', 0.8), -0.95, 0.265, 0.45, 'y', 20, 0.055); const pl = M('#4a8a3a', 0.9); for (const [a, b, c2] of [[0, 0.3, 0], [0.05, 0.28, 0.05], [-0.05, 0.27, -0.03]]) sph(g, 0.11, pl, -0.95 + a, 0.2 + b, 0.45 + c2, 1, 1.2, 1);
  // đèn trần: dây, chụp, bóng + ánh sáng thật
  const lampG = new THREE.Group(); lampG.position.set(0, 0.14 + WH - 0.02, 0.0); g.add(lampG);
  cy(lampG, 0.004, 0.28, M('#222'), 0, -0.14, 0); const shade = cy(lampG, 0.05, 0.1, M('#f4efe2', 0.8), 0, -0.31, 0, 'y', 40, 0.14); shade.material.side = THREE.DoubleSide;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 14), new THREE.MeshStandardMaterial({color: 0x222222, emissive: '#fff1c0', emissiveIntensity: 0, roughness: 0.2})); bulb.position.set(0, -0.36, 0); lampG.add(bulb);
  const halo = glow('#ffd58a', 0.55, 0); halo.position.set(0, -0.38, 0); lampG.add(halo);
  const pl1 = new THREE.PointLight('#ffc77a', 0, 3.2, 1.6); pl1.position.set(0, -0.4, 0.15); lampG.add(pl1);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.8, 32, 1, true), new THREE.MeshBasicMaterial({color: '#ffd58a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending})); cone.position.set(0, -0.78, 0); lampG.add(cone);
  // màn nhiệt độ gắn trên tường (tuỳ chọn temp)
  let th = null; if (p.temp !== undefined) { th = PROPS.thermo({temp: p.temp, humi: p.humi ?? 62}); th.scale.setScalar(0.75); th.position.set(1.0, 0.8, zb + 0.015); g.add(th); }
  const root = new THREE.Group(); root.add(g);
  root.userData.update = (q, t) => { const L = clamp01(q.light ?? p.light ?? 0), f = L * (1 + (q.flicker ? Math.sin(t * 40) * 0.03 : 0));
    inMat.color.set('#3a414c').lerp(new THREE.Color('#f6e2bd'), L); inMat.emissiveIntensity = 0.22 * L; floorM.color.set('#6a5a4a').lerp(new THREE.Color('#ffffff'), L); floorM.emissiveIntensity = 0.12 * L;
    bulb.material.emissiveIntensity = 0.1 + 3.2 * f; halo.material.opacity = 0.45 * f; pl1.intensity = 2.6 * f; cone.material.opacity = 0.07 * f; shade.material.color.set('#8a8578').lerp(new THREE.Color('#fff7e2'), L);
    if (th) th.userData.update(q, t); };
  root.userData.spots = {lamp: [0, 0.14 + WH - 0.38, 0], wallBack: [0, 0.7, -WZ / 2], size: [WX, WH + 0.62, WZ]};
  return root;
};

/* ============================== ĐIỆN THOẠI ============================== */
function uiStatus(c, w, dark) { T_(c, '9:41', 34, 36, 26, dark ? '#fff' : '#111', 'left', 800); c.fillStyle = dark ? '#fff' : '#111'; for (let i = 0; i < 4; i++) c.fillRect(w - 148 + i * 11, 44 - 7 - i * 5, 7, 7 + i * 5); T_(c, 'WiFi', w - 80, 36, 20, dark ? '#fff' : '#111', 'left', 800); }
function drawPhone(c, w, h, s) { const kind = (s.screen || 'web').toLowerCase(); c.clearRect(0, 0, w, h); c.save(); rrPath(c, 0, 0, w, h, 46); c.clip();
  if (kind === 'drone') { c.fillStyle = '#0c1522'; c.fillRect(0, 0, w, h); uiStatus(c, w, true); T_(c, 'ESP-Drone', w / 2, 100, 46, '#fff', 'center', 800); T_(c, 'Kết nối WiFi · đã bay', w / 2, 142, 24, '#7fd0a6', 'center', 700);
    c.fillStyle = '#16314e'; rrPath(c, 40, 180, w - 80, 270, 24); c.fill(); const bat = s.battery ?? 82; T_(c, 'Độ cao', 70, 222, 24, '#9bb4cf'); T_(c, (s.alt ?? 0.8).toFixed(1).replace('.', ',') + ' m', 70, 276, 62, '#fff', 'left', 800); T_(c, 'Pin ' + Math.round(bat) + '%', w - 70, 222, 28, '#ffd24a', 'right', 800);
    c.fillStyle = '#244d78'; rrPath(c, 70, 330, w - 140, 20, 10); c.fill(); c.fillStyle = '#4ad98a'; rrPath(c, 70, 330, (w - 140) * (s.alt ?? 0.8) / 2, 20, 10); c.fill();
    T_(c, 'Roll ' + (s.roll ?? 0) + '°   Pitch ' + (s.pitch ?? 0) + '°', w / 2, 396, 26, '#9bb4cf', 'center', 700);
    const st = s.stick || [0, 0.3], thr = s.throttle ?? 0.6; for (const [cx, kx, ky, lab] of [[150, 0, thr * 2 - 1, 'Ga'], [w - 150, st[0], st[1], 'Hướng']]) { const cy = 640; c.strokeStyle = '#2f5b8a'; c.lineWidth = 5; c.fillStyle = '#12273d'; c.beginPath(); c.arc(cx, cy, 104, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - 104, cy); c.lineTo(cx + 104, cy); c.moveTo(cx, cy - 104); c.lineTo(cx, cy + 104); c.stroke(); c.fillStyle = '#4ad98a'; c.beginPath(); c.arc(cx + kx * 60, cy - ky * 60, 40, 0, TAU); c.fill(); T_(c, lab, cx, cy + 140, 22, '#9bb4cf', 'center', 700); }
    c.fillStyle = '#e8503a'; rrPath(c, 60, 860, w / 2 - 80, 84, 42); c.fill(); T_(c, 'HẠ CÁNH', 60 + (w / 2 - 80) / 2, 902, 26, '#fff', 'center', 800); c.fillStyle = '#2f9d62'; rrPath(c, w / 2 + 20, 860, w / 2 - 80, 84, 42); c.fill(); T_(c, 'CẤT CÁNH', w / 2 + 20 + (w / 2 - 80) / 2, 902, 26, '#fff', 'center', 800);
    c.fillStyle = '#16314e'; rrPath(c, 40, 990, w - 80, 110, 24); c.fill(); T_(c, 'Ổn định: Alt-hold bật', 70, 1045, 26, '#cfe3f8', 'left', 700); }
  else if (kind === 'ha' || kind === 'homeassistant' || kind === 'home') { c.fillStyle = '#eef1f5'; c.fillRect(0, 0, w, h); uiStatus(c, w, false); c.fillStyle = '#1f86d6'; c.fillRect(0, 70, w, 120); T_(c, 'Nhà của tôi', 40, 130, 44, '#fff', 'left', 800); T_(c, 'Bảng điều khiển', 40, 168, 22, '#d6ecff', 'left', 700);
    const L = s.light ?? 1, tmp = s.temp ?? 26.5, hu = s.humi ?? 62; const card = (y, hh) => { c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.14)'; c.shadowBlur = 16; c.shadowOffsetY = 4; rrPath(c, 30, y, w - 60, hh, 26); c.fill(); c.shadowColor = 'transparent'; };
    card(230, 190); c.fillStyle = L > 0.5 ? '#ffd24a' : '#d9dde3'; c.beginPath(); c.arc(100, 325, 38, 0, TAU); c.fill(); T_(c, 'Đèn phòng khách', 170, 308, 25, '#1c2430', 'left', 800); T_(c, L > 0.5 ? 'Đang bật' : 'Đang tắt', 170, 350, 24, '#6a7686', 'left', 700);
    c.fillStyle = L > 0.5 ? '#2fa84f' : '#b6bdc8'; rrPath(c, w - 190, 295, 120, 60, 30); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(L > 0.5 ? w - 100 : w - 160, 325, 24, 0, TAU); c.fill();
    card(450, 190); T_(c, 'Nhiệt độ', 70, 500, 26, '#6a7686', 'left', 700); T_(c, tmp.toFixed(1).replace('.', ',') + ' °C', 70, 575, 74, '#e8503a', 'left', 800);
    card(670, 190); T_(c, 'Độ ẩm', 70, 720, 26, '#6a7686', 'left', 700); T_(c, Math.round(hu) + ' %', 70, 795, 74, '#1f86d6', 'left', 800);
    card(890, 150); T_(c, 'Rơ-le · ESPHome', 70, 935, 28, '#1c2430', 'left', 800); c.fillStyle = L > 0.5 ? '#2fa84f' : '#b6bdc8'; c.beginPath(); c.arc(w - 90, 965, 18, 0, TAU); c.fill(); T_(c, 'ESP32 trực tuyến', 70, 985, 22, '#6a7686', 'left', 700); }
  else { c.fillStyle = '#10141c'; c.fillRect(0, 0, w, h); uiStatus(c, w, true); if (kind === 'blank') { c.restore(); return; }
    c.fillStyle = '#121a26'; rrPath(c, 0, 70, w, 130, 0); c.fill(); c.fillStyle = '#38e1ff'; rrPath(c, 40, 96, 80, 80, 20); c.fill(); c.fillStyle = '#05121a'; for (const ex of [64, 96]) { rrPath(c, ex - 7, 118, 14, 22, 6); c.fill(); } T_(c, 'QBK-Robo', 140, 128, 52, '#fff', 'left', 800); T_(c, '192.168.4.1 · đã kết nối', 140, 168, 22, '#7fd0a6', 'left', 700);
    c.fillStyle = '#05080d'; rrPath(c, 40, 230, w - 80, 250, 22); c.fill(); c.fillStyle = '#38e1ff'; for (const ex of [w / 2 - 70, w / 2 + 70]) { rrPath(c, ex - 36, 290, 72, 96, 22); c.fill(); } c.strokeStyle = '#38e1ff'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 60; i++) { const xx = w / 2 - 110 + 220 * i / 60, yy = 436 + Math.sin(i * 0.7) * Math.sin(i * 0.13) * 14; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
    const cx = w / 2, cy = 700, press = s.press; const btn = (dx, dy, key, rot) => { const on = press === key; c.save(); c.translate(cx + dx, cy + dy); c.fillStyle = on ? '#38e1ff' : '#1d2a3c'; c.strokeStyle = on ? '#fff' : '#35506f'; c.lineWidth = 5; rrPath(c, -62, -62, 124, 124, 28); c.fill(); c.stroke(); c.rotate(rot); c.fillStyle = on ? '#05121a' : '#cfe7ff'; c.beginPath(); c.moveTo(0, -28); c.lineTo(28, 16); c.lineTo(-28, 16); c.closePath(); c.fill(); c.restore(); };
    btn(0, -140, 'up', 0); btn(0, 140, 'down', Math.PI); btn(-140, 0, 'left', -Math.PI / 2); btn(140, 0, 'right', Math.PI / 2);
    c.fillStyle = press === 'stop' ? '#ff6a5a' : '#c63d34'; c.beginPath(); c.arc(cx, cy, 52, 0, TAU); c.fill(); T_(c, 'DỪNG', cx, cy + 2, 24, '#fff', 'center', 800);
    c.fillStyle = '#1d2a3c'; rrPath(c, 40, 930, w - 80, 70, 35); c.fill(); c.fillStyle = '#38e1ff'; rrPath(c, 40, 930, (w - 80) * (s.speed ?? 0.6), 70, 35); c.fill(); T_(c, 'Tốc độ', 80, 966, 26, '#05121a', 'left', 800);
    for (const [i, lab] of ['Đèn', 'Loa', 'Mặt'].entries()) { c.fillStyle = '#1d2a3c'; rrPath(c, 40 + i * ((w - 80) / 3 + 0), 1040, (w - 80) / 3 - 14, 76, 20); c.fill(); T_(c, lab, 40 + i * ((w - 80) / 3) + ((w - 80) / 3 - 14) / 2, 1078, 26, '#cfe7ff', 'center', 800); } }
  c.restore(); }
PROPS.phone = (p = {}) => {
  const g = new THREE.Group(), W = 72, H = 152, Dp = 8, body = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(W, H, 11), {depth: Dp - 2.4, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 4, curveSegments: 14}), M('#202329', 0.35, 0.7)); body.position.z = -Dp / 2 + 1.2; body.castShadow = true; g.add(body);
  const c = cv(540, 1170), x = c.getContext('2d'), tex = tx(c); drawPhone(x, 540, 1170, p);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(66, 143), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.5, toneMapped: false})); scr.position.z = Dp / 2 + 0.02; g.add(scr);
  const notch = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), new THREE.MeshBasicMaterial({color: 0x000000})); notch.position.set(0, H / 2 - 7.5, Dp / 2 + 0.06); g.add(notch);
  // lưng: cụm camera
  const cm = new THREE.Group(); cm.position.set(-W / 2 + 15, H / 2 - 17, -Dp / 2 - 0.2); cm.rotation.y = Math.PI; g.add(cm); const cmx = new THREE.Mesh(new THREE.CylinderGeometry(0, 0, 0), M('#000')); void cmx;
  const plate = rbox(24, 1.2, 24, 6, M('#15171b', 0.3, 0.6), 0.4); plate.rotation.x = Math.PI / 2; plate.position.z = 0.6; cm.add(plate);
  for (const [dx, dy] of [[-5.5, 5.5], [5.5, 5.5], [0, -5]]) { const l = new THREE.Group(); l.position.set(dx, dy, 1.4); cy(l, 4.4, 1.6, M('#2a2d33', 0.3, 0.9), 0, 0, 0, 'z', 24); cy(l, 3.0, 1.8, M('#07080a', 0.1, 0.4), 0, 0, 0.1, 'z', 24); cy(l, 1.2, 1.9, M('#243a7a', 0.1, 0.5), 0, 0, 0.2, 'z', 16); cm.add(l); }
  bx(g, 1.6, 12, 1.6, M('#2a2d33', 0.4, 0.8), W / 2 + 0.3, 20, 0);
  g.position.y = (H / 2 + 6) * 0.0065; const root = wrapS(g, 0.0065); const st = {k: ''};
  root.userData.update = (q) => { const s = {screen: q.screen ?? p.screen ?? 'web', press: q.press ?? p.press, light: q.light ?? p.light ?? 1, temp: q.temp ?? p.temp ?? 26.5, humi: q.humi ?? p.humi ?? 62, speed: q.speed ?? p.speed ?? 0.6, throttle: q.throttle ?? p.throttle ?? 0.6, stick: q.stick ?? p.stick, alt: q.alt ?? p.alt ?? 0.8, battery: q.battery ?? p.battery ?? 82, roll: p.roll ?? 0, pitch: p.pitch ?? 0};
    const k = JSON.stringify(s); if (k !== st.k) { st.k = k; drawPhone(x, 540, 1170, s); tex.needsUpdate = true; } };
  return root;
};

/* ============================== ROUTER (có thể gạch chéo) ============================== */
PROPS.router = (p = {}) => {
  const g = new THREE.Group(), body = rbox(200, 32, 130, 12, M('#d9dce1', 0.35, 0.05), 3); g.add(body);
  const lid = rbox(176, 3, 106, 9, M('#c3c7ce', 0.35, 0.1), 1); lid.position.y = 30.5; g.add(lid);
  const lc = cv(512, 128), lx = lc.getContext('2d'); lx.fillStyle = '#e9ebef'; lx.fillRect(0, 0, 512, 128); T_(lx, 'WiFi Router', 256, 64, 52, '#aab1bb', 'center', 800);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(76, 19), new THREE.MeshStandardMaterial({map: tx(lc), roughness: 0.4})); lab.rotation.x = -Math.PI / 2; lab.position.set(0, 32.2, 32); g.add(lab);
  const leds = []; for (let i = 0; i < 5; i++) { const m = led(i === 4 ? '#ffa02a' : '#33ff77', 1); bx(g, 5, 1.2, 5, m, -40 + i * 14, 32.6, 48); leds.push(m); }
  for (let i = 0; i < 4; i++) bx(g, 14, 9, 12, M(i === 0 ? '#2a6fe0' : '#2a2d33', 0.5), -45 + i * 20, 11, -66);
  const ants = []; for (const [x, r] of [[-70, 0.18], [0, 0], [70, -0.18]]) { const a = new THREE.Group(); a.position.set(x, 28, -58); a.rotation.z = r; g.add(a); cy(a, 5, 8, M('#17191d', 0.5), 0, 0, 0); cy(a, 3.6, 160, M('#17191d', 0.45), 0, 82, 0); cy(a, 3.8, 6, M('#2a2d33', 0.4), 0, 163, 0); ants.push(a); }
  for (const [x, z] of [[-75, -45], [75, -45], [-75, 45], [75, 45]]) cy(g, 7, 3, M('#17191d', 0.8), x, -1.4, z);
  // sóng WiFi
  const waves = []; for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(40 + i * 28, 2.4, 8, 48, Math.PI * 0.6), new THREE.MeshBasicMaterial({color: '#38e1ff', transparent: true, opacity: 0.8, depthWrite: false})); t.rotation.set(0, 0, Math.PI / 2 - Math.PI * 0.3); t.position.set(0, 195, 0); t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI / 2 - Math.PI * 0.3 * 0 ; t.rotation.set(0, 0, Math.PI * 0.2); t.rotation.order = 'XYZ'; t.position.y = 150 + i * 0; waves.push(t); }
  const wg = new THREE.Group(); wg.position.set(0, 160, -10); for (const t of waves) { t.position.set(0, 0, 0); t.rotation.set(0, 0, Math.PI * 0.2); wg.add(t); } g.add(wg);
  // dấu gạch chéo
  const X = new THREE.Group(); X.position.set(0, 80, 82); const xm = M('#e5322d', 0.35, 0, {emissive: '#ff2a1e', emissiveIntensity: 0.55}); for (const a of [Math.PI / 4, -Math.PI / 4]) { const b = bx(X, 230, 22, 14, xm, 0, 0, 0); b.rotation.z = a; b.geometry = new THREE.BoxGeometry(230, 22, 14); } X.add(glow('#ff3b2f', 260, 0.16)); g.add(X);
  const root = wrapS(g, 0.0065);
  root.userData.update = (q, t) => { const cr = clamp01(q.cross ?? p.cross ?? 0), wv = clamp01(q.waves ?? p.waves ?? 1); X.visible = cr > 0.01; const e = 1 - Math.pow(1 - cr, 3); X.scale.setScalar(Math.max(0.01, e * (1 + 0.06 * Math.sin(t * 6) * (cr > 0.95 ? 1 : 0))));
    waves.forEach((w, i) => { const ph = (t * 1.2 - i * 0.28) % 1; w.material.opacity = wv * (0.25 + 0.75 * Math.max(0, 1 - Math.abs(ph - 0.5) * 2)) * (1 - cr * 0.85); }); leds.forEach((m, i) => { m.emissiveIntensity = cr > 0.5 ? (i === 4 ? 1.2 : 0.05) : (0.6 + 0.6 * Math.max(0, Math.sin(t * 5 + i * 1.7))); }); };
  return root;
};

/* ============================== GÓI TIN / SÓNG ============================== */
// toạ độ `from`, `to` là toạ độ thế giới (mét); đặt đồ vật tại [0,0,0]. `progress` 0..1 (track được) hoặc `loop` (giây mỗi chu kỳ).
PROPS.packet = (p = {}) => {
  // gói tin = phong bì luôn quay mặt về camera (sprite, không bị che) + vệt chấm phía sau
  const g = new THREE.Group(), N = p.count ?? 6, col = new THREE.Color(p.color || '#ffd24a'), sz = p.size ?? 0.09, items = [];
  const hex = '#' + col.getHexString();
  const env = cv(160, 120), ex = env.getContext('2d'); ex.fillStyle = 'rgba(0,0,0,.35)'; rrPath(ex, 8, 12, 148, 104, 18); ex.fill(); ex.fillStyle = hex; rrPath(ex, 4, 6, 148, 104, 18); ex.fill();
  ex.strokeStyle = '#ffffff'; ex.lineWidth = 9; ex.lineJoin = 'round'; ex.beginPath(); ex.moveTo(18, 22); ex.lineTo(78, 66); ex.lineTo(138, 22); ex.stroke(); ex.lineWidth = 5; ex.strokeStyle = 'rgba(255,255,255,.75)'; rrPath(ex, 4, 6, 148, 104, 18); ex.stroke();
  const envTex = tx(env), dot = cv(64, 64), dx = dot.getContext('2d'); dx.fillStyle = hex; dx.beginPath(); dx.arc(32, 32, 24, 0, TAU); dx.fill(); dx.strokeStyle = '#fff'; dx.lineWidth = 6; dx.stroke(); const dotTex = tx(dot);
  for (let i = 0; i < N; i++) { const lead = i === 0, sp = new THREE.Sprite(new THREE.SpriteMaterial({map: lead ? envTex : dotTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false}));
    sp.renderOrder = 997; sp.userData.base = lead ? [sz * 2.4, sz * 1.8] : [sz * 0.75, sz * 0.75]; const b = new THREE.Group(); b.add(sp); b.userData.sp = sp; g.add(b); items.push(b); }
  g.userData.update = (q, t) => { let pr = q.progress ?? p.progress; if (pr === undefined) pr = p.loop ? (t / p.loop) % 1 : 0; const A = new THREE.Vector3(...(q.from ?? p.from ?? [0, 0, 0])), B = new THREE.Vector3(...(q.to ?? p.to ?? [1, 0, 0])), arc = p.arc ?? 0.25, L = A.distanceTo(B);
    items.forEach((b, i) => { const k = pr - i * (p.gap ?? 0.05), on = k > 0 && k < 1; b.visible = on; if (!on) return; const pos = A.clone().lerp(B, k); pos.y += Math.sin(k * Math.PI) * arc * L; b.position.copy(pos);
      const s = Math.min(1, k * 8, (1 - k) * 8) * (i ? (1 - i / N * 0.7) : 1), [w, h] = b.userData.sp.userData.base; b.userData.sp.scale.set(Math.max(0.001, w * s), Math.max(0.001, h * s), 1); b.userData.sp.material.opacity = i ? 0.85 * (1 - i / N) : 1; }); };
  return g;
};
PROPS.wave = (p = {}) => {
  const g = new THREE.Group(), N = p.rings ?? 4, col = p.color || '#38e1ff', rings = [];
  for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, p.thick ?? 0.07, 10, 64), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: 0, depthWrite: false, toneMapped: false})); const halo = new THREE.Mesh(new THREE.TorusGeometry(1, (p.thick ?? 0.07) * 2.6, 8, 64), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: 0, depthWrite: false, toneMapped: false})); m.add(halo); m.userData.halo = halo; g.add(m); rings.push(m); }
  g.userData.update = (q, t) => { let pr = q.progress ?? p.progress; if (pr === undefined) pr = p.loop ? (t / p.loop) % 1 : 0; const A = new THREE.Vector3(...(q.from ?? p.from ?? [0, 0, 0])), B = new THREE.Vector3(...(q.to ?? p.to ?? [1, 0, 0])), dir = B.clone().sub(A), L = dir.length(), r0 = p.r ?? 0.35, vis = q.visible ?? 1;
    rings.forEach((m, i) => { const k = pr - i * (p.gap ?? 0.12), on = k > 0 && k < 1 && vis; m.visible = !!on; if (!on) return; m.position.copy(A).addScaledVector(dir, k); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()); const s = r0 * (0.35 + 0.65 * k) * (p.spread ?? 1); m.scale.set(s, s, s); m.material.opacity = Math.min(1, k * 6, (1 - k) * 3) * 0.95; m.userData.halo.material.opacity = m.material.opacity * 0.22; }); void L; };
  return g;
};

/* ============================== VẬT CẢN ============================== */
// kind: box (thùng carton, mặc định) | block (rào sọc cam trắng) | cone (chóp giao thông) | crate (thùng gỗ). size = [x,y,z] mét.
PROPS.obstacle = (p = {}) => {
  const g = new THREE.Group(), kind = p.kind || 'box', [w, h, d] = p.size || (kind === 'cone' ? [0.3, 0.5, 0.3] : [0.7, 0.55, 0.55]);
  if (kind === 'cone') { const m = M('#ff6a1a', 0.5); bx(g, w * 1.3, 0.03, d * 1.3, M('#222', 0.7), 0, 0.015, 0); const c = new THREE.Mesh(new THREE.ConeGeometry(w * 0.45, h * 0.92, 28, 1, true), m); c.position.y = 0.03 + h * 0.46; c.material.side = THREE.DoubleSide; add(g, c); cy(g, w * 0.34, 0.07, M('#fff', 0.5), 0, 0.03 + h * 0.5, 0, 'y', 28, w * 0.28); cy(g, w * 0.2, 0.06, M('#fff', 0.5), 0, 0.03 + h * 0.75, 0, 'y', 28, w * 0.16); }
  else if (kind === 'block') { const c = cv(512, 128), x = c.getContext('2d'); for (let i = -2; i < 12; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff6a1a'; x.beginPath(); x.moveTo(i * 60, 128); x.lineTo(i * 60 + 60, 128); x.lineTo(i * 60 + 100, 0); x.lineTo(i * 60 + 40, 0); x.fill(); } const t = tx(c), sm = new THREE.MeshStandardMaterial({map: t, roughness: 0.5}); bx(g, w, h * 0.45, d * 0.35, sm, 0, h * 0.7, 0); for (const sx of [-1, 1]) bx(g, 0.06, h * 0.7, 0.06, M('#d9d9d9', 0.4, 0.4), sx * w * 0.4, h * 0.35, 0); }
  else if (kind === 'crate') { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#b07a46'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#a56d3b' : '#b98650'; x.fillRect(8, i * 64 + 6, 240, 52); } x.strokeStyle = '#6a4220'; x.lineWidth = 14; x.strokeRect(7, 7, 242, 242); x.beginPath(); x.moveTo(7, 7); x.lineTo(249, 249); x.stroke(); const t = tx(c), sm = new THREE.MeshStandardMaterial({map: t, roughness: 0.85}); bx(g, w, h, d, sm, 0, h / 2, 0); }
  else { const c = cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#c99a5e'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(90,60,20,${Math.random() * 0.08})`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 30 * Math.random()); } x.fillStyle = '#e8d6a8'; x.fillRect(112, 0, 32, 256); x.fillStyle = '#3a2a14'; x.font = `800 22px ${SANS}`; x.textAlign = 'center'; x.fillText('FRAGILE', 128, 190); x.fillText('↑  ↑', 64, 70);
    const t = tx(c), sm = new THREE.MeshStandardMaterial({map: t, roughness: 0.9}), top = new THREE.MeshStandardMaterial({map: t, roughness: 0.9}); const cc = cv(256, 256), cx = cc.getContext('2d'); cx.fillStyle = '#c99a5e'; cx.fillRect(0, 0, 256, 256); cx.fillStyle = '#e8d6a8'; cx.fillRect(112, 0, 32, 256); const tt = tx(cc); top.map = tt;
    bx(g, w, h, d, [sm, sm, top, M('#b8884e', 0.9), sm, sm], 0, h / 2, 0); }
  const root = new THREE.Group(); root.add(g); return root;
};

/* ============================== KHUNG NHẬN DIỆN KHUÔN MẶT ============================== */
// kind: 'bust' (tượng bán thân đơn giản) | 'dummy' (mặt nộm). `detect` 0..1: khung xanh thu lại ôm khuôn mặt; `scan` 0..1: vạch quét; `points` điểm mốc.
PROPS.facebox = (p = {}) => {
  const g = new THREE.Group(), kind = p.kind || 'bust', skin = M(kind === 'dummy' ? '#e8d3bd' : '#e3b48f', 0.55), hair = M('#2a1d14', 0.8), cloth = M('#3a5f8f', 0.9);
  const head = new THREE.Group(); head.position.y = 0.78; g.add(head); sph(head, 0.17, skin, 0, 0, 0, 0.88, 1.08, 0.95);
  if (kind === 'dummy') { cy(g, 0.06, 0.32, M('#caa88a', 0.6), 0, 0.46, 0); bx(g, 0.4, 0.04, 0.3, M('#2a2d33', 0.5), 0, 0.02, 0); cy(g, 0.03, 0.4, M('#8a8f98', 0.4, 0.9), 0, 0.22, 0); bx(g, 0.34, 0.18, 0.2, M('#f0efe8', 0.7), 0, 0.4, 0); }
  else { cy(g, 0.075, 0.18, skin, 0, 0.62, 0); const sh = sph(g, 0.3, cloth, 0, 0.32, 0, 1.15, 0.8, 0.62); sh.position.y = 0.3; bx(g, 0.6, 0.05, 0.3, M('#2a2d33', 0.6), 0, 0.02, 0); sph(head, 0.175, hair, 0, 0.05, -0.03, 0.9, 0.9, 0.95); }
  for (const s of [-1, 1]) { sph(head, 0.028, M('#fff', 0.3), s * 0.065, 0.03, 0.145, 1.3, 0.8, 0.6); sph(head, 0.014, M('#1a1a22', 0.2), s * 0.065, 0.03, 0.158, 1, 1, 0.6); sph(head, 0.036, skin, s * 0.17, -0.01, 0.0, 0.5, 1, 0.8); bx(head, 0.06, 0.012, 0.01, hair, s * 0.065, 0.075, 0.15); }
  sph(head, 0.022, skin, 0, -0.03, 0.17, 0.9, 1.1, 1); const mo = bx(head, 0.07, 0.014, 0.01, M('#a8453d', 0.5), 0, -0.095, 0.15); void mo;
  // khung nhận diện xanh
  const fr = new THREE.Group(); fr.position.set(0, 0.78, 0.2); g.add(fr); const gm = new THREE.MeshBasicMaterial({color: p.color || '#35ff8a', transparent: true, depthTest: false}), corners = [];
  const L = 0.09, T = 0.012; for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const c = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(L, T, T), gm), b = new THREE.Mesh(new THREE.BoxGeometry(T, L, T), gm); a.position.set(-sx * L / 2 + sx * T / 2 * 0, 0, 0); a.position.x = -sx * (L / 2 - T / 2); b.position.y = -sy * (L / 2 - T / 2); c.add(a, b); c.userData = {sx, sy}; c.renderOrder = 998; a.renderOrder = b.renderOrder = 998; fr.add(c); corners.push(c); }
  const scan = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.006, 0.006), new THREE.MeshBasicMaterial({color: '#aaffd0', transparent: true, opacity: 0.8, depthTest: false})); scan.renderOrder = 999; fr.add(scan);
  const pts = []; for (const [x, y] of [[-0.065, 0.03], [0.065, 0.03], [0, -0.03], [-0.045, -0.095], [0.045, -0.095]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), new THREE.MeshBasicMaterial({color: '#ffe14d', depthTest: false, transparent: true})); d.renderOrder = 999; d.position.set(x, y + 0.0, 0); d.userData.xy = [x, y]; fr.add(d); pts.push(d); }
  const root = new THREE.Group(); root.add(g);
  root.userData.update = (q, t) => { const de = clamp01(q.detect ?? p.detect ?? 1), hw = 0.25 + (1 - de) * 0.35, hh = 0.31 + (1 - de) * 0.4, sc = q.scan ?? p.scan; const op = Math.min(1, de * 5 + 0.0);
    corners.forEach(c => { c.position.set(c.userData.sx * hw / 2 * (1), c.userData.sy * hh / 2, 0); }); gm.opacity = op * (0.75 + 0.25 * Math.sin(t * 8)); fr.visible = de > 0.01;
    scan.visible = sc !== undefined; if (sc !== undefined) { scan.position.y = (0.5 - sc) * hh; scan.scale.x = hw / 0.3; } const pp = clamp01(q.points ?? p.points ?? (de > 0.9 ? 1 : 0)); pts.forEach(d => { d.visible = pp > 0.01; d.material.opacity = pp; d.scale.setScalar(1 + 0.3 * Math.sin(t * 6 + d.position.x * 40)); });
    head.rotation.y = (q.turn ?? p.turn ?? 0) * Math.PI / 180; };
  root.userData.spots = {face: [0, 0.78, 0.2]};
  return root;
};

// QBK engine3d: nhân vật 3D VRoid (.vrm) cho phong cách dien-anh-3d.
// Dùng chung track, act và cách đi của diễn viên thế vai (cine3d.js), thêm: biểu cảm (expr), khẩu hình theo giọng đọc,
// chớp mắt, mắt nhìn máy quay, tóc và áo đung đưa (spring bone của VRM), đổi màu tóc, mắt, da, áo, quần, giày (look).
// Hàm recolor() giống hệt bản trong app QBK Studio (Xưởng nhân vật): sửa ở đây thì sửa cả ở đó để màu xem trước khớp màu phim.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {VRMLoaderPlugin, VRMUtils} from '@pixiv/three-vrm';

export const EXPRS3D = ['neutral', 'happy', 'sad', 'angry', 'surprised', 'relaxed'];
// nhóm vật liệu theo quy ước tên của VRoid Studio (mẫu Pixiv và mọi tệp xuất từ VRoid đều theo)
const PARTS = {hair: /_HAIR$/, eyes: /^EyeIris/, top: /^Tops/, bottom: /^Bottoms/, shoes: /^Shoes/, skin: /_SKIN$/};
export const LOOK_KEYS = Object.keys(PARTS);

const D = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ss = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

// ---------- đổi màu ----------
// Tóc, mắt, áo, quần, giày: đưa texture về xám (giữ nếp, bóng) rồi nhuộm bằng màu chọn. Da: nhân tỉ lệ màu để giữ má hồng.
const grayCache = new WeakMap(), avgCache = new WeakMap();
function pixels(tex) {
  const im = tex.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0); return {c, x, d: x.getImageData(0, 0, c.width, c.height)};
}
function avgColor(tex) {
  if (avgCache.has(tex)) return avgCache.get(tex);
  const {d} = pixels(tex), p = d.data; let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < p.length; i += 16) if (p[i + 3] > 128) { r += p[i]; g += p[i + 1]; b += p[i + 2]; n++; }
  const a = n ? new THREE.Color(r / n / 255, g / n / 255, b / n / 255).convertSRGBToLinear() : new THREE.Color(1, 1, 1); avgCache.set(tex, a); return a;
}
function grayTex(tex) {
  if (grayCache.has(tex)) return grayCache.get(tex);
  const {c, x, d} = pixels(tex), p = d.data; let s = 0, n = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 128) { s += 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]; n++; }
  // độ sáng trung bình về ~215 để màu nhuộm ra gần đúng màu đã chọn; mũ 0,35 nén tương phản để vải tối (quần đen) không lộ vết khi làm sáng
  const m = n ? s / n : 255;
  for (let i = 0; i < p.length; i += 4) { const l = Math.min(255, 215 * Math.pow((0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2] + 1) / (m + 1), 0.35)); p[i] = p[i + 1] = p[i + 2] = l; }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); for (const k2 of ['flipY', 'colorSpace', 'wrapS', 'wrapT', 'magFilter', 'minFilter']) t[k2] = tex[k2]; t.needsUpdate = true;
  grayCache.set(tex, t); return t;
}
export function recolor(vrm, look = {}) {
  vrm.scene.traverse(o => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const part = LOOK_KEYS.find(k => PARTS[k].test(m.name || '')), col = part && look[part];
      if (!col || !m.map) continue;
      if (!m.userData.qbk) m.userData.qbk = {map: m.map, shade: m.shadeMultiplyTexture, color: m.color.clone(), shadeColor: m.shadeColorFactor?.clone()};
      const o0 = m.userData.qbk, c = new THREE.Color(col);
      if (part === 'skin') { const a = avgColor(o0.map); m.map = o0.map; m.color.setRGB(c.r / a.r, c.g / a.g, c.b / a.b); }
      else { m.map = grayTex(o0.map); if (o0.shade === o0.map) m.shadeMultiplyTexture = m.map; m.color.copy(c); }
      if (m.shadeColorFactor && o0.shadeColor) m.shadeColorFactor.copy(o0.shadeColor).multiply(part === 'skin' ? m.color : c);
      m.needsUpdate = true;
    }
  });
}

export async function loadVrm(url, look) {
  const loader = new GLTFLoader(); loader.register(p => new VRMLoaderPlugin(p));
  const gltf = await loader.loadAsync(url), vrm = gltf.userData.vrm;
  if (!vrm) throw new Error('engine3d: tệp không phải VRM ' + url);
  VRMUtils.removeUnnecessaryVertices(gltf.scene); VRMUtils.combineSkeletons(gltf.scene); VRMUtils.rotateVRM0(vrm);
  vrm.scene.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  if (look) recolor(vrm, look);
  vrm.scene.updateMatrixWorld(true);
  vrm.userData = {height: vrm.humanoid.getNormalizedBoneNode('head').getWorldPosition(new THREE.Vector3()).y + 0.13};
  return vrm;
}

// ---------- tư thế ----------
// Góc khớp (rad) theo khung chuẩn VRM (T-pose, nhìn về +z). Tay trái nằm dọc +x, tay phải dọc −x:
// upperArm.z hạ tay (trái âm, phải dương); upperArm.x âm đưa tay ra trước; lowerArm.y gập khuỷu (trái âm, phải dương); upperLeg.x âm bước tới.
const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand',
  'leftUpperLeg', 'rightUpperLeg', 'leftLowerLeg', 'rightLowerLeg', 'leftFoot', 'rightFoot'];
function pose(act, T, ph) {
  const P = Object.fromEntries(BONES.map(b => [b, [0, 0, 0]])), br = Math.sin(T * 2.2), s = Math.sin(ph), c = Math.cos(ph);
  P.leftUpperArm = [0, 0, -1.3 + br * 0.015]; P.rightUpperArm = [0, 0, 1.3 - br * 0.015];
  P.leftLowerArm = [0, -0.25, 0]; P.rightLowerArm = [0, 0.25, 0];
  P.spine = [br * 0.012, 0, Math.sin(T * 0.9) * 0.02]; P.chest = [br * 0.015, 0, 0]; P.head = [0, Math.sin(T * 0.7) * 0.06, 0];
  P.leftLowerLeg = [0.05, 0, 0]; P.rightLowerLeg = [0.05, 0, 0];
  let dy = 0, fingers = 0.28, point = false;
  if (act === 'walk' || act === 'run') {
    const run = act === 'run', a = run ? 0.8 : 0.5, k = run ? 1.3 : 0.85;
    P.leftUpperLeg = [-s * a, 0, 0]; P.rightUpperLeg = [s * a, 0, 0];
    P.leftLowerLeg = [Math.max(0, Math.sin(ph + 1.4)) * k + 0.04, 0, 0]; P.rightLowerLeg = [Math.max(0, Math.sin(ph + Math.PI + 1.4)) * k + 0.04, 0, 0];
    P.leftFoot = [-Math.max(0, -Math.sin(ph + 0.3)) * 0.3, 0, 0]; P.rightFoot = [-Math.max(0, Math.sin(ph + 0.3)) * 0.3, 0, 0];
    P.leftUpperArm = [s * (run ? 0.8 : 0.45), 0, -1.3]; P.rightUpperArm = [-s * (run ? 0.8 : 0.45), 0, 1.3];
    P.leftLowerArm = [0, run ? -1.3 : -0.6, 0]; P.rightLowerArm = [0, run ? 1.3 : 0.6, 0];
    P.hips = [0, s * 0.12, 0]; P.spine = [run ? 0.22 : 0.06, -s * 0.1, 0]; P.neck = [run ? -0.12 : -0.03, 0, 0];
    dy = -Math.abs(c) * (run ? 0.06 : 0.03) + (run ? 0.03 : 0.015);
  } else if (act === 'wave') {
    P.rightUpperArm = [-0.15, 0, -1.15]; P.rightLowerArm = [0, 0.15, -0.45 + Math.sin(T * 13) * 0.35]; P.rightHand = [0, 0, Math.sin(T * 13) * 0.15];
    P.head = [-0.03, 0, 0.12]; P.spine[2] = -0.04; fingers = 0.08;
  } else if (act === 'point') {
    P.rightUpperArm = [-1.35, 0.15, 1.2]; P.rightLowerArm = [0, 0.08, 0]; P.spine[0] = 0.04; point = true;
  } else if (act === 'cheer') {
    const hop = Math.max(0, Math.sin(T * 7));
    P.leftUpperArm = [-0.2, 0, 1.1]; P.rightUpperArm = [-0.2, 0, -1.1]; P.leftLowerArm = [0, 0, 0.3]; P.rightLowerArm = [0, 0, -0.3];
    P.leftUpperLeg = [-(1 - hop) * 0.15, 0, 0]; P.rightUpperLeg = [-(1 - hop) * 0.15, 0, 0]; P.leftLowerLeg = [(1 - hop) * 0.3, 0, 0]; P.rightLowerLeg = [(1 - hop) * 0.3, 0, 0];
    dy = hop * 0.08 - (1 - hop) * 0.02; P.head = [-0.08, 0, 0]; fingers = 0.05;
  } else if (act === 'think') {
    P.rightUpperArm = [-0.55, 0, 1.15]; P.rightLowerArm = [0, 2.1, 0]; P.leftUpperArm = [-0.35, 0, -1.2]; P.leftLowerArm = [0, -1.5, 0];
    P.head = [0.06, 0.08, 0.12 + Math.sin(T * 1.6) * 0.02];
  } else if (act === 'sit') {
    P.leftUpperLeg = [-1.5, 0, 0]; P.rightUpperLeg = [-1.5, 0, 0]; P.leftLowerLeg = [1.5, 0, 0]; P.rightLowerLeg = [1.5, 0, 0];
    P.leftUpperArm = [-0.35, 0, -1.25]; P.rightUpperArm = [-0.35, 0, 1.25]; P.leftLowerArm = [0, -0.8, 0]; P.rightLowerArm = [0, 0.8, 0];
    P.spine[0] = 0.06; dy = -0.42;
  } else if (act === 'jump') {
    const k = (T * 1.4) % 1, up = Math.sin(k * Math.PI), crouch = k < 0.15 || k > 0.85 ? 0.55 : 0.1;
    P.leftUpperLeg = [-crouch * 0.6, 0, 0]; P.rightUpperLeg = [-crouch * 0.6, 0, 0]; P.leftLowerLeg = [crouch, 0, 0]; P.rightLowerLeg = [crouch, 0, 0];
    P.leftUpperArm = [-0.2, 0, -1.2 + up * 1.8]; P.rightUpperArm = [-0.2, 0, 1.2 - up * 1.8]; dy = Math.max(0, up) * 0.35 - crouch * 0.05;
  } else if (act === 'talk') {
    P.rightUpperArm = [-0.55 + Math.sin(T * 3.1) * 0.08, 0.2, 1.05]; P.rightLowerArm = [0, 1.25 + Math.sin(T * 4.2) * 0.15, 0];
    P.leftUpperArm = [-0.15 + Math.sin(T * 2.3 + 1) * 0.05, 0, -1.25]; P.leftLowerArm = [0, -0.5, 0];
  }
  return {P, dy, fingers, point};
}
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ctx: {talk(T) độ mở miệng 0..1 theo giọng đọc, camera() máy quay hiện tại, fps}
export function makeVrmActor(p, shadow, vrm, ctx) {
  const g = new THREE.Group(), holder = new THREE.Group(), body = new THREE.Group();
  const scale = p.h ? p.h / vrm.userData.height : 1, h = vrm.userData.height * scale;
  body.scale.setScalar(scale); body.add(vrm.scene); holder.add(body); g.add(holder); shadow(g);
  g.userData.actor = {kind: 'vrm', h};
  const B = n => vrm.humanoid.getNormalizedBoneNode(n), em = vrm.expressionManager;
  let yaw = (typeof p.face === 'number' ? p.face : 0) * D, phase = 0, lastT = null, act = null, actT = 0, from = null, cur = null, warm = false;
  const ex = Object.fromEntries(EXPRS3D.map(e => [e, 0])), seed = p.seed || 0;
  holder.rotation.y = yaw;
  holder.userData.update = (q, T) => {
    const dt = lastT === null ? 1 / (ctx.fps || 30) : Math.max(1e-3, T - lastT);
    if (typeof q.face === 'number') yaw = q.face * D;
    else if ((p.face === undefined || p.face === 'auto') && q.speed > 0.08) { let d = Math.atan2(q.vx, q.vz) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * 0.35; }
    holder.rotation.y = yaw;
    const sp = q.speed || 0, a = q.act || (sp > 2.6 ? 'run' : sp > 0.12 ? 'walk' : 'idle');
    if (lastT !== null && T > lastT) phase += (a === 'run' ? Math.max(sp, 3) / 2.4 : a === 'walk' ? Math.max(sp, 0.9) / 1.25 : 0) * 2 * Math.PI * (T - lastT);
    lastT = T;
    // đổi động tác: chuyển mềm trong 0,3 giây từ tư thế đang có
    if (a !== act) { from = cur; act = a; actT = T; }
    const tgt = pose(a, T + seed, phase), w = from ? ss(0, 0.3, T - actT) : 1;
    cur = {P: {}, dy: from ? from.dy + (tgt.dy - from.dy) * w : tgt.dy};
    for (const b of BONES) cur.P[b] = from ? lerp3(from.P[b], tgt.P[b], w) : tgt.P[b];
    // nói: gật đầu nhẹ theo giọng
    const open = (q.talk ?? (p.talk ? 1 : 0)) > 0.5 ? ctx.talk(T) : 0;
    const nod = open > 0 ? Math.sin(T * 5.3) * 0.035 + Math.sin(T * 2.1) * 0.025 : 0;
    for (const b of BONES) { const r = cur.P[b], n = B(b); if (n) n.rotation.set(r[0] + (b === 'head' ? nod : 0), r[1], r[2]); }
    for (const side of ['left', 'right']) for (const f of ['Index', 'Middle', 'Ring', 'Little']) for (const j of ['Proximal', 'Intermediate', 'Distal']) {
      const n = B(side + f + j); if (n) n.rotation.z = (side === 'left' ? -1 : 1) * (tgt.point && side === 'right' && f === 'Index' ? 0 : tgt.fingers + (f === 'Little' ? 0.15 : 0)); }
    body.position.y = cur.dy;
    // biểu cảm: tiến dần về biểu cảm đang chọn
    const want = EXPRS3D.includes(q.expr) ? q.expr : 'neutral', k = Math.min(1, dt * 8);
    for (const e of EXPRS3D) { ex[e] += ((e === want && e !== 'neutral' ? 1 : 0) - ex[e]) * k; em?.setValue(e, ex[e]); }
    // chớp mắt khoảng 3,7 giây một lần (lệch theo seed), không chớp khi đang cười híp mắt
    const bk = ((T + seed * 1.3) / 3.7) % 1, blink = bk < 0.045 ? Math.sin(bk / 0.045 * Math.PI) : 0;
    em?.setValue('blink', ex.happy > 0.6 ? 0 : blink);
    // khẩu hình: nguyên âm đổi theo nhịp, độ mở theo giọng
    const vi = Math.floor(T * 9 + seed) % 5;
    ['aa', 'ih', 'ou', 'ee', 'oh'].forEach((v, i) => em?.setValue(v, i === vi ? Math.min(1, open) * (1 - ex.happy * 0.4) : 0));
    if (p.gaze !== false && vrm.lookAt) vrm.lookAt.target = ctx.camera();
    if (!warm) { warm = true; holder.updateWorldMatrix(true, true); vrm.springBoneManager?.reset(); for (let i = 0; i < 60; i++) vrm.update(1 / 30); } // đặt lại tóc, áo ở đúng chỗ đứng đầu tiên rồi cho rơi về trước khung đầu
    vrm.update(dt);
  };
  return g;
}
